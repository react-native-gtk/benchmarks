/** Rust, with gtk-rs: Cargo's release profile. */

import fs from 'node:fs';
import path from 'node:path';

import {run} from '../command.ts';
import type {Implementation} from './index.ts';

const rust: Implementation = {
  id: 'rust',
  name: 'Rust',
  build({app, source, build, prefix}) {
    run('cargo', ['build', '--release', '--locked', '--target-dir', build], source);
    fs.rmSync(prefix, {recursive: true, force: true});
    fs.mkdirSync(path.join(prefix, 'bin'), {recursive: true});
    fs.copyFileSync(path.join(build, 'release', app), path.join(prefix, 'bin', app));
  },
  command: ({app, prefix}) => [path.join(prefix, 'bin', app)],
  runtime: [],
};

export default rust;
