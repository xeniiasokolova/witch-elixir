// Checks that the level can be solved and shows the shortest solution: npm run level
import { settings } from '../src/settings.js';
import { parseLevel } from '../src/game/rules.js';
import { solve } from '../src/game/solver.js';

const moves = solve(parseLevel(settings.level));
if (!moves) throw new Error(`Level "${settings.level}" cannot be solved`);
const list = moves.map(({ from, to }) => `${from + 1}>${to + 1}`).join(' ');
console.log(`${settings.level}: ${moves.length} moves, ${list}`);
