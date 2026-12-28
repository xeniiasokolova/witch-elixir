/** Polygons are arrays of { x, y }. */

export function polygonArea(points) {
  let sum = 0;
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length];
    sum += point.x * next.y - next.x * point.y;
  });
  return Math.abs(sum) / 2;
}

/** How high the point is if "up" is the given direction. */
export const heightOf = (point, up) => point.x * up.x + point.y * up.y;

/** Keeps the part of a polygon below the level. */
export function cut(points, up, level) {
  const result = [];
  points.forEach((point, i) => {
    const next = points[(i + 1) % points.length];
    const distance = heightOf(point, up) - level;
    const nextDistance = heightOf(next, up) - level;
    if (distance <= 0) result.push(point);
    // The edge crosses the level, so the crossing point becomes a new corner.
    if (distance * nextDistance < 0) {
      const share = distance / (distance - nextDistance);
      result.push({
        x: point.x + (next.x - point.x) * share,
        y: point.y + (next.y - point.y) * share,
      });
    }
  });
  return result;
}
