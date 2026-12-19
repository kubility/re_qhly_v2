/**
 * skin/change.js —— 技能换肤（技能皮肤换肤）
 *
 * 重构说明：原 content.js:593-687 的 game.qhly_changeSkillSkin 完全自包含
 * （自由标识符为空），只依赖 core/context.js 单例。整块逐字搬运，未改一行。
 * 该函数无 transform 逻辑；transform/eval 保护在 qhly_changeDynamicSkin 内。
 */
import { lib, game, get, _status } from '../core/context.js';

export function registerSkinChange() {
//修改势力变身不确定
    game.qhly_changeSkillSkin = function (player, skill) {
      if (!skill || !player) return;
      if (skill != 'kill') {
        if (lib.qhly_changeSkillSkin[skill]) {
          if (Date.now() - lib.qhly_changeSkillSkin[skill] < 400) {
            lib.qhly_changeSkillSkin[skill] = Date.now();
            return;
          }
        }
        lib.qhly_changeSkillSkin[skill] = Date.now();
      }
      
      // 处理回合内外变身
      if (skill == 'phaseBegin' || skill == 'phaseEnd') {
        for (let i = 0; i < 2; i++) {
          let playerName = game.qhly_getRealName(player['name' + (i + 1)]);
          if (!playerName || !lib.qhly_skinChange[playerName]) continue;
          
          let currentSkin = game.qhly_getSkin(player['name' + (i + 1)]);
          let currentSkinName = game.qhly_earse_ext(currentSkin);
          
          // 查找对应的变身皮肤
          let targetSkin = null;
          
          // 先检查新格式的配置
          if (lib.qhly_skinChange[playerName].condition && lib.qhly_skinChange[playerName].condition[skill]) {
            let transformName = lib.qhly_skinChange[playerName].condition[skill].transform;
            if (lib.qhly_skinChange[playerName].special && lib.qhly_skinChange[playerName].special[transformName]) {
              targetSkin = lib.qhly_skinChange[playerName].special[transformName].name;
            }
          }
          
          // 如果没有找到新格式的配置，检查旧格式
          // 先检查当前皮肤的配置
          if (!targetSkin && lib.qhly_skinChange[playerName][currentSkinName] && lib.qhly_skinChange[playerName][currentSkinName].source == skill) {
            targetSkin = currentSkinName;
          }
          
          // 如果当前皮肤没有匹配，再遍历所有配置查找
          if (!targetSkin) {
            for (let skinName in lib.qhly_skinChange[playerName]) {
              if (lib.qhly_skinChange[playerName][skinName].source == skill) {
                targetSkin = skinName;
                break;
              }
            }
          }
          
          if (targetSkin) {
            let currentStatus = game.qhly_getPlayerStatus(player, i == 1);
            let skinConfig = lib.qhly_skinChange[playerName][targetSkin];
            // 对于phaseBegin和phaseEnd，如果当前皮肤就是targetSkin，说明是来回切换，应该允许
            // 对于其他情况，检查是否有return属性，如果没有return属性或return为false，则只在未变身时变身
            if (targetSkin != currentSkinName && !skinConfig.return && currentStatus == 2) {
              continue;
            }
            game.qhly_setPlayerStatus(player, i == 1, 3 - currentStatus);
            game.qhly_checkPlayerImageAudio(playerName, currentSkin, player, function () {
              if (!player._qhlyIsChanged) player._qhlyIsChanged = [0, 0];
              player._qhlyIsChanged[i] = 1 - player._qhlyIsChanged[i];
              player.node['avatar' + (i ? '2' : '')].qhly_origin_setBackgroundImage(player._qhly_skinChange[i]);
              if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
              if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
              _status.qhly_replaceSkin[playerName][currentSkin] = player._qhly_skinChange[i];
            }, undefined);
          }
        }
        return;
      }
      
      // 处理其他类型的变身
      for (let i = 0; i < 2; i++) {
        let playerName = game.qhly_getRealName(player['name' + (i + 1)]);
        if (!playerName) continue;
        let skin = game.qhly_getSkin(player['name' + (i + 1)]);
        if (lib.qhly_skinChange[playerName] && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)] && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)].source && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)].source == skill) {
          let currentStatus = game.qhly_getPlayerStatus(player, i == 1);
          let skinConfig = lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)];
          // 检查是否有return属性，如果没有return属性或return为false，则只在未变身时变身
          if (!skinConfig.return && currentStatus == 2) {
            continue;
          }
          game.qhly_setPlayerStatus(player, i == 1, 3 - currentStatus);
          game.qhly_checkPlayerImageAudio(playerName, skin, player, function () {
            if (!player._qhlyIsChanged) player._qhlyIsChanged = [0, 0];
            player._qhlyIsChanged[i] = 1 - player._qhlyIsChanged[i];
            player.node['avatar' + (i ? '2' : '')].qhly_origin_setBackgroundImage(player._qhly_skinChange[i]);
            if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
            if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
            _status.qhly_replaceSkin[playerName][skin] = player._qhly_skinChange[i];
          }, undefined);
        }
      }
    }
}
