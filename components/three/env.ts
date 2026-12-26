// Shared by every WebGL scene.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Quality = { low: boolean; pixelRatio: number };

export type SceneOptions = { reducedMotion: boolean; quality: Quality; onFirstFrame?: () => void };

export type SceneHandle = {
  setActive: (active: boolean) => void;
  setPointer?: (x: number, y: number) => void;
  dispose: () => void;
};

// Lets the page respond between pieces of set-up work.
export const pause = () => new Promise<void>((r) => setTimeout(r));

// Few cores, little memory or a small screen: fewer particles, no
// post-processing, lower pixel ratio.
export function detectQuality(): Quality {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const small = window.innerWidth < 900;
  const low = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4 || small;
  return { low, pixelRatio: Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.75) };
}

const SOFTWARE = /swiftshader|llvmpipe|softpipe|basic render/i;

/**
 * Throws without WebGL 2, or when the processor would have to stand in for a
 * graphics card: that makes the whole page slow, and the stills look the same.
 * Callers needn't test for either with a second, throwaway context.
 */
export function createRenderer(canvas: HTMLCanvasElement, q: Quality, { alpha = false, antialias = !q.low } = {}) {
  const options = { antialias, powerPreference: "high-performance" } as const;
  const context = canvas.getContext("webgl2", { ...options, alpha: true, depth: true, stencil: false, failIfMajorPerformanceCaveat: true });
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

// Studio-style reflections for the metal, generated in code: no texture download.
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  return target;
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
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(0.05, Math.max(0, raw));
    time += dt;
    slow = raw > 0.028 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45) {
      if (renderer.getPixelRatio() > 0.75) {
        renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() * 0.8));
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
