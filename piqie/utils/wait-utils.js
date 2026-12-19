export function createWaitUtils() {
    return {
        waitUntil: function (conditionFunc, execFunc) {
            var tries = 0;
            var maxTries = 600;
            var step = function () {
                if (conditionFunc()) {
                    execFunc();
                    return;
                }
                if (++tries >= maxTries) {
                    // 依赖长时间未就绪就放弃，避免每帧空转拖慢页面
                    return;
                }
                requestAnimationFrame(step);
            };
            step();
        }
    };
}