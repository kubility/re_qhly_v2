/**
 * core/adapter.js —— 十周年UI $init 补丁适配层
 *
 * 重构说明：原 extension.js 顶部有约 98 行「笨方法重写」代码，把十周年UI
 * 复写的 $init 逻辑补丁写回来（手牌可见 / 边框等级 / 角标 / 座位号）。
 * 它和「扩展装配」不是一回事，独立成适配层，入口只调用一次。
 * 逻辑逐字搬自 v2/extension.js:20-125，未改任何一行行为。
 * 保留 console.log 原样，避免行为漂移。
 */
import { lib, game, ui, get } from './context.js';
import { element } from '../assets/utils/element.js';

export function installDecadeInitAdapter() {
  lib.element.player.qhhhh_old_$init = lib.element.player.$init;
  lib.element.player.qh_old_$init = function (character, character2) {
    //笨方法，重新把十周年ui被复写的逻辑写回来。。。。。。。
    this.doubleAvatar = (character2 && lib.character[character2]) !== undefined;

    // othersOff样式下检查武将原画
    if (lib.config.extension_十周年UI_newDecadeStyle === "othersOff") {
      if (this.checkAndAddExperienceSuffix) {
        this.checkAndAddExperienceSuffix(character);
        if (character2) this.checkAndAddExperienceSuffix(character2, true);
      }
    }
    // 边框等级
    const borderLevel = lib.config.extension_十周年UI_borderLevel;
    if (borderLevel === "random") {
      // 主玩家永远five，其他玩家随机
      if (this === game.me) {
        this.dataset.borderLevel = "five";
      } else {
        /** @type {string[]} */
        const levels = ["one", "two", "three", "four", "five"];
        this.dataset.borderLevel = levels[Math.floor(Math.random() * levels.length)];
      }
    } else {
      delete this.dataset.borderLevel;
    }
    // 手牌可见功能
    if (!this.node.showCards) {
      const player = this;
      player.node.showCards = element.create("handdisplays", player);
      player.node.showCards.hide();

      const rect = player.getBoundingClientRect();
      console.log("player", player, rect);
      const winWidth = window.innerWidth || document.documentElement.clientWidth;
      const showCards = player.node.showCards;
      /** @type {number} */
      const offset = 10;
      const isBabysha = lib.config.extension_十周年UI_newDecadeStyle === "babysha";
      if ((isBabysha && rect.left < winWidth / 2) || (!isBabysha && rect.left >= winWidth / 2)) {
        showCards.style.left = "";
        showCards.style.right = player.offsetWidth + offset + "px";
      } else {
        showCards.style.left = player.offsetWidth + offset + "px";
        showCards.style.right = "";
      }
      showCards.style.top = "90px";

      player.node.showCards.onclick = function () {
        const cards = player.getCards("h", c => get.is.shownCard(c) || player.isUnderControl(true) || game.me?.hasSkillTag("viewHandcard", null, player, true));
        if (cards.length > 0) {
          const popup = ui.create.div(".popup-container", ui.window);
          const handdisplay = ui.create.dialog(get.translation(player) + "的手牌", cards);
          handdisplay.static = true;
          popup.addEventListener("click", () => {
            popup.delete();
            handdisplay.close();
            handdisplay.delete();
          });
        }
      };

      ["handcards1", "handcards2"].forEach(zone => {
        const observer = new MutationObserver(mutations => {
          for (const m of mutations) {
            if (m.type === "childList" && (m.addedNodes.length || m.removedNodes.length)) {
              player.decadeUI_updateShowCards();
              break;
            }
          }
        });
        observer.observe(player.node[zone], { childList: true });
      });
    }

    // 十周年角标
    if (window.decadeModule?.prefixMark) {
      window.decadeModule.prefixMark.showPrefixMark(character, this);
      if (character2 && this.doubleAvatar) {
        window.decadeModule.prefixMark.showPrefixMark(character2, this);
      }
    }
    if (this._addPrefixSeparator) {
      this._addPrefixSeparator(this.node.name, character);
      if (this.doubleAvatar && this.node.name2) this._addPrefixSeparator(this.node.name2, character2);
    }

    // 座位号节点
    if (!this.node.seat) {
      this.node.seat = element.create("seat", this);
    }
    console.log("qhhhh_old_$init", this.decadeUI_updateShowCards);
    if (this.decadeUI_updateShowCards) {
      this.decadeUI_updateShowCards();
    }

    return lib.element.player.qhhhh_old_$init.apply(this, arguments);
  };

  // qh_old_* 原始方法备份，供后续逻辑调用
  lib.element.player.qh_old_init = lib.element.player.init;
  lib.element.player.qh_old_uninit = lib.element.player.uninit;
  lib.element.player.qh_old_$uninit = lib.element.player.$uninit;
}
