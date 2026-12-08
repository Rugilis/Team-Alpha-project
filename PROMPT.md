# LOCAL ARRIVALS: Flight 3C

*Slogan: Know the customs before you land.*

Build a fully playable, visually immersive, airport-themed educational strategy game that helps a company entering a new country discover the local cultural, legal and market rules that decide whether its way of working will be accepted.

The airport is the visual metaphor. Spotting local rules is the actual gameplay.

## 1. Game Story

**Nordly**, a fast-growing Lithuanian tech company (15 people in Vilnius), is expanding into three new countries at once: **Japan (Tokyo)**, **Germany (Berlin)** and **Brazil (São Paulo)**.

Nordly flies everywhere with the same "home way of working":
- Flat hierarchy and first names with everyone, including clients.
- Very direct feedback, in public chat channels.
- Fast decisions made by whoever is online.
- Everything asynchronous, in English, on Slack.
- Flexible hours and "move fast, fix later".
- One global price and one global sales pitch.

In every new country, local staff, customers, partners and regulators push back. Hires quit, deals stall, a regulator sends a warning and competitors take the market.

The player becomes Nordly's **Head of International Expansion** and must guide **Flight 3C (three countries)** to a safe landing in each market.

The flight cannot land until the player has spotted the local rules that decide whether Nordly's way of working is accepted, and has decided what to adapt and what to keep.

Each airport zone is a step in analysing a new market. Each local character holds a hidden "local rule" that the player must discover.

## 2. Opening Screen

Create an animated game introduction with:
- A colourful international airport with planes landing and taking off.
- An **arrivals board** showing "FLIGHT 3C – HOLDING PATTERN" for Tokyo, Berlin and São Paulo.
- Airport announcement sound effects, with a mute option.
- A Nordly plane circling above three runways.
- The game logo.
- **Start Game**, **Continue Game** and **How to Play** buttons.

Show this introductory message:

> "Attention, passengers of Flight 3C. Nordly is ready to land in three new countries, but it is still carrying its home way of working. Local staff, customers and regulators are not ready to accept it. Can you discover the local rules, decide what to adapt and what to keep, and bring Nordly in for a smooth landing?"

## 3. Interactive Airport World

Create a beautiful, clickable 2D airport map with five unlockable zones, visited in this order:

1. **Passport Control:** where does this market's environment begin and end?
2. **Customs Hall:** which cultural customs apply here?
3. **Visa & Legal Office:** which local laws apply?
4. **Control Tower Radar:** who are the forces in this market?
5. **Duty-Free Market:** where are the opportunities?

Then one final zone:

6. **Runway:** the final landing.

Include animated planes, luggage belts, local characters, arrivals screens, multilingual airport signs and moving clouds.

At the start, the airport looks foggy and confusing: signs are in languages the player can't read, and flights are stuck in holding patterns. As the player discovers local rules, the fog lifts, the signs translate themselves and the airport becomes colourful and operational.

Make each zone clickable. Completed zones turn green, the current zone glows, and future zones stay locked.

Include a **destination switcher** (Tokyo / Berlin / São Paulo). The same zone shows different local characters and rules in each country, which demonstrates that one way of working meets many cultures.

## 4. Twenty-Five Local Characters

Create exactly 25 fictional characters: local employees, job candidates, customers, partners, competitors and officials, spread across the three countries and five zones.

Each character must have:
- A unique name.
- An illustrated avatar.
- Country and flag.
- Role (employee, customer, partner, official or competitor).
- Personality.
- What they expect from a foreign company.
- Their reaction to Nordly's home way of working.
- A **hidden local rule** that the player must discover.
- An interactive dialogue.
- An individual mission.
- A **landing card** (their passport-style profile).

Make characters feel like real individuals with personal stories, not national stereotypes. Every character should show that culture is a **tendency, not a rule for every person**: include at least one character per country who does not fit the "typical" pattern.

When a mission is completed, the character's landing card gets a **"CUSTOMS CLEARED"** stamp.

Show progress as **0/25 local rules discovered**.

## 5. Core Game Mechanics

Keep six dynamic statistics, each from 0 to 100, tracked **per country**:
- **Local staff acceptance**
- **Customer trust**
- **Legal compliance**
- **Market position**
- **Cultural insight**
- **Nordly identity:** how much of Nordly's core values survive

The key tension: adapting everything destroys Nordly's identity, and adapting nothing destroys local acceptance. Reward players for separating **core values** (keep these) from **practices** (adapt these).

Give the player a limited **expansion budget** and **action points** per country.

Every important decision changes the relevant statistics. Some decisions help one country and hurt another, or help one statistic and hurt another.

Reward players with:
- Experience points
- Culture insight points
- Customs stamps
- Achievements
- Zone unlocks

Use transparent, simulated game rules. Never claim that the numbers are scientifically validated, and present cultural differences as general tendencies, not facts about every individual.

Poor decisions have consequences, but players can always recover and learn.

## 6. Level One – Passport Control

*Mission:* Map the environment before entering.

Five characters are queuing at passport control. Each one brings a factor that may or may not affect Nordly.

Character missions:
1. **Kenji (Tokyo, job candidate):** mentions an ageing population and a shortage of tech workers.
2. **Hannah (Berlin, customer):** asks how Nordly handles her data.
3. **Rafael (São Paulo, partner):** talks about the exchange rate and inflation.
4. **Yuki (Tokyo, competitor's employee):** says a local rival is copying Nordly's product.
5. **Lukas (Berlin, supplier):** offers local cloud hosting at a higher price.

Interactive mini-games:
- Drag each factor into the **General environment** (broad forces that affect every company, such as demographics, economy, law and culture) or the **Task environment** (specific actors Nordly deals with directly, such as customers, competitors, suppliers, partners and regulators).
- Sort general-environment factors into the six **PESTEL** lanes, shown as luggage belts.
- Highlight which factors Nordly can influence and which it can only adapt to.

Show the environment as two airport rings: the outer ring is the general environment and the inner ring is the task environment, with Nordly's plane in the centre.

*Management theory:* General vs task environment; PESTEL overview.

*Reward:* Border Scout badge.

## 7. Level Two – Customs Hall

*Mission:* Discover the sociocultural rules.

Nordly's home way of working is packed in suitcases. At customs, local characters react to what's inside.

Character missions:
6. **Aiko (Tokyo, new hire):** stays silent when the manager asks "any objections?" in a group meeting. *Hidden rule: disagreement is shared privately and before the meeting, and consensus is built in advance (nemawashi).*
7. **Takeshi (Tokyo, client):** is offended that a junior Nordly employee calls him by his first name. *Hidden rule: titles and seniority matter.*
8. **Jonas (Berlin, engineer):** is frustrated by last-minute changes. *Hidden rule: plans, punctuality and written agreements are valued.*
9. **Beatriz (São Paulo, sales lead):** says customers won't buy before a lunch and a relationship. *Hidden rule: trust comes before business.*
10. **Camila (São Paulo, team member):** feels hurt by blunt public feedback in Slack. *Hidden rule: feedback is given warmly and privately.*

Interactive mini-games:
- **X-ray scanner:** run Nordly's suitcases (practices such as "public direct feedback", "first names with clients", "decide in the meeting") through the scanner. The player flags which items will be stopped in which country.
- **Branching conversations:** ask good questions to uncover the hidden rule instead of guessing.
- **Keep or adapt:** for each flagged item, decide whether it's a core value to keep, a practice to adapt, or something to explain to locals.

Character expressions and dialogue change with the player's choices.

Don't reward copying local habits blindly. Reward curiosity, asking locals and finding a version that fits both sides.

*Management theory:* PESTEL – sociocultural factors.

*Reward:* Customs Expert badge.

## 8. Level Three – Visa & Legal Office

*Mission:* Discover the legal rules that decide what is even allowed.

Nordly's "flexible, move fast" practices hit local law.

Character missions:
11. **Klaus (Berlin, works council member):** explains that some changes to working conditions need the works council's involvement.
12. **Hannah (Berlin, customer), returning:** asks about strict data protection rules for customer data.
13. **Mariana (São Paulo, HR consultant):** explains that employment contracts and benefits follow stricter local labour rules than Nordly expects.
14. **Hiroshi (Tokyo, legal advisor):** explains working-hours and overtime rules.
15. **Ana (São Paulo, accountant):** warns that the tax and invoicing system works very differently.

Keep all legal examples **simplified for the game**, and add a note that real decisions need local legal advice.

Interactive mini-games:
- **Visa stamp check:** stamp each Nordly practice as Allowed, Needs adapting or Not allowed in each country.
- **Document matching:** match each legal issue with the right local expert or action.
- **Risk meter:** decide what to fix before landing and what can wait, within a limited budget.

*Management theory:* PESTEL – legal factors.

*Reward:* Visa Navigator badge.

## 9. Level Four – Control Tower Radar

*Mission:* Read the competitive airspace.

The control tower radar shows five blips around Nordly's plane. Each blip is one of Porter's forces.

Character missions:
16. **Sato (Tokyo, local competitor CEO):** strong local rivals with loyal customers. *Force: competitive rivalry.*
17. **Felix (Berlin, start-up founder):** says new start-ups enter easily with EU funding. *Force: threat of new entrants.*
18. **Lucas (São Paulo, customer):** uses WhatsApp groups and spreadsheets instead of software. *Force: threat of substitutes.*
19. **Greta (Berlin, enterprise buyer):** demands discounts and custom contracts. *Force: buyer power.*
20. **Mei (Tokyo, distribution partner):** controls access to the big corporate clients. *Force: supplier/partner power.*

Interactive mini-games:
- **Radar sweep:** identify each force and set its strength from low to high for each country. The radar blips grow or shrink.
- **Compare airspaces:** see all three countries' Five Forces side by side and decide which market is most attractive to enter first.
- **Response planning:** choose a response to the strongest force in each market.

*Management theory:* Porter's Five Forces in a new market; task environment.

*Reward:* Radar Commander badge.

## 10. Level Five – Duty-Free Market

*Mission:* Turn local differences into opportunities.

The duty-free shops are full of needs that local competitors are not meeting. Some only exist because the local culture is different.

Character missions:
21. **Rin (Tokyo, office manager):** needs software that supports consensus building and approval chains. *Opportunity: a feature that local rivals do badly.*
22. **Paul (Berlin, IT lead):** will only buy from vendors with EU data hosting. *Opportunity: privacy as a selling point.*
23. **Júlia (São Paulo, shop owner):** runs her business on WhatsApp. *Opportunity: integrate where customers already are.*
24. **Daniel (Berlin, freelancer):** a niche segment ignored by big competitors.
25. **Larissa (São Paulo, employee):** an idea from a local hire that nobody at headquarters thought of. *Lesson: locals discover opportunities that outsiders miss.*

Interactive mini-games:
- **Opportunity scanner:** spot real opportunities among distractions, using what was learned in the earlier zones (culture, law, forces).
- **Shopping basket:** pick a limited number of opportunities to invest in, within the budget.
- **Idea gate:** test each opportunity against three checks: real local need, fits local rules, Nordly can deliver it.

*Management theory:* Opportunity discovery (opportunities come from changes and gaps in the environment, and are found by searching and by local knowledge).

*Reward:* Opportunity Hunter badge.

## 11. Landing Card System

Design collectible **landing cards** inspired by travel arrival cards and boarding passes.

Each card shows:
- Character portrait.
- Name and country.
- Role.
- What Nordly did that caused friction.
- The local rule that was discovered.
- The player's decision (keep, adapt or explain).
- The applied theory.
- Status.

When a mission is completed, animate a stamp reading **"CUSTOMS CLEARED"**.

Create a collection screen showing all 25 landing cards, filterable by country and zone.

## 12. Arrivals Board

Create a realistic digital **arrivals board** that also works as the progress tracker:

| Zone | Rules found | Status |
|---|---|---|
| Passport Control | 0/5 | Boarding |
| Customs Hall | 0/5 | Locked |
| Visa & Legal Office | 0/5 | Locked |
| Control Tower Radar | 0/5 | Locked |
| Duty-Free Market | 0/5 | Locked |
| Flight 3C → Tokyo | – | Holding |
| Flight 3C → Berlin | – | Holding |
| Flight 3C → São Paulo | – | Holding |

Update the board dynamically, with split-flap text transitions and status lights.

## 13. Random Events ("Turbulence")

Add occasional surprise events that connect different theories:
- A key local hire resigns after a culture clash.
- A new law or regulation is announced (legal).
- A local competitor cuts prices (Five Forces).
- A viral social media post criticises Nordly's behaviour (sociocultural).
- The exchange rate changes suddenly (economic).
- Headquarters pushes the old home way of working again.
- A local employee suggests a new opportunity.

The player chooses a response. Earlier decisions change how hard each event is.

## 14. Final Mission – The Landing

After all 25 local rules are discovered, unlock the final mission.

Before landing, all three control towers call in at once with problems in each country. With limited action points, the player must:
- Fix a culture clash in a team.
- Avoid a legal violation.
- Respond to a competitive move.
- Choose which opportunity to pursue first.
- Decide what Nordly keeps as its core and what it adapts.
- Explain the changes to headquarters.

The final challenge must require using knowledge from all five zones, not memorised definitions.

**Output of the game:** at the end, generate Nordly's **Local Landing Playbook**: a one-page summary per country listing the local rules discovered, what Nordly adapts, what it keeps, the main legal checks, the strongest competitive force and the best opportunity. This is the practical tool a real company would take away.

Then play a landing animation for each country that meets the readiness conditions, with celebration music and the message:

> "FLIGHT 3C – CLEARED FOR LANDING."

## 15. Multiple Endings

Four endings, decided per country and overall:
- **Smooth Landing:** accepted locally, legally compliant, strong market position, and still recognisably Nordly.
- **Bumpy Landing:** operating, but culture clashes or legal risks remain.
- **Lost Identity:** accepted locally, but Nordly copied everything and lost what made it special.
- **Diverted:** Nordly ignored local rules and had to leave the market.

Let players revisit missions and improve their decisions.

## 16. Skill Tree

Create an aviation-themed skill tree. Unlocked skills include:
- Environment Scanner (general vs task environment)
- Culture Reader (sociocultural factors)
- Legal Navigator (legal factors)
- Radar Analyst (Five Forces)
- Opportunity Hunter (opportunity discovery)
- Bridge Builder (adapting without losing identity)
- Local Listener (learning from locals)

Each skill includes a short explanation of the related theory.

At the end, show a report of the player's strongest and weakest skills.

## 17. Visual Design

Make it look like a cozy airport strategy game, not a corporate application.

Combine inspiration from airport tycoon games, cozy simulation games, RPG character interactions and Duolingo-style progression.

Use:
- Colourful 2D airport environments.
- Illustrated, diverse local characters.
- Sky blue, navy, lavender, cream and mint green, plus one accent colour per country.
- Multilingual airport signs (Japanese, German, Portuguese) that "translate" as the player learns.
- Fog that lifts as cultural insight grows.
- Arrival cards, customs stamps and luggage tags.
- Flight route animations between Vilnius and the three cities.
- Character speech bubbles.
- Subtle sound effects.
- Smooth transitions and confetti celebrations.

Avoid generic SaaS dashboards, too much text, repetitive multiple-choice quizzes and stereotypical or mocking depictions of any culture.

## 18. Educational Integration

Every mission links to one concept. After each mission, show a short **Captain's Lesson** explaining:
- What went wrong when Nordly brought its home way of working.
- Which local rule was behind it.
- Which theory helps spot this kind of rule.
- How a real company entering a new country could use it.

Keep explanations short and engaging.

Cover all required theories:
- PESTEL: sociocultural factors.
- PESTEL: legal factors.
- General environment vs task environment.
- Porter's Five Forces in a new market.
- Opportunity discovery.

## 19. Technical Requirements

Build a fully working browser-based game.

- Use HTML, CSS and JavaScript (React and TypeScript optional if available).
- Use SVG or lightweight 2D graphics for the airport.
- Make all 25 missions playable.
- Working drag and drop, with click-based alternatives for accessibility.
- Branching dialogue.
- Dynamic statistics per country.
- Zone locking and unlocking.
- Save progress in local storage.
- Working XP, achievements and stamps.
- Sound and music controls.
- A restart option.
- A **classroom demo mode** that unlocks all zones.
- Desktop and mobile layouts.
- No paid APIs or external services.
- No non-working placeholder buttons.

Priorities: a polished airport map, distinct characters, working mini-games and meaningful progression.

If needed, build the five reusable mini-game mechanics first (sort/drag, branching dialogue, stamp/classify, radar slider, pick-within-budget), then use them for the 25 missions.

The final product must feel like a real adventure game in which players learn how a company entering a new country can spot the local rules that decide whether its way of working is accepted.

The airport is the visual metaphor. Spotting local rules is the actual gameplay.
