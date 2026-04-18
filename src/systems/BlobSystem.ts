const MAX_BLOBS = 5;

// 开发调试默认值
const DEFAULTS = {
  stiffness: 0.12,
  damping: 0.82,
  mainRadius: 0.05,
  trailRadius: 0.025,
  trailOffset: 0.08,
};

interface BlobState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
}

export class BlobSystem {
  blobs: BlobState[];
  stiffness: number;
  damping: number;
  mainRadius: number;
  trailRadius: number;

  constructor() {
    const d = (window as unknown as { debug?: Record<string, number> }).debug;
    this.stiffness = d?.blobRadius ? DEFAULTS.stiffness : DEFAULTS.stiffness;
    this.damping = DEFAULTS.damping;
    this.mainRadius = DEFAULTS.mainRadius;
    this.trailRadius = DEFAULTS.trailRadius;

    this.blobs = Array.from({ length: MAX_BLOBS }, () => ({
      x: 0.5,
      y: 0.5,
      vx: 0,
      vy: 0,
      targetX: 0.5,
      targetY: 0.5,
    }));
  }

  /** 设置主 blob 目标（跟随鼠标） */
  setTarget(x: number, y: number): void {
    this.blobs[0].targetX = x;
    this.blobs[0].targetY = y;
  }

  /** 每帧更新物理 */
  update(dt: number): void {
    const dtScale = Math.min(dt * 60, 3); // 归一化到 60fps
    const d = (window as unknown as { debug?: Record<string, number> }).debug;
    const stiff = d?.stiffness ?? this.stiffness;
    const damp = this.damping;

    for (let i = 0; i < MAX_BLOBS; i++) {
      const b = this.blobs[i];
      let tx: number, ty: number;

      if (i === 0) {
        // 主 blob 跟随鼠标
        tx = b.targetX;
        ty = b.targetY;
      } else {
        // 次级 blob 跟随前一个 blob（链式延迟 + 偏移）
        const prev = this.blobs[i - 1];
        const angle = (i * Math.PI * 2) / (MAX_BLOBS - 1) + performance.now() * 0.001;
        const offset = DEFAULTS.trailOffset * (1 + i * 0.3);
        tx = prev.x + Math.cos(angle) * offset;
        ty = prev.y + Math.sin(angle) * offset;
      }

      const ax = (tx - b.x) * stiff;
      const ay = (ty - b.y) * stiff;

      b.vx = (b.vx + ax * dtScale) * damp;
      b.vy = (b.vy + ay * dtScale) * damp;

      b.x += b.vx * dtScale;
      b.y += b.vy * dtScale;
    }
  }

  /** 获取速度（主 blob） */
  getVelocity(): { vx: number; vy: number } {
    return { vx: this.blobs[0].vx, vy: this.blobs[0].vy };
  }

  /** 获取 radii 数组（主 blob 大，trail blob 小） */
  getRadii(): number[] {
    return Array.from({ length: MAX_BLOBS }, (_, i) =>
      i === 0 ? this.mainRadius : this.trailRadius * (1 - i * 0.15)
    );
  }
}
