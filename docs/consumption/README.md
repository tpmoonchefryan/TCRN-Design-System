# Consume the matching design-system release

This source is version 4.3.0. A version is published when its GitHub Release exists
(`v4.3.0` for this source); `https://design.tcrn-platform.com` serves the
documentation and AI index of the build deployed there, and its `/llms.txt` gives the
release facts of the published versions. The pinned visual Site is v2. The package,
documentation and AI index have separate publication facts: a Release's `SHA256SUMS`
and `release-manifest.json` identify the published archives, while a build's own
index and manifests state only that build (`buildStatus`), not a later release state.
Point a production consumer only at a published release's archives and its matching
`ai/` index, never at a locally built candidate or an unreleased commit.
Owner adopted the visual amendments and customer-list/product-locale support under
`minutes:6f3e0a9a1e07e3980867d82e#D1-D2`. The revised author source is published as
Site v2 under `minutes:024a8b72088fac0970916091#D2` and read back under
`minutes:59b6c4ee489ab487482ca51b#D1`, which superseded the source hold in
`minutes:00710c786ec8423e5dce0186#D1-D2`. The pinned v2 carries the K1/K5/C01
amendments, the solid-panel icon labels and the menu width wording; its contrast
proof reports no failures (the seven failures belonged to the earlier v1 pin).

Start with the producer artifact's `llms.txt` and `ai/index.json`. An offline copy
must retain the `ai/` directory structure. The versioned alias is
`ai/4.3.0/index.json`. Pin the index's entire `identity` object in the consumer
project's `.tcrn-ds.json`; it contains all three exact package versions, the pinned
standard identity and the generator's source digest. Changes invalidate the lock.
Use a trusted release artifact; a hash alone authenticates no publisher.

Declare the task's components, optional applicable patterns and actual source
roots. The loader resolves `globalRequired` and every transitive `required` edge.
Read those loaded rules before implementing. `optional` links are further reading,
not mandatory full-library loading. Rules contain source paths/digests, normative
text, extracted own props/type definitions and the real portal/Storybook example
identity. Native inherited React attributes still follow TypeScript. The complete
`ai-consumption-contract.json` contains the same rule objects for compatibility.

A declaration looks like this; copy `identity` verbatim from your trusted index:

```json
{
  "schemaVersion": "tcrn.consumer-contract.v1",
  "identity": { "packageVersions": {}, "standardSource": {}, "sourceDigest": "COPY_FROM_INDEX" },
  "components": ["ProductShell", "SearchInput", "Select", "Button", "Heading", "Text"],
  "patterns": ["shell-preferences", "product-locales", "customer-list-boundary"],
  "sourceRoots": ["src"],
  "adapterEvidence": "checks/shell-preferences.json"
}
```

Build the three producer packages with the repository's declared pnpm version,
then run the source release's checker against the actual consumer directory:

```sh
node /path/to/source-release/scripts/consumer-contract-check.mjs \
  --project /path/to/consumer \
  --index /path/to/producer-artifact/ai/index.json \
  --declaration .tcrn-ds.json
```

The executable checker uses the source release's TypeScript dependency and built
pure verification module. It does not require the consumer to be in this monorepo.
It checks exact declared and installed versions, required rule bytes and dependency
identities, direct DS imports/JSX, registered token references, bare design values,
component style overrides, literal direct grid/column-flex action stretch, shell callback wiring and supplied adapter observations.
A nonzero exit means failure; unreadable/malformed rules never become empty success.
Pin package versions exactly; run the consumer's TypeScript and browser checks too.
The matching `@tcrn/ds-consumer-tools` archive supplies the normal installed
`tcrn-ds-check` bin and its exact TypeScript dependency. See the matching
[release guide](../releases/4.3.0/README.md) for verified archive installation.

For shell consumption, retain the raw HTTP test commands and results producing
`tcrn.shell-preference-evidence.v1`: authenticated synthetic scope, initial ordered pins, successful
pin/unpin/reorder submissions and ordered readback, fresh session readback, separate
user/tenant/product readbacks and a surfaced failure. The pure validator checks
supplied observations. It does not authenticate them, test JWT protection or
establish that a remote service actually ran. Those facts require the product's
real API/database tests. Anonymous localStorage cannot supply this report.
A prototype or static site without an account backend follows "Without an account
backend" in `pattern/shell-preferences` instead: it declares
`"shellPreferences": "browser-only"`, needs no adapter evidence and must not claim
account synchronization.

The scanner covers selected source roots and explicit imports, JSX and literal
style values. Indirect/dynamic wiring, semantic accessibility, contrast, clipping,
keyboard/focus, server authentication and business permissions require their
normal type, runtime and browser checks. Passing it does not guarantee future
model behavior. No token, cost or time benefit is inferred from artifact bytes.

Refresh by replacing index and required shards together from one producer build,
reviewing the new identity and rerunning the checker and affected tests. Never mix
old cached rules or change a version field to conceal stale content. See
[the new-session task](new-session-task.md) for the separately required product
validation. Its recorded candidate exercise and later checker correction are
separate from this build; self-tests are not a new-session or real TMS result.

For actual action geometry, add `--layout-url http://127.0.0.1:PORT/page` to the
normal source checker or installed `tcrn-ds-check` command. Install the matching
Playwright Chromium browser (`npx playwright install chromium`) when absent. The
CLI launches the browser itself, waits for fonts and returns measured widths,
heights, insets and group enclosure. It never accepts a hand-filled layout JSON.
See the required [layout rule](rules/layout.md) for coverage and limits. Retain
static and browser results separately; choose the real running consumer URL.
