/**
 * Measuring a task the app does by itself once it has started, such as
 * sorting its list on a timer: from when it starts using the CPU until the
 * compositor presented its last frame before it went quiet again.
 */

import fs from 'node:fs';

import type {Automation} from '@react-native-gtk/automation';

import {type Started, nowUs, pause, untilQuiet} from './launch.ts';
import {cpuMs, processTree} from './process.ts';

/** How long to wait for the app to start its task. */
const WAIT_MS = 10_000;
/** How much CPU time it must use, in `WINDOW_MS`, to have started. */
const BUSY_MS = 1;
const WINDOW_MS = 3;
/** How long it must use no CPU to not have started yet. */
const IDLE_GAP_MS = 2;

export type Task = {
  /** From when the app started its task until the compositor presented its last frame of it. */
  taskMs: number;
  /** The CPU time its processes used for it. */
  taskCpuMs: number;
  /** How many frames it presented for it. */
  taskFrames: number;
};

// The nanoseconds the app's threads have been on the CPU: finer than
// /proc/<pid>/stat's ticks, to tell when it starts.
function cpuNs(pids: number[]): number {
  let total = 0;
  for (const pid of pids) {
    let tasks: string[];
    try {
      tasks = fs.readdirSync(`/proc/${pid}/task`);
    } catch {
      continue;
    }
    for (const task of tasks) {
      try {
        total += Number(fs.readFileSync(`/proc/${pid}/task/${task}/schedstat`, 'utf8').split(' ')[0]);
      } catch {
        // The thread has ended.
      }
    }
  }
  return total;
}

/**
 * Waits for the started app to do its task, and until it is quiet again.
 * When the task is `timed`, finds when it started, to time it.
 */
export async function awaitTask(
  automation: Automation,
  started: Started,
  timed: boolean,
): Promise<Task> {
  const {pid} = started;
  const pids = processTree(pid);
  const cpuBefore = cpuMs(pid);
  const samples: {us: number; ns: number}[] = [{us: nowUs(), ns: cpuNs(pids)}];
  const deadline = samples[0].us + WAIT_MS * 1000;
  let startUs: number | null = timed ? null : samples[0].us;
  while (startUs == null) {
    await pause(1);
    const sample = {us: nowUs(), ns: cpuNs(pids)};
    samples.push(sample);
    let first = samples.length - 1;
    while (first > 0 && samples[first - 1].us >= sample.us - WINDOW_MS * 1000) {
      first--;
    }
    if (sample.ns - samples[first].ns >= BUSY_MS * 1e6) {
      // It started after the last stretch in which it used no CPU: the
      // kernel counts a running thread's time at each tick, so one sample
      // with none isn't enough.
      let index = samples.length - 1;
      while (index > 0) {
        let idle = index;
        while (idle > 0 && samples[idle - 1].ns === samples[index].ns) {
          idle--;
        }
        if (idle < index && samples[index].us - samples[idle].us >= IDLE_GAP_MS * 1000) {
          break;
        }
        index = idle === index ? index - 1 : idle;
      }
      startUs = samples[index].us;
    } else if (sample.us > deadline) {
      throw new Error(`the app didn't start its task in ${WAIT_MS / 1000} s`);
    }
  }
  const {presented, cpuMs: cpuAfter} = await untilQuiet(automation, started, startUs, 'the task');
  return {
    taskMs: (presented.at(-1)!.presentedUs! - startUs) / 1000,
    taskCpuMs: cpuAfter - cpuBefore,
    taskFrames: presented.length,
  };
}
