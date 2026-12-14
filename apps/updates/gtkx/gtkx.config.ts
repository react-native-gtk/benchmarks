import { defineConfig } from "@gtkx/config";

export default defineConfig({
    applicationId: "dev.reactnativegtk.Benchmarks.Updates.Gtkx",
    applicationIcon: "data/icons",
    deploy: {
        name: "Updates",
        summary: "A list of processes that updates itself, for the benchmarks",
        description: [
            "A list of 20 processes whose CPU use updates 10 times a second, which the benchmarks measure.",
        ],
        categories: ["Utility"],
    },
});
