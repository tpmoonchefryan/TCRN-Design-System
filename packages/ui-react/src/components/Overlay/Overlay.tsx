import type { CSSProperties, FocusEvent as ReactFocusEvent, HTMLAttributes, KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactElement, ReactNode, RefObject } from "react";
import { createPortal } from "react-dom";
import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { tcrnAllThemeModes } from "@tcrn/ui-tokens";
import { Heading, Text } from "../Typography/index.js";
import { Button, IconButton } from "../Button/index.js";
import { Icon } from "../Icon/index.js";
import { childPropsOf, cx, mergeIds, requiredText, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

export type PopoverPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";
export type TooltipPlacement = "top" | "right" | "bottom" | "left";

type FloatingPlacement = PopoverPlacement | TooltipPlacement;

export interface FloatingPosition {
  left: number;
  top: number;
  placement: FloatingPlacement;
}

export interface FloatingRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

function readCssPixelValue(element: HTMLElement, variable: string, fallback = 0) {
  const value = Number.parseFloat(window.getComputedStyle(element).getPropertyValue(variable));
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), Math.max(minimum, maximum));
}

function floatingRect(element: HTMLElement): FloatingRect {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, width: rect.width, height: rect.height };
}

export function computeFloatingPosition(anchor: FloatingRect, layer: FloatingRect, requestedPlacement: FloatingPlacement, viewportWidth: number, viewportHeight: number, gap: number): FloatingPosition {
  const layerWidth = Math.max(layer.width, 0);
  const layerHeight = Math.max(layer.height, 0);
  const edge = Math.max(gap, 0);
  const fitsTop = anchor.top - layerHeight - edge >= edge;
  const fitsBottom = anchor.bottom + layerHeight + edge <= viewportHeight - edge;
  const fitsLeft = anchor.left - layerWidth - edge >= edge;
  const fitsRight = anchor.right + layerWidth + edge <= viewportWidth - edge;
  let placement = requestedPlacement;
  const direction = requestedPlacement.split("-")[0];

  if (direction === "top" && !fitsTop && fitsBottom) placement = requestedPlacement.replace(/^top/u, "bottom") as PopoverPlacement;
  if (direction === "bottom" && !fitsBottom && fitsTop) placement = requestedPlacement.replace(/^bottom/u, "top") as PopoverPlacement;
  if (direction === "left" && !fitsLeft && fitsRight) placement = "right";
  if (direction === "right" && !fitsRight && fitsLeft) placement = "left";

  let left = anchor.left;
  let top = anchor.bottom + edge;
  if (placement === "top" || placement === "top-start" || placement === "top-end") {
    top = anchor.top - layerHeight - edge;
  } else if (placement === "bottom" || placement === "bottom-start" || placement === "bottom-end") {
    top = anchor.bottom + edge;
  } else if (placement === "left") {
    left = anchor.left - layerWidth - edge;
    top = anchor.top + ((anchor.height - layerHeight) / 2);
  } else if (placement === "right") {
    left = anchor.right + edge;
    top = anchor.top + ((anchor.height - layerHeight) / 2);
  }

  const isEndAligned = placement === "top-end" || placement === "bottom-end";
  if (isEndAligned) left = anchor.right - layerWidth;
  if (placement === "top" || placement === "bottom") left = anchor.left + ((anchor.width - layerWidth) / 2);
  if (placement === "top-start" || placement === "bottom-start") left = anchor.left;

  const maxLeft = isEndAligned && anchor.right <= viewportWidth
    ? Math.max(viewportWidth - layerWidth - edge, anchor.right - layerWidth)
    : viewportWidth - layerWidth - edge;

  return {
    left: clamp(left, edge, maxLeft),
    top: clamp(top, edge, viewportHeight - layerHeight - edge),
    placement
  };
}

/*
 * The DS root and theme of a layer portaled into document.body (TCRN-DS-STORY-200). The layer
 * leaves its place in the page, so a data-tcrn-root and data-tcrn-theme set on a wrapper element
 * there, as the usage examples and the seasonal pattern's scoped activation put them, no longer
 * reach it. It takes them along: data-tcrn-root when the closest DS root of that place does not
 * also hold the layer, and the data-tcrn-theme of the closest themed ancestor when that ancestor
 * does not hold it either, the three themes MultiSelect's listbox follows. With both on html or
 * body the layer inherits them and takes nothing, so its markup is as before.
 */
const overlayThemeSelector = tcrnAllThemeModes.map((mode) => `[data-tcrn-theme="${mode}"]`).join(", ");

interface OverlayScope {
  root: boolean;
  theme: string | null;
}

const unscopedOverlay: OverlayScope = { root: false, theme: null };

function overlayScopeOf(place: Element, layer: Node): OverlayScope {
  const root = place.closest("[data-tcrn-root]");
  const themed = place.closest(overlayThemeSelector);
  return {
    root: root !== null && !root.contains(layer),
    theme: themed !== null && !themed.contains(layer) ? themed.getAttribute("data-tcrn-theme") : null
  };
}

/** Reports the scope now and whenever `place` or an ancestor changes its root or theme; returns the stop. */
function watchOverlayScope(place: Element, layer: Node, report: (scope: OverlayScope) => void): () => void {
  const update = () => report(overlayScopeOf(place, layer));
  update();
  const Observer = place.ownerDocument.defaultView?.MutationObserver;
  if (!Observer) return () => undefined;
  const observer = new Observer(update);
  for (let ancestor: Element | null = place; ancestor; ancestor = ancestor.parentElement) {
    observer.observe(ancestor, { attributes: true, attributeFilter: ["data-tcrn-root", "data-tcrn-theme"] });
  }
  return () => observer.disconnect();
}

// Runs before the browser paints, so an opened layer shows its theme from its first frame; the
// server runs no effects.
// Keep the server markup inline through hydration. Client-only mounts portal immediately.
const subscribeToClient = () => () => {};
function useClientPortal() {
  return useSyncExternalStore(subscribeToClient, () => true, () => false);
}

const useBrowserLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

/** The scope a layer portaled into `portalRoot` takes from the place of `placeRef`, while `active`. */
function usePortalScope(placeRef: RefObject<Element | null> | undefined, portalRoot: HTMLElement | null, active: boolean): OverlayScope {
  const [scope, setScope] = useState(unscopedOverlay);
  useBrowserLayoutEffect(() => {
    const place = placeRef?.current;
    if (!active || !place || !portalRoot) {
      setScope(unscopedOverlay);
      return undefined;
    }
    return watchOverlayScope(place, portalRoot, (next) =>
      setScope((current) => (current.root === next.root && current.theme === next.theme ? current : next)));
  }, [active, placeRef, portalRoot]);
  return scope;
}

function portalScopeAttributes(scope: OverlayScope) {
  return { "data-tcrn-root": scope.root ? "" : undefined, "data-tcrn-theme": scope.theme ?? undefined };
}

/*
 * The layer host of a modal (TCRN-DS-STORY-195). The backdrop of an open Dialog or drawer carries
 * data-overlay-layer-host. A Menu, Popover, Tooltip or static boundary layer (the MultiSelect list)
 * whose trigger sits inside it is portaled into that backdrop rather than into document.body: it
 * stays out of the inert page behind the modal, and the modal's stylesheet places it above the panel.
 * Everywhere else document.body stays the portal target.
 */
const layerHostSelector = "[data-overlay-layer-host]";

function layerHostOf(place: Element | null | undefined): HTMLElement | null {
  return typeof place?.closest === "function" ? place.closest<HTMLElement>(layerHostSelector) : null;
}

/** The data-overlay-boundary of a layer portaled into `portalRoot`. */
function portalBoundary(portalRoot: Element) {
  return portalRoot.matches(layerHostSelector) ? "modal-layer" : "document-body";
}

export type StaticOverlayKind = "tooltip" | "popover" | "menu";

export interface StaticOverlayBoundaryOptions {
  trigger: HTMLElement;
  layer: HTMLElement;
  kind: StaticOverlayKind;
  placement: FloatingPlacement;
  gap?: number;
}

export interface StaticOverlayBoundaryHandle {
  open(): void;
  close(options?: { restoreFocus?: boolean }): void;
  reposition(): void;
  destroy(): void;
}

/**
 * Adds the same body-boundary behavior to server-emitted HTML without requiring
 * a React tree. The consumer owns the trigger/layer markup and imports this
 * small DOM bridge alongside tcrnComponentCss.
 */
export function mountStaticOverlayBoundary({ trigger, layer, kind, placement, gap }: StaticOverlayBoundaryOptions): StaticOverlayBoundaryHandle {
  if (typeof document === "undefined" || typeof window === "undefined" || !(trigger instanceof HTMLElement) || !(layer instanceof HTMLElement)) {
    return { open: () => undefined, close: () => undefined, reposition: () => undefined, destroy: () => undefined };
  }

  const originalParent = layer.parentNode;
  const originalNextSibling = layer.nextSibling;
  const previousStyle = layer.getAttribute("style");
  const previousHidden = layer.hidden;
  const previousBoundary = layer.getAttribute("data-overlay-boundary");
  const previousPositioning = layer.getAttribute("data-overlay-positioning");
  const previousResolvedPlacement = layer.getAttribute("data-overlay-placement-resolved");
  const previousOpen = layer.getAttribute("data-overlay-open");
  const previousTooltipOpen = layer.getAttribute("data-tooltip-open");
  const previousRoot = layer.getAttribute("data-tcrn-root");
  const previousTheme = layer.getAttribute("data-tcrn-theme");
  const previousExpanded = trigger.getAttribute("aria-expanded");
  const initialOpen = layer.getAttribute("data-overlay-open") === "true"
    || (layer.getAttribute("data-overlay-open") === null && !layer.hidden);
  const resolvedGap = gap ?? 8;
  const interactivePopup = kind === "popover" || kind === "menu";
  let openState = initialOpen;
  let disposed = false;

  const enabledMenuItems = () =>
    [...layer.querySelectorAll<HTMLElement>('[role="menuitem"]')].filter(
      (item) => !item.matches(":disabled, [aria-disabled='true']")
    );

  const focusActiveMenuItem = (targetItem?: HTMLElement) => {
    if (kind !== "menu") return;
    const allItems = [...layer.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const enabled = enabledMenuItems();
    const active = targetItem ?? enabled.find((item) => item.tabIndex === 0) ?? enabled[0];
    for (const item of allItems) {
      const isCurrent = item === active;
      item.tabIndex = isCurrent ? 0 : -1;
      if (isCurrent) item.setAttribute("data-menu-item-active", "true");
      else item.removeAttribute("data-menu-item-active");
    }
    (active ?? layer).focus();
  };

  const setLayerState = (nextOpen: boolean) => {
    openState = nextOpen;
    layer.hidden = !nextOpen;
    layer.setAttribute("data-overlay-open", nextOpen ? "true" : "false");
    if (kind === "tooltip") layer.setAttribute("data-tooltip-open", nextOpen ? "true" : "false");
    if (interactivePopup) trigger.setAttribute("aria-expanded", nextOpen ? "true" : "false");
  };

  const reposition = () => {
    if (disposed || !openState) return;
    layer.hidden = false;
    layer.style.visibility = "hidden";
    const next = computeFloatingPosition(
      floatingRect(trigger),
      floatingRect(layer),
      placement,
      window.innerWidth,
      window.innerHeight,
      resolvedGap
    );
    layer.style.left = `${next.left}px`;
    layer.style.top = `${next.top}px`;
    layer.setAttribute("data-overlay-placement-resolved", next.placement);
    layer.style.visibility = "visible";
  };

  const open = () => {
    if (disposed) return;
    setLayerState(true);
    reposition();
    if (kind === "menu") focusActiveMenuItem();
  };
  const close = ({ restoreFocus = false }: { restoreFocus?: boolean } = {}) => {
    if (disposed) return;
    setLayerState(false);
    layer.style.visibility = "hidden";
    if (restoreFocus) trigger.focus();
  };
  const onFocusIn = () => {
    if (kind === "tooltip") open();
  };
  const onFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget;
    if (related instanceof Node && (trigger.contains(related) || layer.contains(related))) return;
    if (kind === "tooltip") close();
  };
  const onMouseEnter = () => {
    if (kind === "tooltip") open();
  };
  const onMouseLeave = () => {
    if (kind === "tooltip") close();
  };
  const onClick = () => {
    if (interactivePopup) (openState ? close : open)();
  };
  const onLayerClick = (event: MouseEvent) => {
    if (kind !== "menu" || !openState) return;
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[role="menuitem"]') : null;
    if (!target || target.matches(":disabled, [aria-disabled='true']")) return;
    close({ restoreFocus: true });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!openState || event.defaultPrevented) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close({ restoreFocus: interactivePopup });
      return;
    }
    if (kind !== "menu" || !(event.target instanceof Node) || !layer.contains(event.target)) return;
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const enabled = enabledMenuItems();
    if (enabled.length === 0) return;
    event.preventDefault();
    const currentIndex = Math.max(enabled.indexOf(document.activeElement as HTMLElement), 0);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? enabled.length - 1
        : (currentIndex + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
    focusActiveMenuItem(enabled[nextIndex]);
  };
  const onPointerDown = (event: PointerEvent) => {
    const target = event.target;
    if (interactivePopup && openState && (!(target instanceof Node) || (!trigger.contains(target) && !layer.contains(target)))) {
      close();
    }
  };

  // Inside an open Dialog or drawer the layer goes into the modal's backdrop, else into document.body.
  const portalRoot = layerHostOf(trigger) ?? document.body;
  portalRoot.append(layer);
  layer.setAttribute("data-overlay-boundary", portalBoundary(portalRoot));
  layer.setAttribute("data-overlay-positioning", "static-fixed");
  layer.style.position = "fixed";
  // In document.body the layer takes the DS root and theme of its trigger's place, as a portaled
  // React layer does; a root or theme written on the layer itself stays its own.
  const stopScope = watchOverlayScope(trigger, layer, (scope) => {
    if (previousRoot === null) {
      if (scope.root) layer.setAttribute("data-tcrn-root", "");
      else layer.removeAttribute("data-tcrn-root");
    }
    if (previousTheme === null) {
      if (scope.theme === null) layer.removeAttribute("data-tcrn-theme");
      else layer.setAttribute("data-tcrn-theme", scope.theme);
    }
  });
  trigger.addEventListener("focusin", onFocusIn);
  trigger.addEventListener("focusout", onFocusOut);
  trigger.addEventListener("mouseenter", onMouseEnter);
  trigger.addEventListener("mouseleave", onMouseLeave);
  trigger.addEventListener("click", onClick);
  layer.addEventListener("click", onLayerClick);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("resize", reposition);
  window.addEventListener("scroll", reposition, true);
  if (openState) open();
  else close();

  return {
    open,
    close,
    reposition,
    destroy() {
      if (disposed) return;
      disposed = true;
      trigger.removeEventListener("focusin", onFocusIn);
      trigger.removeEventListener("focusout", onFocusOut);
      trigger.removeEventListener("mouseenter", onMouseEnter);
      trigger.removeEventListener("mouseleave", onMouseLeave);
      trigger.removeEventListener("click", onClick);
      layer.removeEventListener("click", onLayerClick);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      stopScope();
      if (previousRoot === null) layer.removeAttribute("data-tcrn-root");
      if (previousTheme === null) layer.removeAttribute("data-tcrn-theme");
      if (originalParent) {
        if (originalNextSibling?.parentNode === originalParent) originalParent.insertBefore(layer, originalNextSibling);
        else originalParent.appendChild(layer);
      }
      if (previousStyle === null) layer.removeAttribute("style");
      else layer.setAttribute("style", previousStyle);
      if (previousHidden) layer.hidden = true;
      else layer.removeAttribute("hidden");
      if (previousBoundary === null) layer.removeAttribute("data-overlay-boundary");
      else layer.setAttribute("data-overlay-boundary", previousBoundary);
      if (previousPositioning === null) layer.removeAttribute("data-overlay-positioning");
      else layer.setAttribute("data-overlay-positioning", previousPositioning);
      if (previousResolvedPlacement === null) layer.removeAttribute("data-overlay-placement-resolved");
      else layer.setAttribute("data-overlay-placement-resolved", previousResolvedPlacement);
      if (previousOpen === null) layer.removeAttribute("data-overlay-open");
      else layer.setAttribute("data-overlay-open", previousOpen);
      if (previousTooltipOpen === null) layer.removeAttribute("data-tooltip-open");
      else layer.setAttribute("data-tooltip-open", previousTooltipOpen);
      if (interactivePopup) {
        if (previousExpanded === null) trigger.removeAttribute("aria-expanded");
        else trigger.setAttribute("aria-expanded", previousExpanded);
      }
    }
  };
}

function useFloatingLayer({ enabled, scopeActive = enabled, placement, triggerRef, layerRef }: { enabled: boolean; scopeActive?: boolean; placement: FloatingPlacement; triggerRef?: RefObject<HTMLElement | null>; layerRef: RefObject<HTMLElement | null> }) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<FloatingPosition | null>(null);

  // The portal target is read from the trigger's place once it is mounted, and again when the
  // layer is enabled: the backdrop of the modal around the trigger, or document.body.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = layerHostOf(triggerRef?.current) ?? document.body;
    setPortalRoot((current) => (current === root ? current : root));
  }, [enabled, triggerRef]);

  const shouldPortal = Boolean(enabled && portalRoot && triggerRef?.current);
  const scope = usePortalScope(triggerRef, portalRoot, shouldPortal && scopeActive);
  const readyForFocus = !shouldPortal || position !== null;
  // Portal scope can change the intrinsic width. Measure again with the inherited
  // theme and root applied, before the first paint rather than on the next resize.
  useBrowserLayoutEffect(() => {
    if (!shouldPortal || !triggerRef?.current || !layerRef.current) {
      setPosition(null);
      return;
    }
    const trigger = triggerRef.current;
    const layer = layerRef.current;
    const update = () => {
      const next = computeFloatingPosition(
        floatingRect(trigger),
        floatingRect(layer),
        placement,
        window.innerWidth,
        window.innerHeight,
        readCssPixelValue(layer, "--tcrn-space-2")
      );
      setPosition(next);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(trigger);
    observer?.observe(layer);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      observer?.disconnect();
    };
  }, [enabled, layerRef, placement, scope, shouldPortal, triggerRef]);

  const boundary = shouldPortal && portalRoot ? portalBoundary(portalRoot) : "inline-static";
  return { portalRoot, position, shouldPortal, boundary, readyForFocus, scope };
}

const overlayCopy = {
  "zh-CN": { hint: "暂无补充信息", blocked: "此操作需要授权后才能继续" },
  en: { hint: "Supplemental information unavailable", blocked: "Action is blocked until an authorized route clears it" },
  ja: { hint: "補足情報はありません", blocked: "この操作には承認が必要です" },
  ko: { hint: "추가 정보가 없습니다", blocked: "이 작업을 계속하려면 승인이 필요합니다" },
  fr: { hint: "Aucune information complémentaire", blocked: "Cette action nécessite une autorisation" },
};

function useOverlayCopy(locale?: string) {
  return overlayCopy[resolveDocumentLocale(useInheritedLocale(locale))];
}

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "content"> {
  locale?: string;
  content: string;
  children: ReactElement<Record<string, unknown>>;
  placement?: TooltipPlacement;
  /** Forces a visible documentation specimen, including inline SSR. This is not
   * an interactive controlled-open mode and is not dismissed by Escape. */
  staticPreview?: boolean;
}

export function Tooltip({ locale, content, children, placement = "top", staticPreview = false, className, ...props }: TooltipProps) {
  const copy = useOverlayCopy(locale);
  const tooltipId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const [revealed, setRevealed] = useState(false);
  const open = staticPreview || revealed;
  const floating = useFloatingLayer({ enabled: !staticPreview, scopeActive: open, placement, triggerRef, layerRef: contentRef });
  const { scope } = floating;
  const childProps = childPropsOf(children);
  const trigger = {
    ...childProps,
    "aria-describedby": mergeIds(childProps["aria-describedby"] as string | undefined, tooltipId)
  };
  const onFocus = (event: ReactFocusEvent<HTMLSpanElement>) => {
    props.onFocus?.(event);
    setRevealed(true);
  };
  const onBlur = (event: ReactFocusEvent<HTMLSpanElement>) => {
    props.onBlur?.(event);
    setRevealed(false);
  };
  const onMouseEnter = (event: ReactMouseEvent<HTMLSpanElement>) => {
    props.onMouseEnter?.(event);
    setRevealed(true);
  };
  const onMouseLeave = (event: ReactMouseEvent<HTMLSpanElement>) => {
    props.onMouseLeave?.(event);
    setRevealed(false);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    props.onKeyDown?.(event);
    if (staticPreview || event.defaultPrevented || event.key !== "Escape") return;
    event.preventDefault();
    setRevealed(false);
  };
  const contentStyle: CSSProperties | undefined = floating.shouldPortal ? {
    position: "fixed",
    left: `${floating.position?.left ?? 0}px`,
    top: `${floating.position?.top ?? 0}px`,
    visibility: floating.position ? "visible" : "hidden",
    transform: "none"
  } : undefined;
  const tooltipContent = (
    <span
      ref={contentRef}
      id={tooltipId}
      role="tooltip"
      className="tcrn-tooltip__content"
      data-tooltip-portal={floating.shouldPortal ? "true" : undefined}
      data-tooltip-open={open ? "true" : undefined}
      data-tooltip-placement={floating.position?.placement ?? placement}
      {...portalScopeAttributes(scope)}
      style={contentStyle}
    >
      {requiredText(content, copy.hint)}
    </span>
  );

  return (
    <span
      ref={triggerRef}
      {...props}
      onFocus={onFocus}
      onBlur={onBlur}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onKeyDown={onKeyDown}
      className={cx("tcrn-tooltip", className)}
      data-tooltip-scope="supplemental"
      data-tooltip-interactive-content="forbidden"
      data-placement={placement}
      data-tooltip-open={open ? "true" : undefined}
      data-overlay-boundary={floating.boundary}
    >
      {cloneElement(children, trigger)}
      {floating.shouldPortal && floating.portalRoot ? createPortal(tooltipContent, floating.portalRoot) : tooltipContent}
    </span>
  );
}

export interface PopoverProps {
  title: string;
  open: boolean;
  children: ReactNode;
  className?: string;
  placement?: PopoverPlacement;
  triggerRef?: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({ title, open, children, className, placement = "bottom-start", triggerRef, initialFocusRef, onOpenChange }: PopoverProps) {
  const titleId = useId();
  const popoverRef = useRef<HTMLElement>(null);
  const wasOpenRef = useRef(false);
  const floating = useFloatingLayer({ enabled: open, placement, triggerRef, layerRef: popoverRef });
  const { scope } = floating;
  const supportsEscapeClose = Boolean(onOpenChange);
  const supportsFocusReturn = Boolean(triggerRef);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useEffect(() => {
    if (!open) {
      return;
    }
    wasOpenRef.current = true;
    const focusTarget = initialFocusRef?.current ?? popoverRef.current;
    if (floating.readyForFocus) focusTarget?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && onOpenChangeRef.current) {
        event.preventDefault();
        onOpenChangeRef.current(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || popoverRef.current?.contains(target) || triggerRef?.current?.contains(target)) return;
      onOpenChangeRef.current?.(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [initialFocusRef, open, triggerRef, floating.shouldPortal, floating.readyForFocus]);

  useEffect(() => {
    if (open || !wasOpenRef.current) {
      return;
    }
    wasOpenRef.current = false;
    triggerRef?.current?.focus();
  }, [open, triggerRef]);

  if (!open) {
    return null;
  }

  const popoverContent = (
    <section
      ref={popoverRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className={cx("tcrn-popover", className)}
      data-overlay-scope="popover"
      data-placement={placement}
      data-focus-entry="implemented"
      data-tab-containment="not-implemented"
      data-escape-close={supportsEscapeClose ? "implemented" : "requires-on-open-change"}
      data-focus-return={supportsFocusReturn ? "implemented" : "requires-trigger-ref"}
      data-overlay-boundary={floating.boundary}
      data-overlay-positioning={floating.shouldPortal ? "portal-fixed" : "inline-static"}
      data-overlay-placement-resolved={floating.position?.placement ?? placement}
      {...portalScopeAttributes(scope)}
      style={floating.shouldPortal ? {
        position: "fixed",
        left: `${floating.position?.left ?? 0}px`,
        top: `${floating.position?.top ?? 0}px`,
        visibility: floating.position ? "visible" : "hidden"
      } : undefined}
      tabIndex={-1}
    >
      <Heading id={titleId} level={3}>{title}</Heading>
      {children}
    </section>
  );
  return floating.shouldPortal && floating.portalRoot ? createPortal(popoverContent, floating.portalRoot) : popoverContent;
}

/**
 * What the browser will move focus to. One list so the trap and any future
 * focus-entry logic cannot disagree about what counts as focusable.
 */
const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

// An open Menu, Popover or MultiSelect list inside a modal carries data-overlay-open; an open
// Tooltip carries data-tooltip-open. A modal defers Escape and a backdrop press to such a layer.
const OPEN_INNER_LAYER_SELECTOR = '[data-overlay-open="true"], [data-tooltip-open="true"]';

/*
 * Background inertness and scroll lock for a modal (Dialog and the drawers, TCRN-DS-STORY-195).
 * Both are ref-counted on the element so stacked modals compose and the first opened is the last
 * released. The counts live on the element (inert) and on the document (scroll), keyed by a symbol
 * so a page's own inert or overflow is never cleared.
 */
const INERT_COUNT = Symbol("tcrn-inert-count");
const SCROLL_LOCK = Symbol("tcrn-scroll-lock");
type InertElement = HTMLElement & { [INERT_COUNT]?: number };
type ScrollDoc = Document & { [SCROLL_LOCK]?: { count: number; overflow: string; gutter: string } };

/**
 * Makes every element outside `keep` inert, so the background does not take focus or the pointer
 * while the modal is open. The ancestors of `keep` and of every `[data-tcrn-toast-region]` stay
 * live (the toast region must keep working above the modal, TCRN-DS-STORY-198); only their other
 * children go inert. Returns the release. A node already inert for its own reason is left as it was.
 */
function applyBackgroundInert(keep: HTMLElement): () => void {
  const doc = keep.ownerDocument;
  const view = doc.defaultView;
  if (!view) return () => undefined;
  // The modal panel (everything inside keep) and the toast regions stay fully live; only the
  // ancestors on the path to each stay live so the walk can reach past them. A live subtree root is
  // skipped, so the walk never descends into it.
  const liveRoots = new Set<Element>([keep, ...doc.querySelectorAll("[data-tcrn-toast-region]")]);
  const ancestors = new Set<Element>();
  for (const root of liveRoots)
    for (let node = root.parentElement; node; node = node.parentElement) ancestors.add(node);
  const incremented: InertElement[] = [];
  const walk = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof view.HTMLElement)) continue;
      if (liveRoots.has(child)) continue; // the whole subtree stays live
      if (ancestors.has(child)) { walk(child); continue; } // on the path to a live subtree
      const element = child as InertElement;
      const count = element[INERT_COUNT] ?? 0;
      if (count === 0) element.inert = true;
      element[INERT_COUNT] = count + 1;
      incremented.push(element);
    }
  };
  walk(doc.body);
  return () => {
    for (const element of incremented) {
      const count = (element[INERT_COUNT] ?? 1) - 1;
      if (count <= 0) { delete element[INERT_COUNT]; element.inert = false; }
      else element[INERT_COUNT] = count;
    }
  };
}

/** Locks document scroll while at least one modal is open, keeping the scrollbar gutter stable. */
function lockDocumentScroll(doc: Document): () => void {
  const scrollDoc = doc as ScrollDoc;
  const root = doc.documentElement;
  const state = scrollDoc[SCROLL_LOCK];
  if (!state) {
    const hadScrollbar = (doc.defaultView?.innerWidth ?? root.clientWidth) > root.clientWidth;
    scrollDoc[SCROLL_LOCK] = { count: 1, overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    root.style.overflow = "hidden";
    if (hadScrollbar) root.style.scrollbarGutter = "stable";
  } else {
    state.count += 1;
  }
  return () => {
    const current = scrollDoc[SCROLL_LOCK];
    if (!current) return;
    current.count -= 1;
    if (current.count <= 0) {
      root.style.overflow = current.overflow;
      root.style.scrollbarGutter = current.gutter;
      delete scrollDoc[SCROLL_LOCK];
    }
  };
}

interface ModalLayerOptions {
  open: boolean;
  panelRef: RefObject<HTMLElement | null>;
  backdropRef: RefObject<HTMLElement | null>;
  triggerRef?: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Overrides where focus enters on open; defaults to initialFocusRef then the panel. */
  getFocusTarget?: () => HTMLElement | null;
  onOpenChange?: (open: boolean) => void;
}

/**
 * The shared modal behaviour of Dialog, DetailDrawer and ActionDrawer: focus entry, Tab
 * containment within the panel, Escape to close, focus return to the trigger, and, while open,
 * background inertness and a document scroll lock. An open Menu, Popover, Tooltip or MultiSelect
 * list inside the panel takes Escape before the modal does; a nested dialog keeps its own keys.
 */
function useModalLayer({ open, panelRef, backdropRef, triggerRef, initialFocusRef, getFocusTarget, onOpenChange }: ModalLayerOptions) {
  const wasOpenRef = useRef(false);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const getFocusTargetRef = useRef(getFocusTarget);
  getFocusTargetRef.current = getFocusTarget;

  useEffect(() => {
    if (!open) return;
    wasOpenRef.current = true;
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    (getFocusTargetRef.current?.() ?? initialFocusRef?.current ?? panel)?.focus();
    const releaseInert = backdrop ? applyBackgroundInert(backdrop) : () => undefined;
    const releaseScroll = backdrop ? lockDocumentScroll(backdrop.ownerDocument) : () => undefined;
    const doc = (backdrop ?? panel)?.ownerDocument ?? document;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as Element | null;
      const owner = typeof target?.closest === "function" ? target.closest('[role="dialog"]') : null;
      if (owner && owner !== panel) return;
      if (event.key === "Escape") {
        if (backdrop?.querySelector(OPEN_INNER_LAYER_SELECTOR)) return;
        if (onOpenChangeRef.current) { event.preventDefault(); onOpenChangeRef.current(false); }
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)]
        .filter((node) => node.tabIndex >= 0 && !node.matches(":disabled, input[type=hidden]") && !node.closest('[hidden], [inert], [aria-hidden="true"]'));
      if (focusable.length === 0) { event.preventDefault(); panel.focus(); return; }
      const first = focusable[0] as HTMLElement;
      const last = focusable[focusable.length - 1] as HTMLElement;
      const active = doc.activeElement;
      if (event.shiftKey && (active === first || active === panel)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
      else if (!panel.contains(active)) { event.preventDefault(); first.focus(); }
    };
    doc.addEventListener("keydown", onKeyDown);
    return () => {
      doc.removeEventListener("keydown", onKeyDown);
      releaseInert();
      releaseScroll();
    };
  }, [open, panelRef, backdropRef, initialFocusRef]);

  useEffect(() => {
    if (open || !wasOpenRef.current) return;
    wasOpenRef.current = false;
    triggerRef?.current?.focus();
  }, [open, triggerRef]);
}

/**
 * Backdrop press handlers for a modal. A press counts as a close request only when it both starts
 * and ends on the backdrop itself and no interactive layer inside the modal was open at the press;
 * that layer takes the press (it closes on an outside pointer) and the modal stays open.
 */
function useModalBackdropPress(onOpenChange: ((open: boolean) => void) | undefined, closeOnBackdropClick: boolean) {
  const suppressed = useRef(false);
  return {
    onPointerDown(event: ReactMouseEvent<HTMLElement>) {
      const backdrop = event.currentTarget;
      suppressed.current = event.target !== backdrop || Boolean(backdrop.querySelector(OPEN_INNER_LAYER_SELECTOR));
    },
    onClick(event: ReactMouseEvent<HTMLElement>) {
      const skip = suppressed.current;
      suppressed.current = false;
      if (skip) return;
      if (closeOnBackdropClick && onOpenChange && event.target === event.currentTarget) onOpenChange(false);
    },
  };
}

export type DialogSurface = "panel" | "stage";
export type DialogSize = "sm" | "md" | "lg";

export interface DialogProps {
  title: string;
  open: boolean;
  children: ReactNode;
  /** Optional subtitle rendered beneath the dialog title. */
  subtitle?: ReactNode;
  /** Surface tone: "panel" (default paper/theme surface) or "stage" (dark archival showcase dialog). */
  surface?: DialogSurface;
  /** Width preset: "sm" (400px), "md" (480px, default), or "lg" (680px). */
  size?: DialogSize;
  /** Accessible label for the optional top-right close button (shown when onOpenChange is provided). */
  closeLabel?: string;
  /** Close the dialog when clicking directly on the backdrop (default true when onOpenChange is provided). */
  closeOnBackdropClick?: boolean;
  className?: string;
  triggerRef?: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onOpenChange?: (open: boolean) => void;
}

export function Dialog({
  title,
  open,
  children,
  subtitle,
  surface = "panel",
  size = "md",
  closeLabel,
  closeOnBackdropClick = true,
  className,
  triggerRef,
  initialFocusRef,
  onOpenChange
}: DialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  // The dialog's place in the page while its backdrop is in document.body: the backdrop takes
  // the DS root and theme from there.
  const placeRef = useRef<HTMLTemplateElement>(null);
  const client = useClientPortal();
  const portalRoot = open && client ? document.body : null;
  const scope = usePortalScope(placeRef, portalRoot, portalRoot !== null);
  const supportsEscapeClose = Boolean(onOpenChange);
  const supportsFocusReturn = Boolean(triggerRef);

  useModalLayer({ open: open && client, panelRef: dialogRef, backdropRef, triggerRef, initialFocusRef, onOpenChange });
  const backdropPress = useModalBackdropPress(onOpenChange, closeOnBackdropClick);

  if (!open) {
    return null;
  }

  const showHeader = Boolean(subtitle || (closeLabel && onOpenChange));
  const dialogContent = (
    <section
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cx(
        "tcrn-dialog",
        size !== "md" && `tcrn-dialog--${size}`,
        surface === "stage" && "tcrn-dialog--stage",
        className
      )}
      data-tcrn-theme={surface === "stage" ? "dark" : undefined}
      data-dialog-surface={surface}
      data-focus-entry="implemented"
      data-tab-containment="implemented"
      data-escape-close={supportsEscapeClose ? "implemented" : "requires-on-open-change"}
      data-focus-return={supportsFocusReturn ? "implemented" : "requires-trigger-ref"}
      tabIndex={-1}
    >
      {showHeader ? (
        <header className="tcrn-dialog__header">
          <div className="tcrn-dialog__heading">
            <Heading id={titleId} level={3} className="tcrn-dialog__title">{title}</Heading>
            {subtitle ? <p className="tcrn-dialog__subtitle">{subtitle}</p> : null}
          </div>
          {closeLabel && onOpenChange ? (
            <button
              type="button"
              className="tcrn-dialog__close"
              aria-label={closeLabel}
              onClick={() => onOpenChange(false)}
            >
              <Icon name="x" />
            </button>
          ) : null}
        </header>
      ) : (
        <Heading id={titleId} level={3} className="tcrn-dialog__title">{title}</Heading>
      )}
      {children}
    </section>
  );

  // A template is allowed wherever the dialog may be rendered, takes no box and is not exposed.
  return client
    ? (
        <>
          <template ref={placeRef} data-dialog-place="" />
          {createPortal(
            <div
              ref={backdropRef}
              className={cx("tcrn-dialog-backdrop", surface === "stage" && "tcrn-dialog-backdrop--stage")}
              data-dialog-backdrop=""
              data-overlay-layer-host=""
              {...portalScopeAttributes(scope)}
              onPointerDown={backdropPress.onPointerDown}
              onClick={backdropPress.onClick}
            >
              {dialogContent}
            </div>,
            document.body
          )}
        </>
      )
    : dialogContent;
}

export type DrawerSize = "md" | "lg";
export type DrawerVariant = "detail" | "action";

export interface DrawerProps {
  /** Heading that names the drawer; read first by a screen reader. */
  title: string;
  open: boolean;
  children: ReactNode;
  /** A line beneath the title, such as a record id and the last change. */
  subtitle?: ReactNode;
  /** Width preset: "md" (480px, default) or "lg" (680px); below 720px it rises from the bottom. */
  size?: DrawerSize;
  /** Accessible name of the close button; required, there is no close button without it. */
  closeLabel: string;
  /** Escape, a backdrop press and the close button call onOpenChange(false); the consumer decides. */
  onOpenChange: (open: boolean) => void;
  /** Focus returns here when the drawer closes. */
  triggerRef?: RefObject<HTMLElement | null>;
  /** Where focus enters on open; ActionDrawer should point it at the first field. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** A backdrop press is a close request (default true), as in Dialog. */
  closeOnBackdropClick?: boolean;
  /** The body is loading; it is marked aria-busy and a Skeleton belongs inside it. */
  busy?: boolean;
  className?: string;
  /** Footer content: optional for DetailDrawer, required for ActionDrawer. */
  actions?: ReactNode;
}

type DrawerInternalProps = DrawerProps & { variant: DrawerVariant };

/**
 * The shared modal drawer of DetailDrawer and ActionDrawer: a panel on the inline-end edge of the
 * viewport (a bottom sheet below 720px) over a backdrop, with Dialog's modal behaviour. DetailDrawer
 * keeps its scrolling body in the Tab order; ActionDrawer sends focus to its first field instead.
 */
function Drawer({
  title,
  open,
  children,
  subtitle,
  size = "md",
  closeLabel,
  onOpenChange,
  triggerRef,
  initialFocusRef,
  closeOnBackdropClick = true,
  busy,
  className,
  actions,
  variant
}: DrawerInternalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const placeRef = useRef<HTMLTemplateElement>(null);
  const client = useClientPortal();
  const portalRoot = open && client ? document.body : null;
  const scope = usePortalScope(placeRef, portalRoot, portalRoot !== null);
  // Focus entry: initialFocusRef always wins. Without it, DetailDrawer reads, so focus enters its
  // scrolling body (kept in the Tab order) and the arrow keys scroll it at once; ActionDrawer edits,
  // so focus enters the first focusable field in the body, then the body, then the panel.
  const getFocusTarget = () => {
    if (initialFocusRef?.current) return initialFocusRef.current;
    if (variant === "detail") return bodyRef.current;
    return bodyRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? bodyRef.current;
  };

  useModalLayer({ open: open && client, panelRef, backdropRef, triggerRef, initialFocusRef, getFocusTarget, onOpenChange });
  const backdropPress = useModalBackdropPress(onOpenChange, closeOnBackdropClick);

  if (!open) {
    return null;
  }

  const panel = (
    <section
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className={cx("tcrn-drawer", `tcrn-drawer--${variant}`, size === "lg" && "tcrn-drawer--lg", className)}
      data-drawer-variant={variant}
      data-focus-entry="implemented"
      data-tab-containment="implemented"
      data-escape-close="implemented"
      data-focus-return={triggerRef ? "implemented" : "requires-trigger-ref"}
      tabIndex={-1}
    >
      <header className="tcrn-drawer__header">
        <div className="tcrn-drawer__heading">
          <Heading id={titleId} level={3} className="tcrn-drawer__title">{title}</Heading>
          {subtitle ? <p className="tcrn-drawer__subtitle">{subtitle}</p> : null}
        </div>
        <IconButton ariaLabel={closeLabel} iconName="x" variant="quiet" size="sm" className="tcrn-drawer__close" onClick={() => onOpenChange(false)} />
      </header>
      <div
        ref={bodyRef}
        className="tcrn-drawer__body"
        tabIndex={variant === "detail" ? 0 : -1}
        aria-busy={busy || undefined}
      >
        {children}
      </div>
      {actions ? <footer className="tcrn-drawer__footer">{actions}</footer> : null}
    </section>
  );

  return client
    ? (
        <>
          <template ref={placeRef} data-drawer-place="" />
          {createPortal(
            <div
              ref={backdropRef}
              className="tcrn-drawer-backdrop"
              data-drawer-backdrop=""
              data-overlay-layer-host=""
              {...portalScopeAttributes(scope)}
              onPointerDown={backdropPress.onPointerDown}
              onClick={backdropPress.onClick}
            >
              {panel}
            </div>,
            document.body
          )}
        </>
      )
    : panel;
}

/**
 * A modal panel on the right that keeps the page behind it visible, for viewing one record in a
 * list or table. The body scrolls and stays in the Tab order; the footer is optional.
 */
export function DetailDrawer(props: DrawerProps) {
  return <Drawer {...props} variant="detail" />;
}

/**
 * A modal panel on the right for a multi-field create or edit without leaving the page. Focus
 * enters the first field (initialFocusRef) and the footer actions are required.
 */
export function ActionDrawer(props: DrawerProps) {
  return <Drawer {...props} variant="action" />;
}

export type MenuItemTone = "neutral" | "danger";

/**
 * A list of commands, opened from a trigger.
 *
 * A menu is not a listbox and not a set of tabs: its items DO something rather
 * than select something, which is why the roles are menu and menuitem and why
 * activating one closes the menu. Focus roves with the arrow keys and only one
 * item is ever in the tab order, so Tab leaves the menu rather than walking
 * through it. Escape closes and returns focus to the trigger.
 */
export interface MenuItemDescriptor {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  tone?: MenuItemTone;
  danger?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface MenuProps {
  items: MenuItemDescriptor[];
  open: boolean;
  /** Accessible name for the command list. */
  label: string;
  className?: string;
  placement?: PopoverPlacement;
  onOpenChange?: (open: boolean) => void;
  triggerRef?: RefObject<HTMLElement | null>;
}

export function Menu({ items, open, label, className, placement = "bottom-start", onOpenChange, triggerRef }: MenuProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const restoreTriggerFocusRef = useRef(true);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const floating = useFloatingLayer({ enabled: open, placement, triggerRef, layerRef: listRef });
  const { scope } = floating;
  const supportsEscapeClose = Boolean(onOpenChange);
  const supportsFocusReturn = Boolean(triggerRef);
  const enabled = items.filter((item) => !item.disabled);
  const [activeId, setActiveId] = useState<string | null>(null);
  const current = enabled.some((item) => item.id === activeId) ? activeId : enabled[0]?.id ?? null;

  useEffect(() => {
    if (!open) return;
    wasOpenRef.current = true;
    restoreTriggerFocusRef.current = true;
    const root = listRef.current;
    if (floating.readyForFocus && root && typeof document !== "undefined" && !root.contains(document.activeElement)) {
      (root.querySelector<HTMLElement>('[role="menuitem"][tabindex="0"]') ?? root)?.focus();
    }
    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || !onOpenChangeRef.current) return;
      if (listRef.current?.contains(event.target as Node)) return;
      event.preventDefault();
      restoreTriggerFocusRef.current = true;
      onOpenChangeRef.current(false);
      triggerRef?.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || listRef.current?.contains(target) || triggerRef?.current?.contains(target)) return;
      restoreTriggerFocusRef.current = false;
      onOpenChangeRef.current?.(false);
    };
    document.addEventListener("keydown", onDocumentKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onDocumentKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, triggerRef, floating.shouldPortal, floating.readyForFocus]);

  useEffect(() => {
    if (open || !wasOpenRef.current) {
      return;
    }
    wasOpenRef.current = false;
    if (restoreTriggerFocusRef.current) {
      triggerRef?.current?.focus();
    }
  }, [open, triggerRef]);

  if (!open) return null;

  const menuContent = (
    <div
      ref={listRef}
      role="menu"
      aria-label={label}
      className={cx("tcrn-menu", className)}
      data-menu="true"
      data-overlay-scope="menu"
      data-placement={placement}
      data-escape-close={supportsEscapeClose ? "implemented" : "requires-on-open-change"}
      data-focus-return={supportsFocusReturn ? "implemented" : "requires-trigger-ref"}
      data-overlay-boundary={floating.boundary}
      data-overlay-positioning={floating.shouldPortal ? "portal-fixed" : "inline-static"}
      data-overlay-placement-resolved={floating.position?.placement ?? placement}
      {...portalScopeAttributes(scope)}
      style={floating.shouldPortal ? {
        position: "fixed",
        left: `${floating.position?.left ?? 0}px`,
        top: `${floating.position?.top ?? 0}px`,
        visibility: floating.position ? "visible" : "hidden"
      } : undefined}
      tabIndex={enabled.length === 0 ? -1 : undefined}
      onKeyDown={(event) => {
        if (event.defaultPrevented) return;
        if (event.key === "Escape") {
          if (!onOpenChange) return;
          event.preventDefault();
          restoreTriggerFocusRef.current = true;
          onOpenChange(false);
          triggerRef?.current?.focus();
          return;
        }
        if (enabled.length === 0 || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const at = enabled.findIndex((item) => item.id === current);
        const index = event.key === "Home" ? 0 : event.key === "End" ? enabled.length - 1
          : (at + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
        const next = enabled[index];
        if (!next) return;
        setActiveId(next.id);
        listRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[items.indexOf(next)]?.focus();
      }}
    >
      {items.map((item) => {
        const resolvedTone: MenuItemTone = item.tone ?? (item.danger ? "danger" : "neutral");
        const hasDescription = item.description !== undefined && item.description !== null;
        return (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            className={cx(
              "tcrn-menu__item",
              item.id === current && "tcrn-menu__item--active",
              resolvedTone === "danger" && "tcrn-menu__item--danger",
              hasDescription && "tcrn-menu__item--described"
            )}
            disabled={item.disabled}
            tabIndex={item.id === current ? 0 : -1}
            data-menu-item-active={item.id === current ? "true" : undefined}
            data-menu-item-tone={resolvedTone === "danger" ? "danger" : undefined}
            onFocus={() => setActiveId(item.id)}
            onClick={() => {
              item.onSelect?.();
              restoreTriggerFocusRef.current = true;
              onOpenChange?.(false);
              triggerRef?.current?.focus();
            }}
          >
            {hasDescription ? (
              <>
                <span className="tcrn-menu__item-label">{item.label}</span>
                <span className="tcrn-menu__item-description">{item.description}</span>
              </>
            ) : (
              item.label
            )}
          </button>
        );
      })}
    </div>
  );

  return floating.shouldPortal && floating.portalRoot ? createPortal(menuContent, floating.portalRoot) : menuContent;
}

export type ConfirmTone = "warning" | "danger";

export interface ConfirmActionDialogProps {
  locale?: string;
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  open?: boolean;
  tone?: ConfirmTone;
  disabled?: boolean;
  disabledReason?: string;
  className?: string;
  triggerRef?: RefObject<HTMLElement | null>;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function ConfirmActionDialog({
  locale,
  title,
  message,
  confirmLabel,
  cancelLabel,
  open = true,
  tone = "danger",
  disabled,
  disabledReason,
  className,
  triggerRef,
  onOpenChange,
  onConfirm,
  onCancel
}: ConfirmActionDialogProps) {
  const copy = useOverlayCopy(locale);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  const canClose = Boolean(onOpenChange || onCancel);

  const handleDialogOpenChange = useCallback((nextOpen: boolean) => {
    if (!nextOpen) {
      onCancelRef.current?.();
    }
    onOpenChangeRef.current?.(nextOpen);
  }, []);

  const handleCancelClick = () => {
    onCancel?.();
    onOpenChange?.(false);
    triggerRef?.current?.focus();
  };

  const handleConfirmClick = () => {
    if (disabled) return;
    onConfirm?.();
  };

  return (
    <Dialog
      title={title}
      open={open}
      className={cx("tcrn-confirm-dialog", className)}
      initialFocusRef={cancelRef}
      triggerRef={triggerRef}
      onOpenChange={canClose ? handleDialogOpenChange : undefined}
    >
      <div className="tcrn-dialog__body">
        <Text>{message}</Text>
      </div>
      <div className="tcrn-dialog__actions">
        <Button
          ref={cancelRef}
          type="button"
          variant="secondary"
          onClick={handleCancelClick}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          disabled={disabled}
          disabledReason={disabled ? requiredText(disabledReason, copy.blocked) : undefined}
          variant={tone === "warning" ? "primary" : "danger"}
          onClick={handleConfirmClick}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}

export interface InlineConfirmBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  locale?: string;
  title?: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  tone?: ConfirmTone;
  open?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  onOpenChange?: (open: boolean) => void;
  triggerRef?: RefObject<HTMLElement | null>;
}

export function InlineConfirmBar({
  locale,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  open = true,
  disabled,
  disabledReason,
  onConfirm,
  onCancel,
  onOpenChange,
  triggerRef,
  className,
  onKeyDown,
  ...props
}: InlineConfirmBarProps) {
  const copy = useOverlayCopy(locale);
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef?.current?.focus();
      }
      return;
    }
    wasOpenRef.current = true;
    cancelRef.current?.focus();
  }, [open, triggerRef]);

  if (!open) {
    return null;
  }

  const handleCancel = () => {
    onCancel?.();
    onOpenChange?.(false);
    triggerRef?.current?.focus();
  };

  const handleConfirm = () => {
    if (disabled) return;
    onConfirm?.();
  };

  return (
    <div
      {...props}
      role={props.role ?? "region"}
      aria-labelledby={props["aria-labelledby"] ?? (title ? titleId : undefined)}
      aria-label={props["aria-label"] ?? (!title && !props["aria-labelledby"] ? confirmLabel : undefined)}
      aria-describedby={props["aria-describedby"] ?? messageId}
      className={cx("tcrn-inline-confirm-bar", `tcrn-inline-confirm-bar--${tone}`, className)}
      data-inline-confirm-bar="true"
      data-tone={tone}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.key !== "Escape") return;
        if (!onCancel && !onOpenChange) return;
        event.preventDefault();
        handleCancel();
      }}
    >
      <div className="tcrn-inline-confirm-bar__content">
        {title ? <p id={titleId} className="tcrn-inline-confirm-bar__title">{title}</p> : null}
        <div id={messageId} className="tcrn-inline-confirm-bar__message">{message}</div>
      </div>
      <div className="tcrn-inline-confirm-bar__actions">
        <Button
          ref={cancelRef}
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleCancel}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={disabled}
          disabledReason={disabled ? requiredText(disabledReason, copy.blocked) : undefined}
          variant={tone === "warning" ? "primary" : "danger"}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}
