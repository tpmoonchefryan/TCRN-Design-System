// TCRN-DS-STORY-190: NumberedPagination's presses, page-size change, focus at the ends, loading and its status
// message in a DOM. The browser checks of the evidence cover the narrow layout and the focus ring.
import assert from "node:assert/strict";
import test from "node:test";
import { act, useState } from "react";
import { NumberedPagination, type NumberedPaginationProps } from "../index.js";
import { createDomInteractionHarness, type DomInteractionHarness } from "./dom-harness.js";

type Paging = { page: number; pageSize: number };

function Controlled({ initial, calls, ...props }: { initial: Paging; calls: Paging[] } & Partial<NumberedPaginationProps>) {
  const [paging, setPaging] = useState(initial);
  return <NumberedPagination label="Settlement pages" locale="zh-CN" total={137} pageSizeOptions={[10, 20, 50]} {...props}
    page={paging.page} pageSize={paging.pageSize} onChange={(next) => { calls.push(next); setPaging(next); }} />;
}

const pageButton = (harness: DomInteractionHarness, page: number) =>
  harness.document.querySelector<HTMLElement>(`.tcrn-numbered-pagination__page[aria-label="第 ${page} 页"]`)!;
const step = (harness: DomInteractionHarness, direction: "previous" | "next") =>
  harness.document.querySelector<HTMLButtonElement>(`[data-numbered-pagination-step="${direction}"]`)!;
const current = (harness: DomInteractionHarness) => harness.document.querySelector('[aria-current="page"]')?.textContent;
const numbers = (harness: DomInteractionHarness) => [...harness.document.querySelectorAll(".tcrn-numbered-pagination__pages > li")].map((item) => item.textContent).join(" ");
const status = (harness: DomInteractionHarness) => harness.document.querySelector('[role="status"]')?.textContent;

async function choosePageSize(harness: DomInteractionHarness, value: string) {
  const select = harness.document.querySelector("select")!;
  await act(async () => {
    select.value = value;
    select.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
  });
}

async function withHarness(run: (harness: DomInteractionHarness) => Promise<void>) {
  const harness = createDomInteractionHarness();
  try {
    await run(harness);
  } finally {
    await harness.cleanup();
  }
}

test("STORY-190 page numbers, previous and next ask for their page, and a new page size starts at page 1", async () => {
  await withHarness(async (harness) => {
    const calls: Paging[] = [];
    await harness.render(<Controlled initial={{ page: 4, pageSize: 20 }} calls={calls} />);
    assert.equal(numbers(harness), "1 2 3 4 5 6 7");
    assert.equal(status(harness), "", "the first render says nothing");
    await harness.dispatchClick(pageButton(harness, 5));
    assert.deepEqual(calls, [{ page: 5, pageSize: 20 }]);
    assert.equal(current(harness), "5");
    assert.equal(status(harness), "第 5 页，共 7 页");
    await harness.dispatchClick(pageButton(harness, 5));
    assert.equal(calls.length, 1, "the current page asks for nothing");
    await harness.dispatchClick(step(harness, "next"));
    await harness.dispatchClick(step(harness, "previous"));
    assert.deepEqual(calls.slice(1), [{ page: 6, pageSize: 20 }, { page: 5, pageSize: 20 }]);
    await choosePageSize(harness, "50");
    assert.deepEqual(calls.at(-1), { page: 1, pageSize: 50 });
    assert.equal(numbers(harness), "1 2 3");
    assert.equal(current(harness), "1");
    assert.equal(status(harness), "第 1 页，共 3 页");
    assert.match(harness.document.querySelector(".tcrn-numbered-pagination__range")!.textContent!, /第 1–50 条，共 137 条/);
  });
});

test("STORY-190 a press that reaches the first or last page moves focus to the current page number", async () => {
  await withHarness(async (harness) => {
    const calls: Paging[] = [];
    await harness.render(<Controlled initial={{ page: 6, pageSize: 20 }} calls={calls} />);
    const next = step(harness, "next");
    await act(async () => { next.focus(); });
    await harness.dispatchClick(next);
    assert.equal(step(harness, "next").disabled, true);
    assert.equal(step(harness, "next").title, "下一页 — 已经是最后一页");
    assert.equal(harness.document.activeElement, pageButton(harness, 7), "focus is on page 7, not lost");
    // A press that does not reach an end leaves focus where it is.
    const previous = step(harness, "previous");
    await act(async () => { previous.focus(); });
    await harness.dispatchClick(previous);
    assert.equal(current(harness), "6");
    assert.equal(harness.document.activeElement, previous);
    for (let page = 6; page > 2; page -= 1) await harness.dispatchClick(step(harness, "previous"));
    assert.equal(current(harness), "2");
    await harness.dispatchClick(step(harness, "previous"));
    assert.equal(step(harness, "previous").disabled, true);
    assert.equal(harness.document.activeElement, pageButton(harness, 1));
  });
});

test("STORY-190 while loading the page controls wait and keep focus, and the page size stays available", async () => {
  await withHarness(async (harness) => {
    const calls: Paging[] = [];
    await harness.render(<Controlled initial={{ page: 4, pageSize: 20 }} calls={calls} loading />);
    const nav = harness.document.querySelector("nav")!;
    assert.equal(nav.getAttribute("aria-busy"), "true");
    const next = step(harness, "next");
    assert.equal(next.getAttribute("aria-disabled"), "true");
    assert.equal(next.disabled, false, "a waiting control stays in the Tab order");
    await act(async () => { next.focus(); });
    await harness.dispatchClick(next);
    await harness.dispatchClick(pageButton(harness, 6));
    assert.deepEqual(calls, [], "presses wait while loading");
    assert.equal(harness.document.activeElement, next);
    const reason = harness.document.getElementById(next.getAttribute("aria-describedby")!);
    assert.equal(reason?.textContent, "正在加载");
    assert.equal(current(harness), "4", "the current page stays marked");
    await choosePageSize(harness, "10");
    assert.deepEqual(calls, [{ page: 1, pageSize: 10 }]);
  });
});

test("STORY-190 with getPageHref the numbers and the steps are links, and the page size still calls onChange", async () => {
  await withHarness(async (harness) => {
    const calls: Paging[] = [];
    await harness.render(<Controlled initial={{ page: 4, pageSize: 20 }} calls={calls} getPageHref={(page, size) => `#page-${page}-${size}`} />);
    const link = harness.document.querySelector<HTMLAnchorElement>('a[aria-current="page"]')!;
    assert.equal(link.getAttribute("href"), "#page-4-20");
    assert.equal(step(harness, "next").getAttribute("href"), "#page-5-20");
    await harness.dispatchClick(harness.document.querySelector<HTMLAnchorElement>('a[aria-label="第 6 页"]')!);
    assert.deepEqual(calls, [], "a link navigates by itself");
    await choosePageSize(harness, "50");
    assert.deepEqual(calls, [{ page: 1, pageSize: 50 }]);
    assert.equal(harness.document.querySelector<HTMLAnchorElement>('a[aria-current="page"]')?.getAttribute("href"), "#page-1-50");
  });
});
