"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { useMode } from "@/hooks/useMode";
import { INTRO_STORAGE_KEY } from "@/lib/init-scripts";
import { turnOnSceneMotion, useStillScenes } from "@/hooks/useSceneMotion";
import type { Stage, WorldHandle } from "@/components/three/worldScene";
import { LAYERS } from "./layers";

// Ends the opening sequence: the content is already on the page, so this only
// removes the animation.
const INTRO_MS = 4600;

function endIntro() {
  document.documentElement.setAttribute("data-intro", "done");
  try {
    sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {}
}

/**
 * The 3D world behind the page. Sections marked data-stage are see-through and
 * say which form it takes; everything else covers it, and it pauses while
 * covered. Elements marked data-layer build the system as they pass the middle
 * of the screen. Stills of each form sit underneath, for the wait before WebGL
 * and for visitors without it.
 */
export default function World() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<WorldHandle | null>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const place = useRef({ stage: "core" as Stage, layer: 1, onScreen: true });
  const [stage, setStage] = useState<Stage>("core");
  const [visible, setVisible] = useState(false);
  const reducedMotion = useStillScenes();
  const [life, setLife] = useState(0); // counts rebuilds after the phone took the graphics memory
  const { mode } = useMode();
  const on = mode === "cinematic" || mode === "engineering";

  // Where the visitor is on the page.
  useEffect(() => {
    const stages = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
    const layers = Array.from(document.querySelectorAll<HTMLElement>("[data-layer]"));
    const middle = { rootMargin: "-48% 0px -48% 0px" };
    const stageIo = new IntersectionObserver((es) => {
      for (const e of es)
        if (e.isIntersecting) {
          place.current.stage = (e.target as HTMLElement).dataset.stage as Stage;
          setStage(place.current.stage);
          handle.current?.setStage(place.current.stage);
        }
    }, middle);
    const setLayer = (n: number) => {
      place.current.layer = n;
      layers.forEach((l, i) => l.toggleAttribute("data-current", i === n - 1));
      handle.current?.setBuilt(n);
    };
    const layerIo = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) setLayer(Number((e.target as HTMLElement).dataset.layer));
    }, middle);
    // Beside the scene the steps scroll past; below it they are swiped through.
    const wide = window.matchMedia("(min-width: 1024px)");
    const row = layers[0]?.parentElement;
    const onSwipe = () => {
      if (row && !wide.matches) setLayer(1 + Math.round((row.scrollLeft / Math.max(1, row.scrollWidth - row.clientWidth)) * (layers.length - 1)));
    };
    const watchLayers = () => {
      layerIo.disconnect();
      if (wide.matches) layers.forEach((l) => layerIo.observe(l));
      else onSwipe();
    };
    watchLayers();
    row?.addEventListener("scroll", onSwipe, { passive: true });
    wide.addEventListener("change", watchLayers);
    const seen = new Set<Element>();
    const seenIo = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
      place.current.onScreen = seen.size > 0;
      handle.current?.setActive(place.current.onScreen && document.visibilityState === "visible");
    });
    stages.forEach((s) => (stageIo.observe(s), seenIo.observe(s)));
    return () => {
      wide.removeEventListener("change", watchLayers);
      row?.removeEventListener("scroll", onSwipe);
      [stageIo, layerIo, seenIo].forEach((io) => io.disconnect());
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!on || !canvas) return;
    let cancelled = false;
    const intro = document.documentElement.getAttribute("data-intro") === "play";
    const apply = () => handle.current?.setActive(place.current.onScreen && document.visibilityState === "visible");

    const start = async () => {
      const { detectQuality, pause } = await import("@/components/three/env");
      await pause();
      const { createWorldScene } = await import("@/components/three/worldScene");
      if (cancelled) return;
      const h = await createWorldScene(canvas, {
        reducedMotion,
        quality: detectQuality(),
        intro,
        stage: place.current.stage,
        onFirstFrame: () => !cancelled && setVisible(true),
        onLabels: (pts) =>
          pts.forEach((p, i) => {
            const el = labels.current[i];
            if (!el) return;
            el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(calc(-100% - 14px), -50%)`;
            el.style.opacity = p.on.toFixed(2);
          }),
      });
      if (cancelled) return h.dispose();
      handle.current = h;
      h.setStage(place.current.stage);
      h.setBuilt(place.current.layer);
      if (document.documentElement.getAttribute("data-intro") === "done") h.skipIntro();
      apply();
    };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    // Phones show the still first and get the live scene once the page is usable.
    let id = 0;
    const wait = window.setTimeout(() => {
      id = Number(idle(() => void start().catch(() => setVisible(false)), { timeout: 600 }));
    }, window.innerWidth < 1024 && !life ? 500 : 0);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      handle.current?.setPointer?.((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    // A finger moves the scene too, and so does tilting the phone where that
    // needs no permission.
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) handle.current?.setPointer?.((t.clientX / window.innerWidth) * 2.4 - 1.2, (t.clientY / window.innerHeight) * 2 - 1);
    };
    const onTouchEnd = () => handle.current?.setPointer?.(0, 0);
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const to = (v: number) => Math.max(-1, Math.min(1, v / 28));
      handle.current?.setPointer?.(to(e.gamma), to(e.beta - 45));
    };
    const tilts = window.matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window && !("requestPermission" in DeviceOrientationEvent);

    // Phones take graphics memory back when another app needs it. Show the
    // still, and build the scene again once the page is in front.
    let revival = 0;
    const revive = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", revive);
      setLife((n) => n + 1);
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      setVisible(false);
      if (cancelled || life >= 5) return;
      document.addEventListener("visibilitychange", revive);
      revival = window.setTimeout(revive, 600);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    if (tilts) window.addEventListener("deviceorientation", onTilt);
    document.addEventListener("visibilitychange", apply);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelled = true;
      clearTimeout(wait);
      cancelIdle(id);
      clearTimeout(revival);
      document.removeEventListener("visibilitychange", revive);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("deviceorientation", onTilt);
      document.removeEventListener("visibilitychange", apply);
      canvas.removeEventListener("webglcontextlost", onLost);
      handle.current?.dispose();
      handle.current = null;
      setVisible(false);
    };
  }, [on, reducedMotion, life]);

  // Any sign of intent ends the opening sequence.
  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "play") return;
    const finish = () => {
      endIntro();
      handle.current?.skipIntro();
      cleanup();
    };
    const timer = window.setTimeout(() => {
      endIntro();
      cleanup();
    }, INTRO_MS);
    const events = ["keydown", "wheel", "touchmove", "pointerdown"] as const;
    const cleanup = () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, finish));
    };
    events.forEach((e) => window.addEventListener(e, finish, { passive: true }));
    return cleanup;
  }, []);

  return (
    <>
      <div aria-hidden="true" className="world no-print">
        <div className="world-still" data-form={stage} data-covered={visible} />
        {/* Keyed so a disposed WebGL context is never reused. */}
        <canvas key={`${on}-${reducedMotion}-${life}`} ref={canvasRef} className="absolute inset-0 h-full w-full transition-opacity duration-700" style={{ opacity: visible ? 1 : 0 }} />
        {visible &&
          LAYERS.map((l, i) => (
            <span
              key={l.id}
              ref={(el) => {
                labels.current[i] = el;
              }}
              className="world-label"
              style={{ opacity: 0, color: l.tone }}
            >
              {l.name}
            </span>
          ))}
      </div>
      {on && reducedMotion && (
        <button type="button" className="motion-offer btn btn-secondary btn-sm no-print" onClick={turnOnSceneMotion}>
          <Play size={15} aria-hidden="true" />
          Turn on 3D motion
        </button>
      )}
      <button type="button" className="intro-only btn btn-secondary btn-sm fixed bottom-6 right-6 z-40" onClick={endIntro}>
        Skip intro
      </button>
    </>
  );
}
