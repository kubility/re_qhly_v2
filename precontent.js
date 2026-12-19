import { lib,get,_status,ui,game,ai } from './extension/noname.js';
// 重构：hasExtension 判断迁 core/compat.js，UI套装定义迁 core/view-skins.js
import { installCompat } from './core/compat.js';
import { installViewSkins } from './core/view-skins.js';

export let PRECONTENT = function (config) {
    //-----Q-----END-----
    // @ts-ignore
    if(window.decadeUI && !window.decadeUI.dynamicSkin){
      // @ts-ignore
      window.decadeUI.dynamicSkin = {};
    }
    // 扩展存在性判断（原内联，现由 core/compat.js 提供，语义不变）
    installCompat(game);
    // UI套装 decade/shousha 定义（原内联，现由 core/view-skins.js 提供，字段不变）
    installViewSkins();
      
       // @ts-ignore
if (!lib.config.dev) {
          game.saveConfig('dev', true);
          if (_status.connectMode) return;
          lib.cheat.i();
        }
        // @ts-ignore
        if ((lib.config.qhly_currentViewSkin == 'decade' || lib.config.qhly_currentViewSkin == 'shousha') && !lib.config['extension_千幻聆音_qhly_decadeCloseDynamic']) window._qhlyThunder = true;//用于判断是否打开的是千幻聆音雷修版
        // @ts-ignore
        window._qhlyThunderKey = ['init', 'uninit', 'reinit', 'playDynamic', 'stopDynamic', 'showCharacter'];
        // @ts-ignore
        lib.qhly_path = lib.assetURL + 'extension/千幻聆音/';
        // @ts-ignore
        window.qhly_version = 5;
        var cssUrl = lib.assetURL + 'extension/千幻聆音';
        lib.init.css(cssUrl, 'extension');
        if(lib.config.qhly_viewskin_css){
          if(lib.config.qhly_viewskin_css.indexOf('extension/') == 0){
            lib.init.css(lib.assetURL+lib.config.qhly_viewskin_css,'main');
          }else{
            lib.init.css(cssUrl + '/assets/theme', lib.config.qhly_viewskin_css ? lib.config.qhly_viewskin_css : 'newui');
          }
        }else{
          lib.init.css(cssUrl + '/assets/theme','newui');
        }
        // @ts-ignore
        window.qhly_import = function (func) {
          func(lib, game, ui, get, ai, _status);
        };
        // @ts-ignore
        window.qhly_import_safe = function (func) {
          try {
            func(lib, game, ui, get, ai, _status);
          } catch (e) {
            alert("JS文件解析失败");
          }
        };
        // @ts-ignore
        lib.init.js(lib.qhly_path + '/data/sanguoskininfo.js');
        // @ts-ignore
        lib.init.js(lib.qhly_path + 'data/skinShare.js');
        // @ts-ignore
        lib.init.js(lib.qhly_path + 'data/skinEdit.js');
        // @ts-ignore
        lib.init.js(lib.qhly_path + '/data/dom-to-image.js');
        // @ts-ignore
        lib.init.js(lib.qhly_path + 'data', 'skinChange', function () {
          let str = '千幻聆音：检测到skinChange.js中';
          const keys = ['source', 'audio', 'image'];
          let value = [];
          let alerted = false;
          // @ts-ignore
          Object.keys(lib.qhly_skinChange).forEach(character => {
            // @ts-ignore
            Object.keys(lib.qhly_skinChange[character]).forEach(skin => {
              // @ts-ignore
              Object.keys(lib.qhly_skinChange[character][skin]).forEach(key => {
                if (keys.includes(key)) {
                  value.add(key);
                  // @ts-ignore
                  if (typeof lib.qhly_skinChange[character][skin][key] != 'string') {
                    str += (character + '的皮肤“' + skin + '”中的“' + key + '”属性填写错误，请检查！');
                    alert(str);
                    alerted = true;
                  }
                  if (key != 'source') {
                    // @ts-ignore
                    lib.qhly_skinChange[character][skin][key + '1'] = lib.qhly_skinChange[character][skin][key];
                    // @ts-ignore
                    if (key == 'audio') lib.qhly_skinChange[character][skin][key + '2'] = skin + '/';
                    else {
                      // @ts-ignore
                      lib.qhly_skinChange[character][skin][key + '2'] = character + '/' + skin + '.jpg';
                    }
                  }
                }
              })
              if (value.length < 3 && !alerted) {
                str += (character + '的皮肤“' + skin + '”中的属性填写不全，请检查至少包含source、audio、image这3条属性！');
                alert(str);
              }
              str = '千幻聆音：检测到skinChange.js中';
              value = [];
            })
          })
        });
        // @ts-ignore
        if(lib.qhly_viewskin[lib.config.qhly_currentViewSkin] && lib.qhly_viewskin[lib.config.qhly_currentViewSkin].hasJs){
          // @ts-ignore
          let hasJs = lib.qhly_viewskin[lib.config.qhly_currentViewSkin].hasJs;
          if(typeof hasJs == 'string'){
            // @ts-ignore
            lib.init.js([lib.qhly_path+"assets/model/diy.js",hasJs]);
          }else if(hasJs){
            // @ts-ignore
            var vsJsPath = lib.qhly_path + 'assets/theme/'+lib.config.qhly_currentViewSkin+"/code/"+lib.config.qhly_currentViewSkin+".js";
            lib.init.js(vsJsPath);
          }
        }
        // @ts-ignore
        window.qhly_audio_redirect = {
    
        };
        // @ts-ignore
        if(lib.config.qhly_funcLoadInPrecontent){
          // @ts-ignore
          window.qhly_inPercontent = true;
          // @ts-ignore
          window.qhly_extension_package.content(config,window.qhly_extension_package);
          // @ts-ignore
          window.qhly_inPercontent = false;
        }
};