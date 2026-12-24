export interface HeartPoint {
  x: number; // 0-100, percentage within the composition box
  y: number; // 0-100
  rotation: number; // degrees, small random tilt for a hand-placed feel
  scale: number;
}

interface RawHeartSample {
  x: number;
  y: number;
  arc: number;
}

/**
 * Builds an arc-length-parameterized heart curve so points distribute evenly
 * around the lobes and tip instead of bunching at the top cleft.
 */
function sampleEvenHeartRing(count: number, ringScale: number, phaseOffset: number, seedBase: number): HeartPoint[] {
  if (count <= 0) return [];

  const resolution = 1200;
  const samples: RawHeartSample[] = [];
  let totalArc = 0;
  let prevX = 0;
  let prevY = 0;

  for (let i = 0; i <= resolution; i++) {
    const t = (i / resolution) * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    if (i > 0) {
      totalArc += Math.hypot(rawX - prevX, rawY - prevY);
    }
    samples.push({ x: rawX, y: rawY, arc: totalArc });
    prevX = rawX;
    prevY = rawY;
  }

  const points: HeartPoint[] = [];
  for (let i = 0; i < count; i++) {
    const targetArc = (((i + phaseOffset) % count) / count) * totalArc;
    // Binary search nearest arc-length sample
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].arc < targetArc) lo = mid + 1;
      else hi = mid;
    }
    const s = samples[lo];
    const x = 50 + s.x * 2.25 * ringScale;
    const y = 47 - s.y * 2.25 * ringScale; // flip Y so heart points down visually
    const seed = seedBase + i;

    points.push({
      x: clamp(x, 6, 94),
      y: clamp(y, 7, 93),
      rotation: (pseudoRandom(seed) - 0.5) * 11,
      scale: 0.92 + pseudoRandom(seed + 137) * 0.16
    });
  }

  return points;
}

/**
 * Distributes `count` unique photos across concentric arc-length-balanced
 * heart rings so the heart silhouette is immediately recognizable and never
 * repeats or clumps photos.
 */
export function generateHeartLayout(count: number): HeartPoint[] {
  if (count <= 0) return [];

  if (count <= 14) {
    return sampleEvenHeartRing(count, 0.9, 0, 1);
  }

  if (count <= 30) {
    const outerCount = Math.ceil(count * 0.65);
    const innerCount = count - outerCount;
    const outer = sampleEvenHeartRing(outerCount, 0.98, 0, 1);
    const inner = sampleEvenHeartRing(innerCount, 0.54, 0.5, 500);
    return [...outer, ...inner];
  }

  const outerCount = Math.ceil(count * 0.52);
  const midCount = Math.ceil((count - outerCount) * 0.68);
  const innerCount = count - outerCount - midCount;
  const outer = sampleEvenHeartRing(outerCount, 1.0, 0, 1);
  const mid = sampleEvenHeartRing(midCount, 0.66, 0.5, 500);
  const inner = sampleEvenHeartRing(innerCount, 0.34, 0.25, 1000);
  return [...outer, ...mid, ...inner];
}

/** Adaptive tile percentage so dense hearts remain crisp and readable. */
export function getHeartTileSizePercent(count: number): number {
  if (count <= 10) return 16;
  if (count <= 20) return 13.5;
  if (count <= 28) return 11.8;
  return 10.2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Deterministic pseudo-random so SSR and client render the same layout. */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}
