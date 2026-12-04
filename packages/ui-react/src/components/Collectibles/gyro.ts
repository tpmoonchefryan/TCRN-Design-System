import { useEffect, useMemo, useRef, useState } from "react";

export type GyroMode = "idle" | "native" | "simulated" | "denied" | "unsupported";

export interface GyroStateSnapshot {
  enabled: boolean;
  mode: GyroMode;
  rx: number;
  ry: number;
}

export interface TcrnGyroControllerOptions {
  /** Maximum tilt magnitude in degrees (default 14). */
  maxDeg?: number;
  /** Minimum orientation delta in degrees required to wake the loop (default 0.35). */
  deadZoneDeg?: number;
  /** Exponential smoothing factor per animation frame (default 0.16). */
  lerp?: number;
  /** Callback invoked when enabled/mode/target angles change. */
  onStateChange?: (state: GyroStateSnapshot) => void;
  /** Optional instrumentation callback invoked on each active animation frame. */
  onFrame?: () => void;
  /** Optional callback invoked when the animation loop converges and stops at 0 rAF/s. */
  onIdle?: () => void;
}

export interface GyroTargetOptions {
  /** Tilt multiplier for this element (default 1). */
  scale?: number;
  /** Maximum parallax translation in px (default 8). */
  parallaxPx?: number;
}

interface GyroTargetEntry {
  el: HTMLElement;
  scale: number;
  parallaxPx: number;
  pausedByPointer: boolean;
}

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<"granted" | "denied">;
}

/**
 * Native DeviceOrientation & tactile tilt controller for collectible surfaces.
 *
 * Guarantees:
 * - iOS 13+ compliant (`DeviceOrientationEvent.requestPermission()` inside user gesture).
 * - Automatic screen-orientation axis remapping (`0 / 90 / -90 / 180`).
 * - Natural holding-posture auto-calibration + manual `calibrate()`.
 * - Zero idle repaints: dead-zone filtering and convergence auto-stop (`0 rAF/s` at rest).
 * - Deterministic desktop simulation (`setSimulatedTilt(rx, ry)`).
 */
export class TcrnGyroController {
  readonly maxDeg: number;
  readonly deadZoneDeg: number;
  readonly lerp: number;
  private readonly onStateChange: (state: GyroStateSnapshot) => void;
  private readonly onFrame: () => void;
  private readonly onIdle: () => void;

  private readonly targets = new Set<GyroTargetEntry>();
  enabled = false;
  mode: GyroMode = "idle";
  private hasBaseline = false;
  private baseBeta = 45;
  private baseGamma = 0;

  private targetRx = 0;
  private targetRy = 0;
  private curRx = 0;
  private curRy = 0;
  private rafId = 0;

  private readonly handleOrientationBound: (ev: DeviceOrientationEvent) => void;
  private readonly handleVisibilityBound: () => void;

  constructor(options: TcrnGyroControllerOptions = {}) {
    this.maxDeg = options.maxDeg ?? 14;
    this.deadZoneDeg = options.deadZoneDeg ?? 0.35;
    this.lerp = options.lerp ?? 0.16;
    this.onStateChange = options.onStateChange ?? (() => {});
    this.onFrame = options.onFrame ?? (() => {});
    this.onIdle = options.onIdle ?? (() => {});

    this.handleOrientationBound = (ev) => this.handleOrientation(ev);
    this.handleVisibilityBound = () => {
      if (typeof document !== "undefined" && document.hidden) this.stopLoop();
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.handleVisibilityBound);
    }
  }

  static isSupported(): boolean {
    return typeof window !== "undefined" && "DeviceOrientationEvent" in window;
  }

  static needsPermission(): boolean {
    if (!TcrnGyroController.isSupported()) return false;
    const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission | undefined;
    return typeof ctor?.requestPermission === "function";
  }

  getState(): GyroStateSnapshot {
    return {
      enabled: this.enabled,
      mode: this.mode,
      rx: Number(this.targetRx.toFixed(1)),
      ry: Number(this.targetRy.toFixed(1))
    };
  }

  register(el: HTMLElement | null, opts: GyroTargetOptions = {}): () => void {
    if (!el) return () => {};
    const entry: GyroTargetEntry = {
      el,
      scale: opts.scale ?? 1,
      parallaxPx: opts.parallaxPx ?? 8,
      pausedByPointer: false
    };
    this.targets.add(entry);
    this.applyTargets();
    return () => {
      this.targets.delete(entry);
    };
  }

  setPointerOverride(el: HTMLElement | null, active: boolean): void {
    if (!el) return;
    for (const target of this.targets) {
      if (target.el === el) target.pausedByPointer = active;
    }
  }

  async enableNative(): Promise<{ ok: true; mode: "native" } | { ok: false; reason: string }> {
    if (!TcrnGyroController.isSupported()) {
      this.mode = "unsupported";
      this.emit();
      return { ok: false, reason: "unsupported" };
    }
    try {
      if (TcrnGyroController.needsPermission()) {
        const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventWithPermission;
        const result = await ctor.requestPermission?.();
        if (result !== "granted") {
          this.mode = "denied";
          this.emit();
          return { ok: false, reason: "denied" };
        }
      }
      this.disable();
      this.enabled = true;
      this.mode = "native";
      this.hasBaseline = false;
      window.addEventListener("deviceorientation", this.handleOrientationBound, { passive: true });
      this.emit();
      return { ok: true, mode: "native" };
    } catch (err) {
      this.mode = "denied";
      this.emit();
      return { ok: false, reason: err instanceof Error ? err.message : "permission_error" };
    }
  }

  disable(): void {
    if (this.mode === "native" && typeof window !== "undefined") {
      window.removeEventListener("deviceorientation", this.handleOrientationBound);
    }
    this.enabled = false;
    this.mode = "idle";
    this.targetRx = 0;
    this.targetRy = 0;
    this.ensureLoop();
    this.emit();
  }

  calibrate(): void {
    this.hasBaseline = false;
    this.targetRx = 0;
    this.targetRy = 0;
    this.ensureLoop();
    this.emit();
  }

  setSimulatedTilt(rxDeg: number, ryDeg: number): void {
    if (this.mode === "native" && typeof window !== "undefined") {
      window.removeEventListener("deviceorientation", this.handleOrientationBound);
    }
    this.enabled = true;
    this.mode = "simulated";
    this.targetRx = Math.max(-this.maxDeg, Math.min(this.maxDeg, rxDeg));
    this.targetRy = Math.max(-this.maxDeg, Math.min(this.maxDeg, ryDeg));
    this.ensureLoop();
    this.emit();
  }

  destroy(): void {
    if (this.mode === "native" && typeof window !== "undefined") {
      window.removeEventListener("deviceorientation", this.handleOrientationBound);
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this.handleVisibilityBound);
    }
    this.stopLoop();
    this.targets.clear();
  }

  private handleOrientation(ev: DeviceOrientationEvent): void {
    if (ev.beta == null || ev.gamma == null) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const screenAngle =
      typeof screen !== "undefined" && screen.orientation && typeof screen.orientation.angle === "number"
        ? screen.orientation.angle
        : typeof window !== "undefined" && typeof (window as Window & { orientation?: number }).orientation === "number"
          ? ((window as Window & { orientation?: number }).orientation ?? 0)
          : 0;
    const angle = screenAngle % 360;

    let beta = ev.beta;
    let gamma = ev.gamma;
    if (angle === 90) {
      [beta, gamma] = [gamma, -beta];
    } else if (angle === -90 || angle === 270) {
      [beta, gamma] = [-gamma, beta];
    } else if (angle === 180) {
      beta = -beta;
      gamma = -gamma;
    }

    if (!this.hasBaseline) {
      this.baseBeta = beta;
      this.baseGamma = gamma;
      this.hasBaseline = true;
    }

    const dBeta = beta - this.baseBeta;
    const dGamma = gamma - this.baseGamma;
    const rx = Math.max(-this.maxDeg, Math.min(this.maxDeg, -dBeta * 0.48));
    const ry = Math.max(-this.maxDeg, Math.min(this.maxDeg, dGamma * 0.56));

    if (Math.abs(rx - this.targetRx) < this.deadZoneDeg && Math.abs(ry - this.targetRy) < this.deadZoneDeg) {
      return;
    }
    this.targetRx = rx;
    this.targetRy = ry;
    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (typeof window === "undefined" || typeof requestAnimationFrame !== "function") {
      this.curRx = this.targetRx;
      this.curRy = this.targetRy;
      this.applyTargets();
      if (!this.enabled && this.targetRx === 0 && this.targetRy === 0) {
        this.onIdle();
      }
      return;
    }
    if (this.rafId || (typeof document !== "undefined" && document.hidden)) return;
    const tick = () => {
      this.onFrame();
      this.curRx += (this.targetRx - this.curRx) * this.lerp;
      this.curRy += (this.targetRy - this.curRy) * this.lerp;
      this.applyTargets();

      const settled =
        Math.abs(this.targetRx - this.curRx) < 0.04 &&
        Math.abs(this.targetRy - this.curRy) < 0.04;
      if (settled) {
        this.curRx = this.targetRx;
        this.curRy = this.targetRy;
        this.applyTargets();
        this.rafId = 0;
        this.onIdle();
        return;
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
      this.onIdle();
    }
  }

  private applyTargets(): void {
    const nx = this.curRy / this.maxDeg;
    const ny = -this.curRx / this.maxDeg;
    const mx = `${(50 + nx * 42).toFixed(1)}%`;
    const my = `${(50 + ny * 42).toFixed(1)}%`;
    const mag = Math.min(1, Math.hypot(nx, ny));
    const sheenOp = (this.enabled && mag > 0.05 ? 0.25 + mag * 0.72 : 0).toFixed(2);

    for (const target of this.targets) {
      if (!target.el.isConnected) {
        this.targets.delete(target);
        continue;
      }
      if (target.pausedByPointer) continue;
      const rx = (this.curRx * target.scale).toFixed(2);
      const ry = (this.curRy * target.scale).toFixed(2);
      const px = (nx * target.parallaxPx * target.scale).toFixed(2);
      const py = (ny * target.parallaxPx * target.scale).toFixed(2);
      target.el.style.setProperty("--rx", `${rx}deg`);
      target.el.style.setProperty("--ry", `${ry}deg`);
      target.el.style.setProperty("--gx", `${px}px`);
      target.el.style.setProperty("--gy", `${py}px`);
      target.el.style.setProperty("--mx", mx);
      target.el.style.setProperty("--my", my);
      target.el.style.setProperty("--sheen-op", sheenOp);
    }
  }

  private emit(): void {
    this.onStateChange(this.getState());
  }
}

export function createTcrnGyroController(options: TcrnGyroControllerOptions = {}): TcrnGyroController {
  return new TcrnGyroController(options);
}

export interface UseTcrnGyroResult {
  controller: TcrnGyroController;
  state: GyroStateSnapshot;
  supported: boolean;
  needsPermission: boolean;
}

export function useTcrnGyro(options: Omit<TcrnGyroControllerOptions, "onStateChange"> = {}): UseTcrnGyroResult {
  const { maxDeg = 14, deadZoneDeg = 0.35, lerp = 0.16, onFrame, onIdle } = options;
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  const [state, setState] = useState<GyroStateSnapshot>({ enabled: false, mode: "idle", rx: 0, ry: 0 });
  const controller = useMemo(
    () =>
      new TcrnGyroController({
        maxDeg,
        deadZoneDeg,
        lerp,
        onStateChange: (next) => setState(next),
        onFrame: () => onFrameRef.current?.(),
        onIdle: () => onIdleRef.current?.()
      }),
    [maxDeg, deadZoneDeg, lerp]
  );

  useEffect(() => () => controller.destroy(), [controller]);

  return {
    controller,
    state,
    supported: TcrnGyroController.isSupported(),
    needsPermission: TcrnGyroController.needsPermission()
  };
}
