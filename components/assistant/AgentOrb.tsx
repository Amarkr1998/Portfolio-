"use client";

import { useEffect, useRef } from "react";

export type OrbState = "idle" | "working" | "speaking";

const SPEED = { idle: 0.3, working: 1.7, speaking: 0.8 };
const TAU = Math.PI * 2;

type V = [number, number, number];
const unit = (v: V): V => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const mean = (...vs: V[]): V => unit([0, 1, 2].map((k) => vs.reduce((s, v) => s + v[k], 0)) as V);
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Plate = { c: V; ring: V[]; seed: number };
const cache = new Map<number, Plate[]>();

/** The hero core's plates: one per vertex of an icosahedron cut `n` ways. */
function plates(n: number): Plate[] {
  const known = cache.get(n);
  if (known) return known;
  const g = (1 + Math.sqrt(5)) / 2;
  const corners: V[] = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) corners.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (a: V, b: V) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 1e-6;
  const found = new Map<string, { c: V; ring: V[] }>();
  corners.forEach((a, i) => corners.forEach((b, j) => corners.forEach((c, k) => {
    if (!(i < j && j < k && near(a, b) && near(b, c) && near(a, c))) return;
    const at = (p: number, q: number) => unit([0, 1, 2].map((x) => a[x] * (n - p - q) + b[x] * p + c[x] * q) as V);
    const face = (...t: V[]) => {
      const mid = mean(...t);
      for (const v of t) {
        const key = v.map((x) => Math.round(x * 1e3) + 0).join();
        if (!found.has(key)) found.set(key, { c: v, ring: [] });
        found.get(key)!.ring.push(mid);
      }
    };
    for (let p = 0; p < n; p++)
      for (let q = 0; p + q < n; q++) {
        face(at(p, q), at(p + 1, q), at(p, q + 1));
        if (p + q < n - 1) face(at(p + 1, q), at(p + 1, q + 1), at(p, q + 1));
      }
  })));
  const out = [...found.values()].map(({ c, ring }, i) => {
    const x = unit(cross(Math.abs(c[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], c));
    const y = cross(c, x);
    const angle = (v: V) => Math.atan2(dot(v, y), dot(v, x));
    // Pulled in a little, which leaves the gap the light comes through.
    const inset = (v: V): V => [0, 1, 2].map((k) => c[k] + (v[k] - c[k]) * 0.91) as V;
    return { c, seed: (i * 0.618) % 1, ring: ring.sort((a, b) => angle(a) - angle(b)).map(inset) };
  });
  cache.set(n, out);
  return out;
}

const rgb = (r: number, g: number, b: number, a = 1) => `rgb(${r | 0} ${g | 0} ${b | 0} / ${a})`;

/**
 * The hero's core in miniature: metal plates over a glowing heart, with
 * satellites on orbits round it. The plates open and everything turns faster
 * while the agent works. Drawn in 2D, so it costs no WebGL context.
 */
export default function AgentOrb({ size, state = "idle", still = false, className = "" }: { size: number; state?: OrbState; still?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = size * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const big = size >= 100;
    const c = size / 2;
    const R = size * 0.4; // the shell
    const core = R * (big ? 0.56 : 0.78);
    const set = plates(big ? 3 : 2);
    const dots = big ? Array.from({ length: 420 }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / 420;
      return { y, r: Math.sqrt(1 - y * y), a: i * Math.PI * (3 - Math.sqrt(5)) };
    }) : [];
    const orbits = big
      ? [{ r: 1.1, x: 1.22, z: -0.42, way: 1 }, { r: 1.16, x: 1.3, z: 0.5, way: -0.7 }]
      : [{ r: 1.08, x: 1.25, z: -0.45, way: 1 }];

    // `turn` runs at the speed of the current state; `open` lifts the plates.
    const draw = (time: number, turn: number, open: number) => {
      g.clearRect(0, 0, size, size);
      const halo = g.createRadialGradient(c, c, core * 0.6, c, c, c);
      halo.addColorStop(0, rgb(47, 98, 255, 0.5 + open * 0.15));
      halo.addColorStop(1, rgb(47, 98, 255, 0));
      g.fillStyle = halo;
      g.fillRect(0, 0, size, size);

      const shell = (front: boolean) => {
        const d = Math.max(0.9, size / 130);
        for (const p of dots) {
          const z = Math.sin(p.a + turn * 0.5) * p.r;
          if (z > 0 !== front) continue;
          // Seen edge-on the shell is densest, so its middle stays clear.
          g.fillStyle = rgb(70 + p.y * 40, 150 + p.y * 70, 255, Math.pow(1 - Math.abs(z), 1.5) * 0.85 + 0.06);
          g.fillRect(c + Math.cos(p.a + turn * 0.5) * p.r * R - d / 2, c - p.y * R - d / 2, d, d);
        }
      };
      // An orbit in short pieces: the half behind the core is drawn before it.
      const orbit = (o: (typeof orbits)[number], front: boolean) => {
        const at = (a: number) => {
          const y = Math.sin(a) * Math.cos(o.x);
          const x = Math.cos(a);
          return [c + (x * Math.cos(o.z) - y * Math.sin(o.z)) * R * o.r, c + (x * Math.sin(o.z) + y * Math.cos(o.z)) * R * o.r, Math.sin(a)];
        };
        const head = (turn * 1.4 * o.way) % TAU;
        const N = 72;
        g.lineWidth = Math.max(0.8, size / 150);
        for (let i = 0; i < N; i++) {
          // Pieces are counted back from the satellite, so the tail is smooth.
          const a = head - (i / N) * TAU * Math.sign(o.way);
          const b = head - ((i + 1.01) / N) * TAU * Math.sign(o.way);
          if (Math.sin((a + b) / 2) > 0 !== front) continue;
          const tail = Math.exp((-i / N) * 9);
          g.strokeStyle = rgb(110 + tail * 145, 140 + tail * 40, 255 - tail * 135, 0.3 + tail * 0.7);
          g.beginPath();
          g.moveTo(...(at(a).slice(0, 2) as [number, number]));
          g.lineTo(...(at(b).slice(0, 2) as [number, number]));
          g.stroke();
        }
        const [x, y] = at(head);
        if (Math.sin(head) > 0 === front) {
          g.fillStyle = "#ffd0a0";
          g.shadowColor = "#ff8a3c";
          g.shadowBlur = size / 9;
          g.beginPath();
          g.arc(x, y, Math.max(1.3, size / 62), 0, TAU);
          g.fill();
          g.shadowBlur = 0;
        }
      };

      shell(false);
      orbits.forEach((o) => orbit(o, false));

      const beat = live.current === "speaking" ? 0.5 + Math.sin(time * 7) * 0.5 : 0.5 + Math.sin(time * 1.5) * 0.3;
      const heart = g.createRadialGradient(c, c, 0, c, c, core);
      heart.addColorStop(0, rgb(255, 150 + beat * 50, 70 + beat * 40));
      heart.addColorStop(0.7, rgb(225, 95 + beat * 40, 35));
      heart.addColorStop(1, rgb(70, 45, 90));
      g.fillStyle = heart;
      g.beginPath();
      g.arc(c, c, core * 0.95, 0, TAU);
      g.fill();

      const [sy, cy, sx, cx] = [Math.sin(turn), Math.cos(turn), Math.sin(0.38), Math.cos(0.38)];
      const spin = (v: V): V => {
        const x = v[0] * cy + v[2] * sy;
        const z = v[2] * cy - v[0] * sy;
        return [x, v[1] * cx - z * sx, v[1] * sx + z * cx];
      };
      g.lineWidth = Math.max(0.5, size / 260);
      for (const p of set) {
        const n = spin(p.c);
        if (n[2] < 0.02) continue;
        const wave = Math.sin(p.c[1] * 4 + time * (1.2 + open * 4) + p.seed * 2) * 0.5 + 0.5;
        const k = core * (1 + wave * (0.02 + open * 0.13));
        const light = Math.max(0, n[0] * -0.45 + n[1] * 0.62 + n[2] * 0.64);
        const edge = Math.pow(1 - n[2], 2);
        const on = Math.max(0, Math.sin(time * (0.8 + open * 2.4) + p.seed * 40) - 0.86) * 7;
        const s = Math.pow(light, 4);
        g.beginPath();
        p.ring.forEach((v, i) => {
          const q = spin(v);
          g[i ? "lineTo" : "moveTo"](c + q[0] * k, c - q[1] * k);
        });
        g.closePath();
        const metal = [9 + s * 95 + edge * 22, 14 + s * 112 + edge * 70, 34 + s * 140 + edge * 150];
        g.fillStyle = rgb(metal[0], metal[1], metal[2]);
        g.fill();
        if (on > 0) {
          // Lit from the middle of the plate, not painted all over.
          const [px, py] = [c + n[0] * k, c - n[1] * k];
          const lamp = g.createRadialGradient(px, py, 0, px, py, core * (big ? 0.24 : 0.36));
          lamp.addColorStop(0, rgb(120, 235, 255, Math.min(1, on) * 0.9));
          lamp.addColorStop(1, rgb(30, 130, 220, 0.05));
          g.fillStyle = lamp;
          g.fill();
        }
        g.strokeStyle = rgb(175, 205, 255, 0.1 + light * 0.45);
        g.stroke();
      }
      // Light from the upper left, shade away from it: this is what makes it round.
      const ball = g.createRadialGradient(c - core * 0.4, c - core * 0.5, 0, c - core * 0.15, c - core * 0.2, core * 1.25);
      ball.addColorStop(0, rgb(225, 238, 255, 0.42));
      ball.addColorStop(0.32, rgb(160, 195, 255, 0.06));
      ball.addColorStop(0.62, rgb(3, 6, 20, 0.12));
      ball.addColorStop(1, rgb(3, 6, 20, 0.62));
      g.fillStyle = ball;
      g.beginPath();
      g.arc(c, c, core * (1.01 + open * 0.05), 0, TAU);
      g.fill();

      shell(true);
      orbits.forEach((o) => orbit(o, true));
      // The shell's clean edge.
      const rim = g.createLinearGradient(0, c - R, 0, c + R);
      rim.addColorStop(0, rgb(110, 225, 240, 0.75));
      rim.addColorStop(1, rgb(60, 95, 255, 0.55));
      g.strokeStyle = rim;
      g.lineWidth = Math.max(0.8, size / 130);
      g.beginPath();
      g.arc(c, c, R * 1.02, 0, TAU);
      g.stroke();
    };

    if (still) {
      draw(0.8, 0.6, live.current === "working" ? 0.7 : 0);
      return;
    }
    let raf = 0;
    let before = 0;
    let turn = 0.6;
    let speed = SPEED.idle;
    let open = 0;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (!big && ms - before < 30) return; // small ones look the same at half the work
      const dt = Math.min(0.05, (ms - (before || ms)) / 1000);
      before = ms;
      speed += (SPEED[live.current] - speed) * dt * 4;
      open += ((live.current === "working" ? 1 : 0) - open) * dt * 5;
      turn += dt * speed;
      draw(ms / 1000, turn, open);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size, still]);

  return <canvas ref={ref} aria-hidden="true" className={className} style={{ width: size, height: size }} />;
}
