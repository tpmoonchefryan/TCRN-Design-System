// Collectibles & Tactile Foil Extension styles — faithful parity with the approved visual acceptance studio.
// Never use backticks inside the CSS template literal; keep spacing and border-radius properties tokenized.

export const collectiblesCss = `
/* ==========================================================================
   1. CollectibleStage · Dark Archival Reveal Studio + Cut-In + Shake + Gyro
   ========================================================================== */
.tcrn-collectible-stage {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  border-radius: var(--tcrn-radius-paper);
  border: 1px solid rgba(22, 21, 15, 0.35);
  background-color: var(--tcrn-stage-bg);
  color: var(--tcrn-stage-ink);
  font-family: var(--tcrn-type-family-ui);
  box-shadow: 0 24px 48px -20px rgba(16, 15, 11, 0.45);
}
.tcrn-collectible-stage--inline {
  position: relative;
}
.tcrn-collectible-stage--fullscreen {
  position: fixed;
  inset: 0;
  z-index: 120;
  border-radius: 0;
  border: 0;
  min-block-size: 100dvh;
}
.tcrn-collectible-stage--n { --tcrn-stage-ambient: var(--tcrn-rarity-n-glow); }
.tcrn-collectible-stage--r { --tcrn-stage-ambient: var(--tcrn-rarity-r-glow); }
.tcrn-collectible-stage--sr { --tcrn-stage-ambient: var(--tcrn-rarity-sr-glow); }
.tcrn-collectible-stage--ssr { --tcrn-stage-ambient: var(--tcrn-rarity-ssr-glow); }
.tcrn-collectible-stage--ur { --tcrn-stage-ambient: var(--tcrn-rarity-ur-glow); }

/* Softer translucent dark-stage control surfaces matching the reveal studio */
.tcrn-collectible-stage .tcrn-button.tcrn-button--secondary {
  --tcrn-pair-fill-d: rgba(255, 255, 255, 0.08);
  --tcrn-pair-fill-h: rgba(255, 255, 255, 0.14);
  --tcrn-pair-fill-a: rgba(255, 255, 255, 0.18);
  --tcrn-pair-fill-s: #0b6b65;
  --tcrn-pair-fill-f: rgba(255, 255, 255, 0.08);
  --tcrn-pair-ink-d: var(--tcrn-stage-ink);
  --tcrn-pair-ink-h: #ffffff;
  --tcrn-pair-ink-a: #ffffff;
  --tcrn-pair-ink-s: #ffffff;
  --tcrn-pair-ink-f: var(--tcrn-stage-ink);
  --tcrn-pair-edge-d: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
  --tcrn-pair-edge-h: inset 0 0 0 1px rgba(255, 255, 255, 0.28);
  --tcrn-pair-edge-a: inset 0 0 0 1px rgba(255, 255, 255, 0.34);
  --tcrn-pair-edge-s: inset 0 0 0 1px #14968e;
  --tcrn-pair-edge-f: var(--tcrn-focus-ring), inset 0 0 0 1px rgba(255, 255, 255, 0.28);
}
.tcrn-collectible-stage .tcrn-button.tcrn-button--primary {
  --tcrn-pair-fill-d: #0b6b65;
  --tcrn-pair-fill-h: #0f7e77;
  --tcrn-pair-fill-a: #095954;
  --tcrn-pair-fill-s: #0b6b65;
  --tcrn-pair-fill-f: #0b6b65;
  --tcrn-pair-ink-d: #ffffff;
  --tcrn-pair-ink-h: #ffffff;
  --tcrn-pair-ink-a: #ffffff;
  --tcrn-pair-ink-s: #ffffff;
  --tcrn-pair-ink-f: #ffffff;
  --tcrn-pair-edge-d: inset 0 0 0 1px #0b6b65;
  --tcrn-pair-edge-h: inset 0 0 0 1px #14968e;
  --tcrn-pair-edge-a: inset 0 0 0 1px #0b6b65;
  --tcrn-pair-edge-s: inset 0 0 0 1px #14968e;
  --tcrn-pair-edge-f: var(--tcrn-focus-ring), inset 0 0 0 1px #14968e;
}

.tcrn-collectible-stage__head {
  background-color: var(--tcrn-stage-surface);
  border-block-end: 1px solid var(--tcrn-stage-line);
  padding-inline: var(--tcrn-space-4);
  padding-block: var(--tcrn-space-3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-3);
  flex-wrap: wrap;
}
.tcrn-collectible-stage__meta {
  display: flex;
  flex-direction: column;
  gap: var(--tcrn-space-0h);
  min-inline-size: 0;
}
.tcrn-collectible-stage__eyebrow {
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-caption);
  line-height: var(--tcrn-type-line-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tcrn-stage-ink-2);
}
.tcrn-collectible-stage__title {
  font-family: var(--tcrn-type-family-heading);
  font-size: var(--tcrn-type-size-heading-3);
  line-height: var(--tcrn-type-line-heading-3);
  font-weight: var(--tcrn-type-weight-strong);
  color: var(--tcrn-stage-ink);
}
.tcrn-collectible-stage__actions {
  display: flex;
  align-items: center;
  gap: var(--tcrn-space-2);
  flex-wrap: wrap;
}
.tcrn-collectible-stage__gyro-bar {
  background-color: rgba(20, 20, 17, 0.78);
  border-block-end: 1px solid var(--tcrn-stage-line);
  padding-inline: var(--tcrn-space-4);
  padding-block: var(--tcrn-space-2);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--tcrn-space-3);
  font-size: var(--tcrn-type-size-meta);
  color: var(--tcrn-stage-ink-2);
}
.tcrn-collectible-stage__viewport {
  position: relative;
  flex: 1 1 auto;
  min-block-size: 620px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-4);
  padding-inline: var(--tcrn-space-4);
  padding-block-start: calc(var(--tcrn-space-4) * 2.5);
  padding-block-end: calc(var(--tcrn-space-4) * 1.5);
  background-image:
    radial-gradient(ellipse 68% 58% at 50% 46%, var(--tcrn-stage-ambient, rgba(44, 48, 56, 0.42)) 0%, rgba(20, 20, 17, 0) 72%);
  background-color: var(--tcrn-stage-bg);
  overflow: hidden;
  user-select: none;
  translate: 0 0;
}
.tcrn-collectible-stage__viewport--shake-sr { animation: tcrnStageShakeSR 280ms ease-out both; }
.tcrn-collectible-stage__viewport--shake-ssr { animation: tcrnStageShakeSSR 420ms ease-out both; }
.tcrn-collectible-stage__viewport--shake-ur { animation: tcrnStageShakeUR 540ms ease-out both; }

@keyframes tcrnStageShakeSR {
  0%, 100% { translate: 0 0; }
  25% { translate: -3px 2px; }
  55% { translate: 3px -2px; }
  80% { translate: -1px 1px; }
}
@keyframes tcrnStageShakeSSR {
  0%, 100% { translate: 0 0; }
  18% { translate: -6px 4px; }
  38% { translate: 6px -4px; }
  58% { translate: -4px -2px; }
  78% { translate: 3px 2px; }
}
@keyframes tcrnStageShakeUR {
  0%, 100% { translate: 0 0; }
  12% { translate: -9px 5px; }
  26% { translate: 9px -6px; }
  42% { translate: -7px -4px; }
  58% { translate: 6px 4px; }
  74% { translate: -3px 2px; }
  88% { translate: 2px -1px; }
}

.tcrn-collectible-stage__canvas {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;
  z-index: 32;
}
.tcrn-collectible-stage__cutin {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 26;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.tcrn-collectible-stage__burst {
  position: absolute;
  inline-size: 480px;
  block-size: 480px;
  border-radius: 50%;
  pointer-events: none;
  opacity: 0;
  z-index: 4;
  transform: scale(0.45);
}
.tcrn-collectible-stage__burst--r {
  background: radial-gradient(circle, rgba(128, 179, 212, 0.5) 0%, rgba(40, 100, 143, 0.2) 46%, transparent 70%);
  animation: tcrnBurstExpand 680ms var(--tcrn-ease-tactile) forwards;
}
.tcrn-collectible-stage__burst--sr {
  background: radial-gradient(circle, rgba(214, 184, 250, 0.68) 0%, rgba(110, 69, 158, 0.28) 44%, transparent 72%);
  animation: tcrnBurstExpand 980ms var(--tcrn-ease-tactile) forwards;
}
.tcrn-collectible-stage__burst--ssr {
  background: radial-gradient(circle, rgba(255, 240, 188, 0.82) 0%, rgba(196, 140, 34, 0.38) 38%, rgba(179, 124, 25, 0) 72%);
  animation: tcrnBurstExpand 1250ms var(--tcrn-ease-tactile) forwards;
}
.tcrn-collectible-stage__burst--ur {
  background: conic-gradient(from 0deg, rgba(217, 75, 107, 0.62), rgba(245, 216, 150, 0.75), rgba(92, 204, 184, 0.58), rgba(150, 120, 224, 0.65), rgba(217, 75, 107, 0.62));
  filter: blur(20px);
  animation: tcrnBurstUR 1850ms var(--tcrn-ease-tactile) forwards;
}
@keyframes tcrnBurstExpand {
  0% { opacity: 0; transform: scale(0.32); }
  26% { opacity: 1; transform: scale(1.1); }
  100% { opacity: 0; transform: scale(1.48); }
}
@keyframes tcrnBurstUR {
  0% { opacity: 0; transform: scale(0.28) rotate(0deg); }
  28% { opacity: 1; transform: scale(1.22) rotate(68deg); }
  100% { opacity: 0; transform: scale(1.68) rotate(165deg); }
}

.tcrn-collectible-stage__content {
  position: relative;
  z-index: 12;
  inline-size: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-4);
}
.tcrn-collectible-stage__footer {
  background-color: var(--tcrn-stage-surface);
  border-block-start: 1px solid var(--tcrn-stage-line);
  padding-inline: var(--tcrn-space-4);
  padding-block: var(--tcrn-space-3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-3);
  flex-wrap: wrap;
  font-size: var(--tcrn-type-size-meta);
  color: var(--tcrn-stage-ink-2);
}

/* Cut-In Ceremony Layers (Tear Slash / SR Blades / SSR Pillar & Corona / UR Shatter / Stamp) */
.tcrn-cutin-flash {
  position: absolute;
  inset: 0;
  opacity: 0;
  animation: tcrnCutinFlash 480ms ease-out forwards;
}
@keyframes tcrnCutinFlash {
  0% { opacity: 0; }
  18% { opacity: 0.72; }
  100% { opacity: 0; }
}
.tcrn-tear-slash-beam {
  position: absolute;
  inset-inline: -12%;
  inset-block-start: 38%;
  block-size: 5px;
  border-radius: var(--tcrn-radius-pill);
  opacity: 0;
  transform: scaleX(0.08);
  background: linear-gradient(90deg, transparent 0%, var(--slash-col, #fff) 18%, #ffffff 50%, var(--slash-col, #fff) 82%, transparent 100%);
  box-shadow: 0 0 26px 8px var(--slash-glow, rgba(255, 255, 255, 0.75));
  animation: tcrnTearSlashFire 420ms var(--tcrn-ease-slash) forwards;
}
@keyframes tcrnTearSlashFire {
  0% { opacity: 0; transform: scaleX(0.05) scaleY(0.4); }
  24% { opacity: 1; transform: scaleX(1.12) scaleY(2.2); }
  100% { opacity: 0; transform: scaleX(1.35) scaleY(0.2); }
}
.tcrn-sr-blade {
  position: absolute;
  inline-size: 130%;
  block-size: 6px;
  border-radius: var(--tcrn-radius-pill);
  background: linear-gradient(90deg, transparent, #c9a6f5 20%, #ffffff 50%, #c9a6f5 80%, transparent);
  box-shadow: 0 0 28px 8px rgba(154, 108, 224, 0.78);
  opacity: 0;
}
.tcrn-sr-blade--a { transform: rotate(-28deg) scaleX(0); animation: tcrnBladeCutA 680ms cubic-bezier(0.14, 0.96, 0.28, 1) forwards; }
.tcrn-sr-blade--b { transform: rotate(28deg) scaleX(0); animation: tcrnBladeCutB 680ms cubic-bezier(0.14, 0.96, 0.28, 1) 110ms forwards; }
@keyframes tcrnBladeCutA {
  0% { opacity: 0; transform: rotate(-28deg) scaleX(0.05); }
  28% { opacity: 1; transform: rotate(-28deg) scaleX(1.08); }
  100% { opacity: 0; transform: rotate(-28deg) scaleX(1.26) scaleY(0.15); }
}
@keyframes tcrnBladeCutB {
  0% { opacity: 0; transform: rotate(28deg) scaleX(0.05); }
  28% { opacity: 1; transform: rotate(28deg) scaleX(1.08); }
  100% { opacity: 0; transform: rotate(28deg) scaleX(1.26) scaleY(0.15); }
}
.tcrn-cutin-ring {
  position: absolute;
  inline-size: 460px;
  block-size: 460px;
  opacity: 0;
  animation: tcrnRingBloomCW var(--ring-dur, 1450ms) cubic-bezier(0.16, 0.92, 0.3, 1) forwards;
}
.tcrn-cutin-ring--ccw {
  inline-size: 340px;
  block-size: 340px;
  animation-name: tcrnRingBloomCCW;
}
@keyframes tcrnRingBloomCW {
  0% { opacity: 0; transform: scale(0.32) rotate(-40deg); }
  26% { opacity: 0.92; transform: scale(1) rotate(12deg); }
  72% { opacity: 0.75; transform: scale(1.12) rotate(56deg); }
  100% { opacity: 0; transform: scale(1.34) rotate(88deg); }
}
@keyframes tcrnRingBloomCCW {
  0% { opacity: 0; transform: scale(0.4) rotate(45deg); }
  28% { opacity: 0.88; transform: scale(1.04) rotate(-8deg); }
  74% { opacity: 0.7; transform: scale(1.15) rotate(-52deg); }
  100% { opacity: 0; transform: scale(1.36) rotate(-92deg); }
}
.tcrn-ssr-pillar {
  position: absolute;
  inset-block: -10%;
  inline-size: 150px;
  background: linear-gradient(90deg, transparent, rgba(246, 214, 128, 0.22) 22%, rgba(255, 248, 220, 0.85) 50%, rgba(246, 214, 128, 0.22) 78%, transparent);
  opacity: 0;
  transform: scaleX(0.2);
  animation: tcrnPillarRise 1380ms cubic-bezier(0.18, 0.92, 0.28, 1) forwards;
}
@keyframes tcrnPillarRise {
  0% { opacity: 0; transform: scaleX(0.12); }
  22% { opacity: 1; transform: scaleX(1.35); }
  62% { opacity: 0.78; transform: scaleX(0.92); }
  100% { opacity: 0; transform: scaleX(0.2); }
}
.tcrn-corona-rays {
  position: absolute;
  inline-size: 680px;
  block-size: 680px;
  border-radius: 50%;
  opacity: 0;
  background: repeating-conic-gradient(from 0deg, var(--ray-c1, rgba(250, 224, 140, 0.45)) 0deg 8deg, transparent 8deg 30deg);
  mask-image: radial-gradient(circle, rgba(0, 0, 0, 0.95) 8%, rgba(0, 0, 0, 0.45) 42%, transparent 72%);
  -webkit-mask-image: radial-gradient(circle, rgba(0, 0, 0, 0.95) 8%, rgba(0, 0, 0, 0.45) 42%, transparent 72%);
  animation: tcrnRaysSweep var(--ray-dur, 1550ms) cubic-bezier(0.18, 0.9, 0.28, 1) forwards;
}
@keyframes tcrnRaysSweep {
  0% { opacity: 0; transform: scale(0.35) rotate(0deg); }
  26% { opacity: 0.95; transform: scale(1.06) rotate(24deg); }
  74% { opacity: 0.72; transform: scale(1.18) rotate(52deg); }
  100% { opacity: 0; transform: scale(1.35) rotate(78deg); }
}
.tcrn-ur-shatter {
  position: absolute;
  inline-size: 520px;
  block-size: 520px;
  opacity: 0;
  animation: tcrnUrShatterPop 1950ms cubic-bezier(0.16, 0.94, 0.26, 1) forwards;
}
@keyframes tcrnUrShatterPop {
  0% { opacity: 0; transform: scale(0.45); }
  14% { opacity: 1; transform: scale(1.02); }
  48% { opacity: 0.95; transform: scale(1.08); filter: drop-shadow(0 0 24px rgba(245, 216, 150, 0.85)); }
  100% { opacity: 0; transform: scale(1.32); }
}
.tcrn-cutin-stamp {
  position: absolute;
  inset-block-start: 14%;
  inset-inline-start: 50%;
  transform: translate(-50%, 10px) scale(0.92);
  padding-inline: calc(var(--tcrn-space-4) + var(--tcrn-space-1));
  padding-block: var(--tcrn-space-2);
  border-radius: var(--tcrn-radius-pill);
  opacity: 0;
  font-family: var(--tcrn-type-family-heading);
  font-size: var(--tcrn-type-size-control);
  font-weight: var(--tcrn-type-weight-strong);
  letter-spacing: 0.16em;
  white-space: nowrap;
  border: 1px solid var(--stamp-edge, #f5d896);
  background: var(--stamp-bg, rgba(20, 20, 17, 0.88));
  color: var(--stamp-ink, #fff6dd);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 24px var(--stamp-glow, rgba(245, 216, 150, 0.4));
  animation: tcrnStampBanner var(--stamp-dur, 1350ms) var(--tcrn-ease-tactile) forwards;
}
@keyframes tcrnStampBanner {
  0% { opacity: 0; transform: translate(-50%, 18px) scale(0.86); }
  18% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  74% { opacity: 1; transform: translate(-50%, -2px) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -12px) scale(0.96); }
}

/* 2D Desktop Gyroscope Joystick Pad */
.tcrn-gyro-pad {
  position: relative;
  inline-size: 42px;
  block-size: 42px;
  border-radius: var(--tcrn-radius-control);
  background: radial-gradient(circle at center, rgba(92, 181, 170, 0.22), rgba(255, 255, 255, 0.04));
  border: 1px solid rgba(239, 238, 234, 0.28);
  cursor: crosshair;
  touch-action: none;
  flex: none;
}
.tcrn-gyro-pad::before,
.tcrn-gyro-pad::after {
  content: "";
  position: absolute;
  background: rgba(239, 238, 234, 0.16);
  pointer-events: none;
}
.tcrn-gyro-pad::before { inset-inline-start: 50%; inset-block: 4px; inline-size: 1px; }
.tcrn-gyro-pad::after { inset-block-start: 50%; inset-inline: 4px; block-size: 1px; }
.tcrn-gyro-pad__dot {
  position: absolute;
  inline-size: 10px;
  block-size: 10px;
  border-radius: 50%;
  background-color: #5cb5aa;
  border: 1.5px solid #ffffff;
  transform: translate(-50%, -50%);
  pointer-events: none;
  box-shadow: 0 0 8px rgba(92, 181, 170, 0.8);
}

/* ==========================================================================
   2. RarityBadge · 5-Tier Mineral Archival Tag (soft & solid variants)
   ========================================================================== */
.tcrn-rarity-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  font-family: var(--tcrn-type-family-mono);
  font-weight: var(--tcrn-type-weight-strong);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-radius: var(--tcrn-radius-stamp);
  border: 1px solid var(--tcrn-rb-edge, var(--tcrn-rarity-n-edge));
  background-color: var(--tcrn-rb-surface, var(--tcrn-rarity-n-surface));
  color: var(--tcrn-rb-deep, var(--tcrn-rarity-n-deep));
  line-height: 1;
  white-space: nowrap;
}
.tcrn-rarity-badge--soft {
  background-color: var(--tcrn-rb-surface, var(--tcrn-rarity-n-surface));
  color: var(--tcrn-rb-deep, var(--tcrn-rarity-n-deep));
}
.tcrn-rarity-badge--solid {
  background-color: var(--tcrn-rb-deep, var(--tcrn-rarity-n-deep));
  border-color: var(--tcrn-rb-deep, var(--tcrn-rarity-n-deep));
  color: #ffffff;
}
.tcrn-rarity-badge--sm { padding-inline: var(--tcrn-space-1h); padding-block: var(--tcrn-space-0h); font-size: var(--tcrn-type-size-caption); }
.tcrn-rarity-badge--md { padding-inline: var(--tcrn-space-2); padding-block: var(--tcrn-space-1); font-size: var(--tcrn-type-size-meta); }
.tcrn-rarity-badge--n { --tcrn-rb-deep: var(--tcrn-rarity-n-deep); --tcrn-rb-edge: var(--tcrn-rarity-n-edge); --tcrn-rb-surface: var(--tcrn-rarity-n-surface); }
.tcrn-rarity-badge--r { --tcrn-rb-deep: var(--tcrn-rarity-r-deep); --tcrn-rb-edge: var(--tcrn-rarity-r-edge); --tcrn-rb-surface: var(--tcrn-rarity-r-surface); }
.tcrn-rarity-badge--sr { --tcrn-rb-deep: var(--tcrn-rarity-sr-deep); --tcrn-rb-edge: var(--tcrn-rarity-sr-edge); --tcrn-rb-surface: var(--tcrn-rarity-sr-surface); }
.tcrn-rarity-badge--ssr { --tcrn-rb-deep: var(--tcrn-rarity-ssr-deep); --tcrn-rb-edge: var(--tcrn-rarity-ssr-edge); --tcrn-rb-surface: var(--tcrn-rarity-ssr-surface); }
.tcrn-rarity-badge--ur { --tcrn-rb-deep: var(--tcrn-rarity-ur-deep); --tcrn-rb-edge: var(--tcrn-rarity-ur-edge); --tcrn-rb-surface: var(--tcrn-rarity-ur-surface); }

/* ==========================================================================
   3. Tactile Tilt / Sheen / Holo & One-Shot Sweep (Zero Idle Repaint)
   ========================================================================== */
.tcrn-tactile-tilt {
  --rx: 0deg;
  --ry: 0deg;
  --gx: 0px;
  --gy: 0px;
  --mx: 50%;
  --my: 50%;
  --sheen-op: 0;
  position: relative;
  transform: perspective(920px) translate3d(var(--gx), var(--gy), 0) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 280ms var(--tcrn-ease-tactile);
  will-change: transform;
}
.tcrn-tactile-tilt--active {
  transition: transform 42ms linear;
}
.tcrn-tactile-sheen {
  position: absolute;
  inset: 0;
  border-radius: var(--tcrn-card-radius);
  pointer-events: none;
  z-index: 8;
  opacity: var(--sheen-op);
  transition: opacity 240ms ease;
  background:
    radial-gradient(circle 175px at var(--mx) var(--my), rgba(255, 255, 255, 0.40), rgba(255, 255, 255, 0.08) 46%, transparent 74%),
    linear-gradient(125deg, transparent 30%, rgba(255, 250, 235, 0.16) 50%, transparent 70%);
  mix-blend-mode: overlay;
}
.tcrn-tactile-holo {
  position: absolute;
  inset: 0;
  border-radius: var(--tcrn-card-radius);
  pointer-events: none;
  z-index: 9;
  opacity: calc(var(--sheen-op) * 0.78);
  transition: opacity 240ms ease;
  background:
    repeating-linear-gradient(
      -32deg,
      rgba(232, 93, 136, 0.30) 0px,
      rgba(246, 216, 138, 0.32) 15px,
      rgba(92, 204, 184, 0.30) 30px,
      rgba(154, 126, 224, 0.32) 45px,
      rgba(232, 93, 136, 0.30) 60px
    );
  background-size: 240% 240%;
  background-position: var(--mx) var(--my);
  mix-blend-mode: color-dodge;
}
.tcrn-reveal-sweep {
  position: absolute;
  inset: 0;
  border-radius: var(--tcrn-card-radius);
  overflow: hidden;
  pointer-events: none;
  z-index: 12;
}
.tcrn-reveal-sweep::after {
  content: "";
  position: absolute;
  inset-block-start: -20%;
  inset-inline-start: -120%;
  inline-size: 65%;
  block-size: 140%;
  transform: skewX(-24deg);
  background: linear-gradient(90deg, transparent, rgba(255, 250, 230, 0.65), transparent);
  animation: tcrnSheenSweep 760ms var(--tcrn-ease-tactile) 180ms forwards;
}
.tcrn-reveal-sweep--double::before {
  content: "";
  position: absolute;
  inset-block-start: -20%;
  inset-inline-start: -120%;
  inline-size: 48%;
  block-size: 140%;
  transform: skewX(-24deg);
  background: linear-gradient(90deg, transparent, rgba(232, 93, 136, 0.45), rgba(92, 204, 184, 0.45), transparent);
  animation: tcrnSheenSweep 880ms var(--tcrn-ease-tactile) 420ms forwards;
}
@keyframes tcrnSheenSweep {
  0% { inset-inline-start: -90%; opacity: 0.95; }
  100% { inset-inline-start: 155%; opacity: 0; }
}

/* ==========================================================================
   4. TactileCard · Strict 1:2 Architectural Engraved Frame + 4-Way Card Back
   Flip axis matches acceptance studio: back sits at 0deg, front sits at 180deg;
   face-down (flipped=true) rests at 0deg, revealed (flipped=false) rotates to 180deg
   (or 540deg for UR dramatic spin).
   ========================================================================== */
.tcrn-tactile-card {
  position: relative;
  box-sizing: border-box;
  aspect-ratio: var(--tcrn-card-aspect);
  inline-size: 214px;
  perspective: 1150px;
  user-select: none;
  flex: none;
}
.tcrn-tactile-card--fluid { inline-size: 100%; }
.tcrn-tactile-card--sm { inline-size: 150px; }
.tcrn-tactile-card--md { inline-size: 214px; }
.tcrn-tactile-card--lg { inline-size: 248px; }
.tcrn-tactile-card--zoom { inline-size: 270px; }
.tcrn-tactile-card--n { --tcrn-tc-flip-dur: var(--tcrn-dur-flip-n); }
.tcrn-tactile-card--r { --tcrn-tc-flip-dur: var(--tcrn-dur-flip-r); }
.tcrn-tactile-card--sr { --tcrn-tc-flip-dur: var(--tcrn-dur-flip-sr); }
.tcrn-tactile-card--ssr { --tcrn-tc-flip-dur: var(--tcrn-dur-flip-ssr); }
.tcrn-tactile-card--ur { --tcrn-tc-flip-dur: var(--tcrn-dur-flip-ur); }
.tcrn-tactile-card--flippable { cursor: pointer; }
.tcrn-tactile-card--flippable:focus-visible {
  outline: none;
  border-radius: var(--tcrn-card-radius);
  box-shadow: var(--tcrn-focus-ring);
}
.tcrn-tactile-card__tilt {
  inline-size: 100%;
  block-size: 100%;
  transform-style: preserve-3d;
}
.tcrn-tactile-card__inner {
  position: relative;
  inline-size: 100%;
  block-size: 100%;
  transform-style: preserve-3d;
  transform: rotateY(0deg);
  transition: transform var(--tcrn-tc-flip-dur, 680ms) var(--tcrn-ease-card-flip);
}
.tcrn-tactile-card--revealed .tcrn-tactile-card__inner {
  transform: rotateY(180deg);
}
.tcrn-tactile-card--revealed-ur .tcrn-tactile-card__inner {
  transform: rotateY(540deg);
}
.tcrn-tactile-card__face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: var(--tcrn-card-radius);
  overflow: hidden;
  box-shadow: var(--tcrn-elev-card);
}
.tcrn-tactile-card__back {
  transform: rotateY(0deg);
}
.tcrn-tactile-card__front {
  transform: rotateY(180deg);
}
.tcrn-tactile-card__svg {
  position: relative;
  inline-size: 100%;
  block-size: 100%;
  display: block;
}
.tcrn-tactile-card__svg--overlay {
  z-index: 2;
}
.tcrn-tactile-card__scene-slot {
  position: absolute;
  left: 4.025%;
  top: 2.167%;
  width: 91.95%;
  height: 24.458%;
  border-radius: var(--tcrn-radius-sm);
  overflow: hidden;
  z-index: 1;
  pointer-events: none;
}
.tcrn-tactile-card__scene-slot > img,
.tcrn-tactile-card__scene-slot > canvas,
.tcrn-tactile-card__scene-slot > svg {
  inline-size: 100%;
  block-size: 100%;
  display: block;
  object-fit: cover;
}
.tcrn-tactile-card__corner-action {
  position: absolute;
  inset-block-start: var(--tcrn-space-2);
  inset-inline-end: var(--tcrn-space-2);
  z-index: 14;
}

/* ==========================================================================
   5. FoilPack · 240x346 Pillowed Metallic Pouch & Wax-Sealed Envelope Tear
   ========================================================================== */
.tcrn-foil-pack {
  position: relative;
  inline-size: var(--tcrn-pack-w);
  block-size: var(--tcrn-pack-h);
  z-index: 10;
  filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.62));
  touch-action: none;
  flex: none;
}
.tcrn-foil-pack--md {
  inline-size: var(--tcrn-pack-w);
  block-size: var(--tcrn-pack-h);
}
.tcrn-foil-pack--sm {
  inline-size: 176px;
  block-size: 254px;
  filter: drop-shadow(0 14px 22px rgba(22, 21, 15, 0.24));
}
.tcrn-foil-pack--fluid {
  inline-size: 100%;
  block-size: auto;
  aspect-ratio: 240 / 346;
  filter: drop-shadow(0 14px 22px rgba(22, 21, 15, 0.24));
}
.tcrn-foil-pack--foil { --tcrn-pack-slit: #f6e09d; }
.tcrn-foil-pack--envelope { --tcrn-pack-slit: #f5d896; }
.tcrn-foil-pack--charged {
  filter: drop-shadow(0 0 28px var(--pack-charge-glow, rgba(245, 216, 150, 0.65))) drop-shadow(0 24px 36px rgba(0, 0, 0, 0.65));
}
.tcrn-foil-pack--exiting {
  transition: transform 380ms var(--tcrn-ease-tactile), opacity 340ms ease;
  transform: translateY(72px) scale(0.84) rotateX(14deg);
  opacity: 0;
  pointer-events: none;
}
.tcrn-foil-pack__hint {
  position: absolute;
  inset-block-start: calc(var(--tcrn-space-4) * -2);
  inset-inline-start: 50%;
  transform: translateX(-50%);
  z-index: 22;
  white-space: nowrap;
  font-size: var(--tcrn-type-size-caption);
  padding-inline: var(--tcrn-space-3);
  padding-block: var(--tcrn-space-1);
  border-radius: var(--tcrn-radius-pill);
  background-color: rgba(29, 28, 24, 0.92);
  border: 1px solid rgba(244, 241, 232, 0.24);
  color: var(--tcrn-stage-ink);
  pointer-events: none;
}
.tcrn-foil-pack__badge {
  position: absolute;
  inset-block-start: 48px;
  inset-inline-end: -10px;
  z-index: 18;
  pointer-events: none;
  background: linear-gradient(135deg, #6b152c, #b37c19);
  color: #fff6dc;
  border: 1px solid #f5d896;
  border-radius: var(--tcrn-radius-pill);
  padding-inline: var(--tcrn-space-2h);
  padding-block: var(--tcrn-space-1);
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-caption);
  font-weight: var(--tcrn-type-weight-strong);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
.tcrn-foil-pack__layer {
  position: absolute;
  inset: 0;
}
.tcrn-foil-pack__body {
  clip-path: inset(10% 0 0 0);
  z-index: 10;
  transition: transform 240ms var(--tcrn-ease-tactile);
}
.tcrn-foil-pack__body--split {
  transform: translateY(12px) scale(0.985);
}
.tcrn-foil-pack__top-strip {
  clip-path: inset(0 0 89.8% 0);
  transform-origin: 96% 10%;
  z-index: 12;
  transition: transform 280ms var(--tcrn-ease-snap-back), opacity 280ms ease;
}
.tcrn-foil-pack__top-strip--dragging {
  transition: none;
}
.tcrn-foil-pack__top-strip--ripped {
  transition: transform 540ms cubic-bezier(0.18, 0.94, 0.3, 1), opacity 480ms ease;
  transform: translate(195px, -135px) rotate(36deg) scale(0.84);
  opacity: 0;
}
.tcrn-foil-pack__slit-glow {
  position: absolute;
  inset-inline-start: 6px;
  inset-block-start: 34px;
  block-size: 4px;
  border-radius: var(--tcrn-radius-sm);
  z-index: 15;
  pointer-events: none;
  box-shadow: 0 0 18px 5px var(--tcrn-pack-slit, #f6e09d);
  background-color: #ffffff;
}
.tcrn-foil-pack__track {
  position: absolute;
  inset-inline: -10px;
  inset-block-start: 16px;
  block-size: 40px;
  z-index: 18;
  cursor: grab;
  border: 0;
  padding: 0;
  background: transparent;
}
.tcrn-foil-pack__track:active { cursor: grabbing; }
.tcrn-foil-pack__track:focus-visible {
  outline: none;
  border-radius: var(--tcrn-radius-sm);
  box-shadow: var(--tcrn-focus-ring);
}

/* ==========================================================================
   6. CardDeckStack · 4-Layer Perspective Pile + Drag Swipe + Summary Grid
   ========================================================================== */
.tcrn-card-deck {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--tcrn-space-4);
  inline-size: 100%;
}
.tcrn-card-deck__hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--tcrn-space-3);
  flex-wrap: wrap;
  inline-size: 100%;
  max-inline-size: 560px;
  z-index: 18;
}
.tcrn-card-deck__counter {
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-control);
  font-weight: var(--tcrn-type-weight-strong);
  color: #fff6dc;
}
.tcrn-card-deck__beads {
  display: inline-flex;
  align-items: center;
  gap: var(--tcrn-space-1h);
}
.tcrn-card-deck__bead {
  display: inline-grid;
  flex: 0 0 24px;
  place-items: center;
  inline-size: 24px;
  block-size: 24px;
  padding: 0;
  border-radius: 50%;
  border: 0;
  background-color: transparent;
  cursor: pointer;
}
.tcrn-card-deck__bead::before {
  content: "";
  inline-size: 10px;
  block-size: 10px;
  box-sizing: border-box;
  border-radius: 50%;
  border: 1px solid rgba(244, 241, 232, 0.28);
  background-color: rgba(255, 255, 255, 0.08);
  transition: transform 200ms ease, background-color 200ms ease;
}
.tcrn-card-deck__bead:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}
.tcrn-card-deck__bead--active::before {
  transform: scale(1.38);
  border-color: #ffffff;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.6);
}
.tcrn-card-deck__bead--n::before { background-color: #9c998f; border-color: #c7c3b8; }
.tcrn-card-deck__bead--r::before { background-color: #3b82b6; border-color: #8cc4e8; }
.tcrn-card-deck__bead--sr::before { background-color: #8c5cc4; border-color: #d4b8f7; }
.tcrn-card-deck__bead--ssr::before { background-color: #d49b2a; border-color: #fae6a8; box-shadow: 0 0 8px rgba(246, 216, 138, 0.65); }
.tcrn-card-deck__bead--ur::before { background-color: #d94b6b; border-color: #f5d896; box-shadow: 0 0 10px rgba(217, 75, 107, 0.85); }

.tcrn-card-deck__arena {
  position: relative;
  inline-size: 248px;
  block-size: 496px;
  z-index: 16;
  perspective: 1150px;
  touch-action: none;
}
.tcrn-card-deck__slot {
  position: absolute;
  inset: 0;
  border-radius: var(--tcrn-card-radius);
  transform-origin: center 65%;
  transition: transform 340ms var(--tcrn-ease-tactile), opacity 280ms ease, filter 280ms ease;
}
.tcrn-card-deck__slot--d0 { z-index: 20; cursor: grab; }
.tcrn-card-deck__slot--d0:active { cursor: grabbing; }
.tcrn-card-deck__slot--d1 { z-index: 16; transform: translate(12px, 10px) rotate(2.6deg) scale(0.955); filter: brightness(0.78); pointer-events: none; }
.tcrn-card-deck__slot--d2 { z-index: 12; transform: translate(-10px, 18px) rotate(-2.4deg) scale(0.91); filter: brightness(0.62); pointer-events: none; }
.tcrn-card-deck__slot--d3 { z-index: 8; transform: translate(5px, 24px) rotate(1.1deg) scale(0.87); opacity: 0.45; pointer-events: none; }
.tcrn-card-deck__slot--dragging { transition: none; }
.tcrn-card-deck__slot--fling {
  transition: transform 320ms cubic-bezier(0.22, 0.9, 0.3, 1), opacity 280ms ease;
  opacity: 0;
  pointer-events: none;
}
.tcrn-card-deck__slot--peek-sr { box-shadow: 0 0 18px 2px rgba(154, 108, 224, 0.6); }
.tcrn-card-deck__slot--peek-ssr { box-shadow: 0 0 22px 3px rgba(236, 182, 64, 0.72); }
.tcrn-card-deck__slot--peek-ur { box-shadow: 0 0 26px 4px rgba(224, 78, 118, 0.85); }

.tcrn-card-deck__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-2);
  flex-wrap: wrap;
}
.tcrn-card-deck__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-block-size: var(--tcrn-control-height-sm);
  padding-inline: var(--tcrn-space-3);
  padding-block: var(--tcrn-space-1h);
  border-radius: var(--tcrn-radius-control);
  border: 1px solid rgba(255, 255, 255, 0.18);
  background-color: rgba(255, 255, 255, 0.09);
  color: var(--tcrn-stage-ink);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-control);
  font-weight: var(--tcrn-type-weight-medium);
  cursor: pointer;
}
.tcrn-card-deck__btn--primary {
  background-color: #0b6b65;
  border-color: #0b6b65;
  color: #ffffff;
}
.tcrn-card-deck__btn--flip {
  font-weight: var(--tcrn-type-weight-strong);
}
.tcrn-card-deck__btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.tcrn-card-deck__btn:focus-visible {
  outline: none;
  box-shadow: var(--tcrn-focus-ring);
}
.tcrn-card-deck__hint {
  font-size: var(--tcrn-type-size-caption);
  color: var(--tcrn-stage-ink-2);
  text-align: center;
}
.tcrn-card-deck__summary-title {
  font-family: var(--tcrn-type-family-heading);
  font-size: var(--tcrn-type-size-heading-3);
  line-height: var(--tcrn-type-line-heading-3);
  font-weight: var(--tcrn-type-weight-strong);
  color: var(--tcrn-stage-ink);
  text-align: center;
}
.tcrn-card-deck__summary-grid {
  display: grid;
  grid-template-columns: repeat(5, 118px);
  gap: var(--tcrn-space-3);
  justify-content: center;
}
@media (max-width: 720px) {
  .tcrn-card-deck__summary-grid {
    grid-template-columns: repeat(2, 118px);
  }
}
.tcrn-card-deck__summary-slot {
  position: relative;
  inline-size: 118px;
  block-size: 236px;
  border: 0;
  padding: 0;
  background: transparent;
  border-radius: var(--tcrn-radius-control);
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.48);
}
.tcrn-card-deck__summary-slot--sr { filter: drop-shadow(0 0 8px rgba(138, 92, 194, 0.52)); }
.tcrn-card-deck__summary-slot--ssr { filter: drop-shadow(0 0 10px rgba(217, 166, 56, 0.66)); }
.tcrn-card-deck__summary-slot--ur { filter: drop-shadow(0 0 12px rgba(217, 75, 107, 0.76)); }
.tcrn-card-deck__summary-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-2);
  flex-wrap: wrap;
}

/* ==========================================================================
   7. FilterChip & BottomTabBar · Responsive App Navigation & Filter Pills
   ========================================================================== */
.tcrn-filter-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-1);
  box-sizing: border-box;
  min-block-size: var(--tcrn-control-height-sm);
  padding-inline: var(--tcrn-space-2h);
  padding-block: var(--tcrn-space-1);
  border-radius: var(--tcrn-radius-pill);
  border: 1px solid var(--tcrn-color-line-2);
  background-color: var(--tcrn-color-panel);
  color: var(--tcrn-color-ink-2);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-meta);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease),
    border-color var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease),
    color var(--tcrn-motion-duration-fill) var(--tcrn-motion-ease);
}
.tcrn-filter-chip--primary {
  background-color: var(--tcrn-color-panel);
  border-color: var(--tcrn-color-line-2);
  color: var(--tcrn-color-ink-2);
}
.tcrn-filter-chip--subtle {
  background-color: var(--tcrn-color-wash);
  border-color: var(--tcrn-color-line);
  color: var(--tcrn-color-ink-2);
}
.tcrn-filter-chip:hover:not(:disabled) {
  background-color: var(--tcrn-color-hover);
  color: var(--tcrn-color-ink);
}
.tcrn-filter-chip--selected,
.tcrn-filter-chip[aria-pressed="true"] {
  background-color: var(--tcrn-color-acc);
  border-color: var(--tcrn-color-acc);
  color: var(--tcrn-color-on-acc);
  font-weight: var(--tcrn-type-weight-strong);
}
.tcrn-filter-chip--subtle.tcrn-filter-chip--selected,
.tcrn-filter-chip--subtle[aria-pressed="true"] {
  background-color: var(--tcrn-color-acc-bg);
  border-color: var(--tcrn-color-acc);
  color: var(--tcrn-color-acc);
}
.tcrn-filter-chip:focus-visible {
  outline: none;
  box-shadow: var(--tcrn-focus-ring);
}
.tcrn-filter-chip:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.tcrn-bottom-tab-bar {
  box-sizing: border-box;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  align-items: stretch;
  inline-size: 100%;
  background-color: var(--tcrn-color-panel);
  border-block-start: 1px solid var(--tcrn-color-line-2);
  padding-inline: var(--tcrn-space-1);
  padding-block-start: var(--tcrn-space-1);
  padding-block-end: calc(var(--tcrn-space-1) + env(safe-area-inset-bottom, 0px));
}
.tcrn-bottom-tab-bar--sticky {
  position: sticky;
  inset-block-end: 0;
  z-index: 60;
}
.tcrn-bottom-tab-bar__item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--tcrn-space-0h);
  min-block-size: 50px;
  padding-inline: var(--tcrn-space-1);
  padding-block: var(--tcrn-space-1);
  border: 0;
  border-radius: var(--tcrn-radius-control);
  background: transparent;
  color: var(--tcrn-color-ink-3);
  font-family: var(--tcrn-type-family-ui);
  font-size: var(--tcrn-type-size-caption);
  font-weight: var(--tcrn-type-weight-medium);
  line-height: 1.1;
  text-decoration: none;
  cursor: pointer;
}
.tcrn-bottom-tab-bar__item:hover {
  background-color: var(--tcrn-color-hover);
  color: var(--tcrn-color-ink);
}
.tcrn-bottom-tab-bar__item--active,
.tcrn-bottom-tab-bar__item[aria-current="page"] {
  color: var(--tcrn-color-acc);
  font-weight: var(--tcrn-type-weight-strong);
}
.tcrn-bottom-tab-bar__item:focus-visible {
  outline: none;
  box-shadow: var(--tcrn-focus-ring);
}
.tcrn-bottom-tab-bar__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: var(--tcrn-type-size-reading);
}
.tcrn-bottom-tab-bar__label {
  max-inline-size: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tcrn-bottom-tab-bar__badge {
  position: absolute;
  inset-block-start: var(--tcrn-space-0h);
  inset-inline-end: var(--tcrn-space-1h);
  padding-inline: var(--tcrn-space-1);
  border-radius: var(--tcrn-radius-pill);
  background-color: var(--tcrn-color-acc);
  color: var(--tcrn-color-on-acc);
  font-family: var(--tcrn-type-family-mono);
  font-size: var(--tcrn-type-size-caption);
  line-height: 1.3;
}

/* ==========================================================================
   8. Tactile Material Swatch & Reduced-Motion Overrides
   ========================================================================== */
.tcrn-material-swatch {
  position: relative;
  block-size: 112px;
  border-radius: var(--tcrn-radius-control);
  overflow: hidden;
  border: 1px solid var(--tcrn-color-line-2);
  cursor: crosshair;
  display: flex;
  align-items: flex-end;
  padding: var(--tcrn-space-2h);
}
.tcrn-material-swatch__label {
  position: relative;
  z-index: 12;
  font-weight: var(--tcrn-type-weight-strong);
  font-size: var(--tcrn-type-size-meta);
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.22);
}

.tcrn-collectible-stage--reduced *,
.tcrn-collectible-stage--reduced *::before,
.tcrn-collectible-stage--reduced *::after {
  animation-duration: 140ms !important;
  transition-duration: 140ms !important;
}
.tcrn-collectible-stage--reduced .tcrn-collectible-stage__viewport {
  animation: none !important;
}
.tcrn-collectible-stage--reduced .tcrn-collectible-stage__burst,
.tcrn-collectible-stage--reduced .tcrn-reveal-sweep::after,
.tcrn-collectible-stage--reduced .tcrn-reveal-sweep::before,
.tcrn-collectible-stage--reduced .tcrn-sr-blade,
.tcrn-collectible-stage--reduced .tcrn-ssr-pillar,
.tcrn-collectible-stage--reduced .tcrn-corona-rays,
.tcrn-collectible-stage--reduced .tcrn-ur-shatter,
.tcrn-collectible-stage--reduced .tcrn-cutin-ring,
.tcrn-collectible-stage--reduced .tcrn-tear-slash-beam {
  display: none !important;
}

@media (prefers-reduced-motion: reduce) {
  :root,
  .tcrn-collectible-stage,
  .tcrn-tactile-card,
  .tcrn-foil-pack {
    --tcrn-dur-tear-snap: 80ms;
    --tcrn-dur-tear-slash: 100ms;
    --tcrn-dur-tear-strip-fly: 140ms;
    --tcrn-dur-card-emerge: 140ms;
    --tcrn-dur-flip-n: 140ms;
    --tcrn-dur-flip-r: 140ms;
    --tcrn-dur-flip-sr: 160ms;
    --tcrn-dur-flip-ssr: 180ms;
    --tcrn-dur-flip-ur: 200ms;
    --tcrn-dur-cutin-sr: 160ms;
    --tcrn-dur-cutin-ssr: 180ms;
    --tcrn-dur-cutin-ur: 200ms;
    --tcrn-dur-stack-swipe: 140ms;
    --tcrn-dur-sheen-sweep: 0ms;
    --tcrn-dur-burst-decay: 0ms;
  }
}
`;
