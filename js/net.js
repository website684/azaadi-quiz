/* ===========================================================
   Azaadi Quiz — transport.

   One WebSocket to the relay, with reconnection. The relay only
   forwards messages; the host tab remains the sole authority on
   scores, so this layer is deliberately thin and dumb.

   Replaced the original peer-to-peer WebRTC transport, which could
   not open a data channel on the office network *or* on mobile
   data (carrier-grade NAT) without a TURN server we don't have.
   A WebSocket on :443 goes wherever HTTPS goes.

   Where is the relay?
     1. ?srv=https://my-relay.example    — explicit, wins
     2. window.QUIZ_SERVER from config.js — baked in for a deployment
     3. the origin serving this page      — when the relay serves the quiz
   =========================================================== */
(function () {
  "use strict";

  function param(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function serverBase() {
    var explicit = param("srv") || window.QUIZ_SERVER || "";
    if (explicit) return explicit.replace(/\/+$/, "");
    return location.origin;
  }

  /* GitHub Pages can serve the app but cannot host a WebSocket, so a
     page there with no relay configured must say so plainly rather
     than retry a connection that can never succeed. */
  function misconfigured() {
    var base = serverBase();
    if (/^https?:\/\//.test(base) && /\.github\.io$/i.test(new URL(base).hostname)) {
      return "This page is on GitHub Pages, which can't run the quiz relay. " +
             "Open the link with ?srv=<relay address>, or serve the quiz from the relay itself.";
    }
    return null;
  }

  function wsUrl(role, room) {
    var u = new URL(serverBase());
    u.protocol = u.protocol === "https:" ? "wss:" : "ws:";
    u.pathname = "/ws";
    u.search = "?role=" + role + "&room=" + encodeURIComponent(room);
    return u.toString();
  }

  /* h: { onUp, onDown, onStatus(state,txt), onReady(info), onMsg(data, from),
          onPeerOpen(id), onPeerClose(id), onHostHere, onHostGone } */
  /* Reconnect delays. The first two are near-instant because most drops are
     a phone radio sleeping or a proxy recycling an idle socket, and those come
     straight back. Earlier this backed off from 800ms upward, which is why a
     blip cost 10-12 seconds. */
  var BACKOFF = [250, 600, 1200, 2000, 3000, 5000];
  var BEAT_MS = 15000;      // app-level heartbeat
  var SILENT_MS = 40000;    // no traffic at all for this long => assume dead

  function open(role, room, h) {
    var ws = null, gen = 0, tries = 0, timer = null, dead = false, up = false;
    var beat = null, watch = null, lastRecv = 0;
    var outbox = [];          // messages composed while the socket was down
    var bad = misconfigured();

    function status(s, t) { if (h.onStatus) h.onStatus(s, t); }

    if (bad) { status("err", bad); return api(); }

    function stopTimers() {
      if (beat) { clearInterval(beat); beat = null; }
      if (watch) { clearInterval(watch); watch = null; }
    }

    function connect() {
      clearTimeout(timer);
      stopTimers();
      var myGen = ++gen;
      up = false;
      if (ws) { try { ws.onclose = null; ws.close(); } catch (e) {} }
      status("wait", tries ? "reconnecting to the quiz relay…" : "connecting to the quiz relay…");

      try { ws = new WebSocket(wsUrl(role, room)); }
      catch (e) { status("err", "cannot reach the relay"); return retry(); }

      ws.onopen = function () {
        if (myGen !== gen) return;
        tries = 0; up = true;
        lastRecv = Date.now();

        /* Keep the path warm. A proxy that sees no traffic will drop a
           WebSocket, and protocol-level pings from the server alone do not
           always survive the trip. */
        beat = setInterval(function () {
          if (myGen !== gen) return;
          raw({ t: "ping" });
        }, BEAT_MS);

        /* A sleeping phone often never gets an onclose. If nothing has
           arrived in a while, stop trusting the socket and rebuild. */
        watch = setInterval(function () {
          if (myGen !== gen) return;
          if (Date.now() - lastRecv > SILENT_MS) { connect(); }
        }, 5000);

        // anything the player tapped while we were down goes now
        var pending = outbox.splice(0, outbox.length);
        pending.forEach(raw);

        if (h.onUp) h.onUp();
      };

      ws.onmessage = function (ev) {
        if (myGen !== gen) return;
        lastRecv = Date.now();
        var m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === "pong") return;
        if (m.t === "ready") { status("ok", "connected"); if (h.onReady) h.onReady(m); return; }
        if (m.t === "msg") { if (h.onMsg) h.onMsg(m.data, m.from); return; }
        if (m.t === "peer-open") { if (h.onPeerOpen) h.onPeerOpen(m.from); return; }
        if (m.t === "peer-close") { if (h.onPeerClose) h.onPeerClose(m.from); return; }
        if (m.t === "host-here") { if (h.onHostHere) h.onHostHere(); return; }
        if (m.t === "host-gone") { if (h.onHostGone) h.onHostGone(); return; }
        if (m.t === "replaced") { dead = true; status("err", "another host screen took over this room"); return; }
        if (m.t === "fatal") { dead = true; status("err", m.why || "relay refused the connection"); return; }
      };

      ws.onclose = function () {
        if (myGen !== gen || dead) return;
        up = false;
        stopTimers();
        if (h.onDown) h.onDown();
        retry();
      };

      ws.onerror = function () { /* onclose always follows; handle it there */ };
    }

    function retry() {
      if (dead) return;
      clearTimeout(timer);
      var wait = BACKOFF[Math.min(tries, BACKOFF.length - 1)];
      tries++;
      timer = setTimeout(connect, wait);
    }

    function raw(obj) {
      if (ws && ws.readyState === 1) {
        try { ws.send(JSON.stringify(obj)); return true; } catch (e) {}
      }
      return false;
    }

    function api() {
      return {
        isUp: function () { return up; },
        /* player → host. If the socket is down the message is queued and
           flushed on reconnect, so a tap during a blip is not lost silently. */
        send: function (data) {
          if (raw({ data: data })) return true;
          outbox.push({ data: data });
          return false;
        },
        // host → one phone / everyone
        to: function (id, data) { return raw({ to: id, data: data }); },
        broadcast: function (data) { return raw({ broadcast: true, data: data }); },
        reconnect: function () { tries = 0; dead = false; connect(); },
        close: function () {
          dead = true; clearTimeout(timer); stopTimers();
          if (ws) try { ws.close(); } catch (e) {}
        }
      };
    }

    connect();
    return api();
  }

  window.QuizNet = {
    serverBase: serverBase,
    misconfigured: misconfigured,
    openHost: function (room, h) { return open("host", room, h); },
    openPlayer: function (room, h) { return open("player", room, h); }
  };
})();
