project('list', 'c', version: '0.1.0', default_options: ['optimization=2', 'debug=false', 'warning_level=2'])

gnome = import('gnome')

# The icons, from the app's resources: GApplication adds icons/ under its
# resource base path, from its application ID, to the icon theme.
resources = gnome.compile_resources(
  'resources',
  'list.gresource.xml',
  source_dir: '../icons',
  c_name: 'list',
)

executable(
  'list',
  'src/main.c',
  resources,
  dependencies: [dependency('libadwaita-1', version: '>= 1.10')],
  install: true,
)
