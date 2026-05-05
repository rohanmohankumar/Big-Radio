import { useRef, useCallback } from 'react'

export function useSpeechRecognition({ onInterim, onFinal, onStart, onStop }) {
  const recRef = useRef(null)

  const init = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return false

    const rec = new SR()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = 'en-US'

    rec.onstart = () => onStart?.()

    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join('')
      onInterim?.(transcript)
      if (e.results[e.results.length - 1].isFinal) {
        onFinal?.(transcript.trim())
      }
    }

    rec.onerror = () => onStop?.()
    rec.onend = () => onStop?.()

    recRef.current = rec
    return true
  }, [onInterim, onFinal, onStart, onStop])

  const start = useCallback(() => {
    if (!recRef.current) init()
    try { recRef.current?.start() } catch (e) {}
  }, [init])

  const stop = useCallback(() => {
    try { recRef.current?.stop() } catch (e) {}
  }, [])

  return { start, stop, init }
}
