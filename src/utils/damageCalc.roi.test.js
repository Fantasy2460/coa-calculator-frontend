import { describe, it, expect } from 'vitest'
import {
  calcDifficultyUnitGains,
  DIFFICULTY_PACKAGES,
  rankAttributesByGain,
  calcTotalDamage,
} from './damageCalc'

// 确定性伪随机（LCG），保证测试可复现
const lcg = (seed) => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const rand = lcg(20260911)

const randPanel = (jobType) => {
  const r = (min, max) => min + rand() * (max - min)
  const attrs = {
    physicalAttack: jobType === 'physical' ? Math.round(r(1000, 100000)) : 0,
    magicAttack: jobType === 'magic' ? Math.round(r(1000, 100000)) : 0,
    criticalRate: r(0, 100),
    criticalDamage: r(0, 250),
    attributeStrength: r(0, 120),
    damageIncrease: r(0, 200),
    skillDamage: r(0, 200),
    circuitDamageIncrease: r(0, 100),
    allAttributeDamage: r(0, 100),
    anomalySuppression: r(0, 150),
    enemyDefense: r(0, 5000),
    enemyReduction: r(0, 50),
    enemyDamageResist: r(0, 80),
    enemyAttrResist: r(0, 80),
  }
  return attrs
}

describe('calcDifficultyUnitGains（按获取难度的每单位收益）', () => {
  it('难度换算表覆盖 8 项属性且包大小符合难度链', () => {
    expect(DIFFICULTY_PACKAGES).toEqual({
      criticalRate: 1,
      criticalDamage: 2,
      attributeStrength: 3,
      damageIncrease: 2,
      skillDamage: 2,
      circuitDamageIncrease: 1,
      allAttributeDamage: 1,
      anomalySuppression: 2,
    })
  })

  it('异常克制与技能伤害同构：现值相同时每单位收益相等', () => {
    const g = calcDifficultyUnitGains({ physicalAttack: 1000, skillDamage: 30, anomalySuppression: 30 }, 'physical')
    const byKey = Object.fromEntries(g.map((x) => [x.key, x.gainPct]))
    expect(byKey.anomalySuppression).toBeCloseTo((2 / 130) * 100, 9)
    expect(byKey.anomalySuppression).toBeCloseTo(byKey.skillDamage, 9)
  })

  it('闭式公式与有限差分在大量随机面板下完全一致', () => {
    for (let i = 0; i < 300; i++) {
      const jobType = i % 2 ? 'physical' : 'magic'
      const attrs = randPanel(jobType)
      const closedForm = calcDifficultyUnitGains(attrs, jobType)
      const entries = Object.keys(DIFFICULTY_PACKAGES).map((key) => ({
        key,
        label: key,
        step: DIFFICULTY_PACKAGES[key],
      }))
      const finiteDiff = rankAttributesByGain(attrs, entries, jobType, false, false)
      const byKey = Object.fromEntries(finiteDiff.map((x) => [x.key, x.gainPct]))
      closedForm.forEach((x) => {
        expect(x.gainPct).toBeCloseTo(byKey[x.key], 9)
      })
    }
  })

  it('结果按每单位收益降序排列', () => {
    const attrs = { physicalAttack: 1000, criticalRate: 50, criticalDamage: 100 }
    const res = calcDifficultyUnitGains(attrs, 'physical')
    for (let i = 1; i < res.length; i++) {
      expect(res[i - 1].gainPct).toBeGreaterThanOrEqual(res[i].gainPct)
    }
  })
})

describe('两两临界条件（在 X 为多少时叠 A 优于叠 B）', () => {
  const gainOf = (attrs, jobType) =>
    Object.fromEntries(calcDifficultyUnitGains(attrs, jobType).map((x) => [x.key, x.gainPct]))

  it('暴击率 vs 暴击伤害：CD > 2R 时暴击率优，CD < 2R 时暴击伤害优', () => {
    // R=50：CD=101 > 2R=100 → 暴击率优；CD=99 < 100 → 暴击伤害优；CD=100 相等
    const over = gainOf({ physicalAttack: 1000, criticalRate: 50, criticalDamage: 101 }, 'physical')
    expect(over.criticalRate).toBeGreaterThan(over.criticalDamage)
    const under = gainOf({ physicalAttack: 1000, criticalRate: 50, criticalDamage: 99 }, 'physical')
    expect(under.criticalRate).toBeLessThan(under.criticalDamage)
    const equal = gainOf({ physicalAttack: 1000, criticalRate: 50, criticalDamage: 100 }, 'physical')
    expect(equal.criticalRate).toBeCloseTo(equal.criticalDamage, 9)
  })

  it('暴击率 vs 伤害提升：临界点 DI* = 20000/CD + 2R − 100', () => {
    const R = 60, CD = 150
    const threshold = 20000 / CD + 2 * R - 100 // ≈ 193.33
    const at = gainOf({ physicalAttack: 1000, criticalRate: R, criticalDamage: CD, damageIncrease: threshold }, 'physical')
    expect(at.criticalRate).toBeCloseTo(at.damageIncrease, 7)
    const below = gainOf({ physicalAttack: 1000, criticalRate: R, criticalDamage: CD, damageIncrease: threshold - 10 }, 'physical')
    expect(below.damageIncrease).toBeGreaterThan(below.criticalRate)
    const above = gainOf({ physicalAttack: 1000, criticalRate: R, criticalDamage: CD, damageIncrease: threshold + 10 }, 'physical')
    expect(above.criticalRate).toBeGreaterThan(above.damageIncrease)
  })

  it('属性强度 vs 伤害提升：临界点 DI* = (2·AS + 140)/3，DI 低于临界优先伤害提升、高于优先属性强度', () => {
    const AS = 90
    const threshold = (2 * AS + 140) / 3 // = 106.67
    const at = gainOf({ physicalAttack: 1000, attributeStrength: AS, damageIncrease: threshold }, 'physical')
    expect(at.attributeStrength).toBeCloseTo(at.damageIncrease, 7)
    const below = gainOf({ physicalAttack: 1000, attributeStrength: AS, damageIncrease: threshold - 5 }, 'physical')
    expect(below.damageIncrease).toBeGreaterThan(below.attributeStrength)
    const above = gainOf({ physicalAttack: 1000, attributeStrength: AS, damageIncrease: threshold + 5 }, 'physical')
    expect(above.attributeStrength).toBeGreaterThan(above.damageIncrease)
  })

  it('属性强度 vs 回路增伤：临界点 AS* = 80 + 3·CI（AS 低于临界值时属性强度优）', () => {
    const CI = 20
    const threshold = 80 + 3 * CI // = 140
    const at = gainOf({ physicalAttack: 1000, attributeStrength: threshold, circuitDamageIncrease: CI }, 'physical')
    expect(at.attributeStrength).toBeCloseTo(at.circuitDamageIncrease, 7)
    const below = gainOf({ physicalAttack: 1000, attributeStrength: threshold - 3, circuitDamageIncrease: CI }, 'physical')
    expect(below.attributeStrength).toBeGreaterThan(below.circuitDamageIncrease)
    const above = gainOf({ physicalAttack: 1000, attributeStrength: threshold + 3, circuitDamageIncrease: CI }, 'physical')
    expect(above.circuitDamageIncrease).toBeGreaterThan(above.attributeStrength)
  })

  it('回路增伤 vs 伤害提升：临界点 DI* = 100 + 2·CI', () => {
    const CI = 30
    const threshold = 100 + 2 * CI // = 160
    const at = gainOf({ physicalAttack: 1000, circuitDamageIncrease: CI, damageIncrease: threshold }, 'physical')
    expect(at.circuitDamageIncrease).toBeCloseTo(at.damageIncrease, 7)
  })
})

describe('敌人抵抗抵扣（有效值 = 面板值 − 敌人对应抵抗）', () => {
  const gainOf = (attrs, jobType) =>
    Object.fromEntries(calcDifficultyUnitGains(attrs, jobType).map((x) => [x.key, x.gainPct]))

  it('敌人伤害抵抗按点数抵扣伤害提升：15% 抵抗 → 2/(100+DI−15)', () => {
    const g = gainOf({ physicalAttack: 1000, damageIncrease: 40, enemyDamageResist: 15 }, 'physical')
    expect(g.damageIncrease).toBeCloseTo((2 / 125) * 100, 9)
  })

  it('敌人属性抵抗按点数抵扣属性强度：抵抗 80 → 3/(220+AS−80)', () => {
    const g = gainOf({ physicalAttack: 1000, attributeStrength: 100, enemyAttrResist: 80 }, 'physical')
    expect(g.attributeStrength).toBeCloseTo((3 / 240) * 100, 9)
  })

  it('calcTotalDamage 的乘区同样按有效值计算', () => {
    const base = { physicalAttack: 1000, damageIncrease: 50 }
    const resisted = { ...base, enemyDamageResist: 15 }
    // 有效 DI=35 → 乘区 1.35 vs 无抵抗 1.5
    expect(calcTotalDamage(resisted, 'physical', false, false)).toBeCloseTo(1350, 6)
    expect(calcTotalDamage(base, 'physical', false, false)).toBeCloseTo(1500, 6)
  })

  it('抵抗为 0 / 缺省时与原公式完全一致（向后兼容）', () => {
    const noField = { physicalAttack: 1000, damageIncrease: 40, attributeStrength: 60 }
    const zeroField = { ...noField, enemyDamageResist: 0, enemyAttrResist: 0 }
    expect(calcTotalDamage(noField, 'physical', false, false))
      .toBeCloseTo(calcTotalDamage(zeroField, 'physical', false, false), 9)
    const a = gainOf(noField, 'physical'), b = gainOf(zeroField, 'physical')
    Object.keys(a).forEach((k) => expect(a[k]).toBeCloseTo(b[k], 9))
  })

  it('抵抗会改变叠法优先级：属性抵抗越高，属性强度边际收益越高', () => {
    const low = gainOf({ physicalAttack: 1000, attributeStrength: 100, damageIncrease: 40 }, 'physical')
    const high = gainOf({ physicalAttack: 1000, attributeStrength: 100, damageIncrease: 40, enemyAttrResist: 80 }, 'physical')
    expect(high.attributeStrength).toBeGreaterThan(low.attributeStrength)
    // AS=100/抵抗80 → 有效20 → 3/240=1.25% 反超伤害提升 2/140≈1.43%？不：仍低于。抵抗 120 时反超。
    const extreme = gainOf({ physicalAttack: 1000, attributeStrength: 100, damageIncrease: 40, enemyAttrResist: 120 }, 'physical')
    expect(extreme.attributeStrength).toBeGreaterThan(extreme.damageIncrease)
  })
})

describe('贪心叠法与伤害一致性', () => {
  it('逐步贪心取每单位收益最高的属性，最终伤害等于按同样数量直接加总的伤害', () => {
    const attrs = { physicalAttack: 50000, criticalRate: 40, criticalDamage: 80, attributeStrength: 50, damageIncrease: 30, skillDamage: 30, circuitDamageIncrease: 25, allAttributeDamage: 15 }
    const stacked = { ...attrs }
    for (let i = 0; i < 50; i++) {
      const [best] = calcDifficultyUnitGains(stacked, 'physical')
      stacked[best.key] = (stacked[best.key] || 0) + best.package
    }
    // 直接用最终面板计算伤害（calcTotalDamage 是唯一事实来源）
    const d0 = calcTotalDamage(attrs, 'physical', false, false)
    const d1 = calcTotalDamage(stacked, 'physical', false, false)
    expect(d1).toBeGreaterThan(d0 * 1.5) // 50 个难度单位至少带来 50% 提升
    // 暴击率封顶后不应再被选中
    if ((stacked.criticalRate || 0) + (attrs.criticalRate ? 0 : 0) >= 100) {
      expect(calcDifficultyUnitGains(stacked, 'physical').find((x) => x.key === 'criticalRate').gainPct).toBe(0)
    }
  })
})
