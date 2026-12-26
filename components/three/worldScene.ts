// One 3D world behind the whole home page. The same particles form a neural
// core, then a system built layer by layer, then a career helix, then the AK
// emblem, as the visitor scrolls. Loaded on demand, never in the first bundle.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { createCore } from "./core";
import { createLoop, createRenderer, disposeScene, pause, type SceneHandle, type SceneOptions } from "./env";
import { LAYERS } from "@/components/world/layers";

const BG = "#04060d";
const R = 2;
const GAP = 0.92; // between the layers of the system
const HALF = 1.62; // half the width of a layer

export const STAGES = ["core", "system", "helix", "emblem"] as const;
export type Stage = (typeof STAGES)[number];

export type WorldHandle = SceneHandle & {
  skipIntro: () => void;
  setStage: (stage: Stage) => void;
  setBuilt: (layers: number) => void; // how many layers of the system are in place
};

const POINTS_VERT = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec3 aEmblem;
  attribute vec3 aSystem;
  attribute vec3 aHelix;
  attribute vec4 aSeed;
  uniform float uTime, uGather, uForm, uStage, uBuilt, uSize;
  uniform vec2 uPointer;
  uniform vec3 uTone[5];
  varying vec3 vColor;
  varying float vAlpha;

  const vec3 COBALT = vec3(0.10, 0.27, 1.0);
  const vec3 CYAN = vec3(0.24, 0.80, 1.0);
  const vec3 ICE = vec3(0.80, 0.90, 1.0);
  const vec3 EMBER = vec3(1.0, 0.46, 0.13);

  // Each form returns a position and sets its own colour and opacity.
  vec3 core(out vec3 c, out float a) {
    float wave = sin(position.y * 2.6 + uTime * 0.6) * cos(position.x * 2.2 - uTime * 0.45);
    vec3 p = position * (1.0 + wave * 0.014 + aSeed.z * 0.018);
    vec3 n = normalize(position);
    // Bright at the rim, clear in the middle, so it reads as a lit shell.
    float rim = 1.0 - abs(normalize(normalMatrix * n).z);
    a = 0.05 + 0.85 * pow(rim, 2.3);
    c = mix(COBALT * 1.25, CYAN, smoothstep(0.25, 0.95, n.y * 0.5 + 0.5 + (aSeed.y - 0.5) * 0.5));
    c = mix(c, ICE, step(0.93, aSeed.x) * 0.8);
    // Signals spread across the surface.
    for (int i = 0; i < 2; i++) {
      float t = uTime * 0.11 + float(i) * 0.5;
      float id = floor(t) + float(i) * 7.0;
      vec3 from = normalize(vec3(sin(id * 12.9), sin(id * 4.7) * 0.6, abs(cos(id * 7.3)) + 0.25));
      float d = acos(clamp(dot(n, from), -1.0, 1.0));
      float ring = smoothstep(0.16, 0.0, abs(d - fract(t) * 3.0)) * (1.0 - fract(t));
      c = mix(c, EMBER * 1.7, ring);
      a = min(1.0, a + ring * (0.2 + rim * 0.5));
    }
    return p;
  }
  vec3 systemForm(out vec3 c, out float a) {
    float k = floor(aSystem.y / ${GAP.toFixed(2)} + 2.5);
    float b = smoothstep(aSeed.x * 0.4, 0.6 + aSeed.x * 0.4, uBuilt - k);
    vec3 p = aSystem;
    p.y += (1.0 - b) * (1.2 + aSeed.z * 2.6);
    p.xz *= 1.0 + (1.0 - b) * (0.6 + aSeed.w * 1.4);
    float now = smoothstep(1.1, 0.4, abs(uBuilt - k - 1.0));
    c = uTone[int(clamp(k, 0.0, 4.0))] * mix(0.75, 1.35, now);
    a = mix(0.05, mix(0.4, 0.95, now), b);
    return p;
  }
  vec3 helix(out vec3 c, out float a) {
    float b = step(0.5, aSeed.w);
    c = mix(mix(COBALT * 1.3, CYAN, aSeed.y), EMBER * mix(0.8, 1.5, aSeed.y), b);
    a = 0.35 + aSeed.z * 0.65;
    return aHelix;
  }
  vec3 emblem(out vec3 c, out float a) {
    c = mix(ICE, CYAN, step(0.72, aSeed.y) * 0.8);
    c = mix(c, EMBER * 1.4, smoothstep(0.35, 0.0, abs(aEmblem.x + aEmblem.y * 0.4 - (fract(uTime * 0.14) * 9.0 - 4.5))));
    a = 0.75;
    return aEmblem + vec3(0.0, 0.0, sin(uTime + aSeed.w * 6.28) * 0.03);
  }
  vec3 form(float i, out vec3 c, out float a) {
    if (i < 0.5) return core(c, a);
    if (i < 1.5) return systemForm(c, a);
    if (i < 2.5) return helix(c, a);
    return emblem(c, a);
  }

  void main() {
    // Each particle leaves and lands at its own moment, so forms condense
    // rather than slide as one block.
    float s = clamp(uStage, 0.0, 3.0);
    float i = min(floor(s), 2.0);
    float k = smoothstep(aSeed.y * 0.45, 0.55 + aSeed.y * 0.45, s - i);
    vec3 ca, cb; float aa, ab;
    vec3 p = mix(form(i, ca, aa), form(i + 1.0, cb, ab), k);
    vec3 c = mix(ca, cb, k);
    float alpha = mix(aa, ab, k);

    // Opening sequence: scattered, then the emblem, then the core.
    float g = smoothstep(aSeed.x * 0.45, 0.55 + aSeed.x * 0.45, uGather);
    float f = smoothstep(aSeed.y * 0.45, 0.55 + aSeed.y * 0.45, uForm);
    vec3 ce; float ae;
    vec3 e = emblem(ce, ae);
    p = mix(mix(aScatter, e, g), p, f);
    c = mix(ce, c, f);
    alpha = mix(mix(0.3, ae, g), alpha, f);

    float travel = k * (1.0 - k) * 4.0 + f * (1.0 - f) * 4.0;
    p += vec3(sin(aSeed.w * 40.0), cos(aSeed.z * 40.0), sin(aSeed.x * 40.0)) * travel * 0.55;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float near = smoothstep(0.32, 0.0, distance(gl_Position.xy / gl_Position.w, uPointer)) * f;
    // Points off the focal plane grow and fade: cheap depth of field.
    float blur = smoothstep(1.4, 4.2, abs(-mv.z - 7.2));
    gl_PointSize = uSize * (0.5 + aSeed.w * 0.8 + near * 0.35) * (1.0 + blur * 1.6) / -mv.z;
    vAlpha = alpha * (1.0 - blur * 0.75) * (0.55 + aSeed.z * 0.45) + near * 0.07;
    vColor = mix(c, CYAN, near * 0.45);
  }
`;
const POINTS_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float a = smoothstep(0.5, 0.08, length(gl_PointCoord - 0.5)) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

// Colour behind everything: a slow cobalt and violet haze, brightest behind
// the form, so the scene has depth instead of a black void.
const SKY_VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;
const SKY_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime, uStage, uAspect, uOn;
  uniform vec2 uCenter;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ return noise(p)*0.55 + noise(p*2.1+7.3)*0.3 + noise(p*4.3+1.7)*0.15; }
  void main(){
    vec2 q = (vUv - uCenter) * vec2(uAspect, 1.0);
    float n = fbm(q * 1.5 + vec2(uTime * 0.012, uStage * 0.7));
    float glow = exp(-dot(q, q) * 1.5);
    vec3 c = vec3(0.0015, 0.0025, 0.0075);
    c += vec3(0.007, 0.016, 0.075) * glow * (0.35 + n * 0.9);
    c += vec3(0.03, 0.01, 0.07) * smoothstep(0.42, 0.85, n) * 0.55;
    c += vec3(0.0, 0.016, 0.038) * exp(-pow((vUv.y - 0.02) * 3.4, 2.0)) * 0.6;
    gl_FragColor = vec4(c * uOn, 1.0);
  }
`;

// Film grain and vignette in one last pass.
const GRADE = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, uTime: { value: 0 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      c.rgb += (hash(vUv) - 0.5) * 0.022;
      gl_FragColor = c;
    }`,
};

const fib = (i: number, n: number, r: number) => {
  const y = 1 - (2 * (i + 0.5)) / n;
  const q = Math.sqrt(1 - y * y);
  const t = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(t) * q * r, y * r, Math.sin(t) * q * r);
};

// Reads the bright strokes of the real AK emblem into 2D points.
async function emblemPoints(): Promise<[number, number][]> {
  const img = new Image();
  img.src = "/logo.png";
  await img.decode();
  const S = 180;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, S, S);
  const px = g.getImageData(0, 0, S, S).data;
  const out: [number, number][] = [];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      // Inside the disc only; the soft outer rim isn't part of the mark.
      if (px[i + 3] > 200 && px[i] > 120 && Math.hypot(x / S - 0.5, y / S - 0.5) < 0.45) out.push([(x / S - 0.5) * 4.6, (0.5 - y / S) * 4.6]);
    }
  if (!out.length) throw new Error("emblem");
  return out;
}

// The metal's reflections, painted once onto a small texture. Real environment
// lighting looks much the same here but its shaders take over a second to
// compile on a cold start.
function matcap(lit: boolean) {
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

// Points on the five layers: a grid with bright edges.
function systemPoint(i: number) {
  const k = i % 5;
  const u = Math.random() * 2 - 1;
  const edge = Math.random();
  let x = u * HALF, z = (Math.random() * 2 - 1) * HALF;
  if (edge < 0.42) {
    const side = Math.random() < 0.5 ? -HALF : HALF;
    if (edge < 0.21) z = side;
    else x = side;
  } else {
    const step = (HALF * 2) / 18;
    if (edge < 0.71) x = Math.round(x / step) * step;
    else z = Math.round(z / step) * step;
  }
  return [x, (k - 2) * GAP, z];
}

function helixPoint(seedW: number) {
  const rung = Math.random() < 0.24;
  const t = rung ? Math.round(Math.random() * 26) / 26 : Math.random();
  const a = t * Math.PI * 2 * 2.1 + (seedW >= 0.5 ? Math.PI : 0);
  const r = rung ? Math.random() * 1.15 : 1.15;
  const j = () => (Math.random() - 0.5) * (rung ? 0.03 : 0.17);
  return [Math.cos(a) * r + j(), (t - 0.5) * 7.4 + j(), Math.sin(a) * r + j()];
}

export async function createWorldScene(
  canvas: HTMLCanvasElement,
  opts: SceneOptions & { intro: boolean; stage: Stage; onLabels?: (pts: { x: number; y: number; on: number }[]) => void }
): Promise<WorldHandle> {
  const { reducedMotion, quality: q } = opts;
  const emblem = await emblemPoints().catch(() => null);

  await pause();
  const renderer = createRenderer(canvas, q, { antialias: q.low });
  await pause();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
  const platinum = matcap(true);
  const plain = matcap(false);
  const root = new THREE.Group();
  scene.add(root);

  // ---- Sky
  const skyU = { uTime: { value: 0 }, uStage: { value: 0 }, uAspect: { value: 1.6 }, uCenter: { value: new THREE.Vector2(0.75, 0.5) }, uOn: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, depthWrite: false, depthTest: false }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);
  const starPos = new Float32Array((q.low ? 300 : 900) * 3);
  for (let i = 0; i < starPos.length; i += 3) starPos.set([(Math.random() - 0.5) * 44, (Math.random() - 0.5) * 30, -9 - Math.random() * 12], i);
  const stars = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPos, 3)),
    new THREE.PointsMaterial({ color: "#8fb0ff", size: 0.045, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(stars);

  // ---- Particles
  const N = q.low ? 6500 : 20000;
  const attr = { position: 3, aScatter: 3, aEmblem: 3, aSystem: 3, aHelix: 3, aSeed: 4 } as const;
  const data = Object.fromEntries(Object.entries(attr).map(([k, n]) => [k, new Float32Array(N * n)])) as Record<keyof typeof attr, Float32Array>;
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    if (i % 4000 === 0) await pause();
    const seed = [Math.random(), Math.random(), Math.random(), Math.random()];
    data.aSeed.set(seed, i * 4);
    const p = fib(i, N, R).toArray();
    data.position.set(p, i * 3);
    v.randomDirection().multiplyScalar(4 + Math.random() * 7).toArray(data.aScatter, i * 3);
    const e = emblem ? emblem[(Math.random() * emblem.length) | 0] : null;
    data.aEmblem.set(e ? [e[0] + (Math.random() - 0.5) * 0.025, e[1] + (Math.random() - 0.5) * 0.025, (Math.random() - 0.5) * 0.18] : p, i * 3);
    data.aSystem.set(systemPoint(i), i * 3);
    data.aHelix.set(helixPoint(seed[3]), i * 3);
  }
  const geo = new THREE.BufferGeometry();
  for (const [k, n] of Object.entries(attr)) geo.setAttribute(k, new THREE.BufferAttribute(data[k as keyof typeof attr], n));
  const tones = LAYERS.map((l) => new THREE.Color(l.tone));
  const uniforms = {
    uTime: { value: 0 }, uGather: { value: 0 }, uForm: { value: 0 }, uStage: { value: 0 }, uBuilt: { value: 1 }, uSize: { value: 26 },
    uPointer: { value: new THREE.Vector2(9, 9) },
    uTone: { value: tones },
  };
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: POINTS_VERT, fragmentShader: POINTS_FRAG, ...additive }));
  points.frustumCulled = false;
  root.add(points);

  // ---- Core
  await pause();
  const core = createCore({ low: q.low, uTime: uniforms.uTime, matcap: platinum });
  root.add(core.group);
  const ember = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff8a3c").multiplyScalar(3.2) });

  // ---- System: five glass layers with modules on them, joined by columns
  await pause();
  const system = new THREE.Group();
  root.add(system);
  const rand = (i: number) => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
  const slab = new THREE.BoxGeometry(HALF * 2, 0.05, HALF * 2);
  const slabEdges = new THREE.EdgesGeometry(slab);
  const layers = LAYERS.map((l, k) => {
    const g = new THREE.Group();
    const glass = new THREE.MeshBasicMaterial({ color: tones[k], ...additive, opacity: 0.1 });
    const edge = new THREE.LineBasicMaterial({ color: tones[k].clone().multiplyScalar(1.5), transparent: true });
    const mods = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshMatcapMaterial({ matcap: plain, color: tones[k].clone().lerp(new THREE.Color("#ffffff"), 0.12), transparent: true }), 16);
    let n = 0;
    const m = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      if (rand(i + k * 31) < 0.38) continue;
      const h = 0.07 + rand(i * 3 + k * 17) * 0.3;
      m.position.set(((i % 4) - 1.5) * 0.76, 0.025 + h / 2, (Math.floor(i / 4) - 1.5) * 0.76);
      m.scale.set(0.34 + rand(i + k * 7) * 0.26, h, 0.34 + rand(i * 5 + k) * 0.26);
      m.updateMatrix();
      mods.setMatrixAt(n++, m.matrix);
    }
    mods.count = n;
    g.add(new THREE.Mesh(slab, glass), new THREE.LineSegments(slabEdges, edge), mods);
    system.add(g);
    return { g, glass, edge, mods: mods.material as THREE.MeshMatcapMaterial, y: (k - 2) * GAP };
  });
  const columns = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 1, 0.014), new THREE.MeshBasicMaterial({ color: "#7ea6ff", transparent: true, opacity: 0.7 }), 5);
  columns.frustumCulled = false;
  const packets = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 12, 12), ember, 12);
  packets.frustumCulled = false;
  system.add(columns, packets);
  const POSTS = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]].map(([x, z]) => [x * HALF * 0.93, z * HALF * 0.93]);

  // ---- Post-processing
  await pause();
  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  const output = new OutputPass();
  const grade = new ShaderPass(GRADE);
  if (!q.low) {
    // The canvas's own smoothing doesn't reach off-screen passes; this does.
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    // Only the buffer the scene is drawn into needs it. Smoothing the other one
    // as well more than halved the frame rate on a hot laptop.
    composer.renderTarget1.samples = 0;
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.6, 0.72);
    composer.addPass(bloom);
    composer.addPass(output);
    composer.addPass(grade);
  }

  // ---- State
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let stageTo = STAGES.indexOf(opts.stage);
  let stage = stageTo;
  let builtTo = 1;
  let built = 1;
  let boost = 0;
  let shown = false;
  let labelsOn = false;
  let W = 1, H = 1, wide = true;
  const dummy = new THREE.Object3D();
  const ease = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
  const hat = (i: number) => Math.max(0, 1 - Math.abs(stage - i));

  function frame(time: number, dt: number) {
    const still = reducedMotion;
    uniforms.uTime.value = skyU.uTime.value = time;
    if (opts.intro && !still) {
      const t = time + boost;
      uniforms.uGather.value = ease(t / 1.5);
      uniforms.uForm.value = ease((t - 2.1) / 1.7);
    } else uniforms.uGather.value = uniforms.uForm.value = 1;
    const formed = uniforms.uForm.value;

    // Ease towards where the page is.
    const follow = (a: number, b: number, rate: number) => (still ? b : a + (b - a) * (1 - Math.exp(-dt * rate)));
    stage = follow(stage, stageTo, 2.6);
    if (Math.abs(stage - stageTo) < 0.004) stage = stageTo;
    built = follow(built, builtTo, 3.2);
    uniforms.uStage.value = skyU.uStage.value = stage;
    uniforms.uBuilt.value = built;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);

    const w = STAGES.map((_, i) => hat(i));
    const c = w[0] * formed, sy = w[1];
    root.rotation.set(
      pointer.y * 0.16 + sy * 0.46,
      pointer.x * 0.3 + sy * (0.72 + Math.sin(time * 0.22) * 0.12) + w[2] * time * 0.22 + w[3] * Math.sin(time * 0.35) * 0.28,
      w[2] * -0.24
    );
    root.scale.setScalar(1 - sy * (wide ? 0.13 : 0.2) - (wide ? 0 : 0.12));
    camera.position.set(pointer.x * 0.35, 0.1 - pointer.y * 0.25, 7.9 + (1 - formed) * 0.9);
    camera.lookAt(0, 0, 0);
    // Wide: beside the copy. Narrow: above it.
    camera.setViewOffset(W, H, wide ? -W * 0.24 : 0, wide ? 0 : H * 0.23, W, H);
    skyU.uCenter.value.set(wide ? 0.74 : 0.5, wide ? 0.5 : 0.73);
    stars.position.y = stage * 1.4;

    core.update(time, c);

    system.visible = sy > 0.02;
    if (system.visible) {
      const show = ease(sy * 1.6 - 0.6);
      layers.forEach((l, k) => {
        const b = ease((built - k) * 1.25 - 0.2) * show;
        const now = Math.max(0, 1 - Math.abs(built - k - 1) * 1.2);
        l.g.visible = b > 0.01;
        l.g.position.y = l.y + (1 - b) * 1.1;
        l.glass.opacity = b * (0.05 + now * 0.13);
        l.edge.opacity = b * (0.45 + now * 0.55);
        l.mods.opacity = b;
      });
      const top = Math.max(0.001, Math.min(4, built - 1)) * GAP;
      POSTS.forEach(([x, z], i) => {
        dummy.position.set(x, -2 * GAP + top / 2, z);
        dummy.scale.set(1, top, 1);
        dummy.updateMatrix();
        columns.setMatrixAt(i, dummy.matrix);
      });
      columns.instanceMatrix.needsUpdate = true;
      (columns.material as THREE.MeshBasicMaterial).opacity = show * 0.6;
      for (let i = 0; i < 12; i++) {
        const [x, z] = POSTS[i % 5];
        const t = (time * (0.16 + (i % 3) * 0.05) + i * 0.27) % 1;
        dummy.position.set(x, -2 * GAP + (i % 2 ? 1 - t : t) * top, z);
        dummy.scale.setScalar(show * Math.min(1, Math.sin(t * Math.PI) * 2) + 0.001);
        dummy.updateMatrix();
        packets.setMatrixAt(i, dummy.matrix);
      }
      packets.instanceMatrix.needsUpdate = true;
    }
    // Labels belong to the system. One last update hides them; then leave the page alone.
    const labelled = ease(sy * 3 - 2) > 0;
    if (opts.onLabels && (labelled || labelsOn)) {
      labelsOn = labelled;
      root.updateMatrixWorld();
      opts.onLabels(
        layers.map((l, k) => {
          v.set(-HALF, l.y, -HALF).applyMatrix4(root.matrixWorld).project(camera);
          return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, on: ease((built - k) * 1.25 - 0.2) * ease(sy * 3 - 2) };
        })
      );
    }
    grade.uniforms.uTime.value = time % 10;

    if (composer) composer.render();
    else renderer.render(scene, camera);
    if (!shown) {
      shown = true;
      opts.onFirstFrame?.();
    }
  }

  const resize = () => {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    renderer.setSize(W, H, false);
    composer?.setPixelRatio(renderer.getPixelRatio());
    composer?.setSize(W, H);
    // The glow is a blur, so half the resolution looks the same.
    bloom?.setSize((W * renderer.getPixelRatio()) / 2, (H * renderer.getPixelRatio()) / 2);
    camera.aspect = W / H;
    skyU.uAspect.value = W / H;
    wide = W >= 1024;
    // Squarer desktop windows get a smaller form, so it stays clear of the copy.
    camera.fov = wide ? 44 * Math.max(1, 1.6 / camera.aspect) : Math.min(70, 40 / Math.min(1, camera.aspect * 1.25));
    camera.updateProjectionMatrix();
    uniforms.uSize.value = 27 * renderer.getPixelRatio() * (H / 900);
    if (reducedMotion) frame(6, 0.016);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Compiling shaders on first draw would freeze the page on a cold start.
  // The programs depend on the render target, so compile for the one used.
  if (composer) renderer.setRenderTarget(composer.renderTarget1);
  const compiled = [renderer.compileAsync(scene, camera)];
  if (bloom) {
    // A program is only reused when the geometry has the same attributes, and
    // the passes draw a shape without normals.
    const quad = new THREE.PlaneGeometry(2, 2).deleteAttribute("normal");
    const compile = (materials: THREE.Material[]) => {
      const passes = new THREE.Scene();
      for (const m of materials) passes.add(new THREE.Mesh(quad, m));
      compiled.push(renderer.compileAsync(passes, camera));
    };
    // What the output pass sets for this renderer when it first draws.
    output.material.defines = { SRGB_TRANSFER: "", ACES_FILMIC_TONE_MAPPING: "" };
    compile([bloom.materialHighPassFilter, ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial, output.material]);
    renderer.setRenderTarget(null);
    compile([grade.material]); // the last pass draws to the screen
  }
  renderer.setRenderTarget(null);
  await Promise.all(compiled).catch(() => {});
  await pause();
  // Each program looks up its uniforms on first use, which blocks for a few
  // milliseconds. All of them in one frame would be a long task.
  for (const p of [...(renderer.info.programs ?? [])]) {
    p.getUniforms();
    await pause();
  }

  // The first draw also uploads every buffer, so give it a task of its own.
  if (!reducedMotion) frame(0, 0);
  await pause();

  const loop = createLoop(renderer, frame, resize, () => {
    if (bloom) bloom.enabled = false; // the glow is the dearest step
  });
  if (!reducedMotion) loop.start();
  const redraw = () => reducedMotion && frame(6, 0.016);

  return {
    setStage(s) {
      stageTo = STAGES.indexOf(s);
      redraw();
    },
    setBuilt(n) {
      builtTo = n;
      redraw();
    },
    setPointer(x, y) {
      if (reducedMotion) return;
      pointer.tx = x;
      pointer.ty = y;
      uniforms.uPointer.value.set(x, -y);
    },
    setActive(on) {
      if (reducedMotion) return;
      if (on) loop.start();
      else loop.stop();
    },
    skipIntro() {
      if (opts.intro) boost += 2.1; // jump to where the core starts to form
    },
    dispose() {
      loop.stop();
      ro.disconnect();
      disposeScene(scene);
      platinum.dispose();
      plain.dispose();
      composer?.passes.forEach((p) => p.dispose());
      composer?.dispose();
      renderer.dispose();
    },
  };
}
