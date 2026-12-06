/**
 * 特效管理：爆裂粒子 + 飘分文字
 */

class Particle {
  constructor(x, y, color) {
    const size = 20 + Math.random() * 30;
    this.x = x + (Math.random() - 0.5) * 60;
    this.y = y + (Math.random() - 0.5) * 60;
    this.size = size;
    this.color = color;
    this.life = 0;
    this.maxLife = 30; // ~0.5s @60fps
  }

  get done() {
    return this.life >= this.maxLife;
  }

  update() {
    this.life++;
  }

  render(ctx) {
    const t = this.life / this.maxLife;
    let scale, alpha;
    if (t < 0.5) {
      scale = 1 + (0.8 * t / 0.5);
      alpha = 1 - 0.4 * (t / 0.5);
    } else {
      scale = 1.8 + 0.7 * ((t - 0.5) / 0.5);
      alpha = 0.6 * (1 - (t - 0.5) / 0.5);
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, (this.size / 2) * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

class FloatText {
  constructor(x, y, text, type) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.type = type; // 'correct' | 'wrong'
    this.life = 0;
    this.maxLife = 60; // ~1s
  }

  get done() {
    return this.life >= this.maxLife;
  }

  update() {
    this.life++;
  }

  render(ctx) {
    const t = this.life / this.maxLife;
    const offsetY = -80 * t;
    const scale = 1 + 0.3 * t;
    const alpha = 1 - t;
    const color = this.type === 'correct' ? '#68d391' : '#fc8181';
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.font = `bold ${Math.round(28 * scale)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.text, this.x, this.y + offsetY);
    ctx.restore();
  }
}

let instance;

export default class Effects {
  constructor() {
    if (instance) return instance;
    instance = this;
    this.particles = [];
    this.texts = [];
  }

  reset() {
    this.particles = [];
    this.texts = [];
  }

  burst(x, y, colorOuter) {
    for (let i = 0; i < 5; i++) {
      this.particles.push(new Particle(x, y, colorOuter || 'rgba(255,255,255,0.5)'));
    }
  }

  floatText(x, y, text, type) {
    this.texts.push(new FloatText(x, y, text, type));
  }

  update() {
    this.particles.forEach((p) => p.update());
    this.texts.forEach((t) => t.update());
    this.particles = this.particles.filter((p) => !p.done);
    this.texts = this.texts.filter((t) => !t.done);
  }

  render(ctx) {
    this.particles.forEach((p) => p.render(ctx));
    this.texts.forEach((t) => t.render(ctx));
  }
}
