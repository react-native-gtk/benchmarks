# Sort

A long list that sorts itself: 100,000 rows, each with an icon, a title and a subtitle, which the
app sorts by title 3 seconds after it shows its window, as when someone sorts a file manager's
folder by name.

## What It Shows

- An `AdwApplicationWindow`, 800 by 600 pixels, titled "Sort".
- In it, an `AdwToolbarView` with an `AdwHeaderBar` as its top bar, and the list as its content,
  on the view's background color.
- 100,000 rows, numbered i from 0. Each has:
  - a 16-pixel symbolic icon, the (i mod 8)th of folder, clock, computer, compass, briefcase,
    inbox, contact and floppy, the [list app's icons](../list/icons/README.md);
  - a title of two words from the list below: the (37i mod 64)th, capitalized, then the
    ((7⌊i / 64⌋ + 3) mod 64)th;
  - a subtitle, "Item i+1", in libadwaita's caption style, dimmed.
- Each row lays out its icon and, 12 pixels after it, its title above its subtitle, with 12 pixels
  around them at either side and 6 above and below.

The words: amber, anchor, apple, arrow, autumn, badge, basket, beacon, birch, blossom, breeze,
bridge, cabin, canyon, cedar, circle, cloud, comet, coral, crystal, delta, desert, dune, ember,
falcon, fern, forest, garden, glacier, harbor, hazel, horizon, island, ivory, jasmine, lagoon,
lantern, maple, meadow, meteor, mist, mountain, nebula, oasis, ocean, orchid, pebble, pine, planet,
prairie, quartz, rain, river, saffron, shadow, spruce, stone, summit, thunder, tide, valley, willow,
winter, zephyr.

Each implementation creates the 100,000 items when it starts, in their order, and draws only the
rows on screen.

## What It Does

3 seconds after it shows its window, a timer sorts the list by title, ascending, and keeps the
order of rows with the same title. The list then shows its first rows: "Amber amber", items 1729,
5825 and on, which the screenshots compare. As no word starts another, sorting by code point, by
case or by the locale's collation gives the same order.

The benchmark measures the sort as its task: from when the app starts using the CPU until the
compositor presented its last frame before it went quiet, and the CPU time it used.

## Implementations

| Directory | Written with |
| --- | --- |
| `c` | A `GtkListView` with a `GtkSignalListItemFactory`, on a `GtkSortListModel` of a `GListStore` of a `GObject` type for the rows; the timer sets the model's sorter, a `GtkStringSorter` of the rows' `title` property |
| `rust` | The same in gtk-rs, its rows `glib::BoxedAnyObject`s of a Rust struct, sorted by a `gtk::CustomSorter` that compares their titles |
| `react-native-gtk` | A `FlatList` of views, with `getItemLayout` for its fixed row height, its rows memoized, its icons from `@react-native-gtk/icons`; the timer sets its data to a sorted copy of the rows |
| `gtkx` | `ListView` from `@gtkx/components`, which renders a `GtkListView`; the timer sets its items to a sorted copy of the rows |

`GtkListView` keeps the rows it shows in view as they move, so the C, Rust and GTKX
implementations scroll it back to its first row once sorted. The JavaScript implementations sort
with `Array.prototype.sort`, comparing titles with `<`.

React Native GTK's `FlatList` lays its rows out with React Native's layout, not as a `GtkListView`
row, so its rows add the 2 pixels at either side that libadwaita gives a list row, and its icons
take a pixel's margin below them: centered in the row, an icon is half a pixel from a whole one,
which GTK rounds down and React Native's layout up.

Each is an application of its own, with its own application ID,
`dev.reactnativegtk.Benchmarks.Sort.<Implementation>`, and default `GApplication` flags.
