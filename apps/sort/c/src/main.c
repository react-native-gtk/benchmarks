#include <adwaita.h>

#define ROWS 100000
#define SORT_AFTER_MS 3000

static const char *const words[] = {
  "amber", "anchor", "apple", "arrow", "autumn", "badge", "basket", "beacon",
  "birch", "blossom", "breeze", "bridge", "cabin", "canyon", "cedar", "circle",
  "cloud", "comet", "coral", "crystal", "delta", "desert", "dune", "ember",
  "falcon", "fern", "forest", "garden", "glacier", "harbor", "hazel", "horizon",
  "island", "ivory", "jasmine", "lagoon", "lantern", "maple", "meadow", "meteor",
  "mist", "mountain", "nebula", "oasis", "ocean", "orchid", "pebble", "pine",
  "planet", "prairie", "quartz", "rain", "river", "saffron", "shadow", "spruce",
  "stone", "summit", "thunder", "tide", "valley", "willow", "winter", "zephyr",
};

static const char *const icons[] = {
  "list-folder-symbolic", "list-clock-symbolic",
  "list-computer-symbolic", "list-compass-symbolic",
  "list-briefcase-symbolic", "list-inbox-symbolic",
  "list-contact-symbolic", "list-floppy-symbolic",
};

#define N_WORDS G_N_ELEMENTS (words)
#define N_ICONS G_N_ELEMENTS (icons)

/* A row of the list: its icon, title and subtitle. */
#define LIST_TYPE_ITEM (list_item_get_type ())
G_DECLARE_FINAL_TYPE (ListItem, list_item, LIST, ITEM, GObject)

struct _ListItem
{
  GObject parent_instance;

  const char *icon_name;
  char *title;
  char *subtitle;
};

G_DEFINE_FINAL_TYPE (ListItem, list_item, G_TYPE_OBJECT)

enum {
  PROP_0,
  PROP_TITLE,
  N_PROPS
};

static GParamSpec *properties[N_PROPS];

static void
list_item_get_property (GObject    *object,
                        guint       prop_id,
                        GValue     *value,
                        GParamSpec *pspec)
{
  ListItem *self = LIST_ITEM (object);

  switch (prop_id)
    {
    case PROP_TITLE:
      g_value_set_string (value, self->title);
      break;

    default:
      G_OBJECT_WARN_INVALID_PROPERTY_ID (object, prop_id, pspec);
    }
}

static void
list_item_finalize (GObject *object)
{
  ListItem *self = LIST_ITEM (object);

  g_free (self->title);
  g_free (self->subtitle);

  G_OBJECT_CLASS (list_item_parent_class)->finalize (object);
}

static void
list_item_class_init (ListItemClass *klass)
{
  GObjectClass *object_class = G_OBJECT_CLASS (klass);

  object_class->finalize = list_item_finalize;
  object_class->get_property = list_item_get_property;

  properties[PROP_TITLE] =
    g_param_spec_string ("title", NULL, NULL, NULL,
                         G_PARAM_READABLE | G_PARAM_STATIC_STRINGS);

  g_object_class_install_properties (object_class, N_PROPS, properties);
}

static void
list_item_init (ListItem *self)
{
}

static ListItem *
list_item_new (guint index)
{
  ListItem *self = g_object_new (LIST_TYPE_ITEM, NULL);
  const char *first = words[index * 37 % N_WORDS];

  self->icon_name = icons[index % N_ICONS];
  self->title = g_strdup_printf ("%c%s %s", g_ascii_toupper (first[0]), first + 1,
                                 words[(index / N_WORDS * 7 + 3) % N_WORDS]);
  self->subtitle = g_strdup_printf ("Item %u", index + 1);

  return self;
}

static GListModel *
create_model (void)
{
  GListStore *store = g_list_store_new (LIST_TYPE_ITEM);
  g_autoptr (GPtrArray) items = g_ptr_array_new_full (ROWS, g_object_unref);

  for (guint i = 0; i < ROWS; i++)
    g_ptr_array_add (items, list_item_new (i));

  g_list_store_splice (store, 0, 0, items->pdata, items->len);

  return G_LIST_MODEL (store);
}

static void
setup_row (GtkSignalListItemFactory *factory,
           GtkListItem              *list_item)
{
  GtkWidget *row = gtk_box_new (GTK_ORIENTATION_HORIZONTAL, 12);
  GtkWidget *labels = gtk_box_new (GTK_ORIENTATION_VERTICAL, 0);
  GtkWidget *title = gtk_label_new (NULL);
  GtkWidget *subtitle = gtk_label_new (NULL);

  gtk_widget_set_margin_top (row, 6);
  gtk_widget_set_margin_bottom (row, 6);
  gtk_widget_set_margin_start (row, 12);
  gtk_widget_set_margin_end (row, 12);
  gtk_label_set_xalign (GTK_LABEL (title), 0);
  gtk_label_set_xalign (GTK_LABEL (subtitle), 0);
  gtk_widget_add_css_class (subtitle, "caption");
  gtk_widget_add_css_class (subtitle, "dimmed");

  gtk_box_append (GTK_BOX (labels), title);
  gtk_box_append (GTK_BOX (labels), subtitle);
  gtk_box_append (GTK_BOX (row), gtk_image_new ());
  gtk_box_append (GTK_BOX (row), labels);
  gtk_list_item_set_child (list_item, row);
}

static void
bind_row (GtkSignalListItemFactory *factory,
          GtkListItem              *list_item)
{
  ListItem *item = gtk_list_item_get_item (list_item);
  GtkWidget *row = gtk_list_item_get_child (list_item);
  GtkWidget *image = gtk_widget_get_first_child (row);
  GtkWidget *labels = gtk_widget_get_next_sibling (image);
  GtkWidget *title = gtk_widget_get_first_child (labels);
  GtkWidget *subtitle = gtk_widget_get_next_sibling (title);

  gtk_image_set_from_icon_name (GTK_IMAGE (image), item->icon_name);
  gtk_label_set_label (GTK_LABEL (title), item->title);
  gtk_label_set_label (GTK_LABEL (subtitle), item->subtitle);
}

/* Sorts the list by title. */
static void
sort_list (gpointer user_data)
{
  GtkListView *list = user_data;
  GtkNoSelection *selection = GTK_NO_SELECTION (gtk_list_view_get_model (list));
  GtkSortListModel *model = GTK_SORT_LIST_MODEL (gtk_no_selection_get_model (selection));
  GtkExpression *title = gtk_property_expression_new (LIST_TYPE_ITEM, NULL, "title");
  g_autoptr (GtkSorter) sorter = GTK_SORTER (gtk_string_sorter_new (title));

  gtk_sort_list_model_set_sorter (model, sorter);

  /* GTK follows the rows in view to where they move: show the first rows. */
  gtk_list_view_scroll_to (list, 0, GTK_LIST_SCROLL_NONE, NULL);
}

static void
activate (GApplication *app)
{
  GtkWidget *window = adw_application_window_new (GTK_APPLICATION (app));
  GtkWidget *toolbar_view = adw_toolbar_view_new ();
  GtkListItemFactory *factory = gtk_signal_list_item_factory_new ();
  GtkSortListModel *model = gtk_sort_list_model_new (create_model (), NULL);
  GtkSelectionModel *selection = GTK_SELECTION_MODEL (gtk_no_selection_new (G_LIST_MODEL (model)));
  GtkWidget *list = gtk_list_view_new (selection, factory);
  GtkWidget *scrolled_window = gtk_scrolled_window_new ();

  g_signal_connect (factory, "setup", G_CALLBACK (setup_row), NULL);
  g_signal_connect (factory, "bind", G_CALLBACK (bind_row), NULL);
  gtk_scrolled_window_set_child (GTK_SCROLLED_WINDOW (scrolled_window), list);

  gtk_window_set_title (GTK_WINDOW (window), "Sort");
  gtk_window_set_default_size (GTK_WINDOW (window), 800, 600);
  adw_toolbar_view_add_top_bar (ADW_TOOLBAR_VIEW (toolbar_view), adw_header_bar_new ());
  adw_toolbar_view_set_content (ADW_TOOLBAR_VIEW (toolbar_view), scrolled_window);
  adw_application_window_set_content (ADW_APPLICATION_WINDOW (window), toolbar_view);
  gtk_window_present (GTK_WINDOW (window));

  g_timeout_add_once (SORT_AFTER_MS, sort_list, list);
}

int
main (int argc, char *argv[])
{
  g_autoptr (AdwApplication) app =
    adw_application_new ("dev.reactnativegtk.Benchmarks.Sort.C", G_APPLICATION_DEFAULT_FLAGS);

  g_signal_connect (app, "activate", G_CALLBACK (activate), NULL);

  return g_application_run (G_APPLICATION (app), argc, argv);
}
