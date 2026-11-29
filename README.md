# Nudge

A simple, calm to-do list for class. Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**. Tasks live in the browser via `localStorage` (`lib/store.ts`) so there’s nothing to configure. The data layer is async and swap-friendly for Supabase later.

## Features

- Add one task or paste a messy multi-line list
- Local “AI organizer” (`lib/parse.ts`) extracts due dates and guesses priority
- Sort by deadline or priority
- One reminder per task (browser notification, or in-app if blocked)
- Month calendar of tasks with due dates

## Run locally

```bash
cd ~/Desktop/projects/nudge
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm start       # serve the production build
```

Optional: set `OPENAI_API_KEY` if you later wire `/api/parse` to a real LLM. Without it, the local parser is used.

## Project layout

| Path | Role |
|------|------|
| `src/lib/store.ts` | Task CRUD (localStorage today → Supabase later) |
| `src/lib/parse.ts` | Smart text → title / due date / priority |
| `src/lib/sort.ts` | Deadline & priority sorting |
| `src/lib/reminders.ts` | When a reminder should fire |
| `src/app/api/parse/route.ts` | Optional LLM hook + local fallback |
| `src/app/page.tsx` | List view |
| `src/app/calendar/page.tsx` | Calendar view |

## Reminders when the app is closed

Browser notifications only fire while a Nudge tab is open (the app checks every minute in the page). To nudge you when the app is fully closed, you’d need a **backend** (or service worker + push): store reminder times on a server, and send a Web Push / email / SMS at that time. localStorage alone cannot run in the background.
