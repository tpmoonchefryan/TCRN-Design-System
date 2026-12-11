import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { act } from "react";
import { ToastRegion, useToastQueue, type ToastQueue } from "../index.js";
import { createDomInteractionHarness, type DomInteractionHarness } from "./dom-harness.js";

// TCRN-DS-STORY-198: the queue, the timing and the region's keyboard and screen-reader behavior, on
// fake timers. The design draft's rules (design-drafts/overlay-feedback #story-198, the s198-rules,
// s198-timeline and s198-sr blocks): neutral and positive 6 s, warning 10 s, danger stays, a 5 s floor;
// at most 3 shown, the rest wait, danger not counted; pointer, focus and a hidden page pause; F8,
// Escape and focus moving on; one announcement per toast when it is shown.

function Scene({ capture, max }: { capture: (queue: ToastQueue) => void; max?: number }) {
  const toasts = useToastQueue(max === undefined ? undefined : { max });
  capture(toasts);
  return (
    <div data-tcrn-root="" data-tcrn-theme="dark">
      <button type="button" data-before="">Before</button>
      <ToastRegion queue={toasts} label="Notifications" dismissLabel="Dismiss notification" />
    </div>
  );
}

async function mount(max?: number) {
  const harness = createDomInteractionHarness();
  let queue: ToastQueue | undefined;
  await harness.render(<Scene max={max} capture={(captured) => { queue = captured; }} />);
  if (!queue) throw new Error("no queue");
  return { harness, queue };
}

const tick = (ms: number) => act(async () => { mock.timers.tick(ms); });
const run = (work: () => void) => act(async () => { work(); });
const region = (harness: DomInteractionHarness) => harness.document.querySelector<HTMLElement>("[data-tcrn-toast-region]");
const shown = (harness: DomInteractionHarness) => [...harness.document.querySelectorAll("[data-toast-id]")]
  .filter((item) => !item.hasAttribute("data-toast-leaving"))
  .map((item) => item.querySelector(".tcrn-toast__message")?.textContent);
const leaving = (harness: DomInteractionHarness) => [...harness.document.querySelectorAll("[data-toast-leaving='true']")]
  .map((item) => item.querySelector(".tcrn-toast__message")?.textContent);
const announcer = (harness: DomInteractionHarness, kind: "polite" | "assertive") =>
  harness.document.querySelector(`[data-toast-announcer='${kind}']`)?.textContent;
const dismissOf = (harness: DomInteractionHarness, message: string) => [...harness.document.querySelectorAll("[data-toast-id]")]
  .find((item) => item.querySelector(".tcrn-toast__message")?.textContent === message)
  ?.querySelector<HTMLElement>(".tcrn-toast__dismiss") ?? null;
const key = (harness: DomInteractionHarness, target: EventTarget, name: string, shiftKey = false) => act(async () => {
  target.dispatchEvent(new harness.window.KeyboardEvent("keydown", { key: name, shiftKey, bubbles: true, cancelable: true }));
});
const activeText = (harness: DomInteractionHarness) => {
  const active = harness.document.activeElement;
  return active?.closest("[data-toast-id]")?.querySelector(".tcrn-toast__message")?.textContent ?? (active?.hasAttribute("data-before") ? "Before" : active?.tagName);
};

function withTimers(fn: () => Promise<void>) {
  return async () => {
    mock.timers.enable({ apis: ["setTimeout", "Date"], now: 0 });
    try {
      await fn();
    } finally {
      mock.timers.reset();
    }
  };
}

test("neutral and positive close after 6 s and warning after 10 s, danger stays; three are shown, the rest wait, danger is not counted", withTimers(async () => {
  const { harness, queue } = await mount();
  try {
    await run(() => {
      queue.show({ tone: "positive", message: "A" });
      queue.show({ tone: "neutral", message: "B" });
      queue.show({ tone: "warning", message: "C" });
      queue.show({ tone: "neutral", message: "D" });
      queue.show({ tone: "danger", message: "E" });
    });
    assert.deepEqual(shown(harness), ["A", "B", "C", "E"], "D waits; danger appears at once");
    await tick(5999);
    assert.deepEqual(shown(harness), ["A", "B", "C", "E"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["A", "B"], "6 s");
    assert.deepEqual(shown(harness), ["C", "E", "D"], "D appears as the first ones close, newest last");
    await tick(240);
    assert.deepEqual(leaving(harness), [], "a closed toast goes after its fade");
    await tick(10000 - 6240 - 1);
    assert.deepEqual(shown(harness), ["C", "E", "D"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["C"], "warning: 10 s");
    // D's time started when it was shown, at 6 s.
    await tick(12000 - 10000 - 1);
    assert.deepEqual(shown(harness), ["E", "D"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["D"]);
    await tick(600000);
    assert.deepEqual(shown(harness), ["E"], "danger stays until dismissed");
  } finally {
    await harness.cleanup();
  }
}));

test("max sets how many are shown; dismiss drops a waiting toast; clear closes all and drops the waiting", withTimers(async () => {
  const { harness, queue } = await mount(1);
  try {
    let waiting = "";
    await run(() => {
      queue.show({ message: "one" });
      waiting = queue.show({ message: "two" });
      queue.show({ message: "three" });
    });
    assert.deepEqual(shown(harness), ["one"]);
    await run(() => queue.dismiss(waiting));
    await tick(6000);
    assert.deepEqual(shown(harness), ["three"], "two was dropped while it waited");
    await tick(240);
    await run(() => {
      queue.show({ message: "four" });
      queue.show({ tone: "danger", message: "five" });
    });
    await run(() => queue.clear());
    assert.deepEqual(shown(harness), []);
    assert.deepEqual(leaving(harness), ["three", "five"]);
    await tick(240);
    assert.equal(harness.document.querySelectorAll("[data-toast-id]").length, 0, "four never appears");
  } finally {
    await harness.cleanup();
  }
}));

test("showing an id again updates it in place and restarts its time; duration lengthens, 5 s is the floor and danger ignores it", withTimers(async () => {
  const { harness, queue } = await mount();
  try {
    await run(() => { queue.show({ id: "sync", message: "Syncing 1 of 3" }); });
    await tick(4000);
    await run(() => { assert.equal(queue.show({ id: "sync", message: "Syncing 2 of 3" }), "sync"); });
    assert.deepEqual(shown(harness), ["Syncing 2 of 3"], "one toast, new text");
    await tick(5999);
    assert.deepEqual(shown(harness), ["Syncing 2 of 3"], "its 6 s started again at the update");
    await tick(1);
    assert.deepEqual(leaving(harness), ["Syncing 2 of 3"]);
    await tick(240);
    await run(() => {
      queue.show({ message: "short", duration: 1000 });
      queue.show({ tone: "warning", message: "long", duration: 12000 });
      queue.show({ tone: "danger", message: "stays", duration: 1000 });
    });
    await tick(4999);
    assert.deepEqual(shown(harness), ["short", "long", "stays"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["short"], "under 5 s counts as 5 s");
    await tick(12000 - 5000 - 1);
    assert.deepEqual(shown(harness), ["long", "stays"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["long"], "duration lengthens a toast");
    await tick(60000);
    assert.deepEqual(shown(harness), ["stays"]);
  } finally {
    await harness.cleanup();
  }
}));

test("the pointer over a toast, focus in the region and a hidden page pause every timer, and the time left goes on", withTimers(async () => {
  const { harness, queue } = await mount();
  const { window, document } = harness;
  try {
    await run(() => {
      queue.show({ message: "A" });
      queue.show({ tone: "warning", message: "C" });
    });
    await tick(2000);
    const toast = document.querySelector(".tcrn-toast") as HTMLElement;
    await act(async () => { toast.dispatchEvent(new window.MouseEvent("pointerover", { bubbles: true })); });
    await tick(60000);
    assert.deepEqual(shown(harness), ["A", "C"], "paused while the pointer is over a toast");
    await act(async () => { toast.dispatchEvent(new window.MouseEvent("pointerout", { bubbles: true, relatedTarget: document.body })); });
    await tick(3999);
    assert.deepEqual(shown(harness), ["A", "C"], "4 s of A's 6 s were left");
    await tick(1);
    assert.deepEqual(leaving(harness), ["A"]);
    // C has run 2 s + 4 s of its 10 s; focus in the region pauses it.
    await act(async () => { dismissOf(harness, "C")?.focus(); });
    await tick(60000);
    assert.deepEqual(shown(harness), ["C"], "paused while focus is in the region");
    await act(async () => { (document.querySelector("[data-before]") as HTMLElement).focus(); });
    await tick(2000);
    // A hidden page pauses it too.
    let visibility: DocumentVisibilityState = "hidden";
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
    await act(async () => { document.dispatchEvent(new window.Event("visibilitychange")); });
    await tick(60000);
    assert.deepEqual(shown(harness), ["C"], "paused while the page is hidden");
    visibility = "visible";
    await act(async () => { document.dispatchEvent(new window.Event("visibilitychange")); });
    await tick(1999);
    assert.deepEqual(shown(harness), ["C"]);
    await tick(1);
    assert.deepEqual(leaving(harness), ["C"], "warning: 10 s of shown time in all");
    // A pointer that moves anywhere outside the toasts ends a pause no leave event ended.
    await run(() => { queue.show({ message: "B" }); });
    await act(async () => { document.querySelector(".tcrn-toast-region__item:last-child .tcrn-toast")?.dispatchEvent(new window.MouseEvent("pointerover", { bubbles: true })); });
    await act(async () => { document.body.dispatchEvent(new window.MouseEvent("pointermove", { bubbles: true })); });
    await tick(6000);
    assert.deepEqual(leaving(harness).includes("B"), true);
  } finally {
    await harness.cleanup();
  }
}));

test("F8 reaches the newest toast, Tab moves between toasts, Escape closes the focused one, and focus moves on and back", withTimers(async () => {
  const { harness, queue } = await mount();
  const { document } = harness;
  try {
    const before = document.querySelector("[data-before]") as HTMLElement;
    await act(async () => { before.focus(); });
    await key(harness, before, "F8");
    assert.equal(activeText(harness), "Before", "F8 with no toast does nothing");
    await run(() => {
      queue.show({ message: "A" });
      queue.show({ message: "B" });
      queue.show({ tone: "danger", message: "C" });
    });
    await key(harness, before, "F8");
    assert.equal(activeText(harness), "C", "the newest toast's dismiss button");
    await key(harness, document.activeElement as Element, "Tab", true);
    assert.equal(activeText(harness), "B", "Shift+Tab moves to the toast before");
    await key(harness, document.activeElement as Element, "Tab");
    assert.equal(activeText(harness), "C", "Tab moves to the next");
    await key(harness, document.activeElement as Element, "Tab", true);
    await key(harness, document.activeElement as Element, "Escape");
    assert.deepEqual(leaving(harness), ["B"], "Escape closes the focused toast");
    assert.equal(activeText(harness), "C", "focus moves to the next toast");
    const leavingItem = document.querySelector("[data-toast-leaving='true']");
    assert.equal(leavingItem?.getAttribute("aria-hidden"), "true");
    assert.equal(leavingItem?.hasAttribute("inert"), true, "a closing toast leaves the Tab order");
    await act(async () => { (document.activeElement as HTMLElement).click(); });
    assert.equal(activeText(harness), "A", "with no toast after it, the one before");
    await key(harness, document.activeElement as Element, "Escape");
    assert.equal(activeText(harness), "Before", "with none left, back to where it was before F8");
    await tick(240);
    assert.equal(document.querySelectorAll("[data-toast-id]").length, 0);
  } finally {
    await harness.cleanup();
  }
}));

test("each toast is announced once when it is shown, danger assertively, an update again, toasts that arrive together one after another, closing never", withTimers(async () => {
  const { harness, queue } = await mount();
  try {
    assert.equal(announcer(harness, "polite"), "", "the live regions are in the page before any toast");
    assert.equal(announcer(harness, "assertive"), "");
    let saved = "";
    await run(() => {
      saved = queue.show({ message: "Saved" });
      queue.show({ tone: "danger", message: "Export failed" });
    });
    assert.equal(announcer(harness, "polite"), "", "written after the toast is in the page");
    await tick(99);
    assert.equal(announcer(harness, "polite"), "");
    await tick(1);
    assert.equal(announcer(harness, "polite"), "Saved");
    assert.equal(announcer(harness, "assertive"), "Export failed", "danger interrupts");
    await tick(999);
    assert.equal(announcer(harness, "polite"), "Saved");
    await tick(1);
    assert.equal(announcer(harness, "polite"), "", "cleared after a second");
    assert.equal(announcer(harness, "assertive"), "");
    await run(() => queue.dismiss(saved));
    await tick(1500);
    assert.equal(announcer(harness, "polite"), "", "closing is not announced");
    await run(() => { queue.show({ id: "sync", message: "Syncing 1 of 3" }); });
    await tick(100);
    assert.equal(announcer(harness, "polite"), "Syncing 1 of 3");
    await tick(1000);
    await run(() => { queue.show({ id: "sync", message: "Syncing 2 of 3" }); });
    await tick(100);
    assert.equal(announcer(harness, "polite"), "Syncing 2 of 3", "an update is announced again");
    await tick(1000);
    await run(() => {
      queue.show({ message: "X" });
      queue.show({ message: "Y" });
    });
    await tick(100);
    assert.equal(announcer(harness, "polite"), "X");
    await tick(1000);
    assert.equal(announcer(harness, "polite"), "");
    await tick(100);
    assert.equal(announcer(harness, "polite"), "Y", "the second waits for the first");
    await tick(1000);
    assert.equal(announcer(harness, "polite"), "");
  } finally {
    await harness.cleanup();
  }
}));

test("a waiting toast is not announced while it waits, and is announced when it is shown", withTimers(async () => {
  const { harness, queue } = await mount(1);
  try {
    await run(() => {
      queue.show({ message: "Saved" });
      queue.show({ message: "Synced" });
    });
    await tick(100);
    assert.equal(announcer(harness, "polite"), "Saved");
    await tick(5900);
    assert.deepEqual(shown(harness), ["Synced"], "Saved closed at 6 s and Synced took its place");
    assert.equal(announcer(harness, "polite"), "", "Synced was not announced while it waited");
    await tick(100);
    assert.equal(announcer(harness, "polite"), "Synced", "announced once it is shown");
  } finally {
    await harness.cleanup();
  }
}));

test("the region sits in document.body with data-tcrn-toast-region and its place's root and theme; its toasts are no live regions and their dismiss buttons are named and described", withTimers(async () => {
  const { harness, queue } = await mount();
  const { document } = harness;
  try {
    const element = region(harness);
    assert.ok(element, "rendered after mount");
    assert.equal(element.parentElement, document.body, "portaled into document.body");
    assert.equal(element.getAttribute("data-tcrn-root"), "");
    assert.equal(element.getAttribute("data-tcrn-theme"), "dark");
    assert.equal(element.hasAttribute("aria-label"), false, "no named landmark while it holds no toast");
    assert.ok(document.querySelector("template[data-toast-region-place]"), "the place stays in the page");
    await run(() => { queue.show({ tone: "warning", message: "10% of the quota is left" }); });
    assert.equal(element.getAttribute("aria-label"), "Notifications (F8)");
    const toast = element.querySelector(".tcrn-toast") as HTMLElement;
    assert.equal(toast.getAttribute("role"), null);
    assert.equal(toast.getAttribute("aria-live"), null);
    const button = toast.querySelector(".tcrn-toast__dismiss") as HTMLElement;
    const message = toast.querySelector(".tcrn-toast__message") as HTMLElement;
    assert.equal(button.getAttribute("aria-label"), "Dismiss notification");
    assert.ok(message.id && button.getAttribute("aria-describedby") === message.id, "described by the message");
    assert.equal(element.querySelectorAll("[role='status'], [role='alert']").length, 2, "only the two announcers");
    assert.deepEqual([...element.querySelectorAll("[aria-live]")].map((live) => [live.getAttribute("aria-live"), live.getAttribute("aria-atomic")]), [["polite", "true"], ["assertive", "true"]]);
    await act(async () => { button.click(); });
    await tick(240);
    assert.equal(element.hasAttribute("aria-label"), false);
  } finally {
    await harness.cleanup();
  }
}));

test("an unmounted owner stops its timers and removes the region", withTimers(async () => {
  const { harness, queue } = await mount();
  await run(() => { queue.show({ message: "A" }); queue.show({ tone: "danger", message: "B" }); });
  await harness.cleanup();
  // The owner's unmount stopped the toast timers and the region's announcers: running whatever is
  // still scheduled touches no removed document and throws nothing.
  assert.doesNotThrow(() => mock.timers.runAll());
}));
