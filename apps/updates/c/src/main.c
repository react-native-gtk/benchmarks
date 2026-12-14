#include <adwaita.h>

#define ROWS 20
#define UPDATES 100
#define UPDATE_AFTER_MS 3000
#define UPDATE_EVERY_MS 100

/* The rows, and how many times they have updated. */
typedef struct
{
  AdwActionRow *rows[ROWS];
  guint updates;
} Monitor;

static void
show_usage (AdwActionRow *row,
            guint         n,
            guint         updates)
{
  g_autofree char *subtitle =
    g_strdup_printf ("Using %u%% of the CPU", (n * 7 + updates * 13) % 101);

  adw_action_row_set_subtitle (row, subtitle);
}

static gboolean
update (gpointer user_data)
{
  Monitor *monitor = user_data;

  monitor->updates++;
  for (guint i = 0; i < ROWS; i++)
    show_usage (monitor->rows[i], i + 1, monitor->updates);

  return monitor->updates < UPDATES ? G_SOURCE_CONTINUE : G_SOURCE_REMOVE;
}

static void
start_updates (gpointer user_data)
{
  g_timeout_add_full (G_PRIORITY_DEFAULT, UPDATE_EVERY_MS, update, user_data, g_free);
}

static GtkWidget *
create_page (Monitor *monitor)
{
  GtkWidget *page = adw_preferences_page_new ();
  GtkWidget *group = adw_preferences_group_new ();

  adw_preferences_group_set_title (ADW_PREFERENCES_GROUP (group), "Processes");

  for (guint i = 0; i < ROWS; i++)
    {
      g_autofree char *title = g_strdup_printf ("Process %u", i + 1);
      GtkWidget *row = adw_action_row_new ();

      adw_preferences_row_set_title (ADW_PREFERENCES_ROW (row), title);
      show_usage (ADW_ACTION_ROW (row), i + 1, 0);
      adw_preferences_group_add (ADW_PREFERENCES_GROUP (group), row);
      monitor->rows[i] = ADW_ACTION_ROW (row);
    }

  adw_preferences_page_add (ADW_PREFERENCES_PAGE (page), ADW_PREFERENCES_GROUP (group));

  return page;
}

static void
activate (GApplication *app)
{
  GtkWidget *window = adw_application_window_new (GTK_APPLICATION (app));
  GtkWidget *toolbar_view = adw_toolbar_view_new ();
  Monitor *monitor = g_new0 (Monitor, 1);

  gtk_window_set_title (GTK_WINDOW (window), "Updates");
  gtk_window_set_default_size (GTK_WINDOW (window), 800, 600);
  adw_toolbar_view_add_top_bar (ADW_TOOLBAR_VIEW (toolbar_view), adw_header_bar_new ());

  adw_toolbar_view_set_content (ADW_TOOLBAR_VIEW (toolbar_view), create_page (monitor));
  adw_application_window_set_content (ADW_APPLICATION_WINDOW (window), toolbar_view);
  gtk_window_present (GTK_WINDOW (window));

  g_timeout_add_once (UPDATE_AFTER_MS, start_updates, monitor);
}

int
main (int argc, char *argv[])
{
  g_autoptr (AdwApplication) app =
    adw_application_new ("dev.reactnativegtk.Benchmarks.Updates.C", G_APPLICATION_DEFAULT_FLAGS);

  g_signal_connect (app, "activate", G_CALLBACK (activate), NULL);

  return g_application_run (G_APPLICATION (app), argc, argv);
}
