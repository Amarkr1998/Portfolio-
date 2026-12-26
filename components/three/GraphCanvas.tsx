"use client";

import { useEffect, useRef, useState } from "react";
import { useMode } from "@/hooks/useMode";
import { useReducedMotion } from "@/hooks/useReducedMotion";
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
  const reducedMotion = useReducedMotion();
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
    const apply = () => handle.current?.setActive(near && document.visibilityState === "visible");
    const start = async () => {
      const { detectQuality } = await import("./env");
      const { createGraphScene } = await import("./graphScene");
      if (cancelled) return;
      handle.current = createGraphScene(canvas, {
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
          for (const p of pts) {
            const l = labelEls.current.get(p.id);
            if (!l) continue;
            l.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translateX(-50%)`;
            l.style.setProperty("--depth", String(Math.min(1, Math.max(0.75, 0.95 + p.depth * 0.3)).toFixed(2)));
          }
        },
      });
      handle.current.setFocus(live.current.focus);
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
      { rootMargin: "200px" }
    );
    io.observe(el);
    const onLost = (e: Event) => {
      e.preventDefault();
      setState("failed");
    };
    canvas.addEventListener("webglcontextlost", onLost);
    document.addEventListener("visibilitychange", apply);
    return () => {
      cancelled = true;
      io.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", apply);
      handle.current?.dispose();
      handle.current = null;
      setState("idle");
    };
  }, [nodes, edges, distance, shift, turnToFocus, reducedMotion, scenes]);

  useEffect(() => handle.current?.setFocus(focus), [focus]);

  const active = hovered ?? focus;
  const linked = new Set(active ? edges.flatMap((e) => (e.from === active ? [e.to] : e.to === active ? [e.from] : [])) : []);

  const activeShape = nodes.find((n) => n.id === active)?.shape;

  if (!scenes || state === "failed") return null;
  return (
    <div ref={wrap} aria-hidden="true" className="scene-bg absolute inset-0 overflow-hidden">
      <canvas
        key={String(reducedMotion)}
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
              className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-md bg-[rgb(5_9_20/0.82)] px-2 py-0.5 text-[0.9375rem] leading-tight transition-opacity duration-200 ${n.id === active ? "z-10 font-semibold text-fg" : "text-fg"}`}
              style={{ opacity: show ? "var(--depth, 1)" : 0 }}
            >
              {labels[n.id]}
            </span>
          );
        })}
    </div>
  );
}
