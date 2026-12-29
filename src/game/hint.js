import { isComplete, pour, topSize, usefulMoves } from './rules.js';
import { search } from './solver.js';

// Milliseconds of one frame that the search may take.
const FRAME_BUDGET = 1.5;

/**
 * Knows which moves lead to the victory. The search is spread over several frames,
 * because checking all moves at once made the game stutter on slow phones.
 */
export class Adviser {
  /** Good moves, the best one first. null until the search is over. */
  moves = null;

  constructor(content) {
    this.content = content;
    this.work = rateMoves(content);
  }

  /** No move leads to the victory. */
  get isStuck() {
    return this.moves?.length === 0;
  }

  update() {
    const end = performance.now() + FRAME_BUDGET;
    while (!this.moves && performance.now() < end) {
      const { done, value } = this.work.next();
      if (done) this.moves = value;
    }
  }

  /**
   * Which flasks to tap next. selected is the flask that is already lifted or null.
   * The list is empty if there is nothing to advise.
   */
  taps(selected) {
    const best = this.moves?.[0];
    if (!best) return [];
    if (selected === null) return [best.from, best.to];

    // The player has already chosen a flask: show where to pour it, if it is not a bad move.
    const own = this.moves.find(({ from }) => from === selected);
    if (own && own.left <= best.left + 1) return [own.to];
    // A tap on another flask selects it, unless the lifted one can be poured into it.
    const isInTheWay = usefulMoves(this.content).some(
      ({ from, to }) => from === selected && to === best.from,
    );
    return isInTheWay ? [selected, best.from, best.to] : [best.from, best.to];
  }
}

/** All moves that lead to the victory, the shortest way first. */
function* rateMoves(content) {
  const moves = [];
  for (const { from, to } of usefulMoves(content)) {
    const next = pour(content, from, to);
    const rest = yield* search(next);
    if (!rest) continue;
    // Of equally good moves the clearest one is shown: it finishes a flask
    // or joins a color. Pouring into an empty flask or only a part is harder to understand.
    let clarity = isComplete(next[to]) ? 3 : 0;
    if (content[to] !== '') clarity += 2;
    if (content[from].length - next[from].length === topSize(content[from])) clarity += 1;
    moves.push({ from, to, left: rest.length, clarity });
  }
  return moves.sort((a, b) => a.left - b.left || b.clarity - a.clarity);
}
