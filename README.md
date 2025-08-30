# Ana 2.0 – Personal AI Executive Assistant

Ana 2.0 is a **personal-only AI assistant** designed for Karthik.  
It runs as a **PWA** on the phone (installable via APK wrapper, no Play Store), providing voice-driven assistance for calendar & daily productivity.

## 🎯 Goals
- Push-to-talk → AI assistant → calendar + daily brief
- **Calendar integration**:
  - **Read all events** in your Google Calendar (so Ana can generate accurate daily briefings and detect meeting conflicts)
  - **Create/Delete** only the events that Ana herself created (tracked separately for safety)
- Daily brief emailed via Gmail API
- Later: verbal daily briefing + interactive talk-back

## 🛠️ Tech Stack
- **Frontend**: Next.js (TypeScript), Tailwind, shadcn/ui
- **Voice Input**: Web Speech API (fallback Whisper API)
- **Voice Output**: OpenAI TTS (Phase 2)
- **Backend**: Supabase (Postgres + Auth + Edge Functions + Cron)
- **AI**: OpenAI tool-calling for reasoning + actions
- **APIs**: Google Calendar (read all, write Ana-only), Gmail (send daily brief)
- **APK Wrapper**: Capacitor for Android sideload

## 📂 Project Structure

```
Ana-2.0/
├── README.md
├── PROJECT_STATUS.md
├── apps/
│   └── web/              # Next.js frontend
├── packages/
│   └── agent/            # Tool schemas + agent logic
├── infra/                # Supabase migrations, SQL, env setup
└── mobile/               # Capacitor wrapper for APK
```

## 🚦 Phases

### Phase 0 – Setup & Footprint
- [x] Decide PWA + APK wrapper
- [x] Choose backend (Supabase)
- [x] Choose email sender (Gmail API)
- [ ] Setup Supabase + Google Cloud APIs

### Phase 1 – MVP
- [ ] Scaffold Next.js frontend
- [ ] Add push-to-talk UI (mic button)
- [ ] Implement Google OAuth (Calendar + Gmail)
- [ ] Read all calendar events
- [ ] Create events (Ana-only, tracked in DB)
- [ ] Delete Ana-created events
- [ ] Daily brief email (agenda → Gmail)
- [ ] Supabase cron for daily brief
- [ ] Capacitor wrapper → APK

### Phase 2 – Voice Briefing
- [ ] OpenAI TTS integration
- [ ] Spoken daily brief
- [ ] Voice confirmations ("proceed / modify / skip")

### Phase 3 – Convenience
- [ ] Push notifications (Firebase Cloud Messaging)
- [ ] Offline cache (agenda sync)
- [ ] Task capture (local table + include in brief)

### Phase 4 – Hardening
- [ ] Export logs/events (CSV)
- [ ] Add retries + error handling for APIs
- [ ] Nightly backups of Supabase DB

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- pnpm
- Supabase account
- Google Cloud Project with Calendar and Gmail APIs enabled
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   cd Ana-2.0
   pnpm install
   ```
3. Copy `.env.example` to `.env.local` and fill in your keys
4. Run the development server:
   ```bash
   pnpm dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📌 Notes
- Ana reads all events but only edits her own.  
- Single user only (no scaling, no multi-tenancy).  
- All development tracked via `PROJECT_STATUS.md`.
