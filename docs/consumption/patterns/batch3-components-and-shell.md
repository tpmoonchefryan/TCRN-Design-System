# Batch 3 Components, VoxWard Mark, and Extended Shell Pattern (`4.3.0`)

Status: published. The families, semantic surface tokens, VoxWard mark and shell extensions of `4.1.0` passed Owner visual review on 2026-11-24 (`minutes:4f696ae027c1424439cb7403#D1`) and shipped in `v4.1.0`. In `4.2.0`, the TCRN Platform mark, `BrandIcon`, the public site and editorial components and `ShellThemeMenu` passed Owner visual review on 2026-11-26 (`minutes:c6e279c5aa8a46cc4b277c59#D1`), and so did the local preview of the collectibles extension and the approved frontend components on the `collectibles` page on 2026-12-04 (`minutes:1b194f1da8067db9a42b878a#D1`). That record names the page, not individual components. The `4.3.0` implementations still await Owner visual review for the expanded icon roster; `Stack`, `Inline`, `Grid`, `SidebarLayout`, `DataGrid`, `NumberedPagination`, `Tabs`, `Stepper`, `Skeleton`, `DetailDrawer`, `ActionDrawer`, the updated `InlineAlert`, `Toast`, `Progress`, `FilterBar`, `FilterChip`, `Pagination` and `BottomTabBar`. `v4.2.0` shipped on Owner instruction (`minutes:610b5adf4a59437e4c2f5e1e#D3`). `DataGrid`, `NumberedPagination`, `Tabs`, `Stepper` and `Skeleton` join their adopted families in `4.3.0` from drafts that passed Owner review on 2026-12-08 (`minutes:335068597a3de2efd84b29ba#D1`); that review covers the drafts, not the implementations.

This pattern records the cross-product component families, adopted `voxward` product mark, semantic surface tokens, and `ProductShell` extensions promoted into `@tcrn/ui-tokens` and `@tcrn/ui-react/approved` in `4.1.0` and `4.2.0`. The pinned Site v2 boards (`01` through `07b`), their 28 normative API entries, and the five built-in documentation locales remain unchanged.

## Reading This Pattern

Every adopted component shard requires this pattern, and this pattern requires only `tokens/core`. Read the family sections your task uses. The shell, brand and icon material below is optional reading: `pattern/shell-preferences` and `tokens/shell` for the `ProductShell` extensions, `assets/brand` for product marks, and `assets/icons` for the icon roster. A formal shell, brand or icon component requires them through its own family.

## Adopted Component Families on `@tcrn/ui-react/approved`

Import all adopted components exclusively from `@tcrn/ui-react/approved`, and load the component styles once: `@tcrn/ui-react/styles.css`, or the `tcrnComponentCss` string where CSS imports are not processed (see `pattern/component-layout`). Each family has one data file under `apps/storybook/src/families/` that declares its members' rule dependencies and template fields. A component shard names that file as `familySource`; its `template.missing` lists the fields the family has not documented yet. Until a field is documented, use the shard's `types`, `implementationSource` and `specimenSource`.

- **Inputs and selection** (`inputs`): `Field`, `FormColumn`, `FileUpload`, `DateRangePicker`, and `TimeInput`, beside the formal input components of the same family. Give a control its visible label, help and error with `Field`; put fields in the project's own form column, or in `FormColumn` when the project has none (`pattern/component-layout`). `FileUpload` validates selections and displays product-supplied upload states; the product owns the network upload and retry. `DateRangePicker` and `TimeInput` keep native browser date and time controls.
- **Feedback** (`feedback`): `Badge`, `StatusBadge`, `StatusDot`, `InlineAlert`, `EnvironmentBanner`, `StateSurface`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast`, and `ToastRegion` with its queue (`useToastQueue`).
- **Data display** (`data-display`): `Card`, `Avatar`, `StatCard`, `Progress`, `Stepper`, `FilterBar`, `FilterChip`, `TableShell`, `DataGrid`, `RecordTable`, `TableToolbar`, `KeyValueList`, `StagePipeline`, `RawPayloadBox`. Choose the data list component by what readers do with the list:
  - `DataGrid` when readers sort by a column, or read and compare values cell by cell with the arrow keys. The whole grid is one Tab stop; it scrolls sideways inside its own frame with the first column fixed.
  - `TableShell` for read-only record lists and lists whose rows people select for a bulk action.
  - `RecordTable` only for records that carry a governance readiness state and an owner.
  - None of the three turns into cards on a narrow screen. A list that must become cards renders its own cards from the same rows beside a `TableShell` table, as `pattern/customer-list-boundary` prescribes for the customer ledger.
- **Layout and navigation** (`layout-navigation`): `Stack`, `Inline`, `Grid`, `SidebarLayout`, `Surface`, `Divider`, `SettingsLayout`, `SplitView`, `CollapsibleRegion`, `SegmentedNav`, `Tabs`, `Pagination`, `NumberedPagination`, `BottomTabBar`.
  - `Stack`, `Inline`, `Grid` and `SidebarLayout` arrange content within their own frames and use the registered responsive tokens.
  - `Tabs` switches panels within the current page; `SegmentedNav` switches a compact view or filter, not pages.
  - Page a data list with a known total using `NumberedPagination`, below the `DataGrid` or `TableShell` it pages. It provides page numbers, previous and next controls, and a page-size choice that returns to page 1. `Pagination` is for lists without page numbers. Neither knows the product filters, so the product resets page 1 when they change.
- **Overlays** (`overlays`): `Menu`, `Popover`, `Tooltip`, `DetailDrawer`, `ActionDrawer`, `Dialog` (supporting `surface="panel" | "stage"`, `size="sm" | "md" | "lg"`, `subtitle`, and `closeLabel`), `ConfirmActionDialog`, `InlineConfirmBar`.
- **Public site and collectibles** (`public-site-collectibles`):
  - Public site and editorial: `PublicSiteHeader`, `PublicSiteFooter`, `EditorialArticle`, `EditorialNote`, `BrandIcon` (`github`, separate from the closed `Icon` stroke roster). `PublicSiteHeader` takes a registered `productId` and also requires `assets/brand`.
  - Collectibles and tactile foil: `CollectibleStage`, `RarityBadge`, `TactileCard`, `FoilPack`, `CardDeckStack`, plus `TcrnGyroController` / `createTcrnGyroController` / `useTcrnGyro` (81 theme-independent dark reveal stage, 5-tier mineral rarity, metallic foil texture, zero-idle-repaint motion, gyroscope ceiling, and strict 1:2 card geometry tokens).

## Geometry and Styling Rules

- **Zero consumer `tcrn-*` overrides**: never author custom `.tcrn-*` selectors or inline `style` overrides on Design System components; compose layout via `Surface`, `Card`, `SettingsLayout`, `SplitView`, `FormColumn`, and host container rules.
- **Floating overlays (`Menu`, `Popover`)**: portal to `document.body` (`position: fixed`), causing `0px` vertical shift on following document-flow content when opened or closed, and aligning `placement="bottom-end"` right edges within `< 1px` of the trigger right edge.

## Adopted Token and Brand Additions

The token values are in `tokens/core`; the registered product marks are in the optional `assets/brand`.

- **Semantic alert and badge surfaces (`@tcrn/ui-tokens`)**:
  - `--tcrn-color-warn-bg`: `rgba(138,90,8,.08)` (`light`), `rgba(217,171,82,.10)` (`dark`), `rgba(235,181,82,.11)` (`halloween`), maintaining `>= 4.5:1` nominal text contrast for `--tcrn-color-warn` across `bg`, `panel`, and `panel-2`.
  - `--tcrn-color-ok-bg`: `rgba(47,107,58,.08)` (`light`), `rgba(111,207,151,.10)` (`dark`), `rgba(109,214,156,.11)` (`halloween`), maintaining `>= 4.5:1` nominal text contrast for `--tcrn-color-ok` across `bg`, `panel`, and `panel-2`.
  - `--tcrn-brand-suffix-voxward`: `#0b6b65` (`light`), `#3fc7b7` (`dark`), `#f58a33` (`halloween`), maintaining `>= 4.5:1` nominal contrast across `bg`, `panel`, and `hover`.
  - `--tcrn-brand-suffix-platform`: `#0b6b65` (`light`), `#3fc7b7` (`dark`), `#f58a33` (`halloween`), maintaining `>= 4.5:1` nominal contrast across `bg`, `panel`, and `hover`.
- **VoxWard brand mark (`productId="voxward"`)**:
  - Registered in `tcrnAdoptedProductMarks` and `tcrnProductMarkIds` alongside the four Site v2 marks (`tms`, `einzbern`, `mana-orchestrate`, `design-system`) across all four renditions (`color`, `mono`, `tile-tint`, `tile-deep`) and five localized taglines (`zh-CN`, `en`, `ja`, `ko`, `fr`).
- **TCRN Platform mother mark (`productId="platform"`)**:
  - Registered in `tcrnAdoptedProductMarks` and `tcrnProductMarkIds` across all four renditions (`color`, `mono`, `tile-tint`, `tile-deep`) and five localized taglines (`zh-CN`, `en`, `ja`, `ko`, `fr`); Owner visual acceptance `minutes:c6e279c5aa8a46cc4b277c59#D1`.

## Extended `ProductShell` Capabilities

These extend the formal shell family, whose components already require `pattern/shell-preferences`. Read this section when a task uses one of the extensions.

- **Right-hand backoffice navigation group (`align: "end"`)**:
  - `ProductShellNavGroup`, `ProductShellNavItem`, and `ShellPinItem` support `align: "end"` (as well as `rightNavGroups` / `rightNavItems` / `rightPinnedIds`) for secondary/backoffice items anchored before the right utility cluster, separated by a `1x16` vertical divider (`--tcrn-color-line-2`) with equal internal item spacing matching the primary pin group.
  - Navigation items support `external: true` (rendering a trailing external-link glyph with safe `rel="noopener noreferrer"` semantics) and `disabled: true` (`aria-disabled="true"`, non-activating).
- **Optional `topBanner` slot**:
  - Renders immediately beneath the 52 px top strip aligned to the 12 px (`--tcrn-space-3`) horizontal paper edges. When omitted, zero extra vertical space is reserved.
- **Opt-in seasonal theme cycling (`seasonalThemes={["halloween"]}`)**:
  - Keeps default `"light" | "dark"` toggling unchanged unless `seasonalThemes` or `availableThemes` is explicitly provided on `ProductShell` or `useProductShellController`.
