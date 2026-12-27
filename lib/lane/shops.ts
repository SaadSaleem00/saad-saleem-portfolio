import * as THREE from "three";
import { Batch, C } from "./paint";

type V3 = [number, number, number];

export interface Look {
  body: string;
  pillar: string;
  foot: string;
  beam: string;
  signFrame: string;
  up: string;
  upTrim: string;
  blinds: string;
  shutter: string;
  bar: string;
  handle: string;
  floor: string;
  walls: string;
  sides: string;
}

export interface Light {
  color: string;
  power: number;
  at: V3;
  aim: V3;
  angle?: number;
  back?: number;
  spill?: string;
  spread?: number;
}

export interface Kit {
  room: Batch;
  group: THREE.Group;
  half: number;
  tex: (name: string) => THREE.Texture;
}

export interface Inside {
  // lit goes 0 to 1, age counts seconds since the light came on
  update?(lit: number, age: number): void;
  act?(value: string): void;
}

export interface ShopDef {
  id: string;
  side: -1 | 1;
  z: number;
  w: number;
  look: Look;
  light: Light;
  build(kit: Kit): Inside;
}

const BACK = -2.9;
const ease = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};
const settle = (age: number, speed = 4.2) => Math.exp(-1.1 * age) * Math.sin(speed * age);
const mixed = (out: THREE.Color, a: string, b: string, t: number) => out.set(a).lerp(new THREE.Color(b), t);
const lathe = (pts: number[][], seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

function picture(tex: THREE.Texture, w: number, h: number, glow = 0.25) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: glow, roughness: 0.8 }),
  );
}

export function cat(b: Batch, x: number, y: number, z: number, turn = 0, color = "#2b2a2e", k = 1) {
  const keep = b.at.clone();
  b.at = keep.clone().multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z).scale(new THREE.Vector3(k, k, k)));
  const body = new THREE.SphereGeometry(0.17, 20, 14);
  body.scale(0.85, 1.25, 1);
  b.add(body, color, 0, 0.2, 0);
  const chest = new THREE.SphereGeometry(0.075, 16, 12);
  chest.scale(0.9, 1.25, 0.8);
  b.add(chest, C.cream, 0, 0.26, 0.115);
  b.add(new THREE.SphereGeometry(0.125, 20, 14), color, 0, 0.47, 0.05);
  for (const s of [-1, 1]) {
    b.add(new THREE.ConeGeometry(0.05, 0.11, 4), color, s * 0.075, 0.595, 0.04, 0, 0.78, -s * 0.2);
    b.add(new THREE.SphereGeometry(0.021, 10, 8), "#ffc53d", s * 0.045, 0.49, 0.162);
    b.add(new THREE.SphereGeometry(0.045, 10, 8), C.cream, s * 0.07, 0.035, 0.13);
  }
  b.add(new THREE.SphereGeometry(0.016, 8, 6), "#f0958a", 0, 0.452, 0.176);
  b.tube([[0.08, 0.06, -0.12], [0.24, 0.05, -0.08], [0.3, 0.05, 0.08], [0.22, 0.05, 0.2]], 0.032, color, 16);
  b.at = keep;
}

function crate(b: Batch, x: number, y: number, z: number, w: number, h: number, d: number, tone = "#c98f55") {
  b.box(w, h, d, tone, x, y + h / 2, z, 0.015);
  b.box(w * 0.16, h + 0.006, d + 0.008, "#ecd2a4", x, y + h / 2, z);
}

function garment(sleeve = 0.62) {
  const s = new THREE.Shape();
  s.moveTo(-0.15, 0.5);
  s.quadraticCurveTo(0, 0.4, 0.15, 0.5);
  s.lineTo(0.4, 0.42);
  s.quadraticCurveTo(0.52, 0.36, 0.56, 0.2);
  s.lineTo(0.68, 0.42 - sleeve - 0.12);
  s.lineTo(0.5, 0.36 - sleeve - 0.14);
  s.lineTo(0.37, 0.06);
  s.lineTo(0.36, -0.5);
  s.quadraticCurveTo(0, -0.55, -0.36, -0.5);
  s.lineTo(-0.37, 0.06);
  s.lineTo(-0.5, 0.36 - sleeve - 0.14);
  s.lineTo(-0.68, 0.42 - sleeve - 0.12);
  s.lineTo(-0.56, 0.2);
  s.quadraticCurveTo(-0.52, 0.36, -0.4, 0.42);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 12 });
  g.translate(0, 0, -0.06);
  return g;
}

function hanger(b: Batch) {
  b.tube([[-0.4, 0.4, 0], [0, 0.56, 0], [0.4, 0.4, 0]], 0.018, C.wood, 12);
  b.tube([[0, 0.54, 0], [0, 0.68, 0], [0.06, 0.74, 0], [0.02, 0.8, 0], [-0.05, 0.76, 0]], 0.012, C.steel, 14);
}

const night: Pick<Look, "beam" | "bar" | "handle"> = { beam: C.marigold, bar: C.marigold, handle: C.cream };

const ostra: ShopDef = {
  id: "ostra",
  side: -1,
  z: -5.4,
  w: 4.6,
  look: {
    ...night, body: C.deepTeal, pillar: C.teal, foot: C.marigold, signFrame: C.brick, up: "#e9dcc3", upTrim: C.brick,
    blinds: C.teal, shutter: C.brick, floor: "#8c3a26", walls: C.teal, sides: C.deepTeal,
  },
  light: { color: "#ffd3a1", power: 26, at: [0, 1.72, -1.35], aim: [0, 0, -1.3], angle: 1.28, back: 1.7, spill: "#ff9a50" },
  build({ room, group }) {
    room.add(new THREE.CylinderGeometry(1.35, 1.35, 0.03, 48), C.marigold, 0, 0.115, -1.35);
    room.add(new THREE.CylinderGeometry(1.2, 1.2, 0.035, 48), "#d8674a", 0, 0.117, -1.35);
    room.add(new THREE.CylinderGeometry(0.72, 0.72, 0.42, 48), C.cream, 0, 0.33, -1.35);
    const D = -2.7;
    room.box(0.95, 0.06, 0.34, C.wood, 1.53, 1.35, D + 0.02, 0.02).box(0.95, 0.06, 0.34, C.wood, 1.53, 2.0, D + 0.02, 0.02);
    room.add(new THREE.CylinderGeometry(0.1, 0.12, 0.13, 20), C.cream, 1.3, 1.44, D + 0.05);
    room.add(new THREE.CylinderGeometry(0.03, 0.17, 0.2, 24), "#3f78c4", 1.75, 1.68, D + 0.05);
    room.rod([1.75, 1.38, D + 0.05], [1.75, 1.62, D + 0.05], 0.015, C.steel);
    room.add(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20), "#3f78c4", 1.75, 1.39, D + 0.05);
    for (const [i, r] of [0.17, 0.15, 0.13].entries()) {
      const g = new THREE.SphereGeometry(r, 20, 12);
      g.scale(1, 0.5, 1);
      room.add(g, "#f3c9a4", 1.53, 2.12 + i * 0.14, D + 0.05);
    }
    room.rod([-1.28, 2.9, -1.7], [-1.28, 2.35, -1.7], 0.012, C.dark);
    room.add(new THREE.CylinderGeometry(0.09, 0.12, 0.14, 24), C.marigold, -1.28, 2.32, -1.7);
    room.add(new THREE.CylinderGeometry(0.12, 0.5, 0.2, 40, 1, true), C.marigold, -1.28, 2.16, -1.7);

    const globe = new THREE.MeshBasicMaterial();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), globe);
    ball.position.set(1.3, 1.64, D + 0.05);

    const lamp = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({ color: "#b3200d", roughness: 0.34, emissive: "#e02408", emissiveIntensity: 0 });
    const post = red.clone();
    post.color.set("#6e1005");
    const dome: number[][] = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * (Math.PI / 2);
      dome.push([Math.max(0.001, Math.sin(a) * 0.72), 1.02 + Math.cos(a) * 0.5]);
    }
    dome.push([0.715, 0.985], [0.68, 0.975]);
    const under = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.69, 48), under);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1;
    const bulb = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.1, 14, 48), under);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.y = 0.96;
    lamp.add(
      new THREE.Mesh(lathe(dome.reverse(), 64), red),
      new THREE.Mesh(lathe([[0.001, 0], [0.4, 0], [0.45, 0.04], [0.45, 0.09], [0.4, 0.13], [0.27, 0.16], [0.18, 0.26], [0.125, 0.42], [0.1, 0.62], [0.095, 1.1]]), post),
      ring,
      bulb,
    );
    lamp.position.set(0, 0.54, -1.35);
    lamp.scale.setScalar(1.12);

    const cord = new THREE.Group();
    const c = new Batch();
    c.rod([0, 0, 0], [0, -0.95, 0], 0.009, C.cream);
    c.add(new THREE.SphereGeometry(0.065, 16, 12), C.marigold, 0, -1, 0);
    cord.add(c.mesh());
    cord.position.set(1.1, 2.85, -0.75);
    group.add(ball, lamp, cord);
    let tug = 0;
    let last = 0;
    return {
      act() {
        tug = last;
      },
      update(lit, age) {
        last = age;
        red.emissiveIntensity = 0.62 * lit;
        post.emissiveIntensity = 0.3 * lit;
        mixed(under.color, "#7d2415", "#ffe2ae", lit);
        mixed(globe.color, "#a9a08e", "#ffe0b0", lit);
        const t = Math.max(0, age - tug);
        cord.position.y = 2.85 - Math.max(0, settle(t, 9)) * 0.22;
        cord.rotation.z = settle(t, 5) * 0.12;
      },
    };
  },
};

const offcut: ShopDef = {
  id: "offcut",
  side: 1,
  z: -9,
  w: 4.6,
  look: {
    ...night, body: "#12573f", pillar: "#1c7355", foot: "#ffd23f", beam: "#ffd23f", signFrame: C.cream, up: "#f2e6cc", upTrim: "#12573f",
    blinds: "#ec7f5f", shutter: "#1c7355", bar: "#ffd23f", floor: "#c9a673", walls: "#e9dfc6", sides: "#dccfae",
  },
  light: { color: "#fff0d2", power: 34, at: [0, 2.75, -0.9], aim: [0, 0.8, -1.5], angle: 1.1, back: 2.4 },
  build({ room, group, tex }) {
    for (const x of [-1.35, 1.35]) room.box(0.12, 0.85, 0.9, C.wood, x, 0.5, -1.35, 0.02);
    room.box(3.2, 0.09, 1.3, "#d99a5b", 0, 0.95, -1.35, 0.02);
    const desk = new THREE.Group();
    desk.position.set(0, 1.1, -1.35);
    desk.rotation.x = 0.3;
    const mat = picture(tex("art-mat"), 2.9, 1.5, 0.2);
    mat.rotation.x = -Math.PI / 2 + 0.25;
    desk.add(mat);

    const paper = ["#ffffff", "#ffd23f", "#f49a7c", "#8cc6e8", "#ffffff", "#e79ac0"];
    const on = new THREE.Group();
    on.rotation.x = 0.25;
    desk.add(on);
    const laid = new Batch();
    paper.forEach((p, i) => laid.add(new THREE.BoxGeometry(0.2, 0.012, 0.95), p, -1.2 + i * 0.25, 0.02, (i % 3) * 0.06 - 0.06, 0, (i % 2 ? 1 : -1) * 0.05));
    laid.box(1, 0.014, 0.9, "#ffffff", 0.82, 0.02, 0);
    laid.box(0.07, 0.03, 1.25, "#c9d2d6", 0.36, 0.04, 0);
    on.add(laid.mesh());

    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.9), new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.2 }));
    on.add(strip);
    const k = new Batch();
    k.box(0.09, 0.09, 0.52, "#ffc21f", 0, 0.2, 0.2, 0.03).box(0.095, 0.05, 0.12, C.dark, 0, 0.21, 0.02, 0.01);
    k.box(0.012, 0.06, 0.2, "#dfe6e8", 0, 0.17, -0.13);
    const knife = new THREE.Group();
    knife.add(k.mesh());
    knife.children[0].rotation.x = 0.45;
    on.add(knife);
    group.add(desk);

    // Paper rolls and hanging offcuts
    room.box(3.4, 0.07, 0.36, C.wood, 0, 1.95, BACK + 0.24, 0.02);
    paper.slice(0, 5).forEach((p, i) => {
      room.add(new THREE.CylinderGeometry(0.12, 0.12, 0.62, 20), p, -1.25 + i * 0.32, 2.3, BACK + 0.24);
      room.add(new THREE.CylinderGeometry(0.05, 0.05, 0.63, 12), "#8a5a34", -1.25 + i * 0.32, 2.3, BACK + 0.24);
    });
    room.rod([0.5, 2.72, -1.9], [1.8, 2.72, -1.9], 0.015, C.steel);
    const hang = new THREE.Group();
    const h = new Batch();
    ["#ffd23f", "#f49a7c", "#8cc6e8", "#ffffff", "#e79ac0"].forEach((p, i) => h.box(0.15, 0.55 + (i % 3) * 0.14, 0.01, p, i * 0.26, -0.3 - (i % 3) * 0.07, 0));
    hang.add(h.mesh({ side: THREE.DoubleSide }));
    hang.position.set(0.62, 2.72, -1.9);
    group.add(hang);
    return {
      update(lit, age) {
        const cut = ease((age - 0.3) / 1.5);
        knife.position.set(1.14, 0, 0.45 - cut * 0.95);
        strip.position.set(1.44 + ease((age - 1.6) / 0.6) * 0.09, 0.02, 0);
        strip.rotation.y = -ease((age - 1.6) / 0.6) * 0.12;
        hang.rotation.x = settle(age) * 0.35 * lit;
      },
    };
  },
};

const confession: ShopDef = {
  id: "confession-board",
  side: -1,
  z: -13,
  w: 4.6,
  look: {
    ...night, body: "#e79a9a", pillar: "#6d1236", foot: "#6d1236", beam: "#6d1236", signFrame: "#6d1236", up: "#f8d9cf", upTrim: "#6d1236",
    blinds: "#c65c6f", shutter: "#d9707d", bar: "#6d1236", floor: "#efe3d6", walls: "#f4bdbb", sides: "#eaa6a6",
  },
  light: { color: "#fff1ea", power: 30, at: [0, 2.8, -0.7], aim: [0, 1.2, -2.8], angle: 1.15, back: 2.2 },
  build({ room, group, tex }) {
    const wall = picture(tex("art-confession"), 3.7, 2.78, 0.3);
    wall.position.set(0, 1.5, BACK + 0.07);
    group.add(wall);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) if ((i + k) % 2) room.box(0.63, 0.012, 0.63, "#6d1236", -1.58 + i * 0.63, 0.108, -0.55 - k * 0.63);

    // Basin and paper roll
    room.box(0.95, 0.2, 0.55, "#ffffff", -1.05, 0.88, -2.5, 0.06).box(0.24, 0.72, 0.24, "#ffffff", -1.05, 0.44, -2.6, 0.05);
    room.tube([[-1.05, 0.96, -2.72], [-1.05, 1.18, -2.72], [-1.05, 1.2, -2.55], [-1.05, 1.12, -2.5]], 0.028, C.steel, 14);
    const roll = new THREE.CylinderGeometry(0.15, 0.15, 0.34, 24);
    roll.rotateZ(Math.PI / 2);
    room.add(roll, "#ffffff", 1.35, 1.0, -2.62).box(0.34, 0.42, 0.012, "#ffffff", 1.35, 0.8, -2.48);
    room.rod([1.1, 1, -2.62], [1.6, 1, -2.62], 0.022, C.steel);

    const pen = new THREE.Group();
    const p = new Batch();
    p.tube([[0, 0, 0], [0.03, -0.4, 0], [0, -0.95, 0]], 0.009, C.cream, 12);
    p.add(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 16), "#1b1216", 0, -1.15, 0);
    p.add(new THREE.CylinderGeometry(0.057, 0.057, 0.13, 16), "#c81f3f", 0, -1.14, 0);
    p.add(new THREE.CylinderGeometry(0.05, 0.022, 0.09, 16), "#f3ede2", 0, -1.4, 0);
    pen.add(p.mesh());
    pen.position.set(0.72, 2.9, -1.35);
    group.add(pen);
    return {
      update(_, age) {
        pen.rotation.z = settle(age, 3.4) * 0.5;
      },
    };
  },
};

const fiveSeconds: ShopDef = {
  id: "5-seconds-brand",
  side: 1,
  z: -17.2,
  w: 4.6,
  look: {
    ...night, body: "#232427", pillar: "#f7b21a", foot: "#111214", beam: "#f7b21a", signFrame: "#f7b21a", up: "#e8d2a6", upTrim: "#3a3b3f",
    blinds: "#f2a81d", shutter: "#f7b21a", bar: "#232427", floor: "#9a9a94", walls: "#d8d2c4", sides: "#c4beb0",
  },
  light: { color: "#fff0cf", power: 34, at: [0, 2.8, -0.8], aim: [0, 0.4, -1.5], angle: 1.15, back: 2.2 },
  build({ room, group }) {
    const wood = "#d3a163";
    for (const [x, z] of [[-1.05, -2.1], [1.15, -2.15]]) {
      for (let i = 0; i < 5; i++) room.box(0.17, 0.03, 0.95, wood, x - 0.44 + i * 0.22, 0.24, z);
      for (const s of [-0.42, 0, 0.42]) room.box(1.05, 0.09, 0.08, "#b98548", x, 0.17, z + s);
    }
    crate(room, -1.33, 0.26, -2.1, 0.5, 0.5, 0.75);
    crate(room, -0.79, 0.26, -2.1, 0.5, 0.5, 0.75, "#bf8449");
    crate(room, -1.3, 0.76, -2.1, 0.54, 0.44, 0.7, "#bf8449");
    crate(room, -0.78, 0.76, -2.08, 0.46, 0.36, 0.6);
    crate(room, -1.08, 1.2, -2.1, 0.6, 0.4, 0.6);
    crate(room, 0.9, 0.26, -2.2, 0.48, 0.62, 0.7, "#bf8449");
    crate(room, 1.42, 0.26, -2.2, 0.48, 0.62, 0.7);
    crate(room, 1.15, 0.88, -2.2, 0.8, 0.5, 0.62);
    room.box(3.5, 0.06, 0.36, C.steel, 0, 2.15, BACK + 0.24);
    for (let i = 0; i < 6; i++) crate(room, -1.4 + i * 0.55, 2.18, BACK + 0.24, 0.42, 0.24 + (i % 3) * 0.07, 0.3, i % 2 ? "#c98f55" : "#bf8449");

    const jack = new THREE.Group();
    const b = new Batch();
    const y = "#f7b21a";
    for (const x of [-0.2, 0.2]) {
      b.box(0.17, 0.075, 1.25, y, x, 0.2, 0.25, 0.02);
      const wheel = new THREE.CylinderGeometry(0.055, 0.055, 0.12, 14);
      wheel.rotateZ(Math.PI / 2);
      b.add(wheel, C.dark, x, 0.055, 0.75);
    }
    b.box(0.58, 0.34, 0.12, y, 0, 0.36, -0.4, 0.03).box(0.24, 0.42, 0.24, y, 0, 0.4, -0.55, 0.04);
    b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 16), C.steel, 0, 0.72, -0.55);
    for (const x of [-0.11, 0.11]) {
      const w = new THREE.CylinderGeometry(0.11, 0.11, 0.07, 20);
      w.rotateZ(Math.PI / 2);
      b.add(w, "#c23a22", x, 0.11, -0.6);
    }
    jack.add(b.mesh({ roughness: 0.4 }));
    const arm = new THREE.Group();
    const a = new Batch();
    a.rod([0, 0, 0], [0, 0.72, 0], 0.028, y);
    a.tube([[0, 0.7, 0], [-0.17, 0.82, 0], [-0.17, 1.02, 0], [0, 1.08, 0], [0.17, 1.02, 0], [0.17, 0.82, 0], [0, 0.7, 0]], 0.026, C.dark, 32);
    arm.add(a.mesh({ roughness: 0.4 }));
    arm.position.set(0, 0.75, -0.55);
    jack.add(arm);
    jack.position.set(0.1, 0.1, -1.2);
    jack.scale.setScalar(1.12);
    group.add(jack);
    return {
      update(_, age) {
        jack.rotation.y = 2.5 + (1 - ease(age / 1.4)) * 0.6;
        arm.rotation.x = -0.28 + settle(age, 5) * 0.22;
      },
    };
  },
};

const beyondLed: ShopDef = {
  id: "beyond-led",
  side: -1,
  z: -21.4,
  w: 4.4,
  look: {
    ...night, body: "#eef2ea", pillar: "#0f7a43", foot: "#0a5a31", beam: "#0f7a43", signFrame: "#0f7a43", up: "#bfe0cb", upTrim: C.cream,
    blinds: "#0f7a43", shutter: "#dfe8df", bar: "#0f7a43", handle: C.marigold, floor: "#a9b4ad", walls: "#e6ece6", sides: "#d5ddd6",
  },
  light: { color: "#f4fbff", power: 40, at: [0, 2.8, -0.8], aim: [0, 0.9, -2.2], angle: 1.2, back: 3, spill: "#e6f2ff" },
  build({ room, group, tex }) {
    const map = tex("art-tiers");
    map.repeat.set(1, 1 / 3);
    const show = (n: number) => map.offset.set(0, 1 - n / 3);
    show(1);
    const board = picture(map, 1.95, 1.3, 0.55);
    board.position.set(-0.55, 1.95, BACK + 0.14);
    room.box(2.1, 1.44, 0.08, "#0a4a2b", -0.55, 1.95, BACK + 0.08, 0.02);
    group.add(board);

    const glass = new THREE.MeshBasicMaterial();
    const lamps = new THREE.Group();
    const lens = (w: number, h: number, x: number, y: number, z: number, tilt = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), glass);
      m.position.set(x, y, z);
      m.rotation.x = tilt;
      lamps.add(m);
    };
    for (const [i, y] of [1.35, 1.88, 2.41].entries()) {
      room.box(0.56, 0.42, 0.2, C.dark, 1.15, y, BACK + 0.16, 0.05);
      lens(0.44, 0.28, 1.15, y - 0.02, BACK + 0.275, 0.12 + i * 0.02);
    }
    for (const x of [-1.25, 1.25]) {
      room.add(new THREE.CylinderGeometry(0.16, 0.34, 0.2, 28), C.dark, x, 2.62, -1.4);
      room.rod([x, 2.7, -1.4], [x, 2.92, -1.4], 0.02, C.steel);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.03, 28), glass);
      d.position.set(x, 2.51, -1.4);
      lamps.add(d);
    }
    room.box(2.9, 0.62, 0.6, "#0f7a43", -0.05, 0.41, -1.75, 0.04).box(3, 0.07, 0.7, C.cream, -0.05, 0.75, -1.75, 0.02);
    room.box(0.36, 0.2, 0.26, C.dark, 0.6, 0.89, -1.7, 0.04).box(0.3, 0.26, 0.2, C.dark, 1.15, 0.92, -1.7, 0.04);
    lens(0.28, 0.12, 0.6, 0.89, -1.56);
    lens(0.22, 0.18, 1.15, 0.92, -1.59);
    group.add(lamps);
    return {
      act: (v) => show(Number(v)),
      update: (lit) => void mixed(glass.color, "#8b9494", "#fbfeff", lit),
    };
  },
};

const beyondSolar: ShopDef = {
  id: "beyond-solar",
  side: 1,
  z: -25.4,
  w: 4,
  look: {
    ...night, body: "#f3a24a", pillar: "#0f7a43", foot: "#0a5a31", beam: C.cream, signFrame: "#0f7a43", up: "#fbe7c0", upTrim: "#f07f1c",
    blinds: "#0f7a43", shutter: "#f07f1c", bar: "#0f7a43", floor: "#7f9a72", walls: "#fff0cf", sides: "#f3ddb0",
  },
  light: { color: "#ffeec4", power: 28, at: [0, 2.75, -0.8], aim: [0, 0.7, -1.8], angle: 1.15, back: 2, spill: "#ffe2a0" },
  build({ room, group }) {
    const cell = (b: Batch, w: number, h: number) => {
      b.box(w, 0.05, h, "#dfe5e6", 0, 0, 0).box(w - 0.06, 0.055, h - 0.06, "#17375f", 0, 0.004, 0);
      for (let i = 1; i < 4; i++) b.box(0.01, 0.058, h - 0.06, "#7fa3c8", -w / 2 + (w * i) / 4, 0.005, 0);
      for (let i = 1; i < 3; i++) b.box(w - 0.06, 0.058, 0.01, "#7fa3c8", 0, 0.005, -h / 2 + (h * i) / 3);
    };
    const p = new Batch();
    for (const x of [-0.85, 0.35]) {
      p.at = new THREE.Matrix4().makeRotationX(1.15).setPosition(x, 1.15, -2.25);
      cell(p, 1, 1.35);
    }
    const lampMat = new THREE.MeshBasicMaterial();
    const glow = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, lampMat);
      m.position.set(x, y, z);
      group.add(m);
    };
    p.at = new THREE.Matrix4();
    for (const [x, h, z] of [[-1.15, 0.7, -0.95], [0.95, 0.95, -1.35], [1.3, 0.6, -0.85]]) {
      p.add(new THREE.CylinderGeometry(0.09, 0.1, h, 18), C.dark, x, 0.1 + h / 2, z).add(new THREE.CylinderGeometry(0.13, 0.1, 0.06, 18), C.dark, x, 0.1 + h + 0.15, z);
      glow(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 18), x, 0.16 + h, z);
    }
    // Street light on the pavement
    const px = -1.72;
    p.add(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 18), C.steel, px, 0.08, 0.72);
    p.add(new THREE.CylinderGeometry(0.045, 0.06, 3.3, 14), C.steel, px, 1.72, 0.72);
    p.rod([px, 3.2, 0.72], [px + 0.62, 3.36, 0.78], 0.035, C.steel);
    p.box(0.56, 0.08, 0.24, C.dark, px + 0.78, 3.36, 0.8, 0.03);
    p.at = new THREE.Matrix4().makeRotationX(0.5).setPosition(px, 3.55, 0.72);
    cell(p, 0.85, 0.6);
    const mesh = p.mesh({ roughness: 0.5 });
    group.add(mesh);
    glow(new THREE.BoxGeometry(0.46, 0.03, 0.18), px + 0.78, 3.31, 0.8);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.95, 3.15, 32, 1, true),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { a: { value: 0 } },
        vertexShader: "varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "uniform float a;varying float v;void main(){gl_FragColor=vec4(1.,.86,.55,a*v*v);}",
      }),
    );
    beam.position.set(px + 0.78, 1.72, 0.8);
    group.add(beam);
    return {
      update(lit, age) {
        const on = lit * (age < 0.35 ? 0.35 : age < 0.5 ? 0.1 : 1);
        mixed(lampMat.color, "#8c948f", "#fff3c9", on);
        beam.material.uniforms.a.value = 0.2 * on;
      },
    };
  },
};

const swatchix: ShopDef = {
  id: "swatchix",
  side: -1,
  z: -29.4,
  w: 4,
  look: {
    ...night, body: "#f7f3ea", pillar: "#1d1c1f", foot: "#1d1c1f", beam: "#1d1c1f", signFrame: "#1d1c1f", up: "#ead9c4", upTrim: C.cream,
    blinds: "#1d1c1f", shutter: "#d8cfc0", bar: "#1d1c1f", handle: C.marigold, floor: "#b98d64", walls: "#efe6d8", sides: "#e2d6c4",
  },
  light: { color: "#fff2df", power: 30, at: [0, 2.8, -0.5], aim: [-0.2, 1.1, -2], angle: 1.15, back: 2.2 },
  build({ room, group }) {
    room.rod([-1.6, 2.5, -1.75], [1.6, 2.5, -1.75], 0.022, C.dark);
    const rail = new THREE.Group();
    rail.position.set(-0.55, 2.5, -1.75);
    const shirt = new THREE.MeshStandardMaterial({ color: "#1f1f23", roughness: 0.95 });
    const body = new THREE.Mesh(garment(), shirt);
    const trim = new Batch();
    hanger(trim);
    trim.box(0.72, 0.09, 0.27, "#141417", 0, -0.5, 0, 0.04);
    const cuffs = trim.mesh();
    const top = new THREE.Group();
    top.add(body, cuffs);
    top.position.y = -1.02;
    top.scale.setScalar(1.28);
    rail.add(top);
    group.add(rail);

    room.box(1.5, 0.9, 0.62, "#1d1c1f", 0.98, 0.55, -1.5, 0.03).box(1.62, 0.07, 0.74, C.wood, 0.98, 1.02, -1.5, 0.02);
    cat(room, 1.08, 1.05, -1.45, -0.25, "#2b2a2e", 1.15);
    ["#8f1f35", "#d9c7a5", "#30507a"].forEach((c, i) => room.box(0.42, 0.07, 0.3, c, 0.5, 1.09 + i * 0.07, -1.5, 0.02));
    room.box(1.5, 0.05, 0.3, C.wood, 0.95, 1.95, BACK + 0.22);
    ["#1f1f23", "#d9c7a5", "#8f1f35", "#ffffff"].forEach((c, i) => room.box(0.3, 0.2, 0.24, c, 0.42 + i * 0.35, 2.08, BACK + 0.22, 0.03));
    let turn = 0;
    let now = 0;
    return {
      act(v) {
        shirt.color.set(v);
        turn = now;
      },
      update(_, age) {
        now = age;
        const t = Math.max(0, age - turn);
        rail.rotation.z = settle(t, 4) * 0.12;
        rail.rotation.y = settle(t, 3) * 0.5;
      },
    };
  },
};

const arnaLuxe: ShopDef = {
  id: "arna-luxe",
  side: 1,
  z: -33.2,
  w: 3.8,
  look: {
    ...night, body: "#5a1f1a", pillar: "#3b1a10", foot: "#c98a3c", beam: "#c98a3c", signFrame: "#c98a3c", up: "#e2b58a", upTrim: "#5a1f1a",
    blinds: "#5a1f1a", shutter: "#8b4a22", bar: "#c98a3c", floor: "#6a3b22", walls: "#8a3a2a", sides: "#6f2c22",
  },
  light: { color: "#ffe0b4", power: 34, at: [0.3, 2.8, -0.4], aim: [0, 1.1, -1.7], angle: 1, back: 2.2 },
  build({ room, group }) {
    room.add(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 40), "#c98a3c", 0, 0.17, -1.45);
    const stand = new THREE.Group();
    const b = new Batch();
    const hide = "#4d2510";
    const fur = "#f0dcb8";
    b.rod([0, -0.9, 0], [0, 0, 0], 0.03, "#c98a3c").add(new THREE.CylinderGeometry(0.22, 0.26, 0.04, 28), "#c98a3c", 0, -0.94, 0);
    b.add(garment(0.66), hide);
    b.add(new THREE.SphereGeometry(0.06, 14, 10), "#c98a3c", 0, 0.62, 0);
    b.box(0.16, 0.86, 0.05, fur, 0, 0.0, 0.125, 0.02).box(0.02, 0.86, 0.06, "#c8a45a", 0, 0, 0.14);
    const lapel = (s: number) => {
      const shape = new THREE.Shape([[0, 0.5], [s * 0.17, 0.56], [s * 0.34, 0.34], [s * 0.2, 0.3], [s * 0.05, 0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
      b.add(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), fur, 0, 0, 0.115);
    };
    lapel(1);
    lapel(-1);
    const collar = new THREE.TorusGeometry(0.16, 0.055, 10, 24, Math.PI);
    b.add(collar, fur, 0, 0.47, -0.02, -0.3);
    for (const s of [-1, 1]) {
      b.box(0.17, 0.02, 0.04, "#c8a45a", s * 0.22, -0.18, 0.125);
      b.box(0.2, 0.08, 0.24, fur, s * 0.585, -0.4, 0, 0.03);
    }
    b.box(0.74, 0.09, 0.25, fur, 0, -0.5, 0, 0.04);
    stand.add(b.mesh({ roughness: 0.5 }));
    stand.position.set(0, 1.42, -1.45);
    stand.scale.setScalar(1.22);
    group.add(stand);
    room.rod([-1.4, 2.3, -2.5], [1.4, 2.3, -2.5], 0.02, "#c98a3c");
    ["#3d2216", "#8b4a22", "#26201f", "#a8652f", "#5a2a18"].forEach((c, i) => {
      const g = garment(0.6);
      g.rotateY(1.15);
      g.scale(0.85, 0.95, 0.85);
      room.add(g, c, -1.2 + i * 0.6, 1.66, -2.5);
    });
    return {
      update(_, age) {
        stand.rotation.y = 0.1 + (1 - ease(age / 1.6)) * -0.9;
      },
    };
  },
};

const malane: ShopDef = {
  id: "malane-lighting",
  side: -1,
  z: -37,
  w: 3.8,
  look: {
    ...night, body: "#241c18", pillar: "#7a4a26", foot: "#e8c58a", beam: "#e8c58a", signFrame: "#e8c58a", up: "#c9b08c", upTrim: "#241c18",
    blinds: "#4a3426", shutter: "#4a3426", bar: "#e8c58a", floor: "#4b3323", walls: "#6b4125", sides: "#54331e",
  },
  light: { color: "#ffe6b0", power: 20, at: [0, 1.95, -1.4], aim: [0, 0, -1.4], angle: 1.35, back: 3.2 },
  build({ room, group, tex }) {
    for (let i = 0; i < 17; i++) room.box(0.11, 2.8, 0.05, i % 2 ? "#8a5730" : "#77482a", -1.5 + i * 0.19, 1.5, BACK + 0.08);
    room.add(new THREE.CylinderGeometry(0.95, 0.95, 0.03, 40), "#caa877", 0, 0.115, -1.5);
    room.box(0.75, 0.14, 0.62, "#c98a52", 0.85, 0.5, -1.95, 0.05).box(0.75, 0.6, 0.12, "#c98a52", 0.85, 0.78, -2.25, 0.05);
    for (const [x, z] of [[0.55, -1.7], [1.15, -1.7], [0.55, -2.2], [1.15, -2.2]]) room.rod([x, 0.1, z], [x, 0.45, z], 0.02, C.dark);
    room.add(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 28), "#2a1d16", -0.95, 0.62, -1.8).rod([-0.95, 0.1, -1.8], [-0.95, 0.6, -1.8], 0.03, "#2a1d16");
    room.add(lathe([[0.001, 0], [0.09, 0], [0.11, 0.1], [0.05, 0.22], [0.06, 0.26]], 20), "#0f6a63", -0.95, 0.64, -1.8);
    const hang = new THREE.Group();
    const moonTex = tex("art-moon");
    const moon = new THREE.MeshBasicMaterial({ map: moonTex });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), moon);
    ball.position.y = -1.18;
    ball.rotation.y = 0.6;
    const c = new Batch();
    c.rod([0, 0, 0], [0, -0.58, 0], 0.013, C.dark).add(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 18), "#e8c58a", 0, -0.55, 0);
    hang.add(ball, c.mesh());
    hang.position.set(0, 2.92, -1.4);
    group.add(hang);
    return {
      update(lit, age) {
        mixed(moon.color, "#5b5346", "#ffe6b4", lit);
        hang.rotation.z = settle(age, 2.6) * 0.14;
      },
    };
  },
};

const nothingButLeds: ShopDef = {
  id: "nothing-but-leds",
  side: 1,
  z: -40.6,
  w: 3.4,
  look: {
    ...night, body: "#1d5fd0", pillar: "#ffffff", foot: "#16953f", beam: "#ffffff", signFrame: "#ffffff", up: "#cfe0f7", upTrim: "#1d5fd0",
    blinds: "#16953f", shutter: "#1d5fd0", bar: "#ffffff", floor: "#aeb9c6", walls: "#e8eef5", sides: "#d3dde9",
  },
  light: { color: "#eef6ff", power: 30, at: [0, 2.7, -1], aim: [0, 0.6, -1.9], angle: 1.2, back: 3, spill: "#dcebff" },
  build({ room, group }) {
    const mats: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < 6; i++) {
      const x = -1.05 + i * 0.42;
      const m = new THREE.MeshBasicMaterial();
      mats.push(m);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 16), m);
      tube.position.set(x, 1.72, BACK + 0.2);
      group.add(tube);
      for (const y of [0.93, 2.51]) room.add(new THREE.CylinderGeometry(0.052, 0.052, 0.09, 16), C.steel, x, y, BACK + 0.2);
    }
    room.box(2.7, 0.08, 0.1, "#1d5fd0", 0, 2.6, BACK + 0.14).box(2.7, 0.08, 0.1, "#1d5fd0", 0, 0.84, BACK + 0.14);
    room.box(2.2, 0.62, 0.5, "#16953f", 0, 0.41, -1.75, 0.03).box(2.3, 0.06, 0.6, "#ffffff", 0, 0.75, -1.75, 0.02);
    for (let i = 0; i < 4; i++) room.box(0.3, 0.2, 0.3, i % 2 ? "#ffffff" : "#1d5fd0", -0.75 + i * 0.5, 0.88, -1.75, 0.02);
    return {
      update(lit, age) {
        mats.forEach((m, i) => mixed(m.color, "#8f99a3", "#ffffff", lit * (age > i * 0.14 ? 1 : 0)));
      },
    };
  },
};

const altpick: ShopDef = {
  id: "altpick",
  side: -1,
  z: -43.2,
  w: 3,
  look: {
    ...night, body: "#a83420", pillar: "#ffd98c", foot: "#6f1a0c", beam: "#ffd98c", signFrame: "#ffd98c", up: "#f0cf8c", upTrim: "#a83420",
    blinds: C.teal, shutter: "#c9a14e", bar: "#a83420", floor: "#8a5a34", walls: "#e6c990", sides: "#d2b076",
  },
  light: { color: "#ffe3b0", power: 24, at: [0, 2.6, -0.8], aim: [0, 1, -2], angle: 1.15, back: 2 },
  build({ room, group }) {
    room.box(2.1, 0.9, 0.5, "#a83420", 0, 0.55, -1.1, 0.03).box(2.2, 0.07, 0.62, C.wood, 0, 1.03, -1.1, 0.02);
    room.box(0.42, 0.24, 0.3, C.teal, -0.55, 1.18, -1.1, 0.04);
    const disc = new THREE.CylinderGeometry(0.11, 0.11, 0.03, 24);
    disc.rotateZ(Math.PI / 2);
    room.add(disc, "#dfe6e8", -0.28, 1.24, -1.1);
    room.box(1.9, 1.15, 0.06, "#7a4a26", 0, 1.95, BACK + 0.1, 0.02);
    const keys = new THREE.Group();
    const swing: THREE.Mesh[] = [];
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6; i++) {
        const k = new Batch();
        const c = ["#e8c04a", "#dfe6e8", "#d98f4a"][(i + r) % 3];
        k.add(new THREE.TorusGeometry(0.055, 0.018, 8, 20), c, 0, -0.06, 0).box(0.024, 0.22, 0.018, c, 0, -0.21, 0);
        k.box(0.05, 0.022, 0.018, c, 0.03, -0.27, 0).box(0.04, 0.022, 0.018, c, 0.028, -0.31, 0);
        const m = k.mesh({ roughness: 0.35 });
        m.position.set(-0.72 + i * 0.29, 2.42 - r * 0.52, BACK + 0.17);
        swing.push(m);
        keys.add(m);
      }
    group.add(keys);
    return {
      update(_, age) {
        swing.forEach((m, i) => (m.rotation.z = settle(Math.max(0, age - i * 0.06), 6) * 0.5));
      },
    };
  },
};

export const SHOPS = [ostra, offcut, confession, fiveSeconds, beyondLed, beyondSolar, swatchix, arnaLuxe, malane, nothingButLeds, altpick];
