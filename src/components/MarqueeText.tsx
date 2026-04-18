const items = [
  "新鲜美味",
  "即刻享用",
  "堂食 · 外带",
  "品质之选",
  "用心烹饪",
  "美味1165",
  "新鲜美味",
  "即刻享用",
  "堂食 · 外带",
  "品质之选",
  "用心烹饪",
  "美味1165",
];

export default function MarqueeText() {
  return (
    <div
      style={{
        overflow: "hidden",
        background: "#f0ebe3",
        padding: "2rem 0",
        position: "relative",
        zIndex: 1,
      }}
    >
      {/* 向左滚动 */}
      <div className="marquee-track marquee-left">
        {items.map((text, i) => (
          <span
            key={`l${i}`}
            style={{
              display: "inline-block",
              padding: "0 2rem",
              fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
              fontWeight: 800,
              color: "rgba(42,26,10,0.15)",
              whiteSpace: "nowrap",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {text}
          </span>
        ))}
      </div>

      {/* 向右滚动 */}
      <div
        className="marquee-track marquee-right"
        style={{ marginTop: "1rem" }}
      >
        {items.map((text, i) => (
          <span
            key={`r${i}`}
            style={{
              display: "inline-block",
              padding: "0 2rem",
              fontSize: "clamp(1.5rem, 3vw, 2.5rem)",
              fontWeight: 800,
              color: "rgba(42,26,10,0.1)",
              whiteSpace: "nowrap",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
