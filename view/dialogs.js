/**
 * view/dialogs.js —— 对话框与编辑职责（bigEdit/playerWindow/chooseDialog/editDialog/setOriginSkin/dom2image）
 *
 * 从 content.js 按职责打散抽出。函数通过 game./get./lib./window. 全局挂载与互调，
 * 无 content.js 顶层闭包依赖，故可独立注册。挂载名逐字不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerDialogs() {
    // 修复：decade/shousha 模式下玩家走 $init，qhly_init(含头像点击绑定)不会被调用，
    // 导致点击头像弹不出「武将信息/换肤/调整动皮」菜单。用 arena 事件委托保证任何创建路径都可点击。
    game.qhly_bindAvatarDelegation = function () {
      if (game.qhly_avatarDelegationBound || !ui.arena) return;
      game.qhly_avatarDelegationBound = true;
      var downTime = null;
      var downAvatar = null;
      ui.arena.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function (e) {
        var av = e.target && e.target.closest ? e.target.closest('.primary-avatar,.secondary-avatar') : null;
        if (!av) return;
        if (e.button && e.button != 0) return;
        downTime = Date.now();
        downAvatar = av;
      }, true);
      ui.arena.addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function (e) {
        if (!downAvatar || !downTime || Date.now() - downTime > 400) return;
        var av = downAvatar;
        downAvatar = null; downTime = null;
        var playerNode = av.parentNode;
        if (!playerNode || playerNode.classList.contains('selectable') || playerNode.classList.contains('target')) return;
        if (typeof playerNode.isUnseen === 'function' && playerNode.isUnseen(0)) return;
        var player = null;
        for (var i = 0; i < game.players.length; i++) {
          if (game.players[i].node === playerNode || game.players[i].node.avatar === av || game.players[i].node.avatar2 === av) { player = game.players[i]; break; }
        }
        if (!player) return;
        if (lib.config['extension_千幻聆音_qhly_playerwindow']) game.qhly_playerWindow(av);
      }, true);
    };
    game.qhly_dom2image = function (from, name, node, path, state) {
      var zoom;
      switch (lib.config.ui_zoom) {
        case 'esmall': zoom = 0.8; break;
        case 'vsmall': zoom = 0.9; break;
        case 'small': zoom = 0.93; break;
        case 'big': zoom = 1.05; break;
        case 'vbig': zoom = 1.1; break;
        case 'ebig': zoom = 1.2; break;
        default: zoom = 1;
      }
      game.documentZoom = game.deviceZoom * 0.8;
      ui.updatez();
      const parent = node.parentNode;
      const realName = game.qhly_getRealName(name);
      const bg = ui.create.div('.qh-domtoimagebg', document.body);
      const text = ui.create.div('.qh-domtoimagenode', bg,);
      text.innerHTML = '观察左边动皮运行到满意状态时<br>点击下方“生成”按钮<br>黑框内为最终静皮采样范围<br>';
      text.innerHTML += '长按动皮可进行调整\t\t<button id=qh-d2icreate>生成</button>\t\t<button id=qh-d2icancel>取消</button>';
      // const player = game.qhly_getCurrentPlayer(name)[0][0];
      // const change = from ? from : player.node.avatar;
      const bg2 = ui.create.div('.qh-domtoimagebg2', bg);
      const bg4 = ui.create.div('.qh-domtoimagebg4', bg2);
      bg4.$dynamicWrap = ui.create.div('.qh-domtoimagebg3', bg4);
      let timer = null;
      bg2.addEventListener(lib.config.touchscreen ? "touchstart" : "mousedown", function () {
        timer = setTimeout(function () {
          if (_status.bigEditing) return;
          game.qhly_bigEdit({ name: name, mainView: { avatarImage: bg4, nopoints: bg2 } }, bg);
        }, 800);
      });
      bg2.addEventListener(lib.config.touchscreen ? "touchmove" : 'mousemove', function () {
        clearTimeout(timer);
      });
      bg2.addEventListener(lib.config.touchscreen ? "touchend" : "mouseup", function () {
        clearTimeout(timer);
      });
      if (!lib.config.qhly_lutou) {
        bg4.$dynamicWrap.style.setProperty('--h', '472px');
        bg4.$dynamicWrap.classList.add('standard');
      }
      else if (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') {
        bg2.style.setProperty('--w', '276px');
        bg2.style.setProperty('--h', '506px');
        bg4.$dynamicWrap.style.setProperty('--w', '276px');
        bg4.$dynamicWrap.style.setProperty('--h', '442px');
        bg4.$dynamicWrap.style.setProperty('--l', '0px');
        bg4.$dynamicWrap.style.setProperty('--l', '0px');
        bg4.$dynamicWrap.classList.add('shousha');
      }
      const fileName = parent.belowText.innerText.split('*')[0];
      game.qhly_changeDynamicSkin(bg4, fileName, name);
      const btn1 = document.getElementById('qh-d2icreate');
      btn1.onclick = function () {
        text.innerHTML = '正在生成静皮，请稍后。。。<br>请勿进行其他操作！！！<br>（依据机器性能不同，<br>此过程可能耗费较长时间）';
        window.qhly_d2i.toBlob(bg4).then(function (url) {
          game.qhly_writeImageFile(url, path + realName + '/', fileName + '.jpg', function () {
            //parent.insertBefore(that, sibling);
            parent.toImageBtn.setAttribute('single', false);
            const file = game.qhly_getSkinFile(name, fileName + '.jpg');
            parent.avatar.qhly_origin_setBackgroundImage(file);
            parent.dynamicToggle && parent.dynamicToggle.setAttribute('toggle', true);
            if (state) {
              if (state.pkg.isExt) {
                if (realName != name && fileName != '经典形象') path = DEFAULT_PACKAGE.skin.standard;
              }
              if (state.mainView.dynamicToggle) state.mainView.dynamicToggle.setAttribute('toggle', true);
              if (game.qhly_skinIs(name, fileName + '.jpg')) game.qhly_setOriginSkin(name, fileName + '.jpg', state.mainView.avatarImage, state, game.qhly_getPlayerStatus(state.mainView.avatarImage, null, state.name) == 2);
            }
            if (from && game.qhly_skinIs(name, fileName + '.jpg')) from.qhly_origin_setBackgroundImage(file);
            if (_status.qhly_skinListCache && _status.qhly_skinListCache[name]) delete _status.qhly_skinListCache[name];
            exit();
          })
        });
      }
      function exit() {
        bg4.stopDynamic();
        if (bg4.dynamic && bg4.dynamic.renderer.postMessage) {
          bg4.dynamic.renderer.postMessage({
            message: "DESTROY",
            id: bg4.dynamic.id,
          })
          bg4.dynamic.renderer.capacity--;
        }
        game.documentZoom = game.deviceZoom * zoom;
        ui.updatez();
        bg.remove();
      }
      const btn2 = document.getElementById('qh-d2icancel');
      btn2.onclick = exit;
    }

    game.qhly_bigEdit = function (state, bg) {
      _status.bigEditing = true;
      const editObject = get.itemtype(state) == 'player' ? 'player' : 'bigAvatar';
      var name = game.qhly_getRealName(state.name);
      const themeType = ui.arena.dataset.newDecadeStyle == 'on' ? 'decade' : 'shousha';
      const theme = editObject == 'player' ? themeType : lib.config.qhly_currentViewSkin;
      var skin = game.qhly_getSkin(state.name);
      if (skin == null) {
        name = state.name;
        skin = '经典形象.jpg';
      }
      var editDynamic = true;//编辑动态还是静态
      var editMode = "daiji";//调整人物、背景还是出框
      _status.qhly_editMode = editMode;
      _status.qhly_disAble = true;//初始手势可调整距离，不可调整角度
      _status.qhly_rotaAble = false;
      var gestureS, gestureA;
      var focus = editObject == 'player' ? state : state.mainView.avatarImage;
      if (editObject != 'player') focus.style.setProperty('--w', (1 / game.documentZoom) + 'vw');//适配屏幕缩放
      var originPostion = focus.style.getPropertyValue('--p');
      var blackbg = ui.create.div('.qhly_blackbg', bg || document.body);
      blackbg.setAttribute('theme', themeType);
      var touchTimer = null;
      var tempPosition = originPostion;
      var temp = {
        daiji: {},
        beijing: {},
        chukuang: {},
        qianjing:{},
      };
      if (!focus.dynamic || focus.dynamic && focus.dynamic.primary == null) editDynamic = false;
      if (editDynamic) {
        var editArgument1 = 'dynamic', editArgument2 = 'beijing';
        if (game.qhly_getPlayerStatus(focus, null, name) == 2) {
          editArgument1 = 'dynamic2';
          editArgument2 = 'beijing2';
        }
        var pp = game.qhly_getCoordinate(focus, true);
        var canvas = focus.getElementsByClassName("animation-player")[0];
        temp.qhly_resizeRatio = focus.dynamic.primary.qhly_resizeRatio || 1;
        temp.daiji.x = focus.dynamic.primary.x;
        if (Array.isArray(temp.daiji.x)) temp.daiji.x[0] = 0;
        temp.daiji.y = focus.dynamic.primary.y;
        if (Array.isArray(temp.daiji.y)) temp.daiji.y[0] = 0;
        temp.daiji.scale = focus.dynamic.primary.scale || 1;
        temp.daiji.angle = focus.dynamic.primary.angle || 0;
        var dynamicX = [...temp.daiji.x], dynamicY = [...temp.daiji.y], dynamicS = temp.daiji.scale, dynamicA = temp.daiji.angle;
        if (focus.dynamic.primary.beijing) {
          temp.beijing.x = focus.dynamic.primary.beijing.x || [0, 0.5];
          if (Array.isArray(temp.beijing.x)) temp.beijing.x[0] = 0;
          temp.beijing.y = focus.dynamic.primary.beijing.y || [0, 0.5];
          if (Array.isArray(temp.beijing.y)) temp.beijing.y[0] = 0;
          temp.beijing.scale = focus.dynamic.primary.beijing.scale || 1;
          temp.beijing.angle = focus.dynamic.primary.beijing.angle || 0;
          var beijingX = [...temp.beijing.x], beijingY = [...temp.beijing.y], beijingS = temp.beijing.scale, beijingA = temp.beijing.angle;
        }
        else if (focus.dynamic.primary.dybg) {
          temp.beijing.x = focus.dynamic.primary.dybg.x || [0, 0.5];
          if (Array.isArray(temp.beijing.x)) temp.beijing.x[0] = 0;
          temp.beijing.y = focus.dynamic.primary.dybg.y || [0, 0.5];
          if (Array.isArray(temp.beijing.y)) temp.beijing.y[0] = 0;
          temp.beijing.scale = focus.dynamic.primary.dybg.scale || 1;
          temp.beijing.angle = focus.dynamic.primary.dybg.angle || 0;
          var beijingX = [...temp.beijing.x], beijingY = [...temp.beijing.y], beijingS = temp.beijing.scale, beijingA = temp.beijing.angle;
        }
        if (focus.dynamic.primary.gongji) {
          temp.chukuang.x = focus.dynamic.primary.gongji.x || [0, 0.5];
          temp.chukuang.y = focus.dynamic.primary.gongji.y || [0, 0.5];
          temp.chukuang.scale = focus.dynamic.primary.gongji.scale || 1;
          temp.chukuang.angle = focus.dynamic.primary.gongji.angle || 0;
          var chukuangX = [...temp.chukuang.x], chukuangY = [...temp.chukuang.y], chukuangS = temp.chukuang.scale, chukuangA = temp.chukuang.angle;
        }
        if (focus.dynamic.primary.qianjing) {
          temp.qianjing.x = focus.dynamic.primary.qianjing.x || [0, 0.5];
          if (Array.isArray(temp.qianjing.x)) temp.qianjing.x[0] = 0;
          temp.qianjing.y = focus.dynamic.primary.qianjing.y || [0, 0.5];
          if (Array.isArray(temp.qianjing.y)) temp.qianjing.y[0] = 0;
          temp.qianjing.scale = focus.dynamic.primary.qianjing.scale || 1;
          temp.qianjing.angle = focus.dynamic.primary.qianjing.angle || 0;
          var qianjingX = [...temp.qianjing.x], qianjingY = [...temp.qianjing.y], qianjingS = temp.qianjing.scale, qianjingA = temp.qianjing.angle;
        }
      }
      const parent = focus.parentNode;
      const subling = focus.nextSibling;
      if (!bg) {
        blackbg.appendChild(focus);
      } else state.mainView.nopoints.style.pointerEvents = 'none';
      var buttonbar = ui.create.div('.qhly_bigeditbar', blackbg);
      var buttons = new Array(8);
      function enlarge() {
        temp[editMode].scale += 0.01;
        game.qhly_postMessage(focus, {
          message: 'RESIZE',
          id: focus.dynamic.id,
          scale: temp[editMode].scale,
          player: pp,
          zhu: true,
          dybg: editMode == 'beijing' ? true : editMode == 'qianjing' ? 'qianjing' : undefined,
        }, editMode)
      }
      function shrink() {
        temp[editMode].scale -= 0.01;
        game.qhly_postMessage(focus, {
          message: 'RESIZE',
          id: focus.dynamic.id,
          scale: temp[editMode].scale,
          player: pp,
          zhu: true,
          dybg: editMode == 'beijing' ? true : editMode == 'qianjing' ? 'qianjing' : undefined,
        }, editMode)
      }
      function clockwise() {
        temp[editMode].angle--;
        game.qhly_postMessage(focus, {
          message: 'RESIZE',
          id: focus.dynamic.id,
          angle: temp[editMode].angle,
          player: pp,
          zhu: true,
          dybg: editMode == 'beijing' ? true : editMode == 'qianjing' ? 'qianjing' : undefined,
        }, editMode)
      }
      function anticlockwise() {
        temp[editMode].angle++;
        game.qhly_postMessage(focus, {
          message: 'RESIZE',
          id: focus.dynamic.id,
          angle: temp[editMode].angle,
          player: pp,
          zhu: true,
          dybg: editMode == 'beijing' ? true : editMode == 'qianjing' ? 'qianjing' : undefined,
        }, editMode)
      }
      for (var i = 0; i < 9; i++) {
        buttons[i] = ui.create.div('.qhly_bigeditbutton' + i, buttonbar);
        buttons[i].id = 'qhly_bigedit' + i;
        if (!editDynamic && i < 6 || i == 5 && editObject == 'player') buttons[i].classList.add('forbid');
        buttons[i].addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function () {
          if (this.classList.contains('forbid')) return;
          game.qhly_playQhlyAudio('qhly_voc_click3', null, true);
          var currentType = null;
          switch (this.id) {
            case 'qhly_bigedit0': {
              enlarge();
              currentType = enlarge;
              break;
            }
            case 'qhly_bigedit1': {
              shrink();
              currentType = shrink;
              break;
            }
            case 'qhly_bigedit2': {
              clockwise();
              currentType = clockwise;
              break;
            }
            case 'qhly_bigedit3': {
              anticlockwise();
              currentType = anticlockwise;
              break;
            }
            case 'qhly_bigedit4': {
              if (!focus.dynamic.primary.beijing && !focus.dynamic.primary.dynamicBackground) {
                alert('无可调节的动态背景');
                return;
              }
              if (this.classList.contains('sel')) {
                this.classList.remove('sel');
                editMode = "daiji";
              }
              else {
                this.classList.add('sel');
                editMode = "beijing";
              }
              if (game.qhly_hasExtension('皮肤切换')) skinSwitch.postMsgApi.debug(focus, editMode);
              _status.qhly_editMode = editMode;
              break;
            }
            case 'qhly_bigedit5': {
              if (!focus.dynamic.primary.gongji) {
                alert('无可调节的出框');
                return;
              }
              var btn = document.getElementById('qhly_bigedit4');
              var btnQianjing = document.getElementById('qhly_bigedit8');
              if (this.classList.contains('sel')) {
                this.classList.remove('sel');
                if (btn) btn.classList.remove('forbid');
                if (btnQianjing) btnQianjing.classList.remove('forbid');
                editMode = _status.qhly_editMode;
                if (canvas) canvas.style.position = 'absolute';
              }
              else {
                this.classList.add('sel');
                if (btn) btn.classList.add('forbid');
                if (btnQianjing) btnQianjing.classList.add('forbid');
                _status.qhly_editMode = editMode;
                editMode = "chukuang";
                if (canvas) canvas.style.position = "fixed";
              }
              if (game.qhly_hasExtension('皮肤切换')) skinSwitch.postMsgApi.debug(focus, editMode);
              break;
            }
            case 'qhly_bigedit8': {
              if (!focus.dynamic.primary.qianjing) {
                alert('无可调节的前景');
                return;
              }
              var btn = document.getElementById('qhly_bigedit4');
              var btnChukuang = document.getElementById('qhly_bigedit5');
              if (this.classList.contains('sel')) {
                this.classList.remove('sel');
                if (btn) btn.classList.remove('forbid');
                if (btnChukuang) btnChukuang.classList.remove('forbid');
                editMode = _status.qhly_editMode;
                if (canvas) canvas.style.position = 'absolute';
              }
              else {
                this.classList.add('sel');
                if (btn) btn.classList.add('forbid');
                if (btnChukuang) btnChukuang.classList.add('forbid');
                _status.qhly_editMode = editMode;
                editMode = "qianjing";
                if (canvas) canvas.style.position = "fixed";
              }
              if (game.qhly_hasExtension('皮肤切换')) skinSwitch.postMsgApi.debug(focus, editMode);
              break;
            }
            case 'qhly_bigedit6': {
              if (editDynamic) {
                if (canvas) canvas.style.position = 'absolute';
                if (!lib.qhly_skinEdit[name]) lib.qhly_skinEdit[name] = {};
                if (!lib.qhly_skinEdit[name][skin]) lib.qhly_skinEdit[name][skin] = {};
                if (!lib.qhly_skinEdit[name][skin][editObject]) lib.qhly_skinEdit[name][skin][editObject] = {};
                if (!lib.qhly_skinEdit[name][skin][editObject][editArgument1]) lib.qhly_skinEdit[name][skin][editObject][editArgument1] = {};
                if (!lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme]) lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme] = {};
                lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme].x = temp.daiji.x;
                lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme].y = temp.daiji.y;
                lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme].scale = temp.daiji.scale / temp.qhly_resizeRatio;
                lib.qhly_skinEdit[name][skin][editObject][editArgument1][theme].angle = temp.daiji.angle;
                focus.dynamic.primary.scale = temp.daiji.scale;
                focus.dynamic.primary.angle = temp.daiji.angle;
                if (focus.dynamic.primary.beijing || focus.dynamic.primary.dybg) {
                  if (!lib.qhly_skinEdit[name][skin][editObject][editArgument2]) lib.qhly_skinEdit[name][skin][editObject][editArgument2] = {};
                  if (!lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme]) lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme] = {};
                  lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme].x = temp.beijing.x;
                  lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme].y = temp.beijing.y;
                  lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme].scale = temp.beijing.scale / temp.qhly_resizeRatio;
                  lib.qhly_skinEdit[name][skin][editObject][editArgument2][theme].angle = temp.beijing.angle;
                  if (focus.dynamic.primary.dybg) {
                    focus.dynamic.primary.dybg.scale = temp.beijing.scale;
                    focus.dynamic.primary.dybg.angle = temp.beijing.angle;
                  } else {
                    focus.dynamic.primary.beijing.scale = temp.beijing.scale;
                    focus.dynamic.primary.beijing.angle = temp.beijing.angle;
                  }
                }
                if (focus.dynamic.primary.gongji && editObject != 'player') {
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar) lib.qhly_skinEdit[name][skin].bigAvatar = {};
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar.chukuang) lib.qhly_skinEdit[name][skin].bigAvatar.chukuang = {};
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme]) lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme] = {};
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].x = temp.chukuang.x;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].y = temp.chukuang.y;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].scale = temp.chukuang.scale;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].angle = temp.chukuang.angle;
                  focus.dynamic.primary.gongji.scale = temp.chukuang.scale;
                  focus.dynamic.primary.gongji.angle = temp.chukuang.angle;
                }
                // 保存前景设置
                if (focus.dynamic.primary.qianjing && editObject != 'player') {
                  var realName = game.qhly_getRealName(name);
                  if (!lib.qhly_skinEdit[realName]) lib.qhly_skinEdit[realName] = {};
                  if (!lib.qhly_skinEdit[realName][skin]) lib.qhly_skinEdit[realName][skin] = {};
                  if (!lib.qhly_skinEdit[realName][skin].bigAvatar) lib.qhly_skinEdit[realName][skin].bigAvatar = {};
                  if (!lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing) lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing = {};
                  if (!lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme]) lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme] = {};
                  lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme].x = temp.qianjing.x;
                  lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme].y = temp.qianjing.y;
                  lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme].scale = temp.qianjing.scale / focus.offsetHeight / (1 / game.me.offsetHeight);
                  lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme].angle = temp.qianjing.angle;
                  focus.dynamic.primary.qianjing.scale = temp.qianjing.scale;
                  focus.dynamic.primary.qianjing.angle = temp.qianjing.angle;
                }
                if (game.qhly_hasExtension('皮肤切换')) skinSwitch.postMsgApi.debug(focus, 'daiji');
              } else {
                originPostion = tempPosition;
                var editArgument = theme;
                if (game.qhly_getPlayerStatus(focus, null, name) == 2) {
                  editArgument = theme + '2';
                }
                if (originPostion) {
                  if (!lib.qhly_skinEdit[name]) lib.qhly_skinEdit[name] = {};
                  if (!lib.qhly_skinEdit[name][skin]) lib.qhly_skinEdit[name][skin] = {}
                  lib.qhly_skinEdit[name][skin][editArgument] = originPostion;
                }
              }
              var strobj = JSON.stringify(lib.qhly_skinEdit, null, 4);
              game.qhly_readFileAsText("extension/千幻聆音/data/skineditmodel.txt", function (ret, str) {
                if (ret) {
                  str = str.replace("_REPLACE_OBJECT_", strobj);
                  game.qhly_writeTextFile(str, "extension/千幻聆音/data", "skinEdit.js", function (err) {
                    if (!err) {
                      window.__qhlyDebug && console.log("保存成功");
                    } else {
                      window.__qhlyDebug && console.log("保存失败：" + JSON.stringify(err));
                    }
                  });
                } else {
                  window.__qhlyDebug && console.log("保存失败：无法读取模板。");
                }
              });
              exit();
              break;
            }
            case 'qhly_bigedit7': {
              if (editDynamic) {
                if (canvas) canvas.style.position = 'absolute';
                game.qhly_postMessage(focus, {
                  message: 'RESIZE',
                  id: focus.dynamic.id,
                  x: dynamicX,
                  y: dynamicY,
                  scale: dynamicS,
                  angle: dynamicA,
                  player: pp,
                  zhu: true,
                  dybg: undefined,
                }, 'daiji', true);
                if (!lib.qhly_skinEdit[name]) lib.qhly_skinEdit[name] = {};
                if (!lib.qhly_skinEdit[name][skin]) lib.qhly_skinEdit[name][skin] = {};
                if (!lib.qhly_skinEdit[name][skin][editObject]) lib.qhly_skinEdit[name][skin][editObject] = {};
                if (!lib.qhly_skinEdit[name][skin][editObject].dynamic) lib.qhly_skinEdit[name][skin][editObject].dynamic = {};
                if (!lib.qhly_skinEdit[name][skin][editObject].dynamic[theme]) lib.qhly_skinEdit[name][skin][editObject].dynamic[theme] = {};
                lib.qhly_skinEdit[name][skin][editObject].dynamic[theme].x = dynamicX;
                lib.qhly_skinEdit[name][skin][editObject].dynamic[theme].y = dynamicY;
                lib.qhly_skinEdit[name][skin][editObject].dynamic[theme].scale = dynamicS / focus.offsetHeight / (1 / game.me.offsetHeight);
                lib.qhly_skinEdit[name][skin][editObject].dynamic[theme].angle = dynamicA;
                focus.dynamic.primary.x = dynamicX;
                focus.dynamic.primary.y = dynamicY;
                if (focus.dynamic.primary.beijing || focus.dynamic.primary.dybg) {
                  game.qhly_postMessage(focus, {
                    message: 'RESIZE',
                    id: focus.dynamic.id,
                    x: beijingX,
                    y: beijingY,
                    scale: beijingS,
                    angle: beijingA,
                    player: pp,
                    zhu: true,
                    dybg: true,
                  }, 'beijing', true);
                  if (!lib.qhly_skinEdit[name][skin][editObject].beijing) lib.qhly_skinEdit[name][skin][editObject].beijing = {};
                  if (!lib.qhly_skinEdit[name][skin][editObject].beijing[theme]) lib.qhly_skinEdit[name][skin][editObject].beijing[theme] = {};
                  lib.qhly_skinEdit[name][skin][editObject].beijing[theme].x = beijingX;
                  lib.qhly_skinEdit[name][skin][editObject].beijing[theme].y = beijingY;
                  lib.qhly_skinEdit[name][skin][editObject].beijing[theme].scale = beijingS / focus.offsetHeight / (1 / game.me.offsetHeight);
                  lib.qhly_skinEdit[name][skin][editObject].beijing[theme].angle = beijingA;
                  if (focus.dynamic.primary.dybg) {
                    focus.dynamic.primary.dybg.x = beijingX;
                    focus.dynamic.primary.dybg.y = beijingY;
                  } else {
                    focus.dynamic.primary.beijing.x = beijingX;
                    focus.dynamic.primary.beijing.y = beijingY;
                  }
                }
                // 重置前景
                if (focus.dynamic.primary.qianjing) {
                  game.qhly_postMessage(focus, {
                    message: 'RESIZE',
                    id: focus.dynamic.id,
                    x: qianjingX,
                    y: qianjingY,
                    scale: qianjingS,
                    angle: qianjingA,
                    player: pp,
                    zhu: true,
                    dybg: 'qianjing',
                  }, 'qianjing', true);
                }
                if (focus.dynamic.primary.gongji) {
                  game.qhly_postMessage(focus, {
                    message: 'RESIZE',
                    id: focus.dynamic.id,
                    x: chukuangX,
                    y: chukuangY,
                    scale: chukuangS,
                    angle: chukuangA,
                    player: pp,
                    zhu: true,
                    dybg: editMode == 'beijing' ? true : undefined,
                  }, 'chukuang', true);
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar) lib.qhly_skinEdit[name][skin].bigAvatar = {};
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar.chukuang) lib.qhly_skinEdit[name][skin].bigAvatar.chukuang = {};
                  if (!lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme]) lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme] = {};
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].x = chukuangX;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].y = chukuangY;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].scale = chukuangS;
                  lib.qhly_skinEdit[name][skin].bigAvatar.chukuang[theme].angle = chukuangA;
                  focus.dynamic.primary.gongji.x = chukuangX;
                  focus.dynamic.primary.gongji.y = chukuangY;
                }
                if (game.qhly_hasExtension('皮肤切换')) skinSwitch.postMsgApi.debug(focus, 'daiji');
              } else {
                focus.style.setProperty('--p', originPostion);
              }
              exit();
            }
          }
          if (typeof currentType == 'function') touchTimer = setInterval(currentType, 50);
        })
        buttons[i].addEventListener(lib.config.touchscreen ? 'touchend' : 'mouseup', function () {
          clearInterval(touchTimer);
        })
        buttons[i].addEventListener(lib.config.touchscreen ? 'touchcancel' : 'mouseleave', function () {
          clearInterval(touchTimer);
        })
      }
      if (lib.config.touchscreen && editDynamic) {
        var distanceBtn = ui.create.div('.qh-distancebtn', blackbg);
        var rotateBtn = ui.create.div('.qh-rotatebtn', blackbg);
        rotateBtn.classList.add('lock');
        distanceBtn.listen(function () {
          if (this.classList.contains('lock')) {
            this.classList.remove('lock');
            game.qhly_playQhlyAudio('unlocked', null, true);
            _status.qhly_disAble = true;
          } else {
            if (rotateBtn.classList.contains('lock')) return;
            game.qhly_playQhlyAudio('locked', null, true);
            this.classList.add('lock');
            _status.qhly_disAble = false;
          }
        });
        rotateBtn.listen(function () {
          if (this.classList.contains('lock')) {
            this.classList.remove('lock');
            game.qhly_playQhlyAudio('unlocked', null, true);
            _status.qhly_rotaAble = true;
          } else {
            if (distanceBtn.classList.contains('lock')) return;
            game.qhly_playQhlyAudio('locked', null, true);
            this.classList.add('lock');
            _status.qhly_rotaAble = false;
          }
        });
      }
      blackbg.addEventListener('touchstart', mousedownEvent, true);
      blackbg.addEventListener('touchend', mouseupEvent, true);
      blackbg.addEventListener('touchcancel', mouseupEvent, true);
      blackbg.addEventListener('touchmove', mousemoveEvent, true);
      blackbg.addEventListener('mousedown', mousedownEvent, true);
      blackbg.addEventListener('mouseup', mouseupEvent, true);
      blackbg.addEventListener('mouseleave', mouseupEvent, true);
      blackbg.addEventListener('mousemove', mousemoveEvent, true);
      function exit() {
        clearInterval(touchTimer);
        if (!bg) {
          parent.insertBefore(focus, subling);
        } else state.mainView.nopoints.style.pointerEvents = 'auto';
        buttonbar.remove();
        if (distanceBtn) distanceBtn.remove();
        if (rotateBtn) rotateBtn.remove();
        blackbg.remove();
        focus.classList.remove('selected');
        _status.bigEditing = false;
        return;
      }
      function getDistance(x1, y1, x2, y2) {
        return Math.sqrt(Math.pow(Math.abs(x1 - x2), 2) + Math.pow(Math.abs(y1 - y2), 2));
      }
      function getAngle(x1, y1, x2, y2) {
        return Math.atan2((y2 - y1), (x2 - x1));
      }
      function mouseupEvent(event) {
        focus.mouseup(event);
      }
      function mousemoveEvent(event) {
        if (event) {
          if (event.touches && event.touches.length) {
            if (event.touches.length == 2) {
              focus.mousegesture(event.touches[0].clientX, event.touches[0].clientY, event.touches[1].clientX, event.touches[1].clientY);
            } else focus.mousemove(event.touches[0].clientX, event.touches[0].clientY);
          }
          else focus.mousemove(event.clientX, event.clientY);
        }
      }
      function mousedownEvent(event) {
        if (event) {
          if (event.touches && event.touches.length) focus.mousedown(event.touches[0].clientX, event.touches[0].clientY);
          else focus.mousedown(event.clientX, event.clientY);
        }
      }
      focus.mousedown = function (x, y) {
        this.qhly_bigeditX = x;
        this.qhly_bigeditY = y;
        // this.qhly_position = tempPosition;
        this.qhly_isTouching = true;
      }
      focus.mousegesture = function (x1, y1, x2, y2) {
        if (!editDynamic) return;
        if (_status.qhly_disAble) {
          if (!this.qhly_distance) this.qhly_distance = getDistance(x1, y1, x2, y2);
          var scale = getDistance(x1, y1, x2, y2) - this.qhly_distance;
          gestureS = scale * 0.01;
        }
        if (_status.qhly_rotaAble) {
          if (!this.qhly_angle) this.qhly_angle = getAngle(x1, y1, x2, y2);
          var angle = getAngle(x1, y1, x2, y2) - this.qhly_angle;
          gestureA = angle * 100;
        }
        game.qhly_postMessage(focus, {
          message: 'RESIZE',
          id: focus.dynamic.id,
          scale: _status.qhly_disAble ? (temp[editMode].scale + gestureS) : undefined,
          angle: _status.qhly_rotaAble ? (temp[editMode].angle - gestureA) : undefined,
          player: pp,
          zhu: true,
          dybg: editMode == 'beijing' ? true : undefined,
        }, editMode)
      }
      focus.mousemove = function (x, y) {
        if (!this.qhly_isTouching) return;
        var slideX = x - this.qhly_bigeditX;
        var slideY = y - this.qhly_bigeditY;
        if (editDynamic) {
          temp[editMode].x[1] += slideX * 0.003;
          temp[editMode].y[1] -= slideY * 0.003;
          game.qhly_postMessage(focus, {
            message: 'RESIZE',
            id: focus.dynamic.id,
            x: temp[editMode].x,
            y: temp[editMode].y,
            player: pp,
            zhu: true,
            dybg: editMode == 'beijing' ? true : undefined,
          }, editMode)
        }
        else if (tempPosition) {
          var position = tempPosition.split('%')[0];
          position -= slideX * 0.5;
          if (position > 100) position = 100;
          if (position < 0) position = 0;
          this.style.setProperty('--p', position + '%');
          tempPosition = position + '%';
        }
        this.qhly_bigeditX = x;
        this.qhly_bigeditY = y;
      }
      focus.mouseup = function (event) {
        if (event.touches && event.touches.length == 1) {
          if (this.qhly_distance) delete this.qhly_distance;
          if (this.qhly_angle) delete this.qhly_angle;
          //if (this.qhly_newAngle) delete this.qhly_newAngle;
          if (gestureS) {
            temp[editMode].scale += gestureS;
            gestureS = null;
          }
          if (gestureA) {
            temp[editMode].angle -= gestureA;
            gestureA = null;
          }
          if (event.touches) {
            this.qhly_bigeditX = event.touches[0].clientX;
            this.qhly_bigeditY = event.touches[0].clientY;
          }
        }
        if (event.touches && event.touches.length == 0 || !lib.config.touchscreen) {
          if (this.qhly_isTouching) this.qhly_isTouching = false;
          if (this.qhly_bigeditX) delete this.qhly_bigeditX;
          if (this.qhly_bigeditY) delete this.qhly_bigeditY;
        }
      }
    };

    game.qhly_editDialog = function (title, detail, initValue, onok, onclose) {
      if (!_status.qhly_editDialogId) {
        _status.qhly_editDialogId = 0;
      }
      var id = _status.qhly_editDialogId;
      _status.qhly_editDialogId++;

      var dialog = ui.create.div('.qh-editdialog');
      if (lib.config.qhly_currentViewSkin == 'decade') dialog.classList.add('decade')
      var content = ui.create.div('.qh-editdialog-inner', dialog);
      var below = ui.create.div('.qh-editdialog-below', dialog);
      var text = "<h2>" + title + "</h2>";
      if (detail) {
        text += "<p>" + detail + "</p>";
      }
      text += '<textarea id="qhly_edit_text' + id + '" style="width:100%;height:80px;"></textarea><br><br>'
      var belowButton = "";
      belowButton += '<img src="' + lib.qhly_path + 'assets/image/qhly_ok2.png" id="qhly_edit_okbutton' + id + '"/>&nbsp;&nbsp;&nbsp;&nbsp;';
      belowButton += '<img src="' + lib.qhly_path + 'assets/image/qhly_cancel2.png" id="qhly_edit_cancelbutton' + id + '"/>';
      content.innerHTML = text;
      below.innerHTML = belowButton;
      document.body.appendChild(dialog);
      var img1 = document.getElementById('qhly_edit_okbutton' + id);
      var img2 = document.getElementById('qhly_edit_cancelbutton' + id);
      var input = document.getElementById('qhly_edit_text' + id);
      if (initValue) input.value = initValue;
      ui.qhly_addListenFunc(img1);
      ui.qhly_addListenFunc(img2);
      img1.listen(function () {
        if (onok) {
          onok(input.value, dialog);
        }
      });
      img2.listen(function () {
        if (onclose) {
          if (onclose(dialog)) {
            dialog.delete();
          }
        } else {
          dialog.delete();
        }
      });
      input.focus();
      return dialog;
    };

    game.qhly_chooseDialog = function(title,detail,initValue,list,onok,onclose){
      if (!_status.qhly_chooseDialogId) {
        _status.qhly_chooseDialogId = 0;
      }
      var id = _status.qhly_chooseDialogId;
      _status.qhly_chooseDialogId++;
      if(!list)list = [];
      var dialog = ui.create.div('.qh-editdialog');
      if (lib.config.qhly_currentViewSkin == 'decade') dialog.classList.add('decade')
      var content = ui.create.div('.qh-editdialog-inner', dialog);
      var below = ui.create.div('.qh-editdialog-below', dialog);
      var text = "<h3>" + title + "</h3>";
      if (detail) {
        text += "<p>" + detail + "</p>";
      }
      text += '<select id="qhly_choose_' + id + '" style="width:100%;height:30px;"></select><br><br>'
      var belowButton = "";
      belowButton += '<img src="' + lib.qhly_path + 'assets/image/qhly_ok2.png" id="qhly_choose_okbutton' + id + '" style = "display:block; width:66px;height:20px;"/>&nbsp;&nbsp;&nbsp;&nbsp;';
      belowButton += '<img src="' + lib.qhly_path + 'assets/image/qhly_cancel2.png" id="qhly_choose_cancelbutton' + id + '"style = "display:block; width:66px;height:20px;"/>';
      content.innerHTML = text;
      below.innerHTML = belowButton;
      document.body.appendChild(dialog);
      var img1 = document.getElementById('qhly_choose_okbutton' + id);
      var img2 = document.getElementById('qhly_choose_cancelbutton' + id);
      var input = document.getElementById('qhly_choose_' + id);
      for(var item of list){
        var obj = item;
        if(typeof obj == 'string'){
          obj = {name:obj,id:obj};
        }
        var opt = document.createElement('option');
        opt.innerHTML = obj.name + (obj.label?('['+obj.label+']'):"");
        opt.setAttribute('select_id', obj.id);
        if(initValue == obj.id){
          opt.selected = 'selected';
        }
        input.appendChild(opt);
      }
      var choose = {};
      ui.qhly_addListenFunc(img1);
      ui.qhly_addListenFunc(img2);
      img1.listen(function () {
        if (onok) {
          var opt = input.options[input.selectedIndex];
          onok(opt.getAttribute('select_id'), dialog);
        }
      });
      img2.listen(function () {
        if (onclose) {
          if (onclose(dialog)) {
            dialog.delete();
          }
        } else {
          dialog.delete();
        }
      });
      input.focus();
      return dialog;
    }

    game.qhly_playerWindow = function (node) {
      if (window.qhly_forbidPlayerWindow) return;             //给其他扩展一个变量接口，方便临时禁用单击武将弹出菜单功能（记得执行完你的功能后设为false哦）
      const player = node.parentNode;
      const playerName = node.className == 'primary-avatar' ? player.name1 : player.name2;
      if (_status.qhly_open || _status.bigEditing || _status.qhly_playerWindowing) return;
      _status.qhly_playerWindowing = true;
      function exit(e) {
        if (e) e.stopPropagation();
        var touch = document.getElementById('qhly_bigBackground');
        var black = document.getElementById('qhly_playerwindowbg');
        _status.qhly_playerWindowing = false;
        if (touch) touch.remove();
        if (black) black.remove();
      }
      var touchbg = ui.create.div('.qhly_bigBackground', document.body);
      touchbg.id = 'qhly_bigBackground';
      touchbg.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', exit);
      var blackbg = ui.create.div('.qhly-playerwindowbg', player);
      if (ui.arena.dataset.newDecadeStyle != 'on' && player.dynamic && (player.dynamic.primary != null || player.dynamic.deputy != null)) blackbg.style.cssText += 'top:-12%;width:101%;height:113%;border-radius: 300px 182px 20px 20px/80px 65px 20px 20px;'
      blackbg.id = 'qhly_playerwindowbg';
      blackbg.addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', exit);
      var buttons = new Array(3);
      for (var i = 0; i < 3; i++) {
        if (player.doubleAvatar || !player.dynamic || player.dynamic && player.dynamic.primary == null) {
          if (i == 2) continue;
        }
        buttons[i] = ui.create.div('.qhly-playerwindowbtn' + i, blackbg);
        buttons[i].id = 'qhly_playerwindowbtn' + i;
        buttons[i].addEventListener(lib.config.touchscreen ? 'touchstart' : 'mousedown', function (e) {
          e.stopPropagation();
          exit();
          game.qhly_playQhlyAudio('qhly_voc_dec_press', null, true);
          switch (this.id) {
            case 'qhly_playerwindowbtn0': {//武将信息
              game.qhly_open_new(playerName, lib.config.qhly_doubledefaultpage ? lib.config.qhly_doubledefaultpage : 'skill', node);
            }
              break;
            case 'qhly_playerwindowbtn1': {//换肤小窗
              if (lib.config.qhly_smallwiningame) {
                game.qhly_open_small(playerName, player, player);
              } else {
                game.qhly_open(playerName, 'skin', player);
              }
            }
              break;
            case 'qhly_playerwindowbtn2': {//调整动皮
              if (player.doubleAvatar) {
                alert('双将暂不支持编辑动皮');
                return;
              }
              if (typeof skinSwitch !== 'undefined' && skinSwitch.editBoxShowOrHide) {
                // 保存原始状态
                var originalMe = game.me;
                var originalEditTarget = null;
                
                // 先关闭可能已经打开的编辑框
                if (typeof window.dynamicEditBox !== 'undefined' && window.dynamicEditBox && window.dynamicEditBox.isShow) {
                  skinSwitch.editBoxShowOrHide();
                  // 等待关闭完成
                  setTimeout(function() {
                    openEditBoxForPlayer();
                  }, 100);
                } else {
                  openEditBoxForPlayer();
                }
                
                function openEditBoxForPlayer() {
                  // 多种方式强制设置编辑目标
                  
                  // 方式1：直接替换game.me
                  game.me = player;
                  
                  // 方式2：设置皮肤切换扩展的相关属性
                  if (typeof window.dynamicEditBox !== 'undefined' && window.dynamicEditBox) {
                    // 保存原始目标
                    originalEditTarget = window.dynamicEditBox.player;
                    
                    // 强制设置新目标
                    window.dynamicEditBox.player = player;
                    window.dynamicEditBox.editTarget = player;
                    window.dynamicEditBox.targetPlayer = player;
                    
                    // 调用相关方法
                    if (typeof window.dynamicEditBox.setPlayer === 'function') {
                      window.dynamicEditBox.setPlayer(player);
                    }
                    if (typeof window.dynamicEditBox.updateGlobalParams === 'function') {
                      window.dynamicEditBox.updateGlobalParams();
                    }
                    if (typeof window.dynamicEditBox.switchPlayer === 'function') {
                      window.dynamicEditBox.switchPlayer(player);
                    }
                  }
                  
                  // 方式3：设置skinSwitch的相关属性
                  if (typeof skinSwitch.targetPlayer !== 'undefined') {
                    skinSwitch.targetPlayer = player;
                  }
                  if (typeof skinSwitch.currentPlayer !== 'undefined') {
                    skinSwitch.currentPlayer = player;
                  }
                  if (typeof skinSwitch.editPlayer !== 'undefined') {
                    skinSwitch.editPlayer = player;
                  }
                  
                  // 方式4：设置全局变量
                  window.qhly_editTargetPlayer = player;
                  window.currentEditPlayer = player;
                  
                  // 延迟调用编辑功能，确保所有设置生效
                  setTimeout(function() {
                    // 最后一次确认设置
                    game.me = player;
                    if (typeof window.dynamicEditBox !== 'undefined' && window.dynamicEditBox) {
                      window.dynamicEditBox.player = player;
                    }
                    
                    // 调用动皮编辑功能
                    skinSwitch.editBoxShowOrHide();
                    
                    // 监听编辑框关闭事件，然后恢复状态
                    var checkClosed = setInterval(function() {
                      if (!window.dynamicEditBox || !window.dynamicEditBox.isShow) {
                        // 编辑框已关闭，恢复原始状态
                        clearInterval(checkClosed);
                        restoreOriginalState();
                      }
                    }, 200);
                    
                    // 备用恢复机制（10秒后强制恢复）
                    setTimeout(function() {
                      clearInterval(checkClosed);
                      restoreOriginalState();
                    }, 10000);
                  }, 100);
                }
                
                function restoreOriginalState() {
                  // 恢复原始状态
                  game.me = originalMe;
                  if (typeof window.dynamicEditBox !== 'undefined' && window.dynamicEditBox && originalEditTarget) {
                    window.dynamicEditBox.player = originalEditTarget;
                  }
                  // 清理全局变量
                  delete window.qhly_editTargetPlayer;
                  delete window.currentEditPlayer;
                }
              } else if (typeof game.qhly_bigEdit === 'function') {
              game.qhly_bigEdit(player);
              } else {
                alert('动皮编辑功能不可用，请确认皮肤切换扩展是否正常加载');
              }
            }
              break;
          }
        });
      }
      setTimeout(() => {exit()}, 1500); /*●*/
    }

    game.qhly_setOriginSkin = function (name, skin, node, state, skin2) {
      if (skin != null) {//国战兼容
        if (name.indexOf('gz_') == 0) {
          if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanSkin(name)) {
            var subname = name.slice(3);
            if (get.character(subname)) {
              name = subname;
            }
          }
        }
      }
      var realName = game.qhly_getRealName(name);
      var originFrom = (state.pkg.isExt && realName != name && skin) ? DEFAULT_PACKAGE.skin.standard : state.pkg.skin.standard;
      var originFrom1 = state.pkg.skin.origin;
      var originFrom2;
      var position = '50%';
      var setTrue = lib.qhly_skinChange[name] && lib.qhly_skinChange[name][game.qhly_earse_ext(skin)];
      if (skin) {
        if (skin2 && setTrue) {
          originFrom2 = realName + '/' + skin.substr(0, skin.length - 4) + '/' + skin.substr(0, skin.length - 4) + '2';
        }
        else {
          originFrom2 = realName + '/' + skin.substr(0, skin.length - 4);
        }
      }
      else {
        originFrom2 = realName + '/' + realName;
        skin = '经典形象.jpg';
      }
      originFrom2 += '.jpg';
      let image = new Image();
      image.src = lib.assetURL + originFrom1 + originFrom2;
      let theme = lib.config.qhly_currentViewSkin == 'decade' ? true : false;
      let rarity = document.getElementsByClassName('qh-avatarrarity');
      image.onload = function () {
        let landscape = false;
        if (this.width > this.height && theme) landscape = true;
        node.classList.remove('qh-image-lutou');
        node.classList.add('qh-image-standard');
        if (theme) {
          node.classList.add('decadeBig');
          if (landscape) {
            node.classList.add('landscape');
            if (rarity) {
              rarity[0].classList.remove('stand');
              rarity[0].classList.add('landscape');
            }
            position = '62%';
          }
          else {
            node.classList.remove('landscape');
            if (rarity) {
              rarity[0].classList.remove('landscape');
              rarity[0].classList.add('stand');
            }
          }
          state.mainView.avatar.classList.add('noBorder');
          state.mainView.avatarBorder.classList.add('noBorder');
        }
        node.style.backgroundImage = 'url(' + image.src + ')';
        node.style.backgroundSize = 'cover';
        var positionArgument = lib.config.qhly_currentViewSkin;
        if (game.qhly_getPlayerStatus(state.mainView.avatarImage, null, state.name) == 2) {
          positionArgument = lib.config.qhly_currentViewSkin + '2';
        }
        if (lib.qhly_skinEdit[realName] && lib.qhly_skinEdit[realName][skin] && lib.qhly_skinEdit[realName][skin][positionArgument]) {
          position = lib.qhly_skinEdit[realName][skin][positionArgument];
        }
        node.style.setProperty('--p', position);
      }
      image.onerror = function () {
        if (state.pkg.isLutou || lib.config.qhly_lutou) {
          node.classList.remove('qh-image-standard');
          node.classList.add('qh-image-lutou');
        }
        if (theme) {
          node.classList.remove('decadeBig');
          node.classList.remove('landscape');
          if (rarity) {
            rarity[0].classList.remove('stand');
            rarity[0].classList.remove('landscape');
          }
          state.mainView.avatar.classList.remove('noBorder');
          state.mainView.avatarBorder.classList.remove('noBorder');
        }
        if (skin2 && setTrue) {
          node.qhly_origin_setBackgroundImage(originFrom + lib.qhly_skinChange[realName][game.qhly_earse_ext(skin)].image1);
          node.style.backgroundSize = 'cover';
        }
        else node.setBackground(name, 'character');
      }
    }
}
