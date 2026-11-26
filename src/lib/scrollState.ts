import { scrollToTarget } from './lenisStore';

export const SECTION_IDS = ['hero', 'about', 'skills', 'projects', 'journey', 'contact'] as const;
export const SECTION_COUNT = SECTION_IDS.length;

/** Mutable state read by the 3D world every frame. Not React state on purpose. */
export const scrollState = {
  /** raw camera stage from scroll: 0..5 (float) */
  target: 0,
  /** smoothed stage the camera actually uses (written by CameraRig) */
  stage: 0,
  /** per-section local progress 0..1 (only meaningful while a tall section is pinned) */
  local: [0, 0, 0, 0, 0, 0] as number[],
  pointer: { x: 0, y: 0 },
  px: 0,
  py: 0,
  cardHover: 0,
  reduced: false,
};

let tops: number[] = [];
let heights: number[] = [];

export function measureSections() {
  tops = [];
  heights = [];
  SECTION_IDS.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) {
      tops.push(0);
      heights.push(window.innerHeight);
      return;
    }
    const r = el.getBoundingClientRect();
    tops.push(r.top + window.scrollY);
    heights.push(r.height);
  });
}

/**
 * Maps scroll position to a camera stage.
 * While a section is pinned (height > viewport) the camera holds at that stage
 * and `local` advances 0 -> 1. During the last viewport-height of each section
 * the camera travels to the next stage.
 */
export function computeFromScroll(y: number, vh: number) {
  if (!tops.length) return;
  const n = SECTION_COUNT;
  let i = 0;
  for (let k = 0; k < n; k++) if (y >= tops[k] - 1) i = k;
  const hold = Math.max(0, heights[i] - vh);
  const local = y - tops[i];
  let stage = i;
  let p = 0;
  if (local <= hold) {
    p = hold > 0 ? local / hold : 0;
  } else {
    p = 1;
    if (i < n - 1) stage = i + Math.min(1, (local - hold) / vh);
  }
  scrollState.target = stage;
  for (let k = 0; k < n; k++) scrollState.local[k] = k < i ? 1 : k > i ? 0 : Math.max(0, Math.min(1, p));
}

export function goToSectionProgress(section: number, p: number) {
  const hold = Math.max(0, heights[section] - window.innerHeight);
  scrollToTarget(tops[section] + hold * p);
}
