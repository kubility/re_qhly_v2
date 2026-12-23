/**
 * player/lifecycle.js —— 武将生命周期编排层（打散后瘦身）
 *
 * 这里只编排 6 个生命周期方法的流程，具体职责已拆到三个单一职责模块：
 *   skin-resolve.js       皮肤映射 / 主题 / skinEdit 复位（原 init+reinit 重复块）
 *   dynamic-slot.js       动皮配额 / 实例释放（原 init 配额块 + uninit destroy 修复）
 *   avatar-interaction.js 头像点击 / 界标记（原 init 两个尾部大块）
 * 方法签名、挂载点、this 语义均不变；未抽取的逻辑逐行保留。
 */
import { lib, game, ui, get, _status } from '../core/context.js';
import { extendSharedSkin, currentTheme, applySkinEdit } from './skin-resolve.js';
import { ensureQuota, releaseDynamic, acquireQuota, releaseQuota } from './dynamic-slot.js';
import { qhlyRollDynamic, qhlyIsDynamicAllowed, qhlyClearDynamicLottery } from './dynamic-lottery.js';
import { qhlyDynamicRuntimeReady, qhlyRefreshSharedSkins, qhlyScheduleDynamicCatchup, qhlyCancelDynamicCatchup } from './dynamic-ready.js';
import { bindAvatarClicks, syncJieMark, stripJieFromName } from './avatar-interaction.js';

export function createPlayerLifecycle() {
  var qhly_oldinit = lib.element.player.qh_old_init;
  var qhly_old$init = lib.element.player.qh_old_$init;

  /**
   * 为一个已抽中动皮的角色启动动皮；返回是否真正启动了至少一个动皮。
   * qhly_init 与首局补启动队列共用这一份实现，避免两套逻辑漂移。
   */
  function startDynamicForPlayer(player, character, character2, duicfg) {
    // 全局动皮开关被关掉，或首局 lib.init.js 异步注入尚未完成时，让位给静态/补启动队列
    // 补启动时实时读 decadeUI.config，不用开局那一刻的快照，避免配置后到被误覆盖
    duicfg = (typeof decadeUI !== 'undefined' && decadeUI && decadeUI.config) || duicfg;
    if (!duicfg || !duicfg.dynamicSkin || !qhlyDynamicRuntimeReady()) return false;
    qhlyRefreshSharedSkins(player, character, character2);

    var avatars = player.doubleAvatar ? [character, character2] : [character];
    var dskins = decadeUI.dynamicSkin;
    var started = false;
    var increased;
    for (var i = 0; i < avatars.length; i++) {
      let hide = [];
      if (lib.character[avatars[i]] && lib.character[avatars[i]][4]) hide = lib.character[avatars[i]][4];
      let isHide;
      if (hide.length > 0 && hide[0] == "hiddenSkill" || get.mode() == 'guozhan') {
        isHide = true;
      }
      if (isHide) continue;
      var skins = dskins[avatars[i]];
      if (skins == undefined) continue;
      var keys = Object.keys(skins);
      if (keys.length == 0) {
        console.error('player.init: ' + avatars[i] + ' 没有设置动皮参数');
        continue;
      }
      var skin, skinName;
      var realName = game.qhly_getRealName(avatars[i]);
      if (lib && lib.config && lib.config.qhly_skinset && lib.config.qhly_skinset.djtoggle && lib.config.extensions && lib.config.extensions.includes('千幻聆音') && lib.config['extension_千幻聆音_enable']) {
        skin = null;
        var namex = avatars[i];
        var value = game.qhly_getSkin(namex);
        skinName = game.qhly_getSkin(namex);
        if (skinName == null) skinName = '经典形象.jpg';
        if (value) value = value.substring(0, value.lastIndexOf('.'));
        else {
          value = '经典形象';
          realName = avatars[i];
        }
        if (lib.config.qhly_skinset.djtoggle[namex] &&
          lib.config.qhly_skinset.djtoggle[namex][value]) continue;
        for (var j of Object.keys(skins)) {
          if (j == value) skin = skins[value];
        }
      } else skin = skins[Object.keys(skins)[0]];
      if (skin == null) continue;
      // [修复] formatDS 会原地改写配置，必须先拷贝，避免污染 decadeUI.dynamicSkin。
      var skinCopy = game.qhly_deepClone(skin);
      skinCopy = game.qhly_formatDS(skinCopy, avatars[i]);
      if (skinCopy.action && skinCopy.pos) skinCopy.action = "ChuChang";
      if (skinCopy.speed == undefined) skinCopy.speed = 1;
      if (!skinCopy.skinName) skinCopy.skinName = keys[i];
      skinCopy.player = skinCopy;
      if (!player.doubleAvatar && dynamicExt) {
        if (player == game.me) {
          if (dynamicExt.selectSkinData && dynamicExt.selectSkinData.value) dynamicExt.selectSkinData.value = keys[i];
        }
      }
      applySkinEdit(skinCopy, realName, skinName, currentTheme());
      // [卡皮治理] 此处已深拷贝出独立配置，标记后 playDynamic 不再二次深拷贝
      // （配置含 skinCopy.player = skinCopy 自引用，开局 8 武将重复深拷贝开销明显）
      skinCopy.__qhlyCloned = true;
      player.playDynamic(skinCopy, i == 1, ui.arena.dataset.dynamicSkinOutcrop == 'on' && ui.arena.dataset.newDecadeStyle == 'on', lib.config['extension_千幻聆音_qhly_ignoreClips']);
      started = true;
      // 修改3 start  此处修改是因为动皮和背景加载需要时间, 在动皮加载好之前用一个默认背景代替, 防止武将框黑一片
      if (i == 0 || !player.dynamic.primary) {
        if (skinCopy.background) {
          player.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/十周年UI/assets/dynamic/' + skinCopy.background + '")';
        } else {
          player.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/千幻聆音/assets/image/card/card.png")'
        }
      }
      // 修改3 end
      if (!increased) {
        increased = true;
        acquireQuota(player);
      }

      var forces = 'qun';
      if (lib.character[character]) forces = lib.character[character][1];
      if (!isHide) {
        game.qhly_checkYH(player, forces);
      }
    }
    if (started && game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
      // 开启自动播放play2模式
      skinSwitch.dynamic.startPlay2Random(player)
    }
    return started;
  }

  function qhly_init(character, character2, skill) {
    var isYh = this.getElementsByClassName("skinYh");
    if (isYh.length > 0) isYh[0].remove();
    var bj = this.getElementsByClassName("gain-skill flex");
    if (bj.length > 0) bj[0].innerHTML = null;
    this.doubleAvatar = (character2 && lib.character[character2]) != undefined;

    var quota = ensureQuota(decadeUI);
    var CUR_DYNAMIC = quota.CUR_DYNAMIC;
    var MAX_DYNAMIC = quota.MAX_DYNAMIC;

    var avatars = this.doubleAvatar ? [character, character2] : [character];
    for (var i = 0; i < avatars.length; i++) extendSharedSkin(avatars[i], decadeUI);

    {
      if (this.dynamic) {
        if (this.dynamic.primary) this.stopDynamic(true, false)
        if (this.dynamic.deputy) this.stopDynamic(false, true)
        // this.stopDynamic();
      }
      var duicfg = decadeUI.config || { dynamicSkin: true, showJieMark: true, dynamicSkinOutcrop: true };
      // [开局动皮控量] 每局按配置随机抽 N 个角色用动皮，其余整局静态原皮：
      // 不创建 DynamicPlayer、不占 worker/WebGL context、不注册出框与 play2 自动播放。
      this._qhlyDynamicAllowed = qhlyRollDynamic(this, character, character2);
      var showDynamic = this._qhlyDynamicAllowed && (this.dynamic || CUR_DYNAMIC < MAX_DYNAMIC) && duicfg.dynamicSkin;
      if (!showDynamic && this.dynamic) releaseDynamic(this);
      if (showDynamic && _status.mode != null) {
        var started = false;
        try {
          started = startDynamicForPlayer(this, character, character2, duicfg);
        } catch (e) {
          console.warn('[千幻聆音] 开局动皮初始化失败，等待补启动：', e);
        }
        if (!started) {
          // 首局异步依赖（skinShare / saveSkinParams / engine/animation.js 等）尚未就绪：
          // 登记延迟补启动，避免这一局永久停在静态原皮，无需重开局。
          qhlyScheduleDynamicCatchup({
            player: this,
            character: character,
            character2: character2,
            tryStart: function () {
              return startDynamicForPlayer(this, character, character2, duicfg);
            }.bind(this)
          });
        }
      } else if (_status.mode != null) {
        // 静态原皮角色仍清理旧的露头边框，不因控量开关残留动皮装饰
        var forces = 'qun';
        if (lib.character[character]) forces = lib.character[character][1];
        game.qhly_checkYH(this, forces);
      }
    }
    this.invisibleSkills = [];
    // 修复：头像点击监听必须在 qhly_oldinit 之后绑定。
    var jie = syncJieMark(this, character);
    var result = qhly_oldinit.apply(this, arguments);
    bindAvatarClicks(this);
    if (jie == '界') {
      stripJieFromName(result);
    }

    return result;
  }

  function qhly_uninit() {
    // 本局结束：作废抽签名单，下一局重新抽签（即使 player 对象与 _status 被复用）
    qhlyClearDynamicLottery(this);
    // 首座离场即整局结束，清空全部补启动登记；其余离场只清自身
    qhlyCancelDynamicCatchup(this === ((game && game.players) || [])[0] ? null : this);
    if (this.$jieMark) {
      this.$jieMark.remove();
      this.$jieMark = undefined;
    }
    this.stopDynamic();
    // [修复] 武将彻底离场：销毁动皮实例，释放 worker/WebGL context 与槽位。
    // 切换皮肤走 stopDynamic(primary/deputy) + playDynamic 复用，不经过这里，不受影响。
    // destroy 有幂等保护，两个 uninit 版本都存在时也只会真正释放一次。
    releaseDynamic(this);
    this.doubleAvatar = false;
    this.node.campWrap.dataset.camp = null;
    this.node.campWrap.node.campName.innerHTML = '';
    this.node.campWrap.node.campName.style.backgroundImage = '';
    this.node.name2.innerHTML = '';
    this.qh_old_uninit.call(this,...arguments);
    var forces = 'qun';
    if (lib.character[this]) forces = lib.character[this][1];
    game.qhly_checkYH(this, forces);
  }

  function qhly_reinit(from, to, maxHp, online) {
    var info1 = lib.character[from];
    var info2 = lib.character[to];
    var smooth = true;
    if (maxHp == 'nosmooth') {
      smooth = false;
      maxHp = null;
    }
    extendSharedSkin(to, decadeUI);
    if (this.name2 == from) {
      this.name2 = to;
      if (this.isUnseen(0) && !this.isUnseen(1)) {
        this.sex = info2[0];
        this.name = to;
      }
      if (smooth) this.smoothAvatar(true);
      this.node.avatar2.setBackground(to, 'character');
      this.node.name2.innerHTML = lib.qhly_slimName(to);
    } else if (this.name == from || this.name1 == from) {
      if (this.name1 == from) {
        this.name1 = to;
      }
      if (!this.classList.contains('unseen2')) {
        this.name = to;
        this.sex = info2[0];
      }
      if (smooth) this.smoothAvatar(false);
      this.node.avatar.setBackground(to, 'character');
      this.node.name.innerHTML = lib.qhly_slimName(to);

      if (this == game.me && ui.fakeme) {
        ui.fakeme.style.backgroundImage = this.node.avatar.style.backgroundImage;
      }
    } else {
      return this;
    }
    if (online) {
      return;
    }
    for (var i = 0; i < info1[3].length; i++) {
      this.removeSkill(info1[3][i]);
    }
    for (var i = 0; i < info2[3].length; i++) {
      this.addSkill(info2[3][i]);
    }
    if (Array.isArray(maxHp)) {
      this.maxHp = maxHp[1];
      this.hp = maxHp[0];
    } else {
      var num;
      if (maxHp === false) {
        num = 0;
      } else {
        if (typeof maxHp != 'number') {
          maxHp = get.infoMaxHp(info2[2]);
        }
        num = maxHp - get.infoMaxHp(info1[2]);
      }
      if (typeof this.singleHp == 'boolean') {
        if (num % 2 != 0) {
          if (this.singleHp) {
            this.maxHp += (num + 1) / 2;
            this.singleHp = false;
          } else {
            this.maxHp += (num - 1) / 2;
            this.singleHp = true;
            if (!game.online) {
              this.doubleDraw();
            }
          }
        } else {
          this.maxHp += num / 2;
        }
      } else {
        this.maxHp += num;
      }
    }
    game.broadcast(function (player, from, to, skills) {
      player.reinit(from, to, null, true);
      player.applySkills(skills);
    }, this, from, to, get.skillState(this));
    game.addVideo('reinit3', this, {
      from: from,
      to: to,
      hp: this.maxHp,
      avatar2: this.name2 == to
    });
    this.update();
      // 首局异步引擎尚未就绪时整块跳过动皮处理：playDynamic 会提前返回，
      // 若仍执行 acquireQuota 会白占一个动皮名额，导致后续角色被挤成静态。
      if (qhlyDynamicRuntimeReady()) {
        var skin = game.qhly_getDynamicSkin(null, to), skinName;
        // 未中标角色变身/换将后仍保持静态原皮，避免绕过开局控量重新开启动皮
        if (skin && !qhlyIsDynamicAllowed(this)) skin = null;
        var realName = game.qhly_getRealName(to);
        if (skin) {
          skinName = game.qhly_getSkin(to);
          var skinCopy = game.qhly_deepClone(skin);
          if (skinCopy.action && skinCopy.pos) skinCopy.action = "ChuChang";
          if (skinCopy.speed == undefined) skinCopy.speed = 1;
          skinCopy.player = skinCopy;
          applySkinEdit(skinCopy, realName, skinName, currentTheme());
          skinCopy.__qhlyCloned = true;
        }
        if (this.doubleAvatar) {
          let primary = true;
          let deputy = true;
          if (this.name2 == to) primary = false;
          else deputy = false;
          if (this.dynamic) {
            this.stopDynamic(primary, deputy);
            if (!skin) releaseDynamic(this);
            else releaseQuota(this);
          }
          if (skin) {
            this.playDynamic(skinCopy, deputy, ui.arena.dataset.dynamicSkinOutcrop == 'on' && ui.arena.dataset.newDecadeStyle == 'on', lib.config['extension_千幻聆音_qhly_ignoreClips']);
            acquireQuota(this);
          }
        } else {
          if (this.dynamic) {
            this.stopDynamic();
            if (!skin) releaseDynamic(this);
            else releaseQuota(this);
          }
          if (skin) {
            this.playDynamic(skinCopy, false, ui.arena.dataset.dynamicSkinOutcrop == 'on' && ui.arena.dataset.newDecadeStyle == 'on', lib.config['extension_千幻聆音_qhly_ignoreClips']);
            acquireQuota(this);
            // 修复：换肤目标动皮可能没有 background 字段，无判空会拼出 .../undefined 的背景 URL。
            if (skin.background) {
              this.$dynamicWrap.style.backgroundImage = 'url("' + lib.assetURL + 'extension/十周年UI/assets/dynamic/' + skin.background + '")';
            }
          }
        }
      }
      var forces = 'qun';
      if (this.doubleAvatar) {
        if (lib.character[this.name1]) forces = lib.character[this.name1][1];
      } else {
        if (lib.character[to]) forces = lib.character[to][1];
      }
      game.qhly_checkYH(this, forces);
  }

  function qhly_stopdynamic(primary, deputy) {
    var dynamic = this.dynamic;
    if (!dynamic) return;

    primary = primary === true;
    deputy = deputy === true;
    // 修复：停动皮时清理自动播放play2定时器，防止玩家离场后残留循环持续占用worker/主线程。
    // 换肤流程会先 stopDynamic 再 startPlay2Random 重新注册，不受影响。
    if (primary || (!primary && !deputy)) {
      clearTimeout(this.playPrimaryTimer);
      this.playPrimaryTimer = null;
    }
    if (deputy || (!primary && !deputy)) {
      clearTimeout(this.playDeputyTimer);
      this.playDeputyTimer = null;
    }
    if (primary && dynamic.primary) {
      dynamic.stop(dynamic.primary);
      dynamic.primary = null;
    } else if (deputy && dynamic.deputy) {
      dynamic.stop(dynamic.deputy);
      dynamic.deputy = null;
    } else if (!primary && !deputy) {
      dynamic.stopAll();
      dynamic.primary = null;
      dynamic.deputy = null;
    }

    if (!dynamic.primary && !dynamic.deputy) {
      this.classList.remove('d-skin');
      this.classList.remove('d-skin2');
      this.$dynamicWrap.remove();
    }
  }

  function qhly_playdynamic(animation, deputy, cutdybg, ignoreClip) {
    deputy = deputy === true;
    // 首局异步引擎尚未就绪时静默返回，避免 newDuilib.DynamicPlayer 未定义中断开局
    if (!qhlyDynamicRuntimeReady()) return;
    // 能走到这里说明是开局抽中或用户主动换肤/自愈重播，标记为已启用动皮，
    // 避免后续变身 reinit 误把用户主动开启的动皮清回静态。
    this._qhlyDynamicAllowed = true;
    var duicfg = decadeUI.config || { dynamicSkin: true, showJieMark: true, dynamicSkinOutcrop: true };
    if (animation == undefined) return console.error('playDynamic: 参数1不能为空');
    var dynamic = this.dynamic;
    if (!dynamic) {
      dynamic = new newDuilib.DynamicPlayer('assets/dynamic/');
      dynamic.dprAdaptive = true;
      this.dynamic = dynamic;
      this.$dynamicWrap.appendChild(dynamic.canvas);
    } else {
      if (deputy && dynamic.deputy) {
        dynamic.stop(dynamic.deputy);
        dynamic.deputy = null;
      } else if (!deputy && dynamic.primary) {
        dynamic.stop(dynamic.primary);
        dynamic.primary = null;
      }
    }

    if (typeof animation == 'string') animation = { name: animation };
    // [修复] decadeUI.dynamicSkin 是全局共享配置，而本函数会原地改写 x/clip/clipSlots/
    // player/deputy/outcropMask 等运行时字段。所有入口必须先深拷贝，绝不能让播放过程
    // 污染全局配置；否则切换/调整后全局配置逐次变形，重开时就会加载出坏参数。
    if (animation && typeof animation === 'object' && typeof game.qhly_deepClone === 'function') {
      if (animation.__qhlyCloned) {
        delete animation.__qhlyCloned;
      } else {
        animation = game.qhly_deepClone(animation);
      }
    }
    const dybgxishu = (lib.config.qhly_lutouType && lib.config.qhly_lutouType == 'shousha') ? 0.873 : 0.9;
    if (this.doubleAvatar) {
      function clip(anim, cut) {
        if (Array.isArray(anim.x)) {
          anim.x = anim.x.concat();
          anim.x[1] += deputy ? 0.25 : -0.25;
        } else {
          if (anim.x == undefined) {
            anim.x = [0, deputy ? 0.75 : 0.25];
          } else {
            anim.x = [anim.x, deputy ? 0.25 : -0.25];
          }
        }

        anim.clip = {
          x: [0, deputy ? 0.5 : 0],
          y: 0,
          width: [0, 0.5],
          height: [0, cutdybg && cut ? dybgxishu : 1],
          clipParent: true
        };
      }
        let num = (animation.player.beijing ? 2 : 1);
        for (let i = 0; i < num; i++) {
          if (i == 0 && num == 2) {
            clip(animation.player.beijing, true);
          } else {
            clip(animation);
          }
        }
    } else {
      if (animation.player && animation.player.beijing && cutdybg) animation.player.beijing.clip = { x: 0, y: 0, width: [0, 1], height: [0, dybgxishu], clipParent: true } //切动态背景
      else if (animation.player && animation.player.beijing && !cutdybg) animation.player.beijing.clip = null;
    }
    if (this.$dynamicWrap.parentNode != this) this.appendChild(this.$dynamicWrap);

    if (this.classList.contains('qh-isBigAvatar')) {
      dynamic.outcropMask = false;
      if (animation.player) {
        animation.player.outcropMask = false;
      }
      if (animation.dybg) {
        animation.dybg.outcropMask = false;
      }
    } else {
    dynamic.outcropMask = duicfg.dynamicSkinOutcrop;
    }
    if (ignoreClip) animation.clipSlots = undefined;
    var avatar = dynamic.play(animation, deputy);
    if (deputy === true) {
      dynamic.deputy = avatar;
    } else {
      dynamic.primary = avatar;
    }
    this.classList.add(deputy ? 'd-skin2' : 'd-skin');
    if (game.qhly_hasExtension('皮肤切换') && window.skinSwitch && lib.config[window.skinSwitch.configKey.useDynamic]) {
      skinSwitch.chukuangPlayerInit(this, !deputy, animation.player)
    }
  }

  function qhly_showcharacter(num, log) {
    var toShow = [];
    if ((num == 0 || num == 2) && this.isUnseen(0)) toShow.add(this.name1);
    if ((num == 1 || num == 2) && this.isUnseen(1)) toShow.add(this.name2);
    if (!toShow.length) return;
      if (num == 0 && !this.isUnseen(0)) {
        return;
      }
      if (num == 1 && (!this.name2 || !this.isUnseen(1))) {
        return;
      }
      if (!this.isUnseen(2)) {
        return;
      }
      switch (num) {
        case 0: game.qhly_changeDynamicSkin(this, undefined, this.name1); break;
        case 1: game.qhly_changeDynamicSkin(this, undefined, this.name2, true); break;
        default: {
          game.qhly_changeDynamicSkin(this, undefined, this.name1);
          if (this.doubleAvatar) game.qhly_changeDynamicSkin(this, undefined, this.name2, true);
        }
      }
    lib.element.player.$showCharacter.apply(this, arguments);
    var next = game.createEvent('showCharacter', false);
    next.player = this;
    next.num = num;
    next.toShow = toShow;
    next._args = arguments;
    next.setContent('showCharacter');
    game.qhly_checkYH(this);
    return next;
  }

  return {
    qhly_init: qhly_init,
    qhly_uninit: qhly_uninit,
    qhly_reinit: qhly_reinit,
    qhly_stopdynamic: qhly_stopdynamic,
    qhly_playdynamic: qhly_playdynamic,
    qhly_showcharacter: qhly_showcharacter,
  };
}
