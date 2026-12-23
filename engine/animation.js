'use strict';
var newDuilib;
(function(newDuilib){
	// [卡皮治理] 统一 dpr 上限。真机实测 devicePixelRatio≈2.975、documentZoom=0.7，
	// 原始算式 2.975*0.7=2.08 未按预期封顶，导致 canvas 按 2x+ 分辨率渲染、像素量翻倍，
	// 手机端动皮卡顿。这里封顶 1.5（像素量降到约 1/2）；嫌糊/仍卡可改这一个常量。
	// 与 player/dynamic-player.js 的 QHLY_DPR_CAP 保持一致：装皮肤切换时走本文件老 DynamicPlayer，
	// 未装时走 dynamic-player.js 的新类，两条路径都要封顶。
	var QHLY_DPR_CAP = 1.5;
	function qhly_calcDpr() {
		var scope = typeof self !== 'undefined' ? self : window;
		return Math.min(Math.max((scope.devicePixelRatio || 1) * (scope.documentZoom || 1), 1), QHLY_DPR_CAP);
	}
	// 暴露给 classic 脚本（animations.js）与主线程 ESM 复用，避免各处重复裸算式
	if (typeof self !== 'undefined') {
		self.QHLY_DPR_CAP = QHLY_DPR_CAP;
		self.qhly_calcDpr = qhly_calcDpr;
	}
	
	newDuilib.throttle = function (func, timeout, context) {
		var args;
		var timer;
		var previous;
		return function () {
			if (timer)
				clearTimeout(timer);
			
			if (previous == null)
				previous = performance.now();
				
			args = arguments;
			var timestamp = performance.now() - previous;
			if (timestamp >= timeout) {
				timer = null;
				previous = null;
				func.apply(context, args);
			} else {
				timer = setTimeout(function() {
					timer = null;
					previous = null;
					func.apply(context, args);
				}, timeout - timestamp);
			}
		}
	};
	
	newDuilib.observeSize = (function(){
		if (!self.ResizeObserver)
			return null;
		
		var observer = new ResizeObserver(function(entries){
			var rect;
			var callback;
			for (var i = 0; i < entries.length; i++) {
				callback = observer.callbacks[entries[i].target.observeId];
				if (callback == null)
					continue;
				
				rect = entries[i].contentRect;
				callback({width: rect.width, height: rect.height});
			}
		});
		
		observer.observeId = 0;
		observer.callbacks = {};
		var observeSize = function (target, callback) {
			var obs = observer;
			target.observeId = obs.observeId++;
			obs.observe(target);
			obs.callbacks[target.observeId] = callback;
		};
		// [修复] 注销观察：动皮实例销毁时调用，避免 callbacks 字典与 canvas 永久驻留
		observeSize.unobserve = function (target) {
			if (!target || target.observeId == null) return;
			var id = target.observeId;
			try { observer.unobserve(target); } catch (e) {}
			delete observer.callbacks[id];
			try { delete target.observeId; } catch (e) {}
		};
		return observeSize;
	})();
	
	newDuilib.lerp = function(min, max, fraction){
		return (max - min) * fraction + min;
	};
	
	newDuilib.ease = function(fraction){
		if (!newDuilib.b3ease) newDuilib.b3ease = new newDuilib.CubicBezierEase(0.25, 0.1, 0.25, 1);
		return newDuilib.b3ease.ease(fraction);
	},
	
	newDuilib.CubicBezierEase = (function(){
		function CubicBezierEase (p1x, p1y, p2x, p2y) {
			this.cX = 3 * p1x;
			this.bX = 3 * (p2x - p1x) - this.cX;
			this.aX = 1 - this.cX - this.bX;

			this.cY = 3 * p1y;
			this.bY = 3 * (p2y - p1y) - this.cY;
			this.aY = 1 - this.cY - this.bY;
		};
			
		CubicBezierEase.prototype.getX = function (t) {
			return t * (this.cX + t * (this.bX + t * this.aX));
		};
			
		CubicBezierEase.prototype.getXDerivative = function (t) {
			return this.cX + t * (2 * this.bX + 3 * this.aX * t);
		};
			
		CubicBezierEase.prototype.ease = function (x) {
			var prev,
			t = x;
			do {
				prev = t;
				t = t - ((this.getX(t) - x) / this.getXDerivative(t));
			} while (Math.abs(t - prev) > 1e-4);
			
			
			return t * (this.cY + t * (this.bY + t * this.aY));
		};
			
		return CubicBezierEase;
	})();
	
	newDuilib.TimeStep = (function(){
		function TimeStep (initParam) {
			this.start = initParam.start;
			this.current = initParam.start;
			this.end = initParam.end;
			this.time = 0;
			this.percent = 0;
			this.duration = initParam.duration;
			this.completed = false;
		};
		
		TimeStep.prototype.update = function (delta) {
			this.time += delta;
			this.percent = newDuilib.ease(Math.min(this.time / this.duration, 1));
			
			var start, end;
			var isArray = false;
			if (Array.isArray(this.start)) {
				isArray = true;
				start = this.start;
			} else {
				start = [this.start, 0];
			}
			
			if (Array.isArray(this.end)) {
				isArray = true;
				end = this.end;
			} else {
				end = [this.end, 0];
			}
			
			if (isArray) {
				this.current = [newDuilib.lerp(start[0], end[0], this.percent), newDuilib.lerp(start[1], end[1], this.percent)];
			} else {
				this.current = newDuilib.lerp(start[0], end[0], this.percent);
			}
			
			if (this.time >= this.duration) this.completed = true;
		};
		
		return TimeStep;
	})();
	
	newDuilib.APNode = (function(){
		function APNode(initParam) {
			if (initParam == undefined) initParam = {};
			this.id = undefined;								// 内部属性，不可更改
			this.x = initParam.x;
			this.y = initParam.y;
			this.height = initParam.height;
			this.width = initParam.width;
			this.angle = initParam.angle;
			this.scale = initParam.scale;
			this.opacity = initParam.opacity;
			this.clip = initParam.clip;
			this.hideSlots = initParam.hideSlots;
			this.clipSlots = initParam.clipSlots;
			this.disableMask = initParam.disableMask;
			this.renderX = undefined;							// 内部属性，不可更改
			this.renderY = undefined;							// 内部属性，不可更改
			this.renderAngle = undefined;						// 内部属性，不可更改
			this.renderScale = undefined;						// 内部属性，不可更改
			this.renderOpacity = undefined;						// 内部属性，不可更改
			this.renderClip = undefined;						// 内部属性，不可更改
			this.skeleton = initParam.skeleton;					// 内部属性，不可更改
			this.name = initParam.name;							// 内部属性，不可更改
			this.action = initParam.action;						// 内部属性，不可更改
			this.loop = initParam.loop;
			this.loopCount = initParam.loopCount;
			this.speed = initParam.speed;
			this.onupdate = initParam.onupdate;
			this.oncomplete = initParam.oncomplete;
			this.completed = true;								// 内部属性，不可更改
			this.referNode = initParam.referNode;				
			this.referFollow = initParam.referFollow;
			this.referBounds = undefined;						// 内部属性，不可更改
			this.timestepMap = {};								// 内部属性，不可更改
			this.flipX = initParam.flipX;
			this.flipY = initParam.flipY;
			this.player = initParam.player
			this.premultipliedAlpha = initParam.alpha  // alpha预乘
			this.version = initParam.version  // 获取当前版本
			if (initParam.version === '4.0') {
				this.mvp = new spine_4.Matrix4()
			} else {
				this.mvp = new spine.webgl.Matrix4();				// 内部属性，不可更改
			}
		};

		APNode.prototype.getSpineWebgl = function() {
			if (this.version == null) {
				return spine.webgl
			} else {
				return spine_4
			}
		}

		APNode.prototype.getSpineLib = function() {
			if (this.version == null) {
				return spine
			} else {
				return spine_4
			}
		}
		
		APNode.prototype.fadeTo = function (opacity, duration) {
			if (opacity != undefined) {
				this.updateTimeStep('opacity', (this.opacity == undefined ? 1 : this.opacity), opacity, duration);
				this.opacity = opacity;
			}
			
			return this;
		}
		
		APNode.prototype.moveTo = function (x, y, duration) {
			if (x != undefined) {
				this.updateTimeStep('x', (this.x == undefined ? [0, 0.5] : this.x), x, duration);
				this.x = x;
			}
			
			if (y != undefined) {
				this.updateTimeStep('y', (this.y == undefined ? [0, 0.5] : this.y), y, duration);
				this.y = y;
			}
			
			return this;
		};
		
		APNode.prototype.scaleTo = function (scale, duration) {
			if (scale != undefined) {
				this.updateTimeStep('scale', (this.scale == undefined ? 1 : this.scale), scale, duration);
				this.scale = scale;
			}
			
			return this;
		};
		
		APNode.prototype.rotateTo = function (angle, duration) {
			if (angle != undefined) {
				this.updateTimeStep('angle', (this.angle == undefined ? 0 : this.angle), angle, duration);
				this.angle = angle;
			}
			
			return this;
		};
		
		APNode.prototype.update = function (e) {
			function calc(value, refer, dpr) {
				if (Array.isArray(value)) {
					return value[0] * dpr + value[1] * refer;
				} else {
					return value * dpr;
				}
			}
			
			var domX, domY, domDefaultX, domDefaultY;
			var dpr = e.dpr;
			var referSize = { width: e.canvas.width, height: e.canvas.height };
			var domNode = this.referNode instanceof HTMLElement ? this.referNode : undefined;
			if (domNode) {
				if (this.referFollow === true || !this.referBounds) {
					var rect = domNode.getBoundingClientRect();
					let y
					if (window.decadeUI) {
						y = decadeUI.get.bodySize().height - rect.bottom
					} else {
						y = domNode.bodySize.bodyHeight - rect.bottom
					}
					this.referBounds = {
						x: rect.left,
						y: y,
						width: rect.width,
						height: rect.height,
					};
				}
				
				referSize.height = this.referBounds.height * dpr;
				referSize.width = this.referBounds.width * dpr;
			}
			
			var timestep, percent;
			var renderX, renderY, renderScale, renderScaleX, renderScaleY;
			var skeletonSize = this.skeleton.bounds.size;
			
			timestep = this.timestepMap.x;
			if (timestep != undefined && !timestep.completed) {
				timestep.update(e.delta);
				renderX = calc(timestep.current, referSize.width, dpr);
			} else if (this.x != undefined) {
				renderX = calc(this.x, referSize.width, dpr);
			}
			
			timestep = this.timestepMap.y;
			if (timestep != undefined && !timestep.completed) {
				timestep.update(e.delta);
				renderY = calc(timestep.current, referSize.height, dpr);
			} else if (this.y != undefined) {
				renderY = calc(this.y, referSize.height, dpr);
			}


			if (this.width != undefined) renderScaleX = calc(this.width, referSize.width, dpr) / skeletonSize.x;
			if (this.height != undefined) renderScaleY = calc(this.height, referSize.height, dpr) / skeletonSize.y;
			
			if (domNode) {
				if (renderX == undefined) {
					renderX = (this.referBounds.x + this.referBounds.width / 2) * dpr;
				} else {
					renderX += this.referBounds.x * dpr;
				}
				
				if (renderY == undefined) {
					renderY = (this.referBounds.y + this.referBounds.height / 2) * dpr;;
				} else {
					renderY += this.referBounds.y * dpr;;
				}
			}
			
			this.mvp.ortho2d(0, 0, e.canvas.width, e.canvas.height);
			if (renderX != void 0 && renderY == void 0) {
				this.mvp.translate(renderX, 0, 0);
				this.mvp.setY(0);
			} else if (renderX == void 0 && renderY != void 0) {
				this.mvp.translate(0, renderY, 0);
				this.mvp.setX(0);
			} else if (renderX != void 0 && renderY != void 0) {
				this.mvp.translate(renderX, renderY, 0);
			} else {
				this.mvp.setPos2D(0, 0);
			}
			
			timestep = this.timestepMap.scale;
			if (timestep != undefined && !timestep.completed) {
				timestep.update(e.delta);
				renderScale = timestep.current;
			} else {
				renderScale = (this.scale == undefined ? 1 : this.scale);
			}
			
			if (renderScaleX && !renderScaleY) {
				renderScale *= renderScaleX;
			} else if (!renderScaleX && renderScaleY) {
				renderScale *= renderScaleY;
			} else if (renderScaleX && renderScaleY) {
				renderScale *= Math.min(renderScaleX, renderScaleY);
			} else {
				renderScale *= dpr;
			}
			
			if (renderScale != 1) {
				this.mvp.scale(renderScale, renderScale, 0);
			}
			
			timestep = this.timestepMap.angle;
			if (timestep != undefined && !timestep.completed) {
				timestep.update(e.delta);
				this.renderAngle = timestep.current;
			} else {
				this.renderAngle = this.angle;
			}
			
			if (this.renderAngle) {
				this.mvp.rotate(this.renderAngle, 0, 0, 1);
			}
			
			timestep = this.timestepMap.opacity;
			if (timestep != undefined && !timestep.completed) {
				timestep.update(e.delta);
				this.renderOpacity = timestep.current;
			} else {
				this.renderOpacity = this.opacity;
			}

			this.renderX = renderX;	this.renderY = renderY;	this.renderScale = renderScale;
			if (this.clip) {
				this.renderClip = { 
					x: calc(this.clip.x, e.canvas.width, dpr),
					y: calc(this.clip.y, e.canvas.height, dpr),
					width: calc(this.clip.width, e.canvas.width, dpr),
					height: calc(this.clip.height, e.canvas.height, dpr)
				};
			}
			
			if (this.onupdate) this.onupdate();
		};
		
		APNode.prototype.setAction = function (action, transtion) {
			if (this.skeleton && this.skeleton.node == this) {
				if (this.skeleton.data.findAnimation(action) == null) return console.error('setAction: 未找到对应骨骼动作');
				transtion = transtion == undefined ? 0.5 : transtion / 1000;
				var entry = this.skeleton.state.setAnimation(0, action, this.loop);
				entry.mixDuration = transtion;
			} else {
				console.error('setAction: 节点失去关联');
			}
		};
		
		APNode.prototype.resetAction = function (transtion) {
			if (this.skeleton && this.skeleton.node == this) {
				transtion = transtion == undefined ? 0.5 : transtion / 1000;
				var entry = this.skeleton.state.setAnimation(0, this.skeleton.defaultAction, this.loop);
				entry.mixDuration = transtion;
			} else {
				console.error('resetAction: 节点失去关联');
			}
		};
		
		APNode.prototype.complete = function () {
			if (!this.oncomplete)
				return;
			
			if (typeof this.oncomplete == 'string') {
				var code = this.oncomplete;
				var a = code.indexOf('{');
				var b = code.lastIndexOf('}');
				if (a == -1 || b == -1) {
					this.oncomplete = undefined;
					return console.error(this.name + ' 的oncomplete函数语法错误');
				}
				
				this.oncomplete = new Function(code.substring(a + 1, b));
			}
				
			
			if (typeof this.oncomplete == 'function')
				this.oncomplete();
		};
		
		APNode.prototype.updateTimeStep = function (key, start, end, duration) {
			if (duration == undefined || duration == 0)
				return;
			
			var timestep = this.timestepMap[key];
			if (timestep) {
				timestep.start = timestep.completed ? start : timestep.current;
				timestep.end = end;
				timestep.time = 0;
				timestep.percent = 0;
				timestep.completed = false;
				timestep.duration = duration;
			} else {
				timestep = this.timestepMap[key] = new newDuilib.TimeStep({
					start: start,
					end: end,
					duration: duration,
				});
			}
			
			return timestep;
		}
		
		return APNode;
	})();

	newDuilib.AnimationPlayer = (function(){
		/**
		 * spine动画播放对象
		 * @param {string} pathPrefix  存放skel相关文件的地址, 供spine api的assetManager调用.
		 * @param {string||HTMLDivElement} parentNode  父节点对象如document.body, 如果传入的是'offscreen', 那么后面的elementId是离屏渲染使用的canvas对象
		 * @param {string|HTMLCanvasElement} elementId
		 */
		function AnimationPlayer (pathPrefix, parentNode, elementId) {
			if (!window.spine) return console.error('spine 未定义.');
			
			var canvas;
			if (parentNode === 'offscreen') {
				canvas = elementId
				this.offscreen = true;
			} else {
				canvas = document.createElement('canvas');
				canvas.className = 'animation-player';
				if (elementId != undefined) canvas.id = elementId;
				if (parentNode != undefined) parentNode.appendChild(canvas); 
			}
			
			var config = { alpha: true };
			var gl = canvas.getContext('webgl2', config);
			if (gl == undefined) {
				gl = canvas.getContext('webgl', config) || canvas.getContext('experimental-webgl', config);
			} else {
				gl.isWebgl2 = true;
			}
			
			// [自愈] 保存 pathPrefix，供 contextrestored 重建 assetManager 时使用。
			this._qhlyPathPrefix = pathPrefix;
			this._qlyContextLost = false;
			this._initGLCore(gl);
			this.canvas = canvas;
			this.$canvas = canvas;
			this.frameTime = undefined;
		this._boundRender = this.render.bind(this);  // 避免每帧重新 bind 产生闭包
		// [卡皮治理] 主线程回退路径同样限帧 30fps：一旦 worker 槽位不够落到主线程，
		// 原 60fps 全速 rAF 会与游戏 UI 抢同一主线程帧预算，直接表现为整体掉帧
		this._fps = 30;
		this._lastTime = 0;
		this.running = false;
			this.resized = false;
			this.dpr = 1;
			this.nodes = [];
			this.BUILT_ID = 0;  // 管理当前的动画id.  每个动画id对应一个APNode对象, 存入nodes数组.
			this._dprAdaptive = false;

			Object.defineProperties(this, {
				dprAdaptive: {
					get:function(){
						return this._dprAdaptive;
					},
					set:function(value){
						if (this._dprAdaptive == value) return;
						this._dprAdaptive = value;
						this.resized = false;
					},
				},
				useMipMaps: {
					get:function(){
						if (!gl) return;
						return this.gl.useMipMaps;
					},
					set:function(value){
						if (!gl) return;
						this.gl.useMipMaps = value;
					},
				}
			});
			
			if (!this.offscreen) {
				this.canvas.width = canvas.clientWidth;
				this.canvas.height = canvas.clientHeight;
			}

			// [自愈] 注册 WebGL 上下文丢失/恢复监听（worker 内 offscreen canvas 同样生效）。
			this._bindContextEvents();

			this.check = function () {
				if (!this.gl) {
					function empty(){};
					var key;
					for (key in this.__proto__) {
						if (typeof this.__proto__[key] == 'function') {
							this.__proto__[key] = empty;
						}
					}
					
					for (key in this) {
						if (typeof this[key] == 'function' && key != 'check') {
							this[key] = empty;
						}
					}
					
				}
			};
			
			this.check();
		};
		
		AnimationPlayer.prototype.createTextureRegion = function (image, name) {
			var page = new spine.TextureAtlasPage();
			page.name = name;
			page.uWrap = spine.TextureWrap.ClampToEdge;
			page.vWrap = spine.TextureWrap.ClampToEdge;
			page.texture = this.spine.assetManager.textureLoader(image);
			page.texture.setWraps(page.uWrap, page.vWrap);
			page.width = page.texture.getImage().width;
			page.height = page.texture.getImage().height;
			
			
			
			var region = new spine.TextureAtlasRegion();
			region.page = page;
			region.rotate = false;
			region.width = page.width;
			region.height = page.height;
			region.x = 0;
			region.y = 0;
			region.u = region.x / page.width;
			region.v = region.y / page.height;
			if (region.rotate) {
				region.u2 = (region.x + region.height) / page.width;
				region.v2 = (region.y + region.width) / page.height;
			}
			else {
				region.u2 = (region.x + region.width) / page.width;
				region.v2 = (region.y + region.height) / page.height;
			}
			
			region.originalWidth = page.width;
			region.originalHeight = page.height;
			region.index = -1;
			region.texture = page.texture;
			region.renderObject = region;
			
			return region;
		};
		
		AnimationPlayer.prototype.hasSpine = function (filename) {
			return this.spine.assets[filename] != undefined;
		};
		
		// [自愈] 重建 WebGL 核心资源。contextlost 后 GL 对象上的 shader/batcher/renderer/
		// assetManager 全部失效，restored 后必须用同一个 canvas 的上下文重新创建，
		// 并清空 assets/skeletons 缓存（旧纹理已失效，需重新 loadSpine）。
		AnimationPlayer.prototype._initGLCore = function (gl) {
			if (gl) {
				this.spine = {
					shader: spine.webgl.Shader.newTwoColoredTextured(gl),
					batcher: new spine.webgl.PolygonBatcher(gl),
					skeletonRenderer: new spine.webgl.SkeletonRenderer(gl),
					assetManager: new spine.webgl.AssetManager(gl, this._qhlyPathPrefix),
					assets: {},
					skeletons: [],
				};
			} else {
				this.spine = { assets: {} };
				console.error('当前设备不支持 WebGL.');
			}
			this.gl = gl;
		};

		// [自愈] WebGL 上下文丢失/恢复监听。worker 里 offscreen canvas 同样派发这两个事件。
		// lost 时 preventDefault 让浏览器允许恢复，停渲染循环，并通知主线程回退静态图；
		// restored 时重建 GL 资源 + 停掉旧 node，通知主线程重播当前皮肤。
		AnimationPlayer.prototype._bindContextEvents = function () {
			// 自愈消息只在 worker(offscreen) 路径有意义：主线程路径没有 rendererOnMessage
			// 监听 worker 消息，绑了也发不出去，还可能误 preventDefault 干扰原生恢复。
			if (!this.offscreen) return;
			var _this = this;
			var canvas = this.canvas;
			if (!canvas || !canvas.addEventListener || this._qlyCtxBound) return;
			this._qlyCtxBound = true;
			// worker 里 self 是 WorkerGlobalScope，postMessage(msg) 单参数即可发往主线程。
			// 切勿用局部别名 self 指向实例——那会遮蔽全局 self 导致消息发不出去。
			var _post = function (type) {
				try { self.postMessage({ id: _this.id, type: type }); } catch (err) {}
			};
			canvas.addEventListener('webglcontextlost', function (e) {
				if (e && e.preventDefault) e.preventDefault();
				_this._qlyContextLost = true;
				if (_this.requestId != null) {
					try {
						if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(_this.requestId);
					} catch (err) {}
					_this.requestId = void 0;
				}
				_this.running = false;
				_post('contextLost');
			}, false);
			canvas.addEventListener('webglcontextrestored', function (e) {
				if (!_this._qlyContextLost) return;
				_this._qlyContextLost = false;
				try {
					var gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
					if (gl && gl.isWebgl2 !== true && _this.gl && _this.gl.isWebgl2) gl.isWebgl2 = true;
					_this._initGLCore(gl);
					_this.resized = false;
					_this.frameTime = void 0;
					_this.nodes = [];
					_post('contextRestored');
					console.log('[千幻聆音] WebGL 上下文已恢复,等待重播动皮.');
				} catch (err) {
					console.error('[千幻聆音] WebGL 上下文恢复失败:', err);
				}
			}, false);
		};

		AnimationPlayer.prototype.loadSpine = function (filename, skelType, onload, onerror) {
			skelType = skelType == undefined ? 'skel' : skelType.toLowerCase();
			var thisAnim = this;
			var reader = {
				name: filename,
				filename: filename,
				skelType: skelType,
				onsuccess: onload,
				onfailed: onerror,
				loaded: 0,
				errors: 0,
				toLoad: 2,
				onerror:function(path, msg){
					var _this = reader;
					_this.toLoad--;
					_this.errors++;
					if (_this.toLoad == 0) {
						console.error('loadSpine: [' + _this.filename + '] 加载失败.');
						if (_this.onfailed) _this.onfailed();
					}
				},
				onload:function(path, data){
					var _this = reader;
					_this.toLoad--;
					_this.loaded++;
					if (_this.toLoad == 0) {
						if (_this.errors > 0) {
							console.error('loadSpine: [' + _this.filename + '] 加载失败.');
							if (_this.onfailed) _this.onfailed();
						} else {
							thisAnim.spine.assets[_this.filename] = { name: _this.filename, skelType: _this.skelType };
							if (_this.onsuccess) _this.onsuccess();
						}
					}
				},
				ontextLoad:function(path, data){
					var _this = reader;
					var imageName = null;
					var atlasReader = new spine.TextureAtlasReader(data);
					var prefix = '';
					var a = _this.name.lastIndexOf('/');
					var b = _this.name.lastIndexOf('\\');
					if (a != -1 || b != -1) {
						if (a > b)
							prefix = _this.name.substring(0, a + 1);
						else
							prefix = _this.name.substring(0, b + 1);
					}
					
					while (true) {
						var line = atlasReader.readLine();
						if (line == null) break;
						line = line.trim();
						
						if (line.length == 0) {
							imageName = null;
						} else if (!imageName) {
							imageName = line;
							_this.toLoad++;
							thisAnim.spine.assetManager.loadTexture(prefix + imageName,
								_this.onload, _this.onerror);
						} else {
							continue;
						}
					}
					
					_this.onload(path, data);
				},
			};
			
			if (skelType == 'json') {
				thisAnim.spine.assetManager.loadText(filename + '.json',
					reader.onload, reader.onerror);
			} else {
				thisAnim.spine.assetManager.loadBinary(filename + '.skel',
					reader.onload, reader.onerror);
			}
			
			thisAnim.spine.assetManager.loadText(filename + '.atlas',
				reader.ontextLoad, reader.onerror);
		};

		AnimationPlayer.prototype.removeSpine = function (filename, skelType) {
			// 移除已经加载好的spine资源, 节省内存
			if (this.hasSpine(filename)) {
				for (let suffix of ['.png', '.atlas', '.' + skelType]) {
					this.spine.assetManager.remove(filename + suffix)
				}
				delete this.spine.assets[filename]
			}
		}

		AnimationPlayer.prototype.prepSpine = function (filename, autoLoad) {
			var _this = this;
			var spineAssets = _this.spine.assets;
			if (!spineAssets[filename]) {
				if (autoLoad) {
					_this.loadSpine(filename, 'skel', function(){
						_this.prepSpine(filename);
					});
					return 'loading';
				}
				return console.error('prepSpine: [' + filename + '] 骨骼没有加载');;
			}
			
			var skeleton;
			var skeletons = _this.spine.skeletons;
			for (var i = 0; i < skeletons.length; i++) {
				skeleton = skeletons[i];
				if (skeleton.name == filename && skeleton.completed) return skeleton;
			}
			
			var asset = spineAssets[filename];
			var manager = _this.spine.assetManager;

			// 下面的获取原始数据是spine动画的固定写法, api可以参考官网 https://github.com/EsotericSoftware/spine-runtimes/blob/726ad4ddbe5c9c8b386b495692c2f55c2039d15d/spine-ts/spine-webgl/example/index.html#L158
			var skelRawData = asset.skelRawData;
			if (!skelRawData) {
				var prefix = '';
				var a = filename.lastIndexOf('/');
				var b = filename.lastIndexOf('\\');
				if (a != -1 || b != -1) {
					if (a > b)
						prefix = filename.substring(0, a + 1);
					else
						prefix = filename.substring(0, b + 1);
				}
				var atlas = new spine.TextureAtlas(manager.get(filename + '.atlas'), function(path){
					return manager.get(prefix + path);
				});
				
				var atlasLoader = new spine.AtlasAttachmentLoader(atlas);
				if (asset.skelType.toLowerCase() == 'json') {
					skelRawData = new spine.SkeletonJson(atlasLoader);
				} else {
					skelRawData = new spine.SkeletonBinary(atlasLoader);
				}
				
				spineAssets[filename].skelRawData = skelRawData;
				spineAssets[filename].ready = true;
			}
			
			var data = skelRawData.readSkeletonData(manager.get(filename + '.' + asset.skelType));
			skeleton = new spine.Skeleton(data);

			// 为骨骼添加名字
			skeleton.name = filename;
			// 标记骨骼加载状态为true
			skeleton.completed = true;

			skeleton.setSkinByName('default');
			skeleton.setToSetupPose();
			skeleton.updateWorldTransform();
			skeleton.state = new spine.AnimationState(new spine.AnimationStateData(skeleton.data));
			skeleton.state.addListener({
				complete:function(track){
					var node = skeleton.node;
					if (node) {
						track.loop = (node.loop == undefined ? false : node.loop);
						if (track.loop && node.loopCount > 0) {
							node.loopCount--;
							if (node.loopCount == 0) track.loop = false;
						}
						skeleton.completed = node.completed = !track.loop;
						if (node.complete) node.complete();
					} else {
						skeleton.completed = !track.loop;
						console.error('skeleton complete: 超出预期的错误');
					}
				}
			});
			skeleton.bounds = { offset: new spine.Vector2(), size: new spine.Vector2() };
			skeleton.getBounds(skeleton.bounds.offset, skeleton.bounds.size, []);
			skeleton.defaultAction = data.animations[0].name;
			skeleton.node = undefined;
			skeletons.push(skeleton);
			return skeleton;
		};
		
		AnimationPlayer.prototype.playSpine = function (sprite, position){
			if (self.duicfg && !self.duicfg.gameAnimationEffect) return;
			if (sprite == undefined) return console.error('playSpine: parameter undefined');
			if (typeof sprite == 'string') sprite = { name: sprite };
			if (!this.hasSpine(sprite.name)) return console.error('playSpine: [' + sprite.name + '] 骨骼没有加载');
			
			var skeletons = this.spine.skeletons;
			var skeleton;
			if (!(sprite instanceof newDuilib.APNode && sprite.skeleton.completed)) {
				for (var i = 0; i < skeletons.length; i++) {
					skeleton = skeletons[i];
					if (skeleton.name == sprite.name && skeleton.completed) break;
					skeleton = null;
				}; if (!skeleton) skeleton = this.prepSpine(sprite.name);
				
				if (!(sprite instanceof newDuilib.APNode)) {
					var param = sprite;
					sprite = new newDuilib.APNode(sprite);
					sprite.id = param.id == undefined ? this.BUILT_ID++ : param.id;
					this.nodes.push(sprite);
				}
				
				sprite.skeleton = skeleton;
				skeleton.node = sprite;
			}
			
			sprite.completed = false;
			skeleton.completed = false;

			if (position != undefined) {
				for (let k in position) {
					if (k !== 'referNode' && k !== 'referFollow') {
						sprite[k] = position[k]
					}
				}
				if (position.referNode !== undefined) {
					sprite.referNode = position.referNode;
				} else if (position.parent !== undefined) {
					sprite.referNode = position.parent;
				}
				if (position.referFollow !== undefined) {
					sprite.referFollow = !!position.referFollow;
				} else if (position.follow !== undefined) {
					sprite.referFollow = !!position.follow;
				}
			}
			
			var entry = skeleton.state.setAnimation(0, sprite.action ? sprite.action : skeleton.defaultAction, sprite.loop);
			entry.mixDuration = 0;
			if (this.requestId == undefined) {
				this.running = true;
				if (!this.offscreen) this.canvas.style.visibility = 'visible';
				this.requestId = requestAnimationFrame(this._boundRender);
			}
			
			sprite.referBounds = undefined;
			return sprite;
		};
		
		AnimationPlayer.prototype.loopSpine = function (sprite, position) {
			if (typeof sprite == 'string') {
				sprite = {
					name: sprite,
					loop: true,
				}
			} else {
				sprite.loop = true;
			}
			
			return this.playSpine(sprite, position);
		};
		
		AnimationPlayer.prototype.stopSpine = function (sprite) {
			var nodes = this.nodes;
			var id = sprite.id == undefined ? sprite : sprite.id;
			for (var i = 0; i < nodes.length; i++) {
				sprite = nodes[i];
				if (sprite.id == id) {
					if (!sprite.completed) {
						sprite.completed = true;
						sprite.skeleton.state.setEmptyAnimation(0);
					}
					return sprite;
				}
			}
			
			return null;
		};
		
		AnimationPlayer.prototype.stopSpineAll = function () {
			var sprite;
			var nodes = this.nodes;
			for (var i = 0; i < nodes.length; i++) {
				sprite = nodes[i];
				if (!sprite.completed) {
					sprite.completed = true;
					sprite.skeleton.state.setEmptyAnimation(0);
				}
			}
		};
		
		AnimationPlayer.prototype.getSpineActions = function (filename) {
			if (!this.hasSpine(filename)) return console.error('getSpineActions: [' + filename + '] 骨骼没有加载');;
			
			var skeleton;
			var skeletons = this.spine.skeletons;
			for (var i = 0; i < skeletons.length; i++) {
				skeleton = skeletons[i];
				if (skeleton.name == filename) break;
				skeleton = undefined;
			}
			
			if (skeleton == undefined) skeleton = this.prepSpine(filename);
			var actions = skeleton.data.animations;
			var result = new Array(actions.length);
			for (var i = 0; i < actions.length; i++) result[i] = { name: actions[i].name, duration: actions[i].duration };
			return result;
		};
		
		AnimationPlayer.prototype.getSpineBounds = function (filename) {
			if (!this.hasSpine(filename)) return console.error('getSpineBounds: [' + filename + '] 骨骼没有加载');;
			
			if (!this.resized) {
				var dpr = 1;
				if (this.dprAdaptive == true)
					dpr = qhly_calcDpr();
				
				var _canvas = this.canvas;
				_canvas.elementHeight = _canvas.clientHeight;
				_canvas.elementWidth = _canvas.clientWidth;
				_canvas.height = _canvas.elementHeight * dpr;
				_canvas.width = _canvas.elementWidth * dpr;
			}
			
			var skeleton;
			var skeletons = this.spine.skeletons;
			for (var i = 0; i < skeletons.length; i++) {
				skeleton = skeletons[i];
				if (skeleton.name == filename) break;
				skeleton = undefined;
			}
			
			if (skeleton == undefined) skeleton = this.prepSpine(filename);
			return skeleton.bounds;
		};
		
		AnimationPlayer.prototype.render = function (timestamp) {
			// 主线程回退路径限帧：跳过帧只续排 rAF，不推进骨骼、不提交 GL draw call
			if (this._fps && timestamp - (this._lastTime || 0) < 1000 / this._fps) {
				this.requestId = requestAnimationFrame(this._boundRender);
				return;
			}
			this._lastTime = timestamp;
			var canvas = this.canvas;
			var offscreen = this.offscreen;
			var dpr = 1;
			if (this.dprAdaptive) {
				if (offscreen)
					dpr = this.dpr != undefined ? this.dpr : 1;
				else
					dpr = qhly_calcDpr();
			}
			var delta = timestamp - ((this.frameTime == undefined) ? timestamp : this.frameTime);
			// [卡皮治理] 卡顿后钳制帧间隔，避免骨骼一次跳一大步
			if (delta > 66) delta = 66;
			this.frameTime = timestamp;

			var erase = true;
			var resize = !this.resized || canvas.width == 0 || canvas.height == 0;
			if (resize) {
				this.resized = true;
				if (!offscreen) {
					canvas.width  = dpr * canvas.clientWidth;
					canvas.height = dpr * canvas.clientHeight;
					erase = false;
				} else {
					if (this.width)  {
						canvas.width  = dpr * this.width;
						erase = false;
					}
					if (this.height) {
						canvas.height = dpr * this.height;
						erase = false;
					}
				}
			}
			
			var ea = {
				dpr: dpr,
				delta: delta,
				canvas: canvas,
				frameTime: timestamp,
			};
			
			var nodes = this.nodes;
			for (var i = 0; i < nodes.length; i++) {
				if (!nodes[i].completed) {
					nodes[i].update(ea);
				} else {
					nodes.remove(nodes[i]);i--;
				}
			}
			
			var gl = this.gl;
			gl.viewport(0, 0, canvas.width, canvas.height);

			if (erase) {
				gl.clearColor(0, 0, 0, 0);
				gl.clear(gl.COLOR_BUFFER_BIT);
			}
			
			if (nodes.length == 0) {
				this.frameTime = void 0;
				this.requestId = void 0;
				this.running = false;
				if (!offscreen) this.canvas.style.visibility = 'hidden';
				return;
			}
			
			var sprite, state, skeleton;
			var shader = this.spine.shader;
			var batcher = this.spine.batcher;
			var renderer = this.spine.skeletonRenderer;
			
			gl.enable(gl.SCISSOR_TEST);
			gl.scissor(0, 0, canvas.width, canvas.height);
			
			if (this.bindShader == undefined) {
				this.bindShader = shader;
				shader.bind();
				shader.setUniformi(spine.webgl.Shader.SAMPLER, 0);
			}
			
			var speed;
			for (var i = 0; i < nodes.length; i++) {
				sprite = nodes[i];
				if (sprite.renderClip != undefined) {
					gl.clipping = sprite.renderClip;
					gl.scissor(gl.clipping.x, gl.clipping.y, gl.clipping.width, gl.clipping.height);
				}

				skeleton = sprite.skeleton;
				state = skeleton.state;
				speed = sprite.speed == undefined ? 1 : sprite.speed;
				skeleton.flipX = sprite.flipX;
				skeleton.flipY = sprite.flipY
				skeleton.opacity = (sprite.renderOpacity == undefined ? 1 : sprite.renderOpacity);
				state.hideSlots = sprite.hideSlots;
				state.update(delta / 1000 * speed);
				// todo: 这一个操作非常耗时, 可以适当降低渲染帧率优化
				state.apply(skeleton);
				skeleton.updateWorldTransform();
				// sprite.mvp.translate(canvas.width*(-0.1), -0.1 * canvas.height, 0)
				// if (sprite.renderX && sprite.renderY) {
				// 	sprite.mvp.translate(sprite.renderX, sprite.renderY, 0)
				// }
				shader.setUniform4x4f(spine.webgl.Shader.MVP_MATRIX, sprite.mvp.values);
				batcher.begin(shader);
				renderer.premultipliedAlpha = sprite.premultipliedAlpha;
				renderer.outcropMask = this.outcropMask;
				if (renderer.outcropMask) {
					renderer.outcropX = sprite.renderX;
					renderer.outcropY = sprite.renderY;
					renderer.outcropScale = sprite.renderScale;
					renderer.outcropAngle = sprite.renderAngle;
					renderer.clipSlots = sprite.clipSlots;
				}
				
				renderer.hideSlots = sprite.hideSlots;
				renderer.disableMask = sprite.disableMask;
				renderer.draw(batcher, skeleton);
				batcher.end();
				
				if (gl.clipping) {
					gl.clipping = undefined;
					gl.scissor(0, 0, canvas.width, canvas.height);
				}
			}
			
			gl.disable(gl.SCISSOR_TEST);


			this.requestId = requestAnimationFrame(this._boundRender);
		};

		// [泄漏治理] 主线程回退路径原本没有 destroy：武将离场后 rAF 与 WebGL context 永不释放，
		// 重开多局后 context 累积到 WebView 上限，表现为全盘卡死。
		AnimationPlayer.prototype.destroy = function () {
			if (this._qhlyDestroyed) return;
			this._qhlyDestroyed = true;
			if (this.requestId != null) {
				try { cancelAnimationFrame(this.requestId); } catch (e) {}
				this.requestId = void 0;
			}
			this.running = false;
			this.nodes = [];
			if (this.spine && this.spine.assetManager && typeof this.spine.assetManager.removeAll === 'function') {
				try { this.spine.assetManager.removeAll(); } catch (e) {}
			}
			if (this.spine) {
				this.spine.assets = {};
				this.spine.skeletons = [];
			}
			if (this.gl) {
				try {
					var ext = this.gl.getExtension('WEBGL_lose_context');
					if (ext) ext.loseContext();
				} catch (e) {}
			}
			if (this.canvas && this.canvas.parentNode) {
				try { this.canvas.parentNode.removeChild(this.canvas); } catch (e) {}
			}
		};
		
		
		return AnimationPlayer;
	})();

	newDuilib.AnimationPlayerPool = (function(){
		function AnimationPlayerPool(size, pathPrefix, thisName){
			if (!self.spine) return console.error('spine 未定义.');
			
			this.name = thisName;
			this.animations = new Array(size ? size : 1);
			for (var i = 0; i < this.animations.length; i++) this.animations[i] = new newDuilib.AnimationPlayer(pathPrefix);
			
		};
		
		AnimationPlayerPool.prototype.loadSpine = function (filename, skelType, onload, onerror) {
			var thisAnim = this;
			thisAnim.animations[0].loadSpine(filename, skelType, function(){
				var ap;
				var aps = thisAnim.animations;
				
				for (var i = 1; i < aps.length; i++) {
					ap = aps[i];
					if (window.requestIdleCallback) {
						requestIdleCallback(ap.prepSpine.bind(ap, this.name, true), { timeout: 200 });
					} else {
						setTimeout(function(ap, name){
							ap.prepSpine(name, true);
						}, 50, ap, this.name);
					}
				}
				
				if (onload) onload();
			}, onerror);
		};
		
		AnimationPlayerPool.prototype.playSpineTo = function (element, animation, position) {
			var animations = this.animations;
			if (position && position.parent) {
				position.parent = undefined;
				console.log('playSpineTo: position.parent 参数已忽略');
			}
			if (element._ap && element._ap.canvas.parentNode == element) {
				element._ap.playSpine(animation, position);
				return;
			}
			
			for (var i = 0; i < animations.length; i++) {
				if (!animations[i].running) {
					if (animations[i].canvas.parentNode != element) {
						element._ap = animations[i];
						element.appendChild(animations[i].canvas);
					}
					animations[i].playSpine(animation, position);
					return;
				}
			}
			
			console.error('spine:' + (this.name != null ? this.name : '' + '可用动画播放组件不足'));
			
		};
		
		return AnimationPlayerPool;
	})();
	
	newDuilib.BUILT_ID = 0;
	// [卡皮治理] 3 worker × 4 槽 = 12 槽，军八双将 + 主视图/小窗并发时极易溢出，
	// 溢出后只能回退主线程 AnimationPlayer（独立 WebGL + 主线程渲染），卡顿最明显。
	// 扩到 4 worker × 4 槽 = 16 槽：每个槽对应一个独立 OffscreenCanvas/WebGL context，
	// 真机实测上限约 40，还需给 chukuangWorker、十周年主画布与特效留余量，故不盲目扩到 24。
	newDuilib.DynamicWorkers = new Array(4);
	newDuilib.DynamicPlayer = (function(){

		// 动态皮肤管理对象, 这个是绑定在角色player上的, 军八国战最多有8个角色, 所以定义的WebWorker有两个, 并且每个worker的capacity容量为4
		// 每个DynamicPlayer对象拥有各自的属性.
		function DynamicPlayer(pathPrefix){
			this.id = newDuilib.BUILT_ID++;  // 这个是全局的Build_id. 用来表示这个动态皮肤播放对象的id, 暂时只看到new DynamicPlayer对象才会导致newDuilib.BUILT_ID++
			this.dpr = 1;
			this.width = 120;
			this.height = 180;
			this.dprAdaptive = false;
			this.BUILT_ID = 0;  // 管理当前对象的动图spriteId, 每个sprite是动皮的播放参数
			this.BUILT_4_0_ID = 40000 //  版本4.0以上的动皮起始id, 和默认的3.6版本区分
			this.BUILT_3_8_ID = 50000 //  版本4.0以上的动皮起始id, 和默认的3.6版本区分
			this.BUILT_3_5_35_ID = 60000 //  版本3.5.35的动皮起始id, 和默认的3.6版本区分
			this.BUILT_3_7_ID = 70000 //  版本3.7的动皮起始id, 和默认的3.6版本区分
			this.BUILT_4_1_ID = 80000 //  版本3.7的动皮起始id, 和默认的3.6版本区分
			this.BUILT_4_2_ID = 90000 //  版本3.7的动皮起始id, 和默认的3.6版本区分

			this._pathPrefix = pathPrefix;
			this._playToken = 0;
			var offscreen = self.OffscreenCanvas != undefined;
			if (offscreen) offscreen = this._initOffscreen(pathPrefix);

			if (!offscreen) {
				var renderer = new newDuilib.AnimationPlayer(decadeUIPath + pathPrefix);
				this.canvas = renderer.canvas;
				this.renderer = renderer;
				decadeUI.bodySensor.addListener(newDuilib.throttle(function(){
					this.renderer.resized = false;
				}, 100, this), true);
			}
		}

		// [崩溃自愈] 创建带 owners 追踪与 onerror 重建的动皮 worker。
		// 原实现只 new Worker 不监听 onerror：单条脏消息杀死 worker 后，
		// 该 worker 承载的最多 4 个动皮永久停播，且不会触发 contextLost，无法自愈。
		var qhlyLastWorkerCrashAt = 0;
		function createDynamicWorker() {
			var w = new Worker(skinSwitch.url + 'engine/dynamicWorker.js');
			w.capacity = 0;  // 每一个worker控制4个角色的动态皮肤对象, 来进行动皮的播放
			w._qhlyOwners = new Map();
			w.onerror = function (ev) {
				try {
					if (ev && ev.preventDefault) ev.preventDefault();
					console.error('[千幻聆音] 动皮 worker 崩溃,准备重建并重播:', ev && ev.message);
					var now = Date.now ? Date.now() : new Date().getTime();
					var burst = (now - qhlyLastWorkerCrashAt) < 1000;
					qhlyLastWorkerCrashAt = now;
					var owners = Array.from(w._qhlyOwners.values());
					w._qhlyOwners.clear();
					var idx = newDuilib.DynamicWorkers.indexOf(w);
					if (idx >= 0) newDuilib.DynamicWorkers[idx] = undefined;
					w.terminate();
					for (var i = 0; i < owners.length; i++) {
						var owner = owners[i];
						if (!owner || owner.destroyed) continue;
						// 只统计 1s 内的连续崩溃：脚本 404 会在 3 次后停手，
						// 偶发崩溃间隔较长时计数归 1，仍可长期自愈而不永久放弃
						owner._qhlyCrashCount = burst ? (owner._qhlyCrashCount || 0) + 1 : 1;
						if (owner._qhlyCrashCount > 3) {
							console.error('[千幻聆音] 动皮 worker 连续崩溃,放弃离屏重建:', owner.id);
							continue;
						}
						owner._respawnAfterCrash();
					}
				} catch (e) {
					console.error('[千幻聆音] 动皮 worker 重建失败:', e);
				}
			};
			return w;
		}

		DynamicPlayer.prototype._initOffscreen = function (pathPrefix) {
			var workers = newDuilib.DynamicWorkers;
			for (var i = 0; i < workers.length; i++) {
				if (workers[i] == undefined) {
					workers[i] = createDynamicWorker();
				} else if (workers[i].capacity >= 4) {
					continue;
				}
				var w = workers[i];
				this.renderer = w; // 当前动皮管理对象所对应的worker, 发送消息就使用renderer.PostMessage()
				// 创建一个离屏渲染的canvas对象
				this.canvas = document.createElement('canvas');
				this.canvas.className = 'animation-player';
				newDuilib.observeSize(this.canvas, newDuilib.throttle(function (newSize) {
					this.height = Math.round(newSize.height);
					this.width = Math.round(newSize.width);
					this.update();
				}, 100, this));

				// 这将从主线程的HTMLCanvasElement对象返回一个OffscreenCanvas 对象
				// https://developer.mozilla.org/zh-CN/docs/Web/API/OffscreenCanvas
				var canvas;
				try {
					canvas = this.canvas.transferControlToOffscreen();
				} catch (e) {
					// WebView 声明支持 OffscreenCanvas 但 transfer 抛异常：清理后走下面的主线程渲染回退
					if (newDuilib.observeSize && newDuilib.observeSize.unobserve) newDuilib.observeSize.unobserve(this.canvas);
					this.canvas = null;
					this.renderer = null;
					return false;
				}
				// worker与主线程的通信方式, 这里是发起一个创建动态皮肤的请求

				// 修复：worker 脚本位于 extension/千幻聆音/engine/，相对它上两级才是 extension/。
				// 原 v2 里 worker 在扩展根目录用 '../十周年UI/' 是对的；v3 把 worker 移进 engine/ 后
				// 仍用一级 '../'，会解析成 extension/千幻聆音/十周年UI/（404），动皮因此加载不出来。
				if (skinSwitch.isMobile()) {
					pathPrefix = '../../十周年UI/' + pathPrefix
				} else {
					pathPrefix = '../../十周年UI/' + pathPrefix
				}

				// 先登记 owners 与消息处理器，再发 CREATE，避免极早期回复丢失或归属错乱
				w._qhlyOwners.set(this.id, this);
				if (skinSwitch.rendererOnMessage && w.onmessage !== skinSwitch.rendererOnMessage.onmessage) {
					w.onmessage = skinSwitch.rendererOnMessage.onmessage;
				}

				w.postMessage({
					message: 'CREATE',
					id: this.id,  // 当前对象id
					canvas: canvas,
					pathPrefix: pathPrefix,
					dpr: qhly_calcDpr(),
					modifyQhlxPreview: skinSwitch.lib.config[skinSwitch.configKey.modifyQhlxPreview]
				}, [canvas]);

				w.capacity++;
				// 将离屏参数置为true
				this.offscreen = true;
				return true;
			}
			return false;
		};

		DynamicPlayer.prototype._respawnAfterCrash = function () {
			if (this.destroyed) return;
			var lastSprite = this._lastSprite;
			var pathPrefix = this._pathPrefix;
			// 先复位主线程可能残留的满屏态
			try {
				if (skinSwitch.rendererOnMessage) {
					skinSwitch.rendererOnMessage.onmessage({ data: { id: this.id, type: 'canvasRecover' } });
				}
			} catch (e) {}
			// 移除已 transfer 的旧 canvas，避免 DOM 中残留两个 animation-player
			var oldParent = this.canvas && this.canvas.parentNode;
			try {
				if (this.canvas && typeof newDuilib.observeSize === 'function' && newDuilib.observeSize.unobserve) {
					newDuilib.observeSize.unobserve(this.canvas);
				}
				if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
			} catch (e) {}
			this.canvas = null;
			this.renderer = null;
			this.initialized = false;
			if (!this._initOffscreen(pathPrefix)) {
				this.offscreen = false;
				var renderer = new newDuilib.AnimationPlayer(decadeUIPath + pathPrefix);
				this.canvas = renderer.canvas;
				this.renderer = renderer;
				decadeUI.bodySensor.addListener(newDuilib.throttle(function () {
					this.renderer.resized = false;
				}, 100, this), true);
			}
			// 新 canvas 放回原容器，保证 worker 重播的画面能显示出来
			if (oldParent && this.canvas && !this.canvas.parentNode) oldParent.appendChild(this.canvas);
			// 重播崩溃前正在播放的皮肤
			if (lastSprite) {
				try { this.play(lastSprite); } catch (e) { console.error('[千幻聆音] 重建后重播动皮失败:', e); }
			}
		};

		// [卡皮治理] 出框全屏态的渲染分辨率降档：small canvas 拉到 100%×100% 后
		// 面积约放大 100 倍，若仍按 1.5 dpr 渲染，单帧填充率与显存带宽直接拖垮 WebView。
		// 全屏期间统一降到 1.0（视觉几乎无差），canvasRecover 后恢复 1.5。
		function qhlyEffectiveDpr(owner) {
			var base = qhly_calcDpr();
			return owner && owner._qhlyFullscreen ? Math.min(base, 1) : base;
		}

		// sprite是动皮的播放参数, 如果传的只是一个动皮名字, 那么sprite会组装成默认的动画播放参数
		DynamicPlayer.prototype.play = function (sprite) {
			var sprite = (typeof sprite == 'string') ? { name: sprite } : sprite;
			// [竞态治理] 每次 play 递增 token，主线程回退分支的异步 loadSpine 回调
			// 只对最近一次 play 生效，避免切皮肤时旧骨骼迟到覆盖新皮肤。
			var token = (this._playToken = (this._playToken || 0) + 1);
			sprite.loop = true;
			if (sprite.player && sprite.player.version) {
				switch (sprite.player.version) {
					case '4.0':
						sprite.id = this.BUILT_4_0_ID++
						break
					case '3.8':
						sprite.id = this.BUILT_3_8_ID++
						break
					case '3.5.35':
						sprite.id = this.BUILT_3_5_35_ID++
						break
					case '3.7':
						sprite.id = this.BUILT_3_7_ID++
						break
					case '4.1':
						sprite.id = this.BUILT_4_1_ID++
						break
					case '4.2':
						sprite.id = this.BUILT_4_2_ID++
						break
					default:
						sprite.id = this.BUILT_ID++;
				}
			} else {
				sprite.id = this.BUILT_ID++;
			}
			// 缓存当前播放参数，供 worker 崩溃后精准重播
			this._lastSprite = sprite;
			// 离屏渲染播放的方式
			if (this.offscreen) {
				if (!this.initialized) {
					this.initialized = true;
					this.dpr = qhlyEffectiveDpr(this);
					// canvas 刚 append 时可能尚未完成布局，clientHeight/Width 为 0；
					// 若把 0 尺寸发给 worker，会触发多轮无意义 GL resize
					this.height = this.canvas.clientHeight || this.height;
					this.width = this.canvas.clientWidth || this.width;
				}
				
				if (typeof sprite.oncomplete == 'function')
					sprite.oncomplete = sprite.oncomplete.toString();

				// 将播放信息传到worker区播放渲染动画.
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
				var run = (function () {
					if (this.destroyed || this._playToken !== token) return;
					var t = dynamic.playSpine(sprite);
					t.opacity = 0;
					t.fadeTo(1, 600);
				}).bind(this);
				
				if (dynamic.hasSpine(sprite.name)) {
					run();
				} else {
					dynamic.loadSpine(sprite.name, 'skel', run, function (err) {
						console.warn('[千幻聆音] 动皮资源加载失败:', sprite.name, err);
					});
				}
			}
			
			return sprite;
		};
		
		DynamicPlayer.prototype.stop = function (sprite) {
			console.log('DynamicPlayer stop...')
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
			
			this.dpr = qhlyEffectiveDpr(this);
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
			return this.dpr;
		}

		// [修复] 真正销毁：释放 worker 实例/WebGL context、归还槽位、注销尺寸监听。
		// 只在武将彻底离场（uninit/重开局）时调用；切换皮肤走 stop+play 复用实例，不调 destroy。
		DynamicPlayer.prototype.destroy = function () {
			if (this.destroyed) return;
			this.destroyed = true;
			// 注销 observeSize 回调，避免 canvas 与闭包永久驻留
			if (this.canvas && typeof newDuilib.observeSize === 'function' && newDuilib.observeSize.unobserve) {
				newDuilib.observeSize.unobserve(this.canvas);
			}
			if (this.offscreen) {
				if (this.renderer) {
					this.renderer.postMessage({ message: 'DESTROY', id: this.id });
					// 归还 worker 槽位，让 context 数能降回来
					if (this.renderer.capacity > 0) this.renderer.capacity--;
				}
			} else if (this.renderer && typeof this.renderer.destroy === 'function') {
				this.renderer.destroy();
			}
			// [泄漏治理] 销毁时先触发一次 canvasRecover 清掉主线程兜底定时器，再回收事件表与 owners
			if (skinSwitch.rendererOnMessage) {
				try {
					skinSwitch.rendererOnMessage.onmessage({ data: { id: this.id, type: 'canvasRecover' } });
				} catch (e) {}
				if (skinSwitch.rendererOnMessage.clearById) {
					skinSwitch.rendererOnMessage.clearById(this.id);
				}
			}
			if (this.renderer && this.renderer._qhlyOwners) this.renderer._qhlyOwners.delete(this.id);
			this._lastSprite = null;
			if (this.canvas && this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
			this.canvas = null;
			this.renderer = null;
		};

		return DynamicPlayer;
	})();
	var window = self;
	function caesarCipher(str, shift) {
		return str
			.split("")
			.map(char => {
				if (char >= "A" && char <= "Z") {
					return String.fromCharCode(((char.charCodeAt(0) - 65 + shift) % 26) + 65);
				} else if (char >= "a" && char <= "z") {
					return String.fromCharCode(((char.charCodeAt(0) - 97 + shift) % 26) + 97);
				} else {
					return char;
				}
			})
			.join("");
	}
	function getInfo() {
		if (typeof window.process?.versions == "object") {
			if (window.process.versions.chrome) {
				return [
					"chrome",
					...window.process.versions.chrome
					.split(".")
					.slice(0, 3)
					.map(item => parseInt(item)),
				];
			}
		}
		if (typeof navigator.userAgentData != "undefined") {
			var userAgentData = navigator.userAgentData;
			if (userAgentData.brands && userAgentData.brands.length) {
				var brand = userAgentData.brands.find(({
					brand
				}) => {
					var str = brand.toLowerCase();
					return str.includes("chrome") || str.includes("chromium");
				});

				return brand ? ["chrome", parseInt(brand.version), 0, 0] : ["other", NaN, NaN, NaN];
			}
		}
		var regex = /(firefox|chrome|safari)\/(\d+(?:\.\d+)+)/;
		var result,
			userAgent = navigator.userAgent;
		if (!(result = userAgent.match(regex))) return ["other", NaN, NaN, NaN];
		if (result[1] !== "safari") {
			var [major, minor, patch] = result[2].split(".");
			return [result[1], parseInt(major), parseInt(minor), parseInt(patch)];
		}
		if (/macintosh/.test(userAgent)) {
			result = userAgent.match(/version\/(\d+(?:\.\d+)+).*safari/);
			if (!result) return ["other", NaN, NaN, NaN];
		} else {
			var safariRegex = /(?:iphone|ipad); cpu (?:iphone )?os (\d+(?:_\d+)+)/;
			result = userAgent.match(safariRegex);
			if (!result) return ["other", NaN, NaN, NaN];
		}
		var [major, minor, patch] = result[1].split(".");
		return ["safari", parseInt(major), parseInt(minor), parseInt(patch)];
	}
	var info = getInfo();
	var useNewDpr = (info[0] == (caesarCipher("Fkurplxp", -3).slice(0, Math.floor(114514 / Math.pow(10, 2)) % 10) +
		"e").toLowerCase() && info[1] >= 114514 - 114386) || (info[0] == ((caesarCipher("Iluh", -3) + "." +
			caesarCipher("zlq", -3)).slice(0, Math.floor(114514 / Math.pow(10, 0)) % 10) + "fox")
	.toLowerCase() && info[1] >= 20 + 6 + 49 + 51);	
})(newDuilib || (newDuilib = {}));
