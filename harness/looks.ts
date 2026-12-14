/**
 * Whether every implementation of an app looks the same: a screenshot of each
 * window, on the automation tool's own compositor, once it has done its task
 * if it has one, compared pixel by pixel with the first implementation's, C's.
 */

import fs from 'node:fs';
import path from 'node:path';

import type {Automation} from '@react-native-gtk/automation';
import pixelmatch from 'pixelmatch';
import {PNG} from 'pngjs';

import type {Implementation} from './implementations/index.ts';
import {close, launch} from './measure/launch.ts';
import {awaitTask} from './measure/task.ts';
import {appPaths, appTask} from './paths.ts';

// How far apart two pixels' colors may be, from 0 to 1, before they differ.
const THRESHOLD = 0.1;
// How many of the window's pixels may differ, as a share: text laid out
// separately can place a glyph a fraction of a pixel apart, which no one sees.
const MAXIMUM_DIFFERING_SHARE = 0.0001;

export type Looks = Record<string, {differingPixels: number; same: boolean}>;

/** Screenshots each implementation of `app` into `dir`, with a diff of each from the first. */
export async function compareLooks(
  automation: Automation,
  app: string,
  implementations: Implementation[],
  dir: string,
): Promise<Looks> {
  fs.mkdirSync(dir, {recursive: true});
  const images = new Map<string, PNG>();
  for (const implementation of implementations) {
    const started = await launch(
      automation,
      implementation.command(appPaths(app, implementation.id)),
      'automation',
    );
    const task = appTask(app);
    if (task != null) {
      await awaitTask(automation, started, task.timed);
    }
    const shot = await automation.request('screenshot', {area: 'window', timeoutMs: 10_000});
    await close(automation);
    const file = path.join(dir, `${implementation.id}.png`);
    fs.writeFileSync(file, Buffer.from(shot.png, 'base64'));
    images.set(implementation.id, PNG.sync.read(fs.readFileSync(file)));
  }
  const [reference, ...others] = implementations;
  const expected = images.get(reference.id)!;
  const looks: Looks = {[reference.id]: {differingPixels: 0, same: true}};
  const allowed = expected.width * expected.height * MAXIMUM_DIFFERING_SHARE;
  for (const implementation of others) {
    const actual = images.get(implementation.id)!;
    if (actual.width !== expected.width || actual.height !== expected.height) {
      looks[implementation.id] = {differingPixels: expected.width * expected.height, same: false};
      continue;
    }
    const diff = new PNG({width: expected.width, height: expected.height});
    const differingPixels = pixelmatch(
      expected.data,
      actual.data,
      diff.data,
      expected.width,
      expected.height,
      {threshold: THRESHOLD},
    );
    looks[implementation.id] = {differingPixels, same: differingPixels <= allowed};
    fs.writeFileSync(path.join(dir, `${implementation.id}-diff.png`), PNG.sync.write(diff));
  }
  return looks;
}
