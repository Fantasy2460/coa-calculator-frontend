// src/utils/damageCalc.js

// 各属性的本底值（分母）。
// 注意：暴击不走本底乘区——暴击率直接累加进有效暴击率（calcEffectiveCritRate），
// 暴击伤害只通过暴击期望乘区生效（calcCritExpectedBoostRate），因此这里没有它们的本底。
export const BASE_VALUES = {
  attributeEnhance: 220,
  attributeStrength: 220,
  skillDamage: 100,
  damageIncrease: 100,
  emblemDamageIncrease: 100,
  guildDamageIncrease: 100,
  circuitDamageIncrease: 100,
  petDamageIncrease: 100,
  costumeDamageIncrease: 100,
  additionalDamage: 100,
  allAttributeDamage: 100,
  // 克制乘区按「独立乘区 (100+异常克制)/100」参与难度收益分析（即 Boss 克制为 0 的口径；
  // 游戏内 Boss 克制与异常克制同乘区相加，矿战非自异常时不生效，见 calcTotalDamage 克制乘区）
  anomalySuppression: 100,
  cooldownReduction: 100,
}

// 获取难度换算表：1 个「难度单位」（以获取 1 点暴击率的成本为 1）可换到的属性点数。
// 即：1 暴击率 = 2 暴击伤害 = 3 属性强度 = 2 伤害提升 = 2 技能伤害 = 1 回路增伤 = 1 全属性伤害 = 2 异常克制。
export const DIFFICULTY_PACKAGES = {
  criticalRate: 1,
  criticalDamage: 2,
  attributeStrength: 3,
  damageIncrease: 2,
  skillDamage: 2,
  circuitDamageIncrease: 1,
  allAttributeDamage: 1,
  anomalySuppression: 2,
}

export const DIFFICULTY_ATTR_LABELS = {
  criticalRate: '暴击率',
  criticalDamage: '暴击伤害',
  attributeStrength: '属性强度',
  damageIncrease: '伤害提升',
  skillDamage: '技能伤害',
  circuitDamageIncrease: '回路增伤',
  allAttributeDamage: '全属性伤害',
  anomalySuppression: '异常克制',
}

// 计算当前面板下，各属性「每 1 个获取难度单位」的伤害提升%（闭式公式）。
// 结果与 rankAttributesByGain 以 step=难度包大小 的有限差分完全一致（乘区结构保证单步精确）。
// 暴击率/暴击伤害共享暴击期望乘区，需在其内部比较；其余属性之间相互独立（收益只取决于自身现值）。
export const calcDifficultyUnitGains = (attrs, jobType) => {
  const v = (key) => attrs[key] || 0
  const r = calcEffectiveCritRate(attrs, jobType)
  const cd = v('criticalDamage')
  const critMult = 1 + (r * cd) / 10000

  const results = Object.keys(DIFFICULTY_PACKAGES).map((key) => {
    const pkg = DIFFICULTY_PACKAGES[key]
    let gainPct
    let note = ''
    if (key === 'criticalRate') {
      // +1 点暴击率：期望乘区增量 = 有效暴击率增量 × CD / 10000；封顶后增量为 0
      const effStep = Math.min(100, r + 1) - r
      gainPct = ((effStep * cd) / 10000 / critMult) * 100
      if (r >= 100) note = '已封顶'
    } else if (key === 'criticalDamage') {
      // +2 点暴击伤害（1 难度单位）：期望乘区增量 = 2R / 10000
      gainPct = ((2 * r) / 10000 / critMult) * 100
      if (r <= 0) note = '暴击率为 0，无收益'
    } else {
      // 加算乘区：+pkg 点 → pkg / (本底 + 有效现值)。
      // 敌人抵抗直接抵扣对应属性：伤害提升 − 敌人伤害抵抗、属性强度 − 敌人属性抵抗（允许负值）。
      const base = BASE_VALUES[key]
      const resist = key === 'damageIncrease' ? v('enemyDamageResist') : key === 'attributeStrength' ? v('enemyAttrResist') : 0
      gainPct = (pkg / (base + v(key) - resist)) * 100
    }
    return { key, label: DIFFICULTY_ATTR_LABELS[key], package: pkg, gainPct, note }
  })
  results.sort((a, b) => b.gainPct - a.gainPct)
  return results
}

// 计算有效攻击值（破防模块）
export const calcEffectiveAttack = (attack, armorBreakAttack, divineArmorBreak, divineArmorBreakBonus, penetration, enemyDefense, enemyReduction) => {
  const actualDefense = enemyDefense * (100 - penetration) / 100
  const defenseReductionRate = (actualDefense / (actualDefense + 4000)) * 100
  const actualDivineArmorBreak = divineArmorBreak * (100 + divineArmorBreakBonus) / 100
  const totalArmorBreakAttack = armorBreakAttack + actualDivineArmorBreak
  return (attack * (100 - defenseReductionRate) / 100 + totalArmorBreakAttack) * (100 - enemyReduction) / 100
}

// 计算单属性提升率
export const calcAttrBoostRate = (base, oldValue, diff) => {
  if (diff === 0) return 1
  return (base + oldValue + diff) / (base + oldValue)
}

// 计算有效暴击率（统一口径）：物理 = 基础暴击率 + 物理暴击率 + 敏捷/200；魔法 = 基础暴击率 + 魔法暴击率 + 精神/200；封顶 100。
// 字段缺失按 0 处理（部分页面板没有物暴/魔暴/敏捷字段）。
export const calcEffectiveCritRate = (attrs, jobType) => {
  const v = (key) => attrs[key] || 0
  const specialCrit = jobType === 'physical'
    ? v('physicalCritRate') + v('agility') / 200
    : v('magicCritRate') + v('spirit') / 200
  return Math.min(100, v('criticalRate') + specialCrit)
}

// 计算暴击期望乘区：[R×(100+CD) + (100−R)×100] / 10000
const critExpected = (attrs, jobType) => {
  const r = calcEffectiveCritRate(attrs, jobType)
  const cd = attrs.criticalDamage || 0
  return (r * (100 + cd) + (100 - r) * 100) / 10000
}

// 暴击期望乘区前后比（暴击率/暴击伤害的变化必须合并进同一乘区计算）
export const calcCritExpectedBoostRate = (beforeAttrs, afterAttrs, jobType) =>
  critExpected(afterAttrs, jobType) / critExpected(beforeAttrs, jobType)

/**
 * 计算给定全套属性下的总伤害数值
 * @param {Object} attrs - 全部属性值（含 enemyDefense, enemyReduction）
 * @param {string} jobType - 'physical' | 'magic'
 * @param {boolean} mineWarMode - 是否矿战模式
 * @param {boolean} selfAnomalyMode - 是否自异常（仅矿战模式生效）
 * @returns {number} 总伤害数值
 */
export const calcTotalDamage = (attrs, jobType, mineWarMode, selfAnomalyMode) => {
  const B = BASE_VALUES
  const v = (key) => attrs[key] || 0

  // 1. 攻击力
  const attack = jobType === 'physical' ? v('physicalAttack') : v('magicAttack')

  // 2. 属性强化/属性强度乘区（敌人属性抵抗按点数直接抵扣属性强度，允许打到负值）
  const attrEnhanceMult = (B.attributeEnhance + v('attributeEnhance')) / B.attributeEnhance
  const attrStrengthMult = (B.attributeStrength + v('attributeStrength') - v('enemyAttrResist')) / B.attributeStrength

  // 3. 暴击期望乘区
  const critRate = calcEffectiveCritRate(attrs, jobType)
  const critDamage = v('criticalDamage')
  const critExpectedMult = (critRate * (100 + critDamage) + (100 - critRate) * 100) / 10000

  // 4. 技能伤害乘区
  const skillDmgMult = (B.skillDamage + v('skillDamage')) / B.skillDamage

  // 5. 伤害提升乘区（敌人伤害抵抗按点数直接抵扣伤害提升，允许打到负值）
  const dmgIncreaseMult = (B.damageIncrease + v('damageIncrease') - v('enemyDamageResist')) / B.damageIncrease

  // 6. 各独立增伤乘区
  const emblemMult = (B.emblemDamageIncrease + v('emblemDamageIncrease')) / B.emblemDamageIncrease
  const guildMult = (B.guildDamageIncrease + v('guildDamageIncrease')) / B.guildDamageIncrease
  const circuitMult = (B.circuitDamageIncrease + v('circuitDamageIncrease')) / B.circuitDamageIncrease
  const petMult = (B.petDamageIncrease + v('petDamageIncrease')) / B.petDamageIncrease
  const costumeMult = (B.costumeDamageIncrease + v('costumeDamageIncrease')) / B.costumeDamageIncrease
  const additionalMult = (B.additionalDamage + v('additionalDamage')) / B.additionalDamage
  const allAttrMult = (B.allAttributeDamage + v('allAttributeDamage')) / B.allAttributeDamage

  // 7. 克制乘区
  let suppressionMult = 1
  if (mineWarMode) {
    if (selfAnomalyMode) {
      suppressionMult = (100 + v('anomalySuppression')) / 100
    }
  } else {
    suppressionMult = (100 + v('bossSuppression') + v('anomalySuppression')) / 100
  }

  // 8. 破防乘区（有效攻击力）
  const effectiveAttack = calcEffectiveAttack(
    attack,
    v('armorBreakAttack'),
    v('divineArmorBreak'),
    v('divineArmorBreakBonus'),
    v('penetration'),
    v('enemyDefense'),
    v('enemyReduction')
  )

  return effectiveAttack
    * attrEnhanceMult
    * attrStrengthMult
    * critExpectedMult
    * skillDmgMult
    * dmgIncreaseMult
    * emblemMult
    * guildMult
    * circuitMult
    * petMult
    * costumeMult
    * additionalMult
    * allAttrMult
    * suppressionMult
}

/**
 * 计算当前面板下，给某属性加一个步距后的伤害提升%（有限差分，单步精确）。
 * @param {Object} baseAttrs 当前面板属性
 * @param {string} key 属性键
 * @param {number} step 步距（=获取难度单位，需 > 0）
 * @param {string} jobType 'physical' | 'magic'
 * @param {boolean} mineWarMode
 * @param {boolean} selfAnomalyMode
 * @returns {{ gainPct: number, absGain: number, baseDmg: number, steppedDmg: number }}
 */
export const calcGainPct = (baseAttrs, key, step, jobType, mineWarMode, selfAnomalyMode) => {
  const baseDmg = calcTotalDamage(baseAttrs, jobType, mineWarMode, selfAnomalyMode)
  if (baseDmg === 0) {
    return { gainPct: 0, absGain: 0, baseDmg: 0, steppedDmg: 0 }
  }
  const steppedAttrs = { ...baseAttrs, [key]: (baseAttrs[key] || 0) + step }
  const steppedDmg = calcTotalDamage(steppedAttrs, jobType, mineWarMode, selfAnomalyMode)
  const absGain = steppedDmg - baseDmg
  return { gainPct: (absGain / baseDmg) * 100, absGain, baseDmg, steppedDmg }
}

/**
 * 批量计算各属性在当前面板下的每步伤害提升%，并按 gainPct 降序排列。
 * @param {Object} baseAttrs
 * @param {Array<{key:string,label:string,step:number}>} entries
 * @param {string} jobType
 * @param {boolean} mineWarMode
 * @param {boolean} selfAnomalyMode
 * @returns {Array<{key:string,label:string,step:number,gainPct:number,absGain:number,baseDmg:number}>} gainPct 降序
 */
export const rankAttributesByGain = (baseAttrs, entries, jobType, mineWarMode, selfAnomalyMode) => {
  const baseDmg = calcTotalDamage(baseAttrs, jobType, mineWarMode, selfAnomalyMode)
  if (baseDmg === 0) return []

  const results = entries
    .filter(e => e.step > 0)
    .map(e => {
      const steppedAttrs = { ...baseAttrs, [e.key]: (baseAttrs[e.key] || 0) + e.step }
      const steppedDmg = calcTotalDamage(steppedAttrs, jobType, mineWarMode, selfAnomalyMode)
      const absGain = steppedDmg - baseDmg
      return { key: e.key, label: e.label, step: e.step, gainPct: (absGain / baseDmg) * 100, absGain, baseDmg }
    })

  results.sort((a, b) => b.gainPct - a.gainPct)
  return results
}
