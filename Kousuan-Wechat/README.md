# 口算大作战 - 微信小游戏

20以内进退位加减法 · 点击正确答案的泡泡

## 源码目录

```
├── js
│   ├── base
│   │   └── bubble.js                   # 泡泡类（Canvas 绘制、上浮、摆动）
│   ├── effect
│   │   └── effects.js                  # 爆裂粒子 + 飘分文字动画
│   ├── runtime
│   │   └── sound.js                    # WebAudio 合成音效
│   ├── scene
│   │   ├── home.js                     # 首页（标题、规则卡片、按钮）
│   │   ├── play.js                     # 游戏页（HUD、算式条、泡泡渲染）
│   │   ├── result.js                   # 结算弹框（统计、评语、按钮）
│   │   └── leaderboard.js              # 排行榜（本地存储）
│   ├── const.js                        # 规则常量与屏幕适配
│   ├── databus.js                      # 游戏状态管理
│   ├── main.js                         # 主循环 + 场景状态机 + 触摸
│   ├── question.js                     # 出题逻辑生成器
│   └── render.js                       # Canvas 初始化
├── game.js                             # 入口
├── game.json                           # 运行配置
├── .eslintrc.js                        # 代码规范
├── project.config.json                 # 项目配置
└── project.private.config.json         # 个人配置
```