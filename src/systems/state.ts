export type AppState = "hero" | "transition" | "content";

export const state = {
  current: "hero" as AppState,
  scrollNorm: 0,
};

export function updateState(scrollNorm: number): void {
  state.scrollNorm = scrollNorm;
  if (scrollNorm < 0.4) {
    state.current = "hero";
  } else if (scrollNorm < 1.0) {
    state.current = "transition";
  } else {
    state.current = "content";
  }
}
