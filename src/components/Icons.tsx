import type { ReactElement } from 'react'
// Line icons, 48x48 grid, stroke follows currentColor.
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

const paths: Record<string, ReactElement> = {
  heat_none: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M13.5 34.5l21-21" /></g>),
  cool_none: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M13.5 34.5l21-21" /></g>),
  heat_little: (<g {...P}><path d="M24 43c-7 0-11-5-11-11 0-7 6-10 7-18 4 3 6 7 6 11 2-1 3-3 3-5 4 3 6 8 6 12 0 6-4 11-11 11z" /></g>),
  heat_lot: (<g {...P}><rect x="6" y="10" width="36" height="12" rx="2" /><path d="M10 18h28" /><path d="M17 28c-2 2-2 4 0 6s2 4 0 6M24 28c-2 2-2 4 0 6s2 4 0 6M31 28c-2 2-2 4 0 6s2 4 0 6" /></g>),
  cool_little: (<g {...P}><circle cx="24" cy="24" r="3" /><path d="M24 21c-2-6 0-12 6-12 4 0 4 6-3 12M27 25c6-1 11 3 9 8-2 3-7 1-10-5M21 25c-4 5-11 6-12 1-1-4 4-6 11-3" /><circle cx="24" cy="24" r="17" /></g>),
  cool_lot: (<g {...P}><rect x="6" y="10" width="36" height="12" rx="2" /><path d="M10 18h28" /><path d="M24 27v14M18 30l12 8M30 30l-12 8" /></g>),
  freezer: (<g {...P}><rect x="10" y="8" width="28" height="32" rx="2" /><path d="M10 16h28M24 21v14M18 24l12 8M30 24l-12 8" /></g>),
  router: (<g {...P}><rect x="8" y="28" width="32" height="10" rx="2" /><path d="M14 33h.5M19 33h.5M16 28l-4-14M32 28l4-14" /><path d="M20 18a6 6 0 0 1 8 0M17 14a10 10 0 0 1 14 0" /></g>),
  inverter: (<g {...P}><rect x="8" y="10" width="32" height="28" rx="2" /><path d="M14 20h8M18 16v8M26 30c2-4 4-4 6 0s4 4 6 0" /><path d="M8 24h32" /></g>),
  kettle: (<g {...P}><path d="M13 40h22l-2-22H15z" /><path d="M15 18h18M20 18v-4h8v4M33 22h4a4 4 0 0 1 0 8h-3" /></g>),
  microwave: (<g {...P}><rect x="5" y="11" width="38" height="26" rx="2" /><rect x="9" y="15" width="22" height="18" rx="1" /><path d="M37 17v.5M37 22v.5M35 28h4" /></g>),
  ebike: (<g {...P}><circle cx="11" cy="32" r="7" /><circle cx="37" cy="32" r="7" /><path d="M11 32l8-13h12l6 13M19 19l7 13h-15M29 13h5M26 32l5-13" /></g>),
  s_none: (<g {...P}><path d="M13 13h26l-4 23H9z M11 24.5h26 M26 13l-4 23" /><path d="M6 42L42 6" /></g>),
  s_small: (<g {...P}><path d="M13 13h26l-4 23H9z M11 24.5h26 M26 13l-4 23" /></g>),
  s_medium: (<g {...P}><path d="M6 12h17l-3 24H3z M4.5 24h17 M28 12h17l-3 24H25z M26.5 24h17" /></g>),
  s_large: (<g {...P}><path d="M4.5 12h11.5l-2.5 24H2z M3.2 24h11.5 M19.5 12h11.5l-2.5 24H17z M18.2 24h11.5 M34.5 12h11.5l-2.5 24H32z M33.2 24h11.5" /></g>),
  s_unknown: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M19.5 19.5a4.5 4.5 0 1 1 6.3 4.1c-1.2.6-1.8 1.4-1.8 2.9v1M24 32.5v.5" /></g>),
  d_most: (<g {...P}><rect x="8" y="10" width="32" height="30" rx="2" /><path d="M8 18h32M16 6v8M32 6v8" /><circle cx="16" cy="26" r="2" fill="currentColor" /><circle cx="24" cy="26" r="2" fill="currentColor" /><circle cx="32" cy="26" r="2" fill="currentColor" /><circle cx="16" cy="33" r="2" fill="currentColor" /><circle cx="24" cy="33" r="2" fill="currentColor" /></g>),
  d_some: (<g {...P}><rect x="8" y="10" width="32" height="30" rx="2" /><path d="M8 18h32M16 6v8M32 6v8" /><circle cx="16" cy="26" r="2" fill="currentColor" /><circle cx="24" cy="26" r="2" fill="currentColor" /><circle cx="32" cy="26" r="2" /><circle cx="16" cy="33" r="2" /><circle cx="24" cy="33" r="2" /></g>),
  d_rarely: (<g {...P}><rect x="8" y="10" width="32" height="30" rx="2" /><path d="M8 18h32M16 6v8M32 6v8" /><circle cx="16" cy="26" r="2" /><circle cx="24" cy="26" r="2" /><circle cx="32" cy="26" r="2" /><circle cx="16" cy="33" r="2" /><circle cx="24" cy="33" r="2" /></g>),
  n_none: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M24 9v3M24 36v3M9 24h3M36 24h3" /></g>),
  n_few: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M24 24V9A15 15 0 0 1 39.00 24.00z" fill="currentColor" fillOpacity={0.45} /><path d="M24 9v3M24 36v3M9 24h3M36 24h3" /></g>),
  n_evenings: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M24 24V9A15 15 0 1 1 15.18 36.14z" fill="currentColor" fillOpacity={0.45} /><path d="M24 9v3M24 36v3M9 24h3M36 24h3" /></g>),
  n_allday: (<g {...P}><circle cx="24" cy="24" r="15" /><circle cx="24" cy="24" r="15" fill="currentColor" fillOpacity={0.45} /><path d="M24 9v3M24 36v3M9 24h3M36 24h3" /></g>),
  f_compressor: (<g {...P}><rect x="13" y="5" width="22" height="38" rx="2" /><path d="M13 18h22M29 10v4M29 22v5" /><path d="M22 29v10M18 31.5l8 5M26 31.5l-8 5" /></g>),
  f_absorption: (<g {...P}><rect x="13" y="5" width="22" height="38" rx="2" /><path d="M13 18h22M29 10v4M29 22v5" /><path d="M22 40c-3 0-4.5-2-4.5-4.5 0-3 3-4 3-8 2 1 4 4 4 6 1-1 1-2 1-3 1.5 1.5 1.5 3.5 1.5 5 0 2.5-2 4.5-5 4.5z" /></g>),
  f_none: (<g {...P}><rect x="13" y="5" width="22" height="38" rx="2" /><path d="M13 18h22M29 10v4M29 22v5" /><path d="M8 44L40 4" /></g>),
  h_gas: (<g {...P}><path d="M24 43c-7 0-11-5-11-11 0-7 6-10 7-18 4 3 6 7 6 11 2-1 3-3 3-5 4 3 6 8 6 12 0 6-4 11-11 11z" /></g>),
  h_diesel: (<g {...P}><path d="M24 5c6 9 11 15 11 23a11 11 0 0 1-22 0c0-8 5-14 11-23z" /><path d="M19 30a5 5 0 0 0 5 5" /></g>),
  h_electric: (<g {...P}><path d="M18 5v9M30 5v9M13 14h22v7a11 11 0 0 1-22 0z" /><path d="M24 32v11" /></g>),
  h_none: (<g {...P}><circle cx="24" cy="24" r="15" /><path d="M13.5 34.5l21-21" /></g>),
  van: (<g {...P}><path d="M6 33V17a3 3 0 0 1 3-3h20l9 8h3a2 2 0 0 1 2 2v9h-4" /><path d="M6 33h5m9 0h12" /><circle cx="15.5" cy="34" r="4" /><circle cx="36.5" cy="34" r="4" /><path d="M29 14v8h9M11 19h12v5H11z" /></g>),
  motorhome: (<g {...P}><path d="M4 33V12a2 2 0 0 1 2-2h26a2 2 0 0 1 2 2v6h4l6 7v8h-3" /><path d="M4 33h6m9 0h15" /><circle cx="14.5" cy="34" r="4" /><circle cx="38.5" cy="34" r="4" /><path d="M9 16h9v6H9zM23 16h6v17" /><path d="M34 18v7h10" /></g>),
  large: (<g {...P}><path d="M2 33V11a2 2 0 0 1 2-2h36a3 3 0 0 1 3 2l3 9v13h-3" /><path d="M2 33h5m9 0h8m9 0h7" /><circle cx="11.5" cy="34" r="4" /><circle cx="28.5" cy="34" r="4" /><circle cx="38" cy="34" r="0" /><path d="M7 15h8v6H7zM19 15h8v6h-8zM31 15h7v18M38 15h4l2 6h-6" /></g>),
  campsite: (<g {...P}><path d="M8 38h32M16 38V24l8-6 8 6v14" /><path d="M22 38v-7h4v7" /><path d="M36 14v10M33 17h6M33 21h6" /><path d="M36 24v4a3 3 0 0 1-3 3h-1" /></g>),
  mix: (<g {...P}><path d="M6 38h36" /><path d="M10 38V27l6-5 6 5v11" /><circle cx="33" cy="16" r="5" /><path d="M33 6v3M33 23v3M23 16h3M40 16h3M26 9l2 2M38 21l2 2M26 23l2-2M38 11l2-2" /><path d="M28 38l5-8 5 8" /></g>),
  offgrid: (<g {...P}><path d="M4 38l12-18 7 10 6-8 15 16z" /><circle cx="35" cy="11" r="4" /></g>),
  lights: (<g {...P}><path d="M18 30a10 10 0 1 1 12 0v4H18z" /><path d="M19 38h10M21 42h6" /></g>),
  pump: (<g {...P}><path d="M24 8s-9 11-9 18a9 9 0 0 0 18 0c0-7-9-18-9-18z" /><path d="M20 27a4 4 0 0 0 4 4" /></g>),
  phones: (<g {...P}><rect x="15" y="6" width="18" height="36" rx="3" /><path d="M22 37h4" /></g>),
  laptop: (<g {...P}><rect x="10" y="11" width="28" height="19" rx="2" /><path d="M5 35h38l-3 4H8z" /></g>),
  tv: (<g {...P}><rect x="6" y="10" width="36" height="23" rx="2" /><path d="M18 40h12M24 33v7" /></g>),
  fan: (<g {...P}><circle cx="24" cy="24" r="3" /><path d="M24 21c0-8 9-10 10-4 1 5-7 7-10 4zM27 24c8 0 10 9 4 10-5 1-7-7-4-10zM24 27c0 8-9 10-10 4-1-5 7-7 10-4zM21 24c-8 0-10-9-4-10 5-1 7 7 4 10z" /></g>),
  starlink: (<g {...P}><path d="M10 20a22 22 0 0 1 28 0" /><path d="M15 25a15 15 0 0 1 18 0" /><path d="M20 30a8 8 0 0 1 8 0" /><circle cx="24" cy="35" r="1.5" /></g>),
  coffee: (<g {...P}><path d="M10 18h22v10a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" /><path d="M32 21h3a4 4 0 0 1 0 8h-3" /><path d="M16 8c0 3 3 3 3 6M23 8c0 3 3 3 3 6" /><path d="M8 41h28" /></g>),
  airfryer: (<g {...P}><path d="M12 12a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v26H12z" /><path d="M12 24h24" /><path d="M20 30h8" /><circle cx="24" cy="16" r="3" /><path d="M14 42h4M30 42h4" /></g>),
  induction: (<g {...P}><rect x="6" y="10" width="36" height="28" rx="3" /><circle cx="18" cy="22" r="6" /><circle cx="32" cy="26" r="4" /><path d="M12 33h4" /></g>),
  hairdryer: (<g {...P}><path d="M8 14h18a8 8 0 0 1 0 16h-6" /><path d="M8 14v16h12" /><path d="M20 30l-3 12h-5l2-12" /><path d="M36 18h6M36 22h6M36 26h6" /></g>),
  airco: (<g {...P}><rect x="6" y="10" width="36" height="14" rx="2" /><path d="M12 19h24" /><path d="M14 30l-2 6M24 30v8M34 30l2 6" /></g>),
  check: (<g {...P}><path d="M14 25l7 7 13-15" /></g>),
}

export function Icon({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}
