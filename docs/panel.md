# The panel

Zama Studio is the master control panel for every work. It has no works list of its own:
every card is a row read from the registry at request time.

## Routes

| Path | What it is |
| --- | --- |
| `/` | The panel. Home grid, work page, dashboard, analytics, settings. Hash routes: `#/home`, `#/work/<tool_id>`, `#/dash`, `#/analytics`, `#/settings`. |
| `POST /api/panel` | `{"password": "..."}`. Checks it against `STUDIO_PW_HASH`, sets an HttpOnly session cookie (12 h), returns the whole panel payload. |
| `GET /api/panel` | Same payload, only with a valid session cookie. |
| `POST /api/studio-full` | The older detail endpoint. Kept; the panel does not use it. |

The payload is cached in the function for 120 seconds, so a refresh does not re-check every
site. Each payload carries `fetched_at` and every row carries `health.checked_at`; the page
shows those times, so a stale card reads as stale instead of as current.

## Where each number comes from

- Rows, names, versions, states, URLs: registry `?action=read.tools`. No row, no card.
- HTTP status and the site's `/version.txt` stamp: fetched server-side per row on each build.
- Drift: a site whose `version.txt` build time is more than an hour newer than the row's
  `updated_at` is listed under drift alerts.
- "Kya chal raha hai abhi": `data/live.json`, a snapshot written by the hub agent. It is
  labelled as a snapshot on the page because there is no agent heartbeat feed yet.
- Analytics: no pipeline yet, so the page says "abhi koi data nahi". It never shows a number
  that nothing measured.

## States

`live`, `building`, `paused`, `broken`, `closed`. A work that answers 200 but is dropped
(`royal-cafe`) reads `closed`: the state is what we decided, not what the host does.

## Password

`STUDIO_PW_HASH` in the Vercel env (sha256 hex of the password), or `lib/studio-hash.txt`
locally. It cannot be changed from the panel, and the panel says so.

## Deploy note

Vercel refuses to build a commit whose author has no seat on the team (`seatBlock.blockCode =
COMMIT_AUTHOR_REQUIRED`), and the deployment shows up as BLOCKED with no error message. Every
commit that must deploy therefore carries the account's own identity, not a made-up agent one.
