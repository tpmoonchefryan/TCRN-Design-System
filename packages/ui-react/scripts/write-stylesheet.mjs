// Writes the static stylesheet export: dist/styles.css is `tcrnComponentCss` byte for byte, so a
// consumer can link or import the file instead of inlining the ~200 KB string into every page.
//
// Runs after tsc (the package `build` script chains it). The string comes from the compiled
// dist/styles/index.js, the module `tcrnComponentCss` is re-exported from, and the target path is
// whatever package.json exports as "./styles.css", so the export and the file cannot drift apart.
// scripts/check-exports.mjs and scripts/pack-smoke.mjs prove the bytes match.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const STYLESHEET_EXPORT = "./styles.css";
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(packageRoot, "dist");

const manifest = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8"));
const target = manifest.exports?.[STYLESHEET_EXPORT];
if (typeof target !== "string") {
  throw new Error(`package.json must export ${STYLESHEET_EXPORT} as a file path`);
}
const file = path.resolve(packageRoot, target);
if (!file.startsWith(dist + path.sep)) {
  throw new Error(`${STYLESHEET_EXPORT} must point inside dist: ${target}`);
}

const { tcrnComponentCss } = await import(pathToFileURL(path.join(dist, "styles/index.js")).href);
if (typeof tcrnComponentCss !== "string" || !tcrnComponentCss.trim()) {
  throw new Error("tcrnComponentCss is empty; compile the package before writing the stylesheet");
}

fs.writeFileSync(file, tcrnComponentCss, "utf8");
console.log(`wrote ${path.relative(packageRoot, file)} (${Buffer.byteLength(tcrnComponentCss, "utf8")} bytes)`);
