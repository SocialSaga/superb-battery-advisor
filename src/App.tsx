import { useMemo, useState, type ReactNode } from 'react'
import { en as t } from './i18n/en'
import { Icon } from './components/Icons'
import logo from './assets/logo-white.png'
import {
  APPLIANCES, type ApplianceId, type Driving, type Reliance,
  type HeatNeed, type Option, type SolarChoice, type TravelStyle, type Vehicle,
} from './data/config'
import { applianceUse, calculate, fridgeWh, type Inputs, type Override } from './lib/calc'

const fmt = (n: number) => Math.round(n).toLocaleString('en-GB')
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]))

// "*part*" in a title is shown in orange
// Punctuation right after the orange part (like the closing "?") goes orange too
function marked(text: string) {
  const parts = text.split('*')
  for (let i = 1; i < parts.length - 1; i += 2) {
    const m = parts[i + 1].match(/^[?!.,:]+/)
    if (m) { parts[i] += m[0]; parts[i + 1] = parts[i + 1].slice(m[0].length) }
  }
  return parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))
}
function Title({ text, v = {} }: { text: string; v?: Record<string, string | number> }) {
  return <h1 className="title">{marked(fill(text, v))}</h1>
}
function H2({ text }: { text: string }) {
  return <h2 className="h2">{marked(text)}</h2>
}

// Steps shown in the progress bar; usage covers four screens
const STEP_GROUPS = [[0], [1], [2, 3, 4, 5, 6], [7], [8]]


// Option list with an icon and one line on what it means for the battery
function Rows<T extends string>({ value, options, onChange, prefix, cols = 4, onDouble }: {
  value: T; options: Record<T, string[]>; onChange: (v: T) => void; prefix: string; cols?: number; onDouble?: () => void
}) {
  return (
    <div className={'rows c' + cols}>
      {(Object.entries(options) as [T, string[]][]).map(([k, [name, line]]) => (
        <button key={k} type="button" className={'row' + (value === k ? ' on' : '')} aria-pressed={value === k} onClick={() => { onChange(k); doubleTap(prefix + k, onDouble) }}>
          <Icon name={prefix + k} size={52} />
          <strong>{name}</strong>
          {line && <small>{line}</small>}
        </button>
      ))}
    </div>
  )
}

// Two taps on the same option within a short time count as "choose and continue".
// Built on click timing so it works with a mouse and on a tablet alike.
let lastTap: { key: string; t: number } | null = null
function doubleTap(key: string, action?: () => void) {
  const now = Date.now()
  if (action && lastTap && lastTap.key === key && now - lastTap.t < 450) { lastTap = null; action() }
  else lastTap = { key, t: now }
}


const initial: Inputs = {
  vehicle: 'motorhome', style: 'mix', heatNeed: 'few', fridge: 'compressor', heating: 'little', cooling: 'little', coolNeed: 'none',
  selected: APPLIANCES.filter(a => a.defaultOn).map(a => a.id),
  overrides: {}, solar: 'none', driving: 'some',
}

export default function App() {
  const [step, setStep] = useState(0)
  const [seen, setSeen] = useState(0)
  const [inp, setInp] = useState<Inputs>(initial)
  const [editing, setEditing] = useState<string | null>(null)
  const set = (p: Partial<Inputs>) => setInp(s => ({ ...s, ...p }))
  const res = useMemo(() => calculate(inp), [inp])

  const go = (n: number) => {
    setStep(n); setSeen(s => Math.max(s, n)); setEditing(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const toggle = (id: ApplianceId) => {
    const on = inp.selected.includes(id)
    set({ selected: on ? inp.selected.filter(x => x !== id) : [...inp.selected, id] })
    if (on && editing === id) setEditing(null)
  }
  const setOverride = (id: ApplianceId, o: Override | null) => {
    const next = { ...inp.overrides }
    if (o) next[id] = o; else delete next[id]
    set({ overrides: next })
  }

  const tiles = (group: 'always' | 'daily' | 'heavy', first?: ReactNode) => (
    <div className="tiles">
      {first}
      {APPLIANCES.filter(a => a.group === group).map(a => {
        const on = inp.selected.includes(a.id)
        const use = applianceUse(a.id, inp)
        const custom = !!inp.overrides[a.id]
        return (
          <div key={a.id} className={'tile' + (on ? ' on' : '')}>
            <button type="button" className="tilebtn" aria-pressed={on} onClick={() => toggle(a.id)}>
              <span className="tick"><Icon name="check" size={18} /></span>
              <Icon name={a.id} size={40} />
              <strong>{t.appliances[a.id]}</strong>
              <span className="meta">{group === 'always' ? fill(t.aboutWh, { wh: fmt(use.watts * 24) })
                : use.hours > 0 ? `${fmt(use.watts)} W · ${dur(use.hours)} ${t.perDay}` : t.notUsed}{custom ? ' *' : ''}</span>
            </button>
            {on && (editing === a.id
              ? <Adjust watts={use.watts} hours={use.hours} heavy={group === 'heavy'} allDay={group === 'always'}
                  onChange={o => setOverride(a.id, o)} onReset={() => setOverride(a.id, null)}
                  onDone={() => setEditing(null)} custom={custom} />
              : <button type="button" className="link" onClick={() => setEditing(a.id)}>{t.adjust}</button>)}
          </div>
        )
      })}
    </div>
  )

  return (
    <div className="app">
      <header className="top wrap">
        <img src={logo} alt="Super B" className="logo" />
        <span className="appname">{t.appName}</span>
      </header>

      <div className="wrap"><nav className="progress" aria-label="Steps">
        {STEP_GROUPS.map((g, gi) => {
          const cur = g.includes(step)
          const fill = cur ? (g.indexOf(step) + 1) / g.length : 0
          return (
            <button key={gi} type="button" disabled={g[0] > seen} aria-current={cur ? 'step' : undefined}
              className={cur ? 'cur' : g[0] <= seen ? 'done' : ''} onClick={() => go(g[0])}>
              <span className="bar" style={{ width: `${fill * 100}%` }} />
              <span className="n">{String(gi + 1).padStart(2, '0')}</span><span className="lbl">{t.steps[gi]}</span>
            </button>
          )
        })}
      </nav></div>

      <main className="main wrap">
        {step === 0 && (
          <section className="step">
            <Title text={t.vehicleTitle} />
            <p className="sub">{t.vehicleSub}</p>
            <div className="cards three">
              {(Object.keys(t.vehicles) as Vehicle[]).map(k => (
                <button key={k} type="button" className={'card' + (inp.vehicle === k ? ' on' : '')}
                  aria-pressed={inp.vehicle === k} onClick={() => { set({ vehicle: k }); doubleTap('v' + k, () => go(1)) }}>
                  <Icon name={k} size={60} />
                  <strong>{t.vehicles[k][0]}</strong>
                  <span>{t.vehicles[k][1]}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && (
          <section className="step">
            <Title text={t.travelTitle} />
            <p className="sub">{t.travelSub}</p>
            <div className="cards three">
              {(Object.keys(t.styles) as TravelStyle[]).map(k => (
                <button key={k} type="button" className={'card' + (inp.style === k ? ' on' : '')}
                  aria-pressed={inp.style === k} onClick={() => { set({ style: k }); doubleTap('s' + k, () => go(2)) }}>
                  <Icon name={k} size={56} />
                  <strong>{t.styles[k][0]}</strong>
                  <span>{t.styles[k][1]}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="step">
            <div className="introbox">
              <Title text={t.introTitle} />
              <p className="sub">{t.introSub}</p>
              <div className="intro">
                <div className="introcol">
                  <Icon name="campsite" size={48} />
                  <strong>{t.introGrid[0]}</strong>
                  <span>{t.introGrid[1]}</span>
                  <em>{t.introGrid[2]}</em>
                </div>
                <div className="introcol on">
                  <Icon name="offgrid" size={48} />
                  <strong>{t.introOff[0]}</strong>
                  <span>{t.introOff[1]}</span>
                  <em>{t.introOff[2]}</em>
                </div>
              </div>
              <div className="introacts">
                <button type="button" className="btn ghost" onClick={() => go(1)}>{t.back}</button>
                <button type="button" className="btn primary" onClick={() => go(3)}>{t.introCta}</button>
              </div>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="step">
            <Title text={t.alwaysTitle} />
            <p className="sub">{t.alwaysSub}</p>
            {tiles('always', (
              <div className={'tile' + (inp.fridge === 'compressor' ? ' on' : '')}>
                <button type="button" className="tilebtn" aria-pressed={inp.fridge === 'compressor'}
                  onClick={() => set({ fridge: inp.fridge === 'compressor' ? 'absorption' : 'compressor' })}>
                  <span className="tick"><Icon name="check" size={18} /></span>
                  <Icon name="f_compressor" size={40} />
                  <strong>{t.fridgeTile}</strong>
                  <span className="meta">{fill(t.aboutWh, { wh: fmt(fridgeWh(inp)) })}{inp.fridgeW ? ' *' : ''}</span>
                </button>
                {inp.fridge === 'compressor' && (editing === 'fridge'
                  ? <Adjust watts={Math.round(fridgeWh(inp) / 24)} hours={24} heavy={false} allDay custom={!!inp.fridgeW}
                      onChange={o => set({ fridgeW: o.watts })} onReset={() => set({ fridgeW: undefined })} onDone={() => setEditing(null)} />
                  : <button type="button" className="link" onClick={() => setEditing('fridge')}>{t.adjust}</button>)}
              </div>
            ))}
            <p className="hint below">{t.fridgeHint}</p>
          </section>
        )}

        {step === 4 && (
          <section className="step">
            <Title text={t.climateTitle} />
            {(['heat', 'cool'] as const).map(k => {
              const rel = k === 'heat' ? 'heating' : 'cooling'
              const need = k === 'heat' ? 'heatNeed' : 'coolNeed'
              return (
                <div key={k} className="climate">
                  <h3 className="q">{t.relyQ[k]}</h3>
                  <Rows<Reliance> value={inp[rel]} prefix={k + '_'} options={t.rely[k]} onChange={v => set({ [rel]: v } as Partial<Inputs>)} />
                  <h3 className="q sub2">{t.howOften}</h3>
                  <Rows<HeatNeed> value={inp[need]} prefix="n_" options={t.often} onChange={v => set({ [need]: v } as Partial<Inputs>)} />
                </div>
              )
            })}
          </section>
        )}

        {step === 5 && (
          <section className="step">
            <Title text={t.dailyTitle} />
            <p className="sub">{t.everydaySub}</p>
            {tiles('daily')}
          </section>
        )}

        {step === 6 && (
          <section className="step">
            <Title text={t.heavyTitle} />
            <p className="sub">{t.heavySub}</p>
            {tiles('heavy')}
          </section>
        )}

        {step === 7 && (
          <section className="step">
            <Title text={t.chargeTitle} />
            <p className="sub">{t.chargeSub}</p>
            <h3 className="q">{t.solarTitle}</h3>
            <Rows<SolarChoice> value={inp.solar} prefix="s_" cols={5} options={t.solars} onChange={v => set({ solar: v })} />
            <h3 className="q">{t.driveTitle}</h3>
            <Rows<Driving> value={inp.driving} prefix="d_" options={t.drives} onChange={v => set({ driving: v })} onDouble={() => go(8)} />
            <p className="hint below">{t.driveHint}</p>
          </section>
        )}

        {step === 8 && <ResultView res={res} inp={inp} set={set} />}
      </main>

      {step !== 2 && <footer className="navbar"><div className="wrap">
        {step > 0 ? <button type="button" className="btn ghost" onClick={() => go(step - 1)}>{t.back}</button> : <span />}
        {step < 8
          ? <button type="button" className="btn primary" onClick={() => go(step + 1)}>{step === 7 ? t.showAdvice : t.next}</button>
          : <button type="button" className="btn ghost" onClick={() => { setInp(initial); setSeen(0); go(0) }}>{t.startOver}</button>}
      </div></footer>}
    </div>
  )
}

// Durations under an hour read better in minutes: 0.1 h becomes 6 min
const dur = (h: number) => h < 1 ? `${Math.round(h * 60)} min` : `${h.toLocaleString('en-GB')} h`

function Stepper({ label, value, unit, step, min, max, onChange }: {
  label: string; value: number; unit: string; step: number; min: number; max: number; onChange: (v: number) => void
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step))
  return (
    <div className="stepper">
      <span className="slbl">{label}</span>
      <div className="sctl">
        <button type="button" aria-label={`${label} -`} onClick={() => onChange(clamp(value - step))}>−</button>
        <output>{unit === 'h' ? dur(value) : `${value.toLocaleString('en-GB')} ${unit}`}</output>
        <button type="button" aria-label={`${label} +`} onClick={() => onChange(clamp(value + step))}>+</button>
      </div>
    </div>
  )
}

function Adjust({ watts, hours, heavy, allDay, custom, onChange, onReset, onDone }: {
  watts: number; hours: number; heavy: boolean; allDay?: boolean; custom: boolean
  onChange: (o: Override) => void; onReset: () => void; onDone: () => void
}) {
  return (
    <div className="adjust">
      {allDay
        ? <Stepper label={t.avgPower} value={watts} unit="W" step={1} min={1} max={100}
            onChange={w => onChange({ watts: w, hours: 24 })} />
        : <Stepper label={t.power} value={watts} unit="W" step={heavy ? 100 : 5} min={heavy ? 100 : 5} max={heavy ? 3500 : 300}
            onChange={w => onChange({ watts: w, hours })} />}
      {!allDay && <Stepper label={t.hoursPerDay} value={hours} unit="h" step={hours < 1 || heavy ? 0.25 : 0.5} min={0} max={24}
        onChange={h => onChange({ watts, hours: h })} />}
      <div className="adjrow">
        {custom && <button type="button" className="link" onClick={onReset}>{t.reset}</button>}
        <button type="button" className="link" onClick={onDone}>{t.done}</button>
      </div>
    </div>
  )
}

const optName = (o: Option) => (o.count > 1 ? `${o.count}x ` : '') + o.battery.name

const optAh = (o: Option) => o.battery.ah * o.count
// Name on the card. The Ah figure sits right below it, so a single battery only needs its family name
const optLabel = (o: Option) => {
  const b = o.battery
  const fam = b.name.split(' ')[0]
  if (b.id === 'sduo') return (o.count > 1 ? `${o.count}x ` : '') + `${fam} Duo`
  return o.count > 1 ? `${o.count}x ${fam} ${b.ah} Ah` : fam
}

// One of the two close-call options: what it gives you, measured against what you need
function Option({ o, need, max, label, note, sub, primary, wide }: {
  o: Option; need: number; max: number; label: string; note: string; sub?: string; primary?: boolean; wide?: boolean
}) {
  const ah = optAh(o)
  const scale = Math.max(max, need) * 1.04
  const pos = need / scale
  const img = <div className="optimg"><img src={o.battery.image} alt={optName(o)} /></div>
  const name = <strong className="optname">{optLabel(o)}</strong>
  const rest = <>
    <div className="optfig"><strong>{fmt(ah)} Ah</strong><span>{note}</span></div>
    <div className="meter" aria-hidden="true">
      <div className="mfill" style={{ width: `${Math.min(ah / scale, 1) * 100}%` }} />
      <div className={'mneed' + (pos > .8 ? ' r' : pos < .2 ? ' l' : '')} style={{ left: `${pos * 100}%` }}><span>{fill(t.needMark, { ah: fmt(need) })}</span></div>
    </div>
    {sub && <p className="psub">{sub}</p>}
    <a className="btn ghost" href={o.battery.url} target="_blank" rel="noopener">{t.viewProduct}</a>
  </>
  return (
    <div className={'opt' + (primary ? ' primary' : '') + (wide ? ' wide' : '')}>
      <span className="optlabel">{label}</span>
      {wide
        ? <div className="widegrid">{img}<div className="optinfo">{name}{rest}</div></div>
        : <><div className="opthead">{img}{name}</div>{rest}</>}
    </div>
  )
}

const DEALER_URL = 'https://www.super-b.com/find-your-dealer'
const INFO_MAIL = 'info@super-b.com'

function ResultView({ res, inp, set }: { res: ReturnType<typeof calculate>; inp: Inputs; set: (p: Partial<Inputs>) => void }) {
  // Heating or cooling with a compressor off-grid is rare and easy to misread as use on
  // campsite power: flag it when it drives the advice, and let people switch it off.
  const [last, setLast] = useState<{ heatNeed: HeatNeed; coolNeed: HeatNeed }>({
    heatNeed: inp.heatNeed === 'none' ? 'few' : inp.heatNeed, coolNeed: inp.coolNeed === 'none' ? 'few' : inp.coolNeed })
  const heavyClimate = (['heating', 'cooling'] as const).filter(id => inp[id] === 'lot')
  const lead = res.lines[0]?.id
  const notice = (lead === 'heating' || lead === 'cooling') && inp[lead] === 'lot' ? lead : null
  const heavy = APPLIANCES.filter(a => a.group === 'heavy')
  const top = res.lines.slice(0, 5)
  const max = top[0]?.wh || 1
  const label = (id: string) => t.lines[id] ?? t.appliances[id] ?? id
  const days = res.days === 1 ? t.day : fill(t.daysN, { n: res.days })

  return (
    <section className="step result">
      <div className="heroText">
        <Title text={res.advice ? t.resultTitle : t.tooBigTitle} v={{ ah: fmt(res.neededAh) }} />
        <p className="sub">{res.advice ? fill(t.resultSub, { daily: fmt(res.dailyWh), days }) : t.tooBigSub}</p>
        {notice && <p className="notice">{t.climateNotice[notice]}</p>}
      </div>

      {res.advice && !res.careful && (
        <Option o={res.advice} need={res.neededAh} max={optAh(res.advice)} label={t.ourAdvice} wide primary
          note={fill(t.worryFreeNote, { ah: fmt(Math.max(0, optAh(res.advice) - res.neededAh)) })} />
      )}
      {res.advice && res.careful && (
        <div className="choice">
          <Option o={res.careful.option} need={res.neededAh} max={optAh(res.advice)} label={t.careful}
            note={fill(t.carefulNote, { pct: Math.min(99, Math.floor(optAh(res.careful.option) / res.neededAh * 100)) })} sub={t.carefulSub} />
          <Option o={res.advice} need={res.neededAh} max={optAh(res.advice)} label={t.worryFree}
            note={fill(t.worryFreeNote, { ah: fmt(optAh(res.advice) - res.neededAh) })} sub={t.worryFreeSub} primary />
        </div>
      )}

      <div className="panel">
        <span className="optlabel">{t.dayTitle}</span>
        <div className="facts">
          <div><span>{t.usePerDay}</span><strong>{fmt(res.dailyWh)} Wh</strong></div>
          <div><span>{t.chargePerDay}</span><strong>{fmt(res.chargeWh)} Wh</strong></div>
          <div><span>{t.daysWithout}</span><strong>{res.days}</strong></div>
        </div>
      </div>

      <div className="cols">
        <div className="panel">
          <span className="optlabel">{t.weighsTitle}</span>
          {top.map(l => (
            <div key={l.id} className="barrow">
              <div className="barhead"><span>{label(l.id)}</span><span>{fmt(l.wh)} Wh</span></div>
              <div className="track"><div className="fill" style={{ width: `${(l.wh / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="panel">
          <span className="optlabel">{t.whatIfTitle}</span>
          <p className="hint">{t.whatIfSub}</p>
          {heavyClimate.map(id => {
            const need = id === 'heating' ? 'heatNeed' : 'coolNeed'
            return (
              <label key={id} className="switch">
                <span>{t.climateSwitch[id]}</span>
                <input type="checkbox" checked={inp[need] !== 'none'}
                  onChange={e => {
                    if (!e.target.checked) setLast({ ...last, [need]: inp[need] })
                    set({ [need]: e.target.checked ? last[need] : 'none' } as Partial<Inputs>)
                  }} />
                <i aria-hidden="true" />
              </label>
            )
          })}
          {heavy.map(a => (
            <label key={a.id} className="switch">
              <span>{t.appliances[a.id]}</span>
              <input type="checkbox" checked={inp.selected.includes(a.id)}
                onChange={e => set({ selected: e.target.checked ? [...inp.selected, a.id] : inp.selected.filter(x => x !== a.id) })} />
              <i aria-hidden="true" />
            </label>
          ))}
        </div>
      </div>

      <p className="disclaimer">{t.disclaimer}</p>

      <div className="panel dealer">
        <H2 text={t.dealerTitle} />
        <p className="hint">{t.dealerSub}</p>
        <div className="cta">
          <a className="btn primary" href={DEALER_URL} target="_blank" rel="noopener">{t.findDealer}</a>
          <p>{t.questions} <a href={`mailto:${INFO_MAIL}`}>{INFO_MAIL}</a></p>
        </div>
      </div>
    </section>
  )
}
