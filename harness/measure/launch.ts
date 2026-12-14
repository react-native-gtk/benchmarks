/**
 * Starting an app and waiting until it has shown its window in full: from
 * GTK's marks of each frame and of when the compositor presented it, which
 * the automation tool collects with no code in the app.
 */

import {type Automation, type CompositorKind, type Mark, frames} from '@react-native-gtk/automation';

import {cpuMs} from './process.ts';

/** How long the app must draw nothing and use no CPU to have shown everything. */
const QUIET_MS = 500;
const POLL_MS = 20;
const TIMEOUT_MS = 60_000;

// The monotonic clock, in microseconds, which GTK's marks and `spawnedUs` use.
const nowUs = () => Number(process.hrtime.bigint() / 1000n);
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export type Started = {
  pid: number;
  /** When the app's process started, on the monotonic clock, in microseconds. */
  spawnedUs: number;
  /** From its start until the compositor presented its first frame. */
  firstFrameMs: number;
  /**
   * From its start until the compositor presented its last frame before it
   * went quiet: when its window was complete.
   */
  completeMs: number;
  /** How many frames it presented until then. */
  framesPresented: number;
  /** The CPU time its processes used until then. */
  startupCpuMs: number;
  /** Its marks so far, and where the next ones start. */
  marks: Mark[];
  nextMark: number;
};

/** Starts `argv` on `compositor` in a window of its own, and waits until it is quiet. */
export async function launch(
  automation: Automation,
  argv: string[],
  compositor: CompositorKind,
): Promise<Started> {
  const {pid, spawnedUs} = await automation.request('launch', {
    argv,
    env: {PATH: process.env.PATH ?? '', LANG: 'C.UTF-8'},
    compositor,
    window: 'windowed',
    output: {width: 1280, height: 800},
    profile: true,
    timeoutMs: TIMEOUT_MS,
  });
  const marks: Mark[] = [];
  let nextMark = 0;
  let cpu = cpuMs(pid);
  let busyUs = nowUs();
  const deadline = busyUs + TIMEOUT_MS * 1000;
  for (;;) {
    await pause(POLL_MS);
    const read = await automation.request('marks', {from: nextMark});
    marks.push(...read.marks);
    nextMark = read.end;
    const now = nowUs();
    const usedCpu = cpuMs(pid);
    if (usedCpu !== cpu) {
      cpu = usedCpu;
      busyUs = now;
    }
    const own = frames(marks, pid);
    const lastFrame = own.at(-1);
    const drawnUs = lastFrame != null ? lastFrame.startUs + lastFrame.durationUs : spawnedUs;
    const presented = own.filter(frame => frame.presentedUs != null);
    if (
      presented.length > 0 &&
      now - Math.max(busyUs, drawnUs) >= QUIET_MS * 1000
    ) {
      return {
        pid,
        spawnedUs,
        firstFrameMs: (presented[0].presentedUs! - spawnedUs) / 1000,
        completeMs: (presented.at(-1)!.presentedUs! - spawnedUs) / 1000,
        framesPresented: presented.length,
        startupCpuMs: cpu,
        marks,
        nextMark,
      };
    }
    if (now > deadline) {
      throw new Error(`${argv.join(' ')} didn't go quiet in ${TIMEOUT_MS / 1000} s`);
    }
  }
}

/** Ends the app, and waits until it has. */
export async function close(automation: Automation): Promise<void> {
  await automation.request('close', {timeoutMs: 5000});
}
