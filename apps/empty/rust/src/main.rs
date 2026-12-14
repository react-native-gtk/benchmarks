use adw::prelude::*;

const APP_ID: &str = "dev.reactnativegtk.Benchmarks.Empty.Rust";

fn main() -> adw::glib::ExitCode {
    let app = adw::Application::builder().application_id(APP_ID).build();
    app.connect_activate(build_ui);
    app.run()
}

fn build_ui(app: &adw::Application) {
    let toolbar_view = adw::ToolbarView::new();
    toolbar_view.add_top_bar(&adw::HeaderBar::new());

    adw::ApplicationWindow::builder()
        .application(app)
        .title("Empty")
        .default_width(800)
        .default_height(600)
        .content(&toolbar_view)
        .build()
        .present();
}
