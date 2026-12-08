# AIRSIDE: Flight 3C

*Know the customs before you land.*

AIRSIDE is a tactile airport-terminal strategy game and business diagnostic tool that helps expanding teams stress-test their operating habits against unspoken local norms and export actionable market-entry briefs.

University programming project (Team Alpha). An airport-themed strategy game that helps a company entering a new country spot the **local cultural, legal and market rules** that decide whether its way of working is accepted.

**Case:** *One way of working, many cultures.* Nordly, a Lithuanian tech company, expands to 🇯🇵 Tokyo, 🇩🇪 Berlin and 🇧🇷 São Paulo at the same time, still carrying its home way of working.

## How to run

No installation needed. Download or clone the repo and **double-click `index.html`**. It opens in any modern browser (Chrome, Safari, Edge, Firefox). Progress is saved in the browser.

For presenting, open the ⚙️ **Menu → Classroom demo mode** to unlock every zone.

## Theory → gameplay

| Airport zone | Theory | Mini-game |
|---|---|---|
| 🛂 Passport Control | General vs task environment (PESTEL overview) | Drag factors into the general or task environment |
| 🧳 Customs Hall | PESTEL: sociocultural | X-ray Nordly's habits: keep, adapt or explain |
| 📜 Visa & Legal Office | PESTEL: legal | Stamp practices: allowed, needs adapting, not allowed |
| 📡 Control Tower Radar | Porter's Five Forces in a new market | Rate a force on the radar, then choose a response |
| 🛍️ Duty-Free Market | Opportunity discovery | Pick opportunities within a budget; run the idea gate |
| 🛬 Runway | All combined | Final mission with limited action points → 4 possible endings |

The game ends with Nordly's **Local Landing Playbook**: a per-country checklist generated from the player's own decisions (printable).

## Features

- 25 local characters with generated avatars, branching dialogue and hidden local rules
- 6 statistics per country (staff acceptance, customer trust, legal compliance, market position, cultural insight, Nordly identity)
- Fog that lifts as cultural insight grows; airport signs that translate as zones are cleared
- Live arrivals board, landing-card collection, skill tree, achievements, random turbulence events
- Custom hand-drawn SVG icon set (no stock emojis except the country flags)
- **Expansion budget treasury:** tap the budget pill to see your ledger and invest in advisors, translation, legal reviews, research, partnerships or a crisis reserve per city
- **Lounge music + airport announcements:** calm terminal jazz generated live, with a chime and a spoken announcement every 3 minutes (toggle and volume in the Menu)
- **Cabin-crew celebration:** a fanfare and a flight-attendant popup every time you clear a zone
- **Mobile-first:** tap-to-preview zones, swipeable airport map, full-screen sheets, touch drag-and-drop, 44px tap targets
- Save/continue, restart, classroom demo mode

## Files

- `index.html`: page shell
- `css/style.css`: all styling
- `js/data.js`: game content (characters, missions, events, investments, announcements, crew messages); edit this to change texts
- `js/icons.js`: the custom icon set (`ic("name")`)
- `js/game.js`: game engine, mini-games and screens
- `PROMPT.md`: the original design brief
- `PROMPT-UPDATE-2.md`: the brief for icons, mobile, budget, audio and celebrations

*Numbers are simulated game rules. Cultures are described as tendencies, not facts about every person. Legal examples are simplified.*
