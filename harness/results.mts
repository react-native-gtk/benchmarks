/**
 * Writes the published results' pages, and the README's results, from each
 * app's latest results under results/, as `pnpm bench --save` does.
 *
 * Usage: node harness/results.mts
 */

import {publish} from './publish.ts';

publish();
