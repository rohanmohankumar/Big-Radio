import { useState } from 'react'
import { HOS_DATA, ROUTE_DATA, QUICK_COMMANDS } from '../lib/constants'

const s = {
  sidebar: {
    gridRow: '1 / 3', background: 'var(--panel)', borderLeft: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  scroll: { overflowY: 'auto', flex: 1 },
  section: { padding: '18px 20px', borderBottom: '1px solid var(--border)' },
  title: { fontSize: '0.6rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: 14 },
  hosRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  hosLabel: { fontSize: '0.7rem', color: 'var(--text-mid)' },
  hosVal: { fontSize: '0.75rem', fontWeight: 600 },
  barBg: { width: '100%', height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden', marginBottom: 12 },
  barFill: { height: '100%', borderRadius: 2, transition: 'width 0.5s ease' },
  routeItem: { display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', padding: '5px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', color: 'var(--text-mid)' },
  routeVal: { color: 'var(--text)', fontWeight: 500 },
  routeValWarn: { color: 'var(--amber)', fontWeight: 500 },
  cmdGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 },
  cmdBtn: {
    background: 'none', border: '1px solid var(--border)', color: 'var(--text-mid)',
    fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.6rem', letterSpacing: '0.08em',
    padding: '8px 6px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', borderRadius: 2,
  },
  cmdIcon: { fontSize: '1rem', display: 'block', marginBottom: 3 },
  configRow: { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 10 },
  configLabel: { fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-dim)' },
  configInput: {
    background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)',
    fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.72rem',
    padding: '7px 10px', borderRadius: 2, outline: 'none',
  },
  saveBtn: {
    width: '100%', background: 'rgba(245,166,35,0.1)', border: '1px solid var(--amber-dim)',
    color: 'var(--amber)', fontFamily: "'IBM Plex Mono', monospace", fontSize: '0.65rem',
    letterSpacing: '0.18em', textTransform: 'uppercase', padding: 9, cursor: 'pointer',
    borderRadius: 2, transition: 'all 0.15s',
  },
}

const statusColors = { ok: 'var(--green)', warn: 'var(--amber)', danger: 'var(--red)' }

export default function Sidebar({ onSave, onCommand }) {
  const [elevenKey, setElevenKey] = useState('')
  const [elevenVoice, setElevenVoice] = useState('21m00Tcm4TlvDq8ikWAM')
  const [anthropicKey, setAnthropicKey] = useState('')
  const [hoveredCmd, setHoveredCmd] = useState(null)

  const handleSave = () => {
    onSave({ elevenKey, elevenVoice: elevenVoice || '21m00Tcm4TlvDq8ikWAM', anthropicKey })
  }

  return (
    <div style={s.sidebar}>
      <div style={s.scroll}>

        {/* API Config */}
        <div style={s.section}>
          <div style={s.title}>API Configuration</div>
          {[
            { label: 'ElevenLabs API Key', val: elevenKey, set: setElevenKey, ph: 'sk-...' },
            { label: 'ElevenLabs Voice ID', val: elevenVoice, set: setElevenVoice, ph: '21m00Tcm4TlvDq8ikWAM' },
            { label: 'Anthropic API Key', val: anthropicKey, set: setAnthropicKey, ph: 'sk-ant-...' },
          ].map(({ label, val, set, ph }) => (
            <div key={label} style={s.configRow}>
              <label style={s.configLabel}>{label}</label>
              <input
                type="password"
                value={val}
                onChange={e => set(e.target.value)}
                placeholder={ph}
                style={s.configInput}
              />
            </div>
          ))}
          <button style={s.saveBtn} onClick={handleSave}>Save & Activate</button>
        </div>

        {/* HOS */}
        <div style={s.section}>
          <div style={s.title}>Hours of Service</div>
          {HOS_DATA.map(({ label, value, status, pct }) => (
            <div key={label}>
              <div style={s.hosRow}>
                <span style={s.hosLabel}>{label}</span>
                <span style={{ ...s.hosVal, color: statusColors[status] }}>{value}</span>
              </div>
              <div style={s.barBg}>
                <div style={{ ...s.barFill, width: `${pct}%`, background: statusColors[status] }} />
              </div>
            </div>
          ))}
        </div>

        {/* Route */}
        <div style={s.section}>
          <div style={s.title}>Current Run</div>
          {ROUTE_DATA.map(({ label, value, warn }, i) => (
            <div key={label} style={{ ...s.routeItem, ...(i === ROUTE_DATA.length - 1 ? { borderBottom: 'none' } : {}) }}>
              <span>{label}</span>
              <strong style={warn ? s.routeValWarn : s.routeVal}>{value}</strong>
            </div>
          ))}
        </div>

        {/* Quick Commands */}
        <div style={s.section}>
          <div style={s.title}>Quick Voice Commands</div>
          <div style={s.cmdGrid}>
            {QUICK_COMMANDS.map(({ icon, label, query }) => (
              <button
                key={label}
                style={{
                  ...s.cmdBtn,
                  ...(hoveredCmd === label ? { borderColor: 'var(--amber)', color: 'var(--amber)', background: 'rgba(245,166,35,0.05)' } : {}),
                }}
                onClick={() => onCommand(query)}
                onMouseEnter={() => setHoveredCmd(label)}
                onMouseLeave={() => setHoveredCmd(null)}
              >
                <span style={s.cmdIcon}>{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
