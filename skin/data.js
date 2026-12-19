/**
 * skin/data.js —— 皮肤数据层装配入口（打散后瘦身为编排层）
 *
 * 原 661 行的 20 个数据函数已按职责拆到 5 个模块：
 *   name.js      武将名归一（原 4 处 gz_ 重复收敛为唯一实现）
 *   current.js   当前皮肤状态（取皮肤名/文件/禁令）
 *   file.js      文件与文本工具
 *   package.js   皮肤包解析
 *   list.js      列表与缓存（含 B 修复：失败不缓存）
 *   info.js      皮肤信息
 * 所有 game./get. 挂载名与拆分前逐字一致，外部调用点零改动。
 */
import { registerCurrent } from './current.js';
import { registerFile } from './file.js';
import { registerPackage } from './package.js';
import { registerList } from './list.js';
import { registerInfo } from './info.js';

export function registerSkinData() {
  registerCurrent();
  registerFile();
  registerPackage();
  registerList();
  registerInfo();
}
