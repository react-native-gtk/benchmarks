/**
 * React Native GTK: its app's CMake project, as `build-gtk` builds it in
 * Flatpak, here with the system's libraries. A release build runs its
 * JavaScript as Hermes bytecode, on the published prebuilt host.
 */

import fs from 'node:fs';
import path from 'node:path';

import {run} from '../command.ts';
import type {Implementation} from './index.ts';

const reactNativeGtk: Implementation = {
  id: 'react-native-gtk',
  name: 'React Native GTK',
  build({source, build, prefix}) {
    run('npm', ['ci', '--no-audit', '--no-fund'], source);
    const modules = path.join(source, 'node_modules', '@react-native-gtk');
    run(
      'cmake',
      [
        '-S',
        path.join(modules, 'gtk', 'host', 'app'),
        '-B',
        build,
        '-G',
        'Ninja',
        `-DRNGTK_APP_DIR=${source}`,
        `-DRNGTK_PREBUILT_DIR=${path.join(modules, 'host-linux-x64')}`,
        '-DCMAKE_C_COMPILER=clang',
        '-DCMAKE_CXX_COMPILER=clang++',
        '-DCMAKE_BUILD_TYPE=Release',
        `-DCMAKE_INSTALL_PREFIX=${prefix}`,
        '-DCMAKE_INSTALL_LIBDIR=lib',
      ],
      source,
    );
    run('cmake', ['--build', build], source);
    fs.rmSync(prefix, {recursive: true, force: true});
    run('cmake', ['--install', build], source);
  },
  command: ({app, prefix}) => [path.join(prefix, 'bin', app)],
  // The host, Hermes and JSI, which every app ships.
  runtime: ['lib'],
};

export default reactNativeGtk;
