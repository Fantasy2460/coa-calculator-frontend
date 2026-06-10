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
