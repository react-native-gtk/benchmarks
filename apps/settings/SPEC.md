# Settings

A settings page, as many GNOME apps have: 50 switches in 5 groups, each with a title and a
description.

## What It Shows

- An `AdwApplicationWindow`, 800 by 600 pixels, titled "Settings".
- In it, an `AdwToolbarView` with an `AdwHeaderBar` as its top bar, and an `AdwPreferencesPage` as
  its content.
- In the page, 5 `AdwPreferencesGroup`s, titled "Group 1" to "Group 5".
- In each group, 10 `AdwSwitchRow`s, numbered n from 1 to 50 across the groups: titled
  "Setting n", with the subtitle "Description of setting n", and on when n is a multiple of 3.

## Implementations

| Directory | Written with |
| --- | --- |
| `c` | libadwaita's C API, the rows built in a loop when the application activates |
| `rust` | gtk-rs and libadwaita-rs, with their builders, the rows built in a loop |
| `react-native-gtk` | `PreferencesPage`, `PreferencesGroup` and `SwitchRow` from `@react-native-gtk/widgets`, rendered from arrays, each switch's value in React state |
| `gtkx` | GTKX's `AdwPreferencesPage`, `AdwPreferencesGroup` and `AdwSwitchRow` elements, rendered from arrays, each switch's value in React state |

The React implementations keep the switches' values in state, as an app that reads its settings
does: a person's toggle updates the state, which renders the switch. The C and Rust
implementations leave each switch its own state, as GTK apps do until they bind it to a setting.

Each is an application of its own, with its own application ID,
`dev.reactnativegtk.Benchmarks.Settings.<Implementation>`, and default `GApplication` flags.
