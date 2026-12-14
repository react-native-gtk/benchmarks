/**
 * Builds each app's implementations for release, into build/<app>/<implementation>.
 *
 * Usage: node harness/build.mts [--app=NAME,…] [--impl=ID,…]
 */

import {implementationsNamed} from './implementations/index.ts';
import {listOption} from './options.ts';
import {appPaths, listApps} from './paths.ts';

const apps = listOption('app') ?? listApps();
const implementations = implementationsNamed(listOption('impl'));

for (const app of apps) {
  for (const implementation of implementations) {
    console.log(`\n${app}: ${implementation.name}`);
    implementation.build(appPaths(app, implementation.id));
  }
}
