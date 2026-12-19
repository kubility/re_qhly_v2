/**
 * decade-view.js —— 视图渲染器（整块搬家，逻辑零修改）
 *
 * 重构说明：原 content.js 的巨型视图函数逐字搬入本文件，仅把 2 个闭包自由变量
 * 改为 deps 注入：QHLY_DEBUGMODE（原 635 行闭包 var=true）、qhly_stopdynamic
 * （player/lifecycle 局部函数，原裸名引用）。函数体其余部分一个字节未改。
 * 采用与 skin/data.js 相同的注册模式，game.qhly_xxx 挂载时机不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerDecadeView(deps) {
    game.qhly_initDecadeView = function (name, view, page, cplayer) {
      var currentViewSkin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
      var subView = {};
      if (!page) {
        page = 'introduce';
      }
      view.style['background-image'] = 'url(' + lib.qhly_path + 'assets/theme/decade/background/' + lib.config.qhly_decadeBigBak + '.jpg)';
      ui.create.div('.qh-dcdaiji', view);
      var changeBgBtn = ui.create.div('.qh-dcchangebgbtn', view);
      changeBgBtn.listen(function () {
        var bgIndex = parseInt(lib.config.qhly_decadeBigBak);
        bgIndex++;
        var path = lib.qhly_path + 'assets/theme/decade/background/' + bgIndex + '.jpg';
        if (!game.thunderFileExist(path)) bgIndex = 1;
        lib.config.qhly_decadeBigBak = bgIndex;
        game.saveConfig('qhly_decadeBigBak', bgIndex);
        game.qhly_playQhlyAudio('qhly_voc_click3', null, true);
        view.style['background-image'] = 'url(' + lib.qhly_path + 'assets/theme/decade/background/' + lib.config.qhly_decadeBigBak + '.jpg)';
      })
      var refreshRank = function () { };
      subView.avatar = ui.create.div('.qh-shousha-big-avatar', view);
      if (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') subView.avatar.classList.add('shousha');
      subView.avatar.id = 'mainView';
      subView.avatar.name = name;
      subView.avatar.hide();
      subView.pageButton = {
        introduce: ui.create.div('.qh-button', view),
        skill: ui.create.div('.qh-button.skillB', view),
        skin: ui.create.div('.qh-button.skinB', view),
        config: ui.create.div('.qh-button.configB', view),
      };
      var setSize = function () {
        for (var i in subView.pageButton) {
          subView.pageButton[i].style.setProperty('--w', document.body.offsetWidth);
        }
      };
      setSize();
      var resize = function () {
        setTimeout(setSize, 600);
      };

      lib.onresize.push(resize);
      if (!lib.config.qhly_shoushaBigFlip) lib.config.qhly_shoushaBigFlip = {};
      if (!lib.config.qhly_shoushaBigFlip[name]) lib.config.qhly_shoushaBigFlip[name] = {};
      subView.menuCover = ui.create.div();
      subView.menuCover.style.width = "100%";
      subView.menuCover.style.height = "100%";
      subView.menuCover.style.zIndex = 38;
      subView.nameTitle = ui.create.div('.qh-nametitle', view);
      subView.nameTitle.innerHTML = get.translation(name);
      subView.avatarImage = ui.create.div('.qh-image-standard', subView.avatar);
      if (game.qhly_getPlayerStatus(cplayer, cplayer && cplayer.name2 && cplayer.name2 == name) == 2) game.qhly_setPlayerStatus(subView.avatarImage, undefined, 2);
      subView.avatarImage.stopDynamic = deps.qhly_stopdynamic;
      subView.avatarImage.classList.add('qh-must-replace');
      subView.avatarImage.classList.add('qh-isBigAvatar');
      subView.avatarImage.setAttribute("data-border-level", game.qhly_getDengJie(name));
      subView.avatarImage.$dynamicWrap = ui.create.div('.qhdynamic-decade-big-wrap', subView.avatarImage);
      var timer = null;
      subView.avatarImage.addEventListener(lib.config.touchscreen ? "touchstart" : "mousedown", function (e) {
        if (!subView.avatarImage.dynamic || subView.avatarImage.dynamic && subView.avatarImage.dynamic.primary == null) {
          if (!subView.avatarImage.classList.contains('decadeBig')) return;
        }
        timer = setTimeout(function () {
          e.preventDefault();
          if (_status.bigEditing) return;
          game.qhly_bigEdit(state);
        }, 800);
      });
      subView.avatarImage.addEventListener(lib.config.touchscreen ? "touchmove" : 'mousemove', function (e) {
        clearTimeout(timer);
      });
      subView.avatarImage.addEventListener(lib.config.touchscreen ? "touchend" : "mouseup", function (e) {
        game.playShoushaAvatar(this, lib.config.qhly_shoushaBigFlip[name][game.qhly_getSkin(name)], name); //十周年还需要补充是否翻转X
        clearTimeout(timer);
      });
      subView.skinBar = ui.create.div('.qh-skinchange-big-skinBar', subView.avatar);
      subView.dynamicToggle = ui.create.div('.qh-skinchange-dynamicChange', subView.skinBar);
      subView.dynamicToggle.style.cssText += 'position:relative;top:-39%;width:' + document.body.offsetWidth * 0.08 + 'px;height:' + document.body.offsetWidth * 0.05 + 'px';
      var skinStr = game.qhly_getSkin(name);
      if (skinStr == null) skinStr = '经典形象';
      else skinStr = skinStr.split('.')[0];
      if (lib.config.qhly_skinset.djtoggle[name] && lib.config.qhly_skinset.djtoggle[name][skinStr]) subView.dynamicToggle.classList.add('jing');
      subView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
        var skinStr = game.qhly_getSkin(name);
        if (skinStr == null) skinStr = '经典形象';
        else skinStr = skinStr.split('.')[0];
        var djtoggle = document.getElementById('qhlydecadeBigdjtoggle' + game.qhly_getSkin(name));
        if (this.classList.contains('jing')) {
          this.classList.remove('jing');
          if (djtoggle) {
            game.qhly_changeDynamicSkin(djtoggle.parentNode, skinStr, name);
            djtoggle.classList.remove('jing');
          }
          game.qhly_changeDynamicSkin(state.mainView.avatarImage, skinStr, name);
          if (lib.config.qhly_skinset.djtoggle[name] && lib.config.qhly_skinset.djtoggle[name][skinStr]) delete lib.config.qhly_skinset.djtoggle[name][skinStr];
        }
        else {
          this.classList.add('jing');
          if (djtoggle) {
            if (!djtoggle.parentNode.stopDynamic) djtoggle.parentNode.stopDynamic = deps.qhly_stopdynamic;
            djtoggle.parentNode.stopDynamic();
            djtoggle.classList.add('jing');
          }
          if (state.mainView.avatarImage.stopDynamic) state.mainView.avatarImage.stopDynamic();
          if (!lib.config.qhly_skinset.djtoggle[name]) lib.config.qhly_skinset.djtoggle[name] = {};
          lib.config.qhly_skinset.djtoggle[name][skinStr] = true;
        }
        game.qhlySyncConfig();
        if (!_status['qhly_primarySkin_' + name] || _status['qhly_primarySkin_' + name] && _status['qhly_primarySkin_' + name] == game.qhly_getSkin(name)) game.qhly_changeDynamicSkin(name);
      });
      //subView.avatarImage.classList.add('avatar');
      subView.avatarBorder = ui.create.div('.qh-avatarother', subView.avatar);
      subView.rank = ui.create.div('.qh-avatarrarity', subView.avatar);
      subView.rank.style['background-image'] = 'url(' + lib.qhly_path + 'assets/theme/decade/rarity_' + game.getRarity(name) + '.png)';
      //subView.group = ui.create.div('.qh-avatar-label-group', subView.avatarLabel);
      //subView.rank = ui.create.div('.qh-avatar-label-rank', subView.avatarLabel);
      subView.name = ui.create.div('.qh-avatar-label-name', subView.avatarLabel);
      subView.characterTitle = ui.create.div('.qh-avatar-label-title', subView.avatar);
      subView.hp = ui.create.div('.qh-hp', view);
      subView.hpText = ui.create.div('.qh-hptext', subView.hp);
      subView.hp.show();
      subView.mp = ui.create.div('.qh-mp');
      subView.mpText = ui.create.div('.qh-mptext', subView.mp);
      subView.mp.show();
      subView.pageButton.introduce.innerHTML = "简介";
      subView.pageButton.skill.innerHTML = "技能";
      subView.pageButton.skin.innerHTML = "皮肤";
      subView.pageButton.config.innerHTML = "选项";
      subView.pageButton.introduce.downButton = ui.create.div('.qh-otherinfoarrow', subView.pageButton.introduce);
      var swipe_up = lib.config.swipe_up;
      lib.config.swipe_up = '';
      var swipe_down = lib.config.swipe_down;
      lib.config.swipe_down = '';
      var swipe_left = lib.config.swipe_left;
      lib.config.swipe_left = '';
      var swipe_right = lib.config.swipe_right;
      lib.config.swipe_right = '';
      subView.backButton = document.getElementsByClassName('qh-back')[0];
      subView.backButton.listen(function () {
        lib.config.swipe_up = swipe_up;
        lib.config.swipe_down = swipe_down;
        lib.config.swipe_left = swipe_left;
        lib.config.swipe_right = swipe_right;
        game.qhly_checkPlayerImageAudio(name, game.qhly_getSkin(name), cplayer, function () {
          let avatar;
          let playerName = game.qhly_getRealName(name);
          if (cplayer && !cplayer.doubleAvatar) avatar = 'avatar';
          else avatar = cplayer.name1 == name ? 'avatar' : 'avatar2';
          let skin = game.qhly_getSkin(name);
          cplayer.node[avatar].qhly_origin_setBackgroundImage(cplayer._qhly_skinChange[avatar == 'avatar2' ? 1 : 0]);
          if (!_status.qhly_replaceSkin[playerName]) _status.qhly_replaceSkin[playerName] = {};
          _status.qhly_replaceSkin[playerName][skin] = cplayer._qhly_skinChange[avatar == 'avatar2' ? 1 : 0];
        });
        if (subView.page.skin.viewState && subView.page.skin.viewState.skinViews) {
          for (var i = 0; i < subView.page.skin.viewState.skinViews.length; i++) {
            if (subView.page.skin.viewState.skinViews[i].dynamic && subView.page.skin.viewState.skinViews[i].dynamic.renderer.postMessage) {
              subView.page.skin.viewState.skinViews[i].dynamic.renderer.postMessage({
                message: "DESTROY",
                id: subView.page.skin.viewState.skinViews[i].dynamic.id,
              })
              subView.page.skin.viewState.skinViews[i].dynamic.renderer.capacity--;
            }
          }
        }
        if (_status['qhly_primarySkin_' + name] !== undefined) game.qhly_setCurrentSkin(name, _status['qhly_primarySkin_' + name]);
        delete _status['qhly_primarySkin_' + name];
      });
      subView.page = {
        introduce: {
          pageView: ui.create.div('.qh-page-introduce', view),
          refresh: function (name, state) {
            subView.hp.hide();
            subView.mp.hide();
            subView.avatar.show();
            game.qhly_changeViewPageSkin('introduce', this.pageView);
            if (!this.inited) this.init(name, state);
            var that = this;
            this.text.refresh = function(){
              that.refresh(name,state);
            };
            if (!state.introduceExtraPage || state.introduceExtraPage == '简介') {
              subView.pageButton.introduce.innerHTML = "简介";
              var intro = get.qhly_getIntroduce(name, state.pkg);
              this.text.innerHTML = intro + "<br><br><br><br><br><br><br>";
              subView.pageButton.introduce.appendChild(subView.pageButton.introduce.downButton);
            } else {
              var ret = '';
              var handleView = null;
              if (state.introduceExtraFunc) {
                var func = null;
                if (typeof state.introduceExtraFunc == 'function') {
                  func = state.introduceExtraFunc;
                } else {
                  func = state.pkg[state.introduceExtraFunc];
                }
                if (typeof func == 'function') {
                  var fc = func(name);
                  if (fc) {
                    if (typeof fc == 'string') {
                      ret = fc + "<br><br><br><br><br><br><br>";
                    } else {
                      if (fc.content) {
                        ret = fc.content + "<br><br><br><br><br><br><br>";
                      }
                      if (fc.handleView && typeof fc.handleView == 'function') {
                        handleView = fc.handleView;
                      }
                    }
                  }
                }
              }
              this.text.innerHTML = ret;
              if (handleView) {
                handleView(this.text, name);
              }
              var btname = state.introduceExtraPage;
              // if (currentViewSkin.buttonTextSpace !== false && btname.length == 2) {
              //     btname = btname.charAt(0) + ' ' + btname.charAt(1);
              // }
              subView.pageButton.introduce.innerHTML = btname;
              subView.pageButton.introduce.appendChild(subView.pageButton.introduce.downButton);
            }
            //game.qhly_syncChangeSkinButton(name, game.qhly_getSkin(name), state);
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-introduce-text', this.pageView);
            lib.setScroll(this.text);
            ui.qhly_fixTextSize(this.text);
            this.inited = true;
          }
        },
        skill: {
          pageView: ui.create.div('.qh-page-skill', view),
          refresh: function (name, state) {
            subView.hp.show();
            if (subView.mp.getAttribute('data-visiable') == 'true') subView.mp.show();
            subView.avatar.show();
            if (_status['qhly_primarySkin_' + name] !== undefined) {
              game.qhly_setCurrentSkin(name, _status['qhly_primarySkin_' + name]);
            }
            if (!this.inited) this.init(name, state);
            //game.qhly_syncChangeSkinButton(name, game.qhly_getSkin(name), state);
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-skill-text', this.pageView);
            var spacialList = ['standard', 'refresh', 'old', 'yijiang'];
            for (var i of spacialList) {
              if (lib.characterPack && lib.characterPack[i] && lib.characterPack[i][name]) {
                this.text.setAttribute('data-spacial', true);
              }
            }
            lib.setScroll(this.text);
            ui.qhly_fixTextSize(this.text);
            var skills = get.character(name, 3);
            var viewSkill = [];
            var derivation = [];
            for (var skill of skills) {
              var info = get.info(skill);
              if (!info || info.nopop || !get.translation(skill + '_info')) {
                continue;
              }
              viewSkill.add(skill);
              if (info.derivation) {
                if (typeof info.derivation === 'string') {
                  viewSkill.add(info.derivation);
                  derivation.add(info.derivation);
                } else {
                  for (var s of info.derivation) {
                    viewSkill.add(s);
                    derivation.add(s);
                  }
                }
              }
            }
            var pkg = state.pkg;
            if (pkg && pkg.characterTaici) {
              var taici = pkg.characterTaici(name);
              if (taici) {
                for (var key in taici) {
                  var m = taici[key];
                  if (!m || m.hide) continue;
                  if (key != 'die') {
                    viewSkill.add(key);
                  }
                }
                viewSkill.sort(function (a, b) {
                  var orderA = (taici[a] && taici[a].order) ? taici[a].order : Infinity;
                  var orderB = (taici[b] && taici[b].order) ? taici[b].order : Infinity;
                  return orderA - orderB;
                });
              }
            }
            var tempSkill = [];
            if (cplayer && lib.config.qhly_skillingame) {
              var skills = cplayer.getSkills(false, false);
              for (var tskill of skills) {
                if (viewSkill.includes(tskill)) continue;
                var info = get.info(tskill);
                if (!info) continue;
                if (!lib.translate[tskill]) continue;
                if (info.popup === false) continue;
                if (info.nopop === true) continue;
                viewSkill.add(tskill);
                tempSkill.add(tskill);
              }
            }
            for (var skill of viewSkill) {
              if (!lib.translate[skill + "_info"]) continue;
              var detail = get.translation(skill + "_info");
              if (detail) {
                var skillInfoHead = ui.create.div('.qh-skillinfohead', this.text);
                skillInfoHead.innerHTML = get.translation(skill);
                skillInfoHead.innerHTML += "<img style='float:right;width:18%;max-width:48px' id='qhly_skillv_" + skill + "'/>";
                var skillInfoBody = ui.create.div('.qh-skillinfobody', this.text);
                var dynamicTranslate = null;
                var content = '';
                if (cplayer && lib.config.qhly_skillingame) {
                  var dtrans = lib.dynamicTranslate[skill];
                  if (dtrans) {
                    dtrans = dtrans(cplayer, skill);
                  }
                  if (dtrans && lib.qhly_filterPlainText(dtrans) != lib.qhly_filterPlainText(detail)) {
                    dynamicTranslate = dtrans;
                    content += "<span style=opacity:0.4>";
                  } else {
                    if (dtrans && dtrans.length) {
                      detail = dtrans;
                    }
                  }
                  // if (!cplayer.hasSkill(skill)) {
                  // }
                }
                content += lib.qhly_keyMark(detail);
                if (dynamicTranslate) {
                  content += "</span><br>";
                  content += dynamicTranslate;
                }
                //else skillInfoBody.innerHTML = detail;
                var info = get.info(skill);
                if (info && (info.frequent || info.subfrequent)) {
                  content += "<br>&nbsp;&nbsp;<img style='vertical-align:middle;' id='qhly_autoskill_" + skill + "'/><b id='qhly_autoskill_text_" + skill + "'>自动发动</b>"
                }
                skillInfoBody.innerHTML = content;
                ui.create.div('.qh-skillinfotail', this.text);
              }
            }
            var bindFunc = function (checkbox, text) {
              if (!text) return;
              ui.qhly_addListenFunc(text);
              text.listen(function () {
                game.qhly_playQhlyAudio('qhly_voc_check', null, true);
                checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
              });
            };
            for (let skill of viewSkill) {
              var detail = get.translation(skill + "_info");
              if (detail) {
                (function (skill) {
                  var img = document.getElementById('qhly_skillv_' + skill);
                  if (img) {
                    img.src = lib.assetURL + get.qhly_getCurrentViewSkinValue('skillPagePlayAudioButtonImage', 'extension/千幻聆音/assets/image/newui_playaudio.png');
                    ui.qhly_addListenFunc(img);
                    img.listen(function () {
                      var count = _status.qhly_skillAudioWhich[skill];
                      if (!count) {
                        _status.qhly_skillAudioWhich[skill] = 0;
                        count = 0;
                      }
                      _status.qhly_skillAudioWhich[skill]++;
                      window.qhly_TrySkillAudio(skill, { name: name }, null, count);
                      var skillSkin = game.qhly_getSkillSkin(name, game.qhly_getSkin(name), skill);
                      if (skillSkin) {
                        if (skillSkin === 1) {
                          subView.avatarImage.setBackground(name, 'character');
                        } else if (Array.isArray(skillSkin)) {
                          subView.avatarImage.setBackgroundImage(skillSkin[count % skillSkin.length]);
                        } else {
                          subView.avatarImage.setBackgroundImage(skillSkin);
                        }
                      }
                    });
                  }
                  var check = document.getElementById('qhly_autoskill_' + skill);
                  if (check) {
                    var list = [];
                    var info = get.info(skill);
                    if (info.frequent) {
                      list.add(skill);
                    }
                    if (info.subfrequent) {
                      for (var sub of info.subfrequent) {
                        list.add(skill + "_" + sub);
                      }
                    }
                    ui.qhly_initCheckBox(check, list.filter(function (sk) {
                      return !lib.config.autoskilllist || !lib.config.autoskilllist.includes(sk);
                    }).length != 0);
                    bindFunc(check, document.getElementById('qhly_autoskill_text_' + skill));
                    check.qhly_onchecked = function (checked) {
                      var list = [];
                      var info = get.info(skill);
                      if (info.frequent) {
                        list.add(skill);
                      }
                      if (info.subfrequent) {
                        for (var sub of info.subfrequent) {
                          list.add(skill + "_" + sub);
                        }
                      }
                      if (!lib.config.autoskilllist) {
                        lib.config.autoskilllist = [];
                      }
                      if (!checked) {
                        for (var s of list) {
                          lib.config.autoskilllist.add(s);
                        }
                      } else {
                        for (var s of list) {
                          lib.config.autoskilllist.remove(s);
                        }
                      }
                      game.saveConfig('autoskilllist', lib.config.autoskilllist);
                    };
                  }
                })(skill);
              }
            }
            game.qhly_changeViewPageSkin('skill', this.pageView);
            this.inited = true;
          }
        },
        skin: {
          pageView: ui.create.div('.qh-page-skin', view),
          skinList: [],
          skinListGot: false,
          firstRefresh: true,
          hideSkinMode: false,
          // getCurrentSkin: function (name) {
          //     var skinId = game.qhly_getSkin(name);
          //     for (var skin of this.skinList) {
          //         if (skin && skin.skinId == skinId) {
          //             return skin;
          //         }
          //         if (!skinId && !skin.skinId) {
          //             return skin;
          //         }
          //     }
          //     return null;
          // },
          onClickSkin: function (num, name, state, father) {
            var skin = this.skinList[num];
            // if (!skin) {
            //     return;
            // }
            if (game.qhly_skinLock(name, skin.skinId)) {
              var lock = game.qhly_skinLock(name, skin.skinId);
              if (lock.tryUnlock) {
                lock.tryUnlock();
              }
              if (game.qhly_skinLock(name, skin.skinId)) {
                return;
              }
            }
            for (var i = 0; i < this.viewState.skinViews.length; i++) {
              this.viewState.skinViews[i].defaultskin.setAttribute('data-sel', false);
            }
            if (father) father.setAttribute('data-sel', true);
            game.qhly_playQhlyAudio('qhly_voc_dec_fanshu', null, true);
            var originSkin = skin.skinId;
            game.qhly_setCurrentSkin(name, originSkin, function () {
              _status.qhly_skillAudioWhich = {};
              this.refresh(name, state);
              if (state.onChangeSkin) {
                state.onChangeSkin();
              }
              game.qhly_changeDynamicSkin(name);
              game.qhly_syncChangeSkinButton(name, originSkin, state);
              var rarity = document.getElementsByClassName('qh-avatarrarity');
              if (rarity) {
                rarity[0].classList.remove('stand');
                rarity[0].classList.remove('landscape');
              }
              if (originSkin) {
                var str = originSkin.substring(0, originSkin.length - 4);
                if (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name][str]) {
                  game.qhly_changeDynamicSkin(subView.avatarImage, str, name);
                  if (subView.avatarImage.dynamic && subView.avatarImage.dynamic.primary) _status.currentTexiao = subView.avatarImage.dynamic.primary.name;
                }
                else if (subView.avatarImage.stopDynamic) subView.avatarImage.stopDynamic();
              } else if (originSkin == null && window.decadeUI && decadeUI.dynamicSkin[name]) {
                var dyList = Object.keys(decadeUI.dynamicSkin[name]);
                if (dyList && dyList.includes('经典形象') && (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name]['经典形象']))
                  game.qhly_changeDynamicSkin(subView.avatarImage, '经典形象', name);
                else if (subView.avatarImage.stopDynamic) subView.avatarImage.stopDynamic();
              }
              if (state.mainView.avatarImage.dynamic && state.mainView.avatarImage.dynamic.primary != null) state.mainView.dynamicToggle.setAttribute('toggle', true);
              else state.mainView.dynamicToggle.setAttribute('toggle', false);
              game.qhly_playQhlyAudio('qhly_voc_dec_fanshu', null, true);
              _status['qhly_primarySkin_' + name] = game.qhly_getSkin(name);
              if (state.pkg.isLutou || lib.config.qhly_lutou) {
                subView.avatarImage.classList.remove('qh-image-standard');
                subView.avatarImage.classList.add('qh-image-lutou');
              } else {
                subView.avatarImage.classList.remove('qh-image-lutou');
                subView.avatarImage.classList.add('qh-image-standard');
              }
              subView.avatar.classList.remove('noBorder');
              state.mainView.avatarImage.classList.remove('decadeBig');
              subView.avatarBorder.classList.remove('noBorder');
              game.qhly_setOriginSkin(name, originSkin, state.mainView.avatarImage, state, game.qhly_getPlayerStatus(state.mainView.avatarImage, null, state.name) == 2);
            }.bind(this), true);
          },
          refresh: function (name, state) {
            subView.hp.hide();
            subView.mp.hide();
            subView.avatar.hide();
            game.qhly_checkPlayerImageAudio(name, game.qhly_getSkin(name), cplayer);
            if (!this.inited) this.init(name, state);
            if (this.skinListGot) {
              this.refreshAfterGot(name, state);
            } else {
              game.qhly_getSkinList(name, function (ret, list) {
                this.afterGetSkinList(list, name, state);
                this.refreshAfterGot(name, state);
              }.bind(this), true, true);
            }
          },
          packObject: function (name, state) {
            var packObj = {
              name: name,
              origin: {
                skill: {

                },
              },
              skin: {

              }
            };
            for (var skin of this.skinList) {
              if (!skin.skinId) {
                var taici = game.qhly_getCharacterTaici(name, null, state.pkg);
                if (taici) {
                  packObj.origin.skill = taici;
                }
              } else {
                var skinInfo = game.qhly_getSkinInfo(name, skin.skinId, state.pkg);
                if (skinInfo) {
                  packObj.skin[game.qhly_earse_ext(skin.skinId)] = skinInfo;
                }
              }
            }
            return packObj;
          },
          editOpen: function (name, skin, skill, state) {
            var obj = this.packObject(name, state);
            var title = "台词编辑";
            var detail = "编辑【" + ((skill == 'die') ? "阵亡" : get.translation(skill)) + "】的台词：";
            var initValue = "";
            var realSkill = skill;
            if (lib.qhly_skinShare[name] && lib.qhly_skinShare[name].skills && lib.qhly_skinShare[name].skills[skill]) realSkill = lib.qhly_skinShare[name].skills[skill];
            if (skin) {
              var skinInfo = obj.skin[game.qhly_earseExt(skin)];
              if (skinInfo && skinInfo.skill) {
                if (skinInfo.skill[realSkill] && skinInfo.skill[realSkill].content) {
                  if (skinInfo.skill[realSkill].content2) {
                    initValue = skinInfo.skill[realSkill].content1 + '+' + skinInfo.skill[realSkill].content2;
                  } else initValue = skinInfo.skill[realSkill].content;
                }
              }
            } else {
              var sskill = obj.origin.skill;
              if (sskill[realSkill] && sskill[realSkill].content) {
                initValue = sskill[realSkill].content;
              }
            }
            var that = this;
            game.qhly_editDialog(title, detail, initValue, function (value, dialog) {
              if (!value) value = "";
              // while (value.indexOf("/") >= 0) {
              //     value = value.replace("/", "<br>");
              // }
              if (skin) {
                if (value.indexOf("+") >= 0) {
                  value = value.split('+');
                }
                var m = obj.skin[game.qhly_earseExt(skin)];
                if (m) {
                  if (!m.skill) m.skill = {};
                  if (!m.skill[realSkill]) {
                    m.skill[realSkill] = {};
                  }
                  if (Array.isArray(value)) {
                    m.skill[realSkill].content = value[0];
                    m.skill[realSkill].content1 = value[0];
                    m.skill[realSkill].content2 = value[1];
                  } else m.skill[realSkill].content = value;
                }
              } else {
                if (!obj.origin.skill[realSkill]) {
                  obj.origin.skill[realSkill] = { content: '' };
                }
                obj.origin.skill[realSkill].content = value;
              }
              var realName = game.qhly_getRealName(name);
              var obj2 = Object.assign(obj, { name: realName });
              var strobj = JSON.stringify(obj2, null, 4);
              game.qhly_readFileAsText("extension/千幻聆音/data/skininfomodel.txt", function (ret, str) {
                if (ret) {
                  str = str.replace("_REPLACE_OBJECT_", strobj);
                  var path = game.qhly_getSkinImagePath(name, state.pkg);
                  game.qhly_writeTextFile(str, path + realName, "skininfo.js", function (err) {
                    if (!err) {
                      alert("保存成功");
                      lib.qhly_dirskininfo[name] = obj;
                      that.refresh(name, state, true);
                      dialog.delete();
                    } else {
                      alert("保存失败：" + JSON.stringify(err));
                    }
                  });
                } else {
                  alert("保存失败：无法读取模板。");
                }
              });
            }, function (dialog) {
              return true;
            });
          },
          refreshAfterGot: function (name, state) {
            var content = this.viewState.content;
            var that = this;
            const path = state.pkg.skin.standard;
            this.viewState.skinTotalWidth = ((this.viewState.skinPerWidth + this.viewState.skinGap) * this.skinList.length - this.viewState.skinGap) * this.viewState.scale;
            var playBigDynamic = lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'always' ? false : true;
            if (this.dynamicSkinMore && lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'three') playBigDynamic = false;
            if (this.firstRefresh) {
              this.firstRefresh = false;
              for (var k = 0; k < this.skinList.length; k++) {
                this.viewState.viewCurrentIndex = k;
                if (game.qhly_skinIs(name, this.skinList[k].skinId)) break;
              }
              for (var i = 0; i < this.skinList.length; i++) {
                var skin = this.skinList[i].skinId;
                var skinView = ui.create.div('.qh-skinchange-decade-big-skin', content);
                if (game.qhly_getPlayerStatus(cplayer, cplayer && cplayer.name2 && cplayer.name2 == name) == 2) game.qhly_setPlayerStatus(skinView, undefined, 2);
                skinView.avatar = ui.create.div('.primary-avatar', skinView);
                skinView.avatar.id = 'qh-skillskin-' + i;
                skinView.belowText = ui.create.div('.qh-skinchange-decade-big-skin-text', skinView);
                this.viewState.skinViews.push(skinView);
                skinView.avatar.classList.add('qh-not-replace');
                //skinView.node = { avatar: skinView.avatar, name1: name }
                skinView.defaultskin = ui.create.div('.qh-skinchange-skin-big-default', skinView);
                skinView.defaultskin.id = 'qhly_bigSkin' + i;
                skinView.defaultskin.listen(function () {
                  if (this.getAttribute('data-sel') === 'true') return;
                  that.onClickSkin(parseInt(this.id.slice(12)), name, state, this);
                });
                skinView.$dynamicWrap = ui.create.div('.qhdynamic-big-wrap', skinView);
                skinView.toImageBtn = ui.create.div('.qh-domtoimage', skinView);
                skinView.toImageBtn.addEventListener('click', function (e) {
                  e.stopPropagation();
                  game.qhly_dom2image(cplayer, name, this, path, state);
                });//3
                skinView.dynamicToggle = ui.create.div('.qh-skinchange-big-dynamicChange', skinView);
                skinView.dynamicToggle.id = 'qhlydecadeBigdjtoggle' + skin;
                if (this.skinList[i].bothSkin) skinView.dynamicToggle.setAttribute('toggle', true);
                if (this.skinList[i].single && lib.config['extension_千幻聆音_qhly_dom2image']) skinView.toImageBtn.setAttribute('single', true);//6
                if (skin && lib.config.qhly_skinset.djtoggle[name]) {
                  if (lib.config.qhly_skinset.djtoggle[name][skin.substring(0, skin.lastIndexOf('.'))]) skinView.dynamicToggle.classList.add('jing');
                }
                skinView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
                  var skinStr = this.parentNode.belowText.innerText.substring(0, this.parentNode.belowText.innerText.lastIndexOf('*'));
                  if (this.classList.contains('jing')) {
                    this.classList.remove('jing');
                    subView.dynamicToggle.classList.remove('jing');
                    if (playBigDynamic) game.qhly_changeDynamicSkin(this.parentNode, skinStr, name);
                    if (this.parentNode.avatar.id == 'qh-skillskin-0' && that.skinList[0].bothSkin || _status['qhly_primarySkin_' + name] && _status['qhly_primarySkin_' + name].substring(0, _status['qhly_primarySkin_' + name].length - 4) == skinStr) game.qhly_changeDynamicSkin(state.mainView.avatarImage, skinStr, name);
                    if (lib.config.qhly_skinset.djtoggle[name] && lib.config.qhly_skinset.djtoggle[name][skinStr]) delete lib.config.qhly_skinset.djtoggle[name][skinStr];
                  }
                  else {
                    this.classList.add('jing');
                    subView.dynamicToggle.classList.add('jing');
                    if (this.parentNode.stopDynamic) this.parentNode.stopDynamic();
                    if (this.parentNode.avatar.id == 'qh-skillskin-0' && that.skinList[0].bothSkin || _status['qhly_primarySkin_' + name] && _status['qhly_primarySkin_' + name].substring(0, _status['qhly_primarySkin_' + name].length - 4) == skinStr) state.mainView.avatarImage.stopDynamic();
                    if (!lib.config.qhly_skinset.djtoggle[name]) lib.config.qhly_skinset.djtoggle[name] = {};
                    lib.config.qhly_skinset.djtoggle[name][skinStr] = true;
                  }
                  game.qhlySyncConfig();
                  if (_status['qhly_primarySkin_' + name] && _status['qhly_primarySkin_' + name] == game.qhly_getSkin(name)) {
                    game.qhly_changeDynamicSkin(name);
                  }
                });
                if (skin) {
                  var info = game.qhly_getSkinInfo(name, skin);
                  if (info) {
                    skinView.belowText.innerText = info.translation + '*' + get.rawName2(name);
                  }
                  if ((!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name][skin.substring(0, skin.lastIndexOf('.'))]) && window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[name] && Object.keys(decadeUI.dynamicSkin[name]).includes(info.translation)) {
                    if (playBigDynamic) game.qhly_changeDynamicSkin(skinView, info.translation, name);
                  }
                } else {
                  skinView.belowText.innerText = "经典形象*" + get.rawName2(name);
                  if (this.skinList[0].skinId == null && this.skinList[0].bothSkin && playBigDynamic) game.qhly_changeDynamicSkin(skinView, '经典形象', name);
                }
                var skinQua = ui.create.div('.qh-page-skinavatarlevel', skinView);
                var level = this.skinList[i].skinInfo.level;
                var style = this.skinList[i].skinInfo.levelStyle;
                if (style) {
                  if (!skinQua.qh_savedStyle) {
                    skinQua.qh_savedStyle = {};
                    for (var m in skinQua.style) {
                      skinQua.qh_savedStyle[m] = skinQua.style[m];
                    }
                  }
                  for (var s in style) {
                    skinQua.style[s] = style[s];
                  }
                  var es = ['left', 'bottom', 'top', 'right'];
                  for (var m of es) {
                    if (!style[m]) {
                      skinQua.style[m] = "";
                    }
                  }
                } else {
                  if (skinQua.qh_savedStyle) {
                    for (var m in skinQua.qh_savedStyle) {
                      skinQua.style[m] = skinQua.qh_savedStyle[m];
                    }
                  }
                }
                if (this.skinList[i].skinId) {
                  if (lib.qhly_level[name + '_' + this.skinList[i].skinId]) {
                    level = lib.qhly_level[name + '_' + this.skinList[i].skinId];
                  }
                }
                if (level) {
                  var map = {
                    '原画': 'yuanhua',
                    '普通': 'putong',
                    '稀有': 'xiyou',
                    '精良': 'xiyou',
                    '史诗': 'shishi',
                    '传说': 'chuanshuo',
                    '动态': 'dongtai',
                    '限定': 'xianding',
                    '绝版': 'jueban',
                  };
                  var img = null;
                  if (map[level]) {
                    img = "extension/千幻聆音/assets/theme/decade/dc_" + map[level] + ".png";
                  } else if (level.indexOf("#") == 0) {
                    var l2 = level.replace("#", "");
                    img = "extension/千幻聆音/assets/image/" + l2 + ".png";
                  } else if (level.indexOf("$") == 0) {
                    var l2 = level.replace("$", "");
                    img = l2;
                  }
                  if (img) {
                    skinQua.show();
                    skinQua.setBackgroundImage(img);
                  } /* else {
                                          skinQua.hide();
                                      } */
                } /* else {
                                      skinQua.hide();
                                  } */
                //skinQua.style.cssText = 'width:40%;height:16%;right:-2%;top:4%;background-size:100% 100%;background-repeat:no-repeat;z-index:88;point-events:none';
                //skinQua.style['background-image'] = 'url(' + lib.qhly_path+'theme/decade/dc_' + game.qhly_getSkinLevel(name, skin, true) + '.png)';
                skinQua.id = 'qhly_skinQua' + i;

                if (game.qhly_skinIs(name, skin)) {
                  skinView.defaultskin.setAttribute('data-sel', true);
                  if (this.skinList[i].bothSkin) state.mainView.dynamicToggle.setAttribute('toggle', true);
                  else state.mainView.dynamicToggle.setAttribute('toggle', false);
                } else {
                  skinView.defaultskin.setAttribute('data-sel', false);
                }
                this.viewState.offset = Math.round((98 - (this.viewState.skinPerWidth + this.viewState.skinGap) * this.viewState.viewCurrentIndex) * this.viewState.scale);
                skinView.style.left = Math.round((this.viewState.skinPerWidth + this.viewState.skinGap) * i * this.viewState.scale) + "px";
                skinView.style.width = Math.round(this.viewState.skinPerWidth * this.viewState.scale) + "px";
                skinView.style.height = Math.round(396 * this.viewState.scale) + "px";
                skinView.style.transform = 'scale(' + Math.max(0.3, 1 - 0.4 * Math.abs(i + (this.viewState.offset - 98 * this.viewState.scale) / ((this.viewState.skinPerWidth + this.viewState.skinGap) * this.viewState.scale))) + ')';
                skinView.style.zIndex = Math.round(Math.max(10, 15 - Math.abs(this.viewState.viewCurrentIndex - i)));
                skinView.style.opacity = Math.round(Math.min(1, 1.7 - Math.abs(i + (this.viewState.offset - 98 * this.viewState.scale) / ((this.viewState.skinPerWidth + this.viewState.skinGap) * this.viewState.scale))));
                if (skin) {
                  let file = game.qhly_getSkinFile(name, skin);
                  let skinView2 = skinView.avatar;
                  // 直接尝试加载图片，如果失败则使用备用方案
                  const img = new Image();
                  img.onload = function() {
                      skinView2.qhly_origin_setBackgroundImage(file);
                  };
                  img.onerror = function() {
                      var prefix = state.pkg.prefix;
                      if (typeof prefix == 'function') {
                        prefix = prefix(name);
                      }
                      if (lib.config.qhly_noSkin == 'origin') skinView2.qhly_origin_setBackgroundImage(prefix + name + '.jpg');//原画
                      else skinView2.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
                  };
                  img.src = lib.assetURL + file;
                } else {
                  skinView.avatar.qhly_origin_setBackground(name, 'character');
                }
                if (game.qhly_skinLock(name, skin)) {
                  ui.create.div('.qh-lock', skinView);
                  skinView.isLocked = true;
                  this.skinList[i].isLocked = true;
                  skinView.style.filter = "grayscale(100%)";
                } else {
                  skinView.style.filter = "grayscale(0%)";
                }
              }
              this.viewState.refresh();
              if (lib.config.touchscreen) {
                content.addEventListener('touchstart', function (event) {
                  if (event.touches && event.touches.length) {
                    that.viewState.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
                  }
                });
                content.addEventListener('touchend', function (event) {
                  that.viewState.handleMouseUp();
                });
                content.addEventListener('touchcancel', function (event) {
                  that.viewState.handleMouseUp();
                });
                content.addEventListener('touchmove', function (event) {
                  if (event.touches && event.touches.length)
                    that.viewState.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
                });
              } else {
                content.addEventListener('mousewheel', function (event) {
                  that.viewState.handleMouseDown(event.clientX, event.clientY);
                  if (event.wheelDelta > 0) {
                    that.viewState.handleMouseMove(event.clientX - 30, event.clientY);
                    that.viewState.handleMouseUp(event.clientX - 30, event.clientY);
                  } else {
                    that.viewState.handleMouseMove(event.clientX + 30, event.clientY);
                    that.viewState.handleMouseUp(event.clientX + 30, event.clientY);
                  }
                });
                content.addEventListener('mousedown', function (event) {
                  that.viewState.handleMouseDown(event.clientX, event.clientY);
                });
                content.addEventListener('mouseup', function (event) {
                  that.viewState.handleMouseUp(event.clientX, event.clientY);
                });
                content.addEventListener('mouseleave', function (event) {
                  that.viewState.handleMouseUp(event.clientX, event.clientY);
                });
                content.addEventListener('mousemove', function (event) {
                  that.viewState.handleMouseMove(event.clientX, event.clientY);
                });
              }
            }
            this.viewState.skinAudioList.innerHTML = '';
            var addButton = [];
            var currentSkin = this.skinList[this.viewState.viewCurrentIndex];
            if (!currentSkin) {
              return;
            }
            if (!currentSkin.isLocked) {
              var extInfo = "";
              if (currentSkin.skinInfo.info) {
                extInfo = currentSkin.skinInfo.info;
              } else {
                if (state.pkg && state.pkg.originSkinInfo) {
                  var i = state.pkg.originSkinInfo(name);
                  if (i) {
                    extInfo = i;
                  }
                }
              }
              this.viewState.skinInfoText.innerHTML = extInfo;
              var Vicpath = `${state.pkg.audio}${game.qhly_getRealName(name)}/`;
              if (game.qhly_getSkin(name)) Vicpath += `${game.qhly_earse_ext(game.qhly_getSkin(name))}/`;
              for (var audio of currentSkin.audios) {
                var cskill;
                if (audio.name) {
                  cskill = audio.name;
                } else {
                  cskill = get.translation(audio.id);
                }
                if (audio.id == 'victory' && !game.thunderFileExist(lib.assetURL + Vicpath + 'victory.mp3')) continue;
                var skillAudioInfo = ui.create.div('.qh-skinchange-decade-big-skillaudioinfo', this.viewState.skinAudioList);
                skillAudioInfo.innerHTML = cskill;
                var huawen = ui.create.div('.qh-skinchange-decade-big-huawen', skillAudioInfo);
                if (lib.config.qhly_editmode && !game.qhly_isForbidEditTaici(name)) {
                  huawen.id = "qhly_skin_skill_edit_" + audio.id;
                }
                var skillaudioBar = document.createElement('img');
                skillaudioBar.src = lib.qhly_path + 'assets/theme/decade/skillvoice2.png';
                skillaudioBar.classList.add('qh-skinchange-decade-big-skillaudiobar');
                skillaudioBar.id = 'qhly_skin_skill_' + audio.id;
                skillAudioInfo.appendChild(skillaudioBar);
                var skillTaici = ui.create.div('.qh-skinchange-decade-big-skilltaici', this.viewState.skinAudioList);
                var objx = this.packObject(name, state);
                var initValuex = "";
                var realSkill = audio.id;
                if (lib.qhly_skinShare[name] && lib.qhly_skinShare[name].skills && lib.qhly_skinShare[name].skills[audio.id]) realSkill = lib.qhly_skinShare[name].skills[audio.id];
                if (currentSkin.skinId) {
                  var skinInfox = objx.skin[game.qhly_earseExt(currentSkin.skinId)];
                  if (skinInfox && skinInfox.skill) {
                    if (skinInfox.skill[realSkill] && skinInfox.skill[realSkill].content) {
                      if (skinInfox.skill[realSkill].content2) {
                        initValuex = skinInfox.skill[realSkill]['content' + game.qhly_getPlayerStatus(cplayer, (cplayer && cplayer.name2 && cplayer.name2 == state.name), state.name)];
                      }
                      else initValuex = skinInfox.skill[realSkill].content;
                    }
                  }
                } else {
                  var sskillx = objx.origin.skill;
                  if (sskillx[realSkill] && sskillx[realSkill].content) {
                    initValuex = sskillx[realSkill].content;
                  }
                }
                if (initValuex) {
                  skillTaici.innerHTML = initValuex;
                }
                addButton.push(audio.id);
              }
              var skinConfig = ui.create.div('.qh-skinchange-decade-big-skinconfig', this.viewState.skinAudioList);
              var skinConfigContent = '';
              if (lib.config.qhly_skinconfig) {
                skinConfigContent += "<h2>皮肤配置</h2>";
                skinConfigContent += "<p><span style='display:inline-block;height:30px;'><span id='qhconfig_checkbox_banInRandom_text' style='display:inline-block;position:relative;bottom:25%;'>随机切换禁用&nbsp;&nbsp;</span><img id='qhconfig_checkbox_banInRandom'/></span></p>";
                if (currentSkin.skinId) {
                  skinConfigContent += "<p><span style='display:inline-block;height:30px;'><span id='qhconfig_checkbox_changeSex_text' style='display:inline-block;position:relative;bottom:25%;'>性转皮肤&nbsp;&nbsp;</span><img id='qhconfig_checkbox_changeSex'/></span></p>";
                  skinConfigContent += "<p><span style='display:inline-block;height:30px;'><span id='qhconfig_checkbox_dwflip_text' style='display:inline-block;position:relative;bottom:25%;'>出框翻转&nbsp;&nbsp;</span><img id='qhconfig_checkbox_dwflip'/></span></p>";
                  skinConfigContent += "<p><span>皮肤品质&nbsp;&nbsp;</span><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_level_select'></select></p>";
                  skinConfigContent += "<p><span>皮肤顺序&nbsp;&nbsp;</span><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_order_select'></select></p>";
                }
                skinConfigContent += "<br><br>";
              }
              skinConfig.innerHTML = skinConfigContent;
              if (lib.config.qhly_skinconfig) {
                if (currentSkin.skinId) {
                  var levelSelect = document.getElementById('qhconfig_level_select');
                  var opt = document.createElement('option');
                  opt.innerHTML = "默认";
                  opt.setAttribute('name', 'default');
                  levelSelect.appendChild(opt);
                  var levels = ['原画', '普通', '精良', '稀有', '史诗', '传说', '限定', '动态', '绝版'];
                  var map = {
                    '原画': 'yuanhua',
                    '普通': 'putong',
                    '精良': 'jingliang',
                    '稀有': 'xiyou',
                    '史诗': 'shishi',
                    '传说': 'chuanshuo',
                    '限定': 'xianding',
                    '动态': 'dongtai',
                    '绝版': 'jueban',
                  };
                  if(lib.qhly_diylevels){
                    for(var key in lib.qhly_diylevels){
                      map[key] = "^^"+lib.qhly_diylevels[key];
                      levels.add(key);
                    }
                  }
                  if (!lib.qhly_level[name + '_' + currentSkin.skinId]) {
                    opt.selected = 'selected';
                  }
                  for (var l of levels) {
                    var opt = document.createElement('option');
                    opt.innerHTML = l;
                    opt.setAttribute('name', l);
                    if (lib.qhly_level[name + '_' + currentSkin.skinId] == l) {
                      opt.selected = 'selected';
                    }
                    levelSelect.appendChild(opt);
                  }
                  levelSelect.onchange = function (e) {
                    var event = e ? e : window.event;
                    if (event.target) {
                      let target = event.target;
                      var opt = target[target.selectedIndex];
                      if (opt) {
                        var l = opt.getAttribute('name');
                        if (l == 'default') {
                          delete lib.qhly_level[name + '_' + currentSkin.skinId];
                          game.saveConfig('qhly_level', lib.qhly_level);
                          return;
                        }
                        var lm = map[l];
                        if (lm) {
                          lib.qhly_level[name + '_' + currentSkin.skinId] = l;
                          game.saveConfig('qhly_level', lib.qhly_level);
                        }
                      }
                      var level = lib.qhly_level[name + '_' + currentSkin.skinId];
                      if(level&& map[level] && map[level].startsWith("^^")){
                        var skinQua = document.getElementById('qhly_skinQua' + that.viewState.viewCurrentIndex);
                        if (skinQua) skinQua.style['background-image'] = 'url(' + lib.qhly_path + 'assets/image/diylevels/'+map[level].replace("^^","")+")";
                      }else{
                        var skinQua = document.getElementById('qhly_skinQua' + that.viewState.viewCurrentIndex);
                        if (skinQua) skinQua.style['background-image'] = 'url(' + lib.qhly_path + 'assets/theme/decade/dc_' + game.qhly_getSkinLevel(name, currentSkin.skinId, true) + '.png)';
                      }
                    }
                  };

                  var orderSelect = document.getElementById('qhconfig_order_select');
                  var opt = document.createElement('option');
                  opt.innerHTML = "默认";
                  opt.setAttribute('order', 'default');
                  orderSelect.appendChild(opt);
                  if (lib.config.qhly_order[name + '-' + currentSkin.skinId] === undefined) {
                    opt.selected = 'selected';
                  }
                  for (var i = 0; i < 50; i++) {
                    var opt = document.createElement('option');
                    opt.innerHTML = "" + i;
                    opt.setAttribute('order', i);
                    if (lib.config.qhly_order[name + '-' + currentSkin.skinId] == i) {
                      opt.selected = 'selected';
                    }
                    orderSelect.appendChild(opt);
                  }
                  orderSelect.onchange = function (e) {
                    var event = e ? e : window.event;
                    if (event.target) {
                      target = event.target;
                      var opt = target[target.selectedIndex];
                      if (opt) {
                        var o = opt.getAttribute('order');
                        if (o == 'default') {
                          game.qhly_setOrder(name, currentSkin.skinId);
                        } else {
                          game.qhly_setOrder(name, currentSkin.skinId, o);
                        }
                      }
                    }
                  };

                }
                var banInRandomCheckbox = document.getElementById('qhconfig_checkbox_banInRandom');
                var bindFunc = function (checkbox, text) {
                  if (!text) return;
                  ui.qhly_addListenFunc(text);
                  text.listen(function () {
                    game.qhly_playQhlyAudio('qhly_voc_check', null, true);
                    checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
                  });
                };
                ui.qhly_initCheckBox(banInRandomCheckbox, game.qhly_skinIsBanned(name, currentSkin.skinId));
                bindFunc(banInRandomCheckbox, document.getElementById('qhconfig_checkbox_banInRandom_text'));
                banInRandomCheckbox.qhly_onchecked = function (checked) {
                  game.qhly_banSkin(name, currentSkin.skinId, checked);
                };
                if (currentSkin.skinId) {
                  var dwflip = document.getElementById('qhconfig_checkbox_dwflip');
                  if (dwflip) {
                    ui.qhly_initCheckBox(dwflip, lib.config.qhly_shoushaBigFlip[name][game.qhly_getSkin(name)]);
                    bindFunc(dwflip, document.getElementById('qhconfig_checkbox_dwflip_text'));
                    dwflip.qhly_onchecked = function (check) {
                      if (!check) {
                        if (lib.config.qhly_shoushaBigFlip[name][game.qhly_getSkin(name)]) {
                          lib.config.qhly_shoushaBigFlip[name][game.qhly_getSkin(name)] = false;
                        }
                      } else {
                        lib.config.qhly_shoushaBigFlip[name][game.qhly_getSkin(name)] = true;
                      }
                      game.saveConfig('qhly_shoushaBigFlip', lib.config.qhly_shoushaBigFlip);
                    };
                  }
                  var changeSex = document.getElementById('qhconfig_checkbox_changeSex');
                  if (!lib.config.qhly_changeSex[name]) lib.config.qhly_changeSex[name] = {};
                  if (changeSex) {
                    ui.qhly_initCheckBox(changeSex, lib.config.qhly_changeSex[name][game.qhly_getSkin(name)]);
                    bindFunc(changeSex, document.getElementById('qhconfig_checkbox_changeSex_text'));
                    changeSex.qhly_onchecked = function (check) {
                      if (!check) {
                        if (lib.config.qhly_changeSex && lib.config.qhly_changeSex[name] && lib.config.qhly_changeSex[name][game.qhly_getSkin(name)]) {
                          lib.config.qhly_changeSex[name][game.qhly_getSkin(name)] = false;
                        }
                      } else {
                        if (!lib.config.qhly_changeSex[name]) {
                          lib.config.qhly_changeSex[name] = {};
                        }
                        lib.config.qhly_changeSex[name][game.qhly_getSkin(name)] = true;
                      }
                      game.saveConfig('qhly_changeSex', lib.config.qhly_changeSex);
                    };
                  }
                }
              }
              for (var vid of addButton) {
                var img = document.getElementById('qhly_skin_skill_' + vid);
                if (img) {
                  ui.qhly_addListenFunc(img);
                  var that = this;
                  (function (id) {
                    img.listen(function () {
                      that.consumeTextClick = true;
                      if (id == 'die') window.qhly_playDieAudio(name);
                      else if (id == 'victory') window.qhly_playVictoryAudio(name);
                      else {
                        var count = _status.qhly_skillAudioWhich[id];
                        if (!count) {
                          _status.qhly_skillAudioWhich[id] = 0;
                          count = 0;
                        }
                        _status.qhly_skillAudioWhich[id]++;
                        window.qhly_TrySkillAudio(id, { name: name }, null, count);
                        var skillSkin = game.qhly_getSkillSkin(name, game.qhly_getSkin(name), id);
                        if (skillSkin) {
                          var currentAvatar = document.getElementById('qh-skillskin-' + that.viewState.viewCurrentIndex);
                          if (currentAvatar) {
                            if (skillSkin === 1) {
                              currentAvatar.setBackground(name, 'character');
                            } else if (Array.isArray(skillSkin)) {
                              currentAvatar.setBackgroundImage(skillSkin[count % skillSkin.length]);
                            } else {
                              currentAvatar.setBackgroundImage(skillSkin);
                            }
                          }
                        }
                      }
                    });
                  })(vid);
                }
                if (lib.config.qhly_editmode && !game.qhly_isForbidEditTaici(name)) {
                  var imgEdit = document.getElementById('qhly_skin_skill_edit_' + vid);
                  if (imgEdit) {
                    ui.qhly_addListenFunc(imgEdit);
                    (function (id) {
                      imgEdit.listen(function () {
                        that.editOpen(name, currentSkin.skinId, id, state);
                      });
                    })(vid);
                  }
                }
              }
            }
          },
          afterGetSkinList: function (list, name, state) {
            var retList = [];
            if (list) {
              for (var skin of list) {
                var info = game.qhly_getSkinInfo(name, skin, state.pkg);
                var obj = {
                  order: info.order,
                  skinId: skin,
                  skinInfo: info,
                  audios: get.qhly_getAudioInfoInSkin(name, state.pkg, skin),
                };
                retList.push(obj);
              }
            }
            this.skinList = [];
            this.skinList.push({
              skinId: null,
              skinInfo: game.qhly_getSkinInfo(name, null, state.pkg),
              audios: get.qhly_getAudioInfoInSkin(name, state.pkg, null),
            });
            retList.sort(function (a, b) {
              var orderA = game.qhly_getOrder(name, a.skinId, state.pkg);
              var orderB = game.qhly_getOrder(name, b.skinId, state.pkg);
              if (orderA > orderB) return 1;
              if (orderA == orderB) return 0;
              return -1;
            });
            for (var r of retList) {
              this.skinList.push(r);
            }
            let dynamicSkinList = [];
            if (window.decadeUI && window.decadeUI.dynamicSkin) {
              if (decadeUI.dynamicSkin[name]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[name]);
              for (var i of this.skinList) {
                if (i.skinId) {
                  var skin = i.skinId.substring(0, i.skinId.lastIndexOf('.'));
                  if (dynamicSkinList.includes(skin)) i.bothSkin = true;
                }
              }
              if (dynamicSkinList.length) {
                let duibiList = [];
                for (let i of this.skinList) {
                  if (i.skinId && i.skinId != null) duibiList.push(i.skinId.substring(0, i.skinId.lastIndexOf('.')));
                }
                for (let i of dynamicSkinList) {
                  if (i == '经典形象') this.skinList['0'].bothSkin = true;
                  else if (!duibiList.includes(i)) {
                    var dyskin = i + '.jpg';
                    var dyinfo = game.qhly_getSkinInfo(name, dyskin, state.pkg);
                    this.skinList.push({
                      order: dyinfo.order,
                      skinId: dyskin,
                      skinInfo: dyinfo,
                      audios: get.qhly_getAudioInfoInSkin(name, state.pkg, dyskin),
                      single: true,//11
                    })
                  }
                }
              }
            }
            this.viewState.skins = this.skinList;
            this.skinListGot = true;
            if (dynamicSkinList && dynamicSkinList.length > 3) this.dynamicSkinMore = true;
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-skin-text', this.pageView);
            lib.setScroll(this.text);
            ui.qhly_fixTextSize(this.text);
            var dialog = ui.create.div('.qh-skinchange-decade-big-dialog', this.pageView);
            if (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') dialog.classList.add('shousha');
            var cover = ui.create.div('.qh-skinchange-decade-big-cover', dialog);
            var content = ui.create.div('.qh-skinchange-decade-big-area', cover);
            var skinTitle = ui.create.div('.qh-skinchange-decade-big-title', this.text);
            var skinInfoText = ui.create.div('.qh-skinchange-decade-big-skininfo', this.text);
            var skinAudioList = ui.create.div('.qh-skinchange-decade-big-skinaudiolist', this.text);
            if (lib.config.qhly_lutou) dialog.setAttribute('data-outcrop-skin', 'on');
            if (!_status['qhly_primarySkin_' + name]) _status['qhly_primarySkin_' + name] = game.qhly_getSkin(name);
            var autoskin = ui.create.div('.qh-skinchange-decade-big-autoskin', dialog);
            ui.create.div('.qh-skinchange-decade-big-autoskinborder', autoskin);
            ui.create.div('.qh-skinchange-decade-big-autoskinitem', autoskin);
            if (lib.config.qhly_autoChangeSkin == 'close' || !lib.config.qhly_autoChangeSkin) autoskin.setAttribute('data-auto', false);
            else autoskin.setAttribute('data-auto', true);
            autoskin.listen(function () {
              var open = false, item = 'close';
              if (lib.config.qhly_autoChangeSkin == 'close' || !lib.config.qhly_autoChangeSkin) {
                open = true;
                item = lib.config['extension_千幻聆音_qhly_decadeAuto'];
              }
              game.saveConfig('extension_千幻聆音_qhly_autoChangeSkin', item);
              game.saveConfig('qhly_autoChangeSkin', item);
              if (open) {
                autoskin.setAttribute('data-auto', true);
                game.qhly_autoChangeSkin();
              } else {
                autoskin.setAttribute('data-auto', false);
                if (_status.qhly_changeSkinFunc) {
                  clearTimeout(_status.qhly_changeSkinTimer);
                }
              }
            })
            var that = this;
            this.viewState = {
              offset: 98,
              viewCurrentIndex: 0,
              skinPerWidth: 274,
              skinGap: -170,
              skins: [],
              skinViews: [],
              skinTitle: skinTitle,
              skinInfoText: skinInfoText,
              skinAudioList: skinAudioList,
              visibleWidth: function () {
                var rect = cover.getBoundingClientRect();
                return rect.width;
              },
              scale: document.body.offsetWidth / 1208,
              cover: cover,
              content: content,
              refresh: function () {
                content.style.width = Math.round(this.skinTotalWidth) + 'px';
                content.style.left = Math.round(this.offset) + "px";
                var cskin = this.skins[this.viewCurrentIndex];
                if (cskin) {
                  var tname = cskin.skinId;
                  if (!tname) {
                    tname = '经典形象';
                  } else if (cskin.skinInfo.translation) {
                    tname = cskin.skinInfo.translation;
                  } else {
                    tname = get.translation(cskin.skinId);
                  }
                  if (tname.indexOf('.') != -1) tname = tname.substring(0, tname.lastIndexOf('.'));
                } else var tname = '经典形象';
                this.skinTitle.innerHTML = tname;
                // if (that.currentIndex != this.viewCurrentIndex) {
                //     that.currentIndex = this.viewCurrentIndex;
                //     that.refresh(name, state);
                // };
                //if (!tname) game.qhly_setCurrentSkin(name, null);
                if (cskin) game.qhly_setCurrentSkin(name, cskin.skinId, function () {
                  that.refreshAfterGot(name, state);
                });
              },
              handleMouseDown: function (x, y) {
                if (this.skins.length == 1) {
                  return;
                }
                if (!this.offset) this.offset = 98;
                this.mouseDownX = x;
                this.mouseDownY = y;
                this.isTouching = true;
                this.cancelClick = false;
                this.tempoffset = this.offset;
              },
              handleMouseMove: function (x, y) {
                if (!this.isTouching) return;
                var slideX = x - this.mouseDownX;
                this.tempoffset = this.offset + slideX;
                if (this.tempoffset > ((this.skinPerWidth + this.skinGap) * 0.5 + 46) * this.scale) {
                  this.tempoffset = ((this.skinPerWidth + this.skinGap) * 0.5 + 46) * this.scale;
                } else if ((this.skinTotalWidth - 372 * this.scale) < -this.tempoffset) {
                  this.tempoffset = -(this.skinTotalWidth - 372 * this.scale);
                }
                this.content.style.left = Math.round(this.tempoffset) + "px";
                var current = (this.tempoffset - 98 * this.scale) / ((this.skinPerWidth + this.skinGap) * this.scale);
                this.viewCurrentIndex = -Math.round(current);
                for (var i = 0; i < this.skinViews.length; i++) {
                  var zin = Math.max(10, 15 - Math.abs(i + Math.round(current)));
                  this.skinViews[i].style.transform = 'scale(' + Math.max(0.3, 1 - 0.4 * Math.abs(i + current)) + ')';
                  this.skinViews[i].style.zIndex = zin;
                  this.skinViews[i].style.opacity = Math.round(Math.min(1, 1.7 - Math.abs(i + current)));
                }
                return true;
              },
              handleMouseUp: function (x, y) {
                if (this.isTouching) {
                  this.isTouching = false;
                  this.tempoffset = (98 - this.viewCurrentIndex * (this.skinPerWidth + this.skinGap)) * this.scale;
                  var current = (this.tempoffset - 98 * this.scale) / ((this.skinPerWidth + this.skinGap) * this.scale);
                  for (var i = 0; i < this.skinViews.length; i++) {
                    var zin = Math.max(10, 15 - Math.abs(i + Math.round(current)));
                    this.skinViews[i].style.transform = 'scale(' + Math.max(0.3, 1 - 0.4 * Math.abs(i + current)) + ')';
                    this.skinViews[i].style.zIndex = zin;
                    this.skinViews[i].style.opacity = Math.round(Math.min(1, 1.7 - Math.abs(i + current)));
                  }

                  this.cancelClick = Math.abs(this.offset - this.tempoffset) > 50;
                  this.content.style.left = Math.round(this.tempoffset) + "px";
                } else {
                  this.cancelClick = false;
                }
                this.offset = this.tempoffset;
                this.refresh();
                this.previousX = this.mouseDownX;
                this.previousY = this.mouseDownY;
                delete this.mouseDownX;
                delete this.mouseDownY;
              }
            };
            this.inited = true;
          }
        },
        config: {
          pageView: ui.create.div('.qh-page-config', view),
          refresh: function (name, state) {
            subView.hp.hide();
            subView.mp.hide();
            subView.avatar.show();
            if (!this.inited) this.init(name, state);
            //game.qhly_syncChangeSkinButton(name, game.qhly_getSkin(name), state);
          },
          init: function (name, state) {
            this.innerConfig = ui.create.div('.qh-page-config-text', this.pageView);
            ui.qhly_fixTextSize(this.innerConfig);
            var that = this;
            var content = "";
            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('favouriteImage', 'extension/千幻聆音/assets/image/newui_fav.png') + "' style='width:50px;margin-bottom:-4px;'/>收藏设置</h2>";
            content += "<p>可以选择收藏此武将。进行自由选将操作时，可以更快找到此武将。</p>";
            content += "<p><span style='display:inline-block;height:30px;'><img id='qhconfig_checkbox_fav'/><span id='qhconfig_checkbox_text_fav' style='display:inline-block;position:relative;bottom:25%;'>收藏" + get.translation(name) + "</span></span></p>";

            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('forbidImage', 'extension/千幻聆音/assets/image/newui_forbid.png') + "' style='width:50px;margin-bottom:-4px;'/>禁用设置</h2>";
            content += "<p>可以选择在某模式下禁用或启用该武将。该设置将在重启游戏后生效。</p>"
            content += "<p><span style='display:inline-block;height:30px;'><img id='qhconfig_checkbox_banned_mode_all'/><span id='qhconfig_checkbox_text_all' style='display:inline-block;position:relative;bottom:25%;'>所有模式禁用</span></span></p>";
            for (var mode in lib.mode) {
              if (mode != 'connect') {
                var translatemode = get.translation(mode);
                if (mode == 'tafang') translatemode = '塔防';
                else if (mode == 'chess') translatemode = '战棋';
                content += "<p><span style='display:inline-block;height:30px;'><img id='qhconfig_checkbox_banned_mode_" + mode + "'/><span id='qhconfig_checkbox_text_" + mode + "' style='display:inline-block;position:relative;bottom:25%;'>" + translatemode + "模式禁用</span></span></p>";
              }
            }
            content += "<p><span style='display:inline-block;height:30px;'><img id='qhconfig_checkbox_banned_ai'/><span id='qhconfig_checkbox_text_ai' style='display:inline-block;position:relative;bottom:25%;'>仅自由选将可选</span></span></p>";

            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('rankImage', 'extension/千幻聆音/assets/image/newui_rank_icon.png') + "' style='width:50px;margin-bottom:-4px;'/>等阶设置</h2>";
            content += "<p>可以设置" + get.translation(name) + "的等阶，重启后生效。</p>";
            content += "<p><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_rank_select'></select></p>";

            if (lib.config.qhly_enableCharacterMusic) {
              content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('musicImage', 'extension/千幻聆音/assets/image/newui_music_icon.png') + "' style='width:50px;margin-bottom:-4px;'/>音乐设置</h2>";
              content += "<p>可以设置" + get.translation(name) + "的专属背景音乐，在游戏开始时将自动切换。</p>";
              content += "<p><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_music_select'></select></p>";
            }
            var extraConfigs = [];
            if (state.pkg.characterConfigExtra) {
              var characterConfigExtra = state.pkg.characterConfigExtra(name);
              if (characterConfigExtra) {
                for (var extc of characterConfigExtra) {
                  var extobj = game.qhly_parseConfig(extc);
                  content += extobj.content;
                  extraConfigs.push(extobj);
                }
              }
            }
            content += "<br><br><br><br><br><br>";
            this.innerConfig.innerHTML = content;
            for (var extraConfig of extraConfigs) {
              if (extraConfig.onfinish) {
                extraConfig.onfinish(this.innerConfig);
              }
            }
            var bindFunc = function (checkbox, text) {
              if (!text) return;
              ui.qhly_addListenFunc(text);
              text.listen(function () {
                game.qhly_playQhlyAudio('qhly_voc_check', null, true);
                checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
              });
            };
            var checkboxFav = document.getElementById('qhconfig_checkbox_fav');
            ui.qhly_initCheckBox(checkboxFav, lib.config.favouriteCharacter && lib.config.favouriteCharacter.includes(name));
            bindFunc(checkboxFav, document.getElementById('qhconfig_checkbox_text_fav'));
            checkboxFav.qhly_onchecked = function (check) {
              if (!check) {
                if (lib.config.favouriteCharacter && lib.config.favouriteCharacter.includes(name)) {
                  lib.config.favouriteCharacter.remove(name);
                }
              } else {
                if (!lib.config.favouriteCharacter) {
                  lib.config.favouriteCharacter = [name];
                } else {
                  lib.config.favouriteCharacter.add(name);
                }
              }
              game.saveConfig('favouriteCharacter', lib.config.favouriteCharacter);
            };
            var checkboxAll = document.getElementById('qhconfig_checkbox_banned_mode_all');
            var allForbid = true;
            for (var mode in lib.mode) {
              if (mode != 'connect') {
                if (lib.config[mode + '_banned'] && lib.config[mode + '_banned'].includes(mode)) {
                  continue;
                }
                allForbid = false;
                break;
              }
            }

            ui.qhly_initCheckBox(checkboxAll, allForbid);
            bindFunc(checkboxAll, document.getElementById('qhconfig_checkbox_text_all'));
            checkboxAll.qhly_onchecked = function (check) {
              if (check) {
                for (var mode in lib.mode) {
                  if (mode == 'connect') continue;
                  if (that['banned_checkbox_mode_' + mode]) {
                    that['banned_checkbox_mode_' + mode].qhly_setChecked(true, true);
                  }
                }
              } else {
                for (var mode in lib.mode) {
                  if (mode == 'connect') continue;
                  if (that['banned_checkbox_mode_' + mode]) {
                    that['banned_checkbox_mode_' + mode].qhly_setChecked(false, true);
                  }
                }
              }
            };
            this.banned_checkbox_mode_all = checkboxAll;
            var checkboxBanai = document.getElementById('qhconfig_checkbox_banned_ai');

            ui.qhly_initCheckBox(checkboxBanai, game.qhly_isForbidAI(name));

            bindFunc(checkboxBanai, document.getElementById('qhconfig_checkbox_text_ai'));
            checkboxBanai.qhly_onchecked = function (check) {
              if (check) {
                game.qhly_setForbidAI(name, true);
              } else {
                game.qhly_setForbidAI(name, false);
              }
            };
            for (var mode in lib.mode) {
              if (mode != 'connect') {
                var checkbox = document.getElementById('qhconfig_checkbox_banned_mode_' + mode);
                this['banned_checkbox_mode_' + mode] = checkbox;
                if (checkbox) {
                  ui.qhly_initCheckBox(checkbox, lib.config[mode + '_banned'] && lib.config[mode + '_banned'].includes(name));
                  bindFunc(checkbox, document.getElementById('qhconfig_checkbox_text_' + mode));
                  (function (mode) {
                    checkbox.qhly_onchecked = function (checked) {
                      if (!checked) {
                        that.banned_checkbox_mode_all.qhly_setChecked(false, true);
                        if (lib.config[mode + '_banned'] && lib.config[mode + '_banned'].includes(name)) {
                          lib.config[mode + '_banned'].remove(name);
                        }
                      } else {
                        if (lib.config[mode + '_banned']) {
                          lib.config[mode + '_banned'].add(name);
                        } else {
                          lib.config[mode + '_banned'] = [name];
                        }
                      }
                      game.saveConfig(mode + '_banned', lib.config[mode + '_banned']);
                    };
                  })(mode);
                }
              }
            }
            lib.setScroll(this.innerConfig);
            game.qhly_changeViewPageSkin('config', this.pageView);
            var rankSelect = document.getElementById('qhconfig_rank_select');
            var rankList = ['默认', '普通', '精品', '稀有', '史诗', '传说'];
            var rankToEng = {
              '默认': "default",
              '普通': 'junk',
              '史诗': "epic",
              '传说': "legend",
              '稀有': 'rare',
              '精品': "common",
            };
            var rankToIcon = {
              '默认': "",
              '精品': 'A+',
              '史诗': "SS",
              '传说': "SSS",
              '稀有': 'S',
              '普通': "A",
            };
            var rank = null;
            if (lib.config.qhly_rarity && lib.config.qhly_rarity[name]) {
              rank = lib.config.qhly_rarity[name];
            }
            for (var r of rankList) {
              var opt = document.createElement('option');
              opt.innerHTML = r + rankToIcon[r];
              opt.setAttribute('rank', rankToEng[r]);
              if (!rank && r == '默认') {
                opt.selected = 'selected';
              } else if (rankToEng[r] == rank) {
                opt.selected = 'selected';
              }
              rankSelect.appendChild(opt);
            }
            rankSelect.onchange = function (e) {
              var event = e ? e : window.event;
              var target = null;
              if (event.target) {
                target = event.target;
                var opt = target[target.selectedIndex];
                if (opt) {
                  var rank = opt.getAttribute('rank');
                  if (!lib.config.qhly_rarity) {
                    lib.config.qhly_rarity = {};
                  }
                  if (rank == 'default') {
                    if (lib.config.qhly_rarity[name]) {
                      delete lib.config.qhly_rarity[name];
                    }
                  } else {
                    lib.config.qhly_rarity[name] = rank;
                  }
                  game.saveConfig('qhly_rarity', lib.config.qhly_rarity);
                }
              }
              refreshRank();
            };
            if (lib.config.qhly_enableCharacterMusic) {
              var select = document.getElementById('qhconfig_music_select');
              var currentMusic = game.qhly_getCharacterMusic(name);
              var opt = document.createElement('option');
              opt.innerHTML = "无";
              opt.setAttribute('musicpath', '');
              if (!currentMusic) {
                opt.selected = 'selected';
              }
              select.appendChild(opt);
              for (var p in lib.qhlyMusic) {
                var opt = document.createElement('option');
                opt.innerHTML = lib.qhlyMusic[p].name;
                opt.setAttribute('musicpath', p);
                if (currentMusic == p) {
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
                    var path = opt.getAttribute('musicpath');
                    if (path) {
                      lib.config.qhly_characterMusic[name] = path;
                    } else {
                      delete lib.config.qhly_characterMusic[name];
                    }
                    game.saveConfig('qhly_characterMusic', lib.config.qhly_characterMusic);
                    game.qhly_switchBgm();
                  }
                }
              };
            }
            this.inited = true;
          }
        }
      };
      //subView.pageButton[page].setBackgroundImage(get.qhly_getIf(currentViewSkin.buttonPressedImage, 'extension/千幻聆音/newui_button_selected.png'));
      view.appendChild(subView.mp);
      var state = {
        name: name,
        currentPage: page,
        skinScrollIndex: 0,
        pkg: game.qhly_foundPackage(name),
        intro: get.character(name),
        mainView: subView,
      };
      subView.menuCover.listen(function (current) {
        if (state.extraMenu) {
          state.extraMenu.delete();
          delete state.extraMenu;
        }
        view.removeChild(subView.menuCover);
      });
      refreshRank = function () {
        if (subView.rank) {
          if (lib.config.qhly_showrarity) {
            subView.rank.show();
            var rarity = game.getRarity(state.name);
            if (rarity) {
              subView.rank.setBackgroundImage('extension/千幻聆音/assets/theme/decade/rarity_' + game.getRarity(name) + '.png');
            }
          } else {
            subView.rank.hide();
          }
        }
        subView.avatarImage.setAttribute('data-border-level', game.qhly_getDengJie(state.name));
      };
      var showPage = function (pagename) {
        var tpage = subView.page[pagename];
        subView.currentPage = pagename;
        state.currentPage = pagename;
        if (tpage) {
          tpage.refresh(name, state);
        }
        //state.useLihuiLayout(state.useLihui());
        for (var p in subView.page) {
          if (p == pagename) {
            subView.page[p].pageView.show();
          } else {
            subView.page[p].pageView.hide();
          }
        }
        for (var k in subView.pageButton) {
          if (k == pagename) {
            subView.pageButton[k].classList.add('sel');
          } else {
            subView.pageButton[k].classList.remove('sel');
          }
        }
      };
      state.useLihui = function () {
        return false;
      };
      for (var k in subView.pageButton) {
        (function (m) {
          subView.pageButton[m].listen(function () {
            if (subView.currentPage != m) {
              document.getElementsByClassName('qh-otherinfoarrow')[0].classList.remove('sel');
              showPage(m);
              if (state.extraMenu) {
                state.extraMenu.delete();
                delete state.extraMenu;
              }
              game.qhly_playQhlyAudio('qhly_voc_dec_press', null, true);
            } else if (m == 'introduce') {
              if (state.extraMenu) {
                state.extraMenu.delete();
                document.getElementsByClassName('qh-otherinfoarrow')[0].classList.remove('sel');
                delete state.extraMenu;
              } else {
                document.getElementsByClassName('qh-otherinfoarrow')[0].classList.add('sel');
                var extra = game.qhly_getIntroduceExtraPage(name, state.pkg);
                if (extra) {
                  game.qhly_playQhlyAudio('qhly_voc_click2', null, true);
                  var arr = [{
                    name: '简介',
                    onchange: function () {
                      document.getElementsByClassName('qh-otherinfoarrow')[0].classList.remove('sel');
                      state.introduceExtraPage = "简介";
                      subView.page.introduce.refresh(name, state);
                      if (state.extraMenu) {
                        state.extraMenu.delete();
                        delete state.extraMenu;
                        view.removeChild(subView.menuCover);
                      }
                    }
                  }];
                  for (var obj of extra) {
                    (function (obj) {
                      arr.push({
                        name: obj.name,
                        onchange: function () {
                          document.getElementsByClassName('qh-otherinfoarrow')[0].classList.remove('sel');
                          state.introduceExtraPage = obj.name;
                          if (obj.qh_func) {
                            state.introduceExtraFunc = game[obj.qh_func];
                          } else {
                            state.introduceExtraFunc = obj.func;
                          }
                          subView.page.introduce.refresh(name, state);
                          if (state.extraMenu) {
                            state.extraMenu.delete();
                            delete state.extraMenu;
                            view.removeChild(subView.menuCover);
                          }
                        }
                      });
                    })(obj);
                  }
                  state.extraMenu = game.qhly_createBelowMenu(arr, view);
                  view.appendChild(subView.menuCover);
                }
              }
            }
          });
        })(k);
      }
      var refreshView = function (state, subView) {
        if (state.pkg.isLutou || lib.config.qhly_lutou) {
          subView.avatarImage.classList.remove('qh-image-standard');
          subView.avatarImage.classList.add('qh-image-lutou');

        } else {
          subView.avatarImage.classList.remove('qh-image-lutou');
          subView.avatarImage.classList.add('qh-image-standard');

        }
        // if (lib.qhly_skinChange[name]) {
        //     if (_status.qhly_replaceSkin[name][game.qhly_getSkin(name)]) window.qhly_audio_redirect[name + '-' + game.qhly_earse_ext(game.qhly_getSkin(name))] = _status.qhly_replaceSkin[name][game.qhly_getSkin(name)];
        //     game.qhly_setCurrentSkin(name, game.qhly_getSkin(name));
        // }
        game.qhly_checkPlayerImageAudio(name, game.qhly_getSkin(name));
        game.qhly_setOriginSkin(name, game.qhly_getSkin(name), state.mainView.avatarImage, state, game.qhly_getPlayerStatus(state.mainView.avatarImage, null, state.name) == 2);
        if (game.qhly_getSkin(name)) {
          var str = game.qhly_getSkin(name).substring(0, game.qhly_getSkin(name).length - 4);
          if (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name][str]) {
            game.qhly_changeDynamicSkin(subView.avatarImage, str, name);
            if (subView.avatarImage.dynamic && subView.avatarImage.dynamic.primary) _status.currentTexiao = subView.avatarImage.dynamic.primary.name;
          }
        } else if (window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[name]) {
          var dyList = Object.keys(decadeUI.dynamicSkin[name]);
          if (dyList && dyList.includes('经典形象') && (!lib.config.qhly_skinset.djtoggle[name] || lib.config.qhly_skinset.djtoggle[name] && !lib.config.qhly_skinset.djtoggle[name]['经典形象']))
            game.qhly_changeDynamicSkin(subView.avatarImage, '经典形象', name);
        }
        // }
        state.onChangeSkin = function () {
          if (!subView.characterTitle) return;
          var ctitle;
          if (state.pkg && state.pkg.characterTitle) {
            ctitle = state.pkg.characterTitle(name);
            if (ctitle && ctitle[0] === '#' && ctitle.length >= 2) {
              switch (ctitle[1]) {
                case 'r':
                  subView.characterTitle.style.color = 'red';
                  break;
                case 'g':
                  subView.characterTitle.style.color = 'green';
                  break;
                case 'p':
                  subView.characterTitle.style.color = 'legend';
                  break;
                case 'b':
                  subView.characterTitle.style.color = 'blue';
                  break;
              }
              ctitle = ctitle.slice(2);
            }
          } else if (subView.characterTitle && lib.characterTitle[name]) {
            ctitle = lib.characterTitle[name];
            if (ctitle && ctitle[0] === '#' && ctitle.length >= 2) {
              switch (ctitle[1]) {
                case 'r':
                  subView.characterTitle.style.color = 'red';
                  break;
                case 'g':
                  subView.characterTitle.style.color = 'green';
                  break;
                case 'p':
                  subView.characterTitle.style.color = 'legend';
                  break;
                case 'b':
                  subView.characterTitle.style.color = 'blue';
                  break;
              }
              ctitle = ctitle.slice(2);
            }
          }
          subView.characterTitle.innerHTML = get.qhly_verticalStr(lib.qhly_filterPlainText(ctitle));
        };
        state.onChangeSkin();
        refreshRank();
        var pattern = lib.config.qhly_name_pattern;
        if(!pattern)pattern = "full";
        let getTranslation = (name)=>{
          if(!get.slimNameHorizontal && pattern!='raw'){
            if(!lib.config.qhly_metioned_slimName){
              let r = prompt("你的无名杀版本暂不支持前缀文字显示，已经为你显示为原本的get.translation方式。点击“确认”不再提示此消息。");
              if(r){
                game.saveConfig('qhly_metioned_slimName',true);
              }
            }
            return get.translation(name);              
          }else{
            switch(pattern){
              case "full":
                return get.slimNameHorizontal(name);
              case "full_pure":
                return lib.qhly_filterPlainText(get.slimNameHorizontal(name));
              case "raw":
                return get.rawName(name);
            }
          }
        };
        var chname;
        if (state.pkg.characterNameTranslate) {
          chname = state.pkg.characterNameTranslate(state.name);
        } else {
          chname = getTranslation(state.name);
          if (!chname) {
            if (state.name.indexOf("gz_") == 0) {
              chname = getTranslation(state.name.silce(3));
            }
          }
          if (!chname) {
            chname = "未命名武将";
          }
        }
        if (game.qhly_getIntroduceExtraPage(name, state.pkg)) {
          subView.pageButton.introduce.downButton.show();
        } else {
          subView.pageButton.introduce.downButton.hide();
        }
        subView.nameTitle.innerHTML = chname;
        var vname = get.qhly_verticalStr(lib.qhly_filterPlainText(chname));
        subView.name.innerHTML = vname;
        if (chname.length == 5) {
          subView.name.style.fontSize = '2.6em';
        } else if (chname.length >= 6) {
          subView.name.style.fontSize = '2.4em';
        } else {
          subView.name.style.fontSize = '2.8em';
        }
        var hp = state.intro[2];
        if (typeof hp == 'number' && !isFinite(hp)) {
          hp = '∞';
        }
        if (!get.infoHujia(hp)) {
          subView.hpText.innerHTML = hp + '';
        } else {
          var str = '';
          if (get.infoHp(hp) != get.infoMaxHp(hp)) {
            str = get.infoHp(hp) + '/' + get.infoMaxHp(hp);
          } else {
            str = get.infoMaxHp(hp) + '';
          }
          str += "&nbsp;&nbsp;&nbsp;<img style='height:20px;width:20px;' src='" + lib.qhly_path + "assets/theme/decade/shield.png'/>";
          if (get.infoHujia(hp) > 1) {
            str += ("x" + get.infoHujia(hp));
          }
          subView.hpText.innerHTML = str;
          subView.hpText.style.left = "calc(29%)";
          subView.hpText.style.width = "calc(90%)";
        }
        var mp = get.qhly_getMp(state.name, state.pkg);
        if (mp === null || mp === undefined) {
          subView.mp.show();
        } else {
          subView.mp.show();
          subView.mpText.innerHTML = mp + "";
        }
        var mp = get.qhly_getMp(state.name, state.pkg);
        if (mp === null || mp === undefined) {
          subView.mp.setAttribute('data-visiable', false);
          subView.mp.show();
        } else {
          subView.mp.setAttribute('data-visiable', true);
          subView.mp.show();
          subView.mpText.innerHTML = mp + "";
        }

      };
      refreshView(state, subView);
      game.qhly_changeViewSkin(subView);
      showPage('skin');
      showPage(page);
      game.qhly_syncChangeSkinButton(name, game.qhly_getSkin(name), state);
      game.qhly_setOriginSkin(name, game.qhly_getSkin(name), state.mainView.avatarImage, state, game.qhly_getPlayerStatus(state.mainView.avatarImage, null, state.name) == 2);
    }
}
