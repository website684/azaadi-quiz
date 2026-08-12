/* ===========================================================
   Azaadi Quiz — PLAYER (phone). Thin client: renders whatever
   the host sends, sends back one tap per question. A stable
   uid in localStorage means a refresh or a dropped signal
   rejoins with the score intact.
   =========================================================== */
(function () {
  "use strict";

  var KEYS = ["A", "B", "C", "D"];
  var $ = function (id) { return document.getElementById(id); };

  var screens = ["pLanding", "pJoin", "pWait", "pQ", "pRes", "pBoard", "pFinal", "pLost"];
  function show(id) {
    screens.forEach(function (s) { $(s).classList.toggle("on", s === id); });
    window.scrollTo(0, 0);
  }

  /* ---------- identity ---------- */
  var uid = localStorage.getItem("azaadi.uid");
  if (!uid) {
    uid = "u" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    localStorage.setItem("azaadi.uid", uid);
  }

  var room = (new URLSearchParams(location.search).get("r") || "").toUpperCase().trim();
  var myName = localStorage.getItem("azaadi.name") || "";
  var link = null, joined = false;
  var linked = false;      // relay reachable and host present
  var wantsIn = false;     // name entered, waiting for the link to send it
  var lostTimer = null;    // grace period before crying "lost the room"
  var current = null, locked = null, tick = null;
  var retryTimer = null, retries = 0;

  /* ===========================================================
     Landing / join
     =========================================================== */
  if (!room) {
    show("pLanding");
    $("btnCode").addEventListener("click", function () {
      var c = $("codeIn").value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
      if (c.length < 4) { $("codeIn").focus(); return; }
      location.search = "?r=" + c;
    });
    $("codeIn").addEventListener("keydown", function (e) { if (e.key === "Enter") $("btnCode").click(); });
  } else {
    show("pJoin");
    $("nameIn").value = myName;
    connect();
    $("btnJoin").addEventListener("click", doJoin);
    $("nameIn").addEventListener("keydown", function (e) { if (e.key === "Enter") doJoin(); });
  }

  $("btnRetry").addEventListener("click", function () { retries = 0; if (link) link.reconnect(); else connect(); });

  /* Typing a name must never depend on the network. The name is stored
     and queued; it goes out the instant the link opens. */
  function doJoin() {
    var n = $("nameIn").value.replace(/\s+/g, " ").trim().slice(0, 22);
    if (!n) { $("nameIn").focus(); return; }
    myName = n;
    localStorage.setItem("azaadi.name", n);
    wantsIn = true;

    if (linked) { flushJoin(); return; }
    status("wait", "got your name — joining the moment the link is up…");
    connect();                       // nudge a stalled attempt
  }

  function flushJoin() {
    if (!link || !link.isUp()) return;
    link.send({ t: "join", uid: uid, name: myName });
  }

  /* state: "ok" | "wait" | "err" — the dot colour only; the button
     stays usable throughout so nobody is ever stuck staring at it. */
  function status(state, txt) {
    $("joinDot").className = "dot" + (state === "ok" ? " ok" : state === "err" ? " err" : "");
    $("joinTxt").textContent = txt;
  }

  /* ===========================================================
     Networking — one WebSocket to the relay (js/net.js)
     =========================================================== */
  function connect() {
    if (link) { link.reconnect(); return; }

    link = QuizNet.openPlayer(room, {
      onStatus: function (state, txt) {
        if (!joined) status(state, txt);
        else if (state !== "ok") $("lostStat").textContent = txt;
      },

      onReady: function (info) {
        linked = true;
        retries = 0;
        recovered();
        if (info.hostPresent) {
          if (joined || wantsIn || myName) flushJoin();
          if (!joined) status("ok", "connected to room " + room + " — enter your name");
        } else {
          if (!joined) status("wait", "waiting for the host screen to open room " + room + "…");
        }
      },

      // The host screen came online after us — send the queued name now.
      onHostHere: function () {
        linked = true;
        recovered();
        if (joined || wantsIn || myName) flushJoin();
        if (!joined) status("ok", "connected to room " + room + " — enter your name");
      },

      onHostGone: function () {
        if (!joined) status("wait", "host screen closed — waiting for it to come back…");
        else dropped("the host screen went offline");
      },

      onDown: function () {
        linked = false;
        if (!joined) status("wait", "reconnecting to the relay…");
        else dropped("connection to the relay dropped");
      },

      onMsg: function (data) { onMessage(data); }
    });
  }

  /* Most drops come straight back. Showing a full-screen "lost the room"
     for a one-second blip made the quiz feel broken, so hold it back for a
     moment; if we reconnect inside that window the player sees nothing. */
  function dropped(msg) {
    if (!joined || lostTimer) return;
    lostTimer = setTimeout(function () {
      lostTimer = null;
      if (link && link.isUp()) return;         // already back
      $("lostP").textContent = msg + ". Your score is safe — reconnecting now.";
      show("pLost");
    }, 2500);
  }

  function recovered() {
    if (lostTimer) { clearTimeout(lostTimer); lostTimer = null; }
  }

  /* ===========================================================
     Inbound messages
     =========================================================== */
  function onMessage(m) {
    if (!m || !m.t) return;

    if (m.t === "hello") {
      linked = true;
      applyBrand(m.brand);
      if (wantsIn || myName) flushJoin();
      if (!joined) status("ok", "connected to room " + m.room + " — enter your name");
      return;
    }



    if (m.t === "joined") {
      joined = true;
      applyBrand(m.brand);
      $("pYou").hidden = false;
      $("pName").textContent = m.name;
      $("pPts").textContent = Number(m.pts || 0).toLocaleString("en-IN");
      show("pWait");
      $("waitH").textContent = "You're in, " + m.name.split(" ")[0] + ".";
      $("waitP").textContent = "Eyes on the big screen — the question shows up here the moment it goes live.";
      return;
    }

    if (m.t === "wait") {
      setPts(m.pts);
      if (joined) {
        show("pWait");
        $("waitH").textContent = "Standing by.";
        $("waitP").textContent = "Next question is loading on the big screen.";
      }
      return;
    }

    if (m.t === "section") {
      show("pWait");
      $("waitH").textContent = m.icon + " Round " + m.idx + ": " + m.name;
      $("waitP").textContent = m.blurb;
      if (m.accent) document.documentElement.style.setProperty("--accent", m.accent);
      return;
    }

    if (m.t === "q") { renderQuestion(m); return; }

    if (m.t === "locked") {
      $("pqHint").textContent = "Locked in at " + (m.ms / 1000).toFixed(1) + "s. Sit tight.";
      return;
    }

    // The host doesn't recognise our socket — identify ourselves again.
    if (m.t === "rejoin") { flushJoin(); return; }

    /* The host started another game on the same room. Stay connected and
       keep our name; just clear the score and wait for question one. */
    if (m.t === "reset") {
      clearInterval(tick);
      current = null;
      locked = null;
      setPts(0);
      if (m.clearName) {
        joined = false;
        wantsIn = false;
        show("pJoin");
        status("ok", "new game in room " + room + " — enter your name");
      } else {
        show("pWait");
        $("waitH").textContent = "New game starting.";
        $("waitP").textContent = "Scores are back to zero. Same seat, same name — watch the big screen.";
      }
      return;
    }

    if (m.t === "reveal") { renderReveal(m); return; }
    if (m.t === "board") { renderBoard(m); return; }
    if (m.t === "final") { renderFinal(m); return; }
  }

  /* Branding follows the pack the host loaded, so a tech quiz doesn't
     show up on phones wearing Independence Day colours. */
  function applyBrand(b) {
    if (!b) return;
    if (b.title) {
      $("pBrandTitle").textContent = b.title;
      document.title = b.title + " · BetterPlace";
    }
    if (b.subtitle !== undefined) $("pBrandSub").textContent = b.subtitle;
    if (b.accent) document.documentElement.style.setProperty("--accent", b.accent);
    document.body.classList.toggle("generic", !b.flag);
    Array.prototype.forEach.call(document.querySelectorAll(".js-flag"), function (el) {
      el.style.display = b.flag ? "" : "none";
    });
  }

  function setPts(p) {
    if (p == null) return;
    $("pPts").textContent = Number(p).toLocaleString("en-IN");
  }

  /* ===========================================================
     Question
     =========================================================== */
  function renderQuestion(m) {
    current = m;
    locked = m.locked;
    if (m.accent) document.documentElement.style.setProperty("--accent", m.accent);

    $("pqIdx").textContent = "Q" + m.idx + " / " + m.total;
    $("pqText").textContent = m.q;
    $("pqOpts").innerHTML = m.o.map(function (o, k) {
      return '<button class="p-opt" data-k="' + k + '"><span class="k">' + KEYS[k] + "</span><span>" + esc(o) + "</span></button>";
    }).join("");

    Array.prototype.forEach.call($("pqOpts").children, function (b) {
      b.addEventListener("click", function () { pick(+b.dataset.k); });
    });

    $("pqHint").textContent = locked === null
      ? "Fastest correct answer wins the most points."
      : "Already locked in. Sit tight.";
    if (locked !== null) lockUI(locked);

    show("pQ");
    runTimer(m.remain, m.dur);
  }

  function pick(k) {
    if (locked !== null || !current) return;
    locked = k;
    lockUI(k);
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
    if (link) link.send({ t: "answer", n: current.n, pick: k });
    $("pqHint").textContent = "Answer sent. Locked.";
  }

  function lockUI(k) {
    Array.prototype.forEach.call($("pqOpts").children, function (b) {
      b.disabled = true;
      if (+b.dataset.k === k) b.classList.add("picked");
      else b.classList.add("dim");
    });
  }

  function runTimer(remain, dur) {
    clearInterval(tick);
    var end = Date.now() + remain;

    function paint() {
      var left = Math.max(0, end - Date.now());
      $("pqT").textContent = Math.ceil(left / 1000);
      $("pqFill").style.transform = "scaleX(" + (left / dur) + ")";
      $("pqT").style.color = left <= 5000 ? "var(--bad)" : "var(--bp-yellow)";
      if (left <= 0) {
        clearInterval(tick);
        if (locked === null) {
          lockUI(-1);
          $("pqHint").textContent = "Time's up — no answer registered.";
        }
      }
    }

    paint();
    tick = setInterval(paint, 120);
  }

  /* ===========================================================
     Reveal
     =========================================================== */
  function renderReveal(m) {
    clearInterval(tick);
    setPts(m.pts);

    // mark up the options we're still showing, then move to the verdict card
    if ($("pqOpts").children.length) {
      Array.prototype.forEach.call($("pqOpts").children, function (b) {
        var k = +b.dataset.k;
        b.classList.remove("dim", "picked");
        if (k === m.a) b.classList.add("wasright");
        else if (k === m.pick) b.classList.add("waswrong");
        else b.classList.add("dim");
      });
    }

    var none = m.pick === null;
    $("rIcon").textContent = m.right ? "🎉" : none ? "⏳" : "❌";
    $("rHead").textContent = m.right ? "Spot on" : none ? "Missed it" : "Not this time";
    $("rHead").className = m.right ? "y" : "n";
    $("rGain").textContent = (m.gain ? "+" : "") + Number(m.gain || 0).toLocaleString("en-IN");
    $("rSub").textContent = m.right
      ? "Answered in " + (m.ms / 1000).toFixed(1) + "s" + (m.streak >= 2 ? " · 🔥 " + m.streak + " in a row" : "")
      : none ? "No answer registered" : "Answered in " + (m.ms / 1000).toFixed(1) + "s";
    $("rRank").textContent = "#" + m.rank;
    $("rOf").textContent = "of " + m.of;
    $("rWhy").textContent = m.why;
    show("pRes");
  }

  /* ===========================================================
     Leaderboard + final
     =========================================================== */
  function renderBoard(m) {
    setPts(m.pts);
    $("bHead").textContent = m.final ? "Final standings" : "Leaderboard";
    $("bRank").textContent = "#" + m.rank;
    $("bOf").textContent = "of " + m.of;
    $("bRows").innerHTML = (m.top || []).map(function (r, i) {
      var me = r.name === $("pName").textContent && r.pts === m.pts;
      return '<div class="p-mini-row' + (me ? " me" : "") + '">' +
        '<span class="rk">' + (i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1) + "</span>" +
        '<span class="nm">' + esc(r.name) + "</span>" +
        '<span class="pts">' + Number(r.pts).toLocaleString("en-IN") + "</span></div>";
    }).join("");
    $("bSub").textContent = m.final ? "Look up at the big screen 🏆" : "Next question loads automatically.";
    show("pBoard");
  }

  function renderFinal(m) {
    setPts(m.pts);
    var win = m.rank === 1;
    $("fIcon").textContent = win ? "🏆" : m.rank <= 3 ? "🥉" : "🇮🇳";
    $("fHead").textContent = win ? "You won it." : "Rank #" + m.rank + " of " + m.of;
    $("fPts").textContent = Number(m.pts).toLocaleString("en-IN");
    $("fSub").textContent = m.correct + " of " + m.total + " correct";
    $("fNote").textContent = win
      ? "Top of the leaderboard at the MG Road Independence Day quiz. Go collect your bragging rights."
      : (m.winner ? m.winner + " took the crown this time. " : "") + "Thanks for playing — Jai Hind.";
    show("pFinal");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* keep the socket warm when a phone screen sleeps */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && joined && link && !link.isUp()) link.reconnect();
  });
})();
