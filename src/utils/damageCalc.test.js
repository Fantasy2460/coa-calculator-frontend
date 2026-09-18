import { describe, it, expect } from 'vitest'
import { calcGainPct, rankAttributesByGain, calcEffectiveCritRate, calcCritExpectedBoostRate } from './damageCalc'

// 最小物理面板：仅攻击力 1000，其余 0，敌人防御/减免 0 → D = 1000
const basePanel = { physicalAttack: 1000 }

describe('calcGainPct', () => {
  it('技伤 +10（本底100）应恰好提升 10%', () => {
    const r = calcGainPct(basePanel, 'skillDamage', 10, 'physical', false, false)
    expect(r.baseDmg).toBe(1000)
    expect(r.gainPct).toBeCloseTo(10, 5)
    expect(r.absGain).toBeCloseTo(100, 5)
  })

  it('面板伤害为 0 时返回零收益（避免除零）', () => {
    const r = calcGainPct({ physicalAttack: 0 }, 'skillDamage', 10, 'physical', false, false)
    expect(r.baseDmg).toBe(0)
    expect(r.gainPct).toBe(0)
    expect(r.absGain).toBe(0)
  })

  it('暴击率已封顶(100)时再加暴击率收益为 0', () => {
    // criticalRate=100、criticalDamage=100 → critExpected=2 → D=2000
    const panel = { physicalAttack: 1000, criticalRate: 100, criticalDamage: 100 }
    const r = calcGainPct(panel, 'criticalRate', 10, 'physical', false, false)
    expect(r.gainPct).toBeCloseTo(0, 5)
  })
})

describe('rankAttributesByGain', () => {
  it('按 gainPct 降序：技伤(本底100)高于属强(本底220)', () => {
    const entries = [
      { key: 'skillDamage', label: '技能伤害', step: 10 },
      { key: 'attributeEnhance', label: '属性强化', step: 10 }
    ]
    const ranked = rankAttributesByGain(basePanel, entries, 'physical', false, false)
    expect(ranked).toHaveLength(2)
    expect(ranked[0].key).toBe('skillDamage')
    expect(ranked[0].gainPct).toBeCloseTo(10, 5)
    expect(ranked[1].key).toBe('attributeEnhance')
    expect(ranked[1].gainPct).toBeCloseTo((10 / 220) * 100, 4) // ≈4.545%
  })

  it('步距 <= 0 的属性被过滤', () => {
    const entries = [
      { key: 'skillDamage', label: '技能伤害', step: 10 },
      { key: 'damageIncrease', label: '伤害提升', step: 0 }
    ]
    const ranked = rankAttributesByGain(basePanel, entries, 'physical', false, false)
    expect(ranked).toHaveLength(1)
    expect(ranked[0].key).toBe('skillDamage')
  })

  it('面板伤害为 0 时返回空数组', () => {
    const ranked = rankAttributesByGain(
      { physicalAttack: 0 },
      [{ key: 'skillDamage', label: 'x', step: 10 }],
      'physical', false, false
    )
    expect(ranked).toEqual([])
  })

  it('absGain 与 gainPct 数值一致', () => {
    const ranked = rankAttributesByGain(
      basePanel,
      [{ key: 'skillDamage', label: 'x', step: 10 }],
      'physical', false, false
    )
    expect((ranked[0].absGain / ranked[0].baseDmg) * 100).toBeCloseTo(ranked[0].gainPct, 5)
  })

  it('魔法职业分支：仅 magicAttack=1000，技伤+10 提升 10%', () => {
    const ranked = rankAttributesByGain(
      { magicAttack: 1000 },
      [{ key: 'skillDamage', label: '技能伤害', step: 10 }],
      'magic', false, false
    )
    expect(ranked).toHaveLength(1)
    expect(ranked[0].gainPct).toBeCloseTo(10, 5)
  })

  it('步距为负数的属性被过滤', () => {
    const ranked = rankAttributesByGain(
      basePanel,
      [
        { key: 'skillDamage', label: '技能伤害', step: 10 },
        { key: 'damageIncrease', label: '伤害提升', step: -5 }
      ],
      'physical', false, false
    )
    expect(ranked).toHaveLength(1)
    expect(ranked[0].key).toBe('skillDamage')
  })
})

describe('calcEffectiveCritRate', () => {
  it('物理职业：基础暴击率 + 物理暴击率 + 敏捷/200', () => {
    const attrs = { criticalRate: 63, physicalCritRate: 20, agility: 400 }
    expect(calcEffectiveCritRate(attrs, 'physical')).toBeCloseTo(63 + 20 + 2, 5)
  })

  it('魔法职业：基础暴击率 + 魔法暴击率 + 精神/200（不认物暴/敏捷）', () => {
    const attrs = { criticalRate: 63, magicCritRate: 10, spirit: 300, physicalCritRate: 20, agility: 400 }
    expect(calcEffectiveCritRate(attrs, 'magic')).toBeCloseTo(63 + 10 + 1.5, 5)
  })

  it('字段缺失按 0 处理（徽记页面板无物暴/魔暴/敏捷字段）', () => {
    expect(calcEffectiveCritRate({ criticalRate: 63 }, 'physical')).toBeCloseTo(63, 5)
    expect(calcEffectiveCritRate({}, 'magic')).toBeCloseTo(0, 5)
  })

  it('有效暴击率封顶 100', () => {
    const attrs = { criticalRate: 90, physicalCritRate: 20, agility: 1000 }
    expect(calcEffectiveCritRate(attrs, 'physical')).toBe(100)
  })
})

describe('calcCritExpectedBoostRate', () => {
  // Fantasy矿战锚点面板：R=63、CD=114，+12.5 CD → 手算 4.58%
  const anchorPanel = { criticalRate: 63, criticalDamage: 114 }

  it('锚点：R=63、CD 114→126.5 → 提升率 4.58%', () => {
    const after = { ...anchorPanel, criticalDamage: 126.5 }
    expect(calcCritExpectedBoostRate(anchorPanel, after, 'physical')).toBeCloseTo(1.0458, 4)
  })

  it('暴击率为 0 时暴击伤害收益为 0（旧徽记/回路页 bug 的回归测试）', () => {
    const before = { criticalRate: 0, criticalDamage: 0 }
    const after = { criticalRate: 0, criticalDamage: 50 }
    expect(calcCritExpectedBoostRate(before, after, 'physical')).toBeCloseTo(1, 10)
  })

  it('暴击率与暴击伤害同变时合并进同一乘区，不等于分开相乘', () => {
    // R: 50→60, CD: 100→150
    const before = { criticalRate: 50, criticalDamage: 100 }
    const after = { criticalRate: 60, criticalDamage: 150 }
    const combined = calcCritExpectedBoostRate(before, after, 'physical')
    // 分开相乘的错误算法（防回退）：critRate 单算 × critDamage 线性乘区
    const separateWrong = 1.1 * (100 + 150) / (100 + 100)
    expect(Math.abs(combined - separateWrong)).toBeGreaterThan(0.01)
    expect(combined).toBeCloseTo(
      (60 * 250 + 40 * 100) / (50 * 200 + 50 * 100),
      5
    )
  })

  it('暴击率已封顶 100 时再加暴击率 → 比值 1', () => {
    const before = { criticalRate: 100, criticalDamage: 100 }
    const after = { criticalRate: 110, criticalDamage: 100 }
    expect(calcCritExpectedBoostRate(before, after, 'physical')).toBe(1)
  })
})
