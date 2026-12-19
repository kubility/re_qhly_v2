/**
 * skin/audio.js —— 音频职责（从 content.js 打散抽出）
 *
 * 包含 BGM / 技能语音 / 死亡·胜利音 / 音量对话框 / 音频信息 等函数。
 * 全部通过 game./get./window. 全局挂载与互调，无 content.js 顶层闭包依赖，
 * 故可安全独立注册。挂载名逐字不变，外部调用点零改动。
 */
import { lib, game, get, ui, _status } from '../core/context.js';

export function registerAudio() {
    game.qhly_getCharacterMusic = function (name) {
      var ret = lib.config.qhly_characterMusic[name];
      if (ret) return ret;
      ret = lib.qhlyDefaultMusic[name];
      var priority = -Infinity;
      for (var func of lib.qhly_characterMusicMapper) {
        var rf = func(name);
        if (!rf) continue;
        if (typeof rf == 'string') {
          var p = rf;
          rf = {
            path: p,
            priority: 1,
          };
        }
        if (!rf.priority) {
          rf.priority = 1;
        }
        if (rf.priority > priority) {
          priority = rf.priority;
          ret = rf.path;
        }
      }
      return ret;
    };

    game.qhly_getCurrentMusic = function () {
      var ret = null;
      if (lib.config['qhly_modemusicconfig_' + get.mode()] && lib.config['qhly_modemusicconfig_' + get.mode()] != 'system') {
        ret = lib.config['qhly_modemusicconfig_' + get.mode()];
      }
      if (lib.config.qhly_enableCharacterMusic) {
        if (game.me) {
          var m = null;
          if (game.me.name && game.me.name.indexOf('unknown') != 0) {
            m = game.qhly_getCharacterMusic(game.me.name);
          } else if (game.me.name1) {
            m = game.qhly_getCharacterMusic(game.me.name1);
          }
          if (m) {
            ret = m;
          }
        }
      }
      if (!ret) {
        ret = lib.config.qhly_currentMusic;
      }
      if (ret && ret != 'system' && ret != 'random') {
        return ret;
      }
      if (ret == 'random') {
        return Object.keys(lib.qhlyMusic).randomGet();
      }
      return 'audio/background/music_default.mp3';
    };

    game.qhly_switchBgm = function (path, replay) {
      if (path) {
        _status.qhly_tempBgm = path;
      } else {
        delete _status.qhly_tempBgm;
        path = game.qhly_getCurrentMusic();
      }
      if (!replay && ui.backgroundMusic.src && get.qhly_urldecode(ui.backgroundMusic.src).endsWith(path)) {
        return;
      }
      game.playBackgroundMusic();
    };

    get.qhly_getIf = function (originValue, fallback) {
      if (originValue) return originValue;
      return fallback;
    };

    get.qhly_urldecode = function (zipStr) {
      var uzipStr = '';
      for (var i = 0; i < zipStr.length; i += 1) {
        var chr = zipStr.charAt(i);
        if (chr === '+') {
          uzipStr += ' ';
        } else if (chr === '%') {
          var asc = zipStr.substring(i + 1, i + 3);
          if (parseInt('0x' + asc) > 0x7f) {
            uzipStr += decodeURI('%' + asc.toString() + zipStr.substring(i + 3, i + 9).toString());
            i += 8;
          } else {
            uzipStr += String.fromCharCode(parseInt('0x' + asc));
            i += 2;
          }
        } else {
          uzipStr += chr;
        }
      }
      return uzipStr;
    };

    game.qhly_recordGameOver = function (name, win, player) {
      if (win !== true && win !== false) return;
      var record = lib.config.qhly_winrecord[name];
      if (!record) {
        record = {};
        lib.config.qhly_winrecord[name] = record;
      }
      var recordMode = record[get.mode()];
      if (!recordMode) {
        recordMode = {};
        record[get.mode()] = recordMode;
      }
      var identity = get.mode() == 'guozhan' ? player.group : player.identity;
      if (!identity) {
        identity = "未知身份";
      } else {
        identity = get.translation(identity + '2');
      }
      var wlr = recordMode[identity];
      if (!wlr) {
        wlr = {};
        recordMode[identity] = wlr;
      }
      if (win === true) {
        if (!wlr.win) {
          wlr.win = 0;
        }
        wlr.win++;
      } else if (win === false) {
        if (!wlr.lose) {
          wlr.lose = 0;
        }
        wlr.lose++;
      }
      game.saveConfig('qhly_winrecord', lib.config.qhly_winrecord);
    };

    game.qhlySyncConfig = function () {
      game.saveConfig('qhly_skinset', lib.config.qhly_skinset);
    };

    game.qhly_playAudioPlus = function (...args) {
      const options = (args.length === 1 && get.objtype(args[0]) === "object")
        ? args[0]
        : {
          path: args.filter(arg => typeof arg === 'string' || typeof arg === 'number').join("/"),
          onError: args.find(arg => typeof arg === "function"),
        };

      const {
        path = "",
        // broadcast = false,
        addVideo = true,
        video = false,
        onCanPlay = (evt => void 0),
        onPlay = (evt => void 0),
        onEnded = (evt => void 0),
        onError = (evt => void 0),
      } = options;

      // 为了能更美观的写代码，默认返回audio而不额外加一个void类型
      if (_status.video && !video && !_status.qh_volmode) return;

      let parsedPath = "";
      if (["blob:", "data:"].some(prefix => path.startsWith(prefix))) parsedPath = path;
      else if (path.startsWith('ext:')) parsedPath = path.replace(/^ext:/, 'extension/');
      else if (path.startsWith('db:')) parsedPath = path.replace(/^(db:[^:]*)\//, (_, p) => p + ":");
      else if (!path.startsWith("../")) parsedPath = `audio/${path}`;
      else parsedPath = path;

      if (!lib.config.repeat_audio && _status.skillaudio.includes(parsedPath)) return;

      const audio = document.createElement('audio');
      audio.volume = lib.config.volumn_audio / 8;
      if (lib.config.qhly_volumnAudio) {
        var num = lib.config.qhly_volumnAudio['audio' + str];
        if (num !== undefined) {
          num = parseInt(num);
          if (!isNaN(num)) {
            audio.volume = num / 8;
          }
        }
      }
      audio.autoplay = true;

      audio.oncanplay = ev => {
        //Some browsers do not support "autoplay", so "oncanplay" listening has been added
        Promise.resolve(audio.play()).catch(e => console.error(e));
        if (_status.video || game.online) return;
        onCanPlay(ev);
      }
      audio.onplay = ev => {
        _status.skillaudio.add(parsedPath);
        setTimeout(() => _status.skillaudio.remove(parsedPath), 1000);
        // if (broadcast) game.broadcast(game.playAudio, options);
        if (addVideo) game.addVideo("playAudio", null, path);
        if (_status.video || game.online) return;
        onPlay(ev);
      };
      audio.onended = ev => {
        audio.remove();
        if (_status.qh_volmode) {
          game.qhly_openVolumnDialog('audio' + str);
          _status.qh_volmode = false;
        }
        if (_status.video || game.online) return;
        onEnded(ev);
      };
      audio.onerror = ev => {
        audio.remove();
        if (_status.video || game.online) return;
        onError(ev);
      };

      Promise.resolve().then(async () => {
        let resolvedPath;
        if (parsedPath.startsWith('db:')) resolvedPath = get.objectURL(await game.getDB('image', parsedPath.slice(3)));
        else if (lib.path.extname(parsedPath)) resolvedPath = `${lib.assetURL}${parsedPath}`;
        else if (URL.canParse(path)) resolvedPath = path;
        else resolvedPath = `${lib.assetURL}${parsedPath}.mp3`;

        audio.src = resolvedPath;
        ui.window.appendChild(audio);
      });

      return audio;
    }

    game.playAudio = function (...args) {
      if(_status.event && _status.event.name === 'dcbenxi'){
        return game.qhly_originPlayAudio.apply(this, arguments);
      }
      const options = (args.length === 1 && get.objtype(args[0]) === "object")
        ? args[0]
        : {
          path: args.filter(arg => typeof arg === 'string' || typeof arg === 'number').join("/"),
          onError: args.find(arg => typeof arg === "function"),
        };
      let originPath = options.path;
      if (originPath.startsWith('ext:')) {
        originPath = originPath.replace("ext:", "../extension/");
      }
      if (originPath.length) {
        if (lib.config.qhly_notbb && lib.config.qhly_notbb != 'none' && !_status.qhly_previewAudio) {
          var keySkill = originPath;
          while (keySkill.length && keySkill[keySkill.length - 1].charCodeAt() >= '0'.charCodeAt() && keySkill[keySkill.length - 1].charCodeAt() <= '9'.charCodeAt()) {
            keySkill = keySkill.slice(0, keySkill.length - 1);
          }
          if (!_status.qhly_bbkey) {
            _status.qhly_bbkey = {};
          }
          if (lib.config.qhly_notbb_range == 'all') {
            keySkill = 'all';
          } else {
            var playerP = game.findPlayer(function (current) {
              return current.hasSkill(keySkill);
            });
            if (playerP) {
              keySkill = playerP.playerid;
            }
          }
          var time = _status.qhly_bbkey[keySkill];
          if (!time) time = 0;
          var ctime = (new Date()).valueOf();
          if (ctime - time > parseInt(lib.config.qhly_notbb) * 1000) {
            _status.qhly_bbkey[keySkill] = ctime;
          } else {
            return;
          }
        }
        let replacedPath = lib.config.qhly_skinset.audioReplace[originPath];
        if((!replacedPath || replacedPath.length == 0) && originPath.endsWith('.mp3')){
          replacedPath = lib.config.qhly_skinset.audioReplace[originPath.slice(0,originPath.length-4)];
        }
        if (replacedPath) {
          options.path = replacedPath;
          if(lib.config.qhly_audioPlus){
            game.qhly_playAudioPlus.call(this, options);
          }else{
            return game.qhly_originPlayAudio.call(this, options);
          }
        }
      }
      if(lib.config.qhly_audioPlus){
        game.qhly_playAudioPlus.apply(this, arguments);
      }else{
        return game.qhly_originPlayAudio.apply(this, arguments);
      }
    };

    game.qhly_playQhlyAudio = function (name, num, repeat) {
      if (lib.config.qhly_closeVoice) {
        return;
      }
      if (!repeat) {
        if (num === undefined || num === null) {
          game.playAudio('..', 'extension', '千幻聆音', 'assets', 'audio', name);
        } else {
          game.playAudio('..', 'extension', '千幻聆音', 'assets', 'audio', name + Math.ceil(Math.random() * num));
        }
      } else {
        if (num === undefined || num === null) {
          game.qhly_playAudioRepeatable('..', 'extension', '千幻聆音', 'assets', 'audio', name);
        } else {
          game.qhly_playAudioRepeatable('..', 'extension', '千幻聆音', 'assets', 'audio', name + Math.ceil(Math.random() * num));
        }
      }
    };

    game.qhly_playAudioRepeatable = function () {
      if (_status.video && arguments[1] != 'video') return;
      var str = '';
      var onerror = null;
      for (var i = 0; i < arguments.length; i++) {
        if (typeof arguments[i] === 'string' || typeof arguments[i] == 'number') {
          str += '/' + arguments[i];
        }
        else if (typeof arguments[i] == 'function') {
          onerror = arguments[i]
        }
        if (_status.video) break;
      }
      //if(!lib.config.repeat_audio&&_status.skillaudio.includes(str)) return;
      _status.skillaudio.add(str);
      game.addVideo('playAudio', null, str);
      setTimeout(function () {
        _status.skillaudio.remove(str);
      }, 1000);
      var audio = document.createElement('audio');
      audio.autoplay = true;
      audio.volume = lib.config.volumn_audio / 8;
      if (str.indexOf('.mp3') != -1 || str.indexOf('.ogg') != -1) {
        audio.src = lib.assetURL + 'audio' + str;
      }
      else {
        audio.src = lib.assetURL + 'audio' + str + '.mp3';
      }
      audio.addEventListener('ended', function () {
        this.remove();
      });
      audio.onerror = function () {
        if (this._changed) {
          this.remove();
          if (onerror) {
            onerror();
          }
        }
        else {
          this.src = lib.assetURL + 'audio' + str + '.ogg';
          this._changed = true;
        }
      };
      ui.window.appendChild(audio);
      return audio;
    };

    game.playSkillAudio = function (name, index) {
      const audioReplace = lib.config.qhly_skinset && lib.config.qhly_skinset.audioReplace;
      const resolveSkillContext = function () {
        const visited = new Set();
        let current = _status.event;
        let contextSkill = null;
        let contextPlayer = null;
        while (current && !visited.has(current)) {
          visited.add(current);
          if (!contextSkill) {
            if (typeof current.skill === 'string') {
              contextSkill = current.skill;
            } else if (typeof current.sourceSkill === 'string') {
              contextSkill = current.sourceSkill;
            } else if (typeof current.name === 'string' && lib.skill[current.name]) {
              contextSkill = current.name;
            }
          }
          if (!contextPlayer) {
            if (current.player) {
              contextPlayer = current.player;
            } else if (current.source) {
              contextPlayer = current.source;
            } else if (current._trigger && current._trigger.player) {
              contextPlayer = current._trigger.player;
            }
          }
          if (contextSkill && contextPlayer) break;
          const parent = current.parent || (typeof current.getParent === 'function' ? current.getParent() : null);
          if (parent && !visited.has(parent)) {
            current = parent;
          } else {
            break;
          }
        }
        if (!contextSkill && typeof name === 'string' && lib.skill[name]) {
          contextSkill = name;
        }
        if (!contextPlayer && _status.event && _status.event.player) {
          contextPlayer = _status.event.player;
        }
        return {
          skill: contextSkill,
          player: contextPlayer,
        };
      };
      const tryFindReplacement = function (bases) {
        if (!audioReplace) return null;
        const keys = Object.keys(audioReplace);
        const seen = new Set();
        for (const base of bases) {
          if (!base || seen.has(base)) continue;
          seen.add(base);
          const normalized = (base.startsWith('skill/') || base.startsWith('../')) ? base : ('skill/' + base);
          const withIndex = (typeof index === 'number') ? normalized + index : null;
          if (withIndex && audioReplace[withIndex]) {
            return audioReplace[withIndex];
          }
          if (audioReplace[normalized]) {
            return audioReplace[normalized];
          }
          const prefixMatches = [];
          for (const key of keys) {
            if (key.indexOf(normalized) === 0) {
              prefixMatches.push(key);
            }
          }
          if (!prefixMatches.length) continue;
          if (typeof index === 'number') {
            const exact = prefixMatches.find(key => key === normalized + index);
            if (exact) {
              return audioReplace[exact];
            }
          }
          const numericMatches = prefixMatches
            .map(key => ({
              key,
              suffix: key.slice(normalized.length),
            }))
            .filter(item => item.suffix && /^\d+$/.test(item.suffix));
          if (numericMatches.length) {
            let chosen = null;
            if (typeof index === 'number') {
              chosen = numericMatches.find(item => item.suffix === String(index)) || null;
            }
            if (!chosen) {
              chosen = numericMatches[Math.floor(Math.random() * numericMatches.length)];
      }
      return audioReplace[chosen.key];
          }
          return audioReplace[prefixMatches[0]];
        }
        return null;
      };
      const candidates = [];
      const pushed = new Set();
      const pushCandidate = function (value) {
        if (!value || pushed.has(value)) return;
        pushed.add(value);
        candidates.push(value);
      };
      const context = resolveSkillContext();
      if (context.skill) {
        let audioBase = null;
        try {
          if (context.player) {
            audioBase = game.qhly_getSkillAudioName(context.skill, context.player);
          }
        } catch (e) {
          audioBase = null;
        }
        pushCandidate(audioBase);
        pushCandidate(context.skill);
      }
      pushCandidate(name);
      const replacementPath = tryFindReplacement(candidates);
      if (replacementPath) {
        const args = replacementPath.split("/");
        if (lib.config.qhly_audioPlus) {
          return game.qhly_playAudioPlus.apply(this, args);
        }
          return game.qhly_originPlayAudio.apply(this, args);
        }
      if (lib.config.qhly_audioPlus) {
        return game.qhly_playAudioPlus.apply(this, arguments);
      }
        return game.qhly_originPlaySkillAudio.apply(this, arguments);
          };

    game.qhly_getDieAudioOriginalPath = function(name){
      if(lib.character[name]&&lib.character[name][4].some(tag=>/^die:.+$/.test(tag))){
        const tag=lib.character[name][4].find(tag=>/^die:.+$/.test(tag));
        const reg=new RegExp("^ext:(.+)?/");
        const match=tag.match(/^die:(.+)$/);
        if(match){
          let path=match[1];
          if(reg.test(path)) path=path.replace(reg,(_o,p)=>`../extension/${p}/`);
          return path;
        }
      }
      var skinPackage = game.qhly_foundPackage(name);
      if (skinPackage.isExt) {
        var path = skinPackage.audioOrigin;
        if (typeof path == 'function') {
          path = path(name);
        }
        path = path + name;
        return "../"+path;
      } else {
        /*
        _status.qhly_audioTry = game.playAudio("die", name, function () {
          _status.qhly_audioTry = game.playAudio('die', name.slice(name.indexOf('_') + 1));
        });*/
        return "die/"+name;
      }
    };

    window.qhly_playDieAudio = function (name) {
      if (_status.qhly_audioTry) _status.qhly_audioTry.remove();
      if (typeof game.parseDieTextMap == 'function') {
        try {
          var dieTextMap = game.parseDieTextMap(name);
          if (dieTextMap && Array.isArray(dieTextMap) && dieTextMap.length > 0) {
            var firstDie = dieTextMap.find(function(v) { return v && v.file; });
            if (firstDie && firstDie.file) {
              _status.qhly_audioTry = game.playAudio(firstDie.file);
              return;
            }
          }
        } catch(e) {}
      }
      if(lib.character[name]&&lib.character[name][4].some(tag=>/^die:.+$/.test(tag))){
        const tag=lib.character[name][4].find(tag=>/^die:.+$/.test(tag));
        const reg=new RegExp("^ext:(.+)?/");
        const match=tag.match(/^die:(.+)$/);
        if(match){
          let path=match[1];
          if(reg.test(path)) path=path.replace(reg,(_o,p)=>`../extension/${p}/`);
          _status.qhly_audioTry = game.playAudio(path);
          return;
        }
      }
      var skinPackage = game.qhly_foundPackage(name);
      if (skinPackage.isExt) {
        var path = skinPackage.audioOrigin;
        if (typeof path == 'function') {
          path = path(name);
        }
        path = path + name;
        var arr = path.split("/");
        var params = [".."];
        params.addArray(arr);
        _status.qhly_audioTry = game.playAudio.apply(game, params);
      } else {
        _status.qhly_audioTry = game.playAudio("die", name, function () {
          _status.qhly_audioTry = game.playAudio('die', name.slice(name.indexOf('_') + 1));
        });
      }
    };

    window.qhly_playVictoryAudio = function (name) {
      var skinName = game.qhly_earse_ext(game.qhly_getSkin(name));
      if (_status.qhly_audioTry) _status.qhly_audioTry.remove();
      var skinPackage = game.qhly_foundPackage(name);
      if (skinPackage.isExt) {
        var path = skinPackage.audio;
        if (typeof path == 'function') {
          path = path(name);
        }
        path = path + name;
        if (skinName) path = path + '/' + skinName;
        path += '/victory';
        var arr = path.split("/");
        var params = [".."];
        params.addArray(arr);
        _status.qhly_audioTry = game.playAudio.apply(game, params);
      } else {
        _status.qhly_audioTry = game.playAudio("victory", name, function () {
          _status.qhly_audioTry = game.playAudio('victory', name.slice(name.indexOf('_') + 1));
        });
      }
    };

    game.qhly_getSkillAudioName = function (skill, player) {//获取技能播放的技能语音名
      var info = get.info(skill);
      if (!info) return null;
      var audioname = skill;
      if (info.audioname2 && info.audioname2[player.name]) {
        audioname = info.audioname2[player.name];
        info = lib.skill[audioname];
      }
      var audioinfo = info.audio;
      if (typeof audioinfo == 'string' && lib.skill[audioinfo]) {
        audioname = audioinfo;
        audioinfo = lib.skill[audioname].audio;
      }
      if (typeof audioinfo == 'string') {
        if (audioinfo.indexOf('ext:') == 0) {
          audioinfo = audioinfo.split(':');
          if (audioinfo.length == 3) return audioname;

        }
      }
      else if (Array.isArray(audioinfo)) {
        audioname = audioinfo[0];
        audioinfo = audioinfo[1];
      }
      if (Array.isArray(info.audioname) && player) {
        if (info.audioname.includes(player.name)) {
          audioname += '_' + player.name;
        }
        else if (info.audioname.includes(player.name1)) {
          audioname += '_' + player.name1;
        }
        else if (info.audioname.includes(player.name2)) {
          audioname += '_' + player.name2;
        }
      }
      if (audioinfo) return audioname;
      else if (info.audio !== false) return audioname;
    }

    window.qhly_getSkillAudioKey=function(skill,player,which){
      var info = get.info(skill);
      if (!info) return "";
      if (true) {
        var audioname = skill;
        if (info.audioname2 && info.audioname2[player.name]) {
          audioname = info.audioname2[player.name];
          info = lib.skill[audioname];
        }
        var audioinfo = info.audio;
        if (typeof audioinfo == 'string' && lib.skill[audioinfo]) {
          audioname = audioinfo;
          audioinfo = lib.skill[audioname].audio;
        }
        if (typeof audioinfo == 'string') {
          if (audioinfo.indexOf('ext:') == 0) {
            audioinfo = audioinfo.split(':');
            if (audioinfo.length == 3) {
              if (audioinfo[2] == 'true') {
                return "../extension/"+audioinfo[1]+"/"+audioname;
              }
              else {
                audioinfo[2] = parseInt(audioinfo[2]);
                if (audioinfo[2]) {
                  if (typeof which == 'number') {
                    return "../extension/"+audioinfo[1]+"/"+audioname+(which % audioinfo[2] + 1);
                  } else {
                    return "../extension/"+audioinfo[1]+"/"+audioname+Math.ceil(audioinfo[2] * Math.random());
                  }
                }
              }
            }
            return "";
          }
        }
        else if (Array.isArray(audioinfo)) {
          audioname = audioinfo[0];
          audioinfo = audioinfo[1];
        }
        if (Array.isArray(info.audioname) && player) {
          if (info.audioname.includes(player.name)) {
            audioname += '_' + player.name;
          }
          else if (info.audioname.includes(player.name1)) {
            audioname += '_' + player.name1;
          }
          else if (info.audioname.includes(player.name2)) {
            audioname += '_' + player.name2;
          }
        }
        if (typeof audioinfo == 'number') {
          if (typeof which == 'number') {
            //alert('4');
            return "skill"+"/"+ audioname + (which % audioinfo + 1);
          } else {
            //alert('5');
            return "skill/"+audioname + Math.ceil(audioinfo * Math.random());
          }
        }
        else if (audioinfo) {
          //alert('6');
          return "skill/"+audioname;
        }
        else if (true && info.audio !== false) {
          return "skill/"+audioname;
        }
      }
      return "";
    };

    window.qhly_TrySkillAudio = function (skill, player, directaudio, which, skin) {
      //alert(skill+" "+player.name);
      if (_status.qhly_viewRefreshing) return;
      var info = get.info(skill);
      if (!info) return;
      _status.qhly_previewAudio = true;
      if (true) {
        var audioname = skill;
        if (info.audioname2 && info.audioname2[player.name]) {
          audioname = info.audioname2[player.name];
          info = lib.skill[audioname];
        }
        var audioinfo = info.audio;
        if (typeof audioinfo == 'string' && lib.skill[audioinfo]) {
          audioname = audioinfo;
          audioinfo = lib.skill[audioname].audio;
        }
        if (typeof audioinfo == 'string') {
          if (audioinfo.indexOf('ext:') == 0) {
            audioinfo = audioinfo.split(':');
            if (audioinfo.length == 3) {
              if (audioinfo[2] == 'true') {
                game.playAudio('..', 'extension', audioinfo[1], audioname);
              }
              else {
                audioinfo[2] = parseInt(audioinfo[2]);
                if (audioinfo[2]) {
                  if (typeof which == 'number') {
                    game.playAudio('..', 'extension', audioinfo[1], audioname + (which % audioinfo[2] + 1));
                  } else {
                    //4VrLPyXM/UwVl3SXOMoDpBLQcoJHwBtPcxBNF1VM6oxC7qONebCO4KekZdetP8Zs
                    game.playAudio('..', 'extension', audioinfo[1], audioname + Math.ceil(audioinfo[2] * Math.random()));
                  }
                }
              }
            }
            delete _status.qhly_previewAudio;
            return;
          }
        }
        else if (Array.isArray(audioinfo)) {
          audioname = audioinfo[0];
          audioinfo = audioinfo[1];
        }
        if (Array.isArray(info.audioname) && player) {
          if (info.audioname.includes(player.name)) {
            audioname += '_' + player.name;
          }
          else if (info.audioname.includes(player.name1)) {
            audioname += '_' + player.name1;
          }
          else if (info.audioname.includes(player.name2)) {
            audioname += '_' + player.name2;
          }
        }
        if (typeof audioinfo == 'number') {
          if (typeof which == 'number') {
            //alert('4');
            game.playAudio('skill', audioname + (which % audioinfo + 1));
          } else {
            //alert('5');
            game.playAudio('skill', audioname + Math.ceil(audioinfo * Math.random()));
          }
        }
        else if (audioinfo) {
          //alert('6');
          game.playAudio('skill', audioname);
        }
        else if (true && info.audio !== false) {
          game.playSkillAudio(audioname);
        }
      }
    };

    get.qhly_getAudioInfoInSkin = function (name, pkg, skin) {
      if (name.indexOf('gz_') == 0) {
        if (lib.config.qhly_guozhan === false || get.mode() != 'guozhan' || !game.qhly_hasGuozhanAudio(name)) {
          var subname = name.slice(3);
          if (get.character(subname)) {
            name = subname;
          }
        }
      }
      if (!pkg) pkg = game.qhly_foundPackage(name);
      var list = [];
      var skills = get.character(name, 3);
      if (!skills) return list;
      for (var skill of skills) {
        if (!lib.translate[skill + "_info"]) continue;
        list.add(skill);
        var info = get.info(skill);
        if (info.derivation) {
          var derivation = [];
          if (typeof info.derivation == 'string') {
            derivation.add(info.derivation);
          } else {
            for (var de of info.derivation) {
              derivation.add(de);
            }
          }
          for (var der of derivation) {
            var info = get.info(der);
            if (info && !info.equipSkill && !info.xwMijiSkill) {
              list.add(der);
            }
          }
        }
      }
      var ret = [];
      if (!skin) {
        var taici;
        var dinfo = lib.qhly_dirskininfo[name];
        if (dinfo && dinfo.origin && dinfo.origin.skill) {
          taici = dinfo.origin.skill;
        } else if (pkg.characterTaici) {
          taici = pkg.characterTaici(name);
        } else {
          taici = undefined;
        }
        if(!taici){
          taici = game.qhly_getNonameTaici(name);
        }
        for (var skill of list) {
          if (!lib.translate[skill + "_info"]) continue;
          var obj = {
            id: skill,
            name: get.translation(skill),
          };
          if (taici) {
            var skillTaici = taici[skill];
            if (skillTaici) {
              if (skillTaici.hide) continue;
              if (skillTaici.order) obj.order = skillTaici.order;
              if (skillTaici.name) {
                obj.name = skillTaici.name;
              }
              obj.content = skillTaici.content;
            }
          }
          ret.add(obj);
        }
        ret.sort(function (a, b) {
          var orderA = a.order ? a.order : Infinity;
          var orderB = b.order ? b.order : Infinity;
          return orderA - orderB;
        });
        if (taici) {
          if (taici.die) {
            ret.push({
              id: 'die',
              name: taici.die.name ? taici.die.name : '阵亡',
              content: taici.die.content,
            });
          }
          ret.push({
            id: 'victory',
            name: (taici.victory && taici.victory.name) ? taici.victory.name : '胜利',
            content: taici.victory && taici.victory.content,
          });

        } else {
          ret.addArray([{
            id: 'die',
            name: '阵亡',
          }, {
            id: 'victory',
            name: '胜利',
          }]);
        }
      } else {
        var taici;
        var skinInfo = game.qhly_getSkinInfo(name, skin, pkg);
        for (var skill of list) {
          if (!lib.translate[skill + "_info"]) continue;
          var obj = {
            id: skill,
            name: get.translation(skill),
          };
          if (skinInfo.skill) {
            var skillTaici = skinInfo.skill[skill];
            if (skillTaici) {
              if (skillTaici.hide) continue;
              if (skillTaici.order) obj.order = skillTaici.order;
              if (skillTaici.name) {
                obj.name = skillTaici.name;
              }
              obj.content = skillTaici.content;
            }
          }
          ret.add(obj);
        }
        ret.sort(function (a, b) {
          var orderA = a.order ? a.order : Infinity;
          var orderB = b.order ? b.order : Infinity;
          return orderA - orderB;
        });
        var die = {
          id: 'die',
          name: '阵亡',
        };

        var victory = {
          id: 'victory',
          name: '胜利',
        }
        ret.addArray([die, victory]);
        if (skinInfo && skinInfo.skill) {
          if (skinInfo.skill.die) {
            die.content = skinInfo.skill.die.content;
            if (skinInfo.skill.die.name) {
              die.name = skinInfo.skill.die.name;
            }
          }
          if (skinInfo.skill.victory) {
            victory.content = skinInfo.skill.victory.content;
            if (skinInfo.skill.victory.name) {
              victory.name = skinInfo.skill.victory.name;
            }
          }
        }
      }
      return ret;
    };

    game.qhly_openVolumnDialog = function(key){
      if(!key){
        alert("取键值发生错误。");
        return;
      }
      try{
        var dialog = ui.create.div('.qh-editdialog');
        if (lib.config.qhly_currentViewSkin == 'decade') dialog.classList.add('decade')
        var content = ui.create.div('.qh-editdialog-inner', dialog);
        var below = ui.create.div('.qh-editdialog-below', dialog);
        var htmlContent = "<h2>"+"音量设置"+"</h2>";
        htmlContent += "<span id='qh_editdialog_slider' style='width:100%;'></span>"
        var fn = key.slice(key.indexOf("/",-1));
        htmlContent += "<br>你可以为此技能设置其音量，仅对此技能有效。<br>文件名："+fn;
        content.innerHTML = htmlContent;
        var belowButton = "";
        belowButton += '<img src="' + lib.qhly_path + 'assets/image/qhly_ok2.png" id="qh_volumn_edit_okbutton"/>';
        below.innerHTML = belowButton;
        document.body.append(dialog);
        var sliderP = document.getElementById('qh_editdialog_slider');
        var vol = lib.config.volumn_audio;
        if(lib.config.qhly_volumnAudio && lib.config.qhly_volumnAudio[key]){
          vol = lib.config.qhly_volumnAudio[key];
        }
        if(typeof vol != 'number'){
          vol = parseInt(vol);
        }
        if(!isNaN(vol)){
          vol = 4;
        }
        var slider = game.qhly_createSilder(0,8,vol);
        sliderP.appendChild(slider);
        slider.onchange=function(){
          if(!lib.config.qhly_volumnAudio){
            lib.config.qhly_volumnAudio = {};
          }
          lib.config.qhly_volumnAudio[key] = slider.value;
          game.saveConfig('qhly_volumnAudio',lib.config.qhly_volumnAudio);
        };
        var img1 = document.getElementById('qh_volumn_edit_okbutton');
        ui.qhly_addListenFunc(img1);
        img1.listen(function(){
          dialog.delete();
        });
      }catch(e){
        alert(e);
      }
    };

    game.qhly_refreshBgmConfigs = function () {
      for (var p in lib.qhlyMusic) {
        lib.qhly_bgmConfigs[p] = lib.qhlyMusic[p].name;
      }
    };

    // 修复：必须在此覆盖之前保存原生 playCardAudio，否则闭包内 oldPlayCardAudio 未定义（ReferenceError）。
    // 同时挂到 game 与 window 上做兜底：即使旧缓存版本/热重载导致闭包变量丢失，也能沿作用域链拿到原生函数。
    var oldPlayCardAudio = game.playCardAudio;
    game.qhly_originPlayCardAudio = oldPlayCardAudio;
    try { window.oldPlayCardAudio = oldPlayCardAudio; } catch (e) {}
    game.playCardAudio=function(card,player){
      if(!_status.event || (!['useCard','respond'].includes(_status.event.name))){
        return oldPlayCardAudio(card,player);
      }
      if (lib.config.background_audio) {
        var sex = player.sex == 'female' ? 'female' : 'male';
        var audioinfo = lib.card[card.name].audio;
        var skin = game.qhly_getSkin(player.name1);
        if (lib.config.qhly_changeSex && lib.config.qhly_changeSex[player.name1] && lib.config.qhly_changeSex[player.name1][skin]) sex = (sex == 'female' ? 'male' : 'female');
        var pkg = game.qhly_foundPackage(player.name1);
        var realName = game.qhly_getRealName(player.name1);
        var pkgPath = (pkg.isExt && realName != player.name1 && skin) ? DEFAULT_PACKAGE.audio : pkg.audio;
        var exchangeCA = false;
        var cardURL = pkgPath + (skin ? realName : player.name1) + '/' + game.qhly_earse_ext(skin) + '/';
        if (lib.qhly_skinChange[realName] && lib.qhly_skinChange[realName][game.qhly_earse_ext(skin)] && lib.qhly_skinChange[realName][game.qhly_earse_ext(skin)].cardaudio) {
          if (game.qhly_getPlayerStatus(player) == 2 && lib.qhly_skinChange[realName][game.qhly_earse_ext(skin)].audio1) cardURL = pkgPath + (skin ? realName : player.name1) + '/' + lib.qhly_skinChange[realName][game.qhly_earse_ext(skin)].audio1;
          exchangeCA = true;
        }
        if (exchangeCA) {
          cardURL += card.name;
          if (game.thunderFileExist(lib.assetURL + cardURL + '.mp3')) game.playAudio('..', cardURL);
          else{
            return oldPlayCardAudio(card,sex);//game.playAudio('card', sex, card.name);
          }
        } else{
          return oldPlayCardAudio(card,sex);
        }
      }
    };
}
