/**
 * skin/package.js —— 皮肤包解析：查找包 / 扩展包 / 头像路径 / 附加皮肤 / 锁。
 *
 * 打散自 data.js：按职责独立注册，game./get. 挂载名不变。
 * gz_ 前缀归一统一走 name.js 的 normalizeName（原 4 处重复已收敛）。
 */
import { lib, game, get, _status } from '../core/context.js';

export function registerPackage() {
    game.qhly_foundPackage = function (name) {
      var skinPackage = null;
      for (var pkg of lib.qhlypkg) {
        if (pkg.skinShare) {
          lib.qhly_skinShare = Object.assign(lib.qhly_skinShare, pkg.skinShare);
        }
        if (pkg.characterList && pkg.characterList.includes(name)) {
          skinPackage = pkg;
          break;
        }
        if (pkg.filterCharacter && pkg.filterCharacter(name)) {
          skinPackage = pkg;
          break;
        }
      }
      if (skinPackage == null) {
        if (lib.config.qhly_extcompat !== 'false') {
          skinPackage = game.qhly_foundPackageExt(name);
        }
      }
      if (skinPackage == null) {
        skinPackage = DEFAULT_PACKAGE;
      }
      return skinPackage;
    };

    game.qhly_getAvatarSrc = function (name) {
      if (!name) return null;
      var src = null;
      var ext = '.jpg';
      var subfolder = 'default';
      var type = 'character';
      if (type) {
        var dbimage = null, extimage = null, modeimage = null;
        var nameinfo;
        var gzbool = false;
        var mode = get.mode();
        if (type == 'character') {
          if (lib.characterPack['mode_' + mode] && lib.characterPack['mode_' + mode][name]) {
            if (mode == 'guozhan') {
              nameinfo = lib.character[name];
              if (name.indexOf('gz_shibing') == 0) {
                name = name.slice(3, 11);
              }
              else {
                if (lib.config.mode_config.guozhan.guozhanSkin && lib.character[name] && lib.character[name][4].includes('gzskin')) gzbool = true;
                name = name.slice(3);
              }
            }
            else {
              modeimage = mode;
            }
          }
          else if (lib.character[name]) {
            nameinfo = lib.character[name];
          }
          else if (name.indexOf('::') != -1) {
            name = name.split('::');
            modeimage = name[0];
            name = name[1];
          }
        }
        if (!modeimage && nameinfo && nameinfo[4]) {
          for (var i = 0; i < nameinfo[4].length; i++) {
            if (nameinfo[4][i].indexOf('ext:') == 0) {
              extimage = nameinfo[4][i]; break;
            }
            else if (nameinfo[4][i].indexOf('db:') == 0) {
              dbimage = nameinfo[4][i]; break;
            }
            else if (nameinfo[4][i].indexOf('mode:') == 0) {
              modeimage = nameinfo[4][i].slice(5); break;
            }
            else if (nameinfo[4][i].indexOf('character:') == 0) {
              name = nameinfo[4][i].slice(10); break;
            }
          }
        }
        if (extimage) {
          src = extimage.replace(/ext:/, 'extension/');
        }
        else if (dbimage) {
          return null;
        }
        else if (modeimage) {
          src = 'image/mode/' + modeimage + '/character/' + name + ext;
        }
        else if (type == 'character' && lib.config.skin[name] && arguments[2] != 'noskin') {
          src = 'image/skin/' + name + '/' + lib.config.skin[name] + ext;
        }
        else {
          if (type == 'character') {
            src = 'image/character/' + (gzbool ? 'gz_' : '') + name + ext;
          }
          else {
            src = 'image/' + type + '/' + subfolder + '/' + name + ext;
          }
        }
      }
      else {
        src = 'image/' + name + ext;
      }
      return src;
    };

    game.qhly_foundPackageExt = function (name) {
      var cp = game.qhly_getCharacterPackage(name);
      var picSrc = game.qhly_getAvatarSrc(name);
      if (picSrc && picSrc.indexOf('image/character/') == 0) {
        return null;
      }
      var extNameInPic = picSrc.replace('extension/', '');
      if (extNameInPic.indexOf('/') >= 0) {
        extNameInPic = extNameInPic.slice(0, extNameInPic.indexOf('/'));
      }
      if (cp) {
        var cpkg = lib.characterPack[cp];
        if (!cpkg) return null;
        return {
          isExt: true,
          fromExt: false,
          filterCharacter: function (name) {
            return cpkg[name] !== false;
          },
          skininfo: function (name, skinname) {
            return null;
          },
          characterTaici: function (name) {
            return null;
          },
          characterLihui: function (name, skin) {
            return null;
          },
          prefix: function (cname) {
            var src = game.qhly_getAvatarSrc(cname);
            if (src) {
              return src.replace(cname + '.jpg', '');
            }
            return 'extension/千幻聆音/sanguoyuanhua/' + cname + '/';
          },
          skin: {
            standard: ((lib.config.qhly_extSkinPath == undefined || lib.config.qhly_extSkinPath == 'default') ? 'extension/' + extNameInPic + '/skin/image/' : lib.config.qhly_extSkinPath),
            origin: 'extension/千幻聆音/sanguoyuanhua/',
          },
          //ssborder:,
          audioOrigin: function (cname) {
            var info = get.character(cname);
            var extName = null;
            if (info) {
              var skills = info[3];
              if (skills) {
                for (var skill of skills) {
                  var sinfo = lib.skill[skill];
                  if (sinfo && sinfo.audio !== undefined) {
                    if (typeof sinfo.audio == 'number') {
                      return '';
                    } else if (typeof sinfo.audio == 'string' && sinfo.audio.indexOf('ext:') == 0) {
                      var infos = sinfo.audio.split(':');
                      if (infos.length >= 2) {
                        extName = infos[1];
                        return 'extension/' + extName + "/";
                      }
                    }
                  }
                }
              }
            }
            if (get.translation(cp + '_character_config')) {
              return 'extension/' + get.translation(cp + '_character_config') + '/';
            }
            return '';
          },
          audio: ((lib.config.qhly_extSkinPath == undefined || lib.config.qhly_extSkinPath == 'default') ? 'extension/' + extNameInPic + '/skin/audio/' : 'extension/千幻聆音/sanguoaudio/'),//皮肤配音文件在千幻聆音扩展内的位置。
        };
      }
      return null;
    };

    game.qhly_findAdditionSkins = function (name) {
      var list = [];
      for (var pkg of lib.qhlypkg) {
        if (pkg.getAdditionalSkins) {
          list.addArray(pkg.getAdditionalSkins(name));
        }
      }
      return list;
    };

    game.qhly_findAdditionSkinsName = function (name) {
      var list = game.qhly_findAdditionSkins();
      var ret = [];
      for (var l of list) {
        ret.push("add::" + l.name + "::" + l.skinName);
      }
      return ret;
    };

    game.qhly_skinLock = function (name, skin) {
      var pkg = game.qhly_foundPackage(name);
      if (pkg && pkg.lockSkin) {
        var ret = pkg.lockSkin(name, skin);
        if (ret && ret.isLocked()) {
          return ret;
        }
      }
      return false;
    };
    //获取某武将的皮肤列表。
}
