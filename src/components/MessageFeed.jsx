import { useEffect, useRef } from 'react'

const s = {
  feed: {
    padding: '24px 28px', overflowY: 'auto', display: 'flex',
    flexDirection: 'column', gap: 16, borderRight: '1px solid var(--border)',
  },
  empty: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-dim)', gap: 12, textAlign: 'center',
  },
  emptyIcon: { fontSize: '3rem', opacity: 0.3 },
  emptyText: { fontSize: '0.72rem', lineHeight: 1.8, letterSpacing: '0.06em', maxWidth: 320, fontFamily: "'IBM Plex Sans', sans-serif" },
  warning: {
    background: 'rgba(229,52,42,0.08)', border: '1px solid rgba(229,52,42,0.25)',
    color: '#e5342a', fontSize: '0.68rem', padding: '8px 12px',
    borderRadius: 2, letterSpacing: '0.05em', lineHeight: 1.6, marginTop: 12,
    fontFamily: "'IBM Plex Sans', sans-serif",
  },
  readyBadge: {
    display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.62rem',
    letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--green)',
    background: 'rgba(46,199,107,0.08)', border: '1px solid rgba(46,199,107,0.2)',
    padding: '5px 10px', borderRadius: 2,
  },
  dot: {
    width: 6, height: 6, borderRadius: '50%', background: 'var(--green)',
    boxShadow: '0 0 6px var(--green)', animation: 'blink 2s infinite',
  },
  msg: { display: 'flex', flexDirection: 'column', gap: 4, animation: 'msgIn 0.25s ease', maxWidth: '88%' },
  msgDriver: { alignSelf: 'flex-end' },
  msgRig: { alignSelf: 'flex-start' },
  label: { fontSize: '0.58rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-dim)' },
  labelDriver: { textAlign: 'right', color: 'var(--amber-dim)' },
  bubble: { padding: '11px 16px', borderRadius: 2, fontSize: '0.82rem', lineHeight: 1.65, fontFamily: "'IBM Plex Sans', sans-serif", fontWeight: 300 },
  bubbleDriver: { background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.2)', color: 'rgba(245,166,35,0.9)' },
  bubbleRig: { background: 'var(--panel)', border: '1px solid var(--border)', color: 'var(--text)' },
  bubbleSpeaking: { borderColor: 'var(--blue)', boxShadow: '0 0 12px rgba(58,142,246,0.15)' },
  typingDots: { display: 'flex', gap: 5, alignItems: 'center', padding: '14px 16px', background: 'var(--panel)', border: '1px solid var(--border)' },
  dotSpan: { width: 5, height: 5, background: 'var(--text-dim)', borderRadius: '50%' },
}

function timeNow() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export default function MessageFeed({ messages, isTyping, isSpeaking, keysActive }) {
  const feedRef = useRef(null)

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight
  }, [messages, isTyping])

  const isEmpty = messages.length === 0 && !isTyping

  return (
    <div ref={feedRef} style={s.feed}>
      {isEmpty ? (
        <div style={s.empty}>
          <div style={s.emptyIcon}>🚛</div>
          <p style={s.emptyText}>
            RigRadio is ready. Tap the mic or press <strong>Space</strong> to talk — no screen needed while driving.
          </p>
          {!keysActive && (
            <div style={s.warning}>⚠️ Add your API keys in the sidebar to activate voice responses.</div>
          )}
          {keysActive && (
            <div style={s.readyBadge}>
              <div style={s.dot} />
              System Online
            </div>
          )}
        </div>
      ) : (
        <>
          {messages.map((msg, i) => {
            const isDriver = msg.role === 'user'
            const isLast = i === messages.length - 1
            return (
              <div key={i} style={{ ...s.msg, ...(isDriver ? s.msgDriver : s.msgRig) }}>
                <div style={{ ...s.label, ...(isDriver ? s.labelDriver : {}) }}>
                  {isDriver ? `You · ${msg.time}` : `RigRadio · ${msg.time}`}
                </div>
                <div style={{
                  ...s.bubble,
                  ...(isDriver ? s.bubbleDriver : s.bubbleRig),
                  ...(!isDriver && isSpeaking && isLast ? s.bubbleSpeaking : {}),
                }}>
                  {msg.content}
                </div>
              </div>
            )
          })}
          {isTyping && (
            <div style={{ ...s.msg, ...s.msgRig }}>
              <div style={s.label}>RigRadio</div>
              <div style={s.typingDots}>
                <span style={{ ...s.dotSpan, animation: 'dot 1.2s infinite' }} />
                <span style={{ ...s.dotSpan, animation: 'dot 1.2s infinite 0.2s' }} />
                <span style={{ ...s.dotSpan, animation: 'dot 1.2s infinite 0.4s' }} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export { timeNow }
