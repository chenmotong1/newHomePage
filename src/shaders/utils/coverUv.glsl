vec2 coverUV(vec2 uv, vec2 resolution, vec2 texSize) {
  float rs = resolution.x / resolution.y;
  float ts = texSize.x / texSize.y;
  vec2 newUV = uv;
  if (rs > ts) {
    float s = ts / rs;
    newUV.y = uv.y * s + (1.0 - s) * 0.5;
  } else {
    float s = rs / ts;
    newUV.x = uv.x * s + (1.0 - s) * 0.5;
  }
  return newUV;
}
