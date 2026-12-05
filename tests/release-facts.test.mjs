import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { readReleaseFacts, recordReleaseFacts, releaseFactsText } from "../scripts/release-facts.mjs";

const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const identity = { packageVersions: { "@tcrn/ui-react": "9.9.9" }, standardSource: { versionNumber: 2 }, sourceDigest: "1".repeat(64) };

// A synthetic checkout, its packed candidate, the downloaded Release assets and the
// GitHub REST readback of that Release.
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tcrn-release-facts-"));
  t.after(() => fs.rmSync(root, { recursive: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid", ...args], { cwd: root, encoding: "utf8" }).trim();
  git("init", "--quiet");
  fs.mkdirSync(path.join(root, "docs/releases"), { recursive: true });
  fs.writeFileSync(path.join(root, "source.txt"), "released source\n");
  git("add", "source.txt");
  git("commit", "--quiet", "-m", "release source");
  const commit = git("rev-parse", "HEAD");
  git("tag", "-a", "v9.9.9", "-m", "v9.9.9");
  const packed = path.join(root, "packed"), assets = path.join(root, "assets");
  fs.mkdirSync(packed);
  const archives = [["@tcrn/ui-react", "tcrn-ui-react-9.9.9.tgz", "react archive"], ["@tcrn/ds-consumer-tools", "tcrn-ds-consumer-tools-9.9.9.tgz", "tool archive"]];
  for (const [, file, bytes] of archives) fs.writeFileSync(path.join(packed, file), bytes);
  fs.writeFileSync(path.join(packed, "SHA256SUMS"), archives.map(([, file, bytes]) => `${sha256(bytes)}  ${file}\n`).join(""));
  fs.writeFileSync(path.join(packed, "release-manifest.json"), JSON.stringify({
    schemaVersion: "tcrn.release-candidate.v1", publication: "unpublished", repository: "owner/repo", plannedTag: "v9.9.9",
    candidate: { version: "9.9.9", commit, dirty: false }, identity,
    packages: archives.map(([name, file, bytes]) => ({ name, version: "9.9.9", archive: file, bytes: bytes.length, sha256: sha256(bytes) })),
  }, null, 2) + "\n");
  fs.cpSync(packed, assets, { recursive: true });
  const release = {
    tag_name: "v9.9.9", draft: false, prerelease: false, published_at: "2026-12-05T08:50:53Z",
    html_url: "https://github.com/owner/repo/releases/tag/v9.9.9",
    assets: fs.readdirSync(assets).map(name => { const bytes = fs.readFileSync(path.join(assets, name)); return { name, size: bytes.length, digest: `sha256:${sha256(bytes)}` }; }),
  };
  return { root, git, commit, packed, assets, release, record: () => recordReleaseFacts({ root, tag: "v9.9.9", release, assets, packed }) };
}

test("a Release that carries the packed bytes is recorded once and becomes the public release facts", t => {
  const input = fixture(t);
  const { file, facts } = input.record();
  assert.equal(file, "docs/releases/9.9.9/release-facts.json");
  assert.equal(facts.commit, input.commit);
  assert.equal(facts.releaseManifest.sha256, sha256(fs.readFileSync(path.join(input.packed, "release-manifest.json"))));
  assert.deepEqual(facts.archives.map(archive => archive.file), ["tcrn-ui-react-9.9.9.tgz", "tcrn-ds-consumer-tools-9.9.9.tgz"]);
  assert.deepEqual(readReleaseFacts(input.root), [facts]);
  const text = releaseFactsText(readReleaseFacts(input.root), { version: "9.9.9", commit: input.commit, dirty: false, identity: structuredClone(identity) });
  for (const value of ["9.9.9 is published.", facts.tag, facts.commit, facts.release.url, facts.release.publishedAt, facts.releaseManifest.sha256, facts.checksums.sha256, ...facts.archives.map(archive => archive.sha256)]) assert.ok(text.includes(value), value);
  assert.match(text, /\/ai\/9\.9\.9\/ carries the released rules/);
  assert.throws(() => input.record(), { code: "EEXIST" });
});

test("a later build never borrows the facts of a recorded release", t => {
  const input = fixture(t);
  input.record();
  const releases = readReleaseFacts(input.root);
  const changed = releaseFactsText(releases, { version: "9.9.9", commit: "f".repeat(40), dirty: true, identity: { ...identity, sourceDigest: "2".repeat(64) } });
  assert.match(changed, /with uncommitted changes\) has a different AI identity from v9\.9\.9, so \/ai\/9\.9\.9\/ on this site is not the released rule set/);
  const next = releaseFactsText(releases, { version: "9.10.0", commit: "f".repeat(40), dirty: false, identity });
  assert.match(next, /^9\.10\.0 has no release record, so this site build \(commit f{40}\) is not a published release\.$/m);
  assert.match(next, /^Latest published release: 9\.9\.9\.$/m);
  assert.match(releaseFactsText([], { version: "9.9.9", commit: input.commit, dirty: false, identity }), /No published release is recorded\./);
});

test("the readback, downloads, packed bytes, checksums and tag must all agree", async t => {
  const cases = [
    ["a downloaded manifest that is not the Release asset", input => fs.appendFileSync(path.join(input.assets, "release-manifest.json"), " "), /Downloaded asset differs from the Release readback: release-manifest\.json/],
    ["a Release manifest that differs from the packing-time bytes", input => fs.appendFileSync(path.join(input.packed, "release-manifest.json"), " "), /differs from the packed candidate: release-manifest\.json/],
    ["a downloaded archive that is not the Release asset", input => fs.writeFileSync(path.join(input.assets, "tcrn-ui-react-9.9.9.tgz"), "react archiv3"), /differs from the Release readback: tcrn-ui-react/],
    ["a missing download", input => fs.rmSync(path.join(input.assets, "SHA256SUMS")), /Downloaded files differ from the Release assets/],
    ["a draft", input => { input.release.draft = true; }, /not the published Release/],
    ["a moved tag", input => { input.git("commit", "--quiet", "--allow-empty", "-m", "later"); input.git("tag", "-f", "-a", "v9.9.9", "-m", "moved"); }, /Tag v9\.9\.9 points to [a-f0-9]{40}, not the packed commit/],
  ];
  for (const [name, mutate, error] of cases) await t.test(name, t => {
    const input = fixture(t);
    mutate(input);
    assert.throws(() => input.record(), error);
    assert.deepEqual(readReleaseFacts(input.root), []);
  });
});

test("a malformed record stops the public entry build", t => {
  const input = fixture(t);
  input.record();
  const file = path.join(input.root, "docs/releases/9.9.9/release-facts.json");
  fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), tag: "v9.9.8" }));
  assert.throws(() => readReleaseFacts(input.root), /Invalid docs\/releases\/9\.9\.9\/release-facts\.json: version\/tag/);
});
