//game.import( name:"千幻聆音"
//提示：本扩展源代码基于GPL协议向无名杀社区开放，欢迎大家借鉴和参考代码。
/**
 * 千幻聆音 —— 入口装配层（重构后瘦身为 ~90 行）
 * 职责：创建皮切核心 / 装配十周年适配层 / 合并配置 / 串接 precontent·content / 声明包信息。
 * 业务实现按职责迁入 core/ skin/ view/ player/ piqie/ engine/ 等模块。
 * 运行时扩展物理目录名固定为「千幻聆音」；v3 只是工作目录，不进入运行时路径。
 */
import { lib, get, _status, ui, game, ai } from "./extension/noname.js";
import { CONFIG } from "./config.js";
import { CONTENT } from "./content.js";
import { PRECONTENT } from "./precontent.js";
import { createSkinSwitchCore } from "./piqie/core/skin-switch-core.js";
import { piqiePrecontent, piqieContent } from "./piqie/piqie-bootstrap.js";
import { createExtensionConfig as createPiqieConfig } from "./piqie/config/extension-config.js";
import { installDecadeInitAdapter } from "./core/adapter.js";
import { qhlyUIAssets } from "./core/paths.js";

// 皮切核心必须在千幻逻辑执行前就绪（content.js 依赖 window.skinSwitch）
if (!window.skinSwitch) window.skinSwitch = createSkinSwitchCore(lib, game, ui, get);

// 十周年 $init 补丁（原顶部 98 行，现由 core/adapter.js 提供）
installDecadeInitAdapter();

// qhlyUI 资源路径（原写死的 ../../../千幻聆音/assets/...，现由 core/paths.js 提供）
if (!window.qhlyUI) window.qhlyUI = {};
window.qhlyUI.assets = qhlyUIAssets();

let mainPackageFunc = async function () {
  const extensionInfo = await lib.init.promises.json(`${lib.assetURL}extension/千幻聆音/info.json`);

  // 合并配置：千幻原有配置 + 皮切内置配置（configKey 已统一前缀，零冲突）
  const mergedConfig = Object.assign(
    {},
    CONFIG,
    {
      "qhly_piqie_divider": {
        "name": "<font size='5' color='blue'>皮肤切换设置（内置，默认启用）</font>",
        "clear": true,
      },
    },
    createPiqieConfig(lib, game, window.skinSwitch)
  );

  // precontent：先装配皮切方法，再跑千幻 PRECONTENT
  const mergedPrecontent = function (config) {
    try {
      piqiePrecontent(lib, game, ui, get, ai, _status, window.skinSwitch);
    } catch (e) {
      console.error('[千幻聆音v3] 皮肤切换 precontent 初始化失败：', e);
    }
    return PRECONTENT.call(this, config);
  };

  // content：先做皮切 dynamicInit/l2dInit，再跑千幻 CONTENT
  const mergedContent = function (config, pack) {
    try {
      piqieContent(lib, game, ui, get, ai, _status, window.skinSwitch);
    } catch (e) {
      console.error('[千幻聆音v3] 皮肤切换 content 初始化失败：', e);
    }
    return CONTENT.call(this, config, pack);
  };

  let mainPackage = {
    name: "千幻聆音",
    content: mergedContent,
    precontent: mergedPrecontent,
    config: mergedConfig,
    help: {},
    package: {
      character: {
        character: {},
        translate: {},
      },
      card: {
        card: {},
        translate: {},
        list: [],
      },
      skill: {
        skill: {},
        translate: {},
      },
      intro:
        "版本号：" +
        extensionInfo.version +
        "<br>内置皮肤切换，兼容多版本 Spine；对局内实时换肤换音。",
      author: "搬山",
      diskURL: "",
      forumURL: "",
      version: extensionInfo.version,
    },
    files: { character: [], card: [], skill: [] },
  };
  // @ts-ignore
  window.qhly_extension_package = mainPackage;
  return mainPackage;
};

export let type = "extension";
export default mainPackageFunc;
