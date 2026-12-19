/**
 * player/skin-resolve.js —— 皮肤解析（单一职责）
 *
 * 打散自 lifecycle.js：原本这三件事在 qhly_init 与 qhly_reinit 里各写一遍，
 * 其中 skinEdit 复位块两处逐字相同（init:116-139 / reinit:357-379）。
 * 现在收敛为唯一实现，两个生命周期方法只管调用。
 */
import { lib, get, ui } from '../core/context.js';

/** 把国战 gz_ 皮肤 / 共享皮肤名映射进 decadeUI.dynamicSkin */
export function extendSharedSkin(name, decadeUI) {
  if (get.mode() == 'guozhan' && lib.config['extension_千幻聆音_qhly_guozhanDS']) {
    if (name && name.indexOf('gz_') == 0) {
      let extend = { [name]: decadeUI.dynamicSkin[name.slice(3)] };
      decadeUI.get.extend(decadeUI.dynamicSkin, extend);
    }
  }
  if (lib.qhly_skinShare[name] && lib.qhly_skinShare[name].name) {
    let extend = { [name]: decadeUI.dynamicSkin[lib.qhly_skinShare[name].name] };
    decadeUI.get.extend(decadeUI.dynamicSkin, extend);
  }
}

/** 当前主题：decade / shousha */
export function currentTheme() {
  return ui.arena.dataset.newDecadeStyle == 'on' ? 'decade' : 'shousha';
}

/** 把编辑面板保存的 x/y/scale/angle 复位到 skinCopy（player / beijing / qianjing 三层） */
export function applySkinEdit(skinCopy, realName, skinName, theme) {
  if (lib.config['extension_千幻聆音_qhly_editDynamic'] && lib.qhly_skinEdit[realName] && lib.qhly_skinEdit[realName][skinName] && lib.qhly_skinEdit[realName][skinName].player && lib.qhly_skinEdit[realName][skinName].player.dynamic && lib.qhly_skinEdit[realName][skinName].player.dynamic[theme]) {
    var resetDynamic = lib.qhly_skinEdit[realName][skinName].player.dynamic[theme];
    skinCopy.x = resetDynamic.x;
    skinCopy.y = resetDynamic.y;
    skinCopy.scale = resetDynamic.scale;
    skinCopy.angle = resetDynamic.angle;
    if (skinCopy.beijing && lib.qhly_skinEdit[realName][skinName].player.beijing && lib.qhly_skinEdit[realName][skinName].player.beijing[theme]) {
      var resetBeijing = lib.qhly_skinEdit[realName][skinName].player.beijing[theme];
      skinCopy.beijing.x = resetBeijing.x;
      skinCopy.beijing.y = resetBeijing.y;
      skinCopy.beijing.scale = resetBeijing.scale;
      skinCopy.beijing.angle = resetBeijing.angle;
    }

    // 根据上下文确定editObject类型，与保存逻辑保持一致
    var editObject = 'player';
    if (skinCopy.qianjing && lib.qhly_skinEdit[realName][skinName] && lib.qhly_skinEdit[realName][skinName][editObject] && lib.qhly_skinEdit[realName][skinName][editObject].qianjing && lib.qhly_skinEdit[realName][skinName][editObject].qianjing[theme]) {
      var resetQianjing = lib.qhly_skinEdit[realName][skinName][editObject].qianjing[theme];
      skinCopy.qianjing.x = resetQianjing.x;
      skinCopy.qianjing.y = resetQianjing.y;
      skinCopy.qianjing.scale = resetQianjing.scale * (skinCopy ? skinCopy.qhly_resizeRatio : 1);
      skinCopy.qianjing.angle = resetQianjing.angle;
    }
  }
}
