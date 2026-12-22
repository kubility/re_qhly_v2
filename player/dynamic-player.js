/**
 * player/dynamic-player.js —— 千幻动皮播放器（唯一定义）
 *
 * 重构说明：原 content.js:12-195 的 qhly_DynamicPlayer 是自包含闭包，
 * 外部依赖 newDuilib / decadeUI 为运行时全局（animation.js 与十周年UI 加载后就绪），
 * 闭包内以裸名引用——与原 IIFE 完全一致，不在工厂调用时求值，避免时序问题。
 * 闭包内部 184 行逻辑逐字保留，未改一行；含 WebView OffscreenCanvas try-catch、
 * DESTROY/capacity--、unobserve、WEBGL_lose_context 等既有修复。
 *
 * 去重说明：原 animation.js:1126 另有一套 DynamicPlayer 定义，但 content.js
 * 通过把本闭包赋给 newDuilib.DynamicPlayer 覆盖它，实际生效的是本套。
 * 本阶段只搬本闭包；animation.js 旧定义待动皮链验证无碍后再删（避免一次改两处）。
 */
import { lib } from '../core/context.js';

export function createDynamicPlayer() {
  return ((function () {
      // [修复] 卡皮治理：限制动皮渲染 dpr 上限。手机 devicePixelRatio 普遍为 3，
      // 原值直接按 3x 开 canvas，像素量 9 倍，1 个 worker 挂 4 个动皮时大纹理上传会
      // 把整条渲染循环拖慢（表现为"还在动但隔很久动一次"）。这里降到 1.5x 上限，
      // 像素量降到 1/4；注意这是降"渲染分辨率"，不是纹理降采样，与之前回退的方案不同。
      // 如真机仍卡可下调到 1.25，嫌糊可上调到 2，只改这一个常量。
      var QHLY_DPR_CAP = 1.5;
      function qhly_calcDpr() {
        return Math.min(Math.max(window.devicePixelRatio * (window.documentZoom ? window.documentZoom : 1), 1), QHLY_DPR_CAP);
      }

      function DynamicPlayer(pathPrefix) {
        this.id = newDuilib.BUILT_ID++;
        this.dpr = 1;
        this.width = 120;
        this.height = 180;
        this.dprAdaptive = false;
        this.BUILT_ID = 0;
        var offscreen = self.OffscreenCanvas != undefined;
        if (offscreen) {
          offscreen = false;
          var workers = newDuilib.DynamicWorkers;
          for (var i = 0; i < workers.length; i++) {
            if (workers[i] == undefined) {
              var w = new Worker(lib.qhly_path + '/engine/data/dw.js');
              w.capacity = 0;
              // [自愈] worker 进程级崩溃兜底：terminate 坏 worker + 置空槽位，
              // 让下一次动皮初始化自动用新 worker。重播由 contextLost 消息链路触发
              // （worker 失效前通常先发 contextLost），避免在这里做复杂的同步重建引入时序问题。
              w.onerror = function (ev) {
                try {
                  console.error('[千幻聆音] 动皮 worker 崩溃,已隔离并等待重建:', ev && ev.message);
                  var idx = newDuilib.DynamicWorkers.indexOf(w);
                  if (idx >= 0) newDuilib.DynamicWorkers[idx] = undefined;
                  w.terminate();
                } catch (e) {}
              };
              workers[i] = w;
            } else if (workers[i].capacity >= 4) {
              continue;
            }

            this.renderer = workers[i];
            this.canvas = document.createElement('canvas');
            this.canvas.className = 'animation-player';
            newDuilib.observeSize(this.canvas, newDuilib.throttle(function (newSize) {
              this.height = Math.round(newSize.height);
              this.width = Math.round(newSize.width);
              this.update();
            }, 100, this));

            var canvas;
            try {
              canvas = this.canvas.transferControlToOffscreen();
            } catch (e) {
              // WebView 声明支持 OffscreenCanvas 但 transfer 抛异常：清理后走下面的主线程渲染回退
              if (newDuilib.observeSize && newDuilib.observeSize.unobserve) newDuilib.observeSize.unobserve(this.canvas);
              this.canvas = null;
              this.renderer = null;
              break;
            }
            // 修复：本 worker 脚本位于 extension/千幻聆音/engine/data/，相对它上三级才是 extension/。
            // 注意与 animation.js(dynamicWorker.js 在 engine/) 不同：这里多一层 data/，必须用三级。
            if (decadeUI.isMobile()) {
              pathPrefix = '../../../十周年UI/' + pathPrefix
            } else {
              pathPrefix = '../../../十周年UI/' + pathPrefix
            }
            workers[i].postMessage({
              message: 'CREATE',
              id: this.id,
              canvas: canvas,
              pathPrefix: pathPrefix,
            }, [canvas]);

            workers[i].capacity++;
            this.offscreen = offscreen = true;
            break;
          }
        }
        if (!offscreen) {
          var renderer = new newDuilib.AnimationPlayer(decadeUIPath + pathPrefix);
          this.canvas = renderer.canvas;
          this.renderer = renderer;
          decadeUI.bodySensor.addListener(newDuilib.throttle(function () {
            this.renderer.resized = false;
          }, 100, this), true);
        }
      }
      DynamicPlayer.prototype.play = function (sprite) {
        var sprite = (typeof sprite == 'string') ? { name: sprite } : sprite;
        sprite.id = this.BUILT_ID++;
        sprite.loop = true;

        if (this.offscreen) {
          if (!this.initialized) {
            this.initialized = true;
            this.dpr = qhly_calcDpr();
            this.height = this.canvas.clientHeight;
            this.width = this.canvas.clientWidth;
          }

          if (typeof sprite.oncomplete == 'function')
            sprite.oncomplete = sprite.oncomplete.toString();

          this.renderer.postMessage({
            message: 'PLAY',
            id: this.id,
            dpr: this.dpr,
            dprAdaptive: this.dprAdaptive,
            outcropMask: this.outcropMask,
            useMipMaps: this.useMipMaps,
            width: this.width,
            height: this.height,
            sprite: sprite,
          });
        } else {
          var dynamic = this.renderer;
          dynamic.useMipMaps = this.useMipMaps;
          dynamic.dprAdaptive = this.dprAdaptive;
          dynamic.outcropMask = this.outcropMask;
          var self = this;
          var run = function () {
            var t = dynamic.playSpine(sprite);
            t.opacity = 0;
            t.fadeTo(1, 600);
          };

          if (dynamic.hasSpine(sprite.name)) {
            run();
          } else {
            // [竞态修复] loadSpine 是异步的：切换/调整皮肤时，旧 sprite 的加载回调会在
            // 新 sprite 已经 play 之后才到达，若仍 playSpine 旧 sprite 就会把当前动皮停掉/覆盖。
            // 只校验异步回调；同步命中路径里 primary/deputy 尚未在 lifecycle 赋值，不能校验。
            dynamic.loadSpine(sprite.name, 'skel', function () {
              if (self.primary !== sprite && self.deputy !== sprite) return;
              run();
            });
          }
        }

        return sprite;
      };

      DynamicPlayer.prototype.stop = function (sprite) {
        if (this.offscreen) {
          this.renderer.postMessage({
            message: 'STOP',
            id: this.id,
            sprite: sprite,
          });
          return;
        }

        this.renderer.stopSpine(sprite);
      };

      DynamicPlayer.prototype.stopAll = function () {
        if (this.offscreen) {
          this.renderer.postMessage({
            message: 'STOPALL',
            id: this.id
          });
          return;
        }

        this.renderer.stopSpineAll();
      };

      DynamicPlayer.prototype.update = function (force) {
        if (!this.offscreen) {
          this.renderer.resized = false;
          this.renderer.useMipMaps = this.useMipMaps;
          this.renderer.dprAdaptive = this.dprAdaptive;
          this.renderer.outcropMask = this.outcropMask;
          return;
        }

        this.dpr = qhly_calcDpr();
        if (force === false)
          return;

        this.renderer.postMessage({
          message: 'UPDATE',
          id: this.id,
          dpr: this.dpr,
          dprAdaptive: this.dprAdaptive,
          outcropMask: this.outcropMask,
          useMipMaps: this.useMipMaps,
          width: this.width,
          height: this.height,
        });
      }
      // [修复] 真正销毁：释放 worker 实例/WebGL context、归还槽位、注销尺寸监听。
      // 只在武将彻底离场（uninit/重开局）时调用；切换皮肤走 stop+play 复用实例，不调 destroy。
      DynamicPlayer.prototype.destroy = function () {
        if (this.destroyed) return;
        this.destroyed = true;
        if (this.canvas && newDuilib.observeSize && newDuilib.observeSize.unobserve) {
          newDuilib.observeSize.unobserve(this.canvas);
        }
        if (this.offscreen) {
          if (this.renderer) {
            this.renderer.postMessage({ message: 'DESTROY', id: this.id });
            if (this.renderer.capacity > 0) this.renderer.capacity--;
          }
        } else if (this.renderer && typeof this.renderer.destroy === 'function') {
          this.renderer.destroy();
        }
        if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
        this.canvas = null;
        this.renderer = null;
      };
      return DynamicPlayer;
    })()  );
}
