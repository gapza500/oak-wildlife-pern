# Avenzoo → Oak PERN coverage

The original 13-page HTML archive is a behavior/design reference only. The
migration does not mount legacy HTML, paste whole documents into JSX, or load
pages through iframes.

| Original page | React/PERN replacement | Active-router state |
|---|---|---|
| `index` | `/home` React landing page | mounted |
| `map` | `/` Oak six-stop map + PostgreSQL exhibit API | retained |
| `ar` | `/ar` React camera lifecycle; media remains local | mounted |
| `animals` | `/animals` search/filter over `GET /api/exhibits` | mounted |
| `quiz` | `/quiz` local educational quiz, result and restart | mounted |
| `passport` | `/passport` non-account local visit stamps | mounted |
| `more` | `/more` local, non-sensitive participation summary | mounted |
| `activities` | `/activities` saved interest only, never registration | mounted |
| `showtime` | `/showtime` source-aware information; no invented schedule | mounted |
| `tickets` | `/tickets` clearly labelled local estimator; no booking/payment | mounted |
| `login` | `/login` Oak member session; no public signup | mounted |
| `membership` | `/membership` support comparison/information only | mounted |
| `adopt` | `/adopt` conservation learning; no adoption/payment/certificate | mounted |

## Boundaries

- Camera frames never leave the browser. The route stops tracks when hidden or
  unmounted and provides a demo fallback when camera access is unavailable.
- Activities and the participation summary use browser-local, non-sensitive
  state. They are not reservations, accounts, or attendance records.
- Showtime does not invent schedules. Tickets do not book or charge.
- Membership and adoption routes do not collect PII, issue confirmations, or
  imply affiliation with a zoo.
- Existing exhibit deep links, the member/curator APIs, PostgreSQL-backed
  exhibits, and retired-route 404 behavior remain owned by the existing Oak
  application.

## Verification state

The R1 baseline was independently verified before these routes were added.
This migration commit expands the runtime smoke route table to all 13 original
page replacements plus the curator route. A clean combined build, PostgreSQL
smoke, direct browser reload of every mounted page, and member form → curator
approval browser flow must be run on the exact final commit before promotion.
