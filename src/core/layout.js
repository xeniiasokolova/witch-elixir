import { settings } from '../settings';

/** Fits the area for the current orientation into the screen and centers it. */
export function fitScreen(screen, root) {
  const { portrait, landscape } = settings.layouts;
  const layout = screen.width > screen.height ? landscape : portrait;
  const { width, height } = layout;
  const scale = Math.min(screen.width / width, screen.height / height);
  root.scale.set(scale);
  root.position.set((screen.width - width * scale) / 2, (screen.height - height * scale) / 2);
  return layout;
}

/** Places on the shelves for the given number of flasks: x is the center, y is the shelf. */
export function flaskPlaces(count, { x, y: shelves, gap, perShelf }) {
  const places = [];
  for (let first = 0; first < count; first += perShelf) {
    const inRow = Math.min(perShelf, count - first);
    const y = shelves[first / perShelf];
    for (let i = 0; i < inRow; i++) places.push({ x: x + (i - (inRow - 1) / 2) * gap, y });
  }
  return places;
}
