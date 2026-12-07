# 4.2.0 local release candidate, published as `v4.2.0`

The three library packages and companion `@tcrn/ds-consumer-tools` are published in
GitHub Release `v4.2.0`; [release-facts.json](release-facts.json) records its tag,
commit and archive SHA-256. The pinned author source remains public Site v2, exact
commit `e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`, published under
`minutes:024a8b72088fac0970916091#D2` with readback under
`minutes:59b6c4ee489ab487482ca51b#D1`.

`4.2.0` extends `4.1.0` without mutating the eight pinned Site v2 boards:

- `@tcrn/ui-react/approved` and `tcrnComponentCss`: adds `ShellThemeMenu`
  dropdown theme selection, `ProductShellProps.themeControl` (`"auto"` /
  `"toggle"` / `"menu"`), an explicit `用户偏好` preferences group inside the
  avatar menu (`ProductShell`), and browser-portaled `.tcrn-dialog-backdrop`
  viewport centering for `Dialog` / `ConfirmActionDialog`.
- `@tcrn/ui-tokens`, `@tcrn/ui-react/approved`, and Storybook: adds
  `--tcrn-brand-suffix-platform`, registers the `platform` (`TCRN Platform`)
  mother mark across all four renditions and five locales, adds `BrandIcon`
  (`github`), and adds `PublicSiteHeader`, `PublicSiteFooter`,
  `EditorialArticle`, and `EditorialNote` with `brand-platform` and
  `public-site` documentation pages and `ai/4.2.0/` contract shards.
- `@tcrn/ui-tokens`, `@tcrn/ui-react/approved`, and Storybook: adds the
  Collectibles & Tactile Foil extension (81 theme-independent stage, 5-tier
  mineral rarity, tactile foil, motion, gyroscope, and `1:2` geometry tokens),
  primitives (`CollectibleStage`, `RarityBadge`, `TactileCard`, `FoilPack`,
  `CardDeckStack`), `TcrnGyroController` / `useTcrnGyro`, the `collectibles`
  documentation specimen page, and `ai/4.2.0/` contract shards.
- `@tcrn/ui-copy-state`, `@tcrn/ui-react/approved`, and consumption rules: the
  default language follows the browser and falls back to Simplified Chinese
  (`tcrnDefaultLocale` and `tcrnFallbackLocale` are `zh-CN`; region and script
  tags such as `en-US` match their language), with `parseAcceptLanguageHeader`,
  `resolveBrowserTcrnLocale` and `requestPreferences.acceptLanguage`. Consumers
  that relied on the English default pass `locale="en"` or `initialLocale`;
  server-rendered products pass `Accept-Language` to both the server render and
  the hydrating client. The global and layout rules add multi-page separation and
  bounded pagination.
- All `4.1.0` Batch 3 component families, VoxWard brand mark, right-hand
  backoffice navigation group, `topBanner`, and seasonal Halloween tokens remain
  present.

Prior Owner visual decisions (`minutes:b34cc50d61d03ab4bb4e2b40#D1` at
`ca0c8c199cb394377f1b6328244d0c8d7efe8d8e` and `minutes:024a8b72088fac0970916091#D1`
at `69e37265d0f5bfa766cb6f97f85aa3d289fb9abc`) remain scoped to their recorded
commits and do not cover the new `4.2.0` visual specimens. For those, Owner visual
acceptance is recorded for the `platform` mother mark, `--tcrn-brand-suffix-platform`,
`BrandIcon`, `PublicSiteHeader`, `PublicSiteFooter`, `EditorialArticle`,
`EditorialNote`, `ShellThemeMenu`, the portaled `Dialog` backdrop and the VoxWard
tagline update on 2026-11-26 (`minutes:c6e279c5aa8a46cc4b277c59#D1`), and for the
local preview of the Collectibles & Tactile Foil extension and the approved frontend
components on the `collectibles` page on 2026-12-04
(`minutes:1b194f1da8067db9a42b878a#D1`). That record names the page, not individual
components; no Owner visual record names `Toast`, `Progress`, `FilterBar`,
`FilterChip`, `Pagination` or `BottomTabBar`. The release was authorized by Owner
instruction (`minutes:610b5adf4a59437e4c2f5e1e#D3`).

## Build, verify, and pack

Run from the repository root with pnpm `10.12.1` on Node 22+:

```sh
node scripts/with-build-trash.mjs pnpm verify
pnpm public-docs:vercel-build
pnpm pack:release-candidate --destination <new-absolute-directory>
```

Keep that directory. After the authorized Release is published and read back, record it
and refresh the public entry as described in
[Releases](../README.md#record-a-release-and-refresh-the-public-entry).

Consumer installation and rollback follow the same verified archive and
`ai/4.2.0/index.json` lock workflow documented in
[4.0.0 release procedure](../4.0.0/README.md), substituting `4.2.0` for the
archive filenames and versioned `ai/4.2.0/` directory.

The `4.2.0` `tcrn-ds-check` accepts only exact `4.2.0` declarations. Releases after
`4.2.0` also accept archives that npm or pnpm installs as `file:` dependencies and
check them against the release manifest, as
[Install from a GitHub Release](../install.md) describes.
