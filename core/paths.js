/**
 * core/paths.js —— 资源路径唯一来源
 *
 * 重构说明：原扩展把 `../../../千幻聆音/assets/...`、`extension/千幻聆音/...`
 * 等路径散落在 16 处。这里集中提供路径拼装，业务模块不再自己拼字符串。
 *
 * 重要：运行时扩展物理目录名固定为「千幻聆音」（部署时放回 extension/千幻聆音/）。
 * v3 只是工作目录名，不进入任何运行时路径，故本文件所有路径字面量与 v2 完全一致。
 */
// 运行时扩展名（固定，不要改成 v3）
export const EXT_NAME = '千幻聆音';

// assets 子资源（原 extension.js 里写死的 ../../../千幻聆音/assets/xxx）
export function assets(name) {
  return '../../../' + EXT_NAME + '/assets/' + name;
}

// 相对 spine 库路径（worker 内 importScripts 用）
export function spine(name) {
  return './spine-lib/' + name;
}

// 扩展内任意子路径（原散落的 ../../../千幻聆音/xxx 硬编码统一走这里）
// 注意：值与 v2 逐字一致——运行时扩展物理目录名固定为「千幻聆音」。
export function extPath(rel) {
  return '../../../' + EXT_NAME + '/' + rel;
}

// 换肤特效资源路径（huanfuEff.name / playEffect.name）
export function effectsPath(name) {
  return extPath('effects/' + name);
}

// 供 window.qhlyUI.assets 使用的一组路径，值与 v2 逐字一致
export function qhlyUIAssets() {
  return {
    huanpifu: { name: assets('huanpifu') },
    pinzhi: { name: assets('SF_pifu_pinzhiUI') },
    huanfu: { name: assets('huanfu') },
  };
}
