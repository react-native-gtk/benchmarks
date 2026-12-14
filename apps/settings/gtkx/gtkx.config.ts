import { defineConfig } from "@gtkx/config";

export default defineConfig({
    applicationId: "dev.reactnativegtk.Benchmarks.Settings.Gtkx",
    applicationIcon: "data/icons",
    deploy: {
        name: "Settings",
        summary: "A settings page, for the benchmarks",
        description: [
            "A settings page of 50 switch rows, which the benchmarks measure.",
        ],
        categories: ["Utility"],
    },
});
