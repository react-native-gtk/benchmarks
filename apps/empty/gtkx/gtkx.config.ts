import { defineConfig } from "@gtkx/config";

export default defineConfig({
    applicationId: "dev.reactnativegtk.Benchmarks.Empty.Gtkx",
    applicationIcon: "data/icons",
    deploy: {
        name: "Empty",
        summary: "An empty window, for the benchmarks",
        description: [
            "A window with a header bar and nothing else, which the benchmarks measure.",
        ],
        categories: ["Utility"],
    },
});
