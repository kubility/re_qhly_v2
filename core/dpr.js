/**
 * core/dpr.js —— 全扩展唯一的渲染分辨率上限
 *
 * 背景：手机端 devicePixelRatio≈2.975、documentZoom≈0.7，裸算式得到 2.08，
 * 全屏出框 canvas 按该值开纹理，像素量是 1.5 上限的近 2 倍；此前只在
 * engine/animation.js 与 player/dynamic-player.js 封顶，其余 16 处仍用裸算式。
 *
 * 这里提供 ESM 侧统一入口，并挂到 self.qhly_calcDpr 供 classic 脚本复用；
 * worker 内 self.devicePixelRatio 未定义时按 1 处理，避免 NaN。
 */
export const QHLY_DPR_CAP = 1.5;

export function qhlyCalcDpr() {
  const scope = typeof self !== 'undefined' ? self : window;
  const ratio = (scope.devicePixelRatio || 1) * (scope.documentZoom || 1);
  return Math.min(Math.max(ratio, 1), QHLY_DPR_CAP);
}

if (typeof self !== 'undefined') {
  self.QHLY_DPR_CAP = QHLY_DPR_CAP;
  self.qhly_calcDpr = qhlyCalcDpr;
}
