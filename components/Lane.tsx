"use client";

import { useEffect, useRef } from "react";
import type { LaneEngine } from "@/lib/lane/engine";
import { OPEN_AT } from "@/lib/lane/steps";

export function Lane() {
  const stage = useRef<HTMLDivElement>(null);
  const grip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let engine: LaneEngine | undefined;
    let gone = false;

    const mark = () => root.classList.toggle("walking", window.scrollY > window.innerHeight * 0.6);
    mark();
    window.addEventListener("scroll", mark, { passive: true });

    // Changes how the page looks and keeps the reader at the same place
    const swap = (change: () => void) => {
      const parts = [...document.querySelectorAll<HTMLElement>("[data-stop]")];
      const here = parts.findLast((k) => k.getBoundingClientRect().top < window.innerHeight * 0.6);
      change();
      if (here) here.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ top: 0, behavior: "instant" });
    };
    const stills = () => swap(() => root.classList.remove("lane", "ready"));
    const stop = () => {
      engine?.destroy();
      engine = undefined;
      stills();
    };

    const begin = async () => {
      if (gone || engine || !root.classList.contains("lane")) return;
      try {
        const { LaneEngine } = await import("@/lib/lane/engine");
        if (gone) return;
        if (engine || !root.classList.contains("lane")) return;
        const mine = (engine = new LaneEngine(stage.current!, grip.current!, () => {
          engine = undefined;
          stills();
        }));
        if (process.env.NODE_ENV !== "production") Object.assign(window, { lane: engine });
        await mine.start();
        if (!gone && engine === mine && root.classList.contains("lane")) root.classList.add("ready");
      } catch {
        if (!gone) stop();
      }
    };
    const idle = () => {
      if ("requestIdleCallback" in window) requestIdleCallback(begin, { timeout: 1500 });
      else setTimeout(begin, 200);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onCalm = () => calm.matches && stop();
    calm.addEventListener("change", onCalm);

    const onClick = (e: MouseEvent) => {
      const at = e.target as HTMLElement;
      if (at.closest("[data-switch]")) {
        const list = !root.classList.contains("list");
        localStorage.setItem("view", list ? "list" : "lane");
        if (list) {
          engine?.destroy();
          engine = undefined;
          swap(() => {
            root.classList.remove("lane", "ready");
            root.classList.add("list");
          });
        } else {
          swap(() => {
            root.classList.remove("list");
            root.classList.toggle("lane", (window as unknown as { can3d: () => boolean }).can3d());
          });
          void begin();
        }
        return;
      }
      const b = at.closest<HTMLElement>("[data-shop]");
      if (!b || !engine) return;
      const on = engine.act(b.dataset.shop!, b.dataset.value ?? "");
      if ("lamp" in b.dataset) b.textContent = on ? "Turn the lamp off" : "Turn the lamp on";
      else b.parentElement!.querySelectorAll("button").forEach((k) => k.setAttribute("aria-pressed", String(k === b)));
    };
    document.addEventListener("click", onClick);

    return () => {
      gone = true;
      engine?.destroy();
      root.classList.remove("ready");
      window.removeEventListener("scroll", mark);
      window.removeEventListener("load", idle);
      calm.removeEventListener("change", onCalm);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    const el = grip.current!;
    const vh = () => document.documentElement.clientHeight;
    const open = () => window.scrollTo({ top: vh() * 1.02, behavior: "smooth" });
    let from: { y: number; scroll: number; pull: number; time: number } | null = null;
    let moved = false;

    const down = (e: PointerEvent) => {
      if (e.button) return;
      el.setPointerCapture(e.pointerId);
      moved = false;
      from = { y: e.clientY, scroll: window.scrollY, pull: Number(el.dataset.pull) || vh() * 0.6, time: e.timeStamp };
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const up = from.y - e.clientY;
      if (Math.abs(up) > 5) moved = true;
      if (!moved) return;
      const top = from.scroll + (up / from.pull) * OPEN_AT * vh();
      window.scrollTo({ top: Math.min(OPEN_AT * vh(), Math.max(0, top)), behavior: "instant" });
    };
    const drop = (e: PointerEvent) => {
      if (!from) return;
      const flick = (from.y - e.clientY) / Math.max(1, e.timeStamp - from.time) > 0.5;
      from = null;
      if (!moved) return;
      if (flick || window.scrollY > vh() * OPEN_AT * 0.3) open();
      else window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const click = () => {
      if (!moved) open();
      moved = false;
    };
    const on: [string, EventListener][] = [
      ["pointerdown", down as EventListener],
      ["pointermove", move as EventListener],
      ["pointerup", drop as EventListener],
      ["pointercancel", drop as EventListener],
      ["click", click],
    ];
    on.forEach(([n, f]) => el.addEventListener(n, f));
    return () => on.forEach(([n, f]) => el.removeEventListener(n, f));
  }, []);

  return (
    <div className="stage" ref={stage}>
      <button className="grip" ref={grip} type="button" aria-label="Pull the shutter up" />
    </div>
  );
}
