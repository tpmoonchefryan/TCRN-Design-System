// DataDisplay segments of tcrnComponentCss: Card, Avatar, StatCard, TableShell, DataGrid,
// TableToolbar, FilterBar, RecordTable, RecordRow, KeyValueList, StagePipeline, and RawPayloadBox.
// Surface (.tcrn-surface*) and Divider (.tcrn-divider*) are owned by Layout.
// Never use backticks inside the CSS template literal.

export const dataDisplayCss = `
.tcrn-card {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-ink: var(--tcrn-color-ink);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line-2);
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-2);
  min-width: 0;
  padding: var(--tcrn-space-3) var(--tcrn-space-4);
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
}

.tcrn-card--neutral {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line-2);
}

.tcrn-card--raised {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-edge: var(--tcrn-elevation-s1);
}

.tcrn-card--quiet {
  --tcrn-pair-fill: var(--tcrn-color-wash);
  --tcrn-pair-edge: 0 0 #0000;
}

.tcrn-card--interactive {
  cursor: pointer;
  transition:
    background-color var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease),
    box-shadow var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease);
}

.tcrn-card--interactive:hover {
  --tcrn-pair-fill: var(--tcrn-color-hover);
}

.tcrn-card--interactive:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--tcrn-focus-ring);
}

.tcrn-avatar {
  --tcrn-pair-fill: var(--tcrn-color-av-bg);
  --tcrn-pair-ink: var(--tcrn-color-av-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  inline-size: var(--tcrn-control-height-md);
  block-size: var(--tcrn-control-height-md);
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-strong);
  line-height: 1;
  overflow: hidden;
  user-select: none;
}

.tcrn-avatar--sm,
.tcrn-avatar--small {
  inline-size: var(--tcrn-control-height-sm);
  block-size: var(--tcrn-control-height-sm);
  font-size: var(--tcrn-type-size-caption);
}

.tcrn-avatar--md,
.tcrn-avatar--medium {
  inline-size: var(--tcrn-control-height-md);
  block-size: var(--tcrn-control-height-md);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-avatar--lg,
.tcrn-avatar--large {
  inline-size: var(--tcrn-control-height-lg);
  block-size: var(--tcrn-control-height-lg);
  font-size: var(--tcrn-type-size-ui);
}

.tcrn-avatar__image {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
  display: block;
}

.tcrn-avatar__initials {
  font-weight: var(--tcrn-type-weight-strong);
  line-height: 1;
}

.tcrn-stat-card {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-ink: var(--tcrn-color-ink);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line-2);
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-1);
  min-width: 0;
  padding: var(--tcrn-space-3) var(--tcrn-space-4);
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
}

.tcrn-stat-card--neutral {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-ink: var(--tcrn-color-ink);
}

.tcrn-stat-card--positive {
  --tcrn-pair-fill: var(--tcrn-color-ok-bg);
  --tcrn-pair-ink: var(--tcrn-color-ok);
}

.tcrn-stat-card--warning {
  --tcrn-pair-fill: var(--tcrn-color-warn-bg);
  --tcrn-pair-ink: var(--tcrn-color-warn);
}

.tcrn-stat-card--danger {
  --tcrn-pair-fill: var(--tcrn-color-bad-bg);
  --tcrn-pair-ink: var(--tcrn-color-bad);
}

.tcrn-stat-card--accent {
  --tcrn-pair-fill: var(--tcrn-color-acc-bg);
  --tcrn-pair-ink: var(--tcrn-color-acc);
}

.tcrn-stat-card__label {
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
}

.tcrn-stat-card__value {
  color: var(--tcrn-pair-ink);
  font-size: var(--tcrn-type-size-heading-2);
  font-weight: var(--tcrn-type-weight-strong);
  line-height: var(--tcrn-type-line-heading-2);
  font-variant-numeric: tabular-nums;
}

.tcrn-stat-card__note {
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-table-shell {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-color-panel);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line-2);
}

.tcrn-table-shell:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--tcrn-focus-ring);
}

.tcrn-table-shell__head,
.tcrn-table-shell__row {
  display: grid;
  grid-template-columns: var(--tcrn-table-shell-columns);
  min-width: var(--tcrn-table-shell-min-width, 100%);
  align-items: center;
  gap: var(--tcrn-space-2);
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
}

.tcrn-table-shell__head {
  border-bottom: 1px solid var(--tcrn-color-line-2);
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-caption);
  font-weight: var(--tcrn-type-weight-medium);
  letter-spacing: var(--tcrn-type-tracking-caps);
  text-transform: uppercase;
}

.tcrn-table-shell__row {
  border-bottom: 1px solid var(--tcrn-color-line);
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-ui);
}

.tcrn-table-shell__row:last-child {
  border-bottom: 0;
}

.tcrn-table-shell__row[data-selected="true"] {
  background: var(--tcrn-color-wash);
  color: var(--tcrn-color-ink);
}

.tcrn-table-shell__cell,
.tcrn-table-shell__head > span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.tcrn-table-shell__cell[data-align="center"],
.tcrn-table-shell__head > span[data-align="center"] {
  text-align: center;
  justify-self: center;
}

.tcrn-table-shell__cell[data-align="end"],
.tcrn-table-shell__head > span[data-align="end"] {
  text-align: end;
  justify-self: end;
}

.tcrn-table-shell__select-header,
.tcrn-table-shell__cell--select {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.tcrn-table-shell__empty-row {
  display: block;
}

.tcrn-table-shell__empty {
  padding: var(--tcrn-space-4);
  color: var(--tcrn-color-ink-3);
  text-align: center;
}

/* DataGrid: the TableShell frame, header and row lines around a native table with role grid.
   The frame is a border, not an inset shadow, so the fixed first column and the row fills
   never paint over its edge. Every cell has the panel fill, so a fixed cell covers what
   scrolls beneath it. */
.tcrn-data-grid {
  position: relative;
  display: block;
  inline-size: 100%;
  min-inline-size: 0;
  max-inline-size: 100%;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  border: 1px solid var(--tcrn-color-line-2);
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-color-panel);
}

.tcrn-data-grid__table {
  inline-size: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-ui);
  line-height: var(--tcrn-type-line-ui);
  font-variant-numeric: tabular-nums;
  color: var(--tcrn-color-ink-2);
}

.tcrn-data-grid__table :is(th, td) {
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  text-align: start;
  vertical-align: middle;
  white-space: nowrap;
  background-color: var(--tcrn-color-panel);
}

.tcrn-data-grid__table th {
  border-bottom: 1px solid var(--tcrn-color-line-2);
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-caption);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: var(--tcrn-type-line-caption);
  letter-spacing: var(--tcrn-type-tracking-caps);
  text-transform: uppercase;
}

.tcrn-data-grid__table td {
  border-bottom: 1px solid var(--tcrn-color-line);
}

.tcrn-data-grid__table tbody tr:last-child > td {
  border-bottom: 0;
}

.tcrn-data-grid__table [data-align="end"] {
  text-align: end;
}

.tcrn-data-grid__table [data-align="center"] {
  text-align: center;
}

/* A sortable header is one button over the label: at rest it reads as the other headers,
   on hover it takes the hover fill and the ink; the negative margins widen the fill past
   the text without changing the column width. */
.tcrn-data-grid__sort {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1);
  margin: calc(var(--tcrn-space-1) * -1) calc(var(--tcrn-space-1h) * -1);
  padding: var(--tcrn-space-1) var(--tcrn-space-1h);
  border: 0;
  border-radius: var(--tcrn-radius-sm);
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}

/* In an end-aligned column the arrow comes before the label, so the label ends where the
   values below it end. */
.tcrn-data-grid__table th[data-align="end"] > .tcrn-data-grid__sort {
  flex-direction: row-reverse;
}

.tcrn-data-grid__sort:hover {
  background: var(--tcrn-color-hover);
  color: var(--tcrn-color-ink);
}

.tcrn-data-grid__sort:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--tcrn-focus-ring);
  color: var(--tcrn-color-ink);
}

/* The label gives the button its baseline, so a header with an arrow sits on the same text line as a
   plain header, also when an end-aligned column puts the arrow first. */
.tcrn-data-grid__header-label {
  align-self: baseline;
  min-inline-size: 0;
}

/* The sorted column: ink, the strong weight and its direction arrow. */
.tcrn-data-grid__table th:where([aria-sort="ascending"], [aria-sort="descending"]) {
  color: var(--tcrn-color-ink);
  font-weight: var(--tcrn-type-weight-strong);
}

.tcrn-data-grid__sort-icon {
  flex: none;
  inline-size: var(--tcrn-icon-size-sm);
  block-size: var(--tcrn-icon-size-sm);
}

/* A sortable column that is not sorted keeps the arrow's place, so the width never jumps,
   and shows it only on hover or focus, in ink-3, as the ascending order a press gives. */
.tcrn-data-grid__table th[aria-sort="none"] .tcrn-data-grid__sort-icon {
  visibility: hidden;
  color: var(--tcrn-color-ink-3);
}

.tcrn-data-grid__table th[aria-sort="none"] .tcrn-data-grid__sort:where(:hover, :focus-visible) .tcrn-data-grid__sort-icon {
  visibility: visible;
}

/* The arrow keys' landing cell: a 2px accent ring inside the cell, which the scrolling frame
   cannot clip, over the hover fill of its row. */
.tcrn-data-grid__table :is(td, th)[tabindex]:focus-visible {
  outline: 2px solid transparent;
  outline-offset: -2px;
  box-shadow: inset 0 0 0 var(--tcrn-space-0h) var(--tcrn-color-acc);
}

.tcrn-data-grid__table tbody tr:focus-within > td {
  background-image: linear-gradient(var(--tcrn-color-hover), var(--tcrn-color-hover));
}

/* No rows: one cell across every column holds the empty state. Its content stays at the
   start of the visible width while the frame scrolls sideways; the component writes that
   width once it measures the frame. */
.tcrn-data-grid__empty-row > .tcrn-data-grid__empty {
  padding: var(--tcrn-space-3);
  white-space: normal;
}

.tcrn-data-grid__empty-content {
  position: sticky;
  inset-inline-start: var(--tcrn-space-3);
  max-inline-size: calc(var(--tcrn-data-grid-visible-inline-size) - var(--tcrn-space-3) * 2);
}

/* Wider than its frame: the frame scrolls, the first column stays in place with a line on
   its far side. The component sets data-scrollable from a ResizeObserver, so a server
   render scrolls without the fixed column, and a table that fits draws no extra line. */
.tcrn-data-grid[data-scrollable="true"] .tcrn-data-grid__table :is(th, td):first-child:not(.tcrn-data-grid__empty) {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  box-shadow: inset -1px 0 0 var(--tcrn-color-line-2);
}

.tcrn-data-grid[data-scrollable="true"] .tcrn-data-grid__table :is(td, th):first-child[tabindex]:focus-visible {
  box-shadow: inset 0 0 0 var(--tcrn-space-0h) var(--tcrn-color-acc), inset -1px 0 0 var(--tcrn-color-line-2);
}

.tcrn-table-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-2);
  min-width: 0;
}

.tcrn-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-1h);
  min-width: 0;
}

.tcrn-table-toolbar__chip,
.tcrn-table-toolbar__collapse,
.tcrn-table-toolbar__clear-selection {
  display: inline-flex;
  align-items: center;
  height: var(--tcrn-control-height-sm);
  padding: 0 var(--tcrn-control-padding-sm);
  border: 0;
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-color-wash);
  color: var(--tcrn-color-ink-2);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-control-sm);
  cursor: pointer;
}

.tcrn-table-toolbar__chip[aria-pressed="true"] {
  background: var(--tcrn-color-acc-bg);
  color: var(--tcrn-color-acc);
  font-weight: var(--tcrn-type-weight-medium);
}

.tcrn-table-toolbar__bulk {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-2);
  padding: var(--tcrn-space-1) var(--tcrn-space-2);
  border-radius: var(--tcrn-radius-control);
  background: var(--tcrn-color-acc-bg);
  color: var(--tcrn-color-acc);
}

.tcrn-table-toolbar__selected-count {
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
}

.tcrn-table-toolbar__count {
  margin-inline-start: auto;
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-record-table {
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-color-panel);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line-2);
  overflow: hidden;
}

.tcrn-record-table__head {
  display: flex;
  align-items: center;
  gap: var(--tcrn-space-2);
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  border-bottom: 1px solid var(--tcrn-color-line-2);
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-record-table__row-item {
  display: flex;
  align-items: center;
  gap: var(--tcrn-space-2);
  padding-inline-start: var(--tcrn-space-3);
  border-bottom: 1px solid var(--tcrn-color-line);
}

.tcrn-record-table__row-item > .tcrn-record-row {
  flex: 1;
  border-bottom: 0;
}

.tcrn-record-table__row-item[data-selected="true"] {
  background: var(--tcrn-color-wash);
}

.tcrn-record-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-2) var(--tcrn-space-3);
  min-width: 0;
  padding: var(--tcrn-space-2h) var(--tcrn-space-3);
  border-bottom: 1px solid var(--tcrn-color-line);
  color: var(--tcrn-color-ink);
  text-decoration: none;
}

.tcrn-record-row:last-child {
  border-bottom: 0;
}

.tcrn-record-row[data-selected="true"] {
  background: var(--tcrn-color-wash);
}

.tcrn-record-row__summary {
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-0h);
  min-width: 0;
  flex: 1;
}

.tcrn-record-row__meta,
.tcrn-record-row__relationships {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-1h);
  min-width: 0;
}

.tcrn-record-table--compact,
.tcrn-record-table--comfortable,
.tcrn-record-table--dense {
  min-width: 0;
}

.tcrn-record-table__checkbox {
  flex: 0 0 auto;
}

.tcrn-record-table__select-label {
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-record-row--compact {
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
}

.tcrn-record-row--comfortable {
  padding: var(--tcrn-space-3) var(--tcrn-space-3h);
}

.tcrn-record-row--dense {
  padding: var(--tcrn-space-1h) var(--tcrn-space-2h);
}

.tcrn-record-row__id {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1h);
  min-width: 0;
}

.tcrn-record-row__field {
  display: inline-flex;
  align-items: baseline;
  gap: var(--tcrn-space-1);
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-meta);
}

.tcrn-relationship-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1);
  padding: var(--tcrn-space-0h) var(--tcrn-space-2);
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-color-wash);
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-caption);
  text-decoration: none;
}

.tcrn-relationship-chip--neutral {
  color: var(--tcrn-color-ink-2);
}

.tcrn-relationship-chip--positive {
  background: var(--tcrn-color-ok-bg);
  color: var(--tcrn-color-ok);
}

.tcrn-relationship-chip--warning {
  background: var(--tcrn-color-warn-bg);
  color: var(--tcrn-color-warn);
}

.tcrn-relationship-chip--danger {
  background: var(--tcrn-color-bad-bg);
  color: var(--tcrn-color-bad);
}

.tcrn-relationship-chip__label {
  color: var(--tcrn-color-ink-3);
}

.tcrn-relationship-chip__target {
  font-family: var(--tcrn-type-family-mono);
}

.tcrn-stage-pipeline--compact {
  gap: var(--tcrn-space-2);
}

.tcrn-stage-pipeline--comfortable {
  gap: var(--tcrn-space-3);
}

.tcrn-stage-pipeline--dense {
  gap: var(--tcrn-space-1h);
}

.tcrn-machine-token-cell {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.tcrn-machine-token {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1);
  min-width: 0;
  padding: var(--tcrn-space-0h) var(--tcrn-space-1h);
  border-radius: var(--tcrn-radius-sm);
  background: var(--tcrn-color-wash);
  color: var(--tcrn-color-ink-2);
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-caption);
  line-height: var(--tcrn-type-line-caption);
}

.tcrn-machine-token--compact {
  padding: 0 var(--tcrn-space-1);
}

.tcrn-machine-token__value {
  font-family: inherit;
  font-size: inherit;
  color: var(--tcrn-color-ink);
}

.tcrn-machine-token__label {
  color: var(--tcrn-color-ink-3);
  font-family: var(--tcrn-type-family-ui);
}

.tcrn-machine-token__link {
  color: var(--tcrn-color-acc);
  text-decoration: none;
}

.tcrn-machine-token__copy {
  flex: 0 0 auto;
}

.tcrn-key-value-list {
  display: grid;
  gap: var(--tcrn-space-2);
  margin: 0;
  min-width: 0;
}

.tcrn-key-value-list > div {
  display: grid;
  grid-template-columns: minmax(120px, max-content) minmax(0, 1fr);
  gap: var(--tcrn-space-2) var(--tcrn-space-4);
  align-items: baseline;
  padding-bottom: var(--tcrn-space-2);
  border-bottom: 1px solid var(--tcrn-color-line);
  min-width: 0;
}

.tcrn-key-value-list > div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.tcrn-key-value-list dt {
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
}

.tcrn-key-value-list dd {
  margin: 0;
  min-width: 0;
  color: var(--tcrn-color-ink);
  overflow-wrap: anywhere;
}

.tcrn-stage-pipeline {
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-3);
  min-width: 0;
  max-width: 100%;
}

.tcrn-stage-pipeline__references {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tcrn-space-1);
  min-width: 0;
}

.tcrn-raw-payload {
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-color-panel-2);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line-2);
  overflow: hidden;
}

.tcrn-raw-payload__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-2);
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  border-bottom: 1px solid var(--tcrn-color-line);
  min-width: 0;
}

.tcrn-raw-payload__label {
  color: var(--tcrn-color-ink-2);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tcrn-raw-payload__actions {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1h);
  flex: 0 0 auto;
}

.tcrn-raw-payload__pre {
  margin: 0;
  padding: var(--tcrn-space-3);
  min-width: 0;
  max-width: 100%;
  overflow: auto;
  white-space: pre;
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-meta);
  line-height: var(--tcrn-type-line-ui);
  color: var(--tcrn-color-ink);
}

.tcrn-progress {
  position: relative;
  display: block;
  inline-size: 100%;
  min-inline-size: 64px;
  block-size: 8px;
  border-radius: var(--tcrn-radius-pill);
  background-color: var(--tcrn-color-wash);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line);
  overflow: hidden;
}

.tcrn-progress__fill {
  display: block;
  block-size: 100%;
  inline-size: 0%;
  border-radius: var(--tcrn-radius-pill);
  background-color: var(--tcrn-color-acc);
  transition: inline-size var(--tcrn-motion-duration-move) var(--tcrn-motion-ease);
}

.tcrn-progress--determinate .tcrn-progress__fill {
  max-inline-size: 100%;
}

.tcrn-progress--indeterminate .tcrn-progress__fill {
  inline-size: 36%;
  animation: tcrnProgressIndeterminate 1400ms var(--tcrn-motion-ease) infinite;
}

@keyframes tcrnProgressIndeterminate {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(300%); }
}

@media (prefers-reduced-motion: reduce) {
  .tcrn-progress__fill {
    transition: none;
  }
  .tcrn-progress--indeterminate .tcrn-progress__fill {
    animation: none;
    inline-size: 50%;
  }
}

/* TCRN-DS-STORY-192: Stepper in ink. The current step is a solid rule-ink circle, a completed step a wash
   circle with a check, a step ahead a thin line-ctl ring; the line after a completed step is rule ink.
   The marker is 20px (icon-size-lg, the label's line height). At 720px of its own width or less it stacks. */
.tcrn-stepper {
  container: tcrn-stepper / inline-size;
  display: block;
  min-inline-size: 0;
  font-family: var(--tcrn-type-family-ui);
}

.tcrn-stepper__list {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tcrn-stepper__step {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  justify-items: start;
  row-gap: var(--tcrn-space-1);
  min-inline-size: 0;
  padding-inline-end: var(--tcrn-space-3);
  color: var(--tcrn-color-ink-3);
}

.tcrn-stepper__marker {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  inline-size: var(--tcrn-icon-size-lg);
  block-size: var(--tcrn-icon-size-lg);
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-color-panel);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line-ctl);
  color: var(--tcrn-color-ink-3);
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-caption);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: 1;
}

.tcrn-stepper__marker > .tcrn-icon {
  inline-size: var(--tcrn-icon-size-sm);
  block-size: var(--tcrn-icon-size-sm);
}

.tcrn-stepper__label {
  max-inline-size: 100%;
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-ui);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: var(--tcrn-type-line-ui);
  overflow-wrap: anywhere;
}

.tcrn-stepper__description {
  max-inline-size: 100%;
  color: var(--tcrn-color-ink-3);
  font-size: var(--tcrn-type-size-meta);
  line-height: var(--tcrn-type-line-caption);
  overflow-wrap: anywhere;
}

.tcrn-stepper__step:not(:last-child)::after {
  content: "";
  position: absolute;
  inset-block-start: calc(var(--tcrn-icon-size-lg) / 2);
  inset-inline-start: calc(var(--tcrn-icon-size-lg) + var(--tcrn-space-2));
  inset-inline-end: var(--tcrn-space-2);
  block-size: 1px;
  background: var(--tcrn-color-line-2);
}

.tcrn-stepper__step--complete:not(:last-child)::after {
  background: var(--tcrn-color-rule);
}

.tcrn-stepper__step--complete .tcrn-stepper__marker {
  background: var(--tcrn-color-wash);
  box-shadow: none;
  color: var(--tcrn-color-ink-2);
}

.tcrn-stepper__step--complete .tcrn-stepper__label {
  color: var(--tcrn-color-ink-2);
}

/* After the completed rules: a step the reader went back to is drawn as the current one. */
.tcrn-stepper__step--current .tcrn-stepper__marker {
  background: var(--tcrn-color-rule);
  box-shadow: none;
  color: var(--tcrn-color-panel);
}

.tcrn-stepper__step--current .tcrn-stepper__label {
  color: var(--tcrn-color-ink);
  font-weight: var(--tcrn-type-weight-strong);
}

@container tcrn-stepper (max-width: 720px) {
  .tcrn-stepper__list {
    grid-auto-flow: row;
    grid-auto-columns: auto;
  }

  .tcrn-stepper__step {
    grid-template-columns: var(--tcrn-icon-size-lg) minmax(0, 1fr);
    column-gap: var(--tcrn-space-2h);
    row-gap: var(--tcrn-space-0h);
    padding-inline-end: 0;
    padding-block-end: var(--tcrn-space-4);
  }

  .tcrn-stepper__step:last-child {
    padding-block-end: 0;
  }

  .tcrn-stepper__marker {
    grid-column: 1;
    grid-row: 1 / span 2;
  }

  .tcrn-stepper__label,
  .tcrn-stepper__description {
    grid-column: 2;
  }

  .tcrn-stepper__step:not(:last-child)::after {
    inset-block-start: calc(var(--tcrn-icon-size-lg) + var(--tcrn-space-1));
    inset-block-end: var(--tcrn-space-1);
    inset-inline-start: calc(var(--tcrn-icon-size-lg) / 2);
    inset-inline-end: auto;
    inline-size: 1px;
    block-size: auto;
  }
}

.tcrn-pagination {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--tcrn-space-2);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  color: var(--tcrn-color-ink-2);
}

.tcrn-pagination__range {
  margin-inline-end: auto;
  font-variant-numeric: tabular-nums;
}

.tcrn-pagination__prev,
.tcrn-pagination__next {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: var(--tcrn-control-height-sm);
  padding: 0 var(--tcrn-space-2h);
  border-radius: var(--tcrn-radius-control);
  background-color: var(--tcrn-color-panel);
  box-shadow: inset 0 0 0 1px var(--tcrn-color-line-2);
  color: var(--tcrn-color-ink);
  text-decoration: none;
}

.tcrn-pagination__prev:hover,
.tcrn-pagination__next:hover {
  background-color: var(--tcrn-color-hover);
}

/* NumberedPagination: the count and the page-size choice at the start, previous, the page numbers
   and next at the end, from the Button, LinkButton and Select of the package. It measures its own
   width: at 720px or less it stacks in two rows and previous and next keep only their arrows. */
.tcrn-numbered-pagination {
  container: tcrn-numbered-pagination / inline-size;
  display: block;
  min-inline-size: 0;
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  line-height: var(--tcrn-type-line-ui);
  color: var(--tcrn-color-ink-2);
}

.tcrn-numbered-pagination__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-2) var(--tcrn-space-4);
  min-inline-size: 0;
}

.tcrn-numbered-pagination__summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-2) var(--tcrn-space-3);
  min-inline-size: 0;
}

/* The count keeps the ink-2 of the cursor Pagination's range, with tabular figures. */
.tcrn-numbered-pagination__range {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.tcrn-numbered-pagination__range b {
  font-weight: var(--tcrn-type-weight-strong);
}

.tcrn-numbered-pagination__size {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1h);
  white-space: nowrap;
}

.tcrn-numbered-pagination__controls {
  display: flex;
  align-items: center;
  gap: var(--tcrn-space-2);
  min-inline-size: 0;
}

.tcrn-numbered-pagination__pages {
  display: flex;
  align-items: center;
  gap: var(--tcrn-space-0h);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tcrn-numbered-pagination__pages > li {
  display: flex;
}

/* A page number is a quiet small button at least as wide as it is tall. */
.tcrn-numbered-pagination__page {
  min-inline-size: var(--tcrn-control-height-sm);
  font-variant-numeric: tabular-nums;
}

/* The current page switches to the button's own selected pair (wash, ink, 600), the answer the
   button gives to aria-pressed; only the pair variables change. Focus keeps its ring. */
.tcrn-numbered-pagination__page[aria-current="page"] {
  --tcrn-pair-fill: var(--tcrn-pair-fill-s);
  --tcrn-pair-ink: var(--tcrn-pair-ink-s);
  --tcrn-pair-edge: var(--tcrn-pair-edge-s);
  --tcrn-pair-weight: 600;
}

.tcrn-numbered-pagination__page[aria-current="page"]:where(:focus-visible, [data-tcrn-preview-state="focus"]) {
  --tcrn-pair-edge: var(--tcrn-pair-edge-f);
}

.tcrn-numbered-pagination__gap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: var(--tcrn-space-4);
  color: var(--tcrn-color-ink-3);
}

@container tcrn-numbered-pagination (max-width: 720px) {
  .tcrn-numbered-pagination__bar {
    flex-direction: column;
    align-items: stretch;
  }

  .tcrn-numbered-pagination__controls {
    justify-content: space-between;
  }

  .tcrn-numbered-pagination__step {
    inline-size: var(--tcrn-control-height-sm);
    padding: 0;
  }

  /* The words stay the button's accessible name. */
  .tcrn-numbered-pagination__step .tcrn-button__label {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
}
`;
