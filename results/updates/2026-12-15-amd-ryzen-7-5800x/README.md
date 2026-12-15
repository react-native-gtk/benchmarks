# Updates, 2026-12-15

The results of [Updates](../../../apps/updates/SPEC.md), measured on 2026-12-15, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.2.8.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Updates CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C | 383 [380–384] | 383 [380–384] | 370 [370–378] | 450 [440–450] | 107.9 [107.7–108.1] | 0.00 | 0.01 |
| Rust | 381 [380–387], -2 | 381 [380–387], -2 | 370 [370–378], 0 | 450 [440–450], 0 | 108.2 [108.1–108.3], +0.3 | 0.00, 0.00 | 0.56 |
| React Native GTK | 269 [267–273], -114 | 404 [401–411], +20 | 400 [393–400], +30 | 385 [380–390], -65 | 136.2 [136.1–136.8], +28.3 | 0.00, 0.00 | 21.58 (runtime 19.15) |
| GTKX | 493 [492–496], +110 | 493 [492–496], +110 | 490 [490–500], +120 | 540 [540–550], +90 | 208.4 [207.8–208.8], +100.5 | 0.00, 0.00 | 151.28 (runtime 148.22) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
