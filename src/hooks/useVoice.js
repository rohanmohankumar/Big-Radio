import { useRef, useCallback } from 'react'

export function useVoice() {
  const audioRef = useRef(null)

  const speakBrowser = useCallback((text) => {
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = 0.95
      utter.pitch = 0.9
      utter.volume = 1
      utter.onend = resolve
      utter.onerror = resolve
      window.speechSynthesis.speak(utter)
    })
  }, [])

  const playAudio = useCallback((url) => {
    return new Promise((resolve) => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      const audio = new Audio(url)
      audioRef.current = audio
      audio.play().catch(resolve)
      audio.onended = () => { URL.revokeObjectURL(url); resolve() }
      audio.onerror = () => resolve()
    })
  }, [])

  const speak = useCallback(async (text, elevenKey, elevenVoice) => {
    if (!elevenKey) return speakBrowser(text)

    try {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenVoice}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'xi-api-key': elevenKey },
        body: JSON.stringify({
          text,
          model_id: 'eleven_turbo_v2',
          voice_settings: { stability: 0.65, similarity_boost: 0.75, style: 0.1, use_speaker_boost: true }
        })
      })
      if (!res.ok) return speakBrowser(text)
      const blob = await res.blob()
      return playAudio(URL.createObjectURL(blob))
    } catch {
      return speakBrowser(text)
    }
  }, [speakBrowser, playAudio])

  const stop = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null }
    window.speechSynthesis.cancel()
  }, [])

  return { speak, stop }
}
