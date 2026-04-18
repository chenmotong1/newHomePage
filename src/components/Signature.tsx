import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Signature() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const line1 = useRef<HTMLParagraphElement>(null);
  const line2 = useRef<HTMLHeadingElement>(null);
  const line3 = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 90%",
          end: "bottom bottom",
          scrub: 1,
        },
      });

      const from3D = {
        x: "-45vw",
        y: "25vh",
        z: -400,
        rotateY: 40,
        rotateX: -20,
        opacity: 0,
        scale: 0.5,
      };
      const to3D = {
        x: 0,
        y: 0,
        z: 0,
        rotateY: 0,
        rotateX: 0,
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: "power3.out",
      };

      // 三行文字依次 3D 浮入
      tl.fromTo(line1.current, from3D, to3D)
        .fromTo(line2.current, from3D, { ...to3D, duration: 0.9 }, "-=0.65")
        .fromTo(line3.current, from3D, { ...to3D, duration: 0.9 }, "-=0.65")
        // 按钮从下浮入
        .fromTo(
          btnRef.current,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
          "-=0.3"
        )
        // 标语 3D 浮入
        .fromTo(
          taglineRef.current,
          {
            x: "15vw",
            y: 40,
            z: -300,
            rotateY: -30,
            rotateX: 15,
            opacity: 0,
            scale: 0.5,
          },
          {
            x: 0,
            y: 0,
            z: 0,
            rotateY: 0,
            rotateX: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.4"
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "#f5f0e8",
        position: "relative",
        zIndex: 1,
        perspective: 1200,
        overflow: "hidden",
      }}
    >
      {/* 三行文字 — 页面中间偏上 */}
      <div
        style={{
          textAlign: "center",
          transformStyle: "preserve-3d",
          marginTop: "26vh",
        }}
      >
        <p
          ref={line1}
          style={{
            fontSize: "clamp(0.75rem, 1vw, 0.9rem)",
            textTransform: "uppercase",
            letterSpacing: "0.3em",
            color: "rgba(42,26,10,0.3)",
            marginBottom: "1rem",
          }}
        >
          SINCE 2026
        </p>
        <h1
          ref={line2}
          style={{
            color: "#2a1a0a",
            fontSize: "clamp(2.5rem, 8vw, 6rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontStyle: "italic",
            lineHeight: 1,
          }}
        >
          美味1165
        </h1>
        <p
          ref={line3}
          style={{
            marginTop: "1.5rem",
            color: "rgba(42,26,10,0.25)",
            fontSize: "0.85rem",
            letterSpacing: "0.15em",
          }}
        >
          用心烹饪 · 品质之选
        </p>
      </div>

      {/* 按钮 + 标语 — 偏下 */}
      <div
        style={{
          marginTop: "12rem",
          position: "relative",
          transformStyle: "preserve-3d",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <p
          ref={taglineRef}
          style={{
            position: "absolute",
            bottom: "calc(100% + 1rem)",
            right: "-6rem",
            fontSize: "clamp(0.8rem, 1.2vw, 1rem)",
            fontWeight: 600,
            letterSpacing: "0.12em",
            color: "rgba(42,26,10,0.45)",
            whiteSpace: "nowrap",
            fontStyle: "italic",
          }}
        >
          1165出品，必属精品
        </p>
        <div ref={btnRef}>
          <button
            onClick={() => {
              window.location.href = import.meta.env.VITE_ORDERING_SYSTEM_URL || "http://localhost:3000";
            }}
            style={{
              padding: "0.9rem 2.8rem",
              fontSize: "1rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              color: "#fff",
              background: "linear-gradient(135deg, #c47a0a, #a86008)",
              border: "none",
              borderRadius: "50px",
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(196, 122, 10, 0.3)",
              transition: "transform 0.25s, box-shadow 0.25s, background 0.35s",
            }}
            onMouseEnter={(e) => {
              const b = e.currentTarget;
              b.style.transform = "scale(1.05)";
              b.style.background = "linear-gradient(135deg, #d44a2a, #b83820)";
              b.style.boxShadow = "0 6px 28px rgba(212, 74, 42, 0.4)";
            }}
            onMouseLeave={(e) => {
              const b = e.currentTarget;
              b.style.transform = "scale(1)";
              b.style.background = "linear-gradient(135deg, #c47a0a, #a86008)";
              b.style.boxShadow = "0 4px 20px rgba(196, 122, 10, 0.3)";
            }}
          >
            进入点餐系统
          </button>
        </div>
      </div>
    </div>
  );
}
