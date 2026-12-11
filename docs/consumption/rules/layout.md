# Component and parent layout responsibilities

This producer rule records the Owner's content-width requirement from
`minutes:8631ab5a9252dbab2db84fda#D2`. It adds executable consumption guidance;
it changes neither the pinned Site v2 identity nor any formal token value.

Button, LinkButton, ClipboardCopyButton and ButtonGroup use content width. Text,
icons, existing token gaps and the two token insets determine the width. A parent
must not implicitly stretch these actions through grid/flex alignment, nor impose
a width, inline-size, min-width or min-inline-size on them. Use a grid with
`justify-items: start` for action-only examples, or align just action children in
a mixed field grid. Do not apply that rule to every component: fields fill their
assigned containers, icons and unlabelled IconButton retain token-defined squares.
A labelled IconButton follows content. ButtonGroup encloses its members and joins
in both secondary and quiet variants; it is not a full-width field container.

The shared `component-layout.ts` metadata in each component shard defines that
component's content/fill/fixed/mixed responsibility and implementation owner.
The parent provides available width and a usable narrow layout. Action text
ellipsizes at its available width; never shrink type, padding or icon tokens to
force a fit. On narrow ButtonGroup rows the members shrink and ellipsize inside
the joined frame. Preserve title/accessibility text. A field's value does not
decide its width; the native select/date/suggestion UI still needs browser testing.

An action example is:

```tsx
import { Button, ButtonGroup } from "@tcrn/ui-react/approved";
import "@tcrn/ui-tokens/tokens.css";
import "@tcrn/ui-tokens/fonts.css";
import "@tcrn/ui-react/styles.css";

export function Actions() {
  return <div style={{ display: "grid", justifyItems: "start", gap: "var(--tcrn-space-2)" }}>
    <Button>Save changes</Button>
    <ButtonGroup ariaLabel="Status">
      <Button>All</Button><Button>Signed</Button><Button>Trial</Button>
    </ButtonGroup>
  </div>;
}
```

Load the component styles once per document, in one of two ways. Where the build
processes CSS imports, as it must for the token and font files above, import the
static file `@tcrn/ui-react/styles.css` once at the application entry: it holds the
same bytes as `tcrnComponentCss`, and the browser fetches and caches it once instead
of each page inlining the string. Where CSS imports are not processed (HTML rendered
to a string without a CSS pipeline, a shadow root, or a single module that must carry
its own styles, as the generated usage examples in the component shards do), inline
the string instead: `<style>{tcrnComponentCss}</style>`, with `tcrnTokenCss` from
`@tcrn/ui-tokens` for the tokens. Do not load both.

The normal static check rejects explicit DS style overrides and direct literal
stretch layouts with action children when no explicit start alignment is present.
It does not resolve the CSS cascade, computed classes, external styles, spreads
or indirect parent components. A static pass therefore requires the consumer's
browser layout check. Use the installed `tcrn-ds-check --layout-url <running-page>`
with the usual project/index/declaration arguments. This launches real Chromium,
waits for fonts and measures the supplied page. The URL must expose the actual
consumer; it is not a caller-written evidence JSON.

Check short and long labels, with/without icons, sm/md/lg, both ButtonGroup
variants, five built-in languages, desktop/narrow parents and light/dark themes.
The browser check compares actual label/icon widths and token padding against
the action box, enforces token height/insets, squares, parent bounds and group
frame/member enclosure. Preserve the raw measurements and process exit. These
measurements do not establish keyboard behavior, production identity, publication,
Owner visual acceptance or future model compliance.

## Fill fields sit in a form column

Input, Textarea, SearchInput, SuggestInput, Select, MultiSelect, NumberInput,
DatePicker, DateRangePicker, TimeInput and FileUpload fill their assigned **form column**, not the viewport. Before generating
any of these fields, inspect the target project:

1. **The project has a form-column rule** (a token, a layout rule or a container
   component): keep using it. Put the fields in that column and record the class
   it uses and the source file in the consumer declaration's `fieldColumns`.
2. **The project has none**: put the fields in `FormColumn` from
   `@tcrn/ui-react/approved` (`component/FormColumn`). It fills its parent up to
   `--tcrn-form-column-max-w` (28rem), stacks the fields with `space-4` and takes
   the form's actions in its `actions` slot. It needs no `fieldColumns` entry.

Neither case waits for a decision. Do not invent another width, substitute a
generic numeric product rule, redefine `--tcrn-form-column-max-w` or treat an
unconstrained viewport root as a column. Give each field its visible label, help
and error with `Field` (`component/Field`), which associates them for screen readers.

The generated field usage module renders its field in `FormColumn`. For a project
column, replace `FormColumn` with an element carrying that column's literal class
in the final consumer module. A host container component may own the same rule;
inspect its implementation and verify its actual rendered column. Dynamic classes,
grid tracks and indirect container components remain outside the literal static
proof and need the host's browser verification. A declaration is a trace to source,
not proof of host approval.

The normal checker reads a binding such as this (names are illustrative and must
come from the actual target project):

```json
{ "fieldColumns": [{ "className": "customer-form-column", "source": "src/layout.css" }] }
```

The bound source must be in `sourceRoots`. The supported static path finds that
literal class with a bounded `max-inline-size` or `max-width` rule in the selected
host CSS, and requires the field to be inside it. That rule may use the host's own
token. A field inside an explicit `FormColumn` element imported from
`@tcrn/ui-react/approved` passes the same static check. A field in neither reports
`HOST_FIELD_COLUMN_MISSING`, whose text names both ways. Static matching does not
resolve values or the cascade; `--layout-url` measures both desktop and narrow
layouts with the real checker. It verifies control = control-wrapper = assigned
column, a resolved column bound, and no parent/viewport overflow. Preserve raw
geometry, including the canvas width.

Storybook places its formal field examples in a documentation column of the same
28rem, labelled beside each example. That column is the documentation's own class,
not one to copy: a consumer uses the project's column or `FormColumn`. The source
metadata, generated usage/host requirements and real static/browser checkers are
hashed in the same AI dependency closure.

## Multi-page structure and collection pagination

DS-constrained frontends must not cram unrelated functional sections or unbounded
datasets onto a single vertical page.

- **Dedicated routes or views per top-level domain**: Keep landing/overview,
  detail or workflow views, searchable catalogs/rosters, community/activity
  boards, and settings on separate routes or switched views navigated through
  `ProductShell`, `PublicSiteHeader`, `SegmentedNav`, or `BottomTabBar`.
  Switch panels inside one page with `Tabs`, which changes neither the page nor
  the route; a tab strip wider than its parent scrolls inside its own box.
  An overview route may link to sibling pages with concise entry cards, but must
  not embed full sibling pages inline beneath it.
- **Paginate long collections**: Tables, card grids, rosters, and feeds whose item
  count can grow beyond one compact screen must be paginated with an explicit
  bounded page size and a visible page status. With a known total use
  `NumberedPagination`: its count (`21–40 of 137`), page numbers, previous/next and
  page-size choice, where a new page size returns to page 1, as
  `pattern/customer-list-boundary` uses it. A cursor-paged list uses `Pagination`
  (`shown / total` with previous and next links). Compose DS `Button` / `Select`
  only where neither fits. Reset to page 1 in the same state or URL update when
  filters or search queries change; neither component knows them.
- **Balanced sibling containers**: Side-by-side cards or paired `Surface` panels
  in the same desktop grid row must align heights cleanly (`align-items: stretch`
  with matching surface chrome and flex distribution) rather than pairing a tall
  fixed-height stage (for example a `CollectibleStage` viewport) directly beside a
  much shorter summary card.
- **Verification**: Browser checks on desktop and narrow (`390px`) viewports must
  confirm each route renders only its active page scope, pagination bounds visible
  DOM items per page, and navigation controls remain reachable without horizontal
  overflow.
