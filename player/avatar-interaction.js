/**
 * player/avatar-interaction.js —— 武将头像交互（单一职责）
 *
 * 打散自 lifecycle.js 的 qhly_init：长按/双击监听（原 init:168-193）
 * 与「界」标记的生成、名字去字（原 init:194-225）。
 */
import { lib, game } from '../core/context.js';

/** 绑定头像/副将头像的点击监听（220ms 长按打开玩家面板） */
export function bindAvatarClicks(player) {
  var timer = null;
  player.node.avatar.addEventListener(lib.config.touchscreen ? "touchstart" : "mousedown", function (e) {
    e.preventDefault();
    if (e.button && e.button != 0) return;
    clearTimeout(timer);
    this._qhlyClickTime = Date.now();
  });
  player.node.avatar.addEventListener(lib.config.touchscreen ? "touchend" : "mouseup", function (e) {
    if (!this._qhlyClickTime || Date.now() - this._qhlyClickTime > 400 || this.parentNode.classList.contains('selectable') || this.parentNode.classList.contains('target') || this.parentNode.isUnseen(0)) return;
    timer = setTimeout(function () {
      if (lib.config['extension_千幻聆音_qhly_playerwindow']) game.qhly_playerWindow(this);
    }.bind(this), 220);
  });
  player.node.avatar2.addEventListener(lib.config.touchscreen ? "touchstart" : "mousedown", function (e) {
    e.preventDefault();
    if (!this.parentNode.doubleAvatar || e.button && e.button != 0) return;
    clearTimeout(timer);
    this._qhlyClickTime = Date.now();
  });
  player.node.avatar2.addEventListener(lib.config.touchscreen ? "touchend" : "mouseup", function (e) {
    if (!this.parentNode.doubleAvatar || !this._qhlyClickTime || Date.now() - this._qhlyClickTime > 400 || this.parentNode.classList.contains('selectable') || this.parentNode.classList.contains('target') || this.parentNode.isUnseen(1)) return;
    timer = setTimeout(function () {
      if (lib.config['extension_千幻聆音_qhly_playerwindow']) game.qhly_playerWindow(this);
    }.bind(this), 220);
  });
}

/** 生成/复用「界」标记，返回标记文字供名字去字使用 */
export function syncJieMark(player, character) {
  var jie;
  var duicfg = decadeUI.config || { dynamicSkin: true, showJieMark: true, dynamicSkinOutcrop: true };
  if (character && duicfg.showJieMark) {
    if (lib.characterPack.refresh)
      jie = lib.characterPack.refresh[character];
    if (jie == null) {
      jie = character.substr(0, 3);
      jie == 're_' || jie == 'ol_' || jie == 'xin' || jie == 'old';
    }

    if (jie != null) {
      jie = lib.translate[character][0];
      if (jie == '界') {
        if (player.$jieMark == undefined)
          player.$jieMark = decadeUI.element.create('jie-mark', player);
        else
          player.appendChild(player.$jieMark);
      }
    }
  }
  return jie;
}

/** 原 init 之后，去掉名字前面的「界」字 */
export function stripJieFromName(result) {
  var text = result.node.name.innerText;
  if (text[1] == '\n')
    text = text.substr(2);
  else
    text = text.substr(1);
  result.node.name.innerText = text;
}
