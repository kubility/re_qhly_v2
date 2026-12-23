export function createRendererMessage() {
    return {
        rendererOnMessage: {
            dynamicEvents: {},
            // [覆盖治理] addListener 保持原单槽语义（同 type 后注册覆盖先注册，兼容调试/编辑模式），
            // appendEvents 提供不被覆盖的追加槽，供满屏复位与出框启动这类必须共存的监听使用。
            appendEvents: {},
            onmessage: function (e) {
                let _this = skinSwitch.rendererOnMessage
                let data = e.data

                if (!data || typeof data !== "object") return
                let id = data.id
                let type = data.type
                if (id in _this.dynamicEvents && type in _this.dynamicEvents[id]) {
                    _this.dynamicEvents[id][type](data)
                }
                let appended = _this.appendEvents[id] && _this.appendEvents[id][type]
                if (appended && appended.length) {
                    for (let item of appended.slice()) {
                        if (item.once) {
                            let idx = appended.indexOf(item)
                            if (idx >= 0) appended.splice(idx, 1)
                        }
                        item.cb(data)
                    }
                }
            },
            addListener: function (player, type, callback, bind) {
                let id = player.dynamic.id
                let renderer = player.dynamic.renderer
                // worker 连续崩溃放弃重建后 renderer 可能为 null，不得让监听注册抛错
                if (!renderer) return
                if (renderer.onmessage !== this.onmessage) {
                    renderer.onmessage = this.onmessage
                }
                if (!(id in this.dynamicEvents)) {
                    this.dynamicEvents[id] = {}
                }
                this.dynamicEvents[id][type] = callback.bind(bind || player)
            },
            appendListener: function (player, type, callback, bind, once, key) {
                let id = player.dynamic.id
                let renderer = player.dynamic.renderer
                if (!renderer) return
                if (renderer.onmessage !== this.onmessage) {
                    renderer.onmessage = this.onmessage
                }
                if (!this.appendEvents[id]) this.appendEvents[id] = {}
                if (!this.appendEvents[id][type]) this.appendEvents[id][type] = []
                let list = this.appendEvents[id][type]
                if (key) {
                    for (let i = list.length - 1; i >= 0; i--) {
                        if (list[i].key === key) list.splice(i, 1)
                    }
                }
                list.push({ cb: callback.bind(bind || player), once: !!once, key: key })
            },
            // [泄漏修复] 动皮实例销毁时一并回收事件表，避免按 dynamic.id 永久累积闭包
            clearById: function (id) {
                delete this.dynamicEvents[id]
                delete this.appendEvents[id]
            }
        }
    };
}

