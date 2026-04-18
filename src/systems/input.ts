export const input = {
  mouse: { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, vx: 0, vy: 0 },
  scroll: { current: 0, target: 0 },
};

export function initInput(): void {
  window.addEventListener("mousemove", (e) => {
    input.mouse.targetX = e.clientX / window.innerWidth;
    input.mouse.targetY = 1 - e.clientY / window.innerHeight;
  });

  window.addEventListener("scroll", () => {
    input.scroll.target = window.scrollY;
  });
}
