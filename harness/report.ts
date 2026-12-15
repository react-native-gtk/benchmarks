/** The results of an app's runs, summed up, as JSON and as a Markdown table. */

import type {Implementation} from './implementations/index.ts';
import type {Size} from './measure/size.ts';
import type {AppTask} from './paths.ts';
import {type Spread, spread} from './measure/stats.ts';

/** What one run of one implementation measured. */
export type Run = {
  firstFrameMs: number;
  completeMs: number;
  framesPresented: number;
  startupCpuMs: number;
  memoryMb: number;
  /** Measured in the last run only. */
  idleCpuPercent?: number;
  idleFrames?: number;
  /** CPU time to start, by thread, for a closer look. */
  threadCpuMs: Record<string, number>;
  /** The task the app does by itself once it has started, if it has one. */
  taskMs?: number;
  taskCpuMs?: number;
  taskFrames?: number;
};

// What the summary holds a spread of, of every run.
const SUMMED = [
  'firstFrameMs',
  'completeMs',
  'framesPresented',
  'startupCpuMs',
  'taskMs',
  'taskCpuMs',
  'taskFrames',
  'memoryMb',
  'idleCpuPercent',
  'idleFrames',
] as const;

type Summed = (typeof SUMMED)[number];
/** `once`: measured in one run, so shown without the middle half. */
type Metric = {key: Summed; title: string; unit: string; digits: number; once?: boolean};

/** The table's metrics, with the task's, if the app has one. */
function metrics(task: AppTask | null): Metric[] {
  const taskMetrics: Metric[] = [];
  if (task?.timed) {
    taskMetrics.push({key: 'taskMs', title: task.name, unit: 'ms', digits: 0});
  }
  if (task != null) {
    taskMetrics.push({key: 'taskCpuMs', title: `${task.name} CPU`, unit: 'ms', digits: 0});
  }
  return [
    {key: 'firstFrameMs', title: 'First frame', unit: 'ms', digits: 0},
    {key: 'completeMs', title: 'Complete', unit: 'ms', digits: 0},
    {key: 'startupCpuMs', title: 'Startup CPU', unit: 'ms', digits: 0},
    ...taskMetrics,
    {key: 'memoryMb', title: 'Memory', unit: 'MiB', digits: 1},
    {key: 'idleCpuPercent', title: 'Idle CPU', unit: '%', digits: 2, once: true},
  ];
}

export type Summary = Record<
  string,
  Partial<Record<Summed, Spread>> & {size: Size}
>;

export function summarize(
  runs: Record<string, Run[]>,
  sizes: Record<string, Size>,
): Summary {
  return Object.fromEntries(
    Object.entries(runs).map(([id, results]) => {
      // Of the runs that measured it: idle CPU is measured in the last run only.
      const spreads = SUMMED.map(key => [key, results.flatMap(result => result[key] ?? [])] as const)
        .filter(([, values]) => values.length > 0)
        .map(([key, values]) => [key, spread(values)]);
      return [id, {...Object.fromEntries(spreads), size: sizes[id]}];
    }),
  );
}

const fixed = (value: number, digits: number) => value.toFixed(digits);

function signed(value: number, digits: number) {
  // A difference that rounds to zero is 0, not -0.
  const text = fixed(value, digits).replace(/^-(?=[0.]+$)/, '');
  return value > 0 ? `+${text}` : text;
}

/**
 * A table of the medians, with the middle half of the runs in brackets, and
 * each implementation's difference from the first, C.
 */
export function table(
  summary: Summary,
  implementations: Implementation[],
  task: AppTask | null,
): string {
  const [reference] = implementations;
  const columns = metrics(task);
  const header = [
    '',
    ...columns.map(metric => `${metric.title} (${metric.unit})`),
    'Size (MiB)',
  ];
  const rows = implementations
    .filter(implementation => summary[implementation.id] != null)
    .map(implementation => {
      const results = summary[implementation.id];
      const base = summary[reference.id];
      const cells = columns.map(({key, digits, once}) => {
        const {median, p25, p75} = results[key]!;
        const range = once
          ? fixed(median, digits)
          : `${fixed(median, digits)} [${fixed(p25, digits)}–${fixed(p75, digits)}]`;
        const baseSpread = base?.[key];
        return implementation === reference || baseSpread == null
          ? range
          : `${range}, ${signed(median - baseSpread.median, digits)}`;
      });
      const {totalMb, runtimeMb} = results.size;
      const size =
        runtimeMb > 0
          ? `${fixed(totalMb, 2)} (runtime ${fixed(runtimeMb, 2)})`
          : fixed(totalMb, 2);
      return [implementation.name, ...cells, size];
    });
  return markdownTable(header, rows);
}

function markdownTable(header: string[], rows: string[][]): string {
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

/** What a results folder holds, besides its page. */
export type Saved = {
  app: string;
  task: AppTask | null;
  summary: Summary;
  /** Its machine.json. */
  machine: {
    cpu: string | null;
    memoryGb: number;
    kernel: string;
    host: string | null;
    packages: Record<string, string | null>;
  };
  runs: number;
  /** The date it was measured on, as 2026-12-15. */
  date: string;
};

export const appTitle = (app: string) => app[0].toUpperCase() + app.slice(1);

// The version of a package, without its release, as 4.24.2 of 4.24.2-2.fc45.
const version = (rpm: string | null | undefined) => rpm?.replace(/-[^-]*$/, '') ?? 'unknown';

/**
 * A results folder's page, its README.md: every result, with the middle half
 * of the runs and the difference from C.
 */
export function detailPage(saved: Saved, implementations: Implementation[]): string {
  const {app, task, summary, machine, runs, date} = saved;
  const {packages} = machine;
  return `# ${appTitle(app)}, ${date}

The results of [${appTitle(app)}](../../../apps/${app}/SPEC.md), measured on ${date}, on an ${machine.cpu}, with ${machine.memoryGb} GB of memory, ${machine.host}, kernel ${machine.kernel}, GTK ${version(packages.gtk4)}, libadwaita ${version(packages.libadwaita)}, Mutter ${version(packages.mutter)} and Mesa ${version(packages['mesa-dri-drivers'])}.

Each cell is the median of ${runs} runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

${table(summary, implementations, task)}

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
`;
}

/** A table of one measure, an app a row and an implementation a column. */
function measureTable(
  apps: Saved[],
  implementations: Implementation[],
  value: (results: Summary[string]) => string,
): string {
  return markdownTable(
    ['App', ...implementations.map(implementation => implementation.name)],
    apps.map(saved => [
      appTitle(saved.app),
      ...implementations.map(implementation => {
        const results = saved.summary[implementation.id];
        return results == null ? '' : value(results);
      }),
    ]),
  );
}

/**
 * The README's results: the median of each measure a newcomer needs, one
 * number a cell. `links` names each app's results folder, from the README.
 */
export function overview(
  apps: Saved[],
  implementations: Implementation[],
  links: Record<string, string>,
): string {
  const median = (key: Summed, digits: number, unit: string) => (results: Summary[string] | undefined) =>
    results?.[key] == null ? '' : `${fixed(results[key].median, digits)} ${unit}`;
  const runtimes = implementations
    .map(implementation => {
      const sizes = apps.flatMap(saved => saved.summary[implementation.id]?.size.runtimeMb ?? []);
      const [low, high] = [Math.min(...sizes), Math.max(...sizes)].map(size => fixed(size, 2));
      return sizes.length === 0 || Number(high) === 0
        ? null
        : `${implementation.name} ${low === high ? low : `${low} to ${high}`} MiB`;
    })
    .filter(text => text != null);
  const tasks = apps.filter(saved => saved.task != null);
  const taskRows = tasks.flatMap(({task, summary}) => {
    const row = (title: string, key: Summed) => [
      title,
      ...implementations.map(implementation => median(key, 0, 'ms')(summary[implementation.id])),
    ];
    return [
      ...(task!.timed ? [row(`${task!.name}, time`, 'taskMs')] : []),
      row(`${task!.name}, CPU time`, 'taskCpuMs'),
    ];
  });
  const sections = [
    `### Startup

The time from launching the app until its window is complete and it has finished starting, including work it goes on doing after the window looks complete, such as rendering list rows below the window, ahead of scrolling.

${measureTable(apps, implementations, median('completeMs', 0, 'ms'))}`,
    `### Memory

The memory the app uses once started, or once it has done its task, counting its share of what it shares with other processes, such as GTK.

${measureTable(apps, implementations, median('memoryMb', 0, 'MiB'))}`,
    `### Size

What the app installs on top of the system's GTK and libadwaita.${runtimes.length > 0 ? ` Of that, the runtime each ships: ${runtimes.join(', ')}.` : ''}

${measureTable(apps, implementations, results => `${fixed(results.size.totalMb, 2)} MiB`)}`,
  ];
  if (tasks.length > 0) {
    sections.push(`### Tasks

How long the work an app does by itself takes, and the CPU time it uses for it.

${markdownTable(['Task', ...implementations.map(implementation => implementation.name)], taskRows)}`);
  }
  const details = apps.map(saved => `[${appTitle(saved.app)}](${links[saved.app]})`).join(', ');
  return `Lower is better in every table. Each number is the median of ${Math.max(...apps.map(saved => saved.runs))} runs.

${sections.join('\n\n')}

Each app's full results, with how much the runs vary, the difference from C, the first frame, the CPU time to start and when idle, and every run: ${details}.`;
}
