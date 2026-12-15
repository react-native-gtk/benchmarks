# React Native GTK Benchmarks

The same GNOME apps, written four ways, and what each way costs on top of GTK:

- **C**, with GTK and libadwaita's own API
- **Rust**, with [gtk-rs](https://gtk-rs.org)
- **React Native GTK**, [React Native](https://reactnative.dev) on GTK 4
  ([react-native-gtk.dev](https://react-native-gtk.dev))
- **GTKX**, React on GTK 4, on Node.js ([gtkx.dev](https://gtkx.dev))

Every implementation draws real GTK and libadwaita widgets, so what differs between them is only the
language and the framework. Each follows its framework's own documentation. If you know a better
way to write one, PRs are welcome.

Each app's implementations look the same: before measuring anything, the benchmark compares their
screenshots and stops if more than 0.01% of the pixels differ.

## Apps

| App | What it shows |
| --- | --- |
| [Empty](apps/empty/SPEC.md) | A window with a header bar: each framework's fixed cost |
| [Settings](apps/settings/SPEC.md) | A settings page of 50 switch rows in 5 groups |
| [List](apps/list/SPEC.md) | A list of 10,000 rows, each with an icon, a title and a subtitle |
| [Sort](apps/sort/SPEC.md) | A list of 100,000 such rows, which sorts itself by title 3 seconds after it starts |
| [Updates](apps/updates/SPEC.md) | A list of 20 processes, whose CPU use it updates 10 times a second for 10 seconds |

## What Is Measured

Each app runs on Mutter, GNOME's compositor, headless but drawing on the GPU as on a desktop, and
is measured from outside, with no code added to it.

- **Startup**: the time from launching the app until its window is complete and it has finished
  starting.
- **Memory**: the memory the app uses once started, counting its share of what it shares with
  other processes, such as GTK.
- **Size**: what the app installs on top of GTK and libadwaita, including any runtime it ships,
  such as Hermes or Node.js.
- **Tasks**: for Sort, how long sorting its 100,000 rows takes, and the CPU time it uses; for
  Updates, the CPU time of its 100 updates, which take as long as their timer, 10 seconds.

Each implementation runs 10 times, taking turns with the others, after a run that warms the
caches. Builds are release builds. [How each is measured, precisely](results/README.md).

## Results

Measured on 2026-12-15, on an AMD Ryzen 7 5800X with an AMD Radeon RX 6600-series GPU (Navi 23,
amdgpu), 16 GB of memory, Fedora 45 (Silverblue, kernel 7.3.8), GTK 4.24.2, libadwaita 1.10.0,
Mutter 51.2 and Mesa 26.2.8.

<!-- results -->

Lower is better in every table. Each number is the median of 10 runs.

### Startup

The time from launching the app until its window is complete and it has finished starting, including work it goes on doing after the window looks complete, such as rendering list rows below the window, ahead of scrolling.

| App | C | Rust | React Native GTK | GTKX |
| --- | --- | --- | --- | --- |
| Empty | 263 ms | 259 ms | 282 ms | 371 ms |
| Settings | 437 ms | 437 ms | 447 ms | 554 ms |
| List | 326 ms | 326 ms | 824 ms | 559 ms |
| Sort | 348 ms | 359 ms | 824 ms | 616 ms |
| Updates | 383 ms | 381 ms | 404 ms | 493 ms |

### Memory

The memory the app uses once started, or once it has done its task, counting its share of what it shares with other processes, such as GTK.

| App | C | Rust | React Native GTK | GTKX |
| --- | --- | --- | --- | --- |
| Empty | 104 MiB | 104 MiB | 125 MiB | 191 MiB |
| Settings | 110 MiB | 110 MiB | 130 MiB | 197 MiB |
| List | 111 MiB | 112 MiB | 135 MiB | 227 MiB |
| Sort | 127 MiB | 138 MiB | 150 MiB | 317 MiB |
| Updates | 108 MiB | 108 MiB | 136 MiB | 208 MiB |

### Size

What the app installs on top of the system's GTK and libadwaita. Of that, the runtime each ships: React Native GTK 19.15 MiB, GTKX 148.22 MiB.

| App | C | Rust | React Native GTK | GTKX |
| --- | --- | --- | --- | --- |
| Empty | 0.01 MiB | 0.54 MiB | 21.58 MiB | 151.28 MiB |
| Settings | 0.01 MiB | 0.56 MiB | 21.58 MiB | 151.28 MiB |
| List | 0.03 MiB | 0.65 MiB | 21.59 MiB | 151.39 MiB |
| Sort | 0.03 MiB | 0.68 MiB | 21.60 MiB | 151.39 MiB |
| Updates | 0.01 MiB | 0.56 MiB | 21.58 MiB | 151.28 MiB |

### Tasks

How long the work an app does by itself takes, and the CPU time it uses for it.

| Task | C | Rust | React Native GTK | GTKX |
| --- | --- | --- | --- | --- |
| Sort, time | 113 ms | 86 ms | 215 ms | 288 ms |
| Sort, CPU time | 110 ms | 80 ms | 210 ms | 425 ms |
| Updates, CPU time | 450 ms | 450 ms | 385 ms | 540 ms |

Each app's full results, with how much the runs vary, the difference from C, the first frame, the CPU time to start and when idle, and every run: [Empty](results/empty/2026-12-15-amd-ryzen-7-5800x), [Settings](results/settings/2026-12-15-amd-ryzen-7-5800x), [List](results/list/2026-12-15-amd-ryzen-7-5800x), [Sort](results/sort/2026-12-15-amd-ryzen-7-5800x), [Updates](results/updates/2026-12-15-amd-ryzen-7-5800x).

<!-- /results -->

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
pnpm bench --save   # into results/, to publish, with this README's results
pnpm results        # writes this README's results again, from results/
```

Results name the machine and every version they were measured with, in `machine.json`.

## License

[MIT](LICENSE)
