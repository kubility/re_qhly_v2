/**
 * view/controls.js —— 视图控件与工具职责（refreshSShp/playShoushaAvatar/formatDS/setDoubleGroup/addDrag/autoChangeSkin 等）
 *
 * 从 content.js 按职责打散抽出。函数通过 game./get./lib./window. 全局挂载与互调，
 * 无 content.js 顶层闭包依赖，故可独立注册。挂载名逐字不变。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerControls() {
    game.qhly_addDrag = function (button, parent, dragCallback) {
      var state = {};
      button.style.transition = 'transform 0s';
      var boundControl = function (pos) {
        var rect = game.qhly_handleRect(parent.getBoundingClientRect());
        var rectb = game.qhly_handleRect(button.getBoundingClientRect());
        var x = pos.x;
        var y = pos.y;
        if (x < rect.left) {
          x = rect.left;
        }
        if (x + rectb.width > rect.left + rect.width) {
          x = rect.left + rect.width - rectb.width;
        }
        if (y < rect.top) {
          y = rect.top;
        }
        if (y + rectb.height > rect.top + rect.height) {
          y = rect.top + rect.height - rectb.height;
        }
        return { x: x, y: y };
      };
      var onMouseDown = function (event) {
        var pos = lib.qhly_getEventPosition(event);
        state.originPos = pos;
        var rect = game.qhly_handleRect(button.getBoundingClientRect());
        state.originButtonPos = { x: rect.left, y: rect.top };
        state.isDragging = true;
      };
      var onMouseMove = function (event) {
        if (state.isDragging) {
          state.moved = true;
          var pos = lib.qhly_getEventPosition(event);
          var cpos = lib.qhly_relativePos(state.originPos, pos);
          var npos = lib.qhly_addPos(cpos, state.originButtonPos);
          npos = boundControl(npos);
          var rect = game.qhly_handleRect(parent.getBoundingClientRect());
          var fpos = lib.qhly_relativePos({ x: rect.left, y: rect.top }, npos);
          button.style.left = fpos.x.toFixed(2) + 'px';
          button.style.top = fpos.y.toFixed(2) + 'px';
          button.style.bottom = '';
          button.style.right = '';
        }
      };
      var onMouseUp = function (event) {
        if (state.isDragging) {
          if (state.moved) {
            var pos = lib.qhly_getEventPosition(event);
            var cpos = lib.qhly_relativePos(state.originPos, pos);
            var npos = lib.qhly_addPos(cpos, state.originButtonPos);
            npos = boundControl(npos);
            var rect = game.qhly_handleRect(parent.getBoundingClientRect());
            var fpos = lib.qhly_relativePos({ x: rect.left, y: rect.top }, npos);
            button.style.left = fpos.x.toFixed(2) + 'px';
            button.style.top = fpos.y.toFixed(2) + 'px';
            button.style.bottom = '';
            button.style.right = '';
            delete state.moved;
            button.qhly_moveTime = (new Date()).valueOf();
            if (dragCallback) {
              dragCallback({ left: button.style.left, top: button.style.top, bottom: '', right: '' }, button);
            }
          }
        }
        delete state.isDragging;
      }
      if (lib.config.touchscreen) {
        button.addEventListener('touchstart', onMouseDown);
        button.addEventListener('touchend', onMouseUp);
        button.addEventListener('touchcancel', onMouseUp);
        button.addEventListener('touchmove', onMouseMove);
      } else {
        button.addEventListener('mousedown', onMouseDown);
        button.addEventListener('mouseup', onMouseUp);
        button.addEventListener('mouseleave', onMouseUp);
        button.addEventListener('mousemove', onMouseMove);
      }
    };

    game.qhly_createSilder = function (min, max, value) {
      //此方法代码来自十周年UI。
      var slider = document.createElement('input');
      var onchange = function () {
        var percent = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
        slider.style.backgroundSize = percent + '% ' + '100%';
      };
      slider.style.width = "100%";
      var valueProp = Object.getOwnPropertyDescriptor(slider.__proto__, 'value');
      Object.defineProperties(slider, {
        value: {
          configurable: true,
          get: function () {
            return valueProp.get.call(this);
          },
          set: function (value) {
            valueProp.set.call(this, value);
            onchange();
          }
        }
      });

      slider.className = 'slider';
      slider.type = 'range';
      slider.addEventListener('input', onchange);

      slider.min = (typeof min == 'number') ? min : 0;
      slider.max = (typeof max == 'number') ? max : 100;
      slider.value = (typeof value == 'number') ? value : ((max - min) * 0.5);
      return slider;
    };

    game.qhly_autoChangeSkin = function () {
      if (lib.config.qhly_autoChangeSkin && lib.config.qhly_autoChangeSkin != 'close') {
        _status.qhly_changeSkinFunc = function () {
          if (game && game.players && game.players.length) {
            var pls = game.players.slice(0);
            var names = [];
            for (var p of pls) {
              if (p.name1) names.push(p.name1);
              if (p.name2) names.push(p.name2);
            }
            names.randomSort();
            var func = function (arr, f) {
              if (arr.length == 0) return;
              var n = arr.shift();
              game.qhly_getSkinModels(n, function (list) {
                if (list && list.length) {
                  list = list.map(item=>{
                    if(item.skinId){
                      return item.skinId;
                    }else{
                      return false;
                    }
                  });
                  var sk = game.qhly_getSkin(n);
                  var players = game.players.concat(game.dead);
                  var player;
                  for (var p of players) {
                    if (p.name1 == n || p.name2 == n) player = p;
                  }
                  var player = game.filterPlayer(function (c) { return c.name1 == n || c.name2 == n })[0];
                  if (list.includes(sk)) {
                    list.remove(sk);
                  }
                  if (sk && !list.includes(false)) {
                    list.push(false);
                  }
                  list = list.filter(function (current) {
                    return !game.qhly_skinIsBanned(n, current);
                  });
                  if (list.length == 0) {
                    f(arr, f);
                    return;
                  }
                  //game.me.say(get.translation(n)+sk+"....."+get.translation(list));
                  if (!_status.qhly_open && !_status.bigEditing && !_status.qhly_playerWindowing) game.qhly_setCurrentSkin(n, list.randomGet(), function () {
                    game.qhly_changeDynamicSkin(n);
                    if (player && lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && (lib.config.qhly_currentViewSkin == 'decade' || lib.config.qhly_currentViewSkin == 'shousha')) player.playChangeSkinEffect(player.name2 && player.name2 == n);
                  }, true);
                  game.qhly_autoChangeSkin();
                } else {
                  f(arr, f);
                }
              }, false);

            };
            func(names, func);
          }
        };
        _status.qhly_changeSkinTimer = setTimeout(_status.qhly_changeSkinFunc, parseInt(lib.config.qhly_autoChangeSkin) * 1000);
      }
    };

    game.qhly_createBelowMenu = function (items, parent) {
      var menu = ui.create.div('.qh-below-menu', parent);
      var content = "";
      if (!_status.qhly_belowMenuId) {
        _status.qhly_belowMenuId = 1;
      } else {
        _status.qhly_belowMenuId++;
      }
      var id = _status.qhly_belowMenuId;
      content += "<table style='width:100%;height:auto;' border='0' frame='void' rules='none'>";
      var bid_i = 0;
      for (var item of items) {
        content += "<tr>";
        content += "<td class='qh-below-menu-item' id='qhly_below_menu_" + id + "_" + bid_i + "'>" + item.name + "</td>";
        content += "</tr>";
        bid_i++;
      }
      content += "</table>";
      menu.innerHTML = content;
      lib.setScroll(menu);
      for (var i = 0; i < bid_i; i++) {
        var td = document.getElementById('qhly_below_menu_' + id + "_" + i);
        if (td) {
          ui.qhly_addListenFunc(td);
          (function (i, td) {
            td.listen(function (e) {
              var item = items[i];
              if (item.onchange) {
                item.onchange();
              }
              e.stopPropagation();
            });
          })(i, td);
        }
      }
      return menu;
    };

    game.qhly_getCharacterZhanjiPage = function (name) {
      var str = "";
      var record = lib.config.qhly_winrecord;
      if (record && record[name]) {
        var modekeys = Object.keys(record[name]);
        var modeSort = {
          'identity': 1,
          'guozhan': 2,
          'doudizhu': 3,
        };
        modekeys.sort(function (a, b) {
          if (a == b) return 0;
          if (modeSort[a] && modeSort[b]) {
            return modeSort[a] - modeSort[b];
          }
          if (modeSort[a]) {
            return -1;
          }
          if (modeSort[b]) {
            return 1;
          }
          return a < b ? -1 : 1;
        });
        for (var mode of modekeys) {
          str += "<h1>" + get.translation(mode) + "模式：</h1>";
          var identitySort = {
            '主公': 1,
            '盟主': 2,
            '忠臣': 3,
            '侠士': 4,
            '护卫': 5,
            '反贼': 6,
            '乱寇': 7,
            '刺客': 8,
            '逆贼': 9,
            '内奸': 10,
            '细作': 11,
            '僭主': 12,
            '地主': 13,
            '农民': 14,
          };
          var identKeys = Object.keys(record[name][mode]);
          identKeys.sort(function (a, b) {
            if (a == b) return 0;
            if (identitySort[a] && identitySort[b]) {
              return identitySort[a] - identitySort[b];
            }
            if (identitySort[a]) {
              return -1;
            }
            if (identitySort[b]) {
              return 1;
            }
            return a < b ? -1 : 1;
          });
          for (var identity of identKeys) {
            var ri = record[name][mode][identity];
            var win = ri.win ? ri.win : 0;
            var lose = ri.lose ? ri.lose : 0;
            str += "<h2>" + identity + "：</h2>";
            str += "<p>胜利：" + win;
            str += "&nbsp;&nbsp;失败：" + lose;
            str += "&nbsp;&nbsp;总场：" + (win + lose);
            str += "&nbsp;&nbsp;胜率：" + (((win + lose) <= 0) ? 0 : ((win * 100 / (win + lose)).toFixed(2))) + "%";
            str += "</p>";
            str += "<br>";
          }
        }
      } else {
        return "该武将还未进行过对局。";
      }
      return str;
    };

    game.qhly_refresh = function (name) {
      if (_status.qh_sourceNode) {
        _status.qh_sourceNode.setBackground(_status.qh_sourceNodeName, 'character');
      }
      var players = game.players;
      if (players) {
        players = players.slice(0);
      } else {
        return;
      }
      if (game.dead) {
        players = players.concat(game.dead);
      }
      if (!players.length) return;
      players = players.filter(function (player) {
        if (player.name1 == name || player.name2 == name) {
          return true;
        }
        var name2 = name;
        //关于国战武将特别配置。
        if (name2.indexOf('gz_') < 0) {
          name2 = 'gz_' + name2;
        } else {
          name2 = name.slice(3);
        }
        return player.name1 == name2 || player.name2 == name2;
      });
      if (!players.length) return;
      for (var player of players) {
        var avatar;
        var fakeavatar;
        var name2 = "";
        if (name.indexOf('gz_') < 0) {
          name2 = 'gz_' + name;
        } else {
          name2 = name.slice(3);
        }
        if (player.name1 == name || player.name1 == name2) {
          avatar = player.node.avatar;
          fakeavatar = avatar.cloneNode(true);
          if (player.node.qhly_skinButton1) {
            if (lib.config.qhly_dragButtonPosition === 'no') {
              var key = 'qhly_dragButtonPositionOf_' + player.name1;
              var skin = game.qhly_getSkin(player.name1);
              if (skin) {
                key = key + '_' + skin;
              }
              if (lib.config[key]) {
                for (var s in lib.config[key]) {
                  player.node.qhly_skinButton1.style[s] = lib.config[key][s];
                }
              }
            }
          }
        } else if (player.name2 == name || player.name2 == name2) {
          avatar = player.node.avatar2;
          fakeavatar = avatar.cloneNode(true);
          if (player.node.qhly_skinButton2) {
            if (lib.config.qhly_dragButtonPosition === 'no') {
              var key = 'qhly_dragButtonPositionOf_' + player.name2;
              var skin = game.qhly_getSkin(player.name2);
              if (skin) {
                key = key + '_' + skin;
              }
              if (lib.config[key]) {
                for (var s in lib.config[key]) {
                  player.node.qhly_skinButton2.style[s] = lib.config[key][s];
                }
              }
            }
          }
        } else {
          continue;
        }
        var finish = function (bool, fakeavatar) {
          var player = avatar.parentNode;
          if (bool) {
            fakeavatar.style.boxShadow = 'none';
            player.insertBefore(fakeavatar, avatar.nextSibling);
            setTimeout(function () {
              fakeavatar.delete();
            }, 100);
          }
          //if (bool && lib.config['extension_千幻聆音_qhly_decadeChangeEffect'] && (lib.config.qhly_smallwindowstyle == 'decade' || lib.config.qhly_smallwindowstyle == 'shousha')) player.playChangeSkinEffect(avatar == player.node.avatar2)
          else if (bool && !lib.config.low_performance) {
            player.$rare();
          }
        }
        avatar.setBackground(name, 'character');
        finish(true, fakeavatar);
      }
    };

    game.qhly_refreshSShp = function (state) {
      var hp = state.intro[2], group;
      if (state.group && Array.isArray(state.group)) group = state.group[1];
      else if (lib.config.qhly_doubleGroup && lib.config.qhly_doubleGroup[state.name]) {
        if (lib.config.doubleGroupCharacter && lib.config.doubleGroupCharacter.includes(state.name) || get.is.double(state.name)) {
          group = lib.config.qhly_doubleGroup[state.name][1];
        }
        else group = state.intro[1];
      }
      else group = state.intro[1];
      var hpBorder;
      switch (group) {
        case 'shu': hpBorder = 'red'; break;
        case 'wu': hpBorder = 'green'; break;
        case 'wei': hpBorder = 'blue'; break;
        case 'qun': hpBorder = 'yellow1'; break;
        case 'shen': hpBorder = 'yellow2'; break;
        case 'jin': case 'ye': hpBorder = 'purple'; break;
        default: hpBorder = state.pkg.sshpBorder && state.pkg.sshpBorder[group];
      }
      var HP = 0, MAXHP = 0, hpNode;//血量 空血量
      if (typeof hp == 'string') {
        var hp2 = hp.split('/');
        if (hp2.length > 1) {
          HP = hp2[0];
          MAXHP = hp2[1];
        } else {
          HP = hp2[0];
        }
      } else HP = hp;
      function getWidth(str, index) {
        let len = str.length;
        let words = str.charAt(index);
        let onenum = str.match(/1/g);
        if (onenum) {
          onenum = onenum.length;
          let result = 0;
          result = 2 / (onenum + (len - onenum) * 1.64);
          if (words == '1') return result.toFixed(2) + 'em';
          else return (1.64 * result).toFixed(2) + 'em';
        } else return 2 / len.toFixed(2) + 'em';
      }
      state.mainView.hp.innerHTML = '';
      var slimName = state.name.split('_');
      slimName = slimName[slimName.length - 1];
      const excludeName = ['xiahouyuan', 'guanyu', 'sunjian', 'simashi', 'lvbu'];
      if (state.mainView.skinTypeGuozhan) {  //显示国战血量
        if (get.mode() != 'guozhan' && excludeName.includes(slimName) && state.name != 're_lvbu') HP++;//非国战模式下除界吕布以外角色显示普通模式血量+1
        HP = HP *= 0.5;
        if (HP <= 5) {
          for (var i = 0; i < Math.floor(HP); i++) {
            hpNode = ui.create.div('.qh-hpGZtext', state.mainView.hp);
            if (hpBorder) {
              var url1 = `url('shousha/chr_detail_guo_hp_${hpBorder}.png')`;
              hpNode.style.setProperty('--u', url1);
            }
          }
          if (HP % 1 != 0) {
            var url2 = `url('shousha/chr_detail_guo_hp_${hpBorder}_2.png')`;
            hpNode = ui.create.div('.qh-hpGZtext.blank', state.mainView.hp);
            hpNode.style.setProperty('--ub', url2);
          }
        } else {
          if(isFinite(HP)){
            HP = 'I';
          }else{
            HP = HP + '';
          }
          hpNode = ui.create.div('.qh-hptextnumber', state.mainView.hp);
          for (var i = 0; i < HP.length; i++) {
            var hpNumber = ui.create.div('.qh-hpnumber', hpNode);
            hpNumber.style.backgroundImage = 'url(' + lib.qhly_path + 'assets/theme/shousha/hp_num_' + HP.substr(i, 1) + '.png)';
            if(HP == 'I'){
              hpNumber.style.transform = "scale(1.5)";
            }
          }
          hpNode = ui.create.div('.qh-hpGZtext', state.mainView.hp);
          hpNode.style.backgroundImage = 'url(' + lib.qhly_path + 'assets/theme/shousha/hp_num_x.png)';
          hpNode = ui.create.div('.qh-hpGZtext', state.mainView.hp);
          if (hpBorder) {
            var url = `url('shousha/chr_detail_guo_hp_${hpBorder}.png')`;
            hpNode.style.setProperty('--u', url);
          }
        }
      } else {  //显示其他模式血量
        if (get.mode() == 'guozhan' && HP == 5) {
          if (state.name != 'gz_jin_simashi') HP--;//国战模式下5血角色显示普通模式血量-1
          else {
            HP = 3;
            MAXHP = 4;
          }
        }
        if (HP > 5 || MAXHP > 5) {
          if(!isFinite(HP) || HP == "infinity" || HP == "Infinity" || HP == "∞"){
            HP = 'I';
          }else{
            HP = HP + '';
          }
          if (MAXHP){
            if(!isFinite(MAXHP) || MAXHP == "infinity" || MAXHP == "Infinity" || MAXHP == "∞"){
              MAXHP = "I";
            }else{
              MAXHP = MAXHP + '';
            }
          }
          hpNode = ui.create.div('.qh-hptextnumber', state.mainView.hp);
          if (MAXHP) {
            for (var i = 0; i < MAXHP.length; i++) {
              var hpNumber = ui.create.div('.qh-hpnumber', hpNode);
              hpNumber.style.backgroundImage = 'url(' + lib.qhly_path + 'assets/theme/shousha/hp_num_' + MAXHP.substr(i, 1) + '.png)';
              hpNumber.style.setProperty('--w', getWidth(MAXHP, i));
              if(MAXHP == 'I'){
                hpNumber.style.transform = "scale(1.5)";
              }
            }
            ui.create.div('.qh-hpsplit', state.mainView.hp);
          }
          hpNode = ui.create.div('.qh-hptextnumber', state.mainView.hp);
          for (var i = 0; i < HP.length; i++) {
            var hpNumber = ui.create.div('.qh-hpnumber', hpNode);
            hpNumber.style.backgroundImage = 'url(' + lib.qhly_path + 'assets/theme/shousha/hp_num_' + HP.substr(i, 1) + '.png)';
            hpNumber.style.setProperty('--w', getWidth(HP, i));
            if(HP == 'I'){
              hpNumber.style.transform = "scale(1.5)";
            }
          }
          if (!MAXHP) {
            hpNode = ui.create.div('.qh-hptext', state.mainView.hp);
            hpNode.style.cssText = `width:1.5em;height:1.5em;margin-bottom:0.4em;background-image:url(${lib.qhly_path}theme/shousha/hp_num_x.png)`
          }
          hpNode = ui.create.div('.qh-hptext', state.mainView.hp);
          if (hpBorder) {
            var url1 = `url('shousha/chr_detail_hp_${hpBorder}.png')`;
            var url2 = `url('shousha/chr_detail_hp_${hpBorder}_none.png')`;
            hpNode.style.setProperty('--u', url1);
            hpNode.style.setProperty('--ub', url2);
          }
        } else {
          for (var i = 0; i < HP; i++) {
            hpNode = ui.create.div('.qh-hptext', state.mainView.hp);
            if (hpBorder) {
              var url1 = `url('shousha/chr_detail_hp_${hpBorder}.png')`;
              var url2 = `url('shousha/chr_detail_hp_${hpBorder}_none.png')`;
              hpNode.style.setProperty('--u', url1);
              hpNode.style.setProperty('--ub', url2);
            }
          }
          if (MAXHP) {
            for (var i = 0; i < (MAXHP - HP); i++) {
              hpNode = ui.create.div('.qh-hptext.blank', state.mainView.hp);
              if (hpBorder) {
                var url1 = `url('shousha/chr_detail_hp_${hpBorder}.png')`;
                var url2 = `url('shousha/chr_detail_hp_${hpBorder}_none.png')`;
                hpNode.style.setProperty('--u', url1);
                hpNode.style.setProperty('--ub', url2);
              }
            }
          }
        }
      }
    }

    game.qhly_setDoubleGroup = function (state) {
      let border = get.character(state.name);
      if(border){
        border = border.groupBorder;
      }
      var group, dg;
      if (lib.config.qhly_doubleGroup && lib.config.qhly_doubleGroup[state.name]) {
        if (lib.config.doubleGroupCharacter && lib.config.doubleGroupCharacter.includes(state.name) || get.is.double(state.name)) {
          dg = true;
          group = lib.config.qhly_doubleGroup[state.name][0] + lib.config.qhly_doubleGroup[state.name][1];
        }
        else group = state.intro[1];
      }
      else {
        const groupList = ['jin', 'wei', 'shu', 'wu', 'qun', 'jin'];
        group = state.intro[1];
        state.group = group;
        if (lib.config.doubleGroupCharacter && lib.config.doubleGroupCharacter.includes(state.name) || get.is.double(state.name)) {
          dg = true;
          if (!lib.config.qhly_doubleGroup) game.saveConfig('qhly_doubleGroup', {});
          if (lib.config.qhly_doubleGroup[state.name]) group = lib.config.qhly_doubleGroup[state.name];
          else if (get.is.double(state.name)) {
            group = get.is.double(state.name, true);
          } else {
            if (groupList.includes(group)) group = [group, groupList[groupList.indexOf(group) + 1]];
            else group = ['jin', 'wei'];
          }
          state.group = [...group];
          group = group[0] + group[1];
        }
      }
      var path;
      switch (group) {
        case 'shu': case 'wu': case 'wei': case 'qun': case 'jin': case 'key': case 'shen': case 'ye': path = group; break;
        default: if (state.pkg.ssborder) path = state.pkg.ssborder;
        else if (dg) path = group;
      }
      if (path) {
        var url1;
        if(border){
        switch(lib.config.qhly_nonamestyle){
        case"xin":
        url1 = `url('${state.pkg.ssborder || 'shousha/border2/'}${group}_zi.png'),url('${state.pkg.ssborder || 'shousha/border2/'}${border}_frame.png')`;
        break;
        case"Elysia":
        url1 = `url('${state.pkg.ssborder || 'Elysia/border2/'}${group}_zi.png'),url('${state.pkg.ssborder || 'Elysia/border2/'}${border}_frame.png')`;
        break;
        case"old":
        url1 = `url('${state.pkg.ssborder || 'shousha_old/border2/'}${group}_zi.png'),url('${state.pkg.ssborder || 'shousha_old/border2/'}${border}_frame.png')`;
        break;
        case"daojian":
        url1 = `url('${state.pkg.ssborder || 'daojian/border2/'}${group}_zi.png'),url('${state.pkg.ssborder || 'daojian/border2/'}${border}_frame.png')`;
        break;
       }
         }else{
           if(lib.config.qhly_nonamestyle == 'xin'){
           url1 = `url('${state.pkg.ssborder || 'shousha/'}${group}.png')`;
            }else if(lib.config.qhly_nonamestyle == 'Elysia'){
           url1 = `url('${state.pkg.ssborder || 'Elysia/'}${group}.png')`;
            }else if(lib.config.qhly_nonamestyle == 'old'){
           url1 = `url('${state.pkg.ssborder || 'shousha_old/'}${group}.png')`;
           }else if(lib.config.qhly_nonamestyle == 'daojian'){
          url1 = `url('${state.pkg.ssborder || 'daojian/'}${group}.png')`;
        }
        }
        
        var url2;
        /*武将框头部拿走*/
        /*if(border){
          url2 = `url('${state.pkg.ssborder || 'shousha/'}${border}_top.png')`;
        }else{
          url2 = `url('${state.pkg.ssborder || 'shousha/'}${group}_top.png')`;
        }*/
        state.mainView.avatarLabel.style.setProperty('--u', url2);
        state.mainView.avatarLabelOther.style.setProperty('--u', url1);
      }
      game.qhly_refreshSShp(state);
    }

    game.qhly_formatDS = function (obj, namex) {
      if (!lib.config['extension_千幻聆音_qhly_formatDS'] || obj._hasFormated) return obj;
      var keys = Object.keys(obj);
      var bianshenFlag = false, texiaoFlag = false;
      for (var key of keys) {
        if (key == 'dynamicBackground') obj.beijing = { name: obj.dynamicBackground };
        if (key == 'beijing') obj.dynamicBackground = obj.beijing.name;
        if (key == 'decade') obj.shizhounian = true;
        if (key == 'shizhounian') obj.decade = true;
        if (key == 'transform' && (obj.transform.low && obj.transform.high || obj.transform.juexingji) && !bianshenFlag) {
          bianshenFlag = true;
          if (obj.transform.low) {
            //let To = eval(obj.transform.low);
            let index = obj.transform.low.indexOf('.') + 1;
            index = obj.transform.low.indexOf('.', index) + 1;
            let To = obj.transform.low.substring(index, obj.transform.low.length).replace('.', '/');
            //let From = eval(obj.transform.high);
            obj.special = {
              变身1: {
                hp: 2,
                name: To,
              },
              condition: {
                lowhp: {
                  transform: ['变身1'],
                  recover: true,
                },
              }
            }
          } else if (obj.transform.juexingji) {
            let index = obj.transform.juexingji.indexOf('.') + 1;
            index = obj.transform.juexingji.indexOf('.', index) + 1;
            let To = obj.transform.juexingji.substring(index, obj.transform.juexingji.length).replace('.', '/');
            obj.special = {
              变身: {
                name: To,
              },
              condition: {
                juexingji: {
                  transform: "变身",
                },
              }
            }
          }
        }
        else if (key == 'special' && obj.special.condition && !bianshenFlag) {
          bianshenFlag = true;
          if (obj.special.condition.lowhp) {
            let str = obj.special.condition.lowhp.transform;
            if (Array.isArray(str)) str = str[0];
            let To = obj.special[str].name ? obj.special[str].name : obj.name.slice(0, obj.name.lastIndexOf('/'));
            To = 'decadeUI.dynamicSkin.' + To.replace('/', '.');
            let currentSkin = game.qhly_getSkin(namex);
            if (currentSkin) currentSkin = game.qhly_earse_ext(currentSkin);
            let From = 'decadeUI.dynamicSkin.' + namex + '.' + currentSkin;
            obj.transform = {
              low: To,
              high: From,
            }
          } else if (obj.special.condition.juexingji) {
            let str = obj.special.condition.juexingji.transform;
            if (Array.isArray(str)) str = str[0];
            let To = obj.special[str].name ? obj.special[str].name : obj.name.slice(0, obj.name.lastIndexOf('/'));
            To = 'decadeUI.dynamicSkin.' + To.replace('/', '.');
            obj.transform = {
              juexingji: To,
            }
          }
        }
        if (key == 'effects' && !texiaoFlag) {
          texiaoFlag = true;
          if (obj.effects.chuchang) {
            obj.chuchang = {
              name: obj.effects.chuchang,
              action: 'play'
            }
          }
          obj.gongji = obj.effects.gongji;
          if (obj.gongji) obj.gongji.action = 'gongji';
          obj.teshu = obj.effects.jineng;
          if (obj.teshu) obj.teshu.action = 'jineng';
        }
        else if ((key == 'chuchang' || key == 'teshu' || key == 'gongji') && !texiaoFlag) {
          texiaoFlag = true;
          obj.effects = {
            gongji: obj.gongji,
            jineng: obj.teshu,
            chuchang: obj.chuchang,
          }
        }
        if ((obj.shizhounian || obj.decade) && (obj.gongji || obj.teshu)) obj.shan = 'play3';
      }
      obj._hasFormated = true;
      return obj;
    }

    game.playShoushaAvatar = function (node, flip, name) {
      if (!lib.config['extension_千幻聆音_qhly_shoushaTexiao'] || !window.decadeUI) return;
      var mainPlayer = document.getElementById('mainView');
      if (!mainPlayer || !node.dynamic || !node.dynamic.primary || node.dynamic.primary.name != _status.currentTexiao || _status.bigEditing) {
        clearInterval(_status.texiaoTimer);
        clearTimeout(_status.texiaoTimer2);
        return;
      }
      if (game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
        node.isQhlx = true // 表示当前动皮角色是千幻雷修版本的
        window.skinSwitch.postMsgApi.actionGongJi(node)  // 直接调用封装的播放动皮
      } else {
        let res;
          function canBeAction(player) {
            let isPrimary = player.dynamic.primary;
            let res = {
              isDouble: false,
              deputy: false,
              needHide: false
            }
            res.dynamic = isPrimary;
            return res;
          }
          res = canBeAction(node);
          if (res) {
            var renderer = node.dynamic.renderer;
            var canvas = node.getElementsByClassName("animation-player")[0];
            //var dynamicWrap = node.getElementsByClassName("qhdynamic-big-wrap")[0];
            renderer.onmessage = function (e) {
              if (e.data) {
                //if (dynamicWrap) dynamicWrap.style.zIndex = "64";
                if (canvas) {
                  canvas.style.position = "fixed";
                  canvas.style.height = "100%";
                  canvas.style.width = "100%";
                }
                node.style.zIndex = 64;

                renderer.onmessage = function (e) {
                  if (e.data) {
                    renderer.onmessage = function (e) {
                      //if (dynamicWrap) dynamicWrap.style.zIndex = "62";
                      if (canvas) {
                        canvas.style.height = null;
                        canvas.style.width = null;
                        canvas.style.position = null;
                      }
                      node.style.zIndex = 62;
                      node.GongJi = false;
                    };
                  }
                };
              } else {
                //dynamicWrap = null;
                canvas = null;
                renderer = null;
                res = null;
              }
            };
            var tempX = node.dynamic.primary.x, chukuangX = tempX, qianjingX = tempX;
            var tempY = node.dynamic.primary.y, chukuangY = tempY, qianjingY = tempY;
            var tempA = node.dynamic.primary.angle || 0, chukuangA = tempA, qianjingA = tempA;
            var tempS = node.dynamic.primary.scale || 1, chukuangS = tempS, qianjingS = tempS;
            var realName = game.qhly_getRealName(name);
            var skin = game.qhly_getSkin(name);
            var theme = lib.config.qhly_currentViewSkin;
            if (lib.qhly_skinEdit[realName] && lib.qhly_skinEdit[realName][skin] && lib.qhly_skinEdit[realName][skin].bigAvatar && lib.qhly_skinEdit[realName][skin].bigAvatar.chukuang && lib.qhly_skinEdit[realName][skin].bigAvatar.chukuang[theme]) {
              let res2 = lib.qhly_skinEdit[realName][skin].bigAvatar.chukuang[theme];
              if (res2.x != undefined) chukuangX = res2.x;
              if (res2.y != undefined) chukuangY = res2.y;
              if (res2.angle != undefined) chukuangA = res2.angle;
              if (res2.scale != undefined) chukuangS = res2.scale;
            }
                        
            // 读取qianjing参数
            if (lib.qhly_skinEdit[realName] && lib.qhly_skinEdit[realName][skin] && lib.qhly_skinEdit[realName][skin].bigAvatar && lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing && lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme]) {
              let res3 = lib.qhly_skinEdit[realName][skin].bigAvatar.qianjing[theme];
              if (res3.x != undefined) qianjingX = res3.x;
              if (res3.y != undefined) qianjingY = res3.y;
              if (res3.angle != undefined) qianjingA = res3.angle;
              if (res3.scale != undefined) qianjingS = res3.scale * (temp ? temp.qhly_resizeRatio : 1);
            }
            if (renderer.postMessage) renderer.postMessage({
              message: "ACTION",
              id: node.dynamic.id,
              action: "Qhly",
              skinID: res.dynamic.id,
              x: tempX,
              y: tempY,
              scale: tempS,
              angle: tempA,
              chukuangX: chukuangX,
              chukuangY: chukuangY,
              chukuangA: chukuangA,
              chukuangS: chukuangS,
              qianjingX: qianjingX,
              qianjingY: qianjingY,
              qianjingA: qianjingA,
              qianjingS: qianjingS,
              flipX: flip,
            });
          }
      }
    }
}
