import test from "node:test";
import assert from "node:assert/strict";
import type { ReactElement } from "react";
import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import {
  RadioGroup,
  DatePicker,
  Checkbox,
  Field,
  FieldProvenance,
  FormColumn,
  Input,
  NumberInput,
  LineNumberedEditor,
  LockHint,
  MultiSelect,
  SearchInput,
  Select,
  SettingChoice,
  SettingRowList,
  SettingsHostSwitcher,
  SuggestInput,
  resolveFieldValueControl,
  resolveSettingChoiceControl,
  SettingRow,
  Switch,
  Textarea
} from "./Form.js";
import { tcrnComponentCss } from "../../styles/index.js";
import { inputsCss14 } from "../../styles/inputs.css.js";
import { inputsCheckPairsCss, inputsSwitchPairsCss, inputsTextPairsCss } from "../../styles/generated/inputs.pairs.js";
import { Icon } from "../Icon/Icon.js";

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The body of the first rule in the sheet whose whole selector text is `selector`. */
function cssRule(selector: string): string {
  const match = new RegExp(`(?:^|\\}|\\*\\/)\\s*${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`).exec(tcrnComponentCss);
  assert.ok(match, `missing rule: ${selector}`);
  return match[1];
}

test("core primitives render normalized class names and accessibility attributes", () => {
  const html = renderToStaticMarkup(
    <Field label="Search">
      <Input name="search" />
    </Field>
  );
  assert.match(html, /tcrn-field/);
  assert.match(html, /tcrn-input/);
});

test("disabled form controls expose their own reason contract", () => {
  const html = renderToStaticMarkup(
    <>
      <Input disabled disabledReason="Project input is locked" />
      <Textarea disabled disabledReason="Notes are locked" />
      <Select disabled disabledReason="Target path is locked" options={[{ value: "local", label: "Local path" }]} />
      <SearchInput disabled disabledReason="Search is unavailable" />
      <Checkbox disabled disabledReason="Toggle is unavailable" />
    </>
  );

  for (const reason of ["Project input is locked", "Notes are locked", "Target path is locked", "Search is unavailable", "Toggle is unavailable"]) {
    assert.match(html, new RegExp(`data-disabled-reason="${reason}"`));
    assert.match(html, new RegExp(`title="${reason}"`));
    assert.match(html, new RegExp(`<span id="[^"]+" class="tcrn-sr-only">${reason}<\\/span>`));
  }

  const describedByCount = (html.match(/aria-describedby="/g) ?? []).length;
  assert.equal(describedByCount, 5);
  assert.match(html, /class="[^"]*tcrn-textarea/);
});

test("STORY-106 setting choices separate value semantics from navigation and fit before using binary radios", () => {
  const binary = [
    { value: "local", label: "Local", minInlineSize: 112 },
    { value: "remote", label: "Remote", minInlineSize: 112 }
  ];
  const longBinary = [
    { value: "long-local", label: "Long local execution label", minInlineSize: 220 },
    { value: "long-remote", label: "Long remote execution label", minInlineSize: 220 }
  ];
  const unmeasuredLongBinary = [
    { value: "unmeasured-local", label: "L".repeat(100) },
    { value: "unmeasured-remote", label: "R".repeat(100) }
  ];
  const three = [...binary, { value: "deferred", label: "Deferred" }];

  assert.equal(resolveSettingChoiceControl(binary, 248).control, "radio");
  assert.equal(resolveSettingChoiceControl(binary, 247).reason, "binary-does-not-fit");
  assert.equal(resolveSettingChoiceControl(longBinary, 248).control, "select");
  assert.equal(resolveSettingChoiceControl(unmeasuredLongBinary, 248).reason, "option-measurement-required");
  assert.equal(resolveSettingChoiceControl(three, 720).control, "select");
  assert.equal(resolveSettingChoiceControl(binary).reason, "available-inline-size-required");

  const radioHtml = renderToStaticMarkup(<SettingChoice label="Execution host" name="host" options={binary} availableInlineSize={248} />);
  assert.match(radioHtml, /data-setting-choice="true"/);
  assert.match(radioHtml, /data-setting-choice-semantic="value-selection"/);
  assert.match(radioHtml, /data-setting-choice-control="radio"/);
  assert.match(radioHtml, /<fieldset/);
  assert.match(radioHtml, /<legend[^>]*>Execution host<\/legend>/);
  assert.equal((radioHtml.match(/type="radio"/g) ?? []).length, 2);
  assert.doesNotMatch(radioHtml, /tcrn-segmented-nav/);

  const selectHtml = renderToStaticMarkup(<SettingChoice label="Execution mode" name="mode" options={three} availableInlineSize={720} />);
  assert.match(selectHtml, /data-setting-choice-control="select"/);
  assert.match(selectHtml, /<select/);
  assert.equal((selectHtml.match(/<option/g) ?? []).length, 3);
  assert.doesNotMatch(selectHtml, /tcrn-segmented-nav/);

  const disabledOptions = [
    { value: "allowed", label: "Allowed", minInlineSize: 112 },
    { value: "unavailable", label: "Unavailable", minInlineSize: 112, disabled: true }
  ];
  const disabledRadioHtml = renderToStaticMarkup(<SettingChoice label="Mode" name="mode" options={disabledOptions} availableInlineSize={500} />);
  assert.match(disabledRadioHtml, /type="radio"[^>]*disabled=""[^>]*name="mode"[^>]*value="unavailable"/);
  const disabledSelectHtml = renderToStaticMarkup(<SettingChoice label="Mode" name="mode" options={disabledOptions} availableInlineSize={100} />);
  assert.match(disabledSelectHtml, /<option[^>]*value="unavailable"[^>]*disabled/);

  const hostHtml = renderToStaticMarkup(
    <SettingsHostSwitcher label="Host" name="host" hosts={binary} availableInlineSize={248} />
  );
  assert.match(hostHtml, /data-settings-host-switcher="true"/);
  assert.match(hostHtml, /data-setting-choice-scope="host-switcher"/);
});

test("STORY-114 collection and open-value controls preserve their distinct native contracts", () => {
  const collection = renderToStaticMarkup(
    <Field label="Prompt languages" hint="Choose one or more supported values.">
      <MultiSelect
        name="prompt-languages"
        defaultValue={["en", "en", "zh-CN"]}
        options={[
          { value: "en", label: "English" },
          { value: "zh-CN", label: "简体中文" },
          { value: "ja", label: "日本語", disabled: true }
        ]}
      />
    </Field>
  );
  assert.match(collection, /data-choice-cardinality="collection"/);
  assert.match(collection, /data-choice-value-mode="closed"/);
  assert.match(collection, /<select[^>]*multiple=""/);
  assert.match(collection, /<option[^>]*value="ja"[^>]*disabled/);
  assert.equal((collection.match(/<option/g) ?? []).length, 3);
  assert.equal((collection.match(/selected=""/g) ?? []).length, 2);

  const checklist = renderToStaticMarkup(
    <Field group label="Prompt languages" hint="Choose one or more supported values.">
      <MultiSelect
        id="prompt-languages"
        name="prompt-languages"
        presentation="checkboxes"
        clearSelectionLabel="Clear selection"
        defaultValue={["en", "en"]}
        options={[
          { value: "en", label: "English" },
          { value: "zh-CN", label: "简体中文" },
          { value: "ja", label: "日本語", disabled: true }
        ]}
      />
    </Field>
  );
  assert.match(checklist, /<fieldset[^>]*aria-describedby=/);
  assert.match(checklist, /<legend id="[^"]+"[^>]*>Prompt languages<\/legend>/);
  assert.match(checklist, /role="group"[^>]*aria-labelledby="[^"]+"[^>]*data-choice-presentation="checkboxes"/);
  assert.match(checklist, /<input[^>]*type="checkbox"[^>]*name="prompt-languages"[^>]*checked=""[^>]*value="en"/);
  assert.match(checklist, /<input[^>]*type="checkbox"[^>]*disabled=""[^>]*value="ja"/);
  assert.match(checklist, />Clear selection<\/button>/);
  assert.equal((checklist.match(/type="checkbox"/g) ?? []).length, 3);

  const open = renderToStaticMarkup(
    <Field label="Model or path">
      <SuggestInput suggestions={["model-alpha", "model-alpha", "docs/example"]} defaultValue="custom-model" />
    </Field>
  );
  assert.match(open, /data-choice-cardinality="single"/);
  assert.match(open, /data-choice-value-mode="open"/);
  assert.match(open, /data-choice-suggestions="advisory"/);
  assert.match(open, /list="[^"]+"/);
  assert.equal((open.match(/<option value="/g) ?? []).length, 2);
  assert.match(open, /value="custom-model"/);
});

test("STORY-114 field metadata resolves cardinality and value domain before rendering", () => {
  const closedSingle = resolveFieldValueControl({
    cardinality: "single",
    valueDomain: "closed",
    options: [
      { value: "a", label: "A", minInlineSize: 112 },
      { value: "b", label: "B", minInlineSize: 112 }
    ],
    availableInlineSize: 248
  });
  assert.deepEqual(closedSingle, { control: "setting-choice", valid: true, reason: "single-closed" });
  assert.deepEqual(resolveFieldValueControl({ cardinality: "collection", valueDomain: "closed", options: [{ value: "a", label: "A" }] }), { control: "multi-select", valid: true, reason: "collection-closed" });
  assert.deepEqual(resolveFieldValueControl({ cardinality: "single", valueDomain: "open", suggestions: ["known"] }), { control: "suggest-input", valid: true, reason: "single-open" });
  assert.equal(resolveFieldValueControl({ cardinality: "collection", valueDomain: "open" }).valid, false);
  assert.equal(resolveFieldValueControl({ cardinality: "single", valueDomain: "closed" }).reason, "closed-options-required");
});

test("STORY-106 NumberInput keeps native numeric entry semantics and full-value visibility markers", () => {
  const html = renderToStaticMarkup(
    <Field label="Token budget" hint="Allowed range: 512–8192">
      <NumberInput name="budget" value={8192} min={512} max={8192} onChange={() => undefined} />
    </Field>
  );

  assert.match(html, /data-number-input="true"/);
  assert.match(html, /data-number-input-semantic="numeric-entry"/);
  assert.match(html, /data-number-input-visibility="full-value"/);
  assert.match(html, /type="number"/);
  assert.match(html, /value="8192"/);
  assert.match(html, /min="512"/);
  assert.match(html, /max="8192"/);
  assert.match(html, /Allowed range: 512–8192/);
  assert.doesNotMatch(html, /tcrn-stepper/);
});

test("field wires real aria description and error relationships into controls", () => {
  const html = renderToStaticMarkup(
    <Field label="Invalid state" hint="Use a synthetic fixture value" error="Synthetic validation message">
      <Input name="fixture" />
    </Field>
  );
  const describedBy = html.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(describedBy);
  const ids = describedBy.split(/\s+/);
  assert.equal(ids.length, 2);
  for (const id of ids) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /aria-invalid="true"/);
  // The error is the control's state and Field's error line; Field itself takes no error class
  // (TCRN-DS-STORY-184). data-field-error names the error element.
  assert.match(html, /data-field-error="[^"]+" class="tcrn-field"/);
  assert.match(html, /Use a synthetic fixture value/);
  assert.match(html, /Synthetic validation message/);
  assert.doesNotMatch(html, /highlightError/);
  assert.doesNotMatch(html, /is-invalid/);
});

test("search input exposes visual affordance without shortcut metadata by default", () => {
  const html = renderToStaticMarkup(<SearchInput placeholder="Search components" />);
  assert.match(html, /data-search-input="true"/);
  assert.match(html, /tcrn-search-input__icon/);
  assert.match(html, /data-icon-name="search"/);
  assert.match(html, /type="search"/);
  assert.doesNotMatch(html, /data-shortcut-visible="true"/);
  assert.doesNotMatch(html, /aria-keyshortcuts=/);
  assert.doesNotMatch(html, /data-shortcut-auto="search"/);
  assert.doesNotMatch(html, />Ctrl K</);

  const shellShortcut = renderToStaticMarkup(<SearchInput placeholder="Search docs" shortcut="auto" />);
  assert.match(shellShortcut, /data-shortcut-visible="true"/);
  assert.match(shellShortcut, /aria-keyshortcuts="Control\+K Meta\+K"/);
  assert.match(shellShortcut, /data-shortcut-auto="search"/);
  assert.match(shellShortcut, />Ctrl K</);

  const customShortcut = renderToStaticMarkup(<SearchInput shortcut="⌘ K" />);
  assert.match(customShortcut, /data-shortcut-visible="true"/);
  assert.match(customShortcut, />⌘ K</);

  const noShortcut = renderToStaticMarkup(<SearchInput shortcut={false} />);
  assert.doesNotMatch(noShortcut, /data-shortcut-visible="true"/);
  assert.doesNotMatch(noShortcut, /data-shortcut-auto="search"/);
  assert.doesNotMatch(noShortcut, /aria-keyshortcuts=/);
});

test("component-loop form constructs expose their state and recovery surfaces", () => {
  const html = renderToStaticMarkup(
    <>
      <Switch label="Use compact view" description="Reduces row spacing" defaultChecked />
      <SettingRow
        label="Theme"
        settingKey="appearance.theme"
        description="The preferred visual mode"
        modified
        resetLabel="Restore"
        onReset={() => undefined}
        control={<Select options={[{ value: "light", label: "Light" }]} />}
      />
      <SettingRowList>
        <SettingRow label="No tools" control={<Input defaultValue="value" />} />
        <SettingRow label="Reset available" modified control={<Input defaultValue="other" />} />
      </SettingRowList>
      <FieldProvenance value="Compact" source="Inherited" overridden action={<button type="button">Restore field</button>} />
      <LineNumberedEditor
        value={["const value = true;", "return value;"].join("\n")}
        readOnly
        findings={[{ line: 2, label: "Check return path", tone: "warning" }]}
      />
      <LockHint>Available after the route is unlocked.</LockHint>
    </>
  );

  assert.match(html, /role="switch"/);
  assert.match(html, /data-switch-state="on"/);
  assert.match(html, /data-setting-row="true" data-modified="true"/);
  assert.match(html, /class="tcrn-setting-row-list" data-setting-row-list="true"/);
  assert.equal((html.match(/class="tcrn-setting-row__tools"/g) ?? []).length, 3);
  assert.match(html, /id="[^\"]+" class="tcrn-setting-row__name"/);
  assert.match(html, /<select[^>]*aria-labelledby="[^\"]+"/);
  assert.match(html, /class="tcrn-setting-row__modified"/);
  assert.match(html, />Restore<\/button>/);
  assert.match(html, /data-provenance-state="overridden"/);
  assert.match(html, /tcrn-field-provenance__source/);
  assert.match(html, /data-line-numbered-editor="true"/);
  assert.match(html, /data-editor-line="2" data-editor-line-finding="true"/);
  assert.match(html, /data-editor-finding-line="2"/);
  assert.match(html, /data-lock-hint="true" role="note"/);
});


// TCRN-DS-STORY-092 batch 2. The assertions read the accessibility contract, not
// the class list: a radio group that renders the right classes and the wrong
// elements is the failure mode this component exists to remove.

test("STORY-092 a radio group is a fieldset with a legend, so the question is announced before the answers", () => {
  const html = renderToStaticMarkup(
    <RadioGroup
      legend="Delivery speed"
      name="speed"
      defaultValue="standard"
      options={[
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express", description: "Arrives tomorrow" }
      ]}
    />
  );
  assert.match(html, /<fieldset[^>]*>/);
  assert.match(html, /<legend[^>]*>Delivery speed<\/legend>/);
  // Native radios, not a div wearing role="radiogroup": the browser gives arrow-key
  // roving to these for free, and a hand-rolled group loses it.
  assert.equal((html.match(/type="radio"/g) ?? []).length, 2);
  assert.match(html, /name="speed"/);
  assert.match(html, /checked=""/);
});

test("STORY-092 a radio description is associated, not merely adjacent", () => {
  const html = renderToStaticMarkup(
    <RadioGroup legend="Q" name="q" options={[{ value: "a", label: "A", description: "why a" }]} />
  );
  const described = /aria-describedby="([^"]+)"/.exec(html);
  assert.ok(described, "an option with a description must point at it");
  assert.match(html, new RegExp(`id="${described[1]}"[^>]*>why a<`));
});

test("STORY-092 a disabled group disables every option through the fieldset", () => {
  const html = renderToStaticMarkup(
    <RadioGroup legend="Q" name="q" disabled options={[{ value: "a", label: "A" }]} />
  );
  // One disabled attribute on the fieldset does what N on the inputs would, and
  // stays correct when an option is added.
  assert.match(html, /<fieldset[^>]*disabled=""/);
});


test("STORY-092 a date picker keeps the machine format in the value and the reader's on screen", () => {
  const html = renderToStaticMarkup(<DatePicker value="2026-08-18" min="2026-01-01" max="2026-12-31" readOnly />);
  assert.match(html, /type="date"/);
  // ISO in the value regardless of what the reader sees, so a product never parses
  // a localised string. That split is what the native control gives for free.
  assert.match(html, /value="2026-08-18"/);
  assert.match(html, /min="2026-01-01"/);
  assert.match(html, /max="2026-12-31"/);
});


// TCRN-DS-SUB-019 (STORY-126). The text-like controls share one pair table. The family
// base only reads the live pair; the segment generated from the design contract declares
// it, and its state rules decide which pair is live.

test("STORY-126 every text-like control carries a shared pair target", () => {
  const html = renderToStaticMarkup(
    <>
      <Input name="a" />
      <Textarea name="b" />
      <NumberInput name="c" />
      <DatePicker name="d" />
      <SuggestInput name="e" suggestions={["one"]} />
      <Select name="f" options={[{ value: "a", label: "A" }]} />
      <MultiSelect name="g" presentation="dropdown" emptySelectionLabel="Nothing chosen" defaultValue={["a"]} options={[{ value: "a", label: "Alpha" }]} />
    </>
  );
  assert.equal((html.match(/class="tcrn-input[ "]/g) ?? []).length, 5);
  assert.match(html, /type="date" class="tcrn-input tcrn-date-picker" data-date-picker="true"/);
  assert.match(html, /<select[^>]*class="tcrn-select"/);
  assert.match(html, /class="tcrn-select tcrn-multi-select-dropdown__trigger"/);
  // The summary is cut to one line, so it carries its full text as a title.
  assert.match(html, /<span data-multi-select-summary="[^"]*" title="Alpha">Alpha<\/span>/);
  // Attribute order is the Icon component's business, so each attribute is looked for on its own.
  assert.match(html, /<svg(?=[^>]*\swidth="14")(?=[^>]*\sheight="14")(?=[^>]*class="[^"]*tcrn-multi-select-dropdown__caret")(?=[^>]*data-icon-name="chevron-down")[^>]*>/);

  const disabled = renderToStaticMarkup(
    <MultiSelect presentation="dropdown" disabled disabledReason="Choices are locked" emptySelectionLabel="Nothing chosen" options={[{ value: "a", label: "Alpha" }]} />
  );
  assert.match(disabled, /title="Choices are locked"/);
  assert.doesNotMatch(disabled, /data-multi-select-summary="[^"]*" title=/);
});

test("STORY-126 the text-control base reads the live pair and paints nothing itself", () => {
  const base = cssRule(".tcrn-input,\n.tcrn-select");
  for (const declaration of [
    "border: 0;",
    "background-color: var(--tcrn-pair-fill);",
    "color: var(--tcrn-pair-ink);",
    "box-shadow: var(--tcrn-pair-edge);",
    "block-size: var(--tcrn-control-height-md);",
    "border-radius: var(--tcrn-radius-control);"
  ]) {
    assert.ok(base.includes(declaration), `base declares ${declaration}`);
  }
  assert.doesNotMatch(base, /--tcrn-color-/);
  assert.doesNotMatch(base, /--tcrn-pair-[a-z-]+\s*:/);
  const segment = tcrnComponentCss.indexOf(inputsTextPairsCss.trim());
  assert.notEqual(segment, -1, "the generated text pair segment is joined into the sheet");
  assert.ok(segment > tcrnComponentCss.indexOf(".tcrn-input,\n.tcrn-select {"), "the pair segment follows the base it serves");
});

test("STORY-126 GWT1 and GWT2: line-ctl edge by default, red edge and red ring when invalid and focused", () => {
  for (const target of ["tcrn-input", "tcrn-select"]) {
    assert.ok(inputsTextPairsCss.includes(`.${target}:where(`));
    const declarations = new RegExp(`^\\.tcrn-input,\\.tcrn-select\\{([^}]*)\\}`, "m").exec(inputsTextPairsCss)?.[1] ?? "";
    assert.match(declarations, /--tcrn-pair-edge-d:inset 0 0 0 1px var\(--tcrn-color-line-ctl\)/);
    assert.match(declarations, /--tcrn-pair-edge-h:inset 0 0 0 1px var\(--tcrn-color-ink-2\)/);
    assert.match(declarations, /--tcrn-pair-edge-f:inset 0 0 0 1px var\(--tcrn-color-acc\),var\(--tcrn-focus-ring\)/);
    assert.match(declarations, /--tcrn-pair-edge-e:inset 0 0 0 1px var\(--tcrn-color-bad\)/);
    const invalidFocus = /--tcrn-pair-edge-ef:([^;}]*)/.exec(declarations)?.[1] ?? "";
    assert.match(invalidFocus, /var\(--tcrn-color-bad\)[\s\S]*var\(--tcrn-color-bad\)/);
    assert.doesNotMatch(invalidFocus, /acc|focus-ring/);
    for (const slot of ["fill-e", "ink-e"]) {
      assert.doesNotMatch(new RegExp(`--tcrn-pair-${slot}:([^;}]*)`).exec(declarations)?.[1] ?? "acc", /acc/);
    }
  }
  const focusRule = tcrnComponentCss.indexOf(".tcrn-input:where(:focus-visible,");
  const invalidRule = tcrnComponentCss.indexOf('.tcrn-input:where([aria-invalid="true"],');
  const invalidFocusRule = tcrnComponentCss.indexOf('.tcrn-input:where([aria-invalid="true"]:focus-visible,');
  assert.ok(focusRule !== -1 && focusRule < invalidRule && invalidRule < invalidFocusRule, "the invalid rules follow the focus rule, so they win");
  assert.doesNotMatch(tcrnComponentCss, /aria-invalid[^{}]*\{[^}]*--tcrn-color-acc/);
});

test("published 06 readonly follows focus, with no invented rf tuple", () => {
  const focus = inputsTextPairsCss.indexOf('.tcrn-input:where(:focus-visible,');
  const readonly = inputsTextPairsCss.indexOf('.tcrn-input:where([readonly],');
  const error = inputsTextPairsCss.indexOf('.tcrn-input:where([aria-invalid="true"],');
  assert.ok(focus >= 0 && readonly > focus && error > readonly);
  assert.doesNotMatch(inputsTextPairsCss, /--tcrn-pair-edge-rf|\[readonly\]:focus-visible/);
  // Both controls share the published .in table. A readonly/focus combination retains r;
  // ordinary focus retains f, and error focus replaces the edge with ef.
  const markup = renderToStaticMarkup(<><Input readOnly aria-label="Key" data-tcrn-preview-state="focus"/><Select aria-label="Mode" aria-readonly="true" data-tcrn-preview-state="focus" options={[{value:"a",label:"A"}]}/></>);
  const dom = new JSDOM(`<style>${inputsTextPairsCss}</style>${markup}`);
  try { for (const element of dom.window.document.querySelectorAll('input,select')) {
    const live = dom.window.getComputedStyle(element);
    assert.equal(live.getPropertyValue('--tcrn-pair-fill').trim(), 'var(--tcrn-pair-fill-r)');
    assert.equal(live.getPropertyValue('--tcrn-pair-edge').trim(), 'var(--tcrn-pair-edge-r)');
  } } finally { dom.window.close(); }
});

test("STORY-126 number, date, placeholder and collection details follow the Inputs board", () => {
  // The two-class selector preserves the formal12ch minimum against the later input base.
  const number = cssRule(".tcrn-input.tcrn-number-input");
  for (const declaration of ["appearance:textfield", "min-inline-size:12ch", "font-variant-numeric:tabular-nums"]) assert.ok(number.includes(declaration), declaration);
  assert.match(tcrnComponentCss, /\.tcrn-number-input::-webkit-inner-spin-button,\.tcrn-number-input::-webkit-outer-spin-button\{-webkit-appearance:none;margin:0\}/);
  // GWT4: the native indicator stays the click target, transparent over the end 30px.
  const indicator = cssRule(".tcrn-date-picker::-webkit-calendar-picker-indicator");
  for (const declaration of ["position: absolute;", "inset-inline-end: 0;", "inline-size: 30px;", "block-size: 100%;", "opacity: 0;", "cursor: pointer;"]) {
    assert.ok(indicator.includes(declaration), `indicator declares ${declaration}`);
  }
  assert.match(cssRule(".tcrn-date-picker"), /position: relative; padding-inline-end: 30px;/);
  assert.match(cssRule(".tcrn-input::placeholder"), /color: var\(--tcrn-color-ink-3\);\s*opacity: 1;/);
  assert.match(cssRule(".tcrn-select.tcrn-multi-select"), /block-size:auto/);
  // The dropdown option keeps its pair on its own class (no fill, the hover fill, the wash
  // and 600 once selected); the base reads the live pair and the two state rules only
  // switch it at the specificity of one class, the hover rule last (TCRN-DS-SUB-059).
  const option = cssRule(".tcrn-multi-select-dropdown__option");
  for (const declaration of [
    "--tcrn-pair-fill-d:transparent",
    "--tcrn-pair-fill-h:var(--tcrn-color-hover)",
    "--tcrn-pair-fill-s:var(--tcrn-color-wash)",
    "--tcrn-pair-fill:var(--tcrn-pair-fill-d)",
    "font-weight:var(--tcrn-pair-weight)",
    "background-color:var(--tcrn-pair-fill)"
  ]) {
    assert.ok(option.includes(declaration), `option declares ${declaration}`);
  }
  const selectedOption = '.tcrn-multi-select-dropdown__option:where([aria-selected="true"])';
  const hoveredOption = '.tcrn-multi-select-dropdown__option:where(:not(:disabled):hover,[data-tcrn-preview-state="hover"])';
  assert.equal(cssRule(selectedOption), "--tcrn-pair-fill:var(--tcrn-pair-fill-s);--tcrn-pair-weight:600");
  assert.equal(cssRule(hoveredOption), "--tcrn-pair-fill:var(--tcrn-pair-fill-h)");
  assert.ok(tcrnComponentCss.indexOf(selectedOption) < tcrnComponentCss.indexOf(hoveredOption), "the hover rule follows the selected rule");
  assert.doesNotMatch(tcrnComponentCss, /\.tcrn-multi-select-dropdown__option(?::not\(:disabled\):hover|\[aria-selected="true"\])\s*\{/);
});


// TCRN-DS-SUB-020 (STORY-126). Checkable controls take a fill, edge and mark triple,
// the switch a track, edge, knob and knob-edge quadruple; SearchInput is the quiet tool
// form; the field no longer washes as a whole on focus.

test("STORY-126 checkbox and radio draw a 16px box from the pair table with a border-drawn tick", () => {
  const box = cssRule(".tcrn-checkbox,\n.tcrn-radio-group__control");
  for (const declaration of [
    "appearance: none;",
    "inline-size: 16px;",
    "block-size: 16px;",
    "border: 0;",
    "border-radius: var(--tcrn-radius-check);",
    "background-color: var(--tcrn-pair-fill);",
    "box-shadow: var(--tcrn-pair-edge);"
  ]) {
    assert.ok(box.includes(declaration), `box declares ${declaration}`);
  }
  assert.doesNotMatch(box, /--tcrn-color-/);
  const tick = cssRule(".tcrn-checkbox::after");
  assert.match(tick, /border: solid var\(--tcrn-pair-mark\);/);
  assert.match(tick, /border-width: 0 1\.5px 1\.5px 0;/);
  assert.match(tick, /transform: rotate\(45deg\);/);
  assert.match(cssRule(".tcrn-radio-group__control"), /border-radius: 50%;/);
  assert.match(cssRule(".tcrn-radio-group__control::after"), /box-shadow: inset 0 0 0 5px var\(--tcrn-pair-mark\);/);
  assert.doesNotMatch(tcrnComponentCss, /url\(\s*["']?data:/);
  assert.ok(tcrnComponentCss.includes(inputsCheckPairsCss.trim()), "the generated check pair segment is joined into the sheet");
  assert.match(inputsCheckPairsCss, /^\.tcrn-checkbox,\.tcrn-radio-group__control\{[^}]*--tcrn-pair-fill-c:var\(--tcrn-color-acc\);[^}]*--tcrn-pair-mark-c:var\(--tcrn-color-on-acc\)/m);
  assert.match(inputsCheckPairsCss, /^\.tcrn-radio-group__control\{[^}]*--tcrn-pair-fill-c:var\(--tcrn-color-panel\);[^}]*--tcrn-pair-mark-c:var\(--tcrn-color-acc\)/m);
  const pairs = (selector: string) => Object.fromEntries((new RegExp(`^${escapeRegExp(selector)}\\{([^}]*)\\}`, "m").exec(inputsCheckPairsCss)?.[1] ?? "").split(";").filter(Boolean).map(declaration => { const at = declaration.indexOf(":"); return [declaration.slice(0, at), declaration.slice(at + 1)]; }));
  const checkbox = pairs(".tcrn-checkbox,.tcrn-radio-group__control"), radio = pairs(".tcrn-radio-group__control");
  for (const state of ["c", "cf", "cx"]) {
    assert.equal(checkbox[`--tcrn-pair-fill-${state}`], `var(--tcrn-color-${state === "cx" ? "dis" : "acc"})`);
    assert.equal(checkbox[`--tcrn-pair-mark-${state}`], `var(--tcrn-color-${state === "cx" ? "ink-3" : "on-acc"})`);
    assert.equal(radio[`--tcrn-pair-fill-${state}`], `var(--tcrn-color-${state === "cx" ? "dis" : "panel"})`);
    assert.equal(radio[`--tcrn-pair-mark-${state}`], `var(--tcrn-color-${state === "cx" ? "ink-3" : "acc"})`);
    assert.equal(radio[`--tcrn-pair-edge-${state}`], state === "cx" ? "inset 0 0 0 1px var(--tcrn-color-line-2)" : state === "cf" ? "var(--tcrn-focus-ring)" : "0 0 #0000");
  }
  assert.match(cssRule(".tcrn-checkbox:where(:indeterminate)::after"), /border-width: 0 0 1\.5px;[\s\S]*transform: none;/);
  for (const state of ["cf", "cx"]) assert.match(inputsCheckPairsCss, new RegExp(`:where\\([^{}]*\\)\\{--tcrn-pair-fill:var\\(--tcrn-pair-fill-${state}\\);--tcrn-pair-edge:var\\(--tcrn-pair-edge-${state}\\);--tcrn-pair-mark:var\\(--tcrn-pair-mark-${state}\\)\\}`));
});

test("STORY-126 the switch is a 34 by 20 track whose 16px knob travels 14px and turns on-acc when on", () => {
  const track = cssRule(".tcrn-switch__control");
  for (const declaration of [
    "appearance: none;",
    "inline-size: 34px;",
    "block-size: 20px;",
    "border: 0;",
    "border-radius: var(--tcrn-radius-pill);",
    "background-color: var(--tcrn-pair-fill);",
    "box-shadow: var(--tcrn-pair-edge);"
  ]) {
    assert.ok(track.includes(declaration), `track declares ${declaration}`);
  }
  const knob = cssRule(".tcrn-switch__control::before");
  for (const declaration of ["inline-size: 16px;", "block-size: 16px;", "background-color: var(--tcrn-pair-knob);", "box-shadow: var(--tcrn-pair-knob-edge);"]) {
    assert.ok(knob.includes(declaration), `knob declares ${declaration}`);
  }
  assert.match(cssRule(".tcrn-switch__control:where(:checked)::before"), /transform: translateX\(14px\);/);
  assert.ok(tcrnComponentCss.includes(inputsSwitchPairsCss.trim()), "the generated switch pair segment is joined into the sheet");
  assert.match(inputsSwitchPairsCss, /--tcrn-pair-fill-c:var\(--tcrn-color-acc\);[^}]*--tcrn-pair-knob-c:var\(--tcrn-color-on-acc\)/);
  assert.doesNotMatch(tcrnComponentCss, /\.tcrn-switch[^{]*\{[^}]*opacity:/);
  const html = renderToStaticMarkup(<Switch label="Archive automatically" defaultChecked />);
  assert.match(html, /type="checkbox" role="switch"[^>]*class="tcrn-switch__control"/);
});

test("STORY-126 GWT3 SearchInput is a quiet tool: wash without an edge, ink-2 placeholder, paper and ring on focus", () => {
  const search = /^\.tcrn-input\.tcrn-search-input__control\{([^}]*)\}/m.exec(inputsTextPairsCss)?.[1] ?? "";
  assert.match(search, /--tcrn-pair-fill-d:var\(--tcrn-color-wash\);--tcrn-pair-edge-d:0 0 #0000/);
  assert.match(search, /--tcrn-pair-edge-h:inset 0 0 0 1px var\(--tcrn-color-line-2\)/);
  assert.match(search, /--tcrn-pair-fill-f:var\(--tcrn-color-panel\)/);
  assert.match(cssRule(".tcrn-input.tcrn-search-input__control::placeholder"), /color: var\(--tcrn-color-ink-2\);/);
  // Published06 .sw>kbd and .in.search::placeholder deliberately have distinct roles.
  assert.match(cssRule(".tcrn-search-input__shortcut"), /\bcolor: var\(--tcrn-color-ink-2\);/);
  assert.match(cssRule(".tcrn-search-input__icon"), /\bcolor: var\(--tcrn-color-ink-3\);/);
  assert.doesNotMatch(cssRule(".tcrn-search-input .tcrn-search-input__control"), /background|box-shadow|border|color:/);
  assert.doesNotMatch(cssRule(".tcrn-search-input"), /background|border|box-shadow|outline/);
  // The wrapper paints nothing, so no state rule on it is left to clear (TCRN-DS-SUB-059).
  assert.doesNotMatch(tcrnComponentCss, /\.tcrn-search-input:(?:focus-within|where\(:focus-within\))/);
  const html = renderToStaticMarkup(<SearchInput placeholder="Search members" shortcut="auto" />);
  assert.match(html, /class="tcrn-input tcrn-search-input__control"/);
  assert.match(html, /data-shortcut-visible="true"/);
});

test("STORY-126 the field no longer washes on focus, and every ring keeps a forced-colours outline", () => {
  assert.doesNotMatch(tcrnComponentCss, /\.tcrn-field:focus-within/);
  // Formal06 publishes scoped error text; the full Field family/field-wide outline is
  // explicitly later work. Keep native error associations and the actual message role.
  assert.doesNotMatch(tcrnComponentCss, /(?:^|\}|\*\/)\s*\.tcrn-field--error\s*\{/);
  assert.doesNotMatch(tcrnComponentCss, /state-blocked-bg\) 62%/);
  const error = cssRule(".tcrn-doc-error");
  for (const declaration of ["color:var(--tcrn-color-bad)", "font:400 11.5px/16px", "gap:5px", "min-width:0"]) assert.ok(error.includes(declaration), declaration);
  const errorText = cssRule(".tcrn-doc-error__text"), hint = cssRule(".tcrn-doc-hint");
  for (const role of [errorText, hint]) for (const declaration of ["min-width:0", "white-space:nowrap", "overflow:hidden", "text-overflow:ellipsis"]) assert.ok(role.includes(declaration), `actual text carrier ${declaration}`);
  for (const declaration of ["display:block", "flex:1"]) assert.ok(errorText.includes(declaration), declaration);
  for (const declaration of ["font-size:11.5px", "line-height:16px", "color:var(--tcrn-color-ink-3)"]) assert.ok(hint.includes(declaration), declaration);
  assert.match(cssRule(".tcrn-doc-error>.tcrn-icon"), /flex-shrink:0/);
  assert.doesNotMatch(cssRule(".tcrn-doc-label"), /overflow|text-overflow|white-space/, "clipping the label would also clip its native control/focus ring");
  assert.doesNotMatch(error, /overflow|text-overflow/, "the flex wrapper is not the message text carrier");
  const fullText = "Name is required; keep the full described message available even when its visual line is constrained";
  const dom = new JSDOM(renderToStaticMarkup(<><label className="tcrn-doc-label">Name<Input aria-label="Name" aria-invalid="true" aria-describedby="name-error" data-tcrn-preview-state="error-focus" /><span className="tcrn-doc-hint">The complete hint remains in the document</span></label><p id="name-error" className="tcrn-doc-error"><Icon name="alert-triangle" size="sm" /><span className="tcrn-doc-error__text">{fullText}</span></p></>));
  try {
    const input = dom.window.document.querySelector("input");
    assert.equal(input?.getAttribute("aria-invalid"), "true");
    const message = dom.window.document.getElementById(input?.getAttribute("aria-describedby") ?? "");
    assert.equal(message?.textContent, fullText);assert.ok(message?.classList.contains("tcrn-doc-error"));
    assert.equal(message?.querySelector(":scope > .tcrn-doc-error__text")?.textContent, fullText);
    assert.equal(message?.querySelector(":scope > svg")?.getAttribute("aria-hidden"), "true");
    assert.equal(input?.getAttribute("data-tcrn-preview-state"), "error-focus");
    assert.equal(dom.window.document.querySelector(".tcrn-doc-hint")?.textContent, "The complete hint remains in the document");
  } finally { dom.window.close(); }
  for (const control of [".tcrn-input", ".tcrn-select", ".tcrn-checkbox", ".tcrn-radio-group__control", ".tcrn-switch__control"]) {
    assert.match(tcrnComponentCss, new RegExp(`${escapeRegExp(control)}:where\\(:focus-visible\\)[^{]*\\{\\s*outline: 2px solid transparent;\\s*outline-offset: 2px;`));
  }
  assert.match(tcrnComponentCss, /@media \(forced-colors: active\) \{[\s\S]*\.tcrn-checkbox,\s*\.tcrn-radio-group__control,\s*\.tcrn-switch__control \{\s*-webkit-appearance: auto;\s*appearance: auto;/);
});

test("STORY-126 Select and DatePicker draw their end icon in the 30px the control keeps clear", () => {
  const html = renderToStaticMarkup(
    <>
      <Select name="role" options={[{ value: "member", label: "Member" }]} />
      <DatePicker name="due" />
    </>
  );
  // Each control sits in a wrapper that only positions its icon: chevron-down for Select,
  // calendar for DatePicker, sm (14), decorative.
  assert.match(html, /<span class="tcrn-select-wrap"><select[^>]*class="tcrn-select"[^>]*>[\s\S]*?<\/select><svg(?=[^>]*class="tcrn-icon tcrn-select-wrap__icon")(?=[^>]*data-icon-name="chevron-down")(?=[^>]*\swidth="14")(?=[^>]*aria-hidden="true")[^>]*>/);
  assert.match(html, /<span class="tcrn-date-picker-wrap"><input[^>]*type="date" class="tcrn-input tcrn-date-picker" data-date-picker="true"[^>]*\/><svg(?=[^>]*class="tcrn-icon tcrn-date-picker-wrap__icon")(?=[^>]*data-icon-name="calendar")(?=[^>]*\swidth="14")(?=[^>]*aria-hidden="true")[^>]*>/);

  // The icon is centred in the end 30px, in ink-3, and lets the pointer through to the
  // native select or to the transparent date indicator over the same area (GWT4).
  const icon = cssRule(".tcrn-select-wrap__icon,\n.tcrn-date-picker-wrap__icon");
  for (const declaration of [
    "position: absolute;",
    "inset-inline-end: calc((30px - var(--tcrn-icon-size-sm)) / 2);",
    "inline-size: var(--tcrn-icon-size-sm);",
    "block-size: var(--tcrn-icon-size-sm);",
    "color: var(--tcrn-color-ink-3);",
    "pointer-events: none;"
  ]) {
    assert.ok(icon.includes(declaration), `the end icon declares ${declaration}`);
  }
  assert.doesNotMatch(icon, /transform/);
  // With the chevron drawn the native arrow goes and the label stops short of it; a bare
  // select outside the wrapper keeps the native arrow.
  const select = cssRule(".tcrn-select-wrap > .tcrn-select");
  for (const declaration of ["appearance: none;", "padding-inline-end: 30px;", "text-overflow: ellipsis;", "white-space: nowrap;"]) {
    assert.ok(select.includes(declaration), `the wrapped select declares ${declaration}`);
  }
  assert.doesNotMatch(cssRule(".tcrn-input,\n.tcrn-select"), /appearance/);
  // The wrapper draws nothing.
  const wrapper = cssRule(".tcrn-select-wrap,\n.tcrn-date-picker-wrap");
  assert.match(wrapper, /position: relative;[\s\S]*display: inline-flex;/);
  assert.doesNotMatch(wrapper, /(?:background|border|box-shadow|outline|color)\s*:/);
});

test("published 06 small Switch paints its actual before knob and SearchInput owns the cascade", () => {
  assert.match(cssRule('.tcrn-switch--sm .tcrn-switch__control::before'), /inline-size:12px;block-size:12px/);
  assert.match(cssRule('.tcrn-switch--sm .tcrn-switch__control:where(:checked)::before'), /translateX\(12px\)/);
  assert.doesNotMatch(tcrnComponentCss, /\.tcrn-switch--sm[^{}]*::after/);
  assert.match(cssRule('.tcrn-search-input .tcrn-search-input__control.tcrn-input--sm'), /--tcrn-search-input-block-size:var\(--tcrn-control-height-sm\)/);
  const html=renderToStaticMarkup(<SearchInput aria-label="Find" className="tcrn-input--sm"/>);
  assert.match(html, /class="tcrn-input tcrn-search-input__control tcrn-input--sm"/);
});

// TCRN-DS-STORY-184. A control's name is its label alone, and help and errors describe it.
// JSDOM gives each control its associated labels (`labels`), which is where the name comes
// from; the descriptions are read through aria-describedby in its order. The browser
// accessibility tree is checked by the story's browser probe.

/** The text a control is named by, from its associated labels, and the texts that describe it, in order. */
function readControl(dom: JSDOM, selector: string) {
  const control = dom.window.document.querySelector<HTMLInputElement>(selector);
  assert.ok(control, `missing control ${selector}`);
  const labels = [...(control.labels ?? [])].map(label => label.textContent);
  const described = (control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean)
    .map(id => dom.window.document.getElementById(id)?.textContent);
  return { control, labels, described };
}

test("STORY-184 Field names the control by its label only and reads the error before the help", () => {
  const dom = new JSDOM(renderToStaticMarkup(
    <Field label="邮箱" hint="用于登录和接收通知" error="邮箱格式不完整">
      <Input name="email" defaultValue="lin.xiao@" />
    </Field>
  ));
  try {
    const { control, labels, described } = readControl(dom, "input[name=email]");
    assert.deepEqual(labels, ["邮箱"]);
    assert.deepEqual(described, ["邮箱格式不完整", "用于登录和接收通知"]);
    assert.equal(control.getAttribute("aria-invalid"), "true");
    assert.equal(dom.window.document.querySelectorAll("label label, label fieldset, label div").length, 0, "no label holds another label, a fieldset or a block");
  } finally { dom.window.close(); }
});

test("STORY-184 a Switch's description describes it and is not part of its name", () => {
  const dom = new JSDOM(renderToStaticMarkup(<Switch name="archive" label="自动归档" description="30 天无更新的项目自动归档" />));
  try {
    const { labels, described } = readControl(dom, "input[name=archive]");
    assert.deepEqual(labels, ["自动归档"]);
    assert.deepEqual(described, ["30 天无更新的项目自动归档"]);
  } finally { dom.window.close(); }
});

test("STORY-184 a radio option's description describes it and is not part of its name", () => {
  const dom = new JSDOM(renderToStaticMarkup(
    <RadioGroup legend="可见性" name="visibility" defaultValue="public" options={[
      { value: "public", label: "公开", description: "所有成员可见" },
      { value: "team", label: "仅团队" }
    ]} />
  ));
  try {
    const publicOption = readControl(dom, "input[value=public]");
    assert.deepEqual(publicOption.labels, ["公开"]);
    assert.deepEqual(publicOption.described, ["所有成员可见"]);
    const teamOption = readControl(dom, "input[value=team]");
    assert.deepEqual(teamOption.labels, ["仅团队"]);
    assert.deepEqual(teamOption.described, []);
  } finally { dom.window.close(); }
});

test("STORY-184 a RadioGroup with no value draws every option unselected", () => {
  // With no radio of a group checked, each one matches :indeterminate. The pair table is read
  // from the shipped sheet: an option is drawn selected when its live pair is the c pair.
  const markup = renderToStaticMarkup(
    <>
      <RadioGroup legend="可见性" name="unset" options={[{ value: "public", label: "公开" }, { value: "team", label: "仅团队" }]} />
      <RadioGroup legend="可见性" name="set" defaultValue="team" options={[{ value: "public", label: "公开" }, { value: "team", label: "仅团队" }]} />
    </>
  );
  const dom = new JSDOM(`<style>${tcrnComponentCss}</style><form>${markup}</form>`);
  try {
    const live = (selector: string) => {
      const radio = dom.window.document.querySelector(selector);
      assert.ok(radio, `missing radio ${selector}`);
      const style = dom.window.getComputedStyle(radio);
      return ["fill", "edge", "mark"].map(slot => style.getPropertyValue(`--tcrn-pair-${slot}`).trim());
    };
    for (const value of ["public", "team"]) {
      assert.deepEqual(live(`input[name=unset][value=${value}]`), ["var(--tcrn-pair-fill-d)", "var(--tcrn-pair-edge-d)", "var(--tcrn-pair-mark-d)"], `unset/${value}`);
    }
    assert.deepEqual(live("input[name=set][value=team]"), ["var(--tcrn-pair-fill-c)", "var(--tcrn-pair-edge-c)", "var(--tcrn-pair-mark-c)"]);
    assert.deepEqual(live("input[name=set][value=public]"), ["var(--tcrn-pair-fill-d)", "var(--tcrn-pair-edge-d)", "var(--tcrn-pair-mark-d)"]);
  } finally { dom.window.close(); }
});

test("STORY-184 Field labels each of the eleven 06 controls and describes it with the error, then the help", () => {
  const options = [{ value: "", label: "Choose", disabled: true }, { value: "a", label: "Alpha" }];
  const controls: Array<[string, ReactElement, string]> = [
    ["Input", <Input name="input" />, "input[name=input]"],
    ["Textarea", <Textarea name="textarea" />, "textarea"],
    ["SearchInput", <SearchInput name="search" />, "input[type=search]"],
    ["SuggestInput", <SuggestInput name="suggest" suggestions={["one"]} />, "input[name=suggest]"],
    ["Select", <Select name="select" options={options} />, "select"],
    ["MultiSelect native", <MultiSelect name="multi" options={options.slice(1)} />, "select[multiple]"],
    ["NumberInput", <NumberInput name="number" />, "input[type=number]"],
    ["DatePicker", <DatePicker name="date" />, "input[type=date]"],
    ["Checkbox", <Checkbox name="check" />, "input[type=checkbox]"]
  ];
  for (const [name, control, selector] of controls) {
    const dom = new JSDOM(renderToStaticMarkup(<Field label="Label" hint="Help" error="Problem">{control}</Field>));
    try {
      const { control: element, labels, described } = readControl(dom, selector);
      assert.deepEqual(labels, ["Label"], `${name} is named by its label only`);
      assert.deepEqual(described, ["Problem", "Help"], `${name} reads the error before the help`);
      assert.equal(element.getAttribute("aria-invalid"), "true", name);
      assert.equal(dom.window.document.querySelectorAll("label label, label fieldset, label div, label select, label textarea").length, 0, `${name}: no nested label content`);
    } finally { dom.window.close(); }
  }
  // Checkbox is the inline arrangement: the box first, its label after it.
  const inline = new JSDOM(renderToStaticMarkup(<Field label="Agree" hint="Help"><Checkbox name="agree" /></Field>));
  try {
    const field = inline.window.document.querySelector(".tcrn-field");
    assert.equal(field?.getAttribute("data-field-layout"), "inline");
    assert.ok(field?.classList.contains("tcrn-field--described"));
    assert.deepEqual([...inline.window.document.querySelector(".tcrn-field__choice")!.children].map(child => child.tagName), ["INPUT", "LABEL"]);
  } finally { inline.window.close(); }
});

test("STORY-184 a MultiSelect dropdown or checklist in a Field is named through aria-labelledby, so its label opens nothing", () => {
  const options = [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }];
  const dropdown = new JSDOM(renderToStaticMarkup(<Field label="Projects" hint="Help" error="Problem"><MultiSelect name="projects" presentation="dropdown" emptySelectionLabel="Choose" defaultValue={["a"]} options={options} /></Field>));
  try {
    const document = dropdown.window.document;
    const trigger = document.querySelector("button.tcrn-multi-select-dropdown__trigger")!;
    assert.equal(document.querySelectorAll("label").length, 0, "no label element for a composite widget");
    const named = trigger.getAttribute("aria-labelledby")!.split(" ").map(id => document.getElementById(id)?.textContent);
    assert.deepEqual(named, ["Projects", "Alpha"], "the label, then the current summary");
    assert.deepEqual(trigger.getAttribute("aria-describedby")!.split(" ").map(id => document.getElementById(id)?.textContent), ["Problem", "Help"]);
    assert.equal(trigger.getAttribute("aria-invalid"), "true");
    // The listbox is named by the label alone.
    assert.deepEqual(document.querySelector("[role=listbox]")!.getAttribute("aria-labelledby")!.split(" ").map(id => document.getElementById(id)?.textContent), ["Projects"]);
  } finally { dropdown.window.close(); }
  const checklist = new JSDOM(renderToStaticMarkup(<Field label="Channels" error="Problem"><MultiSelect name="channels" presentation="checkboxes" clearSelectionLabel="Clear" options={options} /></Field>));
  try {
    const document = checklist.window.document;
    const group = document.querySelector("[role=group]")!;
    assert.equal(document.getElementById(group.getAttribute("aria-labelledby")!)?.textContent, "Channels");
    assert.equal(group.getAttribute("aria-invalid"), "true");
    assert.equal(document.querySelector(".tcrn-field > label"), null);
  } finally { checklist.window.close(); }
});

test("STORY-184 a RadioGroup in a Field takes the label as its legend; the group is described, never aria-invalid", () => {
  const dom = new JSDOM(renderToStaticMarkup(
    <Field label="Visibility" hint="Help" error="Problem" required locale="en">
      <RadioGroup legend="Ignored" name="visibility" options={[{ value: "public", label: "Public" }, { value: "team", label: "Team" }]} />
    </Field>
  ));
  try {
    const document = dom.window.document;
    assert.equal(document.querySelectorAll("fieldset").length, 1, "one fieldset, the group's own");
    const fieldset = document.querySelector("fieldset.tcrn-radio-group")!;
    assert.equal(fieldset.querySelector("legend")?.textContent, "VisibilityRequired");
    assert.equal(fieldset.querySelector("legend .tcrn-field__required")?.getAttribute("aria-hidden"), "true");
    assert.deepEqual(fieldset.getAttribute("aria-describedby")!.split(" ").map(id => document.getElementById(id)?.textContent), ["Problem", "Help"]);
    assert.equal(fieldset.hasAttribute("aria-invalid"), false);
    assert.deepEqual([...document.querySelectorAll<HTMLInputElement>("input[type=radio]")].map(radio => [radio.required, [...(radio.labels ?? [])].map(label => label.textContent)]), [[true, ["Public"]], [true, ["Team"]]]);
    assert.equal(document.querySelector(".tcrn-field")?.getAttribute("data-field-layout"), "group");
  } finally { dom.window.close(); }
});

test("STORY-184 a Switch in a Field takes the label, and help, error and its description stay outside the name", () => {
  const dom = new JSDOM(renderToStaticMarkup(
    <Field label="Archive automatically" hint="Help" error="Problem"><Switch name="archive" label="Ignored" description="Own description" /></Field>
  ));
  try {
    const { control, labels, described } = readControl(dom, "input[role=switch]");
    assert.deepEqual(labels, ["Archive automatically"]);
    assert.deepEqual(described, ["Problem", "Help", "Own description"]);
    assert.equal(control.getAttribute("aria-invalid"), "true");
    assert.ok(dom.window.document.querySelector(".tcrn-field")?.classList.contains("tcrn-field--switch"));
  } finally { dom.window.close(); }
});

test("STORY-184 the required marker speaks five languages, is hidden from screen readers and sets required", () => {
  const expected = { "zh-CN": "必填", en: "Required", ja: "必須", ko: "필수", fr: "Obligatoire" } as const;
  for (const [locale, text] of Object.entries(expected)) {
    const dom = new JSDOM(renderToStaticMarkup(<Field label="Name" required locale={locale}><Input name="name" /></Field>));
    try {
      const marker = dom.window.document.querySelector(".tcrn-field__label > .tcrn-field__required");
      assert.equal(marker?.textContent, text, locale);
      assert.equal(marker?.getAttribute("aria-hidden"), "true");
      assert.equal(dom.window.document.querySelector<HTMLInputElement>("input")?.required, true);
    } finally { dom.window.close(); }
  }
  assert.match(renderToStaticMarkup(<Field label="Name" required locale="fr-CA"><Input name="name" /></Field>), />Obligatoire</, "a region tag is its language");
  assert.match(renderToStaticMarkup(<Field label="Name" required requiredLabel="Needed"><Input name="name" /></Field>), />Needed</);
  // A required control shows the marker without the prop; required={false} on Field wins.
  assert.match(renderToStaticMarkup(<Field label="Name" locale="en"><Input name="name" required /></Field>), />Required</);
  const optional = renderToStaticMarkup(<Field label="Name" required={false} locale="en"><Input name="name" required /></Field>);
  assert.doesNotMatch(optional, /tcrn-field__required/);
  assert.doesNotMatch(optional, /required=""/);
});

test("STORY-184 Field keeps the control's own id and descriptions, marks a disabled field and honours layout", () => {
  const html = renderToStaticMarkup(<Field label="Billing" hint="Help"><Input id="billing" name="billing" aria-describedby="extra" disabled disabledReason="Set by an administrator" /></Field>);
  const dom = new JSDOM(`${html}<p id="extra">Extra</p>`);
  try {
    const { control, labels, described } = readControl(dom, "#billing");
    assert.deepEqual(labels, ["Billing"]);
    assert.deepEqual(described, ["Help", "Extra", "Set by an administrator"]);
    assert.equal(control.hasAttribute("aria-invalid"), false);
    assert.ok(dom.window.document.querySelector(".tcrn-field")?.classList.contains("tcrn-field--disabled"));
  } finally { dom.window.close(); }
  const group = new JSDOM(renderToStaticMarkup(<Field label="Notify" hint="Help" layout="group"><Checkbox id="a" aria-label="Mail" /><Checkbox id="b" aria-label="SMS" /></Field>));
  try {
    const fieldset = group.window.document.querySelector("fieldset.tcrn-field--group")!;
    assert.equal(fieldset.querySelector(":scope > legend")?.textContent, "Notify");
    assert.equal(group.window.document.getElementById(fieldset.getAttribute("aria-describedby")!)?.textContent, "Help");
    // Native controls in a group keep their own names.
    for (const id of ["a", "b"]) assert.equal(group.window.document.getElementById(id)?.hasAttribute("aria-labelledby"), false);
  } finally { group.window.close(); }
  const stacked = renderToStaticMarkup(<Field label="Agree" layout="stack"><Checkbox name="agree" /></Field>);
  assert.match(stacked, /data-field-layout="stack"/);
  assert.match(stacked, /<label[^>]*class="tcrn-field__label"[^>]*>Agree<\/label><input/);
});

test("STORY-184 FormColumn is one marked column with an optional action row", () => {
  const html = renderToStaticMarkup(
    <FormColumn className="extra" aria-label="Project" actions={<button type="submit">Save</button>}>
      <Field label="Name"><Input name="name" /></Field>
    </FormColumn>
  );
  assert.match(html, /^<div aria-label="Project" class="tcrn-form-column extra" data-tcrn-field-column="">/);
  assert.match(html, /<div class="tcrn-form-column__actions"><button type="submit">Save<\/button><\/div><\/div>$/);
  assert.doesNotMatch(renderToStaticMarkup(<FormColumn><Input name="name" /></FormColumn>), /tcrn-form-column__actions/);
});

test("STORY-184 Field text wraps, the radio legend takes the 06 type and FormColumn reads its width token", () => {
  for (const selector of [".tcrn-field__label", ".tcrn-field__hint", ".tcrn-field__error"]) {
    const rule = cssRule(selector);
    assert.match(rule, /overflow-wrap: anywhere;/, selector);
    assert.doesNotMatch(rule, /nowrap|ellipsis|overflow: hidden/, selector);
  }
  assert.match(cssRule(".tcrn-field__label"), /font: var\(--tcrn-type-weight-medium\) 12\.5px\/16px var\(--tcrn-type-family-ui\);/);
  assert.match(cssRule(".tcrn-field__hint"), /color: var\(--tcrn-color-ink-3\);[\s\S]*11\.5px\/16px/);
  assert.match(cssRule(".tcrn-field__error"), /color: var\(--tcrn-color-bad\);[\s\S]*11\.5px\/16px/);
  const field = cssRule(".tcrn-field");
  assert.match(field, /gap: 5px;[\s\S]*margin: 0;/);
  assert.doesNotMatch(field, /max-inline-size|[^-]inline-size|width/, "Field sets no width");
  const legend = cssRule(".tcrn-radio-group__legend");
  assert.match(legend, /font: var\(--tcrn-type-weight-medium\) 12\.5px\/16px var\(--tcrn-type-family-ui\);/);
  assert.match(legend, /color: var\(--tcrn-color-ink\);/);
  assert.doesNotMatch(legend, /600/);
  const column = cssRule(".tcrn-form-column");
  for (const declaration of ["max-inline-size: var(--tcrn-form-column-max-w);", "inline-size: 100%;", "gap: var(--tcrn-space-4);"]) assert.ok(column.includes(declaration), declaration);
  assert.doesNotMatch(inputsCss14, /@media|@container/, "Field and FormColumn have no breakpoint");
  // The unset-radio rules follow the generated pair table they correct.
  assert.ok(tcrnComponentCss.indexOf(".tcrn-radio-group__control:where(:indeterminate) {") > tcrnComponentCss.indexOf(inputsCheckPairsCss.trim()));
});
