use adw::prelude::*;
use adw::{gio, glib, gtk};

const APP_ID: &str = "dev.reactnativegtk.Benchmarks.Sort.Rust";
const ROWS: usize = 100_000;
const SORT_AFTER: std::time::Duration = std::time::Duration::from_secs(3);

const WORDS: [&str; 64] = [
    "amber", "anchor", "apple", "arrow", "autumn", "badge", "basket", "beacon", "birch", "blossom",
    "breeze", "bridge", "cabin", "canyon", "cedar", "circle", "cloud", "comet", "coral", "crystal",
    "delta", "desert", "dune", "ember", "falcon", "fern", "forest", "garden", "glacier", "harbor",
    "hazel", "horizon", "island", "ivory", "jasmine", "lagoon", "lantern", "maple", "meadow",
    "meteor", "mist", "mountain", "nebula", "oasis", "ocean", "orchid", "pebble", "pine", "planet",
    "prairie", "quartz", "rain", "river", "saffron", "shadow", "spruce", "stone", "summit",
    "thunder", "tide", "valley", "willow", "winter", "zephyr",
];

const ICONS: [&str; 8] = [
    "list-folder-symbolic",
    "list-clock-symbolic",
    "list-computer-symbolic",
    "list-compass-symbolic",
    "list-briefcase-symbolic",
    "list-inbox-symbolic",
    "list-contact-symbolic",
    "list-floppy-symbolic",
];

/// A row of the list.
struct Item {
    icon_name: &'static str,
    title: String,
    subtitle: String,
}

impl Item {
    fn new(index: usize) -> Self {
        let first = WORDS[index * 37 % WORDS.len()];
        let mut title = first[..1].to_uppercase();
        title.push_str(&first[1..]);
        title.push(' ');
        title.push_str(WORDS[(index / WORDS.len() * 7 + 3) % WORDS.len()]);
        Self {
            icon_name: ICONS[index % ICONS.len()],
            title,
            subtitle: format!("Item {}", index + 1),
        }
    }
}

fn main() -> glib::ExitCode {
    gio::resources_register_include!("sort.gresource").expect("the app's resources");
    let app = adw::Application::builder().application_id(APP_ID).build();
    app.connect_activate(build_ui);
    app.run()
}

fn create_model() -> gio::ListStore {
    let store = gio::ListStore::new::<glib::BoxedAnyObject>();
    let items: Vec<glib::BoxedAnyObject> =
        (0..ROWS).map(|index| glib::BoxedAnyObject::new(Item::new(index))).collect();
    store.extend_from_slice(&items);
    store
}

fn create_factory() -> gtk::SignalListItemFactory {
    let factory = gtk::SignalListItemFactory::new();
    factory.connect_setup(|_, list_item| {
        let title = gtk::Label::builder().xalign(0.0).build();
        let subtitle = gtk::Label::builder()
            .xalign(0.0)
            .css_classes(["caption", "dimmed"])
            .build();
        let labels = gtk::Box::new(gtk::Orientation::Vertical, 0);
        labels.append(&title);
        labels.append(&subtitle);
        let row = gtk::Box::builder()
            .spacing(12)
            .margin_top(6)
            .margin_bottom(6)
            .margin_start(12)
            .margin_end(12)
            .build();
        row.append(&gtk::Image::new());
        row.append(&labels);
        list_item
            .downcast_ref::<gtk::ListItem>()
            .expect("a list item")
            .set_child(Some(&row));
    });
    factory.connect_bind(|_, list_item| {
        let list_item = list_item.downcast_ref::<gtk::ListItem>().expect("a list item");
        let object = list_item
            .item()
            .and_downcast::<glib::BoxedAnyObject>()
            .expect("an item");
        let item = object.borrow::<Item>();
        let row = list_item.child().expect("a row");
        let image = row.first_child().and_downcast::<gtk::Image>().expect("an image");
        let labels = image.next_sibling().expect("labels");
        let title = labels.first_child().and_downcast::<gtk::Label>().expect("a title");
        let subtitle = title.next_sibling().and_downcast::<gtk::Label>().expect("a subtitle");
        image.set_icon_name(Some(item.icon_name));
        title.set_label(&item.title);
        subtitle.set_label(&item.subtitle);
    });
    factory
}

/// Sorts the list by title.
fn sort(list: &gtk::ListView, model: &gtk::SortListModel) {
    let sorter = gtk::CustomSorter::new(|a, b| {
        let a = a.downcast_ref::<glib::BoxedAnyObject>().expect("an item");
        let b = b.downcast_ref::<glib::BoxedAnyObject>().expect("an item");
        a.borrow::<Item>().title.cmp(&b.borrow::<Item>().title).into()
    });
    model.set_sorter(Some(&sorter));
    // GTK follows the rows in view to where they move: show the first rows.
    list.scroll_to(0, gtk::ListScrollFlags::NONE, None);
}

fn build_ui(app: &adw::Application) {
    let model = gtk::SortListModel::new(Some(create_model()), None::<gtk::Sorter>);
    let selection = gtk::NoSelection::new(Some(model.clone()));
    let list = gtk::ListView::new(Some(selection), Some(create_factory()));
    let scrolled_window = gtk::ScrolledWindow::builder().child(&list).build();

    let toolbar_view = adw::ToolbarView::new();
    toolbar_view.add_top_bar(&adw::HeaderBar::new());
    toolbar_view.set_content(Some(&scrolled_window));

    adw::ApplicationWindow::builder()
        .application(app)
        .title("Sort")
        .default_width(800)
        .default_height(600)
        .content(&toolbar_view)
        .build()
        .present();

    glib::timeout_add_local_once(SORT_AFTER, move || sort(&list, &model));
}
