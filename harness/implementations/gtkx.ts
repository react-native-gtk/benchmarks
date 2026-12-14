/**
 * GTKX: `gtkx build`'s bundle and native addon, run by Node.js, as its
 * packages ship an app with the Node.js it runs on. That Node.js is the one
 * running the harness, which GTKX needs to be 26.7 or later.
 */

import fs from 'node:fs';
import path from 'node:path';

import {run} from '../command.ts';
import type {Implementation} from './index.ts';

const MINIMUM_NODE = [26, 7];

function checkNode() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < MINIMUM_NODE[0] || (major === MINIMUM_NODE[0] && minor < MINIMUM_NODE[1])) {
    throw new Error(`GTKX needs Node.js ${MINIMUM_NODE.join('.')} or later, not ${process.version}`);
  }
}

const gtkx: Implementation = {
  id: 'gtkx',
  name: 'GTKX',
  build({app, source, prefix}) {
    checkNode();
    run('npm', ['ci', '--no-audit', '--no-fund'], source);
    run('npm', ['run', 'build'], source);
    fs.rmSync(prefix, {recursive: true, force: true});
    fs.mkdirSync(path.join(prefix, 'bin'), {recursive: true});
    fs.copyFileSync(process.execPath, path.join(prefix, 'bin', 'node'));
    fs.cpSync(path.join(source, 'dist'), path.join(prefix, 'lib', app), {recursive: true});
  },
  command: ({app, prefix}) => [
    path.join(prefix, 'bin', 'node'),
    path.join(prefix, 'lib', app, 'bundle.mjs'),
  ],
  // Node.js, and GTKX's native addon, which calls GTK.
  runtime: ['bin/node', 'lib/*/gtkx.node'],
};

export default gtkx;
