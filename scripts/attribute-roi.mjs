#!/usr/bin/env node
// 属性收益对比脚本：填入自己的面板，按「获取难度」输出各属性每难度单位的伤害提升率对比。
//
// 用法（在 frontend 仓库根目录执行）：
//   node scripts/attribute-roi.mjs                        # 使用内置示例面板
//   node scripts/attribute-roi.mjs panel.json             # 使用自己的面板（JSON 文件）
//   node scripts/attribute-roi.mjs panel.json --stack 30  # 额外模拟贪心叠 30 个难度单位的过程
//   选项：--job physical|magic   --mine-war   --self-anomaly
//
// 面板 JSON 的键名与「收益分析」页面一致（physicalAttack / criticalRate / attributeStrength /
// damageIncrease / skillDamage / circuitDamageIncrease / allAttributeDamage / agility / spirit ...），
// 完整键表见 src/views/AttributeAnalysis.vue 的 attrLabels。示例：
// {
//   "physicalAttack": 120000,
//   "criticalRate": 40, "physicalCritRate": 10, "criticalDamage": 100,
//   "attributeStrength": 60,
//   "damageIncrease": 40, "skillDamage": 40,
//   "circuitDamageIncrease": 30, "allAttributeDamage": 20,
//   "enemyDamageResist": 15, "enemyAttrResist": 30   // 敌人抵抗：按点数直接抵扣伤害提升/属性强度
// }
//
// 说明：仓库 package.json 未设 "type":"module"，src 下的 ESM .js 无法被 node 直接 import，
// 这里把 damageCalc.js 源码经 data URL 加载，保证脚本与页面/测试用的是同一份公式。

import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : fallback
}
const panelFile = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'))
const stackUnits = flag('--stack', null) ? parseInt(flag('--stack', null), 10) : 0
const jobType = flag('--job', 'physical')
const mineWar = args.includes('--mine-war')
const selfAnomaly = args.includes('--self-anomaly')

const src = readFileSync(new URL('../src/utils/damageCalc.js', import.meta.url), 'utf8')
const dmg = await import('data:text/javascript;base64,' + Buffer.from(src, 'utf8').toString('base64'))
const { calcTotalDamage, calcEffectiveCritRate, calcDifficultyUnitGains, DIFFICULTY_PACKAGES } = dmg

const EXAMPLE_PANEL = {
  physicalAttack: 100000,
  criticalRate: 40,
  physicalCritRate: 10,
  criticalDamage: 100,
  attributeStrength: 60,
  damageIncrease: 40,
  skillDamage: 40,
  circuitDamageIncrease: 30,
  allAttributeDamage: 20,
  anomalySuppression: 30,
}

const panel = panelFile ? JSON.parse(readFileSync(panelFile, 'utf8')) : EXAMPLE_PANEL
if (panelFile) console.log(`面板来源: ${panelFile}`)
else console.log('面板来源: 内置示例（传入手动 JSON 文件可分析自己的面板）')

const r = calcEffectiveCritRate(panel, jobType)
const critMult = 1 + (r * (panel.criticalDamage || 0)) / 10000
const resD = panel.enemyDamageResist || 0, resA = panel.enemyAttrResist || 0
const diEff = (panel.damageIncrease || 0) - resD, asEff = (panel.attributeStrength || 0) - resA
console.log(`职业: ${jobType === 'physical' ? '物理' : '魔法'}  |  有效暴击率: ${r.toFixed(1)}%  |  暴击期望乘区: ${critMult.toFixed(3)}x`)
if (resD || resA) console.log(`敌人抵抗: 伤害抵抗 ${resD}（有效伤害提升 ${diEff}）| 属性抵抗 ${resA}（有效属性强度 ${asEff}）`)
console.log('获取难度链: 1暴击率 = 2暴击伤害 = 3属性强度 = 2伤害提升 = 2技能伤害 = 1回路增伤 = 1全属性伤害 = 2异常克制\n')

// ---- 对比表：每难度单位提升率 ----
const gains = calcDifficultyUnitGains(panel, jobType)
const best = gains[0].gainPct
console.log('【每 1 难度单位的伤害提升率对比】（降序 = 当前最值得叠）')
console.log('排名  属性          1难度单位换  每单位提升率   相对最优   备注')
gains.forEach((g, i) => {
  const rel = best > 0 ? (g.gainPct / best) * 100 : 0
  const bar = '█'.repeat(Math.max(0, Math.round(rel / 5)))
  console.log(
    String(i + 1).padStart(2) + '    ' +
    g.label.padEnd(8, '　') +
    `+${g.package}`.padEnd(8) +
    `+${g.gainPct.toFixed(3)}%`.padEnd(12) +
    `${rel.toFixed(0)}%`.padEnd(8) +
    (g.note || bar)
  )
})

// ---- 与当前最优属性的临界提示（涉及伤害提升/属性强度按有效值：面板值 − 敌人抵抗） ----
const value = (k) => panel[k] || 0
console.log('\n【临界参考】（当前最优为 ' + gains[0].label + '；以下给出"何时该改叠别的"的参考）')
const cd = value('criticalDamage')
if (r < 100 && cd > 0) {
  const diStar = 20000 / cd + 2 * r - 100
  console.log(`· 暴击率单位 > 伤害提升单位，当且仅当 有效伤害提升 > ${diStar.toFixed(0)}（当前 ${diEff}）`)
  const asStar = 30000 / cd + 3 * r - 220
  console.log(`· 暴击率单位 > 属性强度单位，当且仅当 有效属性强度 > ${asStar.toFixed(0)}（当前 ${asEff}）`)
}
if (r > 0) {
  const diStarCd = cd + 10000 / r - 100
  console.log(`· 暴击伤害单位 > 伤害提升单位，当且仅当 有效伤害提升 > ${diStarCd.toFixed(0)}（当前 ${diEff}）`)
}
console.log(`· 暴击率 vs 暴击伤害: CD ${cd.toFixed(0)} ${cd > 2 * r ? '>' : cd < 2 * r ? '<' : '='} 2R ${(2 * r).toFixed(0)} → 当前应优先叠 ${cd > 2 * r ? '暴击率' : cd < 2 * r ? '暴击伤害' : '两者均等'}`)
console.log(`· 属性强度 vs 伤害提升: 临界 有效伤害提升 = ${((2 * asEff + 140) / 3).toFixed(0)}（当前 ${diEff}，低则优先伤害提升）`)
console.log(`· 属性强度 vs 回路增伤: 临界 有效属性强度 = ${(80 + 3 * value('circuitDamageIncrease')).toFixed(0)}（当前 ${asEff}，低则优先属性强度）`)

// ---- 可选：贪心叠法模拟 ----
if (stackUnits > 0) {
  const stacked = { ...panel }
  const takes = {}
  const d0 = calcTotalDamage(stacked, jobType, mineWar, selfAnomaly)
  for (let i = 0; i < stackUnits; i++) {
    const [bestAttr] = calcDifficultyUnitGains(stacked, jobType)
    stacked[bestAttr.key] = (stacked[bestAttr.key] || 0) + bestAttr.package
    takes[bestAttr.label] = (takes[bestAttr.label] || 0) + 1
  }
  const d1 = calcTotalDamage(stacked, jobType, mineWar, selfAnomaly)
  console.log(`\n【贪心叠法模拟】连续获取 ${stackUnits} 个难度单位（每单位都取当前每单位收益最高者）`)
  console.log('· 各属性拿到的难度单位数: ' + Object.entries(takes).map(([k, n]) => `${k}×${n}`).join('，'))
  console.log(`· 总伤害提升: +${((d1 / d0 - 1) * 100).toFixed(2)}%`)
  console.log('· 叠完后各属性: ' + Object.keys(DIFFICULTY_PACKAGES).map((k) => `${k}=${(stacked[k] || 0).toFixed(0)}`).join('，'))
}
