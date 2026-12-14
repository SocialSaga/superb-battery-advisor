import { describe, it, expect } from 'vitest'
import { calculate, type Inputs } from './calc'
import { APPLIANCES, type ApplianceId } from '../data/config'

// Test profiles from the sheet ("Test profiles" tab). The tool plans an average spring-to-autumn day;
// heating comes on top through the heating questions.
const kit: ApplianceId[] = ['lights', 'pump', 'phones', 'tv']
function p(o: Partial<Inputs> & { extra?: ApplianceId[]; off?: ApplianceId[]; wp?: number }): Inputs {
  // A heavy appliance only counts when it is used off the hookup; in the tool that means: ticked
  const heavy = (id: ApplianceId) => APPLIANCES.find(a => a.id === id)!.group === 'heavy'
  const extra = (o.extra ?? []).filter(id => !heavy(id) || (o.off ?? []).includes(id))
  return {
    vehicle: o.vehicle ?? 'motorhome', style: o.style ?? 'campsite', heatNeed: o.heatNeed ?? 'none',
    fridge: 'compressor', heating: o.heating ?? 'gas',
    selected: [...kit, ...extra], overrides: {},
    solar: 'none', solarWpExact: o.wp ?? 0, driving: o.driving ?? 'rarely',
  }
}
const cases: [string, Inputs, string, number][] = [
  ['weekend campsite', p({}), 'Epsilon 12V100Ah', 59],
  ['campsite + coffee, heating a few hours', p({ heatNeed: 'few', extra: ['coffee'], off: ['coffee'] }), 'Epsilon 12V100Ah', 81],
  ['campsite heavy on hookup', p({ extra: ['coffee', 'airfryer', 'airco'] }), 'Epsilon 12V100Ah', 59],
  ['mix laptop', p({ style: 'mix', extra: ['laptop', 'coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Epsilon 12V100Ah', 90],
  ['mix induction', p({ style: 'mix', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 186],
  ['mix induction, heating a few hours', p({ style: 'mix', heatNeed: 'few', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 202],
  ['mix airfryer no solar', p({ style: 'mix', extra: ['coffee', 'airfryer'], off: ['coffee', 'airfryer'], driving: 'most' }), 'Epsilon 12V180Ah', 152],
  ['off-grid light', p({ style: 'offgrid', extra: ['fan'], wp: 200 }), 'Epsilon 12V120Ah', 102],
  ['off-grid worker, heating a few hours', p({ style: 'offgrid', heatNeed: 'few', extra: ['laptop', 'starlink', 'coffee'], off: ['coffee'], wp: 300, driving: 'some' }), 'Sigma 12V460Ah', 251],
  ['off-grid diesel, evenings and nights', p({ style: 'offgrid', heatNeed: 'evenings', heating: 'diesel', extra: ['coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 182],
  ['large off-grid induction', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan'], off: ['coffee', 'induction'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 447],
  ['large off-grid airco', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan', 'airco'], off: ['coffee', 'induction', 'airco'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 1423],
  ['large campsite', p({ vehicle: 'large', extra: ['coffee', 'induction'] }), 'Epsilon 12V100Ah', 93],
  ['large mix, heating a few hours', p({ vehicle: 'large', style: 'mix', heatNeed: 'few', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 300, driving: 'some' }), 'Sigma 12V460Ah', 240],
]
describe('test profiles from the sheet', () => {
  for (const [name, inp, battery, ah] of cases) {
    it(name, () => {
      const r = calculate(inp)
      expect(Math.round(r.neededAh)).toBe(ah)
      expect(r.advice?.battery.name).toBe(battery)
    })
  }
  it('airco profile needs four Sigma 460, with three as close fit', () => {
    expect(calculate(cases[11][1]).advice?.count).toBe(4)
    expect(calculate(cases[11][1]).careful?.option.count).toBe(3)
  })
  it('close calls match the sheet', () => {
    const cc = cases.map(c => calculate(c[1]).careful?.option.battery.name ?? null)
    expect(cc).toEqual([null, null, null, null, 'Epsilon 12V180Ah', null, null, null, 'Sigma 12V230Ah', 'Epsilon 12V180Ah', null, 'Sigma 12V460Ah', null, 'Sigma 12V230Ah'])
  })
})
