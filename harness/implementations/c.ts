/** C, with Meson: `-O2` without debug information, as its meson.build sets. */

import fs from 'node:fs';
import path from 'node:path';

import {run} from '../command.ts';
import type {Implementation} from './index.ts';

const c: Implementation = {
  id: 'c',
  name: 'C',
  build({source, build, prefix}) {
    if (!fs.existsSync(path.join(build, 'build.ninja'))) {
      run('meson', ['setup', build, source, `--prefix=${prefix}`], source);
    }
    fs.rmSync(prefix, {recursive: true, force: true});
    run('meson', ['install', '-C', build], source);
  },
  command: ({app, prefix}) => [path.join(prefix, 'bin', app)],
  runtime: [],
};

export default c;
