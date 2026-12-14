import { describe, it, expect } from 'vitest'
import { calculate, type Inputs } from './calc'
import { APPLIANCES, type ApplianceId } from '../data/config'

// Test profiles from the sheet ("Test profiles" tab). The tool plans an average spring-to-autumn day;
// heating and cooling come on top through the climate questions. The sheet's roof fan and air
// conditioning are the cooling question now: fan = 'a little', air con = 'a lot', a few hours a day.
type Extra = ApplianceId | 'fan' | 'airco'
const kit: ApplianceId[] = ['lights', 'pump', 'phones', 'tv']
function p(o: Partial<Inputs> & { extra?: Extra[]; off?: Extra[]; wp?: number }): Inputs {
  // A heavy appliance only counts when it is used off the hookup; in the tool that means: ticked
  const heavy = (id: Extra) => id === 'airco' || APPLIANCES.find(a => a.id === id)?.group === 'heavy'
  const used = (o.extra ?? []).filter(id => !heavy(id) || (o.off ?? []).includes(id))
  const aircon = used.includes('airco'), fan = used.includes('fan')
  return {
    vehicle: o.vehicle ?? 'motorhome', style: o.style ?? 'campsite', heatNeed: o.heatNeed ?? 'few',
    fridge: 'compressor', heating: o.heatNeed ? 'little' : 'none',
    cooling: aircon ? 'lot' : fan ? 'little' : 'none', coolNeed: 'few',
    selected: [...kit, ...used.filter((id): id is ApplianceId => id !== 'fan' && id !== 'airco')], overrides: {},
    solar: 'none', solarWpExact: o.wp ?? 0, driving: o.driving ?? 'rarely',
  }
}
const cases: [string, Inputs, string, number][] = [
  ['weekend campsite', p({}), 'Epsilon 12V100Ah', 59],
  ['campsite + coffee, heating a few hours', p({ heatNeed: 'few', extra: ['coffee'], off: ['coffee'] }), 'Epsilon 12V100Ah', 84],
  ['campsite heavy on hookup', p({ extra: ['coffee', 'airfryer', 'airco'] }), 'Epsilon 12V100Ah', 59],
  ['mix laptop', p({ style: 'mix', extra: ['laptop', 'coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Epsilon 12V100Ah', 90],
  ['mix induction', p({ style: 'mix', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 186],
  ['mix induction, heating a few hours', p({ style: 'mix', heatNeed: 'few', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 200, driving: 'some' }), 'Sigma 12V230Ah', 209],
  ['mix airfryer no solar', p({ style: 'mix', extra: ['coffee', 'airfryer'], off: ['coffee', 'airfryer'], driving: 'most' }), 'Epsilon 12V180Ah', 152],
  ['off-grid light', p({ style: 'offgrid', extra: ['fan'], wp: 200 }), 'Epsilon 12V120Ah', 102],
  ['off-grid worker, heating a few hours', p({ style: 'offgrid', heatNeed: 'few', extra: ['laptop', 'starlink', 'coffee'], off: ['coffee'], wp: 300, driving: 'some' }), 'Sigma 12V230Ah', 212],
  ['off-grid diesel, evenings and nights', p({ style: 'offgrid', heatNeed: 'evenings', extra: ['coffee'], off: ['coffee'], wp: 200, driving: 'some' }), 'Epsilon 12V180Ah', 161],
  ['large off-grid induction', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan'], off: ['coffee', 'induction'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 398],
  ['large off-grid airco', p({ vehicle: 'large', style: 'offgrid', extra: ['laptop', 'starlink', 'coffee', 'induction', 'fan', 'airco'], off: ['coffee', 'induction', 'airco'], wp: 400, driving: 'some' }), 'Sigma 12V460Ah', 1357],
  ['large campsite', p({ vehicle: 'large', extra: ['coffee', 'induction'] }), 'Epsilon 12V100Ah', 93],
  ['large mix, heating a few hours', p({ vehicle: 'large', style: 'mix', heatNeed: 'few', extra: ['laptop', 'coffee', 'induction'], off: ['coffee', 'induction'], wp: 300, driving: 'some' }), 'Sigma 12V460Ah', 247],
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
    expect(cc).toEqual([null, null, null, null, 'Epsilon 12V180Ah', null, null, null, null, null, null, null, null, 'Sigma 12V230Ah'])
  })
})
