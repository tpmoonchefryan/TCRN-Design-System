// TCRN-DS-STORY-189: DataGrid's keyboard, sort and empty behaviour in a DOM. The browser checks of the
// evidence cover the frame, the fixed column and the focus ring; JSDOM has no layout.
import assert from "node:assert/strict";
import test from "node:test";
import { act, type ReactElement } from "react";
import { DataGrid, EmptyState, type DataGridColumn, type DataGridSortDirection } from "../index.js";
import { createDomInteractionHarness, type DomInteractionHarness } from "./dom-harness.js";

const columns: DataGridColumn[] = [
  { id: "no", header: "Number", sortable: true },
  { id: "status", header: "Status" },
  { id: "amount", header: "Amount", sortable: true, align: "end" },
];
const rows = [
  { id: "a", cells: [<a key="a" href="#a">A-1</a>, "Paid", "1,200.00"] },
  { id: "b", cells: [<a key="b" href="#b">A-2</a>, "Open", "300.00"] },
  { id: "c", cells: [<a key="c" href="#c">A-3</a>, "Held", <input key="note" aria-label="Note" />] },
];

async function press(harness: DomInteractionHarness, key: string, modifiers: KeyboardEventInit = {}) {
  const target = harness.document.activeElement!;
  const event = new harness.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...modifiers });
  await act(async () => { target.dispatchEvent(event); });
  return event;
}

const focused = (harness: DomInteractionHarness) => harness.document.activeElement as HTMLElement;
const text = (element: Element) => element.textContent?.trim();
// The grid's Tab stops: elements in the grid that Tab reaches (tabindex 0 or a natively focusable control without -1).
const tabStops = (harness: DomInteractionHarness) => [...harness.document.querySelectorAll<HTMLElement>("table [tabindex], table a[href], table button, table input")]
  .filter((element) => element.tabIndex >= 0);

async function withGrid(ui: ReactElement, run: (harness: DomInteractionHarness) => Promise<void>) {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(ui);
    await run(harness);
  } finally {
    await harness.cleanup();
  }
}

test("STORY-189 the grid is one Tab stop and the arrow keys walk the cells and the header row without wrapping", async () => {
  await withGrid(<DataGrid label="Settlements" locale="en" columns={columns} rows={rows} onSort={() => {}} />, async (harness) => {
    // A cell whose only control is a link hands its focus to the link, which leaves the Tab order.
    const first = harness.document.querySelector<HTMLAnchorElement>('a[href="#a"]')!;
    assert.equal(first.tabIndex, 0);
    assert.equal(first.closest("td")!.hasAttribute("tabindex"), false);
    // The note field keeps its own Tab stop; everything else is -1.
    assert.deepEqual(tabStops(harness).map(text), ["A-1", ""]);
    assert.equal(tabStops(harness)[1]!.getAttribute("aria-label"), "Note");

    await act(async () => { first.focus(); });
    assert.equal((await press(harness, "ArrowRight")).defaultPrevented, true);
    assert.equal(text(focused(harness)), "Paid");
    await press(harness, "ArrowUp");
    assert.equal(focused(harness).tagName, "TH");
    assert.equal(text(focused(harness)), "Status");
    const top = await press(harness, "ArrowUp");
    assert.equal(top.defaultPrevented, true, "the top edge keeps the page from scrolling");
    assert.equal(text(focused(harness)), "Status", "Up from the header row stays");
    await press(harness, "ArrowLeft");
    assert.equal(focused(harness).className, "tcrn-data-grid__sort", "a sortable header is reached on its sort button");
    assert.equal(text(focused(harness)), "Number");
    await press(harness, "ArrowLeft");
    assert.equal(text(focused(harness)), "Number", "Left at the first column stays");
    await press(harness, "End");
    assert.equal(text(focused(harness)), "Amount");
    await press(harness, "ArrowDown");
    assert.equal(text(focused(harness)), "1,200.00");
    await press(harness, "Home");
    assert.equal(focused(harness), first);
    await press(harness, "End", { ctrlKey: true });
    assert.equal(focused(harness).tagName, "TD", "the last cell of the last row is the note's cell itself");
    assert.equal(focused(harness).querySelector("input")?.getAttribute("aria-label"), "Note");
    await press(harness, "ArrowDown");
    await press(harness, "ArrowRight");
    assert.equal(focused(harness).querySelector("input")?.getAttribute("aria-label"), "Note", "the bottom and right edges stay");
    await press(harness, "Home", { ctrlKey: true });
    assert.equal(text(focused(harness)), "Number");

    // The roving stop follows focus: one element of the grid has tabindex 0, the last one focused.
    await press(harness, "ArrowDown");
    await press(harness, "ArrowDown");
    assert.equal(text(focused(harness)), "A-2");
    const zero = [...harness.document.querySelectorAll<HTMLElement>("table [tabindex]")].filter((element) => element.tabIndex === 0);
    assert.deepEqual(zero.map(text), ["A-2"]);

    // A field in a cell keeps its own keys.
    const note = harness.document.querySelector<HTMLInputElement>('input[aria-label="Note"]')!;
    await act(async () => { note.focus(); });
    assert.equal((await press(harness, "ArrowLeft")).defaultPrevented, false);
    assert.equal(focused(harness), note);
  });
});

test("STORY-189 a sortable header asks for the next direction and the status message says the new order once it is shown", async () => {
  const calls: Array<[string, DataGridSortDirection]> = [];
  const grid = (sortColumnId?: string, sortDirection?: DataGridSortDirection) =>
    <DataGrid label="Settlements" locale="en" columns={columns} rows={rows} sortColumnId={sortColumnId} sortDirection={sortDirection}
      onSort={(id, direction) => calls.push([id, direction])} />;
  await withGrid(grid("amount", "descending"), async (harness) => {
    const status = harness.document.querySelector('[role="status"]')!;
    assert.equal(status.textContent, "", "the first render says nothing");
    const buttons = [...harness.document.querySelectorAll<HTMLButtonElement>(".tcrn-data-grid__sort")];
    await harness.dispatchClick(buttons[0]!);
    await harness.dispatchClick(buttons[1]!);
    assert.deepEqual(calls, [["no", "ascending"], ["amount", "ascending"]], "unsorted gives ascending; descending gives ascending");
    await harness.render(grid("no", "ascending"));
    assert.equal(status.textContent, "Sorted by Number, ascending");
    assert.equal(harness.document.querySelector('th[aria-sort="ascending"]')?.textContent, "Number");
    await harness.dispatchClick(buttons[0]!);
    assert.deepEqual(calls.at(-1), ["no", "descending"]);
    await harness.render(grid("no", "descending"));
    assert.equal(status.textContent, "Sorted by Number, descending");
    assert.equal(buttons[0]!.querySelector("svg")?.getAttribute("data-icon-name"), "chevron-down");
    await harness.render(grid("no", "descending"));
    assert.equal(status.textContent, "Sorted by Number, descending", "a render without a new order changes nothing");
  });
  await withGrid(<DataGrid label="Settlements" locale="zh-CN" columns={columns} rows={rows} sortColumnId="amount" sortDirection="descending" onSort={() => {}} />, async (harness) => {
    await harness.render(<DataGrid label="Settlements" locale="zh-CN" columns={columns} rows={rows} sortColumnId="amount" sortDirection="ascending" onSort={() => {}} />);
    assert.equal(harness.document.querySelector('[role="status"]')?.textContent, "已按Amount升序排列");
  });
});

test("STORY-189 without rows the first header is the Tab stop and Down reaches the empty cell, whose own action stays in the Tab order", async () => {
  const empty = <EmptyState headingLevel={4} title="No settlements match" description="Clear the filters and try again."
    action={<button type="button">Clear filters</button>} />;
  await withGrid(<DataGrid label="Settlements" columns={columns} rows={[]} emptyState={empty} onSort={() => {}} />, async (harness) => {
    const header = harness.document.querySelector<HTMLButtonElement>(".tcrn-data-grid__sort")!;
    assert.equal(header.tabIndex, 0);
    const action = [...harness.document.querySelectorAll("button")].find((button) => button.textContent === "Clear filters")!;
    assert.equal(action.hasAttribute("tabindex"), false, "the grid does not take over the empty state's action");
    await act(async () => { header.focus(); });
    await press(harness, "End");
    await press(harness, "ArrowDown");
    const cell = focused(harness);
    assert.equal(cell.className, "tcrn-data-grid__empty");
    assert.equal(cell.getAttribute("colspan"), "3");
    assert.match(cell.textContent ?? "", /No settlements match/);
    await press(harness, "ArrowRight");
    assert.equal(focused(harness), cell, "the empty row is one cell");
    await press(harness, "ArrowUp");
    assert.equal(text(focused(harness)), "Number", "up from the empty cell reaches the first header");
    assert.equal(harness.document.querySelector("table")!.getAttribute("aria-rowcount"), "2");
  });
});

test("STORY-189 the product's own key handler runs first and can keep a key from the grid", async () => {
  const seen: string[] = [];
  await withGrid(<DataGrid label="Settlements" columns={columns} rows={rows}
    onKeyDown={(event) => { seen.push(event.key); if (event.key === "ArrowDown") event.preventDefault(); }} />, async (harness) => {
    const first = harness.document.querySelector<HTMLAnchorElement>('a[href="#a"]')!;
    await act(async () => { first.focus(); });
    await press(harness, "ArrowDown");
    assert.equal(focused(harness), first, "a prevented key does not move");
    await press(harness, "ArrowRight");
    assert.equal(text(focused(harness)), "Paid");
    assert.deepEqual(seen, ["ArrowDown", "ArrowRight"]);
  });
});
