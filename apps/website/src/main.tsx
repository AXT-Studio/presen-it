import { render } from "preact";
import { App } from "./App.tsx";
import { initLocaleSync } from "./i18n.ts";
import { initThemeSync } from "./theme.ts";

initThemeSync();
initLocaleSync();

const root = document.getElementById("app");
if (root) {
    render(<App />, root);
}
