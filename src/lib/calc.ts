import {
  APPLIANCES, ASSUMPTIONS, CLIMATE, type HeatNeed, LADDER, SOLAR_WP, VEHICLES,
  type ApplianceId, type Driving, type Fridge, type Reliance, type Option,
  type Season, type SolarChoice, type TravelStyle, type Vehicle,
} from '../data/config'

export interface Override { watts: number; hours: number }

export interface Inputs {
  vehicle: Vehicle
  style: TravelStyle
  heatNeed: HeatNeed
  cooling: Reliance
  coolNeed: HeatNeed
  fridgeW?: number // exact average power of the compressor fridge, if known
  fridge: Fridge
  heating: Reliance
  selected: ApplianceId[]
  overrides: Partial<Record<ApplianceId, Override>>
  solar: SolarChoice
  solarWpExact?: number // set when the user knows the exact Wp
  driving: Driving
}

export interface Line { id: string; wh: number }

export interface Result {
  lines: Line[] // energy per day from the battery, largest first
  dailyWh: number
  chargeWh: number
  days: number
  neededWh: number
  neededAh: number
  peakA: number
  advice: Option | null // null: beyond 4x Sigma 460, contact Super B
  careful: { option: Option; coverage: number } | null
}

const S: Record<Season, 0 | 1 | 2> = { summer: 0, shoulder: 1, winter: 2 }

export function applianceUse(id: ApplianceId, inputs: Inputs) {
  const a = APPLIANCES.find(x => x.id === id)!
  const si = S[ASSUMPTIONS.planningDay.appliances]
  const baseW = id === 'lights' ? VEHICLES[inputs.vehicle].lightsW : a.watts
  const o = inputs.overrides[id]
  const watts = o ? o.watts : baseW
  const hours = o ? o.hours : a.hours[si]
  return { watts, hours }
}

export const fridgeWh = (inputs: Pick<Inputs, 'vehicle' | 'fridgeW'>) =>
  inputs.fridgeW ? inputs.fridgeW * 24 : VEHICLES[inputs.vehicle].fridgeWh[S[ASSUMPTIONS.planningDay.fridge]]

export function calculate(inputs: Inputs): Result {
  const A = ASSUMPTIONS
  const veh = VEHICLES[inputs.vehicle]
  const lines: Line[] = []

  lines.push({ id: 'standby', wh: veh.standbyW * 24 })
  if (inputs.fridge === 'compressor') lines.push({ id: 'fridge', wh: fridgeWh(inputs) })
  let peakW = 0
  for (const [id, c, rel, need] of [
    ['heating', CLIMATE.heat, inputs.heating, inputs.heatNeed],
    ['cooling', CLIMATE.cool, inputs.cooling, inputs.coolNeed],
  ] as const) {
    const dev: { watts: number; ac?: boolean; peakW?: number } = c[rel]
    const wh = dev.watts * c.hours[need] / (dev.ac ? A.inverterEfficiency : 1)
    if (wh > 0) {
      lines.push({ id, wh })
      if (dev.ac) peakW = Math.max(peakW, dev.peakW ?? dev.watts)
    }
  }

  for (const a of APPLIANCES) {
    if (!inputs.selected.includes(a.id)) continue
    const { watts, hours } = applianceUse(a.id, inputs)
    let wh = watts * hours
    if (a.ac) {
      wh /= A.inverterEfficiency
      peakW = Math.max(peakW, inputs.overrides[a.id]?.watts ?? a.peakW ?? watts)
    }
    if (wh > 0) lines.push({ id: a.id, wh })
  }
  lines.sort((x, y) => y.wh - x.wh)

  const dailyWh = lines.reduce((s, l) => s + l.wh, 0)
  const chargeWh =
    (inputs.solarWpExact ?? SOLAR_WP[inputs.solar]) * A.solarWhPerWp[A.planningDay.solar] * A.panelFactor +
    A.driveCurrentA * A.voltage * A.driveHours[inputs.driving]
  const days = A.daysWithoutCharging[inputs.style]
  const shortfall = Math.max(0, dailyWh - chargeWh)
  // The battery always carries at least one full day: sun and driving rarely
  // come when the energy is used (evening, night).
  const neededWh = Math.max(dailyWh, shortfall * days) / A.usableShare
  const peakA = peakW / A.inverterEfficiency / A.voltage

  const fits = (o: Option) => o.battery.wh * o.count >= neededWh && o.battery.contA * o.count >= peakA
  const idx = LADDER.findIndex(fits)
  const advice = idx >= 0 ? LADDER[idx] : null

  let careful: Result['careful'] = null
  if (advice) {
    const adviceWh = advice.battery.wh * advice.count
    for (let j = idx - 1; j >= 0; j--) {
      const o = LADDER[j]
      if (o.battery.id === 'sduo') continue
      if (o.battery.contA * o.count < peakA) continue
      const wh = o.battery.wh * o.count
      if (wh === adviceWh) continue
      const coverage = wh / neededWh
      if (coverage >= A.closeCallMinCoverage && adviceWh / neededWh >= 1 + A.closeCallMinSurplus) {
        careful = { option: o, coverage }
      }
      break
    }
  }

  return {
    lines, dailyWh, chargeWh, days, neededWh,
    neededAh: neededWh / A.voltage,
    peakA, advice, careful,
  }
}
