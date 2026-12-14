import { defineConfig } from "@gtkx/config";

export default defineConfig({
    applicationId: "dev.reactnativegtk.Benchmarks.Sort.Gtkx",
    applicationIcon: "data/icons",
    deploy: {
        name: "Sort",
        summary: "A list of 100,000 rows that sorts itself, for the benchmarks",
        description: [
            "A list of 100,000 rows, each with an icon, a title and a subtitle, which sorts itself by title, for the benchmarks to measure.",
        ],
        categories: ["Utility"],
    },
});
