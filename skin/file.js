/**
 * skin/file.js —— 文件与文本工具：读文本 / 复制 / 竖排 / 去扩展名。
 *
 * 打散自 data.js：按职责独立注册，game./get. 挂载名不变。
 * gz_ 前缀归一统一走 name.js 的 normalizeName（原 4 处重复已收敛）。
 */
import { lib, game, get, _status } from '../core/context.js';

export function registerFile() {
    get.qhly_verticalStr=function(str,sp){
      if(typeof str!='string') return '';
      str=str.toUpperCase();
      var str2='';
      var nobreak=false;
      for(var i=0;i<str.length;i++){
          if(str[i]=='`'){
              nobreak=!nobreak;continue;
          }
          str2+=str[i];
          if(nobreak) continue;
          if(sp&&str[i]=='S'&&str[i+1]=='P') continue;
          if(/[0-9]/.test(str[i])&&/[0-9]/.test(str[i+1])) continue;
          if(i<str.length-1){
              str2+='<br>';
          }
      }
      return str2;
  };
    //获取皮肤名称。

    game.qhly_earse_ext = function (path) {
      if (!path) return path;
      var foundDot = path.lastIndexOf('.');
      if (foundDot < 0) return path;
      return path.slice(0, foundDot);
    };

    game.qhly_readFileAsText = function (path, callback) {
      game.qhly_checkFileExist(path, function (ret) {
        if (!ret) {
          if (callback) {
            callback(false);
          }
        } else {
          game.readFile(path, function (result) {
            if (callback) {
              if (lib.device) {
                var ret2 = String.fromCharCode.apply(null, new Uint8Array(result));
                callback(true, ret2);
              } else {
                callback(true, result.toString());
              }
            }
          }, function () {
            if (callback) {
              callback(false);
            }
          });
        }
      });
    };

    game.qhly_copyText = function(text){
      if(!navigator.clipboard){
        alert("你使用的游戏版本不支持复制字符串");
        return;
      }
      navigator.clipboard.writeText(text).then(e => {
        alert("复制成功");
      });
    };
}
