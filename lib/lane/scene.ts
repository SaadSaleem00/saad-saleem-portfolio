import * as THREE from "three";
import { Batch, C, Shutter } from "./paint";
import { cat, SHOPS, type Inside, type ShopDef } from "./shops";

export type Layout = "wide" | "tall";

export const GATE = {
  wide: { w: 6.6, h: 3.7, fasciaH: 0.55, refW: 12.72, refH: 5.3, eye: 1.62, look: 1.88 },
  tall: { w: 3, h: 4.9, fasciaH: 0.67, refW: 5.55, refH: 7.4, eye: 1.9, look: 2.5 },
};
export const LANE = 3.3;
export const STALL_Z = -51;
const END = -55;
const YOURS_Z = -44.4;

const SKY = {
  day: ["#ffc48a", "#fbe0b6", "#8cc3c3"],
  mid: ["#ffa262", "#f0b98f", "#5f9bb0"],
  dusk: ["#ef8c4c", "#3f6a88", "#152f55"],
  night: ["#b8603f", "#213f63", "#0c1d3a"],
};

export interface Shop {
  def: ShopDef;
  shutter: Shutter;
  inside?: Inside;
  open: boolean;
  on: boolean;
  lit: number;
  age: number;
  furnish(): void;
  paint(): void;
}

export interface Lane {
  scene: THREE.Scene;
  gate: Shutter;
  shops: Shop[];
  stall: Shop;
  handle: THREE.Object3D;
  sky: THREE.Object3D;
  setDusk(t: number, deep: number): void;
  // Moves the shared lights to one shop. Returns true while fading.
  shine(shop: Shop, dt: number): boolean;
  setStall(t: number): void;
  dispose(): void;
}

function pavement() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b9a68c";
  g.fillRect(0, 0, 256, 256);
  const tones = ["#dcc8a8", "#d6c09e", "#e2d0b2", "#d9c5a6"];
  for (let r = 0; r < 4; r++)
    for (let k = -1; k < 2; k++) {
      g.fillStyle = tones[(r * 3 + k + 4) % 4];
      g.beginPath();
      g.roundRect(k * 128 + (r % 2) * 64 + 2, r * 64 + 2, 124, 60, 5);
      g.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 41);
  t.anisotropy = 8;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,190,110,.75)");
  r.addColorStop(0.35, "rgba(255,150,80,.25)");
  r.addColorStop(1, "rgba(255,120,60,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function awning(b: Batch, w: number, y: number, a: string, c: string) {
  const n = Math.round(w / 0.33);
  const s = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + s * (i + 0.5);
    const col = i % 2 ? c : a;
    b.add(new THREE.BoxGeometry(s, 0.03, 1.02), col, x, y, 0.47, 0.42);
    b.add(new THREE.CylinderGeometry(s / 2, s / 2, 0.02, 12, 1, false, -Math.PI / 2, Math.PI), col, x, y - 0.2, 0.93, Math.PI / 2);
  }
}

function upstairs(b: Batch, w: number, h: number, wall: string, trim: string, blinds: string) {
  b.box(w, h, 2.4, wall, 0, 4.05 + h / 2, -1.2);
  b.box(w + 0.06, 0.14, 0.3, trim, 0, 4.1, 0.05, 0.03);
  b.box(w + 0.1, 0.2, 0.4, trim, 0, 4.05 + h, 0.05, 0.03);
  for (const x of [-w / 4, w / 4]) {
    b.box(0.98, 1.5, 0.08, trim, x, 5.25, 0.02);
    b.box(0.8, 1.32, 0.06, C.dark, x, 5.25, 0.05);
    for (const s of [-1, 1]) {
      b.add(new THREE.BoxGeometry(0.4, 1.32, 0.04), blinds, x + s * 0.62, 5.25, 0.14, 0, -s * 0.35);
    }
    b.box(1.1, 0.07, 0.22, trim, x, 4.47, 0.1);
  }
}

interface Front {
  w: number;
  wall: string;
  trim: string;
  shutter: string;
  sign: string;
  up: string;
  upTrim: string;
  blinds: string;
  height: number;
  awning?: [string, string];
}

function closedShop(b: Batch, s: Front) {
  const door = s.w - 1;
  b.box(s.w, 4.05, 2.4, s.wall, 0, 2.02, -1.26);
  for (const x of [-1, 1]) b.box(0.46, 3, 0.18, s.trim, x * (s.w / 2 - 0.25), 1.5, 0, 0.03);
  const n = 22;
  for (let i = 0; i < n; i++) b.box(door, 0.105, 0.05, s.shutter, 0, 0.12 + i * 0.12, 0.02, 0.02);
  b.box(door, 0.12, 0.09, s.trim, 0, 0.07, 0.05);
  b.box(s.w - 0.2, 0.72, 0.14, s.sign, 0, 3.42, 0.06, 0.03);
  b.box(s.w - 0.05, 0.1, 0.26, s.trim, 0, 2.95, 0.06, 0.02);
  if (s.awning) awning(b, door + 0.3, 2.86, s.awning[0], s.awning[1]);
  upstairs(b, s.w, s.height, s.up, s.upTrim, s.blinds);
}

function bicycle(b: Batch, color: string) {
  const r = 0.33;
  for (const x of [-0.52, 0.52]) {
    b.add(new THREE.TorusGeometry(r, 0.022, 8, 28), C.dark, x, r, 0);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 10), C.steel, x, r, 0, Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI;
      b.rod([x - Math.cos(a) * r, r - Math.sin(a) * r, 0], [x + Math.cos(a) * r, r + Math.sin(a) * r, 0], 0.004, C.cream);
    }
  }
  const back = [-0.52, r, 0], hub = [-0.06, 0.3, 0], seat = [-0.2, 0.82, 0], head = [0.36, 0.84, 0], front = [0.52, r, 0];
  b.rod(back, hub, 0.017, color).rod(hub, seat, 0.02, color).rod(back, seat, 0.014, color);
  b.rod(hub, head, 0.022, color).rod(seat, head, 0.02, color).rod(front, [0.33, 0.98, 0], 0.018, color);
  b.box(0.26, 0.06, 0.13, C.wood, -0.23, 0.87, 0, 0.025);
  b.tube([[0.2, 1, 0.24], [0.33, 1.02, 0.12], [0.36, 0.99, 0], [0.33, 1.02, -0.12], [0.2, 1, -0.24]], 0.015, C.steel);
  b.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14), C.steel, -0.06, 0.3, 0.05, Math.PI / 2);
  b.box(0.3, 0.2, 0.26, C.wood, 0.6, 0.82, 0, 0.03);
}

function plant(b: Batch, x: number, z: number, k: number) {
  b.add(new THREE.CylinderGeometry(0.23 * k, 0.16 * k, 0.4 * k, 18), C.brick, x, 0.2 * k, z);
  b.add(new THREE.CylinderGeometry(0.26 * k, 0.26 * k, 0.07 * k, 18), "#d9583b", x, 0.4 * k, z);
  const leaf = new THREE.SphereGeometry(0.5, 10, 6);
  leaf.scale(0.17 * k, 0.95 * k, 0.05 * k);
  leaf.translate(0, 0.42 * k, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const lean = 0.16 + (i % 4) * 0.19;
    const g = leaf.clone();
    g.rotateZ(-lean);
    g.rotateY(a);
    b.add(g, i % 3 ? "#2f7a5b" : "#5aa877", x, 0.38 * k, z);
  }
}

// Lets the page breathe between heavy steps
export const pause = () => new Promise<void>((r) => setTimeout(r, 0));

export async function buildLane(layout: Layout, tex: (name: string) => THREE.Texture): Promise<Lane> {
  const G = GATE[layout];
  const scene = new THREE.Scene();

  const skyU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyU,
      vertexShader: "varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "uniform vec3 a,b,c;varying float h;void main(){vec3 k=mix(a,b,smoothstep(.0,.22,h));k=mix(k,c,smoothstep(.16,.62,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}",
    }),
  );
  scene.add(sky);

  const disc = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshBasicMaterial({ color: "#fff0bd" }));
  scene.add(disc);

  const hemi = new THREE.HemisphereLight();
  const fill = new THREE.DirectionalLight();
  fill.position.set(-3, 7, 9);
  const sun = new THREE.DirectionalLight();
  sun.position.set(-1.6, 5.4, -22);
  sun.target.position.set(0.5, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 42 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.012;
  scene.add(hemi, fill, sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 82), new THREE.MeshStandardMaterial({ map: pavement(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -30;
  ground.receiveShadow = true;
  scene.add(ground);

  // Gate wall
  const wall = new Batch();
  const side = 7 - G.w / 2;
  for (const s of [-1, 1]) {
    const x = s * (G.w / 2 + side / 2);
    wall.box(side, 9, 0.5, "#9fcfb9", x, 4.5, -0.3);
    wall.box(side, 0.95, 0.56, C.teal, x, 0.475, -0.28);
    wall.box(side, 0.07, 0.62, C.marigold, x, 0.97, -0.28);
    wall.box(0.13, G.h + 0.1, 0.26, C.steel, s * (G.w / 2 + 0.045), G.h / 2, 0.02, 0.02);
  }
  wall.box(G.w + 0.1, 9 - G.h, 0.5, "#9fcfb9", 0, G.h + (9 - G.h) / 2, -0.3);
  wall.box(G.w + 0.5, G.fasciaH + 0.1, 0.4, C.brick, 0, G.h + G.fasciaH / 2, 0.12, 0.03);
  if (layout === "wide") {
    plant(wall, 3.66, 0.62, 0.95);
    plant(wall, -3.72, 0.5, 0.75);
  } else {
    plant(wall, 1.62, 0.5, 0.72);
  }
  scene.add(wall.mesh());

  const fascia = new THREE.Mesh(
    new THREE.PlaneGeometry(G.w + 0.4, G.fasciaH),
    new THREE.MeshStandardMaterial({ map: tex(`fascia-${layout}`), roughness: 0.6 }),
  );
  fascia.position.set(0, G.h + G.fasciaH / 2, 0.325);
  scene.add(fascia);

  const gate = new Shutter(G.w, G.h, new THREE.Plane(new THREE.Vector3(0, -1, 0), G.h + 0.05), {
    map: tex(`shutter-${layout}`),
    bar: C.brick,
    handle: C.marigold,
  });
  scene.add(gate.mesh);
  const handle = new THREE.Object3D();
  handle.position.set(0, 0.17, 0.16);
  gate.mesh.add(handle);

  await pause();

  // Lane buildings
  const town = new Batch();
  const facing = (side: number, z: number) => new THREE.Matrix4().makeRotationY((-side * Math.PI) / 2).setPosition(side * LANE, 0, z);
  const spare = [
    { trim: C.mint, shutter: "#3f8f7a", sign: C.marigold, up: "#e9b45a", blinds: C.teal },
    { trim: C.cream, shutter: C.brick, sign: C.mint, up: "#e8a07f", blinds: C.teal },
    { trim: C.cobalt, shutter: C.mint, sign: C.cream, up: C.cream, blinds: C.cobalt },
    { trim: C.cream, shutter: "#e0704f", sign: C.teal, up: C.mint, blinds: C.brick },
    { trim: C.teal, shutter: C.marigold, sign: C.cream, up: "#e8876a", blinds: C.teal },
    { trim: C.cream, shutter: C.teal, sign: C.brick, up: "#f0cf8c", blinds: C.cobalt },
  ];
  let pickNext = 0;
  for (const side of [-1, 1]) {
    const taken = SHOPS.filter((d) => d.side === side).map((d) => [d.z + d.w / 2, d.z - d.w / 2]);
    if (side === 1) taken.push([YOURS_Z + 1.8, YOURS_Z - 1.8]);
    taken.push([END, END]);
    let z = -0.45;
    for (const [near, far] of taken.sort((a, b) => b[0] - a[0])) {
      const room = z - near;
      const n = Math.max(room > 0.05 ? 1 : 0, Math.round(room / 3.4));
      for (let i = 0; i < n; i++) {
        await pause();
        const w = room / n;
        if (w < 1.5) {
          town.at = facing(side, z - w * (i + 0.5));
          town.box(w, 5.9, 2.4, "#e8c98f", 0, 2.95, -1.26).box(w, 0.9, 2.5, C.teal, 0, 0.45, -1.24);
          continue;
        }
        town.at = facing(side, z - w * (i + 0.5));
        const c = spare[pickNext++ % spare.length];
        closedShop(town, { ...c, w, wall: C.plaster, upTrim: C.cream, height: 2.2 + (pickNext % 3) * 0.25, awning: w > 3 ? [C.marigold, C.cream] : undefined });
      }
      z = far;
    }
  }

  // The empty shop
  town.at = facing(1, YOURS_Z);
  closedShop(town, { w: 3.6, wall: "#0f6a63", trim: C.marigold, shutter: C.cream, sign: C.marigold, up: "#e9dcc3", upTrim: "#0f6a63", blinds: C.marigold, height: 2.4 });
  await pause();

  town.at = new THREE.Matrix4().makeRotationY(-Math.PI / 2 + 0.05).setPosition(LANE - 0.34, 0, -12.9);
  bicycle(town, C.brick);
  town.at = new THREE.Matrix4();
  for (const [z, y, dz] of [[-3.4, 5.5, -1.6], [-8.6, 5.2, 0.8], [-9.1, 5.5, 1.6], [-13.5, 5.7, -1], [-20, 5.4, 1.2], [-27, 5.6, -1.4], [-34, 5.3, 1], [-41, 5.6, -1]]) {
    town.tube([[-LANE, y, z], [-1.4, y - 0.42, z + dz * 0.3], [1.2, y - 0.4, z + dz * 0.7], [LANE, y + 0.15, z + dz]], 0.014, C.dark, 20);
  }
  plant(town, -LANE + 0.45, -7.75, 0.8);
  plant(town, LANE - 0.45, -11.7, 0.75);
  plant(town, -LANE + 0.45, -15.9, 0.85);
  plant(town, LANE - 0.45, -22.2, 0.8);
  plant(town, -LANE + 0.45, -26, 0.75);
  plant(town, -LANE + 0.45, -34.4, 0.8);
  cat(town, -LANE + 0.62, 0.53, -2.85, 0.45);
  town.add(new THREE.CylinderGeometry(0.2, 0.19, 0.06, 24), C.marigold, -LANE + 0.62, 0.5, -2.85);
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * (Math.PI / 2);
    town.rod([-LANE + 0.62 + Math.cos(a) * 0.13, 0.48, -2.85 + Math.sin(a) * 0.13], [-LANE + 0.62 + Math.cos(a) * 0.2, 0, -2.85 + Math.sin(a) * 0.2], 0.018, C.wood);
  }
  await pause();
  scene.add(town.mesh());
  await pause();

  const board = (name: string, w: number, h: number) => {
    const map = tex(name);
    const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffd9a8", emissiveIntensity: 0, roughness: 0.6 });
    signs.push(mat);
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  };
  const signs: THREE.MeshStandardMaterial[] = [];
  const yours = board("sign-yours", 3.1, 0.66);
  yours.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 3.42, 0.14).premultiply(facing(1, YOURS_Z)));
  scene.add(yours);

  // Far roofs, no shadow so the low sun gets in
  const far = new Batch();
  far.box(9, 1.1, 0.4, C.plaster, 0, 0.55, END - 1);
  far.box(9, 0.12, 0.5, C.brick, 0, 1.15, END - 1);
  far.box(8, 4.6, 3, "#c98d6c", -7.4, 2.3, -70).box(6, 3.4, 3, "#a9b8a4", 0.6, 1.7, -72).box(8, 5.6, 3, "#d9a878", 9, 2.8, -70);
  for (const [x, y, r] of [[2.7, 3.1, 1.3], [3.7, 3.8, 1.1], [1.8, 3.9, 1], [2.8, 4.6, 0.95]]) far.add(new THREE.IcosahedronGeometry(r, 2), "#4f8a68", x, y, END - 4);
  far.rod([2.8, 0, END - 4], [2.8, 3.4, END - 4], 0.16, C.wood);
  const farMesh = far.mesh();
  farMesh.castShadow = farMesh.receiveShadow = false;
  scene.add(farMesh);

  // Tea stall
  const stall = new THREE.Group();
  stall.position.z = STALL_Z;
  const t = new Batch();
  t.box(3.5, 0.95, 0.75, C.brick, 0, 0.475, 0, 0.03).box(3.7, 0.08, 0.95, C.wood, 0, 0.98, 0, 0.02);
  for (let i = 0; i < 6; i++) t.box(0.3, 0.6, 0.03, i % 2 ? C.marigold : C.cream, -1.4 + i * 0.56, 0.48, 0.385, 0.01);
  for (const x of [-1.72, 1.72]) t.box(0.1, 3, 0.1, C.teal, x, 1.5, -0.95).box(0.1, 2.55, 0.1, C.teal, x, 1.28, 0.36);
  t.box(3.5, 1.9, 0.06, C.mint, 0, 1.05, -1).box(3, 0.06, 0.3, C.wood, 0, 1.75, -0.84, 0.01);
  for (let i = 0; i < 7; i++) t.add(new THREE.CylinderGeometry(0.075, 0.065, 0.2, 16), [C.marigold, C.brick, C.cobalt, C.cream][i % 4], -1.2 + i * 0.4, 1.88, -0.84);
  t.box(3.5, 0.72, 0.1, C.brick, 0, 2.98, 0.4, 0.02);
  awning(t, 3.7, 2.58, C.cream, C.brick);
  t.add(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 28), C.dark, -0.95, 1.05, 0);
  const pot = new THREE.SphereGeometry(0.23, 24, 16);
  pot.scale(1, 0.82, 1);
  t.add(pot, "#c9d2d6", -0.95, 1.25, 0).add(new THREE.CylinderGeometry(0.1, 0.13, 0.06, 20), "#c9d2d6", -0.95, 1.45, 0).add(new THREE.SphereGeometry(0.035, 12, 8), C.dark, -0.95, 1.51, 0);
  t.tube([[-0.75, 1.2, 0], [-0.62, 1.26, 0], [-0.54, 1.42, 0]], 0.035, "#c9d2d6", 10);
  t.tube([[-1.13, 1.36, 0], [-1.12, 1.62, 0], [-0.95, 1.7, 0], [-0.78, 1.62, 0], [-0.77, 1.36, 0]], 0.018, C.dark, 20);
  for (const [i, x] of [-0.2, 0.05, 0.3].entries()) t.add(new THREE.CylinderGeometry(0.06, 0.045, 0.14, 16), i === 1 ? "#d98a4a" : "#c9783a", x, 1.1, 0.12).add(new THREE.CylinderGeometry(0.063, 0.061, 0.03, 16), "#fff6e2", x, 1.17, 0.12);
  cat(t, 1.12, 1.02, 0.02, -0.35, "#d9853b", 1.1);
  for (const x of [-1.15, 0, 1.15]) {
    t.add(new THREE.CylinderGeometry(0.2, 0.19, 0.06, 24), x ? C.teal : C.marigold, x, 0.56, 1.05);
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * (Math.PI / 2);
      t.rod([x + Math.cos(a) * 0.13, 0.54, 1.05 + Math.sin(a) * 0.13], [x + Math.cos(a) * 0.2, 0, 1.05 + Math.sin(a) * 0.2], 0.018, C.wood);
    }
  }
  const stallGlow = { value: 0 };
  const stallMesh = t.mesh();
  selfLit(stallMesh.material, stallGlow);
  stall.add(stallMesh);
  const tea = board("sign-tea", 3.3, 0.6);
  tea.position.set(0, 2.98, 0.46);
  stall.add(tea);
  const bulbs = new THREE.MeshBasicMaterial();
  for (const x of [-1, 0, 1]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), bulbs);
    b.position.set(x, 2.1, 0.1);
    stall.add(b);
  }
  scene.add(stall);
  await pause();

  // Shops
  const down = new THREE.SpotLight("#ffd3a1", 0, 7, 1.28, 0.25, 1.3);
  const spill = new THREE.PointLight("#ff9a50", 0, 9, 1.5);
  const back = new THREE.PointLight("#ffc89a", 0, 5, 1.4);
  scene.add(down, down.target, spill, back);
  const soft = glowTexture();
  const warm = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 7),
    new THREE.MeshBasicMaterial({ map: soft, color: "#ffb45e", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  warm.rotation.x = -Math.PI / 2;
  warm.position.set(0, 0.014, STALL_Z + 1.6);
  scene.add(warm);
  let owner: Shop | null = null;
  let share = 0;
  let dusk = 0;
  let stallLit = 0;

  const front = (def: ShopDef): Shop => {
    const L = def.look;
    const W = def.w;
    const open = W - 0.9;
    const top = 2.75;
    const D = 2.7;
    const group = new THREE.Group();
    group.applyMatrix4(facing(def.side, def.z));
    scene.add(group);

    const front = new Batch();
    for (const s of [-1, 1]) {
      front.box((W - open) / 2, 4.05, 0.32, L.body, s * (open / 2 + (W - open) / 4), 2.02, -0.1);
      front.box(0.3, 2.72, 0.12, L.pillar, s * (open / 2 + 0.22), 1.42, 0.1, 0.03);
      front.box(0.42, 0.24, 0.2, L.foot, s * (open / 2 + 0.22), 0.12, 0.1, 0.03);
    }
    front.box(W, 4.05 - top, 0.32, L.body, 0, top + (4.05 - top) / 2, -0.1);
    front.box(W, 0.1, 0.5, L.beam, 0, 2.86, 0.06, 0.03);
    front.box(open + 0.2, 0.98, 0.12, L.signFrame, 0, 3.46, 0.1, 0.03);
    front.box(open, 0.14, 0.4, C.cream, 0, 0.07, -0.02, 0.02);
    upstairs(front, W, 2.5, L.up, L.upTrim, L.blinds);
    group.add(front.mesh());
    const sign = board(`sign-${def.id}`, open, 0.86);
    sign.position.set(0, 3.46, 0.17);
    group.add(sign);

    const shutter = new Shutter(open, top - 0.1, new THREE.Plane(new THREE.Vector3(0, -1, 0), top + 0.03), { color: L.shutter, bar: L.bar, handle: L.handle });
    shutter.mesh.children.forEach((m) => (m.position.y += 0.12));
    group.add(shutter.mesh);

    const inner = new THREE.Group();
    inner.visible = false;
    group.add(inner);
    const glow = { value: 0 };
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(open + 2.4, 4.6),
      new THREE.MeshBasicMaterial({ map: soft, color: def.light.spill ?? def.light.color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.012, 1);
    group.add(pool);
    const halo =
      def.id === "ostra" || def.id === "malane-lighting"
        ? new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }))
        : null;
    if (halo) {
      halo.scale.set(4.4, 3.6, 1);
      halo.position.set(0, 1.55, -0.5);
      inner.add(halo);
    }

    const shop: Shop = {
      def,
      shutter,
      open: false,
      on: true,
      lit: 0,
      age: 0,
      furnish() {
        if (shop.inside) return;
        const room = new Batch();
        room.box(open + 0.5, 0.1, D, L.floor, 0, 0.05, -D / 2 - 0.2);
        room.box(open + 0.5, 3, 0.1, L.walls, 0, 1.5, -D - 0.2);
        for (const s of [-1, 1]) room.box(0.1, 3, D, L.sides, s * (open / 2 + 0.2), 1.5, -D / 2 - 0.2);
        room.box(open + 0.5, 0.1, D, L.sides, 0, 2.95, -D / 2 - 0.2);
        shop.inside = def.build({ room, group: inner, half: open / 2, tex });
        inner.add(room.mesh({ side: THREE.DoubleSide }));
        inner.traverse((o) => {
          const m = (o as THREE.Mesh).material;
          if (m instanceof THREE.MeshStandardMaterial && m.vertexColors) selfLit(m, glow);
        });
        shop.paint();
      },
      paint() {
        inner.visible = shutter.y > 0.004;
        const mine = owner === shop ? share : 0;
        glow.value = shop.lit * (def.id === "ostra" ? 0.4 : 0.52) * (1 - mine) + (def.id === "ostra" ? 0 : 0.1 * shop.lit * mine);
        pool.material.opacity = shop.lit * shutter.y * (0.55 - 0.45 * mine);
        if (halo) halo.material.opacity = (def.id === "ostra" ? 0.75 : 0.6) * shop.lit;
        shop.inside?.update?.(shop.lit, shop.age);
      },
    };
    return shop;
  };
  const shops: Shop[] = [];
  for (const def of SHOPS) {
    await pause();
    shops.push(front(def));
  }

  const lights = () => {
    if (!owner) return;
    const l = owner.def.light;
    const v = owner.lit * share;
    down.intensity = l.power * v;
    spill.intensity = 9 * (l.spread ?? 1) * v * (0.35 + dusk * 0.65) * owner.shutter.y;
    back.intensity = (l.back ?? 1.7) * v;
  };
  const place = (shop: Shop) => {
    const l = shop.def.light;
    const m = shop === lane.stall ? new THREE.Matrix4().makeTranslation(0, 0, STALL_Z + 0.9) : facing(shop.def.side, shop.def.z);
    const put = (o: THREE.Object3D, x: number, y: number, z: number) => o.position.set(x, y, z).applyMatrix4(m);
    put(down, ...l.at);
    put(down.target, ...l.aim);
    put(spill, 0, 1.35, 0.5);
    put(back, 0, 2.45, -0.75);
    down.angle = l.angle ?? 1.1;
    down.color.set(l.color);
    spill.color.set(l.spill ?? l.color);
    back.color.set(shop.def.id === "ostra" ? "#ffc89a" : l.color);
  };

  const mix = (out: THREE.Color, a: string, b: string, k: number) => out.set(a).lerp(new THREE.Color(b), k);
  const lane: Lane = {
    scene,
    gate,
    shops,
    stall: {
      def: { ...SHOPS[0], id: "stall", light: { color: "#ffdca6", power: 13, at: [0, 2.7, 1.2], aim: [0, 0.9, -1], angle: 1, back: 1.2, spill: "#ffd6a0", spread: 0.35 } },
      shutter: { y: 1 } as Shutter,
      open: true,
      on: true,
      lit: 0,
      age: 0,
      furnish() {},
      paint() {},
    },
    handle,
    sky,
    setDusk(t, deep) {
      dusk = t;
      const [from, to, k] = t < 0.5 ? [SKY.day, SKY.mid, t * 2] : deep > 0 ? [SKY.dusk, SKY.night, deep] : [SKY.mid, SKY.dusk, t * 2 - 1];
      [skyU.a, skyU.b, skyU.c].forEach((u, i) => mix(u.value, from[i], to[i], k));
      disc.position.set(-4, 9 - t * 10.5, -95);
      mix((disc.material as THREE.MeshBasicMaterial).color, "#fff0bd", "#ff9a55", t);
      mix(hemi.color, "#f3f1ee", "#6f93c4", t);
      mix(hemi.groundColor, "#c9a78b", "#41506b", t);
      hemi.intensity = 1.9 - t * 0.9;
      mix(fill.color, "#fff1dc", "#7ea2d4", t);
      fill.intensity = 2.1 - t * 1.8;
      mix(sun.color, "#ffbe78", "#ff7f45", t);
      sun.intensity = 8.5 * (1 - t) ** 1.4;
      signs.forEach((m) => (m.emissiveIntensity = t * 0.5));
      lane.setStall(stallLit);
    },
    shine(shop, dt) {
      const step = 1 - Math.exp(-dt * 9);
      if (owner !== shop) {
        share += (0 - share) * step;
        if (!owner || share < 0.03 || dt > 9) {
          owner?.paint();
          const last = owner;
          owner = shop;
          share = 0;
          last?.paint();
          place(shop);
        }
      } else share += (1 - share) * step;
      if (dt > 9) share = 1;
      if (share > 0.997) share = 1;
      lights();
      owner!.paint();
      return owner !== shop || share < 1;
    },
    setStall(v) {
      stallLit = v;
      mix(bulbs.color, "#8f8672", "#ffe3ad", v);
      stallGlow.value = 0.38 * v;
      lane.stall.lit = v;
      warm.material.opacity = 0.6 * v;
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const k of [m.material].flat()) k?.dispose();
      });
      soft.dispose();
    },
  };
  lane.setDusk(0, 0);
  return lane;
}

// Painted things keep some of their own colour when the shop light is elsewhere
function selfLit(m: THREE.MeshStandardMaterial, glow: { value: number }) {
  m.onBeforeCompile = (s) => {
    s.uniforms.glow = glow;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float glow;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * glow;");
  };
  m.customProgramCacheKey = () => "glow";
}
