import {
  ActionRow,
  HeaderBar,
  PreferencesGroup,
  PreferencesPage,
  ToolbarView,
} from '@react-native-gtk/adwaita';
import {useEffect, useState} from 'react';

const ROWS = 20;
const UPDATES = 100;
const UPDATE_AFTER_MS = 3000;
const UPDATE_EVERY_MS = 100;

const rows = Array.from({length: ROWS}, (_, index) => index + 1);

const usage = (n: number, updates: number) => `Using ${(n * 7 + updates * 13) % 101}% of the CPU`;

export default function App() {
  const [updates, setUpdates] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      let count = 0;
      interval = setInterval(() => {
        count++;
        setUpdates(count);
        if (count === UPDATES) {
          clearInterval(interval);
        }
      }, UPDATE_EVERY_MS);
    }, UPDATE_AFTER_MS);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  return (
    <ToolbarView topBar={<HeaderBar />}>
      <PreferencesPage>
        <PreferencesGroup title="Processes">
          {rows.map(n => (
            <ActionRow key={n} title={`Process ${n}`} subtitle={usage(n, updates)} />
          ))}
        </PreferencesGroup>
      </PreferencesPage>
    </ToolbarView>
  );
}
