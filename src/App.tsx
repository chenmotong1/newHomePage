import HeroSection from "./components/HeroSection";
import MarqueeText from "./components/MarqueeText";
import Signature from "./components/Signature";

// 开发调试系统
declare global {
  interface Window {
    debug: Record<string, number>;
  }
}
window.debug = { blobRadius: 0.05, flow: 0.08, stiffness: 0.12 };

export default function App() {
  return (
    <>
      <HeroSection />
      <MarqueeText />
      <Signature />
    </>
  );
}
