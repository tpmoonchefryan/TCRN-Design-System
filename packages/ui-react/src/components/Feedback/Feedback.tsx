import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject
} from "react";
import { createPortal } from "react-dom";
import { tcrnAllThemeModes } from "@tcrn/ui-tokens";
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
 * A Toast on its own never closes itself and does not position itself: the product
 * places it and removes it from `onDismiss`. Timing lives in ToastRegion and
 * useToastQueue (TCRN-DS-STORY-198), which keep it away from readers who need longer:
 * a floor of 5 seconds, danger never by itself, and a pause while the pointer or the
 * focus is in the region or the page is hidden.
 */
export type ToastTone = "neutral" | "positive" | "warning" | "danger";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  tone?: ToastTone;
  /** Rendered as the dismiss control's accessible name. Omit for a toast that stays. */
  dismissLabel?: string;
  onDismiss?: () => void;
}

// Inside ToastRegion a toast is not a live region of its own (the region announces it), and its
// dismiss control is described by the message.
const toastRegionContext = createContext(false);

export function Toast({ tone = "neutral", dismissLabel, onDismiss, className, children, ...props }: ToastProps) {
  const urgent = tone === "danger";
  const inRegion = useContext(toastRegionContext);
  const messageId = useId();
  return (
    <div
      {...props}
      className={cx("tcrn-toast", `tcrn-toast--${tone}`, className)}
      data-toast="true"
      data-toast-tone={tone}
      role={inRegion ? undefined : urgent ? "alert" : "status"}
      aria-live={inRegion ? undefined : urgent ? "assertive" : "polite"}
    >
      <span className="tcrn-toast__message" id={inRegion ? messageId : undefined}>{children}</span>
      {onDismiss && dismissLabel ? (
        <button type="button" className="tcrn-toast__dismiss" onClick={onDismiss} aria-label={dismissLabel} aria-describedby={inRegion ? messageId : undefined}>
          <Icon name="x" />
        </button>
      ) : null}
    </div>
  );
}

export interface ToastOptions {
  /** Showing an id that is already shown or waiting updates that toast in place and restarts its time. */
  id?: string;
  tone?: ToastTone;
  /** One short message. */
  message: string;
  /** Milliseconds a neutral, positive or warning toast stays: 6000, 6000 and 10000 by default, at least 5000. danger stays until dismissed. */
  duration?: number;
}

/** The queue that useToastQueue returns and ToastRegion shows. */
export interface ToastQueue {
  /** Shows a toast, or queues it while `max` others are shown; returns its id. */
  show(options: ToastOptions): string;
  /** Closes a shown toast, or drops a waiting one. */
  dismiss(id: string): void;
  /** Closes every toast and drops the waiting ones. */
  clear(): void;
}

export interface UseToastQueueOptions {
  /** How many neutral, positive and warning toasts are shown at once (default 3); danger is not counted. */
  max?: number;
}

type ToastStatus = "shown" | "leaving";

interface ToastEntry {
  readonly id: string;
  readonly tone: ToastTone;
  readonly message: string;
  readonly status: ToastStatus;
  /** Counts the updates of one id: a new revision is announced again. */
  readonly revision: number;
}

interface ToastTiming {
  /** null: danger, which stays until dismissed. */
  duration: number | null;
  remaining: number | null;
  started: number | null;
  timer: ReturnType<typeof setTimeout> | undefined;
}

const toastDurations: Record<Exclude<ToastTone, "danger">, number> = { neutral: 6000, positive: 6000, warning: 10000 };
const toastMinimumMs = 5000;
const toastMaximumMs = 2_147_483_647;
// A closed toast stays in the list this long, hidden from assistive technology, while it fades
// (motion.duration.fill, 120ms, with room for the frame it starts in).
const toastLeavingMs = 240;
const noToasts: readonly ToastEntry[] = Object.freeze([]);

type ToastPause = "pointer" | "focus" | "hidden" | "detached";

class ToastStore {
  readonly queue: ToastQueue;
  private max = 3;
  private shown: ToastEntry[] = [];
  private waiting: ToastEntry[] = [];
  private snapshot: readonly ToastEntry[] = noToasts;
  private readonly timing = new Map<string, ToastTiming>();
  private readonly leavingTimers = new Map<string, ReturnType<typeof setTimeout>>();
  // Detached until the component that owns the queue has mounted.
  private readonly pauses = new Set<ToastPause>(["detached"]);
  private readonly listeners = new Set<() => void>();
  private count = 0;

  constructor(private readonly prefix: string) {
    this.queue = Object.freeze({
      show: (options: ToastOptions) => this.show(options),
      dismiss: (id: string) => this.dismiss(id),
      clear: () => this.clear()
    });
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  getSnapshot = () => this.snapshot;

  setMax(max: number) {
    const next = Math.max(1, Math.floor(Number.isFinite(max) ? max : 3));
    if (next === this.max) return;
    this.max = next;
    this.promote();
    this.emit();
  }

  show(options: ToastOptions): string {
    const id = options.id ?? `${this.prefix}-${++this.count}`;
    const tone = options.tone ?? "neutral";
    const requested = typeof options.duration === "number" && Number.isFinite(options.duration) ? options.duration : undefined;
    const duration = tone === "danger" ? null : Math.min(toastMaximumMs, Math.max(toastMinimumMs, requested ?? toastDurations[tone]));
    const shownIndex = this.shown.findIndex((entry) => entry.id === id);
    const waitingIndex = this.waiting.findIndex((entry) => entry.id === id);
    if (shownIndex >= 0) {
      // In place: the same position, new text, the full time again; a closing toast comes back.
      const entry = this.shown[shownIndex] as ToastEntry;
      this.clearLeaving(id);
      this.stopTimer(id);
      this.shown = this.shown.map((item, index) => index === shownIndex ? { id, tone, message: options.message, status: "shown", revision: entry.revision + 1 } : item);
      this.timing.set(id, { duration, remaining: duration, started: null, timer: undefined });
      this.startTimer(id);
    } else if (waitingIndex >= 0) {
      const entry = this.waiting[waitingIndex] as ToastEntry;
      this.waiting = this.waiting.map((item, index) => index === waitingIndex ? { ...entry, tone, message: options.message, revision: entry.revision + 1 } : item);
      this.timing.set(id, { duration, remaining: duration, started: null, timer: undefined });
    } else {
      this.waiting.push({ id, tone, message: options.message, status: "shown", revision: 0 });
      this.timing.set(id, { duration, remaining: duration, started: null, timer: undefined });
    }
    this.promote();
    this.emit();
    return id;
  }

  dismiss(id: string) {
    if (this.waiting.some((entry) => entry.id === id)) {
      this.waiting = this.waiting.filter((entry) => entry.id !== id);
      this.timing.delete(id);
      this.emit();
      return;
    }
    if (this.leave(id)) {
      this.promote();
      this.emit();
    }
  }

  clear() {
    this.waiting = [];
    let changed = false;
    for (const entry of this.shown) changed = this.leave(entry.id) || changed;
    if (changed) this.emit();
  }

  pause(reason: ToastPause) {
    if (this.pauses.has(reason)) return;
    const running = this.pauses.size === 0;
    this.pauses.add(reason);
    if (!running) return;
    const now = Date.now();
    for (const [id, timing] of this.timing) {
      if (timing.timer === undefined) continue;
      this.stopTimer(id);
      timing.remaining = Math.max(0, (timing.remaining ?? 0) - (now - (timing.started ?? now)));
      timing.started = null;
    }
  }

  resume(reason: ToastPause) {
    if (!this.pauses.delete(reason) || this.pauses.size > 0) return;
    for (const entry of this.shown) if (entry.status === "shown") this.startTimer(entry.id);
  }

  isPaused(reason: ToastPause) {
    return this.pauses.has(reason);
  }

  /** The owner unmounted: stop every timer until it mounts again. */
  detach() {
    this.pause("detached");
    for (const [id, timer] of this.leavingTimers) {
      clearTimeout(timer);
      this.leavingTimers.delete(id);
      this.shown = this.shown.filter((entry) => entry.id !== id);
      this.timing.delete(id);
    }
    this.emit();
  }

  attach() {
    this.resume("detached");
  }

  // Shows waiting toasts while fewer than `max` neutral, positive and warning toasts are shown; a
  // danger toast never waits. A closing toast no longer counts.
  private promote() {
    let room = this.max - this.shown.filter((entry) => entry.status === "shown" && entry.tone !== "danger").length;
    const still: ToastEntry[] = [];
    for (const entry of this.waiting) {
      if (entry.tone !== "danger" && room <= 0) {
        still.push(entry);
        continue;
      }
      if (entry.tone !== "danger") room -= 1;
      this.shown.push(entry);
      this.startTimer(entry.id);
    }
    this.waiting = still;
  }

  private leave(id: string) {
    const index = this.shown.findIndex((entry) => entry.id === id && entry.status === "shown");
    if (index < 0) return false;
    this.stopTimer(id);
    this.shown = this.shown.map((entry, at) => at === index ? { ...entry, status: "leaving" } : entry);
    this.leavingTimers.set(id, setTimeout(() => this.remove(id), toastLeavingMs));
    return true;
  }

  private remove(id: string) {
    this.leavingTimers.delete(id);
    this.shown = this.shown.filter((entry) => entry.id !== id);
    this.timing.delete(id);
    this.emit();
  }

  private clearLeaving(id: string) {
    const timer = this.leavingTimers.get(id);
    if (timer === undefined) return;
    clearTimeout(timer);
    this.leavingTimers.delete(id);
  }

  private startTimer(id: string) {
    const timing = this.timing.get(id);
    if (!timing || timing.duration === null || timing.timer !== undefined || this.pauses.size > 0) return;
    timing.started = Date.now();
    timing.timer = setTimeout(() => {
      timing.timer = undefined;
      if (this.leave(id)) {
        this.promote();
        this.emit();
      }
    }, timing.remaining ?? timing.duration);
  }

  private stopTimer(id: string) {
    const timing = this.timing.get(id);
    if (timing?.timer === undefined) return;
    clearTimeout(timing.timer);
    timing.timer = undefined;
  }

  private emit() {
    this.snapshot = this.shown.length ? Object.freeze([...this.shown]) : noToasts;
    for (const listener of [...this.listeners]) listener();
  }
}

const toastStores = new WeakMap<ToastQueue, ToastStore>();

/**
 * The queue a ToastRegion shows (TCRN-DS-STORY-198). `show` returns the toast's id; showing the same
 * id again updates that toast in place and restarts its time, so a repeated error does not pile up.
 * Up to `max` neutral, positive and warning toasts are shown at once and the rest wait in order; a
 * danger toast is shown at once and stays until dismissed. Time runs only while a toast is shown.
 */
export function useToastQueue({ max = 3 }: UseToastQueueOptions = {}): ToastQueue {
  const prefix = useId();
  const [store] = useState(() => {
    const created = new ToastStore(`tcrn-toast${prefix.replace(/[^\w-]/g, "")}`);
    toastStores.set(created.queue, created);
    return created;
  });
  useEffect(() => store.setMax(max), [store, max]);
  useEffect(() => {
    store.attach();
    return () => store.detach();
  }, [store]);
  return store.queue;
}

export interface ToastRegionProps {
  /** The queue that useToastQueue returns. */
  queue: ToastQueue;
  /** Names the region; the region adds its shortcut, as in "Notifications (F8)". */
  label: string;
  /** The accessible name of every toast's dismiss button. */
  dismissLabel: string;
  className?: string;
}

// Runs before the browser paints; the server runs no effects.
const useBrowserLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

// The DS root and theme of the region's place in the page, which the region in document.body takes
// along, as the layers of Overlay.tsx do (TCRN-DS-STORY-200's usePortalScope, the same rule).
const toastThemeSelector = tcrnAllThemeModes.map((mode) => `[data-tcrn-theme="${mode}"]`).join(", ");

function useToastRegionScope(placeRef: RefObject<Element | null>, portalRoot: HTMLElement | null) {
  const [scope, setScope] = useState<{ root: boolean; theme: string | null }>({ root: false, theme: null });
  useBrowserLayoutEffect(() => {
    const place = placeRef.current;
    if (!place || !portalRoot) return undefined;
    const update = () => {
      const root = place.closest("[data-tcrn-root]");
      const themed = place.closest(toastThemeSelector);
      const next = {
        root: root !== null && !root.contains(portalRoot),
        theme: themed !== null && !themed.contains(portalRoot) ? themed.getAttribute("data-tcrn-theme") : null
      };
      setScope((current) => (current.root === next.root && current.theme === next.theme ? current : next));
    };
    update();
    const Observer = place.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return undefined;
    const observer = new Observer(update);
    for (let ancestor: Element | null = place; ancestor; ancestor = ancestor.parentElement) {
      observer.observe(ancestor, { attributes: true, attributeFilter: ["data-tcrn-root", "data-tcrn-theme"] });
    }
    return () => observer.disconnect();
  }, [placeRef, portalRoot]);
  return scope;
}

// A message reaches its live region this long after its toast is shown and is cleared this long
// after that: the region is in the page before the text, and a cleared region is not read twice in
// browse mode. Messages that arrive together are written one after another.
const toastAnnounceDelayMs = 100;
const toastAnnounceHoldMs = 1000;

function useToastAnnouncer() {
  const [text, setText] = useState("");
  const pending = useRef<string[]>([]);
  const busy = useRef(false);
  const mounted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pump = useCallback(function next() {
    if (busy.current || !mounted.current) return;
    const message = pending.current.shift();
    if (message === undefined) return;
    busy.current = true;
    timer.current = setTimeout(() => {
      setText(message);
      timer.current = setTimeout(() => {
        setText("");
        busy.current = false;
        next();
      }, toastAnnounceHoldMs);
    }, toastAnnounceDelayMs);
  }, []);
  useEffect(() => {
    mounted.current = true;
    pump();
    return () => {
      mounted.current = false;
      busy.current = false;
      clearTimeout(timer.current);
    };
  }, [pump]);
  const announce = useCallback((message: string) => {
    pending.current.push(message);
    pump();
  }, [pump]);
  return [text, announce] as const;
}

// The focusable elements of the toasts that are not closing.
const toastFocusable = ["button:not([disabled])", "a[href]", "input:not([disabled])", "select:not([disabled])", "textarea:not([disabled])", "[tabindex]:not([tabindex='-1'])"]
  .map((selector) => `[data-toast-id]:not([data-toast-leaving]) ${selector}`)
  .join(", ");

/**
 * Where the toasts of a useToastQueue queue appear (TCRN-DS-STORY-198): the bottom-end corner of the
 * viewport, above Dialog and the drawers, oldest at the top and the newest nearest the corner. Put it
 * in the page once. It is portaled into document.body and carries `data-tcrn-toast-region`, which a
 * modal's inert background leaves out, and the DS root and theme of its place.
 *
 * Timing pauses while the pointer or the focus is in the region and while the page is hidden. F8 moves
 * focus to the newest toast's dismiss button; Escape dismisses the focused toast; focus then moves to
 * the next toast, or the one before, and to where it was before F8 when none is left. Each toast is
 * announced once when it is shown, danger assertively, through two live regions the region keeps;
 * closing is not announced.
 */
export function ToastRegion({ queue, label, dismissLabel, className }: ToastRegionProps) {
  const store = toastStores.get(queue);
  if (!store) throw new Error("ToastRegion takes the queue that useToastQueue returns");
  const toasts = useSyncExternalStore(store.subscribe, store.getSnapshot, () => noToasts);
  const placeRef = useRef<HTMLTemplateElement>(null);
  const regionRef = useRef<HTMLElement>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const scope = useToastRegionScope(placeRef, portalRoot);
  const [politeText, announcePolite] = useToastAnnouncer();
  const [assertiveText, announceAssertive] = useToastAnnouncer();
  const announced = useRef(new Map<string, number>());
  const focusedId = useRef<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const shownOrder = useRef<string[]>([]);
  const shown = toasts.filter((toast) => toast.status === "shown");

  useEffect(() => setPortalRoot(document.body), []);

  // Each toast once when it is shown, and again when showing its id updates it.
  useEffect(() => {
    for (const toast of toasts) {
      if (toast.status !== "shown" || announced.current.get(toast.id) === toast.revision) continue;
      announced.current.set(toast.id, toast.revision);
      (toast.tone === "danger" ? announceAssertive : announcePolite)(toast.message);
    }
    for (const id of [...announced.current.keys()]) if (!toasts.some((toast) => toast.id === id)) announced.current.delete(id);
  }, [toasts, announcePolite, announceAssertive]);

  const dismissButton = (id: string) => {
    const item = [...(regionRef.current?.querySelectorAll<HTMLElement>("[data-toast-id]") ?? [])].find((element) => element.getAttribute("data-toast-id") === id);
    return item?.querySelector<HTMLElement>(".tcrn-toast__dismiss") ?? null;
  };

  // When the focused toast closes, focus moves to the next shown toast, else the one before, else
  // back to where it was before F8. A pause that no toast holds any more is lifted.
  useBrowserLayoutEffect(() => {
    const ids = shown.map((toast) => toast.id);
    const focused = focusedId.current;
    if (focused !== null && !ids.includes(focused)) {
      const previous = shownOrder.current;
      const at = previous.indexOf(focused);
      const target = previous.slice(at + 1).find((id) => ids.includes(id)) ?? previous.slice(0, Math.max(at, 0)).reverse().find((id) => ids.includes(id));
      focusedId.current = null;
      const next = target === undefined ? null : dismissButton(target);
      if (next) next.focus();
      else {
        const back = returnFocus.current;
        returnFocus.current = null;
        if (back?.isConnected) back.focus();
      }
    }
    shownOrder.current = ids;
    const region = regionRef.current;
    // A closing toast leaves the Tab order once focus has moved on (inert is set here, not in the
    // markup, so the attribute means the same in React 18 and 19).
    for (const item of region?.querySelectorAll("[data-toast-id]") ?? []) item.toggleAttribute("inert", item.hasAttribute("data-toast-leaving"));
    if (!region || !region.contains(document.activeElement)) store.resume("focus");
    if (ids.length === 0) store.resume("pointer");
  }, [toasts]);

  useEffect(() => {
    const visibility = () => (document.visibilityState === "hidden" ? store.pause("hidden") : store.resume("hidden"));
    visibility();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "F8" || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const region = regionRef.current;
      const buttons = [...(region?.querySelectorAll<HTMLElement>("[data-toast-id]:not([data-toast-leaving]) .tcrn-toast__dismiss") ?? [])];
      const newest = buttons[buttons.length - 1];
      if (!region || !newest) return;
      event.preventDefault();
      const active = document.activeElement;
      if (!region.contains(active)) returnFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
      newest.focus();
    };
    // A toast removed under the pointer sends no leave event; any move outside the region ends the pause.
    const onPointerMove = (event: PointerEvent) => {
      if (store.isPaused("pointer") && !(event.target instanceof Node && regionRef.current?.contains(event.target))) store.resume("pointer");
    };
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointermove", onPointerMove);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointermove", onPointerMove);
      store.resume("hidden");
      store.resume("pointer");
      store.resume("focus");
    };
  }, [store]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    const region = regionRef.current;
    if (!region) return;
    const item = (event.target as Element).closest?.("[data-toast-id]");
    if (event.key === "Escape" && item && !item.hasAttribute("data-toast-leaving")) {
      event.preventDefault();
      event.stopPropagation();
      store.dismiss(item.getAttribute("data-toast-id") ?? "");
      return;
    }
    // Tab moves between the toasts here, so a modal's own Tab containment does not pull focus out
    // of the region; from the first or last toast it goes on as the page's order does.
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
    const focusable = [...region.querySelectorAll<HTMLElement>(toastFocusable)];
    const at = focusable.indexOf(document.activeElement as HTMLElement);
    const next = at < 0 ? undefined : focusable[at + (event.shiftKey ? -1 : 1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  const region = (
    <section
      ref={regionRef}
      className={cx("tcrn-toast-region", className)}
      aria-label={shown.length ? `${label} (F8)` : undefined}
      data-tcrn-toast-region=""
      data-tcrn-root={scope.root ? "" : undefined}
      data-tcrn-theme={scope.theme ?? undefined}
      onPointerEnter={() => store.pause("pointer")}
      onPointerLeave={() => store.resume("pointer")}
      onFocus={(event) => {
        focusedId.current = (event.target as Element).closest?.("[data-toast-id]")?.getAttribute("data-toast-id") ?? null;
        store.pause("focus");
      }}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && regionRef.current?.contains(event.relatedTarget)) return;
        focusedId.current = null;
        returnFocus.current = null;
        store.resume("focus");
      }}
      onKeyDown={onKeyDown}
    >
      {toasts.length ? (
        <toastRegionContext.Provider value={true}>
          <ol className="tcrn-toast-region__list">
            {toasts.map((toast) => {
              const leaving = toast.status === "leaving";
              return (
                <li
                  key={toast.id}
                  className="tcrn-toast-region__item"
                  data-toast-id={toast.id}
                  data-toast-leaving={leaving ? "true" : undefined}
                  aria-hidden={leaving ? true : undefined}
                >
                  <Toast tone={toast.tone} dismissLabel={dismissLabel} onDismiss={() => store.dismiss(toast.id)}>{toast.message}</Toast>
                </li>
              );
            })}
          </ol>
        </toastRegionContext.Provider>
      ) : null}
      <div className="tcrn-sr-only" role="status" aria-live="polite" aria-atomic="true" data-toast-announcer="polite">{politeText}</div>
      <div className="tcrn-sr-only" role="alert" aria-live="assertive" aria-atomic="true" data-toast-announcer="assertive">{assertiveText}</div>
    </section>
  );

  // A template is allowed wherever the region may be put, takes no box and is not exposed.
  return (
    <>
      <template ref={placeRef} data-toast-region-place="" />
      {portalRoot ? createPortal(region, portalRoot) : null}
    </>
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
