/**
 * skin/detect.js —— 从 content.js 按职责抽出（工厂注入上下文，函数体逐字保留）。
 * 生成的注册模块：registerDetect(lib, game, ui, get, _status) 把函数挂到 game 对象。
 */
export function registerDetect(lib, game, ui, get, _status) {
    game.qhly_getShoushajinjie = function (name) {
      if (!name || typeof name != 'string') return [0, 0, 0];
      if (!lib.config.qhly_shoushadengjie[name]) lib.config.qhly_shoushadengjie[name] = 0;
      var dengjie = 0, current = lib.config.qhly_shoushadengjie[name], need = 190000;
      for (var i = 0; i < _status.qhly_shoushajinjie.length; i++) {
        if (current >= _status.qhly_shoushajinjie[i]) {
          dengjie++;
          current -= _status.qhly_shoushajinjie[i];
          need -= _status.qhly_shoushajinjie[i];
        };
      }
      need -= current;
      if (current == 0 && !_status.qhly_shoushajinjie[dengjie]) current = _status.qhly_shoushajinjie[dengjie - 1]
      return [dengjie, current, need];
    }

    game.qhly_getDengJie = function (name) { //十周年样式中通过game.getRarity获取css中的属性等阶
      var playerDengjie = 'one';
      if (!lib.config['extension_千幻聆音_qhly_decadeDengjie'] || lib.config['extension_千幻聆音_qhly_decadeDengjie'] == 'auto') {
        switch (game.getRarity(name)) {
          case 'common': playerDengjie = 'two'; break;
          case 'junk': playerDengjie = 'one'; break;
          case 'rare': playerDengjie = 'three'; break;
          case 'epic': playerDengjie = 'four'; break;
          default: playerDengjie = 'five';
        }
      }
      else playerDengjie = lib.config['extension_千幻聆音_qhly_decadeDengjie'];
      return playerDengjie;
    }

    game.qhly_getCurrentPlayer = function (str) {
      var list = [];
      var players = game.players.concat(game.dead);
      for (var i = 0; i < players.length; i++) {
        if (players[i].name1 == str) list.push([players[i], 'name1']);
        if (players[i].name2 == str) list.push([players[i], 'name2']);
      }
      if (list.length) return list;
      return [[null, 'name1']];
    }

    game.qhly_hasDynamicSkin = function (character, name) {               //判断character的名为name的皮肤是否有动皮
      if (!window.decadeUI) return false;
      var dskins = decadeUI.dynamicSkin;
      var skins = dskins[character];
      if (skins == undefined) return false;
      var keys = Object.keys(skins);
      if (keys.length == 0) return false;
      for (var i of Object.keys(skins)) {
        if (i == name) return true;
      }
      return false;
    }

    game.qhly_getSkinLevel = function (name, skin, decade, dongtai) {
      if (!skin) return decade ? 'yuanhua' : '原画';
      if (skin && skin.indexOf('.') == -1) skin += '.jpg';
      if ((!lib.config.qhly_level || !lib.config.qhly_level[name + '_' + skin]) && !decade) return '默认';
      if (!lib.config.qhly_level && decade) return 'yuanhua';
      if (!lib.config.qhly_level[name + '_' + skin] && decade) {
        if (skin && skin.indexOf('绝版') != -1) return 'jueban';
        var skinkey = skin.substring(0, skin.lastIndexOf('.'));
        if (window.decadeUI && decadeUI.dynamicSkin[name] && decadeUI.dynamicSkin[name][skinkey]) return 'dongtai';
        return dongtai ? 'dongtai' : 'yuanhua';
      }
      switch (lib.config.qhly_level[name + '_' + skin]) {
        case '稀有': return decade ? 'xiyou' : '稀有';
        case '史诗': return decade ? 'shishi' : '史诗';
        case '精良': return decade ? 'xiyou' : '精良';
        case '传说': return decade ? 'chuanshuo' : '传说';
        case '精品': return decade ? 'xiyou' : '稀有';
        case '绝版': return decade ? 'jueban' : '绝版';
        case '动态': return decade ? 'dongtai' : '动态';
        case '普通': return decade ? 'putong' : '稀有';
        case '限定': return decade ? 'xianding' : '限定';
        default: return decade ? 'dongtai' : '原画';
      }
    }
}
