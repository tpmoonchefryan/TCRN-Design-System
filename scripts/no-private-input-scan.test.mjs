import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { exitCodeForReceipt } from "./no-private-input-scan.mjs";

const scanScript = fileURLToPath(new URL("./no-private-input-scan.mjs", import.meta.url));

test("scan command fails closed when a file is skipped", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-skip-"));
  t.after(() => rmSync(root, { recursive: true }));
  writeFileSync(join(root, "large-fixture.txt"), "x".repeat(1_000_001));

  const result = spawnSync(process.execPath, [scanScript], {
    cwd: root,
    encoding: "utf8"
  });

  assert.equal(result.status, 1);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.ok, false);
  assert.equal(receipt.hits.length, 0);
  assert.equal(receipt.skippedFiles.length, 1);
});

test("scan command records binary visual receipts without failing text scan", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-visual-receipt-"));
  t.after(() => rmSync(root, { recursive: true }));
  const screenshotDir = join(root, "docs/verification/internal-alpha/screenshots");
  mkdirSync(screenshotDir, { recursive: true });
  writeFileSync(join(screenshotDir, "large-proof.png"), "x".repeat(1_000_001));

  const result = spawnSync(process.execPath, [scanScript], {
    cwd: root,
    encoding: "utf8"
  });

  assert.equal(result.status, 0);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.ok, true);
  assert.equal(receipt.hits.length, 0);
  assert.equal(receipt.skippedFiles.length, 0);
  assert.equal(receipt.binaryVisualReceiptExclusions.length, 1);
});

test("scan command records Storybook visual proof binary receipts without failing text scan", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-storybook-visual-receipt-"));
  t.after(() => rmSync(root, { recursive: true }));
  const screenshotDir = join(root, "docs/verification/storybook-visual-proof/screenshots/baseline");
  mkdirSync(screenshotDir, { recursive: true });
  writeFileSync(join(screenshotDir, "docs-shell-overview__desktop-1440x900.png"), "x".repeat(1_000_001));

  const result = spawnSync(process.execPath, [scanScript], {
    cwd: root,
    encoding: "utf8"
  });

  assert.equal(result.status, 0);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.ok, true);
  assert.equal(receipt.hits.length, 0);
  assert.equal(receipt.skippedFiles.length, 0);
  assert.equal(receipt.binaryVisualReceiptExclusions.length, 1);
});

test("scan command ignores local Gemini candidate scratch space", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-gemini-scratch-"));
  t.after(() => rmSync(root, { recursive: true }));
  const snippetDir = join(root, "gemini_chats/02-highlight-effect/snippets");
  mkdirSync(snippetDir, { recursive: true });
  writeFileSync(join(snippetDir, "Highlight.tsx"), "const API_TOKEN = 'local-candidate-placeholder';\n");

  const result = spawnSync(process.execPath, [scanScript], {
    cwd: root,
    encoding: "utf8"
  });

  assert.equal(result.status, 0);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.ok, true);
  assert.equal(receipt.hits.length, 0);
  assert.equal(receipt.skippedFiles.length, 0);
});

test("receipt exit helper fails closed when negative fixture checks fail", () => {
  const receipt = {
    ok: false,
    hits: [],
    skippedFiles: [],
    negativeFixtureChecks: [{ id: "synthetic_negative_fixture", passed: false }]
  };

  assert.equal(exitCodeForReceipt(receipt), 1);
});

test("receipt exit helper exits zero only for ok receipts", () => {
  assert.equal(exitCodeForReceipt({ ok: true }), 0);
});

test("scan records a real JSX key expression separately from environment assignments", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-jsx-key-"));
  t.after(() => rmSync(root, { recursive: true }));
  writeFileSync(join(root, "component.tsx"), "export const Example = () => <App\n  key={page}\n/>;\n");
  const result = spawnSync(process.execPath, [scanScript], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.hits.length, 0);
  assert.equal(receipt.sourceSyntaxExclusions.length, 1);
  assert.equal(receipt.sourceSyntaxExclusions[0].reason, "jsx_key_expression_attribute");
});

test("JSX classification still rejects lowercase, braced and neighboring real environment assignments", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-jsx-env-"));
  t.after(() => rmSync(root, { recursive: true }));
  writeFileSync(join(root, ".env"), "api_token=redacted\nKEY={redacted}\n");
  writeFileSync(join(root, "component.tsx"), "export const Example = () => <App\n  key={page}\n/>;\nKEY=redacted\nkey=redacted\n");
  const result = spawnSync(process.execPath, [scanScript], { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 1);
  const receipt = JSON.parse(result.stdout);
  assert.equal(receipt.hits.filter(hit => hit.rule === "env-assignment").length, 4);
  assert.equal(receipt.sourceSyntaxExclusions.length, 1);
  assert.ok(receipt.negativeFixtureChecks.every(check => check.passed));
});


test("executed scans retain distinct source-bound reports without rewriting historical snapshots", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-retention-"));
  t.after(() => rmSync(root, { recursive: true }));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  git("init", "--quiet");
  writeFileSync(join(root, ".gitignore"), "/docs/verification/generated/\n");
  writeFileSync(join(root, "input.txt"), "clean input\n");
  const snapshot = join(root, "docs/verification/internal-alpha/no-overclaim-scan.json");
  mkdirSync(join(root, "docs/verification/internal-alpha"), { recursive: true });
  writeFileSync(snapshot, '{"historical":true}\n');
  git("add", ".");
  git("-c", "user.name=tpmoonchefryan", "-c", "user.email=253097889+tpmoonchefryan@users.noreply.github.com", "commit", "--quiet", "-m", "Record scan fixture");
  const commit = git("rev-parse", "HEAD");
  const run = () => spawnSync(process.execPath, [scanScript], { cwd: root, encoding: "utf8" });
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  const reports = join(root, "docs/verification/generated");
  const firstPath = join(reports, readdirSync(reports)[0], "report.json");
  const firstBytes = readFileSync(firstPath);
  const firstReport = JSON.parse(firstBytes);
  assert.deepEqual(firstReport.source, { commit, dirty: false });
  assert.ok(Number.isFinite(Date.parse(firstReport.generatedAt)));
  assert.deepEqual(firstReport.result, JSON.parse(first.stdout));
  assert.equal(git("status", "--porcelain=v1"), "");

  writeFileSync(join(root, "input.txt"), "changed input\n");
  const second = run();
  assert.equal(second.status, 0, second.stderr);
  const directories = readdirSync(reports);
  assert.equal(directories.length, 2);
  assert.deepEqual(readFileSync(firstPath), firstBytes);
  const secondPath = directories.map(dir => join(reports, dir, "report.json")).find(file => file !== firstPath);
  const secondReport = JSON.parse(readFileSync(secondPath, "utf8"));
  assert.deepEqual(secondReport.source, { commit, dirty: true });
  assert.deepEqual(secondReport.result, JSON.parse(second.stdout));
  assert.ok(secondReport.result.generatedReceiptExclusions.some(row => row.file === "docs/verification/generated"));
  assert.equal(readFileSync(snapshot, "utf8"), '{"historical":true}\n');
  assert.equal(git("status", "--porcelain=v1"), "M input.txt");
});

test("the scanner reads beyond one MB in bundled WOFF2 files", t => {
  const root = mkdtempSync(join(tmpdir(), "tcrn-scan-font-"));
  t.after(() => rmSync(root, { recursive: true }));
  const marker = ["BEGIN", "PRIVATE", "KEY"].join(" ");
  writeFileSync(join(root, "subset.woff2"), "x".repeat(1_168_092) + marker);
  const result = spawnSync(process.execPath, [scanScript], { cwd: root, encoding: "utf8" });
  const receipt = JSON.parse(result.stdout);
  assert.equal(result.status, 1);
  assert.deepEqual(receipt.skippedFiles, []);
  assert.ok(receipt.hits.some(hit => hit.file === "subset.woff2" && hit.rule === "private-key"));
});
