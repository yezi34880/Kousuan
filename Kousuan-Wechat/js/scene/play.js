import { SCREEN_WIDTH, SCREEN_HEIGHT, CAPSULE_TOP, CAPSULE_HEIGHT } from '../render';
import { TOTAL_Q, MAX_LIVES } from '../const';
import { roundRect } from './leaderboard';

/**
 * 游戏场景：绘制 HUD + 算式条 + 泡泡
 */
export default class PlayScene {
  constructor() {
    this.layout();
  }

  layout() {
    const W = SCREEN_WIDTH;
    this.ctrlY = CAPSULE_TOP;
    this.ctrlH = CAPSULE_HEIGHT;
    this.hudY = this.ctrlY + this.ctrlH + 6;
    this.hudH = 44;
    this.questionBarH = 74;
    this.questionBarY = this.hudY + this.hudH + 6;

    // 两个小按钮
    const bw = 70;
    const bh = this.ctrlH - 6;
    const by = this.ctrlY + 3;
    this.pauseBtn = { x: 12, y: by, w: bw, h: bh };
    this.quitBtn = { x: 12 + bw + 8, y: by, w: bw, h: bh };

    // 计时器在退出按钮旁边（上排）
    this.timerW = 84;
    this.timerH = bh;
    this.timerX = this.quitBtn.x + this.quitBtn.w + 10;
    this.timerY = by;

    // 暂停遮罩内的按钮
    const oW = Math.min(W * 0.6, 260);
    const oX = (W - oW) / 2;
    const oCy = SCREEN_HEIGHT / 2;
    this.resumeBtn = { x: oX, y: oCy - 10, w: oW, h: 52 };
    this.restartBtn = { x: oX, y: oCy + 56, w: oW, h: 52 };
  }

  render(ctx, databus) {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;

    // 背景渐变
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a1628');
    bg.addColorStop(0.4, '#1a2a4a');
    bg.addColorStop(0.7, '#2a3a5a');
    bg.addColorStop(1, '#3a4a6a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    this.renderControls(ctx, databus);
    this.renderHUD(ctx, databus);
    this.renderQuestionBar(ctx, databus);
    this.renderBubbles(ctx, databus);
    this.renderWater(ctx, W, H);

    if (databus.paused) this.renderPauseOverlay(ctx);
  }

  renderControls(ctx, databus) {
    // 暂停按钮
    const p = this.pauseBtn;
    roundRect(ctx, p.x, p.y, p.w, p.h, p.h / 2);
    ctx.fillStyle = 'rgba(66,153,225,0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(99,179,237,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#90cdf4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏸ 暂停', p.x + p.w / 2, p.y + p.h / 2);

    // 退出按钮
    const q = this.quitBtn;
    roundRect(ctx, q.x, q.y, q.w, q.h, q.h / 2);
    ctx.fillStyle = 'rgba(239,68,68,0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(252,129,129,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fc8181';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✕ 退出', q.x + q.w / 2, q.y + q.h / 2);

    // 计时器（退出按钮旁边）
    const elapsed = databus.elapsedSec;
    const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    const t = { x: this.timerX, y: this.timerY, w: this.timerW, h: this.timerH };
    roundRect(ctx, t.x, t.y, t.w, t.h, t.h / 2);
    ctx.fillStyle = 'rgba(239,68,68,0.2)';
    ctx.fill();
    ctx.fillStyle = '#fc8181';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⏱ ${m}:${s}`, t.x + t.w / 2, t.y + t.h / 2);
  }

  renderPauseOverlay(ctx) {
    const W = SCREEN_WIDTH;
    const H = SCREEN_HEIGHT;

    ctx.fillStyle = 'rgba(5,15,30,0.82)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(100,200,255,0.6)';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⏸ 游戏暂停', W / 2, H / 2 - 90);
    ctx.shadowBlur = 0;

    // 继续游戏
    const r = this.resumeBtn;
    roundRect(ctx, r.x, r.y, r.w, r.h, 26);
    const grad = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    grad.addColorStop(0, '#63b3ed');
    grad.addColorStop(1, '#4299e1');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('▶ 继续游戏', r.x + r.w / 2, r.y + r.h / 2);

    // 重新开始
    const rs = this.restartBtn;
    roundRect(ctx, rs.x, rs.y, rs.w, rs.h, 26);
    ctx.fillStyle = 'transparent';
    ctx.strokeStyle = 'rgba(251,191,36,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fbd38d';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🔄 重新开始', rs.x + rs.w / 2, rs.y + rs.h / 2);
  }

  renderHUD(ctx, databus) {
    const W = SCREEN_WIDTH;
    const top = this.hudY;
    const midY = top + this.hudH / 2;

    // HUD 背景
    const hbg = ctx.createLinearGradient(0, top, 0, top + this.hudH);
    hbg.addColorStop(0, 'rgba(0,0,0,0.6)');
    hbg.addColorStop(1, 'transparent');
    ctx.fillStyle = hbg;
    ctx.fillRect(0, top, W, this.hudH);

    // 心
    let hx = 12;
    for (let i = 0; i < MAX_LIVES; i++) {
      ctx.globalAlpha = i >= databus.lives ? 0.25 : 1;
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('❤️', hx, midY + 1);
      hx += 26;
    }
    ctx.globalAlpha = 1;

    // 分数
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${databus.score} 分`, hx + 10, midY);

    // 进度（最右）
    const progX = W - 12;
    ctx.fillStyle = '#a0c4e8';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${databus.currentQ} / ${TOTAL_Q}`, progX, midY);

    // 连击（进度左侧，留出间距）
    const comboW = 96;
    const comboH = 28;
    const comboX = progX - 62 - comboW;
    const comboY = top + (this.hudH - comboH) / 2;
    roundRect(ctx, comboX, comboY, comboW, comboH, comboH / 2);
    ctx.fillStyle = 'rgba(251,191,36,0.2)';
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`连击 ×${databus.combo}`, comboX + comboW / 2, comboY + comboH / 2);
  }

  renderQuestionBar(ctx, databus) {
    const W = SCREEN_WIDTH;
    const q = databus.currentQuestion;
    if (!q) return;

    const barW = Math.min(W * 0.85, 360);
    const barX = (W - barW) / 2;
    const barY = this.questionBarY;

    roundRect(ctx, barX, barY, barW, this.questionBarH, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(100,200,255,0.5)';
    ctx.shadowBlur = 15;
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${q.a} ${q.op} ${q.b} = ?`, barX + barW / 2, barY + this.questionBarH / 2 - 4);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#90cdf4';
    ctx.font = '12px sans-serif';
    ctx.fillText('点击正确答案的泡泡', barX + barW / 2, barY + this.questionBarH / 2 + 22);
  }

  renderBubbles(ctx, databus) {
    databus.bubbles.forEach((b) => b.render(ctx));
  }

  renderWater(ctx, W, H) {
    const waterH = 60;
    const wg = ctx.createLinearGradient(0, H - waterH, 0, H);
    wg.addColorStop(0, 'transparent');
    wg.addColorStop(1, 'rgba(30,80,140,0.4)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, H - waterH, W, waterH);
  }

  handleTouch(x, y, databus) {
    if (databus.paused) {
      if (hit(this.resumeBtn, x, y)) return 'resume';
      if (hit(this.restartBtn, x, y)) return 'restart';
      return null;
    }
    if (hit(this.pauseBtn, x, y)) return 'pause';
    if (hit(this.quitBtn, x, y)) return 'quit';
    return 'bubble';
  }
}

function hit(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}