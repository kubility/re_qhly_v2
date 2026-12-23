import { extPath } from '../../core/paths.js';

export function createSkinSwitchCore(lib, game, ui, get) {
    return {
        name: "千幻聆音",
        version: 1.11,
        url: lib.assetURL + "extension/千幻聆音/",
        path: 'extension/千幻聆音',
        dcdPath: 'extension/十周年UI',
        dcdUrl: lib.assetURL + "extension/十周年UI",
        qhlyUrl: lib.assetURL + "extension/千幻聆音",
        configKey: {
            'bakeup': 'extension_千幻聆音_bakeup',
            'dynamicSkin': 'extension_千幻聆音_dynamicSkin',
            'showEditMenu': 'extension_千幻聆音_showEditMenu',
            'showPreviewDynamicMenu': 'extension_千幻聆音_showPreviewDynamicMenu',
            'useDynamic': 'extension_千幻聆音_useDynamic',
            'isAttackFlipX': 'extension_千幻聆音_isAttackFlipX',
            'lastPreviewPath': 'extension_千幻聆音_lastPreviewPath',
            'showTopArc': 'extension_千幻聆音_showTopArc',
            'allowNonCurrentPhaseAttack': 'extension_千幻聆音_allowNonCurrentPhaseAttack',
            'previewSkinsDynamic': 'extension_千幻聆音_previewSkinsDynamic',
        },
        decadeKey: {
            'dynamicSkin': 'extension_十周年UI_dynamicSkin',
            'newDecadeStyle': 'extension_十周年UI_newDecadeStyle',
            'enable': 'extension_十周年UI_enable',
        },
        'huanfu': {
            'name': extPath("assets/image/huanfu/huanfu"),
            loop: false,
            scale: 0.5,
            speed: 1.5
        },
        game_hasExtension: function (str) {
            if (!str || typeof str != 'string') return false;
            // [v2融合] 千幻聆音=本包、十周年UI=前置依赖、皮肤切换=内置功能，三者恒真。
            // 默认恒走皮肤切换，不再受开关控制。
            if (str === '千幻聆音' || str === '十周年UI' || str === '皮肤切换') return true;
            if (lib.config && lib.config.extensions) {
                for (var i of lib.config.extensions) {
                    if (i.indexOf(str) == 0) {
                        if (lib.config['extension_' + i + '_enable']) return true;
                    }
                }
            }
            return false;
        },
        bodySize: function () {
            let size = {}
            let body = document.body
            size.updated = true
            size.height = body.clientHeight
            size.width = body.clientWidth
            return size;
        },
        // [卡皮治理] 音效存在性检查结果按路径缓存：每次出框原本要同步检查 3~4 个 mp3，
        // 密集战斗时反复触发文件 IO 阻塞主线程；同一会话内文件集合基本不变，缓存收益明显。
        qhly_checkFileExist: function (path, callback) {
            if (!this._qhlyFileExistCache) this._qhlyFileExistCache = new Map();
            if (this._qhlyFileExistCache.has(path)) {
                if (callback) callback(this._qhlyFileExistCache.get(path));
                return;
            }
            game.checkFile(path, (result) => {
                const exists = result === 0 || result === 1;
                this._qhlyFileExistCache.set(path, exists);
                if (callback) callback(exists);
            });
        },
        checkFilesExistAndReturnOne: function (paths, callback) {
            let tryCheck = (index) => {
                if (index >= paths.length) return callback(null)
                this.qhly_checkFileExist(paths[index], (exists) => {
                    if (exists) return callback(paths[index])
                    tryCheck(index + 1)
                })
            }
            tryCheck(0)
        },
        isMobile: function () {
            return (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|OperaMini/i.test(navigator.userAgent));
        },
        getCoordinate: function (domNode, subtr) {
            if (!domNode && !decadeUI) return false;
            var rect = domNode.getBoundingClientRect();
            return {
                x: rect.left,
                y: decadeUI.get.bodySize().height - (subtr ? rect.bottom : 0),
                width: rect.width,
                height: rect.height,
                bodyWidth: decadeUI.get.bodySize().width,
                bodyHeight: decadeUI.get.bodySize().height,
            };
        },
        getDirection: function (dom, sl) {
            var width = document.body.clientWidth / 2;
            var pos = this.getCoordinate(dom, true);
            var isLeft = pos.x >= width ? false : true;
            if (sl) {
                if (isLeft) {
                    return { x: [0, 1.2], y: [0, 0], isLeft: isLeft };
                } else return { x: [0, -0.1], y: [0, 0], isLeft: isLeft };
            } else {
                if (isLeft) {
                    return { x: [0, 0.4], y: [0, 0.5], isLeft: isLeft };
                } else return { x: [0, 0.63], y: [0, 0.5], isLeft: isLeft };
            }
        },
        addProgress: function (obj, value, total) {
            var progress = Math.floor(value / total * 100);
            obj.style.backgroundSize = progress + "% 100%";
        },
        getDynamicSkin: function (skinName, playerName) {
            if (!playerName) return false;
            var dskins = decadeUI.dynamicSkin;
            var skins = dskins[playerName];
            if (skins) {
                if (skinName) return skins[skinName];
                else {
                    let ps
                    if (lib.config[this.configKey.dynamicSkin]) {
                        ps = lib.config[this.configKey.dynamicSkin][playerName]
                    }
                    if (ps) return skins[ps];
                    else return skins[Object.keys(skins)[0]]
                }
            } else return false;
        },
        actionFilter: function (actions, action) {
            var res = false;
            for (var actionKey of actions) {
                if (actionKey == action) {
                    return res = true;
                }
            }
            return res;
        },
        createYH: function (group) {
            var yh = document.createElement("img");
            yh.src = this.url + "/assets/image/border/" + group + ".png";
            yh.classList.add("skinYh");
            yh.style.display = "block";
            yh.style.position = "absolute";
            yh.style.top = "-22px";
            yh.style.height = "50px";
            yh.style.width = "131.1px";
            yh.style.zIndex = "61";
            // 修复：不能用 .bind(this)，否则 this 指向 skinSwitch 对象，
            // this.src 改的是对象属性而非 img 元素，兜底图永远不会生效。
            // 用闭包捕获 url 和 img 元素本身。
            var selfUrl = this.url;
            yh.onerror = function () {
                yh.src = selfUrl + "/assets/image/border/weizhi.png";
                console.log("势力图标加载失败，使用默认图标");
            };

            if (typeof window.showTopArc !== 'undefined' && !window.showTopArc) {
                yh.style.display = "none";
            }

            return yh;
        },
        continuousClick: function (dom, func) {
            const downEvent = lib.config.touchscreen ? 'touchstart' : 'mousedown'
            const upEvent = lib.config.touchscreen ? 'touchend' : 'mouseup'
            const cancelEvent = lib.config.touchscreen ? 'touchcancel' : 'mouseleave'

            let downFunc = function (e) {
                let t = setInterval((e) => { func(e, ++downFunc._times) }, 120)
                clearInterval(downFunc.timer)
                downFunc.timer = t
                downFunc._times = 0
                func(e, ++downFunc._times)
            }
            let holdUp = function () {
                clearInterval(downFunc.timer);
                downFunc._times = 0
            }

            dom.addEventListener(downEvent, downFunc)
            dom.addEventListener(upEvent, holdUp)
            dom.addEventListener(cancelEvent, holdUp)
        }
    };
}

