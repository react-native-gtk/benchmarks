# Icons

The list's icons, which the sort app shares, from GNOME's [Icon Development Kit](https://gitlab.gnome.org/Teams/Design/icon-development-kit)
at commit 3136fc599bf9de668045553d480a700d50b21dca, as `@react-native-gtk/icons` 0.89.0-alpha.2 ships
them, so every implementation draws the same artwork. The C and Rust implementations compile these
files into their resources, GTKX has copies of them in its icon directory, and React Native GTK
takes them from the package.

They are named for the app, `list-…-symbolic`, so that the icon theme's own icons of the same names
don't take their place. They are CC0 1.0 Universal.
