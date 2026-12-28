// Shared by every WebGL scene.
import * as THREE from "three";

export type Quality = { low: boolean; pixelRatio: number };

export type SceneOptions = { reducedMotion: boolean; quality: Quality; onFirstFrame?: () => void };

export type SceneHandle = {
  setActive: (active: boolean) => void;
  setPointer?: (x: number, y: number) => void;
  dispose: () => void;
};

// Lets the page respond between pieces of set-up work.
export const pause = () => new Promise<void>((r) => setTimeout(r));

// Few cores, little memory or a small screen: fewer particles and no
// post-processing. Phones have dense screens, where a low pixel ratio looks
// blurred, so they start sharp and createLoop lowers it if they can't keep up.
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.innerWidth < 900;
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 3;
  return { low: weak || small, pixelRatio: Math.min(window.devicePixelRatio || 1, weak ? 1.25 : small ? 2 : 1.75) };
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render/i;

/**
 * Throws without WebGL 2, or when the processor would have to stand in for a
 * graphics card: that makes the whole page slow, and the stills look the same.
 * Callers needn't test for either with a second, throwaway context.
 */
export function createRenderer(canvas: HTMLCanvasElement, q: Quality, { alpha = false, antialias = !q.low } = {}) {
  const options = { antialias, powerPreference: "high-performance" } as const;
  // Some phones report a "performance caveat" for a perfectly good graphics chip.
  const phone = window.matchMedia("(pointer: coarse)").matches;
  const context = canvas.getContext("webgl2", { ...options, alpha: true, depth: true, stencil: false, failIfMajorPerformanceCaveat: !phone });
  if (!context) throw new Error("NO_WEBGL");
  // Browsers don't always count their own software renderer as slow.
  const info = context.getExtension("WEBGL_debug_renderer_info");
  if (info && SOFTWARE.test(String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)))) {
    context.getExtension("WEBGL_lose_context")?.loseContext();
    throw new Error("SOFTWARE_WEBGL");
  }
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha, ...options });
  renderer.setPixelRatio(q.pixelRatio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Reading the logs waits for every shader to finish compiling, which froze a
  // cold start for up to 800 ms. Only useful while writing shaders.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  return renderer;
}

// The metal's reflections, painted once onto a small texture. Real environment
// lighting looks much the same here but its shaders take over a second to
// compile on a cold start.
export function matcap(lit: boolean) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const glow = (x: number, y: number, r: number, color: string) => {
    const l = g.createRadialGradient(x * S, y * S, 0, x * S, y * S, r * S);
    l.addColorStop(0, color);
    l.addColorStop(1, "transparent");
    g.fillStyle = l;
    g.fillRect(0, 0, S, S);
  };
  const base = g.createLinearGradient(0, 0, 0, S);
  base.addColorStop(0, lit ? "#b4c0d8" : "#ffffff");
  base.addColorStop(0.45, lit ? "#3d4a69" : "#8e96a8");
  base.addColorStop(1, lit ? "#080d1c" : "#2a3040");
  g.fillStyle = base;
  g.fillRect(0, 0, S, S);
  if (lit) {
    glow(0.12, 0.66, 0.45, "rgb(47 98 255 / 0.95)"); // cobalt
    glow(0.84, 0.74, 0.42, "rgb(255 128 48 / 0.95)"); // ember
  }
  glow(0.36, 0.24, 0.3, "rgb(255 255 255 / 0.95)"); // key light
  glow(0.74, 0.34, 0.16, "rgb(230 238 255 / 0.55)");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Compiles ahead of the first draw, which would otherwise freeze the page. Some
// drivers never report that they are done, so it doesn't wait for ever.
export const compiled = (work: Promise<unknown>[]) => Promise.race([Promise.all(work).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);

// Each program also looks up
// its uniforms on first use, so that is spread over several tasks.
export async function warmUp(renderer: THREE.WebGLRenderer) {
  for (const p of [...(renderer.info.programs ?? [])]) {
    p.getUniforms();
    await pause();
  }
}

export function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose?.();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((m) => m.dispose());
  });
}

// Frame loop with a clamped clock. When frames stay slow it lowers the pixel
// ratio step by step instead of letting the scene stutter.
export function createLoop(renderer: THREE.WebGLRenderer, frame: (time: number, dt: number) => void, onRatio: () => void, onStillSlow?: () => void) {
  let raf = 0;
  let running = false;
  let last = 0;
  let time = 0;
  let slow = 0;
  // Phones in low power mode run at a steady 30 frames a second. That is the
  // system's choice, not a scene too heavy to draw, so it mustn't get blurred.
  const small = window.innerWidth < 1024;
  const limit = small ? 0.042 : 0.028;
  const floor = small ? 1 : 0.75;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(0.05, Math.max(0, raw));
    time += dt;
    slow = raw > limit ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45) {
      if (renderer.getPixelRatio() > floor) {
        renderer.setPixelRatio(Math.max(floor, renderer.getPixelRatio() * 0.8));
        onRatio();
      } else onStillSlow?.();
      slow = 0;
    }
    frame(time, dt);
  };
  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}
