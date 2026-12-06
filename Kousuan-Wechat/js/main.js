import './render'; // 初始化 Canvas
import DataBus from './databus';
import Sound from './runtime/sound';
import HomeScene from './scene/home';
import PlayScene from './scene/play';
import ResultScene from './scene/result';
import LeaderboardScene, { saveToLeaderboard, clearLeaderboard } from './scene/leaderboard';

const ctx = canvas.getContext('2d');

GameGlobal.databus = new DataBus();
GameGlobal.sound = new Sound();

// 场景常量
const SCENE = {
  HOME: 'home',
  PLAY: 'play',
  RESULT: 'result',
  LEADERBOARD: 'leaderboard',
};

/**
 * 游戏主函数
 */
export default class Main {
  constructor() {
    this.databus = GameGlobal.databus;
    this.sound = GameGlobal.sound;

    this.home = new HomeScene();
    this.play = new PlayScene();
    this.result = new ResultScene();
    this.leaderboard = new LeaderboardScene();

    this.scene = SCENE.HOME;
    this.prevScene = SCENE.HOME; // 排行榜的返回目标
    this.resultSaved = false;

    // 触摸
    this.touchStartY = 0;
    wx.onTouchStart(this.onTouchStart.bind(this));
    wx.onTouchMove(this.onTouchMove.bind(this));

    this.aniId = 0;
    this.loop();
  }

  startGame() {
    this.databus.reset();
    this.resultSaved = false;
    this.scene = SCENE.PLAY;
  }

  goHome() {
    this.scene = SCENE.HOME;
  }

  pauseGame() {
    const db = this.databus;
    if (db.paused || db.isGameOver) return;
    db.paused = true;
    db.pauseStart = Date.now();
  }

  resumeGame() {
    const db = this.databus;
    if (!db.paused) return;
    const delta = Date.now() - (db.pauseStart || Date.now());
    db.gameStartTime += delta;
    db.questionStartTime += delta;
    db.paused = false;
  }

  confirmQuit() {
    wx.showModal({
      title: '退出游戏',
      content: '确定要退出本局游戏并返回首页吗？当前进度将不会保存。',
      confirmText: '退出',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.databus.paused = false;
          this.goHome();
        }
      },
    });
  }

  showLeaderboard(from) {
    this.prevScene = from;
    this.leaderboard.onShow();
    this.scene = SCENE.LEADERBOARD;
  }

  // ===== 触摸处理 =====
  onTouchStart(e) {
    const t = e.touches[0];
    if (!t) return;
    const x = t.clientX;
    const y = t.clientY;
    this.touchStartY = y;

    switch (this.scene) {
      case SCENE.HOME: {
        const action = this.home.handleTouch(x, y);
        if (action === 'start') this.startGame();
        else if (action === 'leaderboard') this.showLeaderboard(SCENE.HOME);
        break;
      }
      case SCENE.PLAY:
        this.onPlayTouch(x, y);
        break;
      case SCENE.RESULT: {
        const action = this.result.handleTouch(x, y);
        if (action === 'restart') this.startGame();
        else if (action === 'home') this.goHome();
        break;
      }
      case SCENE.LEADERBOARD: {
        const action = this.leaderboard.handleTouch(x, y);
        if (action === 'close') this.scene = this.prevScene;
        else if (action === 'clear') {
          clearLeaderboard();
          this.leaderboard.onShow();
        }
        break;
      }
      default:
        break;
    }
  }

  onTouchMove(e) {
    if (this.scene !== SCENE.LEADERBOARD) return;
    const t = e.touches[0];
    if (!t) return;
    const dy = this.touchStartY - t.clientY;
    this.leaderboard.onScroll(dy);
    this.touchStartY = t.clientY;
  }

  // 游戏中点击泡泡
  onPlayTouch(x, y) {
    const db = this.databus;
    if (db.isGameOver) return;

    const action = this.play.handleTouch(x, y, db);
    if (action === 'pause') {
      this.pauseGame();
      return;
    }
    if (action === 'quit') {
      this.confirmQuit();
      return;
    }
    if (action === 'resume') {
      this.resumeGame();
      return;
    }
    if (action === 'restart') {
      this.startGame();
      return;
    }
    if (action !== 'bubble' || db.paused) return;

    if (db.answered) return;

    // 取触摸点容差范围内最近的泡泡（手指点击不够精确，放宽命中区域）
    const PAD = 18;
    let hitBubble = null;
    let best = Infinity;
    db.bubbles.forEach((b) => {
      if (!b.isHit(x, y, PAD)) return;
      const d = b.dist2(x, y);
      if (d < best) {
        best = d;
        hitBubble = b;
      }
    });
    if (!hitBubble) return;

    db.answered = true;
    const q = db.currentQuestion;
    const isCorrect = hitBubble.value === q.answer;
    const cx = hitBubble.cx;
    const cy = hitBubble.cy;

    if (isCorrect) {
      this.sound.playCorrect();
      db.correctCount++;
      db.combo++;
      if (db.combo > db.maxCombo) db.maxCombo = db.combo;
      db.totalAnswerTime += Date.now() - db.questionStartTime;
      const comboBonus = Math.min(db.combo, 10);
      const pts = 10 + comboBonus * 2;
      db.score += pts;
      db.popCombo();
      db.effects.floatText(cx, cy, `+${pts}`, 'correct');
      db.effects.burst(cx, cy, hitBubble.colorOuter);
      hitBubble.dead = true;
      db.bubbles = db.bubbles.filter((b) => !b.dead);

      setTimeout(() => {
        db.nextQuestion();
        if (db.isGameOver) this.enterResult();
      }, 500);
    } else {
      this.sound.playWrong();
      db.wrongCount++;
      db.combo = 0;
      db.lives--;
      db.effects.floatText(cx, cy, '✗', 'wrong');
      if (db.lives <= 0) {
        setTimeout(() => {
          db.gameOver();
          this.enterResult();
        }, 400);
        return;
      }
      db.answered = false; // 允许继续点其他泡泡
    }
  }

  enterResult() {
    const stats = this.result.compute(this.databus);
    if (!this.resultSaved) {
      saveToLeaderboard({
        score: stats.score,
        correctCount: stats.correctCount,
        wrongCount: stats.wrongCount,
        maxCombo: stats.maxCombo,
        accuracy: stats.accuracy,
        totalElapsed: stats.totalElapsed,
        avgTime: stats.avgTime,
        grade: stats.grade,
        time: stats.time,
      });
      this.resultSaved = true;
    }
    this.scene = SCENE.RESULT;
  }

  // ===== 更新 =====
  update() {
    const db = this.databus;
    if (this.scene === SCENE.HOME) {
      this.home.update();
    } else if (this.scene === SCENE.PLAY) {
      if (db.paused) return;
      db.effects.update();
      const escaped = db.updateBubbles();
      if (escaped) {
        this.sound.playWrong();
        db.answered = true;
        db.lives--;
        db.combo = 0;
        db.effects.floatText(canvas.width / 2, 60, '飘走了!', 'wrong');
        setTimeout(() => {
          db.nextQuestion();
          if (db.isGameOver) this.enterResult();
        }, 500);
      }
    }
  }

  // ===== 渲染 =====
  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch (this.scene) {
      case SCENE.HOME:
        this.renderBackground();
        this.home.render(ctx);
        break;
      case SCENE.PLAY:
        this.play.render(ctx, this.databus);
        this.databus.effects.render(ctx);
        break;
      case SCENE.RESULT:
        this.play.render(ctx, this.databus);
        this.result.render(ctx);
        break;
      case SCENE.LEADERBOARD:
        this.renderBackground();
        if (this.prevScene === SCENE.HOME) this.home.render(ctx);
        this.leaderboard.render(ctx);
        break;
      default:
        break;
    }
  }

  renderBackground() {
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#0a1628');
    bg.addColorStop(0.4, '#1a2a4a');
    bg.addColorStop(0.7, '#2a3a5a');
    bg.addColorStop(1, '#3a4a6a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  loop() {
    this.update();
    this.render();
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }
}
