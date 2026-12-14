import { AdwApplication, AdwApplicationWindow, AdwHeaderBar, AdwToolbarView } from "@gtkx/jsx/adw";
import { quit } from "@gtkx/react";

const MainWindow = () => (
    <AdwApplicationWindow title="Empty" defaultWidth={800} defaultHeight={600} onCloseRequest={quit}>
        <AdwToolbarView top={<AdwHeaderBar />} />
    </AdwApplicationWindow>
);

export const App = () => (
    <AdwApplication>
        <MainWindow />
    </AdwApplication>
);

export default App;
