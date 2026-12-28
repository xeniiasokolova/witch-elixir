import { settings } from '../settings.js';

/**
 * The outline of the flask: a straight body with round corners, shoulders and a neck.
 * The flask is symmetric, so it is enough to know half of its width at each height.
 * The origin is the middle of the bottom, y goes down.
 */
export function flaskProfile(inset = 0) {
  const { height, bodyWidth, neckWidth, neckHeight, shoulder, corner } = settings.flask;
  const body = bodyWidth / 2 - inset;
  const neck = neckWidth / 2 - inset;
  const radius = corner - inset;
  const bottom = -inset;
  const profile = [
    { y: -height, half: neck },
    { y: -height + neckHeight, half: neck },
  ];
  const steps = 8;
  // Shoulders: a smooth S shape from the neck to the body.
  for (let i = 1; i <= steps; i++) {
    const share = i / steps;
    const smooth = share * share * (3 - 2 * share);
    profile.push({
      y: -height + neckHeight + shoulder * share,
      half: neck + (body - neck) * smooth,
    });
  }
  // The corner between the wall and the bottom is a quarter of a circle.
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * (Math.PI / 2);
    profile.push({
      y: bottom - radius + Math.sin(angle) * radius,
      half: body - radius + Math.cos(angle) * radius,
    });
  }
  return profile;
}

/** The same outline as a polygon: down the right side and up the left one. */
export function profileToPolygon(profile) {
  const right = profile.map(({ y, half }) => ({ x: half, y }));
  const left = profile.map(({ y, half }) => ({ x: -half, y })).reverse();
  return [...right, ...left];
}
