# Live Quiz

A QR-joined multiplayer quiz. One big screen runs the game; everyone plays on their own
phone with nothing to install. Four rounds of six questions, 30 seconds each, and the
leaderboard rewards whoever answers correctly *fastest*.

**Run live with 45 concurrent players and no drops.**

## Deploy

Needs one small Node process — it serves the pages *and* the WebSocket relay, so one
deploy gives you everything. On Railway / Render / Fly, point it at this repo: they detect
`package.json`, run `npm start`, and assign `PORT`. No other configuration.

Then open **`/start.html`** on the screen you're presenting from, pick a quiz, and let
people scan the QR.

> **GitHub Pages will not work.** Pages cannot hold a WebSocket, so a Pages copy shows a
> "can't run the relay" message by design. Host the Node process, or run it on a laptop
> with `npm start` and have phones join over the same WiFi.

## The quiz library

**`start.html`** lists every quiz and launches it. Content lives in `packs/*.json`, indexed by
`packs/manifest.json` — **adding a quiz is a JSON file, not a code change.** All branding on the
big screen and on the phones (title, subtitle, lead copy, icon, accent colour, whether the
Indian flag appears) comes from the pack.

| Pack | id | Bank |
|---|---|---|
| Azaadi Quiz — 80th Independence Day | `azaadi-independence` | 105 questions |
| Ctrl + Alt + Quiz — tech, internet, AI | `tech-and-internet` | 40 questions |

Launch a specific one with `host.html?pack=<id>`. Omitting `pack` loads the Azaadi quiz.

### Two ways each pack can run

| | URL | Questions |
|---|---|---|
| **Fixed** | `host.html?pack=<id>` | The authored 24, same order, every run. Predictable. |
| **Shuffled** | `host.html?pack=<id>&v=2` | A fresh 6 per round from that pack's whole bank, each session. |

### Writing a new pack

Copy an existing file in `packs/`, change the `id` to match the filename, and add a summary
entry to `packs/manifest.json`. Structure:

```jsonc
{
  "id": "my-quiz",              // must match the filename
  "title": "...",               // shown on both screens
  "subtitle": "...", "eyebrow": "...", "lead": "...", "blurb": "...",
  "icon": "🎯", "accent": "#32CAD4",
  "theme": { "flag": false },   // true only for India-themed quizzes
  "tags": ["..."],
  "secondsPerQuestion": 30,
  "sections": [ /* 4 rounds, each with 6 `questions` and any number of `spares` */ ]
}
```

Both play identically otherwise. Each keeps its **own** saved game, so a V2 run can never
disturb a V1 one. In V2 the chosen set is written to the save at startup, so a host crash
restores the *same* questions — reshuffling on recovery would misattribute scores, since
answers are keyed by position.

## Start the relay first

The quiz needs a small relay process. It also serves the quiz pages, so one command
gets you everything. From this folder, once:

```bash
npm install
```

Then on the day:

```bash
npm start
```

It prints two addresses — the host screen for the laptop, and the phone address on your
WiFi. Leave the terminal open for the whole event.

> **Why a relay at all?** The first build connected phones straight to the host browser
> peer-to-peer (WebRTC). It failed for a lot of people: a direct connection can't be
> established through carrier-grade NAT (most Indian mobile data) or a restrictive office
> network, and the only fix for that is a TURN relay, which no free service reliably
> provides. Symptom was a phone stuck on "looking for room" — working for some users,
> hanging for others. A plain WebSocket goes wherever HTTPS goes, so this is now solid.

### Two ways to run it

**A · Laptop only (no accounts, no internet needed).** `npm start` on the host laptop.
Phones join the printed `http://<laptop-ip>:3000/` address. Everyone must be on the
**same WiFi**, and the WiFi must not have client isolation enabled. Simplest and fastest
to set up — and it keeps working even if the office internet dies.

**B · Deployed relay (works on mobile data, from anywhere).** Push this folder to
Railway / Render / Fly. They auto-detect `package.json` and run `npm start`; set no
config beyond letting them assign `PORT`. Then either use the deployed URL directly, or
keep serving the pages from GitHub Pages and point them at the relay by setting
`window.QUIZ_SERVER` in `js/config.js` (or appending `?srv=https://your-relay` to the
links). `GET /healthz` returns a JSON heartbeat for uptime checks.

## Running it on the day

1. Open **`host.html`** at the address `npm start` printed. Press **F** for fullscreen.
2. A room code and QR appear. People scan it (phone camera app is enough — no app install),
   type a name, and land in the lobby. The lobby shows a live count as they join.
3. When the room has settled, hit **Start the quiz**.
4. For each question: the timer runs 30s, or the host can cut it short. Once *everyone*
   connected has answered, **the answer reveals itself automatically** — no waiting on
   stragglers, and no keypress needed.
5. The answer stays up until you advance. It is held on screen for ~2 seconds so a stray
   keypress can't skip it; the footer says "Showing the answer — hold on…" while held.
   Then advance to the leaderboard, and on to the next question.
6. After Q24 you get the podium, with confetti.
7. **To run it again**, use the buttons on the podium — no URL editing, no rescanning:
   - **Play again — same players** (or press `N`): keeps the same room code and the same
     connected phones, resets every score to zero, and in V2 draws a fresh set of questions.
     Players keep their names and stay in their seats.
   - **New group (clear players)**: same room stays open, but the roster is emptied and
     phones go back to the name screen with their previous name pre-filled. Use this when
     a different set of people is about to play.

### Host controls

| Key | Does |
|---|---|
| `Space` / `→` / `Enter` | Advance (next question → reveal → leaderboard → …) |
| `←` | Step back |
| `R` | Reveal the answer immediately |
| `B` | Jump to the leaderboard |
| `N` | Play again (podium only, so a stray press can't wipe a live game) |
| `F` | Fullscreen |

The two buttons at bottom-right do the same as `Space` and `←`.

**Don't hold the key down.** Advances are debounced and keyboard auto-repeat is ignored, so
a held `Space` no longer skips the answer — but a deliberate double-press still advances twice.

## Scoring

- Correct answer: **1000 points**, plus a **speed bonus up to 1000** that decays linearly
  across the 30 seconds. Answer instantly and you get ~2000; answer at 29s you get ~1030.
- Wrong or no answer: **0**. No negative marking.
- Timing is stamped **on the host** when your tap arrives, so a phone with a wrong clock
  (or a clever one) can't game it.
- Ties break on number of correct answers, then on who joined earlier.

## How it works (and what can go wrong)

The host tab is still the only authority on scores. The relay is deliberately dumb — it
forwards messages between the host tab and the phones in a room and knows nothing about
the rules, the questions or the scores.

- **Which network do phones need?** In laptop mode (A), the same WiFi as the laptop. In
  deployed mode (B), anything with internet, including mobile data.
- **The QR library is vendored locally** (`js/qrcode.min.js`) so a blocked CDN can't kill
  the event.
- **If the host tab crashes or gets closed**, just reopen `host.html`. Every score and the
  room code are mirrored to `localStorage` after each answer, so it comes back on the
  leaderboard where you left off and phones reconnect on their own.
- **If the relay process dies**, restart it. Host and phones reconnect by themselves and
  the game continues — scores live in the host tab, not in the relay. Verified by killing
  it mid-question.
- **If a phone drops** (screen lock, tunnel, browser kill), it reconnects and keeps its
  score — identity is a stable id in the phone's `localStorage`, not the connection.
- **Late joiners** are welcome any time; they start from 0 and get the live question at once.
- **Starting a fresh game** — including the morning after — open `host.html?new=1` to wipe
  the saved state and mint a new room code. Saves older than 6 hours are ignored anyway.
- **Pinning the room code** — `host.html?room=AZAD` forces that code instead of a random one,
  so you can print QR posters ahead of the event. Crash recovery still works.
- **Joining before the host is up** — phones can type a name and tap *I'm in* at any time.
  It's queued and goes through the moment the host screen appears; nobody has to keep retrying.

**Proven capacity: 45 players in one live session** at MG Road on the 80th Independence Day,
with no drops. Each phone holds one WebSocket to the relay, and the relay only forwards
messages, so it is not the bottleneck; the host laptop rendering the big screen is. Keep it
on power and not thermally throttled. There is no reason it wouldn't go well past 45.

## Editing the questions

Everything lives in **`js/questions.js`** — four sections, six questions each. Each entry:

```js
{
  q: "The question text",
  o: ["Option A", "Option B", "Option C", "Option D"],   // exactly 4
  a: 1,                                                   // index of the correct one
  why: "The bit the host reads out after the reveal."
}
```

`secondsPerQuestion` at the top of the file controls the timer. Sections carry a `name`,
`tag`, `blurb`, `icon` and `accent` colour that tints the UI for that round.

**Swapping a question in Version 1:** every section carries a `spares` array of extras.
Move an object from `spares` into `questions` and the one it replaces back into `spares`.
Keep each section at 6 so round timings stay predictable.

**Version 2 ignores that split** — it draws from `questions` + `spares` combined, so anything
you leave in `spares` is still in play there. Adding to `spares` deepens V2 without touching V1.
The bank currently holds 105 questions: 22 / 23 / 22 / 38 per round.

## Files

```
index.html        player app (phones) — reads ?r=ROOMCODE
host.html         big-screen host app (?v=2 for the shuffled version)
start.html        version chooser, for handing the screen to someone else
css/quiz.css      all styling, both apps
js/questions.js   the question bank
js/host.js        game state machine + scoring (authoritative)
js/player.js      thin phone client
js/net.js         WebSocket transport, shared by both
js/config.js      where the relay lives (blank = same origin)
js/qrcode.min.js  vendored, no CDN needed
server/server.js  relay + static file server
```

No build step. One small Node process, no database, no accounts.

## Troubleshooting on the day

- **Read the status line under the join button** — it names the exact stage that's failing:
  - *"connecting to the quiz relay…"* stuck → the phone can't reach the relay at all. In
    laptop mode, check the phone is on the same WiFi and the address matches what
    `npm start` printed.
  - *"waiting for the host screen to open room XXXX"* → relay is fine, the host tab isn't
    open on that code.
  - *"This page is on GitHub Pages…"* → the pages are served from somewhere that can't run
    a relay and none is configured. See deployment option B.
  Either way, you can still type a name and tap *I'm in* — it queues and goes through.
- **Watch the relay's terminal** — it logs every join and drop with a room and client id.
- **Nobody can join** — check the host's top-right chip says `ROOM XXXX LIVE` in green.
  If it says the relay dropped, it's retrying; a host reload is safe (scores survive).
- **A score looks wrong** — open the host's browser console and run `__azaadi.dump()`
  for the full state: every player, their points, and how many answers they've locked in.
