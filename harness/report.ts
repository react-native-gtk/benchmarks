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
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}
