# Install from a GitHub Release

The three libraries and the `tcrn-ds-check` consumer checker are four archives
attached to each GitHub Release of `tpmoonchefryan/TCRN-Design-System`. They are
not on the npm registry, so `npm install @tcrn/ui-react` fails. Download the
archives, verify them, and install them with npm or pnpm. Both record each archive
as a `file:` dependency, and `tcrn-ds-check` compares those archives and the
installed packages with the release's `release-manifest.json`. Releases after
4.2.0 also attach their AI rules as `tcrn-ds-ai-rules-<version>.tgz`.

These steps need the `tcrn-ds-check` of a release after 4.2.0. The 4.2.0 checker
accepts only exact `4.2.0` declarations; for 4.2.0, follow the
[pnpm override procedure](4.0.0/public-distribution.md#four-archives-and-verified-download-installation).
Node 22 or later is required. npm 11.13.0, pnpm 10.12.1 and pnpm 11.3.0 on Node
24.16.0 were exercised.

## Download and verify

Run from the consumer project root. Set `version` to the release you install:

```sh
version=<version>
release_base="https://github.com/tpmoonchefryan/TCRN-Design-System/releases/download/v$version"
vendor="vendor/tcrn-ds/$version"
mkdir -p vendor/tcrn-ds
mkdir "$vendor"
for file in SHA256SUMS release-manifest.json "tcrn-ui-tokens-$version.tgz" "tcrn-ui-copy-state-$version.tgz" \
  "tcrn-ui-react-$version.tgz" "tcrn-ds-consumer-tools-$version.tgz" "tcrn-ds-ai-rules-$version.tgz"; do
  curl --fail --location "$release_base/$file" -o "$vendor/$file"
done
(cd "$vendor" && sha256sum -c SHA256SUMS)
```

Use `shasum -a 256 -c SHA256SUMS` where `sha256sum` is missing. The version
directory must be new; never overwrite a retained one. Keep it with the project:
fresh checkouts and CI install from these files.

Unpack the release's AI rules into the same directory. `SHA256SUMS` covers
`tcrn-ds-ai-rules-<version>.tgz`; it holds the `ai/<version>/` tree of the
release's documentation build, each file under its own path with the same bytes:

```sh
tar -xzf "$vendor/tcrn-ds-ai-rules-$version.tgz" -C "$vendor"
```

The site serves the rules of its current release only. A project pinned to a
version keeps this copy in its vendor directory and commits it with the project.
If the copy is lost, run the download above again for the same version and unpack
its rules: the GitHub Release keeps the same files.

`tcrn-ds-check` verifies every rule it reads against the index hashes, and the
index identity against `release-manifest.json`.

## Install with npm

Install the four archives in one command, with React 18.3 or 19:

```sh
npm install --save-exact "./$vendor/tcrn-ui-tokens-$version.tgz" "./$vendor/tcrn-ui-copy-state-$version.tgz" \
  "./$vendor/tcrn-ui-react-$version.tgz" "./$vendor/tcrn-ds-consumer-tools-$version.tgz" react react-dom
```

`@tcrn/ui-react` depends on the exact versions of the other two libraries; npm
satisfies them with the archives installed beside it. `package.json` records each
archive as `file:vendor/tcrn-ds/<version>/<archive>` and `package-lock.json` records
its integrity. Commit both with the vendor directory; `npm ci` reinstalls from them.

## Install with pnpm

pnpm fetches the exact internal dependencies of `@tcrn/ui-react` from the registry
unless overrides point them at the archives. Create `pnpm-workspace.yaml` beside
`package.json`, or add the two entries to its existing `overrides` map, with your
version in place of `<version>`:

```yaml
overrides:
  '@tcrn/ui-tokens@<version>': file:./vendor/tcrn-ds/<version>/tcrn-ui-tokens-<version>.tgz
  '@tcrn/ui-copy-state@<version>': file:./vendor/tcrn-ds/<version>/tcrn-ui-copy-state-<version>.tgz
```

Then add the four archives:

```sh
pnpm add --save-exact "./$vendor/tcrn-ui-tokens-$version.tgz" "./$vendor/tcrn-ui-copy-state-$version.tgz" \
  "./$vendor/tcrn-ui-react-$version.tgz" "./$vendor/tcrn-ds-consumer-tools-$version.tgz" react react-dom
```

`package.json` records the archives as `file:` dependencies and `pnpm-lock.yaml`
records their integrity. Commit both with `pnpm-workspace.yaml` and the vendor
directory; `pnpm install --frozen-lockfile` reinstalls from them. Local archives
need no change to pnpm's default `blockExoticSubdeps`.

## Declare and check

Copy the `identity` object of the release manifest into the project's
`.tcrn-ds.json`. This prints it:

```sh
node -p 'JSON.stringify(require(process.argv[1]).identity, null, 2)' "./$vendor/release-manifest.json"
```

Declare the components and patterns the task uses, the source roots and the
release manifest, relative to the project root:

```json
{
  "schemaVersion": "tcrn.consumer-contract.v1",
  "identity": "<the identity object printed above>",
  "components": ["Button", "Heading", "Text"],
  "patterns": [],
  "sourceRoots": ["src"],
  "releaseManifest": "vendor/tcrn-ds/<version>/release-manifest.json"
}
```

Start reading at `$vendor/ai/$version/index.json`: the global rules and the rules
the task requires. Then run the installed checker from the project root:

```sh
./node_modules/.bin/tcrn-ds-check --project . --index "$vendor/ai/$version/index.json" --declaration .tcrn-ds.json
```

It exits 0 when it reports no findings. For each library declared as a `file:`
archive it requires that:

- the release manifest's `identity` is the pinned AI identity;
- the archive's SHA-256 is the manifest's entry for that package and version;
- the installed package has that version and its files are the archive's bytes.

The corresponding findings are:

| Finding | Meaning |
| --- | --- |
| `RELEASE_MANIFEST_REQUIRED` | A library is a `file:` archive but `.tcrn-ds.json` names no `releaseManifest`. |
| `RELEASE_MANIFEST_IDENTITY_MISMATCH` | The manifest belongs to another release than the pinned AI rules. |
| `RELEASE_MANIFEST_PACKAGE_MISSING` | The manifest lists no archive for the package at the pinned version. |
| `PACKAGE_ARCHIVE_UNREADABLE` | The `file:` path does not exist. |
| `PACKAGE_ARCHIVE_DIGEST_MISMATCH` | The archive is not the release's, for example a candidate archive of the same name and version. |
| `INSTALLED_PACKAGE_ARCHIVE_MISMATCH` | Installed files differ from the archive, for example after the archive was replaced; run the install command again. |
| `INSTALLED_PACKAGE_VERSION_MISMATCH` | The installed package has another version. |
| `PACKAGE_VERSION_MISMATCH` | The declaration is neither the pinned version nor a local archive, for example a linked directory. |

An exact version declaration, as the pnpm override procedure for 4.2.0 writes, is
still accepted without these archive checks. The checker does not authenticate
`release-manifest.json`; download it from the Release itself, as above. Types,
browser behavior and the other contracts that the checker reports under `limits`
need their own checks.

## Upgrade

Download the new release into its own version directory and unpack its rules there,
point the pnpm overrides at it, run the install command with its four archives,
replace the pinned identity and `releaseManifest`, and rerun the checker with the
new index. Keep the previous version directory, manifest and lock until the upgrade
is accepted; restoring them and reinstalling from the lock is the rollback.
