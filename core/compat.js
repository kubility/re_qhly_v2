/**
 * core/compat.js —— 扩展存在性判断
 *
 * 重构说明：原 precontent.js 里的 game.qhly_hasExtension 判断逻辑独立成层。
 * 语义与 v2 逐字一致：千幻聆音（本包）、十周年UI（前置依赖）、皮肤切换（内置功能）
 * 三者恒真，其余按已启用扩展列表判断。
 *
 * 【保留说明，不改语义】当前默认恒走皮肤切换，皮切已内置，
 * 所以前三者在 v2 阶段恒真。去掉恒真白名单是后续阶段的事，
 * 本阶段只搬迁、不修改判断，确保行为等价。
 */
import { lib } from './context.js';

export function installCompat(game) {
  game.qhly_hasExtension = function (str) {
    if (!str || typeof str != 'string') return false;
    if (str === '千幻聆音' || str === '十周年UI' || str === '皮肤切换') return true;
    if (lib.config && lib.config.extensions) {
      for (var i of lib.config.extensions) {
        if (i.indexOf(str) == 0) {
          if (lib.config['extension_' + i + '_enable']) return true;
        }
      }
    }
    return false;
  };
}
