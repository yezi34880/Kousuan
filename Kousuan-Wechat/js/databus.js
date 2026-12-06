import { genQuestion, genBubbleValues } from './question';
import Bubble from './base/bubble';
import Effects from './effect/effects';
import {
  TOTAL_Q, MAX_LIVES, BUBBLE_COUNT,
  BUBBLE_MIN_SIZE, BUBBLE_MAX_SIZE, BUBBLE_RISE_SPEED, BUBBLE_SPAWN_Y,
  SCREEN_WIDTH, SCREEN_HEIGHT,
} from './const';

let instance;

/**
 * 全局状态管理器
 */
export default class DataBus {
  constructor() {
    if (instance) return instance;
    instance = this;
    this.effects = new Effects();
    this.reset();
  }

  reset() {
    this.questions = [];
    for (let i = 0; i < TOTAL_Q; i++) this.questions.push(genQuestion());
    this.currentQ = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.answered = false;
    this.bubbles = [];
    this.gameStartTime = Date.now();
    this.questionStartTime = Date.now();
    this.totalAnswerTime = 0;
    this.isGameOver = false;
    this.effects.reset();
    this.comboPopTime = 0; // 连击弹跳动画计时
    this.paused = false;
    this.spawnCurrentQuestion();
  }

  get currentQuestion() {
    return this.questions[this.currentQ];
  }

  get elapsedSec() {
    return Math.floor((Date.now() - this.gameStartTime) / 1000);
  }

  // 为当前题目生成泡泡
  spawnCurrentQuestion() {
    this.bubbles = [];
    if (this.currentQ >= TOTAL_Q || this.lives <= 0) return;
    this.answered = false;
    this.questionStartTime = Date.now();

    const correctAnswer = this.currentQuestion.answer;
    const arr = genBubbleValues(correctAnswer, BUBBLE_COUNT);

    const areaW = SCREEN_WIDTH;
    const areaH = SCREEN_HEIGHT;
    const sizeRange = BUBBLE_MAX_SIZE - BUBBLE_MIN_SIZE;
    const usableW = areaW - BUBBLE_MAX_SIZE - 20;
    const colW = usableW / BUBBLE_COUNT;

    arr.forEach((val, i) => {
      const size = BUBBLE_MIN_SIZE + Math.random() * sizeRange;
      const x = 10 + colW * i + Math.random() * Math.max(0, colW - size);
      const y = areaH * (BUBBLE_SPAWN_Y - Math.random() * 0.35);
      const speed = BUBBLE_RISE_SPEED * (0.8 + Math.random() * 0.5);
      this.bubbles.push(new Bubble(val, x, y, size, i, speed));
    });
  }

  // 前进到下一题
  nextQuestion() {
    this.currentQ++;
    if (this.currentQ >= TOTAL_Q || this.lives <= 0) {
      this.gameOver();
    } else {
      this.spawnCurrentQuestion();
    }
  }

  gameOver() {
    this.isGameOver = true;
    this.bubbles = [];
  }

  popCombo() {
    this.comboPopTime = Date.now();
  }

  // 每帧更新泡泡；返回是否触发了“正确答案飘走”
  updateBubbles() {
    let escaped = false;
    this.bubbles.forEach((b) => {
      b.update();
      if (b.y + b.size < 0) {
        if (b.value === this.currentQuestion.answer && !this.answered) {
          escaped = true;
        }
        b.dead = true;
      }
    });
    this.bubbles = this.bubbles.filter((b) => !b.dead);
    return escaped;
  }
}
