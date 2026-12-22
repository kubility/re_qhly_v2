/**
 * view/window-open.js —— 视图打开职责（open_small_dragon/open_small/open_new/open）
 *
 * 从 content.js 按职责打散抽出。函数通过 game./get./lib./window. 全局挂载与互调，
 * 无 content.js 顶层闭包依赖，故可独立注册。挂载名逐字不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerWindowOpen() {
    game.qhly_open = function (name, page, ingame) {
      if (name.indexOf('gz_') == 0) {
        if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanSkin(name)) {
          name = name.slice(3);
        }
      }
      if (lib.config.qhly_newui !== false && (lib.config.qhly_currentViewSkin != 'jingdian')) {
        game.qhly_open_new(name, page ? page : 'skin', ingame);
        return;
      }
      //game.pause();
      if (!lib.config.qhly_huaijiu_mentioned) {
        alert("【经典怀旧】UI套装已经停止维护，如果需要更好的UI体验，建议切换到别的UI套装。");
        game.saveConfig('qhly_huaijiu_mentioned', true);
      }
      var background = ui.create.div('.qhly-chgskin-background', document.body);
      background.animate('start');
      var avatar = ui.create.div('.qhly-skin', background);
      //avatar.setBackground(name,'character');
      avatar.hide();
      ui.create.div('.qhly-biankuang', avatar);
      var belowTitle = ui.create.div('.qhly-belowtitle', avatar);
      belowTitle.innerHTML = get.translation(name);
      var headTitle = ui.create.div('.qhly-headtitle', avatar);
      headTitle.innerHTML = "标准皮肤";
      var leftArrow = ui.create.div('.qhly-leftbutton', avatar);
      var rightArrow = ui.create.div('.qhly-rightbutton', avatar);
      var okButton = ui.create.div('.qhly-okbutton', avatar);
      var infobk = ui.create.div('.qhly-text-bk', background);
      var infoText = ui.create.div('.qhly-text', infobk);
      var levelText = ui.create.div('.qhly-level', avatar);
      var viewAbstract = {
        skin: lib.config.qhly_skinset.skin[name],
        index: 0,
        skinCount: 1,
        skinList: [false],
        //refreshing:false,
      };
      okButton.listen(function () {
        game.qhly_setCurrentSkin(name, viewAbstract.skin, undefined, true);
        //game.resume();
        background.delete();
      });
      var refreshView = function (name, viewAbstract) {
        avatar.show();
        _status.qhly_viewRefreshing = true;
        game.qhly_setCurrentSkin(name, viewAbstract.skin, function () {
          _status.qhly_viewRefreshing = false;
        }, true);
        //viewAbstract.refreshing = true;
        if (viewAbstract.skin) {
          avatar.setBackgroundImage(game.qhly_getSkinFile(name, viewAbstract.skin));
        } else {
          avatar.setBackground(name, 'character');
        }
        if (viewAbstract.index == 0) {
          leftArrow.hide();
        } else {
          leftArrow.show();
        }
        if (viewAbstract.index >= viewAbstract.skinCount - 1) {
          rightArrow.hide();
        } else {
          rightArrow.show();
        }
        var sname;
        if (viewAbstract.skin) {
          sname = game.qhly_getSkinName(name, viewAbstract.skin, null);
        } else {
          sname = "标准皮肤";
        }
        headTitle.innerHTML = sname;
        var info = game.qhly_getSkinInfo(name, viewAbstract.skin, null);
        if (viewAbstract.skin) {
          var title;
          if (lib.qhly_level[name + "_" + viewAbstract.skin]) {
            title = lib.qhly_level[name + "_" + viewAbstract.skin];
          }
          if (!title || title.length == 0) {
            title = info.level ? info.level : info.title;
          }
          if (title) {
            levelText.show();
            if (['精品', '史诗', '传说', '限定'].includes(title)) {
              var obj = {
                '精品': 'jingpin',
                '史诗': 'shishi',
                '传说': 'chuanshuo',
                '限定': 'xianding'
              };
              levelText.innerHTML = '';
              levelText.setBackgroundImage('extension/千幻聆音/assets/image/level_' + obj[title] + ".png");
            } else {
              levelText.innerHTML = title;
              levelText.setBackgroundImage('');
            }
          } else {
            levelText.hide();
          }
        } else {
          levelText.hide();
        }
        var str = "技能语音：<br><br>";
        if (!window.qhly_audio_which) {
          window.qhly_audio_which = {};
        }
        var skills = get.character(name, 3).slice(0);
        if (skills) {
          skills.remove('xwjh_audiozhenwang');
          for (var skill of skills) {
            var infoString = "";
            window.qhly_audio_which[skill] = 1;
            infoString += "【";
            infoString += get.translation(skill);
            infoString += "】";
            if (window.qhly_TrySkillAudio) {
              infoString += "<a style='color:#ffffff' href=\"javascript:window.qhly_TrySkillAudio('" + skill + "',{name:'" + name + "'},null,window.qhly_audio_which[\'" + skill + "\'],\'" + viewAbstract.skin + "\');window.qhly_audio_which[\'" + skill + "\']++;\"><img style=height:22px src=" + lib.assetURL + get.qhly_getCurrentViewSkinValue('skinPagePlayAudioButtonImage', 'extension/千幻聆音/assets/image/qhly_pic_playaudiobutton.png') + "></a><br>";
            }
            infoString += "<br><br>";
            str += infoString;
          }
        }
        str += "【阵亡】";
        str += "<a style='color:#ffffff' href=\"javascript:window.qhly_playDieAudio(\'" + name + "\');\"><img style=height:22px src=" + lib.qhly_path + "assets/image/qhly_pic_playaudiobutton.png></a><br>";
        if (info.info) {
          str += info.info;
        }
        if (!viewAbstract.skin) {
          str += get.qhly_characterInfo(name);
        }
        infoText.innerHTML = str;
        lib.setScroll(infoText);
      };
      var finishView = function (name, viewAbstract) {
        refreshView(name, viewAbstract);
        leftArrow.listen(function () {
          viewAbstract.index--;
          if (viewAbstract.index <= 0) {
            viewAbstract.index = 0;
          }
          if (viewAbstract.index >= viewAbstract.skinCount - 1) {
            viewAbstract.index = viewAbstract.skinCount - 1;
          }
          viewAbstract.skin = viewAbstract.skinList[viewAbstract.index];
          refreshView(name, viewAbstract);
        });
        rightArrow.listen(function () {
          viewAbstract.index++;
          if (viewAbstract.index <= 0) {
            viewAbstract.index = 0;
          }
          if (viewAbstract.index >= viewAbstract.skinCount - 1) {
            viewAbstract.index = viewAbstract.skinCount - 1;
          }
          viewAbstract.skin = viewAbstract.skinList[viewAbstract.index];
          refreshView(name, viewAbstract);
        });
        levelText.listen(function () {
          background.delete();
          var string = "请输入皮肤的等级";
          if (levelText.innerHTML) {
            string = "###" + string + "###" + levelText.innerHTML;
          }
          game.prompt(string, false, function (str) {
            lib.qhly_level[name + "_" + viewAbstract.skin] = str;
            game.saveConfig('qhly_level', lib.qhly_level);
            game.qhly_open(name);
          });
        });
      };
      game.qhly_getSkinList(name, function (success, skinList) {
        if (!success) {
          viewAbstract.skinCount = 1;
          viewAbstract.skinList = [false];
          viewAbstract.skin = false;
          viewAbstract.index = 0;
          finishView(name, viewAbstract);
          return;
        } else {
          viewAbstract.skinCount = 1 + skinList.length;
          viewAbstract.skinList = [false];
          viewAbstract.skinList.addArray(skinList);
          if (viewAbstract.skin) {
            for (var i = 0; i < viewAbstract.skinList.length; i++) {
              if (viewAbstract.skinList[i] == viewAbstract.skin) {
                viewAbstract.index = i;
                break;
              }
            }
          } else {
            viewAbstract.index = 0;
          }
          finishView(name, viewAbstract);
        }
      }, false, true);
    };

    game.qhly_open_new = function (name, page, ingame) {
      //try {
        if(game.qhly_open_new_replace){
          game.qhly_open_new_replace(name,page,ingame);
          return;
        }
        if(!game.qhly_checkLoadSuccess()){
            return;
        }
        //if(name.indexOf('gz_') == 0){
        //    name = name.slice(3);
        //}
        var cplayer = null;
        if (ingame) {
          if (get.itemtype(ingame) == 'player') {
            cplayer = ingame;
          } else if (ingame.parentNode && get.itemtype(ingame.parentNode) == 'player') {
            cplayer = ingame.parentNode;
          }
        }
        if (_status.qhly_open || _status.bigEditing) return;
        _status.qhly_open = true;
        _status.qhly_skillAudioWhich = {};
        var currentViewSkin = lib.qhly_viewskin[lib.config.qhly_currentViewSkin];
        var gback = ui.create.div('.qh-background');
        var qhlyHideFunctionBtn = function (hidden) {
          if (!document.body) return;
          if (hidden) {
            document.body.classList.add('qhly-hide-function-btn');
          } else {
            document.body.classList.remove('qhly-hide-function-btn');
          }
        };
        qhlyHideFunctionBtn(true);
        if (gback && typeof gback.delete === 'function') {
          var originalGbackDelete = gback.delete;
          gback.delete = function () {
            qhlyHideFunctionBtn(false);
            return originalGbackDelete.apply(this, arguments);
          };
        }
        var background = ui.create.div('.qh-window', gback);
        var backButton = ui.create.div('.qh-back', background);
        var backborder = ui.create.div('.qh-back-border',background);
        if (lib.config.qhly_currentViewSkin == 'shousha') var dibuhuo = ui.create.div('.qh-dibuhuo', background);
        var setSize = function () {
          var screenWidth = ui.window.offsetWidth;
          var screenHeight = ui.window.offsetHeight;
          var whr = currentViewSkin.whr ? currentViewSkin.whr : 1.7198;
          var width;
          var height;
          if (screenWidth / whr > screenHeight) {
            height = screenHeight;
            width = height * whr;
          } else {
            width = screenWidth;
            height = screenWidth / whr;
          }
          if (lib.config.qhly_currentViewSkin != 'decade' && lib.config.qhly_currentViewSkin != 'shousha') {
            if (height < screenHeight && lib.config.qhly_layoutFitY) {
              height = screenHeight;
            }
            if (width < screenWidth && lib.config.qhly_layoutFitX) {
              width = screenWidth;
            }
          }
          if (lib.config.qhly_currentViewSkin == 'shousha') {
            backButton.style.transform = 'translateY(' + (Math.round(height) - document.body.offsetHeight) * 0.5 + 'px)';
            backborder.style.transform = 'translateY(' + (Math.round(height) - document.body.offsetHeight) * 0.5 + 'px)';
            dibuhuo.style.transform = 'translateY(' + (document.body.offsetHeight - Math.round(height)) * 0.5 + 'px)';
          }
          background.style.height = Math.round(height) + "px";
          background.style.width = Math.round(width) + "px";
        };
        setSize();
        var resize = function () {
          setTimeout(setSize, 500);
        };
        lib.onresize.push(resize);
        backButton.listen(function () {
          game.qhly_playQhlyAudio(lib.config.qhly_currentViewSkin == 'decade' ? 'qhly_voc_dec_press' : 'qhly_voc_press', null, true);
          qhlyHideFunctionBtn(false);
          gback.delete(0, function () {
            lib.onresize.remove(resize);
            game.resume2();
            _status.qhly_open = false;
          });
          delete _status.qhly_skillAudioWhich;
        });
        gback.hide();
        document.body.appendChild(gback);
        if (lib.config.qhly_currentViewSkin == 'decade') game.qhly_initDecadeView(name, background, page, cplayer);
        else if (lib.config.qhly_currentViewSkin == 'shousha') {
          if(game.qhly_initShoushaView){
            game.qhly_initShoushaView(name, background, page, cplayer);
          }
        }
        else if(game.qhly_initNewViewReplace){
          game.qhly_initNewViewReplace(name, background, page, cplayer);
        }else{
          game.qhly_initNewView(name, background, page, cplayer);
        }
        gback.show();
        game.pause2();
      // } catch (e) {
      //   if (QHLY_DEBUGMODE) {
      //     throw e;
      //   }
      // }
    };

    game.qhly_open_small = function (name, from, ingame) {
      if(!from){
        from = game.qhly_getCurrentPlayer(name)[0][0];
      }
      if (lib.config.qhly_smallwindowstyle == 'dragon' || !lib.config.qhly_smallwindowstyle) {
        game.qhly_open_small_dragon(name, from, ingame);
        return;
      }
      if(!from && ['decade','shousha'].includes(lib.config.qhly_smallwindowstyle)){
        game.qhly_open_small_dragon(name, from, ingame);
        return;
      }
      else if (lib.config.qhly_smallwindowstyle == 'decade') {
        game.qhly_open_small_decade(name, from, ingame);
        return;
      }
      else if (lib.config.qhly_smallwindowstyle == 'shousha') {
        game.qhly_open_small_shousha(name, from, ingame);
        return;
      }
      else if (lib.config.qhly_smallwindowstyle == 'elysia') {
        game.qhly_open_small_elysia(name, from, ingame);
        return;
      }
      try {
        if (_status.qhly_open) return;
        _status.qhly_open = true;
        var background = ui.create.div('.qh-skinchange-background', document.body);
        var backgroundBack = ui.create.div('.qh-skinchange-background', background);
        var dialog = ui.create.div('.qh-skinchange-dialog', background);
        var exit = ui.create.div('.qh-skinchange-exit', dialog);
        var cover = ui.create.div('.qh-skinchange-cover', dialog);
        var content = ui.create.div('.qh-skinchange-area', cover);
        var enlarge = ui.create.div('.qh-skinchange-enlarge', dialog);
        var swipe_up = lib.config.swipe_up;
        lib.config.swipe_up = '';
        var swipe_down = lib.config.swipe_down;
        lib.config.swipe_down = '';
        var swipe_left = lib.config.swipe_left;
        lib.config.swipe_left = '';
        var swipe_right = lib.config.swipe_right;
        lib.config.swipe_right = '';
        var exitListener = function () {
          lib.config.swipe_up = swipe_up;
          lib.config.swipe_down = swipe_down;
          lib.config.swipe_left = swipe_left;
          lib.config.swipe_right = swipe_right;
          if (!_status.qhly_open) return;
          background.delete();
          game.qhly_playQhlyAudio('qhly_voc_press', null, true);
          delete _status.qhly_open;
        };
        var viewState = {
          offset: 0,
          skinTotalWidth: 500,
          skinPerWidth: 150,
          skinGap: 10,
          skins: [],
          skinViews: [],
          visibleWidth: function () {
            var rect = cover.getBoundingClientRect();
            return rect.width;
          },
          content: content,
          refresh: function () {
            this.content.style.width = Math.round(this.skinTotalWidth) + 'px';
            this.content.style.left = Math.round(this.offset) + "px";
          },
          refreshSkins: function () {
            for (var i = 0; i < this.skinViews.length; i++) {
              var skinView = this.skinViews[i];
              var skin = this.skins[i];
              if (game.qhly_skinIs(name, skin)) {
                skinView.style.filter = "saturate(100%)";
                skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
              } else {
                skinView.style.filter = "saturate(40%)";
                skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
              }
            }
          },
          handleMouseDown: function (x, y) {
            if (this.skinTotalWidth <= this.visibleWidth()) {
              return;
            }
            this.mouseDownX = x;
            this.mouseDownY = y;
            this.isTouching = true;
            this.cancelClick = false;
          },
          handleMouseMove: function (x, y) {
            if (this.isTouching) {
              var slideX = x - this.mouseDownX;
              this.tempoffset = this.offset + slideX;
              if (this.tempoffset > 0) {
                this.tempoffset = 0;
              } else if (this.skinTotalWidth - this.visibleWidth() < -this.tempoffset) {
                this.tempoffset = -(this.skinTotalWidth - this.visibleWidth());
              }
              this.content.style.left = Math.round(this.tempoffset) + "px";
              return true;
            }
          },
          handleMouseUp: function (x, y) {
            if (this.isTouching) {
              this.isTouching = false;
              if (x && y) {
                var slideX = x - this.mouseDownX;
                this.tempoffset = this.offset + slideX;
                if (this.tempoffset > 0) {
                  this.tempoffset = 0;
                } else if (this.skinTotalWidth - this.visibleWidth() < -this.tempoffset) {
                  this.tempoffset = -(this.skinTotalWidth - this.visibleWidth());
                }
              }
              this.cancelClick = Math.abs(this.offset - this.tempoffset) > 50;
              this.content.style.left = Math.round(this.tempoffset) + "px";
              this.offset = this.tempoffset;
            } else {
              this.cancelClick = false;
            }
            this.previousX = this.mouseDownX;
            this.previousY = this.mouseDownY;
            delete this.mouseDownX;
            delete this.mouseDownY;
          }
        };
        if (lib.config.touchscreen) {
          content.addEventListener('touchstart', function (event) {
            if (event.touches && event.touches.length) {
              viewState.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
            }
          });
          content.addEventListener('touchend', function (event) {
            viewState.handleMouseUp();
          });
          content.addEventListener('touchcancel', function (event) {
            viewState.handleMouseUp();
          });
          content.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length)
              viewState.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
          });
        } else {
          content.addEventListener('mousewheel', function (event) {
            viewState.handleMouseDown(event.clientX, event.clientY);
            if (event.wheelDelta > 0) {
              viewState.handleMouseMove(event.clientX - 30, event.clientY);
              viewState.handleMouseUp(event.clientX - 30, event.clientY);
            } else {
              viewState.handleMouseMove(event.clientX + 30, event.clientY);
              viewState.handleMouseUp(event.clientX + 30, event.clientY);
            }
          });
          content.addEventListener('mousedown', function (event) {
            viewState.handleMouseDown(event.clientX, event.clientY);
          });
          content.addEventListener('mouseup', function (event) {
            viewState.handleMouseUp(event.clientX, event.clientY);
          });
          content.addEventListener('mouseleave', function (event) {
            viewState.handleMouseUp(event.clientX, event.clientY);
          });
          content.addEventListener('mousemove', function (event) {
            viewState.handleMouseMove(event.clientX, event.clientY);
          });
        }
        game.qhly_getSkinList(name, function (ret, list) {
          var pkg = game.qhly_foundPackage(name);
          if (!list) list = [];
          list.sort(function (a, b) {
            var orderA = game.qhly_getOrder(name, a, pkg);
            var orderB = game.qhly_getOrder(name, b, pkg);
            if (orderA > orderB) return 1;
            if (orderA == orderB) return 0;
            return -1;
          });
          var skinList = [null];
          if (list && list.length) {
            skinList.addArray(list);
          }
          viewState.skins = skinList;
          viewState.skinTotalWidth = (viewState.skinPerWidth + viewState.skinGap) * skinList.length - viewState.skinGap;
          for (var i = 0; i < skinList.length; i++) {
            var skin = skinList[i];
            var skinView = ui.create.div('.qh-skinchange-skin', content);
            viewState.skinViews.push(skinView);
            skinView.style.left = Math.round((viewState.skinPerWidth + viewState.skinGap) * i) + "px";
            skinView.style.width = Math.round(viewState.skinPerWidth) + "px";
            skinView.classList.add('qh-not-replace');
            skinView.belowText = ui.create.div('.qh-skinchange-skin-text', skinView);
            if (i != skinList.length - 1) {
              var border = ui.create.div('.qh-skinchange-border', content);
              border.style.width = Math.round(viewState.skinGap) + "px";
              border.style.left = Math.round((viewState.skinPerWidth + viewState.skinGap) * i + viewState.skinPerWidth) + "px";
            }
            if (skin) {
              var info = game.qhly_getSkinInfo(name, skin);
              if (info) {
                skinView.belowText.innerHTML = info.translation;
              }
            } else {
              skinView.belowText.innerHTML = "初始皮肤";
            }
            if (game.qhly_skinIs(name, skin)) {
              skinView.style.filter = "saturate(100%)";
              skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
            } else {
              skinView.style.filter = "saturate(40%)";
              skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
            }
            (function (name, skin, view) {
              view.listen(function () {
                if (viewState.cancelClick) return;
                if (game.qhly_skinIs(name, skin)) return;
                game.qhly_playQhlyAudio('qhly_voc_fanshu', null, true);
                game.qhly_setCurrentSkin(name, skin, function () {
                  viewState.refreshSkins();
                  if (lib.config.qhly_smallwinclosewhenchange) {
                    exitListener();
                  }
                }, true);
              });
            })(name, skin, skinView);
            if (skin) {
              var file = game.qhly_getSkinFile(name, skin);
              skinView.qhly_origin_setBackgroundImage(file);
            } else {
              skinView.qhly_origin_setBackground(name, 'character');
            }
          }
          viewState.refresh();
        }, false);
        backgroundBack.listen(function (event) {
          exitListener();
        });
        exit.listen(exitListener);
        enlarge.listen(function () {
          exitListener();
          game.qhly_open_new(name, lib.config.qhly_doubledefaultpage ? lib.config.qhly_doubledefaultpage : 'skill', ingame);
        });
      } catch (e) {
        if (QHLY_DEBUGMODE) {
          throw e;
        }
      }
    };

    game.qhly_open_small_dragon = function (name, from, ingame) {
      if (_status.qhly_open) return;
      _status.qhly_open = true;
      game.qhly_playQhlyAudio('qhly_voc_click3', null, true);
      var baseHeight = ui.window.offsetHeight * 0.7;
      if (lib.config.qhly_dragonsize) {
        baseHeight = baseHeight * parseFloat(lib.config.qhly_dragonsize);
      }
      baseHeight = baseHeight.toFixed(3);
      var background = ui.create.div('.qhly-dragonwin-out');
      document.body.appendChild(background);
      var dragonwin = ui.create.div('.qhly-dragonback');
      ui.create.div('.qhly-dragonback-backgroundimage', dragonwin);
      var dragonhead = ui.create.div('.qhly-dragonhead');
      dragonwin.style.height = baseHeight + 'px';
      dragonwin.style.width = baseHeight + 'px';
      if (lib.config.qhly_dragonlocation && lib.config.qhly_dragonlocation != 'center') {
        dragonwin.style.transform = 'translate(0%, 0%)';
        if (lib.config.qhly_dragonlocation == 'head') {
          var player = from;
          if (!player) {
            var players = game.players.slice(0);
            players.addArray(game.dead);
            players = players.filter(function (current) {
              return current.name == name || current.name1 == name || current.name2 == name;
            });
            if (players.length) {
              player = players[0];
            }
          }
          if (player) {
            var rect = player.getBoundingClientRect();
            rect = game.qhly_handleRect(rect);
            var posx = rect.left - baseHeight / 2 + rect.width / 2;
            var posy = rect.top - baseHeight / 2 + rect.height / 2;
            //lib.qhly_setPosition(dragonhead,posx,posy);
            lib.qhly_setPosition(dragonwin, posx, posy);
          } else {
            dragonwin.style.left = 'calc(50% - ' + (baseHeight / 2).toFixed(2) + 'px)';
            dragonwin.style.top = 'calc(50% - ' + (baseHeight / 2).toFixed(2) + 'px)';
            //dragonhead.style.left = 'calc(50% - '+(baseHeight/2).toFixed(2)+'px)';
            //dragonhead.style.top = 'calc(50% - '+(baseHeight/2).toFixed(2)+'px)';
          }
        } else {
          if (!lib.config.qhly_dragonlocationValue) {
            dragonwin.style.left = 'calc(50% - ' + (baseHeight / 2).toFixed(2) + 'px)';
            dragonwin.style.top = 'calc(50% - ' + (baseHeight / 2).toFixed(2) + 'px)';
            //dragonhead.style.left = 'calc(50% - '+(baseHeight/2).toFixed(2)+'px)';
            //dragonhead.style.top = 'calc(50% - '+(baseHeight/2).toFixed(2)+'px)';
          } else {
            dragonwin.style.left = lib.config.qhly_dragonlocationValue.x;
            dragonwin.style.top = lib.config.qhly_dragonlocationValue.y;
            //dragonhead.style.left = lib.config.qhly_dragonlocationValue.x;
            //dragonhead.style.top = lib.config.qhly_dragonlocationValue.y;
          }
        }
      }
      background.appendChild(dragonwin);
      dragonwin.appendChild(dragonhead);
      var state = {
        preclicktime: 0,
        lastSpinTime: 0,
        skinWidthRate: 0.20754,
        skinHeightRate: 0.23095,
        curAngle: 0,
        visibleAngleStart: -180,
        visibleAngleEnd: 180,
        fadeAngleAreaStart: -160,
        fadeAngleAreaEnd: 160,
        skinCircleRaduisRate: 0.23017,
        skins: [],
        skinViews: [],
        skinOrder: function (view) {
          if (view.skinOrder === undefined) {
            for (var i = 0; i < this.skinViews.length; i++) {
              this.skinViews[i].skinOrder = i;
            }
          }
          return view.skinOrder;
        },
        angleLocationOf: function (view) {
          return this.curAngle + this.skinOrder(view) * this.perAngle();
        },
        perAngle: function () {
          if (this.skins.length >= 8 || this.skins.length <= 1) {
            return 45;
          }
          return 360 / this.skins.length;
        },
        refreshSkins: function () {
          for (var skinView of this.skinViews) {
            this.refreshLocation(skinView);
          }
        },
        handleRect: function (rect) {
          if (game.qhly_hasExtension('十周年UI')) return rect;
          return {
            width: rect.width / game.documentZoom,
            height: rect.height / game.documentZoom,
            left: rect.left / game.documentZoom,
            top: rect.top / game.documentZoom,
          };
        },
        refreshLocation: function (view) {
          if (!this.isVisible(view)) {
            view.hide();
            return;
          } else {
            view.show();
          }
          var rect = dragonwin.getBoundingClientRect();
          rect = this.handleRect(rect);
          var opacity = this.opacity(view);
          view.style.opacity = opacity;
          var angleLocation = this.angleLocationOf(view);
          var radius = this.skinCircleRaduisRate * rect.width;
          var angleArc = angleLocation / 180 * Math.PI;
          var xFromCenter = radius * Math.sin(angleArc);
          var yFromCenter = radius * Math.cos(angleArc);
          var x = xFromCenter + rect.width / 2 - this.skinWidthRate * rect.width / 2;
          var y = yFromCenter + rect.height / 2 - this.skinHeightRate * rect.width / 2;
          view.style.left = x.toFixed(3) + 'px';
          view.style.top = y.toFixed(3) + 'px';
          view.style.width = (this.skinWidthRate * rect.width).toFixed(3) + 'px';
          view.style.height = (this.skinHeightRate * rect.height).toFixed(3) + 'px';
          var skin = this.skins[this.skinOrder(view)];
          var currentSkinId = game.qhly_getSkin(name);
          if (skin == currentSkinId || (!skin && !currentSkinId)) {
            view.setBackgroundImage('extension/千幻聆音/assets/theme/shuimo/newui_skin_background_shuimo.png');
          } else {
            view.setBackgroundImage('');
          }
        },
        isVisible: function (view) {
          if (this.skins.length <= 8) return true;
          var angle = this.angleLocationOf(view);
          return angle >= this.visibleAngleStart && angle <= this.visibleAngleEnd;
        },
        opacity: function (view) {
          if (!this.isVisible(view)) return 0;
          if (this.skins.length <= 8) return 1;
          var angle = this.angleLocationOf(view);
          if (angle > this.fadeAngleAreaStart && angle < this.fadeAngleAreaEnd) {
            return 1;
          }
          if (angle < this.fadeAngleAreaStart) {
            return Math.abs((angle - this.fadeAngleAreaStart) / (this.visibleAngleStart - this.fadeAngleAreaStart)) / 2;
          }
          return Math.abs((angle - this.fadeAngleAreaEnd) / (this.visibleAngleEnd - this.fadeAngleAreaEnd)) / 2;
        },
        onClickSkin: function (event, name, skin, skinView) {
          if (this.opacity(skinView) != 1) return;
          var currentSkinId = game.qhly_getSkin(name);
          if (skin == currentSkinId || (!skin && !currentSkinId)) {
            return;
          }
          game.qhly_setCurrentSkin(name, skin, function () {
            game.qhly_playQhlyAudio('qhly_voc_click2', null, true);
            this.refresh();
            if (lib.config.qhly_smallwinclosewhenchange) {
              background.delete();
              _status.qhly_open = false;
            }
          }.bind(this), true);
        },
        refresh: function () {
          this.refreshSkins();
        },
        maxAngle: function () {
          return 0;
        },
        minAngle: function () {
          return -(this.skins.length - 1) * this.perAngle();
        },
        onSpinBegin: function (e) {
          var pos = lib.qhly_getEventPosition(e);
          var rect = dragonwin.getBoundingClientRect();
          rect = this.handleRect(rect);
          var centerX = rect.left + rect.width / 2;
          var centerY = rect.top + rect.height / 2;
          var distance = lib.qhly_computeDistance(pos.x, pos.y, centerX, centerY);
          if (distance >= rect.width * 0.1717 && distance < rect.width * 0.3758) {
            e.stopPropagation();
            delete this.spinDirection;
            this.isSpin = true;
            this.spinStartPosition = pos;
            this.spinStartAngle = this.curAngle;
          }
        },
        computeSpinDirection: function (pos0, pos1) {
          var rect = dragonwin.getBoundingClientRect();
          rect = this.handleRect(rect);
          var centerX = rect.left + rect.width / 2;
          var centerY = rect.top + rect.height / 2;
          var posA = { x: pos0.x - centerX, y: pos0.y - centerY };
          var posB = { x: pos1.x - centerX, y: pos1.y - centerY };
          var toAngle = function (pos) {
            var cos = pos.x / Math.sqrt(pos.x * pos.x + pos.y * pos.y);
            if (pos.y > 0) return Math.acos(cos) / Math.PI * 180;
            return 360 - Math.acos(cos) / Math.PI * 180;
          };
          var angleA = toAngle(posA);
          var angleB = toAngle(posB);
          var ret = angleB - angleA;
          if (ret <= 180 && ret >= -180) {
            return ret;
          }
          if (ret < -180) return ret + 360;
          if (ret > 180) return ret - 360;
        },
        onSpinMove: function (e) {
          if (!this.isSpin) return;
          var pos = lib.qhly_getEventPosition(e);
          var direction = this.computeSpinDirection(this.spinStartPosition, pos);
          if (Math.abs(direction) >= 5) {
            this.lastSpinTime = (new Date()).valueOf();
          }
          var newCur = this.curAngle - direction;
          if (this.skins.length <= 8) {
            while (newCur < -180) {
              newCur += 360;
            }
            while (newCur > 180) {
              newCur -= 360;
            }
          } else {
            if (newCur > this.maxAngle()) {
              newCur = this.maxAngle();
            } else if (newCur < this.minAngle()) {
              newCur = this.minAngle();
            }
          }
          this.curAngle = newCur;
          this.spinStartPosition = pos;
          this.refresh();
        },
        onSpinEnd: function (e) {
          if (this.isSpin) {
            e.stopPropagation();
            delete this.isSpin;
          }
        },
        onSpinCancel: function (e) {
          if (this.isSpin) {
            e.stopPropagation();
            delete this.isSpin;
          }
        },
        init: function () {
          var currentSkinId = game.qhly_getSkin(name);
          if (!currentSkinId) {
            this.curAngle = -90;
          } else {
            for (var i = 0; i < this.skins.length; i++) {
              if (this.skins[i] == currentSkinId) {
                this.curAngle = -this.perAngle() * i;
                break;
              }
            }
          }
          if (this.skins.length <= 2) {
            this.skinWidthRate *= 1.35;
            this.skinHeightRate *= 1.35;
          } else if (this.skins.length <= 4) {
            this.skinWidthRate *= 1.2;
            this.skinHeightRate *= 1.2;
          }
          if (this.skins.length <= 8) {
            dragonhead.style.zIndex = 4;
          } else {
            dragonhead.style.zIndex = 10;
          }
          for (var i = 0; i < this.skins.length; i++) {
            var skinView = ui.create.div('.qhly-dragonskin');
            this.skinViews.push(skinView);
            var skinCover = ui.create.div('.qhly-dragonskincover', skinView);
            skinCover.classList.add('qh-not-replace')
            skinView.skinCover = skinCover;
            skinView.skinOrder = i;
            skinView.hide();
            var skin = this.skins[i];
            if (skin) {
              var file = game.qhly_getSkinFile(name, skin);
              skinCover.qhly_origin_setBackgroundImage(file);
            } else {
              skinCover.qhly_origin_setBackground(name, 'character');
            }
            var that = this;
            (function (name, skin, skinView) {
              skinCover.qhly_listen(function (e) {
                that.onClickSkin(e, name, skin, skinView);
              });
            }.bind(this))(name, skin, skinView);
            dragonwin.appendChild(skinView);
            this.refreshLocation(skinView);
          }
        },
      };
      var clickOutBegin = function (event) {
        var pos = lib.qhly_getEventPosition(event);
        var rect = dragonwin.getBoundingClientRect();
        rect = state.handleRect(rect);
        var centerX = rect.left + rect.width / 2;
        var centerY = rect.top + rect.height / 2;
        var distance = lib.qhly_computeDistance(pos.x, pos.y, centerX, centerY);
        if (distance < rect.width * 0.3758) {
          return;
        }
        background.qh_startClick = true;
      };
      var clickOutLeave = function (event) {
        delete background.qh_startClick;
      };
      var clickOutUp = function (event) {
        if (background.qh_startClick || lib.config.touchscreen) {
          if (lib.config.touchscreen) {
            var pos = lib.qhly_getEventPosition(event);
            var rect = dragonwin.getBoundingClientRect();
            rect = state.handleRect(rect);
            var centerX = rect.left + rect.width / 2;
            var centerY = rect.top + rect.height / 2;
            var distance = lib.qhly_computeDistance(pos.x, pos.y, centerX, centerY);
            if (distance < rect.width * 0.3758) {
              return;
            }
          }
          background.delete();
          _status.qhly_open = false;
          game.qhly_playQhlyAudio('qhly_voc_click3', null, true);
        }
        delete background.qh_startClick;
      };
      if (lib.config.touchscreen) {
        background.addEventListener('touchstart', clickOutBegin);
        background.addEventListener('touchend', clickOutUp);
        background.addEventListener('touchcancel', clickOutLeave);
      } else {
        background.addEventListener('mousedown', clickOutBegin);
        background.addEventListener('mouseup', clickOutUp);
        background.addEventListener('mouseleave', clickOutLeave);
      }
      if (lib.config.touchscreen) {
        dragonwin.addEventListener('touchstart', function (e) {
          state.onSpinBegin(e);
        });
        dragonwin.addEventListener('touchend', function (e) {
          state.onSpinEnd(e);
        });
        dragonwin.addEventListener('touchmove', function (e) {
          state.onSpinMove(e);
        });
        dragonwin.addEventListener('touchcancel', function (e) {
          state.onSpinCancel(e);
        });
      } else {
        dragonwin.addEventListener('mousedown', function (e) {
          state.onSpinBegin(e);
        });
        dragonwin.addEventListener('mouseup', function (e) {
          state.onSpinEnd(e);
        });
        dragonwin.addEventListener('mousemove', function (e) {
          state.onSpinMove(e);
        });
        dragonwin.addEventListener('mouseleave', function (e) {
          state.onSpinCancel(e);
        });
      }
      dragonwin.listen(function (e) {
        var pos = lib.qhly_getEventPosition(e);
        var rect = dragonwin.getBoundingClientRect();
        rect = state.handleRect(rect);
        var centerX = rect.left + rect.width / 2;
        var centerY = rect.top + rect.height / 2;
        var distance = lib.qhly_computeDistance(centerX, centerY, pos.x, pos.y);
        if (distance < rect.width * 0.3758) {
          e.stopPropagation();
        }
        if (distance > rect.width * 0.1717) {
          return;
        }
        var time = (new Date()).valueOf();
        if (time - state.preclicktime < 250) {
          background.delete();
          _status.qhly_open = false;
          game.qhly_open_new(name, lib.config.qhly_doubledefaultpage ? lib.config.qhly_doubledefaultpage : 'skill', ingame);
        }
        state.preclicktime = time;
        e.stopPropagation();
      });
      if (lib.config.qhly_dragonlocation == 'drag' || lib.config.qhly_dragonlocation == 'head') {
        var dragMouseDown = function (e) {
          var pos = lib.qhly_getEventPosition(e);
          var rect = dragonwin.getBoundingClientRect();
          rect = game.qhly_handleRect(rect);
          var centerX = rect.left + rect.width / 2;
          var centerY = rect.top + rect.height / 2;
          var distance = lib.qhly_computeDistance(centerX, centerY, pos.x, pos.y);
          if (distance < rect.width * 0.1717) {
            state.isDragging = true;
            state.beginPosition = {
              x: rect.left,
              y: rect.top
            };
            state.beginMousePosition = {
              x: pos.x,
              y: pos.y
            };
          }
        };
        var dragMouseMove = function (e) {
          if (state.isDragging) {
            var pos = lib.qhly_getEventPosition(e);
            if (lib.qhly_computeDistance(pos.x, pos.y, state.beginMousePosition.x, state.beginMousePosition.y) > 10) {
              var baisx = pos.x - state.beginMousePosition.x;
              var baisy = pos.y - state.beginMousePosition.y;
              var newx = state.beginPosition.x + baisx;
              var newy = state.beginPosition.y + baisy;
              dragonwin.style.left = newx.toFixed(3) + "px";
              dragonwin.style.top = newy.toFixed(3) + "px";
              //dragonhead.style.left = newx.toFixed(3)+"px";
              //dragonhead.style.top = newy.toFixed(3)+"px";
            }
            e.stopPropagation();
          }
        };
        var dragMouseUp = function (e) {
          if (state.isDragging) {
            var pos = lib.qhly_getEventPosition(e);
            var baisx = pos.x - state.beginMousePosition.x;
            var baisy = pos.y - state.beginMousePosition.y;
            var newx = state.beginPosition.x + baisx;
            var newy = state.beginPosition.y + baisy;
            dragonwin.style.left = newx.toFixed(3) + "px";
            dragonwin.style.top = newy.toFixed(3) + "px";
            //dragonhead.style.left = newx.toFixed(3)+"px";
            //dragonhead.style.top = newy.toFixed(3)+"px";
            game.saveConfig('qhly_dragonlocationValue', { x: dragonwin.style.left, y: dragonwin.style.top });
            delete state.isDragging;
            e.stopPropagation();
          }
        };
        var dragMouseCancel = function (e) {
          if (state.isDragging) {
            delete state.isDragging;
            e.stopPropagation();
          }
        };
        if (lib.config.touchscreen) {
          dragonwin.addEventListener('touchstart', dragMouseDown);
          dragonwin.addEventListener('touchend', dragMouseUp);
          dragonwin.addEventListener('touchmove', dragMouseMove);
          dragonwin.addEventListener('touchcancel', dragMouseCancel);
        } else {
          dragonwin.addEventListener('mousedown', dragMouseDown);
          dragonwin.addEventListener('mouseup', dragMouseUp);
          dragonwin.addEventListener('mousemove', dragMouseMove);
          dragonwin.addEventListener('mouseleave', dragMouseCancel);
        }
      }
      game.qhly_getSkinList(name, function (ret, list) {
        var pkg = game.qhly_foundPackage(name);
        if (!list) list = [];
        list.sort(function (a, b) {
          var orderA = game.qhly_getOrder(name, a, pkg);
          var orderB = game.qhly_getOrder(name, b, pkg);
          if (orderA > orderB) return 1;
          if (orderA == orderB) return 0;
          return -1;
        });
        var skinList = [null];
        if (list && list.length) {
          skinList.addArray(list);
        }
        state.skins = skinList;
        state.init();
        state.refreshSkins();
      }, false);

    };
}
