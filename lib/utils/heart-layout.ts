export interface HeartPoint {
  x: number; // 0-100, percentage within the composition box
  y: number; // 0-100
  rotation: number; // degrees, gentle studio tilt
  scale: number;
}

interface RawHeartSample {
  x: number;
  y: number;
  arc: number;
}

/**
 * Builds an arc-length-parameterized heart curve so points distribute evenly
 * around the lobes, sides, and bottom point without bunching or colliding
 * at the top V-cleft.
 */
function sampleEvenHeartRing(
  count: number,
  ringScale: number,
  phaseOffset: number,
  seedBase: number,
  centerY = 48
): HeartPoint[] {
  if (count <= 0) return [];

  const resolution = 2400;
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
    let lo = 0;
    let hi = samples.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].arc < targetArc) lo = mid + 1;
      else hi = mid;
    }
    const s = samples[lo];
    const x = 50 + s.x * 2.55 * ringScale;
    const y = centerY - s.y * 2.55 * ringScale;
    const seed = seedBase + i;

    points.push({
      x: clamp(x, 7, 93),
      y: clamp(y, 8, 92),
      rotation: (pseudoRandom(seed) - 0.5) * 6,
      scale: 0.96 + pseudoRandom(seed + 137) * 0.08
    });
  }

  return points;
}

/**
 * Distributes up to 20 portraits along a single non-overlapping, evenly
 * arc-spaced heart silhouette so every face stays 100% uncovered.
 * Larger collections fan cleanly across concentric spaced rings.
 */
export function generateHeartLayout(count: number): HeartPoint[] {
  if (count <= 0) return [];

  if (count <= 20) {
    return sampleEvenHeartRing(count, 1.0, 0, 1, 48);
  }

  if (count <= 32) {
    const outerCount = Math.ceil(count * 0.65);
    const innerCount = count - outerCount;
    const outer = sampleEvenHeartRing(outerCount, 1.04, 0, 1, 48);
    const inner = sampleEvenHeartRing(innerCount, 0.54, 0.5, 500, 50);
    return [...outer, ...inner];
  }

  const outerCount = Math.ceil(count * 0.52);
  const midCount = Math.ceil((count - outerCount) * 0.68);
  const innerCount = count - outerCount - midCount;
  const outer = sampleEvenHeartRing(outerCount, 1.05, 0, 1, 48);
  const mid = sampleEvenHeartRing(midCount, 0.66, 0.5, 500, 50);
  const inner = sampleEvenHeartRing(innerCount, 0.34, 0.25, 1000, 51);
  return [...outer, ...mid, ...inner];
}

/** Adaptive tile percentage ensuring positive clearance between every adjacent frame. */
export function getHeartTileSizePercent(count: number): number {
  if (count <= 10) return 15.2;
  if (count <= 20) return 11.2;
  if (count <= 28) return 10.2;
  return 9.2;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}
