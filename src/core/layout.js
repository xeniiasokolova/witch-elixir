import { settings } from '../settings';

/**
 * Arranges the game for a screen of any size: the frog on top, rows of flasks below.
 * There are two sets of sizes, for tall and for wide screens. The one that shows
 * the game larger wins, so there is no need to check the orientation.
 */
export function createLayout(screen) {
  const { tall, wide } = settings.layout;
  const scaleOf = ({ width, height }) => Math.min(screen.width / width, screen.height / height);
  const needs = scaleOf(wide) > scaleOf(tall) ? wide : tall;
  const scale = scaleOf(needs);

  // The area covers the whole screen, sizes below are in its units.
  const width = screen.width / scale;
  const height = screen.height / scale;
  // Free space is shared between the top, the middle and the bottom.
  const spare = height - needs.height;
  const firstRow = needs.firstRow + spare * needs.spareAbove;
  const rowStep = needs.rowStep + spare * needs.spareStep;
  const x = width / 2;

  return {
    scale,
    width,
    height,
    rows: { x, y: firstRow, step: rowStep },
    frog: { x, y: needs.frogPlace + spare * needs.spareFrog, size: needs.frogSize },
  };
}

/** Applies the scale to the game and to the HTML buttons. */
export function applyLayout({ scale }, root) {
  root.scale.set(scale);
  document.documentElement.style.setProperty('--unit', `${scale}px`);
}

/** Places of the flasks: x is the center, y is the bottom. */
export function flaskPlaces(count, { x, y, step }) {
  const { gap, perRow } = settings.layout;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, count - row * perRow);
    return { x: x + ((i % perRow) - (inRow - 1) / 2) * gap, y: y + row * step };
  });
}
