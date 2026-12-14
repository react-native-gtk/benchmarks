/**
 * Where things are: each app's sources, apps/<app>/<implementation>, and what
 * the build makes of them, build/<app>/<implementation> (the installed app,
 * its prefix) and build/<app>/<implementation>-build (the build's own files).
 */

import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const APPS_DIR = path.join(ROOT, 'apps');
export const BUILD_DIR = path.join(ROOT, 'build');
export const RESULTS_DIR = path.join(ROOT, 'results');

/** The apps, by their directory's name: each directory of apps/ with a SPEC.md. */
export function listApps(): string[] {
  return fs
    .readdirSync(APPS_DIR, {withFileTypes: true})
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(APPS_DIR, entry.name, 'SPEC.md')))
    .map(entry => entry.name)
    .sort();
}

/** An implementation of an app: its sources, its build's files and its prefix. */
export type AppPaths = {app: string; source: string; build: string; prefix: string};

export function appPaths(app: string, implementation: string): AppPaths {
  return {
    app,
    source: path.join(APPS_DIR, app, implementation),
    build: path.join(BUILD_DIR, app, `${implementation}-build`),
    prefix: path.join(BUILD_DIR, app, implementation),
  };
}

/** A task the app does by itself once it has started. */
export type AppTask = {
  /** Its name, for the results' columns. */
  name: string;
  /**
   * Whether how long it takes is a result, as for a sort; not for updates on
   * a timer, which take as long as the timer says.
   */
  timed: boolean;
};

/**
 * The task the app does by itself once it has started, if any, from
 * apps/<app>/bench.json: {"task": "Sort"}, or {"task": "Updates", "timed": false}.
 */
export function appTask(app: string): AppTask | null {
  const file = path.join(APPS_DIR, app, 'bench.json');
  if (!fs.existsSync(file)) {
    return null;
  }
  const {task, timed} = JSON.parse(fs.readFileSync(file, 'utf8')) as {task?: string; timed?: boolean};
  return task == null ? null : {name: task, timed: timed ?? true};
}
