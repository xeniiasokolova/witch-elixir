/**
 * Rules of the game without any graphics. A flask is a string of colors from the bottom
 * to the top, like 'CABB', and a state is an array of flasks. Strings never change,
 * so every move returns a new state and the solver can keep old ones.
 */
export const CAPACITY = 4;

export function parseLevel(text) {
  return text.split(' ').map((flask) => (flask === '-' ? '' : flask));
}

/** Number of layers of the same color at the top. They are always poured together. */
export function topSize(flask) {
  const color = flask[flask.length - 1];
  let size = 0;
  while (size < flask.length && flask[flask.length - 1 - size] === color) size++;
  return size;
}

export function isComplete(flask) {
  return flask.length === CAPACITY && topSize(flask) === CAPACITY;
}

export function isSolved(state) {
  return state.every((flask) => flask === '' || isComplete(flask));
}

/** How many layers can be poured, 0 if the move is not allowed. */
export function pourSize(from, to) {
  if (from === '' || isComplete(from)) return 0;
  if (to !== '' && to[to.length - 1] !== from[from.length - 1]) return 0;
  return Math.min(topSize(from), CAPACITY - to.length);
}

export function pour(state, from, to) {
  const size = pourSize(state[from], state[to]);
  const next = [...state];
  next[to] += next[from].slice(next[from].length - size);
  next[from] = next[from].slice(0, next[from].length - size);
  return next;
}

/** All moves that change something. Moving a single color to an empty flask does not. */
export function usefulMoves(state) {
  const moves = [];
  state.forEach((source, from) => {
    let emptyUsed = false;
    state.forEach((target, to) => {
      if (from === to || pourSize(source, target) === 0) return;
      if (target === '') {
        // All empty flasks are equal, one of them is enough.
        if (emptyUsed || topSize(source) === source.length) return;
        emptyUsed = true;
      }
      moves.push({ from, to });
    });
  });
  return moves;
}
