import { useEffect, useState, useRef, useMemo } from 'react'
import { supabase } from './supabaseClient'
import { LANGUAGES } from './languages'
import CommentSection, { ConstellationIcon } from './CommentSection'

const META = {
  article:  { label: 'Articles',  eyebrow: 'From the Observatory',  empty: 'No articles published yet.' },
  research: { label: 'Research',  eyebrow: 'Scientific Findings',   empty: 'No research published yet.' },
}

function ShareBar({ title }) {
  const [msg, setMsg] = useState('');

  const say = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(''), 2500);
  };

  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const ta = document.createElement('textarea');
        ta.value = window.location.href;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      say('Link copied');
    } catch {
      say('Could not copy');
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
        return;
      } catch {}
    }
    copy();
  };

  const btn = {
    font: 'inherit',
    fontSize: '0.95rem',
    padding: '9px 16px',
    border: '1px solid currentColor',
    borderRadius: '6px',
    background: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
  };

  return (
    <div style={{ display: 'flex', gap: 10, margin: '28px 0', flexWrap: 'wrap', fontFamily: 'inherit' }}>
      <button style={btn} onClick={copy}>Copy link</button>
      <button style={btn} onClick={share}>Share</button>
      <span role="status" aria-live="polite" style={{ fontSize: '0.85rem', opacity: 0.75, alignSelf: 'center' }}>
        {msg}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  WIDGET: Green aliens falling on modal open                        */
/* ------------------------------------------------------------------ */

function AlienSvg({ hue = 0 }) {
  const body = `hsl(${118 + hue}, 72%, 52%)`
  const stroke = `hsl(${130 + hue}, 35%, 20%)`
  return (
    <svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style={{ display: 'block' }}>
      <line x1="38" y1="26" x2="28" y2="8" stroke={stroke} strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="62" y1="26" x2="72" y2="8" stroke={stroke} strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="28" cy="8" r="3.5" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <circle cx="72" cy="8" r="3.5" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <path d="M32 76 Q22 84 20 98" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <circle cx="20" cy="99" r="3" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <path d="M68 76 Q78 68 84 56" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <circle cx="84" cy="55" r="3" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <path d="M40 98 L39 116" stroke={stroke} strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M60 98 L61 116" stroke={stroke} strokeWidth="1.5" strokeLinecap="round"/>
      <ellipse cx="38" cy="118" rx="5" ry="2.5" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="62" cy="118" rx="5" ry="2.5" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <path d="M34 64 Q32 64 32 68 L30 98 Q30 102 34 102 L66 102 Q70 102 70 98 L68 68 Q68 64 66 64 Z" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="50" cy="44" rx="24" ry="20" fill={body} stroke={stroke} strokeWidth="1.5"/>
      <ellipse cx="40" cy="44" rx="7.5" ry="9" fill="#0a1a0a"/>
      <ellipse cx="60" cy="44" rx="7.5" ry="9" fill="#0a1a0a"/>
      <circle cx="42.5" cy="41" r="2.5" fill="#ffffff"/>
      <circle cx="62.5" cy="41" r="2.5" fill="#ffffff"/>
      <path d="M44 57 Q50 60 56 57" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

function MeteorOverlay() {
  const [gone, setGone] = useState(false)
  const [fading, setFading] = useState(false)

  const [reduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const [meteors] = useState(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    const count = isMobile ? 40 : 70
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      top: -20 + Math.random() * 60,
      left: -20 + Math.random() * 90,
      length: (isMobile ? 40 : 70) + Math.random() * (isMobile ? 60 : 140),
      angle: 32 + Math.random() * 25,
      delay: Math.random() * 2.8,
      duration: 0.9 + Math.random() * 1.1,
      hue: 195 + Math.random() * 40,
    }))
  })

  useEffect(() => {
    if (reduced) { setGone(true); return }
    const fadeT = setTimeout(() => setFading(true), 4600)
    const goneT = setTimeout(() => setGone(true), 5600)
    return () => { clearTimeout(fadeT); clearTimeout(goneT) }
  }, [reduced])

  if (gone || reduced) return null

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 450, overflow: 'hidden', opacity: fading ? 0 : 1, transition: 'opacity 1s ease' }}>
      {meteors.map(m => (
        <div
          key={m.id}
          style={{
            position: 'absolute',
            top: `${m.top}%`,
            left: `${m.left}%`,
            width: m.length,
            height: 2,
            background: `linear-gradient(to right, hsla(${m.hue}, 90%, 75%, 0) 0%, hsla(${m.hue}, 90%, 85%, 0.85) 60%, #ffffff 100%)`,
            borderRadius: '2px',
            filter: `drop-shadow(0 0 4px hsla(${m.hue}, 90%, 80%, 0.9))`,
            '--angle': `${m.angle}deg`,
            animation: `meteorFall ${m.duration}s linear ${m.delay}s forwards`,
            opacity: 0,
          }}
        />
      ))}
      <style>{`
        @keyframes meteorFall {
          0%   { transform: rotate(var(--angle)) translateX(0); opacity: 0; }
          10%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: rotate(var(--angle)) translateX(180vw); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

function GreenAliensOverlay() {
  const [gone, setGone] = useState(false)
  const [fading, setFading] = useState(false)

  const [reduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const [aliens] = useState(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
    const count = isMobile ? 22 : 32
    return Array.from({ length: count }, (_, i) => {
      const size = (isMobile ? 20 : 28) + Math.random() * (isMobile ? 16 : 26)
      return {
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.4,
        duration: 1.8 + Math.random() * 1.2,
        size,
        sway: (Math.random() - 0.5) * 240,
        rotStart: (Math.random() - 0.5) * 30,
        rotEnd: (Math.random() - 0.5) * 60,
        flip: Math.random() > 0.5 ? 1 : -1,
        hue: Math.floor(Math.random() * 30) - 15,
      }
    })
  })

  useEffect(() => {
    if (reduced) { setGone(true); return }
    const fadeT = setTimeout(() => setFading(true), 4200)
    const goneT = setTimeout(() => setGone(true), 5200)
    return () => { clearTimeout(fadeT); clearTimeout(goneT) }
  }, [reduced])

  if (gone || reduced) return null

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 450, overflow: 'hidden', opacity: fading ? 0 : 1, transition: 'opacity 1s ease' }}>
      {aliens.map(a => (
        <div key={a.id} style={{ position: 'absolute', top: '-160px', left: `${a.left}%`, marginLeft: -a.size / 2, width: a.size, height: a.size * 1.4, transform: `scaleX(${a.flip})` }}>
          <div style={{ width: '100%', height: '100%', '--sway': `${a.sway}px`, '--rot-start': `${a.rotStart}deg`, '--rot-end': `${a.rotEnd}deg`, animation: `alienFall ${a.duration}s linear ${a.delay}s forwards` }}>
            <AlienSvg hue={a.hue} />
          </div>
        </div>
      ))}
      <style>{`
        @keyframes alienFall {
          0%   { transform: translate(0, 0) rotate(var(--rot-start)); opacity: 0; }
          8%   { opacity: 1; }
          88%  { opacity: 1; }
          100% { transform: translate(var(--sway), 120vh) rotate(var(--rot-end)); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  WIDGET: Build-the-green color mixer                               */
/* ------------------------------------------------------------------ */

function ColorMixerWidget() {
  const [temp, setTemp] = useState(4240)
  const [activeLines, setActiveLines] = useState({
    sodium: true,
    calcium: true,
    hydrogen: false,
    helium: false,
    lithium: false,
  })

  const LINES = {
    sodium:   { label: 'Na I',   color: '#ff6677', lines: [5890, 5896], strength: 0.85, width: 130 },
    calcium:  { label: 'Ca II',  color: '#aa88ff', lines: [3934, 3968], strength: 0.90, width: 110 },
    hydrogen: { label: 'H I',    color: '#88ddff', lines: [6563, 4861, 4340], strength: 0.65, width: 90 },
    helium:   { label: 'He I',   color: '#ffcc88', lines: [5876, 4471], strength: 0.45, width: 70 },
    lithium:  { label: 'Li I',   color: '#88ff99', lines: [6708], strength: 0.55, width: 80 },
  }

  function planck(lambdaNm, T) {
    const l = lambdaNm * 1e-9
    const h = 6.626e-34, c = 2.998e8, k = 1.381e-23
    return (2 * h * c * c) / (Math.pow(l, 5) * (Math.exp((h * c) / (l * k * T)) - 1))
  }

  function cmf(lambdaNm) {
    const l = lambdaNm
    const x =
      1.056 * Math.exp(-0.5 * Math.pow((l - 599.8) / 37.9, 2)) +
      0.362 * Math.exp(-0.5 * Math.pow((l - 442.0) / 16.0, 2)) -
      0.065 * Math.exp(-0.5 * Math.pow((l - 501.1) / 20.4, 2))
    const y =
      0.821 * Math.exp(-0.5 * Math.pow((l - 568.8) / 46.9, 2)) +
      0.286 * Math.exp(-0.5 * Math.pow((l - 530.9) / 16.3, 2))
    const z =
      1.217 * Math.exp(-0.5 * Math.pow((l - 437.0) / 11.8, 2)) +
      0.681 * Math.exp(-0.5 * Math.pow((l - 459.0) / 26.0, 2))
    return { x, y, z }
  }

  function spectrumToRgb(points) {
    let X = 0, Y = 0, Z = 0
    for (const p of points) {
      const c = cmf(p.lambda)
      X += p.flux * c.x
      Y += p.flux * c.y
      Z += p.flux * c.z
    }
    let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z
    let g = -0.9689 * X + 1.8758 * Y + 0.0415 * Z
    let b = 0.0557 * X - 0.2040 * Y + 1.0570 * Z
    const mx = Math.max(r, g, b, 0.0001)
    r /= mx; g /= mx; b /= mx
    const gam = v => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055
    return {
      r: Math.round(Math.min(255, Math.max(0, gam(Math.max(0, r)) * 255))),
      g: Math.round(Math.min(255, Math.max(0, gam(Math.max(0, g)) * 255))),
      b: Math.round(Math.min(255, Math.max(0, gam(Math.max(0, b)) * 255))),
    }
  }

  const spectrum = useMemo(() => {
    const pts = []
    for (let lambda = 3500; lambda <= 8000; lambda += 10) {
      let flux = planck(lambda, temp)
      for (const [key, cfg] of Object.entries(LINES)) {
        if (!activeLines[key]) continue
        for (const lineLambda of cfg.lines) {
          const dip = cfg.strength * Math.exp(-Math.pow(lambda - lineLambda, 2) / (2 * Math.pow(cfg.width, 2)))
          flux *= (1 - dip)
        }
      }
      pts.push({ lambda, flux })
    }
    const peak = Math.max(...pts.map(p => p.flux))
    return pts.map(p => ({ lambda: p.lambda, flux: p.flux / peak }))
  }, [temp, activeLines])

  const baseline = useMemo(() => {
    const pts = []
    for (let lambda = 3500; lambda <= 8000; lambda += 10) {
      pts.push({ lambda, flux: planck(lambda, temp) })
    }
    const peak = Math.max(...pts.map(p => p.flux))
    return pts.map(p => ({ lambda: p.lambda, flux: p.flux / peak }))
  }, [temp])

  const rgb = useMemo(() => spectrumToRgb(spectrum), [spectrum])
  const baselineRgb = useMemo(() => spectrumToRgb(baseline), [baseline])

  const W = 620, H = 220
  const padL = 40, padR = 12, padT = 20, padB = 32
  const innerW = W - padL - padR
  const innerH = H - padT - padB
  const lamMin = 3500, lamMax = 8000
  const xOf = lam => padL + ((lam - lamMin) / (lamMax - lamMin)) * innerW
  const yOf = f => padT + (1 - f) * innerH

  const spectrumPath = spectrum.map((p, i) =>
    (i === 0 ? 'M' : 'L') + xOf(p.lambda).toFixed(1) + ' ' + yOf(p.flux).toFixed(1)
  ).join(' ')
  const baselinePath = baseline.map((p, i) =>
    (i === 0 ? 'M' : 'L') + xOf(p.lambda).toFixed(1) + ' ' + yOf(p.flux).toFixed(1)
  ).join(' ')

  const activeLinePositions = []
  for (const [key, cfg] of Object.entries(LINES)) {
    if (!activeLines[key]) continue
    for (const l of cfg.lines) {
      activeLinePositions.push({ key, label: cfg.label, color: cfg.color, lambda: l })
    }
  }

  const rgbCss = `rgb(${rgb.r},${rgb.g},${rgb.b})`
  const baseCss = `rgb(${baselineRgb.r},${baselineRgb.g},${baselineRgb.b})`

  return (
    <div style={{ border: '1px solid rgba(100,140,255,0.2)', borderRadius: 16, padding: 20, margin: '28px 0', background: 'rgba(8,12,40,0.6)' }}>

      <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(120,160,255,0.6)', marginBottom: 10 }}>
        Spectrum Lab · How a star's color is calculated
      </div>

      <div style={{ background: 'rgba(80,110,200,0.08)', border: '1px solid rgba(100,140,255,0.18)', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(140,170,255,0.6)', marginBottom: 6 }}>
          What to do
        </div>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: 'rgba(190,210,255,0.8)', lineHeight: 1.7 }}>
          <li>Look at the plot. It shows the star's light across visible wavelengths (3500 to 8000 Å). Higher = brighter at that color.</li>
          <li>Toggle an element below. A dip appears at specific wavelengths. That element is absorbing light at those colors.</li>
          <li>Watch the swatch on the bottom left. That's the color your eye would actually see. The one on the right is what temperature alone would give, with no absorption.</li>
          <li>Drag the temperature slider. Cooler = redder baseline. Hotter = bluer. Notice how temperature alone never produces green.</li>
        </ol>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'baseline', marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ color: '#e8f0ff', fontSize: '1rem', fontFamily: 'Georgia, serif' }}>
          Surface temperature: <span style={{ fontFamily: 'monospace', color: '#aac4ff' }}>{temp}</span> K
        </div>
        <input
          type="range"
          min={3200}
          max={6500}
          step={50}
          value={temp}
          onChange={e => setTemp(parseInt(e.target.value))}
          style={{ flex: 1, minWidth: 160, accentColor: '#5577ff', cursor: 'pointer' }}
        />
      </div>

      <div style={{ fontSize: '0.72rem', color: 'rgba(140,170,255,0.55)', marginBottom: 8 }}>
        Elements in the atmosphere (click to turn on or off):
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {Object.entries(LINES).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            aria-pressed={activeLines[key]}
            onClick={() => setActiveLines(a => ({ ...a, [key]: !a[key] }))}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 20,
              fontSize: '0.75rem',
              fontFamily: 'inherit',
              cursor: 'pointer',
              background: activeLines[key] ? `${cfg.color}22` : 'rgba(80,110,200,0.08)',
              border: `1px solid ${activeLines[key] ? cfg.color + 'aa' : 'rgba(100,140,255,0.2)'}`,
              color: activeLines[key] ? cfg.color : 'rgba(180,200,255,0.55)',
              transition: 'all 0.2s',
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: activeLines[key] ? cfg.color : 'transparent', border: `1px solid ${cfg.color}`, flexShrink: 0 }} />
            {cfg.label}
            <span style={{ fontFamily: 'monospace', fontSize: '0.65rem', opacity: 0.7 }}>
              {cfg.lines.join(', ')} Å
            </span>
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', background: 'rgba(2,3,15,0.6)', borderRadius: 8, marginBottom: 12 }}>
        <defs>
          <linearGradient id="spectrumFill" x1="0" x2="1">
            <stop offset="0%" stopColor="#4040ff" stopOpacity="0.15" />
            <stop offset="20%" stopColor="#4060ff" stopOpacity="0.2" />
            <stop offset="40%" stopColor="#40ff60" stopOpacity="0.2" />
            <stop offset="60%" stopColor="#ffdd40" stopOpacity="0.2" />
            <stop offset="80%" stopColor="#ff8040" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ff4040" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        <rect x={xOf(4000)} y={padT} width={xOf(5000) - xOf(4000)} height={innerH} fill="#4466ff" opacity="0.08" />
        <rect x={xOf(5000)} y={padT} width={xOf(6000) - xOf(5000)} height={innerH} fill="#44ff66" opacity="0.08" />
        <rect x={xOf(6000)} y={padT} width={xOf(7000) - xOf(6000)} height={innerH} fill="#ff5544" opacity="0.08" />

        {[0, 0.25, 0.5, 0.75, 1].map(v => (
          <line key={v} x1={padL} x2={W - padR} y1={yOf(v)} y2={yOf(v)} stroke="rgba(100,140,255,0.08)" strokeDasharray="2 3" />
        ))}
        {[4000, 4500, 5000, 5500, 6000, 6500, 7000, 7500, 8000].map(l => (
          <g key={l}>
            <line x1={xOf(l)} x2={xOf(l)} y1={padT} y2={padT + innerH} stroke="rgba(100,140,255,0.06)" />
            <text x={xOf(l)} y={H - 10} textAnchor="middle" fill="rgba(140,170,255,0.5)" fontSize="9" fontFamily="monospace">{l}</text>
          </g>
        ))}
        <text x={padL - 6} y={padT + 10} textAnchor="end" fill="rgba(140,170,255,0.5)" fontSize="9" fontFamily="monospace">1.0</text>
        <text x={padL - 6} y={padT + innerH} textAnchor="end" fill="rgba(140,170,255,0.5)" fontSize="9" fontFamily="monospace">0.0</text>
        <text x={padL - 6} y={padT + innerH / 2 + 3} textAnchor="end" fill="rgba(140,170,255,0.4)" fontSize="8">flux</text>
        <text x={W - padR} y={H - 10} textAnchor="end" fill="rgba(140,170,255,0.4)" fontSize="8">Å</text>

        <path d={baselinePath} fill="none" stroke="rgba(180,200,255,0.35)" strokeWidth="1" strokeDasharray="3 3" />
        <path d={`${spectrumPath} L ${xOf(lamMax)} ${yOf(0)} L ${xOf(lamMin)} ${yOf(0)} Z`} fill="url(#spectrumFill)" />
        <path d={spectrumPath} fill="none" stroke="#aac4ff" strokeWidth="1.5" />

        {activeLinePositions.map((p, i) => (
          <g key={`${p.key}-${p.lambda}-${i}`}>
            <line x1={xOf(p.lambda)} x2={xOf(p.lambda)} y1={padT} y2={padT + innerH} stroke={p.color} strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
            <text x={xOf(p.lambda)} y={padT + 10 + (i % 2) * 12} textAnchor="middle" fill={p.color} fontSize="9" fontFamily="monospace" opacity="0.85">{p.label}</text>
          </g>
        ))}

        <text x={xOf(4500)} y={padT + innerH - 6} textAnchor="middle" fill="rgba(100,140,255,0.5)" fontSize="8">blue</text>
        <text x={xOf(5500)} y={padT + innerH - 6} textAnchor="middle" fill="rgba(100,255,120,0.5)" fontSize="8">green</text>
        <text x={xOf(6500)} y={padT + innerH - 6} textAnchor="middle" fill="rgba(255,120,100,0.5)" fontSize="8">red</text>
      </svg>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ flex: '1 1 140px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(140,170,255,0.55)' }}>What your eye sees</div>
          <div style={{ height: 48, borderRadius: 8, background: rgbCss, boxShadow: `0 0 24px ${rgbCss}66`, border: '1px solid rgba(255,255,255,0.1)' }} />
          <div style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'rgba(200,215,255,0.7)' }}>rgb({rgb.r}, {rgb.g}, {rgb.b})</div>
        </div>
        <div style={{ flex: '1 1 140px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(140,170,255,0.55)' }}>Temperature alone</div>
          <div style={{ height: 48, borderRadius: 8, background: baseCss, border: '1px solid rgba(255,255,255,0.1)', opacity: 0.85 }} />
          <div style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'rgba(200,215,255,0.7)' }}>rgb({baselineRgb.r}, {baselineRgb.g}, {baselineRgb.b})</div>
        </div>
      </div>

      <div style={{ fontSize: '0.72rem', color: 'rgba(150,180,255,0.55)', margin: 0, fontStyle: 'italic', lineHeight: 1.6 }}>
        <div style={{ color: 'rgba(170,195,255,0.7)', fontStyle: 'normal', marginBottom: 6 }}>
          What an astronomer actually does:
        </div>
        A star's spectrum is a smooth temperature curve with narrow dips wherever atoms in the atmosphere absorb light. Astronomers fit this shape to a model atmosphere to measure the star's temperature, surface gravity, and chemical abundances. Then they convolve the fitted spectrum with the human eye's color response to predict what an observer would see.
        <div style={{ marginTop: 6 }}>
          For WD J1330+6435: sodium's pressure-broadened lines remove the yellow-orange, calcium's H and K lines remove the violet. What is left concentrates in the green.
        </div>
      </div>
    </div>
  )
}
/* ------------------------------------------------------------------ */
/*  WIDGET: Cosmic crime scene                                        */
/* ------------------------------------------------------------------ */

function CrimeSceneWidget() {
  const [stage, setStage] = useState(0)
  const [autoPlayed, setAutoPlayed] = useState(false)
  const [playKey, setPlayKey] = useState(0)
  const timersRef = useRef([])
  const ref = useRef(null)

  const [reduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  const [debris] = useState(() =>
    Array.from({ length: 10 }, (_, i) => ({
      id: i,
      startX: 250 + Math.random() * 90,
      startY: 30 + Math.random() * 160,
      endX: 80 + (Math.random() * 40 - 20),
      endY: 110 + (Math.random() * 40 - 20),
      r: 1.8 + Math.random() * 1.6,
      fill: ['#a8c0ff', '#7fa0e0', '#d8e4ff'][i % 3],
    }))
  )

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  const play = () => {
    clearTimers()
    setStage(0)
    setPlayKey(k => k + 1)
    timersRef.current.push(setTimeout(() => setStage(1), 1400))
    timersRef.current.push(setTimeout(() => setStage(2), 3000))
  }

  const jumpTo = (s) => {
    clearTimers()
    setStage(s)
  }

  useEffect(() => {
    if (reduced) { setStage(2); return }
    if (autoPlayed) return
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAutoPlayed(true)
          play()
          io.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [autoPlayed, reduced])

  useEffect(() => () => clearTimers(), [])

  const stageLabel = [
    'A rocky body drifts too close',
    'Gravity shreds it into debris',
    'Debris falls onto the white dwarf',
  ][stage]

  return (
    <div
      ref={ref}
      style={{
        border: '1px solid rgba(100,140,255,0.2)',
        borderRadius: '16px',
        padding: '16px',
        margin: '28px 0',
        background: 'rgba(8,12,40,0.6)',
        overflow: 'hidden',
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
        gap: '10px',
      }}>
        <div style={{
          fontSize: '0.7rem',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: 'rgba(120,160,255,0.6)',
        }}>
          The cosmic crime scene
        </div>
        {!reduced && (
          <button
            type="button"
            onClick={play}
            style={{
              background: 'rgba(80,110,200,0.15)',
              border: '1px solid rgba(100,140,255,0.3)',
              color: 'rgba(200,220,255,0.9)',
              padding: '4px 10px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.72rem',
              fontFamily: 'inherit',
            }}
          >
            ↻ Replay
          </button>

        )}
      </div>

      <svg key={playKey} viewBox="0 0 400 220" style={{ width: '100%', height: 'auto', display: 'block' }} aria-hidden="true">
        <defs>
          <radialGradient id="wd-glow">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#c8d8ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c8d8ff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="80" cy="110" r="70" fill="url(#wd-glow)" style={{ opacity: stage >= 2 ? 0.95 : 0.5, transition: 'opacity 0.9s ease' }} />
        <circle cx="80" cy="110" r="10" fill="#f0f4ff" />

        <ellipse cx="80" cy="110" rx="220" ry="120" fill="none" stroke="rgba(100,140,255,0.18)" strokeDasharray="3 6" style={{ opacity: stage === 0 ? 1 : 0.25, transition: 'opacity 0.8s' }} />

        <g style={{ opacity: stage === 0 ? 1 : 0, transition: 'opacity 0.6s ease' }}>
          <circle cx="290" cy="110" r="14" fill="#5a8de8" />
          <circle cx="285" cy="105" r="4" fill="#7fb0ff" opacity="0.7" />
        </g>

        <g style={{ opacity: stage >= 1 ? 1 : 0, transition: 'opacity 0.6s ease' }}>
          {debris.map(d => {
            const x = stage >= 2 ? d.endX : d.startX
            const y = stage >= 2 ? d.endY : d.startY
            return (
              <circle
                key={d.id}
                r={d.r}
                fill={d.fill}
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                  transition: 'transform 1.5s cubic-bezier(.4,.1,.6,.9)',
                }}
              />
            )
          })}
        </g>
      </svg>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '10px',
        gap: '12px',
        flexWrap: 'wrap',
      }}>
        <div style={{ fontSize: '0.82rem', color: 'rgba(200,215,255,0.85)' }}>{stageLabel}</div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[0, 1, 2].map(i => (
            <button
              key={i}
              type="button"
              onClick={() => jumpTo(i)}
              aria-label={`Jump to stage ${i + 1}`}
              aria-pressed={stage === i}
              style={{
                width: '32px',
                height: '6px',
                borderRadius: '3px',
                background: i <= stage ? 'rgba(120,160,255,0.9)' : 'rgba(120,160,255,0.2)',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                transition: 'background 0.4s',
              }}
            />
          ))}
        </div>
      </div>

      <p style={{
        fontSize: '0.72rem',
        color: 'rgba(150,180,255,0.55)',
        margin: '12px 0 0',
        fontStyle: 'italic',
        lineHeight: 1.6,
      }}>
        A rocky body is torn apart by the white dwarf's gravity; then the debris accretes onto the star,
        carrying calcium, sodium, and lithium into its atmosphere.
      </p>
    </div>
  )
}

/* ── Exposure Lab: physical detector simulation ──────────────── */

const EXP_DETECTORS = {
  plate: {
    label: '1889 plate',
    qe: 0.03,
    reciprocity: 0.85,
    fullWell: 90000,
    note: 'violet-weighted, 3% QE, reciprocity failure',
  },
  ccd: {
    label: 'Modern CCD',
    qe: 0.80,
    reciprocity: 1.0,
    fullWell: 90000,
    note: 'panchromatic, 80% QE, linear response',
  },
}

const EXP_SOURCES = {
  crescent:   { mag: -4.0, extended: true,  label: 'Crescent' },
  earthshine: { mag: 4.5,  extended: true,  label: 'Earthshine' },
  venus:      { mag: -4.7, extended: false, label: 'Venus' },
  brightStar: { mag: 1.0,  extended: false, label: 'Bright star' },
  faintStar:  { mag: 6.0,  extended: false, label: 'Faint star' },
  sky:        { mag: 18.0, extended: true,  label: 'Sky' },
}

const EXP_AREA = Math.PI * Math.pow(50.8 / 2, 2)
const EXP_THROUGHPUT = 0.6
const EXP_E_PH = (6.626e-27 * 2.998e10) / 5500e-8
const EXP_F_NU_0 = 3.6e-9
const EXP_BAND = 1000

function expRate(mag, qe, extended) {
  const fnu = EXP_F_NU_0 * Math.pow(10, -0.4 * mag)
  const photons = (fnu * EXP_BAND) / EXP_E_PH
  const base = photons * EXP_AREA * EXP_THROUGHPUT * qe
  return extended ? base : base / 10
}

function expSignal(mag, t, det, extended) {
  const teff = Math.pow(t, det.reciprocity)
  const e = expRate(mag, det.qe, extended) * teff
  return Math.min(e, det.fullWell)
}

function expDisplay(e, well) {
  return Math.min(1, Math.pow(e / well, 0.35))
}

function ImpossibleExposureWidget() {
  const [logT, setLogT] = useState(1)
  const [detKey, setDetKey] = useState('plate')

  const det = EXP_DETECTORS[detKey]
  const t = Math.pow(10, logT)

  const D = useMemo(() => {
    const out = {}
    for (const [k, s] of Object.entries(EXP_SOURCES)) {
      const e = expSignal(s.mag, t, det, s.extended)
      out[k] = { e, d: expDisplay(e, det.fullWell) }
    }
    return out
  }, [t, det])

  const crescentBlown = D.crescent.d > 0.97
  const venusVisible = D.venus.d > 0.15
  const starsVisible = D.faintStar.d > 0.08
  const skyWashed = D.sky.d > 0.45

  let verdict
  if (!crescentBlown && !starsVisible) verdict = 'Clean crescent. No stars. The sky is black.'
  else if (crescentBlown && !starsVisible) verdict = 'The crescent is blown out. Still no stars.'
  else if (crescentBlown && starsVisible && !skyWashed) verdict = 'Stars appear. The crescent is a white blob.'
  else if (crescentBlown && starsVisible && skyWashed) verdict = 'The sky itself is washing out. Faint stars are fading.'
  else verdict = 'The sky is a grey field. The stars are gone.'

  let expLabel
  if (t < 0.01) expLabel = (t * 1000).toFixed(2) + ' ms'
  else if (t < 1) expLabel = (t * 1000).toFixed(0) + ' ms'
  else if (t < 60) expLabel = t.toFixed(1) + ' s'
  else if (t < 3600) expLabel = (t / 60).toFixed(1) + ' min'
  else expLabel = (t / 3600).toFixed(1) + ' h'

  const skyR = Math.round(2 + D.sky.d * 120)
  const skyG = Math.round(3 + D.sky.d * 140)
  const skyB = Math.round(15 + D.sky.d * 180)

  const MX = 480
  const MY = 110
  const MR = 32
  const haloR = MR + 14 + Math.min(120, D.crescent.d * 90)
  const haloOp = 0.05 + Math.min(0.75, D.crescent.d * 0.8)
  const earthR = Math.round(16 + D.earthshine.d * 130)
  const earthG = Math.round(20 + D.earthshine.d * 110)
  const earthB = Math.round(34 + D.earthshine.d * 90)

  const STAR_POSITIONS = [
    [80, 40], [140, 90], [220, 50], [300, 100], [380, 35],
    [560, 60], [620, 120], [700, 45], [760, 95],
    [100, 160], [200, 180], [340, 170], [600, 170], [720, 180],
  ]
  const stars = STAR_POSITIONS.map(([x, y], i) => {
    const s = i < 9 ? D.brightStar : D.faintStar
    return { x, y, d: s.d }
  })

  return (
    <div style={{ border: '1px solid rgba(100,140,255,0.2)', borderRadius: 16, padding: 20, margin: '28px 0', background: 'rgba(8,12,40,0.6)' }}>
      <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(120,160,255,0.6)', marginBottom: 10 }}>
        Exposure Lab · Why this sky cannot be photographed in one frame
      </div>

      <div style={{ background: 'rgba(80,110,200,0.08)', border: '1px solid rgba(100,140,255,0.18)', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
        <div style={{ fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(140,170,255,0.6)', marginBottom: 6 }}>
          What to do
        </div>
        <ol style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: 'rgba(190,210,255,0.8)', lineHeight: 1.7 }}>
          <li>Drag the exposure slider. The image simulates one photograph of the same sky.</li>
          <li>At short exposure the crescent is clean, but no stars appear.</li>
          <li>At long exposure stars appear, but the crescent blows out into a white blob.</li>
          <li>No setting shows the crescent, the stars, and a dark sky at once. The painting shows all three.</li>
        </ol>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {Object.entries(EXP_DETECTORS).map(([k, d]) => (
          <button
            key={k}
            type="button"
            aria-pressed={detKey === k}
            onClick={() => setDetKey(k)}
            style={{
              padding: '6px 12px',
              borderRadius: 20,
              fontSize: '0.75rem',
              fontFamily: 'inherit',
              cursor: 'pointer',
              background: detKey === k ? 'rgba(120,160,255,0.22)' : 'rgba(80,110,200,0.08)',
              border: '1px solid ' + (detKey === k ? 'rgba(140,180,255,0.6)' : 'rgba(100,140,255,0.2)'),
              color: detKey === k ? '#d8e4ff' : 'rgba(180,200,255,0.6)',
            }}
          >
            {d.label}
          </button>
        ))}
      </div>
      <div style={{ fontSize: '0.68rem', color: 'rgba(140,170,255,0.5)', marginBottom: 12, fontStyle: 'italic' }}>
        {det.note}
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'baseline', marginBottom: 12, flexWrap: 'wrap' }}>
        <div style={{ color: '#e8f0ff', fontSize: '0.95rem', fontFamily: 'Georgia, serif' }}>
          Exposure: <span style={{ fontFamily: 'monospace', color: '#aac4ff' }}>{expLabel}</span>
        </div>
        <input
          type="range"
          min={-3}
          max={4.5}
          step={0.05}
          value={logT}
          onChange={e => setLogT(parseFloat(e.target.value))}
          style={{ flex: 1, minWidth: 160, accentColor: '#5577ff', cursor: 'pointer' }}
        />
      </div>

      <svg viewBox="0 0 800 220" style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8, marginBottom: 12 }}>
        <defs>
          <radialGradient id="exp-halo">
            <stop offset="0%" stopColor="#fff8e0" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#ffe8a0" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ffe8a0" stopOpacity="0" />
          </radialGradient>
          <mask id="exp-crescent-mask">
            <circle cx={MX} cy={MY} r={MR} fill="white" />
            <circle cx={MX + MR * 0.8} cy={MY} r={MR * 1.1} fill="black" />
          </mask>
        </defs>

        <rect x="0" y="0" width="800" height="220" fill={'rgb(' + skyR + ',' + skyG + ',' + skyB + ')'} />

        {stars.map((s, i) => {
          if (s.d < 0.005) return null
          const r = 0.8 + s.d * 3.5
          return (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r={r * 2.8} fill="#ffffff" opacity={s.d * 0.07} />
              <circle cx={s.x} cy={s.y} r={r} fill="#ffffff" opacity={Math.min(1, s.d * 1.3)} />
            </g>
          )
        })}

        <circle cx={MX} cy={MY} r={haloR} fill="url(#exp-halo)" opacity={haloOp} />
        <circle cx={MX} cy={MY} r={MR} fill={'rgb(' + earthR + ',' + earthG + ',' + earthB + ')'} />
        <circle cx={MX} cy={MY} r={MR} fill="#fff8e0" mask="url(#exp-crescent-mask)" opacity={Math.min(1, D.crescent.d * 1.4)} />
        {D.crescent.d > 0.95 && (
          <circle cx={MX} cy={MY} r={MR + 3} fill="#ffffff" opacity={Math.min(1, (D.crescent.d - 0.95) * 12)} />
        )}

        {venusVisible && (
          <g>
            <circle cx="180" cy="160" r={6 + D.venus.d * 16} fill="#fffbe0" opacity={D.venus.d * 0.35} />
            <circle cx="180" cy="160" r={1.5 + D.venus.d * 3} fill="#ffffff" opacity={Math.min(1, D.venus.d * 1.6)} />
          </g>
        )}

        {skyWashed && (
          <rect x="0" y="0" width="800" height="220" fill="#ffd080" opacity={(D.sky.d - 0.45) * 0.5} />
        )}

        <rect x="0" y="205" width="800" height="15" fill="#020308" opacity="0.8" />
      </svg>

      <div style={{ fontSize: '0.82rem', color: 'rgba(200,215,255,0.85)', marginBottom: 10, fontStyle: 'italic' }}>
        {verdict}
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
        {[
          { label: 'Crescent', note: crescentBlown ? 'blown out' : D.crescent.d > 0.3 ? 'sharp' : 'faint', warn: crescentBlown },
          { label: 'Earthshine', note: D.earthshine.d > 0.2 ? 'visible' : 'hidden', good: D.earthshine.d > 0.2 },
          { label: 'Venus', note: venusVisible ? 'visible' : 'hidden', good: venusVisible },
          { label: 'Stars', note: starsVisible ? 'visible' : 'hidden', good: starsVisible },
          { label: 'Sky', note: skyWashed ? 'washed out' : D.sky.d > 0.15 ? 'deep blue' : 'black', warn: skyWashed },
        ].map(item => (
          <div key={item.label} style={{ flex: '1 1 90px', background: 'rgba(80,110,200,0.08)', border: '1px solid rgba(100,140,255,0.15)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(140,170,255,0.55)', marginBottom: 3 }}>{item.label}</div>
            <div style={{ fontSize: '0.78rem', color: item.warn ? '#ffa080' : item.good ? '#a0ffb0' : 'rgba(200,215,255,0.7)' }}>{item.note}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '0.72rem', color: 'rgba(150,180,255,0.55)', fontStyle: 'italic', lineHeight: 1.6 }}>
        The painting shows the crescent, the earthshine, the haloed stars, Venus, and a dark blue sky, all at once. A single exposure could not capture that. This proves that the painting is a composite of what separate exposures each show.
        <br /><br />
        Model note: brightness ratios come from V-band magnitudes and a simplified photon-counting model. The 1889 plate is approximated with 3% quantum efficiency, violet-weighted sensitivity, and Schwarzschild reciprocity failure. The CCD uses 80% QE and a linear response.
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Existing components                                               */
/* ------------------------------------------------------------------ */

function PostCard({ post, lang, onClick }) {
  const t = post.translations?.[lang.code] || post.translations?.en || {}
  const title = t.title || 'Untitled'
  const excerpt = (t.excerpt || t.body || '').slice(0, 180)
  const date = new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  return (
    <article
      onClick={() => onClick(post)}
      style={{ background: 'rgba(8,12,40,0.7)', border: '1px solid rgba(80,110,200,0.15)', borderRadius: '16px', overflow: 'hidden', cursor: 'pointer', transition: 'all 0.3s', direction: lang.dir, display: 'flex',
    flexDirection: 'column',
    height: '100%' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(120,160,255,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(80,110,200,0.15)'; e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {post.cover_image && (
        <div style={{ width: '100%', background: 'rgba(0,0,0,0.2)', aspectRatio: '1 / 1', overflow: 'hidden' }}>
          <img src={post.cover_image} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>
      )}
      <div style={{ padding: '24px', display: 'flex',
flexDirection: 'column',
flex: 1 }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: post.series ? 'linear-gradient(135deg, rgba(100,140,255,0.28), rgba(60,90,200,0.14))' : 'linear-gradient(135deg, rgba(100,140,255,0.20), rgba(60,90,200,0.10))', border: `1px solid ${post.series ? 'rgba(140,180,255,0.45)' : 'rgba(130,170,255,0.42)'}`, color: post.series ? '#d8e4ff' : '#d0deff', fontSize: '0.68rem', letterSpacing: '0.06em', padding: '4px 10px', borderRadius: '20px', boxShadow: post.series ? '0 0 10px rgba(100,140,255,0.18)' : '0 0 10px rgba(100,140,255,0.18)' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: post.series ? '#aac4ff' : '#aac4ff', boxShadow: post.series ? '0 0 6px #aac4ff' : '0 0 6px #aac4ff', flexShrink: 0 }} />
            <span>{post.series ? `${post.series}${post.part_number ? ` · Part ${post.part_number}` : ''}` : 'White Dwarfs'}</span>
          </div>
          <time style={{ color: 'rgba(120,160,255,0.5)', fontSize: '0.68rem', letterSpacing: '0.1em' }}>{date}</time>
        </div>
        <h2 style={{ color: '#e8f0ff', fontSize: '1.25rem', fontFamily: 'Georgia, serif', fontWeight: 400, margin: '0 0 12px', lineHeight: 1.3 }}>{title}</h2>
        {excerpt && <p style={{ color: 'rgba(170,190,240,0.65)', fontSize: '0.85rem', lineHeight: 1.7, margin: '0 0 16px' }}>{excerpt}{excerpt.length >= 180 ? '…' : ''}</p>}
        <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', alignItems: 'center', gap: 12 }}>
  {post.comment_count > 0 && (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(140,170,255,0.55)', fontSize: '0.75rem' }}>
      <ConstellationIcon size={13} />
      {post.comment_count}
    </div>
  )}
  <span style={{ color: 'rgba(120,160,255,0.7)', fontSize: '0.8rem' }}>Read →</span>
</div>
      </div>
    </article>
  )
}

function renderArticleParts(body) {
  const regex = /\{\{WIDGET:([a-z0-9-]+)\}\}/g
  const parts = []
  let lastIndex = 0
  let m
  while ((m = regex.exec(body)) !== null) {
    if (m.index > lastIndex) {
      parts.push({ type: 'html', content: body.slice(lastIndex, m.index) })
    }
    parts.push({ type: 'widget', name: m[1] })
    lastIndex = regex.lastIndex
  }
  if (lastIndex < body.length) {
    parts.push({ type: 'html', content: body.slice(lastIndex) })
  }
  return parts
}

function WidgetByName({ name }) {
  if (name === 'color-mixer') return <ColorMixerWidget />
  if (name === 'crime-scene') return <CrimeSceneWidget />
  if (name === 'impossible-exposure') return <ImpossibleExposureWidget/>
  return null
}

function PostModal({ post, lang, onClose, posts, onNavigate }) {
  const t = post.translations?.[lang.code] || post.translations?.en || {}
  const title = t.title || 'Untitled'
  const excerpt = t.excerpt || ''
  const body = t.body || ''
  const date = new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  const seriesSiblings = post.series
    ? posts.filter(p => p.series === post.series).sort((a, b) => (a.part_number || 0) - (b.part_number || 0))
    : []
  const idx = seriesSiblings.findIndex(p => p.id === post.id)
  const prevPost = idx > 0 ? seriesSiblings[idx - 1] : null
  const nextPost = idx >= 0 && idx < seriesSiblings.length - 1 ? seriesSiblings[idx + 1] : null

  const [commentsOpen, setCommentsOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,10,0.85)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: 'clamp(16px,6vw,48px) clamp(8px,3vw,24px)' }}>
     {body.includes('{{WIDGET:meteor-shower}}') && <MeteorOverlay />}
     {body.includes('{{WIDGET:color-mixer}}') && <GreenAliensOverlay />}
      <div onClick={e => e.stopPropagation()} style={{ background: 'rgba(4,6,26,0.98)', border: '1px solid rgba(100,140,255,0.2)', borderRadius: '20px', maxWidth: '1100px', width: '100%', position: 'relative', boxShadow: '0 24px 80px rgba(0,0,60,0.7)', overflow: 'hidden', direction: lang.dir }}>
               <button onClick={onClose} style={{ position: 'absolute', top: '16px', left: '16px', background: 'rgba(8,12,40,0.85)', border: '1px solid rgba(100,140,255,0.35)', color: 'rgba(200,220,255,0.9)', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'inherit', zIndex: 11, backdropFilter: 'blur(8px)' }}>← Back</button>
        <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(80,110,200,0.15)', border: '1px solid rgba(100,140,255,0.2)', color: 'rgba(200,220,255,0.7)', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '0.9rem', zIndex: 10 }}>✕</button>
        {post.cover_image && (
          <img src={post.cover_image} alt={title} style={{ width: '100%', maxWidth: '850px', height: 'auto', display: 'block', margin: '0 auto' }} />
        )}
        <div style={{ padding: 'clamp(20px,5vw,40px) clamp(16px,5vw,48px) clamp(28px,7vw,56px)' }}>
          {post.series && (
            <div style={{ display: 'inline-block', background: 'rgba(100,140,255,0.15)', border: '1px solid rgba(100,140,255,0.3)', color: '#aac4ff', fontSize: '0.72rem', letterSpacing: '0.06em', padding: '4px 12px', borderRadius: '20px', marginBottom: '14px' }}>
              {post.series}{post.part_number ? ` · Part ${post.part_number} of ${seriesSiblings.length}` : ''}
            </div>
          )}
          <time style={{ color: 'rgba(120,160,255,0.5)', fontSize: '0.72rem', letterSpacing: '0.12em', display: 'block', marginBottom: '10px' }}>{date}</time>
          <h1 style={{ color: '#fff', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontFamily: 'Georgia, serif', fontWeight: 300, margin: '0 0 32px', lineHeight: 1.2 }}>{title}</h1>

          {excerpt && (
            <p style={{ color: 'rgba(170,190,240,0.7)', fontSize: '1.05rem', lineHeight: 1.7, fontStyle: 'italic', margin: '-16px 0 32px' }}>
              {excerpt}
            </p>
          )}
<ShareBar title={title} />
          <div style={{ color: 'rgba(190,210,255,0.85)', fontSize: '1rem', lineHeight: 1.85 }}>
            {renderArticleParts(body).map((part, i) =>
              part.type === 'html' ? (
                <div key={i} dangerouslySetInnerHTML={{ __html: part.content.replace(/\n/g, '<br/>') }} />
              ) : (
                <WidgetByName key={i} name={part.name} />
              )
            )}
          </div>

          <div style={{ marginTop: 40, display: 'flex', justifyContent: 'flex-start' }}>
            <button
              onClick={() => setCommentsOpen(o => !o)}
              style={{
                background: 'rgba(80,110,200,0.1)',
                border: '1px solid rgba(100,140,255,0.25)',
                color: 'rgba(200,220,255,0.85)',
                padding: '10px 18px',
                borderRadius: 10,
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontFamily: 'inherit',
              }}
            >
              💬 {commentsOpen ? 'Hide comments' : 'Comments'}
            </button>
          </div>

          <CommentSection
            targetType="article"
            targetId={post.id}
            open={commentsOpen}
            onClose={() => setCommentsOpen(false)}
          />

          {(prevPost || nextPost) && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '40px', paddingTop: '24px', borderTop: '1px solid rgba(80,110,200,0.15)' }}>
              {prevPost ? (
                <button onClick={() => onNavigate(prevPost)} style={{ background: 'rgba(80,110,200,0.1)', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(200,220,255,0.85)', padding: '10px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'inherit', textAlign: 'left' }}>
                  ← Part {prevPost.part_number}
                </button>
              ) : <span />}
              {nextPost ? (
                <button onClick={() => onNavigate(nextPost)} style={{ background: 'rgba(80,110,200,0.1)', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(200,220,255,0.85)', padding: '10px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'inherit', textAlign: 'right' }}>
                  Part {nextPost.part_number} →
                </button>
              ) : <span />}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PostsPage({ type, onBack }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [lang, setLang] = useState(LANGUAGES[0])
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [selected, setSelected] = useState(null)
  const meta = META[type] || META.article

  useEffect(() => {
    async function load() {
      setLoading(true)
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('type', type)
        .eq('published', true)
        .order('created_at', { ascending: false })
      if (!error) setPosts(data || [])
      setLoading(false)
    }
    load()
  }, [type])

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <header style={{ position: 'sticky', top: 0, zIndex: 100, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', rowGap: '8px', padding: '14px clamp(14px,4vw,48px)', background: 'rgba(2,3,15,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(80,110,200,0.12)' }}>
        <button onClick={onBack} style={{ background: 'transparent', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(180,200,255,0.7)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'inherit' }}>← Solar System</button>
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowLangMenu(s => !s)} style={{ background: 'rgba(80,110,200,0.1)', border: '1px solid rgba(100,140,255,0.25)', color: 'rgba(200,220,255,0.85)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'inherit', minWidth: '140px', textAlign: 'left' }}>
            {lang.name} ▾
          </button>
          {showLangMenu && (
            <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', background: 'rgba(4,6,26,0.98)', border: '1px solid rgba(100,140,255,0.2)', borderRadius: '12px', padding: '8px', zIndex: 200, maxHeight: 'none', overflowY: 'auto', minWidth: '180px', boxShadow: '0 16px 48px rgba(0,0,60,0.6)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px' }}>
              {LANGUAGES.map(l => (
                <button key={l.code} onClick={() => { setLang(l); setShowLangMenu(false) }}
                  style={{ background: l.code === lang.code ? 'rgba(100,140,255,0.2)' : 'transparent', border: 'none', color: l.code === lang.code ? '#c8d8ff' : 'rgba(180,200,255,0.7)', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', textAlign: 'left', fontFamily: 'inherit' }}>
                  {l.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <div style={{ textAlign: 'center', padding: 'clamp(48px,10vw,80px) clamp(16px,4vw,48px) 48px' }}>
        <div style={{ color: 'rgba(120,160,255,0.6)', fontSize: '0.75rem', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '16px' }}>{meta.eyebrow}</div>
        <h1 style={{ color: '#fff', fontSize: 'clamp(2.5rem,6vw,5rem)', fontFamily: 'Georgia, serif', fontWeight: 300, letterSpacing: '0.06em', margin: '0 0 24px' }}>{meta.label}</h1>
        <div style={{ width: '48px', height: '1px', background: 'linear-gradient(to right, transparent, rgba(120,160,255,0.5), transparent)', margin: '0 auto' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(320px,100%), 1fr))', gap: '20px', padding: '0 clamp(16px,4vw,48px) 48px', maxWidth: '1280px', margin: '0 auto' }}>
        {loading && [1,2,3].map(i => <div key={i} style={{ height: '240px', borderRadius: '16px', background: 'rgba(20,30,80,0.4)' }} />)}
        {!loading && posts.length === 0 && <div style={{ gridColumn: '1/-1', textAlign: 'center', color: 'rgba(150,180,255,0.35)', padding: '80px 0' }}>{meta.empty}</div>}
        {!loading && posts.map(post => <PostCard key={post.id} post={post} lang={lang} onClick={setSelected} />)}
      </div>

      {selected && <PostModal post={selected} lang={lang} onClose={() => setSelected(null)} posts={posts} onNavigate={setSelected} />}
    </div>
  )
}