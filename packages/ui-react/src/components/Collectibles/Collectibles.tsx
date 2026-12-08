import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode
} from "react";
import { cx, useInheritedLocale } from "../../utils.js";
import type { TcrnGyroController } from "./gyro.js";
import {
  guillochePath,
  renderCollectibleCardBackSvg,
  renderCollectibleCardFrameSvg,
  renderCollectibleEnvelopeSvg,
  renderCollectiblePackSvg,
  renderDialTicksSvg,
  tcrnCollectibleBackingSpecs,
  tcrnCollectibleCardBackSpecs,
  tcrnCollectibleTierSpecs,
  type CollectibleBackingSpec,
  type CollectibleCardBackSpec,
  type CollectibleEmblemKind
} from "./svg-engine.js";
import { tcrnCollectibleRarities, type CollectibleRarity } from "./types.js";

export { tcrnCollectibleRarities, type CollectibleRarity };

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grav: number;
  drag: number;
  size: number;
  col: string;
  rot: number;
  vrot: number;
  life: number;
  decay: number;
  shape: "foil" | "star" | "shard";
}

export interface CollectibleStageHandle {
  /** Emit micro sparks along the tear strip while dragging (> 35% threshold). */
  emitTearSpark: (progress: number, rarity: CollectibleRarity) => void;
  /** Fire finite GPU particle burst (stops at 0 rAF/s once particles settle). */
  fireParticles: (rarity: CollectibleRarity, originYRatio?: number, style?: "burst" | "shrapnel") => void;
  /** Trigger horizontal razor tear-slash beam across the stage. */
  triggerTearSlash: (rarity: CollectibleRarity) => void;
  /** Play dedicated SR / SSR / UR cut-in ceremony and return recommended card-flip delay in ms. */
  playCutIn: (rarity: CollectibleRarity, labels?: { sr?: string; ssr?: string; ur?: string }) => number;
  /** Trigger radial rarity burst halo behind the card. */
  triggerBurst: (rarity: CollectibleRarity) => void;
  /** Clear active cut-in overlays and pending timers. */
  clearEffects: () => void;
}

export interface CollectibleStageProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Layout presentation: inline studio card or fullscreen reveal overlay. Defaults to "inline". */
  presentation?: "inline" | "fullscreen";
  /** Optional eyebrow micro-label rendered at the top of the dark archival stage. */
  eyebrow?: ReactNode;
  /** Optional stage heading rendered in editorial serif. */
  title?: ReactNode;
  /** Optional right-aligned header controls (e.g. pack/tier selectors). */
  actions?: ReactNode;
  /** Optional secondary bar beneath header (e.g. native gyroscope bar + 2D tilt joystick). */
  gyroBar?: ReactNode;
  /** Optional ambient mineral glow tinted by the active rarity tier. */
  ambientRarity?: CollectibleRarity;
  /** Optional reduced-motion override applied directly to the stage subtree. */
  reducedMotion?: boolean;
  /** Optional callback fired on every active canvas particle rAF tick (and once with active=false when idle). */
  onFxFrame?: (active: boolean, frameCount: number) => void;
  /** Optional footer bar beneath the stage viewport. */
  footer?: ReactNode;
  /** Stage body content (packs, cards, or deck stacks). */
  children?: ReactNode;
}

const PARTICLE_PALETTES: Readonly<Record<CollectibleRarity, readonly string[]>> = {
  n: ["#e8e4da", "#b8b4a8"],
  r: ["#8cc4e8", "#d4b77b", "#ffffff"],
  sr: ["#d4b8f7", "#eef1f8", "#a87ce0", "#ffffff"],
  ssr: ["#fae6a8", "#e8b443", "#fff4cc", "#ffffff"],
  ur: ["#f5d896", "#e85d88", "#5cccb8", "#9a7ee0", "#ffffff"]
};

const SLASH_COLORS: Readonly<Record<CollectibleRarity, readonly [string, string]>> = {
  n: ["#e8e4da", "rgba(232,228,218,0.6)"],
  r: ["#8cc4e8", "rgba(128,179,212,0.8)"],
  sr: ["#d4b8f7", "rgba(154,108,224,0.92)"],
  ssr: ["#fae6a8", "rgba(236,182,64,0.95)"],
  ur: ["#f5d896", "rgba(232,93,136,0.96)"]
};

function renderRingSvg(c1: string, c2: string): string {
  return `<svg viewBox="0 0 240 240" width="100%" height="100%">
    <circle cx="120" cy="120" r="108" fill="none" stroke="${c1}" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.85"/>
    <circle cx="120" cy="120" r="92" fill="none" stroke="${c2}" stroke-width="2" opacity="0.9"/>
    <path d="${guillochePath(120, 120, 86, 22, 16, 160)}" fill="none" stroke="${c1}" stroke-width="0.9" opacity="0.72"/>
    ${renderDialTicksSvg(120, 120, 96, 105, 48, 4, c2, 0.85)}
  </svg>`;
}

function suffixSvgIds(svg: string, suffix: string): string {
  const ids = new Set<string>();
  const idRegex = /\bid="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = idRegex.exec(svg)) !== null) {
    ids.add(match[1]);
  }
  if (!ids.size) return svg;
  let out = svg;
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const next = `${id}-${suffix}`;
    out = out
      .replace(new RegExp(`\\bid="${escaped}"`, "g"), `id="${next}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, "g"), `url(#${next})`)
      .replace(new RegExp(`href="#${escaped}"`, "g"), `href="#${next}"`);
  }
  return out;
}

export const CollectibleStage = forwardRef<CollectibleStageHandle, CollectibleStageProps>(function CollectibleStage(
  {
    presentation = "inline",
    eyebrow,
    title,
    actions,
    gyroBar,
    ambientRarity,
    reducedMotion = false,
    onFxFrame,
    footer,
    children,
    className,
    ...props
  },
  ref
) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cutinRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef(0);
  const frameCountRef = useRef(0);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const onFxFrameRef = useRef(onFxFrame);
  onFxFrameRef.current = onFxFrame;

  const [shake, setShake] = useState<"" | "sr" | "ssr" | "ur">("");
  const [burstKey, setBurstKey] = useState<{ id: number; rarity: CollectibleRarity } | null>(null);

  const isReduced = () =>
    reducedRef.current ||
    (typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));

  const ensureCanvas = () => {
    const canvas = canvasRef.current;
    const viewport = viewportRef.current;
    if (!canvas || !viewport) return null;
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.5);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, rect };
  };

  const startLoop = () => {
    if (rafRef.current || typeof requestAnimationFrame !== "function") return;
    const tick = () => {
      const res = ensureCanvas();
      if (!res) {
        rafRef.current = 0;
        frameCountRef.current = 0;
        onFxFrameRef.current?.(false, 0);
        return;
      }
      const { ctx, rect } = res;
      ctx.clearRect(0, 0, rect.width, rect.height);
      const pts = particlesRef.current;
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.grav;
        p.vx *= p.drag;
        p.rot += p.vrot;
        p.life -= p.decay;
        if (p.life <= 0) {
          pts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        if (p.shape === "star") {
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            const r = k % 2 === 0 ? p.size * 1.45 : p.size * 0.4;
            if (k === 0) ctx.moveTo(Math.sin(a) * r, -Math.cos(a) * r);
            else ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "shard") {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.3);
          ctx.lineTo(p.size * 0.75, 0);
          ctx.lineTo(0, p.size * 1.3);
          ctx.lineTo(-p.size * 0.75, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
        }
        ctx.restore();
      }
      if (pts.length > 0) {
        frameCountRef.current += 1;
        onFxFrameRef.current?.(true, frameCountRef.current);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, rect.width, rect.height);
        rafRef.current = 0;
        frameCountRef.current = 0;
        onFxFrameRef.current?.(false, 0);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const clearEffects = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
    if (cutinRef.current) cutinRef.current.innerHTML = "";
    setShake("");
    setBurstKey(null);
  };

  const emitTearSpark = (progress: number, rarity: CollectibleRarity) => {
    if (isReduced()) return;
    const res = ensureCanvas();
    if (!res) return;
    const { rect } = res;
    const palette = PARTICLE_PALETTES[rarity];
    const x = rect.width / 2 - 110 + progress * 220;
    const y = rect.height * 0.24;
    for (let i = 0; i < 4; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.35) * 4.5,
        vy: -1.8 - Math.random() * 3.4,
        grav: 0.14,
        drag: 0.96,
        size: 2.2 + Math.random() * 2.5,
        col: palette[i % palette.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 0.85,
        decay: 0.04,
        shape: "star"
      });
    }
    if (particlesRef.current.length > 120) {
      particlesRef.current.splice(0, particlesRef.current.length - 120);
    }
    startLoop();
  };

  const fireParticles = (rarity: CollectibleRarity, originYRatio = 0.42, style: "burst" | "shrapnel" = "burst") => {
    if (isReduced()) return;
    const res = ensureCanvas();
    if (!res) return;
    const { rect } = res;
    const palette = PARTICLE_PALETTES[rarity];
    const counts =
      style === "shrapnel"
        ? { n: 18, r: 28, sr: 42, ssr: 54, ur: 68 }
        : { n: 14, r: 24, sr: 40, ssr: 56, ur: 72 };
    const ox = rect.width / 2;
    const oy = rect.height * originYRatio;
    for (let i = 0; i < counts[rarity]; i++) {
      const ang =
        style === "shrapnel"
          ? -Math.PI * 0.12 + (Math.random() - 0.5) * Math.PI * 1.4
          : Math.random() * Math.PI * 2;
      const spd = (style === "shrapnel" ? 3.2 : 2.6) + Math.random() * (rarity === "ur" ? 9.5 : rarity === "ssr" ? 7.8 : 5.8);
      const shape: Particle["shape"] =
        rarity === "ur" ? (i % 2 === 0 ? "shard" : "star") : rarity === "ssr" || rarity === "sr" ? (i % 3 === 0 ? "star" : "foil") : "foil";
      particlesRef.current.push({
        x: ox + (Math.random() - 0.5) * (style === "shrapnel" ? 190 : 70),
        y: oy + (Math.random() - 0.5) * 24,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (style === "shrapnel" ? 3.2 : 2.1),
        grav: shape === "foil" ? 0.12 : 0.08,
        drag: 0.978,
        size: (rarity === "ur" ? 3.4 : 2.6) + Math.random() * 4.4,
        col: palette[Math.floor(Math.random() * palette.length)],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.32,
        life: 1.0,
        decay: 0.014 + Math.random() * 0.015,
        shape
      });
    }
    if (particlesRef.current.length > 120) {
      particlesRef.current.splice(0, particlesRef.current.length - 120);
    }
    startLoop();
  };

  const triggerTearSlash = (rarity: CollectibleRarity) => {
    if (isReduced() || !cutinRef.current) return;
    const [col, glow] = SLASH_COLORS[rarity];
    const beam = document.createElement("div");
    beam.className = "tcrn-tear-slash-beam";
    beam.style.setProperty("--slash-col", col);
    beam.style.setProperty("--slash-glow", glow);
    cutinRef.current.appendChild(beam);
    timersRef.current.push(window.setTimeout(() => beam.remove(), 460));
  };

  const triggerBurst = (rarity: CollectibleRarity) => {
    if (rarity === "n" || isReduced()) return;
    setBurstKey({ id: Date.now(), rarity });
  };

  const playCutIn = (
    rarity: CollectibleRarity,
    labels?: { sr?: string; ssr?: string; ur?: string }
  ): number => {
    if (isReduced()) return 140;
    if (rarity === "n") return 110;
    if (rarity === "r") {
      fireParticles("r", 0.44, "burst");
      return 190;
    }
    const cutin = cutinRef.current;
    if (!cutin) return 140;

    if (rarity === "sr") {
      setShake("sr");
      const stamp = labels?.sr ?? "✦ SR · AMETHYST CROSS SLASH ✦";
      cutin.innerHTML = `
        <div class="tcrn-cutin-flash" style="background:radial-gradient(circle, rgba(195,166,230,0.45), transparent 70%);"></div>
        <div class="tcrn-sr-blade tcrn-sr-blade--a"></div>
        <div class="tcrn-sr-blade tcrn-sr-blade--b"></div>
        <div class="tcrn-cutin-ring" style="--ring-dur:1250ms;">${renderRingSvg("#d4b8f7", "#eef1f8")}</div>
        <div class="tcrn-cutin-stamp" style="--stamp-edge:#d4b8f7;--stamp-bg:rgba(42,22,68,0.88);--stamp-ink:#f5edff;--stamp-glow:rgba(154,108,224,0.65);--stamp-dur:1250ms;">${stamp}</div>
      `;
      fireParticles("sr", 0.46, "burst");
      timersRef.current.push(window.setTimeout(() => { if (cutinRef.current) cutinRef.current.innerHTML = ""; setShake(""); }, 1350));
      return 420;
    }

    if (rarity === "ssr") {
      setShake("ssr");
      const stamp = labels?.ssr ?? "❖ SSR · FLORENTINE GOLD CORONA ❖";
      cutin.innerHTML = `
        <div class="tcrn-cutin-flash" style="background:radial-gradient(circle, rgba(255,240,185,0.68), rgba(179,124,25,0.2) 55%, transparent 78%);"></div>
        <div class="tcrn-ssr-pillar"></div>
        <div class="tcrn-corona-rays" style="--ray-c1:rgba(250,226,144,0.48);--ray-dur:1650ms;"></div>
        <div class="tcrn-cutin-ring" style="--ring-dur:1650ms;">${renderRingSvg("#fae6a8", "#e8b443")}</div>
        <div class="tcrn-cutin-ring tcrn-cutin-ring--ccw" style="--ring-dur:1650ms;">${renderRingSvg("#fff4cc", "#c99634")}</div>
        <div class="tcrn-cutin-stamp" style="--stamp-edge:#fae6a8;--stamp-bg:rgba(68,42,6,0.92);--stamp-ink:#fff7d6;--stamp-glow:rgba(236,182,64,0.78);--stamp-dur:1650ms;">${stamp}</div>
      `;
      fireParticles("ssr", 0.44, "burst");
      timersRef.current.push(window.setTimeout(() => fireParticles("ssr", 0.25, "shrapnel"), 340));
      timersRef.current.push(window.setTimeout(() => { if (cutinRef.current) cutinRef.current.innerHTML = ""; setShake(""); }, 1780));
      return 620;
    }

    // UR: Gold Glint -> Prismatic Opal Shatter + 3-Ring Ascension
    setShake("ssr");
    cutin.innerHTML = `
      <div class="tcrn-cutin-flash" style="background:radial-gradient(circle, rgba(255,244,200,0.72), transparent 65%);"></div>
      <div class="tcrn-ssr-pillar"></div>
    `;
    fireParticles("ssr", 0.45, "burst");

    timersRef.current.push(
      window.setTimeout(() => {
        if (!cutinRef.current) return;
        setShake("ur");
        const stamp = labels?.ur ?? "★ UR · CRIMSON OPAL PRISM CROWN ★";
        cutinRef.current.innerHTML = `
          <div class="tcrn-cutin-flash" style="background:radial-gradient(circle, rgba(255,245,235,0.86), rgba(217,75,107,0.42) 48%, transparent 78%);"></div>
          <div class="tcrn-corona-rays" style="--ray-c1:rgba(232,93,136,0.42);--ray-dur:2100ms;"></div>
          <div class="tcrn-cutin-ring" style="--ring-dur:2100ms;">${renderRingSvg("#f5d896", "#e85d88")}</div>
          <div class="tcrn-cutin-ring tcrn-cutin-ring--ccw" style="--ring-dur:2100ms;">${renderRingSvg("#5cccb8", "#9a7ee0")}</div>
          <svg class="tcrn-ur-shatter" viewBox="0 0 300 300">
            <g stroke="#fff8e8" stroke-linecap="round" fill="none">
              <path d="M150 150 L44 38 M150 150 L262 52 M150 150 L276 178 M150 150 L218 274 M150 150 L62 256 M150 150 L26 134" stroke-width="2.4" opacity="0.95"/>
              <path d="M150 150 L98 22 M150 150 L212 20 M150 150 L282 114 M150 150 L144 282 M150 150 L36 204" stroke="#f5d896" stroke-width="1.4" opacity="0.82"/>
              <polygon points="150,86 198,150 150,214 102,150" stroke="#e85d88" stroke-width="2" fill="rgba(255,244,220,0.14)"/>
              <polygon points="150,104 184,150 150,196 116,150" stroke="#5cccb8" stroke-width="1.5"/>
            </g>
          </svg>
          <div class="tcrn-cutin-stamp" style="--stamp-edge:#f5d896;--stamp-bg:linear-gradient(90deg,rgba(98,18,40,0.94),rgba(58,28,76,0.94));--stamp-ink:#fff5e6;--stamp-glow:rgba(232,93,136,0.88);--stamp-dur:2100ms;">${stamp}</div>
        `;
        fireParticles("ur", 0.45, "burst");
        timersRef.current.push(window.setTimeout(() => fireParticles("ur", 0.35, "shrapnel"), 280));
      }, 340)
    );
    timersRef.current.push(window.setTimeout(() => { if (cutinRef.current) cutinRef.current.innerHTML = ""; setShake(""); }, 2480));
    return 880;
  };

  useImperativeHandle(ref, () => ({
    emitTearSpark,
    fireParticles,
    triggerTearSlash,
    playCutIn,
    triggerBurst,
    clearEffects
  }));

  useEffect(
    () => () => {
      for (const id of timersRef.current) clearTimeout(id);
      if (rafRef.current && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafRef.current);
    },
    []
  );

  return (
    <section
      {...props}
      className={cx(
        "tcrn-collectible-stage",
        `tcrn-collectible-stage--${presentation}`,
        ambientRarity && `tcrn-collectible-stage--${ambientRarity}`,
        reducedMotion && "tcrn-collectible-stage--reduced",
        className
      )}
      data-tcrn-theme="dark"
      data-collectible-stage="true"
      data-presentation={presentation}
      data-ambient-rarity={ambientRarity}
    >
      {eyebrow || title || actions ? (
        <header className="tcrn-collectible-stage__head">
          {(eyebrow || title) ? (
            <div className="tcrn-collectible-stage__meta">
              {eyebrow ? <div className="tcrn-collectible-stage__eyebrow">{eyebrow}</div> : null}
              {title ? <div className="tcrn-collectible-stage__title">{title}</div> : null}
            </div>
          ) : null}
          {actions ? <div className="tcrn-collectible-stage__actions">{actions}</div> : null}
        </header>
      ) : null}
      {gyroBar ? <div className="tcrn-collectible-stage__gyro-bar">{gyroBar}</div> : null}
      <div
        ref={viewportRef}
        className={cx(
          "tcrn-collectible-stage__viewport",
          shake && `tcrn-collectible-stage__viewport--shake-${shake}`
        )}
      >
        <canvas ref={canvasRef} className="tcrn-collectible-stage__canvas" aria-hidden="true" />
        <div ref={cutinRef} className="tcrn-collectible-stage__cutin" aria-hidden="true" />
        {burstKey ? (
          <div
            key={burstKey.id}
            className={cx("tcrn-collectible-stage__burst", `tcrn-collectible-stage__burst--${burstKey.rarity}`)}
            aria-hidden="true"
          />
        ) : null}
        <div className="tcrn-collectible-stage__content">{children}</div>
      </div>
      {footer ? <footer className="tcrn-collectible-stage__footer">{footer}</footer> : null}
    </section>
  );
});

export interface RarityBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** One of the five canonical mineral rarity tiers. */
  rarity: CollectibleRarity;
  /** Visual size of the badge. Defaults to "md". */
  size?: "sm" | "md";
  /** Surface emphasis: "soft" (tinted mineral badge) or "solid" (deep ink fill with white text). Defaults to "soft". */
  variant?: "soft" | "solid";
  /** Optional custom label; defaults to the uppercase tier code (N / R / SR / SSR / UR). */
  children?: ReactNode;
}

export function RarityBadge({
  rarity,
  size = "md",
  variant = "soft",
  children,
  className,
  ...props
}: RarityBadgeProps) {
  return (
    <span
      {...props}
      className={cx(
        "tcrn-rarity-badge",
        `tcrn-rarity-badge--${rarity}`,
        `tcrn-rarity-badge--${size}`,
        `tcrn-rarity-badge--${variant}`,
        className
      )}
      data-rarity-badge={rarity}
      data-rarity-variant={variant}
    >
      {children ?? rarity.toUpperCase()}
    </span>
  );
}

export interface TactileCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Rarity tier controlling mineral frame, metallic leaf, and holographic diffraction. */
  rarity: CollectibleRarity;
  /** Visual width preset maintaining strict 1:2 aspect ratio ("fluid" fills container width; "zoom" is 270x540). Defaults to "md". */
  size?: "fluid" | "sm" | "md" | "lg" | "zoom";
  /** Primary specimen title rendered inside the engraved cardstock plate. */
  title: string;
  /** Edition subtitle printed beside the title. */
  edition?: string;
  /** Metadata line printed below the title rule. */
  metaLine?: string;
  /** Serial stamp shown in the upper scene window. */
  serial?: string;
  /** Optional micro-engraved backing pattern (1..24). Defaults to archival linen. */
  backingSpec?: CollectibleBackingSpec;
  /** Optional 4-way symmetric engraved card back spec. Defaults to tier-matched back. */
  cardBackSpec?: CollectibleCardBackSpec;
  /** Optional 3-column snapshot strip on the front cardstock plate. */
  snapshot?: readonly [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  /** Optional archival note label & quote. */
  quoteLabel?: string;
  quote?: string;
  /** Optional surrounding quote brackets (e.g. ["「", "」"]). Defaults to null (no hardcoded brackets). */
  quoteBrackets?: readonly [string, string] | null;
  /** Optional six-axis radar stat labels & values. */
  statLabels?: readonly [string, string, string, string, string, string];
  stats?: readonly [number, number, number, number, number, number];
  /** Optional trait badges shown in the bottom bar. */
  tagLabel?: string;
  tags?: readonly [string, string][];
  moreLabel?: string;
  /** Optional React content rendered inside the exact 297x158 upper scene window beneath the engraved frame & serial stamp. */
  sceneContent?: ReactNode;
  /** Optional custom inline SVG fragments rendered inside the upper scene window. */
  sceneSvg?: string;
  /** Optional raster/SVG artwork href rendered inside the upper scene window. */
  sceneImageHref?: string;
  /** Optional interactive corner overlay (e.g. favorite star button) pinned to the front upper-right corner. */
  cornerAction?: ReactNode;
  /** Optional custom front content replacing the generated SVG frame. */
  frontContent?: ReactNode;
  /** Optional custom reverse-side content replacing the generated SVG card back. */
  backContent?: ReactNode;
  /** Controlled flipped state (true shows the card back; false shows the revealed front). */
  flipped?: boolean;
  /** Uncontrolled initial flipped state. */
  defaultFlipped?: boolean;
  /** Use 540-degree dramatic spin for UR tier when revealing the front face. */
  urSpin?: boolean;
  /** Disable dramatic UR spin when reduced motion is active. */
  reducedMotion?: boolean;
  /** Play one-shot metallic sheen sweep across the front face. */
  showSweep?: boolean;
  /** Enables click / keyboard toggle between front and back faces. */
  flippable?: boolean;
  /** Callback invoked when the user flips the card. */
  onFlipChange?: (flipped: boolean) => void;
  /** Enables pointer-driven 3D tilt and specular sheen (default true). */
  interactiveTilt?: boolean;
  /** Optional shared TcrnGyroController for native DeviceOrientation tilt. */
  gyroController?: TcrnGyroController | null;
  /** Accessible label for interactive flippable cards. */
  flipLabel?: string;
}

export function TactileCard({
  rarity,
  size = "md",
  title,
  edition,
  metaLine,
  serial,
  backingSpec,
  cardBackSpec,
  snapshot,
  quoteLabel,
  quote,
  quoteBrackets = null,
  statLabels,
  stats,
  tagLabel,
  tags,
  moreLabel,
  sceneContent,
  sceneSvg,
  sceneImageHref,
  cornerAction,
  frontContent,
  backContent,
  flipped: controlledFlipped,
  defaultFlipped = false,
  urSpin = false,
  reducedMotion = false,
  showSweep = false,
  flippable = false,
  onFlipChange,
  interactiveTilt = true,
  gyroController,
  flipLabel,
  className,
  onPointerMove,
  onPointerLeave,
  onClick,
  onKeyDown,
  ...props
}: TactileCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // Without tags the card prints its tier's demo tags in the language of the ProductShell it sits
  // in, and the Chinese ones outside a shell (TCRN-DS-STORY-191).
  const shellLocale = useInheritedLocale(undefined);
  const [uncontrolledFlipped, setUncontrolledFlipped] = useState(defaultFlipped);
  const [tilting, setTilting] = useState(false);
  const isFlipped = controlledFlipped ?? uncontrolledFlipped;
  const isRevealed = !isFlipped;
  const tiltRef = useRef<HTMLDivElement | null>(null);

  const resolvedBackSpec =
    cardBackSpec ?? tcrnCollectibleCardBackSpecs[1 + tcrnCollectibleRarities.indexOf(rarity)];

  const frontSvg = useMemo(
    () =>
      frontContent
        ? null
        : renderCollectibleCardFrameSvg({
            uid: `cf-${uid}`,
            rarity,
            backingSpec: backingSpec ?? tcrnCollectibleBackingSpecs[0],
            title,
            edition,
            metaLine,
            serial,
            snapshot,
            quoteLabel,
            quote,
            quoteBrackets,
            statLabels,
            stats,
            tagLabel,
            tags,
            moreLabel,
            sceneSvg,
            sceneImageHref,
            transparentSceneWindow: Boolean(sceneContent),
            locale: shellLocale
          }),
    [
      uid,
      shellLocale,
      frontContent,
      rarity,
      backingSpec,
      title,
      edition,
      metaLine,
      serial,
      snapshot,
      quoteLabel,
      quote,
      quoteBrackets,
      statLabels,
      stats,
      tagLabel,
      tags,
      moreLabel,
      sceneSvg,
      sceneImageHref,
      sceneContent
    ]
  );

  const backSvg = useMemo(
    () => (backContent ? null : renderCollectibleCardBackSvg(resolvedBackSpec, `cb-${uid}`)),
    [uid, backContent, resolvedBackSpec]
  );

  useEffect(() => {
    if (!gyroController || !tiltRef.current) return;
    return gyroController.register(tiltRef.current, { scale: 1, parallaxPx: 8 });
  }, [gyroController]);

  const applyPointerTilt = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!interactiveTilt || !tiltRef.current) return;
    const rect = tiltRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    setTilting(true);
    gyroController?.setPointerOverride(tiltRef.current, true);
    tiltRef.current.style.setProperty("--rx", `${((0.5 - py) * 15).toFixed(2)}deg`);
    tiltRef.current.style.setProperty("--ry", `${((px - 0.5) * 17).toFixed(2)}deg`);
    tiltRef.current.style.setProperty("--gx", `${((px - 0.5) * 8).toFixed(2)}px`);
    tiltRef.current.style.setProperty("--gy", `${((py - 0.5) * 8).toFixed(2)}px`);
    tiltRef.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    tiltRef.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    tiltRef.current.style.setProperty("--sheen-op", "1");
  };

  const resetPointerTilt = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    if (!interactiveTilt || !tiltRef.current) return;
    setTilting(false);
    gyroController?.setPointerOverride(tiltRef.current, false);
    if (!gyroController?.enabled) {
      tiltRef.current.style.setProperty("--rx", "0deg");
      tiltRef.current.style.setProperty("--ry", "0deg");
      tiltRef.current.style.setProperty("--gx", "0px");
      tiltRef.current.style.setProperty("--gy", "0px");
      tiltRef.current.style.setProperty("--sheen-op", "0");
    }
  };

  const toggleFlip = () => {
    if (!flippable) return;
    const next = !isFlipped;
    if (controlledFlipped === undefined) setUncontrolledFlipped(next);
    onFlipChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!flippable) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleFlip();
    }
  };

  const useUrSpin = urSpin && rarity === "ur" && !reducedMotion;

  return (
    <div
      {...props}
      role={flippable ? "button" : props.role}
      tabIndex={flippable ? (props.tabIndex ?? 0) : props.tabIndex}
      aria-pressed={flippable ? isFlipped : undefined}
      aria-label={flippable ? (flipLabel ?? title) : props["aria-label"]}
      className={cx(
        "tcrn-tactile-card",
        `tcrn-tactile-card--${rarity}`,
        `tcrn-tactile-card--${size}`,
        isRevealed && (useUrSpin ? "tcrn-tactile-card--revealed-ur" : "tcrn-tactile-card--revealed"),
        flippable && "tcrn-tactile-card--flippable",
        className
      )}
      data-tactile-card="true"
      data-rarity={rarity}
      data-flipped={isFlipped ? "true" : "false"}
      onPointerMove={applyPointerTilt}
      onPointerLeave={resetPointerTilt}
      onClick={(event) => {
        onClick?.(event);
        toggleFlip();
      }}
      onKeyDown={handleKeyDown}
    >
      <div ref={tiltRef} className={cx("tcrn-tactile-tilt tcrn-tactile-card__tilt", tilting && "tcrn-tactile-tilt--active")}>
        <div className="tcrn-tactile-card__inner">
          <div className="tcrn-tactile-card__face tcrn-tactile-card__back" aria-hidden={!isFlipped}>
            {backContent ?? (
              <div className="tcrn-tactile-card__svg" dangerouslySetInnerHTML={{ __html: backSvg ?? "" }} />
            )}
            <div className="tcrn-tactile-sheen" aria-hidden="true" />
          </div>
          <div className="tcrn-tactile-card__face tcrn-tactile-card__front" aria-hidden={isFlipped}>
            {!frontContent && sceneContent ? (
              <div className="tcrn-tactile-card__scene-slot">{sceneContent}</div>
            ) : null}
            {frontContent ?? (
              <div
                className={cx("tcrn-tactile-card__svg", Boolean(sceneContent) && "tcrn-tactile-card__svg--overlay")}
                dangerouslySetInnerHTML={{ __html: frontSvg ?? "" }}
              />
            )}
            {cornerAction ? (
              <div
                className="tcrn-tactile-card__corner-action"
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
              >
                {cornerAction}
              </div>
            ) : null}
            {showSweep ? (
              <div className={cx("tcrn-reveal-sweep", rarity === "ur" && "tcrn-reveal-sweep--double")} aria-hidden="true" />
            ) : null}
            <div className="tcrn-tactile-sheen" aria-hidden="true" />
            {(rarity === "ssr" || rarity === "ur") ? <div className="tcrn-tactile-holo" aria-hidden="true" /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export type FoilPackVariant = "foil" | "envelope";

export interface FoilPackProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Packaging style: 40-tooth crimped foil pouch or wax-sealed archival gift envelope. */
  variant?: FoilPackVariant;
  /** Rarity tier of the pack foil (controls foil metal, stars, and glow). */
  rarity?: CollectibleRarity;
  /** Optional preview tier for the tear slit glow & rupture energy. */
  previewRarity?: CollectibleRarity;
  /** Size preset ("md" = 240x346 full stage, "sm" = 176x254 gallery, "fluid" = 100% responsive 240:346). */
  size?: "fluid" | "sm" | "md";
  /** Central Guilloché medallion emblem. */
  crest?: CollectibleEmblemKind;
  /** Optional custom inline SVG medallion artwork replacing the built-in emblem. */
  emblemSvg?: string;
  /** Optional full custom SVG markup overriding the generated pouch/envelope SVG. */
  customSvg?: string;
  /** Top micro-label printed inside the engraved pack frame. */
  eyebrow?: string;
  /** Primary printed title on the pack face. */
  title: string;
  /** Optional subtitle printed in the cartouche. */
  subtitle?: string;
  /** Optional tier pill override. */
  tierPillLabel?: string;
  /** Optional card-count stamp (e.g. "1 CARD", "10 CARDS"). */
  countLabel?: string;
  /** Optional floating corner badge (e.g. "×10"). */
  cornerBadge?: ReactNode;
  /** Optional floating hint pill shown above interactive tearable packs. */
  hintText?: string;
  /** Accessible label for the interactive tear strip. */
  tearLabel?: string;
  /** Optional custom surface ink palette overrides supplied by consumer. */
  palette?: { base?: string; accent?: string; foil?: string; bg?: string; flap?: string; gold?: string; wax?: string };
  /** Whether tearing interaction is active (default true for md, false for sm/fluid gallery). */
  tearable?: boolean;
  /** Controlled torn state. */
  torn?: boolean;
  /** Uncontrolled initial torn state. */
  defaultTorn?: boolean;
  /** Skip multi-step jitter animation when reduced motion is enabled. */
  reducedMotion?: boolean;
  /** Drag rupture threshold (default 0.62, matching the acceptance studio). */
  tearThreshold?: number;
  /** Callback fired progressively when dragging past 35% charge threshold. */
  onTearSpark?: (progress: number) => void;
  /** Callback fired immediately upon rupture completion. */
  onTearComplete?: () => void;
  /** Optional shared TcrnGyroController for native DeviceOrientation tilt. */
  gyroController?: TcrnGyroController | null;
}

export const FoilPack = forwardRef<{ triggerAutoTear: () => void }, FoilPackProps>(function FoilPack(
  {
    variant = "foil",
    rarity = "sr",
    previewRarity,
    size = "md",
    crest = "radio",
    emblemSvg,
    customSvg,
    eyebrow = "SERIES I",
    title,
    subtitle = "",
    tierPillLabel,
    countLabel = "1 CARD",
    cornerBadge,
    hintText,
    tearLabel = "Slide right across perforation to tear",
    palette,
    tearable = size === "md",
    torn: controlledTorn,
    defaultTorn = false,
    reducedMotion = false,
    tearThreshold = 0.62,
    onTearSpark,
    onTearComplete,
    gyroController,
    className,
    style,
    ...props
  },
  ref
) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // Without tierPillLabel a foil pack prints its tier's name in the language of the ProductShell it
  // sits in, and the Chinese one outside a shell (TCRN-DS-STORY-191).
  const shellLocale = useInheritedLocale(undefined);
  const effectivePreview = previewRarity ?? rarity;
  const previewTier = tcrnCollectibleTierSpecs[effectivePreview];
  const [uncontrolledTorn, setUncontrolledTorn] = useState(defaultTorn);
  const [exiting, setExiting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [charged, setCharged] = useState(false);
  const [tilting, setTilting] = useState(false);
  const isTorn = controlledTorn ?? uncontrolledTorn;

  const packRef = useRef<HTMLDivElement | null>(null);
  const topStripRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const slitRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startX: number; pct: number; lastSpark: number } | null>(null);
  const timersRef = useRef<number[]>([]);
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    if (!controlledTorn) {
      setExiting(false);
      setCharged(false);
      setDragging(false);
      if (topStripRef.current) topStripRef.current.style.transform = "";
      if (bodyRef.current) bodyRef.current.style.transform = "";
      if (slitRef.current) {
        slitRef.current.style.width = "0%";
        slitRef.current.style.opacity = "0";
      }
    }
  }, [controlledTorn]);

  useEffect(() => {
    if (!gyroController || !packRef.current) return;
    return gyroController.register(packRef.current, { scale: 1, parallaxPx: 9 });
  }, [gyroController]);

  useEffect(() => () => { for (const id of timersRef.current) clearTimeout(id); }, []);

  // Generate distinct SVG IDs for body and tear strip layers so DOM never contains duplicate IDs.
  const { bodySvg, topStripSvg } = useMemo(() => {
    if (customSvg) {
      return {
        bodySvg: customSvg,
        topStripSvg: tearable ? suffixSvgIds(customSvg, `${uid}-top`) : ""
      };
    }
    if (variant === "envelope") {
      const renderEnv = (idSuffix: string, safeEmblem?: string) =>
        renderCollectibleEnvelopeSvg({
          uid: `env-${uid}-${idSuffix}`,
          rarity,
          topTag: eyebrow,
          crest,
          emblemSvg: safeEmblem,
          palette: palette
            ? {
                bg: palette.bg ?? palette.base,
                flap: palette.flap ?? palette.base,
                gold: palette.gold ?? palette.foil,
                wax: palette.wax ?? palette.accent
              }
            : undefined,
          title,
          subtitle,
          pillLabel: tierPillLabel ?? "GIFT SEAL",
          countLabel
        });
      return {
        bodySvg: renderEnv("body", emblemSvg),
        topStripSvg: tearable ? renderEnv("top", emblemSvg ? suffixSvgIds(emblemSvg, `${uid}-top`) : undefined) : ""
      };
    }
    const renderFoil = (idSuffix: string, splitTearStrip: boolean, safeEmblem?: string) =>
      renderCollectiblePackSvg({
        uid: `pk-${uid}-${idSuffix}`,
        rarity,
        baseHex: palette?.base ?? "#133c3b",
        accentHex: palette?.accent ?? "#5cb5aa",
        foilHex: palette?.foil ?? "#e8d5a3",
        crest,
        emblemSvg: safeEmblem,
        topTag: eyebrow,
        title,
        subtitle,
        tierPillLabel,
        countLabel,
        splitTearStrip,
        locale: shellLocale
      });
    return {
      bodySvg: renderFoil("body", false, emblemSvg),
      topStripSvg: tearable ? renderFoil("top", true, emblemSvg ? suffixSvgIds(emblemSvg, `${uid}-top`) : undefined) : ""
    };
  }, [
    customSvg,
    tearable,
    uid,
    shellLocale,
    variant,
    rarity,
    title,
    subtitle,
    tierPillLabel,
    countLabel,
    palette,
    crest,
    emblemSvg,
    eyebrow
  ]);

  const executeRupture = () => {
    if (isTorn) return;
    setDragging(false);
    setCharged(true);
    if (topStripRef.current) topStripRef.current.style.transform = "";
    if (bodyRef.current) bodyRef.current.style.transform = "";
    if (slitRef.current) {
      slitRef.current.style.width = "96%";
      slitRef.current.style.opacity = "1";
    }
    if (controlledTorn === undefined) setUncontrolledTorn(true);
    const reduced =
      reducedRef.current ||
      (typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
    timersRef.current.push(window.setTimeout(() => setExiting(true), reduced ? 100 : 280));
    onTearComplete?.();
  };

  const triggerAutoTear = () => {
    if (isTorn) return;
    const reduced =
      reducedRef.current ||
      (typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches));
    if (reduced) {
      executeRupture();
      return;
    }
    setDragging(true);
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      timersRef.current.push(
        window.setTimeout(() => {
          const p = s / steps;
          const eased = 1 - Math.pow(1 - p, 2);
          if (topStripRef.current) {
            topStripRef.current.style.transform = `translate(${(eased * 44).toFixed(1)}px, ${(-eased * 22).toFixed(1)}px) rotate(${(eased * 11).toFixed(1)}deg)`;
          }
          if (bodyRef.current) {
            bodyRef.current.style.transform = `translate(${((s % 2 ? 1 : -1) * eased * 2.5).toFixed(1)}px, ${(eased * 3).toFixed(1)}px)`;
          }
          if (slitRef.current) {
            slitRef.current.style.width = `${(eased * 94).toFixed(1)}%`;
            slitRef.current.style.opacity = String(Math.min(1, eased * 1.5));
          }
          if (eased > 0.3) {
            setCharged(true);
            onTearSpark?.(eased);
          }
          if (s === steps) executeRupture();
        }, s * 28)
      );
    }
  };

  useImperativeHandle(ref, () => ({ triggerAutoTear }));

  const handlePointerMovePack = (event: PointerEvent<HTMLDivElement>) => {
    if (!packRef.current || dragging) return;
    const rect = packRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    setTilting(true);
    gyroController?.setPointerOverride(packRef.current, true);
    packRef.current.style.setProperty("--rx", `${((0.5 - py) * 15).toFixed(2)}deg`);
    packRef.current.style.setProperty("--ry", `${((px - 0.5) * 17).toFixed(2)}deg`);
    packRef.current.style.setProperty("--gx", `${((px - 0.5) * 9).toFixed(2)}px`);
    packRef.current.style.setProperty("--gy", `${((py - 0.5) * 9).toFixed(2)}px`);
    packRef.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    packRef.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    packRef.current.style.setProperty("--sheen-op", "1");
  };

  const handlePointerLeavePack = () => {
    if (!packRef.current) return;
    setTilting(false);
    gyroController?.setPointerOverride(packRef.current, false);
    if (!gyroController?.enabled) {
      packRef.current.style.setProperty("--rx", "0deg");
      packRef.current.style.setProperty("--ry", "0deg");
      packRef.current.style.setProperty("--gx", "0px");
      packRef.current.style.setProperty("--gy", "0px");
      packRef.current.style.setProperty("--sheen-op", "0");
    }
  };

  const handleTrackDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (isTorn || !tearable) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { startX: event.clientX, pct: 0, lastSpark: 0 };
    setDragging(true);
  };

  const handleTrackMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragRef.current || isTorn) return;
    const dx = Math.max(0, event.clientX - dragRef.current.startX);
    const pct = Math.min(1, dx / 185);
    dragRef.current.pct = pct;
    if (topStripRef.current) {
      topStripRef.current.style.transform = `translate(${(pct * 38).toFixed(1)}px, ${(-pct * 20).toFixed(1)}px) rotate(${(pct * 10.5).toFixed(1)}deg)`;
    }
    if (slitRef.current) {
      slitRef.current.style.width = `${(pct * 94).toFixed(1)}%`;
      slitRef.current.style.opacity = String(Math.min(1, pct * 1.5));
    }
    if (pct > 0.35) {
      setCharged(true);
      const jitter = (Math.random() - 0.5) * pct * 5;
      if (bodyRef.current) bodyRef.current.style.transform = `translate(${jitter.toFixed(1)}px, ${(pct * 3).toFixed(1)}px)`;
      const now = performance.now();
      if (now - dragRef.current.lastSpark > 55) {
        dragRef.current.lastSpark = now;
        onTearSpark?.(pct);
      }
    } else {
      setCharged(false);
      if (bodyRef.current) bodyRef.current.style.transform = "";
    }
  };

  const handleTrackUp = () => {
    if (!dragRef.current || isTorn) return;
    const { pct } = dragRef.current;
    dragRef.current = null;
    if (bodyRef.current) bodyRef.current.style.transform = "";
    if (pct >= tearThreshold) {
      executeRupture();
    } else {
      setCharged(false);
      setDragging(false);
      if (topStripRef.current) topStripRef.current.style.transform = "";
      if (slitRef.current) {
        slitRef.current.style.width = "0%";
        slitRef.current.style.opacity = "0";
      }
    }
  };

  const mergedStyle: CSSProperties = {
    ...style,
    ...({
      "--pack-charge-glow": previewTier.glow,
      "--tcrn-pack-slit": previewTier.slit
    } as CSSProperties)
  };

  return (
    <div
      {...props}
      ref={packRef}
      style={mergedStyle}
      className={cx(
        "tcrn-foil-pack",
        "tcrn-tactile-tilt",
        `tcrn-foil-pack--${variant}`,
        `tcrn-foil-pack--${size}`,
        tilting && "tcrn-tactile-tilt--active",
        charged && "tcrn-foil-pack--charged",
        exiting && "tcrn-foil-pack--exiting",
        className
      )}
      data-foil-pack="true"
      data-pack-variant={variant}
      data-torn={isTorn ? "true" : "false"}
      onPointerMove={handlePointerMovePack}
      onPointerLeave={handlePointerLeavePack}
    >
      {hintText && !isTorn ? <div className="tcrn-foil-pack__hint">{hintText}</div> : null}
      {cornerBadge ? <div className="tcrn-foil-pack__badge">{cornerBadge}</div> : null}

      {tearable ? (
        <>
          <div
            ref={bodyRef}
            className={cx("tcrn-foil-pack__layer tcrn-foil-pack__body", isTorn && "tcrn-foil-pack__body--split")}
            dangerouslySetInnerHTML={{ __html: bodySvg }}
          />
          <div
            ref={topStripRef}
            className={cx(
              "tcrn-foil-pack__layer tcrn-foil-pack__top-strip",
              dragging && "tcrn-foil-pack__top-strip--dragging",
              isTorn && "tcrn-foil-pack__top-strip--ripped"
            )}
            dangerouslySetInnerHTML={{ __html: topStripSvg }}
          />
          <div ref={slitRef} className="tcrn-foil-pack__slit-glow" style={{ width: "0%", opacity: 0 }} aria-hidden="true" />
          <button
            type="button"
            className="tcrn-foil-pack__track"
            disabled={isTorn}
            aria-label={tearLabel}
            onPointerDown={handleTrackDown}
            onPointerMove={handleTrackMove}
            onPointerUp={handleTrackUp}
            onPointerCancel={handleTrackUp}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                triggerAutoTear();
              }
            }}
          />
        </>
      ) : (
        <div className="tcrn-foil-pack__layer" dangerouslySetInnerHTML={{ __html: bodySvg }} />
      )}

      <div className="tcrn-tactile-sheen" aria-hidden="true" />
      {(rarity === "ur" || effectivePreview === "ur") ? <div className="tcrn-tactile-holo" aria-hidden="true" /> : null}
    </div>
  );
});

export interface CardDeckItem {
  id: string;
  rarity: CollectibleRarity;
  title: string;
  edition?: string;
  metaLine?: string;
  serial?: string;
  backingSpec?: CollectibleBackingSpec;
  cardBackSpec?: CollectibleCardBackSpec;
  snapshot?: readonly [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  quoteLabel?: string;
  quote?: string;
  quoteBrackets?: readonly [string, string] | null;
  statLabels?: readonly [string, string, string, string, string, string];
  stats?: readonly [number, number, number, number, number, number];
  tagLabel?: string;
  tags?: readonly [string, string][];
  moreLabel?: string;
  sceneContent?: ReactNode;
  sceneSvg?: string;
  sceneImageHref?: string;
  cornerAction?: ReactNode;
  frontContent?: ReactNode;
  backContent?: ReactNode;
}

export interface CardDeckStackProps extends HTMLAttributes<HTMLDivElement> {
  /** Ordered cards revealed in the stack (e.g. 10-pull deck). */
  items: readonly CardDeckItem[];
  /** Controlled active card index. */
  activeIndex?: number;
  /** Callback when the user advances or selects another card. */
  onActiveIndexChange?: (index: number) => void;
  /** Callback fired right before the active card flips (use to trigger stage Cut-In). Return flip delay in ms. */
  onBeforeFlip?: (item: CardDeckItem) => number | void;
  /** Callback fired when a user clicks a card in the summary grid. */
  onInspectSummaryCard?: (item: CardDeckItem) => void;
  /** Callback fired when user requests replaying the deck. */
  onReplay?: () => void;
  /** Label for skipping straight to summary grid. */
  skipLabel?: string;
  /** Label for flipping / advancing primary button. */
  flipActionLabel?: string;
  /** Label for swiping to the next card. */
  nextLabel?: string;
  /** Label for the replay deck button in summary view. */
  replayLabel?: string;
  /** Optional heading rendered above the summary grid. */
  summaryTitle?: ReactNode;
  /** Optional footer actions rendered beneath the summary grid. */
  summaryFooter?: ReactNode;
  /** Hint caption beneath the deck pile. */
  hintLabel?: string;
  /** Accessible label for the deck progress beads. */
  deckProgressLabel?: string;
  /** Reduced-motion override propagated to active cards. */
  reducedMotion?: boolean;
  /** Enable Space / Enter / ArrowRight / ArrowLeft / ArrowUp keyboard shortcuts (default true). */
  keyboardEnabled?: boolean;
  /** Optional shared TcrnGyroController passed to the active top card. */
  gyroController?: TcrnGyroController | null;
}

export function CardDeckStack({
  items,
  activeIndex: controlledIndex,
  onActiveIndexChange,
  onBeforeFlip,
  onInspectSummaryCard,
  onReplay,
  skipLabel = "Skip to summary",
  flipActionLabel = "Flip card",
  nextLabel = "Swipe next →",
  replayLabel = "Replay deck",
  summaryTitle,
  summaryFooter,
  hintLabel = "Click to flip · drag left/right/up to swipe next (Space / →)",
  deckProgressLabel = "Deck progress",
  reducedMotion = false,
  keyboardEnabled = true,
  gyroController,
  className,
  ...props
}: CardDeckStackProps) {
  const [uncontrolledIndex, setUncontrolledIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [curFlipped, setCurFlipped] = useState(false);
  const [flinging, setFlinging] = useState<{ x: number; y: number; rot: number } | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ downX: number; downY: number; moved: boolean; dx: number; dy: number } | null>(null);
  const busyRef = useRef(false);
  // The summary grid prints the same demo tags as the cards: in the shell's language (TCRN-DS-STORY-191).
  const shellLocale = useInheritedLocale(undefined);

  const current = items.length ? Math.min(items.length - 1, Math.max(0, controlledIndex ?? uncontrolledIndex)) : 0;
  const activeItem = items[current];

  const selectIndex = (next: number) => {
    if (next >= items.length) {
      setShowSummary(true);
      return;
    }
    const clamped = Math.max(0, next);
    setCurFlipped(false);
    setFlinging(null);
    setDragOffset(null);
    busyRef.current = false;
    if (controlledIndex === undefined) setUncontrolledIndex(clamped);
    onActiveIndexChange?.(clamped);
  };

  const doFlip = () => {
    if (!activeItem || curFlipped || busyRef.current) return;
    busyRef.current = true;
    const delay = onBeforeFlip?.(activeItem) ?? 0;
    window.setTimeout(() => {
      setCurFlipped(true);
      busyRef.current = false;
    }, delay);
  };

  const doFlingNext = (dirX = -1, dirY = -0.18) => {
    if (busyRef.current) return;
    busyRef.current = true;
    if (!curFlipped) setCurFlipped(true);
    setDragOffset(null);
    setFlinging({ x: dirX * 360, y: dirY * 220, rot: dirX * 22 });
    window.setTimeout(() => {
      selectIndex(current + 1);
    }, reducedMotion ? 140 : 310);
  };

  const actionsRef = useRef({ curFlipped, current, doFlip, doFlingNext, selectIndex });
  actionsRef.current = { curFlipped, current, doFlip, doFlingNext, selectIndex };

  useEffect(() => {
    if (!keyboardEnabled || showSummary || !items.length || typeof window === "undefined") return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
        if (typeof target.closest === "function" && target.closest('[role="dialog"]')) return;
      }
      const { curFlipped: flippedNow, current: idxNow } = actionsRef.current;
      if (event.key === " " || event.key === "Enter") {
        // Avoid double-triggering if focus is already on a button inside the page.
        if (target && target.tagName === "BUTTON") return;
        event.preventDefault();
        if (!flippedNow) actionsRef.current.doFlip();
        else actionsRef.current.doFlingNext(-1, -0.14);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        actionsRef.current.doFlingNext(1, -0.14);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        actionsRef.current.doFlingNext(-1, -1.05);
      } else if (event.key === "ArrowLeft" && idxNow > 0) {
        event.preventDefault();
        actionsRef.current.selectIndex(idxNow - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboardEnabled, showSummary, items.length]);

  if (!items.length) return null;

  if (showSummary) {
    return (
      <div {...props} className={cx("tcrn-card-deck", className)} data-card-deck="true" data-summary="true">
        {summaryTitle ? <div className="tcrn-card-deck__summary-title">{summaryTitle}</div> : null}
        <div className="tcrn-card-deck__controls">
          {(["ur", "ssr", "sr"] as const).map((tier) => {
            const count = items.filter((item) => item.rarity === tier).length;
            return <RarityBadge key={tier} rarity={tier}>{tier.toUpperCase()} ×{count}</RarityBadge>;
          })}
          {onReplay ? (
            <button
              type="button"
              className="tcrn-card-deck__btn tcrn-card-deck__btn--primary"
              onClick={() => {
                setShowSummary(false);
                selectIndex(0);
                onReplay();
              }}
            >
              {replayLabel}
            </button>
          ) : null}
        </div>
        <div className="tcrn-card-deck__summary-grid">
          {items.map((item) => {
            const svg = renderCollectibleCardFrameSvg({
              uid: `sum-${item.id}`,
              rarity: item.rarity,
              backingSpec: item.backingSpec ?? tcrnCollectibleBackingSpecs[0],
              title: item.title,
              edition: item.edition,
              metaLine: item.metaLine,
              serial: item.serial,
              snapshot: item.snapshot,
              quoteLabel: item.quoteLabel,
              quote: item.quote,
              quoteBrackets: item.quoteBrackets ?? null,
              statLabels: item.statLabels,
              stats: item.stats,
              tagLabel: item.tagLabel,
              tags: item.tags,
              moreLabel: item.moreLabel,
              sceneSvg: item.sceneSvg,
              sceneImageHref: item.sceneImageHref,
              transparentSceneWindow: Boolean(item.sceneContent),
              locale: shellLocale
            });
            return (
              <button
                key={item.id}
                type="button"
                className={cx(
                  "tcrn-card-deck__summary-slot",
                  item.rarity === "sr" && "tcrn-card-deck__summary-slot--sr",
                  item.rarity === "ssr" && "tcrn-card-deck__summary-slot--ssr",
                  item.rarity === "ur" && "tcrn-card-deck__summary-slot--ur"
                )}
                aria-label={`${item.rarity.toUpperCase()} ${item.title}`}
                onClick={() => onInspectSummaryCard?.(item)}
              >
                {item.sceneContent ? (
                  <div className="tcrn-tactile-card__scene-slot">{item.sceneContent}</div>
                ) : null}
                <div
                  className={cx("tcrn-tactile-card__svg", Boolean(item.sceneContent) && "tcrn-tactile-card__svg--overlay")}
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              </button>
            );
          })}
        </div>
        {summaryFooter ? <div className="tcrn-card-deck__summary-footer">{summaryFooter}</div> : null}
      </div>
    );
  }

  const depths = Array.from({ length: Math.min(4, items.length - current) }, (_, idx) => Math.min(3, items.length - 1 - current) - idx);

  return (
    <div {...props} className={cx("tcrn-card-deck", className)} data-card-deck="true" data-active-index={current}>
      <div className="tcrn-card-deck__hud">
        <div className="tcrn-card-deck__controls">
          <span className="tcrn-card-deck__counter">{current + 1} / {items.length}</span>
          <div className="tcrn-card-deck__beads" role="tablist" aria-label={deckProgressLabel}>
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === current}
                aria-label={`${idx + 1} / ${items.length}`}
                className={cx(
                  "tcrn-card-deck__bead",
                  idx < current && `tcrn-card-deck__bead--${item.rarity}`,
                  idx === current && "tcrn-card-deck__bead--active"
                )}
                onClick={() => selectIndex(idx)}
              />
            ))}
          </div>
        </div>
        <button type="button" className="tcrn-card-deck__btn" onClick={() => setShowSummary(true)}>
          {skipLabel}
        </button>
      </div>

      <div className="tcrn-card-deck__arena">
        {depths.map((depth) => {
          const item = items[current + depth];
          const isTop = depth === 0;
          const slotStyle: CSSProperties | undefined = isTop
            ? flinging
              ? { transform: `translate(${flinging.x}px, ${flinging.y}px) rotate(${flinging.rot}deg)` }
              : dragOffset
                ? { transform: `translate(${dragOffset.x.toFixed(1)}px, ${(dragOffset.y * 0.55).toFixed(1)}px) rotate(${(dragOffset.x * 0.065).toFixed(2)}deg)` }
                : undefined
            : undefined;
          return (
            <div
              key={item.id}
              style={slotStyle}
              className={cx(
                "tcrn-card-deck__slot",
                `tcrn-card-deck__slot--d${depth}`,
                isTop && Boolean(dragOffset) && "tcrn-card-deck__slot--dragging",
                isTop && Boolean(flinging) && "tcrn-card-deck__slot--fling",
                depth <= 1 && item.rarity === "sr" && "tcrn-card-deck__slot--peek-sr",
                depth <= 1 && item.rarity === "ssr" && "tcrn-card-deck__slot--peek-ssr",
                depth <= 1 && item.rarity === "ur" && "tcrn-card-deck__slot--peek-ur"
              )}
              onPointerDown={
                isTop
                  ? (event) => {
                      if (busyRef.current) return;
                      dragRef.current = { downX: event.clientX, downY: event.clientY, moved: false, dx: 0, dy: 0 };
                      event.currentTarget.setPointerCapture?.(event.pointerId);
                    }
                  : undefined
              }
              onPointerMove={
                isTop
                  ? (event) => {
                      if (!dragRef.current || busyRef.current) return;
                      const dx = event.clientX - dragRef.current.downX;
                      const dy = event.clientY - dragRef.current.downY;
                      dragRef.current.dx = dx;
                      dragRef.current.dy = dy;
                      if (Math.hypot(dx, dy) > 8) dragRef.current.moved = true;
                      if (dragRef.current.moved) setDragOffset({ x: dx, y: dy });
                    }
                  : undefined
              }
              onPointerUp={
                isTop
                  ? () => {
                      if (!dragRef.current) return;
                      const { moved, dx, dy } = dragRef.current;
                      dragRef.current = null;
                      const dist = Math.hypot(dx, dy);
                      if (!moved && dist < 10) {
                        if (!curFlipped) doFlip();
                        else doFlingNext(-1, -0.14);
                      } else if (Math.abs(dx) >= 72 || dy <= -85) {
                        const dirX = Math.abs(dx) >= 24 ? Math.sign(dx) : -1;
                        const dirY = dy <= -85 ? -1.1 : -0.15;
                        doFlingNext(dirX, dirY);
                      } else {
                        setDragOffset(null);
                      }
                    }
                  : undefined
              }
            >
              <TactileCard
                rarity={item.rarity}
                size="lg"
                title={item.title}
                edition={item.edition}
                metaLine={item.metaLine}
                serial={item.serial}
                backingSpec={item.backingSpec}
                cardBackSpec={item.cardBackSpec}
                snapshot={item.snapshot}
                quoteLabel={item.quoteLabel}
                quote={item.quote}
                quoteBrackets={item.quoteBrackets}
                statLabels={item.statLabels}
                stats={item.stats}
                tagLabel={item.tagLabel}
                tags={item.tags}
                moreLabel={item.moreLabel}
                sceneContent={item.sceneContent}
                sceneSvg={item.sceneSvg}
                sceneImageHref={item.sceneImageHref}
                cornerAction={item.cornerAction}
                frontContent={item.frontContent}
                backContent={item.backContent}
                flipped={isTop ? !curFlipped : true}
                urSpin={isTop && item.rarity === "ur"}
                reducedMotion={reducedMotion}
                showSweep={isTop && curFlipped}
                interactiveTilt={isTop}
                gyroController={isTop ? gyroController : null}
              />
            </div>
          );
        })}
      </div>

      <div className="tcrn-card-deck__hint">{hintLabel}</div>

      <div className="tcrn-card-deck__controls">
        <button
          type="button"
          className="tcrn-card-deck__btn tcrn-card-deck__btn--primary tcrn-card-deck__btn--flip"
          onClick={() => { if (!curFlipped) doFlip(); else doFlingNext(-1, -0.14); }}
        >
          {curFlipped ? nextLabel : flipActionLabel}
        </button>
        <button type="button" className="tcrn-card-deck__btn" onClick={() => doFlingNext(1, -0.16)}>
          {nextLabel}
        </button>
      </div>
    </div>
  );
}

export interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual tier: "primary" (bordered panel pill) or "subtle" (wash fill pill). Defaults to "primary". */
  variant?: "primary" | "subtle";
  /** Active/selected state reflected via aria-pressed and accent surface. */
  selected?: boolean;
}

export function FilterChip({
  variant = "primary",
  selected = false,
  className,
  children,
  ...props
}: FilterChipProps) {
  return (
    <button
      type="button"
      {...props}
      aria-pressed={selected}
      data-filter-chip="true"
      data-selected={selected ? "true" : "false"}
      className={cx(
        "tcrn-filter-chip",
        `tcrn-filter-chip--${variant}`,
        selected && "tcrn-filter-chip--selected",
        className
      )}
    >
      {children}
    </button>
  );
}

export interface BottomTabBarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  href?: string;
}

export interface BottomTabBarProps extends Omit<HTMLAttributes<HTMLElement>, "onSelect"> {
  /** Ordered mobile navigation destinations (typically 3–5 items). */
  items: readonly BottomTabBarItem[];
  /** Currently active item ID. */
  activeId: string;
  /** Accessible navigation landmark label. */
  label: string;
  /** Pin to the bottom viewport edge with safe-area padding (default true). */
  sticky?: boolean;
  /** Selection callback when an item is tapped. */
  onSelect?: (id: string) => void;
}

export function BottomTabBar({
  items,
  activeId,
  label,
  sticky = true,
  onSelect,
  className,
  ...props
}: BottomTabBarProps) {
  return (
    <nav
      {...props}
      aria-label={label}
      data-bottom-tab-bar="true"
      className={cx("tcrn-bottom-tab-bar", sticky && "tcrn-bottom-tab-bar--sticky", className)}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const inner = (
          <>
            {item.icon ? <span className="tcrn-bottom-tab-bar__icon" aria-hidden="true">{item.icon}</span> : null}
            <span className="tcrn-bottom-tab-bar__label">{item.label}</span>
            {item.badge !== undefined && item.badge !== null && item.badge !== "" ? (
              <span className="tcrn-bottom-tab-bar__badge">{item.badge}</span>
            ) : null}
          </>
        );
        if (item.href && !onSelect) {
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx("tcrn-bottom-tab-bar__item", active && "tcrn-bottom-tab-bar__item--active")}
            >
              {inner}
            </a>
          );
        }
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            className={cx("tcrn-bottom-tab-bar__item", active && "tcrn-bottom-tab-bar__item--active")}
            onClick={() => onSelect?.(item.id)}
          >
            {inner}
          </button>
        );
      })}
    </nav>
  );
}
