import { describe, it, expect } from 'vitest'
import { calcGainPct } from './damageCalc'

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
