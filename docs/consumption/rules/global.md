# Required consumer rules

Resolve the versioned AI index before implementation. Pin the exact package
versions, standard identity and index source digest in the consumer declaration.
Read `global` and the transitive `required` dependencies of the components and
patterns used by this task. `optional` links are further reading. A complete JSON
is a compatibility entry, not a requirement to read the entire library per task.

Import visual components from `@tcrn/ui-react/approved`. The 28 formal entries are
an explicit catalogue. Engineering exports at the package root do not grant a
published design contract. Use the action family for actions, links for navigation,
Select for a closed single value, MultiSelect for a collection, SuggestInput for
an open value, and the shell family for menus, pins and dropdowns. Native semantic
HTML remains appropriate for business text, labels, headings and table cells.
Render a data list with the data display family: `DataGrid` when readers sort it by
a column or move through it cell by cell, `TableShell` for read-only lists and rows
selected for a bulk action, and `RecordTable` only for records with a governance
readiness state and an owner (`pattern/batch3-components-and-shell`).

A component is published for use when the AI index has its shard. These approved
exports have no shard of their own. `PageHeader`, `ProductShellSearch`,
`ShellBrandLockup`, `ShellLocaleMenu`, `ShellThemeMenu`, `ShellThemeToggle`,
`SkipLink` and `TcrnBrandMark` are parts that published components render: use
them through `ProductShell` (`pageHeader`, `searchProvider`, its locale and theme
controls and `skipLinkLabel`), `ShellMenu`, `ShellDropdown`, `PublicSiteHeader`,
`ProductLogo` and `ProductLockup`. The normal checker reports importing or
rendering any of these exports as `UNPUBLISHED_COMPONENT_FAMILY`.

The pinned boards quote Site v2 as published and also name components that are not
approved exports. The `Field` that board 06 leaves to a later batch is approved now:
it gives one control its label, help and error (`component/Field`), and the form
column, `FormColumn` or the project's own, sets its width. Instead of the `NavItem`
component (the approved `NavItem` type only describes `SegmentedNav` items), use
`LinkButton`, `SegmentedNav` or the shell navigation; instead of `SettingChoice`,
use `Select`, or `RadioGroup` for two values whose labels fit. `TocRail` has no
published counterpart: the page provides its own contents list. `Stepper`, which
the inputs board names as the process-position indicator, is published: it shows a
position in a linear process, and numbers use `NumberInput`. A formal shard's
`normativeText` is the reader text of its board line that the portal shows, with
these references replaced or removed; its `source` gives the exact pinned line.

Use registered `--tcrn-*` tokens and published component variants. Do not redefine
these tokens, add bare colors, override a component's paint or typography, or
invent a parallel family. Product-owned CSS variables may carry business geometry;
they do not replace design tokens. Icons and product marks come from the published
rosters. Load package CSS and vendored fonts and retain their licenses. A CSS
variable or class scanner cannot establish contrast, clipping, keyboard or focus
behavior: run the applicable browser checks as well.

Read the required `pattern/component-layout` rule and each component shard’s layout responsibility. Actions follow content width with token insets; fields fill their containers, while icons and unlabelled icon actions remain fixed squares. Parent grid/flex layout must preserve those differences. Before generating a fill field, inspect the target project: reuse its existing form-column token, layout rule or container component and record it in `fieldColumns`; when it has none, put the fields in `FormColumn`. Read `pattern/component-layout` for the source binding. Do not invent another width or a numeric product default. Run the normal browser layout check for the rendered action and fill-field geometry; a source/identity check is not that measurement.

Supply visible labels, accessible names and disabled reasons where the API requires
them. Preserve native form values, controlled state and required/error feedback.
Supply the selected complete product locale definition for a product with different
locale identifiers; no partial fallback represents a sixth built-in DS language.

Default language resolution must read the user's browser language first
(`navigator.languages` / `navigator.language` on the client, or `Accept-Language` on
the server) after any explicit route parameter or saved user preference. If the
browser language is not in the product's supported locale list, default to Simplified
Chinese (`zh-CN`, or the product's Simplified Chinese `ProductShellLocaleDefinition`
entry when using custom locale identifiers). Use `resolveBrowserTcrnLocale`,
`parseAcceptLanguageHeader`, or `useProductShellController` (with
`requestPreferences.acceptLanguage` for server rendering and without a hardcoded
English `initialLocale` fallback) so unsupported locales never default to English.
A region or script tag is its language (`en-US` is `en`). Server rendering has
no document: pass `locale` to components that carry their own strings, and pass the
request's `Accept-Language` as `requestPreferences.acceptLanguage` to both the
server render and the hydrating client.

Separate distinct top-level functional modules into dedicated pages or switched views
rather than stacking unrelated domains onto a single monolithic page. Navigate
between pages or top-level views with published DS navigation primitives
(`ProductShell`, `PublicSiteHeader`, `SegmentedNav`, or `BottomTabBar`), and switch
panels within one page with `Tabs`: it does not change the page and is not for
navigating between pages; its shard sets out how it differs from `SegmentedNav`.
Paginate long tables, galleries, catalogs, rosters, and feeds with bounded page
sizes. A list whose total is known uses `NumberedPagination`: page numbers,
previous/next and the page-size choice, where a new page size returns to page 1.
A cursor-paged list or feed uses `Pagination`, a link cursor with `shown/total`.
Compose page controls from DS `Button` / `Select` only where neither fits, such as
a gallery's Load more. Reset to page 1 in the same update whenever search or
filter criteria change: neither component knows them. See
`pattern/component-layout` for page separation, pagination, and paired-card geometry
responsibilities.

For an authenticated shell, use ProductShell with the actual ShellMenu, ShellPins
and ShellDropdown. Connect pin/unpin and reorder callbacks. Load ordered preferences
before mounting; remount on user, tenant or product changes. The product backend
must derive the authenticated user and tenant, scope the product, serialize writes,
report failures and read back the stored order. A void callback acknowledges no
network operation. Anonymous localStorage is not account synchronization. Follow
the required shell preference pattern when any shell component is used.

The pinned published Site v2 is the normative visual source. Its K1/K5/C01
amendments are public at exact author commit
`e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`, under
`minutes:024a8b72088fac0970916091#D2` and publication readback
`minutes:59b6c4ee489ab487482ca51b#D1`. Form and shell shortcut text use ink-2;
placeholder ink-2 and icon ink-3 remain separate roles. Suffix text colors are
bound to each published theme rather than to the SVG palette. The 240px dropdown
keeps natural trigger widths; the 3–4 ratio describes only the Chinese example.
Keep text ≥4.5, icon/edge ≥3, the 28 formal entries and five built-in locales.

The customer table/cards, pagination, five business states, confirmation and
explicit product Traditional Chinese shell copy are adopted under
`minutes:6f3e0a9a1e07e3980867d82e#D2`. Their support contracts are
`pattern/customer-list-boundary` and `pattern/product-locales`. Whether a package
version is published is stated by its Git tag and GitHub Release (`SHA256SUMS`),
which the public `/llms.txt` records, not by this rule; the `buildStatus` of a
build's own index and manifests describes only that build. Author source publication
does not establish producer delivery, actual TMS use or final independent acceptance.

Invalidate the local rule cache when any package version, standard identity,
source digest, shard digest or required dependency differs. Missing, malformed or
unreadable data fails closed. Refresh index and its required closure atomically
from the same build, then rerun the normal consumer check. A digest checks
consistency, not publisher authentication; pin a trusted producer artifact.
