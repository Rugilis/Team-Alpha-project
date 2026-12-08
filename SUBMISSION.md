# AIRSIDE: Flight 3C · Submission

## 1. Challenge: code and title

- **Title:** AIRSIDE: Flight 3C (*Know the customs before you land.*)
- **Topic:** One way of working, many cultures
- **Code:** the full source code is in the public repository below. It is plain HTML, CSS and JavaScript with no build step:
  - `index.html`
  - `css/style.css`
  - `js/data.js`
  - `js/icons.js`
  - `js/game.js`

  Download it as a ZIP: https://github.com/Rugilis/Team-Alpha-project/archive/refs/heads/main.zip

## 2. Link to the final app

**https://rugilis.github.io/Team-Alpha-project/**

This link works once the repository owner (Rugilis) turns on GitHub Pages:
1. Open **Settings**, then **Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then **Save**.

The site goes live after 1–2 minutes. Until then, you can play the game by downloading the ZIP and double-clicking `index.html`.

## 3. Public GitHub repository

**https://github.com/Rugilis/Team-Alpha-project**

## 4. Build log: the course model inside the app

### The model: the organisation's external environment

The app is built on one course model: **analysing a company's external environment before entering a new market**. It has three layers, plus a final decision step:

1. **General environment** (PESTEL). These are broad forces that affect every company in a country. The app focuses on the two forces that decide whether a *way of working* is accepted: **sociocultural** (how people behave) and **legal** (what is allowed).
2. **Task environment** (Porter's Five Forces). These are the specific actors the company deals with directly: rivals, new entrants, substitutes, buyers and suppliers/partners.
3. **Opportunity discovery.** Gaps and changes in the environment become chances to win, if they meet a local need, fit local rules and can be delivered.
4. **Decision.** Adapt *practices*, keep *core values*. All three layers combine into an entry decision for each country.

In the app the model is called **the six-zone airport journey**. Each zone is one step of the model. Each step is phrased as a question the user must answer, in a fixed logical order, from broad to specific to action:

| Zone (what the user sees) | Guiding question | Course model step |
|---|---|---|
| 01 Passport Control | What's around us? | General vs task environment (PESTEL overview) |
| 02 Customs Hall | How do people behave here? | PESTEL: **sociocultural** factors |
| 03 Visa & Legal Office | What are we allowed to do? | PESTEL: **legal** factors |
| 04 Control Tower Radar | Who are we competing with? | **Porter's Five Forces** |
| 05 Duty-Free Market | What can we gain here? | **Opportunity discovery** |
| 06 Runway | Are we ready to land? | All steps combined: the market-entry decision |

**Why this order is logical.** You can't judge competitors before you know which environment you are in. You can't spot opportunities before you know the cultural and legal limits. You can't land before all of these are answered. The game enforces this: each zone unlocks only when the previous one is cleared.

### Where the user sees the model

**1. On the airport map (first screen)**
- The six numbered buildings are the six model steps, in order.
- Hovering over a zone, or tapping it on a phone, shows its question and the theory behind it.
- The row of chips under the map spells out the chain: Map it, Respect it, Obey it, Defend it, Win it, Land it.
- The fog over the airport lifts as **cultural insight** grows, so the user can *see* the environment becoming clearer.

**2. In each zone panel**
- A theory tag, plus a "What is this theory?" box with the definition.

**3. As the actual gameplay (each mini-game is the model)**

| Zone | What the user does | Model step |
|---|---|---|
| Passport Control | Sorts factors into **General environment** vs **Task environment** | General vs task environment |
| Customs Hall | Sorts home habits into **Keep: core value / Adapt: local practice / Explain to locals** | Sociocultural factors |
| Visa & Legal Office | Stamps practices **ALLOWED / NEEDS ADAPTING / NOT ALLOWED** | Legal factors |
| Control Tower Radar | Rates each of the **five forces** Low/Medium/High on a radar chart, then picks a response to the strongest force | Five Forces |
| Duty-Free Market | Invests a limited budget in ideas, which are then checked for **local need**, **fits rules** and **can deliver** | Opportunity discovery |
| Runway | Spends 10 action points on tower calls that need knowledge from every zone | The final market-entry decision |

**4. In the feedback**
- **Captain's Lesson** after every mission explains which part of the model the user just applied.
- **Six stats per country** show the effect: staff acceptance, customer trust, legal compliance, market position, cultural insight and Nordly identity.
- **Turbulence events** hit harder when a stat is low, showing that a weak environment analysis has consequences.

**5. In the records and output**
- **Landing cards** (passport pages) list the friction, the local rule, the decision and the **theory** for each of the 25 characters.
- **Expansion Budget treasury:** each investment names the model step behind it, for example "PESTEL · legal" or "Five Forces: alliances reduce pressure".
- **Skill tree & report:** one skill per model step, with the strongest and weakest areas.
- **Playbook (market-entry brief):** the final, printable output, built from the user's own decisions. For each country it lists the PESTEL general environment, task-environment actors, practices to adapt, values to keep, legal checks, the strongest competitive force and the best opportunities.

**6. In the guidance**
- **How to play** (the flight briefing) has a zone guide listing every question.
- A **cabin-crew popup** after each cleared zone repeats the question and theory that zone taught.

### In one sentence

AIRSIDE turns the course's external-environment model into an airport journey: **map the environment (PESTEL, general vs task) → respect the culture → obey the law → read the Five Forces → discover opportunities → land**. The user sees the model as the map's six zones, plays it as six mini-games, and takes it away as a market-entry Playbook.
