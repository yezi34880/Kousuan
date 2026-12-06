import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';
import { HOME_BUBBLE_COLORS } from '../const';
import { roundRect } from './leaderboard';

/**
 * 首页场景
 */
export default class HomeScene {
  constructor() {
    this.homeBubbles = [];
    for (let i = 0; i < 15; i++) {
      const size = 30 + Math.random() * 80;
      this.homeBubbles.push({
        size,
        x: Math.random() * SCREEN_WIDTH,
        y: SCREEN_HEIGHT + size + Math.random() * 100,
        color: HOME_BUBBLE_COLORS[i % 6],
        speed: (SCREEN_HEIGHT + 200) / ((8 + Math.random() * 12) * 60),
        scale: 1,
      });
    }
    this.layout();
  }

  layout() {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;
    const cardW = Math.min(W * 0.9, 480);
    this.cardW = cardW;
    this.cardX = (W - cardW) / 2;
    this.cardH = 300;
    this.cardY = H * 0.30;

    const btnW = W * 0.6;
    this.startBtn = { x: (W - btnW) / 2, y: this.cardY + this.cardH + 30, w: btnW, h: 56 };
    const lbW = W * 0.42;
    this.lbBtn = { x: (W - lbW) / 2, y: this.startBtn.y + 72, w: lbW, h: 44 };
  }

  update() {
    this.homeBubbles.forEach((b) => {
      b.y -= b.speed;
      if (b.y < -b.size) {
        b.y = SCREEN_HEIGHT + b.size;
        b.x = Math.random() * SCREEN_WIDTH;
      }
    });
  }

  render(ctx) {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;

    // 装饰泡泡
    ctx.save();
    this.homeBubbles.forEach((b) => {
      const progress = 1 - (b.y / (H + b.size));
      ctx.globalAlpha = Math.max(0, 0.15 * (1 - progress));
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size / 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 标题
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(100,200,255,0.6)';
    ctx.shadowBlur = 30;
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('🫧 20以内口算练习', W / 2, H * 0.14);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#90cdf4';
    ctx.font = '15px sans-serif';
    ctx.fillText('20以内进退位加减法', W / 2, H * 0.14 + 40);

    // 规则卡片
    this.renderRulesCard(ctx);

    // 开始按钮
    this.renderStartButton(ctx);

    // 排行榜按钮
    this.renderLbButton(ctx);
  }

  renderRulesCard(ctx) {
    const { cardX, cardY, cardW, cardH } = this;
    roundRect(ctx, cardX, cardY, cardW, cardH, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();

    let y = cardY + 24;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('📜 游戏规则', cardX + cardW / 2, y);

    // 规则行
    y += 26;
    ctx.textAlign = 'left';
    ctx.font = '13px sans-serif';
    const lx = cardX + 18;
    const rules = [
      ['🎯', '共 30 题，选出正确答案的泡泡即可得分'],
      ['❤️', '初始 5 颗生命，归零则游戏结束'],
      ['✅', '答对：基础 10 分 + 连击加成'],
      ['❌', '答错：0 分，连击归零，扣 1 生命'],
      ['💨', '正确泡泡飘走：连击归零，扣 1 生命'],
    ];
    rules.forEach((r) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${r[0]}  ${r[1]}`, lx, y);
      y += 22;
    });

    // 连击得分表
    y += 6;
    const cols = ['连击数', '1', '2', '3', '5', '10+'];
    const row = ['本题得分', '12', '14', '16', '20', '30'];
    const tableX = cardX + 14;
    const tableW = cardW - 28;
    const colW = tableW / cols.length;
    ctx.textAlign = 'center';
    ctx.font = '12px sans-serif';
    cols.forEach((c, i) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(c, tableX + colW * i + colW / 2, y);
    });
    y += 20;
    row.forEach((c, i) => {
      ctx.fillStyle = i === 5 ? '#fbd38d' : '#ffffff';
      ctx.font = i === 5 ? 'bold 12px sans-serif' : '12px sans-serif';
      ctx.fillText(c, tableX + colW * i + colW / 2, y);
    });

    // 评语等级表
    y += 26;
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.fillText('—— 评语等级 ——', cardX + cardW / 2, y);
    y += 20;
    const grades = ['🏆 口算达人', '🌟 数学高手', '👍 继续加油', '💪 再练练吧'];
    const thresholds = ['≥350', '≥250', '≥150', '<150'];
    const gColW = tableW / 4;
    grades.forEach((g, i) => {
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px sans-serif';
      ctx.fillText(g, tableX + gColW * i + gColW / 2, y);
    });
    y += 18;
    thresholds.forEach((t, i) => {
      ctx.fillStyle = i < 3 ? '#fbd38d' : '#ffffff';
      ctx.font = i < 3 ? 'bold 12px sans-serif' : '12px sans-serif';
      ctx.fillText(t, tableX + gColW * i + gColW / 2, y);
    });
  }

  renderStartButton(ctx) {
    const b = this.startBtn;
    roundRect(ctx, b.x, b.y, b.w, b.h, 28);
    const grad = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    grad.addColorStop(0, '#63b3ed');
    grad.addColorStop(1, '#4299e1');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(66,153,225,0.5)';
    ctx.shadowBlur = 20;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('开始游戏', b.x + b.w / 2, b.y + b.h / 2);
  }

  renderLbButton(ctx) {
    const b = this.lbBtn;
    roundRect(ctx, b.x, b.y, b.w, b.h, 22);
    ctx.fillStyle = 'transparent';
    ctx.strokeStyle = 'rgba(251,191,36,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fbd38d';
    ctx.font = '17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏆 排行榜', b.x + b.w / 2, b.y + b.h / 2);
  }

  handleTouch(x, y) {
    if (hit(this.startBtn, x, y)) return 'start';
    if (hit(this.lbBtn, x, y)) return 'leaderboard';
    return null;
  }
}

function hit(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}
