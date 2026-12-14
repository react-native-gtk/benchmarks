import { defineConfig } from "@gtkx/config";

export default defineConfig({
    applicationId: "dev.reactnativegtk.Benchmarks.List.Gtkx",
    applicationIcon: "data/icons",
    deploy: {
        name: "List",
        summary: "A list of 10,000 rows, for the benchmarks",
        description: [
            "A list of 10,000 rows, each with an icon, a title and a subtitle, which the benchmarks measure.",
        ],
        categories: ["Utility"],
    },
});
