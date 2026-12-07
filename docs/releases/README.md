# Releases

Each version directory keeps that version's notes and build/pack procedure. The Git
tag and the GitHub Release establish that a version is published. The files below
divide what each one may state, so that a pinned or copied file never contradicts a
later release.

| File | Written by | States |
| --- | --- | --- |
| `/ai/index.json`, `/ai/<version>/index.json`, `/ai-consumption-contract.json`, `/design-authority.json`, `/distribution-manifest.json` | every documentation build | Only the build: `candidate` (package version, source commit, dirty state) and `identity`. `buildStatus.scope` is `build-time`, and `buildStatus.releaseFacts` lists the public entries below. These files never say whether a version is published, and a release does not change them. |
| `release-manifest.json`, `SHA256SUMS` | `pack:release-candidate` | The packing-time record. `publication`, `plannedTag`, `plannedUrl` and `plannedUrlsReachability` keep their packing values, as `recordScope` states. The Release attaches these files unchanged. |
| `tcrn-ds-ai-rules-<version>.tgz` | `pack:release-candidate` | The version's AI rules: the `ai/<version>/` files of the documentation build it is packed from, each under its own path with the same bytes. `SHA256SUMS` lists it with the four package archives. The site serves the rules of its current release only, so a project pinned to a version gets its rules back from this asset. |
| `docs/releases/<version>/release-facts.json` | `scripts/release-facts.mjs`, once, after the Release is read back | The published tag and the commit it points to, the Release URL and publication time, the SHA-256 of both metadata files and of every archive, and the release's AI identity. |
| `/llms.txt`, `/<locale>/getting-started.html` | every documentation build | The public entries: `/llms.txt` for agents and the portal's Getting started page in each language (`zh-CN`, `en`, `ja`, `ko`, `fr`). Their release facts come from those records and are compared with the build that serves them. |
| `/provenance.txt` | every documentation build | The pinned visual standard and the decision records and source commits behind the build, which `/llms.txt` points to. It states no release facts. |

Records start with [4.2.0](4.2.0/release-facts.json). The `v4.0.0` and `v4.1.0`
GitHub Releases predate them; their attached `SHA256SUMS` and `release-manifest.json`
remain their record. Releases up to `v4.2.0` attach no rules pack.

`v4.0.0` stays without a record. The recorder writes one only when the tag points to
the commit that the Release's `release-manifest.json` names, and for `v4.0.0` it does
not. The manifest names `a9a8afaed8ad0ad5eccea5eb36ccf58943ab9267`, the commit that
the tag pointed to when the Release was published
(`minutes:3c10c8604668daaa4234ec8c#D1`); the history was rewritten afterwards, and the
tag now points to `f2fe3113ee94be4aec848e141209599ce8e22609`, which has the same tree
(`5c1ab9c66143091cb03b32cbf0fb39e6f5bee542`). The recorder also compares every asset
with the retained `pack:release-candidate` directory, and the 4.0.0 directory was not
retained. A record written around these checks would state what the recorder could
not verify, so the `v4.0.0` Release, its `SHA256SUMS` and its `release-manifest.json`
remain the record: check a 4.0.0 archive against that `SHA256SUMS`. The files of tag
`v4.0.0` and of its Release keep the status wording they were made with, such as
`publication: "unpublished"` without a `recordScope` in the manifest and a copied
review status that calls the design system unpublished; the tag and the Release
establish that 4.0.0 is published.

Two commits that older release notes and Owner decisions name also come from before a
rewrite of the history, and the current history does not have them:
`69e37265d0f5bfa766cb6f97f85aa3d289fb9abc` (`minutes:024a8b72088fac0970916091#D1`)
and `ca0c8c199cb394377f1b6328244d0c8d7efe8d8e` (`minutes:b34cc50d61d03ab4bb4e2b40#D1`).
The commits with their trees are `218c9e1c7c808ddb72162559da2304b7a67ff071` and
`00653c84d3702a8c9d21591905a3202fae94f64b` respectively.

## Attach the packed files

`pack:release-candidate --destination <new-directory>` writes the four package
archives, the rules pack, `SHA256SUMS` and `release-manifest.json` at the top of that
directory. The authorized GitHub Release attaches exactly these seven files,
unchanged. The recorder below refuses a Release that lacks one of them, carries
another file or differs in any byte.

## Record a release and refresh the public entry

Do this after the authorized tag and GitHub Release exist and the
[publication readback](4.0.0/public-distribution.md#publication-sequence-and-actual-readback)
is complete. Keep the directory that `pack:release-candidate` wrote for this version.
Read the Release back and download every asset into a new directory:

```sh
version=4.2.0
repo=tpmoonchefryan/TCRN-Design-System
readback=<new-absolute-directory>
mkdir -p "$readback/assets"
curl --fail --location "https://api.github.com/repos/$repo/releases/tags/v$version" -o "$readback/release.json"
for name in $(jq -r '.assets[].name' "$readback/release.json"); do
  curl --fail --location "https://github.com/$repo/releases/download/v$version/$name" -o "$readback/assets/$name"
done
git fetch origin "refs/tags/v$version:refs/tags/v$version"
node scripts/release-facts.mjs --tag "v$version" --release "$readback/release.json" \
  --assets "$readback/assets" --packed <retained-pack-release-candidate-directory>
```

The command writes `docs/releases/<version>/release-facts.json` only when all of these
agree:

- the readback is the published, non-draft Release of that tag;
- the downloads are exactly the Release assets, with the sizes and, where the
  readback reports them, the SHA-256 digests it states;
- every asset, `release-manifest.json` and `SHA256SUMS` included, is byte-identical to
  the packed candidate;
- `SHA256SUMS` covers every other asset, and the manifest names this repository, this
  version, a clean source and the same archive bytes;
- the tag points to the commit recorded in the manifest.

It never overwrites an existing record. The record lists the rules pack with the
package archives, so `/llms.txt` and the Getting started pages do too. Retain the
readback directory and the command output with the release evidence.

Commit the record and deliver it through the normally authorized path. The next
documentation build regenerates `/llms.txt` and the Getting started pages; generated
JSON files keep describing their own build. That build's commit is later than the
tag, so the deployed `/design-authority.json` and `/distribution-manifest.json` name
it: compare their `identity` with the release, and take the tag, commit and SHA-256
values from `/llms.txt`, a Getting started page or the record. Read the deployed
`/llms.txt` and `/en/getting-started.html` back and compare those values with the
readback before announcing the release.
