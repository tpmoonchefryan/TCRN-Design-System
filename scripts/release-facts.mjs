import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { ROOT, sha256 } from "./lib/approved-site-source.mjs";

// A release record states what one published GitHub Release carries. It is written
// once from the Release readback, after the release, and never rewritten. Generated
// build files only describe their own build; the public entry renders these records,
// so rebuilding after a release refreshes the published facts it states.
const SCHEMA = "tcrn.release-facts.v1";
const RECORD = "release-facts.json";
const METADATA = ["release-manifest.json", "SHA256SUMS"];
const SHA256 = /^[a-f0-9]{64}$/;
const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;

const parts = version => VERSION.exec(version).slice(1).map(Number);
const newestFirst = (a, b) => { const [x, y] = [parts(a.version), parts(b.version)]; return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; };

export function releaseFactsIssues(facts, version) {
  const issues = [];
  if (facts?.schemaVersion !== SCHEMA) issues.push("schemaVersion");
  if (!VERSION.test(version) || facts?.version !== version || facts.tag !== `v${version}`) issues.push("version/tag");
  if (!/^[a-f0-9]{40}$/.test(facts?.commit ?? "")) issues.push("commit");
  if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/tag\//.test(facts?.release?.url ?? "") || !facts.release.url.endsWith(`/v${version}`)) issues.push("release.url");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(facts?.release?.publishedAt ?? "")) issues.push("release.publishedAt");
  if (!facts?.archives?.length) issues.push("archives");
  for (const file of [facts?.releaseManifest, facts?.checksums, ...(facts?.archives ?? [])]) {
    if (typeof file?.file !== "string" || !Number.isInteger(file.bytes) || !SHA256.test(file.sha256 ?? "")) issues.push(`file ${file?.file}`);
  }
  if (!SHA256.test(facts?.identity?.sourceDigest ?? "")) issues.push("identity");
  return issues;
}

/** Every docs/releases/<version>/release-facts.json, newest version first. */
export function readReleaseFacts(root = ROOT) {
  const base = path.join(root, "docs/releases");
  return fs.readdirSync(base, { withFileTypes: true }).filter(entry => entry.isDirectory() && fs.existsSync(path.join(base, entry.name, RECORD))).map(entry => {
    const facts = JSON.parse(fs.readFileSync(path.join(base, entry.name, RECORD), "utf8"));
    const issues = releaseFactsIssues(facts, entry.name);
    if (issues.length) throw new Error(`Invalid docs/releases/${entry.name}/${RECORD}: ${issues.join(", ")}`);
    return facts;
  }).sort(newestFirst);
}

const describe = facts => [
  `- GitHub Release ${facts.tag}: ${facts.release.url} (published ${facts.release.publishedAt}). Tag ${facts.tag} points to commit ${facts.commit}.`,
  `- ${facts.releaseManifest.file} SHA-256 ${facts.releaseManifest.sha256}; ${facts.checksums.file} SHA-256 ${facts.checksums.sha256}.`,
  `- Archive SHA-256: ${facts.archives.map(archive => `${archive.file} ${archive.sha256}`).join("; ")}.`,
];

/** Public-entry text: the recorded releases, compared with the build that renders them. */
export function releaseFactsText(releases, build) {
  const current = releases.find(facts => facts.version === build.version), latest = releases[0];
  const site = `site build (commit ${build.commit}${build.dirty ? " with uncommitted changes" : ""})`;
  const lines = ["Release facts. The release process records each GitHub Release after reading it back and then rebuilds this file; the Git tag and the Release establish publication."];
  if (current) {
    lines.push(`${current.version} is published.`, ...describe(current));
    lines.push(isDeepStrictEqual(current.identity, build.identity)
      ? `This ${site} has the AI identity recorded for ${current.tag}, so /ai/${current.version}/ carries the released rules.`
      : `This ${site} has a different AI identity from ${current.tag}, so /ai/${current.version}/ on this site is not the released rule set.`);
    if (latest !== current) lines.push(`A newer release is recorded: ${latest.tag}, ${latest.release.url}.`);
  } else {
    lines.push(`${build.version} has no release record, so this ${site} is not a published release.`);
    lines.push(...(latest ? [`Latest published release: ${latest.version}.`, ...describe(latest)] : ["No published release is recorded."]));
  }
  return lines.join("\n");
}

const git = (root, args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();

/**
 * Check the GitHub REST readback of a published Release against the downloaded assets,
 * the retained pack:release-candidate output and the tag, then write the record.
 */
export function recordReleaseFacts({ root = ROOT, tag, release, assets, packed }) {
  const version = tag.slice(1);
  if (tag !== `v${version}` || !VERSION.test(version)) throw new Error("Tag must be v<major>.<minor>.<patch>");
  if (release.tag_name !== tag || release.draft !== false || !release.published_at || !release.html_url?.endsWith(`/releases/tag/${tag}`)) throw new Error("Readback is not the published Release for this tag");
  const names = release.assets.map(asset => asset.name).sort();
  if (!isDeepStrictEqual(fs.readdirSync(assets).sort(), names)) throw new Error("Downloaded files differ from the Release assets");
  const files = new Map(release.assets.map(asset => {
    const bytes = fs.readFileSync(path.join(assets, asset.name)), digest = sha256(bytes);
    if (bytes.length !== asset.size || (asset.digest && asset.digest !== `sha256:${digest}`)) throw new Error(`Downloaded asset differs from the Release readback: ${asset.name}`);
    // The Release must carry the packed bytes unchanged, metadata included.
    if (!fs.readFileSync(path.join(packed, asset.name)).equals(bytes)) throw new Error(`Release asset differs from the packed candidate: ${asset.name}`);
    return [asset.name, { file: asset.name, bytes: bytes.length, sha256: digest }];
  }));
  if (METADATA.some(name => !files.has(name))) throw new Error(`Release must carry ${METADATA.join(" and ")}`);
  const sums = fs.readFileSync(path.join(assets, "SHA256SUMS"), "utf8").trimEnd().split("\n").map(line => /^([a-f0-9]{64}) {2}(\S+)$/.exec(line));
  if (sums.some(row => !row || files.get(row[2])?.sha256 !== row[1])) throw new Error("SHA256SUMS does not match the Release assets");
  if (!isDeepStrictEqual(sums.map(row => row[2]).sort(), names.filter(name => !METADATA.includes(name)))) throw new Error("SHA256SUMS does not cover every other Release asset");
  const manifest = JSON.parse(fs.readFileSync(path.join(assets, "release-manifest.json"), "utf8"));
  if (manifest.repository !== new URL(release.html_url).pathname.split("/").slice(1, 3).join("/")) throw new Error("release-manifest.json names another repository");
  if (manifest.candidate?.version !== version || manifest.candidate.dirty !== false) throw new Error("release-manifest.json is not a clean candidate of this version");
  if (!manifest.packages?.length || manifest.packages.some(row => row.version !== version || files.get(row.archive)?.sha256 !== row.sha256 || files.get(row.archive).bytes !== row.bytes)) throw new Error("release-manifest.json packages differ from the Release assets");
  const commit = git(root, ["rev-parse", "--verify", `${tag}^{commit}`]);
  if (commit !== manifest.candidate.commit) throw new Error(`Tag ${tag} points to ${commit}, not the packed commit ${manifest.candidate.commit}`);
  const facts = {
    schemaVersion: SCHEMA, version, tag, commit,
    release: { url: release.html_url, publishedAt: release.published_at },
    releaseManifest: files.get("release-manifest.json"), checksums: files.get("SHA256SUMS"),
    archives: sums.map(row => files.get(row[2])), identity: manifest.identity,
  };
  const issues = releaseFactsIssues(facts, version);
  if (issues.length) throw new Error(`Release facts incomplete: ${issues.join(", ")}`);
  const file = path.join(root, "docs/releases", version, RECORD);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // A record is written once; a wrong record is corrected by an explicit reviewed change.
  fs.writeFileSync(file, JSON.stringify(facts, null, 2) + "\n", { flag: "wx" });
  return { file: path.relative(root, file), facts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2), flags = ["--tag", "--release", "--assets", "--packed"];
  if (args.length !== 8 || !flags.every(flag => args.indexOf(flag) % 2 === 0)) throw new Error("Usage: node scripts/release-facts.mjs --tag v<version> --release <release-readback.json> --assets <downloaded-assets-directory> --packed <pack-release-candidate-directory>");
  const value = flag => args[args.indexOf(flag) + 1];
  const result = recordReleaseFacts({ tag: value("--tag"), release: JSON.parse(fs.readFileSync(path.resolve(value("--release")), "utf8")), assets: path.resolve(value("--assets")), packed: path.resolve(value("--packed")) });
  console.log(JSON.stringify(result, null, 2));
}
