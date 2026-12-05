import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { act, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ClipboardCopyButton, ContentScope, DictionaryTable, EmptyState, ErrorState, Field, MultiSelect, OperationFeedback, Popover, StateSurface, SuggestInput, Tooltip, mountStaticClipboardCopyButton, mountStaticOverlayBoundary } from "../index.js";
import { createDomInteractionHarness } from "./dom-harness.js";

async function flushEffects() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function OverlayFixture() {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  return (
    <div style={{ overflow: "hidden", inlineSize: "120px", blockSize: "80px" }} data-clipping-ancestor="true">
      <Tooltip content="Long supplemental content stays outside a clipping ancestor." placement="right">
        <button type="button" aria-label="Inspect route">Inspect</button>
      </Tooltip>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>Open context</button>
      <Popover
        title="Anchored context"
        open={open}
        triggerRef={triggerRef}
        initialFocusRef={closeRef}
        onOpenChange={setOpen}
      >
        <button ref={closeRef} type="button">Close context</button>
      </Popover>
    </div>
  );
}

function UnknownDescription() {
  return <span>Rendered only after the custom component runs.</span>;
}

test("STORY-113 client overlays escape clipping ancestors through the document body", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<OverlayFixture />);
    await flushEffects();

    const tooltip = harness.document.querySelector("[role='tooltip']");
    const popover = harness.document.querySelector("[data-overlay-scope='popover']");
    assert.ok(tooltip instanceof harness.window.HTMLElement);
    assert.ok(popover instanceof harness.window.HTMLElement);
    assert.equal(tooltip.parentElement, harness.document.body);
    assert.equal(popover.parentElement, harness.document.body);
    assert.equal(tooltip.getAttribute("data-tooltip-portal"), "true");
    assert.equal(tooltip.getAttribute("data-tooltip-open"), null);
    assert.equal(popover.getAttribute("data-overlay-boundary"), "document-body");
    assert.equal(popover.getAttribute("data-overlay-positioning"), "portal-fixed");

    const trigger = harness.document.querySelector("[aria-label='Inspect route']");
    assert.ok(trigger instanceof harness.window.HTMLButtonElement);
    assert.match(trigger.getAttribute("aria-describedby") ?? "", new RegExp(tooltip.id));
    await act(async () => {
      trigger.focus();
    });
    await flushEffects();
    assert.equal(tooltip.getAttribute("data-tooltip-open"), "true");
    await harness.dispatchKeydown(trigger, "Escape");
    await flushEffects();
    assert.equal(tooltip.getAttribute("data-tooltip-open"), null);

    await harness.dispatchKeydown(harness.document, "Escape");
    await flushEffects();
    assert.equal(harness.document.querySelector("[data-overlay-scope='popover']"), null);
  } finally {
    await harness.cleanup();
  }
});

test("STORY-113 static HTML boundary moves a layer and closes Tooltip on Escape", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <div data-static-clipping="true" style={{ overflow: "hidden" }}>
        <button id="static-trigger" type="button">Help</button>
        <span id="static-layer" role="tooltip" hidden>Static supplemental text</span>
      </div>
    );
    const trigger = harness.document.querySelector("#static-trigger");
    const layer = harness.document.querySelector("#static-layer");
    assert.ok(trigger instanceof harness.window.HTMLButtonElement);
    assert.ok(layer instanceof harness.window.HTMLElement);
    const boundary = mountStaticOverlayBoundary({ trigger, layer, kind: "tooltip", placement: "right" });
    boundary.open();
    assert.equal(layer.parentElement, harness.document.body);
    assert.equal(layer.getAttribute("data-overlay-boundary"), "document-body");
    assert.equal(layer.getAttribute("data-overlay-positioning"), "static-fixed");
    assert.equal(layer.getAttribute("data-tooltip-open"), "true");
    await harness.dispatchKeydown(trigger, "Escape");
    assert.equal(layer.hidden, true);
    assert.equal(layer.getAttribute("data-tooltip-open"), "false");
    boundary.destroy();
    assert.equal(layer.parentElement?.getAttribute("data-static-clipping"), "true");
  } finally {
    await harness.cleanup();
  }
});

test("STORY-114 native collection and open-value controls preserve state boundaries", async () => {
  const harness = createDomInteractionHarness();
  const callbacks: string[][] = [];
  try {
    await harness.render(
      <form>
        <Field label="Prompt languages" hint="Choose one or more supported values." error="Choose at least one supported language.">
          <MultiSelect
            name="languages"
            defaultValue={["en"]}
            options={[
              { value: "en", label: "English" },
              { value: "zh-CN", label: "简体中文" },
              { value: "ja", label: "日本語", disabled: true }
            ]}
            onChange={(values) => callbacks.push(values)}
          />
        </Field>
        <SuggestInput name="model" suggestions={["model-alpha", "model-alpha", "docs/example"]} defaultValue="custom-model" />
      </form>
    );
    const multiSelect = harness.document.querySelector("select[multiple]");
    assert.ok(multiSelect instanceof harness.window.HTMLSelectElement);
    assert.equal(multiSelect.value, "en");
    const englishOption = multiSelect.querySelector("option[value='en']");
    assert.ok(englishOption instanceof harness.window.HTMLOptionElement);
    const disabledOption = multiSelect.querySelector("option[value='ja']");
    assert.ok(disabledOption instanceof harness.window.HTMLOptionElement);
    assert.equal(disabledOption.disabled, true);
    const chineseOption = multiSelect.querySelector("option[value='zh-CN']");
    assert.ok(chineseOption instanceof harness.window.HTMLOptionElement);
    await act(async () => {
      chineseOption.selected = true;
      multiSelect.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    assert.deepEqual(callbacks, [["en", "zh-CN"]]);
    assert.equal(multiSelect.tabIndex, 0);
    await act(async () => {
      multiSelect.focus();
      multiSelect.dispatchEvent(new harness.window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    });
    assert.equal(harness.document.activeElement, multiSelect);
    const form = harness.document.querySelector("form");
    assert.ok(form instanceof harness.window.HTMLFormElement);
    assert.deepEqual(Array.from(new harness.window.FormData(form).getAll("languages")), ["en", "zh-CN"]);
    assert.equal(multiSelect.getAttribute("aria-invalid"), "true");
    const describedBy = multiSelect.getAttribute("aria-describedby") ?? "";
    assert.ok(describedBy.split(/\s+/).length === 2);
    assert.match(form.textContent ?? "", /Choose at least one supported language\./);

    await act(async () => {
      form.reset();
    });
    assert.equal(englishOption.selected, true);
    assert.equal(chineseOption.selected, false);
    assert.deepEqual(Array.from(new harness.window.FormData(form).getAll("languages")), ["en"]);
    await act(async () => {
      chineseOption.selected = true;
      multiSelect.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    assert.deepEqual(callbacks, [["en", "zh-CN"], ["en", "zh-CN"]]);
    assert.deepEqual(Array.from(new harness.window.FormData(form).getAll("languages")), ["en", "zh-CN"]);

    const input = harness.document.querySelector("input[data-choice-value-mode='open']");
    assert.ok(input instanceof harness.window.HTMLInputElement);
    input.value = "free-form-value";
    assert.equal(input.value, "free-form-value");
    const datalist = harness.document.querySelector("datalist");
    assert.ok(datalist instanceof harness.window.HTMLDataListElement);
    assert.equal(datalist.querySelectorAll("option").length, 2);
  } finally {
    await harness.cleanup();
  }
});

test("STORY-115 dictionary validity markers use rendered content and separate category/value explanations", () => {
  const html = renderToStaticMarkup(
    <DictionaryTable
      category="Backend"
      categoryDescription="Choose the implementation family."
      tableLabel="Backend values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "file", label: "File", description: "One local file." },
        { value: "file", label: "Duplicate", description: null }
      ]}
    />
  );
  assert.match(html, /data-dictionary-valid="false"/);
  assert.match(html, /data-dictionary-entry-description-present="false"/);
  assert.match(html, /data-dictionary-duplicate-values="file"/);

  const emptyElement = renderToStaticMarkup(
    <DictionaryTable
      category="Category"
      categoryDescription="Shared category explanation"
      tableLabel="Values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[{ value: "a", label: "Alpha", description: <span /> }]}
    />
  );
  assert.match(emptyElement, /data-dictionary-valid="false"/);
  assert.match(emptyElement, /data-dictionary-content-certainty="unknown"/);
  assert.match(emptyElement, /data-dictionary-entry-description-present="false"/);

  const categoryReused = renderToStaticMarkup(
    <DictionaryTable
      category="Category"
      categoryDescription="Shared category explanation"
      tableLabel="Values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "a", label: "Alpha", description: "Shared category explanation" },
        { value: "b", label: "Beta", description: "Beta-specific explanation" }
      ]}
    />
  );
  assert.match(categoryReused, /data-dictionary-valid="false"/);
  assert.match(categoryReused, /data-dictionary-category-description-reused="true"/);

  const unknownNode = renderToStaticMarkup(
    <DictionaryTable
      category="Category"
      categoryDescription="Shared category explanation"
      tableLabel="Values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[{ value: "a", label: "Alpha", description: <UnknownDescription /> }]}
    />
  );
  assert.match(unknownNode, /data-dictionary-valid="false"/);
  assert.match(unknownNode, /data-dictionary-content-certainty="unknown"/);
});

test("STORY-116 operation feedback opens and closes full details without changing its short status", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <OperationFeedback
        locale="en"
        phase="error"
        identity={{ operation: "Sync fixture", operationId: "operation-with-a-long-id-2026-09-13", actor: "Synthetic operator", occurredAt: "2026-09-13T12:34:56.789Z" }}
        identityLabels={{ operation: "Operation", operationId: "Operation id", actor: "Actor", occurredAt: "Occurred at" }}
        detailTitle="Full receipt"
        detailsLabel="View full receipt"
        details={<p>Long reason-code text remains available in the details region.</p>}
      />
    );
    const root = harness.document.querySelector("[data-operation-feedback='true']");
    const trigger = harness.document.querySelector("[data-operation-details-trigger='true']");
    const details = harness.document.querySelector("[data-operation-details='true']");
    assert.ok(root instanceof harness.window.HTMLElement);
    assert.ok(trigger instanceof harness.window.HTMLButtonElement);
    assert.ok(details instanceof harness.window.HTMLElement);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(details.querySelector("[data-collapsible-region='true']")?.getAttribute("aria-hidden"), "true");
    assert.match(root.querySelector("[data-operation-short-status='true']")?.textContent ?? "", /Failed/);

    await harness.dispatchClick(trigger);
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.equal(details.querySelector("[data-collapsible-region='true']")?.getAttribute("aria-hidden"), "false");
    assert.match(details.textContent ?? "", /Long reason-code text/);
    assert.match(details.id, /^tcrn-operation-details-/);
    assert.equal(trigger.getAttribute("aria-controls"), details.id);

    await harness.dispatchClick(trigger);
    assert.equal(trigger.getAttribute("aria-expanded"), "false");
    assert.equal(details.querySelector("[data-collapsible-region='true']")?.getAttribute("aria-hidden"), "true");
  } finally {
    await harness.cleanup();
  }
});

test("STORY-117 content scopes keep sibling truth independent and fail closed on invalid models", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <>
        <ContentScope model={{ scope: "scope-a", dataSource: "source-a", phase: "content", shownCount: 4, totalCount: 4, hasContent: true }}>
          <div data-scope-content="a">Four items</div>
        </ContentScope>
        <ContentScope model={{ scope: "scope-b", dataSource: "source-b", phase: "empty", shownCount: 0, totalCount: 0, hasContent: false }} emptyState={<EmptyState title="No items" />} />
        <ContentScope model={{ scope: "scope-c", dataSource: "source-c", phase: "loading", shownCount: 0, totalCount: 0, hasContent: false }} loadingState={<StateSurface title="Loading" />} />
        <ContentScope model={{ scope: "scope-d", dataSource: "source-d", phase: "error", shownCount: 0, totalCount: 0, hasContent: false }} errorState={<ErrorState title="Unavailable" />} />
        <ContentScope model={{ scope: "scope-invalid", dataSource: "source-invalid", phase: "empty", shownCount: 2, totalCount: 2, hasContent: false }} invalidState={<ErrorState title="Invalid" />}>
          <div data-scope-content="invalid">Must not render</div>
        </ContentScope>
      </>
    );
    const content = harness.document.querySelector("[data-content-scope='scope-a']");
    const empty = harness.document.querySelector("[data-content-scope='scope-b']");
    const loading = harness.document.querySelector("[data-content-scope='scope-c']");
    const error = harness.document.querySelector("[data-content-scope='scope-d']");
    const invalid = harness.document.querySelector("[data-content-scope='scope-invalid']");
    assert.equal(content?.getAttribute("data-content-valid"), "true");
    assert.match(content?.textContent ?? "", /Four items/);
    assert.match(empty?.textContent ?? "", /No items/);
    assert.match(loading?.textContent ?? "", /Loading/);
    assert.match(error?.textContent ?? "", /Unavailable/);
    assert.equal(invalid?.getAttribute("data-content-valid"), "false");
    assert.match(invalid?.textContent ?? "", /Invalid/);
    assert.doesNotMatch(invalid?.textContent ?? "", /Must not render/);
  } finally {
    await harness.cleanup();
  }
});

async function settleMicrotasks() {
  for (let step = 0; step < 6; step += 1) await Promise.resolve();
}

function mountStaticCopyFixture(markup: string, locale?: string) {
  const harness = createDomInteractionHarness();
  harness.document.documentElement.lang = locale ?? "en";
  const host = harness.document.createElement("div");
  host.innerHTML = markup;
  harness.document.body.append(host);
  const button = host.querySelector("button");
  assert.ok(button instanceof harness.window.HTMLButtonElement);
  return { harness, button };
}

function installStaticClipboard(harness: ReturnType<typeof createDomInteractionHarness>, writeText: ((value: string) => Promise<void>) | undefined) {
  Object.defineProperty(harness.window.navigator, "clipboard", {
    configurable: true,
    value: writeText ? { writeText } : undefined
  });
}

const staticCopyMarkup = renderToStaticMarkup(
  <ClipboardCopyButton text="synthetic-trace-id-042" ariaLabel="Copy trace ID" idleLabel="Copy trace ID" data-clipboard-text="synthetic-trace-id-042" />
);

test("I20 static clipboard bridge copies the server-rendered value, keeps focus and returns to idle after two seconds", async () => {
  const { harness, button } = mountStaticCopyFixture(staticCopyMarkup);
  const writes: string[] = [];
  const states: string[] = [];
  installStaticClipboard(harness, async (value) => {
    writes.push(value);
    states.push(button.getAttribute("data-clipboard-copy-state") ?? "");
  });
  mock.timers.enable({ apis: ["setTimeout"] });
  try {
    const bridge = mountStaticClipboardCopyButton({ root: button });
    const status = button.querySelector("[role='status']");
    assert.ok(status instanceof harness.window.HTMLElement);
    assert.equal(button.getAttribute("data-clipboard-copy-state"), "idle");
    assert.match(button.getAttribute("aria-describedby") ?? "", new RegExp(status.id));
    assert.match(button.textContent ?? "", /^Copy trace ID/);

    button.focus();
    button.dispatchEvent(new harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    // The write happens inside the copying state, exactly as the component does it.
    await settleMicrotasks();
    assert.deepEqual(writes, ["synthetic-trace-id-042"]);
    assert.deepEqual(states, ["copying"]);
    assert.equal(button.getAttribute("data-clipboard-copy-state"), "copied");
    assert.equal(button.getAttribute("aria-busy"), null);
    assert.match(button.textContent ?? "", /^Copied/);
    assert.equal(status.textContent, "Copied");
    assert.equal(harness.document.activeElement, button);

    mock.timers.tick(1999);
    assert.equal(button.getAttribute("data-clipboard-copy-state"), "copied");
    mock.timers.tick(1);
    assert.equal(button.getAttribute("data-clipboard-copy-state"), "idle");
    assert.match(button.textContent ?? "", /^Copy trace ID/);
    assert.equal(status.textContent, "");
    assert.equal(harness.document.activeElement, button);

    bridge.destroy();
    button.dispatchEvent(new harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    await settleMicrotasks();
    assert.deepEqual(writes, ["synthetic-trace-id-042"], "a destroyed bridge no longer copies");
  } finally {
    mock.timers.reset();
    await harness.cleanup();
  }
});

test("I20 static clipboard bridge reaches failed and unsupported, and a disabled construct never writes", async () => {
  const rejected = mountStaticCopyFixture(staticCopyMarkup);
  installStaticClipboard(rejected.harness, async () => {
    throw new Error("permission denied");
  });
  try {
    mountStaticClipboardCopyButton({ root: rejected.button });
    rejected.button.dispatchEvent(new rejected.harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    await settleMicrotasks();
    assert.equal(rejected.button.getAttribute("data-clipboard-copy-state"), "failed");
    assert.match(rejected.button.textContent ?? "", /^Copy failed/);
  } finally {
    await rejected.harness.cleanup();
  }

  const unsupported = mountStaticCopyFixture(staticCopyMarkup);
  installStaticClipboard(unsupported.harness, undefined);
  try {
    mountStaticClipboardCopyButton({ root: unsupported.button });
    unsupported.button.dispatchEvent(new unsupported.harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    await settleMicrotasks();
    assert.equal(unsupported.button.getAttribute("data-clipboard-copy-state"), "unsupported");
    assert.match(unsupported.button.textContent ?? "", /^Copy unavailable/);
  } finally {
    await unsupported.harness.cleanup();
  }

  const disabledMarkup = renderToStaticMarkup(
    <ClipboardCopyButton text="blocked-value" ariaLabel="Copy blocked value" disabledReason="Requires owning product permission" data-clipboard-text="blocked-value" />
  );
  const disabled = mountStaticCopyFixture(disabledMarkup);
  const writes: string[] = [];
  installStaticClipboard(disabled.harness, async (value) => {
    writes.push(value);
  });
  try {
    mountStaticClipboardCopyButton({ root: disabled.button });
    assert.equal(disabled.button.disabled, true);
    disabled.button.dispatchEvent(new disabled.harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    await settleMicrotasks();
    assert.deepEqual(writes, []);
    assert.equal(disabled.button.getAttribute("data-clipboard-copy-state"), "idle");
    assert.equal(disabled.button.querySelector("[role='status']")?.textContent, "Requires owning product permission");
  } finally {
    await disabled.harness.cleanup();
  }
});

test("I20 static clipboard bridge speaks the page's language, honours label overrides and keeps the value out of its name", async () => {
  const expected = {
    "zh-CN": "已复制",
    ja: "コピーしました",
    ko: "복사됨",
    fr: "Copié",
    en: "Copied"
  } as const;
  for (const [locale, copied] of Object.entries(expected)) {
    const markup = renderToStaticMarkup(<ClipboardCopyButton locale={locale} text="tenant-42" ariaLabel="Copy tenant ID" data-clipboard-text="tenant-42" />);
    const fixture = mountStaticCopyFixture(markup, locale);
    installStaticClipboard(fixture.harness, async () => undefined);
    try {
      mountStaticClipboardCopyButton({ root: fixture.button });
      fixture.button.dispatchEvent(new fixture.harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
      await settleMicrotasks();
      assert.equal(fixture.button.querySelector("[role='status']")?.textContent, copied, `${locale} copied label`);
    } finally {
      await fixture.harness.cleanup();
    }
  }

  const overridden = mountStaticCopyFixture(
    staticCopyMarkup.replace("<button ", '<button data-clipboard-copied-label="Trace ID copied" data-clipboard-reset-delay-ms="0" ')
  );
  installStaticClipboard(overridden.harness, async () => undefined);
  try {
    mountStaticClipboardCopyButton({ root: overridden.button, locale: "fr" });
    overridden.button.dispatchEvent(new overridden.harness.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    await settleMicrotasks();
    assert.match(overridden.button.textContent ?? "", /^Trace ID copied/);
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.equal(overridden.button.getAttribute("data-clipboard-copy-state"), "idle");
    assert.match(overridden.button.textContent ?? "", /^Copy trace ID/);
  } finally {
    await overridden.harness.cleanup();
  }

  const leaking = mountStaticCopyFixture(
    staticCopyMarkup.replace('aria-label="Copy trace ID"', 'aria-label="Copy synthetic-trace-id-042"')
  );
  try {
    const bridge = mountStaticClipboardCopyButton({ root: leaking.button });
    assert.equal(leaking.button.getAttribute("aria-label"), "Copy value");
    bridge.destroy();
    assert.equal(leaking.button.getAttribute("aria-label"), "Copy synthetic-trace-id-042", "destroy restores the markup it was given");
  } finally {
    await leaking.harness.cleanup();
  }
});

test("I20 static clipboard bridge refuses markup that is not the construct", async () => {
  const harness = createDomInteractionHarness();
  try {
    const span = harness.document.createElement("span");
    assert.throws(() => mountStaticClipboardCopyButton({ root: span }), /native button root/);
    const bare = harness.document.createElement("button");
    bare.setAttribute("data-clipboard-text", "x");
    assert.throws(() => mountStaticClipboardCopyButton({ root: bare }), /polite status region/);
    const host = harness.document.createElement("div");
    host.innerHTML = renderToStaticMarkup(<ClipboardCopyButton text="x" ariaLabel="Copy value" />);
    const withoutValue = host.querySelector("button");
    assert.ok(withoutValue instanceof harness.window.HTMLButtonElement);
    assert.throws(() => mountStaticClipboardCopyButton({ root: withoutValue }), /data-clipboard-text/);
  } finally {
    await harness.cleanup();
  }
});
