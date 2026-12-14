import {
    AdwActionRow,
    AdwApplication,
    AdwApplicationWindow,
    AdwHeaderBar,
    AdwPreferencesGroup,
    AdwPreferencesPage,
    AdwToolbarView,
} from "@gtkx/jsx/adw";
import { quit } from "@gtkx/react";
import { useEffect, useState } from "react";

const ROWS = 20;
const UPDATES = 100;
const UPDATE_AFTER_MS = 3000;
const UPDATE_EVERY_MS = 100;

const rows = Array.from({ length: ROWS }, (_, index) => index + 1);

const usage = (n: number, updates: number) => `Using ${(n * 7 + updates * 13) % 101}% of the CPU`;

const MainWindow = () => {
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
        <AdwApplicationWindow title="Updates" defaultWidth={800} defaultHeight={600} onCloseRequest={quit}>
            <AdwToolbarView top={<AdwHeaderBar />}>
                <AdwPreferencesPage>
                    <AdwPreferencesGroup title="Processes">
                        {rows.map((n) => (
                            <AdwActionRow key={n} title={`Process ${n}`} subtitle={usage(n, updates)} />
                        ))}
                    </AdwPreferencesGroup>
                </AdwPreferencesPage>
            </AdwToolbarView>
        </AdwApplicationWindow>
    );
};

export const App = () => (
    <AdwApplication>
        <MainWindow />
    </AdwApplication>
);

export default App;
