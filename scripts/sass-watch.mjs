import { watch } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { updateCssVersions } from "./cache-bust-css.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cssDirectory = path.join(root, "public", "css");
let updateTimer;

function scheduleUpdate() {
    clearTimeout(updateTimer);
    updateTimer = setTimeout(async () => {
        try {
            await updateCssVersions();
        } catch (error) {
            console.error("Could not update CSS cache versions:", error);
        }
    }, 250);
}

const sass = spawn(
    process.platform === "win32" ? "sass.cmd" : "sass",
    [
        "--watch",
        "sass/styles.scss:public/css/styles.css",
        "sass/form.scss:public/css/form.css"
    ],
    {
        cwd: root,
        stdio: "inherit",
        shell: process.platform === "win32"
    }
);

await updateCssVersions();
const watcher = watch(cssDirectory, (eventType, filename) => {
    if (filename && (filename === "styles.css" || filename === "form.css")) {
        scheduleUpdate();
    }
});

function stop() {
    watcher.close();
    sass.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
sass.on("exit", code => {
    watcher.close();
    process.exitCode = code ?? 0;
});
