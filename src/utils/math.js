export const lerp = (from, to, share) => from + (to - from) * share;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Starts and ends softly. */
export const ease = (share) => share * share * (3 - 2 * share);
