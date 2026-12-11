import type { CSSProperties, FocusEvent, HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { Children, Fragment, isValidElement, useEffect, useRef, useState } from "react";
import { resolveTcrnLocale, type CopyStateInput, type TcrnLocale } from "@tcrn/ui-copy-state";
import { Button } from "../Button/index.js";
import { Icon } from "../Icon/index.js";
import { ClipboardCopyButton } from "../Clipboard/index.js";
import { Badge, EmptyState, InlineAlert, Skeleton, StatusBadge, StateView } from "../Feedback/index.js";
import { Heading, Text } from "../Typography/index.js";
import { Surface } from "../Layout/index.js";
import { SearchInput } from "../Form/index.js";
import { cx, requiredText, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

export interface TableColumn {
  key: string;
  label: string;
  width?: string;
  align?: "start" | "center" | "end";
}

export interface TableShellProps {
  columns: TableColumn[];
  rows: Array<Record<string, ReactNode>>;
  emptyState?: ReactNode;
  label?: string;
  selectableRows?: boolean;
  selectedRowIds?: readonly string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  getRowId?: (row: Record<string, ReactNode>, index: number) => string;
  selectAllLabel?: string;
  selectRowLabel?: (row: Record<string, ReactNode>, index: number) => string;
}

type TableShellStyle = CSSProperties & {
  "--tcrn-table-column-count"?: number;
  "--tcrn-table-shell-columns"?: string;
  "--tcrn-table-shell-min-width"?: string;
};

function defaultTableRowId(row: Record<string, ReactNode>, index: number): string {
  const candidate = row.id;
  if (typeof candidate === "string" || typeof candidate === "number") return String(candidate);
  return String(index);
}

export function TableShell({
  columns,
  rows,
  emptyState,
  label,
  selectableRows = false,
  selectedRowIds,
  onSelectedRowIdsChange,
  getRowId = defaultTableRowId,
  selectAllLabel = "Select all rows",
  selectRowLabel
}: TableShellProps) {
  const [uncontrolledSelectedIds, setUncontrolledSelectedIds] = useState<string[]>([]);
  const activeSelectedIds = selectedRowIds ?? uncontrolledSelectedIds;
  const selectedSet = new Set(activeSelectedIds);
  const rowIds = rows.map((row, index) => getRowId(row, index));
  const allSelected = rowIds.length > 0 && rowIds.every((id) => selectedSet.has(id));
  const someSelected = rowIds.some((id) => selectedSet.has(id));
  const isIndeterminate = someSelected && !allSelected;

  const updateSelection = (nextIds: string[]) => {
    if (selectedRowIds === undefined) setUncontrolledSelectedIds(nextIds);
    onSelectedRowIdsChange?.(nextIds);
  };

  const columnCount = Math.max(columns.length, 1);
  const totalColumnCount = selectableRows ? columnCount + 1 : columnCount;
  const columnTracks = columns.map((column) => column.width ?? "minmax(0, 1fr)");
  const tableColumnsTemplate = selectableRows
    ? ["36px", ...columnTracks].join(" ")
    : columnTracks.join(" ");
  const tableStyle: TableShellStyle = {
    "--tcrn-table-column-count": columnCount,
    "--tcrn-table-shell-columns": tableColumnsTemplate,
    "--tcrn-table-shell-min-width": "100%"
  };

  return (
    <div
      className="tcrn-table-shell"
      role="table"
      aria-label={label}
      data-mobile-layout="stacked-cards"
      data-selectable-rows={selectableRows ? "true" : undefined}
      style={tableStyle}
      tabIndex={0}
    >
      <div role="row" className="tcrn-table-shell__head">
        {selectableRows ? (
          <span role="columnheader" className="tcrn-table-shell__select-header">
            <input
              type="checkbox"
              className="tcrn-checkbox tcrn-table-shell__checkbox"
              aria-label={selectAllLabel}
              checked={allSelected}
              aria-checked={isIndeterminate ? "mixed" : allSelected}
              ref={(el) => {
                if (el) el.indeterminate = isIndeterminate;
              }}
              onChange={() => {
                updateSelection(allSelected ? [] : rowIds);
              }}
            />
          </span>
        ) : null}
        {columns.map((column) => (
          <span
            key={column.key}
            role="columnheader"
            data-align={column.align}
            style={column.align ? { textAlign: column.align } : undefined}
          >
            {column.label}
          </span>
        ))}
      </div>
      {rows.length === 0 ? (
        <div role="row" className="tcrn-table-shell__empty-row">
          <div role="cell" aria-colspan={totalColumnCount} className="tcrn-table-shell__empty">
            {emptyState ?? "No rows"}
          </div>
        </div>
      ) : (
        rows.map((row, rowIndex) => {
          const rowId = rowIds[rowIndex] ?? String(rowIndex);
          const isSelected = selectableRows && selectedSet.has(rowId);
          return (
            <div
              role="row"
              key={rowId}
              className="tcrn-table-shell__row"
              data-selected={isSelected || undefined}
              aria-selected={selectableRows ? isSelected : undefined}
            >
              {selectableRows ? (
                <span role="cell" className="tcrn-table-shell__cell tcrn-table-shell__cell--select">
                  <input
                    type="checkbox"
                    className="tcrn-checkbox tcrn-table-shell__checkbox"
                    aria-label={selectRowLabel ? selectRowLabel(row, rowIndex) : `Select row ${rowId}`}
                    checked={isSelected}
                    onChange={() => {
                      const next = isSelected
                        ? activeSelectedIds.filter((id) => id !== rowId)
                        : [...activeSelectedIds, rowId];
                      updateSelection(next);
                    }}
                  />
                </span>
              ) : null}
              {columns.map((column) => (
                <span
                  key={column.key}
                  role="cell"
                  data-label={column.label}
                  data-align={column.align}
                  className="tcrn-table-shell__cell"
                  style={column.align ? { textAlign: column.align } : undefined}
                >
                  {row[column.key]}
                </span>
              ))}
            </div>
          );
        })
      )}
    </div>
  );
}

export interface KeyValueItem {
  key: string;
  label: string;
  value: ReactNode;
}

export function KeyValueList({ items }: { items: KeyValueItem[] }) {
  return (
    <dl className="tcrn-key-value-list">
      {items.map((item) => (
        <div key={item.key}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export type StatCardTone = "neutral" | "positive" | "warning" | "danger" | "accent";

export interface StatCardProps extends HTMLAttributes<HTMLElement> {
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  tone?: StatCardTone;
}

export function StatCard({ label, value, note, tone = "neutral", className, ...props }: StatCardProps) {
  return (
    <article
      {...props}
      className={cx("tcrn-stat-card", `tcrn-stat-card--${tone}`, className)}
      data-stat-card="true"
      data-stat-tone={tone}
    >
      <span className="tcrn-stat-card__label">{label}</span>
      <strong className="tcrn-stat-card__value">{value}</strong>
      {note ? <span className="tcrn-stat-card__note">{note}</span> : null}
    </article>
  );
}

/**
 * A bounded block of related content.
 *
 * `Card` is the plainest thing in this file and it earns its place by what it
 * refuses: no title prop, no actions prop, no footer prop. Every product that
 * wanted those found a different arrangement of them, and a card that ships one
 * arrangement makes the other products fight it. What is genuinely shared is the
 * surface, the padding rhythm, and the interactive affordance — so those are what
 * this owns, and the content is the consumer's.
 */
export type CardTone = "neutral" | "raised" | "quiet";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  tone?: CardTone;
  /** Renders the card as a single activation target. Supply a handler with it. */
  interactive?: boolean;
}

export function Card({ tone = "neutral", interactive = false, className, children, ...props }: CardProps) {
  return (
    <article
      {...props}
      className={cx("tcrn-card", `tcrn-card--${tone}`, interactive && "tcrn-card--interactive", className)}
      data-card="true"
      data-card-tone={tone}
      tabIndex={interactive ? (props.tabIndex ?? 0) : props.tabIndex}
    >
      {children}
    </article>
  );
}

/**
 * A person or entity, shown as an image when there is one and as initials when
 * there is not.
 *
 * The fallback is the whole point. A product that has no picture for someone
 * still has to render something, and the alternative every consumer reaches for
 * — an empty circle — loses the one piece of information they do have. Initials
 * are derived here rather than asked for, because a consumer computing them is a
 * consumer computing them differently.
 */
export type AvatarSize = "sm" | "md" | "lg" | "small" | "medium" | "large";

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** The name this stands for. Required: it is the accessible name and the initials. */
  name: string;
  src?: string;
  size?: AvatarSize;
}

export function avatarInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  if (words.length === 0) return "";
  // First and last, not first-two: "Ada Lovelace King" reads as AK to a reader
  // scanning a column of them, and the middle name is the part nobody uses.
  const first = [...words[0]][0] ?? "";
  const last = words.length > 1 ? [...words[words.length - 1]][0] ?? "" : "";
  return `${first}${last}`.toUpperCase();
}

export function Avatar({ name, src, size = "medium", className, ...props }: AvatarProps) {
  const initials = avatarInitials(name);
  return (
    <span
      {...props}
      className={cx("tcrn-avatar", `tcrn-avatar--${size}`, className)}
      data-avatar="true"
      data-avatar-size={size}
      role="img"
      aria-label={name}
    >
      {src ? (
        // The alt is empty on purpose: the wrapper already carries the name, and a
        // second announcement of it is the name read twice.
        <img className="tcrn-avatar__image" src={src} alt="" />
      ) : (
        <span aria-hidden="true" className="tcrn-avatar__initials">{initials}</span>
      )}
    </span>
  );
}

/**
 * How far along something is.
 *
 * Two shapes, one component. A determinate bar carries `value` and reports it
 * through `aria-valuenow`; an indeterminate one omits `value` and reports
 * nothing but its role, which is what tells a screen reader "in progress, extent
 * unknown" rather than "0%". Products routinely render 0% for the unknown case,
 * and 0% is a claim.
 */
export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Omit for an indeterminate bar. */
  value?: number;
  max?: number;
  /** Accessible name. A bar with no label is a bar nobody can ask about. */
  label: string;
}

export function Progress({ value, max = 100, label, className, ...props }: ProgressProps) {
  const determinate = typeof value === "number" && Number.isFinite(value);
  const clamped = determinate ? Math.min(Math.max(value, 0), max) : undefined;
  return (
    <div
      {...props}
      className={cx("tcrn-progress", determinate ? "tcrn-progress--determinate" : "tcrn-progress--indeterminate", className)}
      data-progress="true"
      data-progress-state={determinate ? "determinate" : "indeterminate"}
      role="progressbar"
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? max : undefined}
      aria-valuenow={clamped}
    >
      <span
        className="tcrn-progress__fill"
        style={determinate ? { inlineSize: `${(clamped as number / max) * 100}%` } : undefined}
      />
    </div>
  );
}

/**
 * An ordered set of steps with one of them current.
 *
 * `aria-current="step"` is the part that is easy to leave out and impossible to
 * work around: without it the trail renders correctly and tells a screen-reader
 * user nothing about where they are in it. Completed steps are marked in data
 * rather than by position, because a product that lets a reader jump back needs
 * "done" and "before the current one" to be different facts.
 *
 * It only shows a position and is not a landmark: the steps are an ordered list
 * named by `label`, and a completed or an upcoming step says so in hidden text
 * after its label (TCRN-DS-STORY-192). A product whose steps link back wraps it in
 * its own `nav`.
 */
export interface StepperStep {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  complete?: boolean;
}

export interface StepperProps extends HTMLAttributes<HTMLElement> {
  steps: StepperStep[];
  /** The `id` of the step the reader is on. */
  currentId: string;
  /** Accessible name for the sequence. */
  label: string;
  /** Which language the built-in step states are said in: the surrounding ProductShell's, else the page's. */
  locale?: TcrnLocale | string;
}

/** The words a screen reader hears after a step's label: what is done and what is still ahead. */
const stepperStateLabels: Record<TcrnLocale, { complete: string; upcoming: string }> = {
  "zh-CN": { complete: "，已完成", upcoming: "，未开始" },
  en: { complete: ", completed", upcoming: ", not started" },
  ja: { complete: "、完了", upcoming: "、未着手" },
  ko: { complete: ", 완료", upcoming: ", 시작 전" },
  fr: { complete: ", terminée", upcoming: ", non commencée" }
};

export function Stepper({ steps, currentId, label, locale, className, ...props }: StepperProps) {
  const states = stepperStateLabels[resolveDocumentLocale(useInheritedLocale(locale))];
  return (
    <div {...props} className={cx("tcrn-stepper", className)} data-stepper="true">
      <ol className="tcrn-stepper__list" aria-label={label}>
        {steps.map((step, index) => {
          const current = step.id === currentId;
          // The current step reads as current even when it was completed before: a reader who
          // went back is on it again.
          const state = current ? "current" : step.complete ? "complete" : "upcoming";
          return (
            <li key={step.id}
              className={cx("tcrn-stepper__step", current && "tcrn-stepper__step--current", step.complete && "tcrn-stepper__step--complete")}
              data-step-state={state}
              aria-current={current ? "step" : undefined}
            >
              <span className="tcrn-stepper__marker" aria-hidden="true">
                {state === "complete" ? <Icon name="check" size="sm" /> : index + 1}
              </span>
              <span className="tcrn-stepper__label">
                {step.label}
                {state === "current" ? null : <span className="tcrn-sr-only">{states[state]}</span>}
              </span>
              {step.description ? <span className="tcrn-stepper__description">{step.description}</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * A hierarchy the reader can walk.
 *
 * `role="tree"` with `aria-level`, `aria-expanded` and `aria-setsize` is what
 * turns nested lists into something a screen reader can report position in —
 * "3 of 7, level 2, collapsed" rather than a run of links whose indentation is
 * visual only. Products that render nested `<ul>`s get the shape and lose the
 * position, which is the information a reader who cannot see the indentation
 * most needs.
 *
 * Expansion is the consumer's state, not this component's. A tree that owns it
 * cannot be driven from a URL, and every product here wants deep-linking into a
 * node.
 */
export interface TreeNode {
  id: string;
  label: ReactNode;
  children?: TreeNode[];
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, "onSelect" | "onToggle"> {
  nodes: TreeNode[];
  /** Accessible name for the hierarchy. */
  label: string;
  expandedIds?: readonly string[];
  selectedId?: string;
  onToggle?: (id: string) => void;
  onSelect?: (id: string) => void;
}

function TreeLevel({ nodes, level, expandedIds, selectedId, focusedId, onToggle, onSelect }: {
  nodes: TreeNode[];
  level: number;
  expandedIds: readonly string[];
  selectedId?: string;
  focusedId?: string;
  onToggle?: (id: string) => void;
  onSelect?: (id: string) => void;
}) {
  return (
    <>
      {nodes.map((node, index) => {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const expanded = expandedIds.includes(node.id);
        return (
          <li key={node.id} role="treeitem"
            className="tcrn-tree__item"
            aria-level={level}
            aria-setsize={nodes.length}
            aria-posinset={index + 1}
            aria-expanded={hasChildren ? expanded : undefined}
            aria-selected={node.id === selectedId ? true : undefined}
            data-tree-level={level}
            data-tree-id={node.id}
            tabIndex={node.id === focusedId ? 0 : -1}
          >
            <span className="tcrn-tree__row">
              {hasChildren ? (
                <button type="button" className="tcrn-tree__toggle" aria-hidden="true" tabIndex={-1} onClick={() => onToggle?.(node.id)}>
                  <Icon name={expanded ? "chevron-down" : "chevron-right"} />
                </button>
              ) : (
                <span className="tcrn-tree__toggle tcrn-tree__toggle--leaf" aria-hidden="true" />
              )}
              <button type="button" tabIndex={-1} className="tcrn-tree__label" onClick={() => onSelect?.(node.id)}>{node.label}</button>
            </span>
            {hasChildren && expanded ? (
              <ul role="group" className="tcrn-tree__group">
                <TreeLevel nodes={node.children as TreeNode[]} level={level + 1} expandedIds={expandedIds} selectedId={selectedId} focusedId={focusedId} onToggle={onToggle} onSelect={onSelect} />
              </ul>
            ) : null}
          </li>
        );
      })}
    </>
  );
}

export function Tree({ nodes, label, expandedIds = [], selectedId, onToggle, onSelect, className, onKeyDown, onFocus, ...props }: TreeProps) {
  const [focusedId, setFocusedId] = useState(selectedId);
  const visibleIds: string[] = [];
  const visit = (entries: TreeNode[]) => {
    for (const entry of entries) {
      visibleIds.push(entry.id);
      if (entry.children && expandedIds.includes(entry.id)) visit(entry.children);
    }
  };
  visit(nodes);
  const currentId = focusedId && visibleIds.includes(focusedId) ? focusedId : visibleIds[0];
  return (
    <ul {...props} role="tree" aria-label={label} className={cx("tcrn-tree", className)} data-tree="true"
      onFocus={(event) => {
        onFocus?.(event);
        const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
        if (row) setFocusedId(row.dataset.treeId);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const row = (event.target as Element).closest<HTMLElement>('[role="treeitem"]');
        const id = row?.dataset.treeId;
        if (!row || id === undefined) return;
        const rows = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="treeitem"]')];
        const at = rows.indexOf(row);
        let next: HTMLElement | undefined;
        switch (event.key) {
          case "ArrowDown": next = rows[Math.min(at + 1, rows.length - 1)]; break;
          case "ArrowUp": next = rows[Math.max(at - 1, 0)]; break;
          case "Home": next = rows[0]; break;
          case "End": next = rows[rows.length - 1]; break;
          case "ArrowRight":
            if (row.getAttribute("aria-expanded") === "false") onToggle?.(id);
            else if (row.getAttribute("aria-expanded") === "true") next = rows[at + 1];
            break;
          case "ArrowLeft":
            if (row.getAttribute("aria-expanded") === "true") onToggle?.(id);
            else next = row.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? undefined;
            break;
          case "Enter":
          case " ": onSelect?.(id); break;
          default: return;
        }
        event.preventDefault();
        next?.focus();
      }}
    >
      <TreeLevel nodes={nodes} level={1} expandedIds={expandedIds} selectedId={selectedId} focusedId={currentId} onToggle={onToggle} onSelect={onSelect} />
    </ul>
  );
}

/**
 * A table readers sort by a column, or move through cell by cell.
 *
 * `TableShell` renders a read-only record list and is the right thing for most data
 * lists. This is the other case: data a reader sorts by one column, or reads and
 * compares cell by cell with the arrow keys. That needs `role="grid"` and one Tab stop
 * for the whole table (the APG grid pattern), with the header row inside the same
 * arrow-key movement, so a sortable header is reached like any cell. Sorting is
 * declared through `aria-sort` on the header rather than by an icon alone, because an
 * arrow glyph announces nothing, and a polite status message says the new order.
 *
 * Sort state is the consumer's, for the same reason the tree's expansion is:
 * products drive it from the URL. The grid works out the next direction for the
 * header button and shows the rows in the order it is given.
 *
 * The frame scrolls sideways when the columns need more room than it has, and once
 * the page runs in the browser a ResizeObserver marks it data-scrollable, which keeps
 * the first column in place. It never turns into cards: a list that must become cards
 * on a narrow screen is a TableShell beside the product's own cards.
 */
export interface DataGridColumn {
  id: string;
  header: ReactNode;
  sortable?: boolean;
  /** Aligns the column's header and cells; end suits amounts and dates. */
  align?: "start" | "center" | "end";
}

export type DataGridSortDirection = "ascending" | "descending";

export interface DataGridProps extends HTMLAttributes<HTMLTableElement> {
  columns: DataGridColumn[];
  rows: { id: string; cells: ReactNode[] }[];
  /** Accessible name for the grid. */
  label: string;
  sortColumnId?: string;
  sortDirection?: DataGridSortDirection;
  /**
   * Called by a sortable column's header button with the direction to sort by next:
   * ascending for a column that is not sorted, then descending, then ascending again.
   * Without it no column is sortable.
   */
  onSort?: (columnId: string, direction: DataGridSortDirection) => void;
  /** Shown in one row across every column when there are no rows. */
  emptyState?: ReactNode;
  /** Language of the built-in text: the default empty state and the sort announcement. */
  locale?: TcrnLocale | string;
}

interface DataGridLabels {
  empty: string;
  sorted: (column: string, direction: DataGridSortDirection) => string;
}

const dataGridLabels: Record<TcrnLocale, DataGridLabels> = {
  "zh-CN": { empty: "暂无数据", sorted: (column, direction) => `已按${column}${direction === "ascending" ? "升序" : "降序"}排列` },
  en: { empty: "No data", sorted: (column, direction) => `Sorted by ${column}, ${direction}` },
  ja: { empty: "データがありません", sorted: (column, direction) => `${column}で${direction === "ascending" ? "昇順" : "降順"}に並べ替えました` },
  ko: { empty: "데이터가 없습니다", sorted: (column, direction) => `${column} 기준 ${direction === "ascending" ? "오름차순" : "내림차순"}으로 정렬했습니다` },
  fr: { empty: "Aucune donnée", sorted: (column, direction) => `Trié par ${column}, ordre ${direction === "ascending" ? "croissant" : "décroissant"}` },
};

/** Where a focus target sits: row -1 is the header row; with no rows, row 0 is the one empty cell. */
interface DataGridPosition {
  row: number;
  column: number;
}

type DataGridFrameStyle = CSSProperties & { "--tcrn-data-grid-visible-inline-size"?: string };

const dataGridControls = 'a[href], button, input, select, textarea, [contenteditable=""], [contenteditable="true"], [tabindex]';

/** A body cell's only control, when it is one link or button: the grid moves focus to it instead of the cell. */
function dataGridCellControl(cell: HTMLTableCellElement): HTMLElement | null {
  const controls = cell.querySelectorAll<HTMLElement>(dataGridControls);
  const control = controls.length === 1 ? controls[0] : undefined;
  return control && control.matches("a[href], button") ? control : null;
}

function nextDataGridSort(columnId: string, sortColumnId: string | undefined, sortDirection: DataGridSortDirection | undefined): DataGridSortDirection {
  return columnId === sortColumnId && sortDirection === "ascending" ? "descending" : "ascending";
}

export function DataGrid({ columns, rows, label, sortColumnId, sortDirection, onSort, emptyState, locale, className, onFocus, onKeyDown, ...props }: DataGridProps) {
  const copy = dataGridLabels[resolveDocumentLocale(useInheritedLocale(locale))];
  const frameRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const empty = rows.length === 0;
  const bodyRowCount = empty ? 1 : rows.length;
  const columnCount = Math.max(columns.length, 1);
  // The roving tab stop: the first body cell, or the first header when there are no rows.
  const [focused, setFocused] = useState<DataGridPosition>(() => ({ row: empty ? -1 : 0, column: 0 }));
  const [controlCells, setControlCells] = useState("");
  const [scrollable, setScrollable] = useState(false);
  const [visibleInlineSize, setVisibleInlineSize] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const announcedSort = useRef<string | null>(null);
  const cellCount = (row: number) => (row < 0 ? columnCount : empty ? 1 : Math.max(rows[row]?.cells.length ?? 1, 1));
  const activeRow = Math.min(focused.row, bodyRowCount - 1);
  const activeColumn = Math.min(focused.column, cellCount(activeRow) - 1);
  const isStop = (row: number, column: number) => row === activeRow && column === activeColumn;
  const controlCellSet = new Set(controlCells ? controlCells.split("|") : []);

  // Which body cells hand their focus to their only link or button, and that control's place in
  // the roving tab order. The cells are the product's markup, so this is read after each render.
  useEffect(() => {
    const body = tableRef.current?.tBodies[0];
    const keys: string[] = [];
    if (body && !empty) {
      Array.from(body.rows).forEach((row, rowIndex) => Array.from(row.cells).forEach((cell, columnIndex) => {
        const control = dataGridCellControl(cell);
        if (!control) return;
        keys.push(`${rowIndex}:${columnIndex}`);
        control.tabIndex = rowIndex === activeRow && columnIndex === activeColumn ? 0 : -1;
      }));
    }
    const next = keys.join("|");
    setControlCells((current) => (current === next ? current : next));
  });

  // A table wider than its frame scrolls inside it, and then the first column stays in place.
  // The frame's visible width also bounds the empty state, which stays in view while scrolled.
  useEffect(() => {
    const frame = frameRef.current;
    const table = tableRef.current;
    if (!frame || !table || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setScrollable(table.getBoundingClientRect().width - frame.clientWidth > 0.5);
      setVisibleInlineSize(frame.clientWidth);
    });
    observer.observe(frame);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  // The new order is said once the product shows it; the first render says nothing.
  useEffect(() => {
    const sort = sortColumnId && sortDirection ? `${sortColumnId}:${sortDirection}` : "";
    if (announcedSort.current === null || announcedSort.current === sort) {
      announcedSort.current = sort;
      return;
    }
    announcedSort.current = sort;
    const index = columns.findIndex((column) => column.id === sortColumnId);
    const header = index < 0 ? undefined : tableRef.current?.tHead?.rows[0]?.cells[index];
    const name = header?.textContent?.trim() || sortColumnId || "";
    setAnnouncement(sort && sortDirection ? copy.sorted(name, sortDirection) : "");
  }, [sortColumnId, sortDirection, columns, copy]);

  const cellAt = (row: number, column: number) => tableRef.current?.rows[row + 1]?.cells[column];
  const targetAt = (row: number, column: number): HTMLElement | undefined => {
    const cell = cellAt(row, column);
    if (!cell) return undefined;
    if (row < 0) return Array.from(cell.children).find((child): child is HTMLElement => child.classList.contains("tcrn-data-grid__sort")) ?? cell;
    return (!empty && dataGridCellControl(cell)) || cell;
  };
  const positionOf = (element: EventTarget): DataGridPosition | null => {
    const node = element as Element;
    const cell = typeof node.closest === "function" ? node.closest<HTMLTableCellElement>("td, th") : null;
    if (!cell || cell.closest("table") !== tableRef.current) return null;
    const row = (cell.parentElement as HTMLTableRowElement).rowIndex - 1;
    const column = cell.cellIndex;
    return targetAt(row, column) === element ? { row, column } : null;
  };
  // Focus that lands under the fixed first column scrolls the cell out from under it.
  const reveal = (row: number, column: number) => {
    const frame = frameRef.current;
    const cell = cellAt(row, column);
    const fixed = cell?.parentElement?.firstElementChild;
    if (!frame || !cell || !fixed || column === 0 || frame.dataset.scrollable !== "true") return;
    const covered = fixed.getBoundingClientRect().right - cell.getBoundingClientRect().left;
    if (covered > 0) frame.scrollLeft -= covered;
  };

  const handleFocus = (event: FocusEvent<HTMLTableElement>) => {
    onFocus?.(event);
    const position = positionOf(event.target);
    if (!position) return;
    setFocused(position);
    reveal(position.row, position.column);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey) return;
    // A form field in a cell, or anything else that is not a cell's focus target, keeps its own keys.
    const position = positionOf(event.target);
    if (!position) return;
    const lastRow = bodyRowCount - 1;
    const toEdge = event.ctrlKey || event.metaKey;
    let { row, column } = position;
    switch (event.key) {
      case "ArrowRight": column += 1; break;
      case "ArrowLeft": column -= 1; break;
      case "ArrowDown": row += 1; break;
      case "ArrowUp": row -= 1; break;
      case "Home": if (toEdge) row = -1; column = 0; break;
      case "End": if (toEdge) row = lastRow; column = cellCount(row) - 1; break;
      default: return;
    }
    event.preventDefault();
    row = Math.max(-1, Math.min(row, lastRow));
    column = Math.max(0, Math.min(column, cellCount(row) - 1));
    targetAt(row, column)?.focus();
  };

  return (
    <div
      ref={frameRef}
      className="tcrn-data-grid"
      data-data-grid="true"
      data-scrollable={scrollable ? "true" : undefined}
      style={visibleInlineSize === null ? undefined : ({ "--tcrn-data-grid-visible-inline-size": `${visibleInlineSize}px` } as DataGridFrameStyle)}
    >
      <table {...props} ref={tableRef} role="grid"
        aria-label={label}
        aria-rowcount={bodyRowCount + 1}
        aria-colcount={columns.length}
        className={cx("tcrn-data-grid__table", className)}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
      >
        <thead>
          <tr role="row">
            {columns.map((column, index) => {
              const stop = isStop(-1, index) ? 0 : -1;
              if (!column.sortable || !onSort) {
                return <th key={column.id} role="columnheader" scope="col" data-align={column.align} tabIndex={stop}>{column.header}</th>;
              }
              const sorted = column.id === sortColumnId && sortDirection !== undefined;
              return (
                <th key={column.id} role="columnheader" scope="col" data-align={column.align} aria-sort={sorted ? sortDirection : "none"}>
                  <button type="button" className="tcrn-data-grid__sort" tabIndex={stop}
                    onClick={() => onSort(column.id, nextDataGridSort(column.id, sortColumnId, sortDirection))}
                  >
                    <span className="tcrn-data-grid__header-label">{column.header}</span>
                    <Icon name={sorted && sortDirection === "descending" ? "chevron-down" : "chevron-up"} size="sm" className="tcrn-data-grid__sort-icon" />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {empty ? (
            <tr role="row" className="tcrn-data-grid__empty-row">
              <td role="gridcell" colSpan={columnCount} className="tcrn-data-grid__empty" tabIndex={isStop(0, 0) ? 0 : -1}>
                {/* The built-in empty state has the size of the approved draft's, a level 4 title. */}
                <div className="tcrn-data-grid__empty-content">{emptyState ?? <EmptyState headingLevel={4} title={copy.empty} />}</div>
              </td>
            </tr>
          ) : rows.map((row, rowIndex) => (
            <tr key={row.id} role="row">
              {row.cells.map((cell, index) => (
                <td key={columns[index]?.id ?? index} role="gridcell" data-align={columns[index]?.align}
                  tabIndex={controlCellSet.has(`${rowIndex}:${index}`) ? undefined : isStop(rowIndex, index) ? 0 : -1}
                >{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span className="tcrn-live-region" role="status">{announcement}</span>
    </div>
  );
}

export interface DefinitionListItem {
  key: string;
  term: ReactNode;
  definition: ReactNode;
}

export interface DefinitionListProps extends HTMLAttributes<HTMLDListElement> {
  items: DefinitionListItem[];
  dense?: boolean;
}

export function DefinitionList({ items, dense = false, className, ...props }: DefinitionListProps) {
  return (
    <dl {...props} className={cx("tcrn-definition-list", dense && "tcrn-definition-list--dense", className)} data-definition-list="true">
      {items.map((item) => (
        <div key={item.key} className="tcrn-definition-list__item">
          <dt className="tcrn-definition-list__term">{item.term}</dt>
          <dd className="tcrn-definition-list__definition">{item.definition}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface DictionaryEntry {
  value: string;
  label: ReactNode;
  description: ReactNode;
  disabled?: boolean;
  defaultValue?: boolean;
}

export interface DictionaryTableProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  category: ReactNode;
  categoryDescription: ReactNode;
  entries: DictionaryEntry[];
  valueColumnLabel: string;
  descriptionColumnLabel: string;
  tableLabel: string;
}

function renderedTextContent(node: ReactNode): string | null {
  const children = Children.toArray(node);
  if (children.length === 0) return null;
  let text = "";
  for (const child of children) {
    if (typeof child === "string" || typeof child === "number" || typeof child === "bigint") {
      text += String(child);
      continue;
    }
    if (isValidElement(child)) {
      // Intrinsic elements expose their actual child tree. A custom ReactNode may
      // render text, ignore its children, or render nothing, so it is unknown at
      // this layer and must fail closed rather than self-reporting completeness.
      if (typeof child.type !== "string") return null;
      const nested = renderedTextContent((child.props as { children?: ReactNode }).children);
      if (nested === null) return null;
      text += nested;
      continue;
    }
    return null;
  }
  const normalized = text.trim();
  return normalized.length > 0 ? normalized : null;
}

function hasRenderableContent(node: ReactNode) {
  return renderedTextContent(node) !== null;
}

function duplicatePlainTexts(nodes: ReactNode[]) {
  const counts = new Map<string, number>();
  for (const node of nodes) {
    const text = renderedTextContent(node);
    if (text) counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return [...counts.entries()].filter(([, count]) => count > 1).map(([text]) => text);
}

/** Renders one category explanation and one independently required explanation per value. */
export function DictionaryTable({ category, categoryDescription, entries, valueColumnLabel, descriptionColumnLabel, tableLabel, className, ...props }: DictionaryTableProps) {
  const seenValues = new Set<string>();
  const duplicateValues: string[] = [];
  for (const entry of entries) {
    if (seenValues.has(entry.value)) duplicateValues.push(entry.value);
    seenValues.add(entry.value);
  }
  const categoryText = renderedTextContent(category);
  const categoryDescriptionText = renderedTextContent(categoryDescription);
  const categoryDescriptionReused = Boolean(categoryDescriptionText && entries.some((entry) => renderedTextContent(entry.description) === categoryDescriptionText));
  const unknownContent = categoryText === null || categoryDescriptionText === null
    || entries.some((entry) => renderedTextContent(entry.label) === null || renderedTextContent(entry.description) === null);
  const duplicateLabels = duplicatePlainTexts(entries.map((entry) => entry.label));
  const duplicateDescriptions = duplicatePlainTexts(entries.map((entry) => entry.description));
  const valid = categoryText !== null
    && hasRenderableContent(categoryDescription)
    && entries.length > 0
    && entries.every((entry) => typeof entry.value === "string" && entry.value.trim().length > 0 && hasRenderableContent(entry.label) && hasRenderableContent(entry.description))
    && duplicateValues.length === 0
    && duplicateLabels.length === 0
    && duplicateDescriptions.length === 0
    && !categoryDescriptionReused
    && !unknownContent;
  return (
    <section
      {...props}
      className={cx("tcrn-dictionary-table", className)}
      data-dictionary-category="true"
      data-dictionary-valid={valid ? "true" : "false"}
      data-dictionary-value-count={entries.length}
      data-dictionary-content-certainty={unknownContent ? "unknown" : "known-text"}
      data-dictionary-category-description-reused={categoryDescriptionReused ? "true" : undefined}
      data-dictionary-duplicate-values={duplicateValues.length > 0 ? [...new Set(duplicateValues)].join(",") : undefined}
      data-dictionary-duplicate-labels={duplicateLabels.length > 0 ? duplicateLabels.join("|") : undefined}
      data-dictionary-duplicate-descriptions={duplicateDescriptions.length > 0 ? duplicateDescriptions.join("|") : undefined}
    >
      <Heading level={3}>{category}</Heading>
      <Text className="tcrn-dictionary-table__category-description" data-dictionary-category-description="true">{categoryDescription}</Text>
      <table aria-label={tableLabel} data-dictionary-table="true">
        <thead>
          <tr>
            <th scope="col">{valueColumnLabel}</th>
            <th scope="col">{descriptionColumnLabel}</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <tr key={`${entry.value}-${index}`}
              data-dictionary-entry="true"
              data-dictionary-value={entry.value}
              data-dictionary-entry-description-present={hasRenderableContent(entry.description) ? "true" : "false"}
              data-dictionary-entry-disabled={entry.disabled ? "true" : undefined}
              data-dictionary-entry-default={entry.defaultValue ? "true" : undefined}
            >
              <th scope="row"><code>{entry.value}</code><span className="tcrn-dictionary-table__label">{entry.label}</span></th>
              <td>{entry.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export type ContentScopePhase = "idle" | "loading" | "content" | "empty" | "error";

export interface ContentScopeModel {
  scope: string;
  dataSource: string;
  phase: ContentScopePhase;
  shownCount: number;
  totalCount: number;
  filtered?: boolean;
  hasContent: boolean;
  staleContent?: boolean;
}

export interface ContentScopeValidation {
  valid: boolean;
  findings: string[];
}

const contentScopePhases: readonly ContentScopePhase[] = ["idle", "loading", "content", "empty", "error"];

function addContentScopeFinding(findings: string[], finding: string) {
  if (!findings.includes(finding)) findings.push(finding);
}

function finiteNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value) && value >= 0;
}

type ContentSlotState = "empty" | "nonempty" | "unknown";

const contentSlotLeafElements = new Set([
  "audio",
  "br",
  "canvas",
  "embed",
  "hr",
  "iframe",
  "img",
  "input",
  "meter",
  "object",
  "progress",
  "select",
  "svg",
  "textarea",
  "video"
]);

function mergeContentSlotStates(states: ContentSlotState[]): ContentSlotState {
  if (states.some((state) => state === "nonempty")) return "nonempty";
  if (states.some((state) => state === "unknown")) return "unknown";
  return "empty";
}

/**
 * Distinguishes a deterministically empty React slot from a custom component
 * whose output is only knowable after rendering. A fragment is inspected
 * recursively; accessible or visual intrinsic leaves count as content even
 * when they have no text children.
 */
function inspectContentSlot(node: ReactNode): ContentSlotState {
  if (node === null || node === undefined || typeof node === "boolean") return "empty";
  if (typeof node === "string") return node.trim().length > 0 ? "nonempty" : "empty";
  if (typeof node === "number" || typeof node === "bigint") return "nonempty";
  if (Array.isArray(node)) return mergeContentSlotStates(node.map(inspectContentSlot));
  if (!isValidElement(node)) return "unknown";
  if (node.type === Fragment) return inspectContentSlot((node.props as { children?: ReactNode }).children);
  if (node.type === Icon) return "nonempty";
  if (typeof node.type !== "string") return "unknown";

  const props = node.props as { children?: ReactNode; "aria-label"?: unknown; alt?: unknown; dangerouslySetInnerHTML?: { __html?: unknown } };
  if ((typeof props["aria-label"] === "string" && props["aria-label"].trim().length > 0)
    || (typeof props.alt === "string" && props.alt.trim().length > 0)
    || (typeof props.dangerouslySetInnerHTML?.__html === "string" && props.dangerouslySetInnerHTML.__html.trim().length > 0)
    || contentSlotLeafElements.has(node.type)) {
    return "nonempty";
  }
  return inspectContentSlot(props.children);
}

/**
 * Validates the consumer-owned truth behind one independent content region.
 * It does not infer business groups, permissions, or field names; it only
 * rejects a scope whose source, phase, content flag, or count contradicts.
 */
export function validateContentScope(model: ContentScopeModel): ContentScopeValidation {
  const findings: string[] = [];
  if (!model || typeof model !== "object") return { valid: false, findings: ["model_invalid"] };
  if (typeof model.scope !== "string" || model.scope.trim().length === 0) addContentScopeFinding(findings, "scope_missing");
  if (typeof model.dataSource !== "string" || model.dataSource.trim().length === 0) addContentScopeFinding(findings, "data_source_missing");
  if (!contentScopePhases.includes(model.phase)) addContentScopeFinding(findings, "phase_unknown");
  if (!finiteNonNegativeInteger(model.shownCount)) addContentScopeFinding(findings, "shown_count_invalid");
  if (!finiteNonNegativeInteger(model.totalCount)) addContentScopeFinding(findings, "total_count_invalid");
  if (model.filtered !== undefined && typeof model.filtered !== "boolean") addContentScopeFinding(findings, "filtered_flag_invalid");
  if (typeof model.hasContent !== "boolean") addContentScopeFinding(findings, "content_flag_invalid");
  if (model.staleContent !== undefined && typeof model.staleContent !== "boolean") addContentScopeFinding(findings, "stale_content_flag_invalid");

  const countsAreValid = finiteNonNegativeInteger(model.shownCount) && finiteNonNegativeInteger(model.totalCount);
  if (countsAreValid) {
    if (model.totalCount < model.shownCount) addContentScopeFinding(findings, "total_below_shown");
    if (model.filtered !== true && model.totalCount !== model.shownCount) addContentScopeFinding(findings, "unfiltered_count_mismatch");
    if (model.hasContent === true && model.shownCount === 0) addContentScopeFinding(findings, "content_without_shown_items");
  }

  switch (model.phase) {
    case "idle":
      if (model.hasContent !== false) addContentScopeFinding(findings, "idle_content_forbidden");
      if (model.shownCount !== 0) addContentScopeFinding(findings, "idle_shown_count_nonzero");
      if (model.totalCount !== 0) addContentScopeFinding(findings, "idle_total_count_nonzero");
      if (model.staleContent === true) addContentScopeFinding(findings, "idle_stale_content_forbidden");
      break;
    case "loading":
    case "error":
      if (model.staleContent === true) {
        if (model.hasContent !== true || model.shownCount <= 0) addContentScopeFinding(findings, `${model.phase}_stale_content_inconsistent`);
      } else {
        if (model.hasContent !== false) addContentScopeFinding(findings, `${model.phase}_content_requires_explicit_stale`);
        if (model.shownCount !== 0 || model.totalCount !== 0) addContentScopeFinding(findings, `${model.phase}_counts_require_explicit_stale`);
      }
      break;
    case "content":
      if (model.hasContent !== true || model.shownCount <= 0) addContentScopeFinding(findings, "content_phase_requires_content");
      if (model.staleContent === true) addContentScopeFinding(findings, "content_stale_flag_forbidden");
      break;
    case "empty":
      if (model.hasContent !== false) addContentScopeFinding(findings, "empty_phase_has_content");
      if (model.shownCount !== 0) addContentScopeFinding(findings, "empty_phase_shown_count_nonzero");
      if (model.staleContent === true) addContentScopeFinding(findings, "empty_phase_stale_content_forbidden");
      break;
    default:
      break;
  }
  return { valid: findings.length === 0, findings };
}

export interface ContentScopeProps extends HTMLAttributes<HTMLElement> {
  model: ContentScopeModel;
  emptyState?: ReactNode;
  loadingState?: ReactNode;
  errorState?: ReactNode;
  invalidState?: ReactNode;
}

/** Renders one independent scope and never derives its state from a sibling scope. */
export function ContentScope({
  model,
  emptyState,
  loadingState,
  errorState,
  invalidState,
  children,
  className,
  ...props
}: ContentScopeProps) {
  const validation = validateContentScope(model);
  const contentExpected = model.phase === "content" || ((model.phase === "loading" || model.phase === "error") && model.staleContent === true);
  const contentSlotState = contentExpected ? inspectContentSlot(children) : "empty";
  if (contentExpected && contentSlotState === "empty") addContentScopeFinding(validation.findings, "content_slot_empty");
  if (contentExpected && contentSlotState === "unknown") addContentScopeFinding(validation.findings, "content_slot_unverified");
  const modelValid = validation.valid;
  const valid = modelValid && (!contentExpected || contentSlotState === "nonempty");
  const renderedState = !modelValid ? "invalid" : contentExpected ? contentSlotState === "nonempty" ? "verified" : contentSlotState : "not-applicable";
  const body = !modelValid
    ? invalidState ?? null
    : contentExpected
      ? contentSlotState === "empty"
        ? invalidState ?? null
        : <div className="tcrn-content-scope__content" data-content-rendered-content={contentSlotState}>{children}</div>
      : model.phase === "empty"
        ? emptyState ?? null
        : model.phase === "loading"
          ? loadingState ?? null
          : model.phase === "error"
            ? errorState ?? null
            : null;

  return (
    <section
      {...props}
      className={cx("tcrn-content-scope", className)}
      data-content-scope={model.scope}
      data-content-source={model.dataSource}
      data-content-phase={model.phase}
      data-content-valid={valid ? "true" : "false"}
      data-content-model-valid={modelValid ? "true" : "false"}
      data-content-rendered={renderedState}
      data-content-shown-count={String(model.shownCount)}
      data-content-total-count={String(model.totalCount)}
      data-content-count-kind={model.filtered === true ? "filtered" : "total"}
      data-content-stale={model.staleContent === true ? "true" : "false"}
      data-content-validation-findings={validation.findings.length > 0 ? validation.findings.join("|") : undefined}
    >
      {body}
    </section>
  );
}

export interface FilterBarProps {
  label: string;
  children: ReactNode;
}

/**
 * The two default labels a GENERIC component needs.
 *
 * TableToolbar and TemplateGallery keep their small built-in label set here so
 * the core data-display primitives do not depend on a product vocabulary table.
 */
interface GenericPatternLabels {
  allFilter: string;
  templateGallery: string;
}

const genericPatternLabels: Record<TcrnLocale, GenericPatternLabels> = {
  "zh-CN": { allFilter: "全部", templateGallery: "模板" },
  en: { allFilter: "All", templateGallery: "Templates" },
  ja: { allFilter: "すべて", templateGallery: "テンプレート" },
  ko: { allFilter: "전체", templateGallery: "템플릿" },
  fr: { allFilter: "Tous", templateGallery: "Modèles" }
};

function genericLabels(locale: TcrnLocale | string | undefined): GenericPatternLabels {
  return genericPatternLabels[resolveDocumentLocale(locale)];
}

export function FilterBar({ label, children }: FilterBarProps) {
  return (
    <section className="tcrn-filter-bar" aria-label={label}>
      {children}
    </section>
  );
}

export interface TableToolbarFilterOption {
  id: string;
  label: string;
}

export interface TableToolbarProps {
  label: string;
  controlsId: string;
  searchLabel: string;
  searchPlaceholder?: string;
  filterLabel?: string;
  filterOptions?: TableToolbarFilterOption[];
  allFilterLabel?: string;
  matchCountFormat?: string;
  collapseLabel?: string;
  expandLabel?: string;
  selectedCount?: number;
  bulkActions?: ReactNode;
  onClearSelection?: () => void;
  clearSelectionLabel?: string;
  /** Which language the built-in "all" chip is said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
}

/* A dense table's tools: text search, optional key-based filter chips, a live match
   count, and an optional collapse control. The component is presentational and
   host-agnostic — it declares a data-attribute contract (data-table-toolbar-*) that
   the host wires: rows match a chip when they contain an element whose
   data-table-filter-key lists the chip's id, and match the search when their visible
   text contains the query. Both labels of the collapse control stay in the DOM so
   locale swaps keep working. */
export function TableToolbar({
  label,
  controlsId,
  searchLabel,
  searchPlaceholder,
  filterLabel,
  filterOptions,
  allFilterLabel,
  matchCountFormat = "{shown} / {total}",
  collapseLabel,
  expandLabel,
  selectedCount,
  bulkActions,
  onClearSelection,
  clearSelectionLabel = "Clear",
  locale
}: TableToolbarProps) {
  // Visible chip text sitting beside consumer-supplied filter labels, so an
  // English default put one untranslated word in an otherwise translated row.
  const inheritedLocale = useInheritedLocale(locale);
  const resolvedAllFilterLabel = allFilterLabel ?? genericLabels(inheritedLocale).allFilter;
  const hasSelection = typeof selectedCount === "number" && selectedCount > 0;
  return (
    <div role="group" className="tcrn-table-toolbar" aria-label={label} data-table-toolbar="true" data-table-toolbar-target={controlsId}>
      <SearchInput
        aria-label={searchLabel}
        placeholder={searchPlaceholder}
        aria-controls={controlsId}
        data-table-toolbar-search="true"
      />
      {filterOptions && filterOptions.length > 0 ? (
        <FilterBar label={filterLabel ?? label}>
          <button type="button" className="tcrn-table-toolbar__chip" aria-pressed="true" data-table-toolbar-filter="">
            {resolvedAllFilterLabel}
          </button>
          {filterOptions.map((option) => (
            <button key={option.id}
              type="button"
              className="tcrn-table-toolbar__chip"
              aria-pressed="false"
              data-table-toolbar-filter={option.id}
            >
              {option.label}
            </button>
          ))}
        </FilterBar>
      ) : null}
      {hasSelection ? (
        <div className="tcrn-table-toolbar__bulk" data-table-toolbar-bulk="true" data-selected-count={selectedCount}>
          <span className="tcrn-table-toolbar__selected-count">{selectedCount} selected</span>
          {bulkActions}
          {onClearSelection ? (
            <button type="button" className="tcrn-table-toolbar__clear-selection" onClick={onClearSelection}>
              {clearSelectionLabel}
            </button>
          ) : null}
        </div>
      ) : null}
      <span className="tcrn-table-toolbar__count" data-table-toolbar-count={matchCountFormat} aria-live="polite" />
      {collapseLabel ? (
        <button
          type="button"
          className="tcrn-table-toolbar__collapse"
          data-table-toolbar-collapse="true"
          aria-expanded="true"
          aria-controls={controlsId}
        >
          <span data-table-toolbar-collapse-label="collapse">{collapseLabel}</span>
          <span data-table-toolbar-collapse-label="expand">{expandLabel ?? collapseLabel}</span>
        </button>
      ) : null}
    </div>
  );
}

export interface RawPayloadBoxProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  payload: string;
  label?: string;
  maxHeight?: string;
  copyable?: boolean;
  copyLabel?: string;
  actions?: ReactNode;
}

export function RawPayloadBox({
  payload,
  label,
  maxHeight,
  copyable = false,
  copyLabel,
  actions,
  className,
  ...props
}: RawPayloadBoxProps) {
  const hasHeader = Boolean(label || copyable || actions);
  return (
    <section
      {...props}
      className={cx("tcrn-raw-payload", className)}
      data-raw-payload="true"
      aria-label={label}
    >
      {hasHeader ? (
        <div className="tcrn-raw-payload__header">
          {label ? <span className="tcrn-raw-payload__label">{label}</span> : <span />}
          <div className="tcrn-raw-payload__actions">
            {actions}
            {copyable ? (
              <ClipboardCopyButton
                text={payload}
                ariaLabel={copyLabel ?? "Copy payload"}
                idleLabel={copyLabel ?? "Copy"}
                size="sm"
                variant="quiet"
              />
            ) : null}
          </div>
        </div>
      ) : null}
      <pre className="tcrn-raw-payload__pre" style={maxHeight ? { maxHeight } : undefined}>
        {payload}
      </pre>
    </section>
  );
}

export interface DetailInspectorProps {
  title: string;
  items: KeyValueItem[];
}

export function DetailInspector({ title, items }: DetailInspectorProps) {
  return (
    <Surface className="tcrn-detail-inspector">
      <Heading level={3}>{title}</Heading>
      <KeyValueList items={items} />
    </Surface>
  );
}

export type Density = "comfortable" | "compact" | "dense";

export interface AttachmentTableLabels {
  type: string;
  label: string;
  reference: string;
  state: string;
}

interface TemplateGalleryLabels {
  use: string;
  disabledReason: string;
}

const templateGalleryLabels: Record<TcrnLocale, TemplateGalleryLabels> = {
  "zh-CN": { use: "使用模板", disabledReason: "静态设计系统模板样例；创建动作由产品路线自身持有" },
  en: { use: "Use template", disabledReason: "Static Design System template fixture; product route owns creation" },
  ja: { use: "テンプレートを使用", disabledReason: "静的なデザインシステムのテンプレート例です。作成はプロダクト側のルートが保持します" },
  ko: { use: "템플릿 사용", disabledReason: "정적 디자인 시스템 템플릿 예시입니다. 생성은 제품 경로가 보유합니다" },
  fr: { use: "Utiliser le modèle", disabledReason: "Exemple de modèle statique du design system ; la création appartient à la route produit" }
};

export interface TemplateCard {
  id: string;
  title: string;
  description: ReactNode;
  state?: CopyStateInput;
}

export interface TemplateGalleryProps {
  label?: string;
  templates: TemplateCard[];
  density?: Density;
  locale?: TcrnLocale | string;
}

export function TemplateGallery({ label, templates, density = "compact", locale }: TemplateGalleryProps) {
  const inheritedLocale = useInheritedLocale(locale);
  const copy = templateGalleryLabels[resolveDocumentLocale(inheritedLocale)];
  return (
    <section className={cx("tcrn-template-gallery", `tcrn-template-gallery--${density}`)} aria-label={label ?? genericLabels(inheritedLocale).templateGallery} data-pattern="template-gallery" data-density={density}>
      {templates.map((template) => (
        <Surface key={template.id} className="tcrn-template-gallery__card">
          <Heading level={3}>{template.title}</Heading>
          <Text>{template.description}</Text>
          {template.state ? <StatusBadge state={template.state} locale={locale} /> : null}
          <Button type="button" size="sm" disabled disabledReason={copy.disabledReason}>
            {copy.use}
          </Button>
        </Surface>
      ))}
    </section>
  );
}

interface SearchableListLabels {
  search: string;
  loading: string;
  empty: string;
  noMatch: (query: string) => string;
  truncated: (shown: number, total: number) => string;
  unavailable: string;
}

// `resolveDocumentLocale` moved to `../../utils.js` when Clipboard and Navigation
// needed the same three-step resolution. Three private copies of one resolver is
// how they drift into answering the same question differently.

export const searchableListLabels: Record<TcrnLocale, SearchableListLabels> = {
  "zh-CN": {
    search: "检索",
    loading: "正在读取选项…",
    empty: "没有可选项。",
    noMatch: (query) => `没有匹配「${query}」的选项。`,
    truncated: (shown, total) => `显示 ${shown} / ${total} 项，继续输入以收窄。`,
    unavailable: "此路线中不可选择该项"
  },
  en: {
    search: "Search",
    loading: "Loading options…",
    empty: "There is nothing to choose from.",
    noMatch: (query) => `No option matches “${query}”.`,
    truncated: (shown, total) => `Showing ${shown} of ${total}; keep typing to narrow.`,
    unavailable: "This option is unavailable in this route"
  },
  ja: {
    search: "検索",
    loading: "選択肢を読み込んでいます…",
    empty: "選択できる項目がありません。",
    noMatch: (query) => `「${query}」に一致する選択肢はありません。`,
    truncated: (shown, total) => `${total} 件中 ${shown} 件を表示。入力を続けて絞り込んでください。`,
    unavailable: "この経路ではこの項目を選択できません"
  },
  ko: {
    search: "검색",
    loading: "선택지를 불러오는 중…",
    empty: "선택할 항목이 없습니다.",
    noMatch: (query) => `"${query}"과(와) 일치하는 항목이 없습니다.`,
    truncated: (shown, total) => `${total}개 중 ${shown}개 표시. 계속 입력하여 좁히십시오.`,
    unavailable: "이 경로에서는 이 항목을 선택할 수 없습니다"
  },
  fr: {
    search: "Rechercher",
    loading: "Chargement des options…",
    empty: "Aucune option disponible.",
    noMatch: (query) => `Aucune option ne correspond à « ${query} ».`,
    truncated: (shown, total) => `${shown} sur ${total} affichées ; continuez à saisir pour affiner.`,
    unavailable: "Cette option est indisponible dans cette route"
  }
};

/**
 * Default labels for data-display components that carry their own.
 *
 * Each of these was a single English literal in a parameter default. A consumer
 * that passes the prop is fine, but a consumer that relies on the default — which
 * is what a default is for — put English into a translated page, and for the
 * aria-label-only components it was invisible on screen and audible
 * to exactly the reader least able to work around it.
 *
 * Resolved through `resolveDocumentLocale`, so a page that declares its language
 * gets these translated without every call site being edited.
 */
export interface SearchableListItem {
  id: string;
  label: string;
  /** Trailing note, typically a machine token or count. */
  meta?: ReactNode;
  /** Leading content: an icon, a swatch, a status dot. */
  lead?: ReactNode;
  description?: string;
  /** Renders as a link rather than a button; keeps middle-click and new-tab working. */
  href?: string;
  disabled?: boolean;
  disabledReason?: string;
  /** Pins the item above the separator, for an "all"/"none" option. */
  pinned?: boolean;
}

export interface SearchableListProps {
  label: string;
  items: SearchableListItem[];
  /** Currently chosen item id, if any. */
  selectedId?: string;
  onSelect?: (id: string, item: SearchableListItem) => void;
  /** Controlled query. Leave both undefined to let the component own it. */
  query?: string;
  onQueryChange?: (query: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  /**
   * Item count from which the search field appears.
   *
   * A search box over five options is furniture; over fifty it is the only way
   * in. The threshold is a prop because the honest answer depends on the list.
   */
  searchThreshold?: number;
  /** Shown while items are being fetched — one of the four states this pattern owes. */
  loading?: boolean;
  loadingLabel?: string;
  emptyLabel?: string;
  /** Shown when a query matches nothing, which is a different empty from "no items". */
  noMatchLabel?: string;
  maxVisible?: number;
  locale?: TcrnLocale;
}

/**
 * The searchable list — a selection surface for option sets too large or too
 * remote for a plain `Select`.
 *
 * The Selection and list patterns page has specified this escalation path since
 * it was written ("large or remote sets need search, loading, empty, and
 * keyboard states") while the package shipped only `Select`, so every product
 * that hit the escalation had to invent its own menu. This is that component, and
 * it owes all four of those states by contract rather than by intention.
 *
 * It is deliberately not a combobox: the trigger belongs to the caller, so the
 * same list can sit in a popover, a sidebar, or a page. What it owns is the part
 * that keeps being reinvented — filtering, the four states, roving keyboard
 * focus, and one selection grammar.
 */
export function SearchableList({
  label,
  items,
  selectedId,
  onSelect,
  query,
  onQueryChange,
  searchLabel,
  searchPlaceholder,
  searchThreshold = 8,
  loading = false,
  loadingLabel,
  emptyLabel,
  noMatchLabel,
  maxVisible,
  locale
}: SearchableListProps) {
  const [ownQuery, setOwnQuery] = useState("");
  const copy = searchableListLabels[resolveDocumentLocale(useInheritedLocale(locale))];
  const activeQuery = query ?? ownQuery;
  const setQuery = (next: string) => {
    if (onQueryChange) onQueryChange(next);
    if (query === undefined) setOwnQuery(next);
  };

  const terms = activeQuery.toLowerCase().split(/\s+/u).filter(Boolean);
  // Every term must hit, because typing a second word is a person narrowing.
  const matches = items.filter((item) => {
    if (terms.length === 0) return true;
    const haystack = `${item.label}\n${item.description ?? ""}\n${item.id}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  const pinned = matches.filter((item) => item.pinned);
  const rest = matches.filter((item) => !item.pinned);
  const visibleRest = maxVisible ? rest.slice(0, maxVisible) : rest;
  const showSearch = items.length >= searchThreshold;

  // Roving focus: the list is one tab stop and arrows move within it, which is
  // what a listbox owes and what a pile of tabbable links does not give.
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const focusables = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("[data-searchable-list-item]:not([aria-disabled='true'])"));
    const index = focusables.indexOf(document.activeElement as HTMLElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? index + 1 : index - 1;
      focusables[(next + focusables.length) % focusables.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      (event.key === "Home" ? focusables[0] : focusables[focusables.length - 1])?.focus();
    }
  };

  const renderItem = (item: SearchableListItem) => {
    const selected = item.id === selectedId;
    const reason = item.disabled
      ? requiredText(item.disabledReason, copy.unavailable)
      : undefined;
    const inner = (
      <>
        {item.lead ? <span className="tcrn-searchable-list__lead">{item.lead}</span> : null}
        <span className="tcrn-searchable-list__label">
          {item.label}
          {item.description ? (
            <span className="tcrn-searchable-list__description">{item.description}</span>
          ) : null}
        </span>
        {item.meta ? <span className="tcrn-searchable-list__meta">{item.meta}</span> : null}
      </>
    );
    const shared = {
      className: "tcrn-searchable-list__item",
      "data-searchable-list-item": "true",
      "data-selected": selected ? "true" : undefined,
      "aria-current": selected ? ("true" as const) : undefined,
      "aria-disabled": item.disabled ? ("true" as const) : undefined,
      title: reason,
      "data-disabled-reason": reason
    };
    // A link when the caller gave a destination, so the row keeps the behaviour
    // people expect of one; a button when selecting is not navigation.
    if (item.href && !item.disabled) {
      return (
        <a key={item.id} {...shared} href={item.href} onClick={() => onSelect?.(item.id, item)}>
          {inner}
        </a>
      );
    }
    return (
      // The React key stays on the same line as the tag: a line that opens with
      // `key=` matches the secret scanner's env-assignment pattern.
      <button key={item.id}
        {...shared}
        type="button"
        disabled={item.disabled}
        onClick={() => onSelect?.(item.id, item)}
      >
        {inner}
      </button>
    );
  };

  return (
    <div className="tcrn-searchable-list" data-pattern="searchable-list" aria-label={label}>
      {showSearch ? (
        <SearchInput
          aria-label={searchLabel ?? label}
          placeholder={searchPlaceholder ?? copy.search}
          value={activeQuery}
          onChange={(event) => setQuery(event.currentTarget.value)}
          data-searchable-list-search="true"
        />
      ) : null}
      {loading ? (
        <div className="tcrn-searchable-list__state" data-searchable-list-state="loading" aria-live="polite">
          <Skeleton />
          <Text>{loadingLabel ?? copy.loading}</Text>
        </div>
      ) : items.length === 0 ? (
        <div className="tcrn-searchable-list__state" data-searchable-list-state="empty">
          <EmptyState title={emptyLabel ?? copy.empty} />
        </div>
      ) : matches.length === 0 ? (
        // A query that matches nothing is not the same as having nothing, and a
        // reader who cannot tell will go looking for options that are right there.
        <div className="tcrn-searchable-list__state" data-searchable-list-state="no-match">
          <EmptyState title={noMatchLabel ?? copy.noMatch(activeQuery)} />
        </div>
      ) : (
        // A group of links and buttons, not a listbox: role="listbox" obliges
        // every child to be an option, and an option cannot be a link — so
        // claiming it would be an ARIA promise the markup breaks, which serves a
        // screen reader worse than making no claim. Selection is announced per
        // item with aria-current, and the arrow-key roving below supplies the
        // keyboard behaviour a listbox would have given.
        <div
          className="tcrn-searchable-list__items"
          role="group"
          aria-label={label}
          onKeyDown={onKeyDown}
        >
          {pinned.map(renderItem)}
          {pinned.length > 0 && visibleRest.length > 0 ? (
            <hr className="tcrn-searchable-list__divider" role="presentation" />
          ) : null}
          {visibleRest.map(renderItem)}
          {visibleRest.length < rest.length ? (
            <Text className="tcrn-searchable-list__truncation">
              {copy.truncated(visibleRest.length, rest.length)}
            </Text>
          ) : null}
        </div>
      )}
    </div>
  );
}
