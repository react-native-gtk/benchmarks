use adw::prelude::*;

const APP_ID: &str = "dev.reactnativegtk.Benchmarks.Settings.Rust";
const GROUPS: u32 = 5;
const ROWS_PER_GROUP: u32 = 10;

fn main() -> adw::glib::ExitCode {
    let app = adw::Application::builder().application_id(APP_ID).build();
    app.connect_activate(build_ui);
    app.run()
}

fn build_ui(app: &adw::Application) {
    let page = adw::PreferencesPage::new();
    for group_index in 0..GROUPS {
        let group = adw::PreferencesGroup::builder()
            .title(format!("Group {}", group_index + 1))
            .build();
        for row_index in 0..ROWS_PER_GROUP {
            let n = group_index * ROWS_PER_GROUP + row_index + 1;
            let row = adw::SwitchRow::builder()
                .title(format!("Setting {n}"))
                .subtitle(format!("Description of setting {n}"))
                .active(n % 3 == 0)
                .build();
            group.add(&row);
        }
        page.add(&group);
    }

    let toolbar_view = adw::ToolbarView::new();
    toolbar_view.add_top_bar(&adw::HeaderBar::new());
    toolbar_view.set_content(Some(&page));

    adw::ApplicationWindow::builder()
        .application(app)
        .title("Settings")
        .default_width(800)
        .default_height(600)
        .content(&toolbar_view)
        .build()
        .present();
}
