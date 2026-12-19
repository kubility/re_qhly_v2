/**
 * skin/list.js —— 皮肤列表与缓存：列表 / 模型 / 音频列表（含 B 修复：失败不缓存）。
 *
 * 打散自 data.js：按职责独立注册，game./get. 挂载名不变。
 * gz_ 前缀归一统一走 name.js 的 normalizeName（原 4 处重复已收敛）。
 */
import { lib, game, get, _status } from '../core/context.js';
import { normalizeName } from './name.js';

export function registerList() {
    game.qhly_getSkinAudioList = function (name, callback, locked) {
      var pkg = game.qhly_foundPackage(name);
      if (!pkg.audio) {
        if (callback) {
          callback(false);
        }
        return;
      }
      game.qhly_getSkinList(name, function (ret, list) {
        if (!ret || !list || !list.length) {
          if (callback) {
            callback(false);
          }
          return;
        }
        var path = pkg.audio;
        game.qhly_checkFileExist(path, function (s) {
          if (s) {
            game.getFileList(path, function (folders) {
              var retList = [];
              var retList2 = [];
              for (var item of list) {
                var nm = game.qhly_earseExt(item);
                if (folders.includes(nm)) {
                  retList.add(nm);
                  retList2.add(item);
                }
              }
              if (callback) {
                callback(true, retList, retList2);
              }
            });
          } else {
            if (callback) {
              callback(false);
            }
          }
        });
      }, locked);
    };

    game.qhly_getSkinList = function (name, callback, locked, loadInfoJs) {
      if (locked === undefined) {
        locked = true;
      }
      name = normalizeName(name);
      var realName = game.qhly_getRealName(name);
      var skinPackage = game.qhly_foundPackage(realName);
      //var skinPackageOrigin = game.qhly_foundPackage(name);
      var handleHide = function (list) {
        var ret = [];
        for (var skin of list) {
          if (skinPackage.hideSkin && skinPackage.hideSkin(name, skin)) {
            continue;
          }
          if (!locked && game.qhly_skinLock(name, skin)) {
            continue;
          }
          var supportExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.ico'];
          for (var ext of supportExt) {
            if (skin.endsWith(ext)) {
              ret.add(skin);
              break;
            }
            if (skin.endsWith(ext.toUpperCase())) {
              ret.add(skin);
              break;
            }
          }
        }
        return ret;
      };
      if (_status.qhly_skinListCache) {
        var list = _status.qhly_skinListCache[name];
        if (list) {
          var path = '';
          if (skinPackage.isLutou) {
            path = skinPackage.skin.lutou;
          } else {
            path = skinPackage.skin.standard;
          }
          path = path + realName;
          if (loadInfoJs && list.includes('skininfo.js') && !lib.qhly_dirskininfo[name]) {
            lib.init.js(lib.assetURL + path + "/skininfo.js", null, function () {
              callback(true, handleHide(list.slice(0)));
            }, function (err) {
              callback(true, handleHide(list.slice(0)));
            });
          } else {
            callback(true, handleHide(list.slice(0)));
          }
          return;
        }
        if (list === false) {
          callback(false);
          return;
        }
      }
      if (game.getFileList) {
        var path = '';
        if (skinPackage.isLutou) {
          path = skinPackage.skin.lutou;
        } else {
          path = skinPackage.skin.standard;
        }
        path = path + realName;
        // if (realName != name) {
        //     var path2 = '';
        //     if (skinPackageOrigin.isLutou) {
        //         path2 = skinPackageOrigin.skin.lutou;
        //     } else {
        //         path2 = skinPackageOrigin.skin.standard;
        //     }
        //     path2 = path2 + name;
        //     lib.init.js(lib.assetURL + path2 + "/skininfo.js")
        // }
        game.qhly_checkFileExist(path, function (s) {
          if (s) {
            game.getFileList(path, function (folders, files) {
              if (!_status.qhly_skinListCache) _status.qhly_skinListCache = {};
              var ret = files.slice(0);
              _status.qhly_skinListCache[name] = ret;
              if (loadInfoJs && files.includes('skininfo.js')) {
                lib.init.js(lib.assetURL + path + "/skininfo.js", null, function () {
                  callback(true, handleHide(files));
                }, function () {
                  callback(true, handleHide(files));
                });
              } else {
                callback(true, handleHide(files));
              }
            });
          } else {
            // 开局文件系统可能尚未就绪：此处失败不缓存，让下次访问可重新检查
            callback(false);
          }
        });
      } else {
        if (!_status.qhly_skinListCache) _status.qhly_skinListCache = {};
        _status.qhly_skinListCache[name] = false;
        callback(false);
      }
    };

    game.qhly_getSkinModels = function(name,callback,locked,loadInfoJs){
      game.qhly_getSkinList(name,function(ret, list){
        let pkg = game.qhly_foundPackage(name);
        var retList = [];
        if (list) {
          list.forEach((skin)=>{
            var info = game.qhly_getSkinInfo(name, skin,pkg);
            var obj = {
              order: info.order,
              skinId: skin,
              skinInfo: info,
              audios: get.qhly_getAudioInfoInSkin(name,pkg, skin),
            };
            retList.push(obj);
          });
        }
        let skinList = [{
          skinId: null,
          skinInfo: game.qhly_getSkinInfo(name,null,pkg),
          audios: get.qhly_getAudioInfoInSkin(name,pkg,null),
        }];
        retList.sort(function (a, b) {
          var orderA = game.qhly_getOrder(name, a.skinId, pkg);
          var orderB = game.qhly_getOrder(name, b.skinId, pkg);
          if (orderA > orderB) return 1;
          if (orderA == orderB) return 0;
          return -1;
        });
        retList.forEach(item=>{skinList.push(item)});
        let dynamicSkinList = [];
        if (window.decadeUI) {
          if (decadeUI.dynamicSkin && decadeUI.dynamicSkin[name]) dynamicSkinList = Object.keys(decadeUI.dynamicSkin[name]);
          for (var i of skinList) {
            if (i.skinId) {
              var skin = i.skinId.substring(0, i.skinId.lastIndexOf('.'));
              if (dynamicSkinList.includes(skin)) i.bothSkin = true;
            }
          }
          if (dynamicSkinList.length) {
            var duibiList = [];
            for (var i of skinList) {
              if (i.skinId && i.skinId != null) duibiList.push(i.skinId.substring(0, i.skinId.lastIndexOf('.')));
            }
            for (var i of dynamicSkinList) {
              if (i == '经典形象') {
                skinList['0'].bothSkin = true;
                //subView.skinType.style.cssText += 'transform:translateY(32%);';
              }
              else if (!duibiList.includes(i)) {
                var dyskin = i + '.jpg';
                var dyinfo = game.qhly_getSkinInfo(name,dyskin,pkg);
                skinList.push({
                  order: dyinfo.order,
                  skinId: dyskin,
                  skinInfo: dyinfo,
                  audios: get.qhly_getAudioInfoInSkin(name,pkg,dyskin),
                  single: true,//11
                })
              }
            }
          }
        }
        if(callback){
          callback(skinList);
        }
      },locked,loadInfoJs);
    };
    //根据武将ID，皮肤文件名，查找皮肤的翻译命名。
}
