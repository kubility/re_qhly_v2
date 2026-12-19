import { modifyDecadeUIContent } from '../weiweixiaoxi.js';
export function dynamicInit(lib, skinSwitch) {
    if (!lib.config[skinSwitch.configKey.useDynamic]) {
        return
    }
    if (!lib.config[skinSwitch.decadeKey.enable] && !lib.config[skinSwitch.decadeKey.dynamicSkin]) {
        window.__qhlyDebug && console.log('必须安装启用十周年UI与十周年动皮')
        return
    }
    
    // [修复] 保存参数只能作为“只读数据源”。原实现把 saveSkinParams 里的数组/对象
    // 直接挂到 decadeUI.dynamicSkin，并反复 Object.assign，导致两份配置共享引用；
    // 调整参数写盘后，下一次开局回读时会把运行时字段和旧引用一起带进来，才是
    // “一调整后面就坏”的真正原因。这里统一深拷贝后再合并，绝不让双方共享对象。
    function updateDecadeDynamicSkin() {
        if (!skinSwitch.saveSkinParams || !window.decadeUI || !decadeUI.dynamicSkin) return;
        // [修复] 自包含递归深拷贝。qhly_deepClone 对数组只做 [...]，是浅拷贝；
        // 双将裁剪的 x:[[0,0.31],0.25] 内部数组仍会与存档共享引用，必须自己递归。
        // 不依赖 game.qhly_deepClone，也避免调用时机差异导致 game 未就绪。
        var deepCopy = function (v, seen) {
            if (v == null || typeof v !== 'object') return v;
            seen = seen || [];
            for (var i = 0; i < seen.length; i++) {
                if (seen[i][0] === v) return seen[i][1];
            }
            var out = Array.isArray(v) ? [] : {};
            seen.push([v, out]);
            if (Array.isArray(v)) {
                for (var j = 0; j < v.length; j++) out[j] = deepCopy(v[j], seen);
            } else {
                for (var key in v) out[key] = deepCopy(v[key], seen);
            }
            return out;
        };
        var clone = deepCopy;
        var copyVal = deepCopy;
        var mergeAction = function (target, saved) {
            if (!saved || typeof saved !== 'object') return target;
            var res;
            if (typeof target === 'string') res = { action: target };
            else if (target === true || !target || typeof target !== 'object') res = {};
            else res = clone(target);
            for (var p in saved) {
                if (p === 'player') continue;
                res[p] = copyVal(saved[p]);
            }
            return res;
        };

        for (let k in skinSwitch.saveSkinParams) {
            for (let m in skinSwitch.saveSkinParams[k]) {
                var target = decadeUI.dynamicSkin[k] && decadeUI.dynamicSkin[k][m];
                if (!target) continue;
                var saved = clone(skinSwitch.saveSkinParams[k][m]);
                if (!saved || typeof saved !== 'object') continue;

                for (var key of ['x', 'y', 'scale', 'angle', 'daijiteshu', 'daijishan', 'play2', 'shan']) {
                    if (saved[key] != null) target[key] = copyVal(saved[key]);
                }
                if (saved.gongji === true) target.gongji = {};
                else if (saved.gongji) target.gongji = mergeAction(target.gongji, saved.gongji);
                if (saved.teshu != null) {
                    target.teshu = (typeof saved.teshu === 'string') ? saved.teshu : mergeAction(target.teshu, saved.teshu);
                }
                for (var part of ['beijing', 'qianjing', 'chuchang', 'hudong']) {
                    if (saved[part] && typeof saved[part] === 'object') {
                        var base = target[part] && typeof target[part] === 'object' ? clone(target[part]) : {};
                        for (var p2 in saved[part]) {
                            if (p2 === 'player') continue;
                            base[p2] = copyVal(saved[part][p2]);
                        }
                        target[part] = base;
                    }
                }
                if (saved.qhlx != null) target.qhlx = clone(saved.qhlx);
            }
        }
        for (let k in decadeUI.dynamicSkin) {
            for (let skinName in decadeUI.dynamicSkin[k]) {
                try {
                    decadeUI.dynamicSkin[k][skinName].skinName = skinName;
                } catch (e) {
                    // 单个坏配置不应中断整条回读链，也不弹 alert 阻塞手机 WebView。
                }
            }
        }
    }
    
    function overrides(dest, src) {
        if (!src) return
        for (let key in src) {
            dest[key] = src[key];
        }
    }
    
    skinSwitch.updateDecadeDynamicSkin = updateDecadeDynamicSkin;

    skinSwitch.waitUntil(() => {
        return window.decadeUI && window.decadeModule && decadeUI.dynamicSkin
    }, () => {
        updateDecadeDynamicSkin()
    })

    skinSwitch.waitUntil(() => {
        return window.duilib && window.newDuilib
    }, () => {
        window.duilib = newDuilib
    })
    modifyDecadeUIContent(lib, skinSwitch)
}

