/**
 * core/view-skins.js —— UI套装定义（decade / shousha）
 *
 * 重构说明：原 precontent.js 里 lib.qhly_viewskin['decade'] / ['shousha']
 * 两大块定义独立成配置层。这是「UI套装」，不是「风格」，只保留这两套。
 * 所有字段与 v2 逐字一致，路径保持 extension/千幻聆音/...（运行时目录名固定）。
 * onchange/changeViewSkin/skinPage 空函数原样保留，避免行为漂移。
 */
import { lib, game } from './context.js';

export function installViewSkins() {
  if (!lib.qhly_viewskin) {
    lib.qhly_viewskin = {};
  }

  /*舍弃了其他皮肤窗口*/
  lib.qhly_viewskin['decade'] = {
    name: '十周年',
    whr: 2.22,
    buttonImage: 'extension/千幻聆音/assets/theme/decade/button.jpg',
    buttonPressedImage: 'extension/千幻聆音/assets/theme/decade/buttonsel.jpg',
    favouriteImage: 'extension/千幻聆音/assets/theme/decade/newui_fav_dc.png',
    forbidImage: 'extension/千幻聆音/assets/theme/decade/newui_forbid_dc.png',
    rankImage: 'extension/千幻聆音/assets/theme/decade/newui_rank_dc.png',
    musicImage: 'extension/千幻聆音/assets/theme/decade/newui_music_dc.png',
    checkBoxImage: 'extension/千幻聆音/assets/image/newui_checkbox_unchecked.png',
    checkBoxCheckedImage: 'extension/千幻聆音/assets/theme/wz/newui_checkbox_checked_wz.png',
    skillPagePlayAudioButtonImage: 'extension/千幻聆音/assets/theme/decade/skillvoice.png',
    skinPagePlayAudioButtonImage: 'extension/千幻聆音/assets/theme/wz/qhly_pic_playaudiobutton_wz.png',

    onchange: function () {
      game.saveConfig('qhly_viewskin_css', 'newui_dc');
    },
    changeViewSkin: function (view) {

    },
    skinPage: function (pageName, view) {

    }
  };

  lib.qhly_viewskin['shousha'] = {
    name: '无名杀',
    whr: 2.22,
    buttonImage: 'extension/千幻聆音/assets/theme/shousha/chr_detail_skill_button_normal.png',
    buttonPressedImage: 'extension/千幻聆音/assets/theme/shousha/chr_detail_skill_button_selected.png',
    favouriteImage: 'extension/千幻聆音/assets/theme/shousha/newui_fav_ss.png',
    forbidImage: 'extension/千幻聆音/assets/theme/shousha/newui_forbid_ss.png',
    rankImage: 'extension/千幻聆音/assets/theme/shousha/newui_rank_ss.png',
    musicImage: 'extension/千幻聆音/assets/theme/shousha/newui_music_ss.png',
    skinImage: 'extension/千幻聆音/assets/theme/shousha/newui_skin_ss.png',
    checkBoxImage: 'extension/千幻聆音/assets/image/newui_checkbox_unchecked.png',
    checkBoxCheckedImage: 'extension/千幻聆音/assets/theme/wz/newui_checkbox_checked_wz.png',
    skillPagePlayAudioButtonImage: 'extension/千幻聆音/assets/theme/decade/skillvoice.png',
    skinPagePlayAudioButtonImage: 'extension/千幻聆音/assets/theme/wz/qhly_pic_playaudiobutton_wz.png',
    hasJs: true,
    onchange: function () {
    },
    changeViewSkin: function (view) {

    },
    skinPage: function (pageName, view) {

    }
  };
}
