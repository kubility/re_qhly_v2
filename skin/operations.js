/**
 * skin/operations.js —— 皮肤操作职责（changeDynamicSkin/checkPlayerImageAudio/syncChangeSkinButton/setCurrentSkin）
 *
 * 从 content.js 按职责打散抽出。函数通过 game./get./lib./window. 全局挂载与互调，
 * 无 content.js 顶层闭包依赖，故可独立注册。挂载名逐字不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerSkinOperations() {
    game.qhly_setCurrentSkin = function (name, skin, callback, save) {
      if (name.indexOf('gz_') == 0) {//国战兼容
        if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanSkin(name)) {
          const subname = name.slice(3);
          if (get.character(subname)) {
            name = subname;
          }
        }
      }
      const realName = game.qhly_getRealName(name);//添加皮肤共享
      const [skinPackage, skinPackage2] = [game.qhly_foundPackage(realName), game.qhly_foundPackage(name)];
      let extAudioPath = skinPackage2.audioOrigin;
      if (typeof extAudioPath == 'function') extAudioPath = extAudioPath(name);
      if (skin) {
        if (game.getFileList) {
          let path;
          if (window.qhly_audio_redirect && window.qhly_audio_redirect[realName + "-" + game.qhly_earse_ext(skin)]) {
            path = skinPackage.audio + realName + "/" + window.qhly_audio_redirect[realName + "-" + game.qhly_earse_ext(skin)];
          } else {
            path = skinPackage.audio + realName + "/" + skin;
            path = game.qhly_earse_ext(path);
          }
          game.qhly_checkFileExist(path, function (success) {
            if (success) {
              game.getFileList(path, function (folders, files) {
                if (files.includes('audio-redirect.js')) {
                  lib.init.js(lib.assetURL + path + '/audio-redirect.js', null, function () {
                    game.qhly_setCurrentSkin(name, skin, callback);
                  });
                  return;
                }
                let arr = [];
                let list = lib.config.qhly_skinset.skinAudioList[name];
                let diePath = game.qhly_getDieAudioOriginalPath(name);
                if (list) {
                  for (let m of list) {
                    if (skinPackage2.isExt && m.indexOf('skill/') == 0) {
                      delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + m.slice(6)];
                    }
                    else delete lib.config.qhly_skinset.audioReplace[m];//删除原有的音频映射。
                  }
                }
                if (skinPackage2.isExt) {
                  delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + name];
                  delete lib.config.qhly_skinset.audioReplace[diePath];
                  delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + 'victory'];
                  delete lib.config.qhly_skinset.audioReplace["../" + skinPackage2.audio + name + '/victory'];
                }
                else {
                  delete lib.config.qhly_skinset.audioReplace['die/' + name];
                  delete lib.config.qhly_skinset.audioReplace[diePath];
                  delete lib.config.qhly_skinset.audioReplace['victory/' + name];
                }
                for (let file of files) {
                  file = game.qhly_earse_ext(file);
                  if (!skinPackage.isExt || realName != name) {
                    if (file == realName) {
                      arr.push(diePath);
                      if (skinPackage2.isExt) lib.config.qhly_skinset.audioReplace[diePath] = "../" + path + "/" + realName;
                      else lib.config.qhly_skinset.audioReplace[diePath] = "../" + path + "/" + realName;
                    } else if (file == 'victory') {
                      arr.push("victory/" + name);
                      if (skinPackage2.isExt) lib.config.qhly_skinset.audioReplace["../" + path + '/victory'] = "../" + path + '/victory';
                      else lib.config.qhly_skinset.audioReplace["victory/" + name] = "../" + path + "/victory";
                    } else {
                      let skills = [], file2 = '', skillAudio = '', flag = false;
                      let str = file;
                      let fileNum = file.charAt(file.length - 1);
                      if (isNaN(fileNum)) {
                        str = file;
                        fileNum = ''
                      }
                      else str = file.slice(0, file.length - 1);
                      if (lib.qhly_skinShare[name] && lib.qhly_skinShare[name].skills) {
                        if (lib.character[name]) {
                          skills = game.qhly_getViewSkills(name);
                          for (let i of skills) {
                            if (lib.qhly_skinShare[name].skills[i]) {
                              skillAudio = game.qhly_getSkillAudioName(i, { name: name })
                              file2 = game.qhly_getSkillAudioName(lib.qhly_skinShare[name].skills[i], { name: realName });

                              if (file2 == str) {
                                arr.push("skill/" + skillAudio + fileNum);
                                flag = true;
                                break;
                              }
                            }
                          }
                          if (!flag) arr.push("skill/" + file);
                        }
                      }
                      else arr.push("skill/" + file);//创建音频映射。
                      if (skinPackage2.isExt) {
                        if (file2) {
                          lib.config.qhly_skinset.audioReplace["../" + extAudioPath + skillAudio + fileNum] = "../" + path + "/" + file;
                        }
                        else lib.config.qhly_skinset.audioReplace["../" + extAudioPath + file] = "../" + path + "/" + file;
                      }
                      else {
                        if (file2) {
                          lib.config.qhly_skinset.audioReplace["skill/" + skillAudio + fileNum] = "../" + path + "/" + file;
                        }
                        else lib.config.qhly_skinset.audioReplace["skill/" + file] = "../" + path + "/" + file;
                      }
                    }
                  } else {
                    let audioOrigin = skinPackage.audioOrigin;
                    if (typeof audioOrigin == 'function') {
                      audioOrigin = audioOrigin(name);
                    }
                    if(file == name){
                      var diePathOrigin = game.qhly_getDieAudioOriginalPath(name);
                      arr.push(diePathOrigin);
                      lib.config.qhly_skinset.audioReplace[diePathOrigin] = "../" + path + "/" + file;
                    }else{
                      arr.push("../" + audioOrigin + file);
                      lib.config.qhly_skinset.audioReplace["../" + audioOrigin + file] = "../" + path + "/" + file;
                    }
                    //lib.config.qhly_skinset.audioReplace["../" + audioOrigin + file] = "../" + path + "/" + file;
                  }
                }
                lib.config.qhly_skinset.skinAudioList[name] = arr;
                lib.config.qhly_skinset.skin[name] = skin;
                game.qhlySyncConfig();
                if (save) game.qhly_refresh(name, skin);
                if(lib.announce){
                  lib.announce.publish('qhlyChangeSkin',{
                    characterName:name,
                    skinName:skin,
                  });
                }
                if (lib.qhly_callbackList) {
                  for (var pubCallback of lib.qhly_callbackList) {
                    if (pubCallback.onChangeSkin) {
                      pubCallback.onChangeSkin(name, skin);
                    }
                  }
                }
                if (callback) {
                  callback();
                }
              });
            } else {
              let arr = [];
              let list = lib.config.qhly_skinset.skinAudioList[name];
              if (list) {
                for (let m of list) {
                  delete lib.config.qhly_skinset.audioReplace[m];
                }
              }
              //delete lib.config.qhly_skinset.audioReplace['die/' + name];
              delete lib.config.qhly_skinset.audioReplace[game.qhly_getDieAudioOriginalPath(name)];
              //delete lib.config.qhly_skinset.audioReplace['victory/' + name];
              lib.config.qhly_skinset.skinAudioList[name] = arr;
              lib.config.qhly_skinset.skin[name] = skin;
              game.qhlySyncConfig();
              if (save) game.qhly_refresh(name, skin);
              if(lib.announce){
                lib.announce.publish('qhlyChangeSkin',{
                  characterName:name,
                  skinName:skin,
                });
              }
              if (lib.qhly_callbackList) {
                for (let pubCallback of lib.qhly_callbackList) {
                  if (pubCallback.onChangeSkin) {
                    pubCallback.onChangeSkin(name, skin);
                  }
                }
              }
              if (callback) {
                callback();
              }
            }
          });
        } else {
          alert("尚未加载完成！");
        }
      } else {
        let list = lib.config.qhly_skinset.skinAudioList[name];
        if (list) {
          for (let m of list) {
            if (skinPackage2.isExt) delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + m.slice(6)];
            delete lib.config.qhly_skinset.audioReplace[m];
          }
        }
        if (skinPackage2.isExt) {
          delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + name];
          delete lib.config.qhly_skinset.audioReplace["../" + extAudioPath + 'victory'];
          delete lib.config.qhly_skinset.audioReplace["../" + skinPackage2.audio + name + '/victory'];
          lib.config.qhly_skinset.audioReplace["../" + skinPackage2.audio + name + '/victory'] = "../" + skinPackage.audio + realName + "/victory";
        }
        else {
          delete lib.config.qhly_skinset.audioReplace['die/' + name];
          delete lib.config.qhly_skinset.audioReplace['victory/' + name];
          lib.config.qhly_skinset.audioReplace["victory/" + name] = "../" + skinPackage.audio + realName + '/victory';
        }
        delete lib.config.qhly_skinset.skin[name];
        delete lib.config.qhly_skinset.skinAudioList[name];
        game.qhlySyncConfig();
        if (save) game.qhly_refresh(name, skin);
        if(lib.announce){
          lib.announce.publish('qhlyChangeSkin',{
            characterName:name,
            skinName:skin,
          });
        }
        if (lib.qhly_callbackList) {
          for (let pubCallback of lib.qhly_callbackList) {
            if (pubCallback.onChangeSkin) {
              pubCallback.onChangeSkin(name, skin);
            }
          }
        }
        if (callback) {
          callback();
        }
      }
    };

    game.qhly_syncChangeSkinButton = function (name, skin, state) {
      var player = game.filterPlayer(function (current) {
        return current.name1 == name || current.name2 == name;
      })
      if (player.length) player = player[0];
      var skinName = game.qhly_earse_ext(skin), num = 0;
      for (var i = 0; i < 2; i++) {
        var Button = document.getElementById('qhlySkinChangebutton' + i);
        if (Button) Button.remove();
      }
      if (lib.qhly_skinChange[name] && lib.qhly_skinChange[name][skinName]) {
        // 检查是否有回合内外变身
        let hasPhaseBegin = false;
        let hasPhaseEnd = false;
        
        // 检查新格式的配置
        if (lib.qhly_skinChange[name].condition) {
          if (lib.qhly_skinChange[name].condition.phaseBegin) hasPhaseBegin = true;
          if (lib.qhly_skinChange[name].condition.phaseEnd) hasPhaseEnd = true;
        }
        
        // 检查旧格式的配置
        if (!hasPhaseBegin && !hasPhaseEnd) {
          for (let skin in lib.qhly_skinChange[name]) {
            if (lib.qhly_skinChange[name][skin].source == 'phaseBegin') hasPhaseBegin = true;
            if (lib.qhly_skinChange[name][skin].source == 'phaseEnd') hasPhaseEnd = true;
          }
        }
        
        // 如果有回合内外变身，显示对应的按钮
        if (hasPhaseBegin || hasPhaseEnd) {
        if (!document.getElementById('qhlySkinChangebutton1')) {
          var buttons = [];
          for (let i = 0; i < 2; i++) {
            buttons[i] = ui.create.div('.qhly-skinChangebutton' + i, state.mainView.skinBar);
            buttons[i].id = 'qhlySkinChangebutton' + i;
            buttons[i].listen(function () {
              if (this.classList.contains('sel')) return;
              for (var j = 0; j < 2; j++) {
                buttons[j].classList.remove('sel');
              }
              this.classList.add('sel');
              var index = 2 - parseInt(this.id.slice(20));
              window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName] = lib.qhly_skinChange[game.qhly_getRealName(name)][skinName]['audio' + index];
              game.qhly_setCurrentSkin(name, skin, function () {
                game.qhly_setOriginSkin(name, skin, state.mainView.avatarImage, state, this.id.slice(20) == '1');
              }.bind(this))
              if (this.id == 'qhlySkinChangebutton1') game.qhly_setPlayerStatus(state.mainView.avatarImage, undefined, 2);
              else game.qhly_setPlayerStatus(state.mainView.avatarImage, undefined, 1);
                // 处理回合内外变身
                if (hasPhaseBegin || hasPhaseEnd) {
                  let targetSource = null;
                  let targetSkin = null;
                  
                  if (this.id == 'qhlySkinChangebutton0' && hasPhaseBegin) {
                    targetSource = 'phaseBegin';
                    // 先检查新格式的配置
                    if (lib.qhly_skinChange[game.qhly_getRealName(name)].condition && lib.qhly_skinChange[game.qhly_getRealName(name)].condition.phaseBegin) {
                      let transformName = lib.qhly_skinChange[game.qhly_getRealName(name)].condition.phaseBegin.transform;
                      if (lib.qhly_skinChange[game.qhly_getRealName(name)].special && lib.qhly_skinChange[game.qhly_getRealName(name)].special[transformName]) {
                        targetSkin = lib.qhly_skinChange[game.qhly_getRealName(name)].special[transformName].name;
                      }
                    }
                    // 如果没有找到新格式的配置，检查旧格式
                    if (!targetSkin) {
                      for (let skin in lib.qhly_skinChange[game.qhly_getRealName(name)]) {
                        if (lib.qhly_skinChange[game.qhly_getRealName(name)][skin].source == 'phaseBegin') {
                          targetSkin = skin;
                          break;
                        }
                      }
                    }
                  } else if (this.id == 'qhlySkinChangebutton1' && hasPhaseEnd) {
                    targetSource = 'phaseEnd';
                    // 先检查新格式的配置
                    if (lib.qhly_skinChange[game.qhly_getRealName(name)].condition && lib.qhly_skinChange[game.qhly_getRealName(name)].condition.phaseEnd) {
                      let transformName = lib.qhly_skinChange[game.qhly_getRealName(name)].condition.phaseEnd.transform;
                      if (lib.qhly_skinChange[game.qhly_getRealName(name)].special && lib.qhly_skinChange[game.qhly_getRealName(name)].special[transformName]) {
                        targetSkin = lib.qhly_skinChange[game.qhly_getRealName(name)].special[transformName].name;
                      }
                    }
                    // 如果没有找到新格式的配置，检查旧格式
                    if (!targetSkin) {
                      for (let skin in lib.qhly_skinChange[game.qhly_getRealName(name)]) {
                        if (lib.qhly_skinChange[game.qhly_getRealName(name)][skin].source == 'phaseEnd') {
                          targetSkin = skin;
                          break;
                        }
                      }
                    }
                  }
                  
                  if (targetSource && targetSkin) {
                    // 找到对应的玩家对象
                    let targetPlayer = null;
                    for (let p of game.players) {
                      if (p.name1 == name || p.name2 == name) {
                        targetPlayer = p;
                        break;
                      }
                    }
                    if (targetPlayer) {
                      // 直接设置变身皮肤路径
                      if (!targetPlayer._qhly_skinChange) targetPlayer._qhly_skinChange = ['', ''];
                      var pkgPath = (targetPlayer.pkg && targetPlayer.pkg.isExt && game.qhly_getRealName(name) != name) ? DEFAULT_PACKAGE.skin.standard : (targetPlayer.pkg ? targetPlayer.pkg.skin.standard : 'sanguoskin/');
                      
                      // 根据配置格式设置皮肤路径
                      let skinPath = '';
                      if (lib.qhly_skinChange[game.qhly_getRealName(name)].special && lib.qhly_skinChange[game.qhly_getRealName(name)].special[targetSkin]) {
                        // 新格式：使用 special 中的配置
                        skinPath = pkgPath + targetSkin + '.jpg';
                      } else {
                        // 旧格式：使用 image 属性
                        skinPath = pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][targetSkin].image;
                      }
                      
                      // 设置皮肤路径
                      targetPlayer._qhly_skinChange[this.id.slice(20) == '1' ? 1 : 0] = skinPath;
                      
                      // 切换状态
                      game.qhly_setPlayerStatus(targetPlayer, this.id.slice(20) == '1', 3 - game.qhly_getPlayerStatus(targetPlayer, this.id.slice(20) == '1'));
                      
                      // 设置变身状态
                      if (!targetPlayer._qhlyIsChanged) targetPlayer._qhlyIsChanged = [0, 0];
                      targetPlayer._qhlyIsChanged[this.id.slice(20) == '1' ? 1 : 0] = 1 - targetPlayer._qhlyIsChanged[this.id.slice(20) == '1' ? 1 : 0];
                      
                      // 直接设置头像
                      targetPlayer.node['avatar' + (this.id.slice(20) == '1' ? '2' : '')].qhly_origin_setBackgroundImage(skinPath);
                      
                      // 记录皮肤替换
                      if (!_status.qhly_replaceSkin) _status.qhly_replaceSkin = {};
                      if (!_status.qhly_replaceSkin[game.qhly_getRealName(name)]) _status.qhly_replaceSkin[game.qhly_getRealName(name)] = {};
                      _status.qhly_replaceSkin[game.qhly_getRealName(name)][game.qhly_getSkin(game.qhly_getRealName(name))] = skinPath;
                      
                      // 处理动态皮肤
                    }
                  }
                } else {
                  // 对于其他类型的变身，使用原有的逻辑
              if (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name][skinName]) game.qhly_changeDynamicSkin(state.mainView.avatarImage, skinName, name);
                }
              if (state.mainView.avatarImage.dynamic && state.mainView.avatarImage.dynamic.primary != null) _status.currentTexiao = state.mainView.avatarImage.dynamic.primary.name;
            })
          }
          num = game.qhly_getPlayerStatus(state.mainView.avatarImage, null, name) == 2 ? 1 : 0;
          buttons[num].classList.add('sel');
        } else {
          if (button && button.classList.contains('sel')) {
            window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName] = lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].audio1;
          } else {
            delete window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName];
          }
          game.qhly_setCurrentSkin(name, skin);
        }
        } else {
          // 处理其他类型的变身（血量变身、技能变身等）
          if (!document.getElementById('qhlySkinChangebutton1')) {
            var buttons = [];
            for (let i = 0; i < 2; i++) {
              buttons[i] = ui.create.div('.qhly-skinChangebutton' + i, state.mainView.skinBar);
              buttons[i].id = 'qhlySkinChangebutton' + i;
              buttons[i].listen(function () {
                if (this.classList.contains('sel')) return;
                for (var j = 0; j < 2; j++) {
                  buttons[j].classList.remove('sel');
                }
                this.classList.add('sel');
                var index = 2 - parseInt(this.id.slice(20));
                window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName] = lib.qhly_skinChange[game.qhly_getRealName(name)][skinName]['audio' + index];
                game.qhly_setCurrentSkin(name, skin, function () {
                  game.qhly_setOriginSkin(name, skin, state.mainView.avatarImage, state, this.id.slice(20) == '1');
                }.bind(this))
                if (this.id == 'qhlySkinChangebutton1') game.qhly_setPlayerStatus(state.mainView.avatarImage, undefined, 2);
                else game.qhly_setPlayerStatus(state.mainView.avatarImage, undefined, 1);
                // 对于其他类型的变身，使用原有的逻辑
                if (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name][skinName]) game.qhly_changeDynamicSkin(state.mainView.avatarImage, skinName, name);
                if (state.mainView.avatarImage.dynamic && state.mainView.avatarImage.dynamic.primary != null) _status.currentTexiao = state.mainView.avatarImage.dynamic.primary.name;
              })
            }
            num = game.qhly_getPlayerStatus(state.mainView.avatarImage, null, name) == 2 ? 1 : 0;
            buttons[num].classList.add('sel');
          } else {
            if (button && button.classList.contains('sel')) {
              window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName] = lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].audio1;
            } else {
              delete window.qhly_audio_redirect[game.qhly_getRealName(name) + '-' + skinName];
            }
            game.qhly_setCurrentSkin(name, skin);
          }
        }
      }
    }

    game.qhly_checkPlayerImageAudio = function (name, skin, player, callbacka, callbackb, force) {
      var skinName = game.qhly_earse_ext(skin);
      if (!player) {
        var players = game.filterPlayer(function (current) {
          return current.name1 == name || current.name2 == name;
        })
        if (players.length) player = players[0];
      }
      if (!player) return;
      var imageChanged = false;   //皮肤改变
      var audioChanged = false;   //语音映射改变
      var pkg = game.qhly_foundPackage(name);
      var avatar2 = false;
      if (get.itemtype(player) == 'player' && player.name2 && player.name2 == name) avatar2 = true;
      var pkgPath = (pkg.isExt && game.qhly_getRealName(name) != name && skin) ? DEFAULT_PACKAGE.skin.standard : pkg.skin.standard;
      if (lib.qhly_skinChange[name] && lib.qhly_skinChange[name][skinName] && lib.qhly_skinChange[name][skinName].source) {
        if (!player._qhly_skinChange) player._qhly_skinChange = ['', ''];
        if (lib.qhly_skinChange[name][skinName].source.indexOf('hp_') == 0) {
          let hp = parseInt(lib.qhly_skinChange[name][skinName].source.slice(3));
          const skinChangeInfo = lib.qhly_skinChange[game.qhly_getRealName(name)][skinName];
          const changeIndex = avatar2 ? 1 : 0;
          if (player.hp <= hp) {
            if (game.qhly_getPlayerStatus(player, avatar2) != 2) {
              imageChanged = true;
              player._qhly_skinChange[changeIndex] = pkgPath + skinChangeInfo.image1;
            }
            if (!window.qhly_audio_redirect[name + '-' + skinName] || window.qhly_audio_redirect[name + '-' + skinName] != lib.qhly_skinChange[name][skinName].audio1) {
              audioChanged = true;
              window.qhly_audio_redirect[name + '-' + skinName] = lib.qhly_skinChange[name][skinName].audio1;
            }
          } else if (player.hp > hp) {
            if (player._qhly_gonnaChange && player._qhly_gonnaChange[changeIndex]) {
              const revertImage = skinChangeInfo.image2 || skinChangeInfo.image1;
              if (revertImage && game.qhly_getPlayerStatus(player, avatar2) != 1) {
                imageChanged = true;
                player._qhly_skinChange[changeIndex] = pkgPath + revertImage;
              }
              if (window.qhly_audio_redirect[name + '-' + skinName]) {
                audioChanged = true;
                delete window.qhly_audio_redirect[name + '-' + skinName];
              }
              player._qhly_gonnaChange[changeIndex] = 0;
            } else {
              const revertImage = skinChangeInfo.image2 || skinChangeInfo.image1;
              if (revertImage && game.qhly_getPlayerStatus(player, avatar2) != 1) {
                imageChanged = true;
                player._qhly_skinChange[changeIndex] = pkgPath + revertImage;
              }
              if (window.qhly_audio_redirect[name + '-' + skinName]) {
                audioChanged = true;
                delete window.qhly_audio_redirect[name + '-' + skinName];
              }
            }
          }
        } else if (lib.qhly_skinChange[name][skinName].source == 'phaseBegin' || lib.qhly_skinChange[name][skinName].source == 'phaseEnd') {
          let currentStatus = game.qhly_getPlayerStatus(player, avatar2);
          let correctSkinName = skinName;
          let correctSource = lib.qhly_skinChange[name][skinName].source;
          
          if (currentStatus == 2 && correctSource == 'phaseEnd') {
            for (let s in lib.qhly_skinChange[name]) {
              if (lib.qhly_skinChange[name][s].source == 'phaseBegin') {
                correctSkinName = s;
                correctSource = 'phaseBegin';
                break;
              }
            }
          } else if (currentStatus == 1 && correctSource == 'phaseBegin') {
            for (let s in lib.qhly_skinChange[name]) {
              if (lib.qhly_skinChange[name][s].source == 'phaseEnd') {
                correctSkinName = s;
                correctSource = 'phaseEnd';
                break;
              }
            }
          }
          
          let audioSkinName = null;
          if (currentStatus == 1) {
            for (let s in lib.qhly_skinChange[name]) {
              if (lib.qhly_skinChange[name][s].source == 'phaseEnd') {
                audioSkinName = s;
                break;
            }
          }
        } else {
            for (let s in lib.qhly_skinChange[name]) {
              if (lib.qhly_skinChange[name][s].source == 'phaseBegin') {
                audioSkinName = s;
                break;
              }
            }
          }
          
          if (currentStatus == 1) {
            let targetImage = pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][correctSkinName].image;
            if (!player._qhly_skinChange[avatar2 ? 1 : 0] || player._qhly_skinChange[avatar2 ? 1 : 0] != targetImage) {
              imageChanged = true;
              player._qhly_skinChange[avatar2 ? 1 : 0] = targetImage;
            }
            for (let s in lib.qhly_skinChange[name]) {
              let oldAudioKey = name + '-' + s;
              if (window.qhly_audio_redirect[oldAudioKey]) {
                audioChanged = true;
                delete window.qhly_audio_redirect[oldAudioKey];
              }
            }
            let audioKey = name + '-' + skinName;
            let targetAudio = audioSkinName ? lib.qhly_skinChange[name][audioSkinName].audio : null;
            if (targetAudio && (!window.qhly_audio_redirect[audioKey] || window.qhly_audio_redirect[audioKey] != targetAudio)) {
              audioChanged = true;
              window.qhly_audio_redirect[audioKey] = targetAudio;
            }
          } else {
            let targetImage = pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][correctSkinName].image;
            if (!player._qhly_skinChange[avatar2 ? 1 : 0] || player._qhly_skinChange[avatar2 ? 1 : 0] != targetImage) {
              imageChanged = true;
              player._qhly_skinChange[avatar2 ? 1 : 0] = targetImage;
            }
            let audioKey = name + '-' + skinName;
            let targetAudio = audioSkinName ? lib.qhly_skinChange[name][audioSkinName].audio : null;
            if (targetAudio && (!window.qhly_audio_redirect[audioKey] || window.qhly_audio_redirect[audioKey] != targetAudio)) {
              audioChanged = true;
              window.qhly_audio_redirect[audioKey] = targetAudio;
            }
          }
        } else {
          // 处理其他类型的变身
          if (game.qhly_getPlayerStatus(player, avatar2) == 1) {
            if (!player._qhly_skinChange[avatar2 ? 1 : 0] || player._qhly_skinChange[avatar2 ? 1 : 0] != pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].image2) {
              imageChanged = true;
              player._qhly_skinChange[avatar2 ? 1 : 0] = pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].image2;
            }
            if (window.qhly_audio_redirect[name + '-' + skinName]) {
              audioChanged = true;
              delete window.qhly_audio_redirect[name + '-' + skinName];
            }
          } else {
            if (!player._qhly_skinChange[avatar2 ? 1 : 0] || player._qhly_skinChange[avatar2 ? 1 : 0] != pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].image1) {
              imageChanged = true;
              player._qhly_skinChange[avatar2 ? 1 : 0] = pkgPath + lib.qhly_skinChange[game.qhly_getRealName(name)][skinName].image1;
            }
            if (!window.qhly_audio_redirect[name + '-' + skinName] || window.qhly_audio_redirect[name + '-' + skinName] != lib.qhly_skinChange[name][skinName].audio1) {
              audioChanged = true;
              window.qhly_audio_redirect[name + '-' + skinName] = lib.qhly_skinChange[name][skinName].audio1;
            }
          }
        }
      }
      if (imageChanged && callbacka) callbacka();
      if (audioChanged) game.qhly_setCurrentSkin(name, skin, callbackb);
    }

    game.qhly_changeDynamicSkin = function (str, name, character, character2, play) {          //str主体，如果为字符串是名称中带有str的所有玩家，name指定更换为某种动皮，character玩家姓名id，character2是否为副将
      if (!window.decadeUI) return;
      if (lib.config['extension_千幻聆音_qhly_decadeCloseDynamic']) return;
      var nodes;
      var increased;
      if (typeof str == 'object') nodes = [[str, character2 ? 'name2' : 'name1']];
      else nodes = game.qhly_getCurrentPlayer(str);
      for (var dy = 0; dy < nodes.length; dy++) {
        var node = nodes[dy][0];
        if (!node) continue;
        if (!node.playDynamic || !node.stopDynamic) {
          node.playDynamic = lib.qhly_playdynamic;
          node.stopDynamic = lib.qhly_stopdynamic;
        }

        if (!character) character = node[nodes[dy][1]];
        var nodeType = get.itemtype(node) == 'player' ? 'player' : 'bigAvatar';

        var bool1 = true, bool2 = false;
        if (character2) {
          bool1 = false, bool2 = true;
        } else if (nodes[dy][1] == 'name2') bool1 = false, bool2 = true;
        // [修复] 必须先确认目标动皮存在，再停旧动皮。否则切到没有动皮配置的静态皮肤时，
        // 下面会直接 return，留下“已停播、无新动皮”的空状态，表现为动皮停止。
        if (_status.mode != null) {
          var skins;
          var dskins = decadeUI.dynamicSkin;

          skins = dskins[character];
          if (skins == undefined)
            return;

          var keys = Object.keys(skins);

          if (keys.length == 0) {
            console.error('player.init: ' + character + ' 没有设置动皮参数');
            return;
          }

          var skin, cutdybg;
          if (name) {
            for (var i of Object.keys(skins)) {
              if (i == name) skin = skins[name];
            }
          }
          else {
            var value = game.qhly_getSkin(character);
            if (value) value = value.substring(0, value.lastIndexOf('.'));
            else value = '经典形象';
            if (lib.config.qhly_skinset.djtoggle && lib.config.qhly_skinset.djtoggle[character] && lib.config.qhly_skinset.djtoggle[character][value]) value = null;
            for (var i of Object.keys(skins)) {
              if (i == value) skin = skins[i];
            }
          }
          if (nodeType != 'player' && lib.config.qhly_smallwindowstyle == 'shousha') {
            if (skin && node.campBack && name) {
              if (!['史诗', '传说'].includes(game.qhly_getSkinLevel(character, name))) node.campBack.setAttribute("data-pinzhi", '史诗');
              else node.campBack.setAttribute("data-pinzhi", game.qhly_getSkinLevel(character, name));
              node.campBack.classList.add('dong');
            }
          }
          if (!skin) {
            // [修复] 切到静态皮肤（无动皮配置/djtoggle 禁用）时，必须先停掉旧动皮，
            // 否则旧的动态 canvas 继续覆盖在静态图上，表现为“切不回静态皮”。
            // 5.2.0.4 原版是先无条件 stopDynamic 再判空；重构时误把 stopDynamic 挪到
            // 判空之后，导致该分支 return 时旧动皮残留。此处补回，对齐原版语义。
            node.stopDynamic(bool1, bool2);
            if (bool2) {
              node.classList.remove('d-skin2');
            } else {
              node.classList.remove('d-skin');
            }
            return;
          }
          node.stopDynamic(bool1, bool2);
          game.qhly_checkYH(node);
          skin = game.qhly_formatDS(game.qhly_deepClone(skin), character);
          var editArgument1 = 'dynamic', editArgument2 = 'beijing';
          if (game.qhly_getPlayerStatus(node, character2, character) == 2) {
            if (skin.special && skin.special.condition && (skin.special.condition.lowhp || skin.special.condition.juexingji)) {
              var value;
              var changeType = 'lowhp';
              if (skin.special.condition.juexingji) changeType = 'juexingji';
              var special = skin.special.condition[changeType].transform;
              if (Array.isArray(special)) special = special[0];
              if (skin.special[special]) value = skin.special[special].name ? skin.special[special].name : skin.name.slice(0, skin.name.lastIndexOf('/'));
              // 修复：special 里找不到对应项时 value 为 undefined，直接 split 会抛 TypeError 中断整条技能日志链。
              if (value) {
                value = value.split('/');
                skins = dskins[value[0]];
                // 修复：dskins 里没有该分组时 Object.keys(undefined) 同样会崩，加判空。
                if (skins) {
                  for (var i of Object.keys(skins)) {
                    if (i == value[1]) {
                      skin = skins[value[1]];
                    }
                  }
                }
              }
            } else if (skin.transform) {
              try {
                var transformExpr = skin.transform.low || skin.transform.juexingji;
                var transformedSkin = transformExpr ? eval(transformExpr) : null;
                if (transformedSkin) skin = transformedSkin;
              } catch (e) {
                // transform 求值失败时保持原皮肤，不让单个坏数据中断整条技能日志链
              }
            }
            editArgument1 = 'dynamic2';
            editArgument2 = 'beijing2';
          }
          var skinCopy = game.qhly_deepClone(skin);
          if (skinCopy.speed == undefined) skinCopy.speed = 1;
          skinCopy.zhu = !bool2;
          if (skinCopy.action && skinCopy.pos && nodeType == 'player') skinCopy.action = "ChuChang";
          // 动态背景切割 4 -> 判断提前
          if (nodeType == 'player') {
            cutdybg = ui.arena.dataset.dynamicSkinOutcrop == 'on' && ui.arena.dataset.newDecadeStyle == 'on';
          } else {
            cutdybg = lib.config.qhly_lutou && node.className.indexOf('shousha') < 0 && node.className.indexOf('qh-image') < 0;
          }
          skinCopy.qhly_resizeRatio = node.offsetHeight * (1 / game.me.offsetHeight);
          // 动态背景切割 4 -> 判断提前 end
          var editSkin = name || game.qhly_getSkin(character);
          if (editSkin == null) editSkin = '经典形象';
          if (editSkin.indexOf('.') < 0) editSkin += '.jpg';
          var themeType = ui.arena.dataset.newDecadeStyle == 'on' ? 'decade' : 'shousha';
          if (!node.classList.contains('qh-isBigAvatar') && nodeType != 'player') nodeType = 'player';
          var theme = nodeType == 'player' ? themeType : lib.config.qhly_currentViewSkin;
          if (lib.config['extension_千幻聆音_qhly_editDynamic'] && lib.qhly_skinEdit[game.qhly_getRealName(character)] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument1] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument1][theme]) {
            var resetDynamic = lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument1][theme];
            skinCopy.x = resetDynamic.x;
            skinCopy.y = resetDynamic.y;
            skinCopy.scale = resetDynamic.scale * skinCopy.qhly_resizeRatio;
            skinCopy.angle = resetDynamic.angle;
            if (skinCopy.qianjing && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType]['qianjing'] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType]['qianjing'][theme]) {
              var resetQianjing = lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType]['qianjing'][theme];
              skinCopy.qianjing.x = resetQianjing.x;
              skinCopy.qianjing.y = resetQianjing.y;
              skinCopy.qianjing.scale = resetQianjing.scale * skinCopy.qhly_resizeRatio;
              skinCopy.qianjing.angle = resetQianjing.angle;
            }
            if ((skinCopy.beijing || skinCopy.dynamicBackground) && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument2] && lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument2][theme]) {
              var resetBeijing = lib.qhly_skinEdit[game.qhly_getRealName(character)][editSkin][nodeType][editArgument2][theme];
              if (skinCopy.dynamicBackground) {
                if (typeof skinCopy.dynamicBackground === 'string') {
                  skinCopy.dybg = {
                    name: skinCopy.dynamicBackground,
                    zhu: skinCopy.zhu,
                    dybg: true,
                    loop: true,
                    x: resetBeijing.x,
                    y: resetBeijing.y,
                    scale: resetBeijing.scale * skinCopy.qhly_resizeRatio,
                    angle: resetBeijing.angle,
                  };
                } else {
                  skinCopy.dybg = skinCopy.dynamicBackground;
                  skinCopy.dybg.dybg = true;
                  skinCopy.dybg.loop = true;
                  skinCopy.dybg.zhu = skinCopy.zhu;
                  skinCopy.dybg.x = resetBeijing.x;
                  skinCopy.dybg.y = resetBeijing.y;
                  skinCopy.dybg.scale = resetBeijing.scale * skinCopy.qhly_resizeRatio;
                  skinCopy.dybg.angle = resetBeijing.angle;
                }
              }
              if (skinCopy.beijing) {
                skinCopy.beijing.x = resetBeijing.x;
                skinCopy.beijing.y = resetBeijing.y;
                skinCopy.beijing.scale = resetBeijing.scale * skinCopy.qhly_resizeRatio;
                skinCopy.beijing.angle = resetBeijing.angle;
              }
            }
          } else {
            skinCopy.scale = skinCopy.scale * skinCopy.qhly_resizeRatio;
            if (skinCopy.beijing) skinCopy.beijing.scale = (skinCopy.beijing.scale || 1) * skinCopy.qhly_resizeRatio;
            if (skinCopy.dynamicBackground) {
              if (typeof skinCopy.dynamicBackground === 'string') {
                skinCopy.dybg = {
                  name: skinCopy.dynamicBackground,
                  scale: skinCopy.scale * skinCopy.qhly_resizeRatio,
                  zhu: skinCopy.zhu,
                  dybg: true,
                  loop: true
                };
              } else {
                skinCopy.dybg = skinCopy.dynamicBackground;
                skinCopy.dybg.dybg = true;
                skinCopy.dybg.loop = true;
                skinCopy.dybg.zhu = skinCopy.zhu;
                skinCopy.dybg.scale = (skinCopy.dybg.scale || skinCopy.scale) * skinCopy.qhly_resizeRatio;
              }
            }
          }
          {
            skinCopy.player = skinCopy;
            // 动态背景切 2  -> start, 此处需要把cutdybg参数提到外面初始化
            node.playDynamic(skinCopy, bool2, cutdybg, lib.config['extension_千幻聆音_qhly_ignoreClips']);
            // 动态背景切 2  -> end
            //if (get.itemtype(node) != 'player' && !_status.qhly_dynamic[character][skinCopy.name]) _status.qhly_dynamic[character][skinCopy.name] = node.dynamic;
            if (skinCopy.background) {
              if (node.doubleAvatar && ui.arena.dataset.newDecadeStyle == 'on') {
                let background1, background2;
                if (character2) {
                  background1 = node.dynamic.primary && node.dynamic.primary != null && node.dynamic.primary.background ? (lib.assetURL + 'extension/十周年UI/assets/dynamic/' + node.dynamic.primary.background) : '';
                  background2 = lib.assetURL + 'extension/十周年UI/assets/dynamic/' + skinCopy.background;
                } else {
                  background1 = lib.assetURL + 'extension/十周年UI/assets/dynamic/' + skinCopy.background;
                  background2 = node.dynamic.deputy && node.dynamic.deputy != null && node.dynamic.deputy.background ? (lib.assetURL + 'extension/十周年UI/assets/dynamic/' + node.dynamic.deputy.background) : '';
                }
                node.$dynamicWrap.style.backgroundImage = 'url("' + background1 + '"),url("' + background2 + '")';
                node.$dynamicWrap.style['background-size'] = '50% 100%';
                node.$dynamicWrap.style['background-position'] = 'left, right';
              }
              else node.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/十周年UI/assets/dynamic/' + skinCopy.background + '")';
            } else {
              node.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/千幻聆音/assets/image/card/card.png")'
            }
            game.qhly_checkYH(node);
            // 修改9 start
            if (game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
              // 出框worker的初始化
              skinSwitch.chukuangPlayerInit(node, !bool2, skinCopy)
            }
            // 开启当前角色的定时播放动作
            if (get.itemtype(node) == 'player') {
              if (game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
                skinSwitch.dynamic.startPlay2Random(node)
              }
            }
            // 修改10 end
          }
        }
      }
    }
}
