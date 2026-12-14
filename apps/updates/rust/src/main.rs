use std::cell::Cell;
use std::time::Duration;

use adw::glib;
use adw::prelude::*;

const APP_ID: &str = "dev.reactnativegtk.Benchmarks.Updates.Rust";
const ROWS: u32 = 20;
const UPDATES: u32 = 100;
const UPDATE_AFTER: Duration = Duration::from_secs(3);
const UPDATE_EVERY: Duration = Duration::from_millis(100);

fn main() -> glib::ExitCode {
    let app = adw::Application::builder().application_id(APP_ID).build();
    app.connect_activate(build_ui);
    app.run()
}

fn usage(n: u32, updates: u32) -> String {
    format!("Using {}% of the CPU", (n * 7 + updates * 13) % 101)
}

fn build_ui(app: &adw::Application) {
    let group = adw::PreferencesGroup::builder().title("Processes").build();
    let rows: Vec<adw::ActionRow> = (1..=ROWS)
        .map(|n| {
            let row = adw::ActionRow::builder()
                .title(format!("Process {n}"))
                .subtitle(usage(n, 0))
                .build();
            group.add(&row);
            row
        })
        .collect();
    let page = adw::PreferencesPage::new();
    page.add(&group);

    let toolbar_view = adw::ToolbarView::new();
    toolbar_view.add_top_bar(&adw::HeaderBar::new());
    toolbar_view.set_content(Some(&page));

    adw::ApplicationWindow::builder()
        .application(app)
        .title("Updates")
        .default_width(800)
        .default_height(600)
        .content(&toolbar_view)
        .build()
        .present();

    glib::timeout_add_local_once(UPDATE_AFTER, move || {
        let updates = Cell::new(0);
        glib::timeout_add_local(UPDATE_EVERY, move || {
            updates.set(updates.get() + 1);
            for (n, row) in (1..).zip(&rows) {
                row.set_subtitle(&usage(n, updates.get()));
            }
            if updates.get() < UPDATES {
                glib::ControlFlow::Continue
            } else {
                glib::ControlFlow::Break
            }
        });
    });
}
