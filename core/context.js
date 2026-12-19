/**
 * core/context.js —— 全局上下文唯一出口
 *
 * 重构说明：原来每个文件各自 `import {lib,game,...} from './noname.js'` 或
 * `window.xxx`，职责不清。这里统一收口，业务模块只从本文件取上下文。
 * 注意：运行时扩展名固定为「千幻聆音」，路径 ../../../ 层级与 extension/noname.js 相同。
 */
export { lib, game, ui, get, ai, _status } from '../extension/noname.js';
