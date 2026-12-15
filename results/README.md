# How It Is Measured

Each implementation runs on Mutter, GNOME's compositor, headless, drawing on the machine's GPU, as
on a desktop. Everything is measured from outside the app, with no code in it: its frames from
the marks GTK makes of each frame and of when the compositor presented it, which the
[automation tool](https://www.npmjs.com/package/@react-native-gtk/automation) collects, and its CPU
time and memory from `/proc`.

Before measuring anything, the benchmark compares the screenshots of each app's implementations,
pixel by pixel, and stops if more than 0.01% of the pixels differ, as text can place a glyph a
fraction of a pixel apart. Each results folder keeps the screenshots, in `looks`.

| Measure | What it is |
| --- | --- |
| First frame | From the app's process starting until the compositor presented its first frame |
| Complete | Until the compositor presented the last frame before the app went quiet, drawing nothing and using no CPU for 500 ms: the window in full, which can be later than the first frame when that frame is empty, and the app done starting, which can be later still when it goes on working after the window looks complete, as React Native's `FlatList` renders rows below the window, ahead of scrolling. The README calls it Startup |
| Startup CPU | The CPU time the app used until then, in all its threads |
| Task | For an app that does something by itself once started, named in its `bench.json`, such as Sort's sort: from when it starts using the CPU until the compositor presented the last frame before it went quiet again; not for a task on a timer, such as Updates' updates, which takes as long as its timer |
| Task CPU | The CPU time the app used for it |
| Memory | Its proportional set size (PSS), 1 second after it is complete, or has done its task: its own memory, and its share of what it shares with other processes, such as GTK |
| Idle CPU | The CPU time it used over the next 10 seconds, doing nothing, in the last run only |
| Size | What it installs on top of the system's GTK and libadwaita, and how much of that is a runtime it ships, such as Hermes or Node.js |

Each implementation runs once to warm the system's caches, then 10 times, taking turns with the
others. Each results folder's page shows the median, the middle half of the runs in brackets, and
the difference from C. Every run is in its `runs.json`. Idle CPU is measured in the last run only,
as an idle app's CPU time hardly varies from run to run.

Builds are release builds: C with `-O2`, Rust with Cargo's release profile, React Native GTK's
JavaScript as Hermes bytecode on its published prebuilt host, and GTKX's production bundle.

Results are in a folder for each app, then for each time and machine they were measured on, as
`sort/2026-12-15-amd-ryzen-7-5800x`, which names every version measured with in its
`machine.json`.
