# Changelog

The `Status:` lines in the 4.1.0 and older entries record the state when those
entries were written; the git tags and GitHub Releases state what has been
published.

## Unreleased

### Documentation after the 4.3.0 release

- Recorded the verified v4.3.0 archive checksums and updated the release guide
  and README links. The portal now shows the published release details.
- Refreshed the component API manifest’s source line references for overlays.
  The public API and published archives are unchanged.

## 4.3.0

### Release status and behavior changes (TCRN-DS-INIT-018)

Status: written for the `4.3.0` minor version of `@tcrn/ui-tokens`,
`@tcrn/ui-copy-state`, `@tcrn/ui-react` and the companion `@tcrn/ds-consumer-tools`
before its release. The tag `v4.3.0` and GitHub Release `v4.3.0` establish
publication; once the release is recorded, `docs/releases/4.3.0/release-facts.json`,
`/llms.txt` and the Getting started pages give its tag, commit and archive SHA-256.
The candidate adds Field, FormColumn, FileUpload, DateRangePicker, TimeInput,
Skeleton, NumberedPagination, ToastRegion, Stepper, DataGrid, Stack, Inline, Grid, SidebarLayout,
DetailDrawer and ActionDrawer to `@tcrn/ui-react/approved`, along with useToastQueue.
Final inclusion depends on individual visual review. The new Getting
started page, the home page button that opens it and its menu entry were submitted
for the Owner's visual review (`minutes:3aa65ca4717cc6697443f612#D5`) and passed it
on 2026-12-08 on the 4.3.0 candidate portal built from commit
`4ba94a47cbb068539e704ba660e687bdbae11cba` (`minutes:026da5a28b1aaf18af8a76a2#D1`);
the pages opened in that review are listed in `minutes:026da5a28b1aaf18af8a76a2#D2`.
See `docs/releases/4.3.0/README.md`.

Behavior changes:

- `ProductShell` renders its content as the page's `main` landmark: `contentRole`
  defaults to `"main"` (it was `"region"`, a named `section`). A page that already
  has its own `main`, and the second shell on a page, pass `contentRole="region"`; a
  page built from `ProductShell` adds no `main` of its own. With
  `contentRole="region"` the skip link lands on that shell's content, so give it a
  `skipLinkLabel` that says so.
- A component with built-in strings inside a `ProductShell`, without a `locale` of
  its own, uses the shell's language on the server and in the browser; it used to
  fall back to `zh-CN` on the server and follow the document in the browser.
- The skip link's built-in text says that it goes to the main content ("Skip to main
  content" and its translations; it was "Skip to shell content").
- The AI index, `/ai-consumption-contract.json`, `/design-authority.json` and
  `/distribution-manifest.json` carry `buildStatus` instead of `publication`, and
  `/design-authority.json` no longer carries `engineDesignAuthorityBinding`,
  `sourcePublication` or `candidatePublication`. Release facts are in `/llms.txt`
  and the Getting started pages.
- `tcrn-ds-check` accepts release archives installed as `file:` dependencies when
  `.tcrn-ds.json` names the release's `release-manifest.json`; exact version
  declarations are checked as before.
- The required reading in the AI index is shorter: `global` no longer requires a
  `standard/*` shard, and the font, icon and brand assets no longer require their
  boards.
- A layer that `Dialog`, `ConfirmActionDialog`, `Popover`, `Menu`, `Tooltip` or
  `mountStaticOverlayBoundary` portals into `document.body` carries `data-tcrn-root`
  and the closest themed ancestor's `data-tcrn-theme` when the root and theme sit on
  a wrapper element; with both on `html` or `body` it carries neither. In the browser
  an open `Dialog` leaves an empty `<template data-dialog-place>` element at its place
  in the page; server-rendered HTML is unchanged. These come from one of the four
  fixes listed under "Four fixes from the consumer trial of the 4.3.0 candidate"
  below; the other three are for the click that ends a `ShellPins` drag, the pin
  press area in the navigation Sheet and a missing required rule shard, which
  `tcrn-ds-check` now reports as `AI_RULE_FILE_MISSING`.

### Four fixes from the consumer trial of the 4.3.0 candidate (TCRN-DS-STORY-200)

- `ShellPins`: the click that ends a pointer drag in the band follows no link and
  opens no drop-down when the product applies the reported order before that click
  arrives, as `useProductShellController` does. Before, a right-to-left drag ended by
  following the dragged item's link. Focus stays on the moved item, a pin list that
  changes during a drag still publishes no order, and Alt+← / Alt+→ are unchanged.
- `Dialog`, `ConfirmActionDialog`, `Popover`, `Menu`, `Tooltip` and the layers of
  `mountStaticOverlayBoundary`, `MultiSelect`'s listbox among them: a layer portaled
  into `document.body` takes the DS root and theme of its place in the page when
  `data-tcrn-root` and `data-tcrn-theme` sit on a wrapper element, as the usage
  examples put them. It carries `data-tcrn-root` and the closest themed ancestor's
  `data-tcrn-theme`, and follows a theme change there. A dark `Dialog` under such a
  wrapper is drawn on the dark panel in the DS font; it was a white panel in the
  browser's default serif. A theme written on a static layer itself stays its own.
  With the root and theme on `html` or `body` a layer carries neither and is
  unchanged, and server-rendered HTML is unchanged. An open `Dialog` leaves an empty
  `template` element at its place.
- `tcrn-ds-check` (`scripts/consumer-contract-check.mjs`): a required rule shard that
  the index lists but the artifact lacks fails with
  `AI_RULE_FILE_MISSING:<rule id>:<path from the index>`, as a missing index entry,
  changed bytes and malformed JSON fail with their own codes. It used to stop with the
  file system's `ENOENT`. The other failures keep their codes.
- The navigation Sheet (`ShellMenu` presentation `"sheet"`, by default on a shell 390
  px wide or narrower): each pin button takes presses one `space-2h` ring round its
  24 px box, 44 across. Its press area was laid out against the fixed Sheet panel, so
  the last pin covered the panel and a press on any row, the search field included,
  reached that pin. The Sheet looks as before, and the full menu panel is unchanged.

### ProductShell content is the page's main landmark by default (TCRN-DS-STORY-194)

- `@tcrn/ui-react`: `ProductShellProps.contentRole` now defaults to `"main"`. The
  content of a page built from `ProductShell` is the page's one `main` landmark and
  the skip link lands on it; before, it was a named `section` (a region), so the page
  had no `main`. Behavior change: a shell shown inside a page that already has its own
  `main`, or a second shell on the same page, passes `contentRole="region"` to keep
  the named section, and a page built from `ProductShell` adds no `main` of its own.
  The Storybook portal's embedded shell specimens pass it.
- The `component/ProductShell` example leaves `contentRole` unset, so a page written
  from it has its `main`, and says to pass `contentRole="region"` inside a page that
  has its own; the portal's live shell examples pass it.

### A ProductShell's language reaches the components inside it, and its skip link names the main content (TCRN-DS-STORY-193)

Behavior change for components inside a `ProductShell` and for the shell's skip link.

- A component with built-in strings placed in a `ProductShell` without a `locale` of
  its own now says them in the shell's language (the language of
  `localeDefinition.lang`, or else of `currentLocale`) on the server and in the
  browser. An English shell therefore no longer renders them in the `zh-CN` fallback
  on the server and then in English in the browser, which React reported as a
  hydration mismatch. This covers the navigation components (Pagination,
  Breadcrumb, SegmentedNav, ModuleTabs, SectionTabs, NavItem, NavGroup,
  ProductShellSearch, ShellThemeToggle, ShellThemeMenu, ProductLockup),
  ClipboardCopyButton, the status and feedback components (StatusBadge, StateView,
  EnvironmentBanner, OperationFeedback and StatusSummaryPanel's fallback name), the
  DataDisplay and DomainDisplay patterns, ShellIntro and the shell parts that read
  the shell copy. A component given a `locale` keeps it, the nearest shell wins when
  shells nest, and outside a shell nothing changes.
- In the browser these components inside a shell follow the shell, not the
  document's `lang` or `data-current-locale`: a `zh-CN` page holding an English shell
  now shows them in English.
- The skip link's built-in text says that it goes to the main content, where it has
  landed since the shell's content became the page's `main` landmark
  (TCRN-DS-STORY-194): "Skip to main content", "跳到主要内容", "本文へスキップ",
  "본문으로 이동", "Aller au contenu principal" (it was "Skip to shell content" and its
  translations). A shell with `contentRole="region"` lands on its own content; give
  it a `skipLinkLabel` that says so.

### Static stylesheet export for `@tcrn/ui-react` (TCRN-DS-STORY-175)

- `@tcrn/ui-react`: add `@tcrn/ui-react/styles.css`, a static CSS file whose bytes
  equal `tcrnComponentCss`, so a consumer can link or import the component
  stylesheet instead of inlining the ~207 KB string into every page.
  `dist/styles.css` is written by the package build
  (`packages/ui-react/scripts/write-stylesheet.mjs`) and listed in the package
  `exports`; `tcrnComponentCss` stays exported from `@tcrn/ui-react` and
  `@tcrn/ui-react/approved`. `exports:check` and `pack:smoke` compare the file with
  the string byte for byte.

### tcrn-ds-check accepts release archives installed with npm or pnpm (TCRN-DS-STORY-174)

- `@tcrn/ds-consumer-tools`: a library declared as a `file:` archive passes when
  `.tcrn-ds.json` names the release's `release-manifest.json` as `releaseManifest`
  (relative to the project root). The checker then requires that the manifest's
  `identity` equals the pinned AI identity, that the archive's SHA-256 is the
  manifest's entry for that package and version, and that the installed package has
  that version and the archive's bytes. New findings: `RELEASE_MANIFEST_REQUIRED`,
  `RELEASE_MANIFEST_IDENTITY_MISMATCH`, `RELEASE_MANIFEST_PACKAGE_MISSING`,
  `PACKAGE_ARCHIVE_UNREADABLE`, `PACKAGE_ARCHIVE_DIGEST_MISMATCH` and
  `INSTALLED_PACKAGE_ARCHIVE_MISMATCH`. Exact version declarations are checked as
  before, and a `file:` link to a directory still gives `PACKAGE_VERSION_MISMATCH`.
  The 4.2.0 checker accepts only exact declarations.
- `docs/releases/install.md` (new): download a Release and verify it, keep its AI
  rules, install with npm or with pnpm and two overrides, declare `releaseManifest`,
  run the check, read the findings, and upgrade. The 4.0.0 and 4.2.0 notes point to
  it, and `docs/releases/4.0.0/public-distribution.md` has the reader compare the
  deployed `identity` with the release, not the deployed commit (TCRN-DS-EPIC-056).
- `pack:install-proof` takes the directory that `pack:release-candidate` writes
  (`--release`), keeps the `file:` declarations, adds a pnpm 11.3.0 consumer,
  reinstalls each lock offline, rejects a re-compressed archive and a changed
  installed file, and loads the component styles through
  `@tcrn/ui-react/styles.css`.

### A complete ProductShell example page and a checked path for shells without an account backend (TCRN-DS-STORY-183)

Consumer check and AI rule content; no package export, component behavior, token or
style change.

- The `component/ProductShell` shard's usage example is a complete page that
  type-checks and renders as written: placeholder product data, the five built-in
  languages and `useProductShellController()` without the account adapter (it was
  `<ProductShell {...props} />`). The other shell components keep their typed-props
  examples.
- `.tcrn-ds.json` may declare `"shellPreferences": "browser-only"` for a prototype
  or static site without an account backend. The checker then asks for no account
  adapter or adapter evidence and accepts the anonymous `productId` pin key; it still
  requires the rendered shell with pin callbacks. It rejects `onPinsChange` or a
  literal `requestPreferences.pins` beside the declaration
  (`SHELL_ACCOUNT_SYNC_WITHOUT_EVIDENCE`), `adapterEvidence` beside it
  (`SHELL_PREFERENCES_CONFLICT`) and any other value (`SHELL_PREFERENCES_INVALID`);
  hand-written `localStorage` for shell state is rejected as before. Without the
  declaration nothing changes.
- `pattern/shell-preferences` documents this path ("Without an account backend"),
  including the locale a server-rendered or prerendered page passes and that browser
  storage is not account synchronization, and `docs/consumption/README.md` points a
  shell without an account backend to it (TCRN-DS-EPIC-058).

### One rule data file per component family, and shorter required reading (TCRN-DS-STORY-176)

AI rule content and Storybook source; no package export, behavior, token or style
change.

- The required edges of the AI index: `global` no longer requires
  `standard/01-tokens` (it is optional); `assets/fonts`, `assets/icons` and
  `assets/brand` no longer require their boards (optional); and
  `pattern/batch3-components-and-shell` requires only `tokens/core`, with the shell,
  brand and icon material optional. `assets/fonts` points to the font manifest
  (`@tcrn/ui-tokens/fonts/manifest.json`, with its SHA-256 and file count) instead of
  listing the digest of every font file. The global required closure is `global`,
  `tokens/core`, `pattern/component-layout` and `assets/fonts`, and `Badge` or
  `Divider` adds only `pattern/batch3-components-and-shell` and its own shard.
- Every component shard carries `family`, `familySource` (path and SHA-256 of its
  family data file) and `template` (`fields`, `missing`). The component rules come
  from one data file per family in `apps/storybook/src/families/`, and
  `pattern/batch3-components-and-shell` is organized by family.

### Consumption rules match the published components (TCRN-DS-STORY-177)

Rules and documentation only: no package export, behavior, token or style change.

- `global`: `Tabs` leaves the recommended navigation list until its promotion passes
  Owner visual review. The rule now names the approved exports that have no shard
  (`PageHeader`, `ProductShellSearch`, `ShellBrandLockup`, `ShellLocaleMenu`,
  `ShellThemeMenu`, `ShellThemeToggle`, `SkipLink`, `TcrnBrandMark` and `Tabs`) and
  how to reach them, gives published replacements for the components the pinned
  boards name but the package does not approve (`Field`, `NavItem`, `SettingChoice`,
  `Stepper`, `TocRail`), and no longer calls the packages unpublished candidates.
- Formal component shards: `normativeText` is the reader text that the portal shows,
  with `source` still pointing at the exact pinned line. The Button, ButtonGroup,
  Input, Textarea, Select, NumberInput and ProductShell texts no longer point to
  `NavItem`, `Tabs`, `Field`, `SettingChoice`, `Stepper` or `TocRail`, and the
  NumberInput summary drops its `Stepper` sentence.
- Data lists: `pattern/customer-list-boundary` and
  `pattern/batch3-components-and-shell` both render a data list with `TableShell` and
  keep `RecordTable` for governance records (the customer pattern called
  `TableShell` no approved substitute and asked for a native table).
- `pattern/component-layout`: the component styles load once per document, from
  `@tcrn/ui-react/styles.css` where the build processes CSS imports, or from the
  `tcrnComponentCss` string otherwise.
- `pattern/product-locales`: components with built-in strings inside a
  `ProductShell` follow its language unless given a `locale`.
- The status lines of the batch3, seasonal Halloween, product-locale, customer-list
  and shell-preference patterns record the `v4.1.0` and `v4.2.0` releases and the
  Owner visual reviews instead of "local candidate, awaiting publication".

### Usage documentation and state stories for the adopted feedback components (TCRN-DS-STORY-178)

Documentation, AI rule content and Storybook stories; no package export, component
behavior, token or style change.

- The `component/*` shards and the portal contract pages of `Badge`, `StatusBadge`,
  `StatusDot`, `InlineAlert`, `EnvironmentBanner`, `StateSurface`, `EmptyState`,
  `ErrorState` and `Toast` now carry a reader summary in the five documentation
  languages, the purpose, when to use and not use the component, behavior that the
  types do not show, the layout responsibility, a complete usage module that
  type-checks as written, and their state stories (their `template.missing` was all
  five fields).
- Storybook adds `Components/Feedback/<Name>` with 21 state stories for these nine
  components.
- `StatusBadge` and `@tcrn/ui-copy-state` are documented as governance-readiness
  only: the ten accepted `state` values with their tones, the `unknown` fallback for
  any other value (another letter case included), the caller-label rules, and
  `Badge` or `StatusDot` for business states (`packages/ui-copy-state/README.md`,
  "Governance readiness states only"). `packages/ui-react/README.md` gains
  "Governance readiness components", which says the same of `StatusBadge` and of
  `RecordTable`, with `TableShell` for other data lists, and points to that section
  (TCRN-DS-EPIC-058).

### Data display components documented like the formal ones (TCRN-DS-STORY-179)

Documentation and Storybook only: no package export, behavior, token or style change.

- The twelve adopted data display components (`Card`, `Avatar`, `StatCard`,
  `Progress`, `FilterBar`, `FilterChip`, `TableShell`, `RecordTable`,
  `TableToolbar`, `KeyValueList`, `StagePipeline`, `RawPayloadBox`) now carry, in
  their AI shards and on the portal contract page in all five languages, a summary,
  their purpose, when to use and avoid them, a complete minimal example, their layout
  responsibility and their state examples; the shards' `template.missing` is empty.
- The behavior types cannot show is written out, for example: `RecordTable` and
  `StagePipeline` accept only the ten governance readiness states and render any
  other state as the fail-closed Unknown badge; their state badges fall back to
  `zh-CN` without `locale`; `TableToolbar` filters, toggles and counts nothing until
  the host wires its `data-table-toolbar-*` attributes and shows both collapse
  labels; `TableShell`'s default labels are English and its rows do not stack on
  narrow screens; `FilterChip` and `FilterBar` keep no state; an `Avatar` image that
  fails to load does not fall back to initials.
- `RecordTable` is marked as being only for records with a governance readiness state
  and an owner, with `TableShell` for other data lists.
- Storybook: 33 state stories under `Components/Data display/`, one CSF file per
  component, registered through the family data file.

### Adopted layout and navigation components documented (TCRN-DS-STORY-180)

Documentation and Storybook only: no package export, behavior, token or style change.

- The eight adopted layout and navigation components (`Surface`, `Divider`,
  `SettingsLayout`, `SplitView`, `CollapsibleRegion`, `SegmentedNav`, `Pagination`,
  `BottomTabBar`) now have the formal template in their AI shards and on the portal
  contract page: a five-language summary, purpose, when to use and when not to, the
  behavior the types do not show, layout responsibility, a complete minimal example
  that type-checks under `strict` with `skipLibCheck: false`, and state stories under
  `Components/Layout and navigation/` in Storybook (18 stories).
- `Pagination` states when it renders nothing: when `shown` is at least `total`, or
  when either count is missing. It pages by cursor only, with no page numbers or page
  sizes.
- `SegmentedNav` is described as switching between peer views of a page: navigation
  with `aria-current`, not a value control and not the ARIA tab pattern.
- Other documented behavior includes `SettingsLayout` and `SplitView` stacking at
  their own 720px width, `SplitView` rendering at zero width in a shrink-to-fit
  parent, `CollapsibleRegion` staying mounted and inert while collapsed and rendering
  no toggle, `BottomTabBar` rendering every item as a button when given `onSelect`,
  and the zh-CN fallback of built-in strings in a server render without `locale`.

### The adopted overlay components have usage documentation and state stories (TCRN-DS-STORY-181)

Documentation, AI rule content and Storybook stories; no package export, component
behavior, token or style change.

- The shards of `Menu`, `Popover`, `Tooltip`, `Dialog`, `ConfirmActionDialog` and
  `InlineConfirmBar` carry a summary in the five documentation languages, their
  purpose, when to use and when not to, the behavior their types do not show, their
  layout responsibility, a complete usage example and their state stories
  (`template.missing` is empty). The behavior covers who holds the open state, where
  focus goes when they open and close, what Escape, a press outside and a press on
  the backdrop do, Tab containment, the portal into `document.body` and its z-index,
  and the defaults `open = true` of `ConfirmActionDialog` and `InlineConfirmBar`.
- The component contract page (`/<locale>/api.html`) has a section for each of the
  six, with the usage example, the interactive state examples and the guidance.
  `Menu` and `Popover` without `triggerRef` and `InlineConfirmBar` render in place, so
  their open states are shown open; `Tooltip`, `Dialog` and `ConfirmActionDialog`
  always portal into `document.body`, so their examples open from their trigger.
- Storybook lists 22 state stories under `Components/Overlays/`
  (`components-<name>--<state>`); a story whose example starts closed opens it when it
  loads.
- The shards write down two current limits instead of changing the components: a
  `Menu` or `Popover` anchored with `triggerRef` leaves focus where it was when it
  opens (`initialFocusRef` included), and a `Menu`, `Popover` or `Tooltip` opened
  inside a `Dialog` is painted below it.

### Documented the public site and collectibles adopted family (TCRN-DS-STORY-182)

Documentation and state stories only: no package export, component behavior, token or
style change.

- The ten adopted members of the `public-site-collectibles` family —
  `PublicSiteHeader`, `PublicSiteFooter`, `EditorialArticle`, `EditorialNote`,
  `BrandIcon`, `CollectibleStage`, `RarityBadge`, `TactileCard`, `FoilPack`,
  `CardDeckStack` — now carry the formal template in their family data file: a
  five-locale summary, a prop list, guidance (purpose, when to use and not use, and
  behavior the types do not show), a layout responsibility, a type-checked minimal
  example, and state stories. Their AI shards, portal contract pages and Storybook
  stories fill in accordingly; `PublicSiteHeader` still also requires `assets/brand`.
- Behavior written down includes: `CollectibleStage` pins its subtree to the dark
  theme, stops its canvas loop when no particle is left, and in fullscreen covers the
  viewport without a dialog role, focus handling or Escape; with its `reducedMotion`
  prop or the OS setting its particle, spark, tear-slash, burst and cut-in effects
  do nothing. The `reducedMotion` props and the OS setting differ in what else they
  change (the UR spin, the flip and swipe timing, the reveal sweep), and each member
  states which. `TactileCard`, `FoilPack` and `CardDeckStack` take Enter and Space
  (the deck also the arrow keys, read on `window`) besides pointer, drag or gyroscope
  input; `BrandIcon` is decorative unless named; `EditorialArticle` is an `article`,
  not the page `main`, and breaks long words only in its title and h2 headings;
  `EditorialNote` is an `aside` with no role of its own. Without `tierPillLabel`,
  the pack name of a foil `FoilPack` defaults to a Chinese tier name that does not
  follow the shell or document language, so the example passes `tierPillLabel`.
- On the portal contract page `RarityBadge`'s states keep their content width.
- Each member adds `apps/storybook/src/components/<Name>.stories.tsx`; the
  state-story registration comes from the family data file through the build
  (TCRN-DS-EPIC-058), so no proof-script list changed.

### Adopted examples keep their own width on the portal (TCRN-DS-EPIC-058)

Documentation site only: no package export, behavior, token or style change.

- On the component contracts page each state cell of an adopted component carries
  the component's `layout.sizing` as `data-example-sizing`, and the examples of
  content- and fixed-sized components keep their own width; fill examples still
  stretch to the cell. Before, the `Menu` list and the `Popover` panel, and the rows
  around other content- and fixed-sized examples, stretched to the cell.

### Build files state their build; release records give the release facts (TCRN-DS-STORY-167)

- The AI index (`/ai/index.json`, `/ai/<version>/index.json`),
  `/ai-consumption-contract.json`, `/design-authority.json` and
  `/distribution-manifest.json` no longer carry `publication: "local-candidate-only"`,
  and `/design-authority.json` no longer carries `engineDesignAuthorityBinding`,
  `sourcePublication` or `candidatePublication`. Each carries `buildStatus` instead:
  `scope: "build-time"`, its `meaning`, and `releaseFacts`, the public entries that
  give the published tag, Release and archive SHA-256 (`/llms.txt` and the five
  Getting started pages). `schemaVersion` is unchanged.
- The Owner review status that the builds copy into `/ai-consumption-contract.json`
  and `/design-authority.json` no longer says that the design system is unpublished:
  `proposalState` is `owner-adopted; author source v2 published`,
  `publicationRequest` is `author-source-published` and `adoptedSupport.state` is
  `owner-adopted`.
- `release-manifest.json` gains `recordScope`: its `publication`, `plannedTag`,
  `plannedUrl` and `plannedUrlsReachability` are packing-time values that a Release
  attaches unchanged. The packed `@tcrn/ds-consumer-tools` README and
  `source-manifest.json` no longer call the archive a local unpublished candidate.
- `scripts/release-facts.mjs` writes `docs/releases/<version>/release-facts.json`
  once, after it has checked the Release readback, the downloaded assets, the
  retained packed files and the tag; `v4.2.0` is recorded. `/llms.txt` gives the
  release facts from these records and says whether the build that serves it is a
  published release with the released rules. `docs/releases/README.md` (new) says
  what each file states and how to record a release and refresh the public entry.

### A Getting started page, and an llms.txt for the people and agents who use the design system (TCRN-DS-STORY-169)

Documentation site and public entry only: no package export, behavior, token or style
change.

- The portal has a Getting started page in all five languages
  (`/<locale>/getting-started.html`), reached from the home page and the menu: what
  the packages are, the release facts read from the release records, how to download
  and verify a GitHub Release, keep its AI rules, install with npm or pnpm, run a
  minimal React example that loads `@tcrn/ui-react/styles.css`, and check the project
  with `tcrn-ds-check`. It links `/llms.txt` and `/ai/index.json`, and states that
  these steps need the checker of a release after 4.2.0.
- `/llms.txt` is rewritten for users: what the design system is, release facts,
  packages, install, where to read the rules, the minimal example and the check, with
  the same commands as the page and `docs/releases/install.md`. The decision records
  and source commits it used to carry are in the new `/provenance.txt`.

### Each Release carries its AI rules (TCRN-DS-STORY-171)

- `pack:release-candidate` also writes `tcrn-ds-ai-rules-<version>.tgz`: the
  `ai/<version>/` files of the documentation build it packs from, each under its own
  path with the same bytes. `SHA256SUMS` lists it with the four package archives, so
  the GitHub Release attaches seven files, the release record lists the rules pack,
  and `/llms.txt` and the Getting started pages show its SHA-256. Releases up to
  `v4.2.0` attach no rules pack.
- The Getting started page (five languages), `/llms.txt` and
  `docs/releases/install.md` download the rules pack with the other release files,
  verify it with `SHA256SUMS` and unpack it with
  `tar -xzf "$vendor/tcrn-ds-ai-rules-$version.tgz" -C "$vendor"`, instead of
  fetching each rule from the site. They state that the site serves only the rules of
  its current release, so a project pinned to a version keeps this copy in its vendor
  directory, and that rerunning the download and unpack steps for that version gets
  the same files back from its GitHub Release.
- `docs/releases/README.md` lists the rules pack among the packed files and states
  that a Release attaches the seven files `pack:release-candidate` writes, unchanged.

### The portal opens in the reader's language, and its contract pages are translated (TCRN-DS-STORY-170)

Documentation site only: no package export, behavior, token or style change.

- The portal root (`/`) follows the published language rule: it opens the home page
  of the browser's language (`/en/`, `/ja/`, `/ko/`, `/fr/`; `en-US` and other region
  tags select their language), and stays on the Simplified Chinese home page for
  `zh-*` and for languages the portal does not have, such as `de-DE`. It used to show
  the English home page for every browser language. Without JavaScript the root shows
  the Simplified Chinese home page.
- The "Requirements, use and behavior" details of the 28 formal components are written
  in English, Japanese, Korean and French on those language versions of the component
  contracts page, and of the board stories in Storybook. They were the Chinese source
  text in every language (3,341 Han characters on the English, French and Korean
  contracts page). The AI shards are not translated: their `normativeText` is the
  Simplified Chinese reader text (TCRN-DS-STORY-177).
- The portal's skip link reads "Skip to main content", "跳到主要内容", "本文へスキップ",
  "본문으로 이동" and "Aller au contenu principal", the words of the DS default.

### The checker's tests, the ui-react DOM tests and the release-record tests run in verify (TCRN-DS-STORY-173, TCRN-DS-STORY-167)

- `verify:packages`, and with it the `verify` workflow, now runs the consumer
  contract checker's own tests (`pnpm test:consumer-contract`), the release-record
  tests (`pnpm test:release-facts`) and the `@tcrn/ui-react` DOM tests. The ui-react
  `test` script runs `test:dom` after `test:ssr` against the built `dist`; the root
  `test:dom` still builds first.
- The checker test now expects the 45 adopted-component shards that `4.2.0`
  publishes instead of the 29 from `4.1.0`.

### Release notes and records corrected (TCRN-DS-INIT-018)

Documentation only: no package export, behavior, token or style change.

- This file and `docs/releases/4.2.0/README.md`: the 4.2.0 notes name the Owner visual
  records of the 4.2.0 specimens (the status line said none was recorded), and
  `pattern/batch3-components-and-shell` no longer says that the Collectibles
  extension has no Owner visual record.
- `docs/releases/4.2.0/README.md` gives the full commit
  `69e37265d0f5bfa766cb6f97f85aa3d289fb9abc` of an earlier Owner decision (one digit
  was missing).
- `docs/releases/README.md` states why `v4.0.0` has no release record, and that
  `69e37265` and `ca0c8c19`, which older notes and Owner decisions cite, predate a
  rewrite of the history; `218c9e1c` and `00653c84` have their trees.
- `docs/releases/4.1.0/README.md` records the Owner visual review of the 4.1.0
  specimens (`minutes:4f696ae027c1424439cb7403#D1`); it said only that earlier
  reviews did not cover them.
- `apps/storybook/README.md` lists the Getting started page among the portal pages.
- `.github/workflows/release-candidate.yml` and
  `scripts/independent-install-proof.mjs` name the rules pack among the files that
  `pack:release-candidate` writes (they said four archives).

### Documentation matches the 4.2.0 facts (TCRN-DS-STORY-168)

Documentation only: no package export, behavior, token or style change.

- Root README and its four localized versions: the four packages are distributed
  as GitHub Release archives and `v4.2.0` is published (they said "unpublished
  4.2.0 candidates" and "local and unpublished"), the six registered product marks
  replace the four named ones, the Storybook description covers the extension
  families added in 4.1.0 and 4.2.0, and `@tcrn/ds-consumer-tools` is listed with
  the other packages.
- `@tcrn/ui-copy-state` README: the default and fallback locale is `zh-CN` (it said
  `en`), with the browser-first resolution added in 4.2.0.
- `@tcrn/ui-react` README: six registered product marks (it said five and omitted
  `platform`), the 4.2.0 additions in the approved boundary, and the package is no
  longer described as a local candidate.
- `@tcrn/ui-tokens` README: the Sites v2 source resolves the K1 suffix-contrast
  conflict (it said the conflict remained), the extension tokens are listed, and the
  package is no longer described as a local candidate.
- `docs/consumption/README.md`: the opening no longer calls this source a local
  candidate with an unpublished author source and a v1 pin that keeps seven contrast
  failures; the pinned source is v2 and its contrast proof reports none.
- `docs/adoption/mvp-adoption-boundary.md`: the release and hosted-docs references
  follow the current package version and the production site instead of v1.0.0.
- `docs/consumption/new-session-task.md`: the status line records the earlier
  fresh-session runs and that none has been run against 4.2.0.
- `docs/design/README.md`: the status line no longer says the DS packages, portal,
  Storybook, AI outputs and Vercel delivery remain local candidates; the packages
  are distributed as GitHub Release archives (`v4.2.0` is published) and the portal,
  Storybook and AI outputs are served at `https://design.tcrn-platform.com`.
- `docs/contract/README.md`: the design source is Sites v2 (it said v1 and commit
  `a643d4cf`), K1/K5/C01 are adopted and published in it (it said they were
  unconfirmed and unapplied, that the K1 and K5 conflicts stayed real and that the 06
  night shortcut still failed the 4.5 threshold), and v2 is the baseline (it said v1).
- `apps/storybook/README.md`: both entrypoints present the home page, the eight
  boards, the extension pages that 4.1.0 and 4.2.0 add and the API page, and the
  static entry emits each page once per locale (it said "the same eight published
  source boards" and one board page per locale); the manager admits the story files
  declared in `.storybook/main.ts` (it said only `standards.stories.tsx`).
- This file: the stale "Unreleased candidate: published Sites standard only" block,
  written against Sites v1 and shipped unchanged through the 4.0.0 tag, is replaced
  by a 4.0.0 entry that states what shipped, and the 4.2.0 status line records the
  publication.

## 4.2.0

### ShellThemeMenu preference dropdown, avatar user preferences section, and portaled Dialog backdrop

Status: published as tag `v4.2.0` and GitHub Release `v4.2.0` on 2026-12-05
(commit `614f201e36d739b377928407b1da178dc37d079d`) across `@tcrn/ui-tokens`,
`@tcrn/ui-copy-state`, `@tcrn/ui-react` and the companion
`@tcrn/ds-consumer-tools`. The Owner authorized the release by instruction
(`minutes:610b5adf4a59437e4c2f5e1e#D3`). Owner visual acceptance is recorded for
the `platform` mother mark, `--tcrn-brand-suffix-platform`, `BrandIcon`,
`PublicSiteHeader`, `PublicSiteFooter`, `EditorialArticle`, `EditorialNote`,
`ShellThemeMenu`, the portaled `Dialog` backdrop and the VoxWard tagline update
on 2026-11-26 (`minutes:c6e279c5aa8a46cc4b277c59#D1`), and for the local preview
of the Collectibles & Tactile Foil extension and the approved frontend
components on the `collectibles` page on 2026-12-04
(`minutes:1b194f1da8067db9a42b878a#D1`). That record names the page, not
individual components; no Owner visual record names `Toast`, `Progress`,
`FilterBar`, `FilterChip`, `Pagination` or `BottomTabBar`. See
`docs/releases/4.2.0/README.md`.

- `@tcrn/ui-react`: add `ShellThemeMenu` dropdown selector for shell themes
  (exported from `@tcrn/ui-react` and `@tcrn/ui-react/approved`), add
  `ProductShellProps.themeControl` (`"auto" | "toggle" | "menu"`, defaulting to
  dropdown when more than two themes are enabled or `"menu"` is requested),
  group avatar-menu preferences under the explicit `用户偏好` heading, and
  portal `Dialog` into `document.body > .tcrn-dialog-backdrop` in browser DOM
  environments while keeping SSR static output intact.
- `@tcrn/ui-tokens`, `@tcrn/ui-react/approved`, Storybook & AI contract: add
  `--tcrn-brand-suffix-platform` (WCAG AA across `light`, `dark`, `halloween`),
  register the adopted `platform` (`TCRN Platform`) mother mark across all four
  renditions and five localized taglines, add filled external mark primitive
  `BrandIcon` (`github`), and add public portal & editorial components
  (`PublicSiteHeader`, `PublicSiteFooter`, `EditorialArticle`, `EditorialNote`)
  with dedicated Storybook pages (`brand-platform`, `public-site`) and
  `ai/4.2.0/` contract shards.
- `@tcrn/ui-tokens`, `@tcrn/ui-react/approved`, Storybook & AI contract: add the
  domain-agnostic Collectibles & Tactile Foil extension (81 theme-independent
  tokens for the dark archival reveal stage, 5-tier mineral & metallic foil
  rarity palette `N/R/SR/SSR/UR` with WCAG AA contrast proofs, tactile material
  textures, zero-idle-repaint motion curves, native gyroscope bounds, and strict
  `1:2` card geometry), primitives (`CollectibleStage`, `RarityBadge`,
  `TactileCard`, `FoilPack`, `CardDeckStack`), native `DeviceOrientationEvent`
  controller (`TcrnGyroController`, `createTcrnGyroController`, `useTcrnGyro`),
  interactive Storybook/portal page (`collectibles`), and `ai/4.2.0/` shards.
- `@tcrn/ui-copy-state`, `@tcrn/ui-react/approved` & consumption rules: the
  default language follows the browser with a Simplified Chinese fallback.
  `tcrnDefaultLocale` and `tcrnFallbackLocale` change from `en` to `zh-CN`,
  `useProductShellController` no longer defaults `initialLocale` to `en`, and
  `parseAcceptLanguageHeader`, `resolveBrowserTcrnLocale` and
  `requestPreferences.acceptLanguage` are added. `resolveTcrnLocale` and
  page-declared languages match region and script tags (`en-US` is `en`,
  `zh-Hans` is `zh-CN`). Behavior change: components and `presentCopyState`
  without a locale now speak Simplified Chinese where they spoke English; pass
  `locale="en"` or `initialLocale` to keep English. A server-rendered product
  passes the request's `Accept-Language` as `requestPreferences.acceptLanguage`
  to both the server render and the hydrating client, and `locale` to components
  that carry their own strings, or React reports a hydration mismatch. The global
  and layout consumption rules add multi-page separation and bounded pagination.

## 4.1.0

### Batch 3 component families, VoxWard brand mark, shell extensions, and seasonal Halloween theme (TCRN-DS-INIT-017)

Status: local `4.1.0` minor candidate across `@tcrn/ui-tokens`,
`@tcrn/ui-copy-state`, and `@tcrn/ui-react`. Owner visual review and formal
publication remain separate pending decisions. See `docs/releases/4.1.0/README.md`
and `docs/consumption/patterns/batch3-components-and-shell.md`.

- `@tcrn/ui-tokens`: add `--tcrn-color-warn-bg`, `--tcrn-color-ok-bg`, and
  `--tcrn-brand-suffix-voxward`, plus the opt-in `[data-tcrn-theme="halloween"]`
  seasonal theme stylesheet (`@tcrn/ui-tokens/halloween.css`) with full WCAG AA
  contrast proofs across `light`, `dark`, and `halloween` without altering
  published Site v2 geometry, typography, spacing, radii, icons, or motion.
- Brand & `ProductShell`: register the adopted `voxward` Option C mark across all
  four renditions (`color`, `mono`, `tile-tint`, `tile-deep`) and five localized
  taglines; add right-hand backoffice navigation (`align: "end"` with `1x16`
  divider, equal item gap, `external`, and `disabled` items), optional `topBanner`
  slot beneath the 52 px top strip, and opt-in seasonal theme cycling
  (`seasonalThemes`).
- `@tcrn/ui-react/approved` & `tcrnComponentCss`: promote Feedback (`Badge`,
  `StatusBadge`, `StatusDot`, `InlineAlert`, `EnvironmentBanner`, `StateSurface`,
  `EmptyState`, `ErrorState`), DataDisplay (`Card`, `Avatar`, `StatCard`,
  `TableShell`, `RecordTable`, `TableToolbar`, `KeyValueList`, `StagePipeline`,
  `RawPayloadBox`), Layout (`Surface`, `Divider`, `SettingsLayout`, `SplitView`,
  `CollapsibleRegion`, `SegmentedNav`), and Overlay (`Menu`, `Popover`,
  `Tooltip`, `Dialog`, `ConfirmActionDialog`, `InlineConfirmBar`) families into
  the formal state-pair stylesheet and approved barrel, while retaining existing
  4.0.x deprecated root exports for compatibility.
- Storybook, portal navigation, AI contract, and red-first gates: split the
  product brand catalog into dedicated per-product 3-theme pages (`brand-tms`,
  `brand-einzbern`, `brand-mana-orchestrate`, `brand-design-system`,
  `brand-voxward`) under the `04-brand` guidelines overview; expand portal and
  Manager navigation with `seasonal-halloween`, `feedback-data`,
  `layout-overlays`, and `shell-extended` pages alongside flush embedded shell
  specimen framing; emit `ai/4.1.0/` rule shards; and enforce mutation-proven
  browser/static gates for `Menu`/`Popover` zero document-flow shift and
  `bottom-end` 0 px right-edge alignment, `ProductShell` left/right pin spacing
  and `topBanner` geometry, `voxward` `brandDigest` and zero custom
  outside-package `tcrn-` classes, and 3-theme semantic contrast.

## 4.0.0

### Independent 4.0.0 package and consumer-tool candidate

Retain the three real archives with exact internal dependencies, license notices,
export declarations and an external React installation matrix. Package the unchanged
AI checker and pure observation validator as a separate versioned tool with its
TypeScript runtime dependency. Register the supporting preference validator, keep
the 28 formal families, and reconcile the explicit component-story/AI closure.
These are local candidate changes; integration, visual adoption and publication
remain pending. See docs/releases/4.0.0/README.md.

### Storybook, assets and proof inputs derive only from the published Sites standard

Storybook source, assets, routes, API projections and current proof inputs derive
only from the eight published Sites v2 boards
(`e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`). The default mother mark, the AOS
brand registration and the free-suffix brand fallback are removed: a registered
product key is required, and `tcrnProductMarkIds` lists `tms`, `einzbern`,
`mana-orchestrate` and `design-system`. This overtakes "without `productId` it
renders the mother mark" and "AOS keeps its entry, its accent and the mother mark"
in the entries below. The explicit `@tcrn/ui-react/approved` boundary separates
current documentation from independent engineering exports. Source fonts and the DS
deep-tile favicon replace unmapped assets, and exact output reconciliation prevents
stale HTML/JS/font/API files from surviving incremental builds. K1/K5/C01 were
adopted before the release and are carried by the v2 source.

### One release for two batches: the G+ renewal and the top-band shell (TCRN-DS-INIT-015, TCRN-DS-INIT-016)

Status: candidate on the INIT-016 integration branch. It is not tagged, not
published and not deployed; each of those, like the Owner's visual acceptance
(`docs/dispatch/2026-10-13-tab-shell/owner-acceptance.md`, one section per board of
the visual standard), is a separate Owner decision.

4.0.0 carries two batches as one breaking release: the G+ renewal
(TCRN-DS-INIT-015, the first batch) and the top-band shell (TCRN-DS-INIT-016, the
second batch). The three packages move to 4.0.0 together, and the major version does
not move again for the second batch. `docs/migration-4.0.md` gives every breaking
change a step, by consumer and item by item:

- First batch: the bundled fonts (M1); token names on the G+ contract, with the old
  names as deprecated aliases (M2); the G+ values (M3); the focus ring (M4); the
  removed brand accents (M5); `lucide-react` removed (M6); the icon roster and
  `strokeWidth` (M7); the product logo registry, where `workflow` becomes `einzbern`
  (M8); the suffix colours (M9); the new `Text` props and the link states (M10);
  `Highlight` (M11); `Button size="lg"` and the button family (M12); `ButtonGroup`
  (M13); the inputs (M14); the shell toggles (M15); the deferred prototype roster
  (M19).
- Second batch: `ProductShell` is the top band, without its side rail, collapse and
  drawer props or top bar (M20); the collapsed preference gives way to the pins
  (M21); the tab forms are one Tabs family and the page header's trail is
  `Breadcrumb` (M22); `SideNav` and five other parts of the old shell are deprecated
  (M23); three shell tokens are deprecated (M24); the icon roster has 38 names with
  `pin` (M25); `ProductLockup` takes a first-line rendition (M26); `ProductShell`
  requires `pageHeader` (M27); the TMS suffix is one colour in both themes (M28);
  five shell parts are new (M29).
- Second batch, second round: the navigation and shell families part by part (M30);
  the shell-size tokens and the coarse-pointer token block (M31); reordering the
  pins (M32); the full menu's query and its category descriptions (M33); the paper's
  h1 and the page header's markup (M34); landmark names per shell (M35); smaller
  changes to the shell, its rows and the lockups (M36); when the sign-in intro is
  mounted, the one-screen shell and framing an embedded shell (M37).
- Second batch, third round: the search motion variable and two page-title rules
  that nothing read are removed (M38); `landmarkLabel` names every landmark of a
  shell, and `TocRail` is named by its title (M39); `TocRail`'s title can be an h2
  (M40); `menuShortcut` lets one shell per page take ⌘K (M41); a measured lockup's
  `data-logo` is the mark's id (M42); three more shell tokens, and the shell's icons
  take `Icon`'s sizes (M43); `previewStates` is for documentation and tests only
  (M44); the row labels, the paper's focus ring and the menu's icon boxes (M45);
  changes outside the packages: the documentation site's shell and the contract's
  checked batches (M46).
- Second batch, third round, the AI consumption contract: it describes the top-band
  shell, with `fullMenu`, `topBandNavigation`, the control order, the governed
  preferences, the two proof ids and the oracle's new names, the old ones kept until
  4.1 (M47); three AOS visual-instance variants are retired, one is renamed and the
  fixtures carry `shellState` (M48).
- Second batch, fourth round: the brand button's and the sign-in intro's marks carry
  the mark's id in `data-logo`, as the lockups have since M42 (M49); changes outside
  the packages: an expanded story's title loses its left bar, six documentation
  classes that nothing wrote and four AOS visual-instance copy fields that nothing
  read are removed, and "expanded" in the AOS variant ids is a historical name
  (M50); the deprecation notice skips only build output, so it reads a `build`
  directory under `src` (M51); a shell with `menuShortcut={false}` still shows the
  shortcut hint (M52).
- Second batch, fifth round: the navigation, shell and inputs families list nine
  more root classes, and `roles.json` registers the top band as a C8 toolbar, so the
  block counts and the toolbar sentence at the end of M30 no longer hold (M53).
- Second batch, sixth round: the C8 toolbar exception is explicit (M54); `markText`
  measures capital-top to baseline (M55); the TMS suffix is #2c63c8 in light and
  #7aa0f5 at night with no pending night exemptions (M56); automatic shell mode
  follows its own container, with explicit props taking priority (M57); the brand
  button grows to the full wordmark without truncation or title (M58); cascades open
  left when required by the viewport edge (M59); an unpinned pin stays visible at
  rest under a coarse pointer (M60); and Icon's solid pin exception and the AOS
  example's use of Design System identity are recorded (M61).

Overtaken within this release. The entries below keep the wording they were written
with. The first batch was never published before the second replaced part of it, so
no consumer receives these first-batch statements:

- "Composition one in the product shell" (the 220 and 52 rail, the 52 top bar, the
  16 and 48 lead column, the sheet beside the rail) and its
  `--tcrn-product-shell-sidebar-width` override: the top band and the paper replace
  them, and three of the four tokens that entry added are deprecated ("Three shell
  tokens retired by the top band" below); `--tcrn-radius-paper` stays.
- M28's TMS suffix statement is superseded by M56: #2c63c8 in light and #7aa0f5 at night; the two night pending exemptions are withdrawn.
- The 37-name icon roster: it has 38 names.
- The product shell's side-navigation and mobile-navigation toggles: the shell no
  longer renders them, and the theme toggle sits in the avatar menu.
- In Storybook, composition three's top bar sample, the documentation shell's
  composition-one rail and top bar, and the gate expectations after composition one:
  the samples and every documentation page render the top-band shell, and the gates
  read it (next entry).

### The top-band shell replaces the side rail (TCRN-DS-INIT-016)

Status: candidate on the INIT-016 integration branch, not tagged, published or deployed.

Breaking: `ProductShell`'s props, preferences and rendered output change, and it
requires `pageHeader`; the steps are `docs/migration-4.0.md` M20, M21 and M24 to M29.

**One shell.** `ProductShell` is the top band over the paper (TCRN-DS-MIN-20261013-SHELL
D1). The band is 52px on the canvas colour, with no fill and no rule. It holds the
brand button, 134 by 40 at 12 and 6, with the product's first line and a 20px
disclosure slot; up to six pinned items, 32px high, 8px from the brand button and
from each other, with no dividers, hidden below 1024px; and the top-right cluster:
the product's `headerActions`, the bell and the avatar. The paper sits under the band,
12px from the sides and the bottom, with the 14px paper radius and the s1 shadow, and
the page scrolls inside it. The brand button opens the full menu (`ShellMenu`), 952px
wide and 6px under the button, with a 40px search, three columns of 32px rows, up to
four levels and a bottom bar with the current position and a decorative lockup; at
760px and narrower it is a Sheet with 44px rows and search. A pinned group or
submenu opens a 240px drop-down (`ShellDropdown`) 6px under its pin, whose third and
fourth levels cascade 4px to the right on click. Esc, a pointer outside and a
selection close each layer and return focus to its trigger; ⌘K or Ctrl+K opens the
full menu, with one listener per shell. The avatar menu holds the product switcher,
the theme toggle and the language menu. The side rail, its collapse control, the
mobile drawer toggle and the top bar with its caption and search are gone (M20).

**Pins.** `NavItem` and `NavGroup` take `pinned`, `onPinnedChange` and `pinLabel`, and
with `onPinnedChange` render a 24px pin button; the icon roster adds `pin`, 38 names,
drawn as an outline that the package's CSS fills where a pin is pressed. The shell
preference `collapsed` gives way to `pins`, the ordered pinned ids that a product's
backend keeps per user and per product, with a `localStorage` fallback and no cookie
(M21, M25).

**The page in the paper.** `ProductShell` requires `pageHeader` and renders it as the
paper's first row; the trail defaults to the menu's current position. The new
`--tcrn-layout-content-max-w` (1040px) holds `SettingsLayout` and `DocumentCanvas`
to that width, centred (M27).

**Brand.** `ProductLockup` takes `firstLine` (`rail` or `lockup`), the brand board's
first line with the colour mark (M26). Marks come from the approved product-mark
artwork unchanged; AOS has none in it yet, so an AOS shell has no brand button. The
TMS suffix is #2c63c8 in light and #7aa0f5 at night, using the TMS mark's bright
palette value. R6 D4 ruled the night value and withdrew the two pending exemptions
(M56).

**Sign-in intro.** `ShellIntro` plays once a session after sign-in: a 120ms fade, a
240ms move and a 100ms rise of the paper, within 700ms, on transform and opacity
only, and not at all under reduced motion. The product mounts it (M29).

**Tokens.** Twenty theme-independent tokens are new: sixteen `--tcrn-shell-*` sizes
and four `--tcrn-motion-intro-*` timings (M24).

**Storybook.** The navigation shell category adds `shell-top-band`, `shell-narrow`,
`shell-mobile`, `shell-intro` and `shell-matrix` (the shell board's 66 cells, from a
sixth board in the contract's matrices). The six sample stories keep their ids and
render on the top-band shell, the Actions sample as a roster page. Every
documentation page renders inside the package's `ProductShell`, with its contents
rail in the paper and its column 1040px wide. The storybook map keeps 23 rows. The
sign-in intro does not play on the static pages, which have no client React.

**Gates.** `geometry:measure` runs the shell's eighteen checks
(`scripts/shell-measure-proof.mjs`) on the two shell boards and on the real stories,
and its `shellFrame` check reads the band, the paper and the paper's 14px radius.
`shell:parity`, `doc-shell:proof`, the shell-fidelity guard, `storybook:smoke` and
the internal-alpha browser proof read the documentation pages' top-band shell.

### Three shell tokens retired by the top band (TCRN-DS-INIT-016)

Status: candidate on the INIT-016 integration branch, not tagged, published or deployed.

The top-band shell has no resident sidebar and no top bar of its own (07b board, section
F), so composition one's three ProductShell sizes are retired through the existing
deprecation registry; each still resolves, and `findDeprecatedTokenUsages` reports it:

- `--tcrn-shell-topbar-height` is a deprecated alias of `--tcrn-shell-strip-h`, the top
  band height (both 52px), and is listed in `tcrnDeprecatedTokenAliases`.
- `--tcrn-shell-sidebar-width` (220px) and `--tcrn-shell-sidebar-width-collapsed` (52px)
  are deprecated with no successor: the definitions keep their values so consumers still
  resolve, and `tcrnDeprecatedTokens` lists them with a null replacement.

### The navigation family takes its place; six old shell parts are deprecated (TCRN-DS-INIT-016)

Status: candidate on the INIT-016 integration branch, not tagged, published or deployed.

- One Tabs family: `Tabs`, `ModuleTabs`, `SectionTabs`, `SegmentedNav` and `ViewTabs`
  render `tcrn-tabs` in three variants (panel, nav, segmented) with one selected
  structure, the 6% ink wash and the strong weight. The selection gate refuses a second
  structure for the family (TCRN-DS-SUB-124).
- `PageHeader` renders `Breadcrumb` as its first row: one line, truncating crumbs with
  titles, the board's 11 chevron. `TreeNav` takes the menu row's grammar
  (TCRN-DS-SUB-124).
- Deprecated through 4.0.x and removed in 4.1: `SideNav`, `SideNavCollapseButton`,
  `MobileNavToggle`, `TopBar`, `ProductLauncher` and `ProductSwitcher`. Their rules moved
  from `tcrnComponentCss` to the new `tcrnRetiredComponentCss`; the new roster
  `componentLibraryDeprecatedComponentNames` names them, and `docs/migration-4.0.md` M23
  gives each a step (TCRN-DS-SUB-125).

### The G+ renewal: chassis, bundled fonts, five families, four product marks (TCRN-DS-INIT-015)

Status: candidate on the INIT-015 integration branch. It is not tagged, not
published and not deployed; each of those, like the Owner's visual acceptance, is a
separate Owner decision. The upgrade steps for each consumer are in
`docs/migration-4.0.md`.

Breaking: token names and values, the rendered output of the first five families
and of `ProductShell`, and four public APIs change (the icon roster and
`IconProps`, the product logo registry, `ClipboardCopyButton`, the deferred
prototype roster `componentLibraryDeferredPrototypeNames`), and `lucide-react`
leaves `@tcrn/ui-react`. The three packages move to 4.0.0 together.

**The G+ chassis.** `@tcrn/ui-tokens` takes its G+ values from the design contract
in `docs/design/gplus-2026-10/contract/`, generated into
`src/gplus-tokens.generated.ts`: from `tokens.json` the themed colours and shadows,
the focus ring, radius, control height and padding, icon size, motion, the three
font stacks and the brand suffixes; from `typography.json` the 29 type scale steps
(sizes, line heights, weights, tracking and tabular numerals). The generated file
names `tokens.json`, `marks.json` and `typography.json` in its header, so a change
to any of them rewrites its `contract-sha256` line. Names that predate G+ and have
no contract entry keep a hand-written value (the Japanese, Korean and stamp font
stacks, for example) or stay as aliases. Colour names follow the contract
(`--tcrn-color-bg`, `-panel`, `-ink`, `-ink-2`, `-ink-3`, `-line-ctl`, `-acc`, `-ok`,
`-warn`, `-bad` and the rest), joined by `--tcrn-shadow-s1|s2|s3|edge`,
`--tcrn-focus-ring` and `--tcrn-brand-suffix-<product>`. `tokens.css` holds three
marked blocks: the light theme block on `:root, [data-tcrn-theme="light"]`, a
`:root` theme-independent block, and a `[data-tcrn-theme="dark"]` block declaring
the same names as the light block. Because the light block also answers to
`data-tcrn-theme="light"`, a light container inside a night page takes the light
values again instead of inheriting the night ones; `tcrnGplusThemeSelectors.light`
carries the same list, `parseTokenCssBlocks` reports a selector list in canonical
form, and `compareTokenThemeBlocks` matches lists in any order and spacing. Type,
radius, control height and padding, icon size, shadow and motion move to the G+
scale; line heights carry px units; `--tcrn-type-family-heading` (Source Serif 4) is
new. The type scale rules of `@tcrn/ui-react`
(`src/styles/generated/typography.scale.ts`) are generated from `typography.json`
and refer to the type tokens through `var(--tcrn-type-*)`; the generator stops
when a token's value and its scale entry disagree. Four declarations still carry a
literal because no token exists for them: the inline numeral size 16px, the large
numeral 44px on a 48px line, and the mono text size 11.5px. Whether to add tokens
for them is an open Owner decision. Control outlines use `line-ctl`, at least
3:1 against the page. Fifty earlier names stay defined as deprecated aliases
(`--old: var(--new)`), and
`--tcrn-motion-press-scale` stays defined with no successor, because a G+ press
changes the fill and does not scale. The focus ring is a box-shadow, a 2px gap in
the surface colour and then 2px of accent, with a transparent outline kept for
forced colours. New exports: `compareTokenThemeBlocks`, `parseTokenCssBlocks`,
`createResolvedTokenMap`, `tcrnDeprecatedTokenAliases`, `tcrnDeprecatedTokens`,
`findDeprecatedTokenUsages`, `formatDeprecatedTokenNotices`, `tcrnTokenStylesheet`,
and the contract tables `tcrnGplusThemedTokens`, `tcrnGplusFixedTokens`,
`tcrnGplusBrandTokens` and `tcrnGplusThemeSelectors`; `DesignToken` gains the
optional `scope` and `deprecated` fields. `scripts/token-deprecation-notice.mjs`
lists the old names a source tree still uses and never fails a build; the Storybook
build runs it over its own sources.

**Bundled fonts.** Hanken Grotesk, Source Serif 4, IBM Plex Mono, Noto Sans SC and
Noto Serif SC ship in `@tcrn/ui-tokens` as WOFF2 files copied byte for byte from
pinned `@fontsource` packages (the Chinese faces as the upstream unicode-range
slices that cover product text), with `@tcrn/ui-tokens/fonts.css`,
`fonts/manifest.json`, the five SIL OFL 1.1 licence texts in `licenses/`, and
`FONT-LICENSES.md`. Each of the four family tokens follows its Latin face with a
bundled Chinese face: Noto Sans SC in the UI and mono stacks (mono is
`"IBM Plex Mono","Noto Sans SC",ui-monospace,Menlo,monospace`, so Chinese set in
mono no longer falls to a system face), Noto Serif SC in the serif and heading
stacks; `fonts:proof` is red when a family token loses that fallback.
`tokens.css` imports `fonts.css`; the JS export `tcrnTokenCss`
does not. No font CDN is referenced. This replaces the 2.0.0 position that the
system ships no font software; the 2.0.0 entry below stays as written. The licence
allow-list admits OFL-1.1 for these five packages only, and the packed
`@tcrn/ui-tokens` grows by the font files.

**The first batch: five families on the contract.**

- Typography: `Text` gains `size` (`body`, `reading`, `meta`, `caption`), `tone`
  (`default`, `strong`) and `variant` (`numeral`, `caps`); with no props its markup
  is unchanged. `Heading` levels 1 to 4 and the single-line `Text` variants repeat
  their text in `title`. Heading sizes come from the contract scale, and the clamp
  sizes are gone. `Highlight` marks with `tcrn-highlight__mark` (was
  `tcrn-highlight-mark`) and only adds a background. `tcrn-link` takes the
  contract link rules, and its states go through a pair table like Actions and
  Inputs (live pair `--tcrn-pair-ink`, `--tcrn-pair-underline`,
  `--tcrn-pair-edge`): the link rests in acc with an acc-ul underline, hover
  switches ink and underline to acc-2, and focus draws the focus ring over a
  transparent outline kept for forced colours. `tcrn-link--quiet` is now a
  modifier of `tcrn-link` and has no styles alone: write
  `class="tcrn-link tcrn-link--quiet"` (no bare use exists in this repository).
  The quiet link rests in the current text colour with a transparent underline;
  its hover underline moves from a 0.2em offset in the accent to the 2px link
  offset in acc-2.
- Icon: `Icon` draws 37 names from the contract on a 20-unit grid, the 28 existing
  ones plus `plus`, `minus`, `users`, `bell`, `copy`, `trash`, `calendar`,
  `more-horizontal` and `chevron-up`, with a 1.25 non-scaling stroke at every size.
  `strokeWidth` is removed from `IconProps`, `lucide-react` is removed from
  `@tcrn/ui-react`, and the `.tcrn-icon` base rule now ships in the package.
- Brand: the product marks below.
- Actions: `Button`, `IconButton` and `LinkButton` read a state pair table (fill,
  ink and edge per state). `size="lg"` (40px) joins `sm` and `md`; `loading` sets
  `aria-busy` and shows the loader; the press scale and transforms are gone. The new
  `ButtonGroup` takes a required `ariaLabel` and `variant` `secondary` or `quiet`.
  With a disabled reason, the `Button` title reads "label — reason", the visible
  label first, so a cut label can still be read in full; a button without visible
  text keeps the reason alone, and the reason stays the `aria-describedby`
  description. `ClipboardCopyButton` shows one icon per settled state and no
  longer accepts `loading`. The product shell's theme, side-navigation and
  mobile-navigation toggles follow the Actions pairs; their sizes (36 and 38px)
  are unchanged. The theme toggle shows its sun or moon by its own
  `data-current-theme`: the default and `html[data-tcrn-theme="dark"]` icon
  display rules are gone, so a toggle inside a block-level theme shows the current
  icon instead of neither.
- Inputs: the text controls and the `Select` and `MultiSelect` triggers read one
  pair table with `border: 0` and an inset box-shadow edge; `Checkbox`, `Radio` and
  `Switch` read their own pair tuples, and `Switch` drops the disabled opacity.
  `SearchInput` takes the ink-wash tool form in the top bar and in forms. `Select`
  and `DatePicker` draw their end icon (`chevron-down`, `calendar`) inside a
  wrapper. `.tcrn-field:focus-within` no longer washes the field. Inside the
  product shell, the focus rule leaves buttons, links and these inputs to their own
  ring and gives other elements the G+ ring in place of the 3px outline. A focused
  read-only text field shows the focus ring and keeps its read-only fill and ink
  (the new `rf` state, ordered after `r`; the Inputs board lets read-only cover
  focus, so this differs from the board on purpose). `.tcrn-field--error` no
  longer washes the whole field or recolours its outline, and its error text reads
  `--tcrn-color-bad`; the forced-colours outline stays. The search shortcut text
  is ink-2 (was ink-3) and reaches 4.5:1 on the night wash. The `MultiSelect`
  trigger keeps the `Select` end, 30px of end padding with the caret where the
  `Select` chevron sits, and `.tcrn-multi-select-dropdown` is now a flex
  column (`flex-direction: column`, `align-items: stretch`), so the static
  expanded list sits directly below the trigger at the trigger's width instead
  of beside it; its options declare their own pair, and hover and selection only
  switch it.

**Four product marks.** `TcrnBrandMark` takes `productId` (`tms`, `einzbern`,
`mana-orchestrate`, `design-system`) and `variant` (`color`, `mono`, `tile-tint`,
`tile-deep`) and draws the registered mark inline; without `productId` it renders
the mother mark as before. `tcrnProductMarkSvg`, `tcrnProductMarkIds` and
`tcrnProductMarkVariants` are new, and `ProductLogo`, `ProductLockup` and
`ShellBrandLockup` take `markVariant`. In `tcrnProductLogoRegistry` the `workflow`
entry becomes `einzbern` and `mana-orchestrate` is added. The four marked products
take their name, wordmark face and five-locale tagline from the contract (TMS:
艺人管理系统, Talent Management System; Einzbern: 项目记忆引擎, Project memory
engine; Mana Orchestrate: 项目记忆助手, Project memory assistant; Design System:
设计系统, Design System) and carry the new fields `markId`, `wordmark` and `byline`.
Einzbern and Mana Orchestrate are whole names in the serif with the byline "by
TCRN". The gradient suffix is gone: TCRN is set in ink, and the TMS and Design
System suffixes read `--tcrn-brand-suffix-tms` and
`--tcrn-brand-suffix-design-system`. The TMS suffix is #2c63c8 in light and #7aa0f5 at night; Design System remains
#6577f3 in both themes. R6 D4 ruled the night value and withdrew the two pending
exemptions (M56). The definitions of `--tcrn-brand-accent-tms`,
`--tcrn-brand-accent-workflow`, `--tcrn-brand-accent-design-system-1` to `-4` and
`--tcrn-color-brand-secondary-readable` are removed. AOS keeps its entry, its
accent and the mother mark.

**Composition one in the product shell.** `ProductShell` takes the desktop
geometry of the canvas's composition one (a design-session ruling of 2026-10-11,
open to Owner correction). The sidebar is 220px wide (was 280) and 52px collapsed
(was 92); the shell's top bar is at least 52px high (was 68); the workspace is a
sheet 12px from the shell's top, right and bottom edges, with a 14px radius, the
s1 shadow and the panel fill; the sidebar sits on the shell's canvas colour with
no right border; navigation items and group titles keep a 16px lead column, with
the text starting at 48px. The values come from four new theme-independent
tokens: `--tcrn-shell-sidebar-width` (220px), `--tcrn-shell-sidebar-width-collapsed`
(52px), `--tcrn-shell-topbar-height` (52px) and `--tcrn-radius-paper` (14px).
`--tcrn-product-shell-sidebar-width` stays the shell's local variable and defaults
to the new token, so a consumer can still set its own width on the shell. The lead
column, the collapsed padding and the sheet apply outside the mobile layout only
(`@media not all and (max-width: 760px)`); the mobile block itself is unchanged,
while the canvas-coloured sidebar and the 52px top bar minimum apply at every
width. The standalone `TopBar` keeps its 68px minimum height. The 52px collapsed
rail still holds the 38px collapse toggle.

**Storybook renders only the package.** The docs layer no longer carries component
CSS of its own, and its scaffolding uses the `tcrn-doc-` prefix. Both tracks load
the bundled fonts. Each family has a matrix story and a sample story built from the
contract data (`typography-matrix` through `inputs-sample-members`), and
composition three has a sample story built from public package components only
(`composition-three-sample`, Storybook id `compositions--composition-three`): no
sidebar, a top bar with the navigation, and content centred at most 1040px wide.
Its top bar differs from the board: the standalone `TopBar` is 68px high against
the board's 56, the navigation follows the search because `TopBar` has no
navigation slot, and at 1024px the navigation wraps to four rows.
`docs/design/gplus-2026-10/storybook-map.md` maps every canvas board to its story
and records the differences. The composition-one samples no longer set an inline
sidebar width, and their module no longer exports `gplusSampleSidebarWidth`. The
dense operations and compact tool shell prototypes, which drew their shells with
docs-only classes, are retired from the navigation shell stories together with the
smoke assertions that only guarded them; the component inventory page no longer
lists them, and `componentLibraryDeferredPrototypeNames` drops
`DenseOperationsShellDemo` and `CompactToolShellDemo`, leaving
`KnowledgeBaseShellDemo`. In the navigation shell story the static search results
stay in the page flow and push the heading and first paragraph down instead of
covering them. The documentation shell takes composition one's rail and top bar
(sidebar 220px, 52px collapsed, top bar 52px, the 16px lead column, the canvas
colour), and the knowledge-base sample's standalone `TopBar`, `SideNav`, group
titles and navigation items take the same geometry through four registered docs
exceptions until the Navigation family's batch. Still open in the documentation
shell: the brand lockup keeps its 38px mark with the copy starting at 66px, not
composition one's 48; the pages do not sit on a sheet 12px from the edge; and the
knowledge-base sample's top bar cuts its description to one line with an ellipsis
(the full text stays in the DOM).

**New gates.** `contract:proof` (generated sources, icons, marks and matrices
against the contract), `contract:static` (clauses C2, C5, C6, C7, C8, C11 and C13),
`geometry:measure` (eight DOM measurements on the matrix and sample stories),
`storybook:visual-proof` (rebuilt on the canvas map), `doc:sample-style` and
`fonts:render` join `pnpm verify` after `pnpm build`. `tokens:proof` runs the
rewritten contrast proof (C1 thresholds) and the deprecation-notice test;
`fonts:proof` checks the font digests, stylesheet, licences and coverage;
`doc-shell:proof` counts out-of-package classes in the docs layer;
`brand-asset:proof` holds the eight product-mark files to their registered digests.
`.github/workflows/verify.yml` runs `pnpm verify` on branch pushes and pull
requests; it has not run yet.

**Gate expectations after composition one.** `geometry:measure` adds a
`shellFrame` check on the composition-one samples (the sheet 12px from the shell
edge, the shell top bar 52px), and the geometry proof's brand check reads the
collapsed rail (sidebar 52px, mark 22 by 22, copy not displayed).
`storybook:visual-proof` maps composition three (23 rows) and takes the kind of a
story outside the ten family stories from its registry category. The Storybook
smoke and the AI consumption contract take composition one's values for the
product shell (top bar 52, collapsed rail 52; were 68 and 92), the documentation
shell oracle moves from a 288px sidebar (280 to 360) and a 96px top bar to 220
and 52, and the smoke reads those values from the shell tokens; its focus
comparison skips the outline width and offset when the outline style is `none`.
The contrast proof and the axe check withdraw the two night TMS wordmark
exemptions, which leaves the Design System suffix on panel and bg in the light
theme. The shell-fidelity guard no longer counts the wrapping properties as
placement on the C7 single-line carriers, and its registered docs exceptions
change as listed in `docs/style-scale.md`. The internal-alpha search-overlay check
and reproducibility probe expect six open menus (were eight) now that the shell
prototypes are gone, and its mobile hash-anchor check lets the G+ translucent
header layers through. `shell:parity` expects the sample's collapse toggle 16px
from the rail edge (was the old documentation shell's `clamp(16px, 1.6vw, 24px)`,
23.04px at 1440).

`tcrnComponentCss` is now joined from family segment modules in
`packages/ui-react/src/styles/`; the export and its import path are unchanged.

### The repository root no longer carries an agent entry (TCRN-CROSS-SUB-443)

Documentation and proof wiring only — no package, token, component or rendered
output changes, so nothing a consumer installs moves.

`AGENTS.md` and the one-line `CLAUDE.md` bridge are removed from the repository
root (TCRN-CROSS-MIN-250): agent rules now live only at the platform container
root, and nothing from either file is carried over. The three places that still
depended on them are rebound. The internal-alpha proof's localization policy
binding reads the `## Localization` section of `apps/storybook/README.md`, which
already carries the same seven tokens; the check and its place in
`nonVisualProofOk` are unchanged. Two foundation visual standards drop
`AGENTS.md` from their `sourcePaths`, so the AI consumption contract stops
citing a file that no longer exists; the hosted contract changes only at the
next deployment. The storybook README loses its two pointers to the root
`CLAUDE.md`. The removed file's `TOPOLOGY-CLAIMS` block named a
`doc-topology:proof` command that the current TCRN-AOS tree no longer has; that
stale claim goes with it. The earlier entries below that mention these files
are history and stay as written.

The no-private-input scan skips the root `.ether/` (the Einzbern project store).

### De-productized functional display surface (2026-08-22)

The former `@tcrn/ui-domain` surface has been merged into `@tcrn/ui-react` under
functional names. `AttachmentList`, `MetadataRail`, and `RecordTable` are the
single implementations for their merged behaviors; `RecordInspector` composes
the existing `DetailInspector`, and `StagePipeline` accepts caller-owned
supporting references. The closed relationship vocabulary and the three
product-named CSS partition utilities were removed from the public surface.

This does not overturn `TCRN-TMS-MIN-008`: the earlier extraction protected an
active consumer, while the current repository measurement found no product
consumer and the former example was the only in-repository consumer. That
premise is no longer true, so the package was retired and its exports moved to
core. The batch remains pending Owner acceptance; no publication or adoption is
claimed.

### The agent entry states where this partition's governance truth lives (TCRN-AOS-STORY-136)

Documentation only — no package, token, component or rendered output changes, so
nothing a consumer installs moves.

`CLAUDE.md` and `AGENTS.md` gain a row naming this repository's governance
partition, the host that holds it, and the command that answers the question.
The row exists because the AOS partition's truth moved off the development
machine to a VM, and a reader of this repository had no way to tell whether that
had happened here too. It has not: this partition's chain is still local, and the
row says so with a command rather than a sentence.

The row is not prose. A gate in the consuming repository
(`pnpm doc-topology:proof` in TCRN-AOS) reads every registered platform document
and compares its location claim against the partition roster and the engine's own
answer, so a claim here that stops being true turns that gate red rather than
sitting on the page. That is the whole point: the previous version of this
statement lived only as prose, went stale when the topology changed, and was
then quoted as current fact twice.

## 3.0.0

### The mobile shell has a disposition (TCRN-AOS-STORY-108, TCRN-AOS-INC-025)

Breaking: below the mobile breakpoint the side navigation is closed by default and
opens from a toggle. A consumer upgrading without changing a line will see a
different phone layout, and visual baselines taken at mobile widths will move.

On a 375px phone the consuming work queue put 1,469px of chrome above its first work
item, 684px of it navigation, and no control anywhere could shrink it. That was a
rule outliving its premise rather than an oversight. The mobile block hides the
width-collapse control and is right to — narrowing a rail to 92px inside a full-width
stacked layout is a control that does nothing. What that never said, and was read as
saying for four weeks, is that the navigation cannot be put away at all. Two different
controls; only the first had ever been ruled on. The rule was written when this
system's shell fixture had two destinations, and the consumer reached eleven.

So the fixture went first, to four groups and eleven destinations. **A shell oracle at
a scale no consumer uses cannot fail the way a consumer fails**, and that is the whole
reason 684px of navigation shipped above every page with a green baseline.

`MobileNavToggle` uses `display: none` rather than a transform, so the links leave the
tab order and not merely the screen — measured 0 of 11 reachable when closed, 11 of 11
when open and on desktop. Closed is the CSS default, so a server render emits the
closed nav with no script and no correction afterwards. The state is transient and
deliberately **not** `collapsed`: that one is persisted and serialized into every
product link, so a phone tap must not be able to rewrite a desktop preference. A
consumer that wants the rail open on a phone passes `mobileNavExpanded` — the prop is
controlled, so the toggle then reflects whatever the consumer holds.

Two further mobile layouts changed with it: the utility row puts three controls on one
line instead of a row each (130px to 51px), and the tab and quick-filter families each
become one horizontally scrolling row instead of wrapping to four and three. First work
item: 1,469px to 520px at 375x760, inside the fold for the first time. Desktop and
tablet are unmoved.

### Work rows stack by their own container (TCRN-AOS-INC-028)

Breaking at one band: a shell with a 280px rail viewed between roughly 760px and 780px
now stacks its work rows into a single column where it previously laid out three and
overflowed the page.

The row's three column floors plus gaps need 464px. A 761px viewport minus a 280px rail
leaves the row 441px, and the page overflowed by exactly that difference — 16px at 761,
7px at 770, gone by 780. The mobile block already stacked the row, but keyed to a
viewport number that cannot see the rail, so it could not answer the question for any
consumer whose rail is a different width. A container query answers it for all of them.

### Four capabilities cross into this package (TCRN-AOS-STORY-107)

A governed deliberation settled where the line between this system and a consumer runs.
Four capabilities sat on the consumer's side of it only because the props did not exist
here.

`WorkBoardCard` takes an `href`, rendered as a stretched link over the card rather than
an anchor around it, because a card can also carry relationship chips and an anchor
inside an anchor is not a document. Everything the card's API lets a consumer fill sits
above the stretched surface. Its `owner` became optional: a governed chain record has an
acting writer per event, not a standing owner per item, so requiring one forced the first
consumer to invent a value.

`SearchInput` takes `fill`. `WorkSplitView` decides its own breakpoint with a container
query and takes `detailPopulated` for the one bit only a consumer knows — it had been
reached into through three of its class names, keyed to a viewport width that was only
correct for one shell. Its mounting requirement is stated on the component: give it a
parent with a definite inline size, because a size container contributes no intrinsic
width and a shrink-to-fit parent has nothing to measure.

Quick-filter chips take their natural width on mobile; a fixed 160px basis had let a
no-wrap label needing 213px shrink below its own text.

### A preference reaches the server (TCRN-AOS-STORY-105, TCRN-AOS-INC-017)

The flash on every navigation had a single cause: the preference lived in `localStorage`,
which the server cannot read, so server-rendered HTML always carried the defaults and the
client corrected them after hydration. This repository is where that pattern came from —
`useProductShellController` read `window.localStorage` in its state initializers, and the
AI contract declined to rule on preference transport. **A reference implementation plus a
declined rule is how a consumer inherits a defect without anyone deciding it should.**

The controller now accepts the request's parsed preferences through `requestPreferences`,
and a preference change writes both stores. Neither store contains the other —
`localStorage` alone leaves the server blind, a cookie alone is lost to a privacy setting
that clears cookies but keeps site storage — so the read states which wins. The shell
takes parsed values, not the request's whole `Cookie` header.

Locale was the one preference read through raw. `readStoredTheme` narrows to dark/light
and `readStoredBoolean` to a boolean, but locale went through `readStoredString` and the
stored value reached state unchanged — and that value becomes `<html lang>` and the
dictionary index, from a cookie anyone can write. It now resolves where the store is read
and at the setter too, so no consumer has to remember to.

### The rail is reachable and the seam is measured (TCRN-AOS-INC-026, TCRN-AOS-INC-029)

The sidebar is one viewport tall and sticky, and had nothing to scroll. With navigation
taller than the window its items painted outside their own box and could not be reached
at any page scroll position — the page scrolled, the sticky rail did not. It shows on a
rotated phone, because 812x375 is above the mobile breakpoint and takes the desktop path:
the last three destinations were simply unavailable. The rail gets its own scroll, and
`100dvh` stops `vh` from ignoring the browser chrome that comes and goes on a phone.

Both of those were invisible for the same reason, and that is the third change. The
screenshot matrix asserts no page overflow at 1440, 1024 and 390 — three widths
comfortably inside a posture, none at the seam between two. The accessibility pass ran at
1440 only, which is the one viewport where the mobile code does not run. Two checks now
cover what neither did: one reads four widths across the breakpoint and takes no
screenshots, and one scrolls the rail and asks whether the last item is inside it, at a
landscape viewport, bound to the production-scale oracle and refusing to pass below eleven
destinations. The accessibility pass runs at both desktop and mobile, in both themes, and
every summary records which viewport it came from.

**It found a defect on its first run, from the commit immediately before it.** The
scrolling tab and filter rows introduced above are scroll containers whose items are
static text, so a keyboard user could not scroll them. Both take `tabIndex={0}`, the
treatment `TableShell` already carried. One commit between opening a gate and it catching
something is the plainest measure of what its absence had been costing.

### Selection's own gate could not see two of its copies (TCRN-DS-INC-005)

The selection-grammar proof was added so a fifth copy of the old grammar could not pass
review. Two copies survived it and the gate reported `ok` on both: its selector test was
attribute-selectors-only, and neither survivor was an attribute — a pressed filter chip
(`aria-pressed="true"`) and a modifier class (`--active`). Both still painted brand.
Measured before and after, the gate returned `findings: []` either way, so the thing built
to stop copy five was blind to copy five. Widened to `aria-pressed`, `aria-selected`, and
`--active`/`--selected`; 21 selection rules scanned becomes 24. `[data-active]` stays
deliberately excluded — on the doc theme-transition wash it means "this crossfade is
running", not "this option is chosen".

`demo-styles-sync --check` was a second false green: it compares against the built
`dist/story-demo-styles.js` rather than the edited source, so it reported in sync while
the docs layer still painted brand. It is a real gate carrying an undeclared
prerequisite.

### Two documents that could lie without anything noticing (TCRN-DS-INC-006)

`tcrnComponentCss` is a template literal, so a backtick inside a CSS comment ends it, and
the compiler then reports a syntax error on the comment line rather than on the stylesheet
that just lost most of itself. It happened four times in this window.
`scripts/css-template-integrity-proof.mjs` walks the literal, checks brace depth and
unescaped backticks, and names the truncation directly. Mutation-tested: one injected
backtick takes the stylesheet from 85,975 bytes to 66,766, and the gate says so.

This changelog was the other one. Two releases were cut without moving the `## Unreleased`
heading, so the section a reader is told is unreleased held everything that went out under
2.0.0 and 2.1.0, and neither version had a section of its own. This file was not
unread — the privacy scan walks the whole tree and reads every byte of it — but nothing
compared what it says about releases against the releases themselves, and **a document
can be scanned thoroughly and still lie**. The sections below 3.0.0 are that history,
put back where git says it belongs.
`scripts/changelog-release-sections-proof.mjs` now asks git rather than the document: no
entry may sit under Unreleased if a tag already contains the commit that added it, every
tag from 2.0.0 onward must have a section, and work ahead of the newest tag must be written
down somewhere. Its floor is 2.0.0 and is stated in the script: v1.0.1 through v1.0.5 were
cut before this repository wrote per-version sections at all, and inventing five changelogs
from memory would be a worse defect than the one being fixed.

## 2.1.0

### Selection is one grammar (TCRN-DS-INIT-013)

Selection is ink. A control that has a surface takes ink on that surface; a control
that has a frame promotes that frame to ink. Nothing is added on top of either.

**Two grammars had grown up separately.** Vertical navigation marked selection with
a brand-coloured 3px left axis; the horizontal tab family used a brand-coloured 2px
bottom axis inside a per-item bordered pill. Each was internally consistent, and
together on one page they read as two products. Colour now leaves selection
altogether and stays with actionability and focus, so colour means "you can act on
this" and structure means "this is the state".

**Horizontal tab families are segmented tracks.** The row is one control carrying
one frame; the items inside are frameless. Framing every option and then adding a
second mark to say which was chosen is what made the old pill grammar need a mark
at all. Quick filters, which wrap by design, get no track — the item grammar holds
either way, which is the point of inking the item rather than decorating the box.

**The docs shell was copying the package, not consuming it** — twice, under two
different attribute names, which is why the first sweep found only one of them.
Both now express the package's tokens, so the shell cannot look right by
coincidence while the package moves underneath it.

**A style rule cannot be held by review**, because the next copy looks like correct
code in a diff. `scripts/selection-grammar-proof.mjs` reads every selection rule in
the package stylesheet and both docs layers and fails on an axis, a brand colour,
or a lift. It was mutation-tested against a deliberately reintroduced rail before
being wired into `tokens:proof`.

### SearchableList (TCRN-DS-STORY-088)

The Selection and list patterns page has specified this escalation since it was
written — "large or remote option sets need search, loading, empty, and keyboard
states" — while the package shipped only `Select`, so every product that outgrew
`Select` invented its own menu. The component now exists and owes those four states
by contract. It carries copy for all five locales, takes real callbacks rather than
being another closed surface, and is a group of links and buttons rather than a
listbox: a listbox obliges every child to be an `option`, and an `option` cannot be
a link.

### Storybook fidelity — A-tier repair (TCRN-DS-INIT-003)

The docs surface now shows the language it documents, and its self-checks report
what they actually measured.

**The fidelity checks were mostly claims.** `rejectChecks` carried seven entries of
which six were the literal `false` — assertions wearing the shape of checks, and
they travelled into the AI consumption contract that way. Three are now real scans
of the shell sources (decorative gradients, radius drift, soft-cloud elevation), one
binds to the perceptual signature gate (palette drift), and the three that are
compositional judgements no code here can make are reported as explicitly
**unchecked** rather than asserted false. The contract claims less and means it.

**Turning them on found what they had been covering:** 86 decorative gradient
washes, 21 soft-cloud shadows up to 54px of blur, and 6 radius literals off the
token scale. All are zero now. Functional gradients — progress fill, skeleton
shimmer, tracked-nav indicator — stay, and are named in an allowlist rather than
recognised by accident.

**`.tcrn-theme-preview` was demonstrating a dead theme.** It hardcoded the v1 navy
wash, so the one component whose job is showing the dark theme was showing the
theme v2 replaced. It is token-driven now.

**The stamp finally has a chapter.** Adoption is defined as matching a component's
Storybook chapter, and v2's only new component family had none. Components now
documents the three admitted moments, the stamped header, and the boundary that
keeps the language rare.

**The v1 colour vocabulary is retired** from the locale table — six orphaned keys
removed, two live ones moved to the colour-neutral variants already translated.
The brand mark's description keeps its v1 colour names on purpose: the mark is a
frozen brand asset, changed through brand admission rather than a design-system
revision.

## 2.0.0

### Visual language v2 — direction A+B (TCRN-DS-INIT-001)

Breaking: the visual language is a contract surface, so consumers comparing computed
visual metrics against Storybook will see every colour, several radii, and the whole
motion curve family change. This lands as a major version.

**Palette (WS1).** The iris-blue `#5865d8` and rose `#c96a7e` are gone; the brand teal
is purified to `#17707f` as the single accent of the quiet-instrument base, with an
oxblood `#93332a` reserved for identity moments. Surfaces move from cool blue-greys to
warm-neutral graphite. Status backgrounds drop their pastel fills for low-noise washes.
Every foreground/background pair the system renders is now proven against WCAG AA by
`pnpm tokens:proof`, in both themes.

**Two defects found and fixed while measuring.**
- `packages/ui-tokens/src/tokens.css`, a published export, had drifted from its
  generator: 13 typography tokens were missing from the shipped CSS, including
  `--tcrn-type-weight-strong`, which `@tcrn/ui-react` referenced 16 times. Consumers
  importing the CSS resolved those to nothing.
- `apps/storybook/src/storybook.css` carried a complete hardcoded copy of the v1
  palette, so the docs shell would have kept rendering the old language after the
  package moved — contradicting the claim that compliance means using the same
  Storybook visual instance.
Both artifacts are now generated from `@tcrn/ui-tokens`, and `pnpm tokens:proof` fails
the build if either drifts again.

**Boundaries (WS1).** New `--tcrn-color-border-control` carries the WCAG 1.4.11 3:1
duty for boundaries that identify a control; the lighter structural rules keep drawing
table lines without being held to a threshold meant for controls. Eight control
boundaries moved onto it.

**Stamp language (WS2).** New `Stamp` and `StampRule` components carry the archival
serif, the oxblood ink, and the double rule. They are admitted at three identity
moments only — gate close, ruling, release acceptance — and `pnpm stamp:proof` fails
the build if the language leaks anywhere else. Status chips are now an ink dot plus a
word, squared to the control radius, replacing the pastel pill.

**Motion (WS3).** Built-in easings are replaced by a curve family: strong ease-out
`cubic-bezier(0.23, 1, 0.32, 1)` for entry and exit, strong ease-in-out for on-screen
movement, and the drawer curve for large surfaces. Buttons answer a press with
`scale(0.97)`. Search expand/collapse drops from 320ms to 240ms, under the 300ms
ceiling for UI motion.

**Reduced motion is no longer a kill switch.** The previous behaviour set
`transition: none`, which removed the cue that anything had changed along with the
movement. Positional motion is now removed while opacity and colour transitions
survive, and the proof harness was rewritten to assert both halves — no travel *and* a
surviving comprehension cue — which is a stricter check than the one it replaces.

**Fonts.** `packages/ui-tokens/FONT-LICENSES.md` records the licensing position: the
system names font families and ships no font software. `pnpm fonts:proof` enforces
that no font binary reaches a published artifact and that no proprietary face appears
in a stack advertised as distributable. The SF family is deliberately absent — it is
licensed for Apple platforms only, which is one concrete reason direction C was not
adopted wholesale.

- 2026-07-02: Add foundational visual standards and consumer visual style
  contract coverage from
  `route_tcrn_ds_foundational_visual_standards_contract_ilya_implementation_after_multirole_plan_acceptance_9b983d0_01b4e32_680da66`.
  Affected stories: `foundation-visual-standards` plus
  `ai-consumption-contract` readback surfaces.
  AI contract/readback: `foundationVisualStandards`,
  `foundationVisualStandardCategories`, `productShellVisualOracle`, and
  `consumerVisualStyleContract` are exposed in
  `storybook-static/ai-consumption-contract.json` and aligned into `llms.txt`.
  Proof artifacts: Storybook smoke and internal-alpha browser proof fail closed
  on missing standards, missing consumer contract fields, ProductShell visual
  skin drift, search control geometry drift, private doc-shell clone regression,
  zh-CN shell leaks, no-overclaim drift, and page overflow.
  Boundaries: local Storybook/AI-consumption contract only; no package
  publication, Storybook/docs publication, AOS/TMS product adoption,
  owner/product/release acceptance, live dispatch, external action, or
  initiative completion claim.

- 2026-07-01: Add Storybook governance/readability/traceability updates from
  route
  `route_tcrn_ds_storybook_governance_ilya_implementation_after_plan_reviews_success_a1f19b1a_dded541`.
  Implementation commit: `c24f6e5d779c60486214ea1e07fc737e60796e00`.
  Affected stories: all 40 local contract stories across `Welcome`,
  `Style Guide`, `Foundations`, `Components`, `Patterns`, `Proof`, and
  `Change Log`.
  AI contract digest/readback: `storybook-static/ai-consumption-contract.json`
  includes `contractPayloadDigest`; Storybook smoke verifies it equals the
  stable JSON digest.
  Proof artifacts: `apps/storybook/storybook-static/ai-consumption-contract.json`,
  `apps/storybook/storybook-static/llms.txt`,
  `docs/verification/internal-alpha/browser-proof-summary.json`,
  `docs/verification/internal-alpha/a11y-axe-summary.json`, and
  `docs/verification/internal-alpha/no-overclaim-scan.json`.
  Boundaries: local Storybook governance contract only; no package publication,
  Storybook/docs publication, AOS/TMS product adoption, owner/product/release
  acceptance, live dispatch, external action, or initiative completion claim.

## 1.0.0

- Prepare the accepted public Design System baseline under Apache License 2.0.
- Set the root workspace and public package manifests to version `1.0.0`.
- Declare `Apache-2.0` for `@tcrn/ui-tokens`, `@tcrn/ui-copy-state`, and
  `@tcrn/ui-react`.
- Add prep-only Vercel configuration for the Storybook static documentation
  build target.
- Keep the root workspace and examples private as package workspaces.
- Record historical local release-prep notes where public hosting, GitHub
  Release creation, package registry publication, and public repository
  exposure were deferred to separate routes.
- Record the post-release current state: the GitHub repository is public and
  GitHub Release `v1.0.0` exists for commit
  `57b1c417efe4c011daa538158b347075d122b72b`; npm package publication remains
  unconfirmed/not performed.
- Record the current hosted-docs readback: hosted Storybook documentation is
  reachable at `https://tcrn-design-system-storybook.vercel.app/`, while GitHub
  status checks, Actions runs, deployment records, and hosted-doc readiness
  proof are not claimed for the selected public basis.
- No AOS/TMS product adoption, product acceptance, release readiness, npm
  package publication, or final MVP acceptance is claimed.

## 0.0.0-private

- Initial local private scaffold for tokens, copy-state, React primitives,
  static contract stories, synthetic examples, and route-local proof scripts.
- No package publication, GitHub publication, product adoption, product
  acceptance, or final MVP acceptance.
