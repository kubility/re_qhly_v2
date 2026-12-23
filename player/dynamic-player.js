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
import { qhlyCalcDpr } from '../core/dpr.js';

export function createDynamicPlayer() {
  return ((function () {
      // [修复] 卡皮治理：全扩展统一的 dpr 上限（core/dpr.js），此处不再单独维护常量。
      var qhly_calcDpr = qhlyCalcDpr;

      function createWorker() {
        var w = new Worker(lib.qhly_path + '/engine/data/dw.js');
        w.capacity = 0;
        w._qhlyOwners = new Set();
        // [自愈] worker 进程级崩溃：先取出其承载的动皮实例，terminate 后逐个重建并重播。
        // worker 崩溃不会派发 contextLost，必须在 onerror 里主动通知，否则同 worker 最多 4 个动皮永久停播。
        w.onerror = function (ev) {
          try {
            console.error('[千幻聆音] 动皮 worker 崩溃,已隔离并重建:', ev && ev.message);
            var owners = w._qhlyOwners ? Array.from(w._qhlyOwners) : [];
            if (w._qhlyOwners) w._qhlyOwners.clear();
            var idx = newDuilib.DynamicWorkers.indexOf(w);
            if (idx >= 0) newDuilib.DynamicWorkers[idx] = undefined;
            w.terminate();
            for (var i = 0; i < owners.length; i++) owners[i]._respawnAfterCrash(w);
          } catch (e) {}
        };
        return w;
      }

      function acquireWorker() {
        var workers = newDuilib.DynamicWorkers;
        for (var i = 0; i < workers.length; i++) {
          if (workers[i] == undefined) {
            workers[i] = createWorker();
            return workers[i];
          }
          if (workers[i].capacity < 4) return workers[i];
        }
        // 槽位全满时扩容，不把第 5 个动皮硬塞进已超限的 worker
        var extra = createWorker();
        workers.push(extra);
        return extra;
      }

      function DynamicPlayer(pathPrefix) {
        this.id = newDuilib.BUILT_ID++;
        this.dpr = 1;
        this.width = 120;
        this.height = 180;
        this.dprAdaptive = false;
        this.BUILT_ID = 0;
        this.offscreen = false;
        this._pathPrefix = pathPrefix;
        DynamicPlayer._instances.add(this);
        if (self.OffscreenCanvas != undefined && this._attachWorker(pathPrefix)) return;
        // WebView 声明支持 OffscreenCanvas 但 transfer 失败 → 主线程渲染回退
        var renderer = new newDuilib.AnimationPlayer(decadeUIPath + pathPrefix);
        this.canvas = renderer.canvas;
        this.renderer = renderer;
        decadeUI.bodySensor.addListener(newDuilib.throttle(function () {
          this.renderer.resized = false;
        }, 100, this), true);
      }
      DynamicPlayer._instances = new Set();

      DynamicPlayer.prototype._attachWorker = function (pathPrefix) {
        var w = acquireWorker();
        var oldCanvas = this.canvas;
        var canvasEl = document.createElement('canvas');
        canvasEl.className = 'animation-player';
        if (oldCanvas && oldCanvas.parentNode) oldCanvas.parentNode.replaceChild(canvasEl, oldCanvas);
        if (oldCanvas && newDuilib.observeSize && newDuilib.observeSize.unobserve) {
          newDuilib.observeSize.unobserve(oldCanvas);
        }
        this.canvas = canvasEl;
        this.renderer = w;
        if (w._qhlyOwners) w._qhlyOwners.add(this);
        newDuilib.observeSize(canvasEl, newDuilib.throttle(function (newSize) {
          this.height = Math.round(newSize.height);
          this.width = Math.round(newSize.width);
          this.update();
        }, 100, this));

        var offscreenCanvas;
        try {
          offscreenCanvas = canvasEl.transferControlToOffscreen();
        } catch (e) {
          if (w._qhlyOwners) w._qhlyOwners.delete(this);
          if (newDuilib.observeSize && newDuilib.observeSize.unobserve) newDuilib.observeSize.unobserve(canvasEl);
          if (canvasEl.parentNode) canvasEl.parentNode.removeChild(canvasEl);
          this.canvas = null;
          this.renderer = null;
          this.offscreen = false;
          return false;
        }
        // worker 脚本位于 extension/千幻聆音/engine/data/，相对它上三级才是 extension/
        var fullPrefix = '../../../十周年UI/' + pathPrefix;
        w.postMessage({
          message: 'CREATE',
          id: this.id,
          canvas: offscreenCanvas,
          pathPrefix: fullPrefix,
        }, [offscreenCanvas]);

        w.capacity++;
        this.offscreen = true;
        this.initialized = false;
        return true;
      };

      DynamicPlayer.prototype._respawnAfterCrash = function (deadWorker) {
        if (this.destroyed || this.renderer !== deadWorker) return;
        var lastSprite = this._lastSprite;
        var pathPrefix = this._pathPrefix;
        if (this.renderer && this.renderer._qhlyOwners) this.renderer._qhlyOwners.delete(this);
        this.renderer = null;
        if (this._attachWorker(pathPrefix) && lastSprite) this.play(lastSprite);
      };
      DynamicPlayer.prototype.play = function (sprite) {
        var sprite = (typeof sprite == 'string') ? { name: sprite } : sprite;
        sprite.id = this.BUILT_ID++;
        sprite.loop = true;
        this._lastSprite = sprite;  // worker 崩溃后据此重播当前皮肤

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
            if (this.renderer._qhlyOwners) this.renderer._qhlyOwners.delete(this);
            this.renderer.postMessage({ message: 'DESTROY', id: this.id });
            if (this.renderer.capacity > 0) this.renderer.capacity--;
          }
        } else if (this.renderer && typeof this.renderer.destroy === 'function') {
          this.renderer.destroy();
        }
        if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
        // [泄漏修复] 回收 rendererOnMessage.dynamicEvents 中本实例的回调表
        if (typeof skinSwitch !== 'undefined' && skinSwitch && skinSwitch.rendererOnMessage) {
          skinSwitch.rendererOnMessage.clearById(this.id);
        }
        DynamicPlayer._instances.delete(this);
        this.canvas = null;
        this.renderer = null;
      };
      return DynamicPlayer;
    })()  );
}
