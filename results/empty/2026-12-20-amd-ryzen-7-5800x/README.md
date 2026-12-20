# Empty, 2026-12-20

The results of [Empty](../../../apps/empty/SPEC.md), measured on 2026-12-20, on an AMD Ryzen 7 5800X 8-Core Processor, with 15.5 GB of memory, Fedora Linux 45.20261213.0 (Silverblue), kernel 7.3.8-300.fc45.x86_64, GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.3.2.

Each cell is the median of 10 runs, the middle half of the runs in brackets, and the difference from C. Idle CPU is measured in the last run only, so it has no middle half. Lower is better in every column. [What each column measures](../../README.md).

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 239 [238–240] | 239 [238–240] | 230 [220–230] | 105.6 [105.5–105.9] | 0.00 | 0.01 |
| Rust | 241 [241–242], +2 | 241 [241–242], +2 | 230 [230–230], 0 | 105.9 [105.7–106.3], +0.3 | 0.00, 0.00 | 0.54 |
| React Native GTK | 244 [242–251], +5 | 260 [258–267], +21 | 250 [250–258], +20 | 125.0 [124.8–125.1], +19.4 | 0.00, 0.00 | 21.51 (runtime 18.47) |
| GTKX | 354 [351–359], +115 | 354 [351–359], +115 | 350 [350–350], +120 | 194.2 [194.1–194.6], +88.6 | 0.00, 0.00 | 152.27 (runtime 149.09) |

First frame is when the compositor presented the app's first frame, which can be an empty window, as React Native GTK's is: it shows its window before it renders the app. Complete is when the window is in full and the app has finished starting: the time to compare, which the README calls Startup.

- [runs.json](runs.json): every run, with each thread's CPU time
- [summary.json](summary.json): the median and middle half of each measure, unrounded, and how much the screenshots differ
- [machine.json](machine.json): the machine, and every version measured with
- [looks](looks): each implementation's screenshot, and where it differs from C's
