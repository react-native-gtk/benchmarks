# List, 2026-12-20

The results of [List](../../../apps/list/SPEC.md), measured on 2026-12-20, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.3.2.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 298 [295–299] | 298 [295–299] | 310 [303–310] | 113.0 [112.7–113.1] | 0.00 | 0.03 |
| Rust | 298 [297–300], +0 | 298 [297–300], +0 | 310 [300–310], 0 | 114.4 [114.1–114.7], +1.4 | 0.00, 0.00 | 0.65 |
| React Native GTK | 248 [246–253], -50 | 794 [793–799], +496 | 390 [383–390], +80 | 136.0 [135.9–136.1], +23.1 | 0.00, 0.00 | 21.52 (runtime 18.47) |
| GTKX | 573 [570–579], +275 | 573 [570–579], +275 | 680 [680–688], +370 | 237.2 [237.0–238.2], +124.3 | 0.00, 0.00 | 152.38 (runtime 149.09) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
