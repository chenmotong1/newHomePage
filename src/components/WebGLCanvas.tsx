import { useRef, useEffect, useState } from "react";
import { createRenderer } from "../core/createRenderer";
import { createScene } from "../core/createScene";
import { createMesh } from "../core/createMesh";
import { initResize } from "../systems/resize";
import { loadTextures } from "../systems/loader";
import { input, initInput } from "../systems/input";
import { updateState, state } from "../systems/state";
import { raf } from "../systems/raf";
import { BlobSystem } from "../systems/BlobSystem";
import { lerp, easeInOut } from "../lib/lerp";

export default function WebGLCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 初始化输入系统
    initInput();

    // 创建 Three.js 核心
    const renderer = createRenderer();
    container.appendChild(renderer.domElement);
    const { scene, camera } = createScene();
    const { mesh, material } = createMesh();
    scene.add(mesh);

    // 初始化 blob 系统
    const blobSystem = new BlobSystem();

    // 初始化 resize
    initResize(renderer, material);

    // 加载纹理
    loadTextures(
      ["/textures/base.png", "/textures/overlay.png"],
      material
    ).then(([tex1, tex2]) => {
      material.uniforms.uTexture1.value = tex1;
      material.uniforms.uTexture2.value = tex2;
      setReady(true);
    });

    // 动画循环
    function tick(dt: number) {
      // 鼠标平滑
      input.mouse.x = lerp(input.mouse.x, input.mouse.targetX, 0.1);
      input.mouse.y = lerp(input.mouse.y, input.mouse.targetY, 0.1);

      // 滚动平滑
      input.scroll.current = lerp(
        input.scroll.current,
        input.scroll.target,
        0.08
      );
      const rawScrollNorm = input.scroll.current / window.innerHeight;
      const scrollNorm = easeInOut(Math.min(rawScrollNorm, 1.5));
      updateState(rawScrollNorm);

      // 更新 blob 物理
      blobSystem.setTarget(input.mouse.x, input.mouse.y);
      blobSystem.update(dt);

      // 更新 blob uniforms
      const blobs = blobSystem.blobs;
      const radii = blobSystem.getRadii();
      for (let i = 0; i < 5; i++) {
        material.uniforms.uBlobs.value[i].set(blobs[i].x, blobs[i].y);
        material.uniforms.uBlobRadii.value[i] = radii[i];
      }

      // 更新其他 uniforms
      material.uniforms.uTime.value += dt;
      material.uniforms.uScroll.value = scrollNorm;

      const vel = blobSystem.getVelocity();
      material.uniforms.uVelocity.value.set(vel.vx * 60, vel.vy * 60);

      // Hero 缩放（滚动驱动）— 向内收缩
      const heroScale = state.current === "hero"
        ? 1 - scrollNorm * 0.35
        : 0.6 - (scrollNorm - 0.4) * 0.12;
      mesh.scale.set(heroScale, heroScale, 1);

      // Canvas opacity — fade out in content state
      const canvasOpacity = state.current === "content"
        ? Math.max(0.3, 1 - (scrollNorm - 1.0) * 0.5)
        : 1;
      renderer.domElement.style.opacity = String(canvasOpacity);

      renderer.render(scene, camera);
    }

    raf.add(tick);

    return () => {
      raf.remove(tick);
      raf.stop();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={containerRef} style={{ position: "fixed", inset: 0, zIndex: 0 }}>
      {!ready && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#faf6f0",
            color: "rgba(42,26,10,0.5)",
            fontSize: "1rem",
            letterSpacing: "0.1em",
          }}
        >
          Loading...
        </div>
      )}
    </div>
  );
}
