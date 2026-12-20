# Updates, 2026-12-20

The results of [Updates](../../../apps/updates/SPEC.md), measured on 2026-12-20, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.3.2.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Updates CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C | 343 [342–345] | 343 [342–345] | 330 [330–330] | 445 [440–450] | 107.6 [107.3–108.0] | 0.00 | 0.01 |
| Rust | 343 [342–344], +0 | 343 [342–344], +0 | 330 [330–338], 0 | 440 [440–440], -5 | 108.1 [107.8–108.4], +0.5 | 0.00, 0.00 | 0.56 |
| React Native GTK | 247 [244–249], -96 | 363 [360–365], +20 | 360 [353–360], +30 | 370 [370–378], -75 | 136.9 [136.4–137.0], +29.4 | 0.00, 0.00 | 21.51 (runtime 18.47) |
| GTKX | 459 [457–464], +116 | 459 [457–464], +116 | 470 [463–470], +140 | 560 [560–568], +115 | 211.7 [211.6–212.1], +104.2 | 0.00, 0.00 | 152.27 (runtime 149.09) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
