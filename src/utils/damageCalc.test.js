import { describe, it, expect } from 'vitest'
import { calcGainPct, rankAttributesByGain } from './damageCalc'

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
