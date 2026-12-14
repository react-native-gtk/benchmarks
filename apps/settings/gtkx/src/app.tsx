import {
    AdwApplication,
    AdwApplicationWindow,
    AdwHeaderBar,
    AdwPreferencesGroup,
    AdwPreferencesPage,
    AdwSwitchRow,
    AdwToolbarView,
} from "@gtkx/jsx/adw";
import { quit } from "@gtkx/react";
import { useState } from "react";

const GROUPS = 5;
const ROWS_PER_GROUP = 10;

const groups = Array.from({ length: GROUPS }, (_, group) =>
    Array.from({ length: ROWS_PER_GROUP }, (_, row) => group * ROWS_PER_GROUP + row + 1),
);

const MainWindow = () => {
    const [values, setValues] = useState(() =>
        Array.from({ length: GROUPS * ROWS_PER_GROUP + 1 }, (_, n) => n % 3 === 0),
    );

    return (
        <AdwApplicationWindow title="Settings" defaultWidth={800} defaultHeight={600} onCloseRequest={quit}>
            <AdwToolbarView top={<AdwHeaderBar />}>
                <AdwPreferencesPage>
                    {groups.map((rows, group) => (
                        <AdwPreferencesGroup key={group} title={`Group ${group + 1}`}>
                            {rows.map((n) => (
                                <AdwSwitchRow
                                    key={n}
                                    title={`Setting ${n}`}
                                    subtitle={`Description of setting ${n}`}
                                    active={values[n]}
                                    onNotifyActive={(value) =>
                                        setValues((current) =>
                                            current.map((old, index) => (index === n ? value : old)),
                                        )
                                    }
                                />
                            ))}
                        </AdwPreferencesGroup>
                    ))}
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
