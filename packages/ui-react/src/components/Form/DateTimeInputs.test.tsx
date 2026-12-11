import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Field } from "./Form.js";
import { DateRangePicker, TimeInput } from "./DateTimeInputs.js";

test("DateRangePicker composes with Field and keeps machine values in native controls", () => {
  const html = renderToStaticMarkup(
    <form>
      <Field label="Reporting period" hint="Include the end date" required locale="en">
        <DateRangePicker startName="from" endName="through" locale="en" defaultValue={{ start: "2026-01-10", end: "2026-01-18" }} />
      </Field>
    </form>
  );
  const group = /<fieldset[^>]*data-date-range-picker="true"[^>]*>/.exec(html)?.[0];
  const dates = [...html.matchAll(/<input[^>]*type="date"[^>]*>/g)].map(([input]) => input);
  const labelId = /<span id="([^"]+)" class="tcrn-field__label">Reporting period/.exec(html)?.[1];
  assert.ok(group && labelId);
  assert.match(group, new RegExp(`aria-labelledby="${labelId}"`));
  assert.equal(dates.length, 2);
  assert.match(dates[0], /name="from"/);
  assert.match(dates[0], /value="2026-01-10"/);
  assert.match(dates[0], /required/);
  assert.match(dates[1], /name="through"/);
  assert.match(dates[1], /value="2026-01-18"/);
  assert.match(dates[0], /aria-labelledby="[^"]+ [^"]+"/);
  assert.match(dates[1], /aria-labelledby="[^"]+ [^"]+"/);
  assert.match(html, /Start date/);
  assert.match(html, /End date/);
});

test("DateRangePicker and TimeInput set the native language for every supported locale", () => {
  const labels = [
    ["zh-CN", "开始日期", "结束日期"],
    ["en", "Start date", "End date"],
    ["ja", "開始日", "終了日"],
    ["ko", "시작 날짜", "종료 날짜"],
    ["fr", "Date de début", "Date de fin"],
  ] as const;
  for (const [locale, start, end] of labels) {
    const range = renderToStaticMarkup(<DateRangePicker locale={locale} aria-label="range" />);
    assert.match(range, new RegExp(`lang="${locale}"`));
    assert.ok(range.includes(start), locale);
    assert.ok(range.includes(end), locale);
    assert.match(renderToStaticMarkup(<TimeInput locale={locale} aria-label="time" />), new RegExp(`lang="${locale}"`));
  }
});

test("TimeInput uses native HH:mm values and respects its published bounds", () => {
  const html = renderToStaticMarkup(<TimeInput locale="en" aria-label="Review time" name="reviewTime" min="09:00" max="17:30" step={60} defaultValue="10:15" />);
  assert.match(html, /type="time"/);
  assert.match(html, /name="reviewTime"/);
  assert.match(html, /min="09:00"/);
  assert.match(html, /max="17:30"/);
  assert.match(html, /step="60"/);
  assert.match(html, /value="10:15"/);
});
