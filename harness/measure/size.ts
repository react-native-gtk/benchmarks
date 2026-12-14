/**
 * What an app adds to the system it runs on: the files in its prefix, as a
 * Flatpak's /app would hold them, without the libraries the system provides,
 * such as GTK and libadwaita.
 */

import fs from 'node:fs';
import path from 'node:path';

export type Size = {
  /** Every file of the prefix, in MiB. */
  totalMb: number;
  /** The runtime it ships, such as a JavaScript engine, in MiB. */
  runtimeMb: number;
  /** The app's own code, the rest, in MiB. */
  appMb: number;
};

function filesUnder(dir: string): string[] {
  return fs
    .readdirSync(dir, {recursive: true, withFileTypes: true})
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name));
}

/** The size of the prefix, with the paths in `runtime` (globs, from the prefix) as its runtime. */
export function prefixSize(prefix: string, runtime: string[]): Size {
  const runtimeFiles = new Set(
    runtime.flatMap(pattern =>
      fs.globSync(pattern, {cwd: prefix}).flatMap(match => {
        const file = path.join(prefix, match);
        return fs.statSync(file).isDirectory() ? filesUnder(file) : [file];
      }),
    ),
  );
  let total = 0;
  let runtimeBytes = 0;
  for (const file of filesUnder(prefix)) {
    const bytes = fs.statSync(file).size;
    total += bytes;
    if (runtimeFiles.has(file)) {
      runtimeBytes += bytes;
    }
  }
  const mb = (bytes: number) => bytes / (1024 * 1024);
  return {totalMb: mb(total), runtimeMb: mb(runtimeBytes), appMb: mb(total - runtimeBytes)};
}
