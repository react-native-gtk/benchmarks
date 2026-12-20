# Sort, 2026-12-20

The results of [Sort](../../../apps/sort/SPEC.md), measured on 2026-12-20, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.3.2.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Sort (ms) | Sort CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | 323 [320–325] | 323 [320–325] | 330 [330–330] | 111 [111–112] | 110 [110–110] | 128.1 [127.8–128.3] | 0.00 | 0.03 |
| Rust | 333 [332–334], +11 | 333 [332–334], +11 | 340 [340–340], +10 | 83 [82–84], -28 | 80 [80–80], -30 | 139.2 [139.0–139.5], +11.1 | 0.00, 0.00 | 0.68 |
| React Native GTK | 249 [248–251], -74 | 796 [795–799], +473 | 430 [430–430], +100 | 211 [211–212], +100 | 210 [210–210], +100 | 150.4 [150.2–150.7], +22.4 | 0.00, 0.00 | 21.53 (runtime 18.47) |
| GTKX | 632 [627–640], +309 | 632 [627–640], +309 | 780 [770–780], +450 | 295 [292–299], +184 | 440 [433–448], +330 | 325.5 [324.9–325.6], +197.4 | 0.00, 0.00 | 152.39 (runtime 149.09) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
