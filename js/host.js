/* ===========================================================
   Quiz — HOST (big screen). Authoritative game server.
   The host tab owns all state; phones are thin clients over the
   relay. Answer times are stamped on receipt here, so nobody's
   phone clock can cheat the leaderboard.

   TWO VERSIONS, one codebase:
     host.html        Version 1 — the fixed, authored set. Never
                      changes, so every run is identical.
     host.html?v=2    Version 2 — draws a fresh six per round from
                      the whole bank each session, for repeat plays.
   The chosen set is saved with the game, so a crash recovery in
   V2 restores the same questions rather than reshuffling.

   CONTENT comes from packs/<id>.json, chosen with ?pack=<id>
   (packs/manifest.json lists them). All branding on this screen
   and on the phones comes from the pack, so adding a quiz is a
   JSON file, not a code change.
   =========================================================== */
(function () {
  "use strict";

  var Q = null;         // the loaded pack
  var DUR = 30000;      // set from the pack once it arrives
  var BASE = 1000;      // points for a correct answer
  var SPEED = 1000;     // additional points, decaying to 0 across the timer
  var KEYS = ["A", "B", "C", "D"];
  var ALPHA = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

  /* ---------- which pack, which version ---------- */
  var PACK = (/[?&]pack=([A-Za-z0-9_-]{1,60})/.exec(location.search) || [])[1]
             || "azaadi-independence";
  var MODE = /[?&]v=2(&|$)/.test(location.search) ? 2 : 1;
  var PER_ROUND = 6;

  /* Every question a round could ask: the authored six plus its spares.
     Order is stable, so an index into this pool is a durable id we can
     write into the save file. */
  function pool(sec) { return sec.questions.concat(sec.spares || []); }

  function pickSelection() {
    return Q.sections.map(function (sec) {
      if (MODE === 1) {
        // V1 is frozen — the authored six, in the authored order.
        return sec.questions.map(function (_, i) { return i; });
      }
      var idx = pool(sec).map(function (_, i) { return i; });
      for (var i = idx.length - 1; i > 0; i--) {        // Fisher–Yates
        var j = Math.floor(Math.random() * (i + 1));
        var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
      }
      return idx.slice(0, Math.min(PER_ROUND, idx.length));
    });
  }

  var FLAT = [];
  var selection = null;

  function buildFlat(sel) {
    selection = sel;
    FLAT = [];
    Q.sections.forEach(function (sec, si) {
      var p = pool(sec);
      (sel[si] || []).forEach(function (pi) {
        var q = p[pi];
        if (q) FLAT.push({ si: si, qi: FLAT.length, sec: sec, q: q, n: FLAT.length });
      });
    });
    // qi should count within the round, not across the whole quiz
    var perRound = {};
    FLAT.forEach(function (f) {
      perRound[f.si] = (perRound[f.si] || 0);
      f.qi = perRound[f.si]++;
    });
  }

  function roundSize(si) { return (selection && selection[si] ? selection[si].length : PER_ROUND); }

  /* ---------- DOM ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var screens = {
    lobby: $("scLobby"), section: $("scSection"), question: $("scQuestion"),
    board: $("scBoard"), podium: $("scPodium")
  };

  /* ---------- state ---------- */
  var players = Object.create(null);   // uid -> player
  var conns = Object.create(null);     // relay client id -> { id, open }
  var phase = "lobby";
  var cursor = -1;                     // index into FLAT
  var pendingSection = 0;
  var openAt = 0;
  var accepting = false;
  var ticker = null;
  var roomCode = null;
  var lastBoard = null;              // last standings payload, for reconnects
  var lastAdvance = 0;               // debounce for Space / Next
  var revealAt = 0;                  // when the answer went up, for the dwell guard
  var REVEAL_HOLD = 2200;            // ms the answer stays put before it can be skipped

  /* ===========================================================
     Networking
     =========================================================== */
  function makeCode() {
    var s = "";
    for (var i = 0; i < 4; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)];
    return s;
  }

  var link = null;                   // relay connection (see js/net.js)

  /* ===========================================================
     Crash recovery. The host tab is the only place scores live,
     so every scoring event is mirrored to localStorage. If the
     tab is closed, reloaded or crashes mid-event, reopening it
     restores the same room code and every score — phones
     reconnect on their own and carry on.
     Start a genuinely new game with host.html?new=1
     =========================================================== */
  var SAVE = "quiz.host." + PACK + ".v" + MODE;

  function persist() {
    try {
      localStorage.setItem(SAVE, JSON.stringify({
        room: roomCode, cursor: cursor, pendingSection: pendingSection,
        mode: MODE, selection: selection,
        savedAt: Date.now(),
        players: Object.keys(players).map(function (k) {
          var p = players[k];
          return {
            uid: p.uid, name: p.name, pts: p.pts, correct: p.correct,
            streak: p.streak, best: p.best, answers: p.answers, joinedAt: p.joinedAt
          };
        })
      }));
    } catch (e) { /* storage full or blocked — the game still runs */ }
  }

  function loadSave() {
    try { return JSON.parse(localStorage.getItem(SAVE) || "null"); }
    catch (e) { return null; }
  }

  function boot() {
    var fresh = /[?&]new=1/.test(location.search);
    if (fresh) { try { localStorage.removeItem(SAVE); } catch (e) {} }

    /* host.html?room=ABCD pins the room code, so QR posters can be
       printed before the event instead of reading it off the screen.
       Crash recovery still applies — only the code is forced. */
    var forced = (/[?&]room=([A-Za-z0-9]{4})/.exec(location.search) || [])[1];

    var saved = fresh ? null : loadSave();
    // A save older than six hours is last event's, not a crash — ignore it.
    if (saved && saved.savedAt && Date.now() - saved.savedAt > 6 * 3600e3) saved = null;
    // A save from a different room belongs to another game; don't graft it on.
    if (saved && forced && saved.room !== forced.toUpperCase()) saved = null;
    // Never load a V1 save into a V2 session or vice versa.
    if (saved && saved.mode && saved.mode !== MODE) saved = null;

    /* Restore the exact question set that was in play — answers are keyed
       by position, so reshuffling on recovery would misattribute scores. */
    buildFlat(saved && saved.selection ? saved.selection : pickSelection());

    if (saved && saved.room) {
      roomCode = saved.room;
      (saved.players || []).forEach(function (s) {
        players[s.uid] = {
          uid: s.uid, name: s.name, pts: s.pts || 0, correct: s.correct || 0,
          streak: s.streak || 0, best: s.best || 0, answers: s.answers || {},
          joinedAt: s.joinedAt || Date.now(), cid: null
        };
      });
      cursor = typeof saved.cursor === "number" ? saved.cursor : -1;
      pendingSection = saved.pendingSection || 0;
    } else {
      roomCode = forced ? forced.toUpperCase() : makeCode();
    }

    /* Write the save immediately, so the chosen question set is locked to
       this room from the very start. Without this, a V2 host that crashed
       before the first answer would come back with a different set. */
    persist();

    openPeer();

    // Resume onto the leaderboard for wherever we left off.
    if (cursor >= 0) {
      showBoard(cursor === FLAT.length - 1);
      var n = countPlayers();
      $("footNote").textContent = "↺ Recovered game — " + n + " player" +
        (n === 1 ? "" : "s") + ", resuming after question " + (cursor + 1) +
        " of " + FLAT.length + ". Press Next to carry on.";
    }
  }

  function openPeer() {
    var bad = QuizNet.misconfigured();
    if (bad) { conn(false, "relay not configured"); alertConfig(bad); return; }

    link = QuizNet.openHost(roomCode, {
      onReady: function (info) {
        conn(true, "room " + roomCode + " live");
        paintRoom();
        /* The relay is authoritative about who is connected right now.
           Rebuild from its list rather than merging, so sockets from
           before a relay restart don't linger and count as present. */
        Object.keys(conns).forEach(function (k) { delete conns[k]; });
        (info.players || []).forEach(function (id) { conns[id] = { id: id, open: true }; });
        if (phase === "lobby") paintLobby();
        else if (phase === "question") paintAnsweredCount();
      },
      onStatus: function (state, txt) { if (state !== "ok") conn(false, txt); },
      onDown: function () { conn(false, "relay dropped — reconnecting"); },
      onPeerOpen: function (id) {
        conns[id] = { id: id, open: true };
        send(conns[id], {
          t: "hello", room: roomCode,
          brand: { title: Q.title, subtitle: Q.subtitle, flag: !!(Q.theme && Q.theme.flag), accent: Q.accent }
        });
      },
      onPeerClose: function (id) {
        delete conns[id];
        markOffline();
      },
      onMsg: function (data, from) {
        if (!conns[from]) conns[from] = { id: from, open: true };
        onMessage(conns[from], data);
      }
    });
  }

  function alertConfig(msg) {
    var box = $("qrBox");
    if (box) {
      box.innerHTML = '<div style="color:#7a0016;font-weight:800;font-size:13px;' +
        'line-height:1.5;padding:14px;text-align:left">' + esc(msg) + "</div>";
    }
    $("footNote").textContent = "Relay not configured — see README.";
  }

  function conn(ok, txt) {
    $("connDot").style.color = ok ? "var(--good)" : "var(--bad)";
    $("connTxt").textContent = txt;
  }

  function send(c, obj) { if (c && link) link.to(c.id, obj); }

  function broadcast(obj) {
    if (link) link.broadcast(obj);
  }

  function toPlayer(p, obj) {
    var c = conns[p.cid];
    if (c) send(c, obj);
  }

  /* A player is "online" iff the relay still has their socket. Deriving
     it instead of storing a flag avoids a race where a stale close event
     (a phone refreshing) lands after the fresh rejoin. */
  function isOnline(p) {
    var c = conns[p.cid];
    return !!(c && c.open);
  }

  function markOffline() {
    if (phase === "lobby") paintLobby();
    else if (phase === "question") paintAnsweredCount();
  }

  /* ---------- inbound ---------- */
  function onMessage(c, m) {
    if (!m || !m.t) return;

    if (m.t === "join") {
      var uid = String(m.uid || c.id).slice(0, 60);
      var name = uniqueName(cleanName(m.name), uid);
      var p = players[uid];
      if (!p) {
        p = players[uid] = {
          uid: uid, name: name, pts: 0, correct: 0, streak: 0, best: 0,
          answers: {}, joinedAt: Date.now(), cid: c.id
        };
      } else {
        p.name = name || p.name;
        p.cid = c.id;
      }
      send(c, {
        t: "joined", name: p.name, pts: p.pts, total: FLAT.length,
        brand: { title: Q.title, subtitle: Q.subtitle, flag: !!(Q.theme && Q.theme.flag), accent: Q.accent }
      });
      persist();
      if (phase === "lobby") paintLobby();
      else resync(p);
      return;
    }

    if (m.t === "answer") {
      var pl = findByCid(c.id);
      /* A tap from a socket we don't recognise means this phone's record
         points at a dead connection (it reconnected without us seeing the
         re-join). Ask it to identify itself instead of eating the answer. */
      if (!pl) { send(c, { t: "rejoin" }); return; }
      if (!accepting) return;
      if (cursor < 0 || m.n !== FLAT[cursor].n) return;    // stale question
      if (pl.answers[m.n] !== undefined) return;            // already locked in

      var ms = Math.min(Date.now() - openAt, DUR);
      var right = m.pick === FLAT[cursor].q.a;
      var gain = right ? BASE + Math.round(SPEED * Math.max(0, (DUR - ms) / DUR)) : 0;

      pl.answers[m.n] = { pick: m.pick, ms: ms, right: right, gain: gain };
      pl.pts += gain;
      if (right) { pl.correct++; pl.streak++; pl.best = Math.max(pl.best, pl.streak); }
      else pl.streak = 0;

      send(c, { t: "locked", ms: ms, n: m.n });
      persist();
      paintAnsweredCount();
      return;
    }
  }

  function findByCid(cid) {
    var k = Object.keys(players);
    for (var i = 0; i < k.length; i++) if (players[k[i]].cid === cid) return players[k[i]];
    return null;
  }

  function cleanName(n) {
    n = String(n == null ? "" : n).replace(/\s+/g, " ").trim().slice(0, 22);
    return n || "Anonymous";
  }

  /* Two people called Rahul would be indistinguishable on the big
     screen, so the second one becomes "Rahul (2)". */
  function uniqueName(name, uid) {
    var taken = Object.keys(players).filter(function (k) { return k !== uid; })
      .map(function (k) { return players[k].name.toLowerCase(); });
    if (taken.indexOf(name.toLowerCase()) < 0) return name;
    for (var i = 2; i < 60; i++) {
      var cand = name + " (" + i + ")";
      if (taken.indexOf(cand.toLowerCase()) < 0) return cand;
    }
    return name;
  }

  /* Bring a late joiner / refreshed phone up to the current screen. */
  function resync(p) {
    if (phase === "question" && accepting) {
      var item = FLAT[cursor];
      var already = p.answers[item.n];
      toPlayer(p, {
        t: "q", n: item.n, idx: cursor + 1, total: FLAT.length,
        section: item.sec.name, accent: item.sec.accent,
        q: item.q.q, o: item.q.o,
        remain: Math.max(0, DUR - (Date.now() - openAt)), dur: DUR,
        locked: already ? already.pick : null
      });
    } else if (phase === "reveal") {
      pushReveal(p);
    } else if (phase === "board" && lastBoard) {
      toPlayer(p, {
        t: "board", top: lastBoard.top, pts: p.pts,
        rank: rankOf(p), of: countPlayers(), final: lastBoard.final
      });
    } else {
      toPlayer(p, { t: "wait", pts: p.pts, rank: rankOf(p), of: countPlayers() });
    }
  }

  /* ===========================================================
     Rendering
     =========================================================== */
  function show(name) {
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle("on", k === name); });
  }

  function paintRoom() {
    var url = location.href.replace(/host\.html.*$/, "").replace(/\/?$/, "/") + "?r=" + roomCode;
    $("roomCode").textContent = roomCode;
    $("roomUrl").textContent = url.replace(/^https?:\/\//, "");
    var box = $("qrBox");
    box.innerHTML = "";
    try {
      // qrcodejs: renders into the container element itself
      new QRCode(box, {
        text: url, width: 480, height: 480,
        colorDark: "#060913", colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.M
      });
    } catch (e) {
      box.innerHTML = '<div style="color:#060913;font-weight:800;font-size:13px;word-break:break-all;padding:10px">' +
        esc(url) + "</div>";
    }
  }

  function countPlayers() { return roster().length; }

  function onlineCount() {
    return roster().filter(isOnline).length;
  }

  /* Everyone who counts as "in the game": still connected, or gone but
     with at least one answer on the board. Filters out phones that
     opened the link and wandered off without ever playing. */
  function roster() {
    return Object.keys(players).map(function (k) { return players[k]; })
      .filter(function (p) { return isOnline(p) || Object.keys(p.answers).length > 0; });
  }

  function paintLobby() {
    var list = roster().sort(function (a, b) { return b.joinedAt - a.joinedAt; });
    $("lobbyCount").textContent = list.length;
    $("roster").innerHTML = list.slice(0, 40).map(function (p) {
      return '<span class="pl-tag"><span class="av">' + (isOnline(p) ? "●" : "○") + "</span>" + esc(p.name) + "</span>";
    }).join("");
    $("footNote").textContent = list.length
      ? list.length + " player" + (list.length === 1 ? "" : "s") + " ready — hit Start when the room settles."
      : "Waiting for players — start when the room fills up.";
  }

  function paintAnsweredCount() {
    var n = 0, tot = 0;
    roster().forEach(function (p) {
      if (!isOnline(p)) return;
      tot++;
      if (cursor >= 0 && p.answers[FLAT[cursor].n] !== undefined) n++;
    });
    $("qAnswered").innerHTML = "<b>" + n + "</b> / " + tot + " answered";
    if (accepting && tot > 0 && n >= tot) setTimeout(function () { if (accepting) doReveal(); }, 700);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- section intro ---------- */
  function showSection(si) {
    var sec = Q.sections[si];
    pendingSection = si;
    phase = "section";
    document.documentElement.style.setProperty("--accent", sec.accent);
    $("secIco").textContent = sec.icon;
    $("secKicker").textContent = "Round " + (si + 1) + " of " + Q.sections.length + " · " + sec.tag;
    $("secName").textContent = sec.name;
    $("secBlurb").textContent = sec.blurb;
    $("chipSection").textContent = "Round " + (si + 1);
    $("chipProgress").textContent = roundSize(si) + " questions";
    $("footNote").textContent = "Round " + (si + 1) + " — " + sec.name;
    $("btnNext").textContent = "First question →";
    show("section");
    persist();
    broadcast({ t: "section", name: sec.name, icon: sec.icon, blurb: sec.blurb, idx: si + 1, of: Q.sections.length, accent: sec.accent });
  }

  /* ---------- question ---------- */
  function askQuestion(i) {
    cursor = i;
    var item = FLAT[i];
    phase = "question";
    accepting = true;
    openAt = Date.now();
    document.documentElement.style.setProperty("--accent", item.sec.accent);

    $("chipSection").textContent = item.sec.name;
    $("chipProgress").textContent = (i + 1) + " / " + FLAT.length;
    $("qSection").textContent = item.sec.icon + " " + item.sec.name;
    $("qNum").textContent = "Q" + (item.qi + 1) + " of " + roundSize(item.si);
    $("qText").textContent = item.q.q;
    $("whySlot").innerHTML = "";
    $("btnNext").textContent = "Reveal answer →";
    $("footNote").textContent = "Question " + (i + 1) + " of " + FLAT.length + " — timer running";

    $("qOpts").innerHTML = item.q.o.map(function (o, k) {
      return '<div class="opt" data-k="' + k + '">' +
        '<span class="bar"></span><span class="k">' + KEYS[k] + "</span>" +
        "<span>" + esc(o) + "</span>" +
        '<span class="pct">0%</span></div>';
    }).join("");

    show("question");
    persist();
    paintAnsweredCount();
    startTimer();

    broadcast({
      t: "q", n: item.n, idx: i + 1, total: FLAT.length,
      section: item.sec.name, accent: item.sec.accent,
      q: item.q.q, o: item.q.o, remain: DUR, dur: DUR, locked: null
    });
  }

  function startTimer() {
    stopTimer();
    var C = 251.33;
    ticker = setInterval(function () {
      var left = Math.max(0, DUR - (Date.now() - openAt));
      var secs = Math.ceil(left / 1000);
      $("tnum").textContent = secs;
      $("ringArc").setAttribute("stroke-dashoffset", String(C * (1 - left / DUR)));
      $("ringArc").setAttribute("stroke", left <= 5000 ? "#e8503f" : "#ffc401");
      $("ring").classList.toggle("warn", left <= 5000);
      if (left <= 0) doReveal();
    }, 100);
  }
  function stopTimer() { if (ticker) { clearInterval(ticker); ticker = null; } }

  /* ---------- reveal ---------- */
  function doReveal() {
    if (phase !== "question") return;
    stopTimer();
    accepting = false;
    phase = "reveal";
    revealAt = Date.now();
    var item = FLAT[cursor];

    // distribution across the four options
    var tally = [0, 0, 0, 0], total = 0;
    Object.keys(players).forEach(function (k) {
      var a = players[k].answers[item.n];
      if (a) { tally[a.pick]++; total++; }
    });

    Array.prototype.forEach.call($("qOpts").children, function (el) {
      var k = +el.dataset.k;
      var pct = total ? Math.round((tally[k] / total) * 100) : 0;
      el.classList.add("showpct", k === item.q.a ? "reveal-y" : "reveal-n");
      el.querySelector(".pct").textContent = pct + "%";
      el.querySelector(".bar").style.width = pct + "%";
    });

    persist();
    $("whySlot").innerHTML =
      '<div class="answerline"><span class="k">' + KEYS[item.q.a] + "</span>" +
      '<span class="lab">Correct answer</span>' +
      '<span class="val">' + esc(item.q.o[item.q.a]) + "</span></div>" +
      '<div class="why"><b>Why</b>' + esc(item.q.why) + "</div>";
    $("btnNext").textContent = "Leaderboard →";
    $("footNote").textContent = total + " of " + onlineCount() + " answered · " +
      tally[item.q.a] + " got it right · answer was " + KEYS[item.q.a];

    Object.keys(players).forEach(function (k) { pushReveal(players[k]); });
  }

  function pushReveal(p) {
    var item = FLAT[cursor];
    var a = p.answers[item.n] || null;
    toPlayer(p, {
      t: "reveal", n: item.n, a: item.q.a, why: item.q.why,
      pick: a ? a.pick : null, right: a ? a.right : false,
      gain: a ? a.gain : 0, ms: a ? a.ms : null,
      pts: p.pts, streak: p.streak, rank: rankOf(p), of: countPlayers()
    });
  }

  /* ---------- leaderboard ---------- */
  function standings() {
    return roster()
      .sort(function (a, b) {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.correct !== a.correct) return b.correct - a.correct;
        return a.joinedAt - b.joinedAt;
      });
  }
  function rankOf(p) {
    var s = standings();
    for (var i = 0; i < s.length; i++) if (s[i].uid === p.uid) return i + 1;
    return s.length;
  }

  function showBoard(isFinal) {
    phase = "board";
    var rows = standings();
    var top = rows.slice(0, 10);
    var max = rows.length ? Math.max(1, rows[0].pts) : 1;

    $("lbTitle").textContent = isFinal ? "Final standings" : "Leaderboard";
    $("lbSub").textContent = isFinal
      ? FLAT.length + " questions · " + rows.length + " players"
      : "after question " + (cursor + 1) + " of " + FLAT.length;
    $("chipSection").textContent = isFinal ? "Final" : "Leaderboard";

    $("lbRows").innerHTML = top.map(function (p, i) {
      var lastGain = cursor >= 0 && p.answers[FLAT[cursor].n] ? p.answers[FLAT[cursor].n].gain : 0;
      return '<div class="lb-row r' + (i + 1) + '" style="animation-delay:' + (i * 0.05) + 's">' +
        '<span class="fill" data-w="' + Math.round((p.pts / max) * 100) + '"></span>' +
        '<span class="rk">' + (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1) + "</span>" +
        '<span class="nm">' + esc(p.name) + "</span>" +
        '<span class="streak">' + p.correct + " right" + (p.streak >= 3 ? " · 🔥" + p.streak : "") + "</span>" +
        '<span class="delta">' + (lastGain && !isFinal ? "+" + lastGain : "") + "</span>" +
        '<span class="pts">' + p.pts.toLocaleString("en-IN") + "</span>" +
        "</div>";
    }).join("") || '<div class="lb-row"><span class="nm" style="color:var(--muted)">No players yet.</span></div>';

    requestAnimationFrame(function () {
      Array.prototype.forEach.call($("lbRows").querySelectorAll(".fill"), function (f) {
        f.style.width = f.dataset.w + "%";
      });
    });

    $("btnNext").textContent = isFinal ? "Show the podium →" : "Next question →";
    $("footNote").textContent = isFinal ? "That's a wrap."
      : "Standings after " + (cursor + 1) + " question" + (cursor === 0 ? "" : "s");
    show("board");
    persist();

    var slim = top.slice(0, 5).map(function (p) { return { name: p.name, pts: p.pts }; });
    lastBoard = { top: slim, final: !!isFinal };
    Object.keys(players).forEach(function (k) {
      var p = players[k];
      toPlayer(p, { t: "board", top: slim, pts: p.pts, rank: rankOf(p), of: countPlayers(), final: !!isFinal });
    });
  }

  /* ---------- podium ---------- */
  function showPodium() {
    phase = "podium";
    var s = standings().slice(0, 3);
    var order = [s[1], s[0], s[2]];              // 2nd, 1st, 3rd for visual staging
    var cls = ["p2", "p1", "p3"], medal = ["🥈", "🥇", "🥉"], label = ["Runner-up", "Champion", "Third place"];
    $("podRow").innerHTML = order.map(function (p, i) {
      if (!p) return "";
      return '<div class="pod ' + cls[i] + '">' +
        '<div class="medal">' + medal[i] + "</div>" +
        '<div class="nm">' + esc(p.name) + "</div>" +
        '<div class="pts">' + p.pts.toLocaleString("en-IN") + "</div>" +
        '<div class="sub">' + label[i] + " · " + p.correct + "/" + FLAT.length + " right</div>" +
        "</div>";
    }).join("");
    $("chipSection").textContent = "Podium";
    $("btnNext").textContent = "Play again →";
    $("footNote").textContent = "Jai Hind 🇮🇳";
    show("podium");
    confetti();
    var win = s[0];
    Object.keys(players).forEach(function (k) {
      var p = players[k];
      toPlayer(p, {
        t: "final", rank: rankOf(p), of: countPlayers(), pts: p.pts,
        correct: p.correct, total: FLAT.length, winner: win ? win.name : null
      });
    });
  }

  /* ===========================================================
     Flow control
     =========================================================== */
  /* Two things used to skip the answer entirely:
     a held Space key (auto-repeat fires many keydowns), and a press that
     landed just after the all-answered auto-reveal, which read as
     "reveal -> leaderboard". Both showed the audience a leaderboard with no
     answer in between. Debounce every advance, and hold the reveal on
     screen for a beat before it can be skipped. */
  function canAdvance() {
    var now = Date.now();
    if (now - lastAdvance < 450) return false;
    if (phase === "reveal" && now - revealAt < REVEAL_HOLD) {
      $("footNote").textContent = "Showing the answer — hold on…";
      return false;
    }
    lastAdvance = now;
    return true;
  }

  function next() {
    if (!canAdvance()) return;
    if (phase === "lobby") return showSection(0);
    if (phase === "section") {
      var first = FLAT.findIndex(function (f) { return f.si === pendingSection; });
      return askQuestion(first);
    }
    if (phase === "question") return doReveal();
    if (phase === "reveal") return showBoard(cursor === FLAT.length - 1);
    if (phase === "board") {
      if (cursor >= FLAT.length - 1) return showPodium();
      var nxt = FLAT[cursor + 1];
      if (nxt.si !== FLAT[cursor].si) return showSection(nxt.si);
      return askQuestion(cursor + 1);
    }
  }

  function back() {
    var now = Date.now();
    if (now - lastAdvance < 450) return;
    lastAdvance = now;
    stopTimer();
    accepting = false;
    if (phase === "podium") return showBoard(true);
    if (phase === "board" || phase === "reveal") {
      if (cursor < 0) { phase = "lobby"; show("lobby"); paintLobby(); return; }
      phase = "reveal"; return showBoard(cursor === FLAT.length - 1);
    }
    if (phase === "question") { phase = "reveal"; return doReveal(); }
    if (phase === "section") {
      phase = "lobby"; cursor = -1; show("lobby"); paintLobby();
      $("btnNext").textContent = "Start the quiz →";
      broadcast({ t: "wait", pts: 0, rank: 0, of: countPlayers() });
    }
  }

  /* ===========================================================
     Starting another game

     The podium used to be a dead end — the only way on was to edit the
     URL, which nobody should have to do mid-event. This resets in place
     and keeps the SAME room code and the same open sockets, so nobody
     rescans the QR or retypes their name. In V2 it also draws a fresh
     set of questions, so a rematch isn't the same quiz.
     =========================================================== */
  function newGame(opts) {
    opts = opts || {};
    stopTimer();
    accepting = false;
    phase = "lobby";
    cursor = -1;
    pendingSection = 0;
    lastBoard = null;
    revealAt = 0;
    lastAdvance = Date.now();

    if (opts.clearPlayers) {
      Object.keys(players).forEach(function (k) { delete players[k]; });
    } else {
      Object.keys(players).forEach(function (k) {
        var p = players[k];
        p.pts = 0; p.correct = 0; p.streak = 0; p.best = 0; p.answers = {};
      });
    }

    // V2 is meant to differ every session, so a rematch rerolls the questions.
    if (MODE === 2) buildFlat(pickSelection());

    persist();

    document.documentElement.style.setProperty("--accent", "#ff9518");
    $("chipSection").textContent = "Lobby";
    $("chipProgress").textContent = "— / —";
    $("btnNext").textContent = "Start the quiz →";
    show("lobby");
    paintLobby();
    paintRoom();
    $("footNote").textContent = opts.clearPlayers
      ? "Fresh game — room " + roomCode + " still open, waiting for players to scan."
      : "Fresh game — same room, everyone still connected. Scores reset to zero.";

    // Send phones back to the waiting room with a clean slate.
    broadcast({ t: "reset", clearName: !!opts.clearPlayers });
  }

  $("btnNext").addEventListener("click", function () {
    // At the podium the primary button starts another game rather than advancing.
    if (phase === "podium") return newGame({ keepPlayers: true });
    next();
  });
  $("btnBack").addEventListener("click", back);
  $("btnAgain").addEventListener("click", function () { newGame({ keepPlayers: true }); });
  $("btnFresh").addEventListener("click", function () { newGame({ clearPlayers: true }); });

  document.addEventListener("keydown", function (e) {
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.repeat) return;            // a held key must not blow through screens
    var k = e.key.toLowerCase();
    if (e.key === " " || e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
    else if (k === "r") { if (phase === "question") doReveal(); }
    else if (k === "b") { if (cursor >= 0) showBoard(cursor === FLAT.length - 1); }
    else if (k === "n") {
      // Only from the podium, so a stray N can't wipe a game in progress.
      if (phase === "podium") newGame({ keepPlayers: true });
    }
    else if (k === "f") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    }
  });

  window.addEventListener("beforeunload", function (e) {
    if (phase !== "lobby") { e.preventDefault(); e.returnValue = ""; }
  });

  /* ===========================================================
     Confetti
     =========================================================== */
  function confetti() {
    var cv = $("confetti"), ctx = cv.getContext("2d");
    var w = cv.width = innerWidth, h = cv.height = innerHeight;
    var cols = ["#ff9933", "#ffffff", "#138808", "#ffc401", "#2142b9"];
    var bits = [];
    for (var i = 0; i < 190; i++) {
      bits.push({
        x: Math.random() * w, y: -30 - Math.random() * h * 0.7,
        r: 4 + Math.random() * 7, c: cols[i % cols.length],
        vy: 2.4 + Math.random() * 3.6, vx: -1.4 + Math.random() * 2.8,
        a: Math.random() * 6.28, va: -0.14 + Math.random() * 0.28
      });
    }
    var frames = 0;
    (function loop() {
      ctx.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        b.y += b.vy; b.x += b.vx; b.a += b.va;
        if (b.y > h + 40) { b.y = -30; b.x = Math.random() * w; }
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
        ctx.fillStyle = b.c; ctx.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * 0.6);
        ctx.restore();
      });
      if (++frames < 560) requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, w, h);
    })();
  }

  /* Inspection hook — handy if anything looks off mid-event:
     open the host console and run __azaadi.dump() */
  window.__azaadi = {
    players: players,
    conns: conns,
    dump: function () {
      return {
        mode: MODE, phase: phase, cursor: cursor, accepting: accepting, room: roomCode,
        questions: FLAT.map(function (f) { return f.sec.id + ": " + f.q.q.slice(0, 50); }),
        conns: Object.keys(conns).length,
        players: Object.keys(players).map(function (k) {
          var p = players[k];
          return {
            name: p.name, uid: p.uid, cid: p.cid, online: isOnline(p),
            pts: p.pts, correct: p.correct, answers: Object.keys(p.answers).length
          };
        })
      };
    }
  };

  /* Make the running version obvious to whoever is driving the screen. */
  function badgeVersion() {
    var el = $("chipMode");
    if (el) {
      el.innerHTML = MODE === 2 ? "<b>V2</b> shuffled" : "<b>V1</b> fixed";
      el.style.borderColor = MODE === 2 ? "rgba(50,202,212,.5)" : "rgba(255,196,1,.45)";
    }
    if (MODE === 2) {
      var total = Q.sections.reduce(function (n, sec) { return n + pool(sec).length; }, 0);
      var rules = document.querySelector(".lobby-rules");
      if (rules) {
        var c = document.createElement("span");
        c.className = "chip";
        c.innerHTML = "🎲 <b>Fresh</b> set from " + total + " questions";
        rules.appendChild(c);
      }
    }
  }

  /* ===========================================================
     Load the pack, then start. Everything above is inert until Q
     exists, so nothing runs against a half-loaded quiz.
     =========================================================== */
  function applyBranding() {
    DUR = (Q.secondsPerQuestion || 30) * 1000;
    document.title = Q.title + " · Host" + (MODE === 2 ? " (V2 shuffled)" : "") + " · BetterPlace";

    $("brandTitle").textContent = Q.title;
    $("brandSub").textContent = Q.subtitle || "";

    document.body.classList.toggle("generic", !(Q.theme && Q.theme.flag));
    var flag = document.querySelectorAll(".js-flag");
    Array.prototype.forEach.call(flag, function (el) {
      el.style.display = (Q.theme && Q.theme.flag) ? "" : "none";
    });

    $("lobbyIcon").textContent = Q.icon || "🎯";
    $("lobbyEyebrow").innerHTML = esc(Q.eyebrow || Q.subtitle || "");
    $("lobbyLead").textContent = Q.lead || "";
    document.documentElement.style.setProperty("--accent", Q.accent || "#ff9518");
  }

  function fatal(msg) {
    conn(false, "pack failed to load");
    $("lobbyLead").textContent = msg;
    $("footNote").textContent = "Could not start — see the message above.";
  }

  conn(false, "loading quiz…");
  fetch("packs/" + PACK + ".json", { cache: "no-cache" })
    .then(function (r) {
      if (!r.ok) throw new Error("packs/" + PACK + ".json returned " + r.status);
      return r.json();
    })
    .then(function (pack) {
      if (!pack || !pack.sections || !pack.sections.length) throw new Error("pack has no rounds");
      Q = pack;
      applyBranding();
      badgeVersion();
      paintLobby();
      boot();
    })
    .catch(function (e) {
      fatal("Couldn't load the quiz pack “" + PACK + "”. " + e.message +
            " Check packs/manifest.json for the available ids.");
    });
})();
