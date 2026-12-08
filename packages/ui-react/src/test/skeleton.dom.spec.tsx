import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { act } from "react";
import { Skeleton } from "../index.js";
import { createDomInteractionHarness } from "./dom-harness.js";

// TCRN-DS-STORY-196: a status region that arrives with its text is not announced by every screen
// reader, so the label reaches the empty status about 100 ms after mount, once; the shapes stay
// hidden, a new mount writes it again and removal says nothing.
test("the skeleton label reaches its empty status after mount, once, and leaves with the skeleton", async () => {
  const harness = createDomInteractionHarness();
  const root = harness.document.body.firstElementChild as HTMLElement;
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const status = () => root.querySelector("[data-skeleton-status]");
    await harness.render(<section aria-busy="true"><Skeleton key="first" variant="text" lines={3} label="Loading customers…" /></section>);
    assert.equal(status()?.getAttribute("role"), "status");
    assert.equal(status()?.getAttribute("aria-live"), "polite");
    assert.equal(status()?.textContent, "", "the status is in the page before its text");
    await act(async () => mock.timers.tick(99));
    assert.equal(status()?.textContent, "");
    await act(async () => mock.timers.tick(1));
    assert.equal(status()?.textContent, "Loading customers…");
    await act(async () => mock.timers.tick(5000));
    assert.equal(status()?.textContent, "Loading customers…", "written once, not repeated");
    assert.equal(root.querySelectorAll("[role='status']").length, 1);
    const group = root.querySelector(".tcrn-skeleton-group");
    assert.equal(group?.getAttribute("aria-hidden"), "true");
    assert.equal(root.querySelectorAll("[tabindex], button, a, input").length, 0, "nothing in a skeleton takes focus");

    // A new mount (a new loading run) is announced again.
    await harness.render(<section aria-busy="true"><Skeleton key="second" variant="text" lines={3} label="Loading customers…" /></section>);
    assert.equal(status()?.textContent, "");
    await act(async () => mock.timers.tick(100));
    assert.equal(status()?.textContent, "Loading customers…");

    // The content replaces the skeleton: shapes and status go, and nothing new is written.
    await harness.render(<section aria-busy="false"><p>20 customers</p></section>);
    assert.equal(status(), null);
    assert.equal(root.querySelector(".tcrn-skeleton"), null);

    // An unmount before the delay leaves no timer behind that writes into a removed status.
    await harness.render(<Skeleton key="third" label="Loading the summary…" />);
    await harness.render(<p>Summary</p>);
    await act(async () => mock.timers.tick(200));
    assert.equal(status(), null);
  } finally {
    mock.timers.reset();
    await harness.cleanup();
  }
});
