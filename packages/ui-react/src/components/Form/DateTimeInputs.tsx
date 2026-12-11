import type { ChangeEvent, FieldsetHTMLAttributes, InputHTMLAttributes } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { TcrnLocale } from "@tcrn/ui-copy-state";
import { Icon } from "../Icon/index.js";
import { cx, mergeIds, requiredText, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

export interface DateRangeValue {
  /** ISO `YYYY-MM-DD`; never a localised display string. */
  start: string;
  /** ISO `YYYY-MM-DD`; never a localised display string. */
  end: string;
}

interface DateTimeCopy {
  start: string;
  end: string;
  invalidRange: string;
  disabled: string;
  startDate: string;
  endDate: string;
  time: string;
}

const dateTimeCopy: Readonly<Record<TcrnLocale, DateTimeCopy>> = {
  "zh-CN": {
    start: "开始日期", end: "结束日期", invalidRange: "结束日期不得早于开始日期。",
    disabled: "此处不可输入日期或时间。", startDate: "开始日期", endDate: "结束日期", time: "时间",
  },
  en: {
    start: "Start date", end: "End date", invalidRange: "End date must be on or after the start date.",
    disabled: "Date or time entry is unavailable here.", startDate: "Start date", endDate: "End date", time: "Time",
  },
  ja: {
    start: "開始日", end: "終了日", invalidRange: "終了日は開始日以降の日付にしてください。",
    disabled: "ここでは日付や時刻を入力できません。", startDate: "開始日", endDate: "終了日", time: "時刻",
  },
  ko: {
    start: "시작 날짜", end: "종료 날짜", invalidRange: "종료 날짜는 시작 날짜와 같거나 이후여야 합니다.",
    disabled: "여기서는 날짜나 시간을 입력할 수 없습니다.", startDate: "시작 날짜", endDate: "종료 날짜", time: "시간",
  },
  fr: {
    start: "Date de début", end: "Date de fin", invalidRange: "La date de fin doit être égale ou postérieure à la date de début.",
    disabled: "La saisie de date ou d’heure est indisponible ici.", startDate: "Date de début", endDate: "Date de fin", time: "Heure",
  },
};

export interface DateRangePickerProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  /** Controlled ISO date range. */
  value?: DateRangeValue;
  /** Initial ISO date range for an uncontrolled control. */
  defaultValue?: DateRangeValue;
  /** Fires with both ISO date strings after either native date input changes. */
  onChange?: (value: DateRangeValue) => void;
  /** Names submitted for the two native date controls. */
  startName?: string;
  endName?: string;
  /** Earliest and latest dates, in ISO format. */
  min?: string;
  max?: string;
  /** Localized labels for the two native date fields. */
  startLabel?: string;
  endLabel?: string;
  /** Uses the native required validity state on both dates. */
  required?: boolean;
  /** Localized sub-labels. Without them the ProductShell, then document locale is used. */
  locale?: TcrnLocale | string;
  /** Why this range cannot be changed. */
  disabledReason?: string;
  /** @internal Field passes its visible label and help/error IDs to this composite control. */
  fieldLabelledBy?: string;
  /** @internal */
  fieldErrorId?: string;
  /** @internal */
  fieldHintId?: string;
  /** @internal */
  fieldExternalDescriptionId?: string;
  /** @internal */
  fieldInvalid?: boolean;
  /** @internal */
  fieldRequired?: boolean;
  /** @internal Static state used by the component's Storybook examples. */
  "data-tcrn-preview-state"?: string;
}

/**
 * A pair of native date fields. The platform owns each calendar and its localised
 * date presentation; values stay ISO. The pair reports an invalid order through
 * both native form validity and an announced inline message.
 */
export function DateRangePicker({
  value,
  defaultValue,
  onChange,
  startName,
  endName,
  min,
  max,
  required = false,
  disabled = false,
  disabledReason,
  locale,
  startLabel,
  endLabel,
  id,
  className,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "data-tcrn-preview-state": previewState,
  fieldLabelledBy,
  fieldErrorId,
  fieldHintId,
  fieldExternalDescriptionId,
  fieldInvalid,
  fieldRequired,
  ...rootProps
}: DateRangePickerProps) {
  const resolvedLocale = resolveDocumentLocale(useInheritedLocale(locale));
  const text = dateTimeCopy[resolvedLocale];
  const startId = useId();
  const endId = useId();
  const startLabelId = useId();
  const endLabelId = useId();
  const rangeErrorId = useId();
  const disabledReasonId = useId();
  const endRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const controlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<DateRangeValue>(defaultValue ?? { start: "", end: "" });
  const current = value ?? uncontrolledValue;
  const invalidRange = Boolean(current.start && current.end && current.start > current.end);
  const effectiveRequired = fieldRequired ?? required;
  const normalizedDisabledReason = disabled ? requiredText(disabledReason, text.disabled) : undefined;
  const describedBy = mergeIds(
    fieldErrorId,
    fieldHintId,
    fieldExternalDescriptionId,
    ariaDescribedBy,
    invalidRange ? rangeErrorId : undefined,
    normalizedDisabledReason ? disabledReasonId : undefined,
  );
  const invalid = invalidRange || Boolean(fieldInvalid) || ariaInvalid === true || ariaInvalid === "true";
  const groupLabelledBy = mergeIds(fieldLabelledBy, ariaLabelledBy);
  const startNameId = mergeIds(groupLabelledBy, startLabelId);
  const endNameId = mergeIds(groupLabelledBy, endLabelId);
  const resolvedStartLabel = startLabel ?? text.start;
  const resolvedEndLabel = endLabel ?? text.end;

  useEffect(() => {
    const message = invalidRange ? text.invalidRange : "";
    endRef.current?.setCustomValidity(message);
  }, [invalidRange, text.invalidRange]);

  useEffect(() => {
    const form = rootRef.current?.form;
    if (!form || controlled) return;
    const reset = () => setUncontrolledValue(defaultValue ?? { start: "", end: "" });
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [controlled, defaultValue]);

  const update = (key: "start" | "end", event: ChangeEvent<HTMLInputElement>) => {
    const next = { ...current, [key]: event.currentTarget.value };
    if (!controlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  return (
    <fieldset
      {...rootProps}
      ref={rootRef}
      id={id}
      className={cx("tcrn-date-range", className)}
      disabled={disabled}
      aria-labelledby={groupLabelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      data-date-range-picker="true"
      data-invalid={invalid || undefined}
      data-tcrn-preview-state={previewState}
    >
      <div className="tcrn-date-range__field">
        <label id={startLabelId} className="tcrn-date-range__label" htmlFor={startId}>{resolvedStartLabel}</label>
        <span className="tcrn-date-picker-wrap">
          <input
            id={startId}
            type="date"
            name={startName}
            value={current.start}
            min={min}
            max={max}
            required={effectiveRequired}
            disabled={disabled}
            lang={resolvedLocale}
            aria-labelledby={startNameId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            aria-errormessage={invalidRange ? rangeErrorId : fieldErrorId}
            data-date-picker="true"
            className="tcrn-input tcrn-date-picker tcrn-date-range__input"
            onChange={(event) => update("start", event)}
          />
          <Icon name="calendar" size="sm" className="tcrn-date-picker-wrap__icon" />
        </span>
      </div>
      <div className="tcrn-date-range__field">
        <label id={endLabelId} className="tcrn-date-range__label" htmlFor={endId}>{resolvedEndLabel}</label>
        <span className="tcrn-date-picker-wrap">
          <input
            ref={endRef}
            id={endId}
            type="date"
            name={endName}
            value={current.end}
            min={min}
            max={max}
            required={effectiveRequired}
            disabled={disabled}
            lang={resolvedLocale}
            aria-labelledby={endNameId}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            aria-errormessage={invalidRange ? rangeErrorId : fieldErrorId}
            data-date-picker="true"
            className="tcrn-input tcrn-date-picker tcrn-date-range__input"
            onChange={(event) => update("end", event)}
          />
          <Icon name="calendar" size="sm" className="tcrn-date-picker-wrap__icon" />
        </span>
      </div>
      {invalidRange ? <span id={rangeErrorId} className="tcrn-date-range__error" role="alert">{text.invalidRange}</span> : null}
      {normalizedDisabledReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedDisabledReason}</span> : null}
    </fieldset>
  );
}

export interface TimeInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Language for the browser's native time control. ProductShell or document language is inherited. */
  locale?: TcrnLocale | string;
  /** Why this time cannot be changed. */
  disabledReason?: string;
}

/** A native time input whose submitted value remains `HH:mm` (or `HH:mm:ss` when seconds are enabled). */
export function TimeInput({
  className,
  locale,
  disabled = false,
  disabledReason,
  lang,
  title,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TimeInputProps) {
  const resolvedLocale = resolveDocumentLocale(useInheritedLocale(locale));
  const disabledReasonId = useId();
  const normalizedReason = disabled ? requiredText(disabledReason, dateTimeCopy[resolvedLocale].disabled) : undefined;
  const describedBy = mergeIds(ariaDescribedBy, normalizedReason ? disabledReasonId : undefined);
  return (
    <>
      <input
        {...props}
        type="time"
        lang={lang ?? resolvedLocale}
        disabled={disabled}
        title={normalizedReason ?? title}
        aria-describedby={describedBy}
        data-disabled-reason={normalizedReason}
        data-time-input="true"
        className={cx("tcrn-input", "tcrn-time-input", className)}
      />
      {normalizedReason ? <span id={disabledReasonId} className="tcrn-sr-only">{normalizedReason}</span> : null}
    </>
  );
}
