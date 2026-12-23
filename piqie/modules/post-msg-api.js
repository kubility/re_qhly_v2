export function createPostMsgApi(lib, game, _status) {
    return {
        postMsgApi: {
            _onchangeDynamicWindow: function (player, res) {
                player._qhlyChukuangRes = res
                let canvas = player.getElementsByClassName("animation-player")[0];
                let dynamicWrap
                if (player.isQhlx) {
                    dynamicWrap = player.getElementsByClassName("qhdynamic-big-wrap")[0];
                } else {
                    dynamicWrap = player.getElementsByClassName("dynamic-wrap")[0];
                }
                // worker 崩溃重建时会换新的 canvas；dynamicWrap 也可能延迟创建，
                // 因此每次按 DOM 实时取，避免闭包持有已 transfer 的旧画布或提前 return 导致监听未注册
                var qhly_getCanvas = function () {
                    return player.getElementsByClassName("animation-player")[0] || canvas;
                };
                var qhly_getWrap = function () {
                    return player.getElementsByClassName(player.isQhlx ? "qhdynamic-big-wrap" : "dynamic-wrap")[0] || dynamicWrap;
                };
                // [满屏态兜底] canvasRecover 与超时复位共用同一套复位逻辑，
                // 保证 chukuangFirst 设下的 fixed/100%/zIndex100 一定能撤掉。
                // [卡皮治理] 出框全屏态切换时主动同步 worker 分辨率，不等 ResizeObserver 的 100ms 节流。
                // 全屏期间降档到 1.0 dpr（面积约 100 倍），复位后立即恢复小尺寸与正常 dpr。
                var qhly_syncFullscreenDpr = function (fullscreen, _canvas) {
                    var dynamic = player.dynamic
                    if (!dynamic || !dynamic.renderer || !dynamic.renderer.postMessage || dynamic.destroyed) return
                    dynamic._qhlyFullscreen = !!fullscreen
                    var baseDpr = (typeof self.qhly_calcDpr === 'function') ? self.qhly_calcDpr() : 1.5
                    var dpr = fullscreen ? Math.min(baseDpr, 1) : baseDpr
                    dynamic.dpr = dpr
                    if (!fullscreen && _canvas) {
                        // 画布样式已复位，同步读回小尺寸，避免继续按出框全屏尺寸渲染 100ms
                        dynamic.width = Math.round(_canvas.clientWidth || dynamic.width)
                        dynamic.height = Math.round(_canvas.clientHeight || dynamic.height)
                    }
                    var w = fullscreen && _canvas ? Math.round(_canvas.clientWidth || window.innerWidth) : dynamic.width
                    var h = fullscreen && _canvas ? Math.round(_canvas.clientHeight || window.innerHeight) : dynamic.height
                    dynamic.renderer.postMessage({
                        message: 'UPDATE',
                        id: dynamic.id,
                        dpr: dpr,
                        dprAdaptive: dynamic.dprAdaptive,
                        outcropMask: dynamic.outcropMask,
                        useMipMaps: dynamic.useMipMaps,
                        width: w,
                        height: h
                    })
                }

                var qhly_resetChukuangCanvas = function () {
                    var _canvas = qhly_getCanvas()
                    var _wrap = qhly_getWrap()
                    // 复位时同时作废旧一轮的超时兜底，避免 15s 后误复位下一次出框
                    if (player._qhlyChukuangTimer) {
                        clearTimeout(player._qhlyChukuangTimer)
                        player._qhlyChukuangTimer = null
                    }
                    player._qhlyChukuangSeq = (player._qhlyChukuangSeq || 0) + 1
                    if (!_canvas || !_wrap) return
                    _canvas.classList.remove('pfqhFadeInEffect')
                    if (lib.config['extension_十周年UI_newDecadeStyle'] === "on") {
                        _wrap.style.zIndex = "62";
                    } else {
                        _wrap.style.zIndex = "60";
                    }
                    _canvas.style.height = null;
                    _canvas.style.width = null;
                    _canvas.style.position = null;
                    if (player.isQhlx) {
                        _wrap.style.zIndex = 62
                        player.style.zIndex = 62
                    }
                    else player.style.zIndex = 4;
                    player.GongJi = false;
                    qhly_syncFullscreenDpr(false, _canvas)
                }

                skinSwitch.rendererOnMessage.appendListener(player, 'chukuangFirst', function (data) {
                    var _canvas = qhly_getCanvas()
                    var _wrap = qhly_getWrap()
                    if (!_canvas || !_wrap) return
                    if (player._qhlyChukuangTimer) clearTimeout(player._qhlyChukuangTimer)
                    var seq = (player._qhlyChukuangSeq = (player._qhlyChukuangSeq || 0) + 1)
                    _wrap.style.zIndex = 100;
                    _canvas.style.position = "fixed";
                    _canvas.style.height = "100%";
                    _canvas.style.width = "100%";
                    if (!player.isQhlx) {
                        player.style.zIndex = 10;
                    } else {
                        player.style.zIndex = 64
                    }
                    _canvas.classList.add('pfqhFadeInEffect')
                    qhly_syncFullscreenDpr(true, _canvas)
                    // 超时由 worker 按动画时长给出并 +3s，主线程只在「复位消息丢失 / worker 崩溃」时兜底，
                    // 绝不会比 worker 更早截断正在播放的长出框动画
                    var ckTimeout = isFinite(data && data.timeout) ? data.timeout : 15000
                    player._qhlyChukuangTimer = setTimeout(function () {
                        player._qhlyChukuangTimer = null
                        if (player._qhlyChukuangSeq !== seq) return
                        console.warn('[千幻聆音] 出框复位超时,主线程强制复位画布')
                        qhly_resetChukuangCanvas()
                    }, ckTimeout)
                }, undefined, false, 'qhly_chukuang_first')

                // 用 appendListener + key：编辑模式 edit-box-init.js 的 canvasRecover 单槽注册不再顶掉兜底复位，
                // 且 _onchangeDynamicWindow 被反复调用也不会累积重复监听
                skinSwitch.rendererOnMessage.appendListener(player, 'canvasRecover', qhly_resetChukuangCanvas, undefined, false, 'qhly_chukuang_recover')

                skinSwitch.rendererOnMessage.appendListener(player, 'chukuangSecond', function (data) {
                    setTimeout(() => {
                        var _canvas = qhly_getCanvas()
                        if (_canvas) _canvas.classList.remove('pfqhFadeIn')
                    }, 50)

                    let curRes = player._qhlyChukuangRes || res
                    if (!curRes || !curRes.dynamic) return
                    let playName
                    if (curRes.dynamic.gongji && curRes.dynamic.gongji.name) {
                        playName = curRes.dynamic.gongji.name
                    } else {
                        playName = curRes.dynamic.name
                    }
                    if (curRes.dynamic.localePath && playName && playName.startsWith(curRes.dynamic.localePath)) {
                        playName = playName.substr(curRes.dynamic.localePath.length + 1, playName.length)
                    }
                    // 原死路径 千幻聆音/audio/effect 从未存在；改为先检测十周年UI主音效路径，存在才播，避免404
                    const audioPath = 'extension/十周年UI/assets/dynamic/' + playName + '.mp3'
                    if (skinSwitch.qhly_checkFileExist) {
                        skinSwitch.qhly_checkFileExist(audioPath, exists => {
                            if (exists) game.playAudio("..", audioPath)
                        })
                    }
                }, undefined, false, 'qhly_chukuang_second')
            },

            playAvatar: function (player, isPrimary, action) {
                if (!player.dynamic) return
                let avatar = isPrimary ? player.dynamic.primary : player.dynamic.deputy
                if (!avatar) return
                player.dynamic.renderer.postMessage({
                    message: 'ACTION',
                    id: player.dynamic.id,
                    action: action,
                    skinID: avatar.id,
                })
            },
            changeAvatarAction: function (player, isPrimary, skinInfo, isDefault) {
                if (!player.dynamic) return
                let avatar = isPrimary ? player.dynamic.primary : player.dynamic.deputy
                if (!avatar) return
                player.dynamic.renderer.postMessage({
                    message: 'CHANGE_ACTION',
                    id: player.dynamic.id,
                    skinInfo,
                    isDefault,
                    skinID: avatar.id,
                })
            },
            action: function (player, action, playAvatar) {
                let res = skinSwitch.dynamic.checkCanBeAction(player)
                if (res.dynamic && playAvatar && playAvatar !== res.dynamic) {
                    res.skinID = playAvatar.id
                    res.needHide = res.dynamic.id
                    res.deputy = !res.deputy
                }
                let pp = skinSwitch.getCoordinate(player, true)
                let me = player === game.me
                if (res && res.dynamic) {
                    if (!player.dynamic.renderer.postMessage) {
                        skinSwitchMessage.show({
                            type: 'warning',
                            text: '当前动皮过多',
                            duration: 1500,
                            closeable: false,
                        })
                        clearInterval(_status.texiaoTimer);
                        clearTimeout(_status.texiaoTimer2);
                        return
                    }
                    player.dynamic.renderer.postMessage({
                        message: 'ACTION',
                        id: player.dynamic.id,
                        action: action,
                        skinID: res.dynamic.id,
                        isDouble: res.isDouble,
                        deputy: res.deputy,
                        needHide: res.needHide,
                        me: me,
                        direction: me ? false : skinSwitch.getDirection(player),
                        player: pp,
                        selfPhase: _status.currentPhase === player
                    })
                } else {
                    player.GongJi = false
                }
                return res
            },
            actionTeShu: function (player) {
                let r = this.action(player, 'TeShu')
                if (r) {
                    player.lastPlayTime = new Date().getTime()
                    skinSwitch.rendererOnMessage.appendListener(player, 'teshuChuKuang', function (data) {
                        if (data.chukuang) {
                            this._onchangeDynamicWindow(player, r)
                        }
                    }, this, false, 'qhly_teshu_chukuang')
                }
            },
            actionChuChang: function (player) {
                let r = this.action(player, 'chuchang')
                if (r) {
                    player.GongJi = true
                    this._onchangeDynamicWindow(player, r)
                }
            },
            actionGongJi: function (player, extraParams) {
                skinSwitch.chukuangWorkerApi.chukuangAction(player, 'GongJi', extraParams)
            },
            debug: function (player, mode) {
                if (!(player.dynamic && player.dynamic.primary)) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    skinSwitchMessage.show({
                        type: 'warning',
                        text: '当前动皮过多',
                        duration: 1500,
                        closeable: false,
                    })
                }
                let pp = skinSwitch.getCoordinate(player, true)
                player.dynamic.renderer.postMessage({
                    message: "DEBUG",
                    id: player.dynamic.id,
                    action: "GongJi",
                    skinID: player.dynamic.primary.id,
                    isDouble: false,
                    needHide: false,
                    me: true,
                    direction: false,
                    player: pp,
                    mode: mode,
                })
            },
            position: function (player, mode) {
                if (!(player.dynamic && player.dynamic.primary)) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    return
                }
                player.dynamic.renderer.postMessage({
                    message: "POSITION",
                    id: player.dynamic.id,
                    skinID: player.dynamic.primary.id,
                    mode: mode,
                })
            },
            adjust: function (player, mode, posData) {
                if (!(player.dynamic && player.dynamic.primary)) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    skinSwitchMessage.show({
                        type: 'warning',
                        text: '当前动皮过多',
                        duration: 1500,
                        closeable: false,
                    })
                }
                player.dynamic.renderer.postMessage({
                    message: "ADJUST",
                    id: player.dynamic.id,
                    skinID: player.dynamic.primary.id,
                    mode: mode,
                    xyPos: posData.xyPos,
                    x: posData.x,
                    y: posData.y,
                    scale: posData.scale,
                    angle: posData.angle
                })
                if (mode === 'chukuang') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'GongJi')
                } else if (mode === 'chuchang') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'chuchang')
                } else if (mode === 'teshu') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'TeShu')
                } else if (mode === 'hudong') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'HuDong')
                }
            },
            show: function (player, skinId) {
                if (!(player.dynamic && (player.dynamic.primary || player.dynamic.deputy))) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    skinSwitchMessage.show({
                        type: 'warning',
                        text: '当前动皮过多',
                        duration: 1500,
                        closeable: false,
                    })
                }
                player.dynamic.renderer.postMessage({
                    message: 'SHOW',
                    id: player.dynamic.id,
                    skinID: skinId
                });
            },
            resizePos: function (player, mode, posData) {
                if (!(player.dynamic && player.dynamic.primary)) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    skinSwitchMessage.show({
                        type: 'warning',
                        text: '当前动皮过多',
                        duration: 1500,
                        closeable: false,
                    })
                }
                player.dynamic.renderer.postMessage({
                    message: "RESIZE",
                    id: player.dynamic.id,
                    skinID: player.dynamic.primary.id,
                    mode: mode,
                    ...posData
                })
                if (mode === 'chukuang') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'GongJi')
                } else if (mode === 'chuchang') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'chuchang')
                } else if (mode === 'teshu') {
                    skinSwitch.chukuangWorkerApi.adjust(player, posData, 'TeShu')
                }
            },
            getNodeInfo: function (player) {
                if (!(player.dynamic && player.dynamic.primary)) {
                    skinSwitchMessage.show({
                        type: 'error',
                        text: '只有当前角色是动皮时才可以编辑动皮参数',
                        duration: 1500,
                        closeable: false,
                    })
                }
                if (!player.dynamic.renderer.postMessage) {
                    skinSwitchMessage.show({
                        type: 'warning',
                        text: '当前动皮过多',
                        duration: 1500,
                        closeable: false,
                    })
                }
                player.dynamic.renderer.postMessage({
                    message: "GET_NODE_INFO",
                    id: player.dynamic.id,
                    skinID: player.dynamic.primary.id,
                })
            },
            startPlay: function (player, data) {
                if (!player.dynamic) return
                // [竞态修复] loadFinish 是 worker 异步回传的，携带的是发起 PLAY 那一刻的 sprite 快照。
                // 切换/调整皮肤时 stopDynamic 会把 primary/deputy 换成新 sprite，旧的 loadFinish
                // 迟到后若仍无条件 startPlay，会用旧 sprite 停掉当前节点、播回旧皮肤 → 表现为“动皮停止/错乱”，
                // 多次操作恰好最后一次是新的才“恢复”。这里只接受属于当前 primary/deputy 的 loadFinish，
                // 过期的直接丢弃。用 id 而非对象引用比对（结构化克隆后引用已不同）。
                var loadSprite = data && data.sprite
                if (loadSprite && loadSprite.id != null) {
                    var primary = player.dynamic.primary
                    var deputy = player.dynamic.deputy
                    var curId = loadSprite.id
                    var isCurrent = (primary && primary.id === curId) || (deputy && deputy.id === curId)
                    if (!isCurrent) return
                }
                // [修复] 原此处的 logMessage 监听(仅 console.log)已移到 chukuangPlayerInit 开头，
                // 因为它必须在加载失败(无 loadFinish→不进 startPlay)时也能收到。
                // 且 addListener 同 id+type 后者覆盖前者，留着会把失败回退回调覆盖掉。

                player.dynamic.renderer.postMessage({
                    message: 'StartPlay',
                    data: data,
                })
                // [泄漏治理] 用带 key 的 once 监听，每次 loadFinish 不再累积一条闭包
                skinSwitch.rendererOnMessage.appendListener(player, 'playSkinEnd', function () {
                    let img = player.$dynamicWrap.style.backgroundImage
                    if (img.endsWith('card.png")')) {
                        player.$dynamicWrap.style.backgroundImage = ''
                    }
                }, undefined, true, 'qhly_startplay_bg')
            },
            changeSkelSkin: function (player, newSkinName, isPrimary) {
                if (!player.dynamic) return
                let avatar = isPrimary ? player.dynamic.primary : player.dynamic.deputy
                if (!avatar) return

                player.dynamic.renderer.postMessage({
                    message: 'changeSkelSkin',
                    id: player.dynamic.id,
                    skinId: avatar.id,
                    skinName: newSkinName,
                })
            }
        }
    };
}

