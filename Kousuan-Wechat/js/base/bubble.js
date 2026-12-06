import { BUBBLE_COLORS } from '../const';

/**
 * 泡泡类
 * 负责自身的上浮、摆动运动和 Canvas 绘制
 */
export default class Bubble {
  constructor(value, x, y, size, colorIndex, speed) {
    this.value = value;
    this.x = x;              // 左上角 x（不含摆动偏移）
    this.y = y;              // 左上角 y
    this.size = size;        // 直径
    this.colorIndex = colorIndex % BUBBLE_COLORS.length;
    this.speed = speed;
    this.wobblePhase = Math.random() * Math.PI * 2;
    this.wobbleSpeed = 0.01 + Math.random() * 0.02;
    this.wobbleAmp = 1 + Math.random() * 2;
    this.dead = false;
  }

  get drawX() {
    return this.x + Math.sin(this.wobblePhase) * this.wobbleAmp;
  }

  // 圆心坐标
  get cx() {
    return this.drawX + this.size / 2;
  }

  get cy() {
    return this.y + this.size / 2;
  }

  get colorOuter() {
    return BUBBLE_COLORS[this.colorIndex].outer;
  }

  update() {
    this.y -= this.speed;
    this.wobblePhase += this.wobbleSpeed;
  }

  // 命中检测（圆形），pad 为额外容差，方便手指点击
  isHit(px, py, pad = 0) {
    const dx = px - this.cx;
    const dy = py - this.cy;
    const r = this.size / 2 + pad;
    return dx * dx + dy * dy <= r * r;
  }

  // 触摸点到圆心的距离平方，用于「取最近」判定
  dist2(px, py) {
    const dx = px - this.cx;
    const dy = py - this.cy;
    return dx * dx + dy * dy;
  }

  render(ctx) {
    const r = this.size / 2;
    const cx = this.cx;
    const cy = this.cy;
    const color = BUBBLE_COLORS[this.colorIndex];

    ctx.save();

    // 外发光
    ctx.shadowColor = color.outer;
    ctx.shadowBlur = 20;

    // 径向渐变球体（高光点偏左上，模拟 circle at 35% 35%）
    const grad = ctx.createRadialGradient(
      cx - r * 0.3, cy - r * 0.3, r * 0.1,
      cx, cy, r
    );
    grad.addColorStop(0, color.inner);
    grad.addColorStop(1, color.outer);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    // 高光点（对应 ::before）
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.32, cy - r * 0.38, r * 0.28, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    // 数字
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(this.size * 0.32)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillText(String(this.value), cx, cy + 1);

    ctx.restore();
  }
}
