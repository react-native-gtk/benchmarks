import { ListView, type ListItem } from "@gtkx/components";
import * as Gtk from "@gtkx/gi/gtk";
import { AdwApplication, AdwApplicationWindow, AdwHeaderBar, AdwToolbarView } from "@gtkx/jsx/adw";
import { GtkBox, GtkImage, GtkLabel, GtkScrolledWindow } from "@gtkx/jsx/gtk";
import { quit } from "@gtkx/react";
import { useEffect, useRef, useState } from "react";

const ROWS = 100000;
const SORT_AFTER_MS = 3000;

const WORDS = [
    "amber", "anchor", "apple", "arrow", "autumn", "badge", "basket", "beacon",
    "birch", "blossom", "breeze", "bridge", "cabin", "canyon", "cedar", "circle",
    "cloud", "comet", "coral", "crystal", "delta", "desert", "dune", "ember",
    "falcon", "fern", "forest", "garden", "glacier", "harbor", "hazel", "horizon",
    "island", "ivory", "jasmine", "lagoon", "lantern", "maple", "meadow", "meteor",
    "mist", "mountain", "nebula", "oasis", "ocean", "orchid", "pebble", "pine",
    "planet", "prairie", "quartz", "rain", "river", "saffron", "shadow", "spruce",
    "stone", "summit", "thunder", "tide", "valley", "willow", "winter", "zephyr",
];

const ICONS = [
    "list-folder-symbolic",
    "list-clock-symbolic",
    "list-computer-symbolic",
    "list-compass-symbolic",
    "list-briefcase-symbolic",
    "list-inbox-symbolic",
    "list-contact-symbolic",
    "list-floppy-symbolic",
];

type Row = { iconName: string; title: string; subtitle: string };

const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1);

const items: ListItem<Row>[] = Array.from({ length: ROWS }, (_, index) => ({
    id: String(index),
    value: {
        iconName: ICONS[index % ICONS.length],
        title: `${capitalize(WORDS[(index * 37) % WORDS.length])} ${WORDS[(Math.floor(index / WORDS.length) * 7 + 3) % WORDS.length]}`,
        subtitle: `Item ${index + 1}`,
    },
}));

const byTitle = (a: ListItem<Row>, b: ListItem<Row>) =>
    a.value.title < b.value.title ? -1 : a.value.title > b.value.title ? 1 : 0;

const MainWindow = () => {
    const [rows, setRows] = useState(items);
    const list = useRef<Gtk.ListView>(null);
    useEffect(() => {
        const timeout = setTimeout(() => setRows([...items].sort(byTitle)), SORT_AFTER_MS);
        return () => clearTimeout(timeout);
    }, []);
    // GTK follows the rows in view to where they move: show the first rows, once sorted.
    useEffect(() => {
        if (rows !== items) {
            list.current?.scrollTo(0, Gtk.ListScrollFlags.NONE, null);
        }
    }, [rows]);
    return (
        <AdwApplicationWindow title="Sort" defaultWidth={800} defaultHeight={600} onCloseRequest={quit}>
            <AdwToolbarView top={<AdwHeaderBar />}>
                <GtkScrolledWindow>
                    <ListView<Row>
                        ref={list}
                        items={rows}
                        selectionMode={Gtk.SelectionMode.NONE}
                        renderItem={({ item }) => (
                            <GtkBox spacing={12} marginTop={6} marginBottom={6} marginStart={12} marginEnd={12}>
                                <GtkImage iconName={item.iconName} />
                                <GtkBox orientation={Gtk.Orientation.VERTICAL}>
                                    <GtkLabel label={item.title} xalign={0} />
                                    <GtkLabel label={item.subtitle} xalign={0} cssClasses={["caption", "dimmed"]} />
                                </GtkBox>
                            </GtkBox>
                        )}
                    />
                </GtkScrolledWindow>
            </AdwToolbarView>
        </AdwApplicationWindow>
    );
};

export const App = () => (
    <AdwApplication>
        <MainWindow />
    </AdwApplication>
);

export default App;
