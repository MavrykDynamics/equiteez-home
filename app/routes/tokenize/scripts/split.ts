import type { ImperativeInit } from "~/hooks/useImperativeSection";
import { pinProgress, scrollPinTo } from "~/lib/utils/scroll";
import { swipePosition } from "~/layouts/RPhoneDock/phoneLayer";
import {
  PHONE_QUERY,
  prefersReducedMotion,
} from "~/lib/ui/hooks/useMediaQuery";

/** Grid of the block: 40 x 20 squares. */
const C = 40;
const R = 20;
const GREEN = [63, 121, 106];
const OFF = [46, 58, 55];
const GOLD = [233, 179, 8];
const HI = [Math.floor(C * 0.38), Math.floor(R * 0.45)];
/** The photo the solid block starts as (the building on Home). */
const PHOTO = "/images/v3/how-building.webp";
/** Desktop: the middle of each of the three stages, as scroll fractions. */
const STAGE_MIDDLES = [0.165, 0.5, 0.83];
/** Phones: canvas progress at each of the three swipe cards. */
const PHONE_STOPS = [0.12, 0.5, 0.95];

const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sm = (x: number) => {
  x = cl(x);
  return x * x * (3 - 2 * x);
};
const mix = (a: number[], b: number[], k: number) =>
  a.map((v, i) => Math.round(v + (b[i] - v) * k));

/**
 * "One building, one owner" (`#how`), ported from the design's page.js and
 * m.js. Scrolling the tall `.sp` turns one solid block of squares into
 * separate tokens, then lights the 40% offered in gold, and switches the
 * three texts (`#spt .stx`, classes `on` / `up`) and the legend (`#spl`).
 * On phones the texts are a swipe row and its position drives the canvas
 * instead. React never re-renders this section (no props or state), so the
 * class changes here are safe.
 */
export const initSplit: ImperativeInit<undefined> = (root) => {
  const sp = root.querySelector<HTMLElement>(".sp");
  const cv = root.querySelector<HTMLCanvasElement>("#spc");
  const row = root.querySelector<HTMLElement>("#spt");
  const lab = root.querySelector<HTMLElement>("#spl");
  const ctx = cv?.getContext("2d");
  if (!sp || !cv || !row || !lab || !ctx) return { cleanup: () => {} };

  const tx = Array.from(row.querySelectorAll<HTMLElement>(".stx"));
  const reduceMotion = prefersReducedMotion();
  const phone = window.matchMedia(PHONE_QUERY);

  let W = 0;
  let H = 0;
  let d = 1;
  let g = 0;
  let ox = 0;
  let oy = 0;
  let p = 0;
  let t = 0;
  let raf = 0;
  /** Phones: progress and stage set by the swipe row instead of the page scroll. */
  let manual: { progress: number; stage: number } | null = null;
  /** Loaded once the section is near the screen; until then the block is plain. */
  let photo: HTMLImageElement | null = null;

  const size = () => {
    d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth;
    H = cv.clientHeight;
    cv.width = W * d;
    cv.height = H * d;
    g = Math.min(W / C, H / R);
    ox = (W - g * C) / 2;
    oy = (H - g * R) / 2;
  };

  const draw = () => {
    const a = sm(p / 0.3);
    const b = sm((p - 0.36) / 0.22);
    const c = sm((p - 0.68) / 0.24);
    // set on every frame: a browser can reset a canvas behind our back
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // Stage 1: one solid block. Square cells touch, so it reads as one mass.
    const rad = g * (0.5 - 0.18 * a);
    const corner = rad * (0.08 + 0.92 * a);
    const gap = (g - 2 * rad) / 2;
    for (let j = 0; j < R; j++) {
      for (let i = 0; i < C; i++) {
        const off = i >= C * 0.6;
        const isHi = i === HI[0] && j === HI[1];
        let col = mix(GREEN, OFF, b * 0.75);
        if (isHi) col = mix(col, [236, 244, 241], b);
        if (off)
          col = mix(col, GOLD, c * (0.55 + 0.45 * ((i - C * 0.6) / (C * 0.4))));
        const dx = off ? c * g * 0.9 : 0;
        const x = ox + i * g + gap + dx;
        const y = oy + j * g + gap;
        const s = rad * 2;
        const r = Math.min(corner, rad);
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},1)`;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, s, s, r);
        else ctx.rect(x, y, s, s);
        ctx.fill();
        if (isHi && b > 0) {
          ctx.strokeStyle = `rgba(236,244,241,${b * 0.5})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(x + rad, y + rad, rad + g * 0.35 * b, 0, 7);
          ctx.stroke();
        }
      }
    }
    // The block starts as the building itself, tinted green, and the photo
    // fades as it splits, so "one building" reads before the shares do.
    const fade = 1 - a;
    if (photo?.complete && photo.naturalWidth && fade > 0.01) {
      const bw = g * C;
      const bh = g * R;
      const scale = Math.max(bw / photo.naturalWidth, bh / photo.naturalHeight);
      const iw = photo.naturalWidth * scale;
      const ih = photo.naturalHeight * scale;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(ox, oy, bw, bh, Math.min(corner, rad));
      else ctx.rect(ox, oy, bw, bh);
      ctx.clip();
      ctx.drawImage(photo, ox + (bw - iw) / 2, oy + (bh - ih) / 2, iw, ih);
      ctx.fillStyle = `rgba(${GREEN[0]},${GREEN[1]},${GREEN[2]},0.45)`;
      ctx.fillRect(ox, oy, bw, bh);
      ctx.restore();
    }

    const st = manual ? manual.stage : p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
    tx.forEach((e, k) => {
      e.classList.toggle("on", k === st);
      e.classList.toggle("up", k < st);
    });
    lab.classList.toggle("on", st === 2);
  };

  const tick = () => {
    raf = 0;
    p += (t - p) * (reduceMotion ? 1 : 0.12);
    if (Math.abs(t - p) > 0.001) raf = requestAnimationFrame(tick);
    draw();
  };

  const read = () => {
    if (manual) t = manual.progress;
    else {
      t = pinProgress(sp);
    }
    if (!raf) raf = requestAnimationFrame(tick);
  };

  // Phones: the swipe position across the three cards drives the canvas.
  const syncSwipe = () => {
    const x = swipePosition(row, Array.from(row.children) as HTMLElement[]);
    const i = Math.floor(x);
    manual = {
      progress:
        i >= 2
          ? PHONE_STOPS[2]
          : PHONE_STOPS[i] + (PHONE_STOPS[i + 1] - PHONE_STOPS[i]) * (x - i),
      stage: Math.round(x),
    };
    read();
  };

  const onBreakpoint = () => {
    if (phone.matches) syncSwipe();
    else {
      manual = null;
      read();
    }
  };
  /* keyboard: a term in a stage that isn't showing gets focus, so the page
     moves to that stage (phones need nothing: focus scrolls the swipe row) */
  const onFocusIn = (event: FocusEvent) => {
    if (phone.matches) return;
    const k = tx.findIndex((e) => e.contains(event.target as Node));
    if (k < 0 || tx[k].classList.contains("on")) return;
    scrollPinTo(sp, STAGE_MIDDLES[k]);
    read();
  };
  const onRowScroll = () => {
    if (phone.matches) syncSwipe();
  };

  const resize = new ResizeObserver(() => {
    size();
    draw();
  });
  // Fetch the photo only when the section comes near the screen.
  const img = new Image();
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      img.decoding = "async";
      img.onload = () => {
        photo = img;
        draw();
      };
      img.src = PHOTO;
    },
    { rootMargin: "100% 0px" }
  );
  near.observe(sp);
  size();
  resize.observe(cv);
  window.addEventListener("scroll", read, { passive: true });
  row.addEventListener("scroll", onRowScroll, { passive: true });
  row.addEventListener("focusin", onFocusIn);
  phone.addEventListener("change", onBreakpoint);
  onBreakpoint();

  return {
    cleanup: () => {
      if (raf) cancelAnimationFrame(raf);
      resize.disconnect();
      near.disconnect();
      img.onload = null;
      window.removeEventListener("scroll", read);
      row.removeEventListener("scroll", onRowScroll);
      row.removeEventListener("focusin", onFocusIn);
      phone.removeEventListener("change", onBreakpoint);
    },
  };
};
