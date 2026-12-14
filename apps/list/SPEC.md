# List

A long list, as a file manager's or a mail client's: 10,000 rows, each with an icon, a title and
a subtitle, of which the window shows the first 11.

## What It Shows

- An `AdwApplicationWindow`, 800 by 600 pixels, titled "List".
- In it, an `AdwToolbarView` with an `AdwHeaderBar` as its top bar, and the list as its content,
  on the view's background color.
- 10,000 rows, numbered i from 0. Each has:
  - a 16-pixel symbolic icon, the (i mod 8)th of folder, clock, computer, compass, briefcase,
    inbox, contact and floppy, from [`icons/`](icons/README.md);
  - a title of two words from the list below: the (i mod 64)th, capitalized, then the
    ((7i + 3) mod 64)th;
  - a subtitle, "Item i+1", in libadwaita's caption style, dimmed.
- Each row lays out its icon and, 12 pixels after it, its title above its subtitle, with 12 pixels
  around them at either side and 6 above and below.

The words: amber, anchor, apple, arrow, autumn, badge, basket, beacon, birch, blossom, breeze,
bridge, cabin, canyon, cedar, circle, cloud, comet, coral, crystal, delta, desert, dune, ember,
falcon, fern, forest, garden, glacier, harbor, hazel, horizon, island, ivory, jasmine, lagoon,
lantern, maple, meadow, meteor, mist, mountain, nebula, oasis, ocean, orchid, pebble, pine, planet,
prairie, quartz, rain, river, saffron, shadow, spruce, stone, summit, thunder, tide, valley, willow,
winter, zephyr.

Each implementation creates the 10,000 items when it starts, and draws only the rows on screen.

## Implementations

| Directory | Written with |
| --- | --- |
| `c` | A `GtkListView` with a `GtkSignalListItemFactory`, on a `GListStore` of a `GObject` type for the rows, its icons compiled into the app's resources |
| `rust` | The same in gtk-rs, its rows `glib::BoxedAnyObject`s of a Rust struct, its icons compiled in by `glib-build-tools` |
| `react-native-gtk` | A `FlatList` of views, with `getItemLayout` for its fixed row height, its rows memoized, its icons from `@react-native-gtk/icons` |
| `gtkx` | `ListView` from `@gtkx/components`, which renders a `GtkListView`, its icons in its application's icon directory |

React Native GTK's `FlatList` lays its rows out with React Native's layout, not as a `GtkListView`
row, so its rows add the 2 pixels at either side that libadwaita gives a list row, and its icons
take a pixel's margin below them: centered in the row, an icon is half a pixel from a whole one,
which GTK rounds down and React Native's layout up.

Each is an application of its own, with its own application ID,
`dev.reactnativegtk.Benchmarks.List.<Implementation>`, and default `GApplication` flags.
