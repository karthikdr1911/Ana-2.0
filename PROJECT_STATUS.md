# Ana 2.0 – Project Status

This file tracks the **progress phase by phase**.

---

## ✅ Phase 0 – Setup & Footprint (Completed)
- [x] Decide app footprint (PWA + APK wrapper)
- [x] Choose backend (Supabase)
- [x] Choose email sender (Gmail API)
- [x] Setup Supabase project
- [x] Configure Google Cloud Project with necessary APIs
- [x] Create project structure
- [x] Set up development environment

### Phase 0 Deliverables:
- Database schema created in Supabase
- Google Cloud Project configured with OAuth
- Next.js app scaffolded with TypeScript and Tailwind CSS
- Core API routes implemented

---

## 🔄 Phase 1 – MVP (In Progress)
### Frontend
- [x] Scaffold Next.js frontend in `apps/web`
- [x] Set up Tailwind CSS and shadcn/ui
- [x] Create basic layout and navigation
- [ ] Implement push-to-talk UI (mic button)
- [ ] Design chat interface

### Next Steps for Frontend:
1. Create chat interface components
2. Implement push-to-talk functionality
3. Add responsive design for mobile

### Authentication & API (Completed)
- [x] Set up Supabase authentication
- [x] Implement Google OAuth (Calendar + Gmail)
- [x] Configure API routes

### Next Steps for API:
1. Add input validation with Zod
2. Implement rate limiting
3. Add request logging

### Calendar Integration
- [ ] Read all calendar events (for briefing/conflict detection)
- [ ] Create events (Ana-only, tracked in DB)
- [ ] Delete Ana-created events

### Daily Brief
- [ ] Generate daily briefing content
- [ ] Send daily brief email via Gmail API
- [ ] Set up Supabase cron for daily brief

### Mobile
- [ ] Configure Capacitor for PWA
- [ ] Build APK wrapper
- [ ] Test on Android device

---

## ⏳ Phase 2 – Voice Briefing & Talk-Back
- [ ] Integrate OpenAI TTS
- [ ] Implement spoken daily brief
- [ ] Add voice confirmations ("proceed / modify / skip")
- [ ] Create audio playback controls
- [ ] Add error handling for voice features

---

## ⏳ Phase 3 – Convenience
- [ ] Set up Firebase Cloud Messaging for push notifications
- [ ] Implement offline cache for calendar events
- [ ] Add task management functionality
- [ ] Include tasks in daily brief
- [ ] Create settings page for preferences

---

## ⏳ Phase 4 – Hardening
- [ ] Implement export functionality for logs/events (CSV)
- [ ] Add retry mechanisms for API calls
- [ ] Set up error tracking and monitoring
- [ ] Configure nightly backups of Supabase DB
- [ ] Performance optimization
- [ ] Accessibility improvements
- [ ] Final UI/UX polish

---

## 📊 Progress Summary
- **Current Phase**: Phase 1 – MVP Development
- **Next Action**: Test OAuth flow and API endpoints
- **Last Updated**: 2025-08-27

### Testing Instructions:
1. Run the development server:
   ```bash
   cd Ana-2.0/apps/web
   pnpm dev
   ```
2. Open http://localhost:3000
3. Test the OAuth flow
4. Verify API endpoints using the test UI

---

## 🔑 Required Accounts & Keys
- [ ] Supabase account
- [ ] Google Cloud Project with:
  - Calendar API
  - Gmail API
  - OAuth consent screen configured
- [ ] OpenAI API key
- [ ] Firebase project (for push notifications)

## ⚙️ Environment Variables
```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET= # Generate with: openssl rand -base64 32

# OpenAI
OPENAI_API_KEY=

# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NODE_ENV=development
```
