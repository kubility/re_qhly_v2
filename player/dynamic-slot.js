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
 * 归还 player 持有的那一份动皮配额（幂等）。
 * 增减配额必须以 player 上的账本标志为准，而不是以 this.dynamic 是否存在为准：
 * reinit 换肤会先 CUR--（stopDynamic 后 this.dynamic 仍残留空壳），若换肤目标无动皮
 * 则不会 CUR++，此时若仅凭 this.dynamic 判存在就再减一次，会误扣其他在场武将的份额。
 */
export function releaseQuota(player) {
  if (player._qhlyHasQuota) {
    player._qhlyHasQuota = false;
    if (typeof decadeUI !== 'undefined' && decadeUI && typeof decadeUI.CUR_DYNAMIC === 'number') {
      if (decadeUI.CUR_DYNAMIC > 0) decadeUI.CUR_DYNAMIC--;
    }
  }
}

/** 占用一份动皮配额（幂等）；成功返回 true 表示本次确实新增了一份 */
export function acquireQuota(player) {
  if (!player._qhlyHasQuota) {
    player._qhlyHasQuota = true;
    if (typeof decadeUI !== 'undefined' && decadeUI && typeof decadeUI.CUR_DYNAMIC === 'number') {
      decadeUI.CUR_DYNAMIC++;
    }
    return true;
  }
  return false;
}

/**
 * 彻底释放 player 身上的动皮实例。
 * 武将离场时销毁实例，释放 worker / WebGL context / 槽位；配额归还交给 releaseQuota。
 * 切换皮肤走 stopDynamic + playDynamic 复用，不经过这里；destroy 有幂等保护。
 */
export function releaseDynamic(player) {
  var dyn = player.dynamic;
  // 清掉 play2 自动播放定时器：未中标角色的 init 与武将离场都走这里，
  // 若只清 this.dynamic 而不清 timer，残留定时器会继续持有 player 直到下一次触发。
  clearTimeout(player.playPrimaryTimer);
  clearTimeout(player.playDeputyTimer);
  player.playPrimaryTimer = null;
  player.playDeputyTimer = null;
  releaseQuota(player);
  if (dyn && typeof dyn.destroy === 'function') dyn.destroy();
  player.dynamic = null;
}
