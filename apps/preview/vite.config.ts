import presenit from "@ayaexptech/presen-it";
import { defineConfig } from "vite-plus";

export default defineConfig({
    base: "./",
    plugins: [
        presenit({
            includes: ["src/slides/**/index.md"],
            root: "src/slides",
        }),
    ],
});
