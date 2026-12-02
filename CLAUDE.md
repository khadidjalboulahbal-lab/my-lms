# Mentora

## Who I am
I'm a teacher and teacher trainer, not a programmer. Explain every step in plain English, tell me exactly what to click, and keep each change small.

## What we're building
A training platform where I and other trainers run professional trainings for teachers. Later, the same site will also host trainers' own student courses (English, CEFR A1–C1). The flows are inspired by Klasio (my notes and screenshots are in /docs), but the design, text and code are our own.

## Roles
- Admin (me): invite and approve trainers, see everything, enrol people by hand
- Trainer: build trainings, run cohorts, see only their own trainings and participants
- Participant: a teacher in a training; sees only their own work and grades
- Student: version 2 only, but design the database so it can be added without starting over

## Version 1 — only these
- Sign up and log in by email; the admin invites trainers
- Trainer: create trainings → modules → sessions (text, video link, PDF, slides)
- Cohorts: a training runs as a group with start/end dates and a join code
- Live sessions: a date, time and Zoom/Meet link per session; trainer marks attendance
- Assignments: participant uploads a file or writes an answer; trainer gives written feedback and pass/redo
- A short multiple-choice quiz per module, marked automatically
- Certificate (PDF) when a participant meets the training's rules (attendance %, tasks passed)
- Participant dashboard: my trainings, upcoming sessions, tasks due, progress
- Trainer dashboard: participants per cohort, attendance, tasks to review
- Arabic, French and English interface text kept in one place so we can translate later
- Works well on a phone

## Not yet
Student courses, payments, discussion forum, AI course planner, mobile app.

## Tech
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (auth, Postgres, storage), hosted on Vercel.

## Where things live
- `src/i18n/messages.ts` — every piece of interface text, in English, French and Arabic
- `src/lib/supabase/` — the connection to Supabase (browser, server and session refresh)
- `src/proxy.ts` — runs before each page to keep the login session fresh (Next.js 16 calls this "proxy"; it used to be "middleware")
- `supabase/migrations/` — the database setup scripts, run by hand in Supabase's SQL Editor, in number order. Never edit one that has already been run; add a new numbered file instead.
- `docs/` — Klasio screenshots and notes, for reference only

## Database rules (already built in 0001)
- Wording: course content is **lessons**; meetings are **live sessions**; groups are **cohorts**.
- Quiz marking happens in the database (`start_quiz`, `answer_question`, `finish_quiz`, `review_answer`). Participants never read `answer_keys`.
- Points and badges are only given by the database. Values live in `xp_value()`: lesson 10, task passed 30, live session 20 (late 10), streak bonus 5 every 3 right answers, speed bonus up to half a question's points.
- A quiz retry earns only the points above your best total for that quiz.
- Written and voice answers wait for the trainer (`review_answer`).
- Leaderboard: `cohort_leaderboard()`. An empty `display_name` means the person hid their name — show "Participant <member_no>".
- File paths: `lesson-files/<training id>/…`, `submissions/<cohort id>/<user id>/…`, `recordings/<cohort id>/<user id>/…`.

## Rules
- Never put secret keys in code; use environment variables.
- Every database table gets Row Level Security policies. A trainer must never see another trainer's participants.
- After each task: tell me what changed, how to test it, and what comes next.
- Ask me before adding a paid service or a new library.

@AGENTS.md
