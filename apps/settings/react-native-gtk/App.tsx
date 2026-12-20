import {
  HeaderBar,
  PreferencesGroup,
  PreferencesPage,
  SwitchRow,
  ToolbarView,
} from '@react-native-gtk/widgets';
import {useState} from 'react';

const GROUPS = 5;
const ROWS_PER_GROUP = 10;

const groups = Array.from({length: GROUPS}, (_, group) =>
  Array.from({length: ROWS_PER_GROUP}, (_, row) => group * ROWS_PER_GROUP + row + 1),
);

export default function App() {
  const [values, setValues] = useState(() =>
    Array.from({length: GROUPS * ROWS_PER_GROUP + 1}, (_, n) => n % 3 === 0),
  );

  return (
    <ToolbarView topBar={<HeaderBar />}>
      <PreferencesPage>
        {groups.map((rows, group) => (
          <PreferencesGroup key={group} title={`Group ${group + 1}`}>
            {rows.map(n => (
              <SwitchRow
                key={n}
                title={`Setting ${n}`}
                subtitle={`Description of setting ${n}`}
                value={values[n]}
                onValueChange={value =>
                  setValues(current => current.map((old, index) => (index === n ? value : old)))
                }
              />
            ))}
          </PreferencesGroup>
        ))}
      </PreferencesPage>
    </ToolbarView>
  );
}
