/**
 * skin/info.js —— 皮肤信息：名称翻译 / 详细信息 / 图片路径。
 *
 * 打散自 data.js：按职责独立注册，game./get. 挂载名不变。
 * gz_ 前缀归一统一走 name.js 的 normalizeName（原 4 处重复已收敛）。
 */
import { lib, game, get, _status } from '../core/context.js';
import { normalizeName } from './name.js';

export function registerInfo() {
    game.qhly_getSkinName = function (plname, filename, skinPackage) {
      var foundDot = filename.lastIndexOf('.');
      if (foundDot == -1) {
        foundDot = filename.length;
      }
      var sname = filename.slice(0, foundDot);
      if (!plname) {
        return sname;
      }
      if (!skinPackage) {
        //4VrLPyXM/UwVl3SXOMoDpBLQcoJHwBtPcxBNF1VM6oxC7qONebCO4KekZdetP8Zs
        skinPackage = game.qhly_foundPackage(plname);
      }
      if (skinPackage.skininfo) {
        var info;
        if (typeof skinPackage.skininfo == 'function') {
          info = skinPackage.skininfo(plname, sname);
        } else {
          var tname = plname + '-' + sname;
          info = skinPackage.skininfo[tname];
          if (!info) {
            info = skinPackage.skininfo[sname];
          }
        }
        if (info && info.translation) {
          return info.translation;
        }
      }
      return sname;
    };

    //获取皮肤信息。

    game.qhly_getSkinInfo = function (plname, filename, skinPackage) {//direct控制直接读取name的台词
      plname = normalizeName(plname);
      var realName = game.qhly_getRealName(plname);
      if (!filename) {
        return {
          info: '',
        };
      }
      var foundDot = filename.lastIndexOf('.');
      if (foundDot == -1) {
        foundDot = filename.length;
      }
      var sname = filename.slice(0, foundDot);
      if (!plname) {
        return {
          info: '',
          translation: sname
        };
      }
      var dinfo = lib.qhly_dirskininfo[realName];
      if (dinfo && dinfo.skin && dinfo.skin[sname]) {
        return dinfo.skin[sname];
      }
      if (!skinPackage) {
        skinPackage = game.qhly_foundPackage(realName);
      }
      if (skinPackage.skininfo) {
        var info;
        if (typeof skinPackage.skininfo == 'function') {
          info = skinPackage.skininfo(realName, sname);
        } else {
          var tname = realName + "-" + sname;
          info = skinPackage.skininfo[tname];
          if (!info) {
            info = skinPackage.skininfo[sname];
          }
        }
        if (info) {
          return info;
        }
      }
      return {
        info: '',
        translation: sname
      };
    };

    game.qhly_getSkinImagePath = function (name, pkg) {
      if (!pkg) pkg = game.qhly_foundPackage(name);
      var realName = game.qhly_getRealName(name);
      if (realName != name) pkg = game.qhly_foundPackage(realName);
      var path = null;
      if (pkg.isLutou) {
        path = pkg.skin.lutou;
      }
      if (!path) {
        path = pkg.skin.standard;
      }
      return path;
    };
    //将某个文件路径抹除扩展名。如file.txt -> file
}
