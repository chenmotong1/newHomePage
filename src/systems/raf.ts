const callbacks: Set<(dt: number) => void> = new Set();
let last = 0;
let running = false;

function tick(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  callbacks.forEach((cb) => cb(dt));
  if (running) requestAnimationFrame(tick);
}

export const raf = {
  add: (cb: (dt: number) => void) => {
    callbacks.add(cb);
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
  },
  remove: (cb: (dt: number) => void) => callbacks.delete(cb),
  stop: () => {
    running = false;
  },
};
