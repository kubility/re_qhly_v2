/**
 * view/buttons.js —— 从 content.js 按职责抽出（工厂注入上下文，函数体逐字保留）。
 * 生成的注册模块：registerButtons(lib, game, ui, get, _status) 把函数挂到 game 对象。
 */
export function registerButtons(lib, game, ui, get, _status) {
    game.qhly_getAllButtons = function () {
      var btarr = [];
      if (game && game.players) {
        var arr = game.players.slice(0);
        arr.addArray(game.dead);
        for (var p of arr) {
          if (p.node.qhly_skinButton1) {
            btarr.add(p.node.qhly_skinButton1);
          }
          if (p.node.qhly_skinButton2) {
            btarr.add(p.node.qhly_skinButton2);
          }
        }
      }
      return btarr;
    };

    game.qhly_hideButtons = function () {
      game.saveConfig('qhly_buttons_hide', true);
      if (game && game.players) {
        var arr = game.players.slice(0);
        arr.addArray(game.dead);
        for (var p of arr) {
          if (p.node.qhly_skinButton1) {
            p.node.qhly_skinButton1.style.transition = '';
            p.node.qhly_skinButton1.hide();
          }
          if (p.node.qhly_skinButton2) {
            p.node.qhly_skinButton2.style.transition = '';
            p.node.qhly_skinButton2.hide();
          }
        }
      }
      _status.qhly_buttonShowing = false;
    };

    game.qhly_showButtons = function () {
      game.saveConfig('qhly_buttons_hide', false);
      if (game && game.players) {
        var arr = game.players.slice(0);
        arr.addArray(game.dead);
        for (var p of arr) {
          if (p.node.qhly_skinButton1) {
            p.node.qhly_skinButton1.show();
            if (lib.config.qhly_dragButton) {
              p.node.qhly_skinButton1.style.transition = 'transform 0s';
            }
          }
          if (p.node.qhly_skinButton2) {
            p.node.qhly_skinButton2.show();
            if (lib.config.qhly_dragButton) {
              p.node.qhly_skinButton2.style.transition = 'transform 0s';
            }
          }
        }
      }
      _status.qhly_buttonShowing = true;
    };

    game.qhly_refreshSuits = function(){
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
    };
}
