#include <adwaita.h>

#define GROUPS 5
#define ROWS_PER_GROUP 10

static GtkWidget *
create_page (void)
{
  GtkWidget *page = adw_preferences_page_new ();

  for (int group_index = 0; group_index < GROUPS; group_index++)
    {
      g_autofree char *group_title = g_strdup_printf ("Group %d", group_index + 1);
      GtkWidget *group = adw_preferences_group_new ();

      adw_preferences_group_set_title (ADW_PREFERENCES_GROUP (group), group_title);

      for (int row_index = 0; row_index < ROWS_PER_GROUP; row_index++)
        {
          int n = group_index * ROWS_PER_GROUP + row_index + 1;
          g_autofree char *title = g_strdup_printf ("Setting %d", n);
          g_autofree char *subtitle = g_strdup_printf ("Description of setting %d", n);
          GtkWidget *row = adw_switch_row_new ();

          adw_preferences_row_set_title (ADW_PREFERENCES_ROW (row), title);
          adw_action_row_set_subtitle (ADW_ACTION_ROW (row), subtitle);
          adw_switch_row_set_active (ADW_SWITCH_ROW (row), n % 3 == 0);
          adw_preferences_group_add (ADW_PREFERENCES_GROUP (group), row);
        }

      adw_preferences_page_add (ADW_PREFERENCES_PAGE (page), ADW_PREFERENCES_GROUP (group));
    }

  return page;
}

static void
activate (GApplication *app)
{
  GtkWidget *window = adw_application_window_new (GTK_APPLICATION (app));
  GtkWidget *toolbar_view = adw_toolbar_view_new ();

  gtk_window_set_title (GTK_WINDOW (window), "Settings");
  gtk_window_set_default_size (GTK_WINDOW (window), 800, 600);
  adw_toolbar_view_add_top_bar (ADW_TOOLBAR_VIEW (toolbar_view), adw_header_bar_new ());

  adw_toolbar_view_set_content (ADW_TOOLBAR_VIEW (toolbar_view), create_page ());
  adw_application_window_set_content (ADW_APPLICATION_WINDOW (window), toolbar_view);
  gtk_window_present (GTK_WINDOW (window));
}

int
main (int argc, char *argv[])
{
  g_autoptr (AdwApplication) app =
    adw_application_new ("dev.reactnativegtk.Benchmarks.Settings.C", G_APPLICATION_DEFAULT_FLAGS);

  g_signal_connect (app, "activate", G_CALLBACK (activate), NULL);

  return g_application_run (G_APPLICATION (app), argc, argv);
}
