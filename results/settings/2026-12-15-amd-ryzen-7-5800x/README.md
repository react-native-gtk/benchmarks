# Settings, 2026-12-15

The results of [Settings](../../../apps/settings/SPEC.md), measured on 2026-12-15, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.2.8.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 437 [435–437] | 437 [435–437] | 430 [430–430] | 109.9 [109.5–110.3] | 0.00 | 0.01 |
| Rust | 437 [433–439], 0 | 437 [433–439], 0 | 430 [430–438], 0 | 109.9 [109.7–110.0], +0.0 | 0.00, 0.00 | 0.56 |
| React Native GTK | 265 [263–267], -172 | 447 [445–450], +10 | 440 [440–448], +10 | 129.6 [129.3–129.7], +19.7 | 0.00, 0.00 | 21.58 (runtime 19.15) |
| GTKX | 554 [551–557], +117 | 554 [551–557], +117 | 570 [570–570], +140 | 196.9 [196.4–197.1], +87.0 | 0.00, 0.00 | 151.28 (runtime 148.22) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
