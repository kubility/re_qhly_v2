/**
 * small-window.js —— 视图渲染器（整块搬家，逻辑零修改）
 *
 * 重构说明：原 content.js 的巨型视图函数逐字搬入本文件，仅把 2 个闭包自由变量
 * 改为 deps 注入：QHLY_DEBUGMODE（原 635 行闭包 var=true）、qhly_stopdynamic
 * （player/lifecycle 局部函数，原裸名引用）。函数体其余部分一个字节未改。
 * 采用与 skin/data.js 相同的注册模式，game.qhly_xxx 挂载时机不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerSmallWindows(deps) {
    game.qhly_open_small_decade = function (name, from, ingame) {
      try {
        if (_status.qhly_open) return;
        _status.qhly_open = true;
        var cPlayer = from;
        if (!cPlayer) cPlayer = game.qhly_getCurrentPlayer(name)[0][0];
        //let rareceshi = ui.create.div('.qh-skinchange-rare', cPlayer);
        var background = ui.create.div('.qh-skinchange-background', document.body);
        var backgroundBack = ui.create.div('.qh-skinchange-background', background);
        var dialog = ui.create.div('.qh-skinchange-decade-dialog', background);
        if (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') dialog.classList.add('shousha');
        if (lib.config.qhly_lutou) dialog.setAttribute('data-outcrop-skin', 'on');
        //var exit = ui.create.div('.qh-skinchange-decade-exit', dialog);
        var cover = ui.create.div('.qh-skinchange-decade-cover', dialog);
        cover.setAttribute('data-visible', 1);
        cover.id = 'data-cover';
        var content1 = ui.create.div('.qh-skinchange-decade-area1', cover);
        content1.id = 'content1';
        var content2 = ui.create.div('.qh-skinchange-decade-area2', cover);
        content2.id = 'content2';
        var rArrow1 = ui.create.div('.qh-skinchange-decade-arrow', dialog);
        var lArrow1 = ui.create.div('.qh-skinchange-decade-arrow.left', dialog);
        var rArrow2 = ui.create.div('.qh-skinchange-decade-arrow', dialog);
        var lArrow2 = ui.create.div('.qh-skinchange-decade-arrow.left', dialog);
        var autoskin = ui.create.div('.qh-skinchange-decade-autoskin', dialog);
        ui.create.div('.qh-skinchange-decade-autoskinborder', autoskin);
        ui.create.div('.qh-skinchange-decade-autoskinitem', autoskin);
        var enlarge = ui.create.div('.qh-skinchange-decade-enlarge', dialog);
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
        var zhufu = ui.create.div('.qh-skinchange-decade-zhufu', dialog);
        var zhuskinBut = ui.create.div('.qh-zhuskin', zhufu);
        var fuskinBut = ui.create.div('.qh-fuskin', zhufu);
        if (cPlayer && cPlayer.name2) {
          dialog.setAttribute('data-double', true);
          if (cPlayer.name2 == name) {
            fuskinBut.classList.add('sel');
            cover.setAttribute('data-visible', 2);
          }
          else {
            zhuskinBut.classList.add('sel');
            cover.setAttribute('data-visible', 1);
          }
        }
        zhuskinBut.listen(function () {
          if (zhuskinBut.classList.contains('sel')) return;
          if (cPlayer && cPlayer.classList.contains('unseen') && cPlayer != game.me) return;
          fuskinBut.classList.remove('sel');
          zhuskinBut.classList.add('sel');
          cover.setAttribute('data-visible', 1);
          viewState1.refresh();
        })
        fuskinBut.listen(function () {
          if (fuskinBut.classList.contains('sel')) return;
          if (cPlayer && cPlayer.classList.contains('unseen2') && cPlayer != game.me) return;
          zhuskinBut.classList.remove('sel');
          fuskinBut.classList.add('sel');
          cover.setAttribute('data-visible', 2);
          viewState2.refresh();
        })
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
          for (var i = 0; i < viewState1.skinViews.length; i++) {
            if (viewState1.skinViews[i].dynamic && viewState1.skinViews[i].dynamic.renderer.postMessage) {
              viewState1.skinViews[i].dynamic.renderer.postMessage({
                message: "DESTROY",
                id: viewState1.skinViews[i].dynamic.id,
              })
              viewState1.skinViews[i].dynamic.renderer.capacity--;
            }
          }
          if (cPlayer && cPlayer.name2) {
            for (var i = 0; i < viewState2.skinViews.length; i++) {
              if (viewState2.skinViews[i].dynamic && viewState2.skinViews[i].dynamic.renderer.postMessage) {
                viewState2.skinViews[i].dynamic.renderer.postMessage({
                  message: "DESTROY",
                  id: viewState2.skinViews[i].dynamic.id,
                })
                viewState2.skinViews[i].dynamic.renderer.capacity--;
              }
            }
          }
          background.delete();
          game.qhly_playQhlyAudio('qhly_voc_dec_press', null, true);
          delete _status.qhly_open;
        };
        var viewState1 = {
          offset: 0,
          skinTotalWidth: 500,
          skinPerWidth: 120,
          skinGap: 42,
          skins: [],
          skinViews: [],
          visibleWidth: function () {
            var rect = cover.getBoundingClientRect();
            return rect.width;
          },
          cover: cover,
          content1: content1,
          refresh: function () {
            content1.style.width = Math.round(this.skinTotalWidth) + 'px';
            content1.style.left = Math.round(this.offset) + "px";
            if (this.skinTotalWidth + this.offset > 665 && this.cover.getAttribute('data-visible') == '1') this.rArrow.setAttribute('data-visiable', true);
            else {
              if (rTimer1) clearInterval(rTimer1);
              this.rArrow.setAttribute('data-visiable', false);
            }
            if (this.offset < 0 && this.cover.getAttribute('data-visible') == '1') this.lArrow.setAttribute('data-visiable', true);
            else {
              if (lTimer1) clearInterval(lTimer1);
              this.lArrow.setAttribute('data-visiable', false);
            }
          },
          rArrow: rArrow1,
          lArrow: lArrow1,
          refreshSkins: function () {
            for (var i = 0; i < this.skinViews.length; i++) {
              // var skinView = this.skinViews[i].avatar;
              var skin = this.skins[i];
              if (cPlayer && game.qhly_skinIs(cPlayer.name1, skin)) {
                //skinView.style.filter = "grayscale(0)";
                //skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
                this.skinViews[i].defaultskin.setAttribute('data-sel', true);
              } else {
                //skinView.style.filter = "grayscale(100%)";
                //skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
                this.skinViews[i].defaultskin.setAttribute('data-sel', false);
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
            if (!this.offset) this.offset = content1.offsetLeft;
            this.tempoffset = this.offset;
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
              this.content1.style.left = Math.round(this.tempoffset) + "px";
              if (this.skinTotalWidth + this.tempoffset > 665 && this.cover.getAttribute('data-visible') == '1') this.rArrow.setAttribute('data-visiable', true);
              else this.rArrow.setAttribute('data-visiable', false);
              if (this.tempoffset < 0 && this.cover.getAttribute('data-visible') == '1') this.lArrow.setAttribute('data-visiable', true);
              else this.lArrow.setAttribute('data-visiable', false);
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
              this.content1.style.left = Math.round(this.tempoffset) + "px";
            } else {
              this.cancelClick = false;
            }
            this.offset = this.tempoffset;
            this.previousX = this.mouseDownX;
            this.previousY = this.mouseDownY;
            delete this.mouseDownX;
            delete this.mouseDownY;
          }
        };
        if (cPlayer && cPlayer.name2) {
          var viewState2 = {
            offset: 0,
            skinTotalWidth: 500,
            skinPerWidth: 120,
            skinGap: 42,
            skins: [],
            skinViews: [],
            visibleWidth: function () {
              var rect = cover.getBoundingClientRect();
              return rect.width;
            },
            cover: cover,
            content2: content2,
            refresh: function () {
              content2.style.width = Math.round(this.skinTotalWidth) + 'px';
              content2.style.left = Math.round(this.offset) + "px";
              if (this.skinTotalWidth + this.offset > 665 && this.cover.getAttribute('data-visible') == '2') this.rArrow.setAttribute('data-visiable', true);
              else {
                if (rTimer2) clearInterval(rTimer2);
                this.rArrow.setAttribute('data-visiable', false);
              }
              if (this.offset < 0 && this.cover.getAttribute('data-visible') == '2') this.lArrow.setAttribute('data-visiable', true);
              else {
                if (lTimer2) clearInterval(lTimer2);
                this.lArrow.setAttribute('data-visiable', false);
              }
            },
            rArrow: rArrow2,
            lArrow: lArrow2,
            refreshSkins: function () {
              for (var i = 0; i < this.skinViews.length; i++) {
                // var skinView = this.skinViews[i].avatar;
                var skin = this.skins[i];
                if (cPlayer && game.qhly_skinIs(cPlayer.name2, skin)) {
                  //skinView.style.filter = "grayscale(0)";
                  //skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
                  this.skinViews[i].defaultskin.setAttribute('data-sel', true);
                } else {
                  //skinView.style.filter = "grayscale(100%)";
                  //skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
                  this.skinViews[i].defaultskin.setAttribute('data-sel', false);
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
              if (!this.offset) this.offset = content2.offsetLeft;
              this.tempoffset = this.offset;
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
                this.content2.style.left = Math.round(this.tempoffset) + "px";
                if (this.skinTotalWidth + this.tempoffset > 665 && this.cover.getAttribute('data-visible') == '2') this.rArrow.setAttribute('data-visiable', true);
                else this.rArrow.setAttribute('data-visiable', false);
                if (this.tempoffset < 0 && this.cover.getAttribute('data-visible') == '2') this.lArrow.setAttribute('data-visiable', true);
                else this.lArrow.setAttribute('data-visiable', false);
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
                this.content2.style.left = Math.round(this.tempoffset) + "px";

              } else {
                this.cancelClick = false;
              }
              this.offset = this.tempoffset;
              this.previousX = this.mouseDownX;
              this.previousY = this.mouseDownY;
              delete this.mouseDownX;
              delete this.mouseDownY;
            }
          }
        }
        var rTimer1 = null, lTimer1 = null, rTimer2 = null, lTimer2 = null;
        rArrow1.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          rTimer1 = setInterval(function () {
            viewState1.offset -= 20;
            if (viewState1.offset < 665 - viewState1.skinTotalWidth) {
              viewState1.offset = 665 - viewState1.skinTotalWidth;
              clearInterval(rTimer1);
            }
            viewState1.refresh();
          }, 50)
        });
        rArrow1.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(rTimer1);
        });
        lArrow1.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          lTimer1 = setInterval(function () {
            viewState1.offset += 20;
            if (viewState1.offset > 0) {
              clearInterval(lTimer1);
              viewState1.offset = 0;
            }
            viewState1.refresh();
          }, 50)
        });
        lArrow1.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(lTimer1);
        });
        rArrow2.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          rTimer2 = setInterval(function () {
            viewState2.offset -= 20;
            if (viewState2.offset < 665 - viewState2.skinTotalWidth) {
              viewState2.offset = 665 - viewState2.skinTotalWidth;
              clearInterval(rTimer2);
            }
            viewState2.refresh();
          }, 50)
        });
        rArrow2.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(rTimer2);
        });
        lArrow2.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          lTimer2 = setInterval(function () {
            viewState2.offset += 20;
            if (viewState2.offset > 0) {
              clearInterval(lTimer2);
              viewState2.offset = 0;
            }
            viewState2.refresh();
          }, 50)
        });
        lArrow2.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(lTimer2);
        });
        if (lib.config.touchscreen) {
          content1.addEventListener('touchstart', function (event) {
            if (event.touches && event.touches.length) {
              viewState1.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
            }
          });
          content1.addEventListener('touchend', function (event) {
            viewState1.handleMouseUp();
          });
          content1.addEventListener('touchcancel', function (event) {
            viewState1.handleMouseUp();
          });
          content1.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length)
              viewState1.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
          });
          content2.addEventListener('touchstart', function (event) {
            if (event.touches && event.touches.length) {
              viewState2.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
            }
          });
          content2.addEventListener('touchend', function (event) {
            viewState2.handleMouseUp();
          });
          content2.addEventListener('touchcancel', function (event) {
            viewState2.handleMouseUp();
          });
          content2.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length)
              viewState2.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
          });
        } else {
          content1.addEventListener('mousewheel', function (event) {
            viewState1.handleMouseDown(event.clientX, event.clientY);
            if (event.wheelDelta > 0) {
              viewState1.handleMouseMove(event.clientX - 30, event.clientY);
              viewState1.handleMouseUp(event.clientX - 30, event.clientY);
            } else {
              viewState1.handleMouseMove(event.clientX + 30, event.clientY);
              viewState1.handleMouseUp(event.clientX + 30, event.clientY);
            }
          });
          content1.addEventListener('mousedown', function (event) {
            viewState1.handleMouseDown(event.clientX, event.clientY);
          });
          content1.addEventListener('mouseup', function (event) {
            viewState1.handleMouseUp(event.clientX, event.clientY);
          });
          content1.addEventListener('mouseleave', function (event) {
            viewState1.handleMouseUp(event.clientX, event.clientY);
          });
          content1.addEventListener('mousemove', function (event) {
            viewState1.handleMouseMove(event.clientX, event.clientY);
          });
          content2.addEventListener('mousewheel', function (event) {
            viewState2.handleMouseDown(event.clientX, event.clientY);
            if (event.wheelDelta > 0) {
              viewState2.handleMouseMove(event.clientX - 30, event.clientY);
              viewState2.handleMouseUp(event.clientX - 30, event.clientY);
            } else {
              viewState2.handleMouseMove(event.clientX + 30, event.clientY);
              viewState2.handleMouseUp(event.clientX + 30, event.clientY);
            }
          });
          content2.addEventListener('mousedown', function (event) {
            viewState2.handleMouseDown(event.clientX, event.clientY);
          });
          content2.addEventListener('mouseup', function (event) {
            viewState2.handleMouseUp(event.clientX, event.clientY);
          });
          content2.addEventListener('mouseleave', function (event) {
            viewState2.handleMouseUp(event.clientX, event.clientY);
          });
          content2.addEventListener('mousemove', function (event) {
            viewState2.handleMouseMove(event.clientX, event.clientY);
          });
        }

        //-----------------------------------------主将---------------------------------------------
        var namex = cPlayer?cPlayer.name1:name;
        var playZhuDynamic = lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'always' ? false : true;
        game.qhly_getSkinList(namex, function (ret, list) {
          var pkg = game.qhly_foundPackage(namex);
          if (!list) list = [];
          list.sort(function (a, b) {
            var orderA = game.qhly_getOrder(namex, a, pkg);
            var orderB = game.qhly_getOrder(namex, b, pkg);
            if (orderA > orderB) return 1;
            if (orderA == orderB) return 0;
            return -1;
          });
          const path = pkg.skin.standard;//1
          var skinList = [null];
          if (list && list.length) {
            skinList.addArray(list);
          }
          var dynamicSkinList = [], bothSkin = [], singleDynamic = [];//2
          if (window.decadeUI) {
            if (decadeUI.dynamicSkin[namex]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[namex]);
            singleDynamic = [...dynamicSkinList];//单形态
            for (var i of skinList) {
              if (i) {
                let skin = i.substring(0, i.lastIndexOf('.'));
                if (dynamicSkinList.includes(skin)) {
                  bothSkin.push(skin);//双形态
                  singleDynamic.remove(skin);
                }
              }
            }
            if (dynamicSkinList) {
              if (lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'three' && dynamicSkinList.length > 3) playZhuDynamic = false;
              dynamicSkinList.forEach(function (value, index, array) {
                array[index] += '.jpg';
              });
              skinList = Array.from(new Set(skinList.concat(dynamicSkinList)));
              skinList.remove('经典形象.jpg');
            }
          }
          viewState1.skins = skinList;
          viewState1.skinTotalWidth = (viewState1.skinPerWidth + viewState1.skinGap) * skinList.length - viewState1.skinGap + 20;
          for (let i = 0; i < skinList.length; i++) {
            var skin = skinList[i];
            var skinView = ui.create.div('.qh-skinchange-decade-skin', content1);
            skinView.avatar = ui.create.div('.primary-avatar', skinView);
            var campWrap = ui.create.div('.qhcamp-wrap', skinView);
            if(cPlayer){
              campWrap.setAttribute("data-camp", cPlayer.group);
            }
            var playerDengjie = 'one';
            if (!lib.config['extension_千幻聆音_qhly_decadeDengjie'] || lib.config['extension_千幻聆音_qhly_decadeDengjie'] == 'auto') {
              if(cPlayer){
                switch (game.getRarity(cPlayer)) {
                  case 'common': playerDengjie = 'two'; break;
                  case 'junk': playerDengjie = 'one'; break;
                  case 'rare': playerDengjie = 'three'; break;
                  case 'epic': playerDengjie = 'four'; break;
                  default: playerDengjie = 'five';
                }
              }
            }
            else playerDengjie = lib.config['extension_千幻聆音_qhly_decadeDengjie'];
            campWrap.setAttribute("data-border-level", playerDengjie);
            ui.create.div('.qhcamp-back', campWrap);
            ui.create.div('.qhcamp-border', campWrap);
            var campName = ui.create.div('.qhcamp-name', campWrap);
            campName.style.backgroundImage = 'url("' + lib.qhly_path + 'assets/image/decoration/name_' + campWrap.getAttribute('data-camp') + '.png")';
            var avatarName = ui.create.div('.qhavatar-name', campWrap);
            avatarName.innerHTML = lib.qhly_slimName(name);//.replace(/<br>/g, '\n');
            var hpWrap = ui.create.div('.qhhp-wrap', skinView);
            hpWrap.setAttribute("data-border-level", playerDengjie);
            skinView.belowText = ui.create.div('.qh-skinchange-decade-skin-text', hpWrap);
            viewState1.skinViews.push(skinView);
            skinView.style.left = Math.round((viewState1.skinPerWidth + viewState1.skinGap) * i + 16) + "px";
            skinView.style.width = Math.round(viewState1.skinPerWidth) + "px";
            skinView.avatar.classList.add('qh-not-replace');
            //skinView.node = { avatar: skinView.avatar, name1: namex, avatar2: null, name2: null };
            //skinView.belowText = ui.create.div('.qh-skinchange-skin-text', skinView);
            skinView.defaultskin = ui.create.div('.qh-skinchange-skin-default', skinView);
            skinView.$dynamicWrap = ui.create.div('.qhdynamic-wrap', skinView);
            skinView.toImageBtn = ui.create.div('.qh-domtoimage', skinView);
            skinView.toImageBtn.addEventListener('click', function (e) {
              e.stopPropagation();
              game.qhly_dom2image(ingame, namex, this, path);
            });//3
            skinView.dynamicToggle = ui.create.div('.qh-skinchange-dynamicChange', skinView);
            if (!skin && dynamicSkinList.includes('经典形象.jpg')) skinView.dynamicToggle.setAttribute('toggle', true);
            if (skin && lib.config.qhly_skinset.djtoggle[namex]) {
              if (lib.config.qhly_skinset.djtoggle[namex][skin.substring(0, skin.lastIndexOf('.'))]) skinView.dynamicToggle.classList.add('jing');
            }
            skinView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
              if (this.classList.contains('jing')) {
                this.classList.remove('jing');
                if (playZhuDynamic) game.qhly_changeDynamicSkin(this.parentNode, this.parentNode.belowText.innerText, namex);
                //game.qhly_changeDynamicSkin(cPlayer, this.parentNode.belowText.innerText, namex);
                if (lib.config.qhly_skinset.djtoggle[namex] && lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText]) delete lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText];
              }
              else {
                this.classList.add('jing');
                if (playZhuDynamic && this.parentNode.stopDynamic) this.parentNode.stopDynamic();

                //cPlayer.stopDynamic(true, false);

                if (!lib.config.qhly_skinset.djtoggle[namex]) lib.config.qhly_skinset.djtoggle[namex] = {};
                lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText] = true;
              }
              game.qhlySyncConfig();
            });
            //var dynamicPlayer = ui.create.div('.animation-player', skinView.$dynamicWrap);
            if (skin) {
              var str = skin.substring(0, skin.lastIndexOf('.'));
              if (bothSkin.includes(str)) skinView.dynamicToggle.setAttribute('toggle', true);
              if (singleDynamic.includes(str) && lib.config['extension_千幻聆音_qhly_dom2image']) skinView.toImageBtn.setAttribute('single', true);//打开快照
              var info = game.qhly_getSkinInfo(namex, skin);
              if (info) {
                skinView.belowText.innerHTML = info.translation;
              }
              if ((!lib.config.qhly_skinset.djtoggle[namex] || lib.config.qhly_skinset.djtoggle[namex] && !lib.config.qhly_skinset.djtoggle[namex][skin.substring(0, skin.lastIndexOf('.'))]) && window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[namex] && Object.keys(decadeUI.dynamicSkin[namex]).includes(info.translation)) {
                if (playZhuDynamic) game.qhly_changeDynamicSkin(skinView, info.translation, namex);
              }
              //game.qhly_showSkinQua(skinView, skin);

              //if (info.translation == lib.config.qhly_skinset.skin[name].substring(0, 4)) game.qhly_changeDynamicSkin(skinView, name);
            } else {
              skinView.belowText.innerHTML = "经典形象";
              if (dynamicSkinList.includes('经典形象.jpg') && playZhuDynamic) game.qhly_changeDynamicSkin(skinView, '经典形象', namex);
            }
            var skinQua = ui.create.div('.qhly-skinQua-decade', skinView);
            var skininfo = game.qhly_getSkinInfo(namex, skin, game.qhly_foundPackage(namex));
            var level = skininfo.level;
            var style = skininfo.levelStyle;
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
            if (skin) {
              if (lib.qhly_level[namex + '_' + skin]) {
                level = lib.qhly_level[namex + '_' + skin];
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
              } else {
                skinQua.hide();
              }
            } else {
              skinQua.hide();
            }
            // var skinQua = ui.create.div('', skinView);
            // skinQua.style.cssText = 'width:70%;height:29%;left:14%;top:61%;background-size:100% 100%;background-repeat:no-repeat;z-index:88;point-events:none';
            // skinQua.style['background-image'] = 'url(' + lib.qhly_path+'theme/decade/dc_' + game.qhly_getSkinLevel(namex, skin, true) + '.png)';
            if (game.qhly_skinIs(namex, skin)) {
              //skinView.style.filter = "grayscale(0)";
              //skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
              skinView.defaultskin.setAttribute('data-sel', true);
              if (skinView.offsetLeft > 600) viewState1.offset = 614 - skinView.offsetLeft;
            } else {
              //skinView.style.filter = "grayscale(100%)";
              //skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
              skinView.defaultskin.setAttribute('data-sel', false);
            }
            (function (name, skin, view) {
              view.listen(function () {
                if (viewState1.cancelClick) return;
                game.qhly_setCurrentSkin(namex, skin, function () {
                  viewState1.refreshSkins();
                  //if (view.dynamicToggle && view.dynamicToggle.classList && !view.dynamicToggle.classList.contains('jing')) {
                  game.qhly_changeDynamicSkin(namex);
                  //}
                  if (lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && cPlayer) cPlayer.playChangeSkinEffect(false);
                  game.qhlySyncConfig();
                  if (lib.config.qhly_smallwinclosewhenchange) {
                    exitListener();
                  }
                }, true);

              });
            })(namex, skin, skinView);
            if (skin) {
              let file = game.qhly_getSkinFile(namex, skin);
              let skinView2 = skinView.avatar;
              // 直接尝试加载图片，如果失败则使用备用方案
              const img = new Image();
              img.onload = function() {
                  skinView2.qhly_origin_setBackgroundImage(file);
              };
              img.onerror = function() {
                  let prefix = pkg.prefix;
                  if (typeof prefix == 'function') {
                    prefix = prefix(namex);
                  }
                  if (lib.config.qhly_noSkin == 'origin') skinView2.qhly_origin_setBackgroundImage(prefix + namex + '.jpg');//原画
                  else skinView2.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
              };
              img.src = lib.assetURL + file;
            } else {
              skinView.avatar.qhly_origin_setBackground(namex, 'character');
            }
          }
          viewState1.refresh();
        }, false);

        //--------------------------------------副将---------------------------------------------
        if (cPlayer && cPlayer.name2) {
          var namey = cPlayer.name2;
          var playFuDynamic = lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'always' ? false : true;
          game.qhly_getSkinList(namey, function (ret, list) {
            var pkg = game.qhly_foundPackage(namey);
            if (!list) list = [];
            list.sort(function (a, b) {
              var orderA = game.qhly_getOrder(namey, a, pkg);
              var orderB = game.qhly_getOrder(namey, b, pkg);
              if (orderA > orderB) return 1;
              if (orderA == orderB) return 0;
              return -1;
            });
            const path = pkg.skin.standard;
            var skinList = [null];
            if (list && list.length) {
              skinList.addArray(list);
            }
            var dynamicSkinList = [], bothSkin = [], singleDynamic = [];
            if (window.decadeUI) {
              if (decadeUI.dynamicSkin[namey]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[namey]);
              singleDynamic = [...dynamicSkinList];//单形态
              for (var i of skinList) {
                if (i) {
                  var skin = i.substring(0, i.lastIndexOf('.'));
                  if (dynamicSkinList.includes(skin)) {
                    bothSkin.push(skin);//双形态
                    singleDynamic.remove(skin);
                  }
                }
              }
              if (dynamicSkinList) {
                if (lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'three' && dynamicSkinList.length > 3) playFuDynamic = false;
                dynamicSkinList.forEach(function (value, index, array) {
                  array[index] += '.jpg';
                })
                skinList = Array.from(new Set(skinList.concat(dynamicSkinList)));
                skinList.remove('经典形象.jpg');
              }
            }
            viewState2.skins = skinList;
            viewState2.skinTotalWidth = (viewState2.skinPerWidth + viewState2.skinGap) * skinList.length - viewState2.skinGap + 20;
            for (let i = 0; i < skinList.length; i++) {
              var skin = skinList[i];
              var skinView = ui.create.div('.qh-skinchange-decade-skin', content2);
              skinView.avatar = ui.create.div('.primary-avatar', skinView);
              var campWrap = ui.create.div('.qhcamp-wrap', skinView);
              if(cPlayer){
                campWrap.setAttribute("data-camp", cPlayer.group);
              }
              var playerDengjie = 'one';
              if (!lib.config['extension_千幻聆音_qhly_decadeDengjie'] || lib.config['extension_千幻聆音_qhly_decadeDengjie'] == 'auto') {
                if(cPlayer){
                  switch (game.getRarity(cPlayer)) {
                    case 'common': playerDengjie = 'two'; break;
                    case 'junk': playerDengjie = 'one'; break;
                    case 'rare': playerDengjie = 'three'; break;
                    case 'epic': playerDengjie = 'four'; break;
                    default: playerDengjie = 'five';
                  }
                }
              }
              else playerDengjie = lib.config['extension_千幻聆音_qhly_decadeDengjie'];
              campWrap.setAttribute("data-border-level", playerDengjie);
              ui.create.div('.qhcamp-back', campWrap);
              ui.create.div('.qhcamp-border', campWrap);
              var campName = ui.create.div('.qhcamp-name', campWrap);
              campName.style.backgroundImage = 'url("' + lib.qhly_path + 'assets/image/decoration/name_' + campWrap.getAttribute('data-camp') + '.png")';
              var avatarName = ui.create.div('.qhavatar-name', campWrap);
              avatarName.innerHTML = lib.qhly_slimName(namey);//.replace(/<br>/g, '\n');
              var hpWrap = ui.create.div('.qhhp-wrap', skinView);
              hpWrap.setAttribute("data-border-level", playerDengjie);
              skinView.belowText = ui.create.div('.qh-skinchange-decade-skin-text', hpWrap);

              viewState2.skinViews.push(skinView);
              skinView.style.left = Math.round((viewState2.skinPerWidth + viewState2.skinGap) * i + 16) + "px";
              skinView.style.width = Math.round(viewState2.skinPerWidth) + "px";
              skinView.avatar.classList.add('qh-not-replace');
              //skinView.node = { avatar: skinView.avatar, name1: namey }
              //skinView.belowText = ui.create.div('.qh-skinchange-skin-text', skinView);
              skinView.defaultskin = ui.create.div('.qh-skinchange-skin-default', skinView);
              skinView.$dynamicWrap = ui.create.div('.qhdynamic-wrap', skinView);
              skinView.toImageBtn = ui.create.div('.qh-domtoimage', skinView);
              skinView.toImageBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                game.qhly_dom2image(ingame, namey, this, path);
              });
              skinView.dynamicToggle = ui.create.div('.qh-skinchange-dynamicChange', skinView);
              if (skin && bothSkin.includes(skin.substring(0, skin.lastIndexOf('.')))) skinView.dynamicToggle.setAttribute('toggle', true);
              if (!skin && dynamicSkinList.includes('经典形象.jpg')) skinView.dynamicToggle.setAttribute('toggle', true);
              if (skin && lib.config.qhly_skinset.djtoggle[namey]) {
                if (lib.config.qhly_skinset.djtoggle[namey][skin.substring(0, skin.lastIndexOf('.'))]) skinView.dynamicToggle.classList.add('jing');
              }
              skinView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
                if (this.classList.contains('jing')) {
                  this.classList.remove('jing');
                  if (playFuDynamic) game.qhly_changeDynamicSkin(this.parentNode, this.parentNode.belowText.innerText, namey);
                  //game.qhly_changeDynamicSkin(cPlayer, this.parentNode.belowText.innerText, namey, true);
                  if (lib.config.qhly_skinset.djtoggle[namey] && lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText]) delete lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText];
                }
                else {
                  this.classList.add('jing');
                  if (playFuDynamic && this.parentNode.stopDynamic) this.parentNode.stopDynamic();
                  //if(decadeUI.CUR_DYNAMIC) decadeUI.CUR_DYNAMIC--;
                  //cPlayer.stopDynamic(false, true);
                  //if(decadeUI.CUR_DYNAMIC) decadeUI.CUR_DYNAMIC--;
                  if (!lib.config.qhly_skinset.djtoggle[namey]) lib.config.qhly_skinset.djtoggle[namey] = {};
                  lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText] = true;
                }
                game.qhlySyncConfig();
              });

              //var dynamicPlayer = ui.create.div('.animation-player', skinView.$dynamicWrap);
              if (skin) {
                var str = skin.substring(0, skin.lastIndexOf('.'));
                if (bothSkin.includes(str)) skinView.dynamicToggle.setAttribute('toggle', true);
                if (singleDynamic.includes(str) && lib.config['extension_千幻聆音_qhly_dom2image']) skinView.toImageBtn.setAttribute('single', true);//打开快照
                var info = game.qhly_getSkinInfo(namey, skin);
                if (info) {
                  skinView.belowText.innerHTML = info.translation;
                }
                if ((!lib.config.qhly_skinset.djtoggle[namey] || lib.config.qhly_skinset.djtoggle[namey] && !lib.config.qhly_skinset.djtoggle[namey][skin.substring(0, skin.lastIndexOf('.'))]) && window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[namey] && Object.keys(decadeUI.dynamicSkin[namey]).includes(info.translation)) {
                  if (playFuDynamic) game.qhly_changeDynamicSkin(skinView, info.translation, namey, true);
                }
                //game.qhly_showSkinQua(skinView, skin);

                //if (info.translation == lib.config.qhly_skinset.skin[name].substring(0, 4)) game.qhly_changeDynamicSkin(skinView, name);
              } else {
                skinView.belowText.innerHTML = "经典形象";
                if (dynamicSkinList.includes('经典形象.jpg') && playFuDynamic) game.qhly_changeDynamicSkin(skinView, '经典形象', namey);
              }
              var skinQua = ui.create.div('.qhly-skinQua-decade', skinView);
              var skininfo = game.qhly_getSkinInfo(namey, skin, game.qhly_foundPackage(namey));
              var level = skininfo.level;
              var style = skininfo.levelStyle;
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
              if (skin) {
                if (lib.qhly_level[namey + '_' + skin]) {
                  level = lib.qhly_level[namey + '_' + skin];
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
                } else {
                  skinQua.hide();
                }
              } else {
                skinQua.hide();
              }
              if (game.qhly_skinIs(namey, skin)) {
                //skinView.style.filter = "grayscale(0)";
                //skinView.belowText.style.textShadow = '.2rem 0rem .5rem red,-.2rem 0rem .5rem red,0rem .2rem .5rem red,0rem -.2rem .5rem red';
                skinView.defaultskin.setAttribute('data-sel', true);
                if (skinView.offsetLeft > 600) viewState2.offset = 614 - skinView.offsetLeft;
              } else {
                //skinView.style.filter = "grayscale(100%)";
                //skinView.belowText.style.textShadow = '.2rem 0rem .5rem blue,-.2rem 0rem .5rem blue,0rem .2rem .5rem blue,0rem -.2rem .5rem blue';
                skinView.defaultskin.setAttribute('data-sel', false);
              }
              (function (name, skin, view) {
                view.listen(function () {
                  if (viewState2.cancelClick) return;
                  game.qhly_setCurrentSkin(namey, skin, function () {
                    viewState2.refreshSkins();
                    //if (view.dynamicToggle && view.dynamicToggle.classList && !view.dynamicToggle.classList.contains('jing')) {
                    game.qhly_changeDynamicSkin(namey, null, null, true);
                    //}
                    if (lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && cPlayer) cPlayer.playChangeSkinEffect(true);
                    game.qhlySyncConfig();
                    if (lib.config.qhly_smallwinclosewhenchange) {
                      exitListener();
                    }
                  }, true);

                });
              })(namey, skin, skinView);
              if (skin) {
                let file = game.qhly_getSkinFile(namey, skin);
                let skinView2 = skinView.avatar;
                // 直接尝试加载图片，如果失败则使用备用方案
                const img = new Image();
                img.onload = function() {
                    skinView2.qhly_origin_setBackgroundImage(file);
                };
                img.onerror = function() {
                    var prefix = pkg.prefix;
                    if (typeof prefix == 'function') {
                      prefix = prefix(namey);
                    }
                    if (lib.config.qhly_noSkin == 'origin') skinView2.qhly_origin_setBackgroundImage(prefix + namey + '.jpg');//原画
                    else skinView2.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
                };
                img.src = lib.assetURL + file;
              } else {
                skinView.avatar.qhly_origin_setBackground(namey, 'character');
              }
            }
            viewState2.refresh();
          }, false);
        }

        backgroundBack.listen(function (event) {
          exitListener();
        });
        //exit.listen(exitListener);
        enlarge.listen(function () {
          exitListener();
          game.qhly_open_new(name, 'skill', ingame);
        });
      } catch (e) {
        if (deps.QHLY_DEBUGMODE) {
          throw e;
        }
      }
    };

    game.qhly_open_small_shousha = function (name, from, ingame) {
      try {
        if (_status.qhly_open) return;
        _status.qhly_open = true;
        var cPlayer = from;
        if (!cPlayer && ingame) cPlayer = ingame.parentNode;
        else cPlayer = game.qhly_getCurrentPlayer(name)[0][0];
        var background = ui.create.div('.qh-skinchange-background', document.body);
        var backgroundBack = ui.create.div('.qh-skinchange-shousha-background', background);
        var dialog = ui.create.div('.qh-skinchange-shousha-dialog', background);
        if (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') dialog.classList.add('shousha');
        if (lib.config.qhly_lutou) dialog.setAttribute('data-outcrop-skin', 'on');
        //var exit = ui.create.div('.qh-skinchange-shousha-exit', dialog);
        var cover = ui.create.div('.qh-skinchange-shousha-cover', dialog);
        cover.setAttribute('data-visible', 1);
        cover.id = 'data-cover';
        var content1 = ui.create.div('.qh-skinchange-shousha-area1', cover);
        content1.id = 'content1';
        var content2 = ui.create.div('.qh-skinchange-shousha-area2', cover);
        content2.id = 'content2';
        var rArrow1 = ui.create.div('.qh-skinchange-shousha-arrow', dialog);
        var lArrow1 = ui.create.div('.qh-skinchange-shousha-arrow.left', dialog);
        var rArrow2 = ui.create.div('.qh-skinchange-shousha-arrow', dialog);
        var lArrow2 = ui.create.div('.qh-skinchange-shousha-arrow.left', dialog);
        var autoskin = ui.create.div('.qh-skinchange-shousha-autoskin', dialog);
        ui.create.div('.qh-skinchange-shousha-autoskinborder', autoskin);
        ui.create.div('.qh-skinchange-shousha-autoskinitem', autoskin);
        var enlarge = ui.create.div('.qh-skinchange-shousha-enlarge', dialog);
        enlarge.innerHTML = '切换至大页面';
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
        var zhufu = ui.create.div('.qh-skinchange-shousha-zhufu', dialog);
        var zhuskinBut = ui.create.div('.qh-zhuskin', zhufu);
        var fuskinBut = ui.create.div('.qh-fuskin', zhufu);
        if (cPlayer && cPlayer.name2) {
          dialog.setAttribute('data-double', true);
          if (cPlayer.name2 == name) {
            fuskinBut.classList.add('sel');
            cover.setAttribute('data-visible', 2);
          }
          else {
            zhuskinBut.classList.add('sel');
            cover.setAttribute('data-visible', 1);
          }
        }
        zhuskinBut.listen(function () {
          if (zhuskinBut.classList.contains('sel')) return;
          if (cPlayer && cPlayer.classList.contains('unseen') && cPlayer != game.me) return;
          game.qhly_playQhlyAudio('qhly_voc_click2', null, true);
          fuskinBut.classList.remove('sel');
          zhuskinBut.classList.add('sel');
          cover.setAttribute('data-visible', 1);
          if (Math.round(viewState1.skinTotalWidth) >= viewState1.visibleWidth()) cover.setAttribute('data-overstep', true);
          else cover.setAttribute('data-overstep', false);
          lArrow2.setAttribute('data-visiable', false);
          rArrow2.setAttribute('data-visiable', false);
          viewState1.refresh();
        })
        fuskinBut.listen(function () {
          if (fuskinBut.classList.contains('sel')) return;
          if (cPlayer && cPlayer.classList.contains('unseen2') && cPlayer != game.me) return;
          game.qhly_playQhlyAudio('qhly_voc_click2', null, true);
          zhuskinBut.classList.remove('sel');
          fuskinBut.classList.add('sel');
          cover.setAttribute('data-visible', 2);
          if (Math.round(viewState2.skinTotalWidth) >= viewState2.visibleWidth()) cover.setAttribute('data-overstep', true);
          else cover.setAttribute('data-overstep', false);
          lArrow1.setAttribute('data-visiable', false);
          rArrow1.setAttribute('data-visiable', false);
          viewState2.refresh();
        })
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
          for (var i = 0; i < viewState1.skinViews.length; i++) {
            if (viewState1.skinViews[i].dynamic && viewState1.skinViews[i].dynamic.renderer.postMessage) {
              viewState1.skinViews[i].dynamic.renderer.postMessage({
                message: "DESTROY",
                id: viewState1.skinViews[i].dynamic.id,
              })
              viewState1.skinViews[i].dynamic.renderer.capacity--;
            }
          }
          if (cPlayer && cPlayer.name2) {
            for (var i = 0; i < viewState2.skinViews.length; i++) {
              if (viewState2.skinViews[i].dynamic && viewState2.skinViews[i].dynamic.renderer.postMessage) {
                viewState2.skinViews[i].dynamic.renderer.postMessage({
                  message: "DESTROY",
                  id: viewState2.skinViews[i].dynamic.id,
                });
                viewState2.skinViews[i].dynamic.renderer.capacity--;
              }
            }
          }
          background.delete();
          game.qhly_playQhlyAudio('qhly_voc_dec_press', null, true);
          delete _status.qhly_open;
        };
        var viewState1 = {
          offset: 0,
          skinTotalWidth: 500,
          skinPerWidth: 128,
          skinGap: 30,
          skins: [],
          skinViews: [],
          visibleWidth: function () {
            var rect = cover.getBoundingClientRect();
            return rect.width;
          },
          cover: cover,
          content1: content1,
          refresh: function () {
            if (!this.offset) this.offset = 0;
            content1.style.width = Math.round(this.skinTotalWidth) + 'px';
            content1.style.left = Math.round(this.offset) + "px";
            if (this.skinTotalWidth + this.offset > this.visibleWidth() && this.cover.getAttribute('data-visible') == '1') this.rArrow.setAttribute('data-visiable', true);
            else {
              if (rTimer1) clearInterval(rTimer1);
              this.rArrow.setAttribute('data-visiable', false);
            }
            if (this.offset < 0 && this.cover.getAttribute('data-visible') == '1') this.lArrow.setAttribute('data-visiable', true);
            else {
              if (lTimer1) clearInterval(lTimer1);
              this.lArrow.setAttribute('data-visiable', false);
            }
          },
          rArrow: rArrow1,
          lArrow: lArrow1,
          refreshSkins: function () {
            for (var i = 0; i < this.skinViews.length; i++) {
              var skin = this.skins[i];
              if (cPlayer && game.qhly_skinIs(cPlayer.name1, skin)) {
                this.skinViews[i].defaultskin.setAttribute('data-sel', true);
              } else {
                this.skinViews[i].defaultskin.setAttribute('data-sel', false);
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
            if (!this.offset) this.offset = content1.offsetLeft;
            this.tempoffset = this.offset;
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
              this.content1.style.left = Math.round(this.tempoffset) + "px";
              if (this.skinTotalWidth + this.tempoffset > this.visibleWidth() && this.cover.getAttribute('data-visible') == '1') this.rArrow.setAttribute('data-visiable', true);
              else this.rArrow.setAttribute('data-visiable', false);
              if (this.tempoffset < 0 && this.cover.getAttribute('data-visible') == '1') this.lArrow.setAttribute('data-visiable', true);
              else this.lArrow.setAttribute('data-visiable', false);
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
              this.content1.style.left = Math.round(this.tempoffset) + "px";
            } else {
              this.cancelClick = false;
            }
            this.offset = this.tempoffset;
            this.previousX = this.mouseDownX;
            this.previousY = this.mouseDownY;
            delete this.mouseDownX;
            delete this.mouseDownY;
          }
        };
        if (cPlayer && cPlayer.name2) {
          var viewState2 = {
            offset: 0,
            skinTotalWidth: 500,
            skinPerWidth: 128,
            skinGap: 30,
            skins: [],
            skinViews: [],
            visibleWidth: function () {
              var rect = cover.getBoundingClientRect();
              return rect.width;
            },
            cover: cover,
            content2: content2,
            refresh: function () {
              if (!this.offset) this.offset = 0;
              content2.style.width = Math.round(this.skinTotalWidth) + 'px';
              content2.style.left = Math.round(this.offset) + "px";
              if (this.skinTotalWidth + this.offset > this.visibleWidth() && this.cover.getAttribute('data-visible') == '2') this.rArrow.setAttribute('data-visiable', true);
              else {
                if (rTimer2) clearInterval(rTimer2);
                this.rArrow.setAttribute('data-visiable', false);
              }
              if (this.offset < 0 && this.cover.getAttribute('data-visible') == '2') this.lArrow.setAttribute('data-visiable', true);
              else {
                if (lTimer2) clearInterval(lTimer2);
                this.lArrow.setAttribute('data-visiable', false);
              }
            },
            rArrow: rArrow2,
            lArrow: lArrow2,
            refreshSkins: function () {
              for (var i = 0; i < this.skinViews.length; i++) {
                var skin = this.skins[i];
                if (cPlayer && game.qhly_skinIs(cPlayer.name2, skin)) {
                  this.skinViews[i].defaultskin.setAttribute('data-sel', true);
                } else {
                  this.skinViews[i].defaultskin.setAttribute('data-sel', false);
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
              if (!this.offset) this.offset = content2.offsetLeft;
              this.tempoffset = this.offset;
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

                this.content2.style.left = Math.round(this.tempoffset) + "px";
                if (this.skinTotalWidth + this.tempoffset > this.visibleWidth() && this.cover.getAttribute('data-visible') == '2') this.rArrow.setAttribute('data-visiable', true);
                else this.rArrow.setAttribute('data-visiable', false);
                if (this.tempoffset < 0 && this.cover.getAttribute('data-visible') == '2') this.lArrow.setAttribute('data-visiable', true);
                else this.lArrow.setAttribute('data-visiable', false);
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
                this.content2.style.left = Math.round(this.tempoffset) + "px";
              } else {
                this.cancelClick = false;
              }
              this.offset = this.tempoffset;
              this.previousX = this.mouseDownX;
              this.previousY = this.mouseDownY;
              delete this.mouseDownX;
              delete this.mouseDownY;
            }
          }
        }
        var rTimer1 = null, lTimer1 = null, rTimer2 = null, lTimer2 = null;
        rArrow1.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          rTimer1 = setInterval(function () {
            viewState1.offset -= 20;
            if (viewState1.offset < 665 - viewState1.skinTotalWidth) {
              viewState1.offset = 665 - viewState1.skinTotalWidth;
              clearInterval(rTimer1);
            }
            viewState1.refresh();
          }, 50)
        });
        rArrow1.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(rTimer1);
        });
        lArrow1.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          lTimer1 = setInterval(function () {
            viewState1.offset += 20;
            if (viewState1.offset > 0) {
              clearInterval(lTimer1);
              viewState1.offset = 0;
            }
            viewState1.refresh();
          }, 50)
        });
        lArrow1.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(lTimer1);
        });
        rArrow2.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          rTimer2 = setInterval(function () {
            viewState2.offset -= 20;
            if (viewState2.offset < 665 - viewState2.skinTotalWidth) {
              viewState2.offset = 665 - viewState2.skinTotalWidth;
              clearInterval(rTimer2);
            }
            viewState2.refresh();
          }, 50)
        });
        rArrow2.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(rTimer2);
        });
        lArrow2.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          lTimer2 = setInterval(function () {
            viewState2.offset += 20;
            if (viewState2.offset > 0) {
              clearInterval(lTimer2);
              viewState2.offset = 0;
            }
            viewState2.refresh();
          }, 50)
        });
        lArrow2.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(lTimer2);
        });
        if (lib.config.touchscreen) {
          content1.addEventListener('touchstart', function (event) {
            if (event.touches && event.touches.length) {
              viewState1.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
            }
          });
          content1.addEventListener('touchend', function (event) {
            viewState1.handleMouseUp();
          });
          content1.addEventListener('touchcancel', function (event) {
            viewState1.handleMouseUp();
          });
          content1.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length)
              viewState1.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
          });
          content2.addEventListener('touchstart', function (event) {
            if (event.touches && event.touches.length) {
              viewState2.handleMouseDown(event.touches[0].clientX, event.touches[0].clientY);
            }
          });
          content2.addEventListener('touchend', function (event) {
            viewState2.handleMouseUp();
          });
          content2.addEventListener('touchcancel', function (event) {
            viewState2.handleMouseUp();
          });
          content2.addEventListener('touchmove', function (event) {
            if (event.touches && event.touches.length)
              viewState2.handleMouseMove(event.touches[0].clientX, event.touches[0].clientY);
          });
        } else {
          content1.addEventListener('mousewheel', function (event) {
            viewState1.handleMouseDown(event.clientX, event.clientY);
            if (event.wheelDelta > 0) {
              viewState1.handleMouseMove(event.clientX - 30, event.clientY);
              viewState1.handleMouseUp(event.clientX - 30, event.clientY);
            } else {
              viewState1.handleMouseMove(event.clientX + 30, event.clientY);
              viewState1.handleMouseUp(event.clientX + 30, event.clientY);
            }
          });
          content1.addEventListener('mousedown', function (event) {
            viewState1.handleMouseDown(event.clientX, event.clientY);
          });
          content1.addEventListener('mouseup', function (event) {
            viewState1.handleMouseUp(event.clientX, event.clientY);
          });
          content1.addEventListener('mouseleave', function (event) {
            viewState1.handleMouseUp(event.clientX, event.clientY);
          });
          content1.addEventListener('mousemove', function (event) {
            viewState1.handleMouseMove(event.clientX, event.clientY);
          });
          content2.addEventListener('mousewheel', function (event) {
            viewState2.handleMouseDown(event.clientX, event.clientY);
            if (event.wheelDelta > 0) {
              viewState2.handleMouseMove(event.clientX - 30, event.clientY);
              viewState2.handleMouseUp(event.clientX - 30, event.clientY);
            } else {
              viewState2.handleMouseMove(event.clientX + 30, event.clientY);
              viewState2.handleMouseUp(event.clientX + 30, event.clientY);
            }
          });
          content2.addEventListener('mousedown', function (event) {
            viewState2.handleMouseDown(event.clientX, event.clientY);
          });
          content2.addEventListener('mouseup', function (event) {
            viewState2.handleMouseUp(event.clientX, event.clientY);
          });
          content2.addEventListener('mouseleave', function (event) {
            viewState2.handleMouseUp(event.clientX, event.clientY);
          });
          content2.addEventListener('mousemove', function (event) {
            viewState2.handleMouseMove(event.clientX, event.clientY);
          });
        }

        //-----------------------------------------主将---------------------------------------------
        var namex = cPlayer?cPlayer.name1:name;
        var playZhuDynamic = lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'always' ? false : true;
        game.qhly_getSkinList(namex, function (ret, list) {
          var pkg = game.qhly_foundPackage(namex);
          if (!list) list = [];
          list.sort(function (a, b) {
            var orderA = game.qhly_getOrder(namex, a, pkg);
            var orderB = game.qhly_getOrder(namex, b, pkg);
            if (orderA > orderB) return 1;
            if (orderA == orderB) return 0;
            return -1;
          });
          const path = pkg.skin.standard;//1
          var skinList = [null];
          if (list && list.length) {
            skinList.addArray(list);
          }
          var dynamicSkinList = [], bothSkin = [], singleDynamic = [];//2
          if (window.decadeUI) {
            if (decadeUI.dynamicSkin[namex]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[namex]);
            singleDynamic = [...dynamicSkinList];//单形态
            for (var i of skinList) {
              if (i) {
                var skin = i.substring(0, i.lastIndexOf('.'));
                if (dynamicSkinList.includes(skin)) {
                  bothSkin.push(skin);//双形态
                  singleDynamic.remove(skin);
                }
              }
            }
            if (dynamicSkinList) {
              if (lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'three' && dynamicSkinList.length > 3) playZhuDynamic = false;
              dynamicSkinList.forEach(function (value, index, array) {
                array[index] += '.jpg';
              })
              skinList = Array.from(new Set(skinList.concat(dynamicSkinList)));
              skinList.remove('经典形象.jpg');
            }
          }
          viewState1.skins = skinList;
          viewState1.skinTotalWidth = (viewState1.skinPerWidth + viewState1.skinGap) * skinList.length - viewState1.skinGap + 20;
          for (let i = 0; i < skinList.length; i++) {
            var skin = skinList[i];
            var skinView = ui.create.div('.qh-skinchange-shousha-skin', content1);
            skinView.avatar = ui.create.div('.primary-avatar', skinView);
            var campWrap = ui.create.div('.qhcamp-wrap.shousha', skinView);
            if(cPlayer){
            campWrap.setAttribute("data-camp", cPlayer.group);
            }
            skinView.campBack = ui.create.div('.qhcamp-shousha-back', skinView);
            skinView.campBack.setAttribute('data-pinzhi', game.qhly_getSkinLevel(namex, skin));
            var campName = ui.create.div('.qhcamp-name', campWrap);
            campName.style.backgroundImage = 'url("' + lib.qhly_path + 'assets/image/decoration/name_' + campWrap.getAttribute('data-camp') + '.png")';
            var avatarName = ui.create.div('.qhavatar-name', campWrap);
            avatarName.innerHTML = lib.qhly_slimName(namex);//.replace(/<br>/g, '\n');
            var hpWrap = ui.create.div('.qhhp-shousha-wrap', skinView);
            skinView.belowText = ui.create.div('.qh-skinchange-shousha-skin-text', hpWrap);
            viewState1.skinViews.push(skinView);
            skinView.style.left = Math.round((viewState1.skinPerWidth + viewState1.skinGap) * i + 16) + "px";
            skinView.style.width = Math.round(viewState1.skinPerWidth) + "px";
            skinView.avatar.classList.add('qh-not-replace');
            skinView.defaultskin = ui.create.div('.qh-skinchange-skin-shousha-default', skinView);
            skinView.$dynamicWrap = ui.create.div('.qhdynamic-shousha-wrap', skinView);
            skinView.toImageBtn = ui.create.div('.qh-domtoimage', skinView);
            skinView.toImageBtn.addEventListener('click', function (e) {
              e.stopPropagation();
              game.qhly_dom2image(ingame, namex, this, path);
            });//3
            skinView.dynamicToggle = ui.create.div('.qh-skinchange-shousha-dynamicChange', skinView);
            //if (skin && bothSkin.includes(skin.substring(0, skin.lastIndexOf('.')))) skinView.dynamicToggle.setAttribute('toggle', true);
            if (!skin && dynamicSkinList.includes('经典形象.jpg')) skinView.dynamicToggle.setAttribute('toggle', true);
            if (skin && lib.config.qhly_skinset.djtoggle[namex]) {
              if (lib.config.qhly_skinset.djtoggle[namex][skin.substring(0, skin.lastIndexOf('.'))]) skinView.dynamicToggle.classList.add('jing');
            }
            skinView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
              if (this.classList.contains('jing')) {
                this.classList.remove('jing');
                if (playZhuDynamic) game.qhly_changeDynamicSkin(this.parentNode, this.parentNode.belowText.innerText, namex);
                if (lib.config.qhly_skinset.djtoggle[namex] && lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText]) delete lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText];
              }
              else {
                this.classList.add('jing');
                if (playZhuDynamic && this.parentNode.stopDynamic) this.parentNode.stopDynamic();
                if (lib.config.qhly_smallwindowstyle == 'shousha') {
                  this.parentNode.campBack.setAttribute("data-pinzhi", game.qhly_getSkinLevel(namex, skin));
                  this.parentNode.campBack.classList.remove('dong');
                }
                if (!lib.config.qhly_skinset.djtoggle[namex]) lib.config.qhly_skinset.djtoggle[namex] = {};
                lib.config.qhly_skinset.djtoggle[namex][this.parentNode.belowText.innerText] = true;
              }
              game.qhlySyncConfig();
            });
            if (skin) {
              var str = skin.substring(0, skin.lastIndexOf('.'));
              if (bothSkin.includes(str)) skinView.dynamicToggle.setAttribute('toggle', true);
              if (singleDynamic.includes(str) && lib.config['extension_千幻聆音_qhly_dom2image']) skinView.toImageBtn.setAttribute('single', true);//打开快照
              var info = game.qhly_getSkinInfo(namex, skin);
              if (info) {
                skinView.belowText.innerHTML = info.translation;
              }
              if ((!lib.config.qhly_skinset.djtoggle[namex] || lib.config.qhly_skinset.djtoggle[namex] && !lib.config.qhly_skinset.djtoggle[namex][skin.substring(0, skin.lastIndexOf('.'))]) && window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[namex] && Object.keys(decadeUI.dynamicSkin[namex]).includes(info.translation)) {
                if (playZhuDynamic) game.qhly_changeDynamicSkin(skinView, info.translation, namex);
              }
            } else {
              skinView.belowText.innerHTML = "经典形象";
              if (dynamicSkinList.includes('经典形象.jpg') && playZhuDynamic) game.qhly_changeDynamicSkin(skinView, '经典形象', namex);
            }
            var skinQua = ui.create.div('.qhly-skinQua-shousha', skinView);
            var skininfo = game.qhly_getSkinInfo(namex, skin, game.qhly_foundPackage(namex));
            var level = skininfo.level;
            var style = skininfo.levelStyle;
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
            if (skin) {
              if (lib.qhly_level[namex + '_' + skin]) {
                level = lib.qhly_level[namex + '_' + skin];
              }
            }
            if (level) {
              var map = {
                '原画': '原画',
                '普通': '普通',
                '稀有': '稀有',
                '精良': '精良',
                '史诗': '史诗',
                '传说': '传说',
                '动态': '动态',
                '限定': '限定',
                '绝版': '绝版',
              };
              var img = null;
              if (map[level]) {
                img = "extension/千幻聆音/assets/image/" + map[level] + ".png";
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
              } else {
                skinQua.hide();
              }
            } else {
              skinQua.hide();
            }
            // var skinQua = ui.create.div('.qhly-skinQua-shousha', skinView);
            // skinQua.style['background-image'] = 'url(' + lib.qhly_path+'image/' + game.qhly_getSkinLevel(namex, skin) + '.png)';
            if (game.qhly_skinIs(namex, skin)) {
              skinView.defaultskin.setAttribute('data-sel', true);
              if (skinView.offsetLeft > viewState1.visibleWidth()) viewState1.offset = viewState1.visibleWidth() - (skinView.offsetLeft + viewState1.skinPerWidth);
            } else {
              skinView.defaultskin.setAttribute('data-sel', false);
            }
            (function (name, skin, view) {
              view.listen(function () {
                if (viewState1.cancelClick) return;
                game.qhly_setCurrentSkin(namex, skin, function () {
                  viewState1.refreshSkins();
                  game.qhly_changeDynamicSkin(namex);
                  game.qhlySyncConfig();
                  if (lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && cPlayer) cPlayer.playChangeSkinEffect(false);
                  if (lib.config.qhly_smallwinclosewhenchange) {
                    exitListener();
                  }
                }, true);

              });
            })(namex, skin, skinView);
            if (skin) {
              let file = game.qhly_getSkinFile(namex, skin);
              let skinView2 = skinView.avatar;
              // 直接尝试加载图片，如果失败则使用备用方案
              const img = new Image();
              img.onload = function() {
                  skinView2.qhly_origin_setBackgroundImage(file);
              };
              img.onerror = function() {
                  var prefix = pkg.prefix;
                  if (typeof prefix == 'function') {
                    prefix = prefix(namex);
                  }
                  if (lib.config.qhly_noSkin == 'origin') skinView2.qhly_origin_setBackgroundImage(prefix + namex + '.jpg');//原画
                  else skinView2.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
              };
              img.src = lib.assetURL + file;
            } else {
              skinView.avatar.qhly_origin_setBackground(namex, 'character');
            }
          }
          if (cPlayer && cPlayer.name1 == name) {
            if (Math.round(viewState1.skinTotalWidth) >= viewState1.visibleWidth()) cover.setAttribute('data-overstep', true);
            else cover.setAttribute('data-overstep', false);
          }
          viewState1.refresh();
        }, false);

        //--------------------------------------副将---------------------------------------------
        if (cPlayer && cPlayer.name2) {
          var namey = cPlayer.name2;
          var playFuDynamic = lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'always' ? false : true;
          game.qhly_getSkinList(namey, function (ret, list) {
            var pkg = game.qhly_foundPackage(namey);
            if (!list) list = [];
            list.sort(function (a, b) {
              var orderA = game.qhly_getOrder(namey, a, pkg);
              var orderB = game.qhly_getOrder(namey, b, pkg);
              if (orderA > orderB) return 1;
              if (orderA == orderB) return 0;
              return -1;
            });
            const path = pkg.skin.standard;//1
            var skinList = [null];
            if (list && list.length) {
              skinList.addArray(list);
            }
            var dynamicSkinList = [], bothSkin = [], singleDynamic = [];//2
            if (window.decadeUI) {
              if (decadeUI.dynamicSkin[namey]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[namey]);
              singleDynamic = [...dynamicSkinList];//单形态
              for (var i of skinList) {
                if (i) {
                  var skin = i.substring(0, i.lastIndexOf('.'));
                  if (dynamicSkinList.includes(skin)) {
                    bothSkin.push(skin);//双形态
                    singleDynamic.remove(skin);
                  }
                }
              }
              if (dynamicSkinList) {
                if (lib.config['extension_千幻聆音_qhly_decadeDynamic'] == 'three' && dynamicSkinList.length > 3) playFuDynamic = false;
                dynamicSkinList.forEach(function (value, index, array) {
                  array[index] += '.jpg';
                })
                skinList = Array.from(new Set(skinList.concat(dynamicSkinList)));
                skinList.remove('经典形象.jpg');
              }
            }
            viewState2.skins = skinList;
            viewState2.skinTotalWidth = (viewState2.skinPerWidth + viewState2.skinGap) * skinList.length - viewState2.skinGap + 20;
            for (let i = 0; i < skinList.length; i++) {
              var skin = skinList[i];
              var skinView = ui.create.div('.qh-skinchange-shousha-skin', content2);
              skinView.avatar = ui.create.div('.primary-avatar', skinView);
              var campWrap = ui.create.div('.qhcamp-wrap.shousha', skinView);
              if(cPlayer){
                campWrap.setAttribute("data-camp", cPlayer.group);
              }
              skinView.campBack = ui.create.div('.qhcamp-shousha-back', skinView);
              skinView.campBack.setAttribute('data-pinzhi', game.qhly_getSkinLevel(namey, skin));
              var campName = ui.create.div('.qhcamp-name', campWrap);
              campName.style.backgroundImage = 'url("' + lib.qhly_path + 'assets/image/decoration/name_' + campWrap.getAttribute('data-camp') + '.png")';
              var avatarName = ui.create.div('.qhavatar-name', campWrap);
              avatarName.innerHTML = lib.qhly_slimName(namey);//.replace(/<br>/g, '\n');
              var hpWrap = ui.create.div('.qhhp-shousha-wrap', skinView);
              skinView.belowText = ui.create.div('.qh-skinchange-shousha-skin-text', hpWrap);
              viewState2.skinViews.push(skinView);
              skinView.style.left = Math.round((viewState1.skinPerWidth + viewState1.skinGap) * i + 16) + "px";
              skinView.style.width = Math.round(viewState1.skinPerWidth) + "px";
              skinView.avatar.classList.add('qh-not-replace');
              skinView.defaultskin = ui.create.div('.qh-skinchange-skin-shousha-default', skinView);
              skinView.$dynamicWrap = ui.create.div('.qhdynamic-shousha-wrap', skinView);
              skinView.toImageBtn = ui.create.div('.qh-domtoimage', skinView);
              skinView.toImageBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                game.qhly_dom2image(ingame, namey, this, path);
              });//3
              skinView.dynamicToggle = ui.create.div('.qh-skinchange-shousha-dynamicChange', skinView);
              //if (skin && bothSkin.includes(skin.substring(0, skin.lastIndexOf('.')))) skinView.dynamicToggle.setAttribute('toggle', true);
              if (!skin && dynamicSkinList.includes('经典形象.jpg')) skinView.dynamicToggle.setAttribute('toggle', true);
              if (skin && lib.config.qhly_skinset.djtoggle[namey]) {
                if (lib.config.qhly_skinset.djtoggle[namey][skin.substring(0, skin.lastIndexOf('.'))]) skinView.dynamicToggle.classList.add('jing');
              }
              skinView.dynamicToggle.addEventListener(lib.config.touchscreen ? 'touchend' : 'click', function () {
                if (this.classList.contains('jing')) {
                  this.classList.remove('jing');
                  if (playFuDynamic) game.qhly_changeDynamicSkin(this.parentNode, this.parentNode.belowText.innerText, namey);
                  if (lib.config.qhly_skinset.djtoggle[namey] && lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText]) delete lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText];
                }
                else {
                  this.classList.add('jing');
                  if (playFuDynamic && this.parentNode.stopDynamic) this.parentNode.stopDynamic();
                  if (lib.config.qhly_smallwindowstyle == 'shousha') {
                    this.parentNode.campBack.setAttribute("data-pinzhi", game.qhly_getSkinLevel(namey, skin));
                    this.parentNode.campBack.classList.remove('dong');
                  }
                  if (!lib.config.qhly_skinset.djtoggle[namey]) lib.config.qhly_skinset.djtoggle[namey] = {};
                  lib.config.qhly_skinset.djtoggle[namey][this.parentNode.belowText.innerText] = true;
                }
                game.qhlySyncConfig();
              });
              if (skin) {
                var str = skin.substring(0, skin.lastIndexOf('.'));
                if (bothSkin.includes(str)) skinView.dynamicToggle.setAttribute('toggle', true);
                if (singleDynamic.includes(str) && lib.config['extension_千幻聆音_qhly_dom2image']) skinView.toImageBtn.setAttribute('single', true);//打开快照
                var info = game.qhly_getSkinInfo(namey, skin);
                if (info) {
                  skinView.belowText.innerHTML = info.translation;
                }
                if ((!lib.config.qhly_skinset.djtoggle[namey] || lib.config.qhly_skinset.djtoggle[namey] && !lib.config.qhly_skinset.djtoggle[namey][skin.substring(0, skin.lastIndexOf('.'))]) && window.decadeUI && decadeUI.dynamicSkin && decadeUI.dynamicSkin[namey] && Object.keys(decadeUI.dynamicSkin[namey]).includes(info.translation)) {
                  if (playFuDynamic) game.qhly_changeDynamicSkin(skinView, info.translation, namey, true);
                }
              } else {
                skinView.belowText.innerHTML = "经典形象";
                if (dynamicSkinList.includes('经典形象.jpg') && playFuDynamic) game.qhly_changeDynamicSkin(skinView, '经典形象', namey);
              }
              var skinQua = ui.create.div('.qhly-skinQua-shousha', skinView);
              var skininfo = game.qhly_getSkinInfo(namey, skin, game.qhly_foundPackage(namey));
              var level = skininfo.level;
              var style = skininfo.levelStyle;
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
              if (skin) {
                if (lib.qhly_level[namey + '_' + skin]) {
                  level = lib.qhly_level[namey + '_' + skin];
                }
              }
              if (level) {
                var map = {
                  /*'原画': '原画',*/
                  '普通': '普通',
                  '稀有': '稀有',
                  '精良': '精良',
                  '史诗': '史诗',
                  '传说': '传说',
                  '动态': '动态',
                  '限定': '限定',
                  '绝版': '绝版',
                };
                var img = null;
                if (map[level]) {
                  img = "extension/千幻聆音/assets/image/" + map[level] + ".png";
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
                } else {
                  skinQua.hide();
                }
              } else {
                skinQua.hide();
              }
              if (game.qhly_skinIs(namey, skin)) {
                skinView.defaultskin.setAttribute('data-sel', true);
                if (skinView.offsetLeft > viewState2.visibleWidth()) viewState2.offset = viewState2.visibleWidth() - (skinView.offsetLeft + viewState2.skinPerWidth);
              } else {
                skinView.defaultskin.setAttribute('data-sel', false);
              }
              (function (name, skin, view) {
                view.listen(function () {
                  if (viewState2.cancelClick) return;
                  game.qhly_setCurrentSkin(namey, skin, function () {
                    viewState2.refreshSkins();
                    //if (view.dynamicToggle && view.dynamicToggle.classList && !view.dynamicToggle.classList.contains('jing')) {
                    game.qhly_changeDynamicSkin(namey, null, null, true);
                    //}
                    if (lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && cPlayer) cPlayer.playChangeSkinEffect(true);
                    game.qhlySyncConfig();
                    if (lib.config.qhly_smallwinclosewhenchange) {
                      exitListener();
                    }
                  }, true);
                });
              })(namey, skin, skinView);
              if (skin) {
                let file = game.qhly_getSkinFile(namey, skin);
                let skinView2 = skinView.avatar;
                // 直接尝试加载图片，如果失败则使用备用方案
                const img = new Image();
                img.onload = function() {
                    skinView2.qhly_origin_setBackgroundImage(file);
                  };
                img.onerror = function() {
                    var prefix = pkg.prefix;
                    if (typeof prefix == 'function') {
                      prefix = prefix(namey);
                    }
                    if (lib.config.qhly_noSkin == 'origin') skinView2.qhly_origin_setBackgroundImage(prefix + namey + '.jpg');//原画
                    else skinView2.qhly_origin_setBackgroundImage('extension/千幻聆音/assets/image/noSkin.png');//noskin
                  };
                img.src = lib.assetURL + file;
              } else {
                skinView.avatar.qhly_origin_setBackground(namey, 'character');
              }
            }
            if (cPlayer && cPlayer.name2 == name) {
              if (Math.round(viewState2.skinTotalWidth) >= viewState2.visibleWidth()) cover.setAttribute('data-overstep', true);
              else cover.setAttribute('data-overstep', false);
            }
            viewState2.refresh();
          }, false);
        }
        backgroundBack.listen(function (event) {
          exitListener();
        });
        //exit.listen(exitListener);
        enlarge.listen(function () {
          exitListener();
          game.qhly_open_new(name, 'skill', ingame);
        });
      } catch (e) {
        if (deps.QHLY_DEBUGMODE) {
          throw e;
        }
      }
    };

    // 爱莉希雅样式小窗换肤：复用十周年小窗 DOM，仅给 dialog 追加 qh-elysia 标识类，
    // 图片/布局差异由 extension.css 中 .qh-elysia 限定规则覆盖（对应 Elysia/xiaochuangkou 资源）。
    game.qhly_open_small_elysia = function (name, from, ingame) {
      if (!game.qhly_open_small_decade) return;
      // decade 版内部有 _status.qhly_open 守卫：已有小窗打开时会静默 return，
      // 此时若继续 querySelector 会误命中正在打开的其他小窗并错加 qh-elysia 类。
      if (_status.qhly_open) return;
      game.qhly_open_small_decade(name, from, ingame);
      var dialog = document.querySelector('.qh-skinchange-background>.qh-skinchange-decade-dialog:not(.qh-elysia)');
      if (dialog) dialog.classList.add('qh-elysia');
    };
}
