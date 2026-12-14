import { describe, it, expect } from 'vitest'
import { calculate, type Inputs } from './calc'
import { APPLIANCES, type ApplianceId } from '../data/config'

// Test profiles from the sheet ("Test profiles" tab). The sheet's season maps to the heating question:
// summer = hardly ever, spring-autumn = a few hours a day, winter = evenings and nights.
const kit: ApplianceId[] = ['lights', 'pump', 'phones', 'tv']
function p(o: Partial<Inputs> & { season?: 'summer' | 'shoulder' | 'winter'; extra?: ApplianceId[]; off?: ApplianceId[]; wp?: number }): Inputs {
  // A heavy appliance only counts when it is used off the hookup; in the tool that means: ticked
  const heavy = (id: ApplianceId) => APPLIANCES.find(a => a.id === id)!.group === 'heavy'
  const extra = (o.extra ?? []).filter(id => !heavy(id) || (o.off ?? []).includes(id))
  return {
    vehicle: o.vehicle ?? 'motorhome', style: o.style ?? 'campsite', heatNeed: ({ summer: 'none', shoulder: 'few', winter: 'evenings' } as const)[o.season ?? 'summer'],
    fridge: 'compressor', heating: o.heating ?? 'gas',
    selected: [...kit, ...extra], overrides: {},
    solar: 'none', solarWpExact: o.wp ?? 0, driving: o.driving ?? 'rarely',
  }
}
const cases: [string, Inputs, string, number][] = [
  ['weekend campsite', p({}), 'Epsilon 12V100Ah', 77],
  ['campsite + coffee off-grid', p({ season: 'shoulder', extra: ['coffee'], off: ['coffee'] }), 'Epsilon 12V100Ah', 81],
  ['campsite heavy on hookup', p({ extra: ['coffee', 'airfryer', 'airco'] }), 'Epsilon 12V100Ah', 77],
  ['mix laptop', p({ style: 'mix', extra: ['laptop', 'coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Epsilon 12V120Ah', 109],
  ['mix induction', p({ style: 'mix', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Epsilon 12V180Ah', 174],
  ['mix induction shoulder', p({ style: 'mix', season: 'shoulder', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 202],
  ['mix airfryer no solar', p({ style: 'mix', extra: ['coffee', 'airfryer'], off: ['coffee', 'airfryer'], driving: 'most' }), 'Sigma 12V230Ah', 189],
  ['off-grid light', p({ style: 'offgrid', extra: ['fan'], wp: 200 }), 'Epsilon 12V120Ah', 103],
  ['off-grid worker', p({ style: 'offgrid', season: 'shoulder', extra: ['laptop', 'starlink', 'coffee'], off: ['coffee'], wp: 300, driving: 'some' }), 'Epsilon 12V180Ah', 163],
  ['off-grid winter diesel', p({ style: 'offgrid', season: 'winter', heating: 'diesel', extra: ['coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Sigma 12V460Ah', 242],
  ['large off-grid induction', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan'], off: ['coffee', 'induction'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 289],
  ['large off-grid airco', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan', 'airco'], off: ['coffee', 'induction', 'airco'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 1265],
  ['large campsite', p({ vehicle: 'large', extra: ['coffee', 'induction'] }), 'Epsilon 12V120Ah', 112],
  ['large mix shoulder', p({ vehicle: 'large', style: 'mix', season: 'shoulder', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 300, driving: 'some' }), 'Sigma 12V460Ah', 240],
]
describe('test profiles from the sheet', () => {
  for (const [name, inp, battery, ah] of cases) {
    it(name, () => {
      const r = calculate(inp)
      expect(Math.round(r.neededAh)).toBe(ah)
      expect(r.advice?.battery.name).toBe(battery)
    })
  }
  it('airco profile needs three Sigma 460', () => {
    expect(calculate(cases[11][1]).advice?.count).toBe(3)
  })
  it('close calls match the sheet', () => {
    const cc = cases.map(c => calculate(c[1]).careful?.option.battery.name ?? null)
    expect(cc).toEqual([null, null, null, null, null, null, 'Epsilon 12V180Ah', null, null, 'Sigma 12V230Ah', null, null, null, 'Sigma 12V230Ah'])
  })
})
