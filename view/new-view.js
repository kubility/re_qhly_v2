/**
 * new-view.js —— 视图渲染器（整块搬家，逻辑零修改）
 *
 * 重构说明：原 content.js 的巨型视图函数逐字搬入本文件，仅把 2 个闭包自由变量
 * 改为 deps 注入：QHLY_DEBUGMODE（原 635 行闭包 var=true）、qhly_stopdynamic
 * （player/lifecycle 局部函数，原裸名引用）。函数体其余部分一个字节未改。
 * 采用与 skin/data.js 相同的注册模式，game.qhly_xxx 挂载时机不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerNewView(deps) {
    game.qhly_initNewView = function (name, view, page, cplayer) {
      var currentViewSkin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
      var subView = {};
      if (!page) {
        page = 'introduce';
      }
      var refreshRank = function () { };
      subView.avatar = ui.create.div('.qh-avatar', view);
      subView.pageButton = {
        introduce: ui.create.div('.qh-button1', view),
        skill: ui.create.div('.qh-button2', view),
        skin: ui.create.div('.qh-button3', view),
        config: ui.create.div('.qh-button4', view),
      };
      subView.menuCover = ui.create.div();
      subView.menuCover.style.width = "100%";
      subView.menuCover.style.height = "100%";
      subView.menuCover.style.zIndex = 38;
      if (false) {
        subView.avatarImage = ui.create.div('.qh-image-standard', subView.avatar);
        subView.rank = ui.create.div('.qh-avatar-rank', subView.avatar);
        subView.avatarImage.classList.add('qh-must-replace');
        subView.avatarImage.classList.add('avatar');
        subView.avatarLabel = ui.create.div('.qh-avatar-label', view);
        subView.group = ui.create.div('.qh-avatar-label-group', subView.avatarLabel);
        if (lib.config.qhly_shilizihao) {
          subView.group.style.fontSize = lib.config.qhly_shilizihao + "px";
        }
        subView.doublegroup = ui.create.div('.qh-avatar-label-group-double', subView.avatarLabel);
        subView.doublegroupA = ui.create.div('.qh-avatar-label-group-double-a', subView.doublegroup);
        subView.doublegroupB = ui.create.div('.qh-avatar-label-group-double-b', subView.doublegroup);
        if (lib.config.qhly_shilizihao) {
          subView.doublegroupA.style.fontSize = parseInt(lib.config.qhly_shilizihao) * 0.4 + "px";
          subView.doublegroupB.style.fontSize = parseInt(lib.config.qhly_shilizihao) * 0.4 + "px";
        }
        subView.doublegroup.hide();
        subView.name = ui.create.div('.qh-avatar-label-name', subView.avatarLabel);
        subView.characterTitle = ui.create.div('.qh-avatar-label-title', subView.avatarLabel);
        subView.hp = ui.create.div('.qh-hp', view);
        subView.mp = ui.create.div('.qh-mp');
            //增加
        subView.mp.show();
        subView.pageButton.introduce.innerHTML = "简介";
        subView.pageButton.introduce.downButton = ui.create.div('.qh-otherinfoarrow', subView.pageButton.introduce);
        subView.pageButton.skill.innerHTML = "技能";
        subView.pageButton.skin.innerHTML = "皮肤";
        subView.pageButton.config.innerHTML = "选项";
        subView.cover = ui.create.div('.qh-window-cover', view);
        if (lib.config.qhly_hideShuimoCover) {
          subView.cover.setBackgroundImage('extension/千幻聆音/assets/theme/shuimo/newui_shuimo_bg3.png');
        } else {
          subView.cover.setBackgroundImage('extension/千幻聆音/assets/theme/shuimo/newui_shuimo_bg2.png');
        }
        subView.board = ui.create.div('.qh-window-backboard', view);
        var lineHeight = (lib.config.qhly_hanggaoxiufu2 ? lib.config.qhly_hanggaoxiufu2 : '250') + '%';
        subView.pageButton.introduce.style.lineHeight = lineHeight;
        subView.pageButton.skill.style.lineHeight = lineHeight;
        subView.pageButton.skin.style.lineHeight = lineHeight;
        subView.pageButton.config.style.lineHeight = lineHeight;
      } else if (false) {
        subView.avatarImage = ui.create.div('.qh-image-standard', subView.avatar);
        subView.rank = ui.create.div('.qh-avatar-rank', subView.avatar);
        subView.avatarImage.classList.add('qh-must-replace');
        subView.avatarImage.classList.add('avatar');
        subView.avatarLabel = ui.create.div('.qh-avatar-label', view);
        subView.group = ui.create.div('.qh-avatar-label-group', subView.avatarLabel);
        if (lib.config.qhly_lolshilizihao) {
          subView.group.style.fontSize = lib.config.qhly_lolshilizihao + "px";
        }
        subView.doublegroup = ui.create.div('.qh-avatar-label-group-double', subView.avatarLabel);
        subView.doublegroupA = ui.create.div('.qh-avatar-label-group-double-a', subView.doublegroup);
        subView.doublegroupB = ui.create.div('.qh-avatar-label-group-double-b', subView.doublegroup);
        if (lib.config.qhly_lolshilizihao) {
          subView.doublegroupA.style.fontSize = parseInt(lib.config.qhly_lolshilizihao) * 0.4 + "px";
          subView.doublegroupB.style.fontSize = parseInt(lib.config.qhly_lolshilizihao) * 0.4 + "px";
        }
        subView.doublegroup.hide();
        subView.name = ui.create.div('.qh-avatar-label-name', subView.avatarLabel);
        subView.characterTitle = ui.create.div('.qh-avatar-label-title', subView.avatarLabel);
        subView.hp = ui.create.div('.qh-hp', view);
        subView.mp = ui.create.div('.qh-mp');
        subView.mp.show();
        subView.pageButton.introduce.innerHTML = "简介";
        subView.pageButton.introduce.downButton = ui.create.div('.qh-otherinfoarrow', subView.pageButton.introduce);
        subView.pageButton.skill.innerHTML = "技能";
        subView.pageButton.skin.innerHTML = "皮肤";
        subView.pageButton.config.innerHTML = "选项";
        subView.cover = ui.create.div('.qh-window-cover', view);
        subView.board = ui.create.div('.qh-window-backboard', view);
      }
      else {
        subView.avatarImage = ui.create.div('.qh-image-standard', subView.avatar);
        subView.avatarImage.classList.add('qh-must-replace');
        subView.avatarImage.classList.add('avatar');
        subView.avatarLabel = ui.create.div('.qh-avatar-label', subView.avatar);
        subView.group = ui.create.div('.qh-avatar-label-group', subView.avatarLabel);
        subView.rank = ui.create.div('.qh-avatar-label-rank', subView.avatarLabel);
        subView.name = ui.create.div('.qh-avatar-label-name', subView.avatarLabel);
        subView.hp = ui.create.div('.qh-hp', view);
        subView.hpText = ui.create.div('.qh-hptext', subView.hp);
        subView.mp = ui.create.div('.qh-mp');
        subView.mpText = ui.create.div('.qh-mptext', subView.mp);
        subView.mp.show();
        subView.dragontail = ui.create.div('.qh-avatar-dragontail', subView.avatar);
        subView.dragontail.hide();
        subView.dragonhead = ui.create.div('.qh-avatar-dragonhead', subView.avatar);
        subView.dragonhead.hide();
        subView.pageButton.introduce.innerHTML = "简 介";
        subView.pageButton.introduce.downButton = ui.create.div('.qh-otherinfoarrow', subView.pageButton.introduce);
        subView.pageButton.skill.innerHTML = "技 能";
        subView.pageButton.skin.innerHTML = "皮 肤";
        subView.pageButton.config.innerHTML = "选 项";
      }
      subView.page = {
        introduce: {
          pageView: ui.create.div('.qh-page-introduce', view),
          refresh: function (name, state) {
            if (!this.inited) this.init(name, state);
            var that = this;
            this.text.refresh = function(){
              that.refresh(name,state);
            };
            if (!state.introduceExtraPage || state.introduceExtraPage == '简介') {
              var intro = get.qhly_getIntroduce(name, state.pkg);
              this.text.innerHTML = "<br>" + intro + "<br><br><br><br><br><br><br>";
              if (currentViewSkin.buttonTextSpace === false) {
                subView.pageButton.introduce.innerHTML = "简介";
              } else {
                subView.pageButton.introduce.innerHTML = "简 介";
              }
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
                      ret = "<br>" + fc + "<br><br><br><br><br><br><br>";
                    } else {
                      if (fc.content) {
                        ret = "<br>" + fc.content + "<br><br><br><br><br><br><br>";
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
              if (currentViewSkin.buttonTextSpace !== false && btname.length == 2) {
                btname = btname.charAt(0) + ' ' + btname.charAt(1);
              }
              subView.pageButton.introduce.innerHTML = btname;
              subView.pageButton.introduce.appendChild(subView.pageButton.introduce.downButton);
            }
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-introduce-text', this.pageView);
            lib.setScroll(this.text);
            ui.qhly_fixTextSize(this.text);
            game.qhly_changeViewPageSkin('introduce', this.pageView);
            this.inited = true;
          }
        },
        skill: {
          pageView: ui.create.div('.qh-page-skill', view),
          refresh: function (name, state) {
            if (!this.inited) this.init(name, state);
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-skill-text', this.pageView);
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
            var content = "<br>";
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
            if (false) {
              content += "<table border='2' frame='void' rules='none'>";
              for (var skill of viewSkill) {
                if (!lib.translate[skill + "_info"]) continue;
                var detail = get.translation(skill + "_info");
                if (detail) {
                  var cskill = get.translation(skill);
                  content += "<tr>";
                  content += "<td style='text-align:center;";
                  if (cplayer && lib.config.qhly_skillingame) {
                    if (!cplayer.hasSkill(skill)) {
                      content += 'opacity:0.5;'
                    }
                  }
                  content += "vertical-align:top;width:100px;height:100px;background-repeat:no-repeat;background-position:top left;background-size:100px 100px;background-image:url(" + lib.qhly_path + get.qhly_getIf(currentViewSkin.skillNameImage, "theme/shuimo/newui_shuimo_skillname.png")+");";
                  content += "color:";
                  if (derivation.includes(skill)) {
                    content += get.qhly_getIf(currentViewSkin.skillPageDerivationSkillColor, "#2a49ac") + ";";
                  } else if (tempSkill.includes(skill)) {
                    content += get.qhly_getIf(currentViewSkin.skillPageTempSkillColor, "#339933") + ";";
                  } else {
                    content += get.qhly_getIf(currentViewSkin.skillPageSkillNameColor, "#b12626") + ";";
                  }
                  if (cskill.length <= 2) {
                    content += 'font-size:30px;';
                    content += 'line-height:' + (lib.config.qhly_hanggaoxiufu ? lib.config.qhly_hanggaoxiufu : '250') + '%;';
                  } else if (cskill.length <= 3) {
                    content += 'font-size:26px;';
                    content += 'line-height:320%;'
                  } else if (cskill.length <= 4) {
                    content += 'font-size:22px;';
                    content += 'line-height:370%;'
                  } else {
                    content += 'font-size:18px;';
                    content += 'line-height:450%;'
                  }
                  content += 'font-family:qh_songhei;';
                  content += "'>";
                  content += cskill;
                  content += "</td>";
                  content += "<td style='vertical-align:top;";
                  if (cplayer && lib.config.qhly_skillingame) {
                    if (!cplayer.hasSkill(skill)) {
                      content += 'opacity:0.5;'
                    }
                  }
                  content += "'>";
                  content += "<img style='width:135px;height:51px;' id='qhly_skillv_" + skill + "'/><br><span ";
                  var dynamicTranslate = null;
                  if (cplayer && lib.config.qhly_skillingame) {
                    var dtrans = lib.dynamicTranslate[skill];
                    if (dtrans) {
                      dtrans = dtrans(cplayer, skill);
                    }
                    if (dtrans && lib.qhly_filterPlainText(dtrans) != lib.qhly_filterPlainText(detail)) {
                      dynamicTranslate = dtrans;
                      content += "style='opacity:0.5;text-decoration:line-through;'"
                    } else {
                      if (dtrans && dtrans.length) {
                        detail = dtrans;
                      }
                    }
                  }
                  content += '>';
                  content += lib.qhly_keyMark(detail);
                  content += "</span>";
                  if (dynamicTranslate) {
                    content += "<br><br><span style='color:orange;'>";
                    content += dynamicTranslate;
                    content += "</span>";
                  }
                  content += "<br>";
                  var info = get.info(skill);
                  if (info && (info.frequent || info.subfrequent)) {
                    content += "<br>&nbsp;&nbsp;<img style='vertical-align:middle;' id='qhly_autoskill_" + skill + "'/><b id='qhly_autoskill_text_" + skill + "'>自动发动</b>"
                  }
                  content += "<br>"
                  content += "</td>";
                  content += "</tr>";
                }
              }
              content += "</table>";
            } else {
              for (var skill of viewSkill) {
                if (!lib.translate[skill + "_info"]) continue;
                var detail = get.translation(skill + "_info");
                if (detail) {
                  var skilltitle = get.translation(skill);
                  if (!false) {
                    skilltitle = "【" + skilltitle + "】";
                  } else {
                    var str = "<span style='";
                    str += 'display:flex;justify-content:center;align-items: center;';
                    str += "background-image:url(";
                    str += lib.qhly_path + "assets/theme/lolbig/newui_lol_skill_button.png";
                    str += ");";
                    str += 'font-size:15px;';
                    str += 'width:94px;height:24px;text-align:center;'
                    str += 'background-size:100% 100%;';
                    str += "background-repeat:no-repeat;";
                    str += "background-position:center;";
                    str += "' id='qhly_skillv_" + skill + "'";
                    str += ">";
                    str += skilltitle;
                    str += "</span>";
                    skilltitle = str;
                  }
                  content += "<h3";
                  if (derivation.includes(skill)) {
                    content += " style='color:" + get.qhly_getIf(currentViewSkin.skillPageDerivationSkillColor, "#b12626") + ";";
                  } else if (tempSkill.includes(skill)) {
                    content += " style='color:" + get.qhly_getIf(currentViewSkin.skillPageDerivationSkillColor, "#339933") + ";";
                  } else {
                    content += " style='color:" + get.qhly_getIf(currentViewSkin.skillPageSkillNameColor, "#2a49ac") + ";";
                  }
                  if (cplayer && lib.config.qhly_skillingame) {
                    if (!cplayer.hasSkill(skill)) {
                      content += "opacity:0.5;"
                    }
                  }
                  content += "'>";
                  content += skilltitle;
                  if (!false) {
                    content += "<img style='vertical-align:middle;width:35px;' id='qhly_skillv_" + skill + "'/>";
                  }
                  content += "</h3>";
                  content += "<p";
                  content += ">";
                  content += "<span style='";
                  var dynamicTranslate = null;
                  if (cplayer && lib.config.qhly_skillingame) {
                    var dtrans = lib.dynamicTranslate[skill];
                    if (dtrans) {
                      dtrans = dtrans(cplayer, skill);
                    }
                    if (dtrans && lib.qhly_filterPlainText(dtrans) != lib.qhly_filterPlainText(detail)) {
                      dynamicTranslate = dtrans;
                      content += "opacity:0.5;text-decoration:line-through;"
                    } else {
                      if (dtrans && dtrans.length) {
                        detail = dtrans;
                      }
                    }
                    if (!cplayer.hasSkill(skill)) {
                      content += "opacity:0.5;"
                    }
                  }
                  content += "'>";
                  content += lib.qhly_keyMark(detail);
                  content += "</span>";
                  if (dynamicTranslate) {
                    content += "<br><br><span style='color:orange;'>";
                    content += dynamicTranslate;
                    content += "</span>";
                  }
                  var info = get.info(skill);
                  if (info && (info.frequent || info.subfrequent)) {
                    content += "<br>&nbsp;&nbsp;<img style='vertical-align:middle;' id='qhly_autoskill_" + skill + "'/><b id='qhly_autoskill_text_" + skill + "'>自动发动</b>"
                  }
                  content += "</p>";
                }
              }
            }
            content += "<br><br><br><br><br><br>";
            this.text.innerHTML = content;

            var bindFunc = function (checkbox, text) {
              if (!text) return;
              ui.qhly_addListenFunc(text);
              text.listen(function () {
                game.qhly_playQhlyAudio('qhly_voc_check', null, true);
                checkbox.qhly_setChecked(!checkbox.qhly_checked, true);
              });
            };
            for (var skill of viewSkill) {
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
          currentIndex: 0,
          skinListGot: false,
          firstRefresh: true,
          hideSkinMode: false,
          getCurrentSkin: function (name) {
            var skinId = game.qhly_getSkin(name);
            for (var skin of this.skinList) {
              if (skin && skin.skinId == skinId) {
                return skin;
              }
              if (!skinId && !skin.skinId) {
                return skin;
              }
            }
            return null;
          },
          getSkinAt: function (num) {
            return this.skinList[num + this.currentIndex];
          },
          onClickSkin: function (num, name, state) {
            var that = this;
            var skin = this.getSkinAt(num);
            if (!skin) {
              return;
            }
            if (skin.skinId == game.qhly_getSkin(name)) {
              return;
            }
            if (game.qhly_skinLock(name, skin.skinId)) {
              var lock = game.qhly_skinLock(name, skin.skinId);
              if (lock.tryUnlock) {
                lock.tryUnlock();
              }
              if (game.qhly_skinLock(name, skin.skinId)) {
                return;
              }
            }
            game.qhly_playQhlyAudio('qhly_voc_fanshu', null, true);
            game.qhly_setCurrentSkin(name, skin.skinId, function () {
              _status.qhly_skillAudioWhich = {};
              this.refresh(name, state);
              if (state.onChangeSkin) {
                state.onChangeSkin();
              }
              if ((currentViewSkin.lihuiSupport) && state.pkg.characterLihui) {
                var lihuiPath = state.pkg.characterLihui(name, lib.config.qhly_skinset.skin[name]);
                if (lihuiPath) {
                  state.mainView.avatarImage.setBackgroundImage(lihuiPath);
                  state.useLihuiLayout(true);
                } else {
                  state.mainView.avatarImage.setBackground(name, 'character');
                  state.useLihuiLayout(false);
                }
              } else {
                state.mainView.avatarImage.setBackground(name, 'character');
              }
            }.bind(this), true);
          },
          canViewSkin: function (skinId) {
            for (var i = 0; i < 3; i++) {
              var skin = this.getSkinAt(i);
              if (skin) {
                if (skin.skinId) {
                  if (skin.skinId == skinId) {
                    return true;
                  }
                } else {
                  if (!skinId) {
                    return true;
                  }
                }
              }
            }
            return false;
          },
          refresh: function (name, state, forced) {
            if (!this.inited) this.init(name, state);
            if (this.skinListGot && !forced) {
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
            if (skin) {
              var skinInfo = obj.skin[game.qhly_earseExt(skin)];
              if (skinInfo && skinInfo.skill) {
                if (skinInfo.skill[skill] && skinInfo.skill[skill].content) {
                  initValue = skinInfo.skill[skill].content;
                }
              }
            } else {
              var sskill = obj.origin.skill;
              if (sskill[skill] && sskill[skill].content) {
                initValue = sskill[skill].content;
              }
            }
            var that = this;
            game.qhly_editDialog(title, detail, initValue, function (value, dialog) {
              if (!value) value = "";
              while (value.indexOf("/") >= 0) {
                value = value.replace("/", "<br>");
              }
              if (skin) {
                var m = obj.skin[game.qhly_earseExt(skin)];
                if (m) {
                  if (!m.skill) m.skill = {};
                  if (!m.skill[skill]) {
                    m.skill[skill] = {};
                  }
                  m.skill[skill].content = value;
                }
              } else {
                if (!obj.origin.skill[skill]) {
                  obj.origin.skill[skill] = { content: '' };
                }
                obj.origin.skill[skill].content = value;
              }
              var strobj = JSON.stringify(obj, null, 4);
              game.qhly_readFileAsText("extension/千幻聆音/data/skininfomodel.txt", function (ret, str) {
                if (ret) {
                  str = str.replace("_REPLACE_OBJECT_", strobj);
                  var path = game.qhly_getSkinImagePath(name, state.pkg);
                  game.qhly_writeTextFile(str, path + name, "skininfo.js", function (err) {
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
            var that = this;
            if (this.firstRefresh) {
              var ret = false;
              for (var i = (0); i < this.skinList.length; i++) {
                var skin = this.skinList[i];
                this.currentIndex = i;
                if (this.canViewSkin(game.qhly_getSkin(name))) {
                  ret = true;
                  break;
                }
              }
              if (!ret) {
                this.currentIndex = 0;
                game.qhly_setCurrentSkin(name, null, undefined, true);
              }
              this.firstRefresh = false;
            }
            if (!this.hideSkinMode) {
              for (var v of this.skinViews) {
                v.show();
              }
              if (false) {
                this.text.style.height = "70%";
              }
              else if (false) {
                this.text.style.height = "63.61%";
              } else {
                this.text.style.height = "56.13%";
              }
              if (false) {
                if (!this.getSkinAt(0)) {
                  this.leftArrow.hide();
                } else {
                  this.leftArrow.show();
                }
              } else if (this.currentIndex <= 0) {
                this.leftArrow.hide();
              } else {
                this.leftArrow.show();
              }
              if (false) {
                if (!this.getSkinAt(2)) {
                  this.rightArrow.hide();
                } else {
                  this.rightArrow.show();
                }
              } else if (this.currentIndex + 3 < this.skinList.length) {
                this.rightArrow.show();
              } else {
                this.rightArrow.hide();
              }
              var currentSkin = game.qhly_getSkin(name);
              for (var i = 0; i < 3; i++) {
                var currentSkinView = this['skin' + (i + 1)];
                var levelView = this['skinLevel' + (i + 1)];
                if (this.getSkinAt(i)) {
                  var skinId = this.getSkinAt(i).skinId;
                  if (game.qhly_skinLock(name, skinId)) {
                    currentSkinView.qh_setLock(true);
                    currentSkinView.style.filter = "grayscale(100%)";
                  } else {
                    currentSkinView.qh_setLock(false);
                    currentSkinView.style.filter = "grayscale(0%)";
                  }
                  if (skinId) {
                    currentSkinView.setBackgroundImage(game.qhly_getSkinFile(name, this.getSkinAt(i).skinId));
                  } else {
                    currentSkinView.setBackground(name, 'character');
                  }
                  currentSkinView.show();
                  if (false) {
                    if (currentSkin == this.getSkinAt(i).skinId) {
                      currentSkinView.qhBoard.setBackgroundImage('extension/千幻聆音/assets/theme/shuimo/newui_skin_background_shuimo.png');
                      currentSkinView.qhBoard.style.zIndex = 33;
                      currentSkinView.qhBoard.style.filter = "saturate(100%)";
                      currentSkinView.qhTitle.show();
                      var cskin = this.getSkinAt(i);
                      var tname = cskin.skinId;
                      if (!tname) {
                        tname = "初始皮肤";
                      } else if (cskin.skinInfo.translation) {
                        tname = cskin.skinInfo.translation;
                      } else {
                        tname = get.translation(cskin.skinId);
                      }
                      currentSkinView.qhTitle.qhText.innerHTML = tname;
                    } else {
                      currentSkinView.qhBoard.setBackgroundImage('');
                      currentSkinView.qhBoard.style.zIndex = 34;
                      currentSkinView.qhBoard.style.filter = "saturate(50%)";
                      currentSkinView.qhTitle.hide();
                    }
                  } else if (false) {

                  } else {
                    if (currentSkin == this.getSkinAt(i).skinId) {
                      currentSkinView.qhCover.classList.add('selected');
                      currentSkinView.style.zIndex = 33;
                    } else {
                      currentSkinView.qhCover.classList.remove('selected');
                      currentSkinView.style.zIndex = 34;
                    }
                  }
                  var level = this.getSkinAt(i).skinInfo.level;
                  var style = this.getSkinAt(i).skinInfo.levelStyle;
                  if (style) {
                    if (!levelView.qh_savedStyle) {
                      levelView.qh_savedStyle = {};
                      for (var m in levelView.style) {
                        levelView.qh_savedStyle[m] = levelView.style[m];
                      }
                    }
                    for (var s in style) {
                      levelView.style[s] = style[s];
                    }
                    var es = ['left', 'bottom', 'top', 'right'];
                    for (var m of es) {
                      if (!style[m]) {
                        levelView.style[m] = "";
                      }
                    }
                  } else {
                    if (levelView.qh_savedStyle) {
                      for (var m in levelView.qh_savedStyle) {
                        levelView.style[m] = levelView.qh_savedStyle[m];
                      }
                    }
                  }
                  if (this.getSkinAt(i).skinId) {
                    if (lib.qhly_level[name + '_' + this.getSkinAt(i).skinId]) {
                      level = lib.qhly_level[name + '_' + this.getSkinAt(i).skinId];
                    }
                  }
                  if (level) {
                    var map = {
                      '普通': 'putong',
                      '精品': 'jingpin',
                      '史诗': 'shishi',
                      '传说': 'chuanshuo',
                      '限定': 'xianding',
                    };
                    var img = null;
                    if (map[level]) {
                      img = "extension/千幻聆音/assets/image/level_" + map[level] + ".png";
                    } else if (level.indexOf("#") == 0) {
                      var l2 = level.replace("#", "");
                      img = "extension/千幻聆音/assets/image/" + l2 + ".png";
                    } else if (level.indexOf("$") == 0) {
                      var l2 = level.replace("$", "");
                      img = l2;
                    }
                    if (img) {
                      levelView.show();
                      levelView.setBackgroundImage(img);
                    } else {
                      levelView.hide();
                    }
                  } else {
                    levelView.hide();
                  }
                } else {
                  currentSkinView.hide();
                  levelView.hide();
                }
              }
            } else {
              for (var v of this.skinViews) {
                v.hide();
              }
              if (false) {
                this.text.style.height = "70%";
              } else {
                this.text.style.height = "100%";
              }
            }
            var content = "<br>";
            var currentSkin = this.getCurrentSkin(name);
            if (!currentSkin) {
              return;
            }
            var tname = currentSkin.skinId;
            if (!tname) {
              tname = "原始皮肤";
            } else if (currentSkin.skinInfo.translation) {
              tname = currentSkin.skinInfo.translation;
            } else {
              tname = get.translation(currentSkin.skinId);
            }
            if (this.skinName) {
              this.skinName.innerHTML = tname;
            }
            if (true) {
              content += "<h2 style='color:" + get.qhly_getIf(currentViewSkin.skinPageHeadTitleColor, "#783f04") + "'>皮肤名称：<span style='color:" + get.qhly_getIf(currentViewSkin.skinPageHeadSkinNameColor, "black") + "'>" + tname + "</span></h2>";
            }
            var extInfo = "";
            if (currentSkin.skinInfo.info) {
              extInfo = "<h3>" + currentSkin.skinInfo.info + "</h3>";
            } else {
              if (state.pkg && state.pkg.originSkinInfo) {
                var i = state.pkg.originSkinInfo(name);
                if (i) {
                  extInfo = "<h3>" + i + "</h3>";
                }
              }
            }
            if (true) {
              content += extInfo;
            }
            var addButton = [];
            var Vicpath = `${state.pkg.audio}${game.qhly_getRealName(name)}/`;
            if (game.qhly_getSkin(name)) Vicpath += `${game.qhly_earse_ext(game.qhly_getSkin(name))}/`;
            if (false) {
              content += "<table border='2' frame='void' rules='none'>";
              for (var audio of currentSkin.audios) {
                if (audio.id == 'victory' && !game.thunderFileExist(lib.assetURL + Vicpath + 'victory.mp3')) continue;
                content += "<tr>";
                content += "<td style='";
                content += "text-align:center;vertical-align:top;width:100px;height:100px;background-repeat:no-repeat;background-position:top left;background-size:100px 100px;background-image:url(" + lib.qhly_path + get.qhly_getIf(currentViewSkin.skillNameImage, "theme/shuimo/newui_shuimo_skillname.png")+");";
                if (audio.id == 'die') {
                  content += "color:#ff0000;";
                } else if (audio.id == 'victory') {
                  content += "color:#ffea34;";
                } else {
                  content += "color:" + get.qhly_getIf(currentViewSkin.skinPageSkillNameColor, "#4169E1") + ";";
                }
                var cskill;
                if (audio.name) {
                  cskill = audio.name;
                } else {
                  cskill = get.translation(audio.id);
                }
                if (cskill.length <= 2) {
                  content += 'font-size:30px;';
                  content += 'line-height:' + (lib.config.qhly_hanggaoxiufu ? lib.config.qhly_hanggaoxiufu : '250') + '%;';
                } else if (cskill.length <= 3) {
                  content += 'font-size:26px;';
                  content += 'line-height:320%;'
                } else if (cskill.length <= 4) {
                  content += 'font-size:22px;';
                  content += 'line-height:370%;'
                } else {
                  content += 'font-size:18px;';
                  content += 'line-height:450%;'
                }
                content += 'font-family:qh_songhei;';
                content += "'>";
                content += cskill;
                content += "</td>";

                content += "<td>";
                content += "<img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('skinPagePlayAudioButtonImage', 'extension/千幻聆音/assets/image/qhly_pic_playaudiobutton.png') + "' style='height:40px;' id='qhly_skin_skill_" + audio.id + "'/>"
                if (lib.config.qhly_editmode && !game.qhly_isForbidEditTaici(name)) {
                  content += "<img src='" + lib.qhly_path + "assets/image/qhly_editButton.png' style='height:25px;width:25px;'";
                  content += " id='qhly_skin_skill_edit_" + audio.id + "'";
                  content += "/>";
                }
                content += "<br>";
                addButton.push(audio.id);
                if (audio.content) {
                  var sc = audio.content;
                  content += sc;
                }
                content += "<br></td>";
                content += "</tr>";
              }
              content += "</table>";
            } else {
              for (var audio of currentSkin.audios) {
                if (audio.id == 'victory' && !game.thunderFileExist(lib.assetURL + Vicpath + 'victory.mp3')) continue;
                if (audio.id == 'die') {
                  content += "<h3 style='color:#ff0000'>【";
                } else if (audio.id == 'victory') {
                  content += "<h3 style='color:#ffea34'>【";
                } else {
                  content += "<h3 style='color:" + get.qhly_getIf(currentViewSkin.skinPageSkillNameColor, "#4169E1") + "'>【";
                }
                if (audio.name) {
                  content += audio.name;
                } else {
                  content += get.translation(audio.id);
                }
                content += "】"
                content += "&nbsp;&nbsp;&nbsp;<img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('skinPagePlayAudioButtonImage', 'extension/千幻聆音/assets/image/qhly_pic_playaudiobutton.png') + "' style='height:23px;vertical-align:middle;' id='qhly_skin_skill_" + audio.id + "'/>"
                if (lib.config.qhly_editmode && !game.qhly_isForbidEditTaici(name)) {
                  content += "<img src='" + lib.qhly_path + "assets/image/qhly_editButton.png' style='height:25px;width:25px;'";
                  content += " id='qhly_skin_skill_edit_" + audio.id + "'";
                  content += "/>";
                }
                content += "</h3>"
                addButton.push(audio.id);
                if (audio.content) {
                  content += "<p>";
                  content += audio.content;
                  content += "</p>";
                }
              }
            }
            content += "<br><br>";
            if (lib.config.qhly_skinconfig) {
              content += "<h2>皮肤配置</h2>";
              content += "<p><span style='display:inline-block;height:30px;'><span id='qhconfig_checkbox_banInRandom_text' style='display:inline-block;position:relative;bottom:25%;'>随机切换禁用&nbsp;&nbsp;</span><img id='qhconfig_checkbox_banInRandom'/></span></p><br>";
              if (currentSkin.skinId) {
                content += "<p><span>皮肤品质&nbsp;&nbsp;</span><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_level_select'></select></p>";
                content += "<p><span>皮肤顺序&nbsp;&nbsp;</span><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_order_select'></select></p>";
                //content += "<p><span>语音重定向&nbsp;&nbsp;</span><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_audio_redirect_select'></select></p>";
              }
              content += "<br><br>";
            }
            content += "<br><br>";
            this.text.innerHTML = content;
            if (lib.config.qhly_skinconfig) {
              if (currentSkin.skinId) {
                var levelSelect = document.getElementById('qhconfig_level_select');
                var opt = document.createElement('option');
                opt.innerHTML = "默认";
                opt.setAttribute('name', 'default');
                levelSelect.appendChild(opt);
                var levels = ['普通', '精品', '史诗', '传说', '限定'];
                var map = {
                  '普通': 'putong',
                  '精品': 'jingpin',
                  '史诗': 'shishi',
                  '传说': 'chuanshuo',
                  '限定': 'xianding',
                };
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
                    target = event.target;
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
                        if (skillSkin === 1) {
                          subView.avatarImage.setBackground(name, 'character');
                        } else if (Array.isArray(skillSkin)) {
                          subView.avatarImage.setBackgroundImage(skillSkin[count % skillSkin.length]);
                        } else {
                          subView.avatarImage.setBackgroundImage(skillSkin);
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
            this.skinListGot = true;
          },
          init: function (name, state) {
            this.text = ui.create.div('.qh-page-skin-text', this.pageView);
            lib.setScroll(this.text);
            ui.qhly_fixTextSize(this.text);
            this.skinBoard1 = ui.create.div('.qh-page-skinavatar1', this.pageView);
            this.skinBoard2 = ui.create.div('.qh-page-skinavatar2', this.pageView);
            this.skinBoard3 = ui.create.div('.qh-page-skinavatar3', this.pageView);
            this.skinCover1 = ui.create.div('.qh-page-skinavatarcover', this.skinBoard1);
            this.skinCover2 = ui.create.div('.qh-page-skinavatarcover', this.skinBoard2);
            this.skinCover3 = ui.create.div('.qh-page-skinavatarcover', this.skinBoard3);
            this.skin1 = ui.create.div('.qh-page-skinavatarpicture', this.skinCover1);
            this.skin1.classList.add('avatar');
            this.skin1.qhCover = this.skinCover1;
            this.skin1.qhBoard = this.skinBoard1;
            this.skin2 = ui.create.div('.qh-page-skinavatarpicture', this.skinCover2);
            this.skin2.qhCover = this.skinCover2;
            this.skin2.qhBoard = this.skinBoard2;
            this.skin2.classList.add('avatar');
            this.skin3 = ui.create.div('.qh-page-skinavatarpicture', this.skinCover3);
            this.skin3.qhCover = this.skinCover3;
            this.skin3.qhBoard = this.skinBoard3;
            this.skin3.classList.add('avatar');

            var setLock = function (m) {
              if (m) {
                if (!this.qhCover.skinLock) {
                  this.qhCover.skinLock = ui.create.div('.qh-lock', this.qhCover);
                }
                this.qhCover.skinLock.show();
              } else {
                if (this.qhCover.skinLock) {
                  this.qhCover.skinLock.hide();
                }
              }
            };

            this.skin1.qh_setLock = setLock;
            this.skin2.qh_setLock = setLock;
            this.skin3.qh_setLock = setLock;

            if (state.pkg.isLutou || lib.config.qhly_lutou) {
              for (var i = 1; i <= 3; i++) {
                var v = this['skin' + i];
                v.classList.remove('qh-page-skinavatarpicture');
                v.classList.add('qh-page-skinavatarpicture-lutou');
              }
            } else {
              for (var i = 1; i <= 3; i++) {
                var v = this['skin' + i];
                v.classList.remove('qh-page-skinavatarpicture-lutou');
                v.classList.add('qh-page-skinavatarpicture');
              }
            }
            this.skinLevel1 = ui.create.div('.qh-page-skinavatarlevel', this.skinBoard1);
            this.skinLevel2 = ui.create.div('.qh-page-skinavatarlevel', this.skinBoard2);
            this.skinLevel3 = ui.create.div('.qh-page-skinavatarlevel', this.skinBoard3);
            this.skinLevel1.style.pointerEvents = 'none';
            this.skinLevel2.style.pointerEvents = 'none';
            this.skinLevel3.style.pointerEvents = 'none';

            this.skin1.classList.add('qh-not-replace');
            this.skin2.classList.add('qh-not-replace');
            this.skin3.classList.add('qh-not-replace');
            var that = this;
            this.skin1.listen(function () {
              that.onClickSkin(0, name, state);
            });
            this.skin2.listen(function () {
              that.onClickSkin(1, name, state);
            });
            this.skin3.listen(function () {
              that.onClickSkin(2, name, state);
            });
            this.leftArrow = ui.create.div('.qh-page-skin-leftarrow', this.pageView);
            this.rightArrow = ui.create.div('.qh-page-skin-rightarrow', this.pageView);
            this.leftArrow.listen(function () {
              if (false) {
                if (that.getSkinAt(0)) {
                  that.onClickSkin(0, name, state);
                }
              } else if (that.currentIndex > 0) {
                that.currentIndex--;
                that.refresh(name, state);
                game.qhly_playQhlyAudio('qhly_voc_press', null, true);
              }
            });
            this.rightArrow.listen(function () {
              if (false) {
                if (that.getSkinAt(2)) {
                  that.onClickSkin(2, name, state);
                }
              } else if (that.currentIndex < that.skinList.length) {
                that.currentIndex++;
                that.refresh(name, state);
                game.qhly_playQhlyAudio('qhly_voc_press', null, true);
              }
            });
            this.skinViews = [this.skinBoard1, this.skinBoard2, this.skinBoard3, this.skin1, this.skin2, this.skin3, this.leftArrow, this.rightArrow];
            this.hideButton = ui.create.div('.qh-hide-skin-button', this.pageView);
            this.hideButton.listen(function () {
              that.hideSkinMode = !that.hideSkinMode;
              that.refresh(name, state);
              game.qhly_playQhlyAudio('qhly_voc_press', null, true);
            });
            this.text.listen(function () {
              if (that.consumeTextClick) {
                that.consumeTextClick = false;
                return;
              }
              if (!that.hideSkinMode) {
                that.hideSkinMode = true;
                that.refresh(name, state);
              }
            });
            game.qhly_changeViewPageSkin('skin', this.pageView);
            this.inited = true;
          }
        },
        config: {
          pageView: ui.create.div('.qh-page-config', view),
          refresh: function (name, state) {
            if (!this.inited) this.init(name, state);
          },
          init: function (name, state) {
            this.innerConfig = ui.create.div('.qh-page-config-text', this.pageView);
            ui.qhly_fixTextSize(this.innerConfig);
            var that = this;
            var content = "";
            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('favouriteImage', 'extension/千幻聆音/assets/image/newui_fav.png') + "' style='width:50px'/>收藏设置</h2>";
            content += "<p>可以选择收藏此武将。进行自由选将操作时，可以更快找到此武将。</p>";
            content += "<p><span style='display:inline-block;height:30px;'><img id='qhconfig_checkbox_fav'/><span id='qhconfig_checkbox_text_fav' style='display:inline-block;position:relative;bottom:25%;'>收藏" + get.translation(name) + "</span></span></p>";

            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('forbidImage', 'extension/千幻聆音/assets/image/newui_forbid.png') + "' style='width:50px'/>禁用设置</h2>";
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

            content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('rankImage', 'extension/千幻聆音/assets/image/newui_rank_icon.png') + "' style='width:50px'/>等阶设置</h2>";
            content += "<p>可以设置" + get.translation(name) + "的等阶，重启后生效。</p>";
            content += "<p><select style='font-size:22px;font-family:'qh_youyuan';' id='qhconfig_rank_select'></select></p>";

            if (lib.config.qhly_enableCharacterMusic) {
              content += "<h2><img src='" + lib.assetURL + get.qhly_getCurrentViewSkinValue('musicImage', 'extension/千幻聆音/assets/image/newui_music_icon.png') + "' style='width:50px'/>音乐设置</h2>";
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
            var rankList = ['默认', '稀有', '史诗', '传说', '精品', '精良'];
            var rankToEng = {
              '默认': "default",
              '稀有': 'common',
              '史诗': "epic",
              '传说': "legend",
              '精品': 'rare',
              '精良': "junk",
            };
            var rankToIcon = {
              '默认': "",
              '稀有': 'A+',
              '史诗': "SS",
              '传说': "SSS",
              '精品': 'S',
              '精良': "A",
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
              if (event.target) {
                var target = event.target;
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
      subView.pageButton[page].setBackgroundImage(get.qhly_getIf(currentViewSkin.buttonPressedImage, 'extension/千幻聆音/assets/image/newui_button_selected.png'));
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
              subView.rank.setBackgroundImage('extension/千幻聆音/assets/image/rarity_' + rarity + ".png");
            }
          } else {
            subView.rank.hide();
          }
        }
      };
      var showPage = function (pagename) {
        var tpage = subView.page[pagename];
        subView.currentPage = pagename;
        state.currentPage = pagename;
        if (tpage) {
          tpage.refresh(name, state);
        }
        state.useLihuiLayout(state.useLihui());
        for (var p in subView.page) {
          if (p == pagename) {
            subView.page[p].pageView.show();
          } else {
            subView.page[p].pageView.hide();
          }
        }
        for (var k in subView.pageButton) {
          if (k == pagename) {
            subView.pageButton[k].setBackgroundImage(get.qhly_getIf(currentViewSkin.buttonPressedImage, 'extension/千幻聆音/assets/image/newui_button_selected.png'));
          } else {
            subView.pageButton[k].setBackgroundImage(get.qhly_getIf(currentViewSkin.buttonImage, 'extension/千幻聆音/assets/image/newui_button.png'));
          }
        }
      };
      state.useLihui = function () {
        if (currentViewSkin.lihuiSupport && state.pkg.characterLihui) {
          var lihuiPath = state.pkg.characterLihui(name, lib.config.qhly_skinset.skin[name]);
          return lihuiPath;
        }
        return false;
      };
      state.useLihuiLayout = function (use) {
        if (use) {
        } else {
        }
      };
      for (var k in subView.pageButton) {
        (function (m) {
          subView.pageButton[m].listen(function () {
            if (subView.currentPage != m) {
              showPage(m);
              if (state.extraMenu) {
                state.extraMenu.delete();
                delete state.extraMenu;
              }
              game.qhly_playQhlyAudio('qhly_voc_press', null, true);
            } else if (m == 'introduce') {
              if (state.extraMenu) {
                state.extraMenu.delete();
                delete state.extraMenu;
              } else {
                var extra = game.qhly_getIntroduceExtraPage(name, state.pkg);
                if (extra) {
                  game.qhly_playQhlyAudio('qhly_voc_click2', null, true);
                  var arr = [{
                    name: '简介',
                    onchange: function () {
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
        if (currentViewSkin.lihuiSupport && state.pkg.characterLihui) {
          var lihuiPath = state.pkg.characterLihui(name, lib.config.qhly_skinset.skin[name]);
          if (lihuiPath) {
            subView.avatarImage.setBackgroundImage(lihuiPath);
            state.useLihuiLayout(true);
          } else {
            subView.avatarImage.setBackground(name, 'character');
            state.useLihuiLayout(false);
          }
        } else {
          subView.avatarImage.setBackground(name, 'character');
          state.useLihuiLayout(false);
        }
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
          if (false) {
            if (!lib.config.qhly_titlereplace || lib.config.qhly_titlereplace == 'title') {
              if (ctitle) {
                subView.characterTitle.innerHTML = ctitle;
              } else {
                subView.characterTitle.innerHTML = '';
              }
            } else if (lib.config.qhly_titlereplace == 'skin') {
              var skinName = game.qhly_getSkin(name);
              if (!skinName && ctitle) {
                subView.characterTitle.innerHTML = ctitle;
              } else {
                var ext = game.qhly_getSkinInfo(name, skinName);
                if (ext) {
                  if (ext.translation) {
                    subView.characterTitle.innerHTML = ext.translation;
                  } else {
                    subView.characterTitle.innerHTML = game.qhly_earse_ext(skinName);
                  }
                }
              }
            } else if (lib.config.qhly_titlereplace == 'pkg') {
              var pname = game.qhly_getCharacterPackage(name);
              if (pname) {
                subView.characterTitle.innerHTML = get.translation(pname + "_character_config");
              }
            }
          } else {
            subView.characterTitle.innerHTML = get.qhly_verticalStr(lib.qhly_filterPlainText(ctitle));
          }
        };
        state.onChangeSkin();
        var group = state.intro[1];
        if (get.is.double(state.name) && (false || false)) {
          subView.group.hide();
          subView.doublegroup.show();
          var groups = get.is.double(state.name, true);
          subView.doublegroupA.innerHTML = get.translation(groups[0]);
          subView.doublegroupB.innerHTML = get.translation(groups[1]);
        } else if (group) {
          if (subView.doublegroup) {
            subView.doublegroup.hide();
          }
          subView.group.show();
          if (false) {
            if (false) {
              if (lib.qhly_groupimage[group]) {
                var groupHtml = "<img style='display:block;position:absolute;width:65%;height:65%;left:50%;top:50%;transform:translate(-50%,-50%);' ";
                groupHtml += "src='" + lib.assetURL + lib.qhly_groupimage[group] + "'/>";
                subView.group.innerHTML = groupHtml;
              } else {
                var groupHtml = "<b>";
                groupHtml += get.translation(group) + "</b>";
                subView.group.innerHTML = groupHtml;
              }
            } else {
              subView.group.innerHTML = get.translation(group);
            }
          } else {
            if (lib.qhly_groupimage[group]) {
              subView.group.innerHTML = "";
              subView.group.setBackgroundImage(lib.qhly_groupimage[group]);
            } else {
              subView.group.setBackgroundImage('');
              subView.group.innerHTML = get.translation(group);
              if (lib.qhly_groupcolor[group]) {
                subView.group.style.color = lib.qhly_groupcolor[group];
              } else {
                subView.group.style.color = 'yellow';
              }
            }
          }
        }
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
                return get.slimName(name);
              case "full_pure":
                return lib.qhly_filterPlainText(get.slimName(name));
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
        if (false) {
          subView.name.innerHTML = chname;
        } else {
          var vname = chname;
          subView.name.innerHTML = vname;
          subView.name.style.writingMode = 'vertical-lr';
        }
        if (true) {
          if (lib.qhly_groupcolor[group]) {
            subView.name.style.textShadow = "2px 2px 2px " + lib.qhly_groupcolor[group];
          } else {
            subView.name.style.textShadow = "2px 2px 2px #FFFF00";
          }
        }
        if (chname.length == 5) {
          subView.name.style.fontSize = '2.6em';
        } else if (chname.length >= 6) {
          subView.name.style.fontSize = '2.4em';
        } else {
          subView.name.style.fontSize = '2.8em';
        }
        var hp = state.intro[2];
        if (false) {
          while (subView.hp.hasChildNodes()) {
            subView.hp.removeChild(subView.hp.lastChild);
          }
          if (typeof hp == 'number') {
            if (!isFinite(hp)) {
              subView.hp.appendChild(ui.create.div('.qh-hpimg'));
              var hptext = ui.create.div('.qh-hptext');
              subView.hp.appendChild(hptext);
              hptext.innerHTML = "×" + "" + "∞";
              if (false) {
                hptext.style.left = "calc(12.83%)";
              } else if (false) {
                hptext.style.top = "44px";
              }
            } else {
              if (hp <= 6) {
                for (var i = 0; i < hp; i++) {
                  var img = ui.create.div('.qh-hpimg');
                  if (false) {
                    img.style.left = "calc(" + (i * 12.83) + "%)";
                  } else if (false) {
                    img.style.top = (i * 44) + "px";
                  }
                  subView.hp.appendChild(img);
                }
              } else {
                subView.hp.appendChild(ui.create.div('.qh-hpimg'));
                var hptext = ui.create.div('.qh-hptext');
                if (false) {
                  hptext.style.left = "calc(12.83%)";
                } else if (false) {
                  hptext.style.top = "44px";
                }
                subView.hp.appendChild(hptext);
                hptext.innerHTML = "×" + "" + hp;
              }
            }
          } else if (typeof hp == 'string') {
            var index = hp.indexOf("/");
            if (index >= 0) {
              var hp1 = get.infoHp(hp);
              var hp2 = get.infoMaxHp(hp);
              var hujia = get.infoHujia(hp);
              if (isNaN(hp1) || isNaN(hp2)) {
                subView.hp.appendChild(ui.create.div('.qh-hpimg'));
                var hptext = ui.create.div('.qh-hptext');
                if (false) {
                  hptext.style.left = "calc(12.83%)";
                } else if (false) {
                  hptext.style.top = "44px";
                }
                subView.hp.appendChild(hptext);
                hptext.innerHTML = "×" + "" + hp;
              } else {
                if (hp2 >= 6) {
                  subView.hp.appendChild(ui.create.div('.qh-hpimg'));
                  var hptext = ui.create.div('.qh-hptext');
                  if (false) {
                    hptext.style.left = "calc(12.83%)";
                  } else {
                    hptext.style.top = "44px";
                  }
                  subView.hp.appendChild(hptext);
                  var br = "";
                  hptext.innerHTML = "×" + br + hp1 + br + '/' + br + hp2;
                  if (hujia) {
                    var hujiaDiv = ui.create.div('.qh-hujiaimg');
                    if (false) {
                      hujiaDiv.style.left = "calc(-12.83%)";
                    } else if (false) {
                      hujiaDiv.style.top = "-44px";
                    }
                    var hujiaInfo = ui.create.div('.qh-hujiaimg-inner');
                    hujiaDiv.appendChild(hujiaInfo);
                    hujiaInfo.innerHTML = '' + hujia;
                    subView.hp.appendChild(hujiaDiv);
                  }
                } else {
                  for (var i = 0; i < hp2; i++) {
                    var img = ui.create.div('.qh-hpimg');
                    if (false) {
                      img.style.left = "calc(" + (i * 12.83) + "%)";
                    } else if (false) {
                      img.style.top = (i * 44) + "px";
                    }
                    subView.hp.appendChild(img);
                    if (i >= hp1) {
                      if (false) {
                        img.setBackgroundImage('extension/千幻聆音/assets/theme/shuimo/newui_shuimo_hpimg_gray.jpg');
                      } else if (false) {
                        img.setBackgroundImage('extension/千幻聆音/assets/theme/lolbig/newui_lol_hpimg_gray.png');
                      }
                    }
                  }
                  if (hujia) {
                    if (hujia + hp2 <= 6) {
                      for (var i = hp2; i < hujia + hp2; i++) {
                        var img = ui.create.div('.qh-hujiaimg');
                        if (false) {
                          img.style.left = "calc(" + (i * 12.83) + "%)";
                        } else if (false) {
                          img.style.top = (i * 44) + "px";
                          img.style.width = "50.453px";
                          img.style.height = '44px';
                        }
                        subView.hp.appendChild(img);
                      }
                    } else {
                      var hujiaDiv = ui.create.div('.qh-hujiaimg');
                      if (false) {
                        hujiaDiv.style.left = "calc(" + (i * 12.83) + "%)";
                      } else if (false) {
                        hujiaDiv.style.top = (i * 44) + "px";
                        hujiaDiv.style.width = "50.453px";
                        hujiaDiv.style.height = '44px';
                      }
                      var hujiaInfo = ui.create.div('.qh-hujiaimg-inner');
                      hujiaDiv.appendChild(hujiaInfo);
                      hujiaInfo.innerHTML = '' + hujia;
                      subView.hp.appendChild(hujiaDiv);
                    }
                  }
                }
              }
            } else {
              subView.hp.appendChild(ui.create.div('.qh-hpimg'));
              var hptext = ui.create.div('.qh-hptext');
              hptext.style.left = "calc(12.83%)";
              subView.hp.appendChild(hptext);
              hptext.innerHTML = "×" + "" + hp;
            }
          }
          while (subView.mp.hasChildNodes()) {
            subView.mp.removeChild(subView.hp.lastChild);
          }
          var mp = get.qhly_getMp(state.name, state.pkg);
          if (mp === null || mp === undefined) {
            subView.mp.show();
          } else {
            subView.mp.show();
            if (mp <= 6) {
              for (var i = 0; i < mp; i++) {
                var img = ui.create.div('.qh-mpimg');
                if (false) {
                  img.style.left = "calc(" + (i * 12.83) + "%)";
                } else if (false) {
                  img.style.top = (i * 44) + 'px';
                }
                subView.mp.appendChild(img);
              }
            } else {
              subView.mp.appendChild(ui.create.div('.qh-mpimg'));
              var mptext = ui.create.div('.qh-mptext');
              subView.mp.appendChild(mptext);
              mptext.innerHTML = "×" + "" + mp;
            }
          }
        } else {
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
            str += "&nbsp;&nbsp;&nbsp;<img style='height:40px;weight:40px;' src='" + lib.qhly_path + "assets/image/qhly_hudun.png'/>";
            if (get.infoHujia(hp) > 1) {
              str += ("x" + get.infoHujia(hp));
            }
            subView.hpText.innerHTML = str;
            subView.hpText.style.left = "calc(30%)";
          }
          var mp = get.qhly_getMp(state.name, state.pkg);
          if (mp === null || mp === undefined) {
            subView.mp.show();
          } else {
            subView.mp.show();
            subView.mpText.innerHTML = mp + "";
          }
        }
      };
      refreshView(state, subView);
      game.qhly_changeViewSkin(subView);
      showPage(page);
    };
}
