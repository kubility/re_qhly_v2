/**
 * skin/current.js —— 当前皮肤状态：取皮肤名 / 皮肤文件 / 禁令判断。
 *
 * 打散自 data.js：按职责独立注册，game./get. 挂载名不变。
 * gz_ 前缀归一统一走 name.js 的 normalizeName（原 4 处重复已收敛）。
 */
import { lib, game, get, _status } from '../core/context.js';
import { normalizeName } from './name.js';

export function registerCurrent() {
    game.qhly_skinIsBanned = function (name, skin) {
      if (!lib.config.qhly_banskinlist) {
        return false;
      }
      if (!skin) {
        skin = "[original]";
      }
      return lib.config.qhly_banskinlist.includes(name + '-' + skin);
    };
    //获取皮肤文件。参数为武将名称和皮肤名称。注意需要包含扩展名。

    game.qhly_getSkinFile = function (name, skin) {
      name = normalizeName(name);
      var realName = game.qhly_getRealName(name);
      var skinPackage = game.qhly_foundPackage(realName);
      if (!skin) {
        return skinPackage.prefix + realName + ".jpg";
      }
      var dest = null;
      if (skinPackage.isLutou) {
        dest = skinPackage.skin.lutou;
        if (!dest) {
          dest = skinPackage.skin.standard;
        }
      } else {
        dest = skinPackage.skin.standard;
      }
      if (skinPackage.replaceAvatarDestination) {
        var r = skinPackage.replaceAvatarDestination(realName, skin);
        if (r) return r;
      } else if (lib.qhly_skinChange[realName] && _status.qhly_replaceSkin && _status.qhly_replaceSkin[realName] && _status.qhly_replaceSkin[realName][skin]) {
        return _status.qhly_replaceSkin[realName][skin];
      }
      return dest + realName + "/" + skin;
    };
    //竖排文字原版

    game.qhly_getSkin = function (name) {
      name = normalizeName(name);
      if (lib.config.qhly_skinset.skin[name]) {
        return lib.config.qhly_skinset.skin[name];
      }
      return null;
    };

    game.qhly_skinIs = function (name, skinname) {
      var ret = game.qhly_getSkin(name);
      if (!ret && !skinname) return true;
      return skinname == ret;
    };

    //搜索武将的皮肤包。
}
