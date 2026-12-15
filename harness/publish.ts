/**
 * Writes the published results' pages: each results folder's README.md, and
 * the README's results, between its `<!-- results -->` and
 * `<!-- /results -->` lines, from each app's latest results.
 */

import fs from 'node:fs';
import path from 'node:path';

import {IMPLEMENTATIONS} from './implementations/index.ts';
import {type Saved, detailPage, overview} from './report.ts';
import {RESULTS_DIR, ROOT, appTask, listApps} from './paths.ts';

// The order the README shows the apps in, simplest first; others follow.
const ORDER = ['empty', 'settings', 'list', 'sort', 'updates'];

const readJson = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8'));

/** A results folder, as results/sort/2026-12-15-amd-ryzen-7-5800x. */
export function readSaved(app: string, dir: string): Saved {
  const runs: Record<string, unknown[]> = readJson(path.join(dir, 'runs.json'));
  return {
    app,
    task: appTask(app),
    summary: readJson(path.join(dir, 'summary.json')).summary,
    machine: readJson(path.join(dir, 'machine.json')),
    runs: Math.max(...Object.values(runs).map(each => each.length)),
    date: path.basename(dir).slice(0, 10),
  };
}

export function writePage(dir: string, saved: Saved) {
  const implementations = IMPLEMENTATIONS.filter(each => saved.summary[each.id] != null);
  fs.writeFileSync(path.join(dir, 'README.md'), detailPage(saved, implementations));
}

// Each app's latest results folder, by its name, which starts with its date.
function latest(app: string): string | null {
  const dir = path.join(RESULTS_DIR, app);
  if (!fs.existsSync(dir)) {
    return null;
  }
  const [newest] = fs
    .readdirSync(dir, {withFileTypes: true})
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort()
    .reverse();
  return newest == null ? null : path.join(dir, newest);
}

export function publish() {
  const apps = listApps().toSorted(
    (a, b) => (ORDER.indexOf(a) + 1 || Infinity) - (ORDER.indexOf(b) + 1 || Infinity),
  );
  const saved: Saved[] = [];
  const links: Record<string, string> = {};
  for (const app of apps) {
    const dir = latest(app);
    if (dir == null) {
      continue;
    }
    const results = readSaved(app, dir);
    writePage(dir, results);
    saved.push(results);
    links[app] = path.relative(ROOT, dir);
  }
  const readme = path.join(ROOT, 'README.md');
  const text = fs.readFileSync(readme, 'utf8');
  const section = /(<!-- results -->)[\s\S]*?(<!-- \/results -->)/;
  if (!section.test(text)) {
    throw new Error('README.md has no <!-- results --> and <!-- /results --> lines');
  }
  const implementations = IMPLEMENTATIONS.filter(each =>
    saved.some(results => results.summary[each.id] != null),
  );
  fs.writeFileSync(
    readme,
    text.replace(section, (_, start, end) => `${start}\n\n${overview(saved, implementations, links)}\n\n${end}`),
  );
}
