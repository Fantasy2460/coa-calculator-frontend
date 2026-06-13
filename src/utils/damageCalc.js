// src/utils/damageCalc.js

// 各属性的本底值（分母）
export const BASE_VALUES = {
  attributeEnhance: 220,
  attributeStrength: 220,
  criticalDamage: 100,
  skillDamage: 100,
  damageIncrease: 100,
  emblemDamageIncrease: 100,
  guildDamageIncrease: 100,
  circuitDamageIncrease: 100,
  petDamageIncrease: 100,
  costumeDamageIncrease: 100,
  additionalDamage: 100,
  allAttributeDamage: 100,
  criticalRate: 100,
  cooldownReduction: 100,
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

// 计算暴击率的提升率
export const calcCritRateBoostRate = (critRate, critDamage, critRateDiff) => {
  if (critRateDiff === 0) return 1
  const oldCritRate = Math.min(100, critRate)
  const newCritRate = Math.min(100, critRate + critRateDiff)
  const oldExpected = oldCritRate * (100 + critDamage) + (100 - oldCritRate) * 100
  const newExpected = newCritRate * (100 + critDamage) + (100 - newCritRate) * 100
  return newExpected / oldExpected
}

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

  // 2. 属性强化/属性强度乘区
  const attrEnhanceMult = (B.attributeEnhance + v('attributeEnhance')) / B.attributeEnhance
  const attrStrengthMult = (B.attributeStrength + v('attributeStrength')) / B.attributeStrength

  // 3. 暴击期望乘区
  let critRate
  if (jobType === 'physical') {
    critRate = Math.min(100, v('criticalRate') + v('physicalCritRate') + v('agility') / 200)
  } else {
    critRate = Math.min(100, v('criticalRate') + v('magicCritRate') + v('spirit') / 200)
  }
  const critDamage = v('criticalDamage')
  const critExpected = (critRate * (100 + critDamage) + (100 - critRate) * 100) / 10000

  // 4. 技能伤害乘区
  const skillDmgMult = (B.skillDamage + v('skillDamage')) / B.skillDamage

  // 5. 伤害提升乘区
  const dmgIncreaseMult = (B.damageIncrease + v('damageIncrease')) / B.damageIncrease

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
    * critExpected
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
