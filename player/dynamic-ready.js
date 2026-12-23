/**
 * player/dynamic-ready.js —— 首局异步依赖就绪检测与动皮补启动
 *
 * 无名杀启动时序：await 扩展 content → ui.create.arena() 消费 arenaReady →
 * game.start() 同步调用 player.init()。而千幻的 skinShare / saveSkinParams /
 * engine/animation.js 等由 lib.init.js 异步注入，首局冷启动可能尚未就绪；
 * qhly_init 若只做一次性同步读取，缺失就静默跳过，这一局会永久停在静态原皮，
 * 直到重新开局。本模块把「等依赖到位后补启动」收敛为单一低频调度器。
 */
import { lib, game, _status } from '../core/context.js';
import { extendSharedSkin } from './skin-resolve.js';

const QHLY_CATCHUP_INTERVAL = 150;   // ms，低频轮询，不抢游戏帧
const QHLY_CATCHUP_MAX_WAIT = 30000; // ms，慢设备冷启动兜底上限，超时即放弃

let qhlyCatchupTimer = null;
let qhlyCatchupStartedAt = 0;

/** 核心运行时依赖是否已就绪（可安全创建 DynamicPlayer / 解析共享皮肤） */
export function qhlyDynamicRuntimeReady() {
  return !!(
    typeof window !== 'undefined' &&
    window.decadeUI &&
    window.decadeUI.dynamicSkin &&
    window.newDuilib &&
    window.newDuilib.DynamicPlayer &&
    window.skinSwitch &&
    window.skinSwitch.dynamic &&
    lib &&
    lib.qhly_skinShare
  );
}

/** 补启动前把共享/国战皮肤配置补齐，避免首局 extendSharedSkin 尚未执行 */
export function qhlyRefreshSharedSkins(player, character, character2) {
  if (!window.decadeUI || !window.decadeUI.dynamicSkin || !window.decadeUI.get) return;
  extendSharedSkin(character, window.decadeUI);
  extendSharedSkin(character2, window.decadeUI);
  if (player) {
    extendSharedSkin(player.name1, window.decadeUI);
    extendSharedSkin(player.name2, window.decadeUI);
  }
}

function qhlyNow() {
  return Date.now ? Date.now() : new Date().getTime();
}

/** 依赖就绪后，该角色是否确实存在动皮配置；用于及时终止无意义的重试 */
function qhlyHasCandidateSkin(player, character, character2) {
  const dskins = window.decadeUI && window.decadeUI.dynamicSkin;
  if (!dskins) return false;
  const avatars = player.doubleAvatar ? [character, character2] : [character];
  for (let i = 0; i < avatars.length; i++) {
    if (avatars[i] && dskins[avatars[i]]) return true;
  }
  return false;
}

function qhlyRunCatchup() {
  qhlyCatchupTimer = null;
  const list = _status && _status.qhlyDynamicCatchup;
  if (!list || !list.length) {
    if (_status) _status.qhlyDynamicCatchup = null;
    return;
  }

  const players = (game && game.players) || [];
  const expired = qhlyNow() - qhlyCatchupStartedAt >= QHLY_CATCHUP_MAX_WAIT;
  const ready = qhlyDynamicRuntimeReady();
  const next = [];

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const p = item && item.player;
    if (!p || players.indexOf(p) < 0) continue;
    if (p._qhlyDynamicAllowed !== true) continue;
    if (p.dynamic && p.dynamic.primary) continue;
    if ((p.name1 || p.name) !== item.character || (p.name2 || undefined) !== (item.character2 || undefined)) continue;
    if (typeof p.isDead === 'function' && p.isDead()) continue;

    if (!ready || typeof item.tryStart !== 'function') {
      if (!expired) next.push(item);
      continue;
    }
    qhlyRefreshSharedSkins(p, item.character, item.character2);
    if (!qhlyHasCandidateSkin(p, item.character, item.character2)) {
      // 依赖已就绪但该角色无动皮配置，不必再轮询
      continue;
    }
    let started = false;
    let failed = false;
    try {
      started = item.tryStart() === true;
    } catch (e) {
      // 单次补启动失败不应中断其余角色，也不立即放弃
      failed = true;
      console.warn('[千幻聆音] 首局动皮补启动失败：', e);
    }
    if (!started && !expired && failed) next.push(item);
  }

  if (next.length && !expired) {
    _status.qhlyDynamicCatchup = next;
    qhlyCatchupTimer = setTimeout(qhlyRunCatchup, QHLY_CATCHUP_INTERVAL);
  } else {
    _status.qhlyDynamicCatchup = null;
  }
}

/** 登记一个待补启动角色（按 player 去重，全局仅一个定时器） */
export function qhlyScheduleDynamicCatchup(item) {
  if (!_status || !item || !item.player) return;
  if (!_status.qhlyDynamicCatchup) {
    _status.qhlyDynamicCatchup = [];
    qhlyCatchupStartedAt = qhlyNow();
  }
  const list = _status.qhlyDynamicCatchup;
  for (let i = 0; i < list.length; i++) {
    if (list[i].player === item.player) {
      list[i] = item;
      return;
    }
  }
  list.push(item);
  if (qhlyCatchupTimer == null) {
    qhlyCatchupTimer = setTimeout(qhlyRunCatchup, QHLY_CATCHUP_INTERVAL);
  }
}

/** 角色离场时撤销其补启动登记；不传 player 则清空整个队列 */
export function qhlyCancelDynamicCatchup(player) {
  const list = _status && _status.qhlyDynamicCatchup;
  if (!list) return;
  if (player) {
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].player === player) list.splice(i, 1);
    }
    if (!list.length) {
      _status.qhlyDynamicCatchup = null;
      if (qhlyCatchupTimer != null) {
        clearTimeout(qhlyCatchupTimer);
        qhlyCatchupTimer = null;
      }
    }
  } else {
    _status.qhlyDynamicCatchup = null;
    if (qhlyCatchupTimer != null) {
      clearTimeout(qhlyCatchupTimer);
      qhlyCatchupTimer = null;
    }
  }
}
