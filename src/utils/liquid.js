import { settings } from '../settings.js';
import { CAPACITY } from '../game/rules.js';
import { flaskProfile, profileToPolygon } from './flaskShape.js';
import { cut, heightOf, polygonArea } from './polygon.js';

/**
 * Liquid in a tilted flask. The inside of the flask is a polygon, the surface is a line
 * that stays horizontal, and its height is chosen so that the area of the liquid
 * never changes. Volumes are measured in layers. The waves are added by the shader.
 */
const { height, neckWidth, wall, fill, maxTilt } = settings.flask;

const inside = profileToPolygon(flaskProfile(wall));
const layerArea = (polygonArea(inside) * fill) / CAPACITY;

/** The corner of the neck that the liquid flows over, side is 1 for the right one. */
export const lip = (side) => ({ x: side * (neckWidth / 2 - wall), y: -height });

/** The direction to the sky as it is seen from the tilted flask. */
export const skyDirection = (angle) => ({ x: -Math.sin(angle), y: -Math.cos(angle) });

/** Halves the range until the value fits, test tells if it is too small. */
function search(min, max, isTooSmall) {
  for (let i = 0; i < 22; i++) {
    const middle = (min + max) / 2;
    if (isTooSmall(middle)) min = middle;
    else max = middle;
  }
  return (min + max) / 2;
}

/** Height of the surface above the origin for the given volume. */
export function surfaceLevel(volume, angle) {
  const up = skyDirection(angle);
  const heights = inside.map((point) => heightOf(point, up));
  const area = volume * layerArea;
  return search(Math.min(...heights), Math.max(...heights), (level) => {
    return polygonArea(cut(inside, up, level)) < area;
  });
}

/** The tilt at which the liquid reaches the lip and starts to flow. */
export function pouringAngle(volume) {
  const area = volume * layerArea;
  return search(0, maxTilt, (angle) => {
    const up = skyDirection(angle);
    return polygonArea(cut(inside, up, heightOf(lip(1), up))) > area;
  });
}
