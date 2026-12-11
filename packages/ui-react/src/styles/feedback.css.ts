// Feedback segments of tcrnComponentCss: Badge, StatusBadge, StatusDot, InlineAlert,
// EnvironmentBanner, StateSurface, EmptyState, ErrorState, Skeleton, and Toast.
// Never use backticks inside the CSS template literal.

export const feedbackCss = `
.tcrn-badge,
.tcrn-inline-alert,
.tcrn-environment-banner,
.tcrn-state-surface {
  --tcrn-pair-fill: var(--tcrn-color-wash);
  --tcrn-pair-ink: var(--tcrn-color-ink-2);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge--neutral,
.tcrn-inline-alert--neutral,
.tcrn-environment-banner--neutral,
.tcrn-state-surface--neutral {
  --tcrn-pair-fill: var(--tcrn-color-wash);
  --tcrn-pair-ink: var(--tcrn-color-ink-2);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge--positive,
.tcrn-inline-alert--positive,
.tcrn-environment-banner--positive,
.tcrn-state-surface--positive {
  --tcrn-pair-fill: var(--tcrn-color-ok-bg);
  --tcrn-pair-ink: var(--tcrn-color-ok);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge--warning,
.tcrn-inline-alert--warning,
.tcrn-environment-banner--warning,
.tcrn-state-surface--warning {
  --tcrn-pair-fill: var(--tcrn-color-warn-bg);
  --tcrn-pair-ink: var(--tcrn-color-warn);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge--danger,
.tcrn-inline-alert--danger,
.tcrn-environment-banner--danger,
.tcrn-state-surface--danger {
  --tcrn-pair-fill: var(--tcrn-color-bad-bg);
  --tcrn-pair-ink: var(--tcrn-color-bad);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge--accent,
.tcrn-inline-alert--accent,
.tcrn-environment-banner--accent,
.tcrn-state-surface--accent {
  --tcrn-pair-fill: var(--tcrn-color-acc-bg);
  --tcrn-pair-ink: var(--tcrn-color-acc);
  --tcrn-pair-edge: inset 0 0 0 1px var(--tcrn-color-line);
}

.tcrn-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1);
  max-width: 100%;
  min-width: 0;
  padding: var(--tcrn-space-0h) var(--tcrn-space-2);
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: var(--tcrn-type-line-caption);
  white-space: nowrap;
}

.tcrn-badge__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tcrn-badge--wrap,
.tcrn-badge--wrap .tcrn-badge__label {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
}

.tcrn-status-dot {
  --tcrn-pair-ink: var(--tcrn-color-ink-2);
  --tcrn-pair-dot: var(--tcrn-color-ink-3);
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1h);
  min-width: 0;
  color: var(--tcrn-pair-ink);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: var(--tcrn-type-line-ui);
}

.tcrn-status-dot--neutral {
  --tcrn-pair-ink: var(--tcrn-color-ink-2);
  --tcrn-pair-dot: var(--tcrn-color-ink-3);
}

.tcrn-status-dot--positive {
  --tcrn-pair-ink: var(--tcrn-color-ok);
  --tcrn-pair-dot: var(--tcrn-color-ok);
}

.tcrn-status-dot--warning {
  --tcrn-pair-ink: var(--tcrn-color-warn);
  --tcrn-pair-dot: var(--tcrn-color-warn);
}

.tcrn-status-dot--danger {
  --tcrn-pair-ink: var(--tcrn-color-bad);
  --tcrn-pair-dot: var(--tcrn-color-bad);
}

.tcrn-status-dot--accent {
  --tcrn-pair-ink: var(--tcrn-color-acc);
  --tcrn-pair-dot: var(--tcrn-color-acc);
}

.tcrn-status-dot--unlabelled {
  gap: 0;
}

.tcrn-status-dot__dot {
  flex: 0 0 auto;
  inline-size: var(--tcrn-space-1h);
  block-size: var(--tcrn-space-1h);
  border-radius: var(--tcrn-radius-pill);
  background: var(--tcrn-pair-dot);
}

.tcrn-status-dot__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tcrn-inline-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--tcrn-space-2);
  min-width: 0;
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  border-radius: var(--tcrn-radius-control);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
  font-size: var(--tcrn-type-size-ui);
  line-height: var(--tcrn-type-line-ui);
  overflow-wrap: anywhere;
}

/* With a title or actions (TCRN-DS-STORY-197) the content and the actions share one row,
   the actions centred on the content's right, and the actions move under the content,
   aligned to the start, once the content would be narrower than 240px (as InlineConfirmBar).
   Unbroken strings such as request ids and URLs wrap anywhere, with or without them. */
.tcrn-inline-alert--structured {
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  column-gap: var(--tcrn-space-3);
  row-gap: var(--tcrn-space-2);
}

.tcrn-inline-alert__content {
  display: flex;
  flex: 1 1 240px;
  flex-direction: column;
  gap: var(--tcrn-space-0h);
  min-inline-size: 0;
}

.tcrn-inline-alert__title {
  margin: 0;
  color: var(--tcrn-pair-ink);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-ui);
  font-weight: var(--tcrn-type-weight-strong);
  line-height: var(--tcrn-type-line-ui);
}

.tcrn-inline-alert__body {
  margin: 0;
  min-inline-size: 0;
}

.tcrn-inline-alert__actions {
  display: inline-flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-2);
  min-inline-size: 0;
}

.tcrn-environment-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-2);
  min-width: 0;
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  border-radius: var(--tcrn-radius-control);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
  font-size: var(--tcrn-type-size-meta);
  line-height: var(--tcrn-type-line-ui);
}

.tcrn-state-surface {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--tcrn-space-2);
  min-width: 0;
  padding: var(--tcrn-space-4);
  border-radius: var(--tcrn-radius-panel);
  background: var(--tcrn-pair-fill);
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
}

.tcrn-state-surface__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--tcrn-pair-ink);
}

.tcrn-state-surface__title {
  margin: 0;
  color: var(--tcrn-color-ink);
}

.tcrn-state-surface__description {
  margin: 0;
  color: var(--tcrn-color-ink-2);
}

.tcrn-state-surface__action {
  display: flex;
  flex-wrap: wrap;
  gap: var(--tcrn-space-2);
  margin-top: var(--tcrn-space-1);
}

/* Skeleton (TCRN-DS-STORY-196). Every shape fills its parent's inline size and, in a row,
   shrinks beside fixed neighbours such as an avatar circle. The fill is line-2: wash and
   line all but vanish on the panel at the low point of the breath, line-2 stays visible in
   both themes. */
.tcrn-skeleton {
  box-sizing: border-box;
  display: block;
  inline-size: 100%;
  min-inline-size: 0;
  background-color: var(--tcrn-color-line-2);
  animation: tcrn-skeleton-pulse var(--tcrn-motion-loading-loop) infinite alternate;
}

/* The default shape fills its parent's block size when the parent gives one; with no
   parent height it is one control high. */
.tcrn-skeleton--rectangular {
  block-size: 100%;
  min-block-size: var(--tcrn-control-height-md);
  border-radius: var(--tcrn-radius-control);
}

/* One text line takes one body line (13/20): a space-3 bar with space-1 above and below. */
.tcrn-skeleton--text {
  block-size: var(--tcrn-space-3);
  margin-block: var(--tcrn-space-1);
  border-radius: var(--tcrn-radius-check);
}

/* An Avatar stand-in, as wide and high as Avatar sm, md and lg. */
.tcrn-skeleton--circular {
  flex: 0 0 auto;
  inline-size: var(--tcrn-control-height-md);
  block-size: var(--tcrn-control-height-md);
  border-radius: var(--tcrn-radius-pill);
}

.tcrn-skeleton--circular.tcrn-skeleton--sm {
  inline-size: var(--tcrn-control-height-sm);
  block-size: var(--tcrn-control-height-sm);
}

.tcrn-skeleton--circular.tcrn-skeleton--md {
  inline-size: var(--tcrn-control-height-md);
  block-size: var(--tcrn-control-height-md);
}

.tcrn-skeleton--circular.tcrn-skeleton--lg {
  inline-size: var(--tcrn-control-height-lg);
  block-size: var(--tcrn-control-height-lg);
}

.tcrn-skeleton-group {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  inline-size: 100%;
  min-inline-size: 0;
}

/* A paragraph ends short. */
.tcrn-skeleton-group[data-skeleton-variant="text"] > .tcrn-skeleton:last-child:not(:first-child) {
  inline-size: 60%;
}

/* Several rectangles stand for a column of controls: one control high, a space-2 apart. */
.tcrn-skeleton-group[data-skeleton-variant="rectangular"] {
  gap: var(--tcrn-space-2);
}

.tcrn-skeleton-group[data-skeleton-variant="rectangular"] > .tcrn-skeleton {
  block-size: var(--tcrn-control-height-md);
}

/* Opacity only: nothing travels or moves. One way per loading loop (900ms linear),
   alternating, so a whole breath takes twice the loop. */
@keyframes tcrn-skeleton-pulse {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tcrn-skeleton {
    animation: none;
  }
}

/* Forced colours drop background colours; the shapes keep a system grey so the layout
   stays visible. */
@media (forced-colors: active) {
  .tcrn-skeleton {
    forced-color-adjust: none;
    background-color: GrayText;
  }
}

/* A toast floats over content, so every tone lies on an opaque panel: the tone fill is laid over
   the panel colour, and text underneath no longer shows through the 8% tints (TCRN-DS-STORY-198).
   The focus ring's gap takes the panel colour, as in Dialog and Menu. */
.tcrn-toast {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-ink: var(--tcrn-color-ink);
  --tcrn-pair-edge: var(--tcrn-elevation-s2);
  --tcrn-color-surface: var(--tcrn-color-panel);
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-2h);
  min-inline-size: 0;
  max-inline-size: min(440px, calc(100vw - 2 * var(--tcrn-space-4)));
  padding: var(--tcrn-space-2) var(--tcrn-space-3);
  border-radius: var(--tcrn-radius-panel);
  background-color: var(--tcrn-color-panel);
  background-image: linear-gradient(var(--tcrn-pair-fill), var(--tcrn-pair-fill));
  color: var(--tcrn-pair-ink);
  box-shadow: var(--tcrn-pair-edge);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-ui);
  line-height: var(--tcrn-type-line-ui);
}

.tcrn-toast--neutral {
  --tcrn-pair-fill: var(--tcrn-color-panel);
  --tcrn-pair-ink: var(--tcrn-color-ink);
  --tcrn-pair-edge: var(--tcrn-elevation-s2), inset 0 0 0 1px var(--tcrn-color-line-2);
}

.tcrn-toast--positive {
  --tcrn-pair-fill: var(--tcrn-color-ok-bg);
  --tcrn-pair-ink: var(--tcrn-color-ok);
  --tcrn-pair-edge: var(--tcrn-elevation-s2), inset 0 0 0 1px var(--tcrn-color-ok);
}

.tcrn-toast--warning {
  --tcrn-pair-fill: var(--tcrn-color-warn-bg);
  --tcrn-pair-ink: var(--tcrn-color-warn);
  --tcrn-pair-edge: var(--tcrn-elevation-s2), inset 0 0 0 1px var(--tcrn-color-warn);
}

.tcrn-toast--danger {
  --tcrn-pair-fill: var(--tcrn-color-bad-bg);
  --tcrn-pair-ink: var(--tcrn-color-bad);
  --tcrn-pair-edge: var(--tcrn-elevation-s2), inset 0 0 0 1px var(--tcrn-color-bad);
}

.tcrn-toast__message {
  min-inline-size: 0;
  flex: 1 1 auto;
  overflow-wrap: anywhere;
}

.tcrn-toast__dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  inline-size: var(--tcrn-control-height-sm);
  block-size: var(--tcrn-control-height-sm);
  padding: 0;
  border: 0;
  border-radius: var(--tcrn-radius-control);
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.tcrn-toast__dismiss:hover {
  background-color: var(--tcrn-color-hover);
}

.tcrn-toast__dismiss:focus-visible {
  outline: none;
  box-shadow: var(--tcrn-focus-ring);
}

.tcrn-toast__dismiss:where([data-tcrn-preview-state="hover"]) {
  background-color: var(--tcrn-color-hover);
}

.tcrn-toast__dismiss:where([data-tcrn-preview-state="focus"]) {
  outline: none;
  box-shadow: var(--tcrn-focus-ring);
}

/* ToastRegion (TCRN-DS-STORY-198): the bottom-end corner, one space-4 from both edges, 440 wide or
   the viewport less two insets, above Dialog and the drawers (200 / 201) so a message raised while a
   modal is open is still seen. It paints nothing itself, not even the page background that
   data-tcrn-root gives, and only its toasts take the pointer. */
.tcrn-toast-region {
  position: fixed;
  inset-block-end: var(--tcrn-space-4);
  inset-inline-end: var(--tcrn-space-4);
  z-index: 202;
  box-sizing: border-box;
  inline-size: min(440px, calc(100% - 2 * var(--tcrn-space-4)));
  margin: 0;
  padding: 0;
  background: none;
  pointer-events: none;
}

/* Oldest first in the DOM and anchored at the bottom, so the newest sits nearest the corner and a
   toast leaving from the top moves nothing. */
.tcrn-toast-region__list {
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tcrn-toast-region__item {
  display: flex;
  min-inline-size: 0;
  pointer-events: auto;
}

/* Every toast in the region is as wide as the region. */
.tcrn-toast-region .tcrn-toast {
  display: flex;
  inline-size: 100%;
  max-inline-size: none;
}

/* A closing toast stays in place, hidden, until it is removed. */
.tcrn-toast-region__item[data-toast-leaving="true"] {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

/* Appearing and leaving change opacity only, over the fill duration; reduced motion shows and hides
   them at once. */
@media (prefers-reduced-motion: no-preference) {
  .tcrn-toast-region__item {
    transition:
      opacity var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease),
      visibility 0s linear var(--tcrn-motion-duration-fill);
  }
  @starting-style {
    .tcrn-toast-region__item {
      opacity: 0;
    }
  }
}
`;
