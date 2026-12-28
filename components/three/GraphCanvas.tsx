"use client";

import { useEffect, useRef, useState } from "react";
import { useMode } from "@/hooks/useMode";
import { useStillScenes } from "@/hooks/useSceneMotion";
import type { GraphEdge, GraphHandle, GraphNode } from "./graphScene";

/**
 * Mounts a 3D graph when it is about to scroll into view and pauses it when it
 * leaves. Purely visual: whoever renders it supplies the same nodes as real
 * buttons, which are also what remains when WebGL is unavailable.
 */
export default function GraphCanvas({
  nodes,
  edges,
  labels,
  always,
  distance,
  shift,
  turnToFocus,
  focus,
  onSelect,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  labels: Record<string, string>;
  always?: string[]; // labels shown even when nothing is focused
  distance: number;
  shift?: number;
  turnToFocus?: boolean;
  focus: string | null;
  onSelect: (id: string) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handle = useRef<GraphHandle | null>(null);
  const labelEls = useRef(new Map<string, HTMLSpanElement>());
  const [state, setState] = useState<"idle" | "ready" | "failed">("idle");
  const [hovered, setHovered] = useState<string | null>(null);
  const { scenes } = useMode();
  const reducedMotion = useStillScenes();
  const [life, setLife] = useState(0);
  const live = useRef({ onSelect, focus });
  useEffect(() => {
    live.current = { onSelect, focus };
  });

  useEffect(() => {
    const el = wrap.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || !scenes) return;
    let cancelled = false;
    let started = false;
    let near = false;
    let lost = false; // the phone took the graphics memory: rebuild when next seen
    let revival = 0;
    const widths = new Map<string, number>();
    const apply = () => {
      const seen = near && document.visibilityState === "visible";
      if (seen && lost) return setLife((n) => n + 1);
      handle.current?.setActive(seen);
    };
    const start = async () => {
      const { detectQuality } = await import("./env");
      const { createGraphScene } = await import("./graphScene");
      if (cancelled) return;
      const h = await createGraphScene(canvas, {
        nodes,
        edges,
        distance,
        shift,
        turnToFocus,
        reducedMotion,
        quality: detectQuality(),
        onFirstFrame: () => setState("ready"),
        onHover: setHovered,
        onSelect: (id) => live.current.onSelect(id),
        onProject: (pts) => {
          const narrow = canvas.clientWidth < 640;
          const placed: { x: number; y: number; half: number }[] = [];
          for (const p of narrow ? [...pts].sort((a, b) => a.y - b.y) : pts) {
            const l = labelEls.current.get(p.id);
            if (!l) continue;
            // Names stay inside a narrow frame instead of being cut off.
            const half = (widths.get(p.id) ?? widths.set(p.id, l.offsetWidth / 2).get(p.id)!) + 6;
            const x = Math.max(half, Math.min(canvas.clientWidth - half, p.x));
            // In a small frame, a name that would cover another moves below it.
            let y = p.y;
            if (narrow && l.style.opacity !== "0") {
              for (const o of placed) if (Math.abs(o.x - x) < o.half + half - 8 && Math.abs(o.y - y) < 21) y = o.y + 21;
              placed.push({ x, y, half });
            }
            l.style.visibility = "visible";
            l.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
            l.style.setProperty("--depth", String(Math.min(1, Math.max(0.75, 0.95 + p.depth * 0.3)).toFixed(2)));
          }
        },
      });
      if (cancelled) return h.dispose();
      handle.current = h;
      h.setFocus(live.current.focus);
      apply();
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && !started) {
          started = true;
          start().catch(() => setState("failed"));
        }
        apply();
      },
      { rootMargin: "900px 0px" } // ready before it is reached
    );
    io.observe(el);
    const onLost = (e: Event) => {
      e.preventDefault();
      if (life >= 5) return setState("failed");
      setState("idle");
      lost = true;
      revival = window.setTimeout(apply, 600);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    document.addEventListener("visibilitychange", apply);
    return () => {
      cancelled = true;
      clearTimeout(revival);
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", apply);
      handle.current?.dispose();
      handle.current = null;
      setState("idle");
    };
  }, [nodes, edges, distance, shift, turnToFocus, reducedMotion, scenes, life]);

  useEffect(() => handle.current?.setFocus(focus), [focus]);

  const active = hovered ?? focus;
  const linked = new Set(active ? edges.flatMap((e) => (e.from === active ? [e.to] : e.to === active ? [e.from] : [])) : []);

  const activeShape = nodes.find((n) => n.id === active)?.shape;

  if (!scenes || state === "failed") return null;
  return (
    <div ref={wrap} aria-hidden="true" className="scene-bg absolute inset-0 overflow-hidden">
      <canvas
        key={`${reducedMotion}-${life}`}
        ref={canvasRef}
        className="h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing"
        style={{ opacity: state === "ready" ? 1 : 0 }}
      />
      {state === "ready" &&
        nodes.map((n) => {
          // Focusing a small point hides its landmark's label, which would sit on top of it.
          const show = active ? n.id === active || (linked.has(n.id) && !(n.shape && !activeShape)) : !always || always.includes(n.id);
          return (
            <span
              key={n.id}
              ref={(el) => {
                if (el) labelEls.current.set(n.id, el);
                else labelEls.current.delete(n.id);
              }}
              className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-md bg-[rgb(5_9_20/0.82)] px-2 py-0.5 text-[0.8125rem] leading-tight sm:text-[0.9375rem] transition-opacity duration-200 ${n.shape === "hub" ? "max-sm:hidden" : ""} ${n.id === active ? "z-10 font-semibold text-fg" : "text-fg"}`}
              style={{ visibility: "hidden", opacity: show ? "var(--depth, 1)" : 0 }}
            >
              {labels[n.id]}
            </span>
          );
        })}
    </div>
  );
}
