/**
 * skin/name.js —— 武将名归一（单一职责）
 *
 * 国战 gz_ 前缀：在「非国战 / 关国战皮肤 / 无此皮肤」时还原为原名。
 * 原 data.js 里这段在 getSkinFile / getSkin / getSkinList / getSkinInfo 写了 4 遍，
 * 现收敛为唯一实现，逻辑与原件逐字等价（仅变量名统一为 name）。
 */
import { lib, get, game } from '../core/context.js';

export function normalizeName(name) {
  if (name.indexOf('gz_') == 0) {
    if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanSkin(name)) {
      var subname = name.slice(3);
      if (get.character(subname)) {
        name = subname;
      }
    }
  }
  return name;
}
