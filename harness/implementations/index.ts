/**
 * The ways each app is written. An implementation builds an app's sources
 * into its prefix, as a release build, and says how the prefix starts it.
 */

import type {AppPaths} from '../paths.ts';
import c from './c.ts';
import gtkx from './gtkx.ts';
import reactNativeGtk from './react-native-gtk.ts';
import rust from './rust.ts';

export type Implementation = {
  /** Its directory in each app, as `c`. */
  id: string;
  /** Its name, as people know it. */
  name: string;
  /** Builds the app for release and installs it into its prefix. */
  build(paths: AppPaths): void;
  /** The command that starts the installed app. */
  command(paths: AppPaths): string[];
  /**
   * The paths in its prefix that are the runtime it ships, such as a
   * JavaScript engine, rather than the app's own code.
   */
  runtime: string[];
};

/** In the order results show them: C, the baseline, first. */
export const IMPLEMENTATIONS: Implementation[] = [c, rust, reactNativeGtk, gtkx];

export function implementationsNamed(ids: string[] | null): Implementation[] {
  if (ids == null) {
    return IMPLEMENTATIONS;
  }
  return ids.map(id => {
    const implementation = IMPLEMENTATIONS.find(candidate => candidate.id === id);
    if (implementation == null) {
      throw new Error(
        `${id} is no implementation: use ${IMPLEMENTATIONS.map(each => each.id).join(', ')}`,
      );
    }
    return implementation;
  });
}
