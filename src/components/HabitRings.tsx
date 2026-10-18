"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import styles from "./HabitRings.module.css";

const DAYS = 66;
const DAY = 0.2;
const T0 = 0.5;
const HOLD = 17.4;
const LOOP = 19;
const TAU = Math.PI * 2;
const LABELS = [
  { d: 1, ang: 0.9, a: "Day 1", b: "you start small" },
  { d: 7, ang: 0.35, a: "Day 7", b: "first full week" },
  { d: 21, ang: -0.2, a: "Day 21", b: "it gets lighter" },
  { d: 66, ang: -0.75, a: "Day 66", b: "it is just what you do" },
];

export default function HabitRings() {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLElement>(null);
  const capARef = useRef<HTMLElement>(null);
  const capBRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const cv = canvasRef.current;
    const num = numRef.current;
    const capA = capARef.current;
    const capB = capBRef.current;
    const ctx = cv?.getContext("2d");
    if (!root || !cv || !num || !capA || !capB || !ctx) return;

    const panel: HTMLElement = root;
    const canvas: HTMLCanvasElement = cv;
    const context: CanvasRenderingContext2D = ctx;
    const dayCount: HTMLElement = num;
    const labelA: HTMLElement = capA;
    const labelB: HTMLElement = capB;

    const cs = getComputedStyle(panel);
    let W = 0;
    let H = 0;
    let R = 1;
    let fit = 80;
    let inset = 72;
    let cx = 0;
    let cy = 0;
    let loopId = -1;
    let shown = 0;
    let shownLabel = "";
    let visible = true;
    const miss: boolean[] = [];
    const frac: number[] = [];
    let ph = [0, 0, 0];
    let theme = {
      ring: [107, 106, 101],
      acc: [232, 80, 26],
      glow: [243, 228, 220],
      ink: [26, 26, 26],
      muted: [107, 106, 101],
    };

    const clamp = (k: number) => Math.min(1, Math.max(0, k));
    const eo = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
    const rgb = (name: string) => {
      const h = cs.getPropertyValue(name).trim();
      return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    };
    const color = (channels: number[], alpha: number) => `rgba(${channels.join(",")},${alpha})`;
    const readTheme = () => {
      theme = {
        ring: rgb("--hb-ring"),
        acc: rgb("--hb-accent"),
        glow: rgb("--hb-glow"),
        ink: rgb("--hb-ink"),
        muted: rgb("--hb-muted"),
      };
    };

    function build(id: number) {
      let s = (id * 7919 + 13) % 2147483647;
      const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
      ph = [rand() * TAU, rand() * TAU, rand() * TAU];
      const width: number[] = [];
      let total = 0;
      for (let i = 1; i <= DAYS; i++) {
        miss[i] = i > 2 && i % 7 !== 0 && i !== 21 && rand() < 0.11;
        width[i] = miss[i] ? 0.45 : 1 + rand() * 0.5;
        total += width[i];
      }
      let cum = 0;
      for (let i = 1; i <= DAYS; i++) {
        cum += width[i];
        frac[i] = cum / total;
      }
    }

    const rad = (i: number, angle: number) => {
      const wobble =
        0.5 * Math.sin(3 * angle + ph[0] + i * 0.04) +
        0.3 * Math.sin(5 * angle + ph[1] + i * 0.03) +
        0.2 * Math.sin(2 * angle + ph[2] + i * 0.05);
      const portion = Number.isFinite(frac[i]) ? frac[i] : 1;
      const base = R * (0.06 + 0.94 * portion) * (1 + 0.028 * wobble);
      return Math.max(10, Math.min(R, base));
    };

    function trace(i: number, sweep: number) {
      context.beginPath();
      const steps = Math.max(2, Math.ceil(100 * sweep));
      let x = cx;
      let y = cy;
      for (let s = 0; s <= steps; s++) {
        const angle = -Math.PI / 2 + TAU * sweep * (s / steps);
        const radius = rad(i, angle);
        x = cx + radius * Math.cos(angle);
        y = cy + radius * Math.sin(angle);
        if (s) context.lineTo(x, y);
        else context.moveTo(x, y);
      }
      return [x, y];
    }

    function style(i: number, alpha: number) {
      if (i % 7 === 0) {
        context.strokeStyle = color(theme.acc, 0.95 * alpha);
        context.lineWidth = 2.2;
      } else if (miss[i]) {
        context.strokeStyle = color(theme.ring, 0.22 * alpha);
        context.lineWidth = 1.25;
      } else {
        context.strokeStyle = color(theme.ring, 0.7 * alpha);
        context.lineWidth = 1.45;
      }
    }

    function frame(t: number) {
      const id = Math.floor(t / LOOP);
      if (id !== loopId) {
        build(id);
        loopId = id;
      }
      t %= LOOP;
      context.clearRect(0, 0, W, H);
      const cur = clamp((t - T0) / DAY / DAYS) * DAYS;
      const full = Math.floor(cur);
      const fade = 1 - eo((t - HOLD) / 1.2);
      const day = Math.max(1, Math.min(DAYS, Math.ceil(cur)));
      const outer = Math.max(1, Math.min(DAYS, Math.ceil(cur) || 1));
      const portion = Number.isFinite(frac[outer]) ? frac[outer] : 1;
      const target = fit * (0.72 + 0.28 * portion);
      R = Math.max(12, target / (0.06 + 0.94 * portion));
      const outerR = rad(outer, 0);
      cx = inset + outerR;
      cy = H / 2;
      if (day !== shown) {
        shown = day;
        dayCount.textContent = String(day);
      }

      const edge = outerR;
      const radius = Math.max(12, edge * 1.15);
      if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(radius) || R < 8) return;
      const glow = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
      glow.addColorStop(0, color(theme.glow, 0.85 * fade));
      glow.addColorStop(1, color(theme.glow, 0));
      context.fillStyle = glow;
      context.fillRect(0, 0, W, H);

      context.lineCap = "round";
      for (let i = 1; i <= full; i++) {
        style(i, fade);
        trace(i, 1);
        context.stroke();
      }

      if (cur < DAYS && cur > full) {
        const i = full + 1;
        style(i, fade);
        const point = trace(i, cur - full);
        context.stroke();
        context.save();
        context.shadowColor = color(theme.acc, 0.8);
        context.shadowBlur = 14;
        context.fillStyle = color(theme.acc, fade);
        context.beginPath();
        context.arc(point[0], point[1], 3.4, 0, TAU);
        context.fill();
        context.restore();
      }

      context.fillStyle = color(theme.acc, fade);
      context.beginPath();
      context.arc(cx, cy, 3.6 + 0.8 * Math.sin(t * 4) * (cur < 3 ? 1 : 0), 0, TAU);
      context.fill();

      const latest = [...LABELS].reverse().find((label) => cur >= label.d);
      if (latest && latest.a !== shownLabel) {
        shownLabel = latest.a;
        labelA.textContent = latest.a;
        labelB.textContent = latest.b;
      }
      labelA.style.opacity = String(fade);
      labelB.style.opacity = String(fade);
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (W < 2 || H < 2) return;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      inset = parseFloat(getComputedStyle(panel).getPropertyValue("--hb-inset")) || 72;
      fit = Math.max(72, Math.min((H - 8) / 2, (W - inset - 12) / 2));
      R = fit;
      cx = inset + fit * 0.72;
      cy = H / 2;
      if (reduce) frame(HOLD - 0.4);
    }

    readTheme();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    observer.observe(panel);
    resize();

    let stop = false;
    let frameId = 0;
    let view: IntersectionObserver | null = null;
    if (!reduce) {
      view = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      });
      view.observe(canvas);
      const start = performance.now();
      const loop = (now: number) => {
        if (stop) return;
        if (visible && !document.hidden && W > 2) frame((now - start) / 1000);
        frameId = requestAnimationFrame(loop);
      };
      frameId = requestAnimationFrame(loop);
    }

    return () => {
      stop = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      view?.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const aside = root?.parentElement;
    const left = aside?.previousElementSibling;
    const heading = left?.querySelector("h1");
    const column = heading?.parentElement;
    if (!root || !aside || !heading || !column) return;

    const align = () => {
      const panel = root.getBoundingClientRect();
      const title = heading.getBoundingClientRect();
      const col = column.getBoundingClientRect();
      const split = aside.getBoundingClientRect().left;
      const gap = Math.round(split - col.right);
      const padLeft = Math.max(40, Math.min(220, gap));
      root.style.paddingTop = `${Math.max(0, Math.round(title.top - panel.top))}px`;
      root.style.paddingBottom = `${Math.max(12, Math.round(panel.bottom - col.bottom))}px`;
      root.style.paddingLeft = "0px";
      root.style.paddingRight = "0px";
      root.style.setProperty("--hb-inset", `${padLeft}px`);
    };

    align();
    const observer = new ResizeObserver(align);
    observer.observe(column);
    observer.observe(aside);
    window.addEventListener("resize", align);
    document.fonts?.ready.then(align).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", align);
    };
  }, []);

  return (
    <section ref={rootRef} className={styles.panel} aria-label="A tree-ring drawing that adds one ring per day for 66 days">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.title}>One ring a day.</h2>
          <p className={styles.sub}>Orange marks a full week. Pale means a missed day.</p>
        </div>
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        <div className={styles.meta}>
          <p className={styles.caption} aria-hidden="true">
            <b ref={capARef}>Day 1</b>
            <span ref={capBRef}>you start small</span>
          </p>
          <div className={styles.count} aria-hidden="true">
            <b ref={numRef} className={styles.num}>
              1
            </b>
            <span className={styles.label}>of 66 days</span>
          </div>
        </div>
      </div>
    </section>
  );
}
