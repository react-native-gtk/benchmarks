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
| Idle CPU | The CPU time it used over the next 10 seconds, doing nothing, in the last run only |
| Size | What it installs on top of the system's GTK and libadwaita, and how much of that is a runtime it ships, such as Hermes or Node.js |

Each implementation runs once to warm the system's caches, then 10 times, taking turns with the
others. Results show the median, the middle half of the runs in brackets, and the difference from
C. Every run is in the results' `runs.json`. Idle CPU is measured in the last run only, as an idle
app's CPU time hardly varies from run to run.

Builds are release builds: C with `-O2`, Rust with Cargo's release profile, React Native GTK's
JavaScript as Hermes bytecode on its published prebuilt host, and GTKX's production bundle.

## Results

Measured on 2026-12-15, on an AMD Ryzen 7 5800X with an AMD Radeon RX 6600-series GPU (Navi 23, amdgpu), 16 GB of memory, Fedora 45 (Silverblue, kernel 7.3.8), GTK 4.24.2, libadwaita 1.10.0, Mutter 51.2 and Mesa 26.2.8. Each cell is the median, the middle half of the runs in brackets, and the difference from C. Every version, and every run, is in each app's folder under [results](results).

### Empty

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 263 [261–264] | 263 [261–264] | 250 [243–250] | 104.0 [103.7–104.4] | 0.00 | 0.01 |
| Rust | 259 [258–261], -4 | 259 [258–261], -4 | 250 [250–250], 0 | 103.9 [103.5–104.5], 0.0 | 0.00, 0.00 | 0.54 |
| React Native GTK | 266 [265–270], +3 | 282 [281–287], +19 | 270 [270–280], +20 | 124.8 [124.3–124.9], +20.8 | 0.00, 0.00 | 21.58 (runtime 19.15) |
| GTKX | 371 [369–374], +109 | 371 [369–374], +109 | 360 [360–368], +110 | 191.3 [190.8–191.9], +87.4 | 0.00, 0.00 | 151.28 (runtime 148.22) |

[Runs, versions and screenshots](results/empty/2026-12-15-amd-ryzen-7-5800x)

### Settings

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 437 [435–437] | 437 [435–437] | 430 [430–430] | 109.9 [109.5–110.3] | 0.00 | 0.01 |
| Rust | 437 [433–439], 0 | 437 [433–439], 0 | 430 [430–438], 0 | 109.9 [109.7–110.0], +0.0 | 0.00, 0.00 | 0.56 |
| React Native GTK | 265 [263–267], -172 | 447 [445–450], +10 | 440 [440–448], +10 | 129.6 [129.3–129.7], +19.7 | 0.00, 0.00 | 21.58 (runtime 19.15) |
| GTKX | 554 [551–557], +117 | 554 [551–557], +117 | 570 [570–570], +140 | 196.9 [196.4–197.1], +87.0 | 0.00, 0.00 | 151.28 (runtime 148.22) |

[Runs, versions and screenshots](results/settings/2026-12-15-amd-ryzen-7-5800x)

### List

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- |
| C | 326 [324–328] | 326 [324–328] | 330 [330–330] | 111.1 [110.4–111.4] | 0.00 | 0.03 |
| Rust | 326 [324–327], 0 | 326 [324–327], 0 | 330 [330–330], 0 | 112.4 [112.0–112.6], +1.3 | 0.00, 0.00 | 0.65 |
| React Native GTK | 268 [265–268], -59 | 824 [821–826], +497 | 410 [410–420], +80 | 134.9 [134.8–135.1], +23.9 | 0.00, 0.00 | 21.59 (runtime 19.15) |
| GTKX | 559 [554–561], +233 | 559 [554–561], +233 | 660 [653–660], +330 | 226.7 [226.2–227.1], +115.7 | 0.00, 0.00 | 151.39 (runtime 148.22) |

[Runs, versions and screenshots](results/list/2026-12-15-amd-ryzen-7-5800x)

### Sort

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Sort (ms) | Sort CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | 348 [347–349] | 348 [347–349] | 355 [350–360] | 113 [112–113] | 110 [110–110] | 127.4 [126.5–127.8] | 0.00 | 0.03 |
| Rust | 359 [357–363], +11 | 359 [357–363], +11 | 360 [360–368], +5 | 86 [85–86], -27 | 80 [80–90], -30 | 137.6 [137.1–137.8], +10.1 | 0.00, 0.00 | 0.68 |
| React Native GTK | 267 [265–269], -81 | 824 [822–829], +476 | 460 [460–460], +105 | 215 [214–217], +102 | 210 [210–218], +100 | 150.0 [149.5–150.1], +22.6 | 0.00, 0.00 | 21.60 (runtime 19.15) |
| GTKX | 616 [610–622], +268 | 616 [610–622], +268 | 750 [750–750], +395 | 288 [286–293], +175 | 425 [413–430], +315 | 316.9 [316.2–317.5], +189.4 | 0.10, +0.10 | 151.39 (runtime 148.22) |

[Runs, versions and screenshots](results/sort/2026-12-15-amd-ryzen-7-5800x)

### Updates

|  | First frame (ms) | Complete (ms) | Startup CPU (ms) | Updates CPU (ms) | Memory (MiB) | Idle CPU (%) | Size (MiB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C | 383 [380–384] | 383 [380–384] | 370 [370–378] | 450 [440–450] | 107.9 [107.7–108.1] | 0.00 | 0.01 |
| Rust | 381 [380–387], -2 | 381 [380–387], -2 | 370 [370–378], 0 | 450 [440–450], 0 | 108.2 [108.1–108.3], +0.3 | 0.00, 0.00 | 0.56 |
| React Native GTK | 269 [267–273], -114 | 404 [401–411], +20 | 400 [393–400], +30 | 385 [380–390], -65 | 136.2 [136.1–136.8], +28.3 | 0.00, 0.00 | 21.58 (runtime 19.15) |
| GTKX | 493 [492–496], +110 | 493 [492–496], +110 | 490 [490–500], +120 | 540 [540–550], +90 | 208.4 [207.8–208.8], +100.5 | 0.00, 0.00 | 151.28 (runtime 148.22) |

[Runs, versions and screenshots](results/updates/2026-12-15-amd-ryzen-7-5800x)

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

## License

[MIT](LICENSE)
