import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import WebGLCanvas from "./WebGLCanvas";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Hero 内容随滚动淡出
      gsap.to(heroContentRef.current, {
        opacity: 0,
        y: -50,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "40% top",
          scrub: true,
        },
      });

      // 过渡层：blur + opacity 渐变（方案 v2.2 §14.4）
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0, backdropFilter: "blur(0px)" },
        {
          opacity: 1,
          backdropFilter: "blur(20px)",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "30% top",
            end: "60% top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} style={{ height: "200vh", position: "relative" }}>
      {/* WebGL 固定背景层 */}
      <WebGLCanvas />

      {/* Hero 标题内容 */}
      <div
        ref={heroContentRef}
        style={{
          position: "relative",
          zIndex: 2,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#2a1a0a",
          pointerEvents: "none",
        }}
      >
        <p
          style={{
            fontSize: "clamp(0.8rem, 1.2vw, 1rem)",
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            color: "rgba(42,26,10,0.4)",
            marginBottom: "1.5rem",
          }}
        >
          网络点餐系统
        </p>
        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 5rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
          }}
        >
          美味1165
        </h1>
        <p
          style={{
            marginTop: "1.5rem",
            color: "rgba(42,26,10,0.3)",
            fontSize: "0.85rem",
            letterSpacing: "0.1em",
          }}
        >
          移动鼠标探索
        </p>
      </div>

      {/* 过渡遮罩层（blur 渐变） */}
      <div
        ref={overlayRef}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 3,
          background: "rgba(250, 246, 240, 0.6)",
          pointerEvents: "none",
          opacity: 0,
        }}
      />
    </section>
  );
}
