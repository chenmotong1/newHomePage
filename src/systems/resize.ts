import type * as THREE from "three";

export function initResize(
  renderer: THREE.WebGLRenderer,
  material: THREE.ShaderMaterial
): void {
  function handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    const isLow = window.devicePixelRatio > 1.5;
    renderer.setPixelRatio(isLow ? 1 : Math.min(window.devicePixelRatio, 1.5));
    material.uniforms.uAspect.value = w / h;
    material.uniforms.uResolution.value.set(w, h);
  }
  window.addEventListener("resize", handleResize);
  handleResize();
}
