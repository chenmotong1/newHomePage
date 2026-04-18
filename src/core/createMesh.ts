import * as THREE from "three";
import vertexShader from "../shaders/vertex.glsl";
import fragmentShader from "../shaders/fragment.glsl";

const MAX_BLOBS = 5;

export function createMesh(): {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
} {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTexture1: { value: null },
      uTexture2: { value: null },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uAspect: { value: window.innerWidth / window.innerHeight },
      uResolution: {
        value: new THREE.Vector2(window.innerWidth, window.innerHeight),
      },
      uTexSize1: { value: new THREE.Vector2(1, 1) },
      uTexSize2: { value: new THREE.Vector2(1, 1) },
      uBlobs: {
        value: Array.from({ length: MAX_BLOBS }, () => new THREE.Vector2(-999, -999)),
      },
      uBlobRadii: {
        value: new Array(MAX_BLOBS).fill(0.12),
      },
      uBlobCount: { value: 1 },
      uVelocity: { value: new THREE.Vector2(0, 0) },
    },
    vertexShader,
    fragmentShader,
  });

  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  return { mesh, material };
}
