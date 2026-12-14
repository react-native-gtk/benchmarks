import childProcess from 'node:child_process';

/** Runs `command`, showing its output, and throws if it fails. */
export function run(command: string, args: string[], cwd: string): void {
  console.log(`$ ${[command, ...args].join(' ')}`);
  const result = childProcess.spawnSync(command, args, {cwd, stdio: 'inherit'});
  if (result.error != null) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${command} failed with status ${result.status ?? result.signal}`);
  }
}

/** What `command` prints, trimmed, or null if it can't run. */
export function output(command: string, args: string[]): string | null {
  const result = childProcess.spawnSync(command, args, {encoding: 'utf8'});
  return result.status === 0 ? result.stdout.trim() : null;
}
