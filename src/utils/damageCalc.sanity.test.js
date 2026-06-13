import { describe, it, expect } from 'vitest'
import { calcTotalDamage } from './damageCalc'

describe('sanity', () => {
  it('calcTotalDamage 在最小面板下可调用且返回数值', () => {
    const dmg = calcTotalDamage({ physicalAttack: 1000 }, 'physical', false, false)
    expect(typeof dmg).toBe('number')
    expect(dmg).toBe(1000)
  })
})
