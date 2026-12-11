import type { HTMLAttributes } from "react";
import { cx } from "../../utils.js";

/**
 * How far along something is.
 *
 * Two shapes, one component. A determinate bar carries `value` and reports it
 * through `aria-valuenow`; an indeterminate one omits `value` and reports
 * nothing but its role, which is what tells a screen reader "in progress, extent
 * unknown" rather than "0%". Products routinely render 0% for the unknown case,
 * and 0% is a claim.
 */
export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Omit for an indeterminate bar. */
  value?: number;
  max?: number;
  /** Accessible name. A bar with no label is a bar nobody can ask about. */
  label: string;
}

export function Progress({ value, max = 100, label, className, ...props }: ProgressProps) {
  const determinate = typeof value === "number" && Number.isFinite(value);
  const clamped = determinate ? Math.min(Math.max(value, 0), max) : undefined;
  return (
    <div
      {...props}
      className={cx("tcrn-progress", determinate ? "tcrn-progress--determinate" : "tcrn-progress--indeterminate", className)}
      data-progress="true"
      data-progress-state={determinate ? "determinate" : "indeterminate"}
      role="progressbar"
      aria-label={label}
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? max : undefined}
      aria-valuenow={clamped}
    >
      <span
        className="tcrn-progress__fill"
        style={determinate ? { inlineSize: `${(clamped as number / max) * 100}%` } : undefined}
      />
    </div>
  );
}
