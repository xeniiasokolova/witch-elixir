import { CAPACITY, isSolved, pour, usefulMoves } from './rules.js';

/** Blocks of one color in all flasks. A pour joins at most one pair of them. */
function countBlocks(state) {
  let blocks = 0;
  for (const flask of state) {
    for (let i = 0; i < flask.length; i++) if (flask[i] !== flask[i - 1]) blocks++;
  }
  return blocks;
}

/**
 * Returns the shortest list of moves, or null if the state cannot be solved.
 * Every color ends as one block for each full flask, so the difference tells how many
 * moves are needed at least (the A* search). States with the smallest total go first,
 * and the answer is found quickly enough to show a hint during the game.
 */
export function solve(start) {
  // The order of the flasks does not matter, so sorted states are compared.
  const key = (state) => [...state].sort().join('|');
  const goal = start.join('').length / CAPACITY;
  const seen = new Map([[key(start), 0]]);
  // waves[n] holds the states that need at least n moves in total.
  const waves = [];
  const add = (state, moves) => {
    const total = moves.length + Math.max(0, countBlocks(state) - goal);
    (waves[total] ??= []).push({ state, moves });
  };
  add(start, []);

  for (let total = 0; total < waves.length; total++) {
    while (waves[total]?.length > 0) {
      const { state, moves } = waves[total].pop();
      if (isSolved(state)) return moves;
      for (const move of usefulMoves(state)) {
        const result = pour(state, move.from, move.to);
        const known = seen.get(key(result));
        if (known !== undefined && known <= moves.length + 1) continue;
        seen.set(key(result), moves.length + 1);
        add(result, [...moves, move]);
      }
    }
  }
  return null;
}
