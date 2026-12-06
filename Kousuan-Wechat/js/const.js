import { SCREEN_WIDTH, SCREEN_HEIGHT } from './render';

// 6 套泡泡配色（对应 HTML 的 radial-gradient）
export const BUBBLE_COLORS = [
  { inner: '#f687b3', outer: '#d53f8c' }, // pink
  { inner: '#63b3ed', outer: '#3182ce' }, // blue
  { inner: '#68d391', outer: '#38a169' }, // green
  { inner: '#fbd38d', outer: '#dd6b20' }, // orange
  { inner: '#b794f4', outer: '#805ad5' }, // purple
  { inner: '#76e4f7', outer: '#00b5d8' }, // cyan
];

export const HOME_BUBBLE_COLORS = ['#d53f8c', '#3182ce', '#38a169', '#dd6b20', '#805ad5', '#00b5d8'];

// 游戏规则常量（与 HTML 版一致）
export const TOTAL_Q = 30;
export const MAX_LIVES = 5;
export const BUBBLE_COUNT = 6;

// 泡泡尺寸按屏幕宽度自适应（HTML 版为 80~110px 桌面像素）
const BASE = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT * 0.6);
export const BUBBLE_MIN_SIZE = Math.round(BASE * 0.14);
export const BUBBLE_MAX_SIZE = Math.round(BASE * 0.19);
export const BUBBLE_RISE_SPEED = SCREEN_HEIGHT * 0.0012;
export const BUBBLE_SPAWN_Y = 0.92;

export { SCREEN_WIDTH, SCREEN_HEIGHT };
