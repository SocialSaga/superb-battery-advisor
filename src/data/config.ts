// All numbers below come from the sheet "Super B battery configurator - basis".
// Change them there first, then here.

import e100 from '../assets/products/epsilon-100.webp'
import e120 from '../assets/products/epsilon-120.webp'
import e150 from '../assets/products/epsilon-150.webp'
import e180 from '../assets/products/epsilon-180.webp'
import s230 from '../assets/products/sigma-230.webp'
import s460 from '../assets/products/sigma-460.webp'
import sduo from '../assets/products/sigma-duo.webp'

export const ASSUMPTIONS = {
  voltage: 12.8, // V, all Epsilon and Sigma
  inverterEfficiency: 0.9,
  usableShare: 0.8, // Epsilon switches off at 20% SoC by default
  daysWithoutCharging: { campsite: 1, mix: 2, offgrid: 3 },
  solarWhPerWp: { summer: 4.0, shoulder: 2.25, winter: 1.28 }, // PVGIS, Germany
  // The tool gives an indication and does not ask for season or place. It plans one average
  // travel day between summer and winter (spring to autumn): fridge load, solar yield and
  // appliance hours. Heating comes on top, from the heating questions.
  planningDay: { fridge: 'shoulder', solar: 'shoulder', appliances: 'shoulder' } as const,
  panelFactor: 0.7,
  driveCurrentA: 25,
  driveHours: { most: 1.5, some: 0.5, rarely: 0 },
  closeCallMinCoverage: 0.9, // smaller option covers at least 90% of the need
  closeCallMinSurplus: 0.2, // advice is at least 20% bigger than the need
}

export type Season = 'summer' | 'shoulder' | 'winter'
export type Vehicle = 'van' | 'motorhome' | 'large'
export type TravelStyle = 'campsite' | 'mix' | 'offgrid'
export type Driving = 'most' | 'some' | 'rarely'
export type SolarChoice = 'none' | 'small' | 'medium' | 'large' | 'unknown'

export const SOLAR_WP: Record<SolarChoice, number> = {
  none: 0,
  small: 150,
  medium: 300,
  large: 500,
  unknown: 0,
}

type BySeason = [number, number, number] // summer, spring-autumn, winter

export const VEHICLES: Record<Vehicle, { fridgeWh: BySeason; lightsW: number; standbyW: number }> = {
  van: { fridgeWh: [567, 337, 337], lightsW: 15, standbyW: 3.2 }, // same as motorhome, so a bigger vehicle never needs less
  motorhome: { fridgeWh: [565, 337, 337], lightsW: 20, standbyW: 3.2 },
  large: { fridgeWh: [820, 560, 560], lightsW: 35, standbyW: 6 },
}

export type ApplianceId =
  | 'freezer' | 'router' | 'inverter'
  | 'lights' | 'pump' | 'phones' | 'laptop' | 'tv' | 'fan' | 'starlink'
  | 'coffee' | 'kettle' | 'microwave' | 'airfryer' | 'induction' | 'hairdryer' | 'ebike' | 'airco'

export interface Appliance {
  id: ApplianceId
  group: 'always' | 'daily' | 'heavy'
  watts: number // vehicle-dependent for lights
  hours: BySeason
  ac: boolean // runs through an inverter
  peakW?: number
  defaultOn: boolean
}

export const APPLIANCES: Appliance[] = [
  // Always on: average draw over 24 hours
  { id: 'freezer', group: 'always', watts: 12, hours: [24, 24, 24], ac: false, defaultOn: false },
  { id: 'starlink', group: 'always', watts: 13, hours: [24, 24, 24], ac: false, defaultOn: false }, // Mini: about 25 W for 12 h a day, spread over 24 h
  { id: 'router', group: 'always', watts: 8, hours: [24, 24, 24], ac: false, defaultOn: false },
  { id: 'inverter', group: 'always', watts: 12, hours: [24, 24, 24], ac: false, defaultOn: false }, // idle draw when left on
  { id: 'lights', group: 'daily', watts: 20, hours: [2, 4, 6], ac: false, defaultOn: true },
  { id: 'pump', group: 'daily', watts: 44, hours: [0.25, 0.25, 0.25], ac: false, defaultOn: true },
  { id: 'phones', group: 'daily', watts: 20, hours: [2, 2, 2], ac: false, defaultOn: true },
  { id: 'laptop', group: 'daily', watts: 60, hours: [3, 3, 3], ac: false, defaultOn: false },
  { id: 'tv', group: 'daily', watts: 30, hours: [2, 2, 3], ac: false, defaultOn: false },
  { id: 'fan', group: 'daily', watts: 20, hours: [6, 3, 2], ac: false, defaultOn: false },
  { id: 'coffee', group: 'heavy', watts: 1260, hours: [0.1, 0.1, 0.1], ac: true, peakW: 1260, defaultOn: false },
  { id: 'kettle', group: 'heavy', watts: 1500, hours: [0.1, 0.1, 0.1], ac: true, peakW: 1500, defaultOn: false },
  { id: 'microwave', group: 'heavy', watts: 1200, hours: [0.15, 0.15, 0.15], ac: true, peakW: 1200, defaultOn: false },
  { id: 'airfryer', group: 'heavy', watts: 1400, hours: [0.33, 0.33, 0.33], ac: true, peakW: 1400, defaultOn: false },
  { id: 'induction', group: 'heavy', watts: 900, hours: [0.5, 0.5, 0.5], ac: true, peakW: 2000, defaultOn: false },
  { id: 'hairdryer', group: 'heavy', watts: 1000, hours: [0.1, 0.1, 0.1], ac: true, peakW: 1000, defaultOn: false },
  { id: 'ebike', group: 'heavy', watts: 150, hours: [1.5, 1.5, 1.5], ac: true, peakW: 150, defaultOn: false },
  { id: 'airco', group: 'heavy', watts: 1000, hours: [3, 3, 3], ac: true, peakW: 1000, defaultOn: false },
]

export type Heating = 'gas' | 'diesel' | 'electric' | 'none'
export const HEATING: Record<Heating, { watts: number; ac?: boolean; peakW?: number }> = {
  gas: { watts: 14 }, // fan and electronics
  diesel: { watts: 25 }, // fan, fuel pump and electronics
  // Electric heating is usually not used off-grid; on the battery it would empty it within hours
  // Heat pump, air con or electric heater via the inverter. A heat pump cycles, so 500 W on
  // average while heating. Most only heat electrically on campsite power: then 'hardly ever'.
  electric: { watts: 500, ac: true, peakW: 1000 },
  none: { watts: 0 },
}
// How often the heating is on: hours a day the heater fan runs on the battery.
export type HeatNeed = 'none' | 'few' | 'evenings' | 'allday'
export const HEAT_HOURS: Record<HeatNeed, number> = { none: 0, few: 6, evenings: 14, allday: 20 }
export type Fridge = 'compressor' | 'absorption' | 'none'

export interface Battery {
  id: string
  name: string
  ah: number
  wh: number
  contA: number
  url: string // TODO: check 120, 460 and Duo links once the pages are live
  image: string
}

const B = 'https://www.super-b.com/products/'
export const BATTERIES: Record<string, Battery> = {
  e100: { id: 'e100', name: 'Epsilon 12V100Ah', ah: 100, wh: 1280, contA: 200, url: B + 'epsilon-12v100ah', image: e100 },
  e120: { id: 'e120', name: 'Epsilon 12V120Ah', ah: 120, wh: 1536, contA: 160, url: B + 'epsilon-12v120ah', image: e120 },
  e150: { id: 'e150', name: 'Epsilon 12V150Ah', ah: 150, wh: 1920, contA: 200, url: B + 'epsilon-12v150ah', image: e150 },
  e180: { id: 'e180', name: 'Epsilon 12V180Ah', ah: 180, wh: 2304, contA: 200, url: B + 'epsilon-12v180ah', image: e180 },
  s230: { id: 's230', name: 'Sigma 12V230Ah', ah: 230, wh: 2944, contA: 200, url: B + 'sigma-12v230ah', image: s230 },
  s460: { id: 's460', name: 'Sigma 12V460Ah', ah: 460, wh: 5888, contA: 300, url: B + 'sigma-12v460ah', image: s460 },
  sduo: { id: 'sduo', name: 'Sigma Duo 2x 230Ah', ah: 460, wh: 5888, contA: 350, url: B + 'sigma-duo', image: sduo },
}

export interface Option {
  battery: Battery
  count: number
}

// One battery is preferred over two smaller ones. Duo only when the peak needs it.
export const LADDER: Option[] = [
  { battery: BATTERIES.e100, count: 1 },
  { battery: BATTERIES.e120, count: 1 },
  { battery: BATTERIES.e150, count: 1 },
  { battery: BATTERIES.e180, count: 1 },
  { battery: BATTERIES.s230, count: 1 },
  { battery: BATTERIES.s460, count: 1 },
  { battery: BATTERIES.sduo, count: 1 },
  { battery: BATTERIES.s460, count: 2 },
  { battery: BATTERIES.s460, count: 3 },
  { battery: BATTERIES.s460, count: 4 },
]
