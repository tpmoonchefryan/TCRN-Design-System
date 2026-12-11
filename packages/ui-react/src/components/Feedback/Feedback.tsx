import { useEffect, useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../Icon/index.js";
import {
  presentCopyState,
  resolveTcrnLocale,
  sanitizeCopyStateLabel,
  type CopyStateInput,
  type CopyStatePresentation,
  type TcrnLocale
} from "@tcrn/ui-copy-state";
import { cx, useInheritedLocale } from "../../utils.js";
import { Heading, Text } from "../Typography/index.js";
import { DisclosurePanel, Surface } from "../Layout/index.js";

export type Tone = "neutral" | "positive" | "warning" | "danger" | "accent";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

function badgeText(children: ReactNode): string | undefined {
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    const text = children.map(badgeText).filter((value): value is string => value !== undefined).join("");
    return text.length > 0 ? text : undefined;
  }
  return undefined;
}

export function Badge({ tone = "neutral", className, children, title, "aria-label": ariaLabel, ...props }: BadgeProps) {
  const text = badgeText(children);
  return (
    <span
      {...props}
      title={title ?? text}
      aria-label={ariaLabel ?? text}
      className={cx("tcrn-badge", `tcrn-badge--${tone}`, className)}
    >
      <span className="tcrn-badge__label">{children}</span>
    </span>
  );
}

/**
 * Identity moments in which a stamp is admitted. The list is closed on purpose: the
 * B「治理纸感」語彙 earns its weight by being rare, so it is bound to the three
 * points where the governed workflow records something irreversible.
 */
export type StampMoment = "gate-close" | "ruling" | "release";

export interface StampProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Which identity moment this stamp marks. */
  moment: StampMoment;
  /** The impression text, e.g. the gate name or the ruling id. */
  children: ReactNode;
}

/**
 * Stamp marks an identity moment — a gate closing, a ruling landing, a release being
 * accepted. It is the only component that may use the serif face and the oxblood ink.
 * Using it anywhere else is a design-system violation and is caught by
 * `pnpm stamp:proof`, not merely discouraged in prose.
 */
export function Stamp({ moment, className, ...props }: StampProps) {
  return <span {...props} data-stamp-moment={moment} className={cx("tcrn-stamp", className)} />;
}

/** The archival double rule that accompanies a stamped header. Decorative by design. */
export function StampRule({ className, ...props }: HTMLAttributes<HTMLHRElement>) {
  return <hr {...props} aria-hidden="true" className={cx("tcrn-stamp-rule", className)} />;
}

export interface StatusBadgeProps extends Omit<BadgeProps, "tone"> {
  state: CopyStateInput;
  locale?: TcrnLocale | string;
}

export function StatusBadge({ state, locale, children: _children, ...props }: StatusBadgeProps) {
  const presentation = presentCopyState(state, useInheritedLocale(locale));
  return (
    <Badge
      {...props}
      tone={presentation.tone}
      data-state={presentation.state}
      title={presentation.label}
      aria-label={presentation.label}
    >
      {presentation.label}
    </Badge>
  );
}

export interface StatusDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  tone?: Tone;
  label?: ReactNode;
}

export function StatusDot({
  tone = "neutral",
  label,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: StatusDotProps) {
  const hasLabel = label !== undefined && label !== null && label !== "";
  const decorative = !hasLabel && !ariaLabel && !ariaLabelledBy;
  return (
    <span
      {...props}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-hidden={decorative ? true : props["aria-hidden"]}
      data-status-dot="true"
      data-tone={tone}
      className={cx("tcrn-status-dot", `tcrn-status-dot--${tone}`, !hasLabel && "tcrn-status-dot--unlabelled", className)}
    >
      <span className="tcrn-status-dot__dot" aria-hidden="true" />
      {hasLabel ? <span className="tcrn-status-dot__label">{label}</span> : null}
    </span>
  );
}

export type OperationFeedbackPhase = "idle" | "loading" | "success" | "error";

export interface OperationFeedbackPhasePresentation {
  phase: OperationFeedbackPhase;
  label: string;
  statusState: CopyStateInput;
}

const operationPhaseCopy: Record<TcrnLocale, Record<OperationFeedbackPhase, string>> = {
  "zh-CN": { idle: "未开始", loading: "进行中", success: "已完成", error: "失败" },
  en: { idle: "Idle", loading: "In progress", success: "Completed", error: "Failed" },
  ja: { idle: "待機中", loading: "進行中", success: "完了", error: "失敗" },
  ko: { idle: "대기 중", loading: "진행 중", success: "완료", error: "실패" },
  fr: { idle: "En attente", loading: "En cours", success: "Terminé", error: "Échec" }
};

const operationPhaseStatusStates: Record<OperationFeedbackPhase, CopyStateInput> = {
  idle: { state: "local_only" },
  loading: { state: "local_only" },
  success: { state: "ready" },
  error: { state: "blocked" }
};

const operationFeedbackPhases: readonly OperationFeedbackPhase[] = ["idle", "loading", "success", "error"];

function isOperationFeedbackPhase(value: unknown): value is OperationFeedbackPhase {
  return typeof value === "string" && operationFeedbackPhases.includes(value as OperationFeedbackPhase);
}

export function presentOperationFeedbackPhase(phase: OperationFeedbackPhase, locale?: TcrnLocale | string): OperationFeedbackPhasePresentation {
  const resolvedLocale = resolveTcrnLocale(locale);
  return {
    phase,
    label: operationPhaseCopy[resolvedLocale][phase],
    statusState: { ...operationPhaseStatusStates[phase], label: operationPhaseCopy[resolvedLocale][phase] }
  };
}

export interface OperationIdentity {
  operation: string;
  operationId?: string;
  actor: string;
  actorId?: string;
  occurredAt?: string;
}

export interface OperationFeedbackLabels {
  operation: ReactNode;
  operationId?: ReactNode;
  actor: ReactNode;
  actorId?: ReactNode;
  occurredAt?: ReactNode;
}

export type OperationFeedbackStateInput = OperationFeedbackPhase | { phase: OperationFeedbackPhase };

/**
 * A compact, accessible operation result. The badge is deliberately short and
 * copy-state-backed; the identity and the full reason belong in the readable
 * disclosure below it, where long ids, timestamps, and localized text can wrap.
 */
export interface OperationFeedbackProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  phase: OperationFeedbackPhase;
  state?: OperationFeedbackStateInput;
  identity: OperationIdentity;
  identityLabels: OperationFeedbackLabels;
  detailTitle: ReactNode;
  detailsLabel: ReactNode;
  details: ReactNode;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  locale?: TcrnLocale | string;
}

export function OperationFeedback({
  phase,
  state,
  identity,
  identityLabels,
  detailTitle,
  detailsLabel,
  details,
  expanded,
  onExpandedChange,
  locale,
  className,
  id,
  ...props
}: OperationFeedbackProps) {
  const detailsId = `tcrn-operation-details-${useId()}`;
  const [uncontrolledExpanded, setUncontrolledExpanded] = useState(false);
  const isExpanded = expanded ?? uncontrolledExpanded;
  const toggleDetails = () => {
    const next = !isExpanded;
    if (expanded === undefined) setUncontrolledExpanded(next);
    onExpandedChange?.(next);
  };
  const stateClaim = typeof state === "string" ? state : state?.phase;
  const stateMatchesPhase = state === undefined || (isOperationFeedbackPhase(stateClaim) && stateClaim === phase);
  const phasePresentation = presentOperationFeedbackPhase(phase, useInheritedLocale(locale));
  const displayState = stateMatchesPhase ? phasePresentation.statusState : { state: "unknown" as const };
  const identityRows = [
    { id: "operation", label: identityLabels.operation, value: identity.operation },
    { id: "operation-id", label: identityLabels.operationId, value: identity.operationId },
    { id: "actor", label: identityLabels.actor, value: identity.actor },
    { id: "actor-id", label: identityLabels.actorId, value: identity.actorId },
    { id: "occurred-at", label: identityLabels.occurredAt, value: identity.occurredAt }
  ];

  return (
    <section
      {...props}
      id={id}
      className={cx("tcrn-operation-feedback", className)}
      data-operation-feedback="true"
      data-operation-phase={phase}
      data-operation-state={stateMatchesPhase ? phase : "invalid"}
      data-operation-state-claim={stateClaim ?? phase}
      data-operation-valid={stateMatchesPhase ? "true" : "false"}
      data-operation-validation={stateMatchesPhase ? undefined : "state-phase-mismatch"}
      data-operation-geometry="responsive-safe"
      data-operation-update-notification="aria-live"
      aria-live="polite"
    >
      <div className="tcrn-operation-feedback__summary">
        <StatusBadge
          state={displayState}
          locale={locale}
          data-operation-short-status="true"
          data-operation-short-status-phase={phase}
        />
        <dl className="tcrn-operation-feedback__identity" data-operation-identity="true">
          {identityRows.map((row) => row.value !== undefined && row.label !== undefined ? (
            <div key={row.id} className="tcrn-operation-feedback__identity-row" data-operation-identity-field={row.id}>
              <dt>{row.label}</dt>
              <dd className="tcrn-operation-feedback__identity-value">
                {row.id === "operation-id" || row.id === "actor-id" || row.id === "occurred-at" ? <code>{row.value}</code> : row.value}
              </dd>
            </div>
          ) : null)}
        </dl>
        <button
          id={id ? `${id}-details-trigger` : undefined}
          type="button"
          className="tcrn-operation-feedback__details-trigger"
          aria-expanded={isExpanded}
          aria-controls={detailsId}
          onClick={toggleDetails}
          data-operation-details-trigger="true"
        >
          {detailsLabel}
        </button>
      </div>
      <DisclosurePanel
        id={detailsId}
        title={detailTitle}
        expanded={isExpanded}
        className="tcrn-operation-feedback__details"
        data-operation-details="true"
      >
        <div className="tcrn-operation-feedback__details-body">{details}</div>
      </DisclosurePanel>
    </section>
  );
}

export interface StateViewProps {
  state: CopyStateInput;
  title?: string;
  action?: ReactNode;
  locale?: TcrnLocale | string;
}

export function StateView({ state, title, action, locale }: StateViewProps) {
  const presentation = presentCopyState(state, useInheritedLocale(locale));
  const heading = sanitizeCopyStateLabel(title, presentation.label);
  return (
    <section className={cx("tcrn-state-view", `tcrn-state-view--${presentation.tone}`)} data-state={presentation.state}>
      <Heading level={3}>{heading}</Heading>
      <Text>{presentation.description}</Text>
      {action}
    </section>
  );
}

export interface InlineAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: Tone;
  /** A short visible title above the message, in the alert's tone. Inline content: it renders in a p. */
  title?: ReactNode;
  /** One or two actions about this message, such as Button size="sm" or LinkButton. */
  actions?: ReactNode;
}

const hasContent = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== "";

/**
 * A message in the page flow about the task at hand. With `title` or `actions` the box holds the
 * title and message on the left and the actions on the right, and the actions move under the
 * message when it would be narrower than 240px, as in InlineConfirmBar (TCRN-DS-STORY-197).
 * Without either it renders exactly as before. Everything is inside the one live region.
 */
export function InlineAlert({ tone = "neutral", title, actions, className, children, ...props }: InlineAlertProps) {
  const withTitle = hasContent(title);
  const withActions = hasContent(actions);
  const structured = withTitle || withActions;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-tone={tone}
      {...props}
      className={cx("tcrn-inline-alert", `tcrn-inline-alert--${tone}`, structured && "tcrn-inline-alert--structured", className)}
    >
      {structured ? (
        <>
          <div className="tcrn-inline-alert__content">
            {withTitle ? <p className="tcrn-inline-alert__title">{title}</p> : null}
            <div className="tcrn-inline-alert__body">{children}</div>
          </div>
          {withActions ? <div className="tcrn-inline-alert__actions">{actions}</div> : null}
        </>
      ) : children}
    </div>
  );
}

export function LiveRegion({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-live="polite" {...props} className={cx("tcrn-live-region", className)} />;
}

/**
 * A transient message that arrives without the reader asking.
 *
 * The politeness level is the whole design, and it is not a style choice.
 * `polite` waits for the screen reader to finish its current sentence; `assertive`
 * interrupts. A product that makes every toast assertive has made none of them
 * urgent, so the tone chooses the level: only `danger` interrupts.
 *
 * Toast does not own dismissal timing. A component that auto-dismisses on a timer
 * takes the message away from readers who need longer, and the timing that suits
 * one product is wrong for the next — the consumer owns it and passes `onDismiss`.
 */
export type ToastTone = "neutral" | "positive" | "warning" | "danger";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  tone?: ToastTone;
  /** Rendered as the dismiss control's accessible name. Omit for a toast that stays. */
  dismissLabel?: string;
  onDismiss?: () => void;
}

export function Toast({ tone = "neutral", dismissLabel, onDismiss, className, children, ...props }: ToastProps) {
  const urgent = tone === "danger";
  return (
    <div
      {...props}
      className={cx("tcrn-toast", `tcrn-toast--${tone}`, className)}
      data-toast="true"
      data-toast-tone={tone}
      role={urgent ? "alert" : "status"}
      aria-live={urgent ? "assertive" : "polite"}
    >
      <span className="tcrn-toast__message">{children}</span>
      {onDismiss && dismissLabel ? (
        <button type="button" className="tcrn-toast__dismiss" onClick={onDismiss} aria-label={dismissLabel}>
          <Icon name="x" />
        </button>
      ) : null}
    </div>
  );
}

/** The Avatar size a circular skeleton stands in for: 28, 32 or 40 px, as Avatar sm, md and lg. */
export type SkeletonSize = "sm" | "md" | "lg";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** "rectangular" (default) fills its parent, "text" is one body line, "circular" stands in for an Avatar. */
  variant?: "text" | "rectangular" | "circular";
  lines?: number;
  /** Circular only: the Avatar size it stands in for (default md). */
  size?: SkeletonSize;
  /** What is loading, announced once and politely after mount. Give one label per loading region. */
  label?: string;
}

// Written into the status this long after it mounts: a status region that arrives with its
// text is not announced by every screen reader, so the region is in the page first.
const skeletonLabelDelayMs = 100;

function SkeletonStatus({ label }: { label: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setText(label), skeletonLabelDelayMs);
    return () => clearTimeout(timer);
  }, [label]);
  return <span className="tcrn-sr-only" role="status" aria-live="polite" data-skeleton-status="">{text}</span>;
}

/**
 * Holds the place of content whose shape is known while its data is on the way, so the
 * page does not move when the content replaces it (TCRN-DS-STORY-196). The shapes are
 * hidden from assistive technology and never focusable; `label` adds the one polite
 * "loading" announcement of a region. The loading region itself carries aria-busy, set by
 * the product, and the skeleton leaves with its content's arrival. The only motion is a
 * slow opacity breath (no travelling highlight), and none under reduced motion.
 */
export function Skeleton({ variant = "rectangular", lines = 1, size = "md", label, className, ...props }: SkeletonProps) {
  const lineCount = Math.max(1, Math.floor(lines));
  const shape = cx("tcrn-skeleton", `tcrn-skeleton--${variant}`, variant === "circular" && `tcrn-skeleton--${size}`);
  const status = label?.trim() ? <SkeletonStatus label={label} /> : null;
  if (lineCount === 1) {
    return (
      <>
        <div
          {...props}
          aria-hidden="true"
          className={cx(shape, className)}
          data-skeleton-variant={variant}
        />
        {status}
      </>
    );
  }

  return (
    <>
      <div
        {...props}
        aria-hidden="true"
        className={cx("tcrn-skeleton-group", className)}
        data-skeleton-lines={lineCount}
        data-skeleton-variant={variant}
      >
        {Array.from({ length: lineCount }, (_, index) => (
          <span key={index} className={shape} />
        ))}
      </div>
      {status}
    </>
  );
}

export interface EnvironmentBannerProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  state?: CopyStateInput;
  locale?: TcrnLocale | string;
  tone?: Tone;
}

export function EnvironmentBanner({ label, state = { state: "local_only" }, locale, tone, className, ...props }: EnvironmentBannerProps) {
  const presentation = presentCopyState(state, useInheritedLocale(locale));
  const resolvedTone = tone ?? presentation.tone;
  return (
    <div
      role="status"
      {...props}
      className={cx("tcrn-environment-banner", `tcrn-environment-banner--${resolvedTone}`, className)}
      data-state={presentation.state}
      data-tone={resolvedTone}
    >
      <strong>{label}</strong>
      <span>{presentation.label}</span>
    </div>
  );
}

export function StatusSummaryPanel({ state }: { state: CopyStatePresentation }) {
  // No locale prop: the name that replaces an empty or unsafe label speaks the shell's language,
  // like the badge below (TCRN-DS-STORY-193).
  const safeLabel = sanitizeCopyStateLabel(state.label, presentCopyState({ state: state.state }, useInheritedLocale(undefined)).label);
  return (
    <Surface className="tcrn-status-summary-panel" data-state={state.state}>
      <Heading level={3}>{safeLabel}</Heading>
      <Text>{state.description}</Text>
      <StatusBadge state={{ state: state.state }} />
    </Surface>
  );
}

export function ReadbackPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Surface className="tcrn-readback-panel">
      <Heading level={3}>{title}</Heading>
      {children}
    </Surface>
  );
}

type StateSurfaceTone = Tone;

export interface StateSurfaceProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  tone?: StateSurfaceTone;
  headingLevel?: 2 | 3 | 4;
}

export function StateSurface({
  title,
  description,
  icon,
  action,
  tone = "neutral",
  headingLevel = 3,
  className,
  children,
  ...props
}: StateSurfaceProps) {
  return (
    <section {...props} className={cx("tcrn-state-surface", `tcrn-state-surface--${tone}`, className)} data-tone={tone}>
      {icon ? <div className="tcrn-state-surface__icon" aria-hidden="true">{icon}</div> : null}
      <Heading level={headingLevel} className="tcrn-state-surface__title">{title}</Heading>
      {description ? <Text className="tcrn-state-surface__description">{description}</Text> : null}
      {children}
      {action ? <div className="tcrn-state-surface__action">{action}</div> : null}
    </section>
  );
}

export type EmptyStateProps = Omit<StateSurfaceProps, "tone"> & {
  tone?: Tone;
};

export function EmptyState({ tone = "neutral", ...props }: EmptyStateProps) {
  return <StateSurface {...props} tone={tone} data-state-surface-kind="empty" />;
}

export type ErrorStateProps = Omit<StateSurfaceProps, "tone"> & {
  tone?: Tone;
};

export function ErrorState({ tone = "danger", ...props }: ErrorStateProps) {
  return <StateSurface {...props} tone={tone} data-state-surface-kind="error" />;
}
