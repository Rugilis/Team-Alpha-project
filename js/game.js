// AIRSIDE: Flight 3C — game engine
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
    final: null, ach: {}, unlockedZones: [1],
    ledger: [], invest: [], perks: {}, celebrated: {}, announce: true, volume: 0.7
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
  (S.invest || []).forEach(v => { if (v.country === c) addFx(s, v.fx); });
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
  ctx: null, master: null, musicBus: null, musicTimer: null, annTimer: null, nextNote: 0, step: 0, lastAnn: -1, speaking: false,
  init() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      this.master = this.ctx.createGain(); this.master.gain.value = S.volume ?? 0.7; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  },
  setVolume(v) { if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); },
  out() { return this.master || this.ctx.destination; },
  tone(freq, start, dur, type = "sine", vol = 0.15, dest) {
    if (!this.ctx) return; const t = this.ctx.currentTime + start;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest || this.out()); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(at, dur, vol, hp = 6000, dest) {
    const c = this.ctx, b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol; n.buffer = b;
    n.connect(f).connect(g).connect(dest || this.out()); n.start(at);
  },
  bell(freq, at, vol = 0.16, dest) { // soft bell: fundamental + inharmonic partials
    [[1, 1], [2.76, 0.28], [5.4, 0.1]].forEach(([m, a]) => { const t = at - this.ctx.currentTime; this.tone(freq * m, t, 2.2 / m + 0.4, "sine", vol * a, dest); });
  },
  chime() { // classic three-tone airport chime (ding-dong-ding)
    if (!this.ctx) return; const t = this.ctx.currentTime + 0.05;
    this.bell(523.25, t, 0.2); this.bell(659.25, t + 0.55, 0.2); this.bell(783.99, t + 1.1, 0.2);
  },
  play(name) {
    if (!S.sound) return; this.init(); if (!this.ctx) return;
    if (name === "chime") this.chime();
    if (name === "click") this.tone(880, 0, 0.08, "triangle", 0.08);
    if (name === "good") { this.tone(660, 0, 0.15, "triangle", 0.12); this.tone(880, 0.1, 0.25, "triangle", 0.12); }
    if (name === "bad") { this.tone(220, 0, 0.25, "sawtooth", 0.06); this.tone(180, 0.12, 0.3, "sawtooth", 0.06); }
    if (name === "coin") { this.tone(988, 0, 0.12, "square", 0.05); this.tone(1319, 0.08, 0.35, "square", 0.05); }
    if (name === "stamp") { this.tone(90, 0, 0.25, "square", 0.25); this.noise(this.ctx.currentTime, 0.09, 0.25, 400); }
    if (name === "win") [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, i * 0.12, 0.5, "triangle", 0.12));
    if (name === "engine") { this.tone(110, 0, 2.5, "sawtooth", 0.03); this.tone(165, 0.2, 2.5, "sawtooth", 0.02); }
    if (name === "zone") { // zone-cleared fanfare: chime → rising arpeggio → stamp thud (≈1.9 s)
      const t = this.ctx.currentTime;
      this.bell(783.99, t + 0.02, 0.14); this.bell(1046.5, t + 0.22, 0.14);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => { this.tone(f, 0.5 + i * 0.09, 0.6, "triangle", 0.11); this.tone(f * 2, 0.5 + i * 0.09, 0.3, "sine", 0.03); });
      [523.25, 659.25, 783.99].forEach(f => this.tone(f, 1.0, 0.9, "sine", 0.07));
      this.tone(80, 1.45, 0.3, "square", 0.22); this.noise(t + 1.45, 0.1, 0.2, 300);
    }
  },

  // ── Lounge music: calm bossa-style terminal jazz, generated live (no audio files)
  buildBus() {
    const c = this.ctx;
    this.musicBus = c.createGain(); this.musicBus.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.4;
    const rev = c.createConvolver(), len = Math.floor(c.sampleRate * 2.2), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    rev.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.32;
    this.musicBus.connect(lp); lp.connect(this.out()); lp.connect(rev); rev.connect(wet).connect(this.out());
  },
  // 8-bar loop: Dm9 · G13 · Cmaj9 · Am7 · Fmaj7 · Em7 · Dm7 · G7(sus) — a ii–V–I lounge progression
  CHORDS: [
    { b: 73.42, v: [349.23, 440, 523.25, 659.25] }, { b: 98, v: [349.23, 493.88, 587.33, 659.25] },
    { b: 65.41, v: [329.63, 392, 493.88, 587.33] }, { b: 110, v: [329.63, 392, 523.25, 587.33] },
    { b: 87.31, v: [329.63, 440, 523.25, 659.25] }, { b: 82.41, v: [293.66, 392, 493.88, 587.33] },
    { b: 73.42, v: [293.66, 349.23, 440, 523.25] }, { b: 98, v: [293.66, 349.23, 493.88, 523.25] }
  ],
  ep(freq, at, dur, vol) { // soft electric-piano voice
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o2.type = "triangle"; o.frequency.value = freq; o2.frequency.value = freq * 2.001;
    const g2 = c.createGain(); g2.gain.value = 0.12;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.015); g.gain.exponentialRampToValueAtTime(vol * 0.35, at + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); o2.connect(g2).connect(g); g.connect(this.musicBus);
    o.start(at); o2.start(at); o.stop(at + dur + 0.05); o2.stop(at + dur + 0.05);
  },
  vibe(freq, at, vol) { // vibraphone with tremolo
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = "sine"; o.frequency.value = freq; lfo.frequency.value = 5.5; lg.gain.value = vol * 0.35;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
    lfo.connect(lg).connect(g.gain); o.connect(g).connect(this.musicBus);
    o.start(at); lfo.start(at); o.stop(at + 2.3); lfo.stop(at + 2.3);
  },
  bass(freq, at, dur) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = "triangle"; o.frequency.value = freq; f.type = "lowpass"; f.frequency.value = 500;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.32, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(f).connect(g).connect(this.musicBus); o.start(at); o.stop(at + dur + 0.05);
  },
  scheduleStep(i, at) { // i = eighth-note index; 8 eighths per bar, 84 BPM
    const e = 60 / 84 / 2, bar = Math.floor(i / 8) % 8, pos = i % 8, ch = this.CHORDS[bar];
    if ([0, 3, 4, 7].includes(pos)) this.bass(pos === 3 || pos === 7 ? ch.b * 1.5 : ch.b, at, e * 2.6);          // bossa bass: root–fifth
    if ([0, 3, 6].includes(pos)) ch.v.forEach((f, k) => this.ep(f, at + k * 0.012, pos === 0 ? e * 5 : e * 3, pos === 0 ? 0.045 : 0.032)); // comping
    this.noise(at, 0.05, pos % 2 ? 0.018 : 0.03, 7000, this.musicBus);                                        // brushed hi-hat
    if (pos === 2 && Math.random() < 0.55) this.vibe(ch.v[Math.floor(Math.random() * 4)] * 2, at, 0.05);      // sparse vibraphone melody
    if (pos === 5 && Math.random() < 0.3) this.vibe(ch.v[3] * 2, at, 0.04);
  },
  setMusic(on) {
    clearInterval(this.musicTimer); this.musicTimer = null; this.stopAnnouncements();
    if (this.musicBus) { const b = this.musicBus; b.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); setTimeout(() => b.disconnect(), 1500); this.musicBus = null; }
    if (!on) return; this.init(); if (!this.ctx) return;
    this.buildBus(); this.musicBus.gain.setTargetAtTime(0.55, this.ctx.currentTime, 0.8);
    const e = 60 / 84 / 2; this.nextNote = this.ctx.currentTime + 0.1; this.step = 0;
    this.musicTimer = setInterval(() => {
      if (!this.musicBus) return;
      while (this.nextNote < this.ctx.currentTime + 0.35) { this.scheduleStep(this.step++, this.nextNote); this.nextNote += e; }
    }, 90);
    if (S.announce) this.startAnnouncements();
  },
  duck(down) { if (this.musicBus) this.musicBus.gain.setTargetAtTime(down ? 0.16 : 0.55, this.ctx.currentTime, 0.25); },

  // ── Airport announcements every 3 minutes: chime → duck music → spoken message
  startAnnouncements() { this.stopAnnouncements(); this.annTimer = setInterval(() => this.announce(), 180000); },
  stopAnnouncements() { clearInterval(this.annTimer); this.annTimer = null; },
  pickAnnouncement() {
    let i; do { i = Math.floor(Math.random() * ANNOUNCEMENTS.length); } while (ANNOUNCEMENTS.length > 1 && i === this.lastAnn);
    this.lastAnn = i;
    const c = COUNTRIES[S.country], cz = typeof currentZone === "function" ? currentZone() : 1, z = zoneById(cz || 1);
    const gate = "ABC"[CC.indexOf(S.country)] + (4 + (totalDone() % 12));
    return ANNOUNCEMENTS[i].replace(/\{city\}/g, c.city).replace(/\{zone\}/g, z.name).replace(/\{gate\}/g, gate).replace(/\{done\}/g, totalDone());
  },
  announce() {
    if (this.speaking || document.hidden) return; this.init(); if (!this.ctx) return;
    const text = this.pickAnnouncement(); this.speaking = true;
    this.duck(true); this.chime();
    const finish = () => { this.speaking = false; this.duck(false); };
    setTimeout(() => {
      if ("speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(text), voices = speechSynthesis.getVoices();
        u.voice = voices.find(v => /en[-_]GB/i.test(v.lang) && /female|serena|kate|libby|sonia|martha/i.test(v.name)) || voices.find(v => /en[-_]GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang)) || null;
        u.lang = u.voice ? u.voice.lang : "en-GB"; u.rate = 0.95; u.pitch = 1.02; u.volume = Math.min(1, (S.volume ?? 0.7) + 0.2);
        u.onend = finish; u.onerror = finish;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
        toast(`${ic("megaphone")} <b>Announcement:</b> ${esc(text)}`, "announce");
        setTimeout(() => { if (this.speaking) finish(); }, 20000);
      } else { toast(`${ic("megaphone")} <b>Announcement:</b> ${esc(text)}`, "announce"); setTimeout(finish, 6000); }
    }, 1900);
  }
};
document.addEventListener("visibilitychange", () => {
  if (!Snd.ctx) return;
  if (document.hidden) { Snd.ctx.suspend(); if ("speechSynthesis" in window) speechSynthesis.cancel(); }
  else if (S.music || S.sound) Snd.ctx.resume();
});
if ("speechSynthesis" in window) speechSynthesis.getVoices();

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
  $("#toasts").appendChild(t); const ms = kind === "announce" ? 9000 : 3200; setTimeout(() => t.classList.add("out"), ms); setTimeout(() => t.remove(), ms + 600);
}
function openModal(html, cls = "") {
  hideZoneTip(); document.body.classList.add("modal-open");
  const m = $("#modal"); m.className = "modal open " + cls; $("#modal-card").innerHTML = html; m.scrollTop = 0; $("#modal-card").scrollTop = 0;
}
function closeModal() { document.body.classList.remove("modal-open"); $("#modal").className = "modal"; $("#modal-card").innerHTML = ""; M = null; }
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
  const parts = Object.entries(fx || {}).filter(([, v]) => v).map(([k, v]) => `<span class="fx ${v > 0 ? "up" : "down"}">${ic(STATS.find(s => s.key === k).icon)} ${esc(statLabel(k))} ${v > 0 ? "+" : ""}${v}</span>`);
  return parts.length ? parts.join("") : '<span class="fx">No change</span>';
}

// ───────────────────────────── Intro screen
function renderIntro() {
  $("#app").innerHTML = `
  <section class="intro">
    <div class="intro-sky">${introSceneSVG()}</div>
    <div class="intro-content">
      <div class="logo"><span class="logo-plane">${ic("plane")}</span><div><h1>AIRSIDE</h1><p class="logo-sub">FLIGHT 3C</p></div></div>
      <p class="intro-tag">${BRAND_TAG}</p>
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
        <button class="chip" data-action="toggleSound">${S.sound ? ic("sound") + " Sound on" : ic("mute") + " Sound off"}</button>
        <button class="chip" data-action="toggleMusic">${S.music ? ic("music") + " Music on" : ic("music") + " Music off"}</button>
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
// Unified inline icon set (stroke = currentColor; .duo parts get a soft fill)
const ICONS = {
  plane: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="duo" d="M2.5 13.5 21 7.5c.9-.3 1.6.8.9 1.4L9 19l-2.2-.4 2.7-5.2-4 1.2-1.6 1.6-1.4-.4z"/><path d="M2.5 13.5 21 7.5c.9-.3 1.6.8.9 1.4L9 19l-2.2-.4 2.7-5.2-4 1.2-1.6 1.6-1.4-.4z"/></svg>',
  cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect class="duo" x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="10" r="3.2"/><path d="M8.5 16.5h7M7.5 19h9" /></svg>',
  skills: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v4M12 11l-6 5M12 11l6 5"/><circle class="duo" cx="12" cy="5" r="2.6"/><circle cx="12" cy="5" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/></svg>',
  playbook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="duo" d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>',
  help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="duo" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="duo" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="duo" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  musicOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12"/><circle class="duo" cx="6.5" cy="17.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle class="duo" cx="16.5" cy="15.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/></svg>',
  musicOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path d="M3.5 3.5l17 17"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9M4 12h5M13 12h7"/><circle class="duo" cx="15" cy="7" r="2"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/><circle cx="11" cy="12" r="2"/></svg>',
  coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="duo" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2a3 3 0 0 0-5 2.3c0 1.6 1.3 3 3 3a3 3 0 0 0 2-.7M8 11h4.5M8 13h4"/></svg>',
  stamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4h5l-1 7h-3z"/><path class="duo" d="M5 13h14v4H5z"/><path d="M5 13h14v4H5zM6.5 20h11"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
const BRAND_TAG = "A tactile airport-terminal strategy game and business diagnostic tool that helps expanding teams stress-test their operating habits against unspoken local norms and export actionable market-entry briefs.";

// Shared dark aviation header for modals
function brandHead(title, extra = "", kicker = "") {
  return `<div class="modal-head brand-head">
    <div class="bh-title">${kicker ? `<span class="bh-kicker">${kicker}</span>` : ""}<h2>${title}</h2></div>
    <div class="bh-right">${extra}<button class="x tile-x" data-action="close" aria-label="Close">${ICONS.close}</button></div>
  </div>`;
}

function hudBtn(action, icon, label, id = "") {
  return `<button class="hud-btn" data-action="${action}" ${id ? `id="${id}"` : ""} title="${label}" aria-label="${label}"><span class="ico">${ICONS[icon]}</span><span class="lbl">${label}</span></button>`;
}

function renderGame() {
  $("#app").innerHTML = `
  <header class="hud">
    <div class="hud-row hud-primary">
      <div class="brand" title="${BRAND_TAG}">
        <span class="brand-mark">${ICONS.plane}</span>
        <div class="brand-text"><span class="brand-name">AIRSIDE</span><span class="brand-tag">${BRAND_TAG}</span></div>
      </div>
      <nav class="country-tabs" aria-label="Destination switcher">
        ${CC.map(c => `<button class="ctab" data-action="country" data-c="${c}" id="ctab-${c}" aria-label="${COUNTRIES[c].city}"><span class="flag">${COUNTRIES[c].flag}</span><span class="cname">${COUNTRIES[c].city}</span><span class="cready" id="cready-${c}"></span></button>`).join("")}
      </nav>
    </div>
    <div class="hud-row hud-secondary">
      <div class="hud-stats">
        <div class="lvl" title="Level and experience points">
          <span class="lvl-badge">LVL <b id="hud-lv"></b></span>
          <div class="xp"><div class="xp-bar"><i id="hud-xpbar"></i></div><span class="xp-num"><b id="hud-xp"></b> XP</span></div>
        </div>
        <button class="res gold res-btn" data-action="budget" title="Expansion budget: tap to invest" aria-label="Expansion budget: open the treasury"><span class="ico">${ICONS.coin}</span><span class="res-v"><b id="hud-budget"></b><small>k</small></span><span class="res-plus" aria-hidden="true">+</span></button>
        <span class="res cyan" title="Local rules discovered"><span class="ico">${ICONS.stamp}</span><span class="res-v"><b id="hud-stamps"></b><small>/25</small></span></span>
      </div>
      <div class="hud-actions">
        <div class="hud-group">${hudBtn("cards", "cards", "Cards")}${hudBtn("skills", "skills", "Skills")}${hudBtn("playbook", "playbook", "Playbook")}</div>
        <span class="hud-divider" aria-hidden="true"></span>
        <div class="hud-group">${hudBtn("howto", "help", "Help")}${hudBtn("toggleSound", "soundOn", "Sound", "btn-sound")}${hudBtn("toggleMusic", "musicOff", "Music", "btn-music")}${hudBtn("settings", "menu", "Menu")}</div>
      </div>
    </div>
  </header>
  <main class="game">
    <section class="map-wrap" id="map-wrap">
      <div class="map-title"><span id="map-hint"></span></div>
      <div class="map-scroll" id="map-scroll">
        <div class="map-inner">${mapSVG()}
          <div class="map-snaps" aria-hidden="true">${[1, 2, 3, 4, 5].map(z => `<span style="left:${((ZX[z] + ZW / 2) / 12).toFixed(2)}%"></span>`).join("")}</div>
        </div>
      </div>
      <div class="map-dots" aria-label="Swipe the airport">${[1, 2, 3, 4, 5].map(z => `<button class="map-dot" data-action="mapTo" data-z="${z}" aria-label="Show zone ${z}"></button>`).join("")}</div>
      <div class="zone-tip" id="zone-tip" role="tooltip" hidden></div>
      <div class="zone-legend" aria-label="Zone guide">
        ${ZONES.map(z => `<button class="leg" data-action="zone" data-zone="${z.id}" data-tipzone="${z.id}" id="leg-${z.id}"><span class="leg-n">0${z.id}</span><span class="leg-m">${z.motto}</span></button>`).join('<span class="leg-arrow" aria-hidden="true">›</span>')}
      </div>
    </section>
    <aside class="side">
      <div class="board" aria-label="Arrivals board">
        <div class="board-head"><span>ARRIVALS</span><span id="board-clock"></span></div>
        <div class="board-cols"><span>ZONE</span><span>RULES</span><span>STATUS</span></div>
        ${ZONES.slice(0, 5).map(z => `<div class="board-row"><span class="b-dest">${ic(z.icon)} ${z.name.toUpperCase()}</span><span class="b-count flap" id="bc-${z.id}"></span><span class="b-status flap" id="bs-${z.id}"></span></div>`).join("")}
        <div class="board-sep"></div>
        ${CC.map(c => `<div class="board-row"><span class="b-dest">${ic("plane")} 3C → ${COUNTRIES[c].city.toUpperCase()}</span><span class="b-count flap" id="bfc-${c}"></span><span class="b-status flap" id="bf-${c}"></span></div>`).join("")}
      </div>
      <div class="panel stats-panel">
        <h3 id="stats-title"></h3>
        <div id="stats-bars"></div>
        <p class="small muted">Simulated game rules: numbers show the effect of your decisions, not scientific measurements.</p>
      </div>
    </aside>
  </main>`;
  window._sky = null;
  updateGame();
  clearInterval(window._clockT);
  const tick = () => { const el = $("#board-clock"); if (el) el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); };
  tick(); window._clockT = setInterval(tick, 20000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMapText);
  requestAnimationFrame(centreMapOnCurrent);
}

// ── Airport map (viewBox 1200 × 700). Every text sits on its own board and is auto-fitted.
const ZX = { 1: 115, 2: 315, 3: 515, 4: 715, 5: 915 }, ZW = 170, ZTOP = 250, ZH = 190;
function buildingZone(z) {
  const x = ZX[z.id], w = ZW, y = ZTOP, h = ZH, cx = x + w / 2, tower = z.id === 4;
  const glowTop = tower ? 58 : 204;
  const roof = `M${x} ${y + 14} Q${x} ${y} ${x + 14} ${y} H${x + w - 14} Q${x + w} ${y} ${x + w} ${y + 14} V${y + 26} H${x} Z`;
  let strip;
  if (z.id === 2) strip = `<g class="belt"><rect x="${x + 14}" y="${y + 160}" width="${w - 28}" height="16" rx="8" fill="#55607d"/>
      <path d="M${x + 20} ${y + 168} H${x + w - 20}" stroke="#9aa3bd" stroke-width="2" stroke-dasharray="6 6" class="belt-dash"/>
      <g><animateTransform attributeName="transform" type="translate" from="0 0" to="${w - 70} 0" dur="5s" repeatCount="indefinite"/>
        <rect x="${x + 18}" y="${y + 154}" width="18" height="11" rx="3" fill="#f28b82"/><rect x="${x + 42}" y="${y + 155}" width="14" height="10" rx="3" fill="#9fe3c1"/></g></g>`;
  else if (z.id === 5) strip = [0, 1, 2].map(i => `<g><rect x="${x + 14 + i * 49}" y="${y + 156}" width="42" height="24" rx="4" class="win"/><path d="M${x + 14 + i * 49} ${y + 156} h42 l-5 8 h-32z" fill="${["#f28b82", "#f5c542", "#9fe3c1"][i]}"/></g>`).join("");
  else if (z.id === 3) strip = `<rect x="${x + 14}" y="${y + 156}" width="${w - 70}" height="24" rx="4" class="win"/><rect x="${x + w - 50}" y="${y + 152}" width="36" height="28" rx="4" class="door"/>`;
  else strip = [0, 1, 2, 3].map(i => `<rect x="${x + 14 + i * 36.5}" y="${y + 156}" width="30" height="24" rx="4" class="win"/>`).join("");
  const towerParts = tower ? `
      <rect class="bld" x="${cx - 20}" y="148" width="40" height="66"/>
      <path d="M${cx - 20} 160 H${cx + 20} M${cx - 20} 176 H${cx + 20} M${cx - 20} 192 H${cx + 20}" stroke="#d8d2ea" stroke-width="2"/>
      <path class="bld" d="M${cx - 62} 104 L${cx + 62} 104 L${cx + 52} 150 L${cx - 52} 150 Z"/>
      <path d="M${cx - 54} 112 L${cx + 54} 112 L${cx + 48} 138 L${cx - 48} 138 Z" class="win"/>
      <path class="roof" d="M${cx - 70} 104 Q${cx} 84 ${cx + 70} 104 Z"/>
      <line x1="${cx}" y1="90" x2="${cx}" y2="70" stroke="#1f2a4d" stroke-width="3"/>
      <g class="radar-dish"><ellipse cx="${cx}" cy="68" rx="16" ry="6" fill="#fff" stroke="#1f2a4d" stroke-width="2.5"/><path d="M${cx} 68 L${cx + 14} 62" stroke="#e8607a" stroke-width="3" class="radar-sweep"/></g>
      <circle cx="${cx + 66}" cy="98" r="4" class="beacon"/>` : "";
  return `<g class="zone ${tower ? "tower" : ""}" id="zone-${z.id}" data-action="zone" data-zone="${z.id}" data-tipzone="${z.id}" tabindex="0" role="button" aria-label="${z.name}: ${z.question}">
    <rect class="glow" x="${x - 8}" y="${glowTop}" width="${w + 16}" height="${y + h + 8 - glowTop}" rx="20"/>
    ${towerParts}
    <rect class="sign-board" x="${x + 10}" y="212" width="${w - 20}" height="32" rx="9"/>
    <text class="sign-text fit" id="sign-${z.id}" x="${cx}" y="233.5" text-anchor="middle" data-maxw="${w - 36}" data-fs="15"></text>
    <rect class="bld" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>
    <path class="roof" d="${roof}"/>
    <g class="bunting">${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${x + 10 + i * (w - 20) / 7} ${y + 27} l${(w - 20) / 14} 11 l${(w - 20) / 14} -11Z" fill="${["#f28b82", "#f5c542", "#9fe3c1", "#7cc6fe", "#b8a9e8", "#f28b82", "#f5c542"][i]}"/>`).join("")}</g>
    <circle class="emblem" cx="${cx}" cy="${y + 74}" r="30"/>
    ${icSVG(z.icon, cx - 19, y + 55, 38, "zicon")}
    <text class="zlabel fit" id="zlabel-${z.id}" x="${cx}" y="${y + 126}" text-anchor="middle" data-maxw="${w - 26}" data-fs="16">${z.name}</text>
    <text class="zprog" id="zprog-${z.id}" x="${cx}" y="${y + 145}" text-anchor="middle"></text>
    ${strip}
    <g class="znum"><circle cx="${x + 6}" cy="${y + 6}" r="14"/><text x="${x + 6}" y="${y + 10.5}" text-anchor="middle">${z.id}</text></g>
    <g class="zbadge"><circle cx="${x + w - 6}" cy="${y + 6}" r="15"/><g id="zbadge-${z.id}" data-x="${x + w - 17}" data-y="${y - 5}"></g></g>
  </g>`;
}
function tree(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="18" fill="#8a6a4a"/><circle cx="0" cy="-14" r="15" fill="#6fcf97"/><circle cx="-8" cy="-6" r="10" fill="#5bbf86"/><circle cx="9" cy="-7" r="10" fill="#7ed9a4"/></g>`; }
function skylineSVG(c) {
  const base = '<g fill="#c3cbe6">' + [[150, 70], [230, 95], [300, 60], [380, 110], [460, 80], [560, 120], [640, 75], [740, 100], [830, 65], [900, 105], [990, 85], [1060, 70]].map(([x, h], i) => `<rect x="${x}" y="${300 - h}" width="${40 + (i % 3) * 14}" height="${h}" rx="2"/>`).join("") + "</g>";
  const landmark = {
    JP: `<g transform="translate(62 300)"><path d="M-26 0 L-4 -150 L4 -150 L26 0 Z" fill="#e8607a"/><path d="M-20 -30 H20 M-15 -65 H15 M-10 -100 H10" stroke="#fff" stroke-width="4"/><rect x="-14" y="-96" width="28" height="10" fill="#fff"/><line x1="0" y1="-150" x2="0" y2="-178" stroke="#e8607a" stroke-width="3"/></g>`,
    DE: `<g transform="translate(62 300)"><rect x="-5" y="-150" width="10" height="150" fill="#9aa6c8"/><circle cx="0" cy="-118" r="17" fill="#aab5d6" stroke="#8a96ba" stroke-width="2"/><rect x="-2" y="-188" width="4" height="40" fill="#e8607a"/><rect x="-18" y="-6" width="36" height="6" fill="#9aa6c8"/></g>`,
    BR: `<g transform="translate(62 300)" fill="#9aa6c8"><rect x="-22" y="-120" width="44" height="120"/><rect x="-15" y="-150" width="30" height="30"/><rect x="-8" y="-166" width="16" height="16"/><line x1="0" y1="-166" x2="0" y2="-192" stroke="#e8607a" stroke-width="3"/><rect x="26" y="-80" width="18" height="80"/><rect x="-44" y="-60" width="18" height="60"/></g>`
  }[c];
  return base + landmark + landmark.replace("translate(62 300)", "translate(1150 300) scale(.7)");
}
function mapSVG() {
  const lights = n => Array.from({ length: n }, (_, i) => i);
  return `<svg class="map" id="map" viewBox="0 0 1200 700" role="img" aria-label="Airport map">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccbfb"/><stop offset="1" stop-color="#e6f4ff"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff"/><stop offset="1" stop-color="#a9cdf2"/></linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="16"/></filter>
    </defs>
    <rect width="1200" height="300" fill="url(#sky)"/>
    <g class="drift slow">${cloud(150, 92, 1)}${cloud(480, 70, .8)}${cloud(1050, 110, 1.05)}</g>
    <g id="skyline"></g>
    <g><animateMotion dur="24s" repeatCount="indefinite" path="M-160 44 C 300 30, 800 24, 1360 18"/><g transform="rotate(-3) scale(.62)">${planeSVG("#fff", "#7a68d6")}</g></g>
    <rect y="300" width="1200" height="400" fill="#c9ecd6"/>
    ${tree(40, 330)}${tree(78, 352, .8)}${tree(1122, 334)}${tree(1162, 356, .85)}${tree(36, 420, .9)}${tree(1158, 424, .9)}
    <path d="M0 440 H1200 V560 H0Z" fill="#e3e1ee"/>
    <path d="M0 448 H1200" stroke="#cfcbe0" stroke-width="2"/>
    <path d="M0 545 H1040 Q1080 545 1080 575 V598" stroke="#f5c542" stroke-width="3" fill="none" stroke-dasharray="14 10"/>
    <rect x="95" y="300" width="1010" height="140" rx="10" fill="url(#glass)" stroke="#1f2a4d" stroke-width="3"/>
    <path d="${Array.from({ length: 26 }, (_, i) => `M${115 + i * 38} 304 V436`).join(" ")}" stroke="#ffffff" stroke-width="2" opacity=".55"/>
    <g id="fog" pointer-events="none">
      <g class="fogdrift" filter="url(#blur)">
        <ellipse cx="160" cy="330" rx="220" ry="90" fill="#f4f6fb"/><ellipse cx="520" cy="290" rx="260" ry="110" fill="#f4f6fb"/>
        <ellipse cx="860" cy="260" rx="240" ry="120" fill="#f4f6fb"/><ellipse cx="1080" cy="380" rx="180" ry="90" fill="#f4f6fb"/>
        <ellipse cx="360" cy="520" rx="300" ry="70" fill="#f4f6fb"/><ellipse cx="860" cy="520" rx="300" ry="70" fill="#f4f6fb"/>
      </g>
    </g>
    ${[1, 3, 5].map(id => { const cx = ZX[id] + ZW / 2; return `<rect x="${cx + 18}" y="440" width="16" height="40" rx="3" fill="#d6d2e6" stroke="#1f2a4d" stroke-width="2"/><g transform="translate(${cx - 6} 500) scale(.72)">${planeSVG("#fff", ["", "#5b7bd5", "", "#25a96b", "", "#e8607a"][id])}</g>`; }).join("")}
    <g class="cart"><animateMotion dur="16s" repeatCount="indefinite" path="M300 470 H1010 H300"/>
      <rect x="-14" y="-9" width="22" height="14" rx="3" fill="#f5c542" stroke="#1f2a4d" stroke-width="1.5"/>${[0, 1, 2].map(i => `<rect x="${-42 - i * 26}" y="-7" width="22" height="12" rx="2" fill="${["#f28b82", "#7cc6fe", "#9fe3c1"][i]}" stroke="#1f2a4d" stroke-width="1.5"/>`).join("")}</g>
    <g transform="translate(800 505)"><rect x="-38" y="-14" width="52" height="24" rx="4" fill="#fff" stroke="#1f2a4d" stroke-width="2"/><rect x="14" y="-8" width="20" height="18" rx="3" fill="#e8607a" stroke="#1f2a4d" stroke-width="2"/><circle cx="-26" cy="12" r="5" fill="#1f2a4d"/><circle cx="22" cy="12" r="5" fill="#1f2a4d"/><text x="-12" y="3" font-size="9" text-anchor="middle" fill="#1f2a4d" font-weight="800">FUEL</text></g>
    ${ZONES.slice(0, 5).map(buildingZone).join("")}
    <g class="zone runway" id="zone-6" data-action="zone" data-zone="6" data-tipzone="6" tabindex="0" role="button" aria-label="Runway: Are we ready to land?">
      <rect class="glow" x="32" y="556" width="1136" height="134" rx="20"/>
      <rect class="sign-board" x="72" y="563" width="196" height="30" rx="8"/>
      <text class="sign-text fit" id="sign-6" x="172" y="583.5" text-anchor="middle" data-maxw="166" data-fs="15"></text>
      <g class="znum"><circle cx="56" cy="578" r="13"/><text x="56" y="582.5" text-anchor="middle">6</text></g>
      <g class="zbadge"><circle cx="288" cy="578" r="15"/><g id="zbadge-6" data-x="277" data-y="567"></g></g>
      <rect class="bld runway-strip" x="40" y="600" width="1120" height="82" rx="10"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="54" y="${610 + i * 11}" width="30" height="6" fill="#fff"/>`).join("")}
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="1116" y="${610 + i * 11}" width="30" height="6" fill="#fff"/>`).join("")}
      <path d="M110 641 H1090" stroke="#fff" stroke-width="5" stroke-dasharray="38 26"/>
      ${lights(19).map(i => `<circle cx="${70 + i * 59}" cy="605" r="3" class="rl" style="animation-delay:${(i * 0.08).toFixed(2)}s"/><circle cx="${70 + i * 59}" cy="677" r="3" class="rl" style="animation-delay:${(i * 0.08).toFixed(2)}s"/>`).join("")}
      <g class="runway-plane"><animateMotion dur="10s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.75;1" calcMode="linear" path="M1330 470 L1120 640 L220 640"/>${planeSVG("#fff", "#5b7bd5")}</g>
    </g>
    <g transform="translate(1160 572)"><line x1="0" y1="20" x2="0" y2="-14" stroke="#1f2a4d" stroke-width="2.5"/><path class="windsock" d="M0 -14 L22 -11 L22 -3 L0 -2 Z" fill="#f28b82" stroke="#1f2a4d" stroke-width="1.5"/></g>
  </svg>`;
}

function fitMapText() {
  document.querySelectorAll("#map text.fit").forEach(el => {
    const max = +el.dataset.maxw, fs = +el.dataset.fs;
    el.style.fontSize = fs + "px";
    let size = fs, w = 0;
    for (let i = 0; i < 6; i++) {
      try { w = el.getComputedTextLength(); } catch (e) { return; }
      if (w <= max) break;
      size = size * (max / w) * 0.98; el.style.fontSize = size.toFixed(2) + "px";
    }
  });
}

// ── Zone tooltip: hover or focus a zone (or a legend chip) to see its guiding question
function zoneTipHTML(z) {
  const un = zoneUnlocked(z.id), comp = z.id < 6 ? zoneComplete(z.id) : !!(S.final && S.final.done);
  const status = comp ? ic("check") + " Cleared · click to revisit" : !un ? ic("lock") + " Locked" : ic("play") + " Click to enter";
  return `<span class="tip-n">0${z.id} · ${esc(z.name)} · ${z.motto}</span><span class="tip-q">“${esc(z.question)}”</span><span class="tip-t">${ic("theory")} ${esc(z.theory)}</span><span class="tip-s ${comp ? "ok" : !un ? "off" : "go"}">${status}</span>`;
}
let tipZone = null, lastPointer = "mouse";
function showZoneTip(anchor, touch = false) {
  const tip = $("#zone-tip"), wrap = $("#map-wrap"); if (!tip || !wrap) return;
  const z = zoneById(anchor.dataset.tipzone); if (!z) return;
  tipZone = z.id;
  tip.innerHTML = zoneTipHTML(z) + (touch ? `<button class="tip-go" data-action="zone" data-zone="${z.id}">${zoneUnlocked(z.id) ? "Enter zone" : "Why locked?"} ${ic("arrowRight")}</button>` : "");
  tip.classList.toggle("touch", touch); tip.hidden = false;
  const target = anchor.querySelector?.(".sign-board") || anchor;
  const a = target.getBoundingClientRect(), w = wrap.getBoundingClientRect();
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  let left = a.left - w.left + a.width / 2 - tw / 2;
  left = Math.max(8, Math.min(left, w.width - tw - 8));
  let top = a.top - w.top - th - 10, below = false;
  if (top < 4) { top = a.bottom - w.top + 10; below = true; }
  tip.style.left = left + "px"; tip.style.top = top + "px";
  tip.classList.toggle("below", below);
  tip.style.setProperty("--arrow", (a.left - w.left + a.width / 2 - left) + "px");
}
function hideZoneTip() { const t = $("#zone-tip"); if (t) t.hidden = true; tipZone = null; }
document.addEventListener("pointerover", e => { if (e.pointerType !== "mouse") return; const a = e.target.closest?.("[data-tipzone]"); if (a) showZoneTip(a); });
document.addEventListener("pointerout", e => { if (e.pointerType !== "mouse") return; const a = e.target.closest?.("[data-tipzone]"); if (a && !a.contains(e.relatedTarget)) hideZoneTip(); });
document.addEventListener("focusin", e => { if (lastPointer !== "mouse") return; const a = e.target.closest?.("[data-tipzone]"); if (a) showZoneTip(a); });
// Touch: first tap shows the question (with an Enter button), second tap on the same zone opens it, tapping elsewhere closes it.
document.addEventListener("pointerdown", e => {
  lastPointer = e.pointerType || "mouse";
  if (lastPointer !== "mouse" && !e.target.closest?.("#zone-tip, [data-tipzone]")) hideZoneTip();
}, true);
document.addEventListener("click", e => {
  if (lastPointer === "mouse") return;
  const a = e.target.closest?.("[data-tipzone]"); if (!a) return;
  if (tipZone !== Number(a.dataset.tipzone)) { e.stopPropagation(); e.preventDefault(); showZoneTip(a, true); Snd.play("click"); }
  else hideZoneTip();
}, true);
document.addEventListener("focusout", e => { if (e.target.closest?.("[data-tipzone]")) hideZoneTip(); });

function updateGame() {
  if (!$(".hud")) return;
  const c = S.country, st = stats(c), cz = currentZone();
  CC.forEach(k => {
    const t = $("#ctab-" + k); t.classList.toggle("active", k === c); t.setAttribute("aria-pressed", k === c);
    $("#cready-" + k).textContent = readiness(stats(k)) + "%";
  });
  $("#hud-lv").textContent = level(); $("#hud-xp").textContent = S.xp; $("#hud-budget").textContent = S.budget; $("#hud-stamps").textContent = totalDone();
  $("#hud-xpbar").style.width = ((S.xp % 250) / 250 * 100).toFixed(1) + "%";
  $(".lvl").title = `Level ${level()} · ${S.xp % 250}/250 XP to level ${level() + 1}`;
  const sb = $("#btn-sound"), mb = $("#btn-music");
  sb.querySelector(".ico").innerHTML = S.sound ? ICONS.soundOn : ICONS.soundOff; sb.querySelector(".lbl").textContent = S.sound ? "Sound" : "Muted";
  sb.classList.toggle("on", S.sound); sb.setAttribute("aria-pressed", S.sound);
  mb.querySelector(".ico").innerHTML = S.music ? ICONS.musicOn : ICONS.musicOff; mb.querySelector(".lbl").textContent = S.music ? "Music" : "Music off";
  mb.classList.toggle("on", S.music); mb.setAttribute("aria-pressed", S.music);
  if (window._sky !== c) { $("#skyline").innerHTML = skylineSVG(c); window._sky = c; }

  ZONES.forEach(z => {
    const el = $("#zone-" + z.id); if (!el) return;
    const unlocked = zoneUnlocked(z.id);
    const complete = z.id < 6 ? zoneComplete(z.id) : !!(S.final && S.final.done);
    el.classList.toggle("locked", !unlocked); el.classList.toggle("done", complete); el.classList.toggle("current", unlocked && !complete && z.id === cz);
    el.classList.toggle("open", unlocked && !complete);
    $("#sign-" + z.id).textContent = complete ? z.name : z.signs[c];
    { const b = $("#zbadge-" + z.id), k = complete ? "check" : !unlocked ? "lock" : "warn"; if (b.dataset.k !== k) { b.innerHTML = icSVG(k, +b.dataset.x, +b.dataset.y, 22, "zb-" + k); b.dataset.k = k; } }
    const p = $("#zprog-" + z.id); if (p) p.textContent = zoneDoneCount(z.id) + "/5 cleared";
    const leg = $("#leg-" + z.id); leg.classList.toggle("done", complete); leg.classList.toggle("current", z.id === cz); leg.classList.toggle("locked", !unlocked);
  });
  fitMapText();
  $("#fog").style.opacity = Math.max(0, 0.62 - (st.insight / 100) * 0.9).toFixed(2);
  const prog = totalDone() / 25;
  $("#map").style.filter = `saturate(${(0.55 + prog * 0.65).toFixed(2)})`;
  $("#map-hint").innerHTML = cz === 6 ? ic("landing") + " All local rules found! Click the <b>Runway</b> for the final landing." :
    cz ? `${COUNTRIES[c].flag} Viewing <b>${COUNTRIES[c].city}</b>. Next stop: <b>${zoneById(cz).name}</b>. Hover or tap a zone to see its question.` :
      ic("party") + " Flight 3C has completed its journey. Replay missions to improve your landing.";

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
  $("#stats-bars").innerHTML = STATS.map(s => `<div class="stat"><div class="stat-top"><span>${ic(s.icon)} ${s.label}</span><b>${st[s.key]}</b></div><div class="bar"><i style="width:${st[s.key]}%" class="${st[s.key] < 35 ? "low" : st[s.key] < 60 ? "mid" : "high"}"></i></div></div>`).join("");
}

// ───────────────────────────── Zone panel
function openZone(zid) {
  const z = zoneById(zid);
  if (!zoneUnlocked(zid)) {
    Snd.play("bad");
    toast(zid === 6 ? ic("lock") + " The runway opens when all 25 local rules are discovered." : `${ic("lock")} Locked. Clear the <b>${zoneById(zid - 1).name}</b> first. (Or turn on demo mode in the menu.)`);
    return;
  }
  Snd.play("click");
  if (zid === 6) return openFinal();
  const chars = zoneChars(zid);
  openModal(`
    ${brandHead(`${ic(z.icon)} ${z.name}`, "", `ZONE 0${z.id} · ${z.motto.toUpperCase()}`)}
    <p class="zone-question">“${z.question}”</p>
    <p class="mission-line"><b>Mission:</b> ${z.mission} <span class="theory-tag">${ic("theory")} ${z.theory}</span></p>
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
  return `<div class="compare"><h4>${ic("radar")} Compare airspaces: your Five Forces assessments</h4><div class="compare-row">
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
  return `<div class="modal-head brand-head"><div class="steps">${steps.map((s, i) => `<span class="${M.step === s ? "on" : steps.indexOf(M.step) > i ? "past" : ""}">${labels[i]}</span>`).join("")}</div>
      <button class="x tile-x" data-action="close" aria-label="Close">${ICONS.close}</button></div>
    <div class="char-head">
      <div class="char-portrait">${avatar(ch, mood, 112)}</div>
      <div class="char-meta">
        <h2>${ch.name} <span class="flag">${c.flag}</span></h2>
        <p class="role">${ch.role} · ${c.city} · <span class="type">${ch.type}</span></p>
        <p class="small"><b>Personality:</b> ${ch.personality}<br><b>Expects:</b> ${ch.expects}</p>
        ${ch.counter ? `<span class="counter-tag">${ic("puzzle")} ${ch.counter}</span>` : ""}
      </div>
      <div class="zone-chip">${ic(z.icon)} ${z.name}<br><small>${z.theory}</small></div>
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
        <div class="incident"><b>${ic("warn")} What happened:</b> ${esc(ch.reaction)}</div>
        <p class="prompt">${esc(d.prompt)}</p>
        ${(S.perks[ch.country] || {}).hint ? `<p class="advisor-note">${ic("advisor")} <b>Local advisor:</b> the option marked “advisor pick” is what a local would ask.</p>` : ""}
        <div class="options">${M.optOrder.map(i => `<button class="opt ${(S.perks[ch.country] || {}).hint && d.options[i].best ? "hinted" : ""}" data-action="say" data-i="${i}">${ic("chat")} ${esc(d.options[i].text)}${(S.perks[ch.country] || {}).hint && d.options[i].best ? `<span class="hint-tag">${ic("advisor")} advisor pick</span>` : ""}</button>`).join("")}</div>`;
    } else {
      const o = d.options[M.choice]; mood = o.mood;
      body = `<div class="bubble you">You: ${esc(o.text)}</div>
        <div class="bubble">${esc(o.reply)}</div>
        ${o.best ? `<div class="rule-reveal">${ic("search")} <b>Local rule discovered:</b> ${esc(ch.rule)}</div>`
          : `<div class="rule-hidden">${ic("fog")} ${o.push ? "Pushing Nordly's home way of working didn't reveal the local rule." : "Copying what you think locals want isn't the same as understanding them."} The mission may still reveal it.</div>`}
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
  if (zoneById(ch.zone).mechanic === "customs") return { bins: [ic("shield") + " Keep: core value", ic("wrench") + " Adapt: local practice", ic("bulb") + " Explain to locals"], key: it => ({ keep: 0, adapt: 1, explain: 2 }[it.ans]) };
  return { bins: [ic("globe") + " " + ch.task.bins[0], ic("handshake") + " " + ch.task.bins[1]], key: it => it.bin };
}
function taskSort() {
  const ch = M.ch, { bins, key } = sortBins(), customs = zoneById(ch.zone).mechanic === "customs";
  const items = ch.task.items;
  const itemBtn = i => {
    const it = items[i], placed = M.place[i];
    let cls = "item"; let fb = "";
    if (M.checked) { const ok = placed === key(it); cls += ok ? " ok" : " wrong"; fb = `<small>${ok ? ic("tick") : ic("cross") + " Should be: " + bins[key(it)].replace(/<svg[\s\S]*?<\/svg>\s*/, "")}${it.tag ? " · " + esc(it.tag) : ""}${it.why ? " · " + esc(it.why) : ""}</small>`; }
    if (M.sel === i) cls += " sel";
    return `<button class="${cls}" draggable="${!M.checked}" data-action="item" data-i="${i}" ${M.checked ? "disabled" : ""}>${customs ? ic("suitcase") + " " : ic("tag") + " "}${esc(it.t)}${fb}</button>`;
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
  if (idPenalty) toast(ic("compass") + " You adapted a core value. Nordly's identity suffers.", "warn");
  renderMission();
}

// ── Mechanic 3: stamping documents (legal)
const STAMPS = [{ k: "allowed", label: "ALLOWED", cls: "g" }, { k: "adapt", label: "NEEDS ADAPTING", cls: "a" }, { k: "no", label: "NOT ALLOWED", cls: "r" }];
function taskStamp() {
  const items = M.ch.task.items;
  if (M.si >= items.length) {
    return `<p class="instr">All documents stamped.</p><div class="doc-summary">${items.map((it, i) => { const ok = M.sans[i] === it.ans; return `<div class="doc-line ${ok ? "ok" : "wrong"}">${ok ? ic("tick") : ic("cross")} ${esc(it.t)} <small>${esc(it.why)}</small></div>`; }).join("")}</div>
      <p class="small muted">${ic("scales")} Legal examples are simplified for the game. Real decisions need local legal advice.</p>
      <div class="actions"><button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button></div>`;
  }
  const it = items[M.si], ans = M.sans[M.si], st = STAMPS.find(s => s.k === ans);
  return `<p class="instr"><b>Visa desk:</b> stamp each Nordly practice for <b>${COUNTRIES[M.ch.country].city}</b>. Document ${M.si + 1} of ${items.length}.</p>
    <div class="document ${M.stamped ? "stamped" : ""}">
      <div class="doc-head">${ic("doc")} PRACTICE REVIEW · ${COUNTRIES[M.ch.country].flag} ${COUNTRIES[M.ch.country].name.toUpperCase()}</div>
      <p class="doc-text">${esc(it.t)}</p>
      ${M.stamped ? `<div class="doc-stamp ${st.cls}">${st.label}</div>` : ""}
    </div>
    ${M.stamped ? `<div class="feedback ${ans === it.ans ? "ok" : "wrong"}">${ans === it.ans ? ic("tick") + " Correct." : ic("cross") + " Not quite. The answer is: " + STAMPS.find(s => s.k === it.ans).label + "."} ${esc(it.why)}</div>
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
        ${M.locked ? `<div class="feedback ${M.level === t.level ? "ok" : "wrong"}">${M.level === t.level ? ic("tick") + " Correct assessment." : `${ic("cross")} The tower reads <b>${LEVELS[t.level]}</b>.`} ${esc(t.levelWhy)}</div>`
      : `<button class="btn primary" data-action="lockRadar">Lock in assessment</button>`}
      </div></div>`;
  if (M.locked) {
    html += `<p class="prompt">How should Nordly respond to this force?</p><div class="options">${M.respOrder.map(i => {
      const r = t.responses[i]; let cls = "opt";
      if (M.resp !== null) cls += r.best ? " ok" : i === M.resp ? " wrong" : " dim";
      return `<button class="${cls}" data-action="radarResp" data-i="${i}" ${M.resp !== null ? "disabled" : ""}>${ic("plane")} ${esc(r.t)}${M.resp !== null ? `<small>${esc(r.why)}</small>` : ""}</button>`;
    }).join("")}</div>`;
    if (M.resp !== null) html += `<div class="actions"><button class="btn primary" data-action="finishTask">See the Captain's Lesson →</button></div>`;
  }
  return html;
}

// ── Mechanic 5: opportunity basket within budget
function taskOpp() {
  const t = M.ch.task, spent = M.picks.reduce((s, i) => s + t.ideas[i].cost, 0);
  return `<p class="instr"><b>Duty-free opportunity scanner:</b> pick the ideas worth investing in. You have <b>${t.budget} coins</b>. A real opportunity meets a <b>local need</b>, <b>fits local rules</b> and is something Nordly <b>can deliver</b>.</p>
    <div class="budget-meter">Budget: ${ic("coin").repeat(t.budget - spent)}${ic("coinEmpty").repeat(spent)} <b>${t.budget - spent}</b> left</div>
    <div class="ideas">${M.ideaOrder.map(i => {
      const idea = t.ideas[i], on = M.picks.includes(i), good = idea.need && idea.rules && idea.can;
      const canAfford = on || spent + idea.cost <= t.budget;
      let cls = "idea" + (on ? " on" : "");
      if (M.checked) cls += good ? " good" : on ? " bad" : "";
      return `<button class="${cls}" data-action="pick" data-i="${i}" ${M.checked || !canAfford ? "disabled" : ""}>
        <span class="cost">${ic("coin").repeat(idea.cost)}</span><b>${esc(idea.t)}</b><small>${ic("bulb")} ${esc(idea.clue)}</small>
        ${M.checked ? `<span class="checks"><i class="${idea.need ? "y" : "n"}">${idea.need ? ic("tick") : ic("cross")} Local need</i><i class="${idea.rules ? "y" : "n"}">${idea.rules ? ic("tick") : ic("cross")} Fits rules</i><i class="${idea.can ? "y" : "n"}">${idea.can ? ic("tick") : ic("cross")} Doable</i></span>` : ""}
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
  if (first) { S.budget += 10; S.ledger.push({ t: `Cleared ${ch.name} (${COUNTRIES[ch.country].city})`, v: 10 }); }
  S.sinceEvent++;
  const before = level();
  save();
  M.step = "lesson"; renderMission();
  Snd.play("stamp"); if (q === 1) setTimeout(() => Snd.play("win"), 350);
  if (level() > before) toast(`${ic("star")} Level up! You are now level ${level()}.`, "good");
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
      <h3>${ic("pilot")} Captain's Lesson</h3>
      <p><b>What went wrong:</b> ${esc(ch.reaction)}</p>
      <p><b>The local rule:</b> ${esc(ch.rule)}</p>
      <p><b>Theory:</b> ${z.theory}. ${esc(ch.why)}</p>
      <p><b>In a real company:</b> ${esc(ch.real)}</p>
      <p class="small"><b>Your approach:</b> ${o.best ? ic("ear") + " You asked a curious question. That's how local rules are discovered." : o.push ? ic("megaphone") + " You pushed Nordly's home way. Locals resisted." : ic("mirror") + " You tried to copy locals without understanding them. Nordly lost a bit of itself."}</p>
      <div class="fx-list">${fxList(M.kept ? M.fx : {})}</div>
      <p class="small">+${M.xpGained} XP${M.firstTime ? " · +10k budget from new local business" : ""}</p>
      <div class="actions">
        ${q < 1 ? `<button class="btn" data-action="mission" data-id="${ch.id}">${ic("replay")} Replay to improve</button>` : ""}
        <button class="btn primary" data-action="lessonDone">Back to the airport ${ic("plane")}</button>
      </div>
    </div></div>`;
}

function checkUnlocks() {
  [2, 3, 4, 5, 6].forEach(z => {
    if (zoneUnlocked(z) && !S.unlockedZones.includes(z)) {
      S.unlockedZones.push(z); save();
      if (!S.demo) setTimeout(() => { Snd.play("chime"); toast(`${ic("unlock")} <b>${zoneById(z).name}</b> is now open!`, "good"); }, 900);
    }
  });
}
function unlock(id) {
  if (S.ach[id]) return; S.ach[id] = Date.now(); save();
  const a = ACHIEVEMENTS.find(x => x.id === id);
  setTimeout(() => { toast(`${ic("medal")} Achievement: <b>${ic(a.icon)} ${a.name}</b>`, "good"); Snd.play("good"); }, 600);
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
    <div class="modal-head brand-head storm-head"><div class="bh-title"><span class="bh-kicker">${ic("storm")} TURBULENCE</span><h2>${esc(ev.title)}</h2></div></div>
    <p class="event-where">${COUNTRIES[c].flag} ${COUNTRIES[c].city} · Severity: <b>${severe ? "HIGH (your " + statLabel(ev.stat).toLowerCase() + " is low, so bad outcomes hit twice as hard)" : "Normal"}</b> · Budget: <b>${S.budget}k</b></p>
    <p class="event-text">${esc(text)}</p>
    ${result ? `<div class="feedback">${fxList(result)}</div><div class="actions"><button class="btn primary" data-action="close">Continue ${ic("plane")}</button></div>`
      : `<div class="options">${ev.options.map((o, i) => `<button class="opt" data-action="eventChoice" data-i="${i}" ${o.cost > S.budget && !(S.perks[c] || {}).reserve ? "disabled" : ""}>${esc(o.t)} <span class="cost-tag">${o.cost ? ((S.perks[c] || {}).reserve ? ic("reserve") + " reserve" : ic("coin") + " " + o.cost + "k") : "free"}</span></button>`).join("")}</div>`}
  </div>`, "event-modal");
  if (!result) Snd.play("bad");
}
function eventChoice(i) {
  const { event: ev, c } = M, o = ev.options[i], severe = stats(c)[ev.stat] < 40;
  const shield = S.perks[c] && S.perks[c].legalShield; if (shield) S.perks[c].legalShield = 0;
  const fx = {}; for (const [k, v] of Object.entries(o.fx)) fx[k] = v < 0 && severe && !shield ? v * 2 : v;
  let cost = o.cost; const pk = S.perks[c] || {};
  if (cost && pk.reserve) { pk.reserve = 0; cost = 0; toast(`${ic("reserve")} Crisis reserve paid this response.`, "good"); }
  if (cost) S.ledger.push({ t: `Turbulence: ${ev.title} (${COUNTRIES[c].city})`, v: -cost });
  S.budget -= cost; S.events.push({ id: ev.id, country: c, fx }); S.eventCount++; S.sinceEvent = 0; S.lastEvent = ev.id;
  save(); checkAchievements(); updateGame();
  Snd.play(Object.values(fx).reduce((a, b) => a + b, 0) >= 0 ? "good" : "bad");
  showEvent(ev, c, fx);
}

// ───────────────────────────── Final mission (Runway)
function openFinal() {
  M = { final: true, idx: 0, ap: FINAL_AP, fx: { JP: {}, DE: {}, BR: {} }, choices: [] };
  if (S.final && S.final.done) {
    openModal(`${brandHead("Runway", "", "ZONE 06 · LAND IT")}
      <p>Flight 3C has already landed. You can view the result, or fly the final approach again to improve your landing.</p>
      <div class="actions"><button class="btn" data-action="landing">Watch the landing again</button><button class="btn" data-action="playbook">${ic("book")} Open Playbook</button><button class="btn primary" data-action="refly">Fly the final approach again</button></div>`);
    return;
  }
  renderFinal();
}
function renderFinal() {
  const call = FINAL_CALLS[M.idx];
  const affordable = call.options.some(o => o.ap <= M.ap);
  const where = call.country === "ALL" ? ic("globe") + " All towers" : `${COUNTRIES[call.country].flag} ${COUNTRIES[call.country].city}`;
  openModal(`${brandHead("Final approach: Flight 3C", "", "ZONE 06 · ARE WE READY TO LAND?")}
    <div class="final-top">
      <div class="ap">Action points: <span class="ap-pips">${Array.from({ length: FINAL_AP }, (_, i) => `<i class="${i < M.ap ? "on" : ""}"></i>`).join("")}</span> <b>${M.ap}</b></div>
      <div class="final-ready">${CC.map(c => { const s = previewStats(c); return `<span>${COUNTRIES[c].flag} ${readiness(s)}% · ${ic("compass")} ${s.identity}</span>`; }).join("")}</div>
    </div>
    <p class="small muted">All three control towers are calling at once (${M.idx + 1}/${FINAL_CALLS.length}). Use everything you learned: culture, law, forces and opportunities.</p>
    <div class="tower-call"><div class="call-where">${ic("phone")} ${where}</div><h3>${esc(call.title)}</h3><p>${esc(call.text)}</p>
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
  smooth: { name: "Smooth Landing", icon: "landing", text: "Accepted locally, legally compliant, a strong market position, and still recognisably Nordly." },
  bumpy: { name: "Bumpy Landing", icon: "bumpy", text: "Nordly is operating, but culture clashes or legal risks remain." },
  lost: { name: "Lost Identity", icon: "mask", text: "Accepted locally, but Nordly copied everything and lost what made it special." },
  diverted: { name: "Diverted", icon: "divert", text: "Nordly ignored too many local rules and had to leave the market." }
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
      <div class="lane-label">${COUNTRIES[c].flag} ${COUNTRIES[c].city}<b>${ic(ENDINGS[e].icon)} ${ENDINGS[e].name}</b><small>${ENDINGS[e].text}</small></div></div>`; }).join("")}</div>
    <p class="overall">Overall result: <b>${ic(ENDINGS[ov2].icon)} ${ENDINGS[ov2].name}</b></p>
    <div class="actions center"><button class="btn primary" data-action="playbook">${ic("book")} Open the Local Landing Playbook</button><button class="btn" data-action="skills">${ic("tree")} Skill report</button><button class="btn ghost" data-action="closeLanding">Back to the airport</button></div>
    <p class="small muted">Not happy with the result? Replay missions to improve your decisions, then fly the final approach again.</p>
  </div>`;
  document.body.appendChild(ov);
  Snd.play("engine"); setTimeout(() => { Snd.play(anyLanded ? "win" : "bad"); if (CC.some(c => S.final.endings[c] === "smooth")) confetti(); }, 3600);
}

// ───────────────────────────── Landing cards collection (passport pages)
let cardFilter = { c: "ALL", z: "ALL" };
const ISO3 = { JP: "JPN", DE: "DEU", BR: "BRA" };
function mrzLines(ch) {
  const clean = s => s.toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Z ]/g, "");
  const parts = clean(ch.name).split(" "), given = parts[0], sur = parts.slice(1).join("<") || given;
  const l1 = ("P<" + ISO3[ch.country] + sur + "<<" + given).padEnd(40, "<").slice(0, 40);
  const l2 = ("LC" + String(ch.id).padStart(3, "0") + "<" + ISO3[ch.country] + "<Z" + ch.zone + "<" + clean(zoneById(ch.zone).name).replace(/ /g, "")).padEnd(40, "<").slice(0, 40);
  return [l1, l2];
}
function openCards() {
  const list = CHARACTERS.filter(ch => (cardFilter.c === "ALL" || ch.country === cardFilter.c) && (cardFilter.z === "ALL" || ch.zone === Number(cardFilter.z)));
  const choiceText = { asked: ic("ear") + " Asked locals first", pushed: ic("megaphone") + " Pushed the home way", copied: ic("mirror") + " Copied without understanding" };
  const counter = `<span class="count-badge" title="Characters cleared"><span class="ico">${ICONS.stamp}</span><b>${totalDone()}</b><small>/25 cleared</small></span>`;
  openModal(`${brandHead("Landing cards", counter, "PASSPORT CONTROL · ARCHIVE")}
    <div class="filters" role="toolbar" aria-label="Filter landing cards">
      <span class="f-label">Country</span>
      <div class="f-group">${["ALL", ...CC].map(c => `<button class="chip ${cardFilter.c === c ? "on" : ""}" data-action="filterC" data-v="${c}" aria-pressed="${cardFilter.c === c}">${c === "ALL" ? "All" : COUNTRIES[c].flag + " " + COUNTRIES[c].city}</button>`).join("")}</div>
      <span class="f-sep" aria-hidden="true"></span>
      <span class="f-label">Zone</span>
      <div class="f-group">${["ALL", 1, 2, 3, 4, 5].map(z => `<button class="chip ${String(cardFilter.z) === String(z) ? "on" : ""}" data-action="filterZ" data-v="${z}" aria-pressed="${String(cardFilter.z) === String(z)}" ${z === "ALL" ? "" : `title="${zoneById(z).name}: ${zoneById(z).question}" aria-label="${zoneById(z).name}"`}>${z === "ALL" ? "All" : zoneById(z).icon + " 0" + z}</button>`).join("")}</div>
    </div>
    <div class="cards-grid">${list.map(ch => {
      const r = S.missions[ch.id], z = zoneById(ch.zone), co = COUNTRIES[ch.country], [m1, m2] = mrzLines(ch);
      return `<article class="passport ${r ? "cleared" : "pending"}" style="--cc:${co.color}">
        <div class="pp-spine" aria-hidden="true"></div>
        <div class="pp-page">
          <header class="pp-head"><span class="pp-issuer">${co.flag} ${co.name.toUpperCase()}</span><span class="pp-type">LANDING CARD</span><span class="pp-no">LC-${String(ch.id).padStart(3, "0")}</span></header>
          <div class="pp-id">
            <div class="pp-photo">${avatar(ch, r ? "happy" : "upset", 66)}</div>
            <dl class="pp-fields">
              <div><dt>Name</dt><dd>${esc(ch.name)}</dd></div>
              <div><dt>Role</dt><dd>${esc(ch.role)}</dd></div>
              <div><dt>City</dt><dd>${co.city}</dd></div>
              <div><dt>Zone</dt><dd>${ic(z.icon)} ${z.name}</dd></div>
            </dl>
          </div>
          <div class="lc-row"><small>FRICTION</small>${esc(ch.reaction)}</div>
          <div class="lc-row"><small>LOCAL RULE</small>${r ? esc(ch.rule) : '<span class="redacted">Not discovered yet</span>'}</div>
          <div class="lc-row"><small>DECISION</small>${r ? choiceText[r.choice] + " · " + Math.round(r.q * 100) + "%" : "–"}</div>
          <div class="lc-row"><small>THEORY</small>${z.theory}</div>
          ${ch.counter ? `<div class="lc-row counter"><small>${ic("puzzle")} BREAKS THE PATTERN</small>${esc(ch.counter.replace("Breaks the pattern: ", ""))}</div>` : ""}
          <div class="lc-status">${r ? `<div class="pp-stamp" aria-label="Customs cleared"><span>CUSTOMS</span><b>CLEARED</b><span>${co.city.toUpperCase()}</span></div>` : zoneUnlocked(ch.zone) ? `<button class="btn small primary" data-action="mission" data-id="${ch.id}">Start mission →</button>` : '<span class="pp-locked">' + ic("lock") + ' Zone locked</span>'}</div>
          <div class="pp-mrz" aria-hidden="true"><span>${m1}</span><span>${m2}</span></div>
        </div>
      </article>`;
    }).join("")}</div>`, "wide cards-modal");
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
  const node = ({ sk, v }) => `<div class="skill ${v === null ? "locked" : ""}"><div class="skill-icon">${v === null ? ic("lock") : ic(sk.icon)}</div><b>${sk.name}</b>
    <div class="bar"><i style="width:${v || 0}%" class="${v === null ? "" : v < 40 ? "low" : v < 70 ? "mid" : "high"}"></i></div><small>${v === null ? "Locked" : v + "%"}</small><p>${sk.text}</p></div>`;
  openModal(`${brandHead(ic("tree") + " Skill tree & report", "", "PILOT LOGBOOK")}
    <div class="skill-tree">
      <div class="tree-row">${sv.slice(0, 5).map(node).join("")}</div>
      <div class="tree-links"><span>${ic("arrowRight")} unlocks</span><span>${ic("arrowRight")} unlocks</span></div>
      <div class="tree-row second">${node(sv[6])}${node(sv[5])}</div>
    </div>
    <div class="report"><h3>${ic("clipboard")} Management report</h3>${unlocked.length ? `<p>${ic("strength")} <b>Strongest skill:</b> ${ic(unlocked[0].sk.icon)} ${unlocked[0].sk.name} (${unlocked[0].v}%)</p>
      <p>${ic("target")} <b>Work on:</b> ${ic(unlocked[unlocked.length - 1].sk.icon)} ${unlocked[unlocked.length - 1].sk.name} (${unlocked[unlocked.length - 1].v}%). Replay missions in that zone to improve.</p>` : "<p>Complete missions to unlock skills.</p>"}
      ${S.final && S.final.done ? `<p>${ic("landing")} <b>Landing:</b> ${CC.map(c => COUNTRIES[c].flag + " " + ENDINGS[S.final.endings[c]].name).join(" · ")}</p>` : ""}
    </div>
    <h3>${ic("medal")} Achievements & badges</h3>
    <div class="ach-grid">${ACHIEVEMENTS.map(a => `<div class="ach ${S.ach[a.id] ? "on" : ""}"><span>${S.ach[a.id] ? ic(a.icon) : ic("lock")}</span><b>${a.name}</b><small>${a.text}</small></div>`).join("")}</div>`, "wide");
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
      if (ch.zone === 3 && a.stamps) ch.task.items.forEach((it, i) => { if (a.stamps[i] !== "allowed") legal.push((a.stamps[i] === "no" ? ic("stop") + " " : ic("wrench") + " ") + it.t); });
      if (ch.zone === 4 && a.level !== undefined) forces.push({ name: ch.task.force, level: a.level, resp: a.resp !== undefined ? ch.task.responses[a.resp].t : "" });
      if (ch.zone === 5 && a.picks) a.picks.forEach(i => { const d = ch.task.ideas[i]; if (d.need && d.rules && d.can) opps.push(d.t); });
    });
    forces.sort((a, b) => b.level - a.level);
    const st = stats(c), e = S.final && S.final.done ? ENDINGS[S.final.endings[c]] : null;
    const list = (arr, empty) => arr.length ? `<ul>${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted small">${empty}</p>`;
    return `<div class="pb-col"><h3>${COUNTRIES[c].flag} ${COUNTRIES[c].name} · ${COUNTRIES[c].city}</h3>
      <p class="pb-status">Readiness ${readiness(st)}% · Identity ${st.identity}${e ? ` · ${ic(e.icon)} ${e.name}` : ""}</p>
      <h4>${ic("search")} Local rules discovered (${chars.length})</h4>${rules ? `<ul>${rules}</ul>` : '<p class="muted small">Complete missions with local characters to fill this in.</p>'}
      <h4>${ic("globe")} General environment to watch</h4>${list(general, "Not mapped yet (Passport Control).")}
      <h4>${ic("handshake")} Task environment: key actors</h4>${list(task, "Not mapped yet (Passport Control).")}
      <h4>${ic("wrench")} Adapt these practices</h4>${list(adapt, "Not decided yet (Customs Hall).")}
      <h4>${ic("bulb")} Keep, but explain</h4>${list(explain, "Not decided yet (Customs Hall).")}
      <h4>${ic("scales")} Legal checks</h4>${list(legal, "Not checked yet (Visa & Legal Office).")}
      <h4>${ic("radar")} Strongest competitive force</h4>${forces.length ? `<p><b>${forces[0].name}: ${LEVELS[forces[0].level]}</b>${forces[0].resp ? "<br>Response: " + esc(forces[0].resp) : ""}</p>` : '<p class="muted small">Not scanned yet (Control Tower).</p>'}
      <h4>${ic("bag")} Best opportunities</h4>${list(opps, "Not found yet (Duty-Free Market).")}
      <h4>${ic("wallet")} Investments made</h4>${list(S.invest.filter(v => v.country === c).map(v => { const inv = INVESTMENTS.find(x => x.id === v.id); return `${inv.name} (${inv.cost}k): ${inv.theory}`; }), "No budget invested here yet.")}
    </div>`;
  };
  const keepAll = [];
  CHARACTERS.filter(ch => ch.zone === 2 && done(ch.id)).forEach(ch => { const a = S.missions[ch.id].answers; if (a && a.place) ch.task.items.forEach((it, i) => { if (a.place[i] === 0) keepAll.push(it.t); }); });
  openModal(`${brandHead(ic("book") + " Nordly's Local Landing Playbook", `<button class="btn small glass" data-action="print">${ic("printer")} Print / PDF</button>`, "MARKET-ENTRY BRIEF")}
    <p class="small">Generated from your decisions in the game: the practical checklist Nordly takes into each new market.</p>
    <div class="pb-core"><h4>${ic("shield")} Core values Nordly keeps everywhere</h4>${keepAll.length ? `<ul>${keepAll.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="muted small">Decide what to keep in the Customs Hall.</p>'}</div>
    <div class="pb-grid">${CC.map(col).join("")}</div>
    <p class="small muted">Cultural rules are general tendencies, not facts about every person. Legal points are simplified; check with local experts.</p>`, "wide playbook");
}

// ───────────────────────────── Help & settings
function openHowTo() {
  const steps = [
    ["Choose", "a glowing airport zone", "Each zone is one theory: environment, culture, law, competitive forces, opportunities. Hover or tap a zone to see its question."],
    ["Ask", "a curious question", "Meet a local character and uncover their hidden <b>local rule</b>. Curious questions beat pushing or copying."],
    ["Play", "the mini-game", "Sort factors, X-ray habits, stamp documents, read the radar or pick opportunities."],
    ["Learn", "from the Captain's Lesson", "Read why it worked (or didn't) and earn a <b>CUSTOMS CLEARED</b> stamp on the landing card."],
    ["Land", "Flight 3C", "Clear all 25 characters to open the runway, then manage the final landing with limited action points."]
  ];
  openModal(`${brandHead("How to play", "", ic("plane") + " FLIGHT BRIEFING")}
    <div class="briefing">
      <section class="role-card">
        <span class="role-kicker">YOUR ROLE</span>
        <p><b>Head of International Expansion at Nordly</b>, a Lithuanian tech company landing in three countries at the same time.</p>
        <div class="flag-badges">${CC.map(c => `<span class="flag-badge">${COUNTRIES[c].flag} ${COUNTRIES[c].city}</span>`).join("")}</div>
      </section>
      <h3 class="brief-h">Your mission loop</h3>
      <ol class="step-list">${steps.map(([v, o, t], i) => `<li class="step"><span class="step-n">0${i + 1}</span><div><b>${v}</b> ${o}<p>${t}</p></div></li>`).join("")}</ol>
      <h3 class="brief-h">Zone guide</h3>
      <div class="zone-guide">${ZONES.map(z => `<div class="zg"><span class="zg-i">${ic(z.icon)}</span><div><b>${z.name}</b><span>“${z.question}”</span></div></div>`).join("")}</div>
      <h3 class="brief-h">Core mechanics</h3>
      <div class="mech-grid">
        <div class="mech"><span class="mech-i">${ic("fog")}</span><b>Country stats & fog</b><p>Stats are tracked per country. Switch Tokyo, Berlin or São Paulo at the top to see each city's readiness. The fog over the airport lifts as your cultural insight grows.</p></div>
        <div class="mech accent"><span class="mech-i">${ic("scales")}</span><b>The core tension</b><p>Adapt <i>practices</i>, keep <i>core values</i>. Adapt everything and Nordly loses its identity. Adapt nothing and locals reject it.</p></div>
        <div class="mech"><span class="mech-i">${ic("storm")}</span><b>Turbulence & Playbook</b><p>Earlier choices decide how hard turbulence events hit. Finishing unlocks Nordly's <b>Local Landing Playbook</b>: a practical per-country checklist built from your choices.</p></div>
      </div>
      <p class="disclaimer">Numbers are simulated game rules. Cultures are described as tendencies, not facts about every person. Legal examples are simplified.</p>
    </div>
    <div class="modal-foot"><button class="btn primary" data-action="close">Got it ${ic("plane")}</button></div>`, "briefing-modal");
}
function openSettings(confirmReset) {
  openModal(`${brandHead("Menu", "", ic("gear") + " SYSTEM")}
    <div class="settings">
      <label class="toggle"><input type="checkbox" data-input="demo" ${S.demo ? "checked" : ""}> <span><b>Classroom demo mode</b><br><small>Unlocks all zones and the runway, for presenting.</small></span></label>
      <label class="toggle"><input type="checkbox" data-input="sound" ${S.sound ? "checked" : ""}> <span><b>Sound effects</b></span></label>
      <label class="toggle"><input type="checkbox" data-input="music" ${S.music ? "checked" : ""}> <span><b>Lounge music</b><br><small>Calm terminal jazz, generated live in your browser.</small></span></label>
      <label class="toggle"><input type="checkbox" data-input="announce" ${S.announce ? "checked" : ""}> <span><b>Airport announcements</b><br><small>Chime plus a spoken announcement every 3 minutes while music plays.</small></span></label>
      <label class="slider-row"><span><b>Volume</b> <output id="vol-out">${Math.round((S.volume ?? 0.7) * 100)}%</output></span><input type="range" min="0" max="1" step="0.05" value="${S.volume ?? 0.7}" data-input="volume" aria-label="Volume"></label>
      <button class="btn small" data-action="announceNow">${ic("megaphone")} Play an announcement now</button>
      <div class="actions">
        <button class="btn" data-action="toTitle">${ic("home")} Title screen</button>
        <button class="btn danger" data-action="reset">${confirmReset ? ic("warn") + " Click again to erase all progress" : ic("replay") + " Restart game"}</button>
      </div>
    </div>`);
  M = { settings: true, confirmReset };
}

// ───────────────────────────── Zone-cleared celebration (cabin-crew announcement)
function attendantSVG(size = 120) {
  return `<svg class="attendant" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="58" fill="#FDE7B0"/><circle cx="60" cy="60" r="52" fill="#FFF7E6"/>
    <path d="M22 120 Q26 86 60 84 Q94 86 98 120Z" fill="#16213E"/>
    <path d="M44 86 L60 104 L76 86 L68 84 L60 94 L52 84Z" fill="#F8FAFC"/>
    <path d="M47 88 Q60 100 73 88 L78 96 Q66 104 60 100 Q54 104 42 96Z" fill="#F59E0B"/><path d="M60 98 l-6 12 6-3 6 3z" fill="#E8607A"/>
    <circle cx="35" cy="104" r="3" fill="#F59E0B"/><rect x="74" y="100" width="14" height="5" rx="2" fill="#F59E0B"/>
    <rect x="52" y="68" width="16" height="16" rx="6" fill="#F2C9A5"/>
    <circle cx="60" cy="26" r="9" fill="#5B3A29"/>
    <ellipse cx="60" cy="52" rx="22" ry="25" fill="#F2C9A5"/>
    <path d="M38 54 Q36 26 60 26 Q84 26 82 54 Q78 36 60 36 Q44 37 38 54Z" fill="#5B3A29"/>
    <path d="M42 30 Q60 18 78 30 L76 38 Q60 30 44 38Z" fill="#16213E"/><rect x="56" y="27" width="8" height="5" rx="1.5" fill="#F59E0B"/>
    <path d="M47 50 q4 -3 8 0 M65 50 q4 -3 8 0" stroke="#2b2b33" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="60" r="4" fill="#F28B82" opacity=".45"/><circle cx="75" cy="60" r="4" fill="#F28B82" opacity=".45"/>
    <path d="M51 63 Q60 71 69 63" stroke="#B04A4A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="58" r="2.4" fill="#F59E0B"/><circle cx="82" cy="58" r="2.4" fill="#F59E0B"/>
  </svg>`;
}
const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function pendingCelebration() {
  for (const z of [1, 2, 3, 4, 5]) if (zoneComplete(z) && !S.celebrated[z]) return z;
  if (S.final && S.final.done && !S.celebrated[6]) return 6;
  return 0;
}
function celebrate(cityCode) {
  const zid = pendingCelebration(); if (!zid) return false;
  S.celebrated[zid] = true; save();
  const z = zoneById(zid), next = zid < 6 ? zoneById(zid + 1) : null;
  const city = COUNTRIES[cityCode || S.country].city;
  const msg = CREW_MESSAGES[zid].replace(/\{city\}/g, city).replace(/\{next\}/g, next ? next.name : "your destination");
  const chars = zid < 6 ? zoneChars(zid) : CHARACTERS;
  const avg = Math.round(chars.reduce((a, ch) => a + (S.missions[ch.id] ? S.missions[ch.id].q : 0), 0) / chars.length * 100);
  const html = msg.replace(z.name, `<b>${z.name}</b>`).replace(city, `<b>${city}</b>`).replace(next ? next.name : "\u0000", next ? `<b>${next.name}</b>` : "");
  openModal(`<div class="modal-head brand-head crew-head"><div class="bh-title"><span class="bh-kicker">${ic("megaphone")} CABIN CREW ANNOUNCEMENT</span><h2><span class="crew-zi">${ic(z.icon)}</span> ${z.name} cleared!</h2></div>
      <div class="bh-right"><button class="x tile-x" data-action="close" aria-label="Close">${ICONS.close}</button></div></div>
    <div class="crew">
      <div class="crew-hero">${attendantSVG(116)}${reduceMotion() ? "" : `<span class="crew-plane">${ic("plane")}</span>`}</div>
      <blockquote class="crew-msg">${html}</blockquote>
      <div class="crew-stats">
        <div><span>${ic("passport")}</span><b>${chars.filter(ch => done(ch.id)).length}/${chars.length}</b><small>travellers cleared</small></div>
        <div><span>${ic("target")}</span><b>${avg}%</b><small>average score</small></div>
        <div><span>${ic("coin")}</span><b>+${chars.length * 10}k</b><small>budget earned</small></div>
        <div><span>${ic("medal")}</span><b>${z.badge.name}</b><small>new stamp</small></div>
      </div>
    </div>
    <div class="modal-foot">${next ? `<button class="btn" data-action="close">Back to terminal</button><button class="btn primary" data-action="zone" data-zone="${next.id}">Continue to ${next.name} ${ic("plane")}</button>` : `<button class="btn primary" data-action="close">Back to terminal ${ic("plane")}</button>`}</div>`, "crew-modal");
  Snd.play("zone");
  if (!reduceMotion()) setTimeout(() => confetti(70), 250);
  return true;
}

// ───────────────────────────── Expansion budget · Duty-Free Treasury
let budgetCity = null;
function owned(id, c) { return S.invest.some(v => v.id === id && v.country === c); }
function openBudget() {
  const c = budgetCity || S.country; budgetCity = c;
  const earned = totalDone() * 10, spent = Math.max(0, 100 + earned - S.budget);
  const recent = S.ledger.slice(-6).reverse();
  openModal(`${brandHead("Expansion Budget", `<span class="count-badge">${ic("coin")}<b>${S.budget}</b>k</span>`, "DUTY-FREE TREASURY")}
    <div class="treasury">
      <div class="tr-balance">
        <div class="tr-big"><span class="tr-label">Balance</span><b>${S.budget}k</b><small>Start 100k · earned +${earned}k · spent −${spent}k</small></div>
        <div class="tr-ledger"><span class="tr-label">Recent movements</span>${recent.length ? `<ul>${recent.map(l => `<li><span>${esc(l.t)}</span><b class="${l.v > 0 ? "up" : "down"}">${l.v > 0 ? "+" : "−"}${Math.abs(l.v)}k</b></li>`).join("")}</ul>` : `<p class="muted small">No movements yet. Clear a character to earn +10k.</p>`}</div>
      </div>
      <div class="tr-cities" role="tablist" aria-label="Invest in city">${CC.map(k => `<button class="chip ${k === c ? "on" : ""}" role="tab" aria-selected="${k === c}" data-action="budgetCity" data-c="${k}">${COUNTRIES[k].flag} ${COUNTRIES[k].city}</button>`).join("")}</div>
      <h3 class="brief-h">What you can do with it in ${COUNTRIES[c].city}</h3>
      <div class="inv-grid">${INVESTMENTS.map(inv => {
        const has = owned(inv.id, c), poor = S.budget < inv.cost;
        return `<div class="inv ${has ? "owned" : ""}">
          <div class="inv-top"><span class="inv-i">${ic(inv.icon)}</span><b>${inv.name}</b><span class="inv-cost">${ic("coin")} ${inv.cost}k</span></div>
          <p>${inv.effect}</p><p class="inv-theory">${ic("theory")} ${inv.theory}</p>
          <button class="btn small ${has || poor ? "" : "primary"}" data-action="buy" data-id="${inv.id}" ${has || poor ? "disabled" : ""}>${has ? `${ic("tick")} Bought for ${COUNTRIES[c].city}` : poor ? `Need ${inv.cost - S.budget}k more` : `Invest ${inv.cost}k`}</button>
        </div>`;
      }).join("")}</div>
      <p class="small muted">Budget comes from clearing local characters (+10k each) and is spent on turbulence responses and investments. Spotting where money creates value locally is <b>opportunity discovery</b> in action.</p>
    </div>`, "wide budget-modal");
}
function buy(id) {
  const inv = INVESTMENTS.find(x => x.id === id), c = budgetCity || S.country;
  if (!inv || owned(id, c) || S.budget < inv.cost) return;
  S.budget -= inv.cost; S.invest.push({ id, country: c, fx: inv.fx });
  S.ledger.push({ t: `${inv.name} (${COUNTRIES[c].city})`, v: -inv.cost });
  if (inv.perk) { S.perks[c] = S.perks[c] || {}; S.perks[c][inv.perk] = 1; }
  save(); Snd.play("coin"); toast(`${ic(inv.icon)} <b>${inv.name}</b> for ${COUNTRIES[c].city}. ${fxList(inv.fx)}`, "good");
  updateGame(); openBudget();
}

// ───────────────────────────── Events wiring
const actions = {
  start() { Snd.init(); Snd.play("chime"); const keep = { sound: S.sound, music: S.music, announce: S.announce, volume: S.volume }; S = Object.assign(freshState(), keep, { started: true }); save(); renderGame(); if (S.music && !Snd.musicBus) Snd.setMusic(true); setTimeout(openHowTo, 400); },
  continue() { Snd.init(); Snd.play("click"); renderGame(); if (S.music && !Snd.musicBus) Snd.setMusic(true); },
  budget() { budgetCity = S.country; Snd.play("click"); openBudget(); },
  budgetCity(d) { budgetCity = d.c; Snd.play("click"); openBudget(); },
  buy(d) { buy(d.id); },
  howto: openHowTo, close: () => { const wasLesson = M && M.step === "lesson", city = M && M.ch && M.ch.country; closeModal(); if (wasLesson && !celebrate(city)) maybeEvent(); },
  toggleSound() { S.sound = !S.sound; save(); Snd.play("click"); S.started && $(".hud") ? updateGame() : renderIntro(); },
  toggleMusic() { S.music = !S.music; save(); Snd.setMusic(S.music); S.started && $(".hud") ? updateGame() : renderIntro(); },
  country(d) { S.country = d.c; save(); Snd.play("click"); updateGame(); },
  zone(d) { hideZoneTip(); openZone(Number(d.zone)); },
  mapTo(d) { const sc = $("#map-scroll"), sp = sc && sc.querySelectorAll(".map-snaps span")[Number(d.z) - 1]; if (sp) sc.scrollTo({ left: sp.offsetLeft - sc.clientWidth / 2, behavior: reduceMotion() ? "auto" : "smooth" }); },
  mission(d) { if (!zoneUnlocked(charById(d.id).zone)) return; document.getElementById("landing")?.remove(); startMission(Number(d.id)); },
  say(d) { if (S.perks[M.ch.country]) S.perks[M.ch.country].hint = 0; M.choice = Number(d.i); const o = M.ch.dialogue.options[M.choice]; Snd.play(o.best ? "good" : "bad"); renderMission(); },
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
  lessonDone() { const city = M && M.ch && M.ch.country; closeModal(); updateGame(); if (!celebrate(city)) maybeEvent(); },
  eventChoice(d) { eventChoice(Number(d.i)); },
  finalChoice(d) { finalChoice(Number(d.i)); },
  refly() { S.final = null; save(); updateGame(); openFinal(); },
  landing() { showLanding(); },
  closeLanding() { document.getElementById("landing")?.remove(); updateGame(); celebrate(); },
  cards() { document.getElementById("landing")?.remove(); openCards(); },
  filterC(d) { cardFilter.c = d.v; openCards(); },
  filterZ(d) { cardFilter.z = d.v; openCards(); },
  skills() { document.getElementById("landing")?.remove(); openSkills(); },
  playbook() { document.getElementById("landing")?.remove(); openPlaybook(); },
  print() { window.print(); },
  settings() { openSettings(false); },
  announceNow() { Snd.init(); Snd.announce(); },
  reset() {
    if (!M || !M.confirmReset) return openSettings(true);
    const keep = { sound: S.sound, music: S.music }; S = Object.assign(freshState(), keep, { started: true }); save();
    closeModal(); renderGame(); toast(ic("replay") + " New game started. Good luck, Captain!");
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
  if (k === "demo") { S.demo = e.target.checked; save(); updateGame(); checkUnlocks(); toast(S.demo ? ic("cap") + " Demo mode on: all zones unlocked." : "Demo mode off."); }
  if (k === "sound") { S.sound = e.target.checked; save(); updateGame(); }
  if (k === "music") { S.music = e.target.checked; save(); Snd.setMusic(S.music); updateGame(); }
  if (k === "announce") { S.announce = e.target.checked; save(); if (S.announce && S.music) Snd.startAnnouncements(); else Snd.stopAnnouncements(); }
  if (k === "volume") { S.volume = Number(e.target.value); save(); Snd.init(); Snd.setVolume(S.volume); const o = $("#vol-out"); if (o) o.textContent = Math.round(S.volume * 100) + "%"; }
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

// Map strip on phones: highlight the dot of the zone in view; start centred on the current zone
document.addEventListener("scroll", e => {
  if (e.target.id !== "map-scroll") return; hideZoneTip();
  const sc = e.target, mid = sc.scrollLeft + sc.clientWidth / 2, spans = [...sc.querySelectorAll(".map-snaps span")];
  let best = 0; spans.forEach((sp, i) => { if (Math.abs(sp.offsetLeft - mid) < Math.abs(spans[best].offsetLeft - mid)) best = i; });
  document.querySelectorAll(".map-dot").forEach((d, i) => d.classList.toggle("on", i === best));
}, true);
function centreMapOnCurrent() {
  const sc = $("#map-scroll"); if (!sc || sc.scrollWidth <= sc.clientWidth + 4) return;
  const z = Math.min(5, currentZone() || 1), sp = sc.querySelectorAll(".map-snaps span")[z - 1];
  if (sp) sc.scrollLeft = sp.offsetLeft - sc.clientWidth / 2;
  sc.dispatchEvent(new Event("scroll"));
}

// Touch drag for sorting items (HTML5 drag-and-drop doesn't fire on touch screens; tap-to-select still works too)
let tdrag = null;
document.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse") return;
  const it = e.target.closest?.(".item"); if (!it || !M || M.checked || it.disabled) return;
  tdrag = { it, i: Number(it.dataset.i), x: e.clientX, y: e.clientY, ghost: null };
});
document.addEventListener("pointermove", e => {
  if (!tdrag) return;
  if (!tdrag.ghost) {
    if (Math.hypot(e.clientX - tdrag.x, e.clientY - tdrag.y) < 10) return;
    const g = tdrag.it.cloneNode(true); g.classList.add("drag-ghost"); g.style.width = tdrag.it.offsetWidth + "px";
    document.body.appendChild(g); tdrag.ghost = g; tdrag.it.classList.add("dragging");
  }
  e.preventDefault();
  tdrag.ghost.style.transform = `translate(${e.clientX - 20}px, ${e.clientY - 20}px)`;
  const card = $("#modal-card"); if (card) { if (e.clientY > innerHeight - 70) card.scrollTop += 14; else if (e.clientY < 90) card.scrollTop -= 14; }
  document.querySelectorAll("[data-drop].over").forEach(z => z.classList.remove("over"));
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-drop]"); if (over) over.classList.add("over");
}, { passive: false });
document.addEventListener("pointerup", e => {
  if (!tdrag) return; const d = tdrag; tdrag = null;
  if (!d.ghost) return;
  d.ghost.remove(); d.it.classList.remove("dragging");
  const z = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-drop]");
  document.querySelectorAll("[data-drop].over").forEach(x => x.classList.remove("over"));
  window._suppressClick = Date.now();
  if (!z || !M || M.checked) return;
  if (z.dataset.drop === "pool") delete M.place[d.i]; else M.place[d.i] = Number(z.dataset.drop);
  M.sel = null; Snd.play("click"); renderMission();
});
document.addEventListener("pointercancel", () => { if (tdrag && tdrag.ghost) { tdrag.ghost.remove(); tdrag.it.classList.remove("dragging"); } tdrag = null; });
document.addEventListener("click", e => { if (window._suppressClick && Date.now() - window._suppressClick < 400) { e.stopPropagation(); e.preventDefault(); window._suppressClick = 0; } }, true);

// Boot
renderIntro();
if (S.music) document.addEventListener("pointerdown", () => { if (S.music && !Snd.musicBus) Snd.setMusic(true); }, { once: true });
