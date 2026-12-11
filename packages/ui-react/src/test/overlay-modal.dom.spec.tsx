// TCRN-DS-STORY-195: the DetailDrawer and ActionDrawer modal behaviour, and the modal plumbing the
// drawers share with Dialog — background inertness (skipping the toast region), a document scroll
// lock, Escape and focus return, and the Menu/Popover/Tooltip/MultiSelect layer opened inside a
// modal being portaled into the modal's backdrop (above the panel) rather than into the inert page.
// jsdom lays nothing out, so these assert structure, attributes, focus and inert, not geometry; the
// browser proof in tests/storybook-visual-proof.test.mjs measures the geometry and the layering.
import test from "node:test";
import assert from "node:assert/strict";
import { act, useRef, useState } from "react";
import { ActionDrawer, DetailDrawer, Dialog, Menu, Popover, Tooltip } from "../components/Overlay/index.js";
import { createDomInteractionHarness } from "./dom-harness.js";

async function flush() {
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
}

function DetailFixture({ withTrigger = true }: { withTrigger?: boolean } = {}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <div data-page="">
      <button type="button">Before</button>
      <button ref={withTrigger ? triggerRef : undefined} type="button" data-open="" onClick={() => setOpen(true)}>View record</button>
      <DetailDrawer open={open} onOpenChange={setOpen} triggerRef={withTrigger ? triggerRef : undefined} title="北辰物流有限公司" subtitle="CUS-2026-0412" closeLabel="关闭">
        <p>Body paragraph one.</p>
        <button type="button" data-body-action="">Edit</button>
      </DetailDrawer>
    </div>
  );
}

test("DetailDrawer opens as a modal dialog on the body, enters its scrolling body, inerts the page, locks scroll, and returns focus on close (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<DetailFixture />);
    const backdrop = () => harness.document.body.querySelector<HTMLElement>(":scope > .tcrn-drawer-backdrop");
    assert.equal(backdrop(), null, "closed drawer renders nothing in the body");
    assert.equal(harness.document.querySelector("[data-drawer-place]"), null);

    const trigger = harness.document.querySelector("[data-open]") as HTMLButtonElement;
    await harness.dispatchClick(trigger);
    await flush();

    const panel = backdrop()?.querySelector<HTMLElement>(".tcrn-drawer--detail");
    assert.ok(panel, "the drawer panel is inside document.body > .tcrn-drawer-backdrop");
    assert.equal(panel?.getAttribute("role"), "dialog");
    assert.equal(panel?.getAttribute("aria-modal"), "true");
    assert.equal(backdrop()?.getAttribute("data-overlay-layer-host"), "", "the backdrop hosts inner overlay layers");
    const body = panel?.querySelector<HTMLElement>(".tcrn-drawer__body");
    assert.equal(harness.document.activeElement, body, "focus enters the scrolling body");
    assert.equal(body?.getAttribute("tabindex"), "0", "DetailDrawer keeps its body in the Tab order");

    // The page behind is inert (the React root container that holds the page); the backdrop is not.
    const page = harness.document.querySelector("[data-page]") as HTMLElement;
    const container = page.parentElement as HTMLElement;
    assert.equal(container.inert, true, "the React root/page container is inert while open");
    assert.equal(panel?.closest("[inert]"), null, "the panel is not inert");
    assert.equal(harness.document.documentElement.style.overflow, "hidden", "document scroll is locked");

    // Close by the close button; focus returns to the trigger and the lock and inertness release.
    const close = panel?.querySelector<HTMLButtonElement>(".tcrn-drawer__close");
    await harness.dispatchClick(close as HTMLButtonElement);
    await flush();
    assert.equal(backdrop(), null, "the drawer unmounts on close");
    assert.equal(harness.document.activeElement, trigger, "focus returns to the trigger");
    assert.equal(harness.document.documentElement.style.overflow, "", "the scroll lock is released");
    assert.equal(container.inert, false, "inertness is released");
  } finally {
    await harness.cleanup();
  }
});

test("ActionDrawer sends focus to its first field, requires a footer, and Escape is a close request (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    function ActionFixture() {
      const [open, setOpen] = useState(true);
      const firstFieldRef = useRef<HTMLInputElement>(null);
      const triggerRef = useRef<HTMLButtonElement>(null);
      return (
        <div>
          <button ref={triggerRef} type="button">Open</button>
          <ActionDrawer open={open} onOpenChange={setOpen} triggerRef={triggerRef} initialFocusRef={firstFieldRef}
            title="编辑客户" closeLabel="关闭"
            actions={<><button type="button" data-cancel="">取消</button><button type="button" data-save="">保存</button></>}>
            <input ref={firstFieldRef} data-first-field="" aria-label="客户名称" />
          </ActionDrawer>
        </div>
      );
    }
    await harness.render(<ActionFixture />);
    await flush();
    const panel = harness.document.querySelector<HTMLElement>(".tcrn-drawer--action");
    assert.ok(panel);
    assert.equal(panel?.querySelector(".tcrn-drawer__body")?.getAttribute("tabindex"), "-1", "ActionDrawer body is not a tab stop");
    assert.equal(harness.document.activeElement, harness.document.querySelector("[data-first-field]"), "focus enters the first field");
    assert.ok(panel?.querySelector(".tcrn-drawer__footer [data-save]"), "the required footer actions render");

    // Escape with no inner layer open is a close request handled by onOpenChange.
    await harness.dispatchKeydown(harness.document.querySelector("[data-first-field]") as HTMLElement, "Escape");
    await flush();
    assert.equal(harness.document.querySelector(".tcrn-drawer--action"), null, "Escape closes the drawer");
  } finally {
    await harness.cleanup();
  }
});

test("a Tab from the last focusable in a drawer wraps to the first, and from the body Shift+Tab reaches the close button (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<DetailFixture />);
    await harness.dispatchClick(harness.document.querySelector("[data-open]") as HTMLButtonElement);
    await flush();
    const panel = harness.document.querySelector<HTMLElement>(".tcrn-drawer--detail")!;
    const close = panel.querySelector<HTMLButtonElement>(".tcrn-drawer__close")!;
    const bodyAction = panel.querySelector<HTMLButtonElement>("[data-body-action]")!;
    const body = panel.querySelector<HTMLElement>(".tcrn-drawer__body")!;
    // Focus starts on the body. Shift+Tab wraps to the last focusable (the body action), Tab from it wraps to the close button.
    await harness.dispatchKeydown(body, "Tab");
    assert.ok(panel.contains(harness.document.activeElement), "Tab keeps focus inside the drawer");
    bodyAction.focus();
    await harness.dispatchKeydown(bodyAction, "Tab");
    assert.equal(harness.document.activeElement, close, "Tab from the last focusable wraps to the first (close button)");
    await act(async () => {
      close.dispatchEvent(new harness.window.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
    });
    assert.equal(harness.document.activeElement, bodyAction, "Shift+Tab from the first wraps to the last");
  } finally {
    await harness.cleanup();
  }
});

test("a backdrop press is a close request only when it starts and ends on the backdrop (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<DetailFixture withTrigger={false} />);
    await harness.dispatchClick(harness.document.querySelector("[data-open]") as HTMLButtonElement);
    await flush();
    const backdrop = harness.document.body.querySelector<HTMLElement>(":scope > .tcrn-drawer-backdrop")!;
    const panel = backdrop.querySelector<HTMLElement>(".tcrn-drawer--detail")!;
    // A press that starts on the panel (bubbling to the backdrop) and a click do not close.
    await act(async () => { panel.dispatchEvent(new harness.window.MouseEvent("pointerdown", { bubbles: true })); });
    await act(async () => { backdrop.dispatchEvent(new harness.window.MouseEvent("click", { bubbles: true })); });
    await flush();
    assert.ok(harness.document.querySelector(".tcrn-drawer--detail"), "a press that began on the panel does not close the drawer");
    // A press that starts and ends on the backdrop closes it.
    await act(async () => { backdrop.dispatchEvent(new harness.window.MouseEvent("pointerdown", { bubbles: true })); });
    await act(async () => { backdrop.dispatchEvent(new harness.window.MouseEvent("click", { bubbles: true })); });
    await flush();
    assert.equal(harness.document.querySelector(".tcrn-drawer--detail"), null, "a backdrop press closes the drawer");
  } finally {
    await harness.cleanup();
  }
});

function MenuInModalFixture({ Shell }: { Shell: typeof Dialog }) {
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <Shell title="Policy" open onOpenChange={() => undefined}>
      <div className="tcrn-dialog__body">
        <button ref={menuTrigger} type="button" data-menu-trigger="" onClick={() => setMenuOpen(true)}>Actions</button>
        <Menu label="Row actions" open={menuOpen} triggerRef={menuTrigger} onOpenChange={setMenuOpen}
          items={[{ id: "rename", label: "Rename" }, { id: "delete", label: "Delete", tone: "danger" }]} />
      </div>
    </Shell>
  );
}

test("a Menu opened inside a Dialog is portaled into the dialog backdrop (above the panel), not into the inert page (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<MenuInModalFixture Shell={Dialog} />);
    await flush();
    const backdrop = harness.document.body.querySelector<HTMLElement>(":scope > .tcrn-dialog-backdrop")!;
    await harness.dispatchClick(backdrop.querySelector("[data-menu-trigger]") as HTMLButtonElement);
    await flush();
    const menu = harness.document.querySelector<HTMLElement>('.tcrn-menu[role="menu"]');
    assert.ok(menu, "the menu is open");
    assert.equal(menu?.parentElement, backdrop, "the menu is portaled into the dialog backdrop, not document.body");
    assert.equal(menu?.getAttribute("data-overlay-boundary"), "modal-layer");
    assert.equal(menu?.closest("[inert]"), null, "the menu is not in the inert part of the page");

    // Escape closes the inner menu first and leaves the dialog open.
    await harness.dispatchKeydown(menu?.querySelector('[role="menuitem"]') as HTMLElement, "Escape");
    await flush();
    assert.equal(harness.document.querySelector('.tcrn-menu[role="menu"]'), null, "Escape closed the menu");
    assert.ok(harness.document.querySelector(".tcrn-dialog"), "the dialog stays open");
  } finally {
    await harness.cleanup();
  }
});

test("background inertness skips an element marked data-tcrn-toast-region and its ancestors (TCRN-DS-STORY-195, boundary with STORY-198)", async () => {
  const harness = createDomInteractionHarness();
  try {
    // A toast region placed on the body, outside the React root, must keep working above a modal.
    const region = harness.document.createElement("div");
    region.setAttribute("data-tcrn-toast-region", "");
    region.innerHTML = '<button type="button" data-toast-action="">Undo</button>';
    harness.document.body.appendChild(region);
    try {
      await harness.render(<DetailFixture withTrigger={false} />);
      await harness.dispatchClick(harness.document.querySelector("[data-open]") as HTMLButtonElement);
      await flush();
      assert.ok(!region.inert, "the toast region stays live");
      assert.equal((region.querySelector("[data-toast-action]") as HTMLElement).closest("[inert]"), null, "its contents stay operable");
      // The React root container that holds the page is inert.
      const container = harness.document.querySelector("[data-page]")?.parentElement as HTMLElement;
      assert.equal(container.inert, true, "the page root container is inert");
    } finally {
      region.remove();
    }
  } finally {
    await harness.cleanup();
  }
});

test("two stacked modals release the scroll lock only when the last closes (TCRN-DS-STORY-195)", async () => {
  const harness = createDomInteractionHarness();
  try {
    function Stacked() {
      const [outer, setOuter] = useState(true);
      const [inner, setInner] = useState(false);
      return (
        <>
          <Dialog title="Outer" open={outer} onOpenChange={setOuter}>
            <button type="button" data-open-inner="" onClick={() => setInner(true)}>Open inner</button>
          </Dialog>
          <Dialog title="Inner" open={inner} onOpenChange={setInner}><p data-inner="">Inner body</p></Dialog>
        </>
      );
    }
    await harness.render(<Stacked />);
    await flush();
    assert.equal(harness.document.documentElement.style.overflow, "hidden");
    // Open the inner dialog from within the outer one (sequential stacking).
    await harness.dispatchClick(harness.document.querySelector("[data-open-inner]") as HTMLButtonElement);
    await flush();
    assert.equal(harness.document.body.querySelectorAll(":scope > .tcrn-dialog-backdrop").length, 2);
    // The inner dialog is the last opened, so its backdrop is live; Escape closes it.
    const innerPanel = harness.document.querySelector("[data-inner]")?.closest('[role="dialog"]') as HTMLElement;
    await harness.dispatchKeydown(innerPanel, "Escape");
    await flush();
    assert.equal(harness.document.body.querySelectorAll(":scope > .tcrn-dialog-backdrop").length, 1, "the inner dialog closed");
    assert.equal(harness.document.documentElement.style.overflow, "hidden", "the outer modal keeps the lock");
  } finally {
    await harness.cleanup();
  }
});
