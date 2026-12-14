/** The command line's `--name=value` options. */

export function option(name: string): string | null {
  const prefix = `--${name}=`;
  return process.argv.find(arg => arg.startsWith(prefix))?.slice(prefix.length) ?? null;
}

export function listOption(name: string): string[] | null {
  return option(name)?.split(',') ?? null;
}

export function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}
