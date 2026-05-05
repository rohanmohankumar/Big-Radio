import { useEffect, useRef } from 'react'

const WAVE_HEIGHTS = [6, 10, 14, 8, 12, 6, 9, 4]

const s = {
  bar: {
    background: 'var(--panel)', borderTop: '1px solid var(--border)',
    padding: '16px 28px', display: 'flex', alignItems: 'center', gap: 18,
  },
  micBtn: {
    width: 56, height: 56, borderRadius: '50%', border: '2px solid var(--amber-dim)',
    background: 'rgba(245,166,35,0.06)', color: 'var(--amber)', fontSize: '1.3rem',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'all 0.2s', flexShrink: 0,
  },
  micBtnListening: {
    borderColor: 'var(--red)', background: 'rgba(229,52,42,0.1)',
    color: 'var(--red)', animation: 'pulseRing 1.5s infinite',
  },
  status: { flex: 1 },
  statusLabel: { fontSize: '0.65rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-dim)', marginBottom: 4 },
  transcript: { fontSize: '0.8rem', color: 'var(--text-mid)', fontFamily: "'IBM Plex Sans', sans-serif", fontStyle: 'italic', minHeight: '1.2em' },
  transcriptActive: { color: 'var(--amber)', fontStyle: 'normal' },
  right: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 },
  waveform: { display: 'flex', alignItems: 'center', gap: 3, height: 28 },
  waveBar: { width: 3, background: 'var(--amber)', borderRadius: 2, transition: 'height 0.1s ease', opacity: 0.6 },
  hint: { fontSize: '0.62rem', color: 'var(--text-dim)', letterSpacing: '0.08em', textAlign: 'right', lineHeight: 1.7 },
}

export default function MicBar({ isListening, transcript, micLabel, onToggle }) {
  const barsRef = useRef([])
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isListening) {
      intervalRef.current = setInterval(() => {
        barsRef.current.forEach(b => {
          if (b) {
            b.style.height = (4 + Math.random() * 22) + 'px'
            b.style.opacity = String(0.4 + Math.random() * 0.6)
          }
        })
      }, 100)
    } else {
      clearInterval(intervalRef.current)
      barsRef.current.forEach((b, i) => {
        if (b) { b.style.height = WAVE_HEIGHTS[i] + 'px'; b.style.opacity = '0.6' }
      })
    }
    return () => clearInterval(intervalRef.current)
  }, [isListening])

  return (
    <div style={s.bar}>
      <button
        style={{ ...s.micBtn, ...(isListening ? s.micBtnListening : {}) }}
        onClick={onToggle}
        title="Hold Space or click to talk"
      >
        {isListening ? '🔴' : '🎤'}
      </button>

      <div style={s.status}>
        <div style={s.statusLabel}>{micLabel}</div>
        <div style={{ ...s.transcript, ...(isListening ? s.transcriptActive : {}) }}>
          {transcript || "Say \"Hey Rig\" or just start talking..."}
        </div>
      </div>

      <div style={s.right}>
        <div style={s.waveform}>
          {WAVE_HEIGHTS.map((h, i) => (
            <div
              key={i}
              ref={el => barsRef.current[i] = el}
              style={{ ...s.waveBar, height: h }}
            />
          ))}
        </div>
        <div style={s.hint}>
          <strong style={{ color: 'var(--text-mid)' }}>Spacebar</strong> · tap to talk<br />
          Works hands-free while driving
        </div>
      </div>
    </div>
  )
}
