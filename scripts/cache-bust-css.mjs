import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ignoredDirectories = new Set([".git", "node_modules", "nathnatss-connected"]);
const cssFiles = {
    styles: path.join(root, "public", "css", "styles.css"),
    form: path.join(root, "public", "css", "form.css")
};

async function findHtmlFiles(directory) {
    const entries = await readdir(directory, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const entryPath = path.join(directory, entry.name);

        if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) {
            files.push(...await findHtmlFiles(entryPath));
        } else if (entry.isFile() && entry.name.endsWith(".html")) {
            files.push(entryPath);
        }
    }

    return files;
}

async function getVersions() {
    const versions = {};

    for (const [name, filePath] of Object.entries(cssFiles)) {
        const content = await readFile(filePath);
        versions[name] = createHash("sha256").update(content).digest("hex").slice(0, 12);
    }

    return versions;
}

export async function updateCssVersions() {
    const versions = await getVersions();
    const files = await findHtmlFiles(root);
    let changedFiles = 0;

    for (const filePath of files) {
        const original = await readFile(filePath, "utf8");
        const updated = original.replace(
            /(href=["'][^"']*public\/css\/(styles|form)\.css)(?:\?[^"']*)?(["'])/g,
            (match, prefix, name, quote) => `${prefix}?v=${versions[name]}${quote}`
        );

        if (updated !== original) {
            await writeFile(filePath, updated);
            changedFiles += 1;
        }
    }

    return { changedFiles, versions };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const result = await updateCssVersions();
    console.log(
        `CSS cache versions updated in ${result.changedFiles} HTML file(s): ` +
        `styles=${result.versions.styles}, form=${result.versions.form}`
    );
}
