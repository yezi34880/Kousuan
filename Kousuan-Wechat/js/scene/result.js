import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';
import { MAX_LIVES } from '../const';
import { roundRect } from './leaderboard';

/**
 * 结算场景
 */
export default class ResultScene {
  constructor() {
    this.stats = null;
    this.layout();
  }

  layout() {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;
    const cardW = Math.min(W * 0.9, 420);
    this.cardW = cardW;
    this.cardX = (W - cardW) / 2;
    this.cardH = 470;
    this.cardY = (H - this.cardH) / 2;

    const bw = cardW * 0.6;
    this.restartBtn = { x: this.cardX + (cardW - bw) / 2, y: this.cardY + this.cardH - 110, w: bw, h: 48 };
    const hw = cardW * 0.4;
    this.homeBtn = { x: this.cardX + (cardW - hw) / 2, y: this.cardY + this.cardH - 52, w: hw, h: 40 };
  }

  // 根据 databus 计算统计信息
  compute(databus) {
    const totalElapsed = Math.floor((Date.now() - databus.gameStartTime) / 1000);
    const gm = String(Math.floor(totalElapsed / 60)).padStart(2, '0');
    const gs = String(totalElapsed % 60).padStart(2, '0');
    const avgTime = databus.correctCount > 0
      ? (databus.totalAnswerTime / databus.correctCount / 1000).toFixed(1) : '0.0';
    const totalAnswered = databus.correctCount + databus.wrongCount;
    const accuracy = totalAnswered > 0
      ? (databus.correctCount / totalAnswered * 100).toFixed(1) : '0.0';
    const score = databus.score;
    const grade = score >= 350 ? '🏆 口算达人' : score >= 250 ? '🌟 数学高手' : score >= 150 ? '👍 继续加油' : '💪 再练练吧';

    this.stats = {
      score,
      correctCount: databus.correctCount,
      wrongCount: databus.wrongCount,
      accuracy,
      maxCombo: databus.maxCombo,
      lives: databus.lives,
      timeStr: `${gm}:${gs}`,
      avgTime,
      grade,
      totalElapsed,
      time: formatDate(new Date()),
    };
    return this.stats;
  }

  render(ctx) {
    if (!this.stats) return;
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;
    const s = this.stats;

    // 遮罩
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, H);

    // 卡片
    const { cardX, cardY, cardW, cardH } = this;
    roundRect(ctx, cardX, cardY, cardW, cardH, 20);
    const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    grad.addColorStop(0, '#1a2a4a');
    grad.addColorStop(1, '#2a3a5a');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 标题
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('🫧 游戏结束', W / 2, cardY + 34);
    ctx.fillStyle = '#90cdf4';
    ctx.font = '14px sans-serif';
    ctx.fillText(s.grade, W / 2, cardY + 62);

    // 统计网格 2 列 x 4 行
    const items = [
      ['总得分', String(s.score), '#fbd38d'],
      ['答对题数', String(s.correctCount), '#68d391'],
      ['答错题数', String(s.wrongCount), '#fc8181'],
      ['正确率', `${s.accuracy}%`, '#ffffff'],
      ['最大连击', `×${s.maxCombo}`, '#fbd38d'],
      ['剩余生命', `${s.lives} / ${MAX_LIVES}`, '#ffffff'],
      ['总用时', s.timeStr, '#ffffff'],
      ['平均答题', `${s.avgTime}秒`, '#ffffff'],
    ];

    const gridTop = cardY + 84;
    const gap = 10;
    const cellW = (cardW - 40 - gap) / 2;
    const cellH = 58;
    items.forEach((it, i) => {
      const col = i % 2;
      const rowIdx = Math.floor(i / 2);
      const cx = cardX + 20 + col * (cellW + gap);
      const cy = gridTop + rowIdx * (cellH + gap);
      roundRect(ctx, cx, cy, cellW, cellH, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#90cdf4';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it[0], cx + cellW / 2, cy + 16);
      ctx.fillStyle = it[2];
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(it[1], cx + cellW / 2, cy + 38);
    });

    // 再来一次按钮
    const rb = this.restartBtn;
    roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 24);
    const bgrad = ctx.createLinearGradient(rb.x, rb.y, rb.x + rb.w, rb.y + rb.h);
    bgrad.addColorStop(0, '#63b3ed');
    bgrad.addColorStop(1, '#4299e1');
    ctx.fillStyle = bgrad;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('再来一次', rb.x + rb.w / 2, rb.y + rb.h / 2);

    // 返回首页按钮
    const hb = this.homeBtn;
    roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 20);
    ctx.fillStyle = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#90cdf4';
    ctx.font = '15px sans-serif';
    ctx.fillText('返回首页', hb.x + hb.w / 2, hb.y + hb.h / 2);
  }

  handleTouch(x, y) {
    if (hit(this.restartBtn, x, y)) return 'restart';
    if (hit(this.homeBtn, x, y)) return 'home';
    return null;
  }
}

function hit(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}

function formatDate(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
