import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { gzipSync } from "node:zlib";
import { checkConsumerContract, checkConsumerSources, loadRuleClosure } from "../scripts/consumer-contract-check.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const producer = path.join(root, "apps/storybook/storybook-static");
const indexPath = path.join(producer, "ai/index.json");
const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
const positive = `import { Button, Input } from "@tcrn/ui-react/approved";
export function CustomerFilter() { return <form className="customer-form-column"><Input name="query" aria-label="Customer" /><Button type="submit">Search</Button></form>; }`;

function fixture(t, source = positive, components = ["Button", "Input"]) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tcrn-consumer-contract-"));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  fs.mkdirSync(path.join(directory, "src"));
  fs.writeFileSync(path.join(directory, "src/customer.tsx"), source);
  // Synthetic host context, deliberately outside the DS token contract.
  fs.writeFileSync(path.join(directory, "src/layout.css"), ':root{--customer-form-column:26rem}.customer-form-column{width:100%;max-inline-size:var(--customer-form-column)}');
  fs.writeFileSync(path.join(directory, "package.json"), JSON.stringify({ dependencies: index.identity.packageVersions }));
  fs.mkdirSync(path.join(directory, "node_modules/@tcrn"), { recursive: true });
  for (const name of ["ui-react", "ui-tokens", "ui-copy-state"]) fs.symlinkSync(path.join(root, "packages", name), path.join(directory, "node_modules/@tcrn", name));
  const declaration = { schemaVersion: "tcrn.consumer-contract.v1", identity: index.identity, components, patterns: [], sourceRoots: ["src"], fieldColumns: [{ className: "customer-form-column", source: "src/layout.css" }] };
  const declarationPath = path.join(directory, ".tcrn-ds.json");
  const write = () => fs.writeFileSync(declarationPath, JSON.stringify(declaration));
  write();
  return { directory, declaration, write, run: () => checkConsumerContract({ projectRoot: directory, indexPath, declarationPath: ".tcrn-ds.json" }) };
}

test("normal source consumer resolves only its required rule closure and passes", t => {
  const input = fixture(t);
  fs.writeFileSync(path.join(input.directory, "src/business.css"), '.customer-list{--customer-column:240px;min-width:var(--customer-column);color:var(--tcrn-color-ink)}');
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["Button", "Input"]);
  assert.ok(result.requiredRules.includes("global"));
  assert.ok(!result.requiredRules.includes("component/ShellMenu"));
  assert.ok(!result.requiredRules.includes("pattern/customer-list-boundary"));
});

test("normal entry rejects stale versions and required source corruption", t => {
  const input = fixture(t);
  input.declaration.identity = { ...index.identity, sourceDigest: "old-version" };
  input.write();
  assert.throws(input.run, /AI_VERSION_OR_SOURCE_MISMATCH/);
  input.declaration.identity = index.identity;
  input.write();
  const artifact = path.join(input.directory, "artifact");
  fs.cpSync(path.join(producer, "ai"), path.join(artifact, "ai"), { recursive: true });
  const copiedIndex = path.join(artifact, "ai/index.json");
  const global = index.rules.find(rule => rule.id === "global");
  fs.rmSync(path.join(artifact, global.path));
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), { message: `AI_RULE_FILE_MISSING:global:${global.path}` });
  fs.writeFileSync(path.join(artifact, global.path), "{broken");
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /AI_RULE_DIGEST_MISMATCH/);
  const bad = structuredClone(index);
  bad.rules = bad.rules.filter(rule => rule.id !== "global");
  fs.writeFileSync(copiedIndex, JSON.stringify(bad));
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /AI_REQUIRED_RULE_MISSING:global/);
});

// TCRN-DS-STORY-200 (V8-4): an index entry whose shard file is absent fails with a named code that
// carries the rule id and the path the index gives, as the missing entry, changed bytes and bad JSON
// do, never with the file system's raw ENOENT; at the command line too.
test("an absent required shard fails with its rule id and expected path, in the loader and at the command line", t => {
  const input = fixture(t);
  const artifact = path.join(input.directory, "artifact");
  fs.cpSync(path.join(producer, "ai"), path.join(artifact, "ai"), { recursive: true });
  const copiedIndex = path.join(artifact, "ai/index.json");
  for (const id of ["global", "tokens/core", "component/Button", "component/Input"]) {
    const entry = index.rules.find(rule => rule.id === id);
    const file = path.join(artifact, entry.path);
    const bytes = fs.readFileSync(file);
    fs.rmSync(file);
    assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), { message: `AI_RULE_FILE_MISSING:${id}:${entry.path}` }, id);
    fs.writeFileSync(file, bytes);
  }
  // A shard's whole directory gone is the same absence.
  const components = path.join(artifact, path.dirname(index.rules.find(rule => rule.id === "component/Button").path));
  fs.renameSync(components, `${components}.gone`);
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /^Error: AI_RULE_FILE_MISSING:component\/Button:ai\/[^:]+\/component\/Button\.json$/);
  fs.renameSync(`${components}.gone`, components);
  assert.equal(loadRuleClosure(copiedIndex, input.declaration).rules.has("component/Button"), true, "restored, the closure loads");

  const button = index.rules.find(rule => rule.id === "component/Button");
  fs.rmSync(path.join(artifact, button.path));
  const run = spawnSync(process.execPath, [path.join(root, "scripts/consumer-contract-check.mjs"), "--project", input.directory, "--index", copiedIndex, "--declaration", ".tcrn-ds.json"], { encoding: "utf8" });
  assert.equal(run.status, 1, run.stderr);
  assert.equal(run.stdout, "");
  assert.deepEqual(JSON.parse(run.stderr), { ok: false, error: `AI_RULE_FILE_MISSING:component/Button:${button.path}` });
  assert.doesNotMatch(run.stderr, /ENOENT/);
});

test("same normal checker rejects actual token, family, style and adapter violations", t => {
  const cases = [
    [positive + '\nconst token = "var(--tcrn-not-a-token)";', /UNREGISTERED_TOKEN/],
    [positive.replace('<Button type="submit">', '<Button style={{color: "#ff0000"}} type="submit">'), /COMPONENT_STYLE_OVERRIDE|BARE_DESIGN_VALUE/],
    ['import { Dialog } from "@tcrn/ui-react"; export const X = () => <Dialog open />;', /UNPUBLISHED_COMPONENT_FAMILY/],
    ['import { ProductShell } from "@tcrn/ui-react/approved"; export const X = () => <ProductShell brandProductId="tms" productName="TMS" navGroups={[]} pageHeader={{title:"Customers"}} />;', /SHELL_PIN_CALLBACKS_MISSING/],
    ['import { ShellPins } from "@tcrn/ui-react/approved"; export const X = () => <button data-ds-shell-pins="">Fake pins</button>;', /SHELL_PINS_SUBSTITUTED/],
    [positive + '\nlocalStorage.setItem("shell-pins", "[]");', /LOCAL_STORAGE_IS_NOT_ACCOUNT_SYNC/],
    [positive + '\nconst override = {color: "var(--customer-color)"};', /BARE_DESIGN_VALUE/],
  ];
  for (const [source, failure] of cases) {
    const input = fixture(t, source, ["Button", "Input", "ProductShell", "ShellPins"]);
    const result = input.run();
    assert.equal(result.ok, false);
    assert.match(result.findings.join("\n"), failure);
  }
});

test("published ShellPins markers reject native imitations without banning business navigation or formal aliases", t => {
  const shell = child => `import { ProductShell as Shell, ShellPins as Pins, useProductShellController as useShell } from "@tcrn/ui-react/approved";
export function CustomerShell() {
  const controller = useShell({requestPreferences:{pins:[]},onPinsChange: savePins});
  return <Shell productName="TMS" brandProductId="tms" navGroups={[]} pageHeader={{title:"Customers"}} {...controller.productShellControlProps}>${child}</Shell>;
}
function savePins(pins: readonly string[]) { return fetch("/preferences/tms", {method:"PUT",body:JSON.stringify({pins})}); }`;
  const nativePins = '<nav className="tcrn-shell-pins" data-pins><a href="/">Fake shell pin</a></nav>';
  const namespaceShell = `import * as DS from "@tcrn/ui-react/approved";
export function CustomerShell() {
  const controller = DS.useProductShellController({requestPreferences:{pins:[]},onPinsChange: savePins});
  return <DS.ProductShell productName="TMS" brandProductId="tms" navGroups={[]} pageHeader={{title:"Customers"}} {...controller.productShellControlProps}><DS.ShellPins items={[]} data-pins /></DS.ProductShell>;
}
function savePins(pins: readonly string[]) { return fetch("/preferences/tms", {method:"PUT",body:JSON.stringify({pins})}); }`;
  const cases = [
    ["rendered child beside a lawful shell", shell(nativePins), true],
    ["unused export in the selected source roots", shell("") + `\nexport const Bad = () => ${nativePins};`, true],
    ["published class without the data marker", shell('<nav className="business tcrn-shell-pins"><a href="/">Fake shell pin</a></nav>'), true],
    ["published data marker without a class", shell('<nav data-pins><a href="/">Fake shell pin</a></nav>'), true],
    ["literal class in a JSX expression", shell('<nav className={"tcrn-shell-pins"}><a href="/">Fake shell pin</a></nav>'), true],
    ["literal template class in a JSX expression", shell('<nav className={`tcrn-shell-pins`}><a href="/">Fake shell pin</a></nav>'), true],
    ["ordinary semantic business navigation", shell('<nav className="customer-pins" data-pinned aria-label="Pinned customers"><a href="/">Customer</a></nav>'), false],
    ["class names must match complete tokens", shell('<nav className="customer-tcrn-shell-pins tcrn-shell-pins-extra"><a href="/">Customer</a></nav>'), false],
    ["formal named import alias", shell('<Pins items={[]} className="tcrn-shell-pins" data-pins data-ds-shell-pins />'), false],
    ["formal namespace import", namespaceShell, false],
  ];
  for (const [label, source, substituted] of cases) {
    const input = fixture(t, source, ["ProductShell", "ShellPins"]);
    const closure = loadRuleClosure(indexPath, input.declaration);
    const result = checkConsumerSources([path.join(input.directory, "src/customer.tsx"), path.join(input.directory, "src/layout.css")], input.declaration, closure, input.directory);
    if (substituted) {
      assert.equal(result.findings.length, 1, label);
      assert.match(result.findings[0], /SHELL_PINS_SUBSTITUTED$/, label);
    } else {
      assert.deepEqual(result.findings, [], label);
    }
  }
});

test("exact consumer and installed package versions are enforced", t => {
  const input = fixture(t);
  fs.writeFileSync(path.join(input.directory, "package.json"), JSON.stringify({ dependencies: { ...index.identity.packageVersions, "@tcrn/ui-react": "3.0.0" } }));
  assert.ok(input.run().findings.some(finding => finding.startsWith("PACKAGE_VERSION_MISMATCH")));
});

test("required closure has no cycles, every formal component has source types and real stories", () => {
  const components = index.rules.filter(rule => rule.kind === "component").map(rule => rule.id.slice("component/".length));
  assert.equal(components.length, 28);
  const closure = loadRuleClosure(indexPath, { schemaVersion: "tcrn.consumer-contract.v1", identity: index.identity, components, patterns: [] });
  for (const name of components) {
    const rule = closure.rules.get(`component/${name}`);
    assert.ok(rule.content.types.props.length > 0, name);
    assert.ok(rule.content.stories.some(story => story.state === "default"), name);
    assert.match(rule.content.example.sha256, /^[a-f0-9]{64}$/);
  }
  const complete = JSON.parse(fs.readFileSync(path.join(producer, "ai-consumption-contract.json"), "utf8"));
  assert.equal(complete.ownerVisualAcceptance, "scoped-to-recorded-source");
  assert.equal(complete.ownerVisualAcceptanceMinute, "minutes:b34cc50d61d03ab4bb4e2b40#D1");
  assert.equal(complete.ownerVisualAcceptanceCommit, "ca0c8c199cb394377f1b6328244d0c8d7efe8d8e");
  assert.equal(complete.ownerVisualAcceptanceScope, "mixed light/dark documentation headings/descriptions, launch/view controls, standalone-mark paper carriers and complete intro animation; only at the recorded commit, not a later candidate HEAD or future visual changes");
  assert.notEqual(complete.ownerVisualAcceptanceCommit, complete.candidate.commit);
  assert.equal(complete.priorOwnerVisualAcceptance.minute, "minutes:024a8b72088fac0970916091#D1");
  assert.equal(complete.priorOwnerVisualAcceptance.commit, "69e37265d0f5bfa766cb6f97f85aa3d289fb9abc");
  // llms.txt is the public entry for users; the decision records it points to are in provenance.txt.
  const llms = fs.readFileSync(path.join(producer, "llms.txt"), "utf8");
  const provenance = fs.readFileSync(path.join(producer, "provenance.txt"), "utf8");
  assert.doesNotMatch(llms, /minutes:/);
  assert.ok(llms.includes("/provenance.txt"));
  assert.ok(provenance.includes(complete.ownerVisualAcceptanceMinute));
  assert.ok(provenance.includes(complete.ownerVisualAcceptanceCommit));
  assert.ok(provenance.includes(complete.ownerVisualAcceptanceScope));
  assert.ok(provenance.includes(complete.priorOwnerVisualAcceptance.minute));
  assert.ok(provenance.includes(complete.priorOwnerVisualAcceptance.commit));
  assert.deepEqual(complete.unconfirmedProposals, []);
  assert.equal(complete.adoptedAmendments.minute, "minutes:6f3e0a9a1e07e3980867d82e#D1");
  assert.equal(complete.adoptedAmendments.priorPublicationHoldMinute, "minutes:00710c786ec8423e5dce0186#D1-D2");
  assert.equal(complete.proposalState, "owner-adopted; author source v2 published");
  assert.equal(complete.publicationRequest, "author-source-published");
  assert.equal(complete.adoptedSupport.state, "owner-adopted");
  assert.equal(complete.adoptedSupport.formalComponents, 28);
  assert.equal(complete.adoptedSupport.builtInLocales, 5);
  const customer = loadRuleClosure(indexPath, { schemaVersion: "tcrn.consumer-contract.v1", identity: index.identity, components: ["Heading"], patterns: ["customer-list-boundary"] });
  assert.ok(customer.rules.has("pattern/product-locales"));
  // The ledger's table is a TableShell and its paging a NumberedPagination, so the pattern's closure carries
  // those components' rules (TCRN-DS-STORY-189, TCRN-DS-STORY-190).
  assert.ok(customer.rules.has("component/TableShell"));
  assert.ok(customer.rules.has("component/NumberedPagination"));
  assert.ok(customer.rules.has("pattern/batch3-components-and-shell"));
  assert.ok(customer.rules.has("global"));
  assert.ok(customer.rules.has("pattern/component-layout"));
  const globalText = customer.rules.get("global").content.content;
  assert.match(globalText, /resolveBrowserTcrnLocale/);
  assert.match(globalText, /Simplified\s+Chinese \(`zh-CN`/);
  assert.match(globalText, /Separate distinct top-level functional modules into dedicated pages/);
  assert.match(globalText, /Paginate long tables, galleries, catalogs, rosters, and feeds/);
  const layoutText = customer.rules.get("pattern/component-layout").content.content;
  assert.match(layoutText, /## Multi-page structure and collection pagination/);
  const localesText = customer.rules.get("pattern/product-locales").content.content;
  assert.match(localesText, /## Default browser locale resolution and Simplified Chinese fallback/);
  assert.deepEqual(complete.rules, [...index.rules].map(entry => JSON.parse(fs.readFileSync(path.join(producer, entry.path), "utf8"))).map(({ schemaVersion, identity, ...rule }) => rule));
});

test("normal shell consumer accepts scoped HTTP observations and rejects anonymous-only evidence", async t => {
  const { createServer } = await import("node:http");
  const rows = new Map();
  const server = createServer(async (request, response) => {
    const key = `${request.headers['x-synthetic-user']}:${request.headers['x-synthetic-tenant']}:${request.url}`;
    response.setHeader("content-type", "application/json");
    if (!request.headers['x-synthetic-user']) { response.writeHead(401); response.end('{"error":"authentication required"}'); return; }
    if (request.method === "PUT") {
      const chunks = []; for await (const chunk of request) chunks.push(chunk);
      rows.set(key, JSON.parse(Buffer.concat(chunks).toString()).pins);
    }
    response.end(JSON.stringify({ pins: rows.get(key) ?? [] }));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/preferences/tms`;
  const headers = { 'x-synthetic-user': 'user-a', 'x-synthetic-tenant': 'tenant-a' };
  const read = async (target = url, scope = headers) => (await (await fetch(target, { headers: scope })).json()).pins;
  const initialPins = ["a", "b"];
  await fetch(url, { method: "PUT", headers, body: JSON.stringify({ pins: initialPins }) });
  const actions = [];
  for (const [kind, submitted] of [["pin", ["a", "b", "c"]], ["unpin", ["a", "c"]], ["reorder", ["c", "a"]]]) {
    const response = await fetch(url, { method: "PUT", headers, body: JSON.stringify({ pins: submitted }) });
    actions.push({ kind, submitted, readback: await read(), status: response.ok ? "success" : "error" });
  }
  const evidence = {
    schemaVersion: "tcrn.shell-preference-evidence.v1", source: "http-observation", scope: { user: "user-a", tenant: "tenant-a", product: "tms" },
    initialPins, actions, freshSessionReadback: await read(),
    isolatedUserReadback: await read(url, { ...headers, 'x-synthetic-user': 'user-b' }),
    isolatedTenantReadback: await read(url, { ...headers, 'x-synthetic-tenant': 'tenant-b' }),
    isolatedProductReadback: await read(url.replace("tms", "other")),
    failureReported: (await fetch(url)).status === 401,
    command: "node --test tests/consumer-contract-check.test.mjs (isolated synthetic HTTP harness, not TMS)",
  };
  const source = `import { ProductShell, useProductShellController } from "@tcrn/ui-react/approved";
export function CustomerShell() { const controller = useProductShellController({requestPreferences:{pins:[]},onPinsChange: savePins});
return <ProductShell productName="TMS" brandProductId="tms" moduleName="Customers" currentRouteLabel="Customers" navGroups={[]} pageHeader={{title:"Customers"}} {...controller.productShellControlProps} />; }
function savePins(pins: readonly string[]) { return fetch("/preferences/tms", {method:"PUT",body:JSON.stringify({pins})}); }`;
  const input = fixture(t, source, ["ProductShell"]);
  input.declaration.adapterEvidence = "adapter.json";
  input.write();
  fs.writeFileSync(path.join(input.directory, "adapter.json"), JSON.stringify(evidence));
  const result = input.run();
  console.log(JSON.stringify({ kind: "synthetic-http-observation", endpoint: url, ...evidence }));
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  fs.writeFileSync(path.join(input.directory, "adapter.json"), JSON.stringify({ ...evidence, source: "localStorage" }));
  assert.ok(input.run().findings.includes("adapter_evidence_source_invalid"));
});

const productShellExample = () => {
  const rule = index.rules.find(entry => entry.id === "component/ProductShell");
  return JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8")).content.example;
};

test("the ProductShell shard example is a complete page that type-checks and renders on the server as written", async t => {
  const { default: ts } = await import("typescript");
  const { registerHooks } = await import("node:module");
  const { pathToFileURL } = await import("node:url");
  const { createElement } = await import("react");
  const { renderToString } = await import("react-dom/server");
  const example = productShellExample();
  // Nothing for the reader to supply, the browser-only path is named, and the markup sets no contentRole.
  assert.match(example.usage, /^export function Example\(\) \{$/m);
  assert.match(example.usage, /"shellPreferences": "browser-only"/);
  assert.match(example.productInputs, /"shellPreferences": "browser-only"/);
  assert.doesNotMatch(example.usage.split("\n").filter(line => !line.trimStart().startsWith("//")).join("\n"), /contentRole/);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tcrn-shell-example-"));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  fs.mkdirSync(path.join(directory, "src"));
  fs.mkdirSync(path.join(directory, "node_modules/@tcrn"), { recursive: true });
  fs.mkdirSync(path.join(directory, "node_modules/@types"));
  for (const name of ["ui-react", "ui-tokens", "ui-copy-state"]) fs.symlinkSync(path.join(root, "packages", name), path.join(directory, "node_modules/@tcrn", name));
  for (const name of ["react", "react-dom", "@types/react", "@types/react-dom"]) fs.symlinkSync(fs.realpathSync(path.join(root, "node_modules", name)), path.join(directory, "node_modules", name));
  const page = path.join(directory, "src/page.tsx");
  fs.writeFileSync(page, example.usage);
  const program = ts.createProgram([page], {
    strict: true, noUnusedLocals: true, noUnusedParameters: true, noEmit: true, skipLibCheck: true, types: [],
    jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  });
  assert.deepEqual(ts.getPreEmitDiagnostics(program).map(diagnostic => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")), []);
  const compiled = ts.transpileModule(example.usage, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  fs.writeFileSync(path.join(directory, "src/page.mjs"), compiled.outputText);
  // As a bundler does for the server, the stylesheet import loads as an empty module.
  const hooks = registerHooks({ load: (url, context, next) => url.endsWith(".css") ? { format: "module", source: "", shortCircuit: true } : next(url, context) });
  t.after(() => hooks.deregister());
  const { Example } = await import(pathToFileURL(path.join(directory, "src/page.mjs")).href);
  const errors = [];
  const consoleError = console.error;
  console.error = (...values) => errors.push(values.join(" "));
  let html;
  try { html = renderToString(createElement(Example)); } finally { console.error = consoleError; }
  assert.deepEqual(errors, []);
  const shellRoot = html.match(/<div[^>]*class="tcrn-product-shell"[^>]*>/)?.[0] ?? "";
  assert.match(shellRoot, /data-product-shell-pattern="top-band"/);
  assert.match(shellRoot, /data-tcrn-theme="light"/);
  assert.match(html, /data-shell-account=""/);
  assert.match(html, /<h1[^>]*>Customers<\/h1>/);
  assert.match(html, /<p>Customer list<\/p>/);
});

test("a shell without an account backend passes as browser-only and still rejects account sync without evidence", t => {
  const { usage } = productShellExample();
  const input = fixture(t, usage, ["ProductShell"]);
  const source = path.join(input.directory, "src/customer.tsx");
  const codes = (page, change = {}) => {
    fs.writeFileSync(source, page);
    Object.assign(input.declaration, { shellPreferences: undefined, adapterEvidence: undefined }, change);
    input.write();
    return input.run().findings.map(finding => finding.replace(`${source}: `, "").split(":")[0]);
  };
  const browserOnly = { shellPreferences: "browser-only" };
  // The variants below edit these two lines of the example.
  const spread = "        {...controller.productShellControlProps}\n";
  assert.ok(usage.includes("useProductShellController()") && usage.includes(spread));
  const controller = options => usage.replace("useProductShellController()", `useProductShellController(${options})`);
  const ownState = `import { useState } from "react";
import { ProductShell } from "@tcrn/ui-react/approved";
export function Page() {
  const [pins, setPins] = useState<readonly string[]>([]);
  return <ProductShell productName="TCRN TMS" brandProductId="tms" moduleName="Talent" currentRouteLabel="Customers" navGroups={[]} locales={[]} currentLocale="en" pageHeader={{ title: "Customers" }}
    pinnedIds={pins} onPinnedChange={(id, pinned) => setPins(pinned ? [...pins, id] : pins.filter(pin => pin !== id))} onPinsReorder={setPins}><p>Customer list</p></ProductShell>;
}`;
  // Without the declaration the shard example still needs the account adapter and its HTTP evidence.
  assert.deepEqual(codes(usage), ["SHELL_CONTROLLER_ADAPTER_MISSING", "SHELL_ADAPTER_EVIDENCE_MISSING"]);
  const accepted = [
    ["the shard example as written", usage],
    ["pins kept in this browser under the anonymous product key", controller('{ productId: "tms" }')],
    ["the request language for server rendering", controller('{ requestPreferences: { acceptLanguage: "en-US,en;q=0.9" } }')],
    ["pins in the page's own state", ownState],
  ];
  for (const [label, page] of accepted) assert.deepEqual(codes(page, browserOnly), [], label);
  const rejected = [
    ["pins sent to an account store", controller('{ onPinsChange: pins => void fetch("/api/preferences/pins", { method: "PUT", body: JSON.stringify(pins) }) }'), browserOnly, ["SHELL_ACCOUNT_SYNC_WITHOUT_EVIDENCE"]],
    ["pins read from an account store", controller('{ requestPreferences: { pins: ["customers"] } }'), browserOnly, ["SHELL_ACCOUNT_SYNC_WITHOUT_EVIDENCE"]],
    ["adapter evidence beside browser-only", usage, { ...browserOnly, adapterEvidence: "adapter.json" }, ["SHELL_PREFERENCES_CONFLICT"]],
    ["pins written to local storage by hand", `${usage}export const rememberPins = (pins: readonly string[]) => localStorage.setItem("tcrn-shell-pins", JSON.stringify(pins));\n`, browserOnly, ["LOCAL_STORAGE_IS_NOT_ACCOUNT_SYNC"]],
    ["a shell without pin callbacks", usage.replace(spread, ""), browserOnly, ["SHELL_PIN_CALLBACKS_MISSING"]],
    ["another declared value", usage, { shellPreferences: "browser" }, ["SHELL_PREFERENCES_INVALID", "SHELL_CONTROLLER_ADAPTER_MISSING", "SHELL_ADAPTER_EVIDENCE_MISSING"]],
    ["pins in the page's own state without the declaration", ownState, {}, ["SHELL_ADAPTER_MISSING", "SHELL_ADAPTER_EVIDENCE_MISSING"]],
  ];
  for (const [label, page, change, expected] of rejected) assert.deepEqual(codes(page, change), expected, label);
});

test("required rule parser rejects malformed content and cyclic dependencies through the normal loader", t => {
  const input = fixture(t);
  const artifact = path.join(input.directory, "artifact");
  fs.cpSync(path.join(producer, "ai"), path.join(artifact, "ai"), { recursive: true });
  const copiedIndex = path.join(artifact, "ai/index.json");
  const changeGlobal = transform => {
    const changedIndex = structuredClone(index);
    const entry = changedIndex.rules.find(rule => rule.id === "global");
    const original = JSON.parse(fs.readFileSync(path.join(producer, entry.path), "utf8"));
    const rule = transform(original, entry);
    const bytes = typeof rule === "string" ? rule : JSON.stringify(rule);
    entry.sha256 = createHash("sha256").update(bytes).digest("hex");
    fs.writeFileSync(path.join(artifact, entry.path), bytes);
    fs.writeFileSync(copiedIndex, JSON.stringify(changedIndex));
  };
  changeGlobal(() => '{malformed');
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /AI_RULE_UNREADABLE/);
  changeGlobal(rule => ({ ...rule, content: null }));
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /AI_RULE_CONTENT_INVALID/);
  changeGlobal((rule, entry) => {
    entry.required = [...entry.required, "component/Button"];
    return { ...rule, required: entry.required };
  });
  assert.throws(() => loadRuleClosure(copiedIndex, input.declaration), /AI_CYCLIC_REQUIRED_RULE/);
});

test("the installed package's actual version is checked independently of the declared dependency", t => {
  const input = fixture(t);
  const installed = path.join(input.directory, "node_modules/@tcrn/ui-react");
  fs.unlinkSync(installed);
  fs.mkdirSync(installed);
  fs.writeFileSync(path.join(installed, "package.json"), JSON.stringify({ name: "@tcrn/ui-react", version: "3.0.0", main: "index.js" }));
  fs.writeFileSync(path.join(installed, "index.js"), "");
  assert.ok(input.run().findings.some(finding => finding.startsWith("INSTALLED_PACKAGE_VERSION_MISMATCH:@tcrn/ui-react:3.0.0")));
});

const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
// npm-packed archive bytes: one ustar entry per file below package/; a pax header carries a long path.
function packArchive(files) {
  const entry = (name, body, type = "0") => {
    const header = Buffer.alloc(512);
    header.write(name.slice(0, 100), 0);
    header.write(`${body.length.toString(8).padStart(11, "0")}\0`, 124);
    header.write(type, 156);
    header.write("ustar\u000000", 257, "latin1");
    header.write(" ".repeat(8), 148);
    header.write(`${header.reduce((sum, byte) => sum + byte, 0).toString(8).padStart(6, "0")}\0 `, 148);
    return [header, body, Buffer.alloc(-body.length & 511)];
  };
  const blocks = Object.entries(files).flatMap(([file, content]) => {
    const name = `package/${file}`;
    if (name.length <= 100) return entry(name, Buffer.from(content));
    const record = ` path=${name}\n`;
    const length = String(record.length + String(record.length).length).length + record.length;
    return [...entry("PaxHeader", Buffer.from(`${length}${record}`), "x"), ...entry(name, Buffer.from(content))];
  });
  return gzipSync(Buffer.concat([...blocks, Buffer.alloc(1024)]));
}
const longPath = `dist/${"nested/".repeat(16)}index.js`;
const libraryFiles = (name, version, extra = {}) => ({ "package.json": JSON.stringify({ name, version, main: "index.js" }), "index.js": "export {};\n", ...extra });
// Installs the three libraries as npm and pnpm install downloaded release archives: file: declarations,
// the archive bytes in node_modules and the release's manifest beside the archives.
function installReleaseArchives(input) {
  const vendor = path.join(input.directory, "vendor/tcrn-ds");
  fs.mkdirSync(vendor, { recursive: true });
  const dependencies = {};
  const packages = Object.entries(index.identity.packageVersions).map(([name, version]) => {
    const archive = `${name.slice(1).replace("/", "-")}-${version}.tgz`;
    const files = libraryFiles(name, version, name === "@tcrn/ui-react" ? { [longPath]: "export const deep = 1;\n" } : {});
    const bytes = packArchive(files);
    fs.writeFileSync(path.join(vendor, archive), bytes);
    const installed = path.join(input.directory, "node_modules", name);
    fs.rmSync(installed, { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(installed, file)), { recursive: true });
      fs.writeFileSync(path.join(installed, file), content);
    }
    dependencies[name] = `file:vendor/tcrn-ds/${archive}`;
    return { name, version, archive, bytes: bytes.length, sha256: sha256(bytes) };
  });
  fs.writeFileSync(path.join(input.directory, "package.json"), JSON.stringify({ dependencies }));
  const manifest = { schemaVersion: "tcrn.release-candidate.v1", identity: index.identity, packages };
  const writeManifest = () => fs.writeFileSync(path.join(vendor, "release-manifest.json"), JSON.stringify(manifest));
  writeManifest();
  input.declaration.releaseManifest = "vendor/tcrn-ds/release-manifest.json";
  input.write();
  return { vendor, manifest, writeManifest, react: packages.find(row => row.name === "@tcrn/ui-react") };
}

test("file: archive installations pass when the archive and installed bytes are the release's", t => {
  const input = fixture(t);
  const release = installReleaseArchives(input);
  const accepted = input.run();
  assert.equal(accepted.ok, true, JSON.stringify(accepted.findings));
  const archive = path.join(release.vendor, release.react.archive);
  const published = fs.readFileSync(archive);
  // A same-named, same-version archive with other bytes, like a retained pre-release candidate.
  const candidate = packArchive(libraryFiles("@tcrn/ui-react", release.react.version, { [longPath]: "export const deep = 2;\n" }));
  fs.writeFileSync(archive, candidate);
  assert.deepEqual(input.run().findings, [`PACKAGE_ARCHIVE_DIGEST_MISMATCH:@tcrn/ui-react:${sha256(candidate)}:${release.react.sha256}`]);
  fs.writeFileSync(archive, published);
  // The archive is the release's, but the installed package was not reinstalled from it.
  fs.writeFileSync(path.join(input.directory, "node_modules/@tcrn/ui-react", longPath), "export const deep = 2;\n");
  assert.deepEqual(input.run().findings, [`INSTALLED_PACKAGE_ARCHIVE_MISMATCH:@tcrn/ui-react:1:${longPath}`]);
  fs.rmSync(path.join(input.directory, "node_modules/@tcrn/ui-react", longPath));
  assert.deepEqual(input.run().findings, [`INSTALLED_PACKAGE_ARCHIVE_MISMATCH:@tcrn/ui-react:1:${longPath}`]);
  fs.writeFileSync(path.join(input.directory, "node_modules/@tcrn/ui-react", longPath), "export const deep = 1;\n");
  // A workspace may keep one vendor directory above the checked project.
  const shared = fs.mkdtempSync(path.join(os.tmpdir(), "tcrn-shared-vendor-"));
  t.after(() => fs.rmSync(shared, { recursive: true }));
  fs.cpSync(release.vendor, shared, { recursive: true });
  fs.rmSync(release.vendor, { recursive: true });
  const relative = path.relative(input.directory, shared);
  const declared = JSON.parse(fs.readFileSync(path.join(input.directory, "package.json"), "utf8")).dependencies;
  fs.writeFileSync(path.join(input.directory, "package.json"), JSON.stringify({ dependencies: Object.fromEntries(Object.entries(declared).map(([name, spec]) => [name, spec.replace("file:vendor/tcrn-ds", `file:${relative}`)])) }));
  input.declaration.releaseManifest = `${relative}/release-manifest.json`;
  input.write();
  const shareable = input.run();
  assert.equal(shareable.ok, true, JSON.stringify(shareable.findings));
});

test("file: archive installations need the pinned release's manifest and version", t => {
  const input = fixture(t);
  const release = installReleaseArchives(input);
  const findings = () => input.run().findings;
  delete input.declaration.releaseManifest;
  input.write();
  assert.deepEqual(findings().map(finding => finding.split(":")[0]), ["RELEASE_MANIFEST_REQUIRED", "RELEASE_MANIFEST_REQUIRED", "RELEASE_MANIFEST_REQUIRED"]);
  input.declaration.releaseManifest = "vendor/tcrn-ds/release-manifest.json";
  input.write();
  const identity = release.manifest.identity;
  release.manifest.identity = { ...identity, sourceDigest: "0".repeat(64) };
  release.writeManifest();
  assert.deepEqual(findings(), ["RELEASE_MANIFEST_IDENTITY_MISMATCH: use the release-manifest.json of the release whose AI index is pinned"]);
  release.manifest.identity = identity;
  release.manifest.packages = release.manifest.packages.filter(row => row !== release.react);
  release.writeManifest();
  assert.deepEqual(findings(), [`RELEASE_MANIFEST_PACKAGE_MISSING:@tcrn/ui-react:${release.react.version}`]);
  release.manifest.packages.push(release.react);
  release.writeManifest();
  // A real installation of another version: its archive and its installed version both differ.
  const other = packArchive(libraryFiles("@tcrn/ui-react", "3.0.0"));
  fs.writeFileSync(path.join(release.vendor, "tcrn-ui-react-3.0.0.tgz"), other);
  const installed = path.join(input.directory, "node_modules/@tcrn/ui-react");
  fs.rmSync(installed, { recursive: true });
  fs.mkdirSync(installed);
  for (const [file, content] of Object.entries(libraryFiles("@tcrn/ui-react", "3.0.0"))) fs.writeFileSync(path.join(installed, file), content);
  const manifest = JSON.parse(fs.readFileSync(path.join(input.directory, "package.json"), "utf8"));
  const write = dependency => fs.writeFileSync(path.join(input.directory, "package.json"), JSON.stringify({ dependencies: { ...manifest.dependencies, "@tcrn/ui-react": dependency } }));
  write("file:vendor/tcrn-ds/tcrn-ui-react-3.0.0.tgz");
  assert.deepEqual(findings(), [`PACKAGE_ARCHIVE_DIGEST_MISMATCH:@tcrn/ui-react:${sha256(other)}:${release.react.sha256}`, `INSTALLED_PACKAGE_VERSION_MISMATCH:@tcrn/ui-react:3.0.0:${release.react.version}`]);
  // Only archives qualify: a linked directory and a missing archive do not.
  write("file:vendor/tcrn-ds");
  assert.ok(findings().includes(`PACKAGE_VERSION_MISMATCH:@tcrn/ui-react:file:vendor/tcrn-ds:${release.react.version}`));
  write("file:vendor/tcrn-ds/absent.tgz");
  assert.ok(findings().includes("PACKAGE_ARCHIVE_UNREADABLE:@tcrn/ui-react:file:vendor/tcrn-ds/absent.tgz"));
});

test("the generator extracts executable example branches and fails missing formal types", async () => {
  const { buildManifest, extractComponentExamples } = await import("../scripts/component-api-manifest.mjs");
  const examples = extractComponentExamples();
  assert.equal(Object.keys(examples).length, 28);
  for (const rule of index.rules.filter(rule => rule.kind === "component")) {
    const shard = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
    const { example, name } = shard.content;
    assert.equal(example.path, examples[name].path);
    assert.equal(example.line, examples[name].line);
    assert.equal(example.snippet, example.usage);
    assert.match(example.snippet, /export function Example\(/);
    assert.doesNotMatch(example.snippet, /ProductLocaleExample|case "ProductShell"/);
  }
  const missing = buildManifest({ entryPath: "packages/ui-react/src/approved.tsx", componentNames: ["Heading", "NoSuchFormalComponent"] });
  assert.equal(missing.ok, false);
  assert.deepEqual(missing.coverage.missingFromManifest, ["NoSuchFormalComponent"]);
});

test("direct literal action parent layout is checked without shrinking field containers", t => {
  const body = parent => `import { Button as Action, Input } from "@tcrn/ui-react/approved";
export const Example = () => ${parent};`;
  const cases = [
    ['<div style={{display:"grid"}}><Action>Save</Action></div>', true],
    ['<div style={{display:"grid",justifyItems:"stretch"}}><Action>Save</Action></div>', true],
    ['<div style={{display:"flex",flexDirection:"column"}}><Action>Save</Action></div>', true],
    ['<div style={{display:"grid",justifyItems:"start"}}><Action>Save</Action></div>', false],
    ['<div style={{display:"grid"}}><Input aria-label="Name" /></div>', false],
  ];
  for (const [parent, failure] of cases) {
    const input = fixture(t, body(parent));
    assert.equal(input.run().findings.some(item => item.includes("ACTION_PARENT_STRETCH")), failure, parent);
  }
});


test("fill-field generation uses the selected host column and blocks the viewport-root regression", t => {
  const source = `import { Select, DatePicker } from "@tcrn/ui-react/approved";
export function Fields() { return <div className="customer-form-column"><Select aria-label="Status" options={[]} /><DatePicker aria-label="Date" /></div>; }`;
  const input = fixture(t, source, ["Select", "DatePicker"]);
  const positive = input.run();
  assert.equal(positive.ok, true, JSON.stringify(positive.findings));
  fs.writeFileSync(path.join(input.directory, "src/customer.tsx"), source.replace(' className="customer-form-column"', ' style={{display:"grid"}}'));
  const regression = input.run();
  assert.equal(regression.ok, false);
  assert.equal(regression.findings.filter(finding => finding.includes("HOST_FIELD_COLUMN_MISSING")).length, 2);
  fs.writeFileSync(path.join(input.directory, "src/customer.tsx"), source);
  input.declaration.fieldColumns = [];
  input.write();
  assert.ok(input.run().findings.some(finding => finding.includes("HOST_FIELD_COLUMN_MISSING")));
  input.declaration.fieldColumns = [{ className: "customer-form-column", source: "src/layout.css" }];
  input.write();
  fs.writeFileSync(path.join(input.directory, "src/layout.css"), '.customer-form-column{width:100%}');
  assert.ok(input.run().findings.some(finding => finding.includes("HOST_FIELD_COLUMN_BOUND_UNRESOLVED")));
});

// TCRN-DS-STORY-187: a page laid out with the layout primitives and spacing tokens passes; a bare gap, padding
// or margin value is BARE_DESIGN_VALUE in CSS and in TS/TSX object properties, as a bare colour is.
const primitivesPage = `import { Button, Grid, Inline, Select, SidebarLayout, Stack, Text } from "@tcrn/ui-react/approved";
export function Customers() {
  return <Stack gap="7">
    <Grid columns={{ base: 1, md: 2 }} gap="4" rowGap="3" align="end">
      <Stack as="label" gap="1h"><span>Status</span><Select options={[{ value: "all", label: "All" }]} /></Stack>
      <Inline gap="2" justify="end"><Button variant="secondary">Apply</Button></Inline>
    </Grid>
    <SidebarLayout sidebarLabel="Summary" sidebar={<Text>12 customers</Text>}>
      <div className="customer-list" style={{ display: "grid", gap: "var(--tcrn-space-3)", padding: 0, marginBlock: "calc(var(--tcrn-space-4) * 2)" }}><Text>Customers</Text></div>
    </SidebarLayout>
  </Stack>;
}`;
const primitivesComponents = ["Button", "Grid", "Inline", "Select", "SidebarLayout", "Stack", "Text"];
const tokenSpacingCss = ".customer-list{gap:var(--tcrn-space-6);row-gap:var(--tcrn-space-4, 16px);padding:0;margin:0 auto;padding-inline:calc(2 * var(--tcrn-space-3h));margin-block-end:0px}\n/* a comment with padding: 24px is not a declaration */";

test("a page laid out with the layout primitives and spacing tokens passes, and bare gap, padding or margin values are rejected", t => {
  const input = fixture(t, primitivesPage, primitivesComponents);
  fs.writeFileSync(path.join(input.directory, "src/page.css"), tokenSpacingCss);
  const accepted = input.run();
  assert.equal(accepted.ok, true, JSON.stringify(accepted.findings));
  assert.deepEqual(accepted.usedComponents, ["Button", "Grid", "Inline", "Select", "SidebarLayout", "Stack", "Text"]);
  const findings = () => input.run().findings.map(finding => finding.slice(finding.indexOf(": ") + 2));
  const cssCases = [
    [".customer-list{gap:24px}", "gap"],
    [".customer-list{display:grid;row-gap:5%}", "row-gap"],
    [".customer-list{padding:1rem 0}", "padding"],
    [".customer-list{margin-top:-4px}", "margin-top"],
    [".customer-list{padding-inline:var(--customer-gutter)}", "padding-inline"],
    [".customer-list{margin:calc(var(--tcrn-space-4) + 2px) auto}", "margin"],
    [".customer-list{column-gap:var(--tcrn-space-2) !important;grid-gap:12px}", "grid-gap"],
  ];
  for (const [css, property] of cssCases) {
    fs.writeFileSync(path.join(input.directory, "src/page.css"), css);
    assert.deepEqual(findings().map(finding => finding.split(": ")[0]), [`BARE_DESIGN_VALUE:${property}`], css);
  }
  fs.writeFileSync(path.join(input.directory, "src/page.css"), tokenSpacingCss);
  const source = path.join(input.directory, "src/customer.tsx");
  const tsxCases = [
    ['gap: "var(--tcrn-space-3)"', 'gap: 24', "gap"],
    ['padding: 0', 'padding: "16px"', "padding"],
    ['padding: 0', 'paddingTop: -2', "paddingTop"],
    ['marginBlock: "calc(var(--tcrn-space-4) * 2)"', 'marginBlock: "var(--customer-space)"', "marginBlock"],
    ['gap: "var(--tcrn-space-3)"', 'columnGap: "1.5em"', "columnGap"],
  ];
  for (const [from, to, property] of tsxCases) {
    fs.writeFileSync(source, primitivesPage.replace(from, to));
    const reported = findings();
    assert.equal(reported.length, 1, `${to}: ${JSON.stringify(reported)}`);
    assert.match(reported[0], new RegExp(`^BARE_DESIGN_VALUE:${property}: gap, padding and margin take var\\(--tcrn-space-\\*\\) tokens; for page layout use Stack, Inline, Grid or SidebarLayout$`), to);
  }
  // A token the registry does not have is still UNREGISTERED_TOKEN, not a spacing finding.
  fs.writeFileSync(source, primitivesPage.replace('gap: "var(--tcrn-space-3)"', 'gap: "var(--tcrn-space-9)"'));
  assert.deepEqual(findings(), ["UNREGISTERED_TOKEN:--tcrn-space-9"]);
});

test("a fill field in a cell of a DS Grid with more than one column is in its form column; one column or no Grid is not", t => {
  const page = grid => `import { Grid, Input, Select } from "@tcrn/ui-react/approved";
export function Filters() { return ${grid.replace("FIELDS", '<Select aria-label="Status" options={[]} /><label><span>Name</span><Input name="name" /></label>')}; }`;
  const input = fixture(t, page("<Grid columns={{ base: 1, md: 2, lg: 4 }}>FIELDS</Grid>"), ["Grid", "Input", "Select"]);
  input.declaration.fieldColumns = [];
  input.write();
  const missing = () => input.run().findings.filter(finding => finding.includes("HOST_FIELD_COLUMN_MISSING")).length;
  assert.equal(missing(), 0, JSON.stringify(input.run().findings));
  const source = path.join(input.directory, "src/customer.tsx");
  for (const [grid, expected] of [
    ["<Grid columns={3}>FIELDS</Grid>", 0],
    ["<Grid columns={{ lg: 2 }}>FIELDS</Grid>", 0],
    ["<div><Grid columns={2}><div>FIELDS</div></Grid></div>", 0],
    ["<Grid>FIELDS</Grid>", 2],
    ["<Grid columns={1}>FIELDS</Grid>", 2],
    ["<Grid columns={{ base: 1, md: 1 }}>FIELDS</Grid>", 2],
    ["<Grid columns={count}>FIELDS</Grid>", 2],
    ["<div>FIELDS</div>", 2],
  ]) {
    fs.writeFileSync(source, page(grid).replace("export function Filters() {", "const count = 2;\nexport function Filters() {"));
    assert.equal(missing(), expected, grid);
  }
  // A product component named Grid is not the DS Grid.
  fs.writeFileSync(source, `import { Input } from "@tcrn/ui-react/approved";
const Grid = ({ children }: { columns: number; children: unknown }) => children;
export function Filters() { return <Grid columns={2}><Input name="name" aria-label="Name" /></Grid>; }`);
  input.declaration.components = ["Input"];
  input.write();
  assert.equal(missing(), 1);
});

// TCRN-DS-STORY-184: FormColumn is the DS default form column; fields outside a column still fail.
test("FormColumn satisfies the form-column rule only when imported from the approved entrypoint", t => {
  const source = `import { DatePicker, Field, FormColumn, Input, Select } from "@tcrn/ui-react/approved";
export function NewProject() { return <form><FormColumn><Field label="Name"><Input name="name" /></Field><Field label="Owner"><Select name="owner" options={[]} /></Field><Field label="Due"><DatePicker name="due" /></Field></FormColumn></form>; }`;
  const input = fixture(t, source, ["DatePicker", "Field", "FormColumn", "Input", "Select"]);
  input.declaration.fieldColumns = [];
  input.write();
  const positive = input.run();
  assert.equal(positive.ok, true, JSON.stringify(positive.findings));
  assert.deepEqual(positive.usedComponents, ["DatePicker", "Field", "FormColumn", "Input", "Select"]);
  for (const id of ["component/Field", "component/FormColumn", "pattern/batch3-components-and-shell", "pattern/component-layout"]) assert.ok(positive.requiredRules.includes(id), id);
  const variants = {
    "outside the column": source.replace("<FormColumn>", "<div>").replace("</FormColumn>", "</div>"),
    "a local look-alike": source.replace("FormColumn, ", "").replace("export function NewProject", "function FormColumn({ children }) { return <div>{children}</div>; }\nexport function NewProject"),
  };
  for (const [label, variant] of Object.entries(variants)) {
    fs.writeFileSync(path.join(input.directory, "src/customer.tsx"), variant);
    const missing = input.run().findings.filter(finding => finding.includes("HOST_FIELD_COLUMN_MISSING"));
    assert.equal(missing.length, 3, label);
    for (const finding of missing) assert.match(finding, /fieldColumns; otherwise put the field in FormColumn from @tcrn\/ui-react\/approved/, label);
  }
  fs.writeFileSync(path.join(input.directory, "src/customer.tsx"), source.replace("import { DatePicker, Field, FormColumn, Input, Select }", 'import { FormColumn } from "@tcrn/ui-react";\nimport { DatePicker, Field, Input, Select }'));
  assert.ok(input.run().findings.some(finding => finding.includes("UNPUBLISHED_COMPONENT_FAMILY:FormColumn")));
});

test("Field, FormColumn and fill-field shard examples pass without a product form-column rule", t => {
  for (const name of ["Field", "FormColumn", "Input", "Select", "SearchInput", "MultiSelect"]) {
    const rule = index.rules.find(entry => entry.id === `component/${name}`);
    const { content } = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
    const usage = content.example.usage;
    const imported = /^import \{ ([^}]+) \} from "@tcrn\/ui-react\/approved";$/m.exec(usage)[1].split(", ").filter(item => /^[A-Z]/.test(item));
    assert.ok(imported.includes("FormColumn"), name);
    const input = fixture(t, usage, imported);
    input.declaration.fieldColumns = [];
    input.write();
    const result = input.run();
    assert.equal(result.ok, true, `${name}: ${JSON.stringify(result.findings)}`);
  }
  for (const name of ["Field", "FormColumn"]) {
    const rule = index.rules.find(entry => entry.id === `component/${name}`);
    assert.equal(rule.kind, "adopted-component", name);
    assert.deepEqual(rule.required, ["global", "pattern/batch3-components-and-shell"], name);
    const { content } = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
    assert.equal(content.family, "inputs", name);
    assert.deepEqual(content.template.missing, [], name);
    assert.equal(content.layout.sizing, "fill", name);
    assert.ok(content.stories.length >= 2 && content.stories.every(story => story.id.startsWith(`components-${name.toLowerCase()}--`)), name);
  }
});

test("generated field usage and checker requirements share the actual AI closure", () => {
  const closure = loadRuleClosure(indexPath, { schemaVersion: "tcrn.consumer-contract.v1", identity: index.identity, components: ["Select", "DatePicker"], patterns: [] });
  assert.ok(closure.rules.has("pattern/component-layout"));
  for (const name of ["Select", "DatePicker"]) {
    const rule = closure.rules.get(`component/${name}`);
    assert.equal(rule.content.layout.parent, "host-form-column");
    assert.equal(rule.content.example.hostLayout.owner, "the target project's form column, or FormColumn when the project has none");
    assert.match(rule.content.example.hostLayout.missing, /FormColumn from @tcrn\/ui-react\/approved/);
    assert.match(rule.content.example.usage, new RegExp(`^import \\{ ${name}, FormColumn, tcrnComponentCss \\} from "@tcrn/ui-react/approved";$`, "m"));
    assert.match(rule.content.example.usage, new RegExp(`<FormColumn><${name}[ />]`));
    assert.match(rule.content.example.usage, /declaration\.fieldColumns/);
    assert.doesNotMatch(rule.content.example.usage, /HOST_FORM_COLUMN_DECISION_REQUIRED|formColumnClassName/);
    assert.doesNotMatch(rule.content.example.usage, /maxInlineSize:|maxWidth:|28rem["']/);
    for (const checker of rule.content.example.hostLayout.checks) {
      const bytes = fs.readFileSync(path.join(root, checker.path));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), checker.sha256);
    }
  }
});

// TCRN-DS-STORY-191: Tabs has its own shard. Declared and used, the page passes; used without being
// declared, it is only a task rule the declaration did not select, no longer an unpublished family.
test("Tabs is a published adopted component: declared it passes, undeclared it is only TASK_RULE_NOT_SELECTED", t => {
  const shard = index.rules.find(rule => rule.id === "component/Tabs");
  assert.ok(shard, "component/Tabs is in the index");
  assert.equal(shard.kind, "adopted-component");
  assert.ok(shard.required.includes("pattern/batch3-components-and-shell"));
  const source = `import { useState } from "react";
import { Tabs, Text } from "@tcrn/ui-react/approved";
export function ContractPanels() {
  const [tab, setTab] = useState("terms");
  return <Tabs label="Contract" selectedId={tab} onSelect={setTab} items={[{ id: "terms", label: "Terms" }, { id: "history", label: "Change history", badge: "3" }]}><Text>Terms</Text></Tabs>;
}`;
  const input = fixture(t, source, ["Tabs", "Text"]);
  input.declaration.patterns = ["batch3-components-and-shell"];
  input.write();
  const declared = input.run();
  assert.equal(declared.ok, true, JSON.stringify(declared.findings));
  assert.ok(declared.requiredRules.includes("component/Tabs"));
  assert.deepEqual(declared.usedComponents, ["Tabs", "Text"]);
  input.declaration.components = ["Text"];
  input.write();
  const undeclared = input.run();
  assert.equal(undeclared.ok, false);
  assert.deepEqual(undeclared.findings.map(finding => finding.replace(/^.*: /, "")), ["TASK_RULE_NOT_SELECTED:Tabs"]);
});

// TCRN-DS-STORY-192: Stepper has its own shard, as Tabs does.
test("Stepper is a published adopted component: declared it passes, undeclared it is only TASK_RULE_NOT_SELECTED", t => {
  const shard = index.rules.find(rule => rule.id === "component/Stepper");
  assert.ok(shard, "component/Stepper is in the index");
  assert.equal(shard.kind, "adopted-component");
  assert.ok(shard.required.includes("pattern/batch3-components-and-shell"));
  const source = `import { Stepper, Text } from "@tcrn/ui-react/approved";
export function SetupProgress() {
  return <><Stepper label="Account setup" currentId="documents" locale="en" steps={[{ id: "details", label: "Fill in details", complete: true }, { id: "documents", label: "Upload documents" }]} /><Text>Upload both sides of the ID card.</Text></>;
}`;
  const input = fixture(t, source, ["Stepper", "Text"]);
  input.declaration.patterns = ["batch3-components-and-shell"];
  input.write();
  const declared = input.run();
  assert.equal(declared.ok, true, JSON.stringify(declared.findings));
  assert.ok(declared.requiredRules.includes("component/Stepper"));
  assert.deepEqual(declared.usedComponents, ["Stepper", "Text"]);
  input.declaration.components = ["Text"];
  input.write();
  const undeclared = input.run();
  assert.equal(undeclared.ok, false);
  assert.deepEqual(undeclared.findings.map(finding => finding.replace(/^.*: /, "")), ["TASK_RULE_NOT_SELECTED:Stepper"]);
});

test("Batch 3 adopted components and pattern/batch3-components-and-shell resolve cleanly from @tcrn/ui-react/approved", t => {
  const adoptedRules = index.rules.filter(rule => rule.kind === "adopted-component");
  // Existing adopted components plus DateRangePicker, TimeInput and ToastRegion.
  assert.equal(adoptedRules.length, 62);
  const source = `import { Badge, Card, InlineConfirmBar, TableShell } from "@tcrn/ui-react/approved";
export function ModerationPanel() {
  return (
    <Card tone="neutral">
      <Badge tone="warning">Held</Badge>
      <TableShell columns={[{ key: "author", label: "Author" }]} rows={[]} />
      <InlineConfirmBar tone="warning" title="Reset?" message="Confirm reset" confirmLabel="Confirm" cancelLabel="Cancel" onConfirm={() => undefined} onCancel={() => undefined} />
    </Card>
  );
}`;
  const input = fixture(t, source, ["Badge", "Card", "InlineConfirmBar", "TableShell"]);
  input.declaration.patterns = ["batch3-components-and-shell"];
  input.write();
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.ok(result.requiredRules.includes("pattern/batch3-components-and-shell"));
  assert.deepEqual(result.usedComponents, ["Badge", "Card", "InlineConfirmBar", "TableShell"]);

  // Omitting an adopted component from declaration.components fails TASK_RULE_NOT_SELECTED:
  input.declaration.components = ["Badge", "Card", "TableShell"];
  input.write();
  const missingTaskRule = input.run();
  assert.equal(missingTaskRule.ok, false);
  assert.ok(missingTaskRule.findings.some(item => item.includes("TASK_RULE_NOT_SELECTED:InlineConfirmBar")));
});

// TCRN-DS-STORY-189: DataGrid is an adopted data display member with its own shard. The normal checker accepts it
// from @tcrn/ui-react/approved in a task that declares it, and rejects it from the package root or undeclared.
test("DataGrid resolves from @tcrn/ui-react/approved with its shard, and the checker rejects it from the package root or undeclared", t => {
  const grid = from => `import { useState } from "react";
import { DataGrid } from "${from}";
import type { DataGridSortDirection } from "@tcrn/ui-react/approved";
export function Settlements() {
  const [sort, setSort] = useState<{ id: string; direction: DataGridSortDirection }>({ id: "amount", direction: "descending" });
  return <DataGrid label="Settlements" locale="en" sortColumnId={sort.id} sortDirection={sort.direction} onSort={(id, direction) => setSort({ id, direction })}
    columns={[{ id: "no", header: "Number", sortable: true }, { id: "amount", header: "Amount", sortable: true, align: "end" }]}
    rows={[{ id: "1001", cells: ["1001", "1,240.00"] }]} />;
}`;
  const input = fixture(t, grid("@tcrn/ui-react/approved"), ["DataGrid"]);
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["DataGrid"]);
  for (const id of ["global", "component/DataGrid", "pattern/batch3-components-and-shell"]) assert.ok(result.requiredRules.includes(id), id);
  const rule = index.rules.find(entry => entry.id === "component/DataGrid");
  assert.equal(rule.kind, "adopted-component");
  const { content } = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
  assert.equal(content.family, "data-display");
  assert.deepEqual(content.template.missing, []);
  assert.deepEqual(content.stories.map(story => story.id), ["default", "ascending", "descending", "keyboard", "empty", "narrow"].map(state => `components-datagrid--${state}`));
  assert.match(content.example.usage, /<DataGrid\n/);
  const report = file => input.run().findings.map(finding => finding.replace(`${file}: `, ""));
  const source = path.join(input.directory, "src/customer.tsx");
  fs.writeFileSync(source, grid("@tcrn/ui-react"));
  assert.deepEqual(report(source), ["UNPUBLISHED_COMPONENT_FAMILY:DataGrid"]);
  fs.writeFileSync(source, grid("@tcrn/ui-react/approved"));
  input.declaration.components = ["Button"];
  input.write();
  assert.deepEqual(report(source), ["TASK_RULE_NOT_SELECTED:DataGrid"]);
});

// TCRN-DS-STORY-190: NumberedPagination is an adopted layout and navigation member with its own shard, accepted
// from @tcrn/ui-react/approved in a task that declares it and rejected from the package root or undeclared.
test("NumberedPagination resolves from @tcrn/ui-react/approved with its shard, and the checker rejects it from the package root or undeclared", t => {
  const pages = from => `import { useState } from "react";
import { NumberedPagination } from "${from}";
export function InvoicePages() {
  const [paging, setPaging] = useState({ page: 1, pageSize: 20 });
  return <NumberedPagination label="Invoice pages" locale="en" page={paging.page} pageSize={paging.pageSize} pageSizeOptions={[10, 20, 50]} total={137} onChange={setPaging} />;
}`;
  const input = fixture(t, pages("@tcrn/ui-react/approved"), ["NumberedPagination"]);
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["NumberedPagination"]);
  for (const id of ["global", "component/NumberedPagination", "pattern/batch3-components-and-shell"]) assert.ok(result.requiredRules.includes(id), id);
  const rule = index.rules.find(entry => entry.id === "component/NumberedPagination");
  assert.equal(rule.kind, "adopted-component");
  const { content } = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
  assert.equal(content.family, "layout-navigation");
  assert.deepEqual(content.template.missing, []);
  assert.deepEqual(content.stories.map(story => story.id), ["default", "first-and-last", "single-page", "many-pages", "page-size", "filter-reset", "loading", "links", "narrow"]
    .map(state => `components-numberedpagination--${state}`));
  // The cursor Pagination's shard now sends numbered paging here instead of to Button and Select.
  const cursor = JSON.parse(fs.readFileSync(path.join(producer, index.rules.find(entry => entry.id === "component/Pagination").path), "utf8")).content;
  assert.ok(cursor.guidance.avoid.some(line => line.endsWith("use NumberedPagination.")));
  assert.ok(!cursor.guidance.avoid.some(line => /compose Button and Select/.test(line)));
  const report = file => input.run().findings.map(finding => finding.replace(`${file}: `, ""));
  const source = path.join(input.directory, "src/customer.tsx");
  fs.writeFileSync(source, pages("@tcrn/ui-react"));
  assert.deepEqual(report(source), ["UNPUBLISHED_COMPONENT_FAMILY:NumberedPagination"]);
  fs.writeFileSync(source, pages("@tcrn/ui-react/approved"));
  input.declaration.components = ["Button"];
  input.write();
  assert.deepEqual(report(source), ["TASK_RULE_NOT_SELECTED:NumberedPagination"]);
});

// TCRN-DS-STORY-196: Skeleton has its own shard, so the normal checker accepts it from the approved entry
// when the task selects its rule, and rejects it from the engineering root or without its rule.
test("Skeleton passes from @tcrn/ui-react/approved with its rule selected and fails from the root entry or unselected", t => {
  const source = `import { Skeleton } from "@tcrn/ui-react/approved";
export function CustomersLoading({ loading }: { loading: boolean }) {
  return <section aria-busy={loading} aria-label="Customers">{loading ? <Skeleton variant="text" lines={3} label="Loading customers…" /> : null}</section>;
}`;
  const input = fixture(t, source, ["Skeleton"]);
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["Skeleton"]);
  assert.ok(result.requiredRules.includes("component/Skeleton"));
  assert.ok(result.requiredRules.includes("pattern/batch3-components-and-shell"));
  const shard = loadRuleClosure(indexPath, input.declaration).rules.get("component/Skeleton");
  assert.equal(shard.kind, "adopted-component");
  assert.deepEqual(shard.content.template.missing, []);
  assert.deepEqual(shard.content.stories.map(story => story.id),
    ["default", "text", "rectangular", "circular", "composed", "loading-region"].map(state => `components-skeleton--${state}`));
  assert.deepEqual(shard.content.types.props.map(prop => prop.name).filter(name => ["label", "lines", "size", "variant"].includes(name)).sort(), ["label", "lines", "size", "variant"]);

  const engineering = fixture(t, source.replace("@tcrn/ui-react/approved", "@tcrn/ui-react"), ["Skeleton"]);
  assert.match(engineering.run().findings.join("\n"), /UNPUBLISHED_COMPONENT_FAMILY:Skeleton/);
  const unselected = fixture(t, source, ["Badge"]);
  const missing = unselected.run();
  assert.equal(missing.ok, false);
  assert.ok(missing.findings.some(item => item.includes("TASK_RULE_NOT_SELECTED:Skeleton")), JSON.stringify(missing.findings));
});

// TCRN-DS-STORY-197: an InlineAlert with a title and an action needs no wrapper of the consumer's own; the
// checker accepts it with both rules selected and rejects the root entry or an unselected Button.
test("InlineAlert with title and actions passes from @tcrn/ui-react/approved and fails from the root entry or without the Button rule", t => {
  const source = `import { Button, InlineAlert } from "@tcrn/ui-react/approved";
export function QuotaNotice({ onUpgrade }: { onUpgrade: () => void }) {
  return <InlineAlert tone="warning" title="Quota almost used" actions={<Button size="sm" onClick={onUpgrade}>Upgrade plan</Button>}>This month's export quota is 92% used.</InlineAlert>;
}`;
  const input = fixture(t, source, ["Button", "InlineAlert"]);
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["Button", "InlineAlert"]);
  const shard = loadRuleClosure(indexPath, input.declaration).rules.get("component/InlineAlert");
  assert.equal(shard.kind, "adopted-component");
  assert.deepEqual(shard.content.template.missing, []);
  assert.deepEqual(shard.content.stories.map(story => story.id),
    ["default", "with-title", "with-actions", "title-and-actions", "long-text", "tones"].map(state => `components-inlinealert--${state}`));
  const props = new Map(shard.content.types.props.map(prop => [prop.name, prop]));
  assert.equal(props.get("title")?.type, "ReactNode");
  assert.equal(props.get("actions")?.type, "ReactNode");
  assert.ok(shard.content.example.usage.includes("title=") && shard.content.example.usage.includes("actions="), "the usage example shows both");

  const engineering = fixture(t, source.replace("@tcrn/ui-react/approved", "@tcrn/ui-react"), ["Button", "InlineAlert"]);
  assert.match(engineering.run().findings.join("\n"), /UNPUBLISHED_COMPONENT_FAMILY:InlineAlert/);
  const unselected = fixture(t, source, ["InlineAlert"]).run();
  assert.ok(unselected.findings.some(item => item.includes("TASK_RULE_NOT_SELECTED:Button")), JSON.stringify(unselected.findings));
});

test("DetailDrawer and ActionDrawer resolve from @tcrn/ui-react/approved and are rejected from the package root (TCRN-DS-STORY-195)", t => {
  const good = `import { DetailDrawer, ActionDrawer, Button, KeyValueList } from "@tcrn/ui-react/approved";
export function CustomerPanel({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <>
      <DetailDrawer open={open} onOpenChange={setOpen} title="Customer" closeLabel="Close"
        actions={<Button onClick={() => setOpen(false)}>Close</Button>}>
        <KeyValueList items={[{ key: "owner", label: "Owner", value: "Lin Wei" }]} />
      </DetailDrawer>
      <ActionDrawer open={open} onOpenChange={setOpen} title="Edit customer" closeLabel="Close"
        actions={<Button onClick={() => setOpen(false)}>Save</Button>}>
        <input aria-label="Name" />
      </ActionDrawer>
    </>
  );
}`;
  const input = fixture(t, good, ["DetailDrawer", "ActionDrawer", "Button", "KeyValueList"]);
  input.declaration.patterns = ["batch3-components-and-shell"];
  input.write();
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["ActionDrawer", "Button", "DetailDrawer", "KeyValueList"]);
  assert.ok(result.requiredRules.includes("component/DetailDrawer") && result.requiredRules.includes("component/ActionDrawer"));

  // From the package root (not /approved) the drawers are an unpublished family.
  const bad = `import { DetailDrawer } from "@tcrn/ui-react";
export const X = () => <DetailDrawer open title="x" closeLabel="x" onOpenChange={() => undefined}>body</DetailDrawer>;`;
  const rootImport = fixture(t, bad, ["DetailDrawer"]);
  rootImport.declaration.patterns = ["batch3-components-and-shell"];
  rootImport.write();
  const rejected = rootImport.run();
  assert.equal(rejected.ok, false);
  assert.ok(rejected.findings.some(item => item.includes("UNPUBLISHED_COMPONENT_FAMILY:DetailDrawer")));
});

// TCRN-DS-STORY-198: ToastRegion and its queue hook are published from the approved entry; the checker
// accepts the pair with the ToastRegion rule selected and rejects the root entry or an unselected rule.
test("ToastRegion with useToastQueue passes from @tcrn/ui-react/approved and fails from the root entry or unselected", t => {
  const source = `import { Button, ToastRegion, useToastQueue } from "@tcrn/ui-react/approved";
export function CustomerSave({ save }: { save: () => Promise<void> }) {
  const toasts = useToastQueue({ max: 3 });
  const onSave = () => save().then(
    () => toasts.show({ tone: "positive", message: "Customer details saved." }),
    () => toasts.show({ id: "save", tone: "danger", message: "The customer could not be saved." }),
  );
  return <>
    <Button onClick={onSave}>Save</Button>
    <ToastRegion queue={toasts} label="Notifications" dismissLabel="Dismiss notification" />
  </>;
}`;
  const input = fixture(t, source, ["Button", "ToastRegion"]);
  const result = input.run();
  assert.equal(result.ok, true, JSON.stringify(result.findings));
  assert.deepEqual(result.usedComponents, ["Button", "ToastRegion"]);
  const shard = loadRuleClosure(indexPath, input.declaration).rules.get("component/ToastRegion");
  assert.equal(shard.kind, "adopted-component");
  assert.deepEqual(shard.content.template.missing, []);
  assert.deepEqual(shard.content.stories.map(story => story.id), ["default", "sequence", "long-message"].map(state => `components-toastregion--${state}`));
  assert.deepEqual(shard.content.types.props.map(prop => prop.name).sort(), ["className", "dismissLabel", "label", "queue"]);
  assert.ok(shard.content.example.usage.includes("useToastQueue()") && shard.content.example.usage.includes("<ToastRegion queue={toasts}"), "the usage example shows the pair");

  const engineering = fixture(t, source.replace("@tcrn/ui-react/approved", "@tcrn/ui-react"), ["Button", "ToastRegion"]);
  assert.match(engineering.run().findings.join("\n"), /UNPUBLISHED_COMPONENT_FAMILY:ToastRegion/);
  const unselected = fixture(t, source, ["Button"]).run();
  assert.ok(unselected.findings.some(item => item.includes("TASK_RULE_NOT_SELECTED:ToastRegion")), JSON.stringify(unselected.findings));
});

test("required closures stay slim: global reads no board or font file list, and Badge or Divider read no shell, brand or icon board", t => {
  const rules = new Map(index.rules.map(rule => [rule.id, rule]));
  const shard = id => JSON.parse(fs.readFileSync(path.join(producer, rules.get(id).path), "utf8"));
  const closure = ids => {
    const seen = new Set();
    const visit = id => { if (!seen.has(id)) { seen.add(id); rules.get(id).required.forEach(visit); } };
    ids.forEach(visit);
    return seen;
  };
  const global = closure(index.globalRequired);
  assert.deepEqual([...global].filter(id => id.startsWith("standard/")), []);
  assert.ok(global.has("assets/fonts"));
  const fonts = shard("assets/fonts").content;
  assert.equal(fonts.css, "@tcrn/ui-tokens/fonts.css");
  assert.equal(fonts.files, undefined);
  for (const id of global) assert.ok(!Array.isArray(shard(id).content?.files), `${id} carries a file list`);
  const manifest = fs.readFileSync(path.join(root, fonts.fileManifest.path));
  assert.equal(createHash("sha256").update(manifest).digest("hex"), fonts.fileManifest.sha256);
  assert.equal(fonts.fileManifest.files, JSON.parse(manifest).files.length);
  // The boards and shell pattern stay reachable as optional reading.
  for (const [id, board] of [["global", "standard/01-tokens"], ["assets/fonts", "standard/02-typography"], ["assets/icons", "standard/03-icons"], ["assets/brand", "standard/04-brand"]]) {
    assert.ok(rules.get(id).optional.includes(board), `${id} -> ${board}`);
    assert.ok(!rules.get(id).required.includes(board), `${id} -> ${board}`);
  }
  assert.deepEqual(rules.get("pattern/batch3-components-and-shell").required, ["tokens/core"]);
  assert.ok(rules.get("pattern/batch3-components-and-shell").optional.includes("pattern/shell-preferences"));
  for (const name of ["Badge", "Divider"]) {
    const input = fixture(t, `import { ${name} } from "@tcrn/ui-react/approved";\nexport const X = () => <${name} />;`, [name]);
    const loaded = loadRuleClosure(indexPath, input.declaration);
    for (const excluded of ["standard/03-icons", "standard/04-brand", "standard/07a-shell-upper", "standard/07b-shell-lower", "pattern/shell-preferences"]) {
      assert.ok(!loaded.rules.has(excluded), `${name} closure reads ${excluded}`);
    }
    assert.ok(loaded.rules.has("pattern/batch3-components-and-shell"));
    assert.equal(input.run().ok, true, name);
  }
  // A formal component still reads its own board; a shell component its shell boards.
  for (const rule of index.rules.filter(rule => rule.kind === "component")) {
    assert.ok(rule.required.includes(`standard/${shard(rule.id).content.board}`), rule.id);
  }
  assert.ok(closure(["component/ProductShell"]).has("standard/07a-shell-upper"));
});

test("each component family has one data file that declares its members' dependencies and template fields", () => {
  const components = index.rules.filter(rule => rule.kind === "component" || rule.kind === "adopted-component");
  const families = new Map();
  for (const rule of components) {
    const { content } = JSON.parse(fs.readFileSync(path.join(producer, rule.path), "utf8"));
    assert.match(content.familySource.path, new RegExp(`^apps/storybook/src/families/${content.family}\\.tsx?$`), rule.id);
    const bytes = fs.readFileSync(path.join(root, content.familySource.path));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), content.familySource.sha256, rule.id);
    const family = families.get(content.family) ?? { members: [], source: content.familySource.path };
    family.members.push(content.name);
    assert.equal(family.source, content.familySource.path);
    families.set(content.family, family);
    assert.ok(content.template.missing.every(field => content.template.fields.includes(field)), rule.id);
    if (rule.kind === "component") {
      assert.deepEqual(content.template, { fields: ["readerSummary", "normativeText", "layout", "example", "stories"], missing: [] }, rule.id);
    } else {
      assert.deepEqual(content.template.fields, ["readerSummary", "guidance", "layout", "example", "stories"], rule.id);
      for (const field of content.template.missing) assert.ok(field === "stories" ? content.stories.length === 0 : content[field] === null, `${rule.id} ${field}`);
    }
  }
  // Every family data file has shards, and each file names exactly its own members.
  const files = fs.readdirSync(path.join(root, "apps/storybook/src/families")).filter(file => !["index.ts", "types.ts"].includes(file));
  assert.deepEqual([...families.values()].map(family => path.basename(family.source)).sort(), files.sort());
  for (const [id, family] of families) {
    const source = fs.readFileSync(path.join(root, family.source), "utf8");
    const declared = [...source.matchAll(/^    ([A-Z]\w+): \{/gm)].map(match => match[1]);
    assert.deepEqual(declared.sort(), [...family.members].sort(), id);
  }
  assert.deepEqual(index.rules.find(rule => rule.id === "component/PublicSiteHeader").required, ["global", "pattern/batch3-components-and-shell", "assets/brand"]);
});
