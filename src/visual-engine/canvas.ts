export function observeCanvas(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  motion: MediaQueryList,
  resize: () => void,
  setVisible: (visible: boolean) => void,
) {
  const sizes = new ResizeObserver(() => {
    if (!signal.aborted) resize();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    if (!signal.aborted) setVisible(entry.isIntersecting);
  });

  sizes.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', resize, { signal });
  motion.addEventListener('change', resize, { signal });
  signal.addEventListener('abort', () => {
    sizes.disconnect();
    visibility.disconnect();
  });
}

export function validDot(x: number, y: number, radius: number) {
  return (
    radius > 0 &&
    Number.isFinite(radius) &&
    Number.isFinite(x) &&
    Number.isFinite(y)
  );
}
