import type { ChangeEvent as ReactChangeEvent, HTMLAttributes, InputHTMLAttributes, ReactElement, ReactNode, RefObject, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Children, cloneElement, isValidElement, useEffect, useId, useRef, useState } from "react";
import type { TcrnLocale } from "@tcrn/ui-copy-state";
import { Icon } from "../Icon/index.js";
import { FileUpload } from "./FileUpload.js";
import { DateRangePicker } from "./DateTimeInputs.js";
import { mountStaticMultiSelect, type StaticMultiSelectHandle } from "./multi-select-dropdown.js";
import { childPropsOf, cx, mergeIds, requiredText, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

/** The built-in text of Field's required marker, in the five built-in languages. */
const fieldRequiredLabels: Readonly<Record<TcrnLocale, string>> = {
  "zh-CN": "必填",
  en: "Required",
  ja: "必須",
  ko: "필수",
  fr: "Obligatoire"
};

/** How a Field arranges its label, control, help and error. */
export type FieldLayout = "stack" | "group" | "inline";

export interface FieldProps {
  /** The visible label. It is the control's whole accessible name. */
  label: string;
  /** Standing help, shown below the control. */
  hint?: string;
  /** The current error, shown below the help. A screen reader reads it before the help. */
  error?: string;
  /** Shows the required marker and sets `required` on the control, which is what a screen reader announces. */
  required?: boolean;
  /** Replaces the built-in required marker text (必填, Required, 必須, 필수, Obligatoire). */
  requiredLabel?: string;
  /** The language of the built-in required marker; without it, the ProductShell's, then the document's. */
  locale?: TcrnLocale | string;
  /**
   * Overrides the arrangement Field picks from its control: `stack` puts the label above the
   * control, `inline` puts a checkable control before its label, `group` wraps controls in a
   * fieldset and legend. RadioGroup, Switch and FileUpload keep their own arrangement.
   */
  layout?: FieldLayout;
  /** The same as `layout="group"`. */
  group?: boolean;
  children: ReactNode;
}

type FieldArrangement = "stack" | "composite" | "group" | "radio" | "switch" | "inline";

/**
 * The arrangement for one control. A text-like control gets a label element pointing at it.
 * A composite widget (a MultiSelect dropdown or checklist) is named through aria-labelledby
 * instead, so that a click on the label does not open its list. RadioGroup is already a
 * fieldset and takes the label as its legend; Switch renders its own label; a Checkbox comes
 * before its label.
 */
function fieldArrangement(control: ReactElement<Record<string, unknown>> | undefined, layout: FieldLayout | undefined): FieldArrangement {
  if (control?.type === RadioGroup) return "radio";
  if (control?.type === Switch) return "switch";
  if (control?.type === FileUpload || control?.type === DateRangePicker) return "composite";
  const composite = control?.type === MultiSelect && (control.props.presentation === "dropdown" || control.props.presentation === "checkboxes");
  if (layout === "group") return "group";
  if (layout === "inline") return "inline";
  if (composite) return "composite";
  if (layout === "stack") return "stack";
  return control?.type === Checkbox ? "inline" : "stack";
}

/**
 * Gives one control its visible label, standing help and current error, associated the way a
 * screen reader needs them: the label is the control's name, and the error and then the help
 * are its description. Field adds no outer margin and sets no width; its container, FormColumn
 * or the product's own form column, sizes and spaces the fields.
 */
export function Field({ label, hint, error, required, requiredLabel, locale, layout, group = false, children }: FieldProps) {
  const fieldId = useId();
  const inheritedLocale = useInheritedLocale(locale);
  const labelId = `${fieldId}-label`;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const items = Children.toArray(children);
  const controlIndex = items.findIndex((item) => isValidElement(item));
  const control = controlIndex >= 0 ? items[controlIndex] as ReactElement<Record<string, unknown>> : undefined;
  const own = control ? childPropsOf(control) : {};
  const arrangement = fieldArrangement(control, layout ?? (group ? "group" : undefined));
  const controlId = typeof own.id === "string" && own.id ? own.id : `${fieldId}-control`;
  // The error comes first: a reader hears what is wrong before the standing help.
  const describedBy = mergeIds(error ? errorId : undefined, hint ? hintId : undefined, own["aria-describedby"] as string | undefined);
  const isRequired = required ?? own.required === true;
  const disabled = own.disabled === true;
  const marker = isRequired
    ? <span className="tcrn-field__required" aria-hidden="true">{requiredText(requiredLabel, fieldRequiredLabels[resolveDocumentLocale(inheritedLocale)])}</span>
    : null;
  const labelContent = <>{label}{marker}</>;
  const hintElement = hint ? <span id={hintId} className="tcrn-field__hint">{hint}</span> : null;
  const errorElement = error
    ? <span id={errorId} className="tcrn-field__error"><Icon name="alert-triangle" size="sm" /><span className="tcrn-field__error-text">{error}</span></span>
    : null;
  // Only what Field decides is passed, so a control keeps its own value of anything else.
  const controlProps = (extra: Record<string, unknown>) => {
    const props: Record<string, unknown> = { "aria-describedby": describedBy, ...extra };
    if (error) props["aria-invalid"] = true;
    if (required !== undefined) props.required = required;
    return props;
  };
  const others = items.filter((_item, index) => index !== controlIndex);
  const rootProps = {
    "data-field-layout": arrangement === "composite" ? "stack" : arrangement === "radio" ? "group" : arrangement === "switch" ? "inline" : arrangement,
    "data-field-description": hint ? hintId : undefined,
    "data-field-error": error ? errorId : undefined
  };

  if (arrangement === "group") {
    // A fieldset names the group with its legend and carries the help and error. A composite
    // checklist inside it is its own group, so it is named and described explicitly; native
    // controls keep their own labels.
    const controls = items.map((item) => {
      if (!isValidElement(item) || item.type !== MultiSelect) return item;
      const element = item as ReactElement<Record<string, unknown>>;
      const props = childPropsOf(element);
      return cloneElement(element, {
        "aria-labelledby": mergeIds(props["aria-labelledby"] as string | undefined, labelId),
        "aria-describedby": mergeIds(error ? errorId : undefined, hint ? hintId : undefined, props["aria-describedby"] as string | undefined),
        "aria-invalid": error ? true : props["aria-invalid"]
      });
    });
    return (
      <fieldset {...rootProps} className={cx("tcrn-field", "tcrn-field--group", disabled && "tcrn-field--disabled")} aria-describedby={mergeIds(error ? errorId : undefined, hint ? hintId : undefined)}>
        <legend id={labelId} className="tcrn-field__label">{labelContent}</legend>
        {controls}
        {hintElement}
        {errorElement}
      </fieldset>
    );
  }
  if (!control) {
    return <div {...rootProps} className="tcrn-field"><span id={labelId} className="tcrn-field__label">{labelContent}</span>{items}{hintElement}{errorElement}</div>;
  }
  if (arrangement === "radio") {
    // The group's own fieldset takes the label as its legend; a group role takes no aria-invalid,
    // so the error reaches a reader through the description.
    const props: Record<string, unknown> = { legend: labelContent, "aria-describedby": describedBy };
    if (required !== undefined) props.required = required;
    return (
      <div {...rootProps} className={cx("tcrn-field", "tcrn-field--radio", disabled && "tcrn-field--disabled")}>
        {cloneElement(control, props)}
        {others}
        {hintElement}
        {errorElement}
      </div>
    );
  }
  if (arrangement === "switch") {
    // The switch keeps its own label element, holding the name alone; help and error describe it.
    return (
      <div {...rootProps} className={cx("tcrn-field", "tcrn-field--inline", "tcrn-field--switch", disabled && "tcrn-field--disabled")}>
        {cloneElement(control, controlProps({ id: controlId, label: labelContent }))}
        {others}
        {hintElement}
        {errorElement}
      </div>
    );
  }
  if (arrangement === "inline") {
    return (
      <div {...rootProps} className={cx("tcrn-field", "tcrn-field--inline", hint && "tcrn-field--described", disabled && "tcrn-field--disabled")}>
        <span className="tcrn-field__choice">
          {cloneElement(control, controlProps({ id: controlId }))}
          <label className="tcrn-field__choice-label" htmlFor={controlId}>{labelContent}</label>
        </span>
        {others}
        {hintElement}
        {errorElement}
      </div>
    );
  }
  const composite = arrangement === "composite";
  const compositeProps = control.type === FileUpload || control.type === DateRangePicker
    ? {
      id: controlId,
      "aria-labelledby": mergeIds(labelId, own["aria-labelledby"] as string | undefined),
      "aria-describedby": undefined,
      fieldLabelledBy: labelId,
      fieldErrorId: error ? errorId : undefined,
      fieldHintId: hint ? hintId : undefined,
      fieldExternalDescriptionId: own["aria-describedby"] as string | undefined,
      fieldInvalid: error ? true : own["aria-invalid"] === true || own["aria-invalid"] === "true",
      fieldRequired: isRequired,
    }
    : {
      id: controlId,
      "aria-labelledby": mergeIds(labelId, own["aria-labelledby"] as string | undefined),
    };
  return (
    <div {...rootProps} className={cx("tcrn-field", disabled && "tcrn-field--disabled")}>
      {composite
        ? <span id={labelId} className="tcrn-field__label">{labelContent}</span>
        : <label id={labelId} className="tcrn-field__label" htmlFor={controlId}>{labelContent}</label>}
      {cloneElement(control, controlProps(composite
        ? compositeProps
        : { id: controlId }))}
      {others}
      {hintElement}
      {errorElement}
    </div>
  );
}

export interface FormColumnProps extends HTMLAttributes<HTMLDivElement> {
  /** The form's actions, such as Save and Cancel, after the fields at their content width. */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * The default form column, for a project that has no form-column rule of its own: one column
 * of fields that fills its parent up to --tcrn-form-column-max-w (28rem), with space-4 between
 * fields and an optional row of actions after them. It has no breakpoint: in a narrow parent
 * it is the parent's full width, and the page or shell owns the page margins. A project that
 * already has a form-column rule keeps using its own.
 */
export function FormColumn({ actions, children, className, ...props }: FormColumnProps) {
  return (
    <div {...props} className={cx("tcrn-form-column", className)} data-tcrn-field-column="">
      {children}
      {actions !== undefined && actions !== null ? <div className="tcrn-form-column__actions">{actions}</div> : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  disabledReason?: string;
}

export function Input({ className, disabled, disabledReason, title, ...props }: InputProps) {
  const normalizedReason = disabled ? requiredText(disabledReason, "Input unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  return (
    <>
      <input
        {...props}
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        data-disabled-reason={normalizedReason}
        className={cx("tcrn-input", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  disabledReason?: string;
}

/**
 * A numeric value is entered as a numeric value.
 *
 * This is intentionally separate from Stepper: Stepper communicates position in
 * an ordered process, while NumberInput owns keyboard entry, paste, range
 * constraints, and native invalid-state semantics for a number. The input stays
 * a native number control so the browser preserves its editing and accessibility
 * behaviour instead of making a visual stepper carry a value-entry contract.
 */
export function NumberInput({ className, disabled, disabledReason, title, ...props }: NumberInputProps) {
  const normalizedReason = disabled ? requiredText(disabledReason, "Number input unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  return (
    <>
      <input
        {...props}
        type="number"
        inputMode={props.inputMode ?? "numeric"}
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        data-disabled-reason={normalizedReason}
        data-number-input="true"
        data-number-input-semantic="numeric-entry"
        data-number-input-visibility="full-value"
        className={cx("tcrn-input", "tcrn-number-input", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  disabledReason?: string;
}

export function Textarea({ className, disabled, disabledReason, title, ...props }: TextareaProps) {
  const normalizedReason = disabled ? requiredText(disabledReason, "Textarea unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  return (
    <>
      <textarea
        {...props}
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        data-disabled-reason={normalizedReason}
        className={cx("tcrn-input", "tcrn-textarea", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  disabledReason?: string;
}

export function Select({ options, className, disabled, disabledReason, title, ...props }: SelectProps) {
  const normalizedReason = disabled ? requiredText(disabledReason, "Select unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  // The wrapper only positions the chevron (Inputs board .sw > .chev): it draws nothing,
  // and the chevron sits in the 30px the select keeps clear at its end, decorative and
  // out of the pointer's way, so a click there still opens the native list.
  return (
    <>
      <span className="tcrn-select-wrap">
        <select
          {...props}
          disabled={disabled}
          title={normalizedReason ?? title}
          aria-describedby={ariaDescribedBy}
          data-disabled-reason={normalizedReason}
          data-choice-cardinality="single"
          data-choice-value-mode="closed"
          data-choice-option-count={options.length}
          className={cx("tcrn-select", className)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevron-down" size="sm" className="tcrn-select-wrap__icon" />
      </span>
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

function normalizeChoiceValues(values: readonly string[] | undefined, options: readonly SelectOption[]) {
  const allowedValues = new Set(options.map((option) => option.value));
  return [...new Set((values ?? []).filter((value) => allowedValues.has(value)))];
}

function sameChoiceValues(first: readonly string[], second: readonly string[]) {
  return first.length === second.length && first.every((value, index) => value === second[index]);
}

/** A cancelled native reset keeps the current value; a completed reset changes no user callback. */
function useUncontrolledFormReset(rootRef: RefObject<HTMLElement | null>, enabled: boolean, resetValue: () => void) {
  const resetRef = useRef(resetValue);
  resetRef.current = resetValue;
  useEffect(() => {
    if (!enabled) return;
    const form = rootRef.current?.closest("form");
    if (!form) return;
    let active = true;
    const onReset = (event: Event) => {
      queueMicrotask(() => {
        if (active && !event.defaultPrevented) resetRef.current();
      });
    };
    form.addEventListener("reset", onReset);
    return () => {
      active = false;
      form.removeEventListener("reset", onReset);
    };
  }, [enabled, rootRef]);
}

export interface MultiSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple" | "value" | "defaultValue" | "onChange"> {
  options: SelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** Use dropdown for ordinary collection choices. Native remains the compatibility default. */
  presentation?: "native" | "dropdown" | "checkboxes";
  /** Localized collapsed text when a dropdown has no selected values. */
  emptySelectionLabel?: string;
  /** Required when using the checkbox presentation; describes its clear action. */
  clearSelectionLabel?: string;
  disabledReason?: string;
}

/**
 * A closed-set collection selector with dropdown, native and explicit checklist presentations.
 * A required checklist needs at least one selected enabled option. An enabled
 * required checklist with no enabled options remains invalid.
 */
export function MultiSelect({ options, value, defaultValue, onChange, presentation = "native", clearSelectionLabel, emptySelectionLabel, className, disabled, disabledReason, title, ...props }: MultiSelectProps) {
  const isControlled = value !== undefined;
  const selectRef = useRef<HTMLSelectElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownHandle = useRef<StaticMultiSelectHandle | null>(null);
  const dropdownState = useRef<{ controlled: boolean; value: string[]; commit: (next: string[]) => void }>({ controlled: false, value: [], commit: () => {} });
  const dropdownId = useId();
  const validationRef = useRef<HTMLInputElement | null>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(() => normalizeChoiceValues(defaultValue, options));
  const selectedValue = normalizeChoiceValues(isControlled ? value : uncontrolledValue, options);
  const defaultSelectedValue = normalizeChoiceValues(defaultValue, options);
  const hasEnabledSelection = options.some((option) => !option.disabled && selectedValue.includes(option.value));
  const hasEnabledDefaultSelection = options.some((option) => !option.disabled && defaultSelectedValue.includes(option.value));
  const normalizedReason = disabled ? requiredText(disabledReason, "Multi-select unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  useEffect(() => {
    if (isControlled || presentation === "dropdown") return;
    const select = presentation !== "checkboxes" ? selectRef.current : null;
    const firstCheckbox = presentation === "checkboxes"
      ? groupRef.current?.querySelector<HTMLInputElement>('input[type="checkbox"]')
      : null;
    const form = select?.form ?? firstCheckbox?.form ?? validationRef.current?.form;
    if (!form) return;
    let disposed = false;
    const syncAfterReset = () => {
      // The reset event fires before the browser restores selected state. The
      // option defaultSelected flags are already the authoritative reset target;
      // sync from them synchronously so React cannot re-render the old cache and
      // rewrite the native reset target before the next user event.
      if (disposed) return;
      const nextValue = select
        ? normalizeChoiceValues(
          Array.from(select.options).filter((option) => option.defaultSelected).map((option) => option.value),
          options
        )
        : normalizeChoiceValues(defaultValue, options);
      setUncontrolledValue(nextValue);
    };
    form.addEventListener("reset", syncAfterReset);
    return () => {
      disposed = true;
      form.removeEventListener("reset", syncAfterReset);
    };
  }, [defaultValue, isControlled, options, presentation, props.form]);
  const commitValue = (nextValue: string[]) => {
    if (sameChoiceValues(nextValue, selectedValue)) return;
    if (!isControlled) {
      setUncontrolledValue(nextValue);
      // A consumer can request validated submission inside onChange, before
      // React commits this state update. The native validation control must
      // already reflect the uncontrolled value being reported.
      if (validationRef.current) validationRef.current.checked = options.some((option) => !option.disabled && nextValue.includes(option.value));
    }
    onChange?.(nextValue);
  };
  dropdownState.current = { controlled: isControlled, value: selectedValue, commit: commitValue };
  useEffect(() => {
    if (presentation !== "dropdown" || !dropdownRef.current) return;
    dropdownHandle.current = mountStaticMultiSelect({
      root: dropdownRef.current,
      getValue: isControlled ? () => dropdownState.current.value : undefined,
      onChange: (next) => dropdownState.current.commit(next),
      onReset: (next) => setUncontrolledValue(next)
    });
    return () => { dropdownHandle.current?.destroy(); dropdownHandle.current = null; };
  }, [presentation, isControlled, props.form]);
  useEffect(() => { dropdownHandle.current?.sync(); });
  const handleChange = (event: ReactChangeEvent<HTMLSelectElement>) => {
    commitValue(normalizeChoiceValues(Array.from(event.currentTarget.selectedOptions, (option) => option.value), options));
  };
  if (presentation === "dropdown") {
    const placeholder = requiredText(emptySelectionLabel, "MultiSelect dropdown requires emptySelectionLabel");
    const listId = `${props.id ?? dropdownId}-listbox`;
    // aria-labelledby replaces the trigger's content as its name, and that content is the current
    // selection. A trigger named by a label element also reads its summary, so a reader hears
    // the label and what is chosen (TCRN-DS-STORY-184).
    const summaryId = props["aria-labelledby"] ? `${props.id ?? dropdownId}-summary` : undefined;
    const uniqueOptions = [...new Map(options.map((option) => [option.value, option])).values()];
    // The summary is cut to one line, so it carries its full text as a title. A disabled
    // trigger keeps its reason as the only title.
    const summaryText = uniqueOptions.filter((option) => selectedValue.includes(option.value)).map((option) => option.label).join(", ") || placeholder;
    return (
      <div ref={dropdownRef} className={cx("tcrn-multi-select-dropdown", className)} data-choice-cardinality="collection" data-choice-value-mode="closed" data-choice-presentation="dropdown" data-choice-option-count={uniqueOptions.length} data-empty-selection-label={placeholder}>
        <button type="button" id={props.id} disabled={disabled} autoFocus={props.autoFocus} tabIndex={props.tabIndex} title={normalizedReason ?? title}
          aria-label={props["aria-label"]} aria-labelledby={mergeIds(props["aria-labelledby"], summaryId)} aria-describedby={ariaDescribedBy} aria-invalid={props["aria-invalid"]} aria-required={props.required || undefined}
          aria-haspopup="listbox" aria-expanded="false" aria-controls={listId} className="tcrn-select tcrn-multi-select-dropdown__trigger">
          <span data-multi-select-summary title={disabled ? undefined : summaryText} id={summaryId}>{summaryText}</span><Icon name="chevron-down" size="sm" aria-hidden className="tcrn-multi-select-dropdown__caret" />
        </button>
        <select ref={selectRef} multiple name={props.name} form={props.form} disabled={disabled} tabIndex={-1} aria-hidden="true"
          value={isControlled ? selectedValue : undefined} defaultValue={isControlled ? undefined : defaultSelectedValue} onChange={handleChange} className="tcrn-sr-only tcrn-multi-select-dropdown__value">
          {uniqueOptions.map((option) => <option key={option.value} value={option.value} disabled={option.disabled} ref={(element) => { if (element) element.defaultSelected = isControlled ? selectedValue.includes(option.value) : defaultSelectedValue.includes(option.value); }}>{option.label}</option>)}
        </select>
        {props.required ? <input type="checkbox" required disabled={disabled} form={props.form} checked={hasEnabledSelection} tabIndex={-1} aria-hidden="true" onChange={() => {}} className="tcrn-sr-only tcrn-multi-select-dropdown__validation" ref={(input) => { if (input) input.defaultChecked = isControlled ? hasEnabledSelection : hasEnabledDefaultSelection; }} /> : null}
        <div id={listId} hidden tabIndex={-1} role="listbox" aria-multiselectable="true" aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]} className="tcrn-menu tcrn-multi-select-dropdown__list">
          {uniqueOptions.map((option, index) => <button type="button" role="option" id={`${listId}-option-${index}`} key={option.value} disabled={option.disabled} aria-selected={selectedValue.includes(option.value)}
            data-multi-select-value={option.value} data-selected={selectedValue.includes(option.value)} className="tcrn-menu__item tcrn-multi-select-dropdown__option">
            <span data-multi-select-label>{option.label}</span><span data-multi-select-check data-selected={selectedValue.includes(option.value)} aria-hidden="true"><Icon name="check" /></span>
          </button>)}
        </div>
        {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
      </div>
    );
  }
  if (presentation === "checkboxes") {
    if (!clearSelectionLabel) throw new Error("MultiSelect checkbox presentation requires clearSelectionLabel");
    const {
      name,
      id,
      required,
      form,
      autoFocus,
      tabIndex,
      "aria-label": ariaLabel,
      "aria-describedby": describedBy,
      "aria-invalid": invalid,
      "aria-labelledby": labelledBy
    } = props;
    return (
      <div className={cx("tcrn-multi-select-group", className)}>
        <div
          ref={groupRef}
          id={id}
          role="group"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
          aria-describedby={mergeIds(describedBy, normalizedReason ? disabledReasonId : undefined)}
          aria-invalid={invalid}
          aria-required={required || undefined}
          title={normalizedReason ?? title}
          data-disabled-reason={normalizedReason}
          data-choice-cardinality="collection"
          data-choice-value-mode="closed"
          data-choice-presentation="checkboxes"
          data-choice-option-count={options.length}
          className="tcrn-multi-select-group__options"
        >
          {options.map((option, index) => {
            const checked = selectedValue.includes(option.value);
            const optionId = id ? `${id}-option-${index}` : undefined;
            return (
              <label key={`${option.value}-${index}`} className="tcrn-multi-select-group__option" htmlFor={optionId}>
                <input
                  ref={(input) => {
                    // Keep the native reset target current even before React's
                    // reset listener commits its state update. Controlled values
                    // stay authoritative; uncontrolled values return to defaults.
                    if (input) input.defaultChecked = isControlled ? checked : defaultSelectedValue.includes(option.value);
                  }}
                  id={optionId}
                  type="checkbox"
                  className="tcrn-checkbox"
                  name={name}
                  form={form}
                  value={option.value}
                  checked={checked}
                  disabled={disabled || option.disabled}
                  autoFocus={autoFocus && index === 0}
                  tabIndex={tabIndex}
                  aria-describedby={mergeIds(describedBy, normalizedReason ? disabledReasonId : undefined)}
                  aria-invalid={invalid}
                  onChange={(event) => {
                    const next = event.currentTarget.checked
                      ? [...selectedValue, option.value]
                      : selectedValue.filter((selected) => selected !== option.value);
                    commitValue(normalizeChoiceValues(next, options));
                  }}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
        {required ? (
          <input
            ref={(input) => {
              validationRef.current = input;
              if (input) input.defaultChecked = isControlled ? hasEnabledSelection : hasEnabledDefaultSelection;
            }}
            type="checkbox"
            required
            checked={hasEnabledSelection}
            disabled={disabled}
            form={form}
            aria-hidden="true"
            tabIndex={-1}
            className="tcrn-sr-only"
            onChange={() => {}}
            onFocus={() => {
              // Native validated submission focuses its invalid control. Route
              // that focus to the visible checklist without moving focus during
              // checkValidity(), which only dispatches an invalid event.
              const group = groupRef.current;
              const option = group?.querySelector<HTMLInputElement>('input[type="checkbox"]:not(:disabled)');
              (option ?? group)?.focus();
            }}
          />
        ) : null}
        <div className="tcrn-multi-select-group__actions">
          <button type="button" className="tcrn-button tcrn-button--quiet tcrn-button--sm tcrn-multi-select-group__clear" disabled={disabled || selectedValue.length === 0} onClick={() => commitValue([])}>
            {clearSelectionLabel}
          </button>
        </div>
        {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
      </div>
    );
  }
  return (
    <>
      <select
        ref={selectRef}
        {...props}
        multiple
        value={isControlled ? selectedValue : undefined}
        defaultValue={isControlled ? undefined : selectedValue}
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        data-disabled-reason={normalizedReason}
        data-choice-cardinality="collection"
        data-choice-value-mode="closed"
        data-choice-option-count={options.length}
        className={cx("tcrn-select", "tcrn-multi-select", className)}
        onChange={handleChange}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

export interface SuggestInputProps extends Omit<InputProps, "type"> {
  suggestions?: string[];
}

/** An open string input whose datalist suggestions never restrict free-form entry. */
export function SuggestInput({ suggestions = [], ...props }: SuggestInputProps) {
  const listId = useId();
  const uniqueSuggestions = [...new Set(suggestions)];
  return (
    <>
      <Input
        {...props}
        type="text"
        list={listId}
        data-choice-cardinality="single"
        data-choice-value-mode="open"
        data-choice-suggestions="advisory"
      />
      <datalist id={listId}>
        {uniqueSuggestions.map((suggestion) => <option key={suggestion} value={suggestion} />)}
      </datalist>
    </>
  );
}

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  disabledReason?: string;
}

export function Checkbox({ className, disabled, disabledReason, title, ...props }: CheckboxProps) {
  const normalizedReason = disabled ? requiredText(disabledReason, "Checkbox unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  return (
    <>
      <input
        {...props}
        type="checkbox"
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        data-disabled-reason={normalizedReason}
        className={cx("tcrn-checkbox", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  shortcut?: "auto" | string | false;
  disabledReason?: string;
  /**
   * Let the control take its container's full inline size.
   *
   * The wrapper span owns the width, and `className` reaches the inner input, so
   * before this a consumer that needed a full-width search had no prop to say it
   * with — the first one solved it by styling `.tcrn-search-input` from outside,
   * which is a consumer reaching into this component's class names.
   */
  fill?: boolean;
}

export function SearchInput({ className, shortcut = false, fill = false, disabled, disabledReason, title, ...props }: SearchInputProps) {
  const [automaticShortcut, setAutomaticShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (shortcut !== "auto" || typeof navigator === "undefined") return;
    const platform = navigator.platform || navigator.userAgent;
    setAutomaticShortcut(/Mac|iPhone|iPad|iPod/i.test(platform) ? "⌘K" : "Ctrl K");
  }, [shortcut]);
  const shortcutLabel = shortcut === false ? undefined : shortcut === "auto" ? automaticShortcut : shortcut;
  const ariaKeyShortcuts = props["aria-keyshortcuts"] ?? (shortcutLabel ? "Control+K Meta+K" : undefined);
  const normalizedReason = disabled ? requiredText(disabledReason, "Search unavailable in this route") : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  return (
    <span className={cx("tcrn-search-input", fill && "tcrn-search-input--fill")} data-search-input="true" data-shortcut-visible={shortcutLabel ? "true" : undefined}>
      <span className="tcrn-search-input__icon" aria-hidden="true">
        <Icon name="search" />
      </span>
      <input
        {...props}
        type="search"
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={ariaDescribedBy}
        aria-keyshortcuts={ariaKeyShortcuts}
        data-disabled-reason={normalizedReason}
        className={cx("tcrn-input", "tcrn-search-input__control", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
      {shortcutLabel ? (
        <kbd className="tcrn-search-input__shortcut" data-shortcut-auto={shortcut === "auto" ? "search" : undefined} aria-hidden="true">
          {shortcutLabel}
        </kbd>
      ) : null}
    </span>
  );
}

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
  controlClassName?: string;
}

export function Switch({ label, description, className, controlClassName, disabled, id, ...props }: SwitchProps) {
  const switchId = useId();
  const controlId = id ?? `${switchId}-control`;
  const descriptionId = `${switchId}-description`;
  const describedBy = mergeIds(props["aria-describedby"], description ? descriptionId : undefined);
  const selected = props.checked ?? props.defaultChecked ?? false;
  // The label element holds the name alone. The description sits outside it and describes the
  // switch, so a screen reader does not read it as part of the name (TCRN-DS-STORY-184).
  return (
    <span className={cx("tcrn-switch", disabled && "tcrn-switch--disabled", className)} data-switch-state={selected ? "on" : "off"}>
      <input
        {...props}
        id={controlId}
        type="checkbox"
        role="switch"
        disabled={disabled}
        aria-describedby={describedBy}
        className={cx("tcrn-switch__control", controlClassName)}
      />
      <label className="tcrn-switch__label" htmlFor={controlId}>{label}</label>
      {description ? <span id={descriptionId} className="tcrn-switch__description">{description}</span> : null}
    </span>
  );
}

/**
 * One choice from a small set, where seeing all the options is the point.
 *
 * A radio group is a `<fieldset>` with a `<legend>`, not a div with a label:
 * that pairing is what makes a screen reader announce the question before the
 * answers, and it is the part hand-rolled groups leave out. Products that build
 * their own reach for `role="radiogroup"` on a div, which announces the group but
 * loses the native arrow-key roving that the browser gives radios for free.
 *
 * `name` is required. Two groups on one page sharing a name silently become one
 * group, and the second question starts clearing the first answer.
 */
export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  minInlineSize?: number;
}

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLFieldSetElement>, "onChange"> {
  /** The question. Rendered as the group's legend. */
  legend: ReactNode;
  /** Shared form name. Required: two groups sharing one name are one group. */
  name: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  /** One choice is required: every radio carries `required`, which native validation and screen readers use. */
  required?: boolean;
}

export function RadioGroup({ legend, name, options, value, defaultValue, onChange, disabled, required, className, ...props }: RadioGroupProps) {
  const groupId = useId();
  const groupRef = useRef<HTMLFieldSetElement>(null);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  useUncontrolledFormReset(groupRef, !isControlled, () => setUncontrolledValue(defaultValue));
  const selectedValue = isControlled ? value : uncontrolledValue;
  const handleChange = (nextValue: string) => {
    if (nextValue === selectedValue) {
      return;
    }
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onChange?.(nextValue);
  };
  return (
    <fieldset {...props} ref={groupRef} className={cx("tcrn-radio-group", className)} data-radio-group="true" data-choice-cardinality="single" data-choice-value-mode="closed" disabled={disabled}>
      <legend className="tcrn-radio-group__legend">{legend}</legend>
      {options.map((option, index) => {
        // The label element holds the option's name alone; its description sits outside it and
        // describes the radio, so it is not read as part of the name (TCRN-DS-STORY-184).
        const optionId = `${groupId}-${index}`;
        const descriptionId = `${optionId}-description`;
        return (
          <div key={option.value}
            className="tcrn-radio-group__option"
            data-option-disabled={option.disabled ? "true" : undefined}
            style={option.minInlineSize ? { minInlineSize: `${option.minInlineSize}px` } : undefined}
          >
            <input type="radio" className="tcrn-radio-group__control"
              ref={(input) => {
                if (input) input.defaultChecked = (isControlled ? value : defaultValue) === option.value;
              }}
              id={optionId}
              name={name}
              value={option.value}
              disabled={option.disabled}
              required={required}
              aria-describedby={option.description ? descriptionId : undefined}
              checked={selectedValue === option.value}
              onChange={() => handleChange(option.value)}
            />
            <label className="tcrn-radio-group__label" htmlFor={optionId}>{option.label}</label>
            {option.description ? <span id={descriptionId} className="tcrn-radio-group__description">{option.description}</span> : null}
          </div>
        );
      })}
    </fieldset>
  );
}

export type SettingChoiceControl = "select" | "radio";

export interface SettingChoiceOption {
  value: string;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
  /** Minimum inline size needed for this option's label and control. */
  minInlineSize?: number;
}

export interface SettingChoiceDecision {
  control: SettingChoiceControl;
  reason: "option-count-requires-select" | "option-measurement-required" | "available-inline-size-required" | "binary-does-not-fit" | "binary-fits";
  requiredInlineSize: number;
  availableInlineSize?: number;
}

export type FieldValueCardinality = "single" | "collection";
export type FieldValueDomain = "closed" | "open";
export type FieldValueControl = "setting-choice" | "select" | "multi-select" | "suggest-input" | "unsupported";

export interface FieldValueSpec {
  cardinality: FieldValueCardinality;
  valueDomain: FieldValueDomain;
  options?: SettingChoiceOption[];
  suggestions?: string[];
  defaultValue?: string | string[];
  availableInlineSize?: number;
  disabled?: boolean;
  readOnly?: boolean;
}

export interface FieldValueDecision {
  control: FieldValueControl;
  valid: boolean;
  reason: "single-closed" | "collection-closed" | "single-open" | "open-collection-unsupported" | "closed-options-required";
}

/**
 * The numeric values are the package contract for the binary-choice fit check.
 * They mirror the container tokens used by the stylesheet: each option has a
 * 112px CSS floor, the pair has an 8px gap, and the group has 8px padding on
 * each inline edge. The CSS floor is not a label measurement: a consumer must
 * provide a finite positive `minInlineSize` for each option before this helper
 * can admit a binary radio group.
 */
export const tcrnSettingChoiceDefaultOptionMinInlineSize = 112;
export const tcrnSettingChoiceBinaryGap = 8;
export const tcrnSettingChoiceBinaryPadding = 8;

export const tcrnSettingChoiceDecisionTable = [
  { optionCount: "0-1", control: "select", rule: "Value selection remains a select when no binary pair exists." },
  { optionCount: "2", control: "select", rule: "Use select when either option lacks a finite positive label/control measurement." },
  { optionCount: "2", control: "radio", rule: "Use the binary value choice only when every label and control fits the measured inline size." },
  { optionCount: "2", control: "select", rule: "Use select when the measured inline size is missing or below the required binary width." },
  { optionCount: "3+", control: "select", rule: "Settings with more than two values always use select." }
] as const;

export function resolveSettingChoiceControl(
  options: readonly SettingChoiceOption[],
  availableInlineSize?: number
): SettingChoiceDecision {
  if (options.length !== 2) {
    return {
      control: "select",
      reason: "option-count-requires-select",
      requiredInlineSize: 0,
      availableInlineSize
    };
  }

  const measuredOptionSizes = options.map((option) => option.minInlineSize);
  if (!measuredOptionSizes.every((size) => typeof size === "number" && Number.isFinite(size) && size > 0)) {
    return {
      control: "select",
      reason: "option-measurement-required",
      requiredInlineSize: 0,
      availableInlineSize
    };
  }

  const requiredInlineSize = measuredOptionSizes.reduce<number>(
    (total, optionSize) => total + (optionSize ?? 0),
    tcrnSettingChoiceBinaryGap + (tcrnSettingChoiceBinaryPadding * 2)
  );
  if (availableInlineSize === undefined || !Number.isFinite(availableInlineSize)) {
    return { control: "select", reason: "available-inline-size-required", requiredInlineSize, availableInlineSize };
  }
  if (availableInlineSize < requiredInlineSize) {
    return { control: "select", reason: "binary-does-not-fit", requiredInlineSize, availableInlineSize };
  }
  return { control: "radio", reason: "binary-fits", requiredInlineSize, availableInlineSize };
}

/** Resolves field metadata to a value control without importing product enums or submission policy. */
export function resolveFieldValueControl(spec: FieldValueSpec): FieldValueDecision {
  const options = spec.options ?? [];
  if (spec.cardinality === "collection") {
    if (spec.valueDomain !== "closed") return { control: "unsupported", valid: false, reason: "open-collection-unsupported" };
    if (options.length === 0) return { control: "unsupported", valid: false, reason: "closed-options-required" };
    return { control: "multi-select", valid: true, reason: "collection-closed" };
  }
  if (spec.valueDomain === "open") return { control: "suggest-input", valid: true, reason: "single-open" };
  if (options.length === 0) return { control: "unsupported", valid: false, reason: "closed-options-required" };
  const choice = resolveSettingChoiceControl(options, spec.availableInlineSize);
  return { control: choice.control === "radio" ? "setting-choice" : "select", valid: true, reason: "single-closed" };
}

export interface SettingChoiceProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
  label: ReactNode;
  name: string;
  options: SettingChoiceOption[];
  value?: string;
  defaultValue?: string;
  availableInlineSize?: number;
  hint?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

/**
 * Selects a value-control by semantics and measured capacity, never by visual
 * similarity to navigation. Three or more values are always a Select. A pair
 * becomes a native radio group only after the consumer supplies enough inline
 * space for the measured labels and controls.
 */
export function SettingChoice({
  label,
  name,
  options,
  value,
  defaultValue,
  availableInlineSize,
  hint,
  error,
  disabled = false,
  onChange,
  className,
  ...props
}: SettingChoiceProps) {
  const decision = resolveSettingChoiceControl(options, availableInlineSize);
  const controlId = useId();
  const hintId = useId();
  const errorId = useId();
  const isControlled = value !== undefined;
  const rootRef = useRef<HTMLDivElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  useUncontrolledFormReset(rootRef, !isControlled, () => setUncontrolledValue(defaultValue));
  const describedBy = mergeIds(hint ? hintId : undefined, error ? errorId : undefined);
  const selectedValue = isControlled ? value : uncontrolledValue;
  const handleChange = (nextValue: string) => {
    if (nextValue === selectedValue) {
      return;
    }
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onChange?.(nextValue);
  };
  const selectOptions = options.map(({ value: optionValue, label: optionLabel, disabled: optionDisabled }) => ({ value: optionValue, label: optionLabel, disabled: optionDisabled }));
  const radioOptions: RadioOption[] = options.map(({ value: optionValue, label: optionLabel, description, disabled: optionDisabled, minInlineSize }) => ({
    value: optionValue,
    label: optionLabel,
    description,
    disabled: optionDisabled,
    minInlineSize
  }));

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx("tcrn-setting-choice", className)}
      data-setting-choice="true"
      data-setting-choice-semantic="value-selection"
      data-choice-cardinality="single"
      data-choice-value-mode="closed"
      data-setting-choice-control={decision.control}
      data-setting-choice-option-count={options.length}
      data-setting-choice-required-inline-size={decision.requiredInlineSize || undefined}
      data-setting-choice-available-inline-size={availableInlineSize}
      data-setting-choice-fit={decision.reason === "binary-fits" ? "true" : "false"}
      data-setting-choice-rejection-reason={decision.reason === "binary-fits" ? undefined : decision.reason}
    >
      {decision.control === "radio" ? (
        <RadioGroup
          legend={label}
          name={name}
          options={radioOptions}
          value={selectedValue ?? ""}
          onChange={handleChange}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="tcrn-setting-choice__radio"
        />
      ) : (
        <label className="tcrn-setting-choice__select-label" htmlFor={controlId}>
          <span className="tcrn-setting-choice__label">{label}</span>
          <Select
            id={controlId}
            name={name}
            options={selectOptions}
            value={selectedValue ?? ""}
            disabled={disabled}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            onChange={(event) => handleChange(event.currentTarget.value)}
          />
        </label>
      )}
      {hint ? <span id={hintId} className="tcrn-setting-choice__hint">{hint}</span> : null}
      {error ? <span id={errorId} className="tcrn-setting-choice__error">{error}</span> : null}
    </div>
  );
}

export interface SettingsHostSwitcherProps extends Omit<SettingChoiceProps, "options"> {
  hosts: SettingChoiceOption[];
}

/** A single-host value choice used before rendering the host's full settings form. */
export function SettingsHostSwitcher({ hosts, className, ...props }: SettingsHostSwitcherProps) {
  return (
    <div className={cx("tcrn-settings-host-switcher", className)} data-settings-host-switcher="true">
      <SettingChoice {...props} options={hosts} data-setting-choice-scope="host-switcher" />
    </div>
  );
}

/**
 * A date, entered as a date.
 *
 * This wraps `<input type="date">` rather than building a calendar grid, and the
 * restraint is the design. The native control brings the platform's own picker,
 * its locale-correct display format, its keyboard handling and its screen-reader
 * announcements — all of which a hand-built grid has to reimplement and usually
 * reimplements worse. A custom calendar earns its place only when a product needs
 * ranges, multi-select or disabled days, and none of the consumers here does.
 *
 * The value is always ISO `YYYY-MM-DD` regardless of what the reader sees, so a
 * product never parses a localised string. That split — machine format in the
 * value, reader's format on screen — is what the native control gives for free
 * and what products most often get wrong on their own.
 */
export interface DatePickerProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** ISO `YYYY-MM-DD`. The displayed format is the reader's, not this one. */
  value?: string;
  /** Earliest selectable date, ISO. */
  min?: string;
  /** Latest selectable date, ISO. */
  max?: string;
}

/*
 * It is a .tcrn-input, so it takes the same pair table as every other text control.
 * The browser's own picker indicator stays in place as the click target over the end
 * of the box (made transparent in the stylesheet), so the system calendar still opens
 * from there without a scripted showPicker call. The calendar icon drawn in that same
 * 30px is decorative and lets the pointer through to the indicator; the wrapper only
 * positions it (Inputs board .sw > .chev).
 */
export function DatePicker({ className, ...props }: DatePickerProps) {
  return (
    <span className="tcrn-date-picker-wrap">
      <input {...props} type="date" className={cx("tcrn-input", "tcrn-date-picker", className)} data-date-picker="true" />
      <Icon name="calendar" size="sm" className="tcrn-date-picker-wrap__icon" />
    </span>
  );
}

export interface SettingRowProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  description?: ReactNode;
  control: ReactNode;
  settingKey?: ReactNode;
  modified?: boolean;
  resetLabel?: string;
  onReset?: () => void;
}

export interface SettingRowListProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Shared grid tracks keep controls and tools aligned across rows, including rows without actions. */
export function SettingRowList({ children, className, ...props }: SettingRowListProps) {
  return (
    <div {...props} className={cx("tcrn-setting-row-list", className)} data-setting-row-list="true">
      {children}
    </div>
  );
}

export function SettingRow({
  label,
  description,
  control,
  settingKey,
  modified = false,
  resetLabel = "Reset",
  onReset,
  className,
  ...props
}: SettingRowProps) {
  const labelId = useId();
  const labeledControl = isValidElement(control)
    ? (() => {
      const controlElement = control as ReactElement<Record<string, unknown>>;
      const controlProps = childPropsOf(controlElement);
      return cloneElement(controlElement, {
        "aria-labelledby": mergeIds(controlProps["aria-labelledby"] as string | undefined, labelId)
      });
    })()
    : control;
  return (
    <div
      {...props}
      className={cx("tcrn-setting-row", modified && "tcrn-setting-row--modified", className)}
      data-setting-row="true"
      data-modified={modified ? "true" : "false"}
    >
      <div className="tcrn-setting-row__label">
        {settingKey ? <code className="tcrn-setting-row__key">{settingKey}</code> : null}
        <span id={labelId} className="tcrn-setting-row__name">{label}</span>
        {description ? <span className="tcrn-setting-row__description">{description}</span> : null}
      </div>
      <div className="tcrn-setting-row__control">{labeledControl}</div>
      <div className="tcrn-setting-row__tools">
        {modified ? (
          <>
            <span className="tcrn-setting-row__modified" role="img" title="Modified" aria-label="Modified" aria-hidden={onReset ? undefined : true} />
            {onReset ? (
              <button type="button" className="tcrn-setting-row__reset" onClick={onReset}>
                {resetLabel}
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

export interface FieldProvenanceProps extends HTMLAttributes<HTMLDivElement> {
  value: ReactNode;
  source: ReactNode;
  action?: ReactNode;
  overridden?: boolean;
}

export function FieldProvenance({ value, source, action, overridden = false, className, ...props }: FieldProvenanceProps) {
  return (
    <div
      {...props}
      className={cx("tcrn-field-provenance", overridden && "tcrn-field-provenance--overridden", className)}
      data-provenance-state={overridden ? "overridden" : "default"}
    >
      <span className="tcrn-field-provenance__value">{value}</span>
      <span className="tcrn-field-provenance__source">{source}</span>
      {action ? <span className="tcrn-field-provenance__action">{action}</span> : null}
    </div>
  );
}

export interface LineNumberedEditorFinding {
  line: number;
  label: ReactNode;
  tone?: "warning" | "danger" | "neutral";
}

export interface LineNumberedEditorProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value"> {
  value?: string;
  lines?: string[];
  findings?: LineNumberedEditorFinding[];
  showLineNumbers?: boolean;
}

export function LineNumberedEditor({
  value,
  defaultValue,
  lines,
  findings = [],
  showLineNumbers = true,
  className,
  onScroll,
  ...props
}: LineNumberedEditorProps) {
  const gutterRef = useRef<HTMLOListElement>(null);
  const sourceLines = lines ?? String(value ?? defaultValue ?? "").split("\n");
  const lineCount = Math.max(sourceLines.length, 1);
  const findingsByLine = new Map(findings.map((finding) => [finding.line, finding]));
  const handleScroll: NonNullable<TextareaHTMLAttributes<HTMLTextAreaElement>["onScroll"]> = (event) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
    onScroll?.(event);
  };

  return (
    <div className={cx("tcrn-line-numbered-editor", className)} data-line-numbered-editor="true">
      {showLineNumbers ? (
        <ol ref={gutterRef} className="tcrn-line-numbered-editor__gutter" aria-hidden="true">
          {Array.from({ length: lineCount }, (_, index) => {
            const line = index + 1;
            const finding = findingsByLine.get(line);
            return (
              <li key={line}
                className={cx(finding && "tcrn-line-numbered-editor__line--finding", finding && `tcrn-line-numbered-editor__line--${finding.tone ?? "warning"}`)}
                data-editor-line={line}
                data-editor-line-finding={finding ? "true" : undefined}
              >
                {line}
              </li>
            );
          })}
        </ol>
      ) : null}
      <div className="tcrn-line-numbered-editor__content">
        <textarea
          {...props}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onScroll={handleScroll}
          className={cx("tcrn-input", "tcrn-line-numbered-editor__control")}
          aria-label={props["aria-label"] ?? "Editor"}
        />
        {findings.length > 0 ? (
          <ul className="tcrn-line-numbered-editor__findings" aria-label="Editor findings">
            {findings.map((finding) => (
              <li key={`${finding.line}-${String(finding.label)}`} className={cx(`tcrn-line-numbered-editor__finding--${finding.tone ?? "warning"}`)} data-editor-finding-line={finding.line}>
                <span className="tcrn-line-numbered-editor__finding-line">Line {finding.line}</span>
                <span>{finding.label}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export interface LockHintProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  icon?: ReactNode;
}

export function LockHint({ children, icon = "🔒", className, ...props }: LockHintProps) {
  return (
    <span {...props} className={cx("tcrn-lock-hint", className)} data-lock-hint="true" role="note">
      <span className="tcrn-lock-hint__icon" aria-hidden="true">{icon}</span>
      <span className="tcrn-lock-hint__text">{children}</span>
    </span>
  );
}
