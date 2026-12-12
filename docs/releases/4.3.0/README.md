# 4.3.0 local release candidate

The three library packages and companion `@tcrn/ds-consumer-tools` are prepared as
`4.3.0`. The Git tag `v4.3.0` and GitHub Release `v4.3.0` establish that this version
is published; after that Release is read back, `scripts/release-facts.mjs` writes
`release-facts.json` in this directory with its tag, commit and archive SHA-256 (see
[Releases](../README.md#record-a-release-and-refresh-the-public-entry)). The pinned
author source remains public Site v2, exact commit
`e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`, published under
`minutes:024a8b72088fac0970916091#D2` with readback under
`minutes:59b6c4ee489ab487482ca51b#D1`.

`4.3.0` extends `4.2.0` without mutating the eight pinned Site v2 boards.
The candidate adds Field, FormColumn, FileUpload, DateRangePicker, TimeInput,
Skeleton, NumberedPagination, ToastRegion, Stepper, DataGrid, Stack, Inline, Grid, SidebarLayout,
DetailDrawer and ActionDrawer to `@tcrn/ui-react/approved`, along with useToastQueue.
Final inclusion depends on individual visual review. Toast remains available from
4.2.0. ToastRegion and useToastQueue add queue management.

### Migration and visible changes

The Site v2 URL changed from
`https://tcrn-ds-visual-standards.zbnubhmldz3270.chatgpt.site` to
`https://tcrn-ds-visual-standards.tpmoonchefryan-tcrn.chatgpt.site`.
The eight boards and source commit are unchanged. The URL participates in
`identity.standardSource.url`. A consumer pinned to the previous identity will
fail an exact identity comparison against the new bundle. To stay on 4.2.0,
keep its matching archives and lock together. When upgrading, verify the release
checksums, refresh the complete `identity` and `releaseManifest` in
`.tcrn-ds.json` from the matching release and rerun `tcrn-ds-check`.
Changing just the URL leaves the other pins out of sync.

Anchored Menu and Popover now move focus inside after positioning. An initially
open Dialog hydrates without a server/client markup mismatch. A static Tooltip
preview stays inside its example and disappears when the section collapses.
Tooltip, ConfirmActionDialog and InlineConfirmBar use localized fallback text.

TactileCard and FoilPack quote the Source Serif 4 family in SVG so browsers
apply the intended font stack. Long card titles fit beside the score and long
archival notes fit inside their box. Check lettering at the smallest size used.
SettingsLayout now reports the actual 720 px stacking breakpoint.

- `@tcrn/ui-react`: adds the static stylesheet `@tcrn/ui-react/styles.css`, whose bytes
  equal `tcrnComponentCss`; the string export stays. `ProductShell` makes its content
  the page's `main` landmark by default, components with built-in strings inside a
  shell use the shell's language, and the skip link's built-in text says that it goes
  to the main content (see [Behavior changes](#behavior-changes)).
- `@tcrn/ds-consumer-tools`: `tcrn-ds-check` accepts release archives that npm or pnpm
  installs as `file:` dependencies and checks them against the release's
  `release-manifest.json`. A prototype or static site without an account backend
  declares `"shellPreferences": "browser-only"` and passes without adapter evidence
  (`pattern/shell-preferences`, "Without an account backend").
- AI rules (`ai/4.3.0/`): the required reading is shorter (`global` requires no
  `standard/*` shard, and the font, icon and brand assets no longer require their
  boards); every adopted component shard carries the formal template (purpose, when
  to use and not, behavior the types do not show, layout responsibility, a
  type-checked example and state stories); a formal component's `normativeText` is the
  portal's reader text; the consumption rules no longer point to components that the
  package does not approve; the `ProductShell` example is a complete page.
- Release files and public entry: the Release attaches `tcrn-ds-ai-rules-4.3.0.tgz`,
  the `ai/4.3.0/` rules of the documentation build it was packed with, listed in
  `SHA256SUMS` beside the four package archives. The portal has a Getting started page
  in five languages, `/llms.txt` is written for users and its decision records move to
  `/provenance.txt`, and the build files state only their own build (`buildStatus`);
  release facts come from the release records.
- Portal and Storybook: the root opens the home page of the browser's language and
  falls back to Simplified Chinese; the component contracts page gives the formal
  components' details in the page language and a section for each adopted component;
  Storybook adds state stories for the adopted components.
- CI: `verify` runs the checker's own tests, the `@tcrn/ui-react` DOM tests and the
  release-record tests.
- Fixes from the consumer trial of the 4.3.0 candidate: a layer that `Dialog`,
  `ConfirmActionDialog`, `Popover`, `Menu`, `Tooltip` or `mountStaticOverlayBoundary`
  portals into `document.body` carries `data-tcrn-root` and `data-tcrn-theme` when
  the root and theme sit on a wrapper element, and an open `Dialog` leaves an empty
  `<template data-dialog-place>` at its place (see
  [Behavior changes](#behavior-changes)). The other three fixes are for the click
  that ends a `ShellPins` drag, the pin press area in the navigation Sheet and a
  missing required rule shard, which `tcrn-ds-check` now reports as
  `AI_RULE_FILE_MISSING`; the [CHANGELOG](../../../CHANGELOG.md) describes all four
  under "Four fixes from the consumer trial of the 4.3.0 candidate".
- All `4.2.0` additions remain present.

The `4.3.0` section of the [CHANGELOG](../../../CHANGELOG.md) lists each change.

## Behavior changes

- `ProductShell` content: `contentRole` defaults to `"main"` (it was `"region"`). A
  page built from `ProductShell` has the shell's content as its one `main` landmark
  and adds none of its own. A page that already has its own `main`, such as one that
  shows a shell inside its paper, and the second shell on a page pass
  `contentRole="region"`, which keeps a `section` named by `contentLabel` (or
  `landmarkLabel`). The skip link targets the content element either way; with
  `"region"` that is the shell's own content, so give it a `skipLinkLabel` that says
  so. The `component/ProductShell` example leaves `contentRole` unset.
- Shell language: a component with built-in strings inside a `ProductShell` and without
  its own `locale` uses the shell's language (`localeDefinition.lang`, else
  `currentLocale`) on the server and in the browser. Before, it fell back to `zh-CN`
  on the server and followed the document in the browser, so an English shell
  hydrated with a mismatch. A component given a `locale` keeps it, the nearest shell
  wins when shells nest, and outside a shell nothing changes.
- Skip link: its built-in text is "Skip to main content", "跳到主要内容", "本文へスキップ",
  "본문으로 이동" and "Aller au contenu principal"; it was "Skip to shell content" and its
  translations.
- Build files: the AI index, `/ai-consumption-contract.json`, `/design-authority.json`
  and `/distribution-manifest.json` carry `buildStatus` instead of `publication`, and
  `/design-authority.json` no longer carries `engineDesignAuthorityBinding`,
  `sourcePublication` or `candidatePublication`. Release facts are in `/llms.txt`, the
  Getting started pages and `docs/releases/<version>/release-facts.json`.
- Portaled layers: a layer that `Dialog` (and so `ConfirmActionDialog`), `Popover`,
  `Menu`, `Tooltip` or `mountStaticOverlayBoundary` (`MultiSelect`'s listbox among
  them) portals into `document.body` carries `data-tcrn-root` and the closest themed
  ancestor's `data-tcrn-theme` when the root and theme sit on a wrapper element, and
  follows a theme change there; with both on `html` or `body` it carries neither, and
  server-rendered HTML is unchanged. In the browser an open `Dialog` leaves an empty
  `<template data-dialog-place>` element at its place in the page.

## Upgrade from 4.2.0

Follow [Install from a GitHub Release](../install.md#upgrade): download `v4.3.0` into
its own version directory, verify it with `SHA256SUMS`, unpack
`tcrn-ds-ai-rules-4.3.0.tgz` there, install the four package archives, replace the
pinned `identity` and `releaseManifest` in `.tcrn-ds.json`, and run `tcrn-ds-check`
with `ai/4.3.0/index.json`. An exact version declaration is still accepted without
the archive checks; a `file:` installation needs `releaseManifest`. Then:

- Pass `contentRole="region"` to each `ProductShell` shown inside a page that has its
  own `main`, and to the second shell on a page.
- Where a component inside a shell should speak another language than the shell, pass
  it `locale`.
- Read release facts from the public entries instead of `publication` in the build
  files.

The site serves the rules of its current release only, so `/ai/4.2.0/` is no longer
served once a 4.3.0 build is deployed, and the `v4.2.0` Release attaches no rules
pack. A project pinned to 4.2.0 keeps the `ai/4.2.0/` tree it downloaded when it
installed. Whether a rules pack is added to the `v4.2.0` Release is an Owner decision
(`minutes:e1ea804b492cc4016a97a92b#D2`).

## Owner visual decisions

The
new Getting started page, the home page button that opens it, its menu entry and its
step that keeps the AI rules were submitted for the Owner's visual review
(`minutes:3aa65ca4717cc6697443f612#D5`, `minutes:4edc6e114aafcc4159cebd27#D1`), and
all four passed it on 2026-12-08 on the 4.3.0 candidate portal built from commit
`4ba94a47cbb068539e704ba660e687bdbae11cba` (`minutes:026da5a28b1aaf18af8a76a2#D1`).
The pages opened in that review are listed in `minutes:026da5a28b1aaf18af8a76a2#D2`.
The Owner visual records of the `4.2.0` specimens are listed in the
[4.2.0 notes](../4.2.0/README.md).

## Build, verify, and pack

Run from the repository root with pnpm `10.12.1` on Node 22+:

```sh
node scripts/with-build-trash.mjs pnpm verify
pnpm public-docs:vercel-build
pnpm pack:release-candidate --destination <new-absolute-directory>
```

`pack:release-candidate` writes the four package archives,
`tcrn-ds-ai-rules-4.3.0.tgz`, `SHA256SUMS` and `release-manifest.json` at the top of
that directory; the authorized Release attaches exactly these seven files
([Attach the packed files](../README.md#attach-the-packed-files)). Keep that
directory. After the authorized Release is published and read back, record it and
refresh the public entry as described in
[Releases](../README.md#record-a-release-and-refresh-the-public-entry).

Consumers install `4.3.0` as [Install from a GitHub Release](../install.md) describes.
The `4.3.0` `tcrn-ds-check` checks archives that npm or pnpm installs as `file:`
dependencies against the release manifest; the `4.2.0` checker accepts only exact
`4.2.0` declarations.
