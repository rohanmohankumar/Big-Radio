# RigRadio 🚛

**A hands-free AI co-pilot for long-haul truck drivers.**

Built as a project submission for a fleet AI company that asked applicants to build something useful for truck drivers using voice — instead of submitting a resume.

---

## What it does

RigRadio is a voice-first assistant designed for drivers who **can't look at a screen at 70 mph**. Everything works by voice:

- **Talk** → press Spacebar or tap the mic
- **Listen** → natural spoken responses via ElevenLabs TTS (browser TTS fallback)
- **Ask anything** → HOS status, route alerts, weather, fuel stops, load delivery info

The app knows your route (Chicago → Memphis), hours-of-service limits, weather alerts on I-57, and load details. It answers accurately without hallucinating outside its knowledge boundary.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite |
| AI reasoning | Claude API (`claude-sonnet-4-20250514`) |
| Text-to-speech | ElevenLabs (`eleven_turbo_v2`) + browser TTS fallback |
| Speech input | Web Speech API |
| Styling | Inline styles, CSS variables, IBM Plex Mono/Sans + Bebas Neue |

---

## Getting started

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` and add your API keys in the sidebar:

1. **ElevenLabs API Key** — from [elevenlabs.io](https://elevenlabs.io)
2. **ElevenLabs Voice ID** — default is `21m00Tcm4TlvDq8ikWAM` (Rachel)
3. **Anthropic API Key** — from [console.anthropic.com](https://console.anthropic.com)

> **Note:** The app calls these APIs directly from the browser. This is fine for demos and development. For production, route API calls through a backend server to keep keys secure.

---

## Controls

| Action | Control |
|---|---|
| Start talking | `Spacebar` or click mic button |
| Stop speaking | `Escape` |
| Quick commands | Sidebar buttons |

---

## Design decisions

**What I built:**
- Single-responsibility React components (`Header`, `MessageFeed`, `MicBar`, `Sidebar`)
- Custom hooks for speech recognition (`useSpeechRecognition`) and voice output (`useVoice`)
- Multi-turn conversation memory via `historyRef`
- Industrial UI — scanline overlay, animated waveform, amber-on-dark palette — designed to be readable at a glance, not decorative

**What I deliberately didn't build:**
- **Wake word detection** — too much latency for a demo; spacebar is faster and reliable
- **Real ELD/telematics integration** — would pull from Samsara or Geotab in production
- **Backend proxy** — kept it client-side for simplicity; production would route API calls server-side
- **Proactive alerts** — the real unlock for fleet ops is push alerts, not just query/response

---

## Project structure

```
src/
├── App.jsx                    # Root component, state orchestration
├── main.jsx                   # React entry point
├── index.css                  # Global styles + CSS variables
├── components/
│   ├── Header.jsx             # Logo, status pills, clock
│   ├── MessageFeed.jsx        # Conversation history
│   ├── MicBar.jsx             # Mic button + waveform
│   └── Sidebar.jsx            # API config, HOS, route, quick commands
├── hooks/
│   ├── useSpeechRecognition.js  # Web Speech API wrapper
│   └── useVoice.js              # ElevenLabs + browser TTS
└── lib/
    └── constants.js           # System prompt, HOS data, route data, commands
```

---

## License

MIT
