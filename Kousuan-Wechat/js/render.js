GameGlobal.canvas = wx.createCanvas();

const windowInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();

canvas.width = windowInfo.screenWidth;
canvas.height = windowInfo.screenHeight;

export const SCREEN_WIDTH = windowInfo.screenWidth;
export const SCREEN_HEIGHT = windowInfo.screenHeight;

let topOffset = windowInfo.statusBarHeight || 20;
let capsuleTop = windowInfo.statusBarHeight || 20;
let capsuleHeight = 32;
try {
  const menu = wx.getMenuButtonBoundingClientRect();
  if (menu && menu.bottom) {
    capsuleTop = menu.top;
    capsuleHeight = menu.height;
    topOffset = menu.bottom + 8;
  }
} catch (e) {
  topOffset = (windowInfo.statusBarHeight || 20) + 44;
}

export const TOP_OFFSET = topOffset;
export const CAPSULE_TOP = capsuleTop;
export const CAPSULE_HEIGHT = capsuleHeight;