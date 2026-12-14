/**
 * What the results were measured on: the machine, the system's libraries and
 * tools, and the versions of what each implementation was built with.
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {output} from './command.ts';
import {ROOT, appPaths} from './paths.ts';

const SYSTEM_PACKAGES = [
  'gtk4',
  'libadwaita',
  'glib2',
  'mutter',
  'mesa-dri-drivers',
  'mesa-vulkan-drivers',
];

function readOr(file: string, fallback: string | null = null): string | null {
  try {
    return fs.readFileSync(file, 'utf8').trim();
  } catch {
    return fallback;
  }
}

function osName(file: string): string | null {
  return readOr(file)?.match(/^PRETTY_NAME="?(.*?)"?$/m)?.[1] ?? null;
}

// The GPUs, as the kernel's DRM devices know them: their PCI IDs and driver.
function gpus() {
  return fs
    .readdirSync('/sys/class/drm')
    .filter(name => /^card\d+$/.test(name))
    .map(name => {
      const device = path.join('/sys/class/drm', name, 'device');
      let driver: string | null = null;
      try {
        driver = path.basename(fs.readlinkSync(path.join(device, 'driver')));
      } catch {
        // No driver.
      }
      return {
        card: name,
        vendor: readOr(path.join(device, 'vendor')),
        device: readOr(path.join(device, 'device')),
        driver,
      };
    });
}

function lockedVersions(lockfile: string, names: string[]): Record<string, string> {
  const packages = JSON.parse(fs.readFileSync(lockfile, 'utf8')).packages ?? {};
  return Object.fromEntries(
    names
      .map(name => [name, packages[`node_modules/${name}`]?.version])
      .filter(([, version]) => version != null),
  );
}

function crateVersions(lockfile: string, names: string[]): Record<string, string> {
  const versions: Record<string, string> = {};
  for (const block of fs.readFileSync(lockfile, 'utf8').split('[[package]]')) {
    const name = block.match(/^name = "(.*)"$/m)?.[1];
    const version = block.match(/^version = "(.*)"$/m)?.[1];
    if (name != null && version != null && names.includes(name)) {
      versions[name] = version;
    }
  }
  return versions;
}

/** What `app`'s implementations were built with. */
export function frameworks(app: string) {
  const rust = appPaths(app, 'rust').source;
  const reactNativeGtk = appPaths(app, 'react-native-gtk').source;
  const gtkx = appPaths(app, 'gtkx').source;
  return {
    rust: crateVersions(path.join(rust, 'Cargo.lock'), ['gtk4', 'libadwaita', 'glib']),
    'react-native-gtk': lockedVersions(path.join(reactNativeGtk, 'package-lock.json'), [
      '@react-native-gtk/gtk',
      '@react-native-gtk/adwaita',
      '@react-native-gtk/host-linux-x64',
      'react-native',
      'react',
    ]),
    gtkx: lockedVersions(path.join(gtkx, 'package-lock.json'), [
      '@gtkx/react',
      '@gtkx/native',
      '@gtkx/cli',
      'react',
    ]),
  };
}

export function machine() {
  const cpus = os.cpus();
  const automation = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, 'node_modules/@react-native-gtk/automation/package.json'),
      'utf8',
    ),
  );
  return {
    cpu: cpus[0]?.model ?? null,
    threads: cpus.length,
    governor: readOr('/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor'),
    memoryGb: Math.round((os.totalmem() / 1024 ** 3) * 10) / 10,
    gpus: gpus(),
    kernel: os.release(),
    // The toolbox's system, and the host's it runs on.
    system: osName('/etc/os-release'),
    host: osName('/run/host/etc/os-release'),
    packages: Object.fromEntries(
      SYSTEM_PACKAGES.map(name => [name, output('rpm', ['-q', '--qf', '%{VERSION}-%{RELEASE}', name])]),
    ),
    tools: {
      node: process.version,
      rustc: output('rustc', ['--version']),
      clang: output('clang', ['--version'])?.split('\n')[0] ?? null,
      gcc: output('gcc', ['-dumpfullversion']),
      meson: output('meson', ['--version']),
      automation: automation.version,
    },
  };
}
