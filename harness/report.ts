/** The results of an app's runs, summed up, as JSON and as a Markdown table. */

import type {Implementation} from './implementations/index.ts';
import type {Size} from './measure/size.ts';
import {type Spread, spread} from './measure/stats.ts';

/** What one run of one implementation measured. */
export type Run = {
  firstFrameMs: number;
  completeMs: number;
  framesPresented: number;
  startupCpuMs: number;
  memoryMb: number;
  idleCpuPercent: number;
  idleFrames: number;
  /** CPU time to start, by thread, for a closer look. */
  threadCpuMs: Record<string, number>;
};

const METRICS = [
  {key: 'firstFrameMs', title: 'First frame', unit: 'ms', digits: 0},
  {key: 'completeMs', title: 'Complete', unit: 'ms', digits: 0},
  {key: 'startupCpuMs', title: 'Startup CPU', unit: 'ms', digits: 0},
  {key: 'memoryMb', title: 'Memory (PSS)', unit: 'MiB', digits: 1},
  {key: 'idleCpuPercent', title: 'Idle CPU', unit: '%', digits: 2},
] as const;

export type Summary = Record<
  string,
  Record<(typeof METRICS)[number]['key'] | 'framesPresented' | 'idleFrames', Spread> & {size: Size}
>;

export function summarize(
  runs: Record<string, Run[]>,
  sizes: Record<string, Size>,
): Summary {
  return Object.fromEntries(
    Object.entries(runs).map(([id, results]) => {
      const of = (key: keyof Run) => spread(results.map(result => result[key] as number));
      return [
        id,
        {
          firstFrameMs: of('firstFrameMs'),
          completeMs: of('completeMs'),
          framesPresented: of('framesPresented'),
          startupCpuMs: of('startupCpuMs'),
          memoryMb: of('memoryMb'),
          idleCpuPercent: of('idleCpuPercent'),
          idleFrames: of('idleFrames'),
          size: sizes[id],
        },
      ];
    }),
  );
}

const fixed = (value: number, digits: number) => value.toFixed(digits);

function signed(value: number, digits: number) {
  const text = fixed(value, digits);
  return value > 0 ? `+${text}` : text;
}

/**
 * A table of the medians, with the middle half of the runs in brackets, and
 * each implementation's difference from the first, C.
 */
export function table(summary: Summary, implementations: Implementation[]): string {
  const [reference] = implementations;
  const header = [
    '',
    ...METRICS.map(metric => `${metric.title} (${metric.unit})`),
    'Size (MiB)',
  ];
  const rows = implementations
    .filter(implementation => summary[implementation.id] != null)
    .map(implementation => {
      const results = summary[implementation.id];
      const base = summary[reference.id];
      const cells = METRICS.map(({key, digits}) => {
        const {median, p25, p75} = results[key];
        const range = `${fixed(median, digits)} [${fixed(p25, digits)}–${fixed(p75, digits)}]`;
        return implementation === reference || base == null
          ? range
          : `${range}, ${signed(median - base[key].median, digits)}`;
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
