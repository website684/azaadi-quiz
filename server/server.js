/* ===========================================================
   Azaadi Quiz — relay server.

   Deliberately dumb: it does NOT know the rules, the questions
   or the scores. The host browser is still the only authority.
   This process just forwards messages between the host tab and
   the phones in the same room, over a single WebSocket on the
   same port the pages are served from.

   Why this exists: peer-to-peer WebRTC could not establish a
   data channel on either the office network or Indian mobile
   data (carrier-grade NAT), and no free TURN relay was usable.
   A plain WebSocket over :443 goes through anything HTTPS does.

   Run it two ways:
     • On a laptop for the event   → node server.js
     • On Railway/Render/Fly       → npm start (reads PORT)
   Either way it also serves the quiz itself, so phones can load
   the app and connect to the relay from one origin.
   =========================================================== */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "..");          // the quiz files live one level up

/* ---------- static file serving ---------- */
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".md": "text/plain; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";

  if (rel === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, rooms: rooms.size, uptime: process.uptime() }));
  }

  // Never serve anything outside the quiz folder, and keep server internals private.
  const file = path.join(ROOT, path.normalize(rel).replace(/^(\.\.[/\\])+/, ""));
  const PRIVATE = ["server", "node_modules", "package.json", "package-lock.json", ".git"];
  if (!file.startsWith(ROOT) || PRIVATE.some((d) => file.startsWith(path.join(ROOT, d)))) {
    res.writeHead(403); return res.end("forbidden");
  }

  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("not found"); }
    res.writeHead(200, {
      "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "cache-control": "no-cache"
    });
    res.end(buf);
  });
});

/* ===========================================================
   Relay
   Each room has exactly one host socket and many player sockets.
   Players are given a short client id; the host addresses them
   by that id. The host never learns anything about the network.
   =========================================================== */
const rooms = new Map();   // roomCode -> { host: ws|null, players: Map<clientId, ws> }
let nextClientId = 1;

const wss = new WebSocketServer({ server, path: "/ws" });

function roomOf(code) {
  if (!rooms.has(code)) rooms.set(code, { host: null, players: new Map() });
  return rooms.get(code);
}

function say(ws, obj) {
  if (ws && ws.readyState === 1) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { /* socket died mid-write */ }
  }
}

wss.on("connection", (ws, req) => {
  const q = new URL(req.url, "http://x").searchParams;
  const code = (q.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  const role = q.get("role") === "host" ? "host" : "player";

  if (!code) { say(ws, { t: "fatal", why: "no room code" }); return ws.close(); }

  const room = roomOf(code);
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  if (role === "host") {
    // A reconnecting host replaces the old socket; the game state lives in its tab.
    if (room.host && room.host !== ws) { say(room.host, { t: "replaced" }); try { room.host.close(); } catch (e) {} }
    room.host = ws;
    ws.role = "host";
    ws.room = code;
    say(ws, { t: "ready", room: code, players: [...room.players.keys()] });
    // Tell the host about everyone already waiting, so nobody is stranded.
    for (const id of room.players.keys()) say(ws, { t: "peer-open", from: id });
    for (const p of room.players.values()) say(p, { t: "host-here" });
    log(`host up    room=${code} players=${room.players.size}`);
  } else {
    const id = "c" + (nextClientId++);
    ws.role = "player";
    ws.room = code;
    ws.cid = id;
    room.players.set(id, ws);
    say(ws, { t: "ready", room: code, id: id, hostPresent: !!room.host });
    say(room.host, { t: "peer-open", from: id });
    log(`player in  room=${code} id=${id} players=${room.players.size}`);
  }

  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw.toString()); } catch (e) { return; }
    if (!m || typeof m !== "object") return;

    const r = rooms.get(ws.room);
    if (!r) return;

    /* Heartbeat. Clients send this every 15s so proxies see traffic and
       don't recycle an idle socket; it is answered here and never forwarded
       into the game. */
    if (m.t === "ping") { say(ws, { t: "pong" }); return; }

    if (ws.role === "player") {
      // Everything a phone says goes to the host, tagged with who said it.
      say(r.host, { t: "msg", from: ws.cid, data: m.data });
      return;
    }

    // Host → one player, or the whole room.
    if (m.to) { say(r.players.get(m.to), { t: "msg", data: m.data }); return; }
    if (m.broadcast) { for (const p of r.players.values()) say(p, { t: "msg", data: m.data }); }
  });

  ws.on("close", () => {
    const r = rooms.get(ws.room);
    if (!r) return;
    if (ws.role === "host") {
      if (r.host === ws) {
        r.host = null;
        for (const p of r.players.values()) say(p, { t: "host-gone" });
        log(`host down  room=${ws.room}`);
      }
    } else {
      r.players.delete(ws.cid);
      say(r.host, { t: "peer-close", from: ws.cid });
      log(`player out room=${ws.room} id=${ws.cid} players=${r.players.size}`);
    }
    if (!r.host && r.players.size === 0) rooms.delete(ws.room);
  });
});

/* Drop sockets that have gone silent — phones that slept or lost signal
   often never send a close frame, and the host would keep counting them
   as present while waiting for their answer. Ping often enough that hosting
   proxies never see the connection as idle. */
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { try { ws.terminate(); } catch (e) {} continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch (e) {}
  }
}, 15000);

function log(msg) {
  console.log(new Date().toISOString().slice(11, 19) + "  " + msg);
}

function lanAddresses() {
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const i of ifaces[name] || []) {
      if (i.family === "IPv4" && !i.internal) out.push(i.address);
    }
  }
  return out;
}

server.listen(PORT, () => {
  console.log("");
  console.log("  🇮🇳  Azaadi Quiz relay running");
  console.log("  ────────────────────────────────────────────");
  if (process.env.PORT) {
    console.log("  Hosted mode — port " + PORT);
  } else {
    const ips = lanAddresses();
    console.log("  Host screen : http://localhost:" + PORT + "/host.html");
    ips.forEach((ip) => {
      console.log("  Phones      : http://" + ip + ":" + PORT + "/   (same WiFi)");
    });
    if (!ips.length) console.log("  (no LAN address found — is WiFi on?)");
  }
  console.log("  ────────────────────────────────────────────");
  console.log("");
});
