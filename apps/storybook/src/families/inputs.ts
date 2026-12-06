import type { ComponentFamily } from "./types.js";

/**
 * Formal input and selection components of board 06-inputs. Fill fields sit in the
 * consumer's own form column; hostColumn states that obligation for the usage
 * example and the AI shard.
 */
export const inputs = {
  id: "inputs",
  group: "Inputs and selection",
  source: "apps/storybook/src/families/inputs.ts",
  required: [],
  optional: [],
  hostColumn: {
    usage: {
      preamble: [
        "// Before using this template, inspect the target project's existing form-column",
        "// token, layout rule or container. Bind its class below and record its source in",
        "// declaration.fieldColumns. Do not copy the documentation-only 28rem context.",
        "// If no host rule exists, stop for the host layout decision; never invent a DS token.",
      ],
      parameters: "{ formColumnClassName }: { formColumnClassName: string }",
      setup: ['if (!formColumnClassName) throw new Error("HOST_FORM_COLUMN_DECISION_REQUIRED");'],
      rootAttributes: ' className={formColumnClassName} data-tcrn-field-column=""',
    },
    contract: {
      owner: "target consumer project",
      inspectBeforeGeneration: "Read the target project's existing form-column token, layout rule or container component. Reuse it and record the source in declaration.fieldColumns; do not copy the documentation cap or invent a DS width token.",
      missing: "HOST_FORM_COLUMN_DECISION_REQUIRED: surface the missing host decision before generating the field layout.",
      templateInput: "formColumnClassName has no default. Bind it to the inspected host class; literal class/source bindings are checked statically, computed or indirect layouts also require the real browser check.",
      checks: ["scripts/consumer-contract-check.mjs", "scripts/consumer-layout-check.mjs"],
    },
  },
  formal: {
    Input: {
      states: ["default", "filled", "hover", "focus", "readonly", "disabled", "error", "error-focus"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The field container supplies the available width; the control fills it. A short value does not shrink the field. Labels/help/errors wrap outside the control.", implementation: "inputs.css.ts" },
      usage: { after: ['<p id="error">Name is required.</p>'] },
    },
    Textarea: {
      states: ["default", "filled", "focus", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The parent sets width, content wraps and native vertical resize remains available. It does not use action content-width rules.", implementation: "inputs.css.ts" },
    },
    SearchInput: {
      states: ["default", "filled", "focus", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The wrapper fills its field; internal grid reserves icon, token insets and shortcut. Narrow fields must retain a usable text area and shortcut behavior.", implementation: "inputs.css.ts" },
      usage: { edits: [[' shortcut="auto" fill', ' shortcut="auto"']] },
    },
    SuggestInput: {
      states: ["default", "filled", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The open-value input fills its field. Native suggestion presentation is browser-owned; verify long suggestions in the target browser.", implementation: "inputs.css.ts" },
    },
    Select: {
      states: ["default", "focus", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The closed-value control fills its field. Selected text and native popup are browser-owned; the parent supplies enough width for translated labels.", implementation: "inputs.css.ts" },
    },
    MultiSelect: {
      states: ["default", "native", "checkboxes", "empty", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "Dropdown/native/checkbox presentations fill their parent; summaries ellipsize, option labels wrap and the popup stays in the viewport.", implementation: "inputs.css.ts" },
      usage: { setup: ['const options = [{ value: "review", label: "Review" }, { value: "release", label: "Release" }];'] },
    },
    NumberInput: {
      states: ["default", "bounds", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The control fills the field with its existing 12ch minimum. The parent must provide that minimum; verify the committed min/max value independently of width.", implementation: "inputs.css.ts" },
    },
    DatePicker: {
      states: ["default", "bounds", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The field sets width; retain the native date segments and reserved picker area. Native locale rendering and very narrow fields need browser checks.", implementation: "inputs.css.ts" },
    },
    Checkbox: {
      states: ["default", "checked", "indeterminate", "focus", "disabled", "error"],
      layout: { sizing: "fixed", constraint: "The control remains a 16px square; its external label owns wrapping. Checked, indeterminate, focus and error never change the square.", implementation: "inputs.css.ts" },
    },
    RadioGroup: {
      states: ["default", "selected", "disabled", "error"],
      layout: { sizing: "mixed", constraint: "The group fills its parent, while each radio remains a 16px square. Legend and option labels wrap; long translations do not stretch the radio.", implementation: "inputs.css.ts" },
      usage: { setup: ['const options = [{ value: "review", label: "Review" }, { value: "release", label: "Release" }];'] },
    },
    Switch: {
      states: ["default", "checked", "small", "disabled"],
      layout: { sizing: "mixed", constraint: "Track stays 34×20, or 28×16 in small; label and description use the parent space. Immediate settings do not require a Save action.", implementation: "inputs.css.ts" },
    },
  },
} as const satisfies ComponentFamily;
