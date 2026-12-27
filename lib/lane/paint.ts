import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const C = {
  cobalt: "#1d479c",
  teal: "#0d4a50",
  deepTeal: "#083a40",
  marigold: "#f2a81d",
  brick: "#c23a22",
  mint: "#a9d3bd",
  cream: "#fdf0d8",
  plaster: "#f1dfc2",
  steel: "#56646b",
  dark: "#22343a",
  wood: "#a8683c",
};

// Collects painted shapes and joins them into one mesh.
// The corner directions of a rounded box, worked out once and stretched to size
let corners: { side: Float32Array; normal: Float32Array } | undefined;

function rounded(w: number, h: number, d: number, round: number) {
  if (!corners) {
    const p = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5).toNonIndexed().attributes.position.array;
    const side = new Float32Array(p.length);
    const normal = new Float32Array(p.length);
    const n = new THREE.Vector3();
    for (let i = 0; i < p.length; i += 3) {
      for (let k = 0; k < 3; k++) side[i + k] = Math.sign(p[i + k]);
      n.set(p[i] - side[i] * 0.1, p[i + 1] - side[i + 1] * 0.1, p[i + 2] - side[i + 2] * 0.1).normalize().toArray(normal, i);
    }
    corners = { side, normal };
  }
  const r = Math.min(w / 2, h / 2, d / 2, round);
  const half = [w / 2 - r, h / 2 - r, d / 2 - r];
  const { side, normal } = corners;
  const at = new Float32Array(side.length);
  for (let i = 0; i < at.length; i++) at[i] = half[i % 3] * side[i] + normal[i] * r;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(at, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normal.slice(), 3));
  return geo;
}

export class Batch {
  private parts: THREE.BufferGeometry[] = [];
  at = new THREE.Matrix4();

  add(geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute("uv");
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const c = new THREE.Color(color);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const t = (pos.getY(i) - min.y) / Math.max(max.y - min.y, 0.001);
      const shade = 0.88 + 0.12 * t;
      col.set([c.r * shade, c.g * shade, c.b * shade], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.applyMatrix4(this.at);
    this.parts.push(g);
    return this;
  }

  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, round = 0) {
    const geo = round ? rounded(w, h, d, round) : new THREE.BoxGeometry(w, h, d);
    return this.add(geo, color, x, y, z);
  }

  tube(points: number[][], r: number, color: string, seg = 24) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...(p as [number, number, number]))));
    return this.add(new THREE.TubeGeometry(curve, seg, r, 6), color);
  }

  rod(a: number[], b: number[], r: number, color: string) {
    const line = new THREE.LineCurve3(new THREE.Vector3(...(a as [number, number, number])), new THREE.Vector3(...(b as [number, number, number])));
    return this.add(new THREE.TubeGeometry(line, 1, r, 8), color);
  }

  mesh(opts: THREE.MeshStandardMaterialParameters = {}) {
    const geo = mergeGeometries(this.parts)!;
    this.parts.forEach((p) => p.dispose());
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...opts }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

export class Shutter {
  mesh: THREE.Group;
  y = 0;
  v = 0;
  private shake = 0;
  private clock = 0;
  private curtain: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private baseZ: Float32Array;
  private rows: number;
  private slats: number;
  readonly travel: number;

  constructor(w: number, readonly h: number, clip: THREE.Plane, look: { map?: THREE.Texture; color?: string; bar: string; handle: string }) {
    this.slats = Math.round(h / 0.1);
    this.rows = this.slats * 6;
    this.travel = h - 0.16;
    const geo = new THREE.PlaneGeometry(w, h, 1, this.rows);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = ((Math.floor(i / 2) / this.rows) * this.slats) % 1;
      pos.setZ(i, 0.03 * Math.pow(Math.sin(Math.PI * t), 0.6));
    }
    geo.computeVertexNormals();
    geo.translate(0, h / 2, 0);
    this.baseZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) this.baseZ[i] = pos.getZ(i);
    const mat = new THREE.MeshStandardMaterial({
      map: look.map ?? null,
      color: look.map ? "#ffffff" : look.color,
      roughness: 0.5,
      side: THREE.DoubleSide,
      clippingPlanes: [clip],
      clipShadows: true,
    });
    this.curtain = new THREE.Mesh(geo, mat);
    this.curtain.castShadow = this.curtain.receiveShadow = true;

    const b = new Batch();
    b.box(w, 0.13, 0.09, look.bar, 0, 0.065, 0.03, 0.02);
    b.box(0.09, 0.09, 0.14, look.handle, -0.33, 0.19, 0.1, 0.015);
    b.box(0.09, 0.09, 0.14, look.handle, 0.33, 0.19, 0.1, 0.015);
    b.rod([-0.4, 0.19, 0.18], [0.4, 0.19, 0.18], 0.045, look.handle);
    this.mesh = new THREE.Group();
    // Unseen, only blocks the sun behind the curtain
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
    block.position.set(0, h / 2, -0.09);
    block.castShadow = true;
    this.mesh.add(this.curtain, b.mesh({ roughness: 0.45 }), block);
  }

  // Heavy spring with a stop at both ends. Returns true while moving.
  step(dt: number, target: number) {
    const n = Math.max(1, Math.ceil(dt / 0.006));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += ((target - this.y) * 62 - this.v * 8.5) * h;
      this.y += this.v * h;
      if (this.y > 1) this.hit(1, 0.34);
      if (this.y < 0) this.hit(0, 0.26);
    }
    this.clock += dt;
    this.shake += (Math.min(Math.abs(this.v) * 0.008, 0.012) - this.shake) * Math.min(1, dt * 9);
    const busy = Math.abs(this.v) > 0.002 || Math.abs(target - this.y) > 0.0008 || this.shake > 0.0002;
    if (!busy) {
      this.y = target;
      this.v = this.shake = 0;
    }
    this.place();
    return busy;
  }

  set(y: number) {
    this.y = y;
    this.v = this.shake = 0;
    this.place();
  }

  private hit(end: number, bounce: number) {
    this.y = end;
    if (Math.abs(this.v) > 0.25) this.shake = Math.min(0.03, this.shake + Math.abs(this.v) * 0.012);
    this.v = Math.abs(this.v) < 0.06 ? 0 : -this.v * bounce;
  }

  private place() {
    this.mesh.position.y = this.y * this.travel;
    const pos = this.curtain.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const slat = Math.floor((Math.floor(i / 2) / this.rows) * this.slats);
      pos.setZ(i, this.baseZ[i] + this.shake * Math.sin(slat * 0.9 + this.clock * 46));
    }
    pos.needsUpdate = true;
  }
}
