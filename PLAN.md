# Team Passport: project plan

**Case: Growing across borders.** A start-up grows from 5 to 25 people and hires Gen Z staff in three countries. New people don't know who does what, information gets lost between offices, the founders still do everything, and motivation drops.

**Our solution:** every person who joins the company gets a **Team Passport**. Roles, goals, feedback and communication are presented as passport pages, stamps, visas and office "weather". The course theories are the *mechanics* of the app, not labels on tabs, so a user can see the models working.

## Why it stands out

Most teams will build a dashboard with an org chart, an OKR list, a feedback form and a chat. Ours uses one metaphor that matches the case title (borders → passports), and every feature reacts to what the user does.

## Theory → feature

| Theory | Feature | What the user sees happen |
|---|---|---|
| **Fayol**: division of work, unity of command | **My role** page: one role, exactly one manager | The app refuses a second boss and explains why |
| **Fayol**: authority; founders still do everything | **Founder handover board** | Dragging a founder task onto a role lowers the "founder load" meter |
| **OKRs** | **Visas**: 1–3 key results per person, linked to a team objective | The visa fills up as progress is logged |
| **ADKAR** | Passport pages = Awareness, Desire, Knowledge, Ability, Reinforcement | The new hire earns a stamp per stage during onboarding |
| **Situational leadership** | Weekly 30-second check-in (confidence + motivation) | The manager view suggests Directing / Coaching / Supporting / Delegating |
| **Hawthorne → psychological safety** | Anonymous **office weather** per country (☀️ ⛅ 🌧️) | Each office's mood is shown, and nobody is named |
| **Lewin / Kotter** | Company timeline from 5 to 25 people | Unfreeze → Change → Refreeze, with Kotter's 8 steps as milestones |

## Decide before class

1. **Hero user:** a Gen Z new hire in another country, on day 1, plus one founder view.
2. **2-minute demo story:** write it first and build only what it needs. Example: *Maya joins in Lisbon, gets her passport, sees her one boss, accepts her visas, checks in feeling unsure, and her manager is told to coach. The founder hands off hiring, and the load meter drops.*
3. **Fictional company:** name, product, 3 countries (for example Lithuania, Portugal, Germany), and about 25 people with roles.
4. **Look and feel:** passport colours, a stamp style, one font.
5. **Who builds what:** one screen each (Passport, Manager/check-in, Founder/handover, Timeline).
6. **Cut list:** no real logins, chat or backend. Data lives in the browser, and a fake "switch user" menu is enough.

## Tech

Plain HTML + CSS + JavaScript, with data saved in the browser (localStorage). There's nothing to install, and it opens by double-clicking `index.html`.

## Class plan (8:40–11:50)

| Time | What |
|---|---|
| 8:40–9:00 | Agree on the demo story, split the screens |
| 9:00–10:45 | Build |
| 10:45–11:20 | Connect everything, polish the demo path only |
| 11:20–11:50 | Rehearse the 2-minute demo and the theory explanation |

## Backup metaphors

- **Airport / departures board:** roles as gates, changes as flights.
- **Greenhouse:** people as plants growing through stages.
