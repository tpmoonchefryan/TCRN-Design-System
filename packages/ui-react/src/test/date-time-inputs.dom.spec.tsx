import test from "node:test";
import assert from "node:assert/strict";
import { Field } from "../components/Form/Form.js";
import { DateRangePicker, TimeInput } from "../components/Form/DateTimeInputs.js";
import { createDomInteractionHarness } from "./dom-harness.js";

test("DateRangePicker validates range order through native form validity and an announced error", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <form>
        <Field label="Reporting period" hint="Include the end date" locale="en">
          <DateRangePicker startName="from" endName="through" locale="en" value={{ start: "2026-05-01", end: "2026-04-30" }} />
        </Field>
      </form>
    );
    const group = harness.document.querySelector<HTMLFieldSetElement>("[data-date-range-picker]");
    const dates = [...harness.document.querySelectorAll<HTMLInputElement>('input[type="date"]')];
    const label = harness.document.querySelector<HTMLElement>(".tcrn-field__label");
    assert.ok(group && label);
    assert.equal(group.getAttribute("aria-labelledby"), label.id);
    assert.equal(dates.length, 2);
    assert.deepEqual(dates[0].getAttribute("aria-labelledby")?.split(" ")?.slice(0, 1), [label.id]);
    assert.equal(dates[0].value, "2026-05-01");
    assert.equal(dates[1].value, "2026-04-30");
    assert.equal(dates[1].getAttribute("aria-invalid"), "true");
    assert.equal(dates[0].getAttribute("aria-invalid"), "true");
    assert.equal(dates[1].validity.valid, false);
    assert.equal(group.querySelector('[role="alert"]')?.textContent, "End date must be on or after the start date.");

    await harness.render(
      <form>
        <Field label="Reporting period" hint="Include the end date" locale="en">
          <DateRangePicker startName="from" endName="through" locale="en" value={{ start: "2026-05-01", end: "2026-05-02" }} />
        </Field>
      </form>
    );
    assert.equal(dates[1].getAttribute("aria-invalid"), null);
    assert.equal(dates[1].validity.valid, true);
    assert.equal(group.querySelector('[role="alert"]'), null);
  } finally {
    await harness.cleanup();
  }
});

test("DateRangePicker applies required and disabled to both dates", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(<DateRangePicker required disabled locale="fr" disabledReason="Dates locked" />);
    const dates = [...harness.document.querySelectorAll<HTMLInputElement>('input[type="date"]')];
    assert.equal(dates.length, 2);
    for (const date of dates) {
      assert.equal(date.required, true);
      assert.equal(date.disabled, true);
      assert.equal(date.lang, "fr");
      assert.ok(date.getAttribute("aria-describedby"));
    }
    assert.equal(harness.document.querySelector(".tcrn-sr-only")?.textContent, "Dates locked");
  } finally {
    await harness.cleanup();
  }
});

test("TimeInput remains native, named by Field, localized and bounded", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <Field label="Review time" hint="Team local time" locale="fr">
        <TimeInput name="reviewTime" locale="fr" min="09:00" max="17:30" step={60} />
      </Field>
    );
    const input = harness.document.querySelector<HTMLInputElement>('input[type="time"]');
    const label = harness.document.querySelector<HTMLLabelElement>(".tcrn-field__label");
    assert.ok(input && label);
    assert.equal(input.id, label.htmlFor);
    assert.equal(input.getAttribute("aria-labelledby"), null);
    assert.equal(input.getAttribute("aria-describedby"), harness.document.querySelector(".tcrn-field__hint")?.id);
    assert.equal(input.lang, "fr");
    assert.equal(input.min, "09:00");
    assert.equal(input.max, "17:30");
    assert.equal(input.step, "60");
    assert.equal(input.tabIndex, 0);
  } finally {
    await harness.cleanup();
  }
});
