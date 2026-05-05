import { useEffect, useState } from 'react'

const styles = {
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '18px 28px 14px', borderBottom: '1px solid var(--border)', position: 'relative',
  },
  logo: {
    fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.2rem',
    letterSpacing: '0.12em', color: 'var(--amber)',
    textShadow: '0 0 30px rgba(245,166,35,0.4)', lineHeight: 1,
  },
  logoSub: {
    color: 'var(--text-dim)', fontSize: '0.9rem', fontFamily: "'IBM Plex Mono', monospace",
    fontWeight: 400, letterSpacing: '0.2em', display: 'block', marginTop: 1,
  },
  statusBar: { display: 'flex', gap: 20, alignItems: 'center' },
  pill: {
    fontSize: '0.65rem', letterSpacing: '0.15em', padding: '4px 10px',
    border: '1px solid var(--border)', borderRadius: 2,
    color: 'var(--text-dim)', textTransform: 'uppercase',
  },
  pillActive: {
    borderColor: 'var(--green)', color: 'var(--green)',
    boxShadow: '0 0 8px rgba(46,199,107,0.2)',
  },
  clock: { fontSize: '0.9rem', color: 'var(--text-mid)', fontVariantNumeric: 'tabular-nums' },
}

export default function Header({ voiceReady, keysActive }) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour12: false }))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header style={styles.header}>
      <div style={styles.logo}>
        RigRadio
        <span style={styles.logoSub}>Hands-Free Trucking Assistant</span>
      </div>
      <div style={styles.statusBar}>
        <div style={{ ...styles.pill, ...(voiceReady ? styles.pillActive : {}) }}>
          Voice Ready
        </div>
        <div style={{ ...styles.pill, ...(keysActive ? styles.pillActive : {}) }}>
          {keysActive ? 'Keys Active' : 'Configure Keys'}
        </div>
        <div style={styles.clock}>{time}</div>
      </div>
    </header>
  )
}
