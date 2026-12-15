# Sort, 2026-12-15

The results of [Sort](../../../apps/sort/SPEC.md), measured on 2026-12-15, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.2.8.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Sort (ms) | Sort CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | 348 [347–349] | 348 [347–349] | 355 [350–360] | 113 [112–113] | 110 [110–110] | 127.4 [126.5–127.8] | 0.00 | 0.03 |
| Rust | 359 [357–363], +11 | 359 [357–363], +11 | 360 [360–368], +5 | 86 [85–86], -27 | 80 [80–90], -30 | 137.6 [137.1–137.8], +10.1 | 0.00, 0.00 | 0.68 |
| React Native GTK | 267 [265–269], -81 | 824 [822–829], +476 | 460 [460–460], +105 | 215 [214–217], +102 | 210 [210–218], +100 | 150.0 [149.5–150.1], +22.6 | 0.00, 0.00 | 21.60 (runtime 19.15) |
| GTKX | 616 [610–622], +268 | 616 [610–622], +268 | 750 [750–750], +395 | 288 [286–293], +175 | 425 [413–430], +315 | 316.9 [316.2–317.5], +189.4 | 0.10, +0.10 | 151.39 (runtime 148.22) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
