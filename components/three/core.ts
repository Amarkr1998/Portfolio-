// The object at the centre of the hero: hexagonal metal plates floating over a
// glowing heart, inside two instrument rings, with fibres carrying signals out
// to the particle shell and satellites on orbits around it.
import * as THREE from "three";

const PLATE_R = 0.84;
const HEART_R = 0.7;
const SHELL_R = 2;
const SATS = 3; // per orbit

// Applied where the scene is drawn straight to the screen; no effect otherwise.
const TO_SCREEN = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

const PLATE_VERT = /* glsl */ `
  attribute vec3 aCentre;
  attribute float aSeed, aEdge, aDepth;
  uniform float uTime, uForm;
  varying vec3 vNormal, vRound;
  varying float vEdge, vDepth, vSeed, vLift;
  void main() {
    // Plates breathe in slow waves, and fly in from outside as the core forms.
    float wave = sin(dot(aCentre, vec3(2.1, 3.3, 1.4)) + uTime * 0.9) * 0.5 + 0.5;
    float open = smoothstep(0.82, 1.0, sin(uTime * 0.5 + aSeed * 6.283));
    vLift = wave * 0.05 + open * 0.09;
    vec3 p = position + aCentre * (vLift + (1.0 - uForm) * (0.8 + aSeed * 1.6));
    vNormal = normalize(normalMatrix * normal);
    vRound = normalize(normalMatrix * aCentre);
    vEdge = aEdge; vDepth = aDepth; vSeed = aSeed;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const PLATE_FRAG = /* glsl */ `
  uniform sampler2D uMatcap;
  uniform float uTime;
  varying vec3 vNormal, vRound;
  varying float vEdge, vDepth, vSeed, vLift;
  void main() {
    vec3 n = normalize(vNormal);
    float rim = pow(1.0 - clamp(normalize(vRound).z, 0.0, 1.0), 2.6);
    vec3 metal = texture2D(uMatcap, n.xy * 0.48 + 0.5).rgb;
    vec3 c = metal * mix(vec3(0.1, 0.14, 0.25), vec3(0.3, 0.36, 0.5), vSeed * vSeed);
    // A machined bevel, then light from the heart climbing the sides.
    c += vec3(0.45, 0.62, 1.0) * smoothstep(0.84, 0.9, vEdge) * (1.0 - vDepth) * 0.16;
    c += vec3(1.0, 0.36, 0.08) * vDepth * vDepth * 0.9;
    c += vec3(0.16, 0.5, 1.0) * rim * 0.55;
    // Now and then a plate lights up, as if working.
    float on = smoothstep(0.93, 1.0, sin(uTime * 0.8 + vSeed * 40.0));
    c += vec3(0.2, 0.75, 1.0) * on * smoothstep(0.9, 0.0, vEdge) * 0.7;
    gl_FragColor = vec4(c, 1.0);
    ${TO_SCREEN}
  }
`;

const SPHERE_VERT = /* glsl */ `
  varying vec3 vN, vP;
  void main() {
    vN = normalize(normalMatrix * normal);
    vP = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const HEART_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vN, vP;
  void main() {
    vec3 q = vP * 5.0;
    float n = sin(q.x + sin(q.y * 1.4 + uTime * 0.7)) * sin(q.y - uTime * 0.5 + sin(q.z * 1.2)) * 0.5 + 0.5;
    vec3 c = mix(vec3(1.0, 0.2, 0.03), vec3(1.0, 0.66, 0.3), n) * (0.45 + n * 0.75 + sin(uTime * 1.3) * 0.08);
    gl_FragColor = vec4(c, 1.0);
    ${TO_SCREEN}
  }
`;
// A thin atmosphere that gives the shell a clean edge.
const HALO_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vN, vP;
  void main() {
    float z = abs(normalize(vN).z);
    float a = smoothstep(0.0, 0.3, z) * pow(1.0 - z, 4.0);
    vec3 c = mix(vec3(0.08, 0.22, 1.0), vec3(0.15, 0.7, 1.0), smoothstep(-1.5, 2.0, vP.y));
    gl_FragColor = vec4(c, a * 0.7 * uOpacity);
  }
`;

const RING_VERT = /* glsl */ `
  varying vec2 vP;
  void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
// Drawn like the bezel of an instrument: two hairlines, graduations, and an arc
// that sweeps round.
const RING_FRAG = /* glsl */ `
  uniform float uTime, uOpacity, uInner, uOuter, uTicks;
  varying vec2 vP;
  const float TAU = 6.2831853;
  void main() {
    float r = (length(vP) - uInner) / (uOuter - uInner);
    float turn = atan(vP.y, vP.x) / TAU + 0.5;
    float px = fwidth(length(vP)) / (uOuter - uInner);
    float hair = smoothstep(px * 1.5, 0.0, abs(r - 0.06)) + smoothstep(px * 1.5, 0.0, abs(r - 0.94)) * 0.55;
    float t = turn * uTicks;
    float w = max(0.09, uTicks / TAU * fwidth(length(vP)) / uInner);
    float major = step(mod(floor(t + 0.5), 6.0), 0.5);
    float tick = smoothstep(w, w * 0.4, abs(fract(t + 0.5) - 0.5)) * step(0.06, r) * step(r, mix(0.36, 0.8, major));
    float sweep = pow(fract(turn - uTime * 0.09), 5.0) * step(0.06, r) * step(r, 0.94);
    vec3 c = mix(vec3(0.42, 0.62, 1.0), vec3(1.0, 0.55, 0.22) * 1.5, sweep);
    gl_FragColor = vec4(c, clamp(hair * 0.75 + tick * mix(0.4, 0.95, major) * (1.0 + sweep) + sweep * 0.12, 0.0, 1.0) * uOpacity);
  }
`;

const FIBRE_VERT = /* glsl */ `
  attribute float aT, aPhase;
  varying float vT, vPhase;
  void main() { vT = aT; vPhase = aPhase; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FIBRE_FRAG = /* glsl */ `
  uniform float uTime, uOpacity;
  varying float vT, vPhase;
  void main() {
    // Signals leave the core and fade into the shell.
    float d = fract(uTime * 0.16 + vPhase) * 1.35 - vT;
    float pulse = smoothstep(0.42, 0.0, d) * step(0.0, d) * step(0.45, fract(vPhase * 7.3));
    vec3 c = mix(vec3(0.16, 0.38, 1.0), mix(vec3(1.0, 0.5, 0.2), vec3(0.45, 0.85, 1.0), vT) * 1.5, pulse);
    float ends = smoothstep(0.0, 0.08, vT) * smoothstep(1.0, 0.8, vT);
    gl_FragColor = vec4(c, ends * (0.16 + pulse * 0.42) * uOpacity);
  }
`;

const ORBIT_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const ORBIT_FRAG = /* glsl */ `
  uniform float uOpacity, uWay, uAt[${SATS}];
  varying vec2 vUv;
  void main() {
    // Each satellite draws a tail behind it.
    float tail = 0.0;
    for (int i = 0; i < ${SATS}; i++) tail = max(tail, exp(-mod(uWay * (uAt[i] - vUv.x * 6.2831853), 6.2831853) * 2.6));
    vec3 c = mix(vec3(0.25, 0.42, 1.0), vec3(1.0, 0.5, 0.2) * 1.8, tail);
    gl_FragColor = vec4(c, (0.2 + tail * 0.8) * uOpacity);
  }
`;

/** One plate per vertex of a subdivided icosahedron: hexagons, and 12 pentagons. */
function plates(detail: number) {
  const ico = new THREE.IcosahedronGeometry(1, detail).getAttribute("position");
  const around = new Map<string, { c: THREE.Vector3; ring: THREE.Vector3[] }>();
  for (let f = 0; f < ico.count; f += 3) {
    const t = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(ico, f + k));
    const mid = t[0].clone().add(t[1]).add(t[2]).normalize();
    for (const c of t) {
      const key = c.toArray().map((x) => Math.round(x * 1e3) + 0).join();
      if (!around.has(key)) around.set(key, { c: c.clone().normalize(), ring: [] });
      around.get(key)!.ring.push(mid);
    }
  }
  const out = { position: [] as number[], normal: [] as number[], aCentre: [] as number[], aSeed: [] as number[], aEdge: [] as number[], aDepth: [] as number[] };
  for (const { c, ring } of around.values()) {
    const x = new THREE.Vector3(0, 1, 0).cross(c);
    if (x.lengthSq() < 1e-4) x.set(1, 0, 0);
    x.normalize();
    const y = c.clone().cross(x);
    const seed = Math.random();
    const top = ring
      .map((m) => ({ m, a: Math.atan2(m.dot(y), m.dot(x)) }))
      .sort((a, b) => a.a - b.a)
      .map(({ m }) => c.clone().lerp(m, 0.9).multiplyScalar(PLATE_R)); // the gap between plates
    const add = (p: THREE.Vector3, n: THREE.Vector3, edge: number, depth: number) => {
      out.position.push(...p.toArray());
      out.normal.push(...n.toArray());
      out.aCentre.push(...c.toArray());
      out.aSeed.push(seed);
      out.aEdge.push(edge);
      out.aDepth.push(depth);
    };
    const hub = c.clone().multiplyScalar(PLATE_R);
    top.forEach((a, i) => {
      const b = top[(i + 1) % top.length];
      const [a2, b2] = [a, b].map((p) => p.clone().addScaledVector(c, -0.09));
      add(hub, c, 0, 0); add(a, c, 1, 0); add(b, c, 1, 0);
      const side = b.clone().sub(a).cross(c).normalize();
      add(a, side, 1, 0); add(a2, side, 1, 1); add(b, side, 1, 0);
      add(b, side, 1, 0); add(a2, side, 1, 1); add(b2, side, 1, 1);
    });
  }
  const g = new THREE.BufferGeometry();
  for (const [k, v] of Object.entries(out)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, k === "position" || k === "normal" || k === "aCentre" ? 3 : 1));
  return g;
}

/** Curves from the plates to the shell, all swirling the same way. */
function fibres(count: number) {
  const STEPS = 22;
  const pos: number[] = [], at: number[] = [], phase: number[] = [];
  const dir = new THREE.Vector3();
  const up = new THREE.Vector3(0.2, 1, 0.1).normalize();
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const q = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const ph = Math.random();
    const point = (t: number) =>
      dir.set(Math.cos(a) * q, y, Math.sin(a) * q).applyAxisAngle(up, t * t * 0.95).multiplyScalar(0.92 + (SHELL_R - 0.95) * t).toArray();
    for (let s = 0; s < STEPS; s++)
      for (const t of [s / STEPS, (s + 1) / STEPS]) {
        pos.push(...point(t));
        at.push(t);
        phase.push(ph);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aT", new THREE.Float32BufferAttribute(at, 1));
  g.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
  return g;
}

export function createCore({ low, uTime, matcap }: { low: boolean; uTime: { value: number }; matcap: THREE.Texture }) {
  const group = new THREE.Group();
  const uOpacity = { value: 0 };
  const uForm = { value: 0 };
  const glow = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;
  const shader = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { uTime, uOpacity, ...uniforms }, ...extra });

  const engine = new THREE.Group();
  const shell = new THREE.Mesh(plates(low ? 2 : 3), shader(PLATE_VERT, PLATE_FRAG, { uForm, uMatcap: { value: matcap } }));
  shell.frustumCulled = false;
  engine.add(shell, new THREE.Mesh(new THREE.SphereGeometry(HEART_R, 40, 28), shader(SPHERE_VERT, HEART_FRAG, {})));

  const web = new THREE.LineSegments(fibres(low ? 60 : 110), shader(FIBRE_VERT, FIBRE_FRAG, {}, glow));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(SHELL_R * 1.045, 64, 48), shader(SPHERE_VERT, HALO_FRAG, {}, { ...glow, side: THREE.BackSide }));
  const rings = [
    { inner: 1.12, outer: 1.28, ticks: 96, tilt: [0.95, 0.3], speed: 0.16 },
    { inner: 1.36, outer: 1.47, ticks: 72, tilt: [2.05, -0.5], speed: -0.11 },
  ].map((r) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(r.inner, r.outer, 160),
      shader(RING_VERT, RING_FRAG, { uInner: { value: r.inner }, uOuter: { value: r.outer }, uTicks: { value: r.ticks } }, { ...glow, side: THREE.DoubleSide })
    );
    return { ...r, mesh };
  });
  group.add(engine, web, halo, ...rings.map((r) => r.mesh));

  const at = Array.from({ length: SATS }, (_, i) => (i / SATS) * Math.PI * 2 + i * 0.6);
  const orbits = [2.34, 2.54].map((r, i) => {
    const g = new THREE.Group();
    const speed = i ? -0.22 : 0.3;
    g.rotation.set(1.25 + i * 0.5, i * 0.7 - 0.45, 0);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.0075, 6, 240), shader(ORBIT_VERT, ORBIT_FRAG, { uAt: { value: at }, uWay: { value: Math.sign(speed) } }, glow)));
    const sat = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 14, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff9a52").multiplyScalar(2.6) }), SATS);
    at.forEach((a, k) => sat.setMatrixAt(k, new THREE.Matrix4().setPosition(Math.cos(a) * r, Math.sin(a) * r, 0)));
    sat.frustumCulled = false;
    g.add(sat);
    group.add(g);
    return { g, speed };
  });

  return {
    group,
    /** `c` runs from 0, gone, to 1, fully formed. */
    update(time: number, c: number) {
      group.visible = c > 0.01;
      if (!group.visible) return;
      const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
      uOpacity.value = c;
      uForm.value = ease(c);
      engine.scale.setScalar(Math.max(0.001, ease(c * 1.4)));
      engine.rotation.set(Math.sin(time * 0.17) * 0.25, time * 0.16, 0);
      web.scale.setScalar(Math.max(0.001, c));
      web.rotation.y = time * 0.05;
      halo.scale.setScalar(0.9 + c * 0.1);
      rings.forEach((r, k) => {
        r.mesh.scale.setScalar(Math.max(0.001, ease(c * 1.5 - 0.3 - k * 0.15)));
        r.mesh.rotation.set(r.tilt[0] + Math.sin(time * 0.21 + k) * 0.16, r.tilt[1] + Math.cos(time * 0.18 + k * 2) * 0.16, time * r.speed);
      });
      orbits.forEach((o, k) => {
        o.g.scale.setScalar(Math.max(0.001, ease(c * 1.5 - k * 0.2)));
        o.g.rotation.z = time * o.speed;
      });
    },
  };
}
