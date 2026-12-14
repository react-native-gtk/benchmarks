/**
 * Starting an app and waiting until it has shown its window in full: from
 * GTK's marks of each frame and of when the compositor presented it, which
 * the automation tool collects with no code in the app.
 */

import {type Automation, type CompositorKind, type Frame, type Mark, frames} from '@react-native-gtk/automation';

import {cpuMs} from './process.ts';

/** How long the app must draw nothing and use no CPU to have shown everything. */
const QUIET_MS = 500;
const POLL_MS = 20;
const TIMEOUT_MS = 60_000;

// The monotonic clock, in microseconds, which GTK's marks and `spawnedUs` use.
export const nowUs = () => Number(process.hrtime.bigint() / 1000n);
export const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** A running app, and its marks so far. */
export type Watched = {
  pid: number;
  marks: Mark[];
  /** Where the next marks start. */
  nextMark: number;
};

export type Started = Watched & {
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
};

/**
 * Reads the app's marks until it has presented a frame since `sinceUs`, and
 * has then drawn nothing and used no CPU for `QUIET_MS`. Returns the frames
 * presented since `sinceUs`, and its CPU time then.
 */
export async function untilQuiet(
  automation: Automation,
  watched: Watched,
  sinceUs: number,
  what: string,
): Promise<{presented: Frame[]; cpuMs: number}> {
  const {pid} = watched;
  let cpu = cpuMs(pid);
  let busyUs = nowUs();
  const deadline = busyUs + TIMEOUT_MS * 1000;
  for (;;) {
    await pause(POLL_MS);
    const read = await automation.request('marks', {from: watched.nextMark});
    watched.marks.push(...read.marks);
    watched.nextMark = read.end;
    const now = nowUs();
    const usedCpu = cpuMs(pid);
    if (usedCpu !== cpu) {
      cpu = usedCpu;
      busyUs = now;
    }
    const own = frames(watched.marks, pid).filter(frame => frame.startUs >= sinceUs);
    const lastFrame = own.at(-1);
    const drawnUs = lastFrame != null ? lastFrame.startUs + lastFrame.durationUs : sinceUs;
    const presented = own.filter(frame => frame.presentedUs != null);
    if (presented.length > 0 && now - Math.max(busyUs, drawnUs) >= QUIET_MS * 1000) {
      return {presented, cpuMs: cpu};
    }
    if (now > deadline) {
      throw new Error(`${what} didn't go quiet in ${TIMEOUT_MS / 1000} s`);
    }
  }
}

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
  const watched: Watched = {pid, marks: [], nextMark: 0};
  const {presented, cpuMs: startupCpuMs} = await untilQuiet(
    automation,
    watched,
    spawnedUs,
    argv.join(' '),
  );
  return {
    ...watched,
    spawnedUs,
    firstFrameMs: (presented[0].presentedUs! - spawnedUs) / 1000,
    completeMs: (presented.at(-1)!.presentedUs! - spawnedUs) / 1000,
    framesPresented: presented.length,
    startupCpuMs,
  };
}

/** Ends the app, and waits until it has. */
export async function close(automation: Automation): Promise<void> {
  await automation.request('close', {timeoutMs: 5000});
}
