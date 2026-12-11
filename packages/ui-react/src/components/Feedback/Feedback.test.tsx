import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, EmptyState, EnvironmentBanner, ErrorState, InlineAlert, OperationFeedback, presentOperationFeedbackPhase, Skeleton, StateSurface, StatusBadge, StatusDot, StateView, StatusSummaryPanel, Toast, ToastRegion, useToastQueue } from "./Feedback.js";
import { Icon } from "../Icon/index.js";
import { feedbackCss } from "../../styles/feedback.css.js";
import { presentCopyState } from "@tcrn/ui-copy-state";

test("stateful components fail closed without product acceptance claims", () => {
  const badge = renderToStaticMarkup(<StatusBadge state={{ state: "future_live" }} />);
  assert.match(badge, /data-state="unknown"/);

  const panel = renderToStaticMarkup(<StatusSummaryPanel state={presentCopyState({ state: "proof_required" }, "en")} />);
  assert.match(panel, /Proof required/);
  assert.doesNotMatch(panel.toLowerCase(), /product accepted|final mvp accepted|release ready/);
});

test("badges keep a single-line label and expose the full text", () => {
  const badge = renderToStaticMarkup(<Badge>pending acceptance</Badge>);
  assert.match(badge, /class="tcrn-badge tcrn-badge--neutral"/);
  assert.match(badge, /class="tcrn-badge__label">pending acceptance<\/span>/);
  assert.match(badge, /title="pending acceptance"/);
  assert.match(badge, /aria-label="pending acceptance"/);

  const wrapped = renderToStaticMarkup(<Badge className="tcrn-badge--wrap">free-form label</Badge>);
  assert.match(wrapped, /tcrn-badge--wrap/);
});

test("state labels reject caller-provided forbidden positive claims", () => {
  const badge = renderToStaticMarkup(<StatusBadge locale="en" state={{ state: "future_live", label: "Release ready" }} />);
  assert.match(badge, /data-state="unknown"/);
  assert.match(badge, />Unknown</);
  assert.doesNotMatch(badge.toLowerCase(), /release ready/);

  const childOverride = renderToStaticMarkup(
    <StatusBadge locale="en" state={{ state: "local_only" }}>
      Release ready
    </StatusBadge>
  );
  assert.match(childOverride, />Local proof only</);
  assert.doesNotMatch(childOverride.toLowerCase(), /release ready/);

  const stateView = renderToStaticMarkup(<StateView locale="en" state={{ state: "future_live", label: "Product accepted" }} />);
  assert.match(stateView, /Unknown/);
  assert.doesNotMatch(stateView.toLowerCase(), /product accepted/);

  const titleOverride = renderToStaticMarkup(<StateView locale="en" state={{ state: "local_only" }} title="Release ready" />);
  assert.match(titleOverride, /Local proof only/);
  assert.doesNotMatch(titleOverride.toLowerCase(), /release ready/);
});

test("state components can render localized copy-state labels", () => {
  const badge = renderToStaticMarkup(<StatusBadge state={{ state: "not_claimed" }} locale="zh-CN" />);
  assert.match(badge, /未声明/);
  assert.doesNotMatch(badge, />not_claimed</);

  const stateView = renderToStaticMarkup(<StateView state={{ state: "blocked" }} locale="ja" />);
  assert.match(stateView, /ブロック中/);
  assert.doesNotMatch(stateView, />blocked</);

  const banner = renderToStaticMarkup(<EnvironmentBanner label="只读预览" state={{ state: "local_only" }} locale="zh-CN" />);
  assert.match(banner, /仅本地证明/);
  assert.doesNotMatch(banner, /Local proof only/);
});

test("state components reject raw enum label leakage", () => {
  const badge = renderToStaticMarkup(<StatusBadge locale="en" state={{ state: "external_proof_needed", label: "external_proof_required" }} />);
  assert.match(badge, />External proof needed</);
  assert.doesNotMatch(badge, /external_proof_required/);
});

test("STORY-116 keeps short operation status separate from full identity and receipt details", () => {
  const html = renderToStaticMarkup(
    <OperationFeedback
      locale="en"
      phase="success"
      identity={{
        operation: "Rebuild local index",
        operationId: "operation-2026-09-13-very-long-identity-9f4d1c2b7a6e",
        actor: "Synthetic operator",
        actorId: "actor-very-long-identity-0c2e8a9d7b6f",
        occurredAt: "2026-09-13T12:34:56.789Z"
      }}
      identityLabels={{ operation: "Operation", operationId: "Operation id", actor: "Actor", actorId: "Actor id", occurredAt: "Occurred at" }}
      detailTitle="Full receipt"
      detailsLabel="View full receipt"
      details={<p>reason-code-with-a-long-machine-suffix-2026-09-13; the complete receipt remains readable and wraps inside the panel.</p>}
      expanded
    />
  );
  assert.match(html, /data-operation-feedback="true"/);
  assert.match(html, /data-operation-phase="success"/);
  assert.match(html, /data-operation-short-status="true"/);
  assert.match(html, />Completed</);
  assert.match(html, /data-operation-identity-field="operation-id"/);
  assert.match(html, /operation-2026-09-13-very-long-identity-9f4d1c2b7a6e/);
  assert.match(html, /data-operation-details="true"/);
  assert.match(html, /reason-code-with-a-long-machine-suffix-2026-09-13/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-controls="tcrn-operation-details-/);
  assert.doesNotMatch(html, /data-operation-short-status="true"[^>]*>[^<]*reason-code/);
});

test("STORY-116 gives each operation phase its own five-locale short status", () => {
  assert.equal(presentOperationFeedbackPhase("idle", "zh-CN").label, "未开始");
  assert.equal(presentOperationFeedbackPhase("loading", "en").label, "In progress");
  assert.equal(presentOperationFeedbackPhase("success", "ja").label, "完了");
  assert.equal(presentOperationFeedbackPhase("error", "ko").label, "실패");
  assert.equal(presentOperationFeedbackPhase("error", "fr").label, "Échec");
});

test("STORY-116 rejects a contradictory optional operation state", () => {
  const html = renderToStaticMarkup(
    <OperationFeedback
      locale="en"
      phase="success"
      state="loading"
      identity={{ operation: "Check fixture", actor: "Synthetic operator" }}
      identityLabels={{ operation: "Operation", actor: "Actor" }}
      detailTitle="Receipt details"
      detailsLabel="Details"
      details="The operation details remain available."
    />
  );
  assert.match(html, /data-operation-valid="false"/);
  assert.match(html, /data-operation-validation="state-phase-mismatch"/);
  assert.match(html, /data-operation-state="invalid"/);
  assert.match(html, />Unknown</);
  assert.doesNotMatch(html, />In progress</);
});

test("STORY-116 renders every operation phase through the same compact status contract", () => {
  for (const phase of ["idle", "loading", "success", "error"] as const) {
    const html = renderToStaticMarkup(
      <OperationFeedback
        phase={phase}
        identity={{ operation: "Check fixture", actor: "Synthetic operator" }}
        identityLabels={{ operation: "Operation", actor: "Actor" }}
        detailTitle="Receipt details"
        detailsLabel="Details"
        details="Neutral operation details."
      />
    );
    assert.match(html, new RegExp(`data-operation-phase="${phase}"`));
    assert.match(html, /data-operation-short-status="true"/);
    assert.match(html, /data-operation-geometry="responsive-safe"/);
  }
});

test("skeleton remains decorative and supports bounded variants", () => {
  const text = renderToStaticMarkup(<Skeleton variant="text" className="fixture-skeleton" />);
  assert.match(text, /aria-hidden="true"/);
  assert.match(text, /data-skeleton-variant="text"/);
  assert.match(text, /class="tcrn-skeleton tcrn-skeleton--text fixture-skeleton"/);

  const lines = renderToStaticMarkup(<Skeleton variant="rectangular" lines={3} />);
  assert.match(lines, /class="tcrn-skeleton-group"/);
  assert.match(lines, /data-skeleton-lines="3"/);
  assert.equal((lines.match(/class="tcrn-skeleton tcrn-skeleton--rectangular"/g) ?? []).length, 3);
});

// TCRN-DS-STORY-198: a Toast on its own keeps its live region and markup; ToastRegion renders only its
// place on the server and takes only a useToastQueue queue; every tone lies on the opaque panel.
test("STORY-198 a Toast on its own keeps its live region and markup", () => {
  assert.equal(renderToStaticMarkup(<Toast tone="positive" dismissLabel="Dismiss" onDismiss={() => {}}>Saved</Toast>),
    '<div class="tcrn-toast tcrn-toast--positive" data-toast="true" data-toast-tone="positive" role="status" aria-live="polite">'
    + '<span class="tcrn-toast__message">Saved</span><button type="button" class="tcrn-toast__dismiss" aria-label="Dismiss">'
    + renderToStaticMarkup(<Icon name="x" />) + "</button></div>");
});

test("STORY-198 ToastRegion renders only its place on the server and takes only the queue of useToastQueue", () => {
  function Page() {
    const toasts = useToastQueue();
    return <main><ToastRegion queue={toasts} label="Notifications" dismissLabel="Dismiss notification" /></main>;
  }
  assert.equal(renderToStaticMarkup(<Page />), '<main><template data-toast-region-place=""></template></main>');
  const foreign = { show: () => "x", dismiss: () => undefined, clear: () => undefined };
  assert.throws(() => renderToStaticMarkup(<ToastRegion queue={foreign} label="Notifications" dismissLabel="Dismiss" />), /ToastRegion takes the queue that useToastQueue returns/);
});

test("STORY-198 every toast lies on the opaque panel and the region sits above Dialog in the bottom-end corner", () => {
  const block = (selector: string) => {
    const start = feedbackCss.indexOf(`\n${selector} {`);
    assert.ok(start >= 0, `${selector} rule`);
    return feedbackCss.slice(start, feedbackCss.indexOf("}", start));
  };
  assert.match(block(".tcrn-toast"), /--tcrn-color-surface: var\(--tcrn-color-panel\);/);
  assert.match(block(".tcrn-toast"), /background-color: var\(--tcrn-color-panel\);\n  background-image: linear-gradient\(var\(--tcrn-pair-fill\), var\(--tcrn-pair-fill\)\);/);
  assert.doesNotMatch(block(".tcrn-toast"), /background-color: var\(--tcrn-pair-fill\)/);
  const region = block(".tcrn-toast-region");
  for (const declaration of ["position: fixed;", "inset-block-end: var(--tcrn-space-4);", "inset-inline-end: var(--tcrn-space-4);", "z-index: 202;", "inline-size: min(440px, calc(100% - 2 * var(--tcrn-space-4)));", "background: none;", "pointer-events: none;"]) {
    assert.ok(region.includes(declaration), declaration);
  }
  assert.match(block(".tcrn-toast-region__item"), /pointer-events: auto;/);
  assert.match(block('.tcrn-toast-region__item[data-toast-leaving="true"]'), /opacity: 0;\n  visibility: hidden;\n  pointer-events: none;/);
  const motion = feedbackCss.slice(feedbackCss.indexOf("@media (prefers-reduced-motion: no-preference) {\n  .tcrn-toast-region__item"));
  assert.match(motion, /transition:\n      opacity var\(--tcrn-motion-duration-fill\) var\(--tcrn-motion-ease\),\n      visibility 0s linear var\(--tcrn-motion-duration-fill\);/);
  assert.match(motion, /@starting-style \{\n    \.tcrn-toast-region__item \{\n      opacity: 0;/);
  assert.doesNotMatch(feedbackCss.slice(0, feedbackCss.indexOf("@media (prefers-reduced-motion: no-preference) {\n  .tcrn-toast-region__item")), /\.tcrn-toast-region__item \{[^}]*transition/, "no transition outside the no-preference query");
});

// TCRN-DS-STORY-197: title and actions give InlineAlert a content column and an actions group in its
// one live region; an alert with neither renders the markup it always had.
test("STORY-197 an InlineAlert without title or actions renders exactly as before", () => {
  assert.equal(renderToStaticMarkup(<InlineAlert tone="warning">Two contracts expire this week.</InlineAlert>),
    '<div role="status" data-tone="warning" class="tcrn-inline-alert tcrn-inline-alert--warning">Two contracts expire this week.</div>');
  assert.equal(renderToStaticMarkup(<InlineAlert tone="danger" title="" actions={null}>Failed.</InlineAlert>),
    '<div role="alert" data-tone="danger" class="tcrn-inline-alert tcrn-inline-alert--danger">Failed.</div>');
  assert.equal(renderToStaticMarkup(<InlineAlert role="note"><span>A</span><span>B</span></InlineAlert>),
    '<div role="note" data-tone="neutral" class="tcrn-inline-alert tcrn-inline-alert--neutral"><span>A</span><span>B</span></div>');
});

test("STORY-197 an InlineAlert with a title or actions holds them in its one live region", () => {
  const both = renderToStaticMarkup(
    <InlineAlert tone="warning" title="Contracts expiring" actions={<button type="button">Renew contracts</button>}>Two contracts expire this week.</InlineAlert>
  );
  assert.equal(both, '<div role="status" data-tone="warning" class="tcrn-inline-alert tcrn-inline-alert--warning tcrn-inline-alert--structured">'
    + '<div class="tcrn-inline-alert__content"><p class="tcrn-inline-alert__title">Contracts expiring</p><div class="tcrn-inline-alert__body">Two contracts expire this week.</div></div>'
    + '<div class="tcrn-inline-alert__actions"><button type="button">Renew contracts</button></div></div>');
  assert.doesNotMatch(both, / title="/, "title is the visible title, not the tooltip attribute");
  assert.equal((both.match(/role="/g) ?? []).length, 1, "one live region");

  const titled = renderToStaticMarkup(<InlineAlert tone="danger" title="Payment failed">Check the card details.</InlineAlert>);
  assert.match(titled, /^<div role="alert" data-tone="danger" class="tcrn-inline-alert tcrn-inline-alert--danger tcrn-inline-alert--structured"><div class="tcrn-inline-alert__content"><p class="tcrn-inline-alert__title">Payment failed<\/p><div class="tcrn-inline-alert__body">Check the card details.<\/div><\/div><\/div>$/);
  const acting = renderToStaticMarkup(<InlineAlert actions={<a href="/downloads">View downloads</a>}>Export queued.</InlineAlert>);
  assert.equal(acting, '<div role="status" data-tone="neutral" class="tcrn-inline-alert tcrn-inline-alert--neutral tcrn-inline-alert--structured">'
    + '<div class="tcrn-inline-alert__content"><div class="tcrn-inline-alert__body">Export queued.</div></div>'
    + '<div class="tcrn-inline-alert__actions"><a href="/downloads">View downloads</a></div></div>');
  for (const tone of ["neutral", "positive", "warning", "danger", "accent"] as const) {
    assert.match(renderToStaticMarkup(<InlineAlert tone={tone} title="T">m</InlineAlert>), new RegExp(`role="${tone === "danger" ? "alert" : "status"}"[^>]*tcrn-inline-alert--${tone} tcrn-inline-alert--structured`));
  }
});

test("STORY-197 InlineAlert styles wrap the actions under the content below 240px, as InlineConfirmBar", () => {
  const block = (selector: string) => {
    const start = feedbackCss.indexOf(`\n${selector} {`);
    assert.ok(start >= 0, `${selector} rule`);
    return feedbackCss.slice(start, feedbackCss.indexOf("}", start));
  };
  assert.match(block(".tcrn-inline-alert"), /overflow-wrap: anywhere;/);
  assert.match(block(".tcrn-inline-alert--structured"), /flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  column-gap: var\(--tcrn-space-3\);\n  row-gap: var\(--tcrn-space-2\);/);
  assert.match(block(".tcrn-inline-alert__content"), /flex: 1 1 240px;/);
  assert.match(block(".tcrn-inline-alert__title"), /color: var\(--tcrn-pair-ink\);[\s\S]*font-weight: var\(--tcrn-type-weight-strong\);/);
  assert.match(block(".tcrn-inline-alert__actions"), /flex: 0 0 auto;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: var\(--tcrn-space-2\);/);
});

// TCRN-DS-STORY-196: the label is one polite status beside the hidden shapes. The server writes it
// empty, so the text arrives after mount and is announced; without a label there is no status at all.
test("STORY-196 skeleton label renders one empty polite status after the hidden shapes", () => {
  const labelled = renderToStaticMarkup(<Skeleton variant="text" lines={3} label="Loading customers…" />);
  assert.match(labelled, /^<div aria-hidden="true" class="tcrn-skeleton-group"[^>]*>(?:<span class="tcrn-skeleton tcrn-skeleton--text"><\/span>){3}<\/div><span class="tcrn-sr-only" role="status" aria-live="polite" data-skeleton-status=""><\/span>$/);
  assert.doesNotMatch(labelled, /Loading customers/, "the server writes the status empty");
  const single = renderToStaticMarkup(<Skeleton label="Loading the summary…" />);
  assert.equal((single.match(/role="status"/g) ?? []).length, 1);
  for (const quiet of [<Skeleton key="none" />, <Skeleton key="blank" label="  " />]) {
    assert.doesNotMatch(renderToStaticMarkup(quiet), /role="status"|tcrn-sr-only/);
  }
});

test("STORY-196 a circular skeleton takes the Avatar sizes, and only circular takes a size", () => {
  assert.match(renderToStaticMarkup(<Skeleton variant="circular" />), /class="tcrn-skeleton tcrn-skeleton--circular tcrn-skeleton--md"/);
  for (const size of ["sm", "md", "lg"] as const) {
    assert.match(renderToStaticMarkup(<Skeleton variant="circular" size={size} />), new RegExp(`class="tcrn-skeleton tcrn-skeleton--circular tcrn-skeleton--${size}"`));
  }
  assert.match(renderToStaticMarkup(<Skeleton variant="text" size="lg" />), /class="tcrn-skeleton tcrn-skeleton--text"/);
  assert.match(renderToStaticMarkup(<Skeleton size="sm" />), /class="tcrn-skeleton tcrn-skeleton--rectangular"/);
});

test("STORY-196 skeleton styles breathe in opacity only and stand still under reduced motion", () => {
  const block = (selector: string) => {
    const start = feedbackCss.indexOf(`${selector} {`);
    assert.ok(start >= 0, `${selector} rule`);
    return feedbackCss.slice(start, feedbackCss.indexOf("}", start));
  };
  assert.match(block(".tcrn-skeleton"), /background-color: var\(--tcrn-color-line-2\)/);
  assert.match(block(".tcrn-skeleton"), /animation: tcrn-skeleton-pulse var\(--tcrn-motion-loading-loop\) infinite alternate/);
  assert.match(block(".tcrn-skeleton--rectangular"), /block-size: 100%;\n  min-block-size: var\(--tcrn-control-height-md\);\n  border-radius: var\(--tcrn-radius-control\)/);
  const keyframes = feedbackCss.slice(feedbackCss.indexOf("@keyframes tcrn-skeleton-pulse"), feedbackCss.indexOf("@media (prefers-reduced-motion: reduce) {\n  .tcrn-skeleton"));
  assert.deepEqual([...keyframes.matchAll(/^\s+([a-z-]+):/gm)].map((match) => match[1]), ["opacity", "opacity"], "the pulse changes opacity and nothing else");
  assert.match(feedbackCss, /@media \(prefers-reduced-motion: reduce\) \{\n  \.tcrn-skeleton \{\n    animation: none;/);
  assert.match(feedbackCss, /@media \(forced-colors: active\) \{\n  \.tcrn-skeleton \{\n    forced-color-adjust: none;\n    background-color: GrayText;/);
  assert.match(block(".tcrn-skeleton--text"), /block-size: var\(--tcrn-space-3\);\n  margin-block: var\(--tcrn-space-1\);\n  border-radius: var\(--tcrn-radius-check\)/);
});

test("state surface primitives stay presentation-only", () => {
  const surface = renderToStaticMarkup(
    <StateSurface title="No evidence yet" description="Connect a proof route before claiming readiness." tone="warning" />
  );
  assert.match(surface, /class="tcrn-state-surface tcrn-state-surface--warning"/);
  assert.match(surface, /data-tone="warning"/);
  assert.match(surface, /No evidence yet/);
  assert.doesNotMatch(surface.toLowerCase(), /product accepted|release ready|final mvp accepted/);

  const empty = renderToStaticMarkup(<EmptyState title="No rows" description="Clear filters or add a source." />);
  assert.match(empty, /data-state-surface-kind="empty"/);
  assert.match(empty, /data-tone="neutral"/);

  const error = renderToStaticMarkup(<ErrorState title="Panel unavailable" description="Retry from the owning product route." />);
  assert.match(error, /data-state-surface-kind="error"/);
  assert.match(error, /data-tone="danger"/);
  assert.doesNotMatch(error, /ErrorBoundary/);
});


test("STORY-092 only a danger toast interrupts, so urgency still means something", () => {
  const polite = renderToStaticMarkup(<Toast>Saved</Toast>);
  assert.match(polite, /role="status"/);
  assert.match(polite, /aria-live="polite"/);
  const urgent = renderToStaticMarkup(<Toast tone="danger">Failed</Toast>);
  assert.match(urgent, /role="alert"/);
  assert.match(urgent, /aria-live="assertive"/);
  // A product where every toast is assertive has made none of them urgent.
  for (const tone of ["neutral", "positive", "warning"] as const) {
    assert.match(renderToStaticMarkup(<Toast tone={tone}>m</Toast>), /aria-live="polite"/);
  }
});

test("STORY-092 a toast renders a dismiss control only when it can actually dismiss", () => {
  // An inert X is worse than no X: it says the message can be taken away and then
  // does not take it away.
  assert.doesNotMatch(renderToStaticMarkup(<Toast dismissLabel="Close">m</Toast>), /<button/);
  assert.doesNotMatch(renderToStaticMarkup(<Toast onDismiss={() => {}}>m</Toast>), /<button/);
  assert.match(renderToStaticMarkup(<Toast dismissLabel="Close" onDismiss={() => {}}>m</Toast>), /aria-label="Close"/);
});

test("STORY-159 StatusDot and multi-tone feedback components expose accessible roles and token-bound CSS", () => {
  const unlabelled = renderToStaticMarkup(<StatusDot tone="positive" />);
  assert.match(unlabelled, /class="tcrn-status-dot tcrn-status-dot--positive tcrn-status-dot--unlabelled"/);
  assert.match(unlabelled, /aria-hidden="true"/);
  assert.match(unlabelled, /data-tone="positive"/);

  const labelled = renderToStaticMarkup(<StatusDot tone="accent" label="Live" />);
  assert.match(labelled, /class="tcrn-status-dot tcrn-status-dot--accent"/);
  assert.doesNotMatch(labelled, /^<span[^>]*aria-hidden="true"/);
  assert.match(labelled, /class="tcrn-status-dot__label">Live<\/span>/);

  for (const tone of ["neutral", "positive", "warning", "danger", "accent"] as const) {
    const badge = renderToStaticMarkup(<Badge tone={tone}>{tone}</Badge>);
    assert.match(badge, new RegExp(`tcrn-badge--${tone}`));
    const alert = renderToStaticMarkup(<InlineAlert tone={tone}>msg</InlineAlert>);
    assert.match(alert, new RegExp(`tcrn-inline-alert--${tone}`));
    assert.match(alert, new RegExp(`role="${tone === "danger" ? "alert" : "status"}"`));
    const banner = renderToStaticMarkup(<EnvironmentBanner label="Env" tone={tone} />);
    assert.match(banner, new RegExp(`tcrn-environment-banner--${tone}`));
    const surface = renderToStaticMarkup(<StateSurface title="T" tone={tone} />);
    assert.match(surface, new RegExp(`tcrn-state-surface--${tone}`));
    const empty = renderToStaticMarkup(<EmptyState title="E" tone={tone} />);
    assert.match(empty, new RegExp(`tcrn-state-surface--${tone}`));
    const err = renderToStaticMarkup(<ErrorState title="X" tone={tone} />);
    assert.match(err, new RegExp(`tcrn-state-surface--${tone}`));
  }

  assert.doesNotMatch(feedbackCss, /`/);
  assert.match(feedbackCss, /--tcrn-color-warn-bg/);
  assert.match(feedbackCss, /--tcrn-color-ok-bg/);
  assert.match(feedbackCss, /--tcrn-color-bad-bg/);
  assert.match(feedbackCss, /--tcrn-color-acc-bg/);
  assert.match(feedbackCss, /--tcrn-color-wash/);
  assert.match(feedbackCss, /\.tcrn-status-dot--accent/);
});
