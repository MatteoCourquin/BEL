// The figure shown at `progress` (0 to 1) of a count-up: a strong ease-out, so it settles gently.
export const countUpValue = (target, progress) => {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return Math.round(target * (1 - (1 - clamped) ** 4));
};
