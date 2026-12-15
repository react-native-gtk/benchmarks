# List, 2026-12-15

The results of [List](../../../apps/list/SPEC.md), measured on 2026-12-15, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.2.8.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 326 [324–328] | 326 [324–328] | 330 [330–330] | 111.1 [110.4–111.4] | 0.00 | 0.03 |
| Rust | 326 [324–327], 0 | 326 [324–327], 0 | 330 [330–330], 0 | 112.4 [112.0–112.6], +1.3 | 0.00, 0.00 | 0.65 |
| React Native GTK | 268 [265–268], -59 | 824 [821–826], +497 | 410 [410–420], +80 | 134.9 [134.8–135.1], +23.9 | 0.00, 0.00 | 21.59 (runtime 19.15) |
| GTKX | 559 [554–561], +233 | 559 [554–561], +233 | 660 [653–660], +330 | 226.7 [226.2–227.1], +115.7 | 0.00, 0.00 | 151.39 (runtime 148.22) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
