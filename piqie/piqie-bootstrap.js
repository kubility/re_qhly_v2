// [v2融合] 皮肤切换引导模块
// 将原「皮肤切换」扩展的 precontent/content 初始化逻辑封装为函数，
// 由千幻聆音统一入口按正确时机调用。
import { initChromeFix } from './utils/chrome-fix.js';
import { dynamicInit } from './modules/dynamic-init.js';
import { l2dInit } from './modules/l2d-init.js';
import { createFileManagerMethods } from './modules/file-manager.js';
import { createSkinUtilsMethods } from './modules/skin-utils.js';
import { createWaitUtils } from './utils/wait-utils.js';
import { createDragUtils } from './utils/drag-utils.js';
import { createTouchUtils } from './utils/touch-utils.js';
import { createDomHelpers } from './utils/dom-helpers.js';
import { createRendererMessage } from './modules/renderer-message.js';
import { createPostMsgApi } from './modules/post-msg-api.js';
import { createChukuangWorkerApi } from './modules/chukuang-worker-api.js';
import { createDynamicMethods } from './modules/dynamic.js';
import { createQhlyOpenSmallMethods } from './modules/qhly-open-small.js';
import { createPreviewDynamicMethods } from './modules/preview-dynamic.js';
import { createEditBoxInitMethods } from './modules/edit-box-init.js';
import { createFileCheckUtils } from './utils/file-check-utils.js';
import { createCoordinateUtils } from './utils/coordinate-utils.js';
import { createAudioManagerMethods } from './modules/audio-manager.js';
import { createPlayerInitMethods } from './modules/player-init.js';
import { createEffectsConfig } from './modules/effects-config.js';

/**
 * 皮切 precontent：装配 skinSwitch 方法 + 加载 CSS/JS/spine 链 + arenaReady 菜单
 */
export function piqiePrecontent(lib, game, ui, get, ai, _status, skinSwitch) {
    // settings.js 载入 showTopArc
    lib.init.js(lib.assetURL + 'extension/千幻聆音/data/settings.js', null, function () {
        if (typeof showTopArc !== 'undefined') {
            window.showTopArc = showTopArc;
        } else {
            window.showTopArc = true;
        }
        if (lib.config[skinSwitch.configKey.showTopArc] !== undefined) {
            window.showTopArc = lib.config[skinSwitch.configKey.showTopArc];
        }
    });

    Object.assign(window.skinSwitch,
        createFileManagerMethods(lib, game, ui, skinSwitch),
        createSkinUtilsMethods(lib, get, skinSwitch),
        createWaitUtils(),
        createDragUtils(lib),
        createTouchUtils(lib, ui, _status),
        createDomHelpers(),
        createRendererMessage(),
        createPostMsgApi(lib, game, _status),
        createChukuangWorkerApi(lib, ui, game, _status),
        createDynamicMethods(lib, game, ui, skinSwitch),
        createQhlyOpenSmallMethods(lib, game, ui, _status, skinSwitch),
        createPreviewDynamicMethods(lib, game, ui, skinSwitch),
        createEditBoxInitMethods(lib, game, ui, get, _status, skinSwitch),
        createFileCheckUtils(game, skinSwitch),
        createCoordinateUtils(skinSwitch),
        createAudioManagerMethods(game, skinSwitch),
        createPlayerInitMethods(lib, game, get, skinSwitch),
        createEffectsConfig(),
        {
            selectSkinData: { temp: "", value: "" },
            filterSkills: [
                'zhangba_skill', 'guding_skill',
                'zhuque_skill', 'hanbing_skill',
                'guanshi_skill', 'cixiong_skill',
                'fangtian_skill', 'qilin_skill',
                'qinggang_skill', 'zhuge_skill',
                'bagua_skill', 'bahu',
            ],
        });

    skinSwitch.lib = lib;
    skinSwitch.game = game;
    skinSwitch.ui = ui;
    skinSwitch.get = get;
    skinSwitch.dynamic.selectSkin.cd = true;

    const cssFiles = [
        { path: skinSwitch.url + "assets/style", name: "base" },
        { path: skinSwitch.url + "assets/style", name: "edit" },
        { path: skinSwitch.url + "assets/component", name: "iconfont" },
        { path: skinSwitch.url + "assets/component", name: "message" },
        { path: skinSwitch.url + "assets/style", name: "light-modal" }
    ];
    cssFiles.forEach(file => lib.init.css(file.path, file.name));
    if (lib.config[skinSwitch.configKey.useDynamic]) {
        lib.init.css(skinSwitch.url + "assets/style", "dynamic");
    }

    lib.init.js(skinSwitch.url + 'data', 'saveSkinParams', function () {
        if (typeof window.skinSwitchLoadParams === 'function') {
            window.skinSwitchLoadParams(lib, game, ui, get, ai, _status);
        }
    }, function () {
        skinSwitch.saveSkinParams = {};
    });
    lib.init.js(skinSwitch.url + 'engine', 'animation');
    lib.init.js(skinSwitch.url + 'assets/component', 'any-touch.umd.min');

    // [v2性能] 多版本 spine 按需串行加载；只在 window.spine 就绪后加载
    const loadSpineFiles = (files, index = 0) => {
        if (index >= files.length) return;
        const file = files[index];
        lib.init.js(file.path, file.name, () => {
            loadSpineFiles(files, index + 1);
        });
    };
    skinSwitch.waitUntil(() => window.spine, () => {
        const spineFiles = [
            { path: skinSwitch.url + 'engine', name: 'spine' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_4_0_64' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_3_8' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_4_1' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_4_2' },
            { path: skinSwitch.url + 'engine', name: 'animations' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_3_5_35' },
            { path: skinSwitch.url + 'engine/spine-lib', name: 'spine_3_7' }
        ];
        loadSpineFiles(spineFiles, 0);
    });

    lib.arenaReady.push(function () {
        const showWarning = (text) => {
            skinSwitchMessage.show({
                type: 'warning', text: text, duration: 1500, closeable: false
            });
        };
        const initEditMenu = () => {
            if (!lib.config[skinSwitch.configKey.showEditMenu]) return;
            ui.create.system('编辑动皮参数', function () {
                setTimeout(function () {
                    if (!lib.config[skinSwitch.configKey.useDynamic]) {
                        showWarning('请先打开动皮功能');
                        return;
                    }
                    if (!game.me) return;
                    const player = game.me;
                    if (!player.dynamic || !player.dynamic.primary) {
                        showWarning('只能当前角色是动皮才可编辑参数');
                        return;
                    }
                    if (get.mode() === 'guozhan' || player.name2 !== undefined) {
                        showWarning('只能在单将模式下编辑参数');
                        return;
                    }
                    window.dynamicEditBox = skinSwitch.editBoxShowOrHide();
                }, 100);
            }, true);
        };
        lib.init.js(skinSwitch.url + 'data', 'pfqhUtils', function () {
            initEditMenu();
            if (lib.config[skinSwitch.configKey.showPreviewDynamicMenu]) {
                ui.create.system('预览spine', () => skinSwitch.previewDynamic(), true);
            }
        }, function (err) {
            // [v2性能] 静默可选模块加载失败
        });

        const msgContainer = ui.create.div(document.getElementById('arena'));
        msgContainer.id = 'message-container';
        lib.init.js(skinSwitch.url + 'assets/component', 'message', () => {
            window.skinSwitchMessage = new SkinSwitchMessage();
        });
    });
}

/**
 * 皮切 content：样式修正 + 动态皮肤/Live2D 初始化
 */
export function piqieContent(lib, game, ui, get, ai, _status, skinSwitch) {
    initChromeFix();
    // 修复：adjustBox.css 在 v2/v3 均不存在，此引用长期产生 404 且样式本就为空，移除以免误导。
    dynamicInit(lib, skinSwitch);
    l2dInit(skinSwitch);

    // [v2说明] 曾在此处对 updateDecadeDynamicSkin 加 60ms 防抖，已撤销：
    // 该函数是同步把保存参数写回 decadeUI.dynamicSkin，换肤流程调用后会立即
    // 按这些参数播放动皮。加防抖会让动皮先按默认参数渲染、60ms 后再跳变，
    // 反而造成闪烁；且「调整动皮参数」走编辑框写入，根本不经过此函数，
    // 防抖对它无效。真正的卡顿优化放在 dynamic-init.js 内部（见 v2Opt）。
}
