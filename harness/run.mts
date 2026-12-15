/**
 * Measures each app's implementations, as built by build.mts, on Mutter,
 * GNOME's compositor, headless, on the machine's GPU. First it checks that
 * they look the same, on the automation tool's compositor.
 *
 * Usage: node harness/run.mts [--app=NAME,…] [--impl=ID,…] [--runs=N]
 *        [--idle=MS] [--looks] [--save [--label=NAME]]
 *
 * --looks  Only compares how they look.
 * --runs   Runs of each implementation, after one that warms the caches and
 *          doesn't count (default 10). Implementations take turns, run by
 *          run, so that what changes on the machine meanwhile affects each.
 * --idle   How long to measure the idle app's CPU time, in ms (default 10000),
 *          in the last run only: an idle app's CPU time hardly varies, and
 *          measuring it in every run would take most of the time.
 * --save   Writes the results to results/<app>/<date>-<label>, to publish,
 *          rather than build/results/<app>, each with its page, and the
 *          README's results, from each app's latest.
 * --label  Names the machine in --save's directory (default: its CPU).
 */

import fs from 'node:fs';
import path from 'node:path';

import {Automation, frames, prebuiltAutomation} from '@react-native-gtk/automation';

import {type Implementation, implementationsNamed} from './implementations/index.ts';
import {compareLooks} from './looks.ts';
import {frameworks, machine} from './machine.ts';
import {close, launch} from './measure/launch.ts';
import {type Task, awaitTask} from './measure/task.ts';
import {cpuMs, pssMb, threadCpuMs} from './measure/process.ts';
import {type Size, prefixSize} from './measure/size.ts';
import {flag, listOption, option} from './options.ts';
import {type AppTask, BUILD_DIR, RESULTS_DIR, appPaths, appTask, listApps} from './paths.ts';
import {publish} from './publish.ts';
import {type Run, summarize, table} from './report.ts';

const RUNS = Number(option('runs') ?? 10);
const IDLE_MS = Number(option('idle') ?? 10_000);
// How long after it is complete, and has done its task, the app's memory is measured.
const SETTLE_MS = 1000;

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** The idle app's CPU time, as a share of IDLE_MS, and the frames it presented meanwhile. */
async function measureIdle(
  automation: Automation,
  pid: number,
  startMarks: Parameters<typeof frames>[0],
  nextMark: number,
): Promise<Pick<Run, 'idleCpuPercent' | 'idleFrames'>> {
  const idleFrom = cpuMs(pid);
  const idleSinceUs = Number(process.hrtime.bigint() / 1000n);
  await pause(IDLE_MS);
  const idleCpuMs = cpuMs(pid) - idleFrom;
  const {marks} = await automation.request('marks', {from: nextMark});
  const idleFrames = frames([...startMarks, ...marks], pid).filter(
    frame => frame.presentedUs != null && frame.presentedUs > idleSinceUs,
  ).length;
  return {idleCpuPercent: (idleCpuMs / IDLE_MS) * 100, idleFrames};
}

async function measure(
  automation: Automation,
  argv: string[],
  task: AppTask | null,
  idle: boolean,
): Promise<Run> {
  const started = await launch(automation, argv, 'mutter');
  const {pid} = started;
  const threads = threadCpuMs(pid);
  const done: Task | null = task != null ? await awaitTask(automation, started, task.timed) : null;
  await pause(SETTLE_MS);
  const memoryMb = pssMb(pid);
  const idleRun = idle ? await measureIdle(automation, pid, started.marks, started.nextMark) : null;
  await close(automation);
  return {
    firstFrameMs: started.firstFrameMs,
    completeMs: started.completeMs,
    framesPresented: started.framesPresented,
    startupCpuMs: started.startupCpuMs,
    memoryMb,
    ...idleRun,
    threadCpuMs: threads,
    ...done,
  };
}

function resultsDir(app: string, cpu: string | null): string {
  if (!flag('save')) {
    return path.join(BUILD_DIR, 'results', app);
  }
  const label =
    option('label') ??
    (cpu ?? 'unknown')
      .toLowerCase()
      .replace(/\(r\)|\(tm\)|with .*|\d+-core processor/g, '')
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const date = new Date().toISOString().slice(0, 10);
  return path.join(RESULTS_DIR, app, `${date}-${label}`);
}

async function benchmark(app: string, implementations: Implementation[]) {
  const task = appTask(app);
  for (const implementation of implementations) {
    const {prefix} = appPaths(app, implementation.id);
    if (!fs.existsSync(prefix)) {
      throw new Error(`${prefix} isn't built: run pnpm build --app=${app}`);
    }
  }
  const system = machine();
  const dir = resultsDir(app, system.cpu);
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  const sizes: Record<string, Size> = Object.fromEntries(
    implementations.map(each => [each.id, prefixSize(appPaths(app, each.id).prefix, each.runtime)]),
  );

  const automation = Automation.spawn(prebuiltAutomation()!);
  try {
    console.log(`\n${app}: comparing how they look`);
    const looks = await compareLooks(automation, app, implementations, path.join(dir, 'looks'));
    const different = Object.entries(looks).filter(([, {same}]) => !same);
    if (different.length > 0) {
      throw new Error(
        `${app} looks different in ${different.map(([id, {differingPixels}]) => `${id} (${differingPixels} pixels)`).join(', ')}: see ${path.join(dir, 'looks')}`,
      );
    }
    if (flag('looks')) {
      console.log(`${app} looks the same in each: see ${path.join(dir, 'looks')}`);
      return;
    }

    const runs: Record<string, Run[]> = Object.fromEntries(implementations.map(each => [each.id, []]));
    for (let round = 0; round <= RUNS; round++) {
      console.log(`${app}: ${round === 0 ? 'warming up' : `run ${round} of ${RUNS}`}`);
      for (const implementation of implementations) {
        const command = implementation.command(appPaths(app, implementation.id));
        const result = await measure(automation, command, task, round === RUNS);
        if (round > 0) {
          runs[implementation.id].push(result);
        }
      }
    }

    const summary = summarize(runs, sizes);
    const markdown = table(summary, implementations, task);
    const write = (file: string, value: unknown) =>
      fs.writeFileSync(path.join(dir, file), `${JSON.stringify(value, null, 2)}\n`);
    write('machine.json', {...system, frameworks: frameworks(app)});
    write('runs.json', runs);
    write('summary.json', {looks, summary});
    console.log(`\n${app}, median [middle half] of ${RUNS} runs, difference from C:\n\n${markdown}\n\n${dir}`);
  } finally {
    automation.close();
  }
}

const implementations = implementationsNamed(listOption('impl'));
for (const app of listOption('app') ?? listApps()) {
  await benchmark(app, implementations);
}
if (flag('save') && !flag('looks')) {
  publish();
}
