import test from "node:test";
import assert from "node:assert/strict";
import { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Field } from "../components/Form/Form.js";
import { FileUpload, type FileUploadItem } from "../components/Form/FileUpload.js";
import { createDomInteractionHarness } from "./dom-harness.js";

function attribute(tag: string, name: string): string {
  const value = new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1];
  assert.ok(value, `missing ${name} on ${tag}`);
  return value;
}

test("FileUpload is a labelled Field composite with error, constraints, help and native form values in order", () => {
  const html = renderToStaticMarkup(
    <form>
      <Field label="Attachments" hint="Add supporting records" error="Choose at least one file" required locale="en">
        <FileUpload name="attachments" locale="en" />
      </Field>
    </form>
  );
  const button = /<button[^>]*>/.exec(html)?.[0];
  const input = /<input[^>]*type="file"[^>]*>/.exec(html)?.[0];
  assert.ok(button);
  assert.ok(input);
  assert.doesNotMatch(html, /<label[^>]*>Attachments[\s\S]*?<\/label><div class="tcrn-file-upload/);

  const labelId = /<span id="([^"]+)" class="tcrn-field__label">Attachments/.exec(html)?.[1];
  const errorId = /<span id="([^"]+)" class="tcrn-field__error">/.exec(html)?.[1];
  const hintId = /<span id="([^"]+)" class="tcrn-field__hint">/.exec(html)?.[1];
  const instructionId = /<span id="([^"]+)" class="tcrn-file-upload__constraints">/.exec(html)?.[1];
  assert.ok(labelId && errorId && hintId && instructionId);
  assert.equal(attribute(button, "aria-invalid"), "true");
  assert.match(input, /required/);
  assert.match(input, /name="attachments"/);
  assert.deepEqual(attribute(button, "aria-labelledby").split(" ").slice(0, 1), [labelId]);
  assert.deepEqual(attribute(button, "aria-describedby").split(" "), [errorId, instructionId, hintId]);
  assert.match(html, /PDF, PNG, or JPG · up to 10 MB each · 5 files max/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /tabindex="-1"/);
});

test("FileUpload keeps invalid selections visible, exposes upload states and removes entries by name", async () => {
  const harness = createDomInteractionHarness();
  const changes: FileUploadItem[][] = [];
  try {
    await harness.render(
      <form>
        <Field label="Attachments" locale="en">
          <FileUpload name="attachments" onFilesChange={(items) => changes.push(items)} />
        </Field>
      </form>
    );
    const input = harness.document.querySelector<HTMLInputElement>('input[type="file"]');
    const choose = harness.document.querySelector<HTMLButtonElement>(".tcrn-file-upload__button");
    assert.ok(input instanceof harness.window.HTMLInputElement);
    assert.ok(choose instanceof harness.window.HTMLButtonElement);
    assert.equal(input.getAttribute("aria-hidden"), "true");
    assert.equal(input.tabIndex, -1);
    await harness.dispatchClick(choose);

    const accepted = new harness.window.File(["ok"], "report.pdf", { type: "application/pdf" }) as File;
    const rejected = new harness.window.File(["bad"], "setup.exe", { type: "application/octet-stream" }) as File;
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [accepted, rejected] });
      input.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });

    assert.equal(changes.length, 1);
    assert.equal(changes[0].length, 2);
    assert.equal(changes[0][0].status, "queued");
    assert.equal(changes[0][1].status, "rejected");
    assert.match(changes[0][1].error ?? "", /setup\.exe: unsupported file type/);
    assert.equal(harness.document.querySelectorAll(".tcrn-file-upload__item").length, 2);
    assert.ok(harness.document.querySelector('.tcrn-file-upload__item[data-upload-state="rejected"] .tcrn-file-upload__status--error'));
    assert.equal(harness.document.querySelector(".tcrn-live-region")?.textContent, "1 file added, 1 not added: setup.exe: unsupported file type (use PDF, PNG, or JPG) — not added");

    const uploading: FileUploadItem[] = [
      { id: "uploading", name: "quarterly-export.csv", size: 1_000_000, status: "uploading" as const, progress: 45 },
      { id: "complete", name: "approved.pdf", size: 400_000, status: "complete" as const },
      { id: "failed", name: "failed.pdf", size: 400_000, status: "failed" as const, error: "Network unavailable" },
    ];
    const controlledChanges: FileUploadItem[][] = [];
    await harness.render(<FileUpload locale="en" files={uploading} onFilesChange={(items) => controlledChanges.push(items)} onRetry={() => undefined} />);
    const progress = harness.document.querySelector('[role="progressbar"][aria-label="quarterly-export.csv upload progress"]');
    assert.ok(progress);
    assert.equal(progress.getAttribute("aria-valuenow"), "45");
    assert.ok(harness.document.querySelector('.tcrn-file-upload__item[data-upload-state="complete"]'));
    assert.ok(harness.document.querySelector('.tcrn-file-upload__item[data-upload-state="failed"]'));
    assert.equal(harness.document.querySelector(".tcrn-live-region")?.textContent, "failed.pdf upload failed");
    const retry = harness.document.querySelector<HTMLButtonElement>('button[aria-label="Retry upload of failed.pdf"]');
    const failure = harness.document.querySelector('.tcrn-file-upload__item[data-upload-state="failed"] .tcrn-file-upload__status--error');
    assert.ok(retry && failure);
    assert.equal(retry.getAttribute("aria-describedby"), failure.id);
    assert.equal(failure.textContent, "Network unavailable");

    const remove = harness.document.querySelector<HTMLButtonElement>('button[aria-label="Remove failed.pdf"]');
    assert.ok(remove instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(remove);
    assert.equal(controlledChanges.length, 1);
    assert.deepEqual(controlledChanges[0].map((item) => item.name), ["quarterly-export.csv", "approved.pdf"]);
  } finally {
    await harness.cleanup();
  }
});

test("FileUpload disables the multiple-file chooser at its limit and moves focus to the last remove action", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<FileUpload locale="en" maxFiles={2} />);
    const input = harness.document.querySelector<HTMLInputElement>('input[type="file"]');
    const choose = harness.document.querySelector<HTMLButtonElement>(".tcrn-file-upload__button");
    assert.ok(input && choose);
    const first = new harness.window.File(["one"], "first.pdf", { type: "application/pdf" }) as File;
    const second = new harness.window.File(["two"], "second.pdf", { type: "application/pdf" }) as File;
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [first, second] });
      input.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    const disabledChoose = harness.document.querySelector<HTMLButtonElement>(".tcrn-file-upload__button");
    const remove = harness.document.querySelector<HTMLButtonElement>('button[aria-label="Remove second.pdf"]');
    assert.ok(disabledChoose?.disabled);
    assert.ok(remove instanceof harness.window.HTMLButtonElement);
    assert.equal(harness.document.activeElement, remove);
    assert.match(disabledChoose?.title ?? "", /2 files maximum reached/);
  } finally {
    await harness.cleanup();
  }
});

test("FileUpload replaces its existing file when maxFiles is one", async () => {
  const harness = createDomInteractionHarness();
  const changes: FileUploadItem[][] = [];
  try {
    await harness.render(<FileUpload locale="en" maxFiles={1} onFilesChange={(items) => changes.push(items)} />);
    const input = harness.document.querySelector<HTMLInputElement>('input[type="file"]');
    assert.ok(input);
    const first = new harness.window.File(["one"], "first.pdf", { type: "application/pdf" }) as File;
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [first] });
      input.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    const replace = harness.document.querySelector<HTMLButtonElement>(".tcrn-file-upload__button");
    assert.ok(replace && !replace.disabled);
    assert.match(replace.textContent ?? "", /Replace file/);

    const invalid = new harness.window.File(["bad"], "setup.exe", { type: "application/octet-stream" }) as File;
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [invalid] });
      input.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    assert.deepEqual(changes[1].filter((item) => item.status !== "rejected").map((item) => item.name), ["first.pdf"]);

    const next = new harness.window.File(["two"], "replacement.pdf", { type: "application/pdf" }) as File;
    await act(async () => {
      Object.defineProperty(input, "files", { configurable: true, value: [next] });
      input.dispatchEvent(new harness.window.Event("change", { bubbles: true }));
    });
    assert.deepEqual(changes[2].filter((item) => item.status !== "rejected").map((item) => item.name), ["replacement.pdf"]);
    assert.equal(harness.document.querySelectorAll('.tcrn-file-upload__item[data-upload-state="queued"]').length, 1);
    assert.match(harness.document.querySelector('.tcrn-file-upload__item[data-upload-state="queued"] .tcrn-file-upload__name')?.textContent ?? "", /replacement\.pdf/);
    assert.equal(harness.document.activeElement, replace);
  } finally {
    await harness.cleanup();
  }
});
