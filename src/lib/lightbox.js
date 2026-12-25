// Index arithmetic for galleries that wrap around at both ends.
export const wrapIndex = (index, count) => ((index % count) + count) % count;

// A horizontal drag of more than `threshold` px pages the gallery: left goes forward, right goes back.
export const swipeStep = (deltaX, deltaY, threshold = 50) =>
  Math.abs(deltaX) < threshold || Math.abs(deltaX) < Math.abs(deltaY) ? 0 : deltaX < 0 ? 1 : -1;
