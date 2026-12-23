/**
 * player/dynamic-lottery.js —— 每局开局动态皮肤名额抽签
 *
 * 配置项 qhly_dynamicCount：0=关闭，1~8=每局随机启用动皮的角色数，默认 4。
 * 未中标角色整局保持静态原皮：不创建 DynamicPlayer、不占 worker/WebGL context、
 * 不注册出框与 play2 自动播放，这正是 WebView 降载最直接的控量开关。
 *
 * 抽签算法：首次开局登记时一次性对「有动皮资源的角色」做 Fisher-Yates 洗牌，
 * 取前 N 个作为本局白名单——均匀、无放回、不随初始化顺序漂移。
 * 若开局登记时角色姓名尚未就绪，则退化为对所有在场角色均匀抽 N 个。
 */
import { lib, game, _status } from '../core/context.js';
import { extendSharedSkin } from './skin-resolve.js';

export const QHLY_DYNAMIC_COUNT_DEFAULT = '4';

/** 读取当前配置上限，返回 0（关闭）或 1~8 */
export function qhlyGetDynamicLimit() {
  const raw = lib && lib.config &&
    (lib.config['extension_千幻聆音_qhly_dynamicCount'] !== undefined
      ? lib.config['extension_千幻聆音_qhly_dynamicCount']
      : lib.config.qhly_dynamicCount);
  if (raw === undefined || raw === null || raw === '' || raw === false) {
    return Number(QHLY_DYNAMIC_COUNT_DEFAULT);
  }
  const n = parseInt(raw, 10);
  if (!isFinite(n) || n <= 0) return 0;
  return Math.min(n, 8);
}

/** 取本局抽签表；首座玩家变化或本局名单已作废即视为新局（局中改配置下一局生效） */
function ensureLottery(player, character, character2) {
  const limit = qhlyGetDynamicLimit();
  const players = (game && game.players && game.players.length) ? game.players : [player];
  const owner = players[0];
  const lot = _status && _status.qhlyDynamicLottery;
  if (lot && lot.owner === owner) return lot;

  // 抽签前先把所有在场角色的国战 / 共享皮肤补全到 decadeUI.dynamicSkin，
  // 否则首次登记时只有第一个角色走过 extendSharedSkin，会漏判候选池。
  if (typeof decadeUI !== 'undefined' && decadeUI && decadeUI.dynamicSkin) {
    for (const p of players) {
      if (!p) continue;
      extendSharedSkin(p.name1, decadeUI);
      extendSharedSkin(p.name2, decadeUI);
    }
    extendSharedSkin(character, decadeUI);
    extendSharedSkin(character2, decadeUI);
  }

  const dskins = (typeof decadeUI !== 'undefined' && decadeUI && decadeUI.dynamicSkin) || {};
  const namesReady = players.length > 0 && players.every(p => p && (p.name1 || p.name));
  const hasDynamic = (p) => {
    if (p === owner && (character || character2)) {
      return !!(dskins[character] || dskins[character2]);
    }
    return !!(dskins[p && p.name1] || dskins[p && p.name2] || dskins[p && p.name]);
  };
  let candidates = namesReady ? players.filter(hasDynamic) : players.slice();
  if (!candidates.length) candidates = players.slice();

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = t;
  }

  const fresh = {
    owner: owner,
    limit: limit,
    allowed: candidates.slice(0, limit),
    decided: [],
  };
  if (_status) _status.qhlyDynamicLottery = fresh;
  return fresh;
}

/**
 * 开局角色登记并查询抽签结果（decided 幂等，重复 init 不重抽）。
 * @returns {boolean} 是否允许本局使用动皮
 */
export function qhlyRollDynamic(player, character, character2) {
  if (!player) return false;
  const lot = ensureLottery(player, character, character2);
  if (lot.decided.indexOf(player) < 0) lot.decided.push(player);
  return lot.allowed.indexOf(player) >= 0;
}

/** 局内复查（变身/换将时用）：未参与抽签的兼容对象沿用原行为 */
export function qhlyIsDynamicAllowed(player) {
  if (!player) return false;
  if (player._qhlyDynamicAllowed === false) return false;
  const lot = _status && _status.qhlyDynamicLottery;
  if (lot && lot.owner === ((game && game.players) || [])[0]) {
    if (lot.decided.indexOf(player) >= 0) return lot.allowed.indexOf(player) >= 0;
  }
  return true;
}

/** 首座玩家离场（整局结束）时作废本局名单，保证下一局重新抽签 */
export function qhlyClearDynamicLottery(player) {
  const owner = ((game && game.players) || [])[0];
  if (player && owner && player !== owner) return;
  if (_status) _status.qhlyDynamicLottery = null;
}
