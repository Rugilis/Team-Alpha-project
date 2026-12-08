// LOCAL ARRIVALS: Flight 3C — game engine
"use strict";

const SAVE_KEY = "localArrivals.v1";
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const charById = id => CHARACTERS.find(c => c.id === Number(id));
const zoneById = id => ZONES.find(z => z.id === Number(id));
const CC = Object.keys(COUNTRIES);
const statLabel = k => STATS.find(s => s.key === k).label;

// ───────────────────────────── State
function freshState() {
  return {
    started: false, xp: 0, budget: 100, demo: false, sound: true, music: false, country: "JP",
    missions: {}, events: [], eventCount: 0, sinceEvent: 0, lastEvent: null,
    final: null, ach: {}, unlockedZones: [1]
  };
}
let S = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); if (d && d.missions) return Object.assign(freshState(), d); } catch (e) { /* ignore */ }
  return freshState();
}
function save() { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
function hasSave() { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return !!(d && d.started); } catch (e) { return false; } }

function addFx(target, fx) { if (!fx) return; for (const k in fx) target[k] = (target[k] || 0) + fx[k]; }
function stats(c) {
  const s = Object.assign({}, BASE_STATS);
  for (const id in S.missions) if (charById(id).country === c) addFx(s, S.missions[id].fx);
  S.events.forEach(e => { if (e.country === c) addFx(s, e.fx); });
  if (S.final && S.final.fx) addFx(s, S.final.fx[c]);
  for (const k in s) s[k] = clamp(Math.round(s[k]));
  return s;
}
const readiness = s => Math.round((s.acc + s.trust + s.legal + s.market) / 4);
const done = id => !!S.missions[id];
const zoneChars = z => CHARACTERS.filter(c => c.zone === z);
const zoneDoneCount = z => zoneChars(z).filter(c => done(c.id)).length;
const zoneComplete = z => zoneDoneCount(z) === 5;
const totalDone = () => Object.keys(S.missions).length;
function zoneUnlocked(z) {
  if (S.demo) return true;
  if (z === 1) return true;
  if (z === 6) return totalDone() === 25;
  return zoneComplete(z - 1);
}
function currentZone() { for (const z of [1, 2, 3, 4, 5, 6]) if (zoneUnlocked(z) && !(z < 6 ? zoneComplete(z) : (S.final && S.final.done))) return z; return 0; }
const level = () => Math.floor(S.xp / 250) + 1;

// ───────────────────────────── Sound (Web Audio, no files)
const Snd = {
  ctx: null, musicTimer: null,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ } } if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  tone(freq, start, dur, type = "sine", vol = 0.15) {
    if (!this.ctx) return; const t = this.ctx.currentTime + start;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  },
  play(name) {
    if (!S.sound) return; this.init(); if (!this.ctx) return;
    if (name === "chime") { this.tone(659, 0, 0.9, "sine", 0.18); this.tone(523, 0.45, 1.1, "sine", 0.18); this.tone(784, 0.9, 1.2, "sine", 0.12); }
    if (name === "click") this.tone(880, 0, 0.08, "triangle", 0.08);
    if (name === "good") { this.tone(660, 0, 0.15, "triangle", 0.12); this.tone(880, 0.1, 0.25, "triangle", 0.12); }
    if (name === "bad") { this.tone(220, 0, 0.25, "sawtooth", 0.06); this.tone(180, 0.12, 0.3, "sawtooth", 0.06); }
    if (name === "stamp") {
      this.tone(90, 0, 0.25, "square", 0.25);
      const b = this.ctx.createBuffer(1, 4000, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const n = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = 0.25; n.buffer = b; n.connect(g).connect(this.ctx.destination); n.start();
    }
    if (name === "win") [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.12, 0.5, "triangle", 0.12));
    if (name === "engine") { this.tone(110, 0, 2.5, "sawtooth", 0.03); this.tone(165, 0.2, 2.5, "sawtooth", 0.02); }
  },
  setMusic(on) {
    clearInterval(this.musicTimer); this.musicTimer = null;
    if (!on) return; this.init(); if (!this.ctx) return;
    const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
    let i = 0;
    const playChord = () => { const c = chords[i++ % chords.length]; c.forEach(f => this.tone(f, 0, 3.8, "sine", 0.035)); this.tone(c[2] * 2, 0.5, 0.6, "triangle", 0.025); this.tone(c[1] * 2, 1.5, 0.6, "triangle", 0.02); };
    playChord(); this.musicTimer = setInterval(playChord, 4000);
  }
};

// ───────────────────────────── Avatars (generated SVG)
function avatar(ch, mood = "neutral", size = 96) {
  const a = ch.avatar, bg = COUNTRIES[ch.country].color, hc = a.hairColor;
  const mouth = { happy: '<path d="M42 57 Q50 65 58 57" stroke="#5a2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>', neutral: '<path d="M44 59 L56 59" stroke="#5a2a2a" stroke-width="2.6" stroke-linecap="round"/>', upset: '<path d="M43 62 Q50 55 57 62" stroke="#5a2a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>' }[mood];
  const brows = mood === "upset" ? '<path d="M37 39 L46 42 M63 39 L54 42" stroke="#3b2b2b" stroke-width="2.2" stroke-linecap="round"/>' : mood === "happy" ? '<path d="M37 40 Q41 37 46 40 M54 40 Q59 37 63 40" stroke="#3b2b2b" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M37 40 L46 40 M54 40 L63 40" stroke="#3b2b2b" stroke-width="2" stroke-linecap="round"/>';
  let back = "", front = "";
  switch (a.hair) {
    case "long": back = `<path d="M26 44 Q24 18 50 17 Q76 18 74 44 L76 84 L24 84 Z" fill="${hc}"/>`; front = `<path d="M29 44 Q29 19 50 19 Q71 19 71 44 Q66 30 52 29 Q40 32 29 44Z" fill="${hc}"/>`; break;
    case "bob": front = `<path d="M27 56 Q24 17 50 17 Q76 17 73 56 L67 56 Q68 31 50 29 Q33 31 33 56Z" fill="${hc}"/>`; break;
    case "curly": front = [[34, 26], [44, 20], [56, 20], [66, 26], [72, 36], [28, 36], [50, 18], [30, 46], [70, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${hc}"/>`).join(""); break;
    case "bun": front = `<circle cx="50" cy="14" r="9" fill="${hc}"/><path d="M29 44 Q29 19 50 19 Q71 19 71 44 Q66 28 50 27 Q34 28 29 44Z" fill="${hc}"/>`; break;
    case "messy": front = `<path d="M29 42 L30 26 L36 30 L40 18 L46 26 L52 15 L56 25 L63 18 L65 29 L71 26 L71 42 Q64 29 50 28 Q36 29 29 42Z" fill="${hc}"/>`; break;
    default: front = `<path d="M30 40 Q30 18 50 18 Q70 18 70 40 Q66 28 50 27 Q36 28 30 40Z" fill="${hc}"/>`;
  }
  const extras = [];
  if (a.acc === "glasses") extras.push('<g stroke="#1f2a4d" stroke-width="2" fill="rgba(255,255,255,.25)"><circle cx="42" cy="47" r="6.5"/><circle cx="58" cy="47" r="6.5"/><path d="M48.5 47 L51.5 47"/></g>');
  if (a.acc === "beard") extras.push(`<path d="M31 50 Q33 70 50 72 Q67 70 69 50 Q66 62 50 63 Q34 62 31 50Z" fill="${hc}" opacity=".9"/>`);
  if (a.acc === "earrings") extras.push('<circle cx="30" cy="55" r="2.6" fill="#f5c542"/><circle cx="70" cy="55" r="2.6" fill="#f5c542"/>');
  const tie = a.acc === "tie" ? '<path d="M47 72 L53 72 L55 92 L50 98 L45 92Z" fill="#c0392b"/>' : "";
  const blush = mood === "happy" ? '<circle cx="37" cy="55" r="3.5" fill="#f28b82" opacity=".45"/><circle cx="63" cy="55" r="3.5" fill="#f28b82" opacity=".45"/>' : "";
  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="${bg}" opacity=".28"/><circle cx="50" cy="50" r="46" fill="#fff" opacity=".55"/>
    ${back}<path d="M16 100 Q19 72 50 70 Q81 72 84 100Z" fill="${a.shirt}"/>${tie}
    <rect x="43" y="58" width="14" height="14" rx="5" fill="${a.skin}"/>
    <ellipse cx="50" cy="45" rx="20" ry="23" fill="${a.skin}"/>${front}
    <circle cx="42" cy="47" r="2.4" fill="#2b2b33"/><circle cx="58" cy="47" r="2.4" fill="#2b2b33"/>${brows}${blush}${mouth}${extras.join("")}
  </svg>`;
}

// ───────────────────────────── Generic UI helpers
function toast(msg, kind = "") {
  const t = document.createElement("div"); t.className = "toast " + kind; t.innerHTML = msg;
  $("#toasts").appendChild(t); setTimeout(() => t.classList.add("out"), 3200); setTimeout(() => t.remove(), 3800);
}
function openModal(html, cls = "") {
  const m = $("#modal"); m.className = "modal open " + cls; $("#modal-card").innerHTML = html; m.scrollTop = 0; $("#modal-card").scrollTop = 0;
}
function closeModal() { $("#modal").className = "modal"; $("#modal-card").innerHTML = ""; M = null; }
function confetti(n = 90) {
  const colors = ["#7cc6fe", "#b8a9e8", "#9fe3c1", "#f5c542", "#f28b82", "#ffffff"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div"); c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw"; c.style.background = colors[i % colors.length];
    c.style.animationDuration = 2 + Math.random() * 2.5 + "s"; c.style.animationDelay = Math.random() * 0.6 + "s";
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 5500);
  }
}
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/";
function flap(el, text) {
  if (!el || el.dataset.v === text) return; el.dataset.v = text;
  let n = 0; clearInterval(el._t);
  el._t = setInterval(() => {
    n++;
    if (n > 7) { clearInterval(el._t); el.textContent = text; return; }
    el.textContent = text.split("").map((ch, i) => (ch === " " || i < n * (text.length / 7)) ? ch : FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)]).join("");
  }, 55);
}
function fxList(fx) {
  const parts = Object.entries(fx || {}).filter(([, v]) => v).map(([k, v]) => `<span class="fx ${v > 0 ? "up" : "down"}">${STATS.find(s => s.key === k).icon} ${esc(statLabel(k))} ${v > 0 ? "+" : ""}${v}</span>`);
  return parts.length ? parts.join("") : '<span class="fx">No change</span>';
}

// ───────────────────────────── Intro screen
function renderIntro() {
  $("#app").innerHTML = `
  <section class="intro">
    <div class="intro-sky">${introSceneSVG()}</div>
    <div class="intro-content">
      <div class="logo"><span class="logo-plane">✈</span><div><h1>LOCAL ARRIVALS</h1><p class="logo-sub">FLIGHT 3C</p></div></div>
      <p class="slogan">Know the customs before you land.</p>
      <div class="board intro-board" aria-label="Arrivals board">
        <div class="board-head"><span>ARRIVALS</span><span>FROM VILNIUS</span></div>
        ${CC.map(c => `<div class="board-row"><span class="b-flight">3C</span><span class="b-dest">${COUNTRIES[c].flag} ${COUNTRIES[c].city.toUpperCase()}</span><span class="b-status warn flap" id="intro-${c}">HOLDING PATTERN</span></div>`).join("")}
      </div>
      <blockquote class="announcement" id="announcement"></blockquote>
      <div class="intro-buttons">
        <button class="btn primary big" data-action="start">Start Game</button>
        <button class="btn big" data-action="continue" ${hasSave() ? "" : "disabled title='No saved game yet'"}>Continue Game</button>
        <button class="btn big ghost" data-action="howto">How to Play</button>
      </div>
      <div class="intro-sound">
        <button class="chip" data-action="toggleSound">${S.sound ? "🔊 Sound on" : "🔇 Sound off"}</button>
        <button class="chip" data-action="toggleMusic">${S.music ? "🎵 Music on" : "🎵 Music off"}</button>
      </div>
    </div>
  </section>`;
  const msg = "“Attention, passengers of Flight 3C. Nordly is ready to land in three new countries, but it is still carrying its home way of working. Local staff, customers and regulators are not ready to accept it. Can you discover the local rules, decide what to adapt and what to keep, and bring Nordly in for a smooth landing?”";
  const el = $("#announcement"); let i = 0;
  clearInterval(window._typeT);
  window._typeT = setInterval(() => { i += 3; el.textContent = msg.slice(0, i); if (i >= msg.length) clearInterval(window._typeT); }, 30);
}

function planeSVG(color = "#ffffff", tail = "#5b7bd5") {
  return `<g class="plane-shape">
    <path d="M-46 0 Q-44 -8 -30 -8 L34 -8 Q50 -8 56 0 Q50 8 34 8 L-30 8 Q-44 8 -46 0Z" fill="${color}" stroke="#1f2a4d" stroke-width="1.6"/>
    <path d="M-36 -7 L-46 -26 L-34 -26 L-20 -7Z" fill="${tail}" stroke="#1f2a4d" stroke-width="1.4"/>
    <path d="M-4 3 L-20 24 L-6 24 L14 3Z" fill="${tail}" stroke="#1f2a4d" stroke-width="1.4"/>
    <path d="M-2 -4 L-12 -18 L-4 -18 L10 -4Z" fill="${tail}" opacity=".8"/>
    ${[-18, -8, 2, 12, 22].map(x => `<circle cx="${x}" cy="-2" r="2.3" fill="#9cc7ff"/>`).join("")}
    <path d="M40 -5 Q48 -5 51 -1 L40 -1Z" fill="#9cc7ff"/>
  </g>`;
}
function cloud(x, y, s, cls = "") { return `<g class="cloud ${cls}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="40" ry="16" fill="#fff"/><ellipse cx="-22" cy="4" rx="24" ry="12" fill="#fff"/><ellipse cx="24" cy="5" rx="26" ry="11" fill="#fff"/><ellipse cx="2" cy="-10" rx="22" ry="14" fill="#fff"/></g>`; }

function introSceneSVG() {
  return `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" class="scene">
    <defs><linearGradient id="isky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcdfc"/><stop offset=".7" stop-color="#d9efff"/><stop offset="1" stop-color="#f3e9ff"/></linearGradient></defs>
    <rect width="1200" height="700" fill="url(#isky)"/>
    <g class="drift slow">${cloud(150, 120, 1.4)}${cloud(900, 90, 1.1)}${cloud(620, 200, .9)}</g>
    <g class="drift fast">${cloud(400, 300, .8)}${cloud(1050, 260, 1.2)}</g>
    <g><animateMotion dur="14s" repeatCount="indefinite" path="M-150 260 C 300 200, 700 120, 1400 60"/><g transform="rotate(-6) scale(1.3)">${planeSVG("#fff", "#7a68d6")}</g></g>
    <g><animateMotion dur="19s" begin="-8s" repeatCount="indefinite" path="M1350 160 C 900 210, 500 230, -200 180"/><g transform="scale(-.8 .8)">${planeSVG("#fff", "#25a96b")}</g></g>
    <rect y="560" width="1200" height="140" fill="#b9e4c9"/>
    <rect x="0" y="600" width="1200" height="60" fill="#4b5675"/>
    <path d="M0 630 H1200" stroke="#fff" stroke-width="4" stroke-dasharray="40 30"/>
    <rect x="80" y="470" width="420" height="100" rx="14" fill="#fff7ea" stroke="#1f2a4d" stroke-width="3"/>
    <rect x="80" y="470" width="420" height="22" rx="10" fill="#b8a9e8"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${100 + i * 56}" y="508" width="40" height="36" rx="6" fill="#bfe3ff" stroke="#1f2a4d" stroke-width="1.5"/>`).join("")}
    <rect x="560" y="300" width="40" height="270" fill="#fff7ea" stroke="#1f2a4d" stroke-width="3"/>
    <rect x="530" y="260" width="100" height="50" rx="10" fill="#bfe3ff" stroke="#1f2a4d" stroke-width="3"/>
    <g transform="translate(860 590) scale(2.1)">${planeSVG("#fff", "#5b7bd5")}</g>
  </svg>`;
}

// ───────────────────────────── Main game screen
function renderGame() {
  $("#app").innerHTML = `
  <header class="hud">
    <div class="hud-logo" title="LOCAL ARRIVALS: Flight 3C"><span>✈</span><b>LOCAL ARRIVALS</b><small>3C</small></div>
    <nav class="country-tabs" aria-label="Destination switcher">
      ${CC.map(c => `<button class="ctab" data-action="country" data-c="${c}" id="ctab-${c}"><span class="flag">${COUNTRIES[c].flag}</span><span class="cname">${COUNTRIES[c].city}</span><span class="cready" id="cready-${c}"></span></button>`).join("")}
    </nav>
    <div class="hud-stats">
      <span class="pill" title="Level and experience points">⭐ Lv <b id="hud-lv"></b> · <b id="hud-xp"></b> XP</span>
      <span class="pill" title="Expansion budget">💶 <b id="hud-budget"></b>k</span>
      <span class="pill" title="Local rules discovered">🛃 <b id="hud-stamps"></b>/25</span>
    </div>
    <div class="hud-buttons">
      <button class="iconbtn" data-action="cards" title="Landing cards">🪪<span>Cards</span></button>
      <button class="iconbtn" data-action="skills" title="Skills and achievements">🌳<span>Skills</span></button>
      <button class="iconbtn" data-action="playbook" title="Local Landing Playbook">📘<span>Playbook</span></button>
      <button class="iconbtn" data-action="howto" title="How to play">❓<span>Help</span></button>
      <button class="iconbtn" data-action="toggleSound" id="btn-sound" title="Sound"></button>
      <button class="iconbtn" data-action="toggleMusic" id="btn-music" title="Music"></button>
      <button class="iconbtn" data-action="settings" title="Settings">⚙️<span>Menu</span></button>
    </div>
  </header>
  <main class="game">
    <section class="map-wrap">
      <div class="map-title"><span id="map-hint"></span></div>
      ${mapSVG()}
    </section>
    <aside class="side">
      <div class="board" aria-label="Arrivals board">
        <div class="board-head"><span>ARRIVALS</span><span id="board-clock"></span></div>
        <div class="board-cols"><span>ZONE</span><span>RULES</span><span>STATUS</span></div>
        ${ZONES.slice(0, 5).map(z => `<div class="board-row"><span class="b-dest">${z.icon} ${z.name.toUpperCase()}</span><span class="b-count flap" id="bc-${z.id}"></span><span class="b-status flap" id="bs-${z.id}"></span></div>`).join("")}
        <div class="board-sep"></div>
        ${CC.map(c => `<div class="board-row"><span class="b-dest">✈ 3C → ${COUNTRIES[c].city.toUpperCase()}</span><span class="b-count flap" id="bfc-${c}"></span><span class="b-status flap" id="bf-${c}"></span></div>`).join("")}
      </div>
      <div class="panel stats-panel">
        <h3 id="stats-title"></h3>
        <div id="stats-bars"></div>
        <p class="small muted">Simulated game rules: numbers show the effect of your decisions, not scientific measurements.</p>
      </div>
    </aside>
  </main>`;
  updateGame();
  clearInterval(window._clockT);
  const tick = () => { const el = $("#board-clock"); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); };
  tick(); window._clockT = setInterval(tick, 20000);
}

const ZG = {
  1: { x: 95, y: 255, w: 150, h: 165 },
  2: { x: 265, y: 238, w: 180, h: 182 },
  3: { x: 465, y: 255, w: 150, h: 165 },
  5: { x: 800, y: 255, w: 140, h: 165 }
};
function buildingZone(z) {
  const g = ZG[z.id], cx = g.x + g.w / 2;
  const windows = [0, 1, 2, 3].map(i => `<rect x="${g.x + 14 + i * ((g.w - 28) / 4)}" y="${g.y + g.h - 62}" width="${(g.w - 28) / 4 - 8}" height="20" rx="4" class="win"/>`).join("");
  const belt = z.id === 2 ? `<g class="belt"><rect x="${g.x + 14}" y="${g.y + g.h - 34}" width="${g.w - 28}" height="12" rx="6" fill="#55607d"/>
      <path d="M${g.x + 18} ${g.y + g.h - 28} H${g.x + g.w - 18}" stroke="#9aa3bd" stroke-width="2" stroke-dasharray="6 6" class="belt-dash"/>
      <g><animateTransform attributeName="transform" type="translate" from="0 0" to="${g.w - 50} 0" dur="5s" repeatCount="indefinite"/>
        <rect x="${g.x + 18}" y="${g.y + g.h - 46}" width="18" height="13" rx="3" fill="#f28b82"/><rect x="${g.x + 46}" y="${g.y + g.h - 44}" width="14" height="11" rx="3" fill="#9fe3c1"/></g></g>` : "";
  return `<g class="zone" id="zone-${z.id}" data-action="zone" data-zone="${z.id}" tabindex="0" role="button" aria-label="${z.name}">
    <rect class="glow" x="${g.x - 6}" y="${g.y - 6}" width="${g.w + 12}" height="${g.h + 12}" rx="18"/>
    <rect class="bld" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="14"/>
    <rect class="roof" x="${g.x}" y="${g.y}" width="${g.w}" height="24" rx="12"/>
    <g class="bunting">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${g.x + 8 + i * (g.w - 16) / 6} ${g.y + 26} l${(g.w - 16) / 12} 12 l${(g.w - 16) / 12} -12Z" fill="${["#f28b82", "#f5c542", "#9fe3c1", "#7cc6fe", "#b8a9e8", "#f28b82"][i]}"/>`).join("")}</g>
    ${windows}${belt}
    <g class="sign"><rect x="${g.x + 8}" y="${g.y - 36}" width="${g.w - 16}" height="28" rx="7"/><text class="sign-text" id="sign-${z.id}" x="${cx}" y="${g.y - 17}" text-anchor="middle"></text></g>
    <text class="zicon" x="${cx}" y="${g.y + 82}" text-anchor="middle">${z.icon}</text>
    <text class="zlabel" x="${cx}" y="${g.y + 108}" text-anchor="middle">${z.name}</text>
    <text class="zprog" id="zprog-${z.id}" x="${cx}" y="${g.y + 126}" text-anchor="middle"></text>
    <g class="zbadge"><circle cx="${g.x + g.w - 6}" cy="${g.y + 6}" r="17"/><text id="zbadge-${z.id}" x="${g.x + g.w - 6}" y="${g.y + 12}" text-anchor="middle"></text></g>
  </g>`;
}
function mapSVG() {
  const tower = ZONES[3], run = ZONES[5];
  const people = [0, 1, 2, 3, 4, 5].map(i => `<g class="walker"><animateMotion dur="${14 + i * 3}s" begin="-${i * 4}s" repeatCount="indefinite" path="M${80 + i * 30} 452 H930 H${80 + i * 30}"/>
     <circle cx="0" cy="-14" r="4" fill="${["#f1c9a5", "#c98e63", "#9c6644", "#f6d7c3", "#b07650", "#efc7a3"][i]}"/><rect x="-4" y="-10" width="8" height="12" rx="3" fill="${["#7b5ea7", "#e0703a", "#2f9c95", "#4a6fa5", "#f28c8c", "#4b8f5a"][i]}"/></g>`).join("");
  return `<svg class="map" id="map" viewBox="0 0 1000 620" role="img" aria-label="Airport map">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad3fd"/><stop offset="1" stop-color="#e5f4ff"/></linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="14"/></filter>
    </defs>
    <rect width="1000" height="620" fill="url(#sky)"/>
    <g class="drift slow">${cloud(120, 60, 1)}${cloud(540, 40, .8)}${cloud(860, 80, 1.1)}</g>
    <g><animateMotion dur="22s" repeatCount="indefinite" path="M-120 120 C 300 70, 600 60, 1150 30"/><g transform="rotate(-4) scale(.8)">${planeSVG("#fff", "#7a68d6")}</g></g>
    <rect y="300" width="1000" height="320" fill="#c9ecd6"/>
    <path d="M0 300 H1000 V470 H0Z" fill="#e6e3f3"/>
    <rect x="70" y="300" width="880" height="135" rx="18" class="terminal"/>
    <rect x="70" y="425" width="880" height="12" rx="6" fill="#b8a9e8"/>
    ${people}
    ${ZONES.filter(z => ZG[z.id]).map(buildingZone).join("")}
    <g class="zone tower" id="zone-4" data-action="zone" data-zone="4" tabindex="0" role="button" aria-label="${tower.name}">
      <rect class="glow" x="634" y="54" width="132" height="372" rx="18"/>
      <rect class="bld" x="678" y="120" width="44" height="300" rx="6"/>
      <rect class="bld" x="640" y="64" width="120" height="66" rx="14"/>
      <rect class="roof" x="640" y="64" width="120" height="18" rx="9"/>
      <rect x="652" y="88" width="96" height="30" rx="6" class="win"/>
      <g class="radar-dish"><circle cx="700" cy="44" r="12" fill="#fff" stroke="#1f2a4d" stroke-width="2"/><path d="M700 44 L710 36" stroke="#e8607a" stroke-width="3" class="radar-sweep"/></g>
      <g class="sign"><rect x="630" y="2" width="140" height="28" rx="7"/><text class="sign-text" id="sign-4" x="700" y="21" text-anchor="middle"></text></g>
      <text class="zicon" x="700" y="230" text-anchor="middle">${tower.icon}</text>
      <text class="zlabel" x="700" y="262" text-anchor="middle">Control</text>
      <text class="zlabel" x="700" y="280" text-anchor="middle">Tower</text>
      <text class="zprog" id="zprog-4" x="700" y="300" text-anchor="middle"></text>
      <g class="bunting">${[0, 1, 2, 3].map(i => `<path d="M${646 + i * 27} 84 l13 12 l13 -12Z" fill="${["#f28b82", "#f5c542", "#9fe3c1", "#7cc6fe"][i]}"/>`).join("")}</g>
      <g class="zbadge"><circle cx="760" cy="66" r="17"/><text id="zbadge-4" x="760" y="72" text-anchor="middle"></text></g>
    </g>
    <g class="zone runway" id="zone-6" data-action="zone" data-zone="6" tabindex="0" role="button" aria-label="${run.name}">
      <rect class="glow" x="44" y="494" width="912" height="102" rx="18"/>
      <rect x="50" y="500" width="900" height="90" rx="12" class="bld runway-strip"/>
      <path d="M120 545 H900" stroke="#fff" stroke-width="5" stroke-dasharray="36 26"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${64}" y="${510 + i * 12}" width="26" height="6" fill="#fff"/>`).join("")}
      <g class="sign"><rect x="96" y="468" width="190" height="26" rx="7"/><text class="sign-text" id="sign-6" x="191" y="486" text-anchor="middle"></text></g>
      <text class="zlabel light" x="500" y="582" text-anchor="middle">🛬 Runway: final landing</text>
      <g class="runway-plane"><animateMotion dur="9s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear" path="M1080 380 L880 520 L180 528"/>${planeSVG("#fff", "#5b7bd5")}</g>
      <g class="zbadge"><circle cx="944" cy="506" r="17"/><text id="zbadge-6" x="944" y="512" text-anchor="middle"></text></g>
    </g>
    <g id="fog" pointer-events="none">
      <g class="fogdrift" filter="url(#blur)">
        <ellipse cx="150" cy="330" rx="200" ry="90" fill="#f4f6fb"/><ellipse cx="450" cy="300" rx="230" ry="110" fill="#f4f6fb"/>
        <ellipse cx="760" cy="250" rx="220" ry="130" fill="#f4f6fb"/><ellipse cx="900" cy="380" rx="160" ry="90" fill="#f4f6fb"/>
        <ellipse cx="320" cy="480" rx="260" ry="70" fill="#f4f6fb"/><ellipse cx="720" cy="520" rx="260" ry="70" fill="#f4f6fb"/>
      </g>
    </g>
  </svg>`;
}

function updateGame() {
  if (!$(".hud")) return;
  const c = S.country, st = stats(c), cz = currentZone();
  CC.forEach(k => {
    $("#ctab-" + k).classList.toggle("active", k === c);
    $("#cready-" + k).textContent = readiness(stats(k)) + "%";
  });
  $("#hud-lv").textContent = level(); $("#hud-xp").textContent = S.xp; $("#hud-budget").textContent = S.budget; $("#hud-stamps").textContent = totalDone();
  $("#btn-sound").innerHTML = (S.sound ? "🔊" : "🔇") + "<span>Sound</span>";
  $("#btn-music").innerHTML = (S.music ? "🎵" : "🎶") + `<span>${S.music ? "Music on" : "Music off"}</span>`;

  ZONES.forEach(z => {
    const el = $("#zone-" + z.id); if (!el) return;
    const unlocked = zoneUnlocked(z.id);
    const complete = z.id < 6 ? zoneComplete(z.id) : !!(S.final && S.final.done);
    el.classList.toggle("locked", !unlocked); el.classList.toggle("done", complete); el.classList.toggle("current", unlocked && !complete && z.id === cz);
    el.classList.toggle("open", unlocked && !complete);
    $("#sign-" + z.id).textContent = complete ? z.name : z.signs[c];
    $("#zbadge-" + z.id).textContent = complete ? "✅" : !unlocked ? "🔒" : "⚠️";
    const p = $("#zprog-" + z.id); if (p) p.textContent = zoneDoneCount(z.id) + "/5 cleared";
  });
  // fog lifts with cultural insight in the selected country; colours return with overall progress
  $("#fog").style.opacity = Math.max(0, 0.62 - (st.insight / 100) * 0.9).toFixed(2);
  const prog = totalDone() / 25;
  $("#map").style.filter = `saturate(${(0.45 + prog * 0.75).toFixed(2)})`;
  $("#map-hint").innerHTML = cz === 6 ? "🛬 All local rules found! Click the <b>Runway</b> for the final landing." :
    cz ? `${COUNTRIES[c].flag} Viewing <b>${COUNTRIES[c].city}</b>. Next stop: <b>${zoneById(cz).name}</b>. Click a glowing zone.` :
      "🎉 Flight 3C has completed its journey. Replay missions to improve your landing.";

  // arrivals board
  ZONES.slice(0, 5).forEach(z => {
    const comp = zoneComplete(z.id), un = zoneUnlocked(z.id);
    flap($("#bc-" + z.id), zoneDoneCount(z.id) + "/5");
    const s = comp ? "CLEARED" : un ? "BOARDING" : "LOCKED";
    const e = $("#bs-" + z.id); flap(e, s); e.className = "b-status flap " + (comp ? "ok" : un ? "warn" : "off");
  });
  CC.forEach(k => {
    const n = CHARACTERS.filter(ch => ch.country === k && done(ch.id)).length, tot = CHARACTERS.filter(ch => ch.country === k).length;
    flap($("#bfc-" + k), n + "/" + tot);
    let s = "HOLDING", cls = "warn";
    if (S.final && S.final.done) { const e = S.final.endings[k]; s = { smooth: "LANDED", bumpy: "TURBULENT", lost: "LOST LIVERY", diverted: "DIVERTED" }[e]; cls = e === "smooth" ? "ok" : e === "diverted" ? "bad" : "warn"; }
    else if (n === tot) { s = "ON APPROACH"; cls = "ok"; }
    const el = $("#bf-" + k); flap(el, s); el.className = "b-status flap " + cls;
  });
  // stats
  $("#stats-title").innerHTML = `${COUNTRIES[c].flag} ${COUNTRIES[c].city} readiness: <b>${readiness(st)}%</b>`;
  $("#stats-bars").innerHTML = STATS.map(s => `<div class="stat"><div class="stat-top"><span>${s.icon} ${s.label}</span><b>${st[s.key]}</b></div><div class="bar"><i style="width:${st[s.key]}%" class="${st[s.key] < 35 ? "low" : st[s.key] < 60 ? "mid" : "high"}"></i></div></div>`).join("");
}

// ───────────────────────────── Zone panel
function openZone(zid) {
  const z = zoneById(zid);
  if (!zoneUnlocked(zid)) {
    Snd.play("bad");
    toast(zid === 6 ? "🔒 The runway opens when all 25 local rules are discovered." : `🔒 Locked. Clear the <b>${zoneById(zid - 1).name}</b> first. (Or turn on demo mode in the menu.)`);
    return;
  }
  Snd.play("click");
  if (zid === 6) return openFinal();
  const chars = zoneChars(zid);
  openModal(`
    <div class="modal-head"><h2>${z.icon} ${z.name}</h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <p class="mission-line"><b>Mission:</b> ${z.mission} <span class="theory-tag">📚 ${z.theory}</span></p>
    <details class="theory-box"><summary>What is this theory?</summary><p>${z.theoryText}</p></details>
    ${zid === 4 ? radarCompareHTML() : ""}
    <div class="char-grid">
      ${chars.map(ch => {
        const r = S.missions[ch.id];
        return `<button class="char-card ${r ? "cleared" : ""}" data-action="mission" data-id="${ch.id}">
          ${avatar(ch, r ? "happy" : "upset", 72)}
          <div class="cc-info"><b>${ch.name}</b><span>${COUNTRIES[ch.country].flag} ${COUNTRIES[ch.country].city} · ${ch.role}</span>
          <span class="cc-quote">“${esc(ch.intro.length > 80 ? ch.intro.slice(0, 78) + "…" : ch.intro)}”</span></div>
          ${r ? `<span class="mini-stamp">CLEARED ${Math.round(r.q * 100)}%</span>` : `<span class="cc-go">Start →</span>`}
        </button>`;
      }).join("")}
    </div>`, "wide");
}

function radarCompareHTML() {
  const data = {};
  CC.forEach(c => data[c] = [null, null, null, null, null]);
  zoneChars(4).forEach(ch => { const r = S.missions[ch.id]; if (r && r.answers) data[ch.country][ch.task.forceIndex] = r.answers.level; });
  return `<div class="compare"><h4>📡 Compare airspaces: your Five Forces assessments</h4><div class="compare-row">
    ${CC.map(c => `<div class="compare-item">${radarSVG(data[c], -1, 150)}<span>${COUNTRIES[c].flag} ${COUNTRIES[c].city}</span></div>`).join("")}
  </div><p class="small muted">Blips appear after you assess a force with a local character. Grey “?” = not scanned yet.</p></div>`;
}

// ───────────────────────────── Missions
let M = null; // current mission session
function startMission(id) {
  const ch = charById(id);
  M = { ch, step: "meet", choice: null, optOrder: shuffle(ch.dialogue.options.map((_, i) => i)) };
  const mech = zoneById(ch.zone).mechanic;
  if (mech === "sort" || mech === "customs") { M.order = shuffle(ch.task.items.map((_, i) => i)); M.place = {}; M.sel = null; M.checked = false; }
  if (mech === "stamp") { M.si = 0; M.sans = []; M.stamped = false; }
  if (mech === "radar") { M.level = 1; M.locked = false; M.resp = null; M.respOrder = shuffle(ch.task.responses.map((_, i) => i)); }
  if (mech === "opportunity") { M.picks = []; M.checked = false; M.ideaOrder = shuffle(ch.task.ideas.map((_, i) => i)); }
  Snd.play("click");
  renderMission();
}

function missionHeader(mood) {
  const ch = M.ch, c = COUNTRIES[ch.country], z = zoneById(ch.zone);
  const steps = ["meet", "task", "lesson"], labels = ["1 · Meet", "2 · Mission", "3 · Captain's Lesson"];
  return `<div class="modal-head"><div class="steps">${steps.map((s, i) => `<span class="${M.step === s ? "on" : steps.indexOf(M.step) > i ? "past" : ""}">${labels[i]}</span>`).join("")}</div>
      <button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="char-head">
      <div class="char-portrait">${avatar(ch, mood, 112)}</div>
      <div class="char-meta">
        <h2>${ch.name} <span class="flag">${c.flag}</span></h2>
        <p class="role">${ch.role} · ${c.city} · <span class="type">${ch.type}</span></p>
        <p class="small"><b>Personality:</b> ${ch.personality}<br><b>Expects:</b> ${ch.expects}</p>
        ${ch.counter ? `<span class="counter-tag">🧩 ${ch.counter}</span>` : ""}
      </div>
      <div class="zone-chip">${z.icon} ${z.name}<br><small>${z.theory}</small></div>
    </div>`;
}

function renderMission() {
  if (!M) return;
  const ch = M.ch;
  let mood = "upset", body = "";
  if (M.step === "meet") {
    const d = ch.dialogue;
    if (M.choice === null) {
      body = `<div class="bubble">${esc(ch.intro)}</div>
        <div class="incident"><b>⚠️ What happened:</b> ${esc(ch.reaction)}</div>
        <p class="prompt">${esc(d.prompt)}</p>
        <div class="options">${M.optOrder.map(i => `<button class="opt" data-action="say" data-i="${i}">💬 ${esc(d.options[i].text)}</button>`).join("")}</div>`;
    } else {
      const o = d.options[M.choice]; mood = o.mood;
      body = `<div class="bubble you">You: ${esc(o.text)}</div>
        <div class="bubble">${esc(o.reply)}</div>
        ${o.best ? `<div class="rule-reveal">🔍 <b>Local rule discovered:</b> ${esc(ch.rule)}</div>`
          : `<div class="rule-hidden">🌫️ ${o.push ? "Pushing Nordly's home way of working didn't reveal the local rule." : "Copying what you think locals want isn't the same as understanding them."} The mission may still reveal it.</div>`}
        <div class="actions"><button class="btn primary" data-action="toTask">Continue to the mission →</button></div>`;
    }
  } else if (M.step === "task") {
    mood = M.choice !== null ? ch.dialogue.options[M.choice].mood : "neutral";
    const mech = zoneById(ch.zone).mechanic;
    body = { sort: taskSort, customs: taskSort, stamp: taskStamp, radar: taskRadar, opportunity: taskOpp }[mech]();
  } else if (M.step === "lesson") {
    mood = "happy"; body = lessonHTML();
  }
  openModal(missionHeader(mood) + `<div class="mission-body">${body}</div>`, "wide mission");
}

// ── Mechanic 1 & 2: drag-and-drop sorting (environment rings / customs X-ray)
function sortBins() {
  const ch = M.ch;
  if (zoneById(ch.zone).mechanic === "customs") return { bins: ["🛡️ Keep: core value", "🔧 Adapt: local practice", "💡 Explain to locals"], key: it => ({ keep: 0, adapt: 1, explain: 2 }[it.ans]) };
  return { bins: ["🌍 " + ch.task.bins[0], "🤝 " + ch.task.bins[1]], key: it => it.bin };
}
function taskSort() {
  const ch = M.ch, { bins, key } = sortBins(), customs = zoneById(ch.zone).mechanic === "customs";
  const items = ch.task.items;
  const itemBtn = i => {
    const it = items[i], placed = M.place[i];
    let cls = "item"; let fb = "";
    if (M.checked) { const ok = placed === key(it); cls += ok ? " ok" : " wrong"; fb = `<small>${ok ? "✔" : "✘ Should be: " + bins[key(it)].slice(2)}${it.tag ? " · " + esc(it.tag) : ""}${it.why ? " · " + esc(it.why) : ""}</small>`; }
    if (M.sel === i) cls += " sel";
    return `<button class="${cls}" draggable="${!M.checked}" data-action="item" data-i="${i}" ${M.checked ? "disabled" : ""}>${customs ? "🧳 " : "🏷️ "}${esc(it.t)}${fb}</button>`;
  };
  const unplaced = M.order.filter(i => M.place[i] === undefined);
  const allPlaced = unplaced.length === 0;
  const intro = customs
    ? `<p class="instr"><b>X-ray scanner:</b> Nordly's suitcases are full of habits. Drag each item into a lane, or click an item and then a lane. <b>Keep</b> core values, <b>adapt</b> practices that clash locally, <b>explain</b> habits that can stay but need context.</p>`
    : `<p class="instr"><b>Environment rings:</b> drag each factor to the <b>general environment</b> (broad PESTEL forces affecting everyone) or the <b>task environment</b> (specific actors Nordly deals with directly). You can also click an item, then click a ring.</p>`;
  return `${intro}
    <div class="pool ${customs ? "xray" : ""}" data-action="pool" data-drop="pool">${customs ? '<div class="scanline"></div>' : ""}${unplaced.length ? unplaced.map(itemBtn).join("") : '<span class="muted small">All items placed.</span>'}</div>
    <div class="bins ${customs ? "three" : "rings"}">${bins.map((b, bi) => `<div class="bin" data-action="bin" data-bin="${bi}" data-drop="${bi}" tabindex="0" role="button" aria-label="Place in ${esc(b)}"><h4>${b}</h4>${M.order.filter(i => M.place[i] === bi).map(itemBtn).join("")}</div>`).join("")}</div>
    <div class="actions">${M.checked ? `<button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button>` : `<button class="btn primary" data-action="checkSort" ${allPlaced ? "" : "disabled"}>Check my answers</button>`}</div>`;
}
function checkSort() {
  const { key } = sortBins(), items = M.ch.task.items;
  let ok = 0, idPenalty = 0;
  items.forEach((it, i) => { if (M.place[i] === key(it)) ok++; else if (it.ans === "keep" && M.place[i] === 1) idPenalty -= 6; });
  M.checked = true; M.q = ok / items.length; M.extraIdentity = idPenalty;
  M.answers = { place: Object.assign({}, M.place) };
  Snd.play(M.q >= 0.75 ? "good" : "bad");
  if (idPenalty) toast("🧭 You adapted a core value. Nordly's identity suffers.", "warn");
  renderMission();
}

// ── Mechanic 3: stamping documents (legal)
const STAMPS = [{ k: "allowed", label: "ALLOWED", cls: "g" }, { k: "adapt", label: "NEEDS ADAPTING", cls: "a" }, { k: "no", label: "NOT ALLOWED", cls: "r" }];
function taskStamp() {
  const items = M.ch.task.items;
  if (M.si >= items.length) {
    return `<p class="instr">All documents stamped.</p><div class="doc-summary">${items.map((it, i) => { const ok = M.sans[i] === it.ans; return `<div class="doc-line ${ok ? "ok" : "wrong"}">${ok ? "✔" : "✘"} ${esc(it.t)} <small>${esc(it.why)}</small></div>`; }).join("")}</div>
      <p class="small muted">⚖️ Legal examples are simplified for the game. Real decisions need local legal advice.</p>
      <div class="actions"><button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button></div>`;
  }
  const it = items[M.si], ans = M.sans[M.si], st = STAMPS.find(s => s.k === ans);
  return `<p class="instr"><b>Visa desk:</b> stamp each Nordly practice for <b>${COUNTRIES[M.ch.country].city}</b>. Document ${M.si + 1} of ${items.length}.</p>
    <div class="document ${M.stamped ? "stamped" : ""}">
      <div class="doc-head">📄 PRACTICE REVIEW · ${COUNTRIES[M.ch.country].flag} ${COUNTRIES[M.ch.country].name.toUpperCase()}</div>
      <p class="doc-text">${esc(it.t)}</p>
      ${M.stamped ? `<div class="doc-stamp ${st.cls}">${st.label}</div>` : ""}
    </div>
    ${M.stamped ? `<div class="feedback ${ans === it.ans ? "ok" : "wrong"}">${ans === it.ans ? "✔ Correct." : "✘ Not quite. The answer is: " + STAMPS.find(s => s.k === it.ans).label + "."} ${esc(it.why)}</div>
      <div class="actions"><button class="btn primary" data-action="nextDoc">${M.si + 1 < items.length ? "Next document →" : "Finish stamping →"}</button></div>`
    : `<div class="stamp-row">${STAMPS.map(s => `<button class="stamp-btn ${s.cls}" data-action="stamp" data-k="${s.k}">${s.label}</button>`).join("")}</div>`}`;
}

// ── Mechanic 4: radar (Five Forces)
function radarSVG(levels, highlight, size = 240) {
  const c = 120, rings = [36, 70, 104];
  const pts = FORCE_NAMES.map((_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; });
  const SHORT = ["Rivalry", "New entrants", "Substitutes", "Buyer power", "Supplier power"];
  return `<svg class="radar" width="${size * 1.55}" height="${size * 1.1}" viewBox="-80 -18 400 268">
    <rect x="-80" y="-18" width="400" height="268" rx="22" fill="#13233f"/>
    <circle cx="${c}" cy="${c}" r="112" fill="#0f1c33"/>
    ${rings.map(r => `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#2e7d5b" stroke-width="1"/>`).join("")}
    ${pts.map(([x, y]) => `<line x1="${c}" y1="${c}" x2="${c + x * 108}" y2="${c + y * 108}" stroke="#2e7d5b"/>`).join("")}
    <g class="sweep"><path d="M${c} ${c} L${c} ${c - 110} A110 110 0 0 1 ${c + 78} ${c - 78} Z" fill="url(#sweepg)" opacity=".5"/></g>
    <defs><linearGradient id="sweepg"><stop offset="0" stop-color="#9fe3c1" stop-opacity="0"/><stop offset="1" stop-color="#9fe3c1" stop-opacity=".7"/></linearGradient></defs>
    ${pts.map(([x, y], i) => {
      const lv = levels[i], known = lv !== null && lv !== undefined;
      const r = known ? rings[lv] : 22, col = i === highlight ? "#f5c542" : known ? ["#9fe3c1", "#f5c542", "#f28b82"][lv] : "#6b7a99";
      const size2 = known ? 7 + lv * 4 : 6;
      return `<circle cx="${c + x * r}" cy="${c + y * r}" r="${size2}" fill="${col}" class="${i === highlight ? "blip-hl" : ""}"/>${known ? "" : `<text x="${c + x * r}" y="${c + y * r + 4}" font-size="9" text-anchor="middle" fill="#fff">?</text>`}
      <text x="${c + x * 118}" y="${c + y * 118 + (y > 0.3 ? 12 : y < -0.5 ? -4 : 4)}" font-size="11" font-weight="700" text-anchor="${x > 0.3 ? "start" : x < -0.3 ? "end" : "middle"}" fill="${i === highlight ? "#f5c542" : "#d9f5e8"}">${SHORT[i]}</text>`;
    }).join("")}
  </svg>`;
}
function radarLevels() {
  const t = M.ch.task, levels = [null, null, null, null, null];
  zoneChars(4).forEach(ch => { if (ch.country === M.ch.country && ch.id !== M.ch.id && S.missions[ch.id]) levels[ch.task.forceIndex] = S.missions[ch.id].answers.level; });
  levels[t.forceIndex] = M.level;
  return levels;
}
function taskRadar() {
  const t = M.ch.task, levels = radarLevels();
  let html = `<p class="instr"><b>Radar sweep:</b> ${esc(M.ch.name)} represents the force <b>“${t.force}”</b> in ${COUNTRIES[M.ch.country].city}. How strong is it?</p>
    <div class="radar-wrap">${radarSVG(levels, t.forceIndex)}
      <div class="radar-ctrl">
        <label for="lvl"><b>${t.force}</b>: <span class="lvl-label lv${M.level}">${LEVELS[M.level]}</span></label>
        <input id="lvl" type="range" min="0" max="2" step="1" value="${M.level}" data-input="radar" ${M.locked ? "disabled" : ""}>
        <div class="range-labels"><span>Low</span><span>Medium</span><span>High</span></div>
        ${M.locked ? `<div class="feedback ${M.level === t.level ? "ok" : "wrong"}">${M.level === t.level ? "✔ Correct assessment." : `✘ The tower reads <b>${LEVELS[t.level]}</b>.`} ${esc(t.levelWhy)}</div>`
      : `<button class="btn primary" data-action="lockRadar">Lock in assessment</button>`}
      </div></div>`;
  if (M.locked) {
    html += `<p class="prompt">How should Nordly respond to this force?</p><div class="options">${M.respOrder.map(i => {
      const r = t.responses[i]; let cls = "opt";
      if (M.resp !== null) cls += r.best ? " ok" : i === M.resp ? " wrong" : " dim";
      return `<button class="${cls}" data-action="radarResp" data-i="${i}" ${M.resp !== null ? "disabled" : ""}>✈ ${esc(r.t)}${M.resp !== null ? `<small>${esc(r.why)}</small>` : ""}</button>`;
    }).join("")}</div>`;
    if (M.resp !== null) html += `<div class="actions"><button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button></div>`;
  }
  return html;
}

// ── Mechanic 5: opportunity basket within budget
function taskOpp() {
  const t = M.ch.task, spent = M.picks.reduce((s, i) => s + t.ideas[i].cost, 0);
  return `<p class="instr"><b>Duty-free opportunity scanner:</b> pick the ideas worth investing in. You have <b>${t.budget} coins</b>. A real opportunity meets a <b>local need</b>, <b>fits local rules</b> and is something Nordly <b>can deliver</b>.</p>
    <div class="budget-meter">Budget: ${"🪙".repeat(t.budget - spent)}${"⚪".repeat(spent)} <b>${t.budget - spent}</b> left</div>
    <div class="ideas">${M.ideaOrder.map(i => {
      const idea = t.ideas[i], on = M.picks.includes(i), good = idea.need && idea.rules && idea.can;
      const canAfford = on || spent + idea.cost <= t.budget;
      let cls = "idea" + (on ? " on" : "");
      if (M.checked) cls += good ? " good" : on ? " bad" : "";
      return `<button class="${cls}" data-action="pick" data-i="${i}" ${M.checked || !canAfford ? "disabled" : ""}>
        <span class="cost">${"🪙".repeat(idea.cost)}</span><b>${esc(idea.t)}</b><small>💡 ${esc(idea.clue)}</small>
        ${M.checked ? `<span class="checks"><i class="${idea.need ? "y" : "n"}">${idea.need ? "✔" : "✘"} Local need</i><i class="${idea.rules ? "y" : "n"}">${idea.rules ? "✔" : "✘"} Fits rules</i><i class="${idea.can ? "y" : "n"}">${idea.can ? "✔" : "✘"} Doable</i></span>` : ""}
      </button>`;
    }).join("")}</div>
    <div class="actions">${M.checked ? `<button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button>` : `<button class="btn primary" data-action="checkOpp" ${M.picks.length ? "" : "disabled"}>Run the idea gate</button>`}</div>`;
}
function checkOpp() {
  const ideas = M.ch.task.ideas, goodIdx = ideas.map((d, i) => d.need && d.rules && d.can ? i : -1).filter(i => i >= 0);
  const right = M.picks.filter(i => goodIdx.includes(i)).length, wrong = M.picks.length - right;
  M.q = clamp((right - wrong * 0.75) / goodIdx.length, 0, 1); M.checked = true; M.answers = { picks: M.picks.slice() };
  Snd.play(M.q >= 0.75 ? "good" : "bad"); renderMission();
}

// ── Finishing a mission
const ZONE_FX = { 1: { insight: 6, market: 4 }, 2: { acc: 12, trust: 4 }, 3: { legal: 14 }, 4: { market: 12 }, 5: { market: 8, trust: 8 } };
function finishTask() {
  const ch = M.ch, q = M.q;
  const fx = {}, base = Math.round((q - 0.5) * 10);
  ["acc", "trust", "legal", "market"].forEach(k => fx[k] = base);
  for (const [k, v] of Object.entries(ZONE_FX[ch.zone])) fx[k] = (fx[k] || 0) + Math.round(q * v);
  fx.insight = (fx.insight || 0) + Math.round(q * 6);
  const o = ch.dialogue.options[M.choice];
  if (o.best) { fx.insight += 5; fx.acc += 2; }
  if (o.push) { fx.acc -= 3; fx.identity = (fx.identity || 0) + 2; }
  if (o.copy) fx.identity = (fx.identity || 0) - 6;
  if (M.extraIdentity) fx.identity = (fx.identity || 0) + M.extraIdentity;
  const old = S.missions[ch.id], first = !old;
  const rec = { q, best: !!o.best, choice: o.best ? "asked" : o.push ? "pushed" : "copied", fx, answers: M.answers || {} };
  M.firstTime = first; M.prevQ = old ? old.q : null; M.fx = fx;
  const keep = !old || q >= old.q;
  if (keep) S.missions[ch.id] = rec;
  M.kept = keep;
  const gained = first ? 50 + Math.round(q * 50) : Math.max(0, Math.round((q - old.q) * 50));
  S.xp += gained; M.xpGained = gained;
  if (first) S.budget += 10;
  S.sinceEvent++;
  const before = level();
  save();
  M.step = "lesson"; renderMission();
  Snd.play("stamp"); if (q === 1) setTimeout(() => Snd.play("win"), 350);
  if (level() > before) toast(`⭐ Level up! You are now level ${level()}.`, "good");
  checkAchievements(); checkUnlocks(); updateGame();
}
function lessonHTML() {
  const ch = M.ch, z = zoneById(ch.zone), q = M.q, o = ch.dialogue.options[M.choice];
  return `<div class="lesson-grid">
    <div class="landing-card big">
      <div class="lc-top"><span>LANDING CARD</span><span>LC-${String(ch.id).padStart(3, "0")}</span></div>
      <div class="lc-body">${avatar(ch, "happy", 84)}<div><b>${ch.name}</b><span>${COUNTRIES[ch.country].flag} ${COUNTRIES[ch.country].name}</span><span>${ch.role}</span></div></div>
      <div class="lc-row"><small>LOCAL RULE</small>${esc(ch.rule)}</div>
      <div class="lc-row"><small>SCORE</small>${Math.round(q * 100)}% ${M.kept ? "" : `(your earlier ${Math.round(M.prevQ * 100)}% is kept)`}</div>
      <div class="stamp-anim">CUSTOMS<br>CLEARED</div>
    </div>
    <div class="lesson">
      <h3>👩‍✈️ Captain's Lesson</h3>
      <p><b>What went wrong:</b> ${esc(ch.reaction)}</p>
      <p><b>The local rule:</b> ${esc(ch.rule)}</p>
      <p><b>Theory:</b> ${z.theory}. ${esc(ch.why)}</p>
      <p><b>In a real company:</b> ${esc(ch.real)}</p>
      <p class="small"><b>Your approach:</b> ${o.best ? "👂 You asked a curious question. That's how local rules are discovered." : o.push ? "📢 You pushed Nordly's home way. Locals resisted." : "🪞 You tried to copy locals without understanding them. Nordly lost a bit of itself."}</p>
      <div class="fx-list">${fxList(M.kept ? M.fx : {})}</div>
      <p class="small">+${M.xpGained} XP${M.firstTime ? " · +10k budget from new local business" : ""}</p>
      <div class="actions">
        ${q < 1 ? `<button class="btn" data-action="mission" data-id="${ch.id}">↺ Replay to improve</button>` : ""}
        <button class="btn primary" data-action="lessonDone">Back to the airport ✈</button>
      </div>
    </div></div>`;
}

function checkUnlocks() {
  [2, 3, 4, 5, 6].forEach(z => {
    if (zoneUnlocked(z) && !S.unlockedZones.includes(z)) {
      S.unlockedZones.push(z); save();
      if (!S.demo) setTimeout(() => { Snd.play("chime"); toast(`🔓 <b>${zoneById(z).name}</b> is now open!`, "good"); }, 900);
    }
  });
}
function unlock(id) {
  if (S.ach[id]) return; S.ach[id] = Date.now(); save();
  const a = ACHIEVEMENTS.find(x => x.id === id);
  setTimeout(() => { toast(`🏅 Achievement: <b>${a.icon} ${a.name}</b>`, "good"); Snd.play("good"); }, 600);
}
function checkAchievements() {
  const recs = Object.values(S.missions);
  if (recs.length) unlock("first-stamp");
  if (recs.some(r => r.q === 1)) unlock("perfect");
  if (recs.filter(r => r.best).length >= 10) unlock("listener10");
  if (S.eventCount >= 3) unlock("storm");
  if ([4, 15, 24].every(done)) unlock("pattern");
  ZONES.slice(0, 5).forEach(z => { if (zoneComplete(z.id)) unlock(z.badge.id); });
  if (S.final && S.final.done) {
    unlock("captain");
    if (CC.every(c => stats(c).identity >= 50)) unlock("bridge");
    if (CC.every(c => S.final.endings[c] === "smooth")) unlock("smooth");
  }
}

// ───────────────────────────── Random events (turbulence)
function maybeEvent() {
  if (S.sinceEvent < 2 || Math.random() > 0.4 || totalDone() >= 25) return false;
  const countries = CC.filter(c => CHARACTERS.some(ch => ch.country === c && done(ch.id)));
  const pool = EVENTS.filter(e => e.id !== S.lastEvent);
  const ev = pool[Math.floor(Math.random() * pool.length)];
  const c = countries[Math.floor(Math.random() * countries.length)] || "JP";
  showEvent(ev, c); return true;
}
function showEvent(ev, c, result) {
  const st = stats(c), severe = st[ev.stat] < 40;
  const text = ev.text.replace("{city}", COUNTRIES[c].city).replace("{country}", COUNTRIES[c].name);
  M = { event: ev, c };
  openModal(`<div class="event ${severe ? "severe" : ""}">
    <div class="modal-head"><h2>⛈️ Turbulence: ${esc(ev.title)}</h2></div>
    <p class="event-where">${COUNTRIES[c].flag} ${COUNTRIES[c].city} · Severity: <b>${severe ? "HIGH (your " + statLabel(ev.stat).toLowerCase() + " is low, so bad outcomes hit twice as hard)" : "Normal"}</b> · Budget: <b>${S.budget}k</b></p>
    <p class="event-text">${esc(text)}</p>
    ${result ? `<div class="feedback">${fxList(result)}</div><div class="actions"><button class="btn primary" data-action="close">Continue ✈</button></div>`
      : `<div class="options">${ev.options.map((o, i) => `<button class="opt" data-action="eventChoice" data-i="${i}" ${o.cost > S.budget ? "disabled" : ""}>${esc(o.t)} <span class="cost-tag">${o.cost ? "💶 " + o.cost + "k" : "free"}</span></button>`).join("")}</div>`}
  </div>`, "event-modal");
  if (!result) Snd.play("bad");
}
function eventChoice(i) {
  const { event: ev, c } = M, o = ev.options[i], severe = stats(c)[ev.stat] < 40;
  const fx = {}; for (const [k, v] of Object.entries(o.fx)) fx[k] = v < 0 && severe ? v * 2 : v;
  S.budget -= o.cost; S.events.push({ id: ev.id, country: c, fx }); S.eventCount++; S.sinceEvent = 0; S.lastEvent = ev.id;
  save(); checkAchievements(); updateGame();
  Snd.play(Object.values(fx).reduce((a, b) => a + b, 0) >= 0 ? "good" : "bad");
  showEvent(ev, c, fx);
}

// ───────────────────────────── Final mission (Runway)
function openFinal() {
  M = { final: true, idx: 0, ap: FINAL_AP, fx: { JP: {}, DE: {}, BR: {} }, choices: [] };
  if (S.final && S.final.done) {
    openModal(`<div class="modal-head"><h2>🛬 Runway</h2><button class="x" data-action="close">✕</button></div>
      <p>Flight 3C has already landed. You can view the result, or fly the final approach again to improve your landing.</p>
      <div class="actions"><button class="btn" data-action="landing">Watch the landing again</button><button class="btn" data-action="playbook">📘 Open Playbook</button><button class="btn primary" data-action="refly">Fly the final approach again</button></div>`);
    return;
  }
  renderFinal();
}
function renderFinal() {
  const call = FINAL_CALLS[M.idx];
  const affordable = call.options.some(o => o.ap <= M.ap);
  const where = call.country === "ALL" ? "🌍 All towers" : `${COUNTRIES[call.country].flag} ${COUNTRIES[call.country].city}`;
  openModal(`<div class="modal-head"><h2>🛬 Final approach: Flight 3C</h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="final-top">
      <div class="ap">Action points: ${"🟦".repeat(M.ap)}${"⬜".repeat(FINAL_AP - M.ap)} <b>${M.ap}</b></div>
      <div class="final-ready">${CC.map(c => { const s = previewStats(c); return `<span>${COUNTRIES[c].flag} ${readiness(s)}% · 🧭 ${s.identity}</span>`; }).join("")}</div>
    </div>
    <p class="small muted">All three control towers are calling at once (${M.idx + 1}/${FINAL_CALLS.length}). Use everything you learned: culture, law, forces and opportunities.</p>
    <div class="tower-call"><div class="call-where">📞 ${where}</div><h3>${esc(call.title)}</h3><p>${esc(call.text)}</p>
      <div class="options">${call.options.map((o, i) => `<button class="opt" data-action="finalChoice" data-i="${i}" ${o.ap > M.ap ? "disabled" : ""}>${esc(o.t)} <span class="cost-tag">${o.ap ? o.ap + " AP" : "0 AP"}</span></button>`).join("")}
      ${affordable ? "" : `<button class="opt" data-action="finalChoice" data-i="-1">Skip: no action points left <span class="cost-tag">0 AP</span></button>`}</div>
    </div>`, "wide");
}
function previewStats(c) {
  const saved = S.final; S.final = { fx: M.fx }; const s = stats(c); S.final = saved; return s;
}
function finalChoice(i) {
  const call = FINAL_CALLS[M.idx];
  if (i >= 0) {
    const o = call.options[i]; M.ap -= o.ap; M.choices.push(o.t);
    for (const [k, fx] of Object.entries(o.fx)) (k === "ALL" ? CC : [k]).forEach(c => addFx(M.fx[c], fx));
    Snd.play("click");
  } else M.choices.push("Skipped");
  M.idx++;
  if (M.idx < FINAL_CALLS.length) return renderFinal();
  S.final = { fx: M.fx, choices: M.choices, done: true, endings: {} };
  CC.forEach(c => S.final.endings[c] = endingFor(stats(c)));
  S.xp += 150; save(); checkAchievements(); updateGame();
  showLanding();
}
function endingFor(s) {
  const r = readiness(s);
  if (r >= 62 && s.identity >= 50) return "smooth";
  if (r >= 50 && s.identity < 40) return "lost";
  if (r >= 45) return "bumpy";
  return "diverted";
}
const ENDINGS = {
  smooth: { name: "Smooth Landing", icon: "🛬", text: "Accepted locally, legally compliant, a strong market position, and still recognisably Nordly." },
  bumpy: { name: "Bumpy Landing", icon: "🌪️", text: "Nordly is operating, but culture clashes or legal risks remain." },
  lost: { name: "Lost Identity", icon: "🎭", text: "Accepted locally, but Nordly copied everything and lost what made it special." },
  diverted: { name: "Diverted", icon: "↪️", text: "Nordly ignored too many local rules and had to leave the market." }
};
function overallEnding() {
  // average of the three countries' endings, worst to best
  const order = ["diverted", "lost", "bumpy", "smooth"];
  const avg = CC.reduce((s, c) => s + order.indexOf(S.final.endings[c]), 0) / CC.length;
  return order[Math.round(avg)];
}
function showLanding() {
  closeModal();
  const ov = document.createElement("div"); ov.className = "landing-overlay"; ov.id = "landing";
  const anyLanded = CC.some(c => S.final.endings[c] !== "diverted"), ov2 = overallEnding();
  ov.innerHTML = `<div class="landing-inner">
    <h2 class="landing-title">${anyLanded ? "FLIGHT 3C – CLEARED FOR LANDING" : "FLIGHT 3C – DIVERTED"}</h2>
    <div class="landing-lanes">${CC.map((c, i) => { const e = S.final.endings[c]; return `<div class="lane e-${e}" style="--d:${i * 1.2}s">
      <svg viewBox="0 0 300 180"><rect width="300" height="180" fill="#bfe3ff"/><rect y="140" width="300" height="40" fill="#4b5675"/><path d="M10 160 H290" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/>
      ${e === "bumpy" || e === "diverted" ? '<g class="storm"><ellipse cx="80" cy="40" rx="50" ry="18" fill="#8a93a8"/><ellipse cx="200" cy="30" rx="60" ry="20" fill="#7a8296"/></g>' : ""}
      <g class="lplane">${planeSVG(e === "lost" ? "#d9d9d9" : "#fff", e === "lost" ? "#a8a8a8" : COUNTRIES[c].color)}</g></svg>
      <div class="lane-label">${COUNTRIES[c].flag} ${COUNTRIES[c].city}<b>${ENDINGS[e].icon} ${ENDINGS[e].name}</b><small>${ENDINGS[e].text}</small></div></div>`; }).join("")}</div>
    <p class="overall">Overall result: <b>${ENDINGS[ov2].icon} ${ENDINGS[ov2].name}</b></p>
    <div class="actions center"><button class="btn primary" data-action="playbook">📘 Open the Local Landing Playbook</button><button class="btn" data-action="skills">🌳 Skill report</button><button class="btn ghost" data-action="closeLanding">Back to the airport</button></div>
    <p class="small muted">Not happy with the result? Replay missions to improve your decisions, then fly the final approach again.</p>
  </div>`;
  document.body.appendChild(ov);
  Snd.play("engine"); setTimeout(() => { Snd.play(anyLanded ? "win" : "bad"); if (CC.some(c => S.final.endings[c] === "smooth")) confetti(); }, 3600);
}

// ───────────────────────────── Landing cards collection
let cardFilter = { c: "ALL", z: "ALL" };
function openCards() {
  const list = CHARACTERS.filter(ch => (cardFilter.c === "ALL" || ch.country === cardFilter.c) && (cardFilter.z === "ALL" || ch.zone === Number(cardFilter.z)));
  const choiceText = { asked: "👂 Asked locals first", pushed: "📢 Pushed the home way", copied: "🪞 Copied without understanding" };
  openModal(`<div class="modal-head"><h2>🪪 Landing cards <small>${totalDone()}/25 cleared</small></h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="filters"><span>Country:</span>${["ALL", ...CC].map(c => `<button class="chip ${cardFilter.c === c ? "on" : ""}" data-action="filterC" data-v="${c}">${c === "ALL" ? "All" : COUNTRIES[c].flag + " " + COUNTRIES[c].city}</button>`).join("")}
      <span>Zone:</span>${["ALL", 1, 2, 3, 4, 5].map(z => `<button class="chip ${String(cardFilter.z) === String(z) ? "on" : ""}" data-action="filterZ" data-v="${z}">${z === "ALL" ? "All" : zoneById(z).icon}</button>`).join("")}</div>
    <div class="cards-grid">${list.map(ch => {
      const r = S.missions[ch.id], z = zoneById(ch.zone);
      return `<div class="landing-card ${r ? "" : "pending"}">
        <div class="lc-top"><span>${COUNTRIES[ch.country].flag} LANDING CARD</span><span>LC-${String(ch.id).padStart(3, "0")}</span></div>
        <div class="lc-body">${avatar(ch, r ? "happy" : "upset", 60)}<div><b>${ch.name}</b><span>${ch.role}</span><span>${COUNTRIES[ch.country].city}</span></div></div>
        <div class="lc-row"><small>FRICTION</small>${esc(ch.reaction)}</div>
        <div class="lc-row"><small>LOCAL RULE</small>${r ? esc(ch.rule) : "??? Not discovered yet"}</div>
        <div class="lc-row"><small>DECISION</small>${r ? choiceText[r.choice] + " · " + Math.round(r.q * 100) + "%" : "–"}</div>
        <div class="lc-row"><small>THEORY</small>${z.theory}</div>
        ${ch.counter ? `<div class="lc-row counter"><small>🧩</small>${esc(ch.counter)}</div>` : ""}
        <div class="lc-status">${r ? '<span class="mini-stamp">CUSTOMS CLEARED</span>' : zoneUnlocked(ch.zone) ? `<button class="btn small" data-action="mission" data-id="${ch.id}">Start mission</button>` : "🔒 Zone locked"}</div>
      </div>`;
    }).join("")}</div>`, "wide");
}

// ───────────────────────────── Skills & achievements
function skillStrength(sk) {
  if (sk.zone) { const recs = zoneChars(sk.zone).map(c => S.missions[c.id]).filter(Boolean); return recs.length ? Math.round(recs.reduce((s, r) => s + r.q, 0) / recs.length * 100) : null; }
  const recs = Object.values(S.missions);
  if (sk.id === "listener") return recs.length >= 3 ? Math.round(recs.filter(r => r.best).length / recs.length * 100) : null;
  if (sk.id === "bridge") return zoneDoneCount(2) >= 1 ? Math.round(CC.reduce((s, c) => { const st = stats(c); return s + Math.min(st.identity, st.acc); }, 0) / 3) : null;
  return null;
}
function openSkills() {
  const sv = SKILLS.map(sk => ({ sk, v: skillStrength(sk) }));
  const unlocked = sv.filter(x => x.v !== null).sort((a, b) => b.v - a.v);
  const node = ({ sk, v }) => `<div class="skill ${v === null ? "locked" : ""}"><div class="skill-icon">${v === null ? "🔒" : sk.icon}</div><b>${sk.name}</b>
    <div class="bar"><i style="width:${v || 0}%" class="${v === null ? "" : v < 40 ? "low" : v < 70 ? "mid" : "high"}"></i></div><small>${v === null ? "Locked" : v + "%"}</small><p>${sk.text}</p></div>`;
  openModal(`<div class="modal-head"><h2>🌳 Skill tree & report</h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="skill-tree">
      <div class="tree-row">${sv.slice(0, 5).map(node).join("")}</div>
      <div class="tree-links"><span>↳ unlocks</span><span>↳ unlocks</span></div>
      <div class="tree-row second">${node(sv[6])}${node(sv[5])}</div>
    </div>
    <div class="report"><h3>📋 Management report</h3>${unlocked.length ? `<p>💪 <b>Strongest skill:</b> ${unlocked[0].sk.icon} ${unlocked[0].sk.name} (${unlocked[0].v}%)</p>
      <p>🎯 <b>Work on:</b> ${unlocked[unlocked.length - 1].sk.icon} ${unlocked[unlocked.length - 1].sk.name} (${unlocked[unlocked.length - 1].v}%). Replay missions in that zone to improve.</p>` : "<p>Complete missions to unlock skills.</p>"}
      ${S.final && S.final.done ? `<p>🛬 <b>Landing:</b> ${CC.map(c => COUNTRIES[c].flag + " " + ENDINGS[S.final.endings[c]].name).join(" · ")}</p>` : ""}
    </div>
    <h3>🏅 Achievements & badges</h3>
    <div class="ach-grid">${ACHIEVEMENTS.map(a => `<div class="ach ${S.ach[a.id] ? "on" : ""}"><span>${S.ach[a.id] ? a.icon : "🔒"}</span><b>${a.name}</b><small>${a.text}</small></div>`).join("")}</div>`, "wide");
}

// ───────────────────────────── Local Landing Playbook (the practical output)
function openPlaybook() {
  const col = c => {
    const chars = CHARACTERS.filter(ch => ch.country === c && done(ch.id));
    const rules = chars.map(ch => `<li>${esc(ch.rule)}</li>`).join("");
    const keep = [], adapt = [], explain = [], legal = [], general = [], task = [], forces = [], opps = [];
    chars.forEach(ch => {
      const r = S.missions[ch.id], a = r.answers || {};
      if (ch.zone === 1 && a.place) ch.task.items.forEach((it, i) => (a.place[i] === 0 ? general : task).push(it.t));
      if (ch.zone === 2 && a.place) ch.task.items.forEach((it, i) => [keep, adapt, explain][a.place[i]].push(it.t));
      if (ch.zone === 3 && a.stamps) ch.task.items.forEach((it, i) => { if (a.stamps[i] !== "allowed") legal.push((a.stamps[i] === "no" ? "⛔ " : "🔧 ") + it.t); });
      if (ch.zone === 4 && a.level !== undefined) forces.push({ name: ch.task.force, level: a.level, resp: a.resp !== undefined ? ch.task.responses[a.resp].t : "" });
      if (ch.zone === 5 && a.picks) a.picks.forEach(i => { const d = ch.task.ideas[i]; if (d.need && d.rules && d.can) opps.push(d.t); });
    });
    forces.sort((a, b) => b.level - a.level);
    const st = stats(c), e = S.final && S.final.done ? ENDINGS[S.final.endings[c]] : null;
    const list = (arr, empty) => arr.length ? `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted small">${empty}</p>`;
    return `<div class="pb-col"><h3>${COUNTRIES[c].flag} ${COUNTRIES[c].name} · ${COUNTRIES[c].city}</h3>
      <p class="pb-status">Readiness ${readiness(st)}% · Identity ${st.identity}${e ? ` · ${e.icon} ${e.name}` : ""}</p>
      <h4>🔍 Local rules discovered (${chars.length})</h4>${rules ? `<ul>${rules}</ul>` : '<p class="muted small">Complete missions with local characters to fill this in.</p>'}
      <h4>🌍 General environment to watch</h4>${list(general, "Not mapped yet (Passport Control).")}
      <h4>🤝 Task environment: key actors</h4>${list(task, "Not mapped yet (Passport Control).")}
      <h4>🔧 Adapt these practices</h4>${list(adapt, "Not decided yet (Customs Hall).")}
      <h4>💡 Keep, but explain</h4>${list(explain, "Not decided yet (Customs Hall).")}
      <h4>⚖️ Legal checks</h4>${list(legal, "Not checked yet (Visa & Legal Office).")}
      <h4>📡 Strongest competitive force</h4>${forces.length ? `<p><b>${forces[0].name}: ${LEVELS[forces[0].level]}</b>${forces[0].resp ? "<br>Response: " + esc(forces[0].resp) : ""}</p>` : '<p class="muted small">Not scanned yet (Control Tower).</p>'}
      <h4>🛍️ Best opportunities</h4>${list(opps, "Not found yet (Duty-Free Market).")}
    </div>`;
  };
  const keepAll = [];
  CHARACTERS.filter(ch => ch.zone === 2 && done(ch.id)).forEach(ch => { const a = S.missions[ch.id].answers; if (a && a.place) ch.task.items.forEach((it, i) => { if (a.place[i] === 0) keepAll.push(it.t); }); });
  openModal(`<div class="modal-head"><h2>📘 Nordly's Local Landing Playbook</h2><div><button class="btn small" data-action="print">🖨️ Print / save as PDF</button> <button class="x" data-action="close" aria-label="Close">✕</button></div></div>
    <p class="small">Generated from your decisions in the game: the practical checklist Nordly takes into each new market.</p>
    <div class="pb-core"><h4>🛡️ Core values Nordly keeps everywhere</h4>${keepAll.length ? `<ul>${keepAll.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="muted small">Decide what to keep in the Customs Hall.</p>'}</div>
    <div class="pb-grid">${CC.map(col).join("")}</div>
    <p class="small muted">Cultural rules are general tendencies, not facts about every person. Legal points are simplified; check with local experts.</p>`, "wide playbook");
}

// ───────────────────────────── Help & settings
function openHowTo() {
  openModal(`<div class="modal-head"><h2>❓ How to play</h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="howto">
      <p><b>Your role:</b> Head of International Expansion at <b>Nordly</b>, a Lithuanian tech company landing in 🇯🇵 Tokyo, 🇩🇪 Berlin and 🇧🇷 São Paulo at the same time.</p>
      <ol>
        <li><b>Click a glowing airport zone.</b> Each zone is one theory: environment, culture, law, competitive forces, opportunities.</li>
        <li><b>Meet a local character.</b> Ask a good question to discover their hidden <b>local rule</b>. Curious questions work better than pushing or copying.</li>
        <li><b>Play the mini-game:</b> sort factors, X-ray habits, stamp documents, read the radar or pick opportunities.</li>
        <li><b>Read the Captain's Lesson</b> and collect a <b>CUSTOMS CLEARED</b> stamp on the landing card.</li>
        <li><b>Clear all 25 characters</b> to open the runway, then manage the final landing with limited action points.</li>
      </ol>
      <p><b>Statistics</b> are tracked per country. Switch countries at the top to see each city's readiness. The fog over the airport lifts as your cultural insight grows.</p>
      <p><b>The key tension:</b> adapt <i>practices</i> but keep <i>core values</i>. Adapt everything and Nordly loses its identity. Adapt nothing and locals reject it.</p>
      <p><b>Turbulence events</b> appear sometimes. Your earlier decisions decide how hard they hit.</p>
      <p><b>At the end</b> you get Nordly's <b>Local Landing Playbook</b>: a practical checklist for each country, built from your choices.</p>
      <p class="small muted">Numbers are simulated game rules. Cultures are described as tendencies, not facts about every person. Legal examples are simplified.</p>
    </div>
    <div class="actions"><button class="btn primary" data-action="close">Got it ✈</button></div>`);
}
function openSettings(confirmReset) {
  openModal(`<div class="modal-head"><h2>⚙️ Menu</h2><button class="x" data-action="close" aria-label="Close">✕</button></div>
    <div class="settings">
      <label class="toggle"><input type="checkbox" data-input="demo" ${S.demo ? "checked" : ""}> <span><b>Classroom demo mode</b><br><small>Unlocks all zones and the runway, for presenting.</small></span></label>
      <label class="toggle"><input type="checkbox" data-input="sound" ${S.sound ? "checked" : ""}> <span><b>Sound effects</b></span></label>
      <label class="toggle"><input type="checkbox" data-input="music" ${S.music ? "checked" : ""}> <span><b>Background music</b></span></label>
      <div class="actions">
        <button class="btn" data-action="toTitle">🏠 Title screen</button>
        <button class="btn danger" data-action="reset">${confirmReset ? "⚠️ Click again to erase all progress" : "↺ Restart game"}</button>
      </div>
    </div>`);
  M = { settings: true, confirmReset };
}

// ───────────────────────────── Events wiring
const actions = {
  start() { Snd.init(); Snd.play("chime"); const keep = { sound: S.sound, music: S.music }; S = Object.assign(freshState(), keep, { started: true }); save(); renderGame(); setTimeout(openHowTo, 400); },
  continue() { Snd.init(); Snd.play("click"); renderGame(); },
  howto: openHowTo, close: () => { const wasLesson = M && M.step === "lesson"; closeModal(); if (wasLesson) maybeEvent(); },
  toggleSound() { S.sound = !S.sound; save(); Snd.play("click"); S.started && $(".hud") ? updateGame() : renderIntro(); },
  toggleMusic() { S.music = !S.music; save(); Snd.setMusic(S.music); S.started && $(".hud") ? updateGame() : renderIntro(); },
  country(d) { S.country = d.c; save(); Snd.play("click"); updateGame(); },
  zone(d) { openZone(Number(d.zone)); },
  mission(d) { if (!zoneUnlocked(charById(d.id).zone)) return; document.getElementById("landing")?.remove(); startMission(Number(d.id)); },
  say(d) { M.choice = Number(d.i); const o = M.ch.dialogue.options[M.choice]; Snd.play(o.best ? "good" : "bad"); renderMission(); },
  toTask() { M.step = "task"; Snd.play("click"); renderMission(); },
  item(d) { const i = Number(d.i); M.sel = M.sel === i ? null : i; Snd.play("click"); renderMission(); },
  bin(d) { if (M.sel === null || M.checked) return; M.place[M.sel] = Number(d.bin); M.sel = null; Snd.play("click"); renderMission(); },
  pool() { if (M.sel === null || M.checked) return; delete M.place[M.sel]; M.sel = null; renderMission(); },
  checkSort, checkOpp,
  stamp(d) { M.sans[M.si] = d.k; M.stamped = true; Snd.play("stamp"); renderMission(); },
  nextDoc() {
    M.si++; M.stamped = false;
    if (M.si >= M.ch.task.items.length) { const it = M.ch.task.items; M.q = it.filter((x, i) => M.sans[i] === x.ans).length / it.length; M.answers = { stamps: M.sans.slice() }; }
    renderMission();
  },
  lockRadar() { M.locked = true; Snd.play(M.level === M.ch.task.level ? "good" : "bad"); renderMission(); },
  radarResp(d) {
    M.resp = Number(d.i); const t = M.ch.task, r = t.responses[M.resp];
    const a = M.level === t.level ? 1 : Math.abs(M.level - t.level) === 1 ? 0.5 : 0;
    M.q = 0.5 * a + 0.5 * (r.best ? 1 : 0); M.extraIdentity = r.identity || 0; M.answers = { level: M.level, resp: M.resp };
    Snd.play(r.best ? "good" : "bad"); renderMission();
  },
  pick(d) { const i = Number(d.i); M.picks = M.picks.includes(i) ? M.picks.filter(x => x !== i) : [...M.picks, i]; Snd.play("click"); renderMission(); },
  finishTask,
  lessonDone() { closeModal(); updateGame(); maybeEvent(); },
  eventChoice(d) { eventChoice(Number(d.i)); },
  finalChoice(d) { finalChoice(Number(d.i)); },
  refly() { S.final = null; save(); updateGame(); openFinal(); },
  landing() { showLanding(); },
  closeLanding() { document.getElementById("landing")?.remove(); updateGame(); },
  cards() { document.getElementById("landing")?.remove(); openCards(); },
  filterC(d) { cardFilter.c = d.v; openCards(); },
  filterZ(d) { cardFilter.z = d.v; openCards(); },
  skills() { document.getElementById("landing")?.remove(); openSkills(); },
  playbook() { document.getElementById("landing")?.remove(); openPlaybook(); },
  print() { window.print(); },
  settings() { openSettings(false); },
  reset() {
    if (!M || !M.confirmReset) return openSettings(true);
    const keep = { sound: S.sound, music: S.music }; S = Object.assign(freshState(), keep, { started: true }); save();
    closeModal(); renderGame(); toast("↺ New game started. Good luck, Captain!");
  },
  toTitle() { closeModal(); renderIntro(); }
};

document.addEventListener("click", e => {
  const el = e.target.closest("[data-action]"); if (!el || el.disabled) return;
  const fn = actions[el.dataset.action]; if (fn) { e.preventDefault(); fn(el.dataset, el, e); }
});
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-action], .bin[data-action]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  if (e.key === "Escape" && $("#modal").classList.contains("open") && !(M && (M.final || M.event))) actions.close();
});
document.addEventListener("input", e => {
  const k = e.target.dataset.input; if (!k) return;
  if (k === "radar" && M) {
    M.level = Number(e.target.value);
    $(".radar-wrap .radar").outerHTML = radarSVG(radarLevels(), M.ch.task.forceIndex);
    const lab = $(".lvl-label"); lab.textContent = LEVELS[M.level]; lab.className = "lvl-label lv" + M.level;
  }
  if (k === "demo") { S.demo = e.target.checked; save(); updateGame(); checkUnlocks(); toast(S.demo ? "🎓 Demo mode on: all zones unlocked." : "Demo mode off."); }
  if (k === "sound") { S.sound = e.target.checked; save(); updateGame(); }
  if (k === "music") { S.music = e.target.checked; save(); Snd.setMusic(S.music); updateGame(); }
});
// Drag and drop for the sorting mini-games (click-to-place is the accessible alternative)
document.addEventListener("dragstart", e => { const it = e.target.closest?.(".item"); if (it && M) { M.sel = Number(it.dataset.i); e.dataTransfer.setData("text/plain", it.dataset.i); it.classList.add("dragging"); } });
document.addEventListener("dragover", e => { const z = e.target.closest?.("[data-drop]"); if (z) { e.preventDefault(); z.classList.add("over"); } });
document.addEventListener("dragleave", e => { const z = e.target.closest?.("[data-drop]"); if (z) z.classList.remove("over"); });
document.addEventListener("drop", e => {
  const z = e.target.closest?.("[data-drop]"); if (!z || !M || M.checked) return; e.preventDefault();
  const i = Number(e.dataTransfer.getData("text/plain")); if (Number.isNaN(i)) return;
  if (z.dataset.drop === "pool") delete M.place[i]; else M.place[i] = Number(z.dataset.drop);
  M.sel = null; Snd.play("click"); renderMission();
});

// Boot
renderIntro();
if (S.music) document.addEventListener("click", () => Snd.setMusic(true), { once: true });
