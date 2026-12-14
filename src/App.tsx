import { useMemo, useRef, useState, type FormEvent } from 'react'
import { en as t } from './i18n/en'
import { Icon } from './components/Icons'
import logo from './assets/logo-white.png'
import {
  APPLIANCES, type ApplianceId, type Driving, type Fridge, type Heating,
  type Option, type Season, type SolarChoice, type TravelStyle, type Vehicle,
} from './data/config'
import { applianceUse, calculate, type Inputs, type Override } from './lib/calc'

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

// Option list with an icon and one line on what it means for the battery
function Rows<T extends string>({ value, options, onChange, prefix }: {
  value: T; options: Record<T, string[]>; onChange: (v: T) => void; prefix: string
}) {
  return (
    <div className="rows">
      {(Object.entries(options) as [T, string[]][]).map(([k, [name, line]]) => (
        <button key={k} type="button" className={'row' + (value === k ? ' on' : '')} aria-pressed={value === k} onClick={() => onChange(k)}>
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

function Segmented<T extends string>({ value, options, onChange, label, onDouble }: {
  value: T; options: [T, string][]; onChange: (v: T) => void; label: string; onDouble?: () => void
}) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([k, l]) => (
        <button key={k} type="button" role="radio" aria-checked={value === k}
          className={value === k ? 'on' : ''} onClick={() => { onChange(k); doubleTap(label + k, onDouble) }}>{l}</button>
      ))}
    </div>
  )
}

const initial: Inputs = {
  vehicle: 'motorhome', style: 'mix', season: 'summer', fridge: 'compressor', heating: 'gas',
  selected: APPLIANCES.filter(a => a.defaultOn).map(a => a.id),
  overrides: {}, solar: 'none', driving: 'some',
}

export default function App() {
  const [step, setStep] = useState(0)
  const [seen, setSeen] = useState(0)
  const [inp, setInp] = useState<Inputs>(initial)
  const [editing, setEditing] = useState<ApplianceId | null>(null)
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

  return (
    <div className="app">
      <header className="top wrap">
        <img src={logo} alt="Super B" className="logo" />
        <span className="appname">{t.appName}</span>
      </header>

      <div className="wrap"><nav className="progress" aria-label="Steps">
        {t.steps.map((s, i) => (
          <button key={s} type="button" disabled={i > seen} aria-current={i === step ? 'step' : undefined}
            className={i === step ? 'cur' : i <= seen ? 'done' : ''} onClick={() => go(i)}>
            <span className="n">{String(i + 1).padStart(2, '0')}</span><span className="lbl">{s}</span>
          </button>
        ))}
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
            <H2 text={t.seasonTitle} />
            <Segmented<Season> label={t.seasonTitle.replace(/\*/g, '')} value={inp.season}
              options={Object.entries(t.seasons) as [Season, string][]} onChange={v => set({ season: v })} onDouble={() => go(2)} />
          </section>
        )}

        {step === 2 && (
          <section className="step">
            <Title text={t.alwaysTitle} />
            <h3 className="q first">{t.fridge}</h3>
            <Rows<Fridge> value={inp.fridge} prefix="f_" options={t.fridges} onChange={v => set({ fridge: v })} />
            <h3 className="q">{t.heating}</h3>
            <Rows<Heating> value={inp.heating} prefix="h_" onChange={v => set({ heating: v })}
              options={inp.season === 'summer'
                ? { ...t.heatings, gas: [t.heatings.gas[0], t.notInSummer], diesel: [t.heatings.diesel[0], t.notInSummer] }
                : t.heatings} />
          </section>
        )}

        {step === 3 && (() => { const group = 'daily' as const; return (
          <section className="step">
            <Title text={t.dailyTitle} />
            <p className="sub">{t.everydaySub}</p>
            <div className="tiles">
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
                      <span className="meta">{use.hours > 0 ? `${fmt(use.watts)} W · ${use.hours} h ${t.perDay}` : t.notInSeason}{custom ? ' *' : ''}</span>
                    </button>
                    {on && (editing === a.id
                      ? <Adjust watts={use.watts} hours={use.hours} heavy={group === 'heavy'}
                          onChange={o => setOverride(a.id, o)} onReset={() => setOverride(a.id, null)}
                          onDone={() => setEditing(null)} custom={custom} />
                      : <button type="button" className="link" onClick={() => setEditing(a.id)}>{t.adjust}</button>)}
                  </div>
                )
              })}
            </div>
          </section>
        ) })()}

        {step === 4 && (() => { const group = 'heavy' as const; return (
          <section className="step">
            <Title text={t.heavyTitle} />
            <p className="sub">{t.heavySub}</p>
            <div className="tiles">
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
                      <span className="meta">{use.hours > 0 ? `${fmt(use.watts)} W · ${use.hours} h ${t.perDay}` : t.notInSeason}{custom ? ' *' : ''}</span>
                    </button>
                    {on && (editing === a.id
                      ? <Adjust watts={use.watts} hours={use.hours} heavy={group === 'heavy'}
                          onChange={o => setOverride(a.id, o)} onReset={() => setOverride(a.id, null)}
                          onDone={() => setEditing(null)} custom={custom} />
                      : <button type="button" className="link" onClick={() => setEditing(a.id)}>{t.adjust}</button>)}
                  </div>
                )
              })}
            </div>
          </section>
        ) })()}

        {step === 5 && (
          <section className="step">
            <Title text={t.chargeTitle} />
            <p className="sub">{t.chargeSub}</p>
            <h3 className="q">{t.solarTitle}</h3>
            <Segmented<SolarChoice> label={t.solarTitle} value={inp.solar}
              options={Object.entries(t.solars) as [SolarChoice, string][]} onChange={v => set({ solar: v })} />
            <h3 className="q">{t.driveTitle}</h3>
            <Segmented<Driving> label={t.driveTitle} value={inp.driving}
              options={Object.entries(t.drives) as [Driving, string][]} onChange={v => set({ driving: v })} onDouble={() => go(6)} />
            <p className="hint below">{t.driveHint}</p>
          </section>
        )}

        {step === 6 && <ResultView res={res} inp={inp} set={set} />}
      </main>

      <footer className="navbar"><div className="wrap">
        {step > 0 ? <button type="button" className="btn ghost" onClick={() => go(step - 1)}>{t.back}</button> : <span />}
        {step >= 2 && step <= 4 && <div className="tally" aria-live="polite"><span>{t.tally}</span><strong>{fmt(res.dailyWh)} Wh {t.perDay}</strong></div>}
        {step < 6
          ? <button type="button" className="btn primary" onClick={() => go(step + 1)}>{step === 5 ? t.showAdvice : t.next}</button>
          : <button type="button" className="btn ghost" onClick={() => { setInp(initial); setSeen(0); go(0) }}>{t.startOver}</button>}
      </div></footer>
    </div>
  )
}

function Stepper({ label, value, unit, step, min, max, onChange }: {
  label: string; value: number; unit: string; step: number; min: number; max: number; onChange: (v: number) => void
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step))
  return (
    <div className="stepper">
      <span className="slbl">{label}</span>
      <div className="sctl">
        <button type="button" aria-label={`${label} -`} onClick={() => onChange(clamp(value - step))}>−</button>
        <output>{value.toLocaleString('en-GB')} {unit}</output>
        <button type="button" aria-label={`${label} +`} onClick={() => onChange(clamp(value + step))}>+</button>
      </div>
    </div>
  )
}

function Adjust({ watts, hours, heavy, custom, onChange, onReset, onDone }: {
  watts: number; hours: number; heavy: boolean; custom: boolean
  onChange: (o: Override) => void; onReset: () => void; onDone: () => void
}) {
  return (
    <div className="adjust">
      <Stepper label={t.power} value={watts} unit="W" step={heavy ? 100 : 5} min={heavy ? 100 : 5} max={heavy ? 3500 : 300}
        onChange={w => onChange({ watts: w, hours })} />
      <Stepper label={t.hoursPerDay} value={hours} unit="h" step={hours < 1 || heavy ? 0.25 : 0.5} min={0} max={24}
        onChange={h => onChange({ watts, hours: h })} />
      <div className="adjrow">
        {custom && <button type="button" className="link" onClick={onReset}>{t.reset}</button>}
        <button type="button" className="link" onClick={onDone}>{t.done}</button>
      </div>
    </div>
  )
}

const optName = (o: Option) => (o.count > 1 ? `${o.count}x ` : '') + o.battery.name

function Product({ o, need, label }: { o: Option; need: number; label: string }) {
  const b = o.battery
  const total = b.ah * o.count
  const spare = fill(t.worryFreeNote, { ah: fmt(Math.max(0, total - need)) })
  return (
    <div className="product primary">
      <div className="pimg"><img src={b.image} alt={optName(o)} /></div>
      <div className="pbody">
        <span className="plabel">{label}</span>
        <strong className="pname">{optLabel(o)}</strong>
        <span className="ptag">{o.count > 1 ? fill(t.inTotal, { ah: fmt(total) }) + ', ' + spare : spare}</span>
        <a className="btn primary" href={b.url} target="_blank" rel="noopener">{t.viewProduct}</a>
      </div>
    </div>
  )
}

const optAh = (o: Option) => o.battery.ah * o.count
const optLabel = (o: Option) => {
  const b = o.battery
  const fam = b.name.split(' ')[0]
  return (o.count > 1 ? `${o.count}x ` : '') + (b.id === 'sduo' ? `${fam} Duo 460 Ah` : `${fam} ${b.ah} Ah`)
}

// One of the two close-call options: what it gives you, measured against what you need
function Option({ o, need, max, label, note, sub, primary }: {
  o: Option; need: number; max: number; label: string; note: string; sub: string; primary?: boolean
}) {
  const ah = optAh(o)
  const scale = Math.max(max, need) * 1.04
  return (
    <div className={'opt' + (primary ? ' primary' : '')}>
      <span className="optlabel">{label}</span>
      <div className="opthead">
        <div className="optimg"><img src={o.battery.image} alt={optName(o)} /></div>
        <strong className="optname">{optLabel(o)}</strong>
      </div>
      <div className="optfig"><strong>{fmt(ah)} Ah</strong><span>{note}</span></div>
      <div className="meter" aria-hidden="true">
        <div className="mfill" style={{ width: `${Math.min(ah / scale, 1) * 100}%` }} />
        <div className={'mneed' + (need / scale > .8 ? ' r' : need / scale < .2 ? ' l' : '')} style={{ left: `${need / scale * 100}%` }}><span>{fill(t.needMark, { ah: fmt(need) })}</span></div>
      </div>
      <p className="psub">{sub}</p>
      <a className={'btn ' + (primary ? 'primary' : 'ghost')} href={o.battery.url} target="_blank" rel="noopener">{t.viewProduct}</a>
    </div>
  )
}

function ResultView({ res, inp, set }: { res: ReturnType<typeof calculate>; inp: Inputs; set: (p: Partial<Inputs>) => void }) {
  const [sent, setSent] = useState(false)
  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
  const heavy = APPLIANCES.filter(a => a.group === 'heavy')
  const top = res.lines.slice(0, 3)
  const max = top[0]?.wh || 1
  const label = (id: string) => t.lines[id] ?? t.appliances[id] ?? id
  const days = res.days === 1 ? t.day : fill(t.daysN, { n: res.days })

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    const payload = {
      ...data, inputs: inp,
      result: { neededAh: Math.round(res.neededAh), advice: res.advice && optName(res.advice), careful: res.careful && optName(res.careful.option) },
    }
    if (endpoint) {
      try { await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }) } catch { /* shown as sent; retry handled server side */ }
    }
    setSent(true)
  }

  return (
    <section className="step result">
      <div className={'hero' + (res.careful || !res.advice ? ' solo' : '')}>
        <div className="heroText">
          <Title text={res.advice ? t.resultTitle : t.tooBigTitle} v={{ ah: fmt(res.neededAh) }} />
          <p className="sub">{res.advice ? fill(t.resultSub, { daily: fmt(res.dailyWh), days }) : t.tooBigSub}</p>
        </div>
        {res.advice && !res.careful && (
          <Product o={res.advice} need={res.neededAh} label={t.ourAdvice} />
        )}
      </div>

      {res.advice && res.careful && (
        <div className="choice">
          <Option o={res.careful.option} need={res.neededAh} max={optAh(res.advice)} label={t.careful}
            note={fill(t.carefulNote, { pct: Math.min(99, Math.floor(optAh(res.careful.option) / res.neededAh * 100)) })} sub={t.carefulSub} />
          <Option o={res.advice} need={res.neededAh} max={optAh(res.advice)} label={t.worryFree}
            note={fill(t.worryFreeNote, { ah: fmt(optAh(res.advice) - res.neededAh) })} sub={t.worryFreeSub} primary />
        </div>
      )}

      <div className="facts">
        <div><span>{t.usePerDay}</span><strong>{fmt(res.dailyWh)} Wh</strong></div>
        <div><span>{t.chargePerDay}</span><strong>{fmt(res.chargeWh)} Wh</strong></div>
        <div><span>{t.daysWithout}</span><strong>{res.days}</strong></div>
      </div>

      <div className="cols">
        <div className="block">
          <H2 text={t.weighsTitle} />
          {top.map(l => (
            <div key={l.id} className="barrow">
              <div className="barhead"><span>{label(l.id)}</span><span>{fmt(l.wh)} Wh</span></div>
              <div className="track"><div className="fill" style={{ width: `${(l.wh / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
        {(
          <div className="block">
            <H2 text={t.whatIfTitle} />
            <p className="hint">{t.whatIfSub}</p>
            {heavy.map(a => (
              <label key={a.id} className="switch">
                <span>{t.appliances[a.id]}</span>
                <input type="checkbox" checked={inp.selected.includes(a.id)}
                  onChange={e => set({ selected: e.target.checked ? [...inp.selected, a.id] : inp.selected.filter(x => x !== a.id) })} />
                <i aria-hidden="true" />
              </label>
            ))}
          </div>
        )}
      </div>

      <p className="disclaimer">{t.disclaimer}</p>

      <div className="contact">
        <H2 text={t.contactTitle} />
        <p className="hint">{t.contactSub}</p>
        {sent ? <p className="sent">{t.sent}</p> : (
          <form onSubmit={submit}>
            <div className="fields">
              <label>{t.name}<input name="name" required autoComplete="name" /></label>
              <label>{t.email}<input name="email" type="email" required autoComplete="email" /></label>
              <label>{t.country}
                <select name="country" defaultValue="">
                  <option value="" disabled>{t.select}</option>
                  {t.countries.map(c => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className="wide">{t.message}<textarea name="message" rows={3} /></label>
            </div>
            <label className="consent"><input type="checkbox" name="consent" required />{t.consent}</label>
            <button className="btn primary" type="submit">{t.send}</button>
            {!endpoint && <p className="hint small">{t.previewNote}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
