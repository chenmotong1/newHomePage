# NewHomePage 构建方案 v2.2

> 综合了 Claude 两次评测 + GPT 两次评测的关键修正

## 一、核心效果

1. **Hero 液态遮罩** — 两层纹理 + 鼠标跟随液态 blob + metaball 融合
2. **滚动过渡** — Hero 内凹消失 + 签名浮现 + 跑马灯反向文字

## 二、技术栈

| 技术 | 用途 |
|------|------|
| Vite | 构建工具 |
| React 18 + TypeScript | UI 框架 |
| Three.js（原生，不用 R3F） | WebGL 渲染 |
| GSAP + ScrollTrigger | 滚动动画 |
| vite-plugin-glsl | 让 Vite 识别 .glsl 文件 |
| @types/three | TS 类型定义 |

## 三、关键工程修正（来自两份 AI 评测）

### 3.1 Shader Aspect Ratio 校正（必须）
UV 是 0-1 正方形空间，画布不是正方形。不校正 → blob 变椭圆。
```glsl
uniform float uAspect;
vec2 uvA = vec2(uv.x * uAspect, uv.y);
vec2 mouseA = vec2(uMouse.x * uAspect, uMouse.y);
float dist = distance(uvA, mouseA);
```

### 3.2 UV Cover 策略（必须）
不加 → 图片被拉伸变形。实现类似 CSS `background-size: cover`：
```glsl
vec2 coverUV(vec2 uv, vec2 resolution, vec2 texSize) {
    float rs = resolution.x / resolution.y;
    float ts = texSize.x / texSize.y;
    vec2 newUV = uv;
    if(rs > ts) { float s = ts/rs; newUV.y = uv.y*s + (1.0-s)*0.5; }
    else { float s = rs/ts; newUV.x = uv.x*s + (1.0-s)*0.5; }
    return newUV;
}
```

### 3.3 GSAP + React 18 StrictMode（必须）
用 `useLayoutEffect` + `gsap.context()` + `ctx.revert()` 清理，防止双注册。
```tsx
useLayoutEffect(() => {
  const ctx = gsap.context(() => {
    ScrollTrigger.create({ trigger: heroRef.current, ... });
  }, heroRef);
  return () => ctx.revert();
}, []);
```

### 3.4 Metaball 除零保护（必须）
```glsl
field += radius / max(distance(p, blob), 0.0001);
```

### 3.5 状态机系统（关键架构）
```ts
type AppState = "hero" | "transition" | "content";
// scroll < 0.4 → hero, 0.4~1.0 → transition, > 1.0 → content
```
shader 和 DOM 都根据 state 改行为，而不是各自监听 scroll。

### 3.6 Metaball 视觉层次（高光/阴影/Fresnel）
单层 `mix()` 看起来像滤镜不像液体。需要 edge/core 分离 + highlight + shadow + fresnel：
```glsl
float edge = smoothstep(1.0, 1.2, field);
float core = smoothstep(1.1, 1.3, field);
vec3 base = mix(tex1.rgb, tex2.rgb, core);
vec3 highlight = vec3(1.0) * pow(edge, 6.0);
float fresnel = pow(1.0 - edge, 3.0);
vec3 finalColor = base + highlight + fresnel * 0.2;
```

### 3.7 Canvas Resize 处理
监听 resize，同步更新 renderer、camera、uAspect uniform。

### 3.8 资源加载系统
先加载纹理 → ready → 显示 Hero，防止白屏。

### 3.9 颜色管理（Color Space）（v2.2 新增）
不加 → 颜色发灰、对比不对、和设计稿差距大。
```ts
// createRenderer.ts
renderer.outputColorSpace = THREE.SRGBColorSpace;

// loader.ts 纹理加载完成后
texture.colorSpace = THREE.SRGBColorSpace;
```

### 3.10 性能降级策略（v2.2 新增）
4K 屏、集显 Mac 等设备不降级会卡顿甚至崩溃。
```ts
// Phase 2 初始化时检测
const isLow = window.devicePixelRatio > 1.5;
renderer.setPixelRatio(isLow ? 1 : 1.5);

// BlobSystem.ts
const MAX_BLOBS = isLow ? 2 : 5;

// fragment.glsl
#ifdef LOW_QUALITY
  // 简化 fbm 循环次数
#endif
```

## 四、构建阶段（骨架优先）

| Phase | 内容 | 状态 | 完成验证标准 |
|-------|------|------|------------|
| 0 | 环境验证（node -v, vite 能跑） | 待开始 | |
| 1 | 脚手架 + 全部依赖 + vite-plugin-glsl 配置 | 待开始 | |
| 2 | Three.js 画布 + resize 系统 + 基础渲染 | 待开始 | |
| 3 | 双纹理加载（loader 系统）+ 基础圆形 mask | 待开始 | ⚠️ 用方向性图验证 UV 方向（防上下颠倒） |
| 4 | **Scroll 骨架 + 状态机**（hero/transition/content） | 待开始 | ⚠️ console.log(state) 输出正确切换，uScroll 与状态同步 |
| 5 | GSAP ScrollTrigger 集成（Hero 缩放 + 过渡层 blur + 签名浮现） | 待开始 | |
| 6 | 跑马灯文字（Marquee） | 待开始 | ⚠️ 验证 prefers-reduced-motion |
| 7 | FBM 噪声升级 blob 边缘 + aspect ratio + UV cover | 待开始 | |
| 8 | 流体扭曲效果 | 待开始 | |
| 9 | Metaball 多 blob + 视觉层次 | 待开始 | ⚠️ MAX_BLOBS=5，不足填(-999,-999) |
| 10 | 弹簧物理鼠标系统（含 velocity 分量） | 待开始 | |
| 11 | 参数调优 + easing 节奏控制 + 视觉打磨 | 待开始 | |
| 12 | （可选）RenderTarget 后处理：bloom + 色差 | 待开始 | |

**为什么 Phase 4 提前？**
GPT 评测指出：先做效果再拼页面 → scroll 和 WebGL 不同步、DOM 层级混乱。
正确做法：先搭页面骨架（scroll + 状态机），再填视觉效果。

## 五、文件结构

```
D:\newHomePage\
├── public/textures/         # 占位图 → 后续替换汉堡/炸裂
├── src/
│   ├── core/                # Three.js 基础
│   │   ├── createRenderer.ts
│   │   ├── createScene.ts
│   │   └── createMesh.ts
│   ├── systems/             # 核心系统
│   │   ├── state.ts         # 状态机 (hero/transition/content)
│   │   ├── input.ts         # 统一输入层（mouse + scroll 合一）
│   │   ├── loader.ts        # 资源加载 (防白屏)
│   │   ├── resize.ts        # 统一 resize 管理
│   │   ├── PhysicsMouse.ts  # 弹簧物理鼠标（含 velocity，读 input）
│   │   ├── BlobSystem.ts    # 多 blob 管理（上限 MAX_BLOBS，性能降级）
│   │   └── raf.ts           # 统一 RAF 管理器（含 dt）
│   ├── shaders/
│   │   ├── vertex.glsl
│   │   ├── fragment.glsl
│   │   └── utils/
│   │       └── coverUv.glsl # UV cover 函数
│   ├── components/
│   │   ├── HeroSection.tsx   # Hero 容器 (WebGL + DOM 叠层)
│   │   ├── WebGLCanvas.tsx   # Three.js 画布
│   │   ├── MarqueeText.tsx   # 反向滚动文字
│   │   └── Signature.tsx     # 签名浮现
│   ├── lib/
│   │   └── lerp.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/build-plan.md
├── logs/dev-log.md
├── index.html, package.json, tsconfig.json, vite.config.ts
```

## 六、纹理格式决策

- 底层图 (base.jpg)：JPG，等比填满画布，需 cover UV
- 上层图 (overlay.png)：PNG，等比填满画布，需 cover UV
- 占位阶段用 picsum.photos 或纯色渐变

## 七、完整依赖清单

```
dependencies:
  react, react-dom
  three
  gsap

devDependencies:
  typescript
  @types/react, @types/react-dom, @types/three
  vite
  @vitejs/plugin-react
  vite-plugin-glsl
```

## 八、vite.config.ts 配置要点

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import glsl from 'vite-plugin-glsl'

export default defineConfig({
  plugins: [react(), glsl()]
})
```

## 九、关键参数（待调优）

| 参数 | 范围 | 说明 |
|------|------|------|
| blob radius | 0.2-0.3 | 遮罩大小 |
| noise strength | 0.1-0.2 | 边缘变形程度 |
| spring stiffness | 0.08-0.15 | 鼠标跟随弹力 |
| damping | 0.75-0.85 | 鼠标跟随阻尼 |
| flow strength | 0.1-0.15 | 流体扭曲强度 |
| metaball threshold | 0.8-1.2 | 融合阈值 |
| scroll scale | 1→0.7 | Hero 缩放范围 |
| scroll lerp | 0.08 | 滚动平滑系数 |

## 十、风险与缓解

| 风险 | 缓解措施 |
|------|----------|
| Shader 复杂度 | 分阶段构建，每步可回退 |
| 图片加载失败 | loader 系统 + loading 状态 |
| blob 变椭圆 | aspect ratio 校正 |
| 图片拉伸 | UV cover 策略 |
| GSAP StrictMode 双注册 | useLayoutEffect + context 清理 |
| Metaball 除零崩溃 | max(d, 0.0001) |
| 白屏闪烁 | 资源加载系统 |
| 会话中断丢失进度 | 每步保存日志 + 记忆 |
| 颜色发灰 | SRGBColorSpace 颜色管理 |
| 4K屏/集显卡顿 | 性能自动降级策略 |

## 十一、后续改造

复现验证后：替换纹理(汉堡/炸裂) → 替换文字(美味1165) → 暖色配色 → 堂食/外带按钮 → 接入点餐系统

## 十二、遗漏修正清单（v2.1 — 来自 Claude 第二次评测）

### 会导致 Bug 的（必须修）

#### 12.1 Three.js UV 翻转问题
Three.js r152+ 的 PlaneGeometry UV v 分量默认翻转 → 图片上下颠倒。
```glsl
// fragment.glsl 开头必须加
vec2 uv = vUv;
uv.y = 1.0 - uv.y; // 翻转
```
**验证时机：** Phase 3 完成后，用一张有方向性的图（文字图）验证 UV 方向。

#### 12.2 uResolution 和 uTexSize uniform 漏写
coverUV() 函数需要这两个参数，但 v2 方案未列入。
- `uResolution`：当前画布像素尺寸，resize 时更新
- `uTexSize`：纹理原始像素尺寸，纹理加载完成后从 texture.image 读取
```ts
// loader.ts 加载完成回调
loader.load(url, (texture) => {
  material.uniforms.uTexSize.value.set(
    texture.image.width,
    texture.image.height
  );
});
```
resize.ts 需同步更新 uResolution（不只是 uAspect）。

#### 12.3 GLSL 不支持动态数组长度
blob 数量必须预声明最大值：
```glsl
#define MAX_BLOBS 5
uniform vec2 uBlobs[MAX_BLOBS];
uniform float uBlobRadii[MAX_BLOBS];
uniform int uBlobCount;
```
JS 侧始终传满 MAX_BLOBS 个值，不足的填 `(-999, -999)` 让它们远离画面。
BlobSystem.ts 的 blob 数量 ≤ MAX_BLOBS。

### 会影响效果质量的（应该修）

#### 12.4 弹簧物理缺 velocity 分量
没有 vx/vy，blob 不会"甩出去再弹回来"，只是普通缓动。
```ts
interface BlobState {
  x: number; y: number;         // 当前位置
  vx: number; vy: number;       // 速度（关键！）
  targetX: number; targetY: number; // 目标（鼠标位置）
}
// 每帧更新
const ax = (state.targetX - state.x) * stiffness;
state.vx = (state.vx + ax) * damping;
state.x += state.vx;
// 速度传给 shader，用于 blob 拉伸变形
material.uniforms.uVelocity.value.set(state.vx, state.vy);
```

#### 12.5 跑马灯 prefers-reduced-motion
```css
@media (prefers-reduced-motion: reduce) {
  .marquee-track { animation: none; }
}
```

### 架构建议（值得加入）

#### 12.6 统一 RAF 管理器
避免多个 requestAnimationFrame 并行，用 dt（delta time）使效果与帧率无关：
```ts
// src/systems/raf.ts
const callbacks: Set<(dt: number) => void> = new Set();
let last = 0;
function tick(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05); // 防失焦跳帧
  last = now;
  callbacks.forEach(cb => cb(dt));
  requestAnimationFrame(tick);
}
export const raf = {
  add: (cb) => callbacks.add(cb),
  remove: (cb) => callbacks.delete(cb),
  start: () => requestAnimationFrame(tick)
};
```

#### 12.7 Phase 4 → Phase 5 验证节点
GSAP ScrollTrigger 的 scrub 值直接影响状态机切换时机，Phase 4 完成后必须验证：
- [ ] console.log(state) 在滚动时正确输出 hero → transition → content
- [ ] Hero DOM 元素随 scroll 进度变化
- [ ] WebGL canvas 的 uScroll uniform 与状态同步

## 十三、完整 Uniform 清单

| Uniform | 类型 | 来源 | 更新时机 |
|---------|------|------|----------|
| uTexture1 | sampler2D | loader.ts | 加载完成 |
| uTexture2 | sampler2D | loader.ts | 加载完成 |
| uMouse | vec2 | PhysicsMouse.ts | 每帧 |
| uTime | float | raf.ts | 每帧 |
| uScroll | float | input.ts | 每帧 |
| uAspect | float | resize.ts | resize |
| uResolution | vec2 | resize.ts | resize |
| uTexSize1 | vec2 | loader.ts | 加载完成 |
| uTexSize2 | vec2 | loader.ts | 加载完成 |
| uBlobs[5] | vec2 array | BlobSystem.ts | 每帧 |
| uBlobRadii[5] | float array | BlobSystem.ts | 每帧 |
| uBlobCount | int | BlobSystem.ts | 初始化 |
| uVelocity | vec2 | PhysicsMouse.ts | 每帧 |

## 十四、v2.2 修正清单（来自 GPT 第二次评测）

### 已纳入方案的修正

#### 14.1 颜色管理 Color Space（必须，最简单但最致命）
```ts
renderer.outputColorSpace = THREE.SRGBColorSpace;  // Phase 2
texture.colorSpace = THREE.SRGBColorSpace;          // Phase 3
```
不加 → 颜色发灰、对比不对。

#### 14.2 性能降级策略（必须）
- Phase 2 初始化时检测 DPR，自动降级
- BlobSystem 根据 `isLow` 调整 MAX_BLOBS（2 或 5）
- Shader 可选 `LOW_QUALITY` 预编译宏简化计算

#### 14.3 统一输入层 input.ts（架构提升）
```ts
// systems/input.ts — 所有系统只读这一个对象
export const input = {
  mouse: { x: 0.5, y: 0.5, vx: 0, vy: 0 },
  scroll: { current: 0, target: 0 }
};
```
替代原来分开的 scroll.ts。数据流：input → state → render。

#### 14.4 Hero→内容过渡层（视觉连续性）
Phase 5 中明确：Hero 消失不是直接跳变，而是 `backdrop-filter: blur(20px)` + `opacity` 渐变过渡，避免视觉"断裂"。

#### 14.5 Easing 节奏控制（Phase 11 调优）
scrollNorm、blob 强度等参数不使用线性映射，加 easeInOut：
```ts
function easeInOut(t: number) {
  return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
}
```

#### 14.6 RenderTarget 后处理（Phase 12 可选升级）
Scene → RenderTarget → 全屏 quad 后处理 shader：
- Bloom（微光）
- Chromatic aberration（色差）
- 这是"所有高级网站质感的来源"
- 基础效果跑通后再加，不阻塞主线

#### 14.7 调试系统（开发工具）
开发阶段用 `window.debug` 对象暴露参数，方便浏览器控制台实时调参：
```ts
window.debug = { blobRadius: 0.25, flow: 0.1, ... };
```
不需要单独 Phase，随代码一起写入。

### 未纳入的（当前项目不需要）
- 移动端触摸/陀螺仪（用户明确只做桌面端）
