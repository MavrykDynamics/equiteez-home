/**
 * How far the page has scrolled through a pinned (sticky) section: 0 when its
 * top reaches the top of the screen, 1 when its bottom reaches the bottom.
 * With `end` below 1 it reaches 1 that much sooner (0.8: the last fifth of
 * the scroll holds the finished state). Clamped to 0..1.
 */
export function pinProgress(el: HTMLElement, end = 1) {
  const r = el.getBoundingClientRect();
  const t = -r.top / (r.height - window.innerHeight) / end;
  return t < 0 ? 0 : t > 1 ? 1 : t;
}
