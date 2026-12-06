import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

const LB_KEY = 'bubble_leaderboard';
const LB_MAX = 20;

export function getLeaderboard() {
  try {
    return wx.getStorageSync(LB_KEY) || [];
  } catch (e) {
    return [];
  }
}

export function saveToLeaderboard(record) {
  const lb = getLeaderboard();
  lb.push(record);
  lb.sort((a, b) => b.score - a.score || a.totalElapsed - b.totalElapsed);
  if (lb.length > LB_MAX) lb.length = LB_MAX;
  try {
    wx.setStorageSync(LB_KEY, lb);
  } catch (e) {
    // ignore
  }
}

export function clearLeaderboard() {
  try {
    wx.removeStorageSync(LB_KEY);
  } catch (e) {
    // ignore
  }
}

/**
 * 排行榜场景
 */
export default class LeaderboardScene {
  constructor() {
    this.scrollY = 0;
    this.contentHeight = 0;
    this.layout();
  }

  layout() {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;
    this.cardX = W * 0.05;
    this.cardW = W * 0.9;
    this.cardY = H * 0.1;
    this.cardH = H * 0.8;
    this.rowH = 104;
    this.listTop = this.cardY + 64;
    this.listBottom = this.cardY + this.cardH - 70;
    this.listHeight = this.listBottom - this.listTop;

    // 底部按钮
    const by = this.cardY + this.cardH - 50;
    this.closeBtn = { x: W / 2 - 150, y: by, w: 130, h: 40 };
    this.clearBtn = { x: W / 2 + 20, y: by, w: 130, h: 40 };
  }

  onShow() {
    this.scrollY = 0;
    this.list = getLeaderboard();
    this.contentHeight = this.list.length * this.rowH;
  }

  render(ctx) {
    const W = SCREEN_WIDTH;

    // 遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, SCREEN_HEIGHT);

    // 卡片
    roundRect(ctx, this.cardX, this.cardY, this.cardW, this.cardH, 20);
    const cardGrad = ctx.createLinearGradient(this.cardX, this.cardY, this.cardX + this.cardW, this.cardY + this.cardH);
    cardGrad.addColorStop(0, '#1a2a4a');
    cardGrad.addColorStop(1, '#2a3a5a');
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 标题
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏆 排行榜', W / 2, this.cardY + 34);

    // 列表（裁剪区域内滚动）
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.cardX, this.listTop, this.cardW, this.listHeight);
    ctx.clip();

    if (!this.list || this.list.length === 0) {
      ctx.fillStyle = '#718096';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('还没有挑战记录', W / 2, this.listTop + this.listHeight / 2 - 12);
      ctx.fillText('快去玩一局吧！🫧', W / 2, this.listTop + this.listHeight / 2 + 14);
    } else {
      this.list.forEach((r, i) => {
        this.renderRow(ctx, r, i);
      });
    }
    ctx.restore();

    // 底部按钮
this.drawButton(ctx, this.closeBtn, '关闭', 'rgba(255,255,255,0.2)', '#90cdf4');
      this.drawButton(ctx, this.clearBtn, '清空记录', 'rgba(252,129,129,0.3)', '#fc8181');
  }

  renderRow(ctx, r, i) {
    const x = this.cardX + 12;
    const w = this.cardW - 24;
    const y = this.listTop + i * this.rowH - this.scrollY + 4;
    const h = this.rowH - 8;

    if (y + h < this.listTop || y > this.listBottom) return; // 视口外跳过

    // 背景
    let bg = 'rgba(255,255,255,0.04)';
    let border = null;
    if (i === 0) { bg = 'rgba(251,191,36,0.12)'; border = 'rgba(251,191,36,0.2)'; }
    else if (i === 1) { bg = 'rgba(192,192,192,0.08)'; border = 'rgba(192,192,192,0.15)'; }
    else if (i === 2) { bg = 'rgba(205,127,50,0.08)'; border = 'rgba(205,127,50,0.15)'; }
    roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = bg;
    ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.stroke(); }

    // 名次/奖牌
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1);
    const medalColor = i === 0 ? '#fbbf24' : i === 1 ? '#e2e8f0' : i === 2 ? '#e09850' : '#cbd5e0';
    ctx.fillStyle = medalColor;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(medal, x + 26, y + 32);

    const dx = x + 52;

    // 评语（第一行左侧）
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(r.grade || '', dx, y + 28);

    // 分数（第一行右侧）
    ctx.textAlign = 'right';
    ctx.fillStyle = '#90cdf4';
    ctx.font = '13px sans-serif';
    ctx.fillText('分', x + w - 14, y + 27);
    ctx.fillStyle = '#fbd38d';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`${r.score}`, x + w - 34, y + 30);

    // 统计（第二行，拆分为带颜色的分段，避免超长溢出）
    const totalQ = (r.correctCount || 0) + (r.wrongCount || 0);
    const m = String(Math.floor(r.totalElapsed / 60)).padStart(2, '0');
    const s = String(r.totalElapsed % 60).padStart(2, '0');

    ctx.textAlign = 'left';
    ctx.font = '13px sans-serif';
    const stats = [
      { label: '答题 ', value: `${totalQ}`, color: '#ffffff' },
      { label: '对 ', value: `${r.correctCount || 0}`, color: '#68d391' },
      { label: '错 ', value: `${r.wrongCount || 0}`, color: '#fc8181' },
      { label: '正确率 ', value: `${r.accuracy}%`, color: '#90cdf4' },
    ];
    let sx = dx;
    stats.forEach((seg) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(seg.label, sx, y + 54);
      sx += ctx.measureText(seg.label).width;
      ctx.fillStyle = seg.color;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(seg.value, sx, y + 54);
      sx += ctx.measureText(seg.value).width + 12;
      ctx.font = '13px sans-serif';
    });

    // 用时 + 时间（第三行）
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px sans-serif';
    ctx.fillText(`⏱ ${m}:${s}`, dx, y + 76);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(r.time || '', x + w - 14, y + 76);
  }

  drawButton(ctx, btn, text, borderColor, textColor) {
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 20);
    ctx.fillStyle = 'transparent';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, btn.x + btn.w / 2, btn.y + btn.h / 2);
  }

  onScroll(dy) {
    this.scrollY += dy;
    const max = Math.max(0, this.contentHeight - this.listHeight);
    if (this.scrollY < 0) this.scrollY = 0;
    if (this.scrollY > max) this.scrollY = max;
  }

  // 返回被点击的动作名，或 null
  handleTouch(x, y) {
    if (hit(this.closeBtn, x, y)) return 'close';
    if (hit(this.clearBtn, x, y)) return 'clear';
    return null;
  }
}

function hit(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export { roundRect };
