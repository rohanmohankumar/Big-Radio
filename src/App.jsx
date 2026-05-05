import { useState, useEffect, useCallback, useRef } from 'react'
import Header from './components/Header'
import MessageFeed, { timeNow } from './components/MessageFeed'
import MicBar from './components/MicBar'
import Sidebar from './components/Sidebar'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useVoice } from './hooks/useVoice'
import { SYSTEM_PROMPT } from './lib/constants'

const styles = {
  app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' },
  main: {
    flex: 1, display: 'grid',
    gridTemplateColumns: '1fr 320px',
    gridTemplateRows: '1fr auto',
    overflow: 'hidden',
  },
}

export default function App() {
  const [messages, setMessages] = useState([])
  const [isListening, setIsListening] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [micLabel, setMicLabel] = useState('Press to speak')
  const [keys, setKeys] = useState({ elevenKey: '', elevenVoice: '21m00Tcm4TlvDq8ikWAM', anthropicKey: '' })
  const [voiceSupported, setVoiceSupported] = useState(true)

  const historyRef = useRef([])

  const { speak, stop: stopSpeaking } = useVoice()

  const handleFinal = useCallback(async (text) => {
    if (!text) return
    setTranscript(text)
    setIsListening(false)
    setMicLabel('Press to speak')

    const userMsg = { role: 'user', content: text, time: timeNow() }
    setMessages(prev => [...prev, userMsg])
    historyRef.current = [...historyRef.current, { role: 'user', content: text }]

    await processQuery(text)
  }, [keys])  // eslint-disable-line

  const { start, stop, init } = useSpeechRecognition({
    onInterim: (t) => setTranscript(t),
    onFinal: handleFinal,
    onStart: () => { setIsListening(true); setMicLabel('Listening...'); setTranscript('') },
    onStop: () => { setIsListening(false); setMicLabel('Press to speak') },
  })

  useEffect(() => {
    const supported = init()
    setVoiceSupported(supported !== false)
  }, [])  // eslint-disable-line

  const processQuery = useCallback(async (text) => {
    if (!keys.anthropicKey) {
      const errMsg = { role: 'assistant', content: 'No Anthropic API key configured. Add it in the sidebar.', time: timeNow() }
      setMessages(prev => [...prev, errMsg])
      return
    }

    setIsTyping(true)
    setMicLabel('Thinking...')

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': keys.anthropicKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: historyRef.current,
        }),
      })

      const data = await res.json()
      if (data.error) throw new Error(data.error.message)

      const reply = data.content[0].text
      historyRef.current = [...historyRef.current, { role: 'assistant', content: reply }]

      setIsTyping(false)
      setMessages(prev => [...prev, { role: 'assistant', content: reply, time: timeNow() }])
      setMicLabel('Speaking...')
      setIsSpeaking(true)

      await speak(reply, keys.elevenKey, keys.elevenVoice)

      setIsSpeaking(false)
      setMicLabel('Press to speak')

    } catch (err) {
      setIsTyping(false)
      setIsSpeaking(false)
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}`, time: timeNow() }])
      setMicLabel('Press to speak')
    }
  }, [keys, speak])

  const handleToggleMic = useCallback(() => {
    if (isSpeaking) { stopSpeaking(); setIsSpeaking(false); return }
    if (isListening) { stop(); return }
    start()
  }, [isListening, isSpeaking, start, stop, stopSpeaking])

  const handleCommand = useCallback((query) => {
    const userMsg = { role: 'user', content: query, time: timeNow() }
    setMessages(prev => [...prev, userMsg])
    historyRef.current = [...historyRef.current, { role: 'user', content: query }]
    processQuery(query)
  }, [processQuery])

  const handleSave = useCallback((newKeys) => {
    setKeys(newKeys)
    if (newKeys.anthropicKey) {
      const bootMsg = { role: 'assistant', content: "RigRadio online. I'm watching your HOS, the route to Memphis, and the rain system coming up on I-57. You've got 2 hours and 18 minutes left on your 14-hour window. Talk to me anytime.", time: timeNow() }
      setMessages(prev => [...prev, bootMsg])
      historyRef.current = [...historyRef.current, { role: 'assistant', content: bootMsg.content }]
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault()
        handleToggleMic()
      }
      if (e.code === 'Escape') { stopSpeaking(); setIsSpeaking(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleToggleMic, stopSpeaking])

  const keysActive = Boolean(keys.anthropicKey)

  return (
    <div style={styles.app}>
      <Header voiceReady={voiceSupported} keysActive={keysActive} />
      <div style={styles.main}>
        <MessageFeed
          messages={messages}
          isTyping={isTyping}
          isSpeaking={isSpeaking}
          keysActive={keysActive}
        />
        <MicBar
          isListening={isListening}
          transcript={transcript}
          micLabel={micLabel}
          onToggle={handleToggleMic}
        />
        <Sidebar onSave={handleSave} onCommand={handleCommand} />
      </div>
    </div>
  )
}
