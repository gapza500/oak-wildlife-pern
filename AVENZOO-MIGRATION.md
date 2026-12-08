# Avenzoo  Oak PERN coverage

The original HTML archive is used only as a behavior/design reference. No page is
mounted as standalone HTML, copied into JSX, or loaded in an iframe.

| Original | React/PERN replacement | Current batch |
|---|---|---|
| `index` | `/home` React landing route | implemented |
| `map` | `/` existing Oak six-stop map + PostgreSQL exhibit API | retained |
| `ar` | `/ar` React camera lifecycle; video remains local | implemented |
| `animals` | `/animals` search/filter over `GET /api/exhibits` | implemented |
| `quiz` | `/quiz` local educational quiz, restart + last result | implemented |
| `passport` | `/passport` non-account local digital-visit stamps | implemented |
| `more` | participation summary over non-sensitive local state | next batch |
| `activities` | truthful saved-interest information only | next batch |
| `showtime` | schedule information only when a real source exists | deferred |
| `tickets` | clearly labeled estimator only; no booking/payment | deferred |
| `login` | Oak member/curator server sessions; no public signup | partial |
| `membership` | conservation comparison/inquiry information only | deferred |
| `adopt` | conservation learning/support links only; no fake adoption | deferred |

The next batch must not collect PII or claim confirmations, payments, adoption,
live inventory, venue affiliation, or schedules that have not been integrated
from a real source.

