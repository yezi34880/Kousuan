let instance;

/**
 * 音效管理器
 * 使用 WebAudio 合成音效，无需音频文件
 */
export default class Sound {
  constructor() {
    if (instance) return instance;
    instance = this;

    this.ctx = null;
    try {
      this.ctx = wx.createWebAudioContext();
    } catch (e) {
      this.ctx = null;
    }
  }

  // 答对：明快上行双音 "叮~叮"
  playCorrect() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      [523.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);
        gain.gain.setValueAtTime(0.3, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 0.4);
      });
    } catch (e) {
      // 音效失败不影响游戏
    }
  }

  // 答错：低沉下行 "嗡~"
  playWrong() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.3);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {
      // 音效失败不影响游戏
    }
  }
}
