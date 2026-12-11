import { createElement, type AriaAttributes, type AriaRole, type ReactNode } from "react";

// Layout primitives (TCRN-DS-STORY-187): Stack, Inline, Grid and SidebarLayout set the space
// between things and how they line up, and nothing else: no colour, edge or radius. Every
// spacing prop takes a step of the --tcrn-space-* scale by name, so a bare length cannot reach
// the page; a value outside its list fails the types and throws at render. They take no
// className or style either (that also throws): the props are the whole layout vocabulary.
// Only id, role, aria-* and data-* attributes reach the element.

/** A step of the --tcrn-space-* scale: "4" is var(--tcrn-space-4), 16px; "0" is no gap. */
export type LayoutSpace = "0" | "0h" | "1" | "1h" | "2" | "2h" | "3" | "3h" | "4" | "5" | "6" | "7" | "8" | "10" | "12";
/** A container breakpoint: md is --tcrn-breakpoint-md (720px), lg --tcrn-breakpoint-lg (1024px). */
export type LayoutBreakpoint = "md" | "lg";
export type GridColumnCount = 1 | 2 | 3 | 4 | 6;
/** One count for every width, or the count from each container breakpoint up. */
export type GridColumns = GridColumnCount | { base?: GridColumnCount; md?: GridColumnCount; lg?: GridColumnCount };

const spaceSteps: readonly LayoutSpace[] = ["0", "0h", "1", "1h", "2", "2h", "3", "3h", "4", "5", "6", "7", "8", "10", "12"];
const columnCounts: readonly GridColumnCount[] = [1, 2, 3, 4, 6];
const breakpoints: readonly LayoutBreakpoint[] = ["md", "lg"];

/** The attributes a layout primitive passes to its element: id, role, aria-* and data-*. */
export interface LayoutPassThroughProps extends AriaAttributes {
  id?: string;
  role?: AriaRole;
  [attribute: `data-${string}`]: string | number | boolean | undefined;
}

function oneOf<T>(component: string, prop: string, value: unknown, allowed: readonly T[]): T {
  if (!allowed.includes(value as T)) {
    throw new Error(`${component} ${prop}=${JSON.stringify(value)} is not allowed; use one of ${allowed.map((item) => JSON.stringify(item)).join(", ")}. Spacing props take a --tcrn-space-* step by name, never a length.`);
  }
  return value as T;
}

function passThrough(component: string, props: Record<string, unknown>): Record<string, unknown> {
  const attributes: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props)) {
    if (name === "className" || name === "style") {
      throw new Error(`${component} takes no ${name}: its props set the layout, and data-* attributes serve as test hooks.`);
    }
    if (name === "id" || name === "role" || name.startsWith("aria-") || name.startsWith("data-")) attributes[name] = value;
  }
  return attributes;
}

export type StackElement = "div" | "section" | "ul" | "ol" | "li" | "form" | "fieldset" | "label" | "header" | "footer";
const stackElements: readonly StackElement[] = ["div", "section", "ul", "ol", "li", "form", "fieldset", "label", "header", "footer"];

export interface StackProps extends LayoutPassThroughProps {
  /** Space between the children. Default "4" (16px). */
  gap?: LayoutSpace;
  /** Inline alignment of the children. Default "stretch": each child takes the full width. */
  align?: "stretch" | "start" | "center" | "end";
  /** The element rendered. Lists and fieldsets lose their default margin, padding, border and markers. */
  as?: StackElement;
  children?: ReactNode;
}

/** Children in one column with a token gap between them. */
export function Stack({ gap = "4", align = "stretch", as = "div", children, ...props }: StackProps) {
  return createElement(oneOf("Stack", "as", as, stackElements), {
    ...passThrough("Stack", props),
    className: "tcrn-stack",
    "data-gap": oneOf("Stack", "gap", gap, spaceSteps),
    "data-align": oneOf("Stack", "align", align, ["stretch", "start", "center", "end"])
  }, children);
}

export type InlineElement = "div" | "span" | "ul" | "ol" | "li" | "nav" | "header" | "footer" | "label";
const inlineElements: readonly InlineElement[] = ["div", "span", "ul", "ol", "li", "nav", "header", "footer", "label"];

export interface InlineProps extends LayoutPassThroughProps {
  /** Space between the children of a line. Default "2" (8px). */
  gap?: LayoutSpace;
  /** Space between wrapped lines. Default: gap. */
  rowGap?: LayoutSpace;
  /** Block alignment of the children in a line. Default "center". */
  align?: "center" | "start" | "end" | "baseline" | "stretch";
  /** Distribution along the line; "between" pushes the first and last child to the ends. Default "start". */
  justify?: "start" | "center" | "end" | "between";
  /** Children wrap onto further lines when the line is full. Default true. */
  wrap?: boolean;
  as?: InlineElement;
  children?: ReactNode;
}

/** Children in a row that wraps, with token gaps. */
export function Inline({ gap = "2", rowGap, align = "center", justify = "start", wrap = true, as = "div", children, ...props }: InlineProps) {
  const columnGap = oneOf("Inline", "gap", gap, spaceSteps);
  return createElement(oneOf("Inline", "as", as, inlineElements), {
    ...passThrough("Inline", props),
    className: "tcrn-inline",
    "data-gap": columnGap,
    "data-row-gap": rowGap === undefined ? columnGap : oneOf("Inline", "rowGap", rowGap, spaceSteps),
    "data-align": oneOf("Inline", "align", align, ["center", "start", "end", "baseline", "stretch"]),
    "data-justify": oneOf("Inline", "justify", justify, ["start", "center", "end", "between"]),
    "data-wrap": oneOf("Inline", "wrap", wrap, [true, false]) ? "true" : "false"
  }, children);
}

export type GridElement = "div" | "ul" | "ol" | "section" | "dl";
const gridElements: readonly GridElement[] = ["div", "ul", "ol", "section", "dl"];

export interface GridProps extends LayoutPassThroughProps {
  /** Equal columns: one count, or { base, md, lg } counts from each container breakpoint up. Default 1. */
  columns?: GridColumns;
  /** Space between columns. Default "4" (16px). */
  gap?: LayoutSpace;
  /** Space between rows. Default: gap. */
  rowGap?: LayoutSpace;
  /** Block alignment of each cell's content. Default "stretch". */
  align?: "stretch" | "start" | "center" | "end";
  as?: GridElement;
  children?: ReactNode;
}

function gridColumns(columns: unknown): { base: GridColumnCount; md?: GridColumnCount; lg?: GridColumnCount } {
  if (typeof columns === "number") return { base: oneOf("Grid", "columns", columns, columnCounts) };
  if (columns === null || typeof columns !== "object" || Array.isArray(columns)) {
    throw new Error(`Grid columns=${JSON.stringify(columns)} is not allowed; give a count (${columnCounts.join(", ")}) or { base, md, lg } counts.`);
  }
  const counts: { base: GridColumnCount; md?: GridColumnCount; lg?: GridColumnCount } = { base: 1 };
  for (const [key, count] of Object.entries(columns)) {
    if (key !== "base" && !breakpoints.includes(key as LayoutBreakpoint)) {
      throw new Error(`Grid columns key "${key}" is not a breakpoint name; use base, ${breakpoints.join(" or ")}.`);
    }
    if (count !== undefined) counts[key as "base" | LayoutBreakpoint] = oneOf("Grid", `columns.${key}`, count, columnCounts);
  }
  return counts;
}

/**
 * Equal columns that switch count at the container breakpoints. The grid measures the width of
 * its own frame, not the viewport, so it needs a parent of definite width (block flow, a Stack, a
 * Surface, the shell's paper).
 */
export function Grid({ columns = 1, gap = "4", rowGap, align = "stretch", as = "div", children, ...props }: GridProps) {
  const counts = gridColumns(columns);
  const columnGap = oneOf("Grid", "gap", gap, spaceSteps);
  return createElement("div", { className: "tcrn-grid-frame" }, createElement(oneOf("Grid", "as", as, gridElements), {
    ...passThrough("Grid", props),
    className: "tcrn-grid",
    "data-columns": String(counts.base),
    "data-columns-md": counts.md === undefined ? undefined : String(counts.md),
    "data-columns-lg": counts.lg === undefined ? undefined : String(counts.lg),
    "data-gap": columnGap,
    "data-row-gap": rowGap === undefined ? columnGap : oneOf("Grid", "rowGap", rowGap, spaceSteps),
    "data-align": oneOf("Grid", "align", align, ["stretch", "start", "center", "end"])
  }, children));
}

export interface SidebarLayoutProps extends LayoutPassThroughProps {
  /** The sidebar's content, rendered in an aside landmark after the main column. */
  sidebar: ReactNode;
  /** The aside landmark's name. Required. */
  sidebarLabel: string;
  /** sm is --tcrn-layout-sidebar-sm (220px), md --tcrn-layout-sidebar-md (320px). Default "md". */
  sidebarWidth?: "sm" | "md";
  /** Side of the sidebar when the two sit side by side. The DOM keeps the main column first. Default "end". */
  sidebarPosition?: "start" | "end";
  /** Below this container breakpoint the two stack. Default "lg". */
  collapseBelow?: LayoutBreakpoint;
  /** Which comes first on screen when stacked; reading and focus order stay main first. Default "main-first". */
  stackedOrder?: "main-first" | "sidebar-first";
  /** Space between the main column and the sidebar, side by side or stacked. Default "6" (24px). */
  gap?: LayoutSpace;
  /** The main column. */
  children?: ReactNode;
}

/**
 * A main column with a fixed-width sidebar. It measures its own frame: from the collapseBelow
 * breakpoint up the two sit side by side, below it they stack.
 */
export function SidebarLayout({
  sidebar, sidebarLabel, sidebarWidth = "md", sidebarPosition = "end", collapseBelow = "lg",
  stackedOrder = "main-first", gap = "6", children, ...props
}: SidebarLayoutProps) {
  if (typeof sidebarLabel !== "string" || sidebarLabel.trim() === "") {
    throw new Error("SidebarLayout needs sidebarLabel: the sidebar is an aside landmark and is announced by that name.");
  }
  return createElement("div", { className: "tcrn-sidebar-layout-frame" }, createElement("div", {
    ...passThrough("SidebarLayout", props),
    className: "tcrn-sidebar-layout",
    "data-sidebar-width": oneOf("SidebarLayout", "sidebarWidth", sidebarWidth, ["sm", "md"]),
    "data-sidebar-position": oneOf("SidebarLayout", "sidebarPosition", sidebarPosition, ["start", "end"]),
    "data-collapse-below": oneOf("SidebarLayout", "collapseBelow", collapseBelow, breakpoints),
    "data-stacked-order": oneOf("SidebarLayout", "stackedOrder", stackedOrder, ["main-first", "sidebar-first"]),
    "data-gap": oneOf("SidebarLayout", "gap", gap, spaceSteps)
  },
  createElement("div", { className: "tcrn-sidebar-layout__main" }, children),
  createElement("aside", { className: "tcrn-sidebar-layout__sidebar", "aria-label": sidebarLabel }, sidebar)));
}
