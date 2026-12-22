// @ts-nocheck
import {lib,get,_status,ui,game,ai} from './extension/noname.js';
import {nonameInitialized} from '../../noname/util/index.js'
import { effectsPath } from './core/paths.js';
// 重构：DynamicPlayer 工厂（原内联闭包迁出）
import { createDynamicPlayer } from './player/dynamic-player.js';
// 重构：生命周期方法工厂（原内联6函数迁出）
import { createPlayerLifecycle } from './player/lifecycle.js';
// 重构：皮肤数据层注册模块
import { registerSkinData } from './skin/data.js';
// 重构：技能换肤注册模块
import { registerSkinChange } from './skin/change.js';
// 重构：音频职责（BGM/技能语音/死亡胜利音等，从 content.js 打散）
import { registerAudio } from './skin/audio.js';
// 重构：皮肤操作职责（换肤/换音/按钮同步，从 content.js 打散）
import { registerSkinOperations } from './skin/operations.js';
// 重构：对话框与编辑职责（bigEdit/playerWindow 等，从 content.js 打散）
import { registerDialogs } from './view/dialogs.js';
// 重构：视图打开职责（open_small_dragon/open_small/open_new/open，从 content.js 打散）
import { registerWindowOpen } from './view/window-open.js';
// 重构：视图控件与工具职责（refreshSShp/formatDS/addDrag 等，从 content.js 打散）
import { registerControls } from './view/controls.js';
// 重构：视图渲染器注册模块
import { registerSmallWindows } from './view/small-window.js';
import { registerDecadeView } from './view/decade-view.js';
import { registerNewView } from './view/new-view.js';
import { registerDetect } from './skin/detect.js';
import { registerButtons } from './view/buttons.js';
import { registerSkills } from './player/skills.js';
export let CONTENT = function (config, pack) {
    if(lib.config.qhly_funcLoadInPrecontent && !window.qhly_inPercontent){
      return;
    }
    
    var skinSwitch = window.skinSwitch;
    const qhlyLib = ['qhly_skinShare', 'qhly_skinEdit', 'qhly_skinChange', 'qhly_changeSkillSkin'];
    for (let l of qhlyLib) if (!lib[l]) lib[l] = {};
    // 重构：DynamicPlayer 闭包迁至 player/dynamic-player.js，工厂注入依赖，闭包内逻辑未改
    var qhly_DynamicPlayer = createDynamicPlayer();
    lib.arenaReady.push(function () {
      registerSkills(lib, game);
      if (!window.decadeUI) {
        let viewConfig = lib.config['extension_千幻聆音_qhly_currentViewSkin'];
        if ((viewConfig == 'decade' || viewConfig == 'shousha') && !lib.config['extension_千幻聆音_qhly_decadeCloseDynamic']) {
          let cfm = confirm("千幻聆音：检测到十周年UI并未正常开启，无法正常使用千幻聆音中的十周年和手杀主题的动皮功能，点击【确定】将关闭所有动皮功能，点击【取消】将为您切换至默认主题并重启。");
          if (cfm) {
            game.saveConfig('extension_千幻聆音_qhly_decadeCloseDynamic', true);
          } else {
            game.saveConfig('extension_千幻聆音_qhly_decadeCloseDynamic', true);
            game.reload();
          }
        }
      } else {
        decadeUI.animation.loadSpine(window.qhlyUI.assets.huanpifu.name, "skel");
        decadeUI.animation.loadSpine(window.qhlyUI.assets.pinzhi.name, "skel");
        decadeUI.animation.loadSpine(window.qhlyUI.assets.huanfu.name, "skel");
        if (!lib.config.qhly_mentionDynamic2) {
          let viewConfig = lib.config['extension_千幻聆音_qhly_currentViewSkin'];
          if ((viewConfig == 'decade' || viewConfig == 'shousha') && lib.config['extension_千幻聆音_qhly_decadeCloseDynamic']) {
            if (confirm("千幻聆音：检测到您开启了千幻聆音设置中的“关闭所有动皮效果”，这将无法正常使用千幻聆音的动皮功能（并有可能造成其它错误），点击【确定】关闭该选项，点击【取消】将不再提醒。")) {
              game.saveConfig('extension_千幻聆音_qhly_decadeCloseDynamic', false);
            } else {
              game.saveConfig('qhly_mentionDynamic2', true);
            }
          }
        }
        if (game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
          window.dynamicExt = window.skinSwitch;
          skinSwitch.dynamic.transformDst = function (player, isPrimary, dstInfo, extraParams = { isOrigin: false, huanfuEffect: null }) {
            const avatar = isPrimary ? player.dynamic.primary : player.dynamic.deputy
            let { isOrigin, huanfuEffect } = extraParams
            // 标明这时转换播放骨骼
            // [修复] formatDS 会原地改写配置，先深拷贝，避免 transform 流程污染
            // decadeUI.dynamicSkin；后续 playDynamic 还会再拷贝一次作为播放副本。
            dstInfo = game.qhly_deepClone(dstInfo);
            dstInfo = game.qhly_formatDS(dstInfo, player.name);
            dstInfo = Object.assign({}, dstInfo)
            dstInfo._transform = true
            if (dstInfo.name == null || dstInfo.name === avatar.name) {
              if (dstInfo.action) {
                skinSwitch.postMsgApi.changeAvatarAction(player, isPrimary, dstInfo, isOrigin)
              }
              if (dstInfo.skin) {
                skinSwitch.postMsgApi.changeSkelSkin(player, dstInfo.skin, isPrimary)
              }
            } else {
              dstInfo.player = dstInfo
              let huanfuEff = {
                name: effectsPath('transform/default'),
                scale: 0.7,
                speed: 0.6,
                delay: 0.3, // 默认设置的延迟是0.2秒
              }
              const changeEffects = skinSwitch.effects.transformEffects
              if (huanfuEffect) {
                if (typeof huanfuEffect === 'string') {
                  if (huanfuEffect in changeEffects) {
                    huanfuEffect = changeEffects[huanfuEffect]
                  } else {
                    huanfuEffect = { name: huanfuEffect };
                  }
                }
                huanfuEff = Object.assign(huanfuEff, huanfuEffect)
                huanfuEff.name = effectsPath('transform/' + huanfuEffect.name)
              }
              skinSwitch.chukuangWorkerApi.playEffect(huanfuEff, { parent: player })
              dstInfo.deputy = !isPrimary
              setTimeout(() => {
                player.stopDynamic(isPrimary, !isPrimary)
                player.playDynamic(dstInfo, !isPrimary);
              }, (huanfuEff.delay || 0) * 1000)
              if (dstInfo.background) {
                player.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/十周年UI/assets/dynamic/' + dstInfo.background + '")';
              }
              player.classList.add(!isPrimary ? 'd-skin2' : 'd-skin');
              skinSwitch.dynamic.startPlay2Random(player)
              // 皮肤变化了, 修改编辑的全局变量
              if (isPrimary && window.dynamicEditBox && player === game.me) {
                dynamicEditBox.updateGlobalParams()
              }
            }
          }
        } else {
          window.dynamicExt = null;
          newDuilib.DynamicPlayer = qhly_DynamicPlayer;
        }
      }
      if (window.decadeUI && !lib.config['extension_千幻聆音_qhly_decadeCloseDynamic'] && (lib.config.qhly_currentViewSkin == 'decade' || lib.config.qhly_currentViewSkin == 'shousha')) {
        if (Object.defineProperties) {
          Object.defineProperties(lib.element.player, {
            $init:{
              get: function(){
                return lib.element.player.qh_old_$init;
              },
              enumerable: true,
              configurable: true,
            },
            init: {
              get: function () {
                return this.qhly_init || qhly_init;
              },
              set: function (d) {
                var newInit = d.toString();
                if (newInit.indexOf('playDynamic') == -1) this.qhly_init = d;
                else if (!lib.config.qhly_mentionDynamic) {
                  if (confirm("千幻聆音：检测到有扩展修改武将登场动皮播放，这将与千幻聆音“十周年”或“手杀”样式冲突，点击【确定】为您切换为其他样式。若点击【取消】，将不再对此消息进行提示。")) {
                    game.saveConfig('extension_千幻聆音_qhly_decadeCloseDynamic', true);
                    game.reload();
                  } else {
                    game.saveConfig('qhly_mentionDynamic', true);
                  }
                }
              },
              enumerable: true,
              configurable: true,
            },
            uninit: {
              get: function () {
                return qhly_uninit;
              },
              set: function () {
              },
              enumerable: true,
              configurable: true,
            },
            reinit: {
              get: function () {
                return qhly_reinit;
              },
              set: function () {
              },
              enumerable: true,
              configurable: true,
            },
            stopDynamic: {
              get: function () {
                return qhly_stopdynamic;
              },
              set: function () {
              },
              enumerable: true,
              configurable: true,
            },
            playDynamic: {
              get: function () {
                return qhly_playdynamic;
              },
              set: function () {
              },
              enumerable: true,
              configurable: true,
            },
            showCharacter: {
              get: function () {
                return qhly_showcharacter;
              },
              set: function () {
              },
              enumerable: true,
              configurable: true,
            },
          });
        } else {
          lib.element.player.$init = lib.element.player.qh_old_$init;
          lib.element.player.init = qhly_init;
          lib.element.player.uninit = qhly_uninit;
          lib.element.player.reinit = qhly_reinit;
          lib.element.player.playDynamic = qhly_playdynamic;
          lib.element.player.stopDynamic = qhly_stopdynamic;
          lib.element.player.showCharacter = qhly_showcharacter;
        }
        for (var i = 0; i < game.players.length; i++) {
          if (Object.defineProperties) {
            Object.defineProperties(game.players[i], {
              init: {
                get: function () {
                  return this.qhly_init || qhly_init;
                },
                set: function (d) {
                  var newInit = d.toString();
                  if (newInit.indexOf('playDynamic') == -1) this.qhly_init = d;
                  else if (!lib.config.qhly_mentionDynamic) {
                    if (confirm("千幻聆音：检测到有扩展修改武将登场动皮播放，这将与千幻聆音“十周年”或“手杀”样式冲突，点击【确定】为您切换为其他样式。若点击【取消】，将不再对此消息进行提示。")) {
                      game.saveConfig('extension_千幻聆音_qhly_decadeCloseDynamic', true);
                      game.reload();
                    } else {
                      game.saveConfig('qhly_mentionDynamic', true);
                    }
                  }
                },
                enumerable: true,
                configurable: true,
              },
              uninit: {
                get: function () {
                  return qhly_uninit;
                },
                set: function () {
                },
                enumerable: true,
                configurable: true,
              },
              reinit: {
                get: function () {
                  return qhly_reinit;
                },
                set: function () {
                },
                enumerable: true,
                configurable: true,
              },
              stopDynamic: {
                get: function () {
                  return qhly_stopdynamic;
                },
                set: function () {
                },
                enumerable: true,
                configurable: true,
              },
              playDynamic: {
                get: function () {
                  return qhly_playdynamic;
                },
                set: function () {
                },
                enumerable: true,
                configurable: true,
              },
              showCharacter: {
                get: function () {
                  return qhly_showcharacter;
                },
                set: function () {
                },
                enumerable: true,
                configurable: true,
              },
            });
          } else {
            game.players[i].init = qhly_init;
            game.players[i].uninit = qhly_uninit;
            game.players[i].reinit = qhly_reinit;
            game.players[i].playDynamic = qhly_playdynamic;
            game.players[i].stopDynamic = qhly_stopdynamic;
            game.players[i].showCharacter = qhly_showcharacter;
          }
        }
      }
      // 修复：绑定头像点击委托（decade/shousha 模式下 qhly_init 不被调用，需在此兜底）
      if (game.qhly_bindAvatarDelegation) game.qhly_bindAvatarDelegation();
    });
    // 重构：6个生命周期函数迁至 player/lifecycle.js，工厂返回，同名var接住，引用点不变
    var _qhlyLifecycle = createPlayerLifecycle();
    var qhly_init = _qhlyLifecycle.qhly_init;
    var qhly_uninit = _qhlyLifecycle.qhly_uninit;
    var qhly_reinit = _qhlyLifecycle.qhly_reinit;
    var qhly_stopdynamic = _qhlyLifecycle.qhly_stopdynamic;
    var qhly_playdynamic = _qhlyLifecycle.qhly_playdynamic;
    var qhly_showcharacter = _qhlyLifecycle.qhly_showcharacter;
    lib.qhly_stopdynamic = qhly_stopdynamic;
    lib.qhly_playdynamic = qhly_playdynamic;
    lib.qhly_showcharacter = qhly_showcharacter;
    lib.skill._qhcreateYH = {
      trigger: {
        global: ['showCharacter', 'die'],
      },
      direct: true,
      forced: true,
      charlotte: true,
      forceDie: true,
      filter: function () {
        return window.decadeUI;
      },
      content: function () {
        if (player.isDead()) player.stopDynamic();
        game.qhly_checkYH(player);
      }
    }
    lib.skill._qhlyChangeSkin = {
      trigger: {
        player: 'changeHp',
      },
      filter: function (event, player) {
        return lib.qhly_skinChange[game.qhly_getRealName(player.name1)] || lib.qhly_skinChange[game.qhly_getRealName(player.name2)];
      },
      direct: true,
      forced: true,
      charlotte: true,
      content: function () {
        for (let i = 0; i < 2; i++) {
          if (!player['name' + (i + 1)]) continue;
          let playerName = game.qhly_getRealName(player['name' + (i + 1)]);
          let skin = game.qhly_getSkin(playerName);
          if (lib.qhly_skinChange[playerName] && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)] && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)].source && lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)].source.indexOf('hp_') == 0) {
            if (!player._qhly_gonnaChange) player._qhly_gonnaChange = [0, 0];
            if (trigger.num > 0) {
              player._qhly_gonnaChange[i] = 1;
            }
            if (lib.qhly_skinChange[playerName][game.qhly_earse_ext(skin)].phase && trigger.name == 'recover' || trigger.name == 'phase' && player._qhly_gonnaChange[i] != 1) continue;
            if (trigger.name == 'phase') player._qhly_gonnaChange[i] = 0;
            game.qhly_checkPlayerImageAudio(playerName, skin, player, function () {
              player.node['avatar' + (i ? '2' : '')].qhly_origin_setBackgroundImage(player._qhly_skinChange[i]);
              if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
              _status.qhly_replaceSkin[playerName][skin] = player._qhly_skinChange[i];
              if (!player._qhlyIsChanged) player._qhlyIsChanged = [0, 0];
              if (trigger.num < 0) player._qhlyIsChanged[i] = 1;
              else player._qhlyIsChanged[i] = 0;
            });
          }
        }
      }
    }
    
    lib.skill._qhlyPhaseSkinBegin = {
      trigger: {
        player: 'phaseBegin',
      },
      filter: function (event, player) {
        return lib.qhly_skinChange[game.qhly_getRealName(player.name1)] || lib.qhly_skinChange[game.qhly_getRealName(player.name2)];
      },
      direct: true,
      forced: true,
      charlotte: true,
      content: function () {
        let phaseType = 'phaseBegin';
        
        for (let i = 0; i < 2; i++) {
          if (!player['name' + (i + 1)]) continue;
          let playerName = game.qhly_getRealName(player['name' + (i + 1)]);
          if (!playerName || !lib.qhly_skinChange[playerName]) continue;
          
          let targetSkin = null;
          for (let skinName in lib.qhly_skinChange[playerName]) {
            if (lib.qhly_skinChange[playerName][skinName].source == phaseType) {
              targetSkin = skinName;
              break;
            }
          }
          
          if (targetSkin) {
            let skin = game.qhly_getSkin(playerName);
            game.qhly_setPlayerStatus(player, i == 1, 3 - game.qhly_getPlayerStatus(player, i == 1));
            game.qhly_checkPlayerImageAudio(playerName, skin, player, function () {
              if (!player._qhlyIsChanged) player._qhlyIsChanged = [0, 0];
              player._qhlyIsChanged[i] = 1 - player._qhlyIsChanged[i];
              player.node['avatar' + (i ? '2' : '')].qhly_origin_setBackgroundImage(player._qhly_skinChange[i]);
              if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
              if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
              _status.qhly_replaceSkin[playerName][skin] = player._qhly_skinChange[i];
            });
          }
        }
      }
    }
    
    lib.skill._qhlyPhaseSkinEnd = {
      trigger: {
        player: 'phaseEnd',
      },
      filter: function (event, player) {
        return lib.qhly_skinChange[game.qhly_getRealName(player.name1)] || lib.qhly_skinChange[game.qhly_getRealName(player.name2)];
      },
      direct: true,
      forced: true,
      charlotte: true,
      content: function () {
        let phaseType = 'phaseEnd';
        
        for (let i = 0; i < 2; i++) {
          if (!player['name' + (i + 1)]) continue;
          let playerName = game.qhly_getRealName(player['name' + (i + 1)]);
          if (!playerName || !lib.qhly_skinChange[playerName]) continue;
          
          let skin = game.qhly_getSkin(playerName);
          let currentSkinName = game.qhly_earse_ext(skin);
          let currentStatus = game.qhly_getPlayerStatus(player, i == 1);
          
          let targetSkin = null;
          for (let skinName in lib.qhly_skinChange[playerName]) {
            if (lib.qhly_skinChange[playerName][skinName].source == phaseType) {
              // 检查当前皮肤名称是否匹配
              if (currentSkinName == skinName) {
                targetSkin = skinName;
                break;
              }
              else if (currentStatus == 2 && player._qhly_skinChange && player._qhly_skinChange[i]) {
                let currentImagePath = player._qhly_skinChange[i].replace(/\\/g, '/');
                if (currentImagePath.indexOf(skinName) != -1) {
                  targetSkin = skinName;
                  break;
                }
              }
            }
          }
          
          if (targetSkin) {
            let oldStatus = game.qhly_getPlayerStatus(player, i == 1);
            game.qhly_setPlayerStatus(player, i == 1, 3 - oldStatus);
            game.qhly_checkPlayerImageAudio(playerName, skin, player, function () {
              if (!player._qhlyIsChanged) player._qhlyIsChanged = [0, 0];
              player._qhlyIsChanged[i] = 1 - player._qhlyIsChanged[i];
              player.node['avatar' + (i ? '2' : '')].qhly_origin_setBackgroundImage(player._qhly_skinChange[i]);
              if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
              if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
              _status.qhly_replaceSkin[playerName][skin] = player._qhly_skinChange[i];
            });
          }
        }
      }
    }
    
    // 检测造成伤害次数并且根据皮肤配置触发变身
    lib.skill._qhlyCheckDamageTimes = {
      trigger: {
        source: ['damage'],
      },
      filter: function (event, player) {
        function hasDamageTimesConfig(name) {
          if (!name) return false;
          let realName = game.qhly_getRealName(name);
          if (!realName || !lib.qhly_skinChange[realName]) return false;
          for (let skin in lib.qhly_skinChange[realName]) {
            let info = lib.qhly_skinChange[realName][skin];
            if (info && typeof info.source === 'string' && info.source.indexOf('damageTimes_') === 0) {
              return true;
            }
          }
          return false;
        }
        return hasDamageTimesConfig(player.name1) || hasDamageTimesConfig(player.name2);
      },
      direct: true,
      charlotte: true,
      forced: true,
      content: function () {
        if (!player._qhly_damageTimes) player._qhly_damageTimes = [0, 0];
        for (let i = 0; i < 2; i++) {
          if (!player['name' + (i + 1)]) continue;
          let realName = game.qhly_getRealName(player['name' + (i + 1)]);
          if (!realName || !lib.qhly_skinChange[realName]) continue;
          player._qhly_damageTimes[i] += 1;
          let targetKey = 'damageTimes_' + player._qhly_damageTimes[i];
          let matched = false;
          for (let skinName in lib.qhly_skinChange[realName]) {
            let info = lib.qhly_skinChange[realName][skinName];
            if (info && info.source === targetKey) {
              matched = true;
              break;
            }
          }
          if (!matched) continue;
          game.qhly_changeSkillSkin(player, targetKey);
        }
      }
    }
    
    lib.skill._qhlyChageKillingSkin = {
      trigger: { global: 'die' },
      filter: function (event, player) {
        if (!event.source || !event.source.name1 || event._qhlyChangeKillSkin) return false;
        return lib.qhly_skinChange[game.qhly_getRealName(event.source.name1)] || lib.qhly_skinChange[game.qhly_getRealName(event.source.name2)];
      },
      direct: true,
      forced: true,
      charlotte: true,
      content: function () {
        var current = trigger.source;
        trigger._qhlyChangeKillSkin = true;
        game.qhly_changeSkillSkin(current, 'kill');
      }
    }
 
 //千幻势力变身自己加
    lib.skill._qhlyCheckSkin = {
      trigger: { global: 'gameStart' },
      direct: true,
      forced: true,
      charlotte: true,
      firstDo: true,
      content: function () {
        game.qhly_checkYH(player);
        if (lib.qhly_skinChange[player.name1] || lib.qhly_skinChange[player.name2]) {
          if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
          var num = player.name2 == undefined ? 1 : 2;
          for (var i = 0; i < num; i++) {
            game.qhly_setCurrentSkin(game.qhly_getRealName(player['name' + (i + 1)]), game.qhly_getSkin(game.qhly_getRealName(player['name' + (i + 1)])));
          }
        }
      }
    }
  lib.skill._qhlyChangeGroupSkin = {
    trigger: {
      global: 'gameStart'
    },
    filter: function (event, player) {
      return lib.qhly_skinChange[game.qhly_getRealName(player.name1)] || lib.qhly_skinChange[game.qhly_getRealName(player.name2)];
    },
    direct: true,
    forced: true,
    charlotte: true,
    content: function () {
      var groupMap = {
        'wei': ['wei'],
        'shu': ['shu'],
        'wu': ['wu'],
        'qun': ['qun']
      };
      function getFirstGroupType(characterName) {
        var group = get.groupnature(lib.character[characterName]);
        for (var type in groupMap) {
          if (groupMap[type].some(function (keyword) { return group.startsWith(keyword); })) {
            return type;
          }
        }
        return null;
      }
      var playerGroupType = getFirstGroupType(player.name);
      var currentPlayerGroupType = player.group;
      if (currentPlayerGroupType !== playerGroupType) {
        if (typeof game.qhly_changeSkillSkin === 'function') {
          game.qhly_changeSkillSkin(player, 'changeGroup');
        }
      }
    }
  };

  lib.skill._qhlyTransformGroup = {
    trigger: {
      player: 'useSkill'
    },
    filter: function (event, player) {
      if (event.skill != '_qhlyTransformGroup') return false;
      return lib.qhly_skinChange[game.qhly_getRealName(player.name1)] || lib.qhly_skinChange[game.qhly_getRealName(player.name2)];
    },
    direct: true,
    forced: true,
    charlotte: true,
    content: function () {
      var groupMap = {
        'wei': ['wei'],
        'shu': ['shu'],
        'wu': ['wu'],
        'qun': ['qun']
      };
      function getFirstGroupType(characterName) {
        var group = get.groupnature(lib.character[characterName]);
        for (var type in groupMap) {
          if (groupMap[type].some(function (keyword) { return group.startsWith(keyword); })) {
            return type;
          }
        }
        return null;
      }
      var playerGroupType = getFirstGroupType(player.name);
      var currentPlayerGroupType = player.group;
      if (currentPlayerGroupType !== playerGroupType) {
        player.group = playerGroupType;
        if (player.node && player.node.name) {
          player.node.name.dataset.nature = get.groupnature(playerGroupType);
        }
        if (typeof game.qhly_changeSkillSkin === 'function') {
          game.qhly_changeSkillSkin(player, 'changeGroup');
        }
      }
    }
  };
 
    // 重构：技能换肤（593-687）迁至 skin/change.js，注册函数原样挂载。
    registerSkinChange();
    // 修复：必须在 registerAudio() 覆盖 game.playAudio/playSkillAudio 之前保存原生函数，
    // 否则 qhly_originPlayAudio 会捕获包装函数自身，播放音频时无限递归(Maximum call stack size exceeded)。
    // v2 原顺序即"先保存、后覆盖"，重构把覆盖前移到这里时漏迁了保存语句。
    game.qhly_originPlayAudio = game.playAudio;
    game.qhly_originPlaySkillAudio = game.playSkillAudio;
    // 重构：音频职责（22个函数）迁至 skin/audio.js，挂载名不变。
    registerAudio();
    // 修复：registerDetect/registerButtons 此前只 import 未调用，导致 qhly_getCurrentPlayer 等函数未挂载。
    // detect 提供 qhly_getCurrentPlayer/qhly_getDengJie/qhly_hasDynamicSkin 等基础工具；
    // buttons 提供 qhly_getAllButtons/qhly_showButtons/qhly_hideButtons/qhly_refreshSuits。
    // 二者均为参数注入式模块，需显式传入 lib/game/ui/get/_status。
    registerDetect(lib, game, ui, get, _status);
    registerButtons(lib, game, ui, get, _status);
    // 重构：皮肤操作（4个函数）迁至 skin/operations.js，裸引用改走 lib. 前缀。
    registerSkinOperations();
    // 重构：对话框与编辑（6个函数）迁至 view/dialogs.js，挂载名不变。
    registerDialogs();
    // 重构：视图打开（4个函数）迁至 view/window-open.js，挂载名不变。
    registerWindowOpen();
    // 重构：视图控件与工具（10个函数）迁至 view/controls.js，挂载名不变。
    registerControls();
    if (!lib.config.qhly_decadeBigBak) {
      lib.config.qhly_decadeBigBak = 1;
      game.saveConfig('qhly_decadeBigBak', 1);
    }
    game.thunderFileExist = function (url) {
      if (window.XMLHttpRequest) {
        var http = new XMLHttpRequest();
      }
      else {
        var http = new ActiveXObject("Microsoft.XMLHTTP");
      }
      http.open('HEAD', url, false);
      try {
        http.send();
        return http.status != 404;
      } catch (err) {
        return false;
      }
    }
    if (lib.config.qhly_jianghun === undefined) lib.config.qhly_jianghun = 114514;
    if (!lib.config.qhly_shoushadengjie) lib.config.qhly_shoushadengjie = {};
    _status.qhly_shoushajinjie = [100, 6300, 23600, 160000/* , 442000 */];
    _status.qhly_jinjietiao = null;
    var QHLY_DEBUGMODE = false;
    var jianghunUp = function () {
      lib.config.qhly_jianghun += 50000;
      lib.config.qhly_jianghun = Math.min(800000, lib.config.qhly_jianghun);
      game.saveConfig('qhly_jianghun', lib.config['qhly_jianghun']);
    }
    var qhly_mvp = function (result) {
      if (!lib.config['extension_千幻聆音_qhly_mvp']) return;
      var mvpplayers = game.players.concat(game.dead), list = [];
      for (var i = 0; i < mvpplayers.length; i++) {
        list[i] = [mvpplayers[i]];
        var score = 0;
        for (j = 0; j < mvpplayers[i].stat.length; j++) {
          if (mvpplayers[i].stat[j].damage != undefined) score += mvpplayers[i].stat[j].damage;
          if (mvpplayers[i].stat[j].damaged != undefined) score += mvpplayers[i].stat[j].damaged;
          if (mvpplayers[i].stat[j].gain != undefined) score += mvpplayers[i].stat[j].gain;
          if (JSON.stringify(mvpplayers[i].stat[j].skill) != '{}') score += Object.keys(mvpplayers[i].stat[j].skill).length;
          for (k in mvpplayers[i].stat[j].card) {
            score += mvpplayers[i].stat[j].card[k];
          }
          if (mvpplayers[i].stat[j].kill != undefined) score += mvpplayers[i].stat[j].kill * 2;
        }
        list[i].push(score);
      }
      list.sort(function (a, b) {
        return b[1] - a[1];
      })
      while (result == !list[0][0].isFriendsOf(game.me) && list.length) list.shift();
      if (list.length && list[0][1]) window.qhly_playVictoryAudio(list[0][0].name1);
    }
    lib.onover.push(jianghunUp);
    lib.onover.push(qhly_mvp);
    if (lib.config.qhly_skinset) {
      if (!lib.config.qhly_skinset.djtoggle) lib.config.qhly_skinset.djtoggle = {}
      game.saveConfig('qhly_skinset', lib.config.qhly_skinset);
    }
    game.qhly_getPlayerStatus = function (player, avatar2, name) {
      var num = 1;
      if (name) name = game.qhly_getRealName(name);
      else if (!name && get.itemtype(player) == 'player') name = game.qhly_getRealName(player['name' + (avatar2 ? '2' : '1')]);
      else if (!name) return 1;
      if (player) {
        if (player._qhly_skinStatus) return player._qhly_skinStatus[avatar2 ? 1 : 0];
        if (player._qhlyIsChanged && player._qhlyIsChanged[avatar2 ? 1 : 0]) return 2;
        if (get.itemtype(player) == 'player') var node = player.node['avatar' + (avatar2 ? '2' : '')];
        else var node = player;
        const support = ['.jpg', '.png', '.webp'];
        const bg = node.style.backgroundImage || node.style.getPropertyValue('background-image');
        if (lib.qhly_skinChange[name] && lib.qhly_skinChange[name][game.qhly_earse_ext(game.qhly_getSkin(name))]) {
          if (bg) {
            for (var s of support) {
              var index = bg.indexOf(s);
              if (index > 0) {
                var frIndex = bg.indexOf(name);
                if (frIndex > 0) {
                  var str = bg.slice(frIndex, index + 4);
                  if (lib.qhly_skinChange[name][game.qhly_earse_ext(game.qhly_getSkin(name))].image1 && str == lib.qhly_skinChange[name][game.qhly_earse_ext(game.qhly_getSkin(name))].image1) num = 2;
                }
              }
            }
          }
        }
      }
      return num;
    }
    game.qhly_setPlayerStatus = function (player, avatar2, num) {
      if (typeof player == 'object') {
        if (!player._qhly_skinStatus) player._qhly_skinStatus = [1, 1];
        player._qhly_skinStatus[avatar2 ? 1 : 0] = num;
      }
    }
    game.qhly_deepClone = function (obj, newObj) {
      var newObj = newObj || {};
      for (let key in obj) {
        if (Array.isArray(obj[key])) {
          newObj[key] = [...obj[key]];
        } else if (typeof obj[key] == 'object' && obj[key] != null) {
          if (obj[key] === obj) {
            newObj[key] = newObj;
            continue;
          }
          newObj[key] = {};
          game.qhly_deepClone(obj[key], newObj[key]);
        } else {
          newObj[key] = obj[key]
        }
      }
      return newObj;
    }
    lib.element.player.playChangeSkinEffect = function (avatar2) {
      game.qhly_playQhlyAudio('qhly_voc_dec_fanshu', null, true);
      if (!window.decadeUI) return;
      var str = 'huanpifu_', act = '';
      var huanfuType = lib.config['extension_十周年UI_newDecadeStyle'] == 'on' ? 'huanpifu' : 'huanfu';
      if (!decadeUI.animation.hasSpine(window.qhlyUI.assets[huanfuType]['name'])) return;
      var currentScale = 0.7;
      var name = avatar2 ? this.name2 : this.name1;
      if (huanfuType == 'huanpifu') {
        switch (game.qhly_getSkinLevel(name, game.qhly_getSkin(name), true)) {
          case 'xiyou': str += 'purple'; act = 2; break;
          case 'shishi': str += 'yellow'; act = 3; break;
          case 'putong': str += 'white'; break;
          case 'yuanhua': str += 'white'; act = 6; break;
          case 'chuanshuo': str += 'gules'; act = 4; break;
          case 'xianding': str += 'gules'; act = 5; break;
          case 'jueban': str += 'gules'; act = 7; break;
          default: str += 'gules'; act = 8; break;
        }
      } else {
        str = 'play';
        currentScale *= 0.65;
      }
      let bool1 = lib.config['extension_十周年UI_newDecadeStyle'] == 'on' ? true : false;
      if (this.doubleAvatar) {
        var currentWidth = bool1 ? 0.068 : 0.06;
        if (avatar2) {   //副将
          window.qhlyUI.assets[huanfuType].clip = {
            x: [0, this.offsetLeft / document.body.offsetWidth + currentWidth + (bool1 ? 0 : 0.02)],
            y: 0,
            width: [0, currentWidth],
            height: [0, 1],
            clipParent: true
          };
          decadeUI.animation.playSpine({ name: window.qhlyUI.assets[huanfuType].name, action: str }, { scale: currentScale, y: [0, 0.5], parent: this });
          decadeUI.animation.playSpine({ name: window.qhlyUI.assets.pinzhi.name, action: 'play' + act }, { scale: 0.3, x: [0, 0.75], y: [0, 0.15], parent: this });
        } else {   //主将
          window.qhlyUI.assets[huanfuType].clip = {
            x: [0, this.offsetLeft / document.body.offsetWidth + (bool1 ? 0 : 0.02)],
            y: 0,
            width: [0, currentWidth],
            height: [0, 1],
            clipParent: true
          }
          decadeUI.animation.playSpine({ name: window.qhlyUI.assets[huanfuType].name, action: str }, { scale: currentScale, x: [0, 0.5], y: [0, 0.5], parent: this });
          decadeUI.animation.playSpine({ name: window.qhlyUI.assets.pinzhi.name, action: 'play' + act }, { scale: 0.3, x: [0, 0.25], y: [0, 0.15], parent: this });
        }
      } else {
        decadeUI.animation.playSpine({ name: window.qhlyUI.assets[huanfuType].name, action: str }, { scale: currentScale, y: [0, 0.5], parent: this });
        if (huanfuType == 'decade') decadeUI.animation.playSpine({ name: window.qhlyUI.assets.pinzhi.name, action: 'play' + act }, { scale: 0.5, y: [0, 0.15], parent: this });
      }
    }

    game.qhly_getDynamicSkin = function (skinName, playerName) {
      if (!window.decadeUI) return false;
      if (!playerName) return false;
      var dskins = decadeUI.dynamicSkin;
      var skins = dskins[playerName];
      if (skins) {
        if (skinName) return skins[skinName];
        else {
          var skin;
          var value = game.qhly_getSkin(playerName);
          if (value) value = value.substring(0, value.lastIndexOf('.'));
          else value = '经典形象';
          if (lib.config.qhly_skinset.djtoggle &&
            lib.config.qhly_skinset.djtoggle[playerName] &&
            lib.config.qhly_skinset.djtoggle[playerName][value]) return false;
          for (var j of Object.keys(skins)) {
            if (j == value) skin = skins[value];
          }
          if (skin) return skin;
          else return false;
        }
      } else return false;
    }
    game.qhly_checkYH = function (player, group) {
      if(lib.config.qhly_close_circle_top === true)return;
      if (lib.config['extension_十周年UI_newDecadeStyle'] == "on") return;
      if (!player || get.itemtype(player) != 'player') return;
      let gro = player.group || group;
      if (!gro) gro = 'weizhi';
      let isYh = false;
      if (player.dynamic) {
        if (player.dynamic.primary && player.dynamic.primary != null && !player.isUnseen(0)) isYh = true;
        if (player.dynamic.deputy && player.dynamic.deputy != null && !player.isUnseen(1)) isYh = true;
        if (player.isDead()) isYh = false;
      }
      let skinYh = player.getElementsByClassName("skinYh");
      if (skinYh.length > 0) skinYh[0].remove();
      if (isYh && skinYh.length == 0) {
        let yh = document.createElement("img");
        yh.classList.add("skinYh");
        yh.src = lib.qhly_path + "assets/image/border/" + gro + ".png";
        yh.onerror = function () {
          yh.src = lib.qhly_path + "assets/image/border/weizhi.png"
        }
        player.appendChild(yh);
      }
    }
    game.qhly_getRealName = function (name) {
      if (name === undefined) return undefined;
      if (!name) return;
      var realName = name;
      if (lib.qhly_skinShare[name] && lib.qhly_skinShare[name].name) realName = lib.qhly_skinShare[name].name;
      return realName;
    }
    game.qhly_getCoordinate = function (domNode, subtr) {
      if (!domNode && !window.decadeUI) return false;
      var rect = domNode.getBoundingClientRect();
      return {
        x: rect.left,
        y: decadeUI.get.bodySize().height - (subtr ? rect.bottom : 0),
        width: rect.width,
        height: rect.height
      };
    }
    game.qhly_postMessage = function (node, data, mode, noAlert) {
      if (!node.dynamic || !node.dynamic.renderer) return;
      if (!node.dynamic.renderer.postMessage) {
        if (!noAlert) alert('开启过太多动皮，无法调整，请重启游戏！');
        return;
      }
      switch (window.dynamicExt) {
        case window.skinSwitch: {
          skinSwitch.postMsgApi.resizePos(node, mode, data);
        }
          break;
        default: {
          if (mode == 'daiji') node.dynamic.renderer.postMessage(data);
        }
      }
    }
    //--------------------------------------新增
    if (!lib.qhly_callbackList) {
      lib.qhly_callbackList = [];
    }
    lib.qhly_dirskininfo = {};
    if (!lib.config.qhly_changeSex) lib.config.qhly_changeSex = {};
    game.qhly_importSkinInfo = function (obj) {
      lib.qhly_dirskininfo[obj.name] = obj;
    };
    lib.qhly_filterPlainText = function (str) {
      if (!str) return "";
      var regex = /(<([^>]+)>)/ig;
      return str.replace(regex, "");
    };
    lib.qhly_slimName = function(str){
      return get.slimName(str);
    };
    lib.qhly_getSkillKeyWordColorList = function () {
      if (!lib.config.qhly_keymark) return null;
      if (lib.config.qhly_keymark.length == 0) return null;
      var pairs = lib.config.qhly_keymark.split(";");
      var obj = {};
      for (var pair of pairs) {
        var us = pair.split(":");
        if (us[0] && us[1] && us[0].length && us[1].length) {
          obj[us[0]] = us[1];
        }
      }
      return obj;
    };
    String.prototype.replaceAll = function (s1, s2) {
      return this.replace(new RegExp(s1, "gm"), s2);
    };
    lib.qhly_keyMark = function (str) {
      if (!lib.config.qhly_keymarkopen) return str;
      var obj = lib.qhly_getSkillKeyWordColorList();
      if (!obj) return str;
      for (var k in obj) {
        var v = obj[k];
        if (k.indexOf("#") == 0) {
          var k2 = k.slice(1);
          str = str.replaceAll(k2, "<b style='color:" + v + "'>" + k2 + "</b>");
        } else {
          str = str.replace(k, "<b style='color:" + v + "'>" + k + "</b>");
        }
      }
      return str;
    };
    game.qhly_earseExt = function (path) {
      if (!path) return null;
      var foundDot = path.lastIndexOf('.');
      if (foundDot < 0) return path;
      return path.slice(0, foundDot);
    };
    HTMLDivElement.prototype.qhly_listen = function (func) {
      if (lib.config.touchscreen) {
        this.addEventListener('touchend', function (e) {
          func.call(this, e);
        });
        var fallback = function (e) {
          this.removeEventListener('click', fallback);
        }
        this.addEventListener('click', fallback);
      }
      else {
        this.addEventListener('click', func);
      }
      return this;
    };
    game.saveConfig('qhly_forceall', true);
    if (!lib.qhly_callbackList) {
      lib.qhly_callbackList = [];
    }
    var originGetRarity = game.getRarity;

    game.getRarity = function (name) {
      if (lib.config.qhly_rarity) {
        if (lib.config.qhly_rarity[name]) {
          return lib.config.qhly_rarity[name];
        }
      }
      if (originGetRarity) {
        return originGetRarity(name);
      }
      return 'common';
    };

    if (!get.infoHujia) {
      get.infoHujia = function () {
        return 0;
      }
    }

    ui.qhly_fixTextSize = function (node, size) {
      if (!size) size = 25;
      node.style.fontSize;
      var base = lib.config.qhly_fontsize1;
      if (!base) {
        base = 5;
      }
      if (typeof base == 'string') {
        base = parseInt(base);
      }
      if (base == 5) return size;
      var min = size / 2;
      var middle = size;
      var max = size * 2;
      var unit1 = (middle - min) / 4;
      var unit2 = (max - middle) / 4;
      if (base < 5) {
        node.style.fontSize = (middle - unit1 * (5 - base)).toFixed(2) + "px";
      } else {
        node.style.fontSize = (middle + unit2 * (base - 5)).toFixed(2) + "px";
      }
    };
    //判断文件、文件夹是否存在
    game.qhly_checkFileExist = function (path, callback) {
      if (lib.node && lib.node.fs) {
        try {
          var stat = lib.node.fs.statSync(__dirname + '/' + path);
          callback(stat);
        } catch (e) {
          callback(false);
          return;
        }
      } else if (typeof resolveLocalFileSystemURL !== 'undefined') {
        resolveLocalFileSystemURL(nonameInitialized + path, function (entry) {
          callback(true);
        }, function () {
          callback(false);
        });
      } else {
        callback(false);
      }
    };
    window.qhly_checkObject = function (str, parent) {
      if (!parent) {
        parent = window;
      }
      var arr = [];
      if (typeof str == 'string') {
        if (str.indexOf(".") < 0) {
          return parent[str];
        }
        arr = str.split(".");
        return window.qhly_checkObject(arr, parent);
      } else {
        arr = str;
      }
      if (arr.length == 0) return false;
      if (arr.length == 1) return parent[arr[0]];
      var m = arr[0];
      var n = parent[m];
      if (!n) return false;
      return window.qhly_checkObject(arr.slice(1), n);
    };
    if (window.qhly_checkObject("configMenu.appearence.config.name_font.item", lib)) {
      var fontConfigs = [lib.configMenu.appearence.config.name_font.item,
      lib.configMenu.appearence.config.identity_font.item,
      lib.configMenu.appearence.config.cardtext_font.item,
      lib.configMenu.appearence.config.global_font.item];
      var fonts = {
        'qh_heiti': "黑体",
        'qh_zhunyuan': '准圆',
        'qh_youyuan': '幼圆',
        'qh_weili': "魏隶",
        'qh_songhei': '宋黑',
      };
      for (var i of fontConfigs) {
        for (var j in fonts) {
          i[j] = fonts[j];
        }
      }
    }


    if (!lib.config.qhly_currentMusic) {
      lib.config.qhly_currentMusic = 'system';
    }

    //if(lib.config.qhly_newui === undefined){
    lib.config.qhly_newui = true;
    game.saveConfig('qhly_newui', true);
    //}
    if (ui && ui.css && ui.css.fontsheet && ui.css.fontsheet.sheet && ui.css.fontsheet.sheet.insertRule) {
      ui.css.fontsheet.sheet.insertRule("@font-face {font-family: 'qh_heiti';src: url('" + lib.qhly_path + "assets/font/heiti.woff2');}", 0);
      ui.css.fontsheet.sheet.insertRule("@font-face {font-family: 'qh_zhunyuan';src: url('" + lib.qhly_path + "assets/font/zhunyuan.woff2');}", 0);
      ui.css.fontsheet.sheet.insertRule("@font-face {font-family: 'qh_youyuan';src: url('" + lib.qhly_path + "assets/font/youyuan.woff2');}", 0);
      ui.css.fontsheet.sheet.insertRule("@font-face {font-family: 'qh_songhei';src: url('" + lib.qhly_path + "assets/font/songhei.woff2');}", 0);
      ui.css.fontsheet.sheet.insertRule("@font-face {font-family: 'qh_weili';src: url('" + lib.qhly_path + "assets/font/weili.woff2');}", 0);
    } else {
      if(!ui.qhlycss)ui.qhlycss = lib.init.sheet();
      ui.qhlycss.sheet.insertRule("@font-face {font-family: 'qh_heiti';src: url('" + lib.qhly_path + "assets/font/heiti.woff2');}", 0);
      ui.qhlycss.sheet.insertRule("@font-face {font-family: 'qh_zhunyuan';src: url('" + lib.qhly_path + "assets/font/zhunyuan.woff2');}", 0);
      ui.qhlycss.sheet.insertRule("@font-face {font-family: 'qh_youyuan';src: url('" + lib.qhly_path + "assets/font/youyuan.woff2');}", 0);
      ui.qhlycss.sheet.insertRule("@font-face {font-family: 'qh_songhei';src: url('" + lib.qhly_path + "assets/font/songhei.woff2');}", 0);
      ui.qhlycss.sheet.insertRule("@font-face {font-family: 'qh_weili';src: url('" + lib.qhly_path + "assets/font/weili.woff2');}", 0);
    }
    //关闭无名杀原有的换肤功能
    if (lib.config.change_skin) {
      game.saveConfig('change_skin', false);
      alert("请注意：本扩展功能将替代无名杀原生的换肤设置，为你带来更优秀的角色信息浏览体验。");
    }

    var originDiv = ui.create.div;
    ui.create.div = function () {
      try {
        return originDiv.apply(this, arguments);
      } catch (e) {
        window.__qhlyDebug && console.log(e);
        if (QHLY_DEBUGMODE) {
          throw e;
        }
        return originDiv.apply(this, []);
      }
    };

    //将无名杀原有的换肤数据存档，并清空。
    if (lib.config.skin && lib.config.skin.qhly_config != 'yes') {
      game.saveConfig('qhly_save_offical_skin', lib.config.skin);
      game.saveConfig('skin', { 'qhly_config': 'yes' });
    }

    lib.qhly_lihui = {};

    if (game.getFileList && lib.config.qhly_lihuiSupport) {
      game.qhly_checkFileExist('extension/千幻聆音/lihui', function (s) {
        var earseExt = function (path) {
          if (!path) return null;
          var foundDot = path.lastIndexOf('.');
          if (foundDot < 0) return path;
          return path.slice(0, foundDot);
        };
        if (s) {
          game.getFileList('extension/千幻聆音/lihui', function (folders, files) {
            if (files) {
              for (var file of files) {
                lib.qhly_lihui[earseExt(file)] = file;
              }
            }
          });
        }
      });
    }
    if (get.mode() == 'guozhan' && game.getFileList && lib.config.qhly_guozhan !== false) {
      var cpath = lib.config.qhly_originSkinPath == 'extension/千幻聆音/sanguolutouskin/' ? 'extension/千幻聆音/sanguolutouskin' : 'extension/千幻聆音/sanguoskin';
      game.qhly_checkFileExist(cpath, function (s) {
        if (s) {
          game.getFileList(cpath, function (folders, files) {
            lib.config.qhly_gzskinList = [];
            if (folders && folders.length) {
              for (var n of folders) {
                if (n.indexOf('gz_') == 0) {
                  lib.config.qhly_gzskinList.add(n);
                }
              }
            }
            game.saveConfig('qhly_gzskinList', lib.config.qhly_gzskinList);
          });
        }
      });
      game.qhly_checkFileExist('extension/千幻聆音/sanguoaudio', function (s) {
        if (s) {
          game.getFileList('extension/千幻聆音/sanguoaudio', function (folders, files) {
            lib.config.qhly_gzaudioList = [];
            if (folders && folders.length) {
              for (var n of folders) {
                if (n.indexOf('gz_') == 0) {
                  lib.config.qhly_gzaudioList.add(n);
                }
              }
            }
            game.saveConfig('qhly_gzaudioList', lib.config.qhly_gzaudioList);
          });
        }
      });
    }
    game.qhly_hasGuozhanSkin = function (name) {
      if (lib.config.qhly_gzskinList && lib.config.qhly_guozhan !== false) {
        return lib.config.qhly_gzskinList.includes(name);
      }
      return false;
    };
    game.qhly_hasGuozhanAudio = function (name) {
      if (lib.config.qhly_gzaudioList && lib.config.qhly_guozhan !== false) {
        return lib.config.qhly_gzaudioList.includes(name);
      }
      return false;
    };
    if (!lib.config.qhly_order) {
      game.saveConfig('qhly_order', {});
    }
    game.qhly_handleRect = function (rect) {
      if (game.qhly_hasExtension('十周年UI')) return rect;
      return {
        width: rect.width / game.documentZoom,
        height: rect.height / game.documentZoom,
        left: rect.left / game.documentZoom,
        top: rect.top / game.documentZoom,
        bottom: rect.bottom / game.documentZoom,
        right: rect.right / game.documentZoom,
      };
    };
    game.qhly_isForbidAI = function (name) {
      if (lib.config.forbidai && lib.config.forbidai.includes(name)) return true;
      if (lib.config.forbidai_user && lib.config.forbidai_user.includes(name)) return true;
      return false;
    };
    game.qhly_setForbidAI = function (name, forbid) {
      if (forbid !== false) {
        if (lib.config.forbidai) {
          lib.config.forbidai.add(name);
        } else {
          lib.config.forbidai = [name];
        }
        if (lib.config.forbidai_user) {
          lib.config.forbidai_user.add(name);
        } else {
          lib.config.forbidai_user = [name];
        }
      } else {
        if (lib.config.forbidai) {
          lib.config.forbidai.remove(name);
        } else {
          lib.config.forbidai = [];
        }
        if (lib.config.forbidai_user) {
          lib.config.forbidai_user.remove(name);
        } else {
          lib.config.forbidai_user = [];
        }
      }
      game.saveConfig('forbidai', lib.config.forbidai);
      game.saveConfig('forbidai_user', lib.config.forbidai_user);
    };
    game.qhly_getSkillSkin = function (name, skin, skill, pkg) {
      if (!pkg) pkg = game.qhly_foundPackage(name);
      if (!pkg) return null;
      if (!pkg.skillSkin) return null;
      if (typeof pkg.skillSkin != 'function') return null;
      var ret = pkg.skillSkin(name, skin, skill);
      if (!ret) return null;
      return ret;
    };
    game.qhly_getOrder = function (name, skin, pkg) {
      var ord = 0;
      if (lib.config.qhly_order[name + '-' + skin]) {
        ord = lib.config.qhly_order[name + '-' + skin];
      }
      if (ord !== 0) {
        ord = parseInt(ord);
        if (!isNaN(ord)) {
          return ord;
        }
      }
      if (!pkg) pkg = game.qhly_foundPackage(name);
      var info = game.qhly_getSkinInfo(name, skin, pkg);
      if (info && info.order) {
        return info.order;
      }
      ord = parseInt(game.qhly_earse_ext(skin));
      if (!isNaN(ord)) {
        return ord;
      }
      return 0;
    };
    game.qhly_setOrder = function (name, skin, order) {
      if (order === undefined) {
        delete lib.config.qhly_order[name + '-' + skin];
        game.saveConfig('qhly_order', lib.config.qhly_order);
        return;
      }
      lib.config.qhly_order[name + '-' + skin] = order;
      game.saveConfig('qhly_order', lib.config.qhly_order);
    };
    game.qhly_genId = function () {
      if (!_status.qhly_genId) {
        _status.qhly_genId = 1;
      } else {
        _status.qhly_genId++;
      }
      return _status.qhly_genId;
    };
    game.qhly_parseConfig = function (obj) {
      if (!_status.qhly_config_selfedit_id) {
        _status.qhly_config_selfedit_id = 1;
      } else {
        _status.qhly_config_selfedit_id++;
      }
      var str = "";
      var image = obj.image ? obj.image : "extension/千幻聆音/assets/image/qhly_pic_config.png";
      var title = obj.title ? obj.title : "自定义设置";
      var text = obj.text ? obj.text : "";
      str += "<h2><img src='";
      str += lib.assetURL + image + "' style='width:50px'/>";
      str += title;
      str += "</h2>";
      if (text.length) {
        str += "<p>" + text + "</p>";
      }
      var onfinish = function () {

      };
      if (['checkboxList', '复选框'].includes(obj.type)) {
        var items = obj.items ? obj.items : [];
        var oncheck = obj.oncheck ? obj.oncheck : function () { };
        var checkboxRef = {};
        for (var item of items) {
          var id = "qhly_selfedit_checkbox_" + game.qhly_genId();
          checkboxRef[id] = item;
          str += "<p><span style='display:inline-block;height:30px;'><img id='" + id + "'/><span id='" + id + "_text' style='display:inline-block;position:relative;bottom:25%;'>";
          if (typeof item == 'string') {
            str += item;
          } else {
            str += item.name;
          }
          str += "</span></span></p>";
        }
        var bindFunc = function (checkbox, text) {
          if (!text) return;
          ui.qhly_addListenFunc(text);
          text.listen(function () {
            game.qhly_playQhlyAudio('qhly_voc_check', null, true);
            checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
          });
        };
        onfinish = function (view) {
          for (var id in checkboxRef) {
            var item = checkboxRef[id];
            var current = item.current;
            if (typeof current == 'function') {
              current = current();
            }
            var checkbox = document.getElementById(id);
            var checkboxText = document.getElementById(id + "_text");
            ui.qhly_initCheckBox(checkbox, current ? true : false);
            bindFunc(checkbox, checkboxText);
            (function (checkbox, item) {
              checkbox.qhly_onchecked = function (check) {
                oncheck(item, check);
              };
            })(checkbox, item);
          }
        };
      } else if (['selectList', '下拉列表'].includes(obj.type)) {
        var id = "qhly_selfedit_select_" + game.qhly_genId();
        str += "<p><select style='font-size:22px;font-family:'qh_youyuan';' id='" + id + "'></select></p>";
        onfinish = function (view) {
          var select = document.getElementById(id);
          var items = obj.items ? obj.items : {};
          var current = typeof obj.current == 'function' ? obj.current() : obj.current;
          for (var key in items) {
            var opt = document.createElement('option');
            opt.innerHTML = items[key];
            opt.setAttribute('key', key);
            if (current == key) {
              opt.selected = 'selected';
            }
            select.appendChild(opt);
          }
          select.onchange = function (e) {
            var event = e ? e : window.event;
            if (event.target) {
              target = event.target;
              var opt = target[target.selectedIndex];
              if (opt) {
                var key = opt.getAttribute('key');
                if (obj.onchange) {
                  obj.onchange(key);
                }
              }
            }
          };
        };
      }
      return {
        content: str,
        onfinish: onfinish,
      };
    };
    //默认皮肤包
    window.DEFAULT_PACKAGE = {
      isExt: false,//不是扩展武将
      fromExt: false,
      filterCharacter: function (name) {
        return true;//对所有角色生效
      },
      skininfo: function (name, skinname) {
        if (lib.qhly_sanguoskininfo) {
          return lib.qhly_sanguoskininfo[name + '-' + skinname];
        }
        return null;
      },
      characterTaici: function (name) {
        if (lib.qhly_sanguotaici) {
          return lib.qhly_sanguotaici[name];
        }
        return null;
      },
      characterLihui: function (name, skin) {
        if (!lib.config.qhly_lihuiSupport) return null;
        skin = game.qhly_earse_ext(skin);
        if (skin) {
          if (lib.qhly_lihui[name + '-' + skin]) {
            return 'extension/千幻聆音/lihui/' + lib.qhly_lihui[name + '-' + skin];
          }
          if (!lib.config.qhly_nolihuiOrigin) return null;
        }
        if (lib.qhly_lihui[name]) {
          return 'extension/千幻聆音/lihui/' + lib.qhly_lihui[name];
        }
        return null;
      },
      prefix: 'image/character/',//武将原图在image/character内
      skin: {
        standard: (lib.config.qhly_originSkinPath ? lib.config.qhly_originSkinPath : 'extension/千幻聆音/sanguoskin/'),//皮肤图片在千幻聆音扩展内的位置。
        origin: 'extension/千幻聆音/sanguoyuanhua/',//皮肤原画在千幻聆音扩展内的位置。
      },
      //ssborder: 'shousha/',//手杀边框
      audioOrigin: '',
      audio: 'extension/千幻聆音/sanguoaudio/',//皮肤配音文件在千幻聆音扩展内的位置。
    };

    //初始化一个皮肤包的数组，后面会经常扫描这个数组以找到武将的皮肤。
    if (!lib.qhlypkg) {
      lib.qhlypkg = [];
    }

    if (!lib.qhlyMusic) {
      lib.qhlyMusic = {};
    }

    var systemMusics = {
      'music_default': '默认',
      'music_danji': '千里走单骑',
      'music_jifeng': '祭风',
      'music_jilve': '极略',
      'music_phliosophy': 'Phliosophy Of Ours',
      'music_shezhan': '舌战群儒',
      'music_diaochan': '貂蝉',
      'aozhan_chaoming': '潮鸣',
      'aozhan_online': 'Online鏖战',
      'aozhan_rewrite': 'Rewrite',
    };

    for (var k in systemMusics) {
      lib.qhlyMusic['audio/background/' + k + '.mp3'] = {
        name: systemMusics[k],
        path: 'audio/background/' + k + '.mp3',
      };
    }

    if (!lib.qhlyDefaultMusic) {
      lib.qhlyDefaultMusic = {};
    }

    if (!lib.config.qhly_characterMusic) {
      lib.config.qhly_characterMusic = {};
    }

    if (!lib.qhly_characterMusicMapper) {
      lib.qhly_characterMusicMapper = [];
    }

    lib.qhly_characterMusicMapper.push(function (name) {
      if (get.character(name, 1) == 'key') {
        return 'audio/background/aozhan_chaoming.mp3';
      }
    });
    game.qhly_getCharacterPackage = function (name) {
      for (var i in lib.characterPack) {
        if (lib.characterPack[i] && lib.characterPack[i][name]) {
          return i;
        }
      }
      return null;
    };



    if (lib.config.qhly_enableCharacterMusic || lib.config.qhly_currentMusic != 'system') {
      game.playBackgroundMusic = function () {
        if (!ui.qhly_backgroundMusic) {
          ui.qhly_backgroundMusic = document.createElement('audio');
          if (ui.backgroundMusic) {
            ui.backgroundMusic.remove();
          }
          ui.backgroundMusic = ui.qhly_backgroundMusic;
          ui.backgroundMusic.volume = lib.config.volumn_background / 8;
          ui.backgroundMusic.autoplay = true;
          ui.backgroundMusic.addEventListener('ended', game.playBackgroundMusic);
        }
        if (_status.qhly_tempBgm) {
          ui.backgroundMusic.src = lib.assetURL + _status.qhly_tempBgm;
        } else {
          ui.backgroundMusic.src = lib.assetURL + game.qhly_getCurrentMusic();
        }
        //alert(ui.backgroundMusic.src);
      };
    }


    lib.translate.victory = '胜利';
    lib.skill._qhly_bgm = {
      popup: false,
      forced: true,
      lastDo: true,
      trigger: {
        global: 'gameStart',
      },
      filter: function (event, player) {
        if (event.qhly_bgmflag) return false;
        return lib.config.qhly_enableCharacterMusic;
      },
      content: function () {
        trigger.qhly_bgmflag = true;
        game.playBackgroundMusic();
      }
    };

    if (!lib.qhly_groupimage) {
      lib.qhly_groupimage = {};
    }
    lib.qhly_groupimage['wei'] = 'extension/千幻聆音/assets/image/name_wei.webp';
    lib.qhly_groupimage['shu'] = 'extension/千幻聆音/assets/image/name_shu.webp';
    lib.qhly_groupimage['wu'] = 'extension/千幻聆音/assets/image/name_wu.webp';
    lib.qhly_groupimage['qun'] = 'extension/千幻聆音/assets/image/name_qun.webp';
    lib.qhly_groupimage['jin'] = 'extension/千幻聆音/assets/image/name_jin.webp';
    lib.qhly_groupimage['shen'] = 'extension/千幻聆音/assets/image/name_shen.webp';
    lib.qhly_groupimage['daqin'] = 'extension/千幻聆音/assets/image/name_daqin.webp';
    lib.qhly_groupimage['key'] = 'extension/千幻聆音/assets/image/name_key.webp';

    if (!lib.qhly_groupcolor) {
      lib.qhly_groupcolor = {};
    }
    lib.qhly_groupcolor['wei'] = "#0000CD";
    lib.qhly_groupcolor['shu'] = "#B22222";
    lib.qhly_groupcolor['wu'] = "#32CD32";
    lib.qhly_groupcolor['qun'] = "#B5B5B5";
    lib.qhly_groupcolor['jin'] = "#68228B";
    lib.qhly_groupcolor['shen'] = "#FFFF00";
    lib.qhly_groupcolor['daqin'] = "#FFD700";
    lib.qhly_groupcolor['key'] = "#9400D3";


    if (!lib.config.qhly_currentViewSkin) {
      lib.config.qhly_currentViewSkin = 'shousha';
      game.saveConfig('qhly_currentViewSkin', lib.config.qhly_currentViewSkin);
    }




    game.qhly_changeViewSkin = function (view) {
      var skin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
      if (skin) {
        skin.changeViewSkin(view);
      }
    };

    game.qhly_changeViewPageSkin = function (page, view) {
      var skin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
      if (skin) {
        skin.skinPage(page, view);
      }
    }


    get.qhly_viewSkinSet = function () {
      var ret = {};
      for (var k in lib.qhly_viewskin) {
        if (lib.qhly_viewskin[k].name) {
          ret[k] = lib.qhly_viewskin[k].name;
        } else {
          ret[k] = k;
        }
      }
      return ret;
    };
    lib.extensionMenu['extension_千幻聆音']['qhly_currentViewSkin'] = {
      "name": "UI套装",
      "intro": "设置UI套装样式。",
      "item": get.qhly_viewSkinSet(),
      "init": lib.config.qhly_currentViewSkin === undefined ? 'shousha' : lib.config.qhly_currentViewSkin,
      onclick: function (item) {
        if (lib.qhly_viewskin[item] && lib.qhly_viewskin[item].onchange) {
          lib.qhly_viewskin[item].onchange();
        }
        game.saveConfig('qhly_currentViewSkin', item);
        game.saveConfig('extension_千幻聆音_qhly_currentViewSkin', item);
        if (confirm("是否重启游戏以应用新UI？")) {
          game.reload();
        }
      }
    };

    var bgmConfigs = {
      'system': '不特别配置',
      'random': '随机',
    };

    for (var p in lib.qhlyMusic) {
      bgmConfigs[p] = lib.qhlyMusic[p].name;
    }

    lib.qhly_bgmConfigs = bgmConfigs;


    lib.extensionMenu['extension_千幻聆音']['qhly_currentMusic'] = {
      "name": "设置BGM",
      "intro": "设置此选项，可以选择游戏背景音乐。将覆盖系统的配置。",
      "init": lib.config.qhly_currentMusic ? lib.config.qhly_currentMusic : 'system',
      "item": lib.qhly_bgmConfigs,
      onclick: function (item) {
        game.saveConfig('extension_千幻聆音_qhly_currentMusic', item);
        game.saveConfig('qhly_currentMusic', item);
        game.qhly_switchBgm();
      }
    };
    lib.config.extension_千幻聆音_qhly_modemusicconfig =
      lib.config['qhly_modemusicconfig_' + get.mode()] ?
        lib.config['qhly_modemusicconfig_' + get.mode()] : 'system';

    lib.extensionMenu['extension_千幻聆音']['qhly_modemusicconfig'] = {
      "name": "模式BGM",
      "intro": "设置当前模式的BGM。",
      "init": lib.config['qhly_modemusicconfig_' + get.mode()] ? lib.config['qhly_modemusicconfig_' + get.mode()] : 'system',
      "item": lib.qhly_bgmConfigs,
      onclick: function (item) {
        game.saveConfig('extension_千幻聆音_qhly_modemusicconfig', item);
        game.saveConfig('qhly_modemusicconfig_' + get.mode(), item);
        game.qhly_switchBgm();
      }
    };


    if (lib.qhly_viewskin[lib.config.qhly_currentViewSkin] && lib.qhly_viewskin[lib.config.qhly_currentViewSkin].onchange) {
      lib.qhly_viewskin[lib.config.qhly_currentViewSkin].onchange();
    }

    lib.qhly_level = lib.config.qhly_level ? lib.config.qhly_level : {};
    //初始化千幻聆音皮肤相关的数据
    if (!lib.config.qhly_skinset) {
      game.saveConfig('qhly_skinset', {
        skin: {
          //key-value方式，存放武将皮肤名
        },
        skinAudioList: {
          //key-value方式，存放武将皮肤配音
        },
        audioReplace: {
          //key-value方式，存放配音映射逻辑。
        },
        djtoggle: {

        },
      });
    }
    if (!lib.config.qhly_skinset.djtoggle) lib.config.qhly_skinset.djtoggle = {};
    if (!lib.config.qhly_winrecord) {
      game.saveConfig('qhly_winrecord', {

      });
    }


    lib.onover.push(function (ret) {
      if (game.zhu) {
        let skinYh = game.zhu.getElementsByClassName("skinYh");
        if (skinYh.length > 0 && game.zhu.classList.contains('dead')) skinYh[0].remove();
      }
      var name = game.me.name ? game.me.name : game.me.name1;
      if (name) {
        game.qhly_recordGameOver(name, ret, game.me);
      }
      var name2 = game.me.name2;
      if (name2) {
        game.qhly_recordGameOver(name2, ret, game.me);
      }
    });

    //持久化存储皮肤数据

    //修改播放音频的函数：原生函数已在 registerAudio() 之前保存（见文件上方），此处不再重复保存。

    //在设置完皮肤后，刷新界面，检测场上的角色是否是设置的角色，并更换其皮肤。

    //修改设置背景图片的函数，以达到替换皮肤的效果。
    HTMLDivElement.prototype.qhly_origin_setBackgroundImage = HTMLDivElement.prototype.setBackgroundImage;
    HTMLDivElement.prototype.setBackgroundImage = function (name) {
      // if (window.qhly_setBackground_inCharacter) {
      //     this.qhly_origin_setBackgroundImage.apply(this, arguments);
      //     return;
      // }
      if(lib.config.qhly_chooseButtonOrigin){
        if(this.classList.contains('character') && this.classList.contains('button')){
          return this.qhly_origin_setBackgroundImage.apply(this, arguments);
        }
      }
      if (this.classList.contains('qh-must-replace') || (!this.classList.contains('qh-not-replace') && (lib.config.qhly_forceall || (this.classList.contains('avatar') || this.classList.contains('avatar2'))))) {
        //判断当前的div是否是人物avatar。
        var setByName = function (cname, opath) {
          if (lib.config.qhly_skinset.skin[cname]) {
            var skin = lib.config.qhly_skinset.skin[cname];
            if (!skin) return false;
            var skinPackage = game.qhly_foundPackage(cname);
            if (opath) {
              var lutouPrefix = skinPackage.lutouPrefix;
              if (typeof lutouPrefix == 'function') {
                lutouPrefix = lutouPrefix(cname);
              }
              var prefix = skinPackage.prefix;
              if (typeof prefix == 'function') {
                prefix = prefix(cname);
              }
              if (skinPackage.isLutou) {
                if (lutouPrefix + cname != game.qhly_earse_ext(opath) && prefix + cname != game.qhly_earse_ext(opath)) {
                  return false;
                }
              } else if (prefix + cname != game.qhly_earse_ext(opath)) {
                return false;
              }
            }
            //获取相应的皮肤包，并修改图片路径。
            var dest = null;
            if (skinPackage.isLutou) {
              dest = skinPackage.skin.lutou;
              if (!dest) {
                dest = skinPackage.skin.standard;
              }
            } else {
              dest = skinPackage.skin.standard;
            }
            if (typeof dest == 'function') {
              dest = dest(cname, skin);
            }
            var destpath = dest + cname + "/" + skin;
            if (skinPackage.replaceAvatarDestination) {
              var dp = skinPackage.replaceAvatarDestination(cname, skin);
              if (dp) {
                destpath = dp;
              }
            }
            this.qhly_origin_setBackgroundImage(destpath);
            return true;
          }
        }.bind(this);
        //if (lib.qhly_skinShare[name]) name = lib.qhly_skinShare[name].name;
        if (name && name.indexOf('image/character/') == 0) {
          var cname = name.replace('image/character/', '');
          if (cname.indexOf('/') < 0) {
            var found = cname.lastIndexOf('.');
            if (found >= 0) {
              cname = cname.slice(0, found);
            }
            if (setByName(cname)) {
              return;
            }
          }
        } else if (name && name.indexOf('extension/') == 0) {
          var cname = name.replace('extension/', '');
          var foundS = cname.lastIndexOf("/");
          var foundDot = cname.lastIndexOf(".");
          if (foundS >= 0) {
            if (foundDot < 0) {
              foundDot = cname.length;
            }
            cname = cname.slice(foundS + 1, foundDot);
          }
          if (cname.length) {
            if (setByName(cname, name)) {
              return;
            }
          }
        }
      }
      this.qhly_origin_setBackgroundImage.apply(this, arguments);
    };

    HTMLDivElement.prototype.qhly_origin_setBackground = HTMLDivElement.prototype.setBackground;
    HTMLDivElement.prototype.setBackground = function (name, type, ext, subfolder) {
      if(type == 'character'){
        if(lib.config.qhly_chooseButtonOrigin){
          if(this.classList.contains('character') && this.classList.contains('button')){
            return this.qhly_origin_setBackground.apply(this, arguments);
          }
        }
      }
      if (type == 'character' && (this.classList.contains('qh-must-replace') || (!this.classList.contains('qh-not-replace') && (lib.config.qhly_forceall || (this.classList.contains('avatar') || this.classList.contains('avatar2') || this.classList.contains('primary-avatar') || this.classList.contains('deputy-avatar') || this.classList.contains('button')))))) {
        let that = this;
        var setByName = function (cname) {
          if (lib.config.qhly_skinset.skin[cname]) {
            var realName = game.qhly_getRealName(cname);
            var skin = lib.config.qhly_skinset.skin[cname];
            if (!skin) return false;
            var skinPackage = game.qhly_foundPackage(realName);
            //获取相应的皮肤包，并修改图片路径。
            var dest = null;
            if (skinPackage.isLutou) {
              dest = skinPackage.skin.lutou;
              if (!dest) {
                dest = skinPackage.skin.standard;
              }
            } else {
              dest = skinPackage.skin.standard;
            }
            if (typeof dest == 'function') {
              dest = dest(realName, skin);
            }
            var destpath = dest + realName + "/" + skin;
            if (skinPackage.replaceAvatarDestination) {
              var dp = skinPackage.replaceAvatarDestination(realName, skin);
              if (dp) {
                destpath = dp;
              }
            }
            game.qhly_checkFileExist(destpath, function (s) {
              if (s) {
                that.qhly_origin_setBackgroundImage(destpath);
              } else {
                var prefix = skinPackage.prefix;
                if (typeof prefix == 'function') {
                  prefix = prefix(cname);
                }
                if (lib.config.qhly_noSkin == 'origin') that.qhly_origin_setBackgroundImage(prefix + realName + '.jpg');//原画
                else that.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
              }
            })
            that.style.backgroundSize = "cover";
            return true;
          }
        };
        if (!setByName(name)) {
          return that.qhly_origin_setBackground(name, type, ext, subfolder);
        }
        return this;
      } else {
        return this.qhly_origin_setBackground(name, type, ext, subfolder);
      }
    };
    game.qhly_banSkin = function (name, skin, ban) {
      if (ban === undefined) ban = true;
      if (!skin) {
        skin = "[original]";
      }
      if (!lib.config.qhly_banskinlist) {
        lib.config.qhly_banskinlist = [];
      }
      if (ban) {
        lib.config.qhly_banskinlist.add(name + '-' + skin);
      } else {
        lib.config.qhly_banskinlist.remove(name + '-' + skin);
      }
      game.saveConfig('qhly_banskinlist', lib.config.qhly_banskinlist);
    };
    // 重构：皮肤数据层（4468-5112）迁至 skin/data.js，注册函数原样挂载 game./get.
    registerSkinData();
    game.qhly_writeTextFile = function (str, path, filename, callback) {
      if (lib.device) {
        game.ensureDirectory(path, function () {
          window.resolveLocalFileSystemURL(nonameInitialized + path, function (entry) {
            entry.getFile(filename, { create: true }, function (fileEntry) {
              fileEntry.createWriter(function (fileWriter) {
                fileWriter.onwriteend = function () {
                  if (callback) {
                    callback(false);
                  }
                }
                var textFileAsBlob = new Blob([str], { type: 'text/plain' });
                fileWriter.write(textFileAsBlob);
              });
            });
          });
        });
      } else if (typeof window.require == 'function') {
        game.ensureDirectory(path, function () {
          lib.node.fs.writeFile(__dirname + '/' + path + '/' + filename, str, null, callback);
        });
      }
    };

    game.qhly_writeImageFile = function (str, path, filename, callback) {
      if (lib.device) {
        game.ensureDirectory(path, function () {
          window.resolveLocalFileSystemURL(nonameInitialized + path, function (entry) {
            entry.getFile(filename, { create: true }, function (fileEntry) {
              fileEntry.createWriter(function (fileWriter) {
                fileWriter.onwriteend = function () {
                  if (callback) {
                    callback(false);
                  }
                }
                var textFileAsBlob = new Blob([str], { type: 'image/png' });
                fileWriter.write(textFileAsBlob);
              });
            });
          });
        });
      } else if (typeof window.require == 'function') {
        const reader = new FileReader();
        reader.readAsArrayBuffer(str);
        reader.onload = () => {
          const arr = reader.result;
          game.ensureDirectory(path, function () {
            lib.node.fs.writeFile(__dirname + '/' + path + '/' + filename, Buffer.from(arr), null, callback);
          });
        }
      }
    };

    game.qhly_isForbidEditTaici = function (name) {
      var pkg = game.qhly_foundPackage(name);
      if (pkg && pkg.forbidEditTaici) {
        if (typeof pkg.forbidEditTaici == 'function') {
          return pkg.forbidEditTaici(name);
        }
        return pkg.forbidEditTaici;
      }
      return false;
    };
    game.qhly_getViewSkills = function (name) {
      var viewSkills = [];
      var skills = get.character(name, 3);
      for (var skill of skills) {
        var info = get.info(skill);
        if (!info || info.nopop || !get.translation(skill + '_info') || !lib.skill[skill]) continue;
        viewSkills.add(skill);
        if (info.derivation) {
          if (typeof info.derivation === 'string' && lib.skill[info.derivation]) viewSkills.add(info.derivation);
          else {
            for (var s of info.derivation) {
              if (lib.skill[s]) viewSkills.add(s);
            }
          }
        }
      }
      return viewSkills;
    }
    //设置当前的皮肤。
    get.qhly_getCurrentViewSkinValue = function (name, fallback) {
      var skin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
      if (!skin) return fallback;
      if (!skin[name]) return fallback;
      return skin[name];
    };
    //播放死亡配音。
    //播放胜利配音。

    //播放技能语音。
    get.qhly_characterInfo = function (name) {
      var ret = '';
      for (var obj of lib.qhlypkg) {
        if (obj.characterInfo) {
          var m = obj.characterInfo(name);
          if (m) {
            ret += m;
            ret += "<br><br>";
          }
        }
      }
      if (ret.length == 0) {
        ret = "<br><br>" + get.characterIntro(name) + "<br><br><br>";
      }
      return ret;
    }

    lib.qhly_getEventPosition = function (event) {
      var x = event.clientX;
      var y = event.clientY;
      if (lib.config.touchscreen && event.touches && event.touches.length) {
        x = event.touches[0].clientX;
        y = event.touches[0].clientY;
      }
      return { x: x / game.documentZoom, y: y / game.documentZoom };
    };
    lib.qhly_computeDistance = function (x0, y0, x1, y1) {
      var dx = x0 - x1;
      var dy = y0 - y1;
      return Math.sqrt(dx * dx + dy * dy);
    };
    lib.qhly_setPosition = function (div, x, y) {
      div.style.left = x.toFixed(3) + 'px';
      div.style.top = y.toFixed(3) + 'px';
    };
    //------------------------------十周年小窗口换肤--decadesmall-------------------------
    // 重构：两个 open_small 视图迁至 view/small-window.js
    registerSmallWindows({ QHLY_DEBUGMODE: QHLY_DEBUGMODE });

    //------------------------------手杀小窗口换肤--decadesmall-------------------------
    // 重构：open_small_shousha（6763-7665）迁至 view/small-window.js
    // （由 registerSmallWindows 一起注册，见下方）

  //修改
 const qhly_originalUseSkill = lib.element.content.useSkill;
    const originalFunc = Array.isArray(qhly_originalUseSkill) ? qhly_originalUseSkill[0] : qhly_originalUseSkill;
    lib.element.content.useSkill = [
      async (event, trigger, player) => {
        game.qhly_changeSkillSkin(player, event.skill);
        if (originalFunc) {
          await originalFunc(event, trigger, player);
        }
      },
      ...(Array.isArray(qhly_originalUseSkill) ? qhly_originalUseSkill.slice(1) : [])
    ];
    //lib.element.content.useCard = new Function(qhly_changeUseCard(lib.element.content.useCard.toString()));
    // 修复：oldPlayCardAudio 的原生保存已移入 registerAudio() 内、覆盖 playCardAudio 之前（audio.js）。
    game.qhly_checkLoadSuccess = function(){
      if(lib.config.qhly_currentViewSkin == 'shousha' && !game.qhly_initShoushaView){
        return false;
      }
      return true;
    };
    //打开选择皮肤界面。
    get.qhly_getMp = function (name, pkg) {
      if (!pkg) {
        pkg = game.qhly_foundPackage(name);
      }
      if (pkg && pkg.characterMp) {
        var ret = pkg.characterMp(name);
        return ret;
      }
      return null;
    };
    get.qhly_getIntroduce = function (name, pkg) {
      if (!pkg) {
        pkg = game.qhly_foundPackage(name);
      }
      if (pkg && pkg.characterInfo) {
        var intro = pkg.characterInfo(name);
        if (intro) {
          return intro;
        }
      }
      return get.characterIntro(name);
    };
    ui.qhly_bindCheckBoxAndSpanText = function (checkbox, text) {
      if (!text) return;
      ui.qhly_addListenFunc(text);
      text.listen(function () {
        game.qhly_playQhlyAudio('qhly_voc_check', null, true);
        checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
      });
    };
    ui.qhly_addListenFunc = function (view) {
      view.listen = function (func) {
        if (lib.config.touchscreen) {
          this.addEventListener('touchend', function (e) {
            if (!_status.dragged) {
              func.call(this, e);
            }
          });
          var fallback = function (e) {
            if (!_status.touchconfirmed) {
              func.call(this, e);
            }
            else {
              this.removeEventListener('click', fallback);
            }
          }
          this.addEventListener('click', fallback);
        }
        else {
          this.addEventListener('click', func);
        }
        return this;
      };
    };
    ui.qhly_initCheckBox = function (view, checked, forbid) {
      view.style.width = '30px';
      view.style.height = '30px';
      view.style.display = 'inline';
      view.qhly_checked = checked;
      ui.qhly_addListenFunc(view);
      if (view.qhly_checked) {
        view.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxCheckedImage, 'extension/千幻聆音/assets/image/newui_checkbox_checked.png');
      } else {
        view.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxImage, 'extension/千幻聆音/assets/image/newui_checkbox_unchecked.png');
      }
      view.qhly_setChecked = function (checked, trigger) {
        if (trigger === undefined) trigger = true;
        if (checked != this.qhly_checked) {
          this.qhly_checked = checked;
          if (this.qhly_checked) {
            this.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxCheckedImage, 'extension/千幻聆音/assets/image/newui_checkbox_checked.png');
          } else {
            this.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxImage, 'extension/千幻聆音/assets/image/newui_checkbox_unchecked.png');
          }
          if (trigger && this.qhly_onchecked) {
            this.qhly_onchecked(this.qhly_checked);
          }
        }
      };
      view.listen(function () {
        if (forbid) return;
        game.qhly_playQhlyAudio('qhly_voc_check', null, true);
        this.qhly_checked = !this.qhly_checked;
        if (this.qhly_checked) {
          this.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxCheckedImage, 'extension/千幻聆音/assets/image/newui_checkbox_checked.png');
        } else {
          this.src = lib.assetURL + get.qhly_getIf(lib.qhly_viewskin[lib.config.qhly_currentViewSkin].checkBoxImage, 'extension/千幻聆音/assets/image/newui_checkbox_unchecked.png');
        }
        if (this.qhly_onchecked) {
          this.qhly_onchecked(this.qhly_checked);
        }
      });
    };
    game.qhly_getCharacterTaici = function (name, skin, pkg) {
      if (name.indexOf('gz_') == 0) {
        if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanAudio(name)) {
          var subname = name.slice(3);
          if (get.character(subname)) {
            name = subname;
          }
        }
      }
      var realName = game.qhly_getRealName(name);//添加皮肤共享
      if (!pkg) pkg = game.qhly_foundPackage(name);
      var taici;
      if (!skin) {
        var dinfo = lib.qhly_dirskininfo[realName];
        if (dinfo && dinfo.origin && dinfo.origin.skill) {
          taici = dinfo.origin.skill;
        } else if (pkg.characterTaici) {
          taici = pkg.characterTaici(name);
        } else {
          taici = undefined;
        }
        if(!taici){
          taici = game.qhly_getNonameTaici(name);
        }
        return taici;
      } else {
        var skinInfo = game.qhly_getSkinInfo(name, skin, pkg);
        if (skinInfo) {
          return skinInfo.skill;
        }
        return undefined;
      }
    };
    game.qhly_getNonameTaici = function(name){
      let skills = game.qhly_getViewSkills(name);
      let ret = {};
      skills.forEach((skill,i)=>{
        let textMap = game.parseSkillTextMap(skill,name);
        let content = textMap.filter(current=>current.text).reduce((previous,current,currentIndex,array)=>{
          return previous+current.text+((currentIndex == array.length-1) ?"":"<br>");
        },"");
        ret[skill] = {
          order:i,
          content
        };
      });
      ret['die'] = {
        order:skills.length+1,
        content:lib.translate[`#${name}:die`]
      };
      return ret;
    };
    game.qhly_getIntroduceExtraPage = function (name, pkg) {
      if (lib.config.qhly_forbidExtPage) {
        return undefined;
      }
      var ret = [];
      if (!pkg) pkg = game.qhly_foundPackage(name);
      if (pkg.characterIntroduceExtra) {
        var extra = pkg.characterIntroduceExtra(name);
        if (extra) {
          ret.addArray(extra);
        }
      }
      if (ret.length) {
        return ret;
      }
    };
    get.qhly_getOriginSkinInfo = function (name, pkg) {
      if (!pkg) pkg = game.qhly_foundPackage(name);
      if (pkg.originSkinInfo) {
        return pkg.originSkinInfo(name);
      }
      return "";
    };


    //-------------------------------------------------------------thunder-----------------------------------------------
    // 重构：initDecadeView（8257-10147）迁至 view/decade-view.js
    registerDecadeView({ qhly_stopdynamic: lib.qhly_stopdynamic });


    // 重构：initNewView（10150-12288）迁至 view/new-view.js
    registerNewView({});

    //修改人物卡片界面，显示换肤按钮。
    var originCharacterCardFunciton = ui.click.charactercard;
    var replaceCharacterCardFunction = function () {
      var clickListener = function () {
        if (arguments[1]) {
          _status.qh_sourceNode = arguments[1];
          _status.qh_sourceNodeName = arguments[0];
        } else {
          delete _status.qh_sourceNode;
        }
        if (arguments[4]) {
          if (lib.config.qhly_replaceCharacterCard2 == 'window') {
            game.resume2();
            game.qhly_open_small(arguments[0], null, arguments[4]);
          } else if (lib.config.qhly_currentViewSkin != 'jingdian') {
            game.qhly_open_new(arguments[0], lib.config.qhly_doubledefaultpage ? lib.config.qhly_doubledefaultpage : 'skill', arguments[4]);
          } else {
            game.qhly_open(arguments[0]);
          }
        } else {
          if (lib.config.qhly_currentViewSkin != 'jingdian') {
            game.qhly_open_new(arguments[0], lib.config.qhly_listdefaultpage ? lib.config.qhly_listdefaultpage : 'introduce');
          } else {
            game.qhly_open(arguments[0]);
          }
        }
      };
      if (lib.config.qhly_replaceCharacterCard2 != 'nonereplace' && lib.config.qhly_replaceCharacterCard2 != 'nonereplace2') {
        clickListener.apply(null, arguments);
      } else {
        originCharacterCardFunciton.apply(this, arguments);
        var name = arguments[0];
        var pastArg = arguments;
        if (ui.window.lastChild && ui.window.lastChild.lastChild) {
          var layer = ui.window.lastChild;
          var largeButton = ui.create.div('.qhly-skin-button', ui.window.lastChild.lastChild);
          largeButton.addEventListener('click', function () {
            clickListener.apply(null, pastArg);
            layer.click();
          });
        }
      }
    };
    if (lib.config.qhly_replaceCharacterCard2 != 'nonereplace2') {
      if (Object.defineProperty) {
        Object.defineProperty(ui.click, 'charactercard', {
          get: function () {
            return replaceCharacterCardFunction;
          },
          set: function (value) {
            if (!lib.config.qhly_mentionConflitCC) {
              var ret = confirm("你安装的扩展中，有扩展试图修改ui.click.charactercard，此行为与《千幻聆音》冲突，你可以关闭有冲突的功能。若你点击【取消】，将不再对此消息进行提示。");
              if (!ret) {
                game.saveConfig('qhly_mentionConflitCC', true);
              }
            }
          },
          enumerable: true,
          configurable: true,
        });
      } else {
        ui.click.charactercard = replaceCharacterCardFunction;
      }
    }

    //修改人物信息界面，添加换肤按钮。

    //自动换肤逻辑。
    lib.skill._qhly_autoc = {
      forced: true,
      popup: false,
      trigger: {
        global: 'gameStart',
      },
      filter: function (event, player) {
        return !_status.qhly_autoChangeSkinSetted && lib.config.qhly_autoChangeSkin && lib.config.qhly_autoChangeSkin != 'close';
      },
      content: function () {
        _status.qhly_autoChangeSkinSetted = true;
        game.qhly_autoChangeSkin();
      }
    };
    lib.skill._qhly_randskin = {
      forced: true,
      popup: false,
      trigger: {
        global: 'gameStart',
      },
      filter: function (event, player) {
        return lib.config.qhly_randskin;
      },
      content: function () {
        if (player.name || player.name1) {
          game.qhly_getSkinModels(player.name ? player.name : player.name1, function (list) {
            if (list && list.length) {
              list = list.map(item=>{
                if(item.skinId){
                  return item.skinId;
                }else{
                  return false;
                }
              });
              //list.push(false);
              list = list.filter(function (current) {
                return !game.qhly_skinIsBanned(player.name ? player.name : player.name1, current);
              });
              if (list && list.length)
                game.qhly_setCurrentSkin(player.name, list.randomGet(), undefined, true);
            }
          }, false);
        }
        if (player.name2) {
          game.qhly_getSkinModels(player.name2, function (list) {
            if (list && list.length) {
              list = list.map(item=>{
                if(item.skinId){
                  return item.skinId;
                }else{
                  return false;
                }
              });
              //list.push(false);
              list = list.filter(function (current) {
                return !game.qhly_skinIsBanned(player.name2, current);
              });
              if (list && list.length)
                game.qhly_setCurrentSkin(player.name2, list.randomGet(), undefined, true);
            }
          }, false);
        }
      }
    };
    lib.qhly_relativePos = function (pos1, pos2) {
      return {
        x: pos2.x - pos1.x,
        y: pos2.y - pos1.y
      };
    };
    lib.qhly_addPos = function (pos1, pos2) {
      return {
        x: pos1.x + pos2.x,
        y: pos1.y + pos2.y
      };
    };
    lib.skill._qhly_addButton = {
      forced: true,
      popup: false,
      trigger: {
        global: 'gameStart',
      },
      filter: function (event, player) {
        return lib.config.qhly_skinButton;
      },
      content: function () {
        var dragCallback = function (style, node) {
          if (lib.config.qhly_dragButtonPosition !== 'no') {
            var arr = game.qhly_getAllButtons();
            for (var bt of arr) {
              for (var s in style) {
                bt.style[s] = style[s];
              }
            }
            game.saveConfig('qhly_dragButtonPositionAll', style);
          } else {
            var key = 'qhly_dragButtonPositionOf_' + node.qhly_chname;
            var skin = game.qhly_getSkin(node.qhly_chname);
            if (skin) {
              key = key + '_' + skin;
            }
            game.saveConfig(key, style);
          }
        };
        if (player.name1 || player.name) {
          var button = ui.create.div('.qhly_skinplayerbutton', player.node.avatar);
          button.qhly_chname = player.name1 ? player.name1 : player.name;
          if (lib.config.qhly_dragButtonPosition !== 'no') {
            if (lib.config.qhly_dragButtonPositionAll) {
              for (var s in lib.config.qhly_dragButtonPositionAll) {
                button.style[s] = lib.config.qhly_dragButtonPositionAll[s];
              }
            }
          } else {
            var key = 'qhly_dragButtonPositionOf_' + button.qhly_chname;
            var skin = game.qhly_getSkin(button.qhly_chname);
            if (skin) {
              key = key + '_' + skin;
            }
            if (lib.config[key]) {
              for (var s in lib.config[key]) {
                button.style[s] = lib.config[key][s];
              }
            }
          }
          player.node.qhly_skinButton1 = button;
          button.listen(function () {
            if (button.qhly_moveTime) {
              var ctime = (new Date()).valueOf();
              if (ctime - button.qhly_moveTime <= 500) {
                return;
              }
            }
            if (player.isUnseen(0) && player != game.me) return;
            if (lib.config.qhly_smallwiningame) {
              game.qhly_open_small(player.name1 ? player.name1 : player.name, player, player);
            } else {
              game.qhly_open(player.name1 ? player.name1 : player.name, 'skin', player);
            }
          });
          if (lib.config.qhly_dragButton) {
            game.qhly_addDrag(button, player.node.avatar, dragCallback);
          }
          if (lib.config.qhly_buttons_hide) {
            button.hide();
          }
        }
        if (player.name2) {
          var button = ui.create.div('.qhly_skinplayerbutton2', player.node.avatar2);
          button.qhly_chname = player.name2;
          player.node.qhly_skinButton2 = button;
          button.listen(function () {
            if (player.isUnseen(1) && player != game.me) return;
            if (lib.config.qhly_smallwiningame) {
              game.qhly_open_small(player.name2, player, player);
            } else {
              game.qhly_open(player.name2, 'skin', player);
            }
          });
          if (lib.config.qhly_dragButton) {
            game.qhly_addDrag(button, player.node.avatar2, dragCallback);
          }
          if (lib.config.qhly_buttons_hide) {
            button.hide();
          }
        }
        if (player == game.me && !_status.qhly_initOk) {
          _status.qhly_initOk = true;
          _status.qhly_buttonShowing = !lib.config.qhly_buttons_hide;
          ui.create.system("显示/隐藏皮肤按钮", function () {
            if (_status.qhly_buttonShowing) {
              game.qhly_hideButtons();
            } else {
              game.qhly_showButtons();
            }
          }, true);
        }
      }
    };

    game.qhly_checkFileExist('extension/千幻聆音/assets/image/diylevels', function (s) {
      if (s && game.getFileList) {
        game.getFileList('extension/千幻聆音/assets/image/diylevels', function (folders, files) {
          if (files) {
            lib.qhly_diylevels = {};
            for (var f of files) {
              if (f.endsWith('.jpg') || f.endsWith('.webp') || f.endsWith('.png')) {
                lib.qhly_diylevels[game.qhly_earse_ext(f)] = f;
              }
            }
          }
        });
      }
    });

    game.qhly_checkFileExist('extension/千幻聆音/music/', function (s) {
      if (s && game.getFileList) {
        game.getFileList('extension/千幻聆音/music/', function (folders, files) {
          if (files) {
            for (var f of files) {
              if (f.endsWith('.mp3')) {
                var path = 'extension/千幻聆音/music/' + f;
                var name = game.qhly_earse_ext(f);
                lib.qhlyMusic[path] = {
                  name: name,
                  path: path
                };
              }
            }
            game.qhly_refreshBgmConfigs();
          }
        });
      }
    });


    _status.qianhuanLoaded = true;
    if(Array.isArray(lib.doAfterQianhuanLoaded)){
      for(let func of lib.doAfterQianhuanLoaded){
        if(typeof func == 'function'){
          func();
        }
      }
    }
//-----Q-----START-----
};