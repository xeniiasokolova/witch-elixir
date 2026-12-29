import { settings } from '../settings';

/**
 * Arranges the game for a screen of any size: the cauldron stands under the flasks on tall
 * screens and to the right of them on wide ones. The arrangement that shows the game larger
 * wins, so there is no need to check the orientation.
 */
export function createLayout(screen) {
  const { gap, tall, wide } = settings.layout;
  const scaleOf = ({ width, height }) => Math.min(screen.width / width, screen.height / height);
  const isWide = scaleOf(wide) > scaleOf(tall);
  const needs = isWide ? wide : tall;
  const scale = scaleOf(needs);

  // The area covers the whole screen, sizes below are in its units.
  const width = screen.width / scale;
  const height = screen.height / scale;
  // Free space is shared between the top, the rows and the bottom.
  const spare = height - needs.height;
  const rows = {
    x: width / 2,
    y: needs.firstRow + spare * needs.spareAbove,
    step: needs.rowStep + spare * needs.spareStep,
  };
  const half = gap * 1.5;
  // The flasks stay in the middle if there is enough place for the cauldron.
  if (isWide) rows.x = Math.max(half + needs.left, Math.min(width / 2, width - needs.right - half));

  const things = isWide ? placeAtSides(width, height, rows, half) : placeBelow(width, height, rows);
  return { scale, width, height, rows, ...things };
}

/** The cauldron to the right of the flasks, the books and the sign to the left of them. */
function placeAtSides(width, height, rows, half) {
  const { size, sink, maxAway } = settings.layout.cauldron;
  const left = rows.x - half;
  const right = width - rows.x - half;
  const scale = Math.min(1.1, right / size.width);
  const x = left - Math.min(left / 2, maxAway);
  const small = Math.min(1, left / 420);
  return {
    cauldron: {
      x: rows.x + half + Math.min(right / 2, maxAway),
      y: height + sink.wide * scale,
      scale,
    },
    // On a narrow screen the books would cover the sound button.
    books: left > 300 ? { x, y: height + 6, scale: small } : null,
    sign: left > 220 ? { x, y: height * 0.46, scale: small * 1.1 } : null,
  };
}

/** Everything under the flasks: the cauldron in the middle, the books in the right corner. */
function placeBelow(width, height, rows) {
  const { size, sink } = settings.layout.cauldron;
  // As large as the place under the flasks. The bottom of the cauldron is below the screen.
  const free = height - rows.y - rows.step * 2 - 12;
  const scale = Math.min(1.1, free / (size.height - sink.tall));
  const side = (width - size.width * scale) / 2;
  return {
    cauldron: { x: rows.x, y: height + sink.tall * scale, scale },
    books: side > 100 ? { x: width - side / 2, y: height + 6, scale: side / 390 } : null,
    sign: null,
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
