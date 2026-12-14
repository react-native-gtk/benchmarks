# React Native GTK Benchmarks

The same GNOME apps, written four ways, and what each way costs on top of GTK:

- **C**, with GTK and libadwaita's own API
- **Rust**, with [gtk-rs](https://gtk-rs.org)
- **React Native GTK**, [React Native](https://reactnative.dev) on GTK 4
  ([react-native-gtk.dev](https://react-native-gtk.dev))
- **GTKX**, React on GTK 4, on Node.js ([gtkx.dev](https://gtkx.dev))

Every implementation draws real GTK and libadwaita widgets, so what differs between them is only the
language and the framework. Each is written the way that framework's own documentation writes
apps, and each app's implementations look the same: the benchmark compares their screenshots,
pixel by pixel, before it measures anything, and stops if more than 0.01% of the pixels differ,
as text can place a glyph a fraction of a pixel apart.

## Apps

| App | What it shows |
| --- | --- |
| [Empty](apps/empty/SPEC.md) | A window with a header bar: each framework's fixed cost |
| [Settings](apps/settings/SPEC.md) | A settings page of 50 switch rows in 5 groups |
| [List](apps/list/SPEC.md) | A list of 10,000 rows, each with an icon, a title and a subtitle |
| [Sort](apps/sort/SPEC.md) | A list of 100,000 such rows, which sorts itself by title 3 seconds after it starts |
| [Updates](apps/updates/SPEC.md) | A list of 20 processes, whose CPU use it updates 10 times a second for 10 seconds |

## What Is Measured

Each implementation runs on Mutter, GNOME's compositor, headless, drawing on the machine's GPU, as
on a desktop. Everything is measured from outside the app, with no code in it: its frames from
the marks GTK makes of each frame and of when the compositor presented it, which the
[automation tool](https://www.npmjs.com/package/@react-native-gtk/automation) collects, and its CPU
time and memory from `/proc`.

| Measure | What it is |
| --- | --- |
| First frame | From the app's process starting until the compositor presented its first frame |
| Complete | Until the compositor presented the last frame before the app went quiet, drawing nothing and using no CPU for 500 ms: the window in full, which can be later than the first frame when that frame is empty, and the app done starting, which can be later still when it goes on working after the window looks complete, as React Native's `FlatList` renders rows below the window, ahead of scrolling |
| Startup CPU | The CPU time the app used until then, in all its threads |
| Task | For an app that does something by itself once started, named in its `bench.json`, such as Sort's sort: from when it starts using the CPU until the compositor presented the last frame before it went quiet again; not for a task on a timer, such as Updates' updates, which takes as long as its timer |
| Task CPU | The CPU time the app used for it |
| Memory | Its proportional set size (PSS), 1 second after it is complete, or has done its task: its own memory, and its share of what it shares with other processes, such as GTK |
| Idle CPU | The CPU time it used over the next 10 seconds, doing nothing |
| Size | What it installs on top of the system's GTK and libadwaita, and how much of that is a runtime it ships, such as Hermes or Node.js |

Each implementation runs once to warm the system's caches, then 10 times, taking turns with the
others. Results show the median, the middle half of the runs in brackets, and the difference from
C. Every run is in the results' `runs.json`.

Builds are release builds: C with `-O2`, Rust with Cargo's release profile, React Native GTK's
JavaScript as Hermes bytecode on its published prebuilt host, and GTKX's production bundle.

## Running It

It builds and runs in a [Toolbx](https://containertoolbx.org) container of Fedora 45, which needs:

```sh
sudo dnf install gtk4-devel libadwaita-devel gobject-introspection-devel meson gcc clang cmake ninja-build mutter mesa-dri-drivers mesa-vulkan-drivers
```

with [Rust](https://rustup.rs), [Node.js](https://nodejs.org) 26.7 or later, and
[pnpm](https://pnpm.io). Then:

```sh
pnpm install
pnpm build          # every app, every implementation: --app=settings, --impl=c,rust
pnpm bench          # measures them, into build/results
pnpm bench --save   # into results/, to publish
```

Results name the machine and every version they were measured with, in `machine.json`.
