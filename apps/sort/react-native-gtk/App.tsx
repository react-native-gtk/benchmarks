import {HeaderBar, Text, ToolbarView} from '@react-native-gtk/adwaita';
import {
  BriefcaseIcon,
  ClockIcon,
  CompassIcon,
  ComputerIcon,
  ContactIcon,
  FloppyIcon,
  FolderIcon,
  InboxIcon,
} from '@react-native-gtk/icons';
import {memo, useEffect, useState} from 'react';
import {FlatList, PlatformColor, StyleSheet, View} from 'react-native';

const ROWS = 100000;
const SORT_AFTER_MS = 3000;
const ROW_HEIGHT = 51;

const WORDS = [
  'amber', 'anchor', 'apple', 'arrow', 'autumn', 'badge', 'basket', 'beacon',
  'birch', 'blossom', 'breeze', 'bridge', 'cabin', 'canyon', 'cedar', 'circle',
  'cloud', 'comet', 'coral', 'crystal', 'delta', 'desert', 'dune', 'ember',
  'falcon', 'fern', 'forest', 'garden', 'glacier', 'harbor', 'hazel', 'horizon',
  'island', 'ivory', 'jasmine', 'lagoon', 'lantern', 'maple', 'meadow', 'meteor',
  'mist', 'mountain', 'nebula', 'oasis', 'ocean', 'orchid', 'pebble', 'pine',
  'planet', 'prairie', 'quartz', 'rain', 'river', 'saffron', 'shadow', 'spruce',
  'stone', 'summit', 'thunder', 'tide', 'valley', 'willow', 'winter', 'zephyr',
];

const ICONS = [
  FolderIcon,
  ClockIcon,
  ComputerIcon,
  CompassIcon,
  BriefcaseIcon,
  InboxIcon,
  ContactIcon,
  FloppyIcon,
];

type Item = {id: string; icon: (typeof ICONS)[number]; title: string; subtitle: string};

const capitalize = (word: string) => word[0].toUpperCase() + word.slice(1);

const items: Item[] = Array.from({length: ROWS}, (_, index) => ({
  id: String(index),
  icon: ICONS[index % ICONS.length],
  title: `${capitalize(WORDS[(index * 37) % WORDS.length])} ${WORDS[(Math.floor(index / WORDS.length) * 7 + 3) % WORDS.length]}`,
  subtitle: `Item ${index + 1}`,
}));

const byTitle = (a: Item, b: Item) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0);

const Row = memo(function Row({item}: {item: Item}) {
  const Icon = item.icon;
  return (
    <View style={styles.row}>
      <Icon style={styles.icon} />
      <View>
        <Text>{item.title}</Text>
        <Text variant="caption" dimmed>
          {item.subtitle}
        </Text>
      </View>
    </View>
  );
});

export default function App() {
  const [rows, setRows] = useState(items);
  useEffect(() => {
    const timeout = setTimeout(() => setRows([...items].sort(byTitle)), SORT_AFTER_MS);
    return () => clearTimeout(timeout);
  }, []);
  return (
    <ToolbarView topBar={<HeaderBar />}>
      <FlatList
        style={styles.list}
        data={rows}
        keyExtractor={item => item.id}
        renderItem={({item}) => <Row item={item} />}
        getItemLayout={(_, index) => ({length: ROW_HEIGHT, offset: ROW_HEIGHT * index, index})}
      />
    </ToolbarView>
  );
}

const styles = StyleSheet.create({
  list: {flex: 1, backgroundColor: PlatformColor('view-bg-color')},
  row: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    // libadwaita's list rows have 2 pixels of padding, around the row's own 12.
    paddingHorizontal: 14,
  },
  // Centered in the row, the icon is half a pixel from a whole one: GTK rounds
  // its position down, and Yoga to the nearest, so this keeps it where GTK has it.
  icon: {marginBottom: 1},
});
