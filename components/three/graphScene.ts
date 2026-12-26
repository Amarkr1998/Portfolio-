// A lit, draggable 3D graph. Drives the project hub and the technology
// universe. Labels are HTML, positioned by the caller through onProject.
import * as THREE from "three";
import { createLoop, createRenderer, disposeScene, studioEnvironment, type SceneHandle, type SceneOptions } from "./env";

export type GraphNode = { id: string; color: string; size: number; pos: [number, number, number]; shape?: "sphere" | "crystal" | "hub" };
export type GraphEdge = { from: string; to: string };

export type GraphOptions = SceneOptions & {
  nodes: GraphNode[];
  edges: GraphEdge[];
  distance: number;
  shift?: number; // moves the graph left by this share of the width, on wide canvases
  turnToFocus?: boolean; // brings the focused landmark round to the front left
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  onProject: (points: { id: string; x: number; y: number; depth: number }[]) => void;
};

export type GraphHandle = SceneHandle & { setFocus: (id: string | null) => void };

export function createGraphScene(canvas: HTMLCanvasElement, opts: GraphOptions): GraphHandle {
  const { reducedMotion, quality: q } = opts;
  const renderer = createRenderer(canvas, q, { alpha: true });
  const scene = new THREE.Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.6;
  scene.fog = new THREE.Fog("#05070c", opts.distance * 0.9, opts.distance * 1.7);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const key = new THREE.DirectionalLight("#e4eaff", 2);
  key.position.set(5, 8, 6);
  const rim = new THREE.PointLight("#2f62ff", 80, 30);
  rim.position.set(-6, -2, -4);
  scene.add(key, rim);

  const root = new THREE.Group();
  scene.add(root);

  const grid = new THREE.PolarGridHelper(opts.distance * 0.5, 12, 6, 90, "#22345c", "#131d33");
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.5;
  grid.position.y = -opts.distance * 0.24;
  root.add(grid);

  const byId = new Map<string, { node: GraphNode; mesh: THREE.Mesh; mat: THREE.MeshPhysicalMaterial; v: THREE.Vector3 }>();
  const sphere = new THREE.SphereGeometry(1, q.low ? 16 : 28, q.low ? 12 : 20);
  const crystal = new THREE.OctahedronGeometry(1, 0);
  const hub = new THREE.IcosahedronGeometry(1, 1);
  for (const node of opts.nodes) {
    const shape = node.shape ?? "sphere";
    const mat = new THREE.MeshPhysicalMaterial({
      color: shape === "hub" ? "#cfd6e2" : node.color,
      metalness: shape === "sphere" ? 0.75 : 0.95,
      roughness: 0.24,
      clearcoat: 0.6,
      flatShading: shape !== "sphere",
      emissive: node.color,
      emissiveIntensity: shape === "hub" ? 0.05 : 0.16,
      transparent: true,
    });
    const mesh = new THREE.Mesh(shape === "hub" ? hub : shape === "crystal" ? crystal : sphere, mat);
    mesh.position.set(...node.pos);
    mesh.scale.setScalar(node.size);
    mesh.userData.id = node.id;
    root.add(mesh);
    byId.set(node.id, { node, mesh, mat, v: new THREE.Vector3(...node.pos) });
    if (shape === "hub") {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.02, 8, 120), new THREE.MeshStandardMaterial({ color: "#b8c2d4", metalness: 1, roughness: 0.2 }));
      ring.rotation.x = 1.2;
      mesh.add(ring);
    }
  }

  // One buffer for all edges; colours are rewritten when the focus changes.
  const edges = opts.edges.filter((e) => byId.has(e.from) && byId.has(e.to));
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(edges.flatMap((e) => [...byId.get(e.from)!.node.pos, ...byId.get(e.to)!.node.pos]), 3));
  lineGeo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(edges.length * 6), 3));
  root.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: "#8fd9ff" }), Math.max(1, edges.length));
  pulses.frustumCulled = false;
  root.add(pulses);

  let focus: string | null = null;
  let hovered: string | null = null;
  const linked = (id: string) => new Set(edges.flatMap((e) => (e.from === id ? [e.to] : e.to === id ? [e.from] : [])));
  let near = new Set<string>();
  const c = new THREE.Color();
  function paint() {
    const id = hovered ?? focus;
    near = id ? linked(id) : new Set();
    const col = lineGeo.attributes.color as THREE.BufferAttribute;
    edges.forEach((e, i) => {
      const on = !id || e.from === id || e.to === id;
      for (const [k, end] of [e.from, e.to].entries()) {
        c.set(byId.get(end)!.node.color).multiplyScalar(id ? (on ? 1 : 0.13) : 0.3);
        col.setXYZ(i * 2 + k, c.r, c.g, c.b);
      }
    });
    col.needsUpdate = true;
  }
  paint();

  let yaw = 0.35, pitch = 0.22, vy = 0;
  let turn: number | null = null;
  let drag: { x: number; y: number; moved: number } | null = null;
  const dummy = new THREE.Object3D();
  const v = new THREE.Vector3();
  let shown = false;

  function frame(time: number, dt: number) {
    if (!drag) {
      if (turn !== null) {
        const left = Math.atan2(Math.sin(turn - yaw), Math.cos(turn - yaw)); // the short way round
        yaw += left * (reducedMotion ? 1 : Math.min(1, dt * 3.5));
        if (Math.abs(left) < 0.002) turn = null;
      }
      vy *= Math.exp(-dt * 3);
      yaw += vy * dt + (reducedMotion || hovered || focus ? 0 : dt * 0.06);
    }
    root.rotation.set(pitch, yaw, 0);
    const id = hovered ?? focus;
    for (const [nid, o] of byId) {
      const on = !id || nid === id || near.has(nid);
      const k = reducedMotion ? 1 : Math.min(1, dt * 8);
      const size = o.node.size * (nid === id ? 1.35 : 1);
      o.mesh.scale.setScalar(o.mesh.scale.x + (size - o.mesh.scale.x) * k);
      o.mat.opacity += ((on ? 1 : 0.42) - o.mat.opacity) * k;
      o.mat.emissiveIntensity += ((nid === id ? 0.6 : o.node.shape === "hub" ? 0.05 : 0.16) - o.mat.emissiveIntensity) * k;
      if (o.node.shape) o.mesh.rotation.y = time * 0.25;
    }
    edges.forEach((e, i) => {
      const on = !id || e.from === id || e.to === id;
      const p = (time * 0.18 + i * 0.37) % 1;
      dummy.position.lerpVectors(byId.get(e.from)!.v, byId.get(e.to)!.v, p);
      dummy.scale.setScalar(on && !reducedMotion ? Math.sin(p * Math.PI) * (id ? 1.5 : 0.8) + 0.001 : 0.001);
      dummy.updateMatrix();
      pulses.setMatrixAt(i, dummy.matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    opts.onProject(
      Array.from(byId, ([nid, o]) => {
        o.mesh.getWorldPosition(v);
        const depth = v.z / (opts.distance * 0.5);
        // Landmarks are labelled above, their satellites below, so they don't collide.
        v.y += o.node.shape ? o.node.size * 1.2 + 0.32 : -o.node.size * 1.15;
        v.project(camera);
        return { id: nid, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, depth };
      })
    );
    if (!shown) {
      shown = true;
      opts.onFirstFrame?.();
    }
  }
  const still = () => reducedMotion && frame(1, 1);

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const meshes = Array.from(byId.values(), (o) => o.mesh);
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, camera);
    return (ray.intersectObjects(meshes, false)[0]?.object.userData.id as string | undefined) ?? null;
  };
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    turn = null;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      yaw += dx * 0.006;
      vy = dx * 0.12;
      pitch = Math.max(-0.5, Math.min(0.9, pitch + dy * 0.004));
      still();
      return;
    }
    const id = pick(e);
    canvas.style.cursor = id ? "pointer" : "grab";
    if (id !== hovered) {
      hovered = id;
      paint();
      opts.onHover(id);
      still();
    }
  };
  const up = (e: PointerEvent) => {
    const click = drag && drag.moved < 6;
    drag = null;
    if (click) {
      const id = pick(e);
      if (id) opts.onSelect(id);
    }
  };
  const leave = () => {
    drag = null;
    if (hovered) {
      hovered = null;
      paint();
      opts.onHover(null);
      still();
    }
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", leave);
  canvas.addEventListener("pointerleave", leave);

  const resize = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.set(0, 0, opts.distance * Math.max(1, 1.25 / camera.aspect));
    if (opts.shift && w > 900) camera.setViewOffset(w, h, w * opts.shift, 0, w, h);
    else camera.clearViewOffset();
    const far = camera.position.z;
    (scene.fog as THREE.Fog).near = far * 0.85;
    (scene.fog as THREE.Fog).far = far * 1.75;
    camera.updateProjectionMatrix();
    still();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  const loop = createLoop(renderer, frame, resize);
  if (!reducedMotion) loop.start();

  return {
    setFocus(id) {
      focus = id;
      const o = opts.turnToFocus && id ? byId.get(id) : null;
      if (o) turn = -Math.atan2(o.v.x, o.v.z) - 0.55;
      paint();
      still();
    },
    setActive(on) {
      if (reducedMotion) return;
      if (on) loop.start();
      else loop.stop();
    },
    dispose() {
      loop.stop();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("pointerleave", leave);
      disposeScene(scene);
      env.dispose();
      renderer.dispose();
    },
  };
}
