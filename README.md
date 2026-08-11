# Azaadi Quiz — BetterPlace MG Road, Independence Day

A live, QR-joined pub-style quiz for the office. One big screen runs the game; everyone
plays on their own phone. 24 questions across 4 rounds, 30 seconds each, and the
leaderboard rewards whoever answers correctly *fastest*.

## Running it on the day

1. Open **`host.html`** on the laptop driving the projector/TV. Press **F** for fullscreen.
2. A room code and QR appear. People scan it (phone camera app is enough — no app install),
   type a name, and land in the lobby. The lobby shows a live count as they join.
3. When the room has settled, hit **Start the quiz**.
4. For each question: the timer runs 30s, or the host can cut it short. Once *everyone*
   connected has answered, it auto-reveals — no waiting on stragglers.
5. After the reveal, advance to the leaderboard, then on to the next question.
6. After Q24 you get the podium, with confetti.

### Host controls

| Key | Does |
|---|---|
| `Space` / `→` / `Enter` | Advance (next question → reveal → leaderboard → …) |
| `←` | Step back |
| `R` | Reveal the answer immediately |
| `B` | Jump to the leaderboard |
| `F` | Fullscreen |

The two buttons at bottom-right do the same as `Space` and `←`.

## Scoring

- Correct answer: **1000 points**, plus a **speed bonus up to 1000** that decays linearly
  across the 30 seconds. Answer instantly and you get ~2000; answer at 29s you get ~1030.
- Wrong or no answer: **0**. No negative marking.
- Timing is stamped **on the host** when your tap arrives, so a phone with a wrong clock
  (or a clever one) can't game it.
- Ties break on number of correct answers, then on who joined earlier.

## How it works (and what can go wrong)

The host tab *is* the server. Phones connect straight to it over WebRTC using PeerJS's
free public signalling relay.

- **Everyone does NOT need to be on the same WiFi.** Phones on mobile data work fine.
  All that's needed is an internet connection on each device. Same WiFi is a small bonus —
  the data then hops over the LAN, so answer timing is a touch tighter.
- **PeerJS and QR libraries are vendored locally** (`js/peerjs.min.js`, `js/qrcode.min.js`)
  so a blocked CDN can't kill the event. Only the signalling handshake needs the internet.
- **If the host tab crashes or gets closed**, just reopen `host.html`. Every score and the
  room code are mirrored to `localStorage` after each answer, so it comes back on the
  leaderboard where you left off and phones reconnect on their own.
- **If a phone drops** (screen lock, tunnel, browser kill), it reconnects and keeps its
  score — identity is a stable id in the phone's `localStorage`, not the connection.
- **Late joiners** are welcome any time; they start from 0 and get the live question at once.
- **Starting a fresh game** — including the morning after — open `host.html?new=1` to wipe
  the saved state and mint a new room code. Saves older than 6 hours are ignored anyway.
- **Pinning the room code** — `host.html?room=AZAD` forces that code instead of a random one,
  so you can print QR posters ahead of the event. Crash recovery still works.
- **Joining before the host is up** — phones can type a name and tap *I'm in* at any time.
  It's queued and goes through the moment the host screen appears; nobody has to keep retrying.

Practical limits: comfortable to ~60 phones. Each phone is one WebRTC connection to the
host, so the host laptop should be on power and not thermally throttled.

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

## Files

```
index.html      player app (phones) — reads ?r=ROOMCODE
host.html       big-screen host app
css/quiz.css    all styling, both apps
js/questions.js the question bank
js/host.js      game state machine + scoring (authoritative)
js/player.js    thin phone client
js/peerjs.min.js, js/qrcode.min.js   vendored, no CDN needed
```

Pure static — no build step, no backend, no accounts.

## Troubleshooting on the day

- **Read the status line under the join button** — it names the exact stage that's failing:
  - *"reaching the quiz relay…"* stuck → the phone can't reach the signalling relay.
    Try mobile data instead of office WiFi; a restrictive network can block it.
  - *"relay up — looking for room XXXX…"* / *"room XXXX isn't open yet"* → the relay is fine,
    but no host is answering on that code. Check `host.html` is open and the code matches.
  - *"network trouble (type)"* → the bracketed word is the underlying PeerJS error; quote it.
  Either way, you can still type a name and tap *I'm in* — it queues.
- **Nobody can join** — check the host's top-right chip says `ROOM XXXX LIVE` in green.
  If it says the relay dropped, it's retrying; a host reload is safe (scores survive).
- **A score looks wrong** — open the host's browser console and run `__azaadi.dump()`
  for the full state: every player, their points, and how many answers they've locked in.
