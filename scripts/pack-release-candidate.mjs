import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
import { ROOT, sha256 } from "./lib/approved-site-source.mjs";

// npm gives packed files this modification time; the rules pack uses it too, so one site always packs to the same bytes.
const PACKED_MTIME = 499162500;
/** A gzipped ustar archive of regular files, in the given order. */
function tarGz(entries) {
  const blocks = entries.flatMap(([name, bytes]) => {
    if (Buffer.byteLength(name) > 100) throw new Error(`Rules pack path is longer than a ustar name: ${name}`);
    const header = Buffer.alloc(512);
    for (const [offset, value] of [[0, name], [100, "0000644"], [108, "0000000"], [116, "0000000"], [124, bytes.length.toString(8).padStart(11, "0")],
      [136, PACKED_MTIME.toString(8).padStart(11, "0")], [148, " ".repeat(8)], [156, "0"], [257, "ustar\u000000"]]) header.write(value, offset, "utf8");
    header.write(`${header.reduce((sum, byte) => sum + byte, 0).toString(8).padStart(6, "0")}\0 `, 148);
    return [header, bytes, Buffer.alloc(-bytes.length & 511)];
  });
  return gzipSync(Buffer.concat([...blocks, Buffer.alloc(1024)]), { level: 9 });
}

const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--destination") throw new Error("Usage: node scripts/pack-release-candidate.mjs --destination <new-directory>");
const destination = path.resolve(args[1]);
if (fs.existsSync(destination)) throw new Error("Release candidate destination must be new");
const docs = path.join(ROOT, "apps/storybook/distribution-static");
const distribution = JSON.parse(fs.readFileSync(path.join(docs, "distribution-manifest.json"), "utf8"));
const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const dirty = execFileSync("git", ["status", "--porcelain=v1"], { cwd: ROOT, encoding: "utf8" }).trim().length > 0;
if (commit !== distribution.candidate.commit || dirty !== distribution.candidate.dirty) throw new Error("Rebuild public docs from the current source before packing");
for (const file of distribution.files) {
  if (sha256(fs.readFileSync(path.join(docs, file.path))) !== file.sha256) throw new Error(`Documentation bytes changed: ${file.path}`);
}
const libraries = path.join(destination, "libraries");
execFileSync(process.execPath, ["scripts/pack-smoke.mjs", "--destination", libraries], { cwd: ROOT, stdio: "inherit" });
const tools = path.join(destination, "tools");
execFileSync(process.execPath, ["scripts/pack-consumer-tools.mjs", "--destination", tools], { cwd: ROOT, stdio: "inherit" });
const receipt = JSON.parse(fs.readFileSync(path.join(libraries, "packages.json"), "utf8"));
const version = distribution.candidate.version;
const rows = [...receipt.packages, { name: "@tcrn/ds-consumer-tools", version, tarball: `tcrn-ds-consumer-tools-${version}.tgz` }];
const packages = rows.map(row => {
  const source = path.join(row.name === "@tcrn/ds-consumer-tools" ? tools : libraries, row.tarball);
  const bytes = fs.readFileSync(source);
  fs.copyFileSync(source, path.join(destination, row.tarball));
  return { name: row.name, version: row.version, archive: row.tarball, bytes: bytes.length, sha256: sha256(bytes), plannedUrl: `https://github.com/tpmoonchefryan/TCRN-Design-System/releases/download/v${version}/${row.tarball}` };
});
if (packages.some(row => row.version !== version)) throw new Error("Release package versions must match the docs candidate");
for (const row of receipt.packages) {
  for (const [name, dependency] of Object.entries(row.dependencies)) {
    if (name.startsWith("@tcrn/") && !packages.some(candidate => candidate.name === name && candidate.version === dependency)) throw new Error(`Internal dependency is not in this exact release: ${name}@${dependency}`);
  }
}
// The rules pack: this site's ai/<version>/ files under their own paths, so that a project pinned to
// this version keeps the rules after the site moves on. Unpacked, it is the layout tcrn-ds-check reads.
const rules = distribution.files.filter(file => file.path.startsWith(`ai/${version}/`)).sort((a, b) => (a.path < b.path ? -1 : 1));
const index = JSON.parse(fs.readFileSync(path.join(docs, `ai/${version}/index.json`), "utf8"));
if ([index.sourceManifest, ...index.rules].some(entry => !rules.some(file => file.path === entry.path))) throw new Error(`The AI index lists a file outside ai/${version}/`);
const rulesPack = { archive: `tcrn-ds-ai-rules-${version}.tgz`, bytes: tarGz(rules.map(file => [file.path, fs.readFileSync(path.join(docs, file.path))])) };
fs.writeFileSync(path.join(destination, rulesPack.archive), rulesPack.bytes);
const manifest = {
  schemaVersion: "tcrn.release-candidate.v1", publication: "unpublished",
  recordScope: "packing-time: publication, plannedTag, plannedUrl and plannedUrlsReachability are recorded when the archives are packed and are never updated. A Release attaches this file unchanged; the Git tag and the GitHub Release establish publication, and the public entry /llms.txt gives the published tag and archive SHA-256.",
  repository: "tpmoonchefryan/TCRN-Design-System", plannedTag: `v${version}`,
  candidate: { version, commit, dirty }, identity: distribution.identity,
  docsManifestSha256: sha256(fs.readFileSync(path.join(docs, "distribution-manifest.json"))),
  plannedUrlsReachability: "not-verified; no release created by this command",
  packages,
};
fs.writeFileSync(path.join(destination, "release-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
// SHA256SUMS covers every archive the Release attaches, the rules pack included.
fs.writeFileSync(path.join(destination, "SHA256SUMS"), [...packages, { archive: rulesPack.archive, sha256: sha256(rulesPack.bytes) }].map(row => `${row.sha256}  ${row.archive}\n`).join(""));
console.log(JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ rulesPack: { archive: rulesPack.archive, bytes: rulesPack.bytes.length, sha256: sha256(rulesPack.bytes), files: rules.length, root: `ai/${version}/` } }, null, 2));
