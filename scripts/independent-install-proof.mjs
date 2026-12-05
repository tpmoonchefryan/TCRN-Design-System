import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ROOT } from "./lib/approved-site-source.mjs";

const flags = process.argv.slice(2);
const resumeBrowser = flags.includes("--resume-browser");
const value = flag => flags[flags.indexOf(flag) + 1];
if (flags.length !== (resumeBrowser ? 7 : 6) || !["--release", "--producer", "--destination"].every(flag => flags.includes(flag))) {
  throw new Error("Usage: node scripts/independent-install-proof.mjs --release <release-directory> --producer <offline-artifact> --destination <new-external-directory>");
}
const destination = path.resolve(value("--destination"));
if (destination === ROOT || destination.startsWith(ROOT + path.sep) || (fs.existsSync(destination) && !resumeBrowser)) throw new Error("Use a new directory outside the monorepo");
for (let parent = path.dirname(destination); ; parent = path.dirname(parent)) {
  if (fs.existsSync(path.join(parent, "node_modules"))) throw new Error(`Ancestor node_modules would contaminate the consumer: ${parent}`);
  if (parent === path.dirname(parent)) break;
}
fs.mkdirSync(destination, { recursive: true });
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
// The files a GitHub Release attaches, as pack:release-candidate writes them: four archives,
// SHA256SUMS and release-manifest.json. Consumers install them as docs/releases/install.md says.
const releaseRoot = path.resolve(value("--release"));
const release = JSON.parse(fs.readFileSync(path.join(releaseRoot, "release-manifest.json"), "utf8"));
const sums = new Map(fs.readFileSync(path.join(releaseRoot, "SHA256SUMS"), "utf8").trim().split("\n").map(line => {
  const [, sha256, file] = /^([a-f0-9]{64}) [ *](.+)$/.exec(line) ?? [];
  if (!file) throw new Error(`Unreadable SHA256SUMS line: ${line}`);
  return [file, sha256];
}));
for (const [file, sha256] of sums) if (hash(fs.readFileSync(path.join(releaseRoot, file))) !== sha256) throw new Error(`SHA256SUMS mismatch: ${file}`);
const version = release.candidate?.version;
const rows = release.packages ?? [];
for (const row of rows) {
  const bytes = fs.readFileSync(path.join(releaseRoot, row.archive));
  if (row.version !== version || sums.get(row.archive) !== row.sha256 || hash(bytes) !== row.sha256 || bytes.length !== row.bytes) throw new Error(`Release manifest entry does not match its archive: ${row.archive}`);
}
const producerAi = path.join(path.resolve(value("--producer")), "ai");
const identity = JSON.parse(fs.readFileSync(path.join(producerAi, "index.json"), "utf8")).identity;
if (JSON.stringify(release.identity) !== JSON.stringify(identity)) throw new Error("The release manifest and the producer AI index name different identities");
const archiveRow = name => rows.find(row => row.name === name);
if (!archiveRow("@tcrn/ds-consumer-tools") || Object.entries(identity.packageVersions).some(([name, expected]) => archiveRow(name)?.version !== expected)) throw new Error("The release manifest must list the three libraries and the consumer tools");
const vendorRelative = `vendor/tcrn-ds/${version}`;
// The TMS pnpm baseline, run through the corepack that Node 22 and 24 bundle.
const pnpm = "pnpm@11.3.0";
const recordFile = path.join(destination, "commands.json");
const commands = resumeBrowser ? JSON.parse(fs.readFileSync(recordFile, "utf8")) : [];
function run(cwd, command, args, expected = 0) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", env: { ...process.env, NODE_PATH: "" } });
  commands.push({ cwd: path.relative(destination, cwd) || ".", command, args, status: result.status, stdout: result.stdout, stderr: result.stderr, error: result.error?.message });
  fs.writeFileSync(recordFile, JSON.stringify(commands, null, 2) + "\n");
  if (result.status !== expected) throw new Error(`Unexpected exit ${result.status}: ${command} ${args.join(" ")}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}
const fixture = `import React, { useState } from "react";
import { Button, Heading, Input, Text } from "@tcrn/ui-react/approved";
import { evaluateShellPreferenceEvidence, type ShellPreferenceEvidence } from "@tcrn/ui-react";
export const validator: (input: ShellPreferenceEvidence) => { ok: boolean; findings: string[] } = evaluateShellPreferenceEvidence;
export function App() {
  const [saved, setSaved] = useState(0);
  return <main><Heading>Independent package consumer</Heading><Text>React installation fixture</Text>
    <form className="fixture-host-form-column" onSubmit={event => { event.preventDefault(); setSaved(saved + 1); }}>
      <Input name="customer" aria-label="Customer" defaultValue="Example" />
      <Button type="submit">Save</Button><output aria-live="polite">Saved {saved}</output>
    </form>
    <div className="font-ui" data-font="ui">Q3 Review 128</div>
    <div className="font-heading" data-font="heading">Q3 Review 128</div>
    <div className="font-mono" data-font="mono">Q3 Review 128</div>
    <div className="font-sc" data-font="sc">季度复盘</div>
    <div className="font-serif-sc" data-font="serif-sc">季度复盘</div>
  </main>;
}
`;
const client = `import React from "react";
import { hydrateRoot } from "react-dom/client";
import { App } from "./App.js";
import "@tcrn/ui-tokens/tokens.css";
import "@tcrn/ui-tokens/fonts.css";
import "./fixture.css";
hydrateRoot(document.getElementById("root")!, <App />);
`;
const matrices = [
  { id: "react-18.3", manager: "npm", react: "18.3.1", typesReact: "18.3.20", typesDOM: "18.3.7" },
  { id: "react-19-baseline", manager: "npm", react: "19.1.0", typesReact: "19.1.8", typesDOM: "19.1.6" },
  { id: "tms-19.2.6", manager: "npm", react: "19.2.6", typesReact: "19.1.8", typesDOM: "19.1.6" },
  { id: "pnpm-react-19-baseline", manager: "pnpm", react: "19.1.0", typesReact: "19.1.8", typesDOM: "19.1.6" },
];
const observations = [];
for (const matrix of matrices) {
  const consumer = path.join(destination, matrix.id);
  const vendor = path.join(consumer, vendorRelative);
  const usesPnpm = matrix.manager === "pnpm";
  if (!resumeBrowser) {
    fs.mkdirSync(path.join(consumer, "src"), { recursive: true });
    fs.mkdirSync(vendor, { recursive: true });
    for (const file of ["SHA256SUMS", "release-manifest.json", ...rows.map(row => row.archive)]) fs.copyFileSync(path.join(releaseRoot, file), path.join(vendor, file));
    fs.cpSync(producerAi, path.join(vendor, "ai"), { recursive: true });
    fs.writeFileSync(path.join(consumer, "package.json"), JSON.stringify({ name: `independent-${matrix.id}`, version: "0.0.0", private: true, type: "module" }, null, 2));
    const dependencies = [...rows.map(row => `./${vendorRelative}/${row.archive}`),
      `react@${matrix.react}`, `react-dom@${matrix.react}`, `@types/react@${matrix.typesReact}`, `@types/react-dom@${matrix.typesDOM}`, "typescript@5.8.3", "esbuild@0.28.1"];
    if (usesPnpm) {
      // pnpm would fetch @tcrn/ui-react's exact internal dependencies from the registry without these overrides.
      fs.writeFileSync(path.join(consumer, "pnpm-workspace.yaml"), `overrides:\n${["@tcrn/ui-tokens", "@tcrn/ui-copy-state"].map(name => `  '${name}@${version}': file:./${vendorRelative}/${archiveRow(name).archive}\n`).join("")}`);
      run(consumer, "corepack", [pnpm, "add", "--save-exact", "--ignore-scripts", ...dependencies]);
    } else {
      run(consumer, "npm", ["install", "--save-exact", "--ignore-scripts", "--no-audit", "--no-fund", ...dependencies]);
    }
    // Both managers declare each archive as file:, which the checker compares with the release manifest.
    const manifest = JSON.parse(fs.readFileSync(path.join(consumer, "package.json"), "utf8"));
    for (const row of rows) if (manifest.dependencies[row.name] !== `file:${vendorRelative}/${row.archive}`) throw new Error(`Expected a file: archive declaration for ${row.name}`);
    // A fresh checkout reinstalls from the lock and the retained archives alone.
    fs.rmSync(path.join(consumer, "node_modules"), { recursive: true });
    if (usesPnpm) run(consumer, "corepack", [pnpm, "install", "--frozen-lockfile", "--offline", "--ignore-scripts"]);
    else run(consumer, "npm", ["ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"]);
    fs.writeFileSync(path.join(consumer, "src/App.tsx"), fixture);
    fs.writeFileSync(path.join(consumer, "src/client.tsx"), client);
    fs.writeFileSync(path.join(consumer, ".tcrn-ds.json"), JSON.stringify({ schemaVersion: "tcrn.consumer-contract.v1", identity: release.identity, components: ["Button", "Heading", "Input", "Text"], patterns: [], sourceRoots: ["src"], fieldColumns: [{ className: "fixture-host-form-column", source: "src/fixture.css" }], releaseManifest: `${vendorRelative}/release-manifest.json` }, null, 2));
    fs.writeFileSync(path.join(consumer, "tsconfig.json"), JSON.stringify({ compilerOptions: { target: "ES2022", module: "NodeNext", moduleResolution: "NodeNext", strict: true, skipLibCheck: false, jsx: "react-jsx", noEmit: true }, include: ["src"] }, null, 2));
    run(consumer, path.join(consumer, "node_modules/.bin/tsc"), ["--project", "tsconfig.json", "--pretty", "false"]);
  }
  // This test host owns the bounded column; its26rem cap is not a DS token.
  fs.writeFileSync(path.join(consumer, "src/fixture.css"), `body{margin:0;background:var(--tcrn-color-bg);color:var(--tcrn-color-ink);font-family:var(--tcrn-type-family-ui)}main{padding:var(--tcrn-space-3);display:grid;gap:var(--tcrn-space-3)}form{display:grid;gap:var(--tcrn-space-3)}.fixture-host-form-column{inline-size:100%;max-inline-size:26rem}.font-ui{font-family:var(--tcrn-type-family-ui)}.font-heading{font-family:var(--tcrn-type-family-heading)}.font-mono{font-family:var(--tcrn-type-family-mono)}.font-sc{font-family:"Noto Sans SC"}.font-serif-sc{font-family:"Noto Serif SC"}\n`);
  run(consumer, path.join(consumer, "node_modules/.bin/esbuild"), ["src/client.tsx", "--bundle", "--format=esm", "--outdir=public", "--loader:.woff2=file", "--asset-names=fonts/[name]"]);
  run(consumer, path.join(consumer, "node_modules/.bin/esbuild"), ["src/App.tsx", "--bundle", "--platform=node", "--packages=external", "--format=esm", "--outfile=server.js"]);
  const app = await import(pathToFileURL(path.join(consumer, "server.js")).href);
  const react = await import(pathToFileURL(path.join(consumer, "node_modules/react/index.js")).href);
  const ssr = await import(pathToFileURL(path.join(consumer, "node_modules/react-dom/server.node.js")).href);
  const ui = await import(pathToFileURL(path.join(consumer, "node_modules/@tcrn/ui-react/dist/index.js")).href);
  fs.writeFileSync(path.join(consumer, "public/index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><link rel="stylesheet" href="/client.css"><style>${ui.tcrnComponentCss}</style><div id="root">${ssr.renderToString(react.createElement(app.App))}</div><script type="module" src="/client.js"></script></html>`);
  const bin = path.join(consumer, "node_modules/.bin/tcrn-ds-check");
  const cliArgs = ["--project", ".", "--index", `${vendorRelative}/ai/${version}/index.json`, "--declaration", ".tcrn-ds.json"];
  run(consumer, bin, cliArgs);
  const rejected = (finding, change, restore) => {
    change();
    try {
      const output = run(consumer, bin, cliArgs, 1);
      if (!JSON.parse(output).findings.some(item => item.includes(finding))) throw new Error(`Expected ${finding}: ${output}`);
    } finally { restore(); }
  };
  rejected("UNREGISTERED_TOKEN:--tcrn-unknown-fixture", () => fs.writeFileSync(path.join(consumer, "src/negative.css"), ".bad{color:var(--tcrn-unknown-fixture)}\n"), () => fs.rmSync(path.join(consumer, "src/negative.css")));
  // Same name and files, other bytes: the release digest, not the file name, identifies the archive.
  const reactArchive = path.join(vendor, archiveRow("@tcrn/ui-react").archive);
  const published = fs.readFileSync(reactArchive);
  rejected("PACKAGE_ARCHIVE_DIGEST_MISMATCH:@tcrn/ui-react:", () => fs.writeFileSync(reactArchive, gzipSync(gunzipSync(published), { level: 1 })), () => fs.writeFileSync(reactArchive, published));
  // The archive is the release's, but an installed file is not its bytes. Replace instead of
  // editing in place: pnpm hard-links installed files to its shared store.
  const installedReadme = path.join(fs.realpathSync(path.join(consumer, "node_modules/@tcrn/ui-react")), "README.md");
  const readme = fs.readFileSync(installedReadme);
  const replaceReadme = bytes => { fs.rmSync(installedReadme); fs.writeFileSync(installedReadme, bytes); };
  rejected("INSTALLED_PACKAGE_ARCHIVE_MISMATCH:@tcrn/ui-react:1:README.md", () => replaceReadme(Buffer.concat([readme, Buffer.from("\nchanged\n")])), () => replaceReadme(readme));
  const installed = usesPnpm ? run(consumer, "corepack", [pnpm, "ls", "--depth", "Infinity", "--json"]) : run(consumer, "npm", ["ls", "--all", "--json"]);
  for (const name of ["ui-tokens", "ui-copy-state", "ui-react"]) {
    const packagePath = path.join(consumer, "node_modules/@tcrn", name);
    // npm copies each package in; pnpm links it from the consumer's own node_modules/.pnpm.
    if (!fs.realpathSync(packagePath).startsWith(fs.realpathSync(path.join(consumer, "node_modules")) + path.sep)) throw new Error(`Non-independent package ${name}`);
    if (!fs.readFileSync(path.join(packagePath, "LICENSE"), "utf8").includes("Apache License")) throw new Error(`Missing package license ${name}`);
  }
  const tokens = path.join(consumer, "node_modules/@tcrn/ui-tokens");
  for (const name of ["hanken-grotesk-OFL.txt", "source-serif-4-OFL.txt", "ibm-plex-mono-OFL.txt", "noto-sans-sc-OFL.txt", "noto-serif-sc-OFL.txt", "approved-site-original-notice.txt"]) {
    if (!fs.readFileSync(path.join(tokens, "licenses", name), "utf8").includes("OPEN FONT LICENSE")) throw new Error(`Missing font notice ${name}`);
  }
  const network = [];
  const publicRoot = path.join(consumer, "public");
  const server = http.createServer((request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      const file = path.resolve(publicRoot, "." + (pathname === "/" ? "/index.html" : pathname));
      if (!file.startsWith(publicRoot + path.sep)) throw new Error("Outside served root");
      const bytes = fs.readFileSync(file);
      network.push({ path: pathname, bytes: bytes.length, sha256: hash(bytes) });
      response.setHeader("content-type", ({ ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" })[path.extname(file)] ?? "application/octet-stream");
      response.end(bytes);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const browser = await chromium.launch({ headless: true });
  const browserRows = [];
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const theme of ["light", "dark"]) for (const width of [1440, 390]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      await page.route("**/*", route => route.request().url().startsWith(base) ? route.continue() : route.abort());
      await page.goto(base);
      await page.evaluate(theme => document.documentElement.setAttribute("data-tcrn-theme", theme), theme);
      await page.getByRole("textbox", { name: "Customer" }).fill("Saved customer");
      await page.getByRole("button", { name: "Save", exact: true }).click();
      await page.getByText("Saved 1", { exact: true }).waitFor();
      const loadedFonts = await page.evaluate(async () => {
        const families = ["Hanken Grotesk", "Source Serif 4", "IBM Plex Mono", "Noto Sans SC", "Noto Serif SC"];
        await Promise.all(families.map(family => document.fonts.load(`16px "${family}"`, family.startsWith("Noto") ? "季度复盘" : "Q3 Review 128")));
        await document.fonts.ready;
        return families.map(family => ({ family, loaded: document.fonts.check(`16px "${family}"`, family.startsWith("Noto") ? "季度复盘" : "Q3 Review 128") }));
      });
      if (errors.length || loadedFonts.some(font => !font.loaded)) throw new Error(`Browser failure ${JSON.stringify({ errors, loadedFonts })}`);
      const session = await context.newCDPSession(page);
      await session.send("DOM.enable");
      await session.send("CSS.enable");
      const { root: documentRoot } = await session.send("DOM.getDocument");
      const renderedFonts = [];
      for (const [role, expected] of [["ui", "Hanken Grotesk"], ["heading", "Source Serif 4"], ["mono", "IBM Plex Mono"], ["sc", "Noto Sans SC"], ["serif-sc", "Noto Serif SC"]]) {
        const { nodeId } = await session.send("DOM.querySelector", { nodeId: documentRoot.nodeId, selector: `[data-font="${role}"]` });
        const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
        const declaredFamily = await page.locator(`[data-font="${role}"]`).evaluate(element => getComputedStyle(element).fontFamily);
        // The pinned SC files expose internal family names such as Noto Sans SC Thin.
        // Match the declared CSS family, actual custom glyphs and independently checked font bytes.
        if (!declaredFamily.includes(expected) || !fonts.length || fonts.some(font => !font.isCustomFont || font.glyphCount <= 0)) throw new Error(`Fallback font rendered for ${role}: ${JSON.stringify(fonts)}`);
        renderedFonts.push({ role, expected, declaredFamily, fonts });
      }
      await session.detach();
      await page.screenshot({ path: path.join(destination, `${matrix.id}-${theme}-${width}.png`) });
      browserRows.push({ theme, width, saved: await page.locator("output").textContent(), loadedFonts, renderedFonts, errors });
      await context.close();
    }
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.route("**/*.woff2", route => route.abort());
    await page.goto(base);
    const control = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.fonts.check('16px "Hanken Grotesk"', "Q3 Review 128");
    });
    if (control) throw new Error("Blocked-font control did not reject the unavailable vendored font");
    await context.close();
    const fontResponses = network.filter(row => row.path.endsWith(".woff2"));
    if (!fontResponses.length || fontResponses.some(row => path.basename(row.path, ".woff2") !== row.sha256)) throw new Error("HTTP font bytes drift from the archive content hashes");
    observations.push({ ...matrix, browser: browser.version(), browserRows, blockedFontControl: control,
      installed: JSON.parse(installed), lockSha256: hash(fs.readFileSync(path.join(consumer, usesPnpm ? "pnpm-lock.yaml" : "package-lock.json"))), network });
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  fs.writeFileSync(path.join(destination, "observations.json"), JSON.stringify(observations, null, 2) + "\n");
}
console.log(JSON.stringify({ ok: true, node: process.version, platform: `${os.platform()}-${os.arch()}`, matrices: observations.map(({ id, manager, react, browser, lockSha256 }) => ({ id, manager, react, browser, lockSha256 })), release: release.candidate, archives: rows.map(({ name, sha256 }) => ({ name, sha256 })) }, null, 2));
