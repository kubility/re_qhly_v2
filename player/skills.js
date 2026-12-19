/**
 * player/skills.js —— 技能日志换肤包装（从 content.js arenaReady 回调抽出）。
 * 函数体逐字保留；try/catch/finally 修复随迁：换肤抛错不影响原生技能日志。
 * @param {object} lib
 * @param {object} game
 */
export function registerSkills(lib, game) {
      const oldLogSkill = lib.element.player.logSkill;
      lib.element.player.logSkill = function (name, targets, nature, logv) {
        try {
          game.qhly_changeSkillSkin(this, name);
        } catch (e) {
          // 换肤异常不影响原生的技能日志播报
        } finally {
          oldLogSkill.apply(this, arguments);
        }
      }
}
