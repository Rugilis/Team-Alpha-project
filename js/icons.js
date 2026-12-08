// AIRSIDE: Flight 3C · custom icon set
// One consistent style: 24×24 grid, 1.8px rounded strokes in currentColor,
// a soft ".duo" fill at 18% opacity and optional amber/cyan ".acc"/".cy" accents.
// Use ic("name") in HTML and icSVG("name", x, y, size) inside the SVG map.

const IC = {
  // ── Zones
  passport: '<rect class="duo" x="5" y="2.5" width="14" height="19" rx="2"/><rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.6"/><path d="M8.4 10h7.2M12 6.4c-1.4 1.6-1.4 5.6 0 7.2M12 6.4c1.4 1.6 1.4 5.6 0 7.2M9 17.5h6"/>',
  suitcase: '<rect class="duo" x="3" y="7" width="18" height="13" rx="2.5"/><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V4.8c0-.7.5-1.3 1.2-1.3h3.6c.7 0 1.2.6 1.2 1.3V7M8 7v13M16 7v13"/><path class="acc" d="M3 12.5h5M16 12.5h5"/>',
  scroll: '<path class="duo" d="M6 4h11a2 2 0 0 1 2 2v12H8a2 2 0 0 1-2-2z"/><path d="M6 16V5.5A1.5 1.5 0 0 0 4.5 4 1.5 1.5 0 0 0 3 5.5V7h3M6 4h11a2 2 0 0 1 2 2v12M8 20h11a2 2 0 0 0 0-4H8a2 2 0 0 1 0 4M9.5 8h6M9.5 11h4"/><circle class="acc" cx="15" cy="12.5" r="1.4"/>',
  radar: '<path class="duo" d="M5 9a9 9 0 0 0 10 10z"/><path d="M5 9a9 9 0 0 0 10 10L5 9zM10 14l4.5-4.5"/><circle cx="16" cy="8" r="1.6"/><path class="acc" d="M17.5 3.5a5 5 0 0 1 3 3M16.5 1.8a7.5 7.5 0 0 1 5.7 5.7"/><path d="M10 19l-2 2.5h6"/>',
  bag: '<path class="duo" d="M5 8h14l-1 12.5H6z"/><path d="M5 8h14l-1 12.5H6zM9 10V6.5a3 3 0 0 1 6 0V10"/><path class="acc" d="M9.5 14.5l1.7 1.7 3.3-3.4"/>',
  landing: '<path class="duo" d="M3 8.5 5 9l3.5 3.5 8 2.4c1.2.4 2.5-.2 2.8-1.1L4.6 7.5z"/><path d="M2.5 7 5 8l3.5 3.5 8.3 2.6c1.1.3 2.2-.3 2.4-1.1l.1-.4-6.3-2.1L9.5 4 8 3.6l1.3 5.2-3.6-1.2L4.4 5 3 4.7zM2.5 20.5h19"/>',
  // ── Status
  check: '<circle class="duo" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
  tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cross: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  warn: '<path class="duo" d="M12 3.5 21.5 20h-19z"/><path d="M12 3.5 21.5 20h-19zM12 10v4.5"/><circle cx="12" cy="17.2" r=".5" fill="currentColor"/>',
  lock: '<rect class="duo" x="5" y="10.5" width="14" height="10" rx="2"/><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
  unlock: '<rect class="duo" x="5" y="10.5" width="14" height="10" rx="2"/><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5M12 14.5v2.5"/>',
  play: '<path class="duo" d="M8 5.5v13l10-6.5z"/><path d="M8 5.5v13l10-6.5z"/>',
  // ── Stats
  handshake: '<path class="duo" d="M2.5 8.5 7 6l5 2 5-2 4.5 2.5v6L17 17l-5 2-5-2-4.5-2.5z"/><path d="M2.5 14.5V8.5L7 6l3 1.2M21.5 14.5V8.5L17 6l-4.5 1.8-3.3 2.6a1.3 1.3 0 0 0 1.6 2l2.2-1.4 4.5 4.2a1.2 1.2 0 0 1-1.7 1.7l-1.3-1.2M15.3 17.4a1.2 1.2 0 0 1-1.7 1.6L12 17.5M12.6 19.4a1.2 1.2 0 0 1-1.7 0L7 15.5"/>',
  chat: '<path class="duo" d="M4 5h16v11H9l-5 4z"/><path d="M4 5h16v11H9l-5 4zM8 9.5h8M8 12.5h5"/>',
  scales: '<path d="M12 4v16M7.5 20h9M5 7h14M5 7l-3 6.5a3 3 0 0 0 6 0zM19 7l-3 6.5a3 3 0 0 0 6 0z"/><path class="duo" d="M2 13.5h6a3 3 0 0 1-6 0zM16 13.5h6a3 3 0 0 1-6 0z"/><circle cx="12" cy="4" r="1.2"/>',
  chart: '<path d="M3.5 3.5v17h17"/><path class="duo" d="M6.5 17V13l4-3.5 3 2.5 5.5-6V17z"/><path d="M6.5 13l4-3.5 3 2.5 5.5-6M15.5 6H19v3.5"/>',
  search: '<circle class="duo" cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5M8 8.5a3 3 0 0 1 2.5-1.3"/>',
  compass: '<circle class="duo" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5 13.3 13.3 8.5 15.5 10.7 10.7z"/><path class="acc" d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
  // ── Skills / badges
  bridge: '<path class="duo" d="M2.5 16c3-6 16-6 19 0z"/><path d="M2.5 16c3-6 16-6 19 0M2 16h20M6 12.5V20M18 12.5V20M12 10.5V16M2 20h4M18 20h4"/>',
  ear: '<path class="duo" d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 3.5-3.5 4.5-3.5 7.5a3 3 0 0 1-5.5 1.6"/><path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 3.5-3.5 4.5-3.5 7.5a3 3 0 0 1-5.5 1.6M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-1.5 2-2 3"/>',
  stamp: '<path d="M9.5 4h5l-1 7h-3z"/><path class="duo" d="M5 13h14v4H5z"/><path d="M5 13h14v4H5zM6.5 20h11"/>',
  perfect: '<circle class="duo" cx="12" cy="9.5" r="6"/><circle cx="12" cy="9.5" r="6"/><path d="M8.5 14.5 7 21l5-2.5 5 2.5-1.5-6.5"/><path class="acc" d="m12 6.5.9 1.9 2 .3-1.5 1.4.4 2L12 11.1l-1.8 1 .4-2-1.5-1.4 2-.3z"/>',
  storm: '<path class="duo" d="M6.5 15a4 4 0 0 1-.4-8 6 6 0 0 1 11.4 1.5 3.3 3.3 0 0 1 0 6.5z"/><path d="M6.5 15a4 4 0 0 1-.4-8 6 6 0 0 1 11.4 1.5 3.3 3.3 0 0 1 0 6.5H15"/><path class="acc" d="M12 13l-2.5 4h3l-2 4.5"/>',
  puzzle: '<path class="duo" d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4z"/><path d="M4 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4zM4 14h3a2 2 0 1 0 0-2H4"/>',
  pilot: '<path class="duo" d="M4 9.5c0-2.5 3.6-4.5 8-4.5s8 2 8 4.5L18 11H6z"/><path d="M4 9.5c0-2.5 3.6-4.5 8-4.5s8 2 8 4.5L18 11H6zM6 11h12M7.5 13.5a4.5 4.5 0 0 0 9 0M9 19.5c.8.6 1.8 1 3 1s2.2-.4 3-1"/><path class="acc" d="M10.5 8h3"/>',
  // ── Gameplay
  shield: '<path class="duo" d="M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6zM9 12l2.2 2.2L15.5 10"/>',
  wrench: '<path class="duo" d="M14.5 3.5a5 5 0 0 0-4.7 6.7L3.5 16.5a2 2 0 0 0 2.9 2.9l6.3-6.3a5 5 0 0 0 6.7-4.7l-3 3-3-1-1-3z"/><path d="M14.5 3.5a5 5 0 0 0-4.7 6.7L3.5 16.5a2 2 0 0 0 2.9 2.9l6.3-6.3a5 5 0 0 0 6.7-4.7l-3 3-3-1-1-3z"/>',
  bulb: '<path class="duo" d="M8.5 15.5a6 6 0 1 1 7 0V17h-7z"/><path d="M8.5 15.5a6 6 0 1 1 7 0V17h-7zM9 20h6M10.5 17v-3.5l-1.5-1.5M13.5 17v-3.5l1.5-1.5"/>',
  globe: '<circle class="duo" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z"/>',
  tag: '<path class="duo" d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.5"/>',
  doc: '<path class="duo" d="M6 3h8.5L19 7.5V21H6z"/><path d="M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 12h7M9 15h7M9 18h4"/>',
  star: '<path class="duo" d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
  medal: '<path d="M8 2.5 10.5 9M16 2.5 13.5 9M6 2.5h4M14 2.5h4"/><circle class="duo" cx="12" cy="15" r="6"/><circle cx="12" cy="15" r="6"/><path class="acc" d="m12 12 1 2 2.1.3-1.5 1.4.4 2.1-2-1-2 1 .4-2.1-1.5-1.4 2.1-.3z"/>',
  megaphone: '<path class="duo" d="M4 9.5h4l9-5v15l-9-5H4z"/><path d="M4 9.5h4l9-5v15l-9-5H4zM8 14.5l1.5 5.5h2.5L11 15.5M20 10v4"/>',
  mirror: '<ellipse class="duo" cx="12" cy="9.5" rx="6" ry="7"/><ellipse cx="12" cy="9.5" rx="6" ry="7"/><path d="M12 16.5V21M9 21h6M9.5 6.5l-1.5 2M13 5.5l-3.5 5"/>',
  fog: '<path d="M4 8h12M7 12h13M3 16h11M17 16h3M6 20h9"/><path class="cy" d="M18 8h2M3 12h1"/>',
  phone: '<path class="duo" d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.5a2 2 0 0 1 2-2z"/><path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
  clipboard: '<rect class="duo" x="5" y="4.5" width="14" height="17" rx="2"/><rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="4" rx="1"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
  strength: '<path class="duo" d="M4 20V14h4v6zM10 20V9h4v11zM16 20V4h4v16z"/><path d="M4 20V14h4v6zM10 20V9h4v11zM16 20V4h4v16zM2.5 20.5h19"/>',
  target: '<circle class="duo" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle class="acc" cx="12" cy="12" r="1.5"/>',
  stop: '<path class="duo" d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z"/><path d="M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3zM7.5 12h9"/>',
  printer: '<path d="M7 9V3.5h10V9"/><rect class="duo" x="3" y="9" width="18" height="8" rx="2"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/><circle class="acc" cx="17" cy="11.8" r=".4"/>',
  gear: '<circle class="duo" cx="12" cy="12" r="7"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/>',
  home: '<path class="duo" d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M4 10.5 12 4l8 6.5V20H4zM10 20v-5.5h4V20"/>',
  replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4v4h4"/>',
  cap: '<path class="duo" d="M2 9.5 12 5l10 4.5L12 14z"/><path d="M2 9.5 12 5l10 4.5L12 14zM6 11.5V16c2 1.8 10 1.8 12 0v-4.5M22 9.5v5"/>',
  coin: '<circle class="duo" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2a3 3 0 0 0-5 2.3c0 1.6 1.3 3 3 3a3 3 0 0 0 2-.7M8 11h4.5M8 13h4"/>',
  coinEmpty: '<circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/>',
  book: '<path class="duo" d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z"/><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
  theory: '<path class="duo" d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17V4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3 3 3 0 0 1 3-3h10M9 8h5"/>',
  party: '<path class="duo" d="M3.5 20.5 8 7.5l8.5 8.5z"/><path d="M3.5 20.5 8 7.5l8.5 8.5zM6 13.5l4.5 4.5"/><path class="acc" d="M13 4.5c1 1 1 2.5 0 3.5M16 9.5c1-1 2.5-1 3.5 0M18 3.5v2M20.5 6h-2M14.5 2.5l.5 1"/>',
  plane: '<path class="duo" d="M2.5 13.5 21 7.5c.9-.3 1.6.8.9 1.4L9 19l-2.2-.4 2.7-5.2-4 1.2-1.6 1.6-1.4-.4z"/><path d="M2.5 13.5 21 7.5c.9-.3 1.6.8.9 1.4L9 19l-2.2-.4 2.7-5.2-4 1.2-1.6 1.6-1.4-.4z"/>',
  bumpy: '<path class="duo" d="M3 7h14a3 3 0 1 0-3-3"/><path d="M3 7h14a3 3 0 1 0-3-3M3 12h17a3 3 0 1 1-3 3M3 17h9"/>',
  mask: '<path class="duo" d="M3.5 5.5c5.5 2 11.5 2 17 0V11a8.5 8.5 0 0 1-17 0z"/><path d="M3.5 5.5c5.5 2 11.5 2 17 0V11a8.5 8.5 0 0 1-17 0zM7 10.5c.8-.7 2.2-.7 3 0M14 10.5c.8-.7 2.2-.7 3 0M9 15c1.8 1.4 4.2 1.4 6 0"/>',
  divert: '<path d="M4 20v-6a6 6 0 0 1 6-6h9.5M15.5 4l4 4-4 4"/>',
  sound: '<path class="duo" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path class="duo" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  music: '<path d="M9 17.5V5.5l10-2v12"/><circle class="duo" cx="6.5" cy="17.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle class="duo" cx="16.5" cy="15.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  bell: '<path class="duo" d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0M12 3v2"/>',
  wallet: '<path class="duo" d="M3.5 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path d="M3.5 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M15.5 12.5h5v3h-5a1.5 1.5 0 0 1 0-3z"/>',
  advisor: '<circle class="duo" cx="9" cy="8" r="3.5"/><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path class="acc" d="M15 4.5h6v4.5h-3l-2 2v-2h-1z"/>',
  translate: '<path class="duo" d="M3 4.5h10v8H7l-4 3z"/><path d="M3 4.5h10v8H7l-4 3zM5.5 8.5h5M8 7v1.5c0 1.5-1 2.5-2.5 2.5"/><path class="acc" d="M13.5 20.5l3.5-9 3.5 9M14.8 17.5h4.4"/>',
  partner: '<circle class="duo" cx="7.5" cy="8" r="3"/><circle cx="7.5" cy="8" r="3"/><circle class="duo" cx="16.5" cy="8" r="3"/><circle cx="16.5" cy="8" r="3"/><path d="M2 19a5.5 5.5 0 0 1 9.5-3.8M22 19a5.5 5.5 0 0 0-9.5-3.8"/><path class="acc" d="M10 17.5l2 2 2-2"/>',
  reserve: '<path class="duo" d="M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path class="acc" d="M13.5 9.5a2.2 2.2 0 0 0-3.6 1.6c0 1.2 1 2.2 2.2 2.2a2 2 0 0 0 1.4-.6M9 11h3.3M9 12.6h3"/>',
  attendant: '<circle class="duo" cx="12" cy="9" r="4"/><circle cx="12" cy="9" r="4"/><path d="M7.5 6.5C8 3.5 16 3.5 16.5 6.5L12 5.5z"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/><path class="acc" d="M10 15.5l2 2 2-2"/>',
  tree: '<path d="M12 7v4M12 11l-6 5M12 11l6 5"/><circle class="duo" cx="12" cy="5" r="2.6"/><circle cx="12" cy="5" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/>',
  arrowRight: '<path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/>'
};

function ic(name, cls = "") {
  const p = IC[name];
  if (!p) return "";
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${p}</svg>`;
}
// For use inside the SVG map: a nested, positioned <svg>.
function icSVG(name, x, y, size, cls = "") {
  const p = IC[name] || "";
  return `<svg class="ic ${cls}" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
}
