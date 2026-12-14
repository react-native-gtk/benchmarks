# Empty

A window with a header bar and nothing else: what each way of writing an app costs before it shows
anything of its own.

## What It Shows

- An `AdwApplicationWindow`, 800 by 600 pixels, titled "Empty".
- In it, an `AdwToolbarView` with an `AdwHeaderBar` as its top bar, and no content.

## Implementations

| Directory | Written with |
| --- | --- |
| `c` | libadwaita's C API, the window built in code when the application activates |
| `rust` | gtk-rs and libadwaita-rs, with their builders |
| `react-native-gtk` | `ToolbarView` and `HeaderBar` from `@react-native-gtk/adwaita`, the window from `app.json` |
| `gtkx` | GTKX's `AdwApplication`, `AdwApplicationWindow`, `AdwToolbarView` and `AdwHeaderBar` elements |

Each is an application of its own, with its own application ID,
`dev.reactnativegtk.Benchmarks.Empty.<Implementation>`, and default `GApplication` flags.
