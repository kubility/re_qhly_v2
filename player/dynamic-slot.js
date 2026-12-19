/**
 * player/dynamic-slot.js —— 动皮槽位与配额（单一职责）
 *
 * 打散自 lifecycle.js：配额初始化（原 init:31-42）与实例彻底释放
 * （原 uninit 的 destroy 修复点）。这是「连开多局 context 不涨」的结构保证。
 */
import { lib } from '../core/context.js';

/** 初始化/补齐 decadeUI 的动皮配额，返回 {CUR_DYNAMIC, MAX_DYNAMIC} */
export function ensureQuota(decadeUI) {
  var CUR_DYNAMIC = decadeUI.CUR_DYNAMIC;
  var MAX_DYNAMIC = decadeUI.MAX_DYNAMIC;
  if (CUR_DYNAMIC == undefined) {
    CUR_DYNAMIC = 0;
    decadeUI.CUR_DYNAMIC = CUR_DYNAMIC;
  }
  if (MAX_DYNAMIC == undefined) {
    MAX_DYNAMIC = decadeUI.isMobile() ? 2 : 10;
    if (window.OffscreenCanvas)
      MAX_DYNAMIC += 8;
    decadeUI.MAX_DYNAMIC = MAX_DYNAMIC;
  }
  return { CUR_DYNAMIC: CUR_DYNAMIC, MAX_DYNAMIC: MAX_DYNAMIC };
}

/**
 * 彻底释放 player 身上的动皮实例。
 * [修复·重写] 武将离场时销毁实例，释放 worker / WebGL context / 槽位。
 * 切换皮肤走 stopDynamic + playDynamic 复用，不经过这里；destroy 有幂等保护。
 */
export function releaseDynamic(player) {
  var dyn = player.dynamic;
  if (dyn && typeof dyn.destroy === 'function') dyn.destroy();
  player.dynamic = null;
}
