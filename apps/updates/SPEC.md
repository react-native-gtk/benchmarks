# Updates

A list that updates itself, as a system monitor's: 20 processes, each showing how much of the CPU
it uses, all updated 10 times a second.

## What It Shows

- An `AdwApplicationWindow`, 800 by 600 pixels, titled "Updates".
- In it, an `AdwToolbarView` with an `AdwHeaderBar` as its top bar, and an `AdwPreferencesPage` as
  its content.
- In the page, an `AdwPreferencesGroup` titled "Processes".
- In the group, 20 `AdwActionRow`s, numbered n from 1: titled "Process n", with the subtitle
  "Using u% of the CPU", where u is (7n + 13k) mod 101 after k updates.

## What It Does

3 seconds after it shows its window, a timer starts updating every row's subtitle every 100 ms, 100
times. The screenshots compare the rows after the last update.

The benchmark measures the updates as its task: the CPU time the app used for them, from before the
first until it went quiet after the last. How long they take is the timer's.

## Implementations

| Directory | Written with |
| --- | --- |
| `c` | libadwaita's C API, the rows built in a loop; a `GSource` timer sets each row's subtitle |
| `rust` | gtk-rs and libadwaita-rs, with their builders; a `glib` timer sets each row's subtitle |
| `react-native-gtk` | `PreferencesPage`, `PreferencesGroup` and `ActionRow` from `@react-native-gtk/widgets`, rendered from the count of updates, which `setInterval` keeps in React state |
| `gtkx` | GTKX's `AdwPreferencesPage`, `AdwPreferencesGroup` and `AdwActionRow` elements, rendered from the count of updates, which `setInterval` keeps in React state |

Each is an application of its own, with its own application ID,
`dev.reactnativegtk.Benchmarks.Updates.<Implementation>`, and default `GApplication` flags.
