precision highp float;

varying vec2 vUv;

uniform sampler2D uTexture1;
uniform sampler2D uTexture2;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScroll;
uniform float uAspect;
uniform vec2 uResolution;
uniform vec2 uTexSize1;
uniform vec2 uTexSize2;
uniform vec2 uVelocity;

#define MAX_BLOBS 5
uniform vec2 uBlobs[MAX_BLOBS];
uniform float uBlobRadii[MAX_BLOBS];
uniform int uBlobCount;

#include "utils/coverUv.glsl"
#include "utils/noise.glsl"

// === Metaball field ===
float metaball(vec2 p) {
  float sum = 0.0;
  for (int i = 0; i < MAX_BLOBS; i++) {
    vec2 b = uBlobs[i];
    float r = uBlobRadii[i];
    vec2 bA = vec2(b.x * uAspect, b.y);
    float d = distance(p, bA);
    sum += r / max(d, 0.0001);
  }
  return sum;
}

void main() {
  vec2 uv = vUv;

  // Aspect ratio 校正坐标
  vec2 uvA = vec2(uv.x * uAspect, uv.y);

  // === 流体扭曲（基于 FBM 噪声域扭曲）===
  float flowTime = uTime * 0.25;
  vec2 q = vec2(fbm(uv * 3.0 + flowTime * 0.4), fbm(uv * 3.0 + vec2(5.2, 1.3)));
  vec2 r = vec2(
    fbm(uv * 3.0 + q + vec2(1.7, 9.2) + flowTime * 0.15),
    fbm(uv * 3.0 + q + vec2(8.3, 2.8) + flowTime * 0.126)
  );
  float flowStrength = 0.08 + uScroll * 0.04;
  vec2 flowOffset = (r - 0.5) * flowStrength;
  uv += flowOffset;
  uvA = vec2(uv.x * uAspect, uv.y);

  // === Scroll 内凹变形（桶形畸变）===
  float distCenter = distance(uv, vec2(0.5));
  float concaveStrength = uScroll * 0.5;
  uv -= (uv - 0.5) * distCenter * concaveStrength;
  uvA = vec2(uv.x * uAspect, uv.y);

  // === Metaball field ===
  float field = metaball(uvA);

  // === 噪声边缘（FBM + Ridge 混合）===
  float edgeNoise = fbm(uv * 5.0 + uTime * 0.3) * 0.12
                  + ridgeFbm(uv * 8.0 - uTime * 0.2) * 0.06;
  float baseThreshold = 0.85;
  float threshold = baseThreshold + edgeNoise;

  // === 视觉层次：edge / core 分离 ===
  float edge = smoothstep(threshold - 0.08, threshold + 0.08, field);
  float core = smoothstep(threshold + 0.02, threshold + 0.18, field);

  // === Blob 拉伸变形（基于 velocity）===
  float velMag = length(uVelocity);
  float stretch = smoothstep(0.0, 2.0, velMag) * 0.15;

  // === UV cover 采样（含色差 offset）===
  vec2 uv1 = coverUV(uv, uResolution, uTexSize1);
  vec2 uv2 = coverUV(uv, uResolution, uTexSize2);
  vec2 chromaOffset = (r - 0.5) * 0.012;

  // Chromatic aberration：分通道偏移采样
  float tex1_r = texture2D(uTexture1, uv1 + chromaOffset).r;
  float tex1_g = texture2D(uTexture1, uv1).g;
  float tex1_b = texture2D(uTexture1, uv1 - chromaOffset).b;

  float tex2_r = texture2D(uTexture2, uv2 + chromaOffset * 0.7).r;
  float tex2_g = texture2D(uTexture2, uv2).g;
  float tex2_b = texture2D(uTexture2, uv2 - chromaOffset * 0.7).b;

  vec3 tex1 = vec3(tex1_r, tex1_g, tex1_b);
  vec3 tex2 = vec3(tex2_r, tex2_g, tex2_b);

  // === 最终混合 ===
  vec3 base = mix(tex1, tex2, core);

  // 高光（仅保留极微弱的边缘线）
  vec3 highlight = vec3(1.0) * pow(edge, 5.0) * 0.08;

  // 阴影（blob 内部暗部）
  float shadow = smoothstep(threshold - 0.05, threshold + 0.3, field);
  base = mix(base * 0.85, base, shadow);

  // Fresnel 边缘发光（仅极淡暖色描边，不遮挡纹理）
  float fresnel = pow(1.0 - edge, 2.5);
  vec3 fresnelColor = mix(vec3(1.0, 0.6, 0.2), vec3(1.0, 0.35, 0.2), uScroll * 0.5);

  // 流体光泽
  float sheen = ridgeFbm(uv * 12.0 + uTime * 0.4) * edge * 0.04;

  vec3 finalColor = base + highlight + fresnel * fresnelColor * 0.04 + sheen;

  // === 边缘外：半透明纹理背景（人像隐约可见）===
  float outsideAlpha = 1.0 - smoothstep(threshold - 0.15, threshold, field);
  vec3 warmTint = vec3(0.96, 0.93, 0.88);
  // 背景纹理：细微颗粒 + 柔和噪声纹路
  float grain = (hash(uv * uResolution) - 0.5) * 0.025;
  float bgNoise = fbm(uv * 6.0 + 3.7) * 0.04;
  // 纹理保留更多（0.55 而非 0.15），白色覆盖减少
  vec3 bgColor = mix(tex1 * 0.55, warmTint, 0.35);
  bgColor += vec3(grain) + vec3(bgNoise);
  finalColor = mix(bgColor, finalColor, step(threshold - 0.15, field));

  gl_FragColor = vec4(finalColor, 1.0);
}
