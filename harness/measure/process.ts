/**
 * What the kernel says of a running app, from /proc: its CPU time and its
 * memory, over the app's process and any it started.
 */

import fs from 'node:fs';

// The kernel's clock ticks, in which /proc/<pid>/stat counts CPU time.
const TICK_MS = 1000 / 100;

// /proc/<pid>/stat's fields after the process's name, which may hold spaces.
function statFields(pid: number): string[] | null {
  try {
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    return stat.slice(stat.lastIndexOf(')') + 2).split(' ');
  } catch {
    return null;
  }
}

/** The process `pid` and its descendants, while they run. */
export function processTree(pid: number): number[] {
  const children = new Map<number, number[]>();
  for (const entry of fs.readdirSync('/proc')) {
    const child = Number(entry);
    if (!Number.isInteger(child)) {
      continue;
    }
    const parent = Number(statFields(child)?.[1]);
    children.set(parent, [...(children.get(parent) ?? []), child]);
  }
  const tree = [pid];
  for (let index = 0; index < tree.length; index++) {
    tree.push(...(children.get(tree[index]) ?? []));
  }
  return tree;
}

/**
 * The CPU time, in milliseconds, that the app's processes have used, in
 * user and kernel mode, counting their threads that have ended.
 */
export function cpuMs(pid: number): number {
  let total = 0;
  for (const each of processTree(pid)) {
    const fields = statFields(each);
    if (fields != null) {
      total += (Number(fields[11]) + Number(fields[12])) * TICK_MS;
    }
  }
  return total;
}

/** The CPU time, in milliseconds, each of the app's running threads has used, by name. */
export function threadCpuMs(pid: number): Record<string, number> {
  const threads: Record<string, number> = {};
  for (const each of processTree(pid)) {
    let tasks: string[];
    try {
      tasks = fs.readdirSync(`/proc/${each}/task`);
    } catch {
      continue;
    }
    for (const task of tasks) {
      try {
        const name = fs.readFileSync(`/proc/${each}/task/${task}/comm`, 'utf8').trim();
        // Nanoseconds on the CPU, finer than stat's ticks.
        const ns = Number(fs.readFileSync(`/proc/${each}/task/${task}/schedstat`, 'utf8').split(' ')[0]);
        threads[name] = (threads[name] ?? 0) + ns / 1e6;
      } catch {
        // The thread has ended.
      }
    }
  }
  return threads;
}

/**
 * The app's proportional set size, in MiB: its private memory, and its share
 * of the memory it shares with other processes, such as GTK's libraries.
 */
export function pssMb(pid: number): number {
  let kb = 0;
  for (const each of processTree(pid)) {
    try {
      const rollup = fs.readFileSync(`/proc/${each}/smaps_rollup`, 'utf8');
      kb += Number(rollup.match(/^Pss:\s+(\d+)/m)?.[1] ?? 0);
    } catch {
      // The process has ended.
    }
  }
  return kb / 1024;
}
