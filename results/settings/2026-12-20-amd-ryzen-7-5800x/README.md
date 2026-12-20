# Settings, 2026-12-20

The results of [Settings](../../../apps/settings/SPEC.md), measured on 2026-12-20, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.3.2.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 398 [394–399] | 398 [394–399] | 390 [390–390] | 110.2 [109.9–110.6] | 0.00 | 0.01 |
| Rust | 394 [393–401], -3 | 394 [393–401], -3 | 395 [390–400], +5 | 110.5 [110.3–110.6], +0.3 | 0.00, 0.00 | 0.56 |
| React Native GTK | 249 [247–251], -148 | 401 [397–401], +3 | 400 [400–410], +10 | 130.5 [130.0–130.8], +20.3 | 0.00, 0.00 | 21.51 (runtime 18.47) |
| GTKX | 520 [518–523], +122 | 520 [518–523], +122 | 540 [540–540], +150 | 201.4 [200.9–201.5], +91.1 | 0.00, 0.00 | 152.27 (runtime 149.09) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
