import { drawVolume } from './volume';

// Hair is painted lock by lock. A lock lies between two curves that meet at its tip, and the
// strands fill the place between them, so they follow the lock.
// A curve is a list of points: the start, then two handles and the end of every bend.

const STRANDS = 13;
// Strands of different brightness, otherwise the lock looks like plastic.
const VARIETY = [0, 0.3, -0.25, 0.12, -0.35, 0.22, -0.08];

function addCurve(path, points) {
  for (let i = 1; i < points.length; i += 3) {
    path.bezierCurveTo(...points[i], ...points[i + 1], ...points[i + 2]);
  }
}

/** The same curve at the other side of the head. */
export function mirror(points) {
  return points.map(([x, y]) => [-x, y]);
}

/** share is from 0 (the first curve) to 1 (the second one). */
function createStrand(first, second, share) {
  const points = first.map(([x, y], i) => [
    x + (second[i][0] - x) * share,
    y + (second[i][1] - y) * share,
  ]);
  const path = new Path2D();
  path.moveTo(...points[0]);
  addCurve(path, points);
  return path;
}

/** gloss is the height of the reflection, null for a lock in the shade. */
export function drawLock(context, area, [first, second], tones, { depth, cast, gloss }) {
  const [color, light, shade] = tones;
  const shape = new Path2D();
  shape.moveTo(...first[0]);
  addCurve(shape, first);
  shape.lineTo(...second[second.length - 1]);
  addCurve(shape, [...second].reverse());
  shape.closePath();
  drawVolume(context, area, shape, { color, light: `${light}00`, shade, depth, cast });

  context.save();
  context.clip(shape);
  context.lineCap = 'round';
  for (let i = 0; i <= STRANDS; i++) {
    const share = i / STRANDS;
    const strand = createStrand(first, second, share);
    // The middle of the lock is closer to the light than its edges.
    const brightness = Math.sin(share * Math.PI) * 0.75 - 0.35 + VARIETY[i % VARIETY.length];
    context.strokeStyle = brightness > 0 ? light : shade;
    context.globalAlpha = Math.min(0.5, Math.abs(brightness) * 0.55);
    context.lineWidth = 2.6;
    context.stroke(strand);
    if (gloss === null || brightness < 0) continue;
    // The reflection fades at both ends, and the ends are uneven.
    const middle = gloss + VARIETY[(i * 3) % VARIETY.length] * 26;
    const shine = context.createLinearGradient(0, middle - 24, 0, middle + 24);
    shine.addColorStop(0, `${light}00`);
    shine.addColorStop(0.5, light);
    shine.addColorStop(1, `${light}00`);
    context.strokeStyle = shine;
    context.globalAlpha = 0.8;
    context.stroke(strand);
  }
  context.restore();
}
