import { pour, pourSize } from './rules.js';
import { solve } from './solver.js';

/**
 * Which flasks to tap next to get closer to the victory. selected is the flask
 * that is already lifted or null. The list is empty if the level cannot be solved.
 */
export function hintTaps(content, selected) {
  const best = solve(content)?.[0];
  if (!best) return [];
  if (selected === null) return [best.from, best.to];
  if (selected === best.from) return [best.to];

  // Another flask is lifted: look for a good place for it.
  let answer = null;
  content.forEach((target, to) => {
    if (to === selected || pourSize(content[selected], target) === 0) return;
    const rest = solve(pour(content, selected, to));
    if (rest && (!answer || rest.length < answer.length)) answer = { to, length: rest.length };
  });
  // If there is none, it has to be put back first.
  return answer ? [answer.to] : [selected, best.from, best.to];
}
