// components/UI.jsx

export function Badge({ children, color = 'blue' }) {
  const map = {
    blue:   ['#0d2137', '#58a6ff', '#1f4068'],
    green:  ['#1a4424', '#3fb950', '#1e5a28'],
    purple: ['#1e1035', '#bc8cff', '#3a1a6e'],
    orange: ['#2a1f04', '#d29922', '#4a3508'],
    teal:   ['#0a2820', '#39d353', '#0e4030'],
    red:    ['#2d0f0e', '#f85149', '#5a1a18'],
  };
  const [bg, text, border] = map[color] || map.blue;
  return (
    <span style={{
      display: 'inline-block', padding: '3px 11px',
      borderRadius: 6, fontSize: 12, fontWeight: 600,
      margin: '3px', background: bg, color: text,
      border: `1px solid ${border}`,
      fontFamily: 'var(--font-mono)',
    }}>{children}</span>
  );
}

export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 12, padding: '22px',
      ...style,
    }}>{children}</div>
  );
}

export function SectionTitle({ icon, children, color = 'var(--blue)' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      marginBottom: 14,
    }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{
        color, fontSize: 11, fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        textTransform: 'uppercase', letterSpacing: '0.12em',
      }}>{children}</span>
    </div>
  );
}

export function Spinner({ size = 18, color = 'var(--blue)' }) {
  return (
    <div style={{
      width: size, height: size, flexShrink: 0,
      border: `2px solid ${color}30`,
      borderTop: `2px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin .7s linear infinite',
    }} />
  );
}

export function StepRow({ icon, label, sub, state }) {
  const s = {
    done:    { bg: 'var(--green-dim)', border: 'var(--green)', lc: 'var(--green)', sc: '#1e5a28' },
    active:  { bg: 'var(--blue-dim)',  border: 'var(--blue)',  lc: 'var(--blue)', sc: 'var(--text-3)' },
    pending: { bg: 'transparent',      border: 'var(--border)', lc: 'var(--text-3)', sc: 'var(--bg-base)' },
  }[state] || {};
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '13px 18px', borderRadius: 10,
      background: s.bg, border: `1px solid ${s.border}`,
      transition: 'all .4s ease',
    }}>
      <span style={{ fontSize: 20 }}>{state === 'done' ? '✅' : icon}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13, color: s.lc }}>{label}</div>
        <div style={{ fontSize: 11, color: s.sc, marginTop: 2, fontFamily: 'var(--font-mono)' }}>
          {state === 'done' ? 'completed' : sub}
        </div>
      </div>
      {state === 'active' && <Spinner />}
    </div>
  );
}

export function Btn({ children, onClick, disabled, variant = 'primary', style }) {
  const v = {
    primary:   { background: 'linear-gradient(135deg,#238636,#2ea043)', color: '#fff', border: 'none' },
    secondary: { background: 'var(--bg-raised)', color: 'var(--text-2)', border: '1px solid var(--border-hi)' },
    blue:      { background: 'linear-gradient(135deg,#1f6feb,#388bfd)', color: '#fff', border: 'none' },
  }[variant];
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...v, padding: '12px 30px', borderRadius: 8,
      fontSize: 14, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? .45 : 1, fontFamily: 'var(--font-sans)',
      transition: 'opacity .2s, transform .1s',
      ...style,
    }}>{children}</button>
  );
}

export function AlertBox({ children, type = 'error' }) {
  const t = {
    error:   ['var(--red-dim)',    'var(--red)',    '❌'],
    warning: ['var(--orange-dim)', 'var(--orange)', '⚠️'],
    info:    ['var(--blue-dim)',   'var(--blue)',   'ℹ️'],
    success: ['var(--green-dim)',  'var(--green)',  '✅'],
  }[type];
  return (
    <div style={{
      background: t[0], border: `1px solid ${t[1]}`,
      borderRadius: 8, padding: '11px 16px', color: t[1],
      fontSize: 13, display: 'flex', gap: 10, alignItems: 'flex-start',
    }}>
      <span style={{ flexShrink: 0 }}>{t[2]}</span>
      <span style={{ lineHeight: 1.6 }}>{children}</span>
    </div>
  );
}

export function StatBox({ icon, label, value }) {
  return (
    <div style={{
      background: 'var(--bg-raised)', border: '1px solid var(--border)',
      borderRadius: 10, padding: '14px 16px',
    }}>
      <div style={{
        color: 'var(--text-3)', fontSize: 10, fontFamily: 'var(--font-mono)',
        textTransform: 'uppercase', letterSpacing: '.1em',
        display: 'flex', gap: 6, alignItems: 'center', marginBottom: 6,
      }}><span>{icon}</span>{label}</div>
      <div style={{ color: 'var(--text-1)', fontWeight: 700, fontSize: 14 }}>{value || '—'}</div>
    </div>
  );
}
