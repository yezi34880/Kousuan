/**
 * 生成一道口算题
 * 加法：结果 10~20 的进位加法
 * 减法：20 以内退位减法
 */
export function genQuestion() {
  const isAdd = Math.random() < 0.5;
  let a, b, answer;
  if (isAdd) {
    do {
      a = Math.floor(Math.random() * 18) + 2;
      b = Math.floor(Math.random() * 18) + 2;
      answer = a + b;
    } while (answer > 20 || answer < 10);
    return { a, op: '+', b, answer };
  } else {
    do {
      a = Math.floor(Math.random() * 9) + 11;
      b = Math.floor(Math.random() * 9) + 2;
    } while ((a % 10) >= (b % 10) || a - b < 2);
    return { a, op: '-', b, answer: a - b };
  }
}

/**
 * 根据正确答案生成一组泡泡数字（含干扰项）
 */
export function genBubbleValues(correctAnswer, count) {
  const values = new Set([correctAnswer]);
  while (values.size < count) {
    let v;
    const r = Math.random();
    if (r < 0.4) {
      v = correctAnswer + (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 3) + 1);
    } else if (r < 0.7) {
      v = correctAnswer + (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 5) + 1);
    } else {
      v = Math.floor(Math.random() * 19) + 1;
    }
    if (v >= 0 && v <= 20) values.add(v);
  }
  return Array.from(values).sort((a, b) => a - b);
}
