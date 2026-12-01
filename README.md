# StudyTop

A Netflix-style home for learning. StudyTop is a full-stack e-learning
platform: browse courses the way you browse shows, pick up where you left
off, save courses for later, rate them, and keep a daily study streak going.

**Live site:** https://study-top.vercel.app/
**Backend repo:** https://github.com/Bhavesh189/StudyTop-Backend

## What it is

StudyTop started as a simple course list with a video player. This version
rebuilds it as a proper browse-first product:

- A featured-course billboard, then rows by category — Web Development,
  Algorithms & Data Structures, Security, Networking — plus a Top Rated row.
- A course detail page with a full lecture list, description, level and
  ratings.
- A watch page with a lecture sidebar, per-lecture completion and a
  next-lecture flow.
- Accounts (sign up / sign in) backed by the Express + MongoDB backend,
  including a public certificate verifier.
- **Share a course** — copy a link to any course page from the course
  detail page, to send to a friend or a class group.

## Features

### Browse like Netflix

- **Billboard hero** — one featured course with a Start / Resume action.
- **Category rows** — horizontally scrolling rows, one per subject, with
  arrow controls.
- **Top Rated row** — courses ordered by community rating.
- **Level filter** — narrow the catalogue rows to Beginner, Intermediate
  or Advanced. Continue Watching and My List are yours, so they are never
  filtered out.
- **Search** — live filtering across titles, categories, taglines and
  descriptions (`/search?q=…`), also from the search box in the top bar.

### Continue where you left off

- **Continue Watching row** — every course you have started but not
  finished, with a progress bar and a Resume button that jumps to the first
  unfinished lecture.
- **Per-lecture progress** — mark any lecture done from the watch page or
  the course page. Progress is a percentage per course, shown on cards,
  the detail page and the Account dashboard.

### My List

Save any course for later from a card, the hero or the detail page.
My List has its own page (`/my-list`) and a row on Browse.

### Ratings

Every course shows its community average. Signed-in or not, you can leave
your own 1–5 star rating on the course page; your rating is blended into
the displayed average.

### Study streak

Finishing a lecture records the day. The top bar shows your current
consecutive-day streak, and the Account page shows a 7-day activity strip
so you can see the chain at a glance.

### Accounts & certificates

- Sign up / sign in against the backend (session cookie, httpOnly).
- **Account dashboard** — profile, lectures completed, courses started,
  My List count, streak, and a per-course progress list with Resume links.
- **Verify a certificate** — paste a certificate id and check it against
  the backend record.
- **Admin: add a course** (`/add`) — new course with cover image and
  lecture links, or append lectures to an existing course. Admin-only on
  the backend.

### Resilient by design

The backend runs on a free tier and sleeps when idle, so the first request
after a quiet period can take up to a minute. The frontend handles that:

- It waits patiently (60 s timeout) instead of failing fast.
- On failure it falls back to the last good catalogue saved on the device,
  and then to a built-in metadata catalogue, with a plain-English notice
  explaining what happened. Browse never renders a blank page.

## Tech stack

| Layer    | Choice                                                   |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, React Router 7, Vite 8, plain CSS (no UI kit)  |
| Backend  | Node.js, Express 5, Mongoose/MongoDB (separate repo)      |
| Auth     | Cookie session (JWT, httpOnly) issued by the backend      |
| Hosting  | Vercel (frontend), Render (backend)                       |

There are no component libraries and no icon packages — icons are small
inline SVGs, and course covers are typographic (initial + category colour),
so the app has no image dependencies at all.

## Project structure

```
StudyTop/
├── index.html                  # Title, meta, Google Fonts (Fraunces + Inter)
├── public/
│   └── favicon.svg             # StudyTop "S" mark
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Router + layout (top bar, footer)
│   ├── index.css               # The whole design system
│   ├── lib/
│   │   ├── api.js              # Backend calls + resilient catalogue fetch
│   │   ├── catalog.js          # Editorial metadata: categories, copy, ratings
│   │   └── store.js            # Local learner state (progress, list, ratings, streak)
│   └── components/
│       ├── Navbar.jsx          # Top bar: nav, search, streak badge, session check
│       ├── Hero.jsx            # Featured-course billboard
│       ├── CourseCard.jsx      # Card + typographic CourseCover
│       ├── CourseRow.jsx       # Horizontal scroll row
│       ├── Browse.jsx          # Home: hero + rows
│       ├── CourseDetail.jsx    # /course/:id — info, rating, lecture list
│       ├── Player.jsx          # /watch/:id — video + lecture sidebar
│       ├── MyList.jsx          # /my-list
│       ├── SearchPage.jsx      # /search
│       ├── Account.jsx         # /account — dashboard + certificate verifier
│       ├── Login.jsx           # /login — sign in / create account
│       └── Add.jsx             # /add — admin: add course / append lectures
└── vercel.json                 # SPA fallback rewrites
```

## How the data flows

1. The frontend fetches `GET /v` from the backend and gets the course
   records: `{ _id, id, name, nLecture, link[], image }`.
2. `lib/catalog.js` merges each record with its editorial metadata
   (category, level, description, rating, cover colour) by course `id`.
   Courses added later through the admin panel still render — they just
   get the "General" category until metadata is added for them.
3. Learner state (progress, My List, ratings, streak days) lives in
   `localStorage` under `studytop.*` keys (`lib/store.js`). It works
   without an account and survives reloads.

## Run it locally

### Prerequisites

- Node.js 18 or newer
- The backend running (or the deployed one — the frontend defaults to it)

### Frontend

```bash
git clone https://github.com/Bhavesh189/StudyTop.git
cd StudyTop
npm install
npm run dev
```

Open http://localhost:5173.

### Configuration & secrets

Copy the example environment file for local development:

```bash
cp .env.example .env
```

`.env.example` documents every variable the frontend reads
(`VITE_API_BASE_URL`, plus a clearly-marked example placeholder for
`TELEGRAM_BOT_TOKEN`). The frontend has no Telegram integration — the
placeholder exists only to show the config shape. **Never put a real
token in code or in `.env.example`**: secrets live in environment
variables only, and `.env` is git-ignored so a real `.env` can never be
committed by accident. (The old Telegram bot token that used to be
hardcoded in the pre-rebuild code was revoked by the owner in December
2026; no real credential exists anywhere in this repo.)

### Backend (optional, for local development)

```bash
git clone https://github.com/Bhavesh189/StudyTop-Backend.git
cd StudyTop-Backend
npm install
# create a .env with MONGO_URI=<your MongoDB connection string>
npm run dev
```

Then point the frontend at it:

```bash
# in the StudyTop repo, create a .env file:
VITE_API_BASE_URL=http://localhost:3000
npm run dev
```

Without `VITE_API_BASE_URL`, the frontend uses the deployed backend at
`https://studytop-backend.onrender.com`.

### Other scripts

```bash
npm run build    # production build (Vite)
npm run preview  # serve the production build locally
npm run lint     # ESLint
```

## API endpoints used

All calls go to `VITE_API_BASE_URL` (default: the deployed Render backend).

| Method | Endpoint       | Used for                              |
| ------ | -------------- | ------------------------------------- |
| GET    | `/v`           | Course catalogue                      |
| POST   | `/create`      | Create an account                     |
| POST   | `/login`       | Sign in                               |
| GET    | `/getName`     | Current session's profile             |
| GET    | `/logout`      | Sign out                              |
| GET    | `/verify/:id`  | Verify a certificate by id            |
| POST   | `/addC`        | Add a course (admin only)             |
| POST   | `/appendC`     | Append lectures to a course (admin)   |

## Deployment

The frontend deploys to Vercel from the `main` branch. `vercel.json`
rewrites every path to `index.html` so client-side routes (`/course/4`,
`/watch/2`, …) load directly. No build settings need changing in the
Vercel dashboard — the defaults (`npm run build`, output `dist`) work.

The backend deploys separately from the `StudyTop-Backend` repo (Render).
If the backend URL changes, update the default in `src/lib/api.js` or set
`VITE_API_BASE_URL` in the Vercel dashboard.

## Roadmap

- Sync progress, My List, ratings and streaks to the backend account
  instead of localStorage, so they follow the learner across devices.
- Lecture titles and durations from the backend (today lectures are
  numbered — the content is what matters, the titles are next).
- Notes per lecture and a certificate issued automatically on 100%.
- Full-text search on the backend once the catalogue grows.

## Contributing

Contributions are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/my-change`).
3. Commit (`git commit -m 'Add my change'`).
4. Push and open a Pull Request.

## License

Distributed under the MIT License.
```

## Design notes

The visual identity is deliberate: warm near-black ink (`#141210`),
paper-cream text, a single amber accent, Fraunces for display type and
Inter for UI. No purple/blue gradients, no stock photos — course covers
are typographic, in each course's own colour, so the whole catalogue looks
coherent and nothing can fail to load.
