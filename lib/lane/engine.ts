import * as THREE from "three";
import { buildLane, GATE, LANE, pause, STALL_Z, type Lane, type Layout, type Shop } from "./scene";
import { OPEN_AT } from "./steps";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

// Scroll positions, in screen heights
const WALK_FROM = 0.55;

interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  tan: number;
  offX: number;
  offY: number;
}

interface Stop {
  el: HTMLElement;
  shop?: Shop;
  pose: Pose;
  arrive: number;
  leave: number;
}

export class LaneEngine {
  private renderer: THREE.WebGLRenderer;
  private camera = new THREE.PerspectiveCamera(40, 1, 0.1, 240);
  private textures = new Map<string, THREE.Texture>();
  private loading: Promise<void>[] = [];
  private stops: Stop[] = [];
  private lane!: Lane;
  private layout!: Layout;
  private w = 1;
  private h = 1;
  private unit = 1;
  private s = 0;
  private stall = 0;
  private raf = 0;
  private last = 0;
  private slow: number[] = [];
  private dead = false;
  private watch: ResizeObserver;

  constructor(
    private stage: HTMLElement,
    private grip: HTMLElement,
    private onGiveUp: () => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: process.env.NODE_ENV === "production",
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.localClippingEnabled = true;
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.addEventListener("webglcontextlost", this.giveUp);
    this.watch = new ResizeObserver(() => this.resize());
  }

  async start() {
    this.measure();
    await this.build();
    if (this.dead) return;
    this.s = this.scroll();
    this.lane.gate.set(this.gateTarget());
    this.settle();
    await pause();
    await this.renderer.compileAsync(this.lane.scene, this.camera);
    if (this.dead) return;
    await this.upload();
    if (this.dead) return;
    await this.warm();
    if (this.dead) return;
    this.settle();
    this.draw(true);
    this.stage.prepend(this.renderer.domElement);
    this.watch.observe(this.stage);
    this.watch.observe(document.body);
    window.addEventListener("scroll", this.wake, { passive: true });
    this.wake();
    this.live = true;
    void this.furnish();
  }

  // Sends loaded pictures to the graphics chip one at a time
  private async upload() {
    if (this.sending) return;
    this.sending = true;
    while (this.fresh.length) {
      await pause();
      if (this.dead) return;
      const t = this.fresh.shift()!;
      t.needsUpdate = true;
      this.renderer.initTexture(t);
    }
    this.sending = false;
    if (this.live) this.wake();
  }

  // Fits out the shops one by one while nothing else is happening
  private async furnish() {
    const lane = this.lane;
    for (const shop of lane.shops) {
      await new Promise<void>((r) => ("requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 60)));
      if (this.dead || lane !== this.lane) return;
      shop.furnish();
      await new Promise((r) => setTimeout(r, 50));
    }
    if (this.dead || lane !== this.lane) return;
    await this.renderer.compileAsync(lane.scene, this.camera);
    if (!this.dead) this.wake();
  }

  // Draws the meshes a few at a time so the first full frame is cheap
  private async warm() {
    const meshes: THREE.Object3D[] = [];
    this.lane.scene.traverse((o) => ("material" in o && o.visible ? meshes.push(o) : 0));
    meshes.forEach((m) => (m.visible = false));
    for (let i = 0; i < meshes.length; i += 4) {
      meshes.slice(i, i + 4).forEach((m) => (m.visible = true));
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.render(this.lane.scene, this.camera);
      await pause();
      if (this.dead) return;
    }
  }

  act(id: string, value: string) {
    const shop = this.lane.shops.find((k) => k.def.id === id);
    if (!shop) return true;
    shop.furnish();
    shop.inside?.act?.(value);
    if (id === "ostra") shop.on = !shop.on;
    if (shop.lit < 0.5 || shop.age > 0) shop.age = Math.max(shop.age, 0.01);
    this.kick = performance.now() + 4000;
    this.wake();
    return shop.on;
  }

  private kick = 0;
  private fresh: THREE.Texture[] = [];
  private sending = false;
  private live = false;

  jump(s: number) {
    this.s = s;
    this.lane.gate.set(clamp(s / OPEN_AT));
    this.settle();
    this.draw(true);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.watch.disconnect();
    window.removeEventListener("scroll", this.wake);
    this.renderer.domElement.remove();
    this.lane?.dispose();
    this.textures.forEach((t) => t.dispose());
    this.renderer.dispose();
  }

  private giveUp = () => {
    if (this.dead) return;
    this.destroy();
    this.onGiveUp();
  };

  private scroll = () => window.scrollY / this.unit;
  private gateTarget = () => clamp(this.scroll() / OPEN_AT);

  // Where the walker is: at a stop, or part of the way to the next one
  private spot() {
    const { stops, s } = this;
    let i = 0;
    while (i < stops.length - 1 && s >= stops[i + 1].arrive) i++;
    const from = i === 0 && s < stops[0].arrive ? -1 : i;
    if (from < 0) return { from, t: clamp((s - WALK_FROM) / (stops[0].arrive - WALK_FROM)) };
    const next = stops[i + 1];
    if (!next || s <= stops[i].leave) return { from, t: 0 };
    return { from, t: clamp((s - stops[i].leave) / (next.arrive - stops[i].leave)) };
  }

  private shouldOpen(i: number, was: boolean) {
    const { from, t } = this.spot();
    return from >= i || (from === i - 1 && t > (was ? 0.55 : 0.68));
  }

  // Which shop the shared lights belong to
  private lead(): Shop {
    const { from, t } = this.spot();
    const i = Math.max(0, t > 0.6 ? from + 1 : from);
    return this.stops[i]?.shop ?? this.lane.stall;
  }

  private settle() {
    this.stops.forEach(({ shop }, i) => {
      if (!shop) return;
      shop.open = this.shouldOpen(i, false);
      if (shop.open) shop.furnish();
      shop.shutter.set(shop.open ? 1 : 0);
      shop.lit = shop.open && shop.on ? 1 : 0;
      shop.age = shop.open ? 20 : 0;
    });
    this.apply();
    this.lane.shine(this.lead(), 10);
    this.lane.shops.forEach((k) => k.paint());
    this.stall = this.stallTarget();
    this.lane.setStall(this.stall);
  }

  private stallTarget() {
    const { from, t } = this.spot();
    return from >= this.lane.shops.length || (from === this.lane.shops.length - 1 && t > 0.5) ? 1 : 0;
  }

  private measure() {
    this.w = this.stage.clientWidth;
    this.h = this.stage.clientHeight;
    this.unit = document.documentElement.clientHeight || this.h;
    const cap = this.w < 700 ? 2 : 1.75;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap));
    this.renderer.setSize(this.w, this.h);
  }

  private texture = (name: string) => {
    const known = this.textures.get(name);
    if (known) return known;
    const t = new THREE.Texture();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    this.textures.set(name, t);
    const img = new Image();
    img.src = `/lane/${name}.webp`;
    this.loading.push(
      img.decode().then(
        () => {
          t.image = img;
          this.fresh.push(t);
          if (this.live) void this.upload();
        },
        () => {},
      ),
    );
    return t;
  };

  private async build() {
    this.layout = this.w / this.h < 1.15 ? "tall" : "wide";
    ["shutter-" + this.layout, "fascia-" + this.layout].forEach(this.texture);
    await Promise.all(this.loading);
    const old = this.lane;
    this.lane = await buildLane(this.layout, this.texture);
    old?.dispose();
    await pause();
    this.lane.shops[0].furnish();
    this.chart();
  }

  // Reads the section positions from the page
  private chart() {
    this.stops = [...document.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
      const box = el.getBoundingClientRect();
      const top = (box.top + window.scrollY) / this.unit;
      const shop = this.lane.shops.find((k) => k.def.id === el.id);
      return { el, shop, pose: this.pose(el.id, shop), arrive: top - 1, leave: top + box.height / this.unit - 0.75 };
    });
  }

  private pose(id: string, shop?: Shop): Pose {
    const tall = this.layout === "tall";
    const aspect = this.w / this.h;
    const board = tall ? 0 : id === "about" ? Math.min(this.w * 0.62, 860) + 48 : Math.min(this.w * 0.46, 540);
    const free = tall ? 1 : (this.w - board) / this.w;
    if (!shop) {
      const about = id === "about";
      const z = STALL_Z + (about ? 9.5 : tall ? 6.2 : 5.6);
      const fit = Math.max((about ? 6 : 4.4) / (free * aspect), 4.3 / (tall ? 0.5 : 1)) / 2;
      return { x: 0, y: 1.65, z, yaw: 0, pitch: 0.02, tan: clamp(fit / (z - STALL_Z), 0.2, 1), offX: board / 2, offY: tall ? this.h * 0.2 : 0 };
    }
    const { side, z, w } = shop.def;
    const from = new THREE.Vector3(-side * (tall ? 2.75 : 2.7), tall ? 1.65 : 1.62, z + (tall ? 0.3 : 1.9));
    const to = new THREE.Vector3(side * LANE, tall ? 1.95 : 1.92, z - (tall ? 0 : 0.15));
    const d = to.clone().sub(from);
    const flat = Math.hypot(d.x, d.z);
    // Keeps the sign clear of the buttons on small screens
    const room = tall ? 0.56 - 58 / this.h : this.h < 520 ? 1 - 124 / this.h : 1;
    const fit = Math.max((w + (tall ? 0.1 : 0.8)) / (free * aspect), 4.5 / room) / 2;
    return {
      x: from.x,
      y: from.y,
      z: from.z,
      yaw: Math.atan2(-d.x, -d.z),
      pitch: Math.atan2(d.y, flat),
      tan: clamp(fit / flat, 0.2, 1),
      offX: board / 2,
      offY: tall ? this.h * 0.22 - 29 : 0,
    };
  }

  private async resize() {
    const same = this.stage.clientWidth === this.w && this.stage.clientHeight === this.h;
    if (!same) {
      this.measure();
      const next = this.w / this.h < 1.15 ? "tall" : "wide";
      if (next !== this.layout) {
        const y = this.lane.gate.y;
        const on = this.lane.shops.map((k) => k.on);
        await this.build();
        if (this.dead) return;
        this.lane.shops.forEach((k, i) => (k.on = on[i]));
        this.lane.gate.set(y);
        this.settle();
        void this.furnish();
      }
    }
    this.chart();
    if (!same) {
      this.apply();
      this.draw(true);
    }
    this.wake();
  }

  private wake = () => {
    if (this.raf || this.dead || !this.stops.length) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.raf = 0;
    const gap = now - this.last;
    const dt = Math.min(gap / 1000, 0.05);
    this.last = now;
    this.judge(gap);
    if (this.dead) return;

    const target = this.scroll();
    this.s += (target - this.s) * (1 - Math.exp(-dt * 7));
    let busy = Math.abs(target - this.s) > 0.0005;
    if (!busy) this.s = target;

    const gateMoves = this.lane.gate.step(dt, this.gateTarget());
    let moving = false;
    this.stops.forEach(({ shop }, i) => {
      if (!shop) return;
      shop.open = this.shouldOpen(i, shop.open);
      if (shop.open) shop.furnish();
      let touched = false;
      if (shop.open || shop.shutter.y > 0) touched = shop.shutter.step(dt, shop.open ? 1 : 0);
      if (touched) moving = true;
      const glow = shop.on && shop.shutter.y > 0.7 ? 1 : 0;
      if (shop.lit !== glow) {
        shop.lit += (glow - shop.lit) * (1 - Math.exp(-dt * (glow ? 5 : 14)));
        if (Math.abs(glow - shop.lit) < 0.002) shop.lit = glow;
        touched = true;
      }
      if (shop.shutter.y > 0.7) {
        if (shop.age < 6 || now < this.kick) touched = true;
        shop.age += dt;
      } else shop.age = 0;
      if (touched) {
        shop.paint();
        busy = true;
      }
    });
    const stall = this.stallTarget();
    if (stall !== this.stall) {
      this.stall += (stall - this.stall) * (1 - Math.exp(-dt * 4));
      if (Math.abs(stall - this.stall) < 0.003) this.stall = stall;
      busy = true;
    }

    this.apply();
    if (this.lane.shine(this.lead(), dt)) busy = true;
    // The sun is gone after the first shop, so its shadows are too
    this.draw(gateMoves || (moving && this.s < 3));
    if (busy || gateMoves) this.raf = requestAnimationFrame(this.tick);
  };

  // Drop to the still pictures on a device that cannot keep up
  private judge(gap: number) {
    if (gap < 4 || gap > 900) return;
    this.slow.push(gap);
    if (this.slow.length < 45) return;
    const mid = [...this.slow].sort((a, b) => a - b)[22];
    this.slow = [];
    if (mid < 34) return;
    if (this.renderer.getPixelRatio() > 1) {
      this.renderer.setPixelRatio(1);
    } else if (mid > 70 && process.env.NODE_ENV === "production") this.giveUp();
  }

  private apply() {
    const { from, t } = this.spot();
    if (from < 0) this.approach(t);
    else {
      const a = this.stops[from].pose;
      const b = this.stops[from + 1]?.pose ?? a;
      const k = smooth(t);
      const mix = (p: keyof Pose) => a[p] + (b[p] - a[p]) * k;
      this.camera.position.set(mix("x"), mix("y"), mix("z"));
      this.camera.rotation.set(mix("pitch"), mix("yaw"), 0, "YXZ");
      this.lens(mix("tan"), mix("offX"), mix("offY"));
    }
    this.lane.sky.position.set(this.camera.position.x, 0, this.camera.position.z);
    const first = this.stops[0].arrive;
    this.lane.setDusk(smooth(clamp((this.s - 0.7) / 1.5)), clamp((this.s - first - 1) / 14));
    this.lane.setStall(this.stall);
  }

  // From the closed shutter to the first shop
  private approach(w: number) {
    const G = GATE[this.layout];
    const tall = this.layout === "tall";
    const end = this.stops[0].pose;
    const last = new THREE.Vector3(end.x, end.y, end.z);
    this.camera.position.copy(
      new THREE.CatmullRomCurve3(
        tall
          ? [new THREE.Vector3(0, G.eye, 9), new THREE.Vector3(0, 1.75, 3.6), new THREE.Vector3(0.5, 1.65, -1.6), last]
          : [new THREE.Vector3(0, G.eye, 9), new THREE.Vector3(0.2, 1.65, 4.2), new THREE.Vector3(1.2, 1.65, 0.2), last],
      ).getPoint(smooth(w)),
    );
    const ahead = new THREE.Vector3(0, G.look, 0).lerp(new THREE.Vector3(0, 1.75, -12), clamp(w * 2.2));
    const { side, z } = this.lane.shops[0].def;
    const shop = new THREE.Vector3(side * LANE, tall ? 1.95 : 1.92, z - (tall ? 0 : 0.15));
    this.camera.lookAt(ahead.lerp(shop, smooth(clamp((w - 0.3) / 0.7))));

    // Cropped like the still picture at first, then leaves room for the board
    const tan0 = Math.min(G.refH, (G.refW * this.h) / this.w) / 2 / 9;
    const k = smooth(clamp((w - 0.25) / 0.75));
    const cut = Math.max(0, (this.w * G.refH) / G.refW - this.h) / 2;
    const low = this.h < (tall ? 700 : 520) ? cut : 0;
    this.lens(tan0 + (end.tan - tan0) * k, end.offX * k, low + (end.offY - low) * k);
  }

  private lens(tan: number, offX: number, offY: number) {
    this.camera.aspect = this.w / this.h;
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tan));
    this.camera.setViewOffset(this.w, this.h, offX, offY, this.w, this.h);
    this.camera.updateMatrixWorld();
  }

  private project(y: number) {
    const v = new THREE.Vector3(0, y, 0.16).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }

  private draw(shadows: boolean) {
    if (shadows) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.lane.scene, this.camera);
    const g = this.lane.gate.y;
    const p = this.project(0.17 + g * this.lane.gate.travel);
    this.grip.style.transform = `translate(${p.x}px, ${p.y}px)`;
    this.grip.dataset.pull = String(Math.round(this.project(0).y - this.project(this.lane.gate.travel).y));
    this.grip.hidden = g > 0.92 || this.s > 1;
  }
}
