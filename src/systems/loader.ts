import * as THREE from "three";

function createPlaceholderTexture(
  color1: string,
  color2: string,
  label: string
): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // 渐变背景
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, color1);
  grad.addColorStop(1, color2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // 文字标记（方便验证 UV 方向）
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.font = "bold 48px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, 256, 260);
  ctx.font = "24px sans-serif";
  ctx.fillText("TOP", 256, 80);
  ctx.fillText("BOTTOM", 256, 470);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function loadTextures(
  urls: string[],
  material: THREE.ShaderMaterial
): Promise<THREE.Texture[]> {
  const loader = new THREE.TextureLoader();

  const placeholders = [
    createPlaceholderTexture("#1a1a2e", "#16213e", "BASE"),
    createPlaceholderTexture("#0f3460", "#e94560", "OVERLAY"),
  ];

  return Promise.all(
    urls.map(
      (url, i) =>
        new Promise<THREE.Texture>((resolve) => {
          loader.load(
            url,
            (texture) => {
              texture.colorSpace = THREE.SRGBColorSpace;
              material.uniforms[i === 0 ? "uTexSize1" : "uTexSize2"].value.set(
                texture.image.width,
                texture.image.height
              );
              resolve(texture);
            },
            undefined,
            () => {
              // 加载失败 → 用占位纹理
              const placeholder = placeholders[i];
              material.uniforms[i === 0 ? "uTexSize1" : "uTexSize2"].value.set(
                512,
                512
              );
              resolve(placeholder);
            }
          );
        })
    )
  );
}
