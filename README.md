# lotls

1,234 doodle axolotls on Ink Chain.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` (or `.env`) and fill in your Supabase keys.
3. Run `supabase/schema.sql` in your Supabase SQL Editor.
4. Start dev server: `npm run dev`

## Deployment Note

Remove `output: "export"` in `next.config.ts` when deploying to Vercel or a Node server so `/api/verify-reply` and `/api/fcfs-stats` run server-side.
