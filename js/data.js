// AIRSIDE: Flight 3C — game content
// All numbers are simulated game rules, not scientific measurements.
// Legal examples are simplified for the game; real decisions need local legal advice.

const COUNTRIES = {
  JP: { code: "JP", name: "Japan", city: "Tokyo", flag: "🇯🇵", color: "#e8607a", lang: "ja" },
  DE: { code: "DE", name: "Germany", city: "Berlin", flag: "🇩🇪", color: "#f0a92e", lang: "de" },
  BR: { code: "BR", name: "Brazil", city: "São Paulo", flag: "🇧🇷", color: "#25a96b", lang: "pt" }
};

const STATS = [
  { key: "acc", label: "Local staff acceptance", icon: "handshake" },
  { key: "trust", label: "Customer trust", icon: "chat" },
  { key: "legal", label: "Legal compliance", icon: "scales" },
  { key: "market", label: "Market position", icon: "chart" },
  { key: "insight", label: "Cultural insight", icon: "search" },
  { key: "identity", label: "Nordly identity", icon: "compass" }
];

const BASE_STATS = { acc: 35, trust: 35, legal: 40, market: 30, insight: 10, identity: 70 };

const ZONES = [
  {
    id: 1, question: "What's around us?", motto: "Map it", name: "Passport Control", icon: "passport", mechanic: "sort",
    theory: "General vs task environment (PESTEL overview)",
    mission: "Map the environment before entering.",
    signs: { JP: "入国審査", DE: "Passkontrolle", BR: "Controle de Passaportes" },
    badge: { id: "border-scout", name: "Border Scout", icon: "passport" },
    theoryText: "The general environment is made of broad forces that affect every company in a country (PESTEL: Political, Economic, Sociocultural, Technological, Environmental, Legal). The task environment is the specific actors a company deals with directly: customers, competitors, suppliers, partners and regulators. You can often influence the task environment, but you mostly have to adapt to the general one."
  },
  {
    id: 2, question: "How do people behave here?", motto: "Respect it", name: "Customs Hall", icon: "suitcase", mechanic: "customs",
    theory: "PESTEL: sociocultural factors",
    mission: "Discover the sociocultural rules.",
    signs: { JP: "税関", DE: "Zoll", BR: "Alfândega" },
    badge: { id: "customs-expert", name: "Customs Expert", icon: "suitcase" },
    theoryText: "Sociocultural factors are the shared values, habits and expectations in a society: how people show respect, give feedback, build trust, make decisions and treat time. They are tendencies, not rules for every person, but they strongly decide whether a foreign way of working feels acceptable."
  },
  {
    id: 3, question: "What are we allowed to do?", motto: "Obey it", name: "Visa & Legal Office", icon: "scroll", mechanic: "stamp",
    theory: "PESTEL: legal factors",
    mission: "Discover the legal rules that decide what is even allowed.",
    signs: { JP: "法務・ビザ", DE: "Visum & Recht", BR: "Vistos e Jurídico" },
    badge: { id: "visa-navigator", name: "Visa Navigator", icon: "scroll" },
    theoryText: "Legal factors are the laws and regulations of a country: employment law, data protection, tax and invoicing, health and safety. Unlike cultural habits, they are not optional. A practice that is normal at home can be illegal abroad."
  },
  {
    id: 4, question: "Who are we competing with?", motto: "Defend it", name: "Control Tower Radar", icon: "radar", mechanic: "radar",
    theory: "Porter's Five Forces in a new market",
    mission: "Read the competitive airspace.",
    signs: { JP: "管制塔", DE: "Kontrollturm", BR: "Torre de Controle" },
    badge: { id: "radar-commander", name: "Radar Commander", icon: "radar" },
    theoryText: "Porter's Five Forces explain how attractive a market is: rivalry between competitors, the threat of new entrants, the threat of substitutes, the bargaining power of buyers and the bargaining power of suppliers/partners. The same product can face very different forces in different countries."
  },
  {
    id: 5, question: "What can we gain here?", motto: "Win it", name: "Duty-Free Market", icon: "bag", mechanic: "opportunity",
    theory: "Opportunity discovery",
    mission: "Turn local differences into opportunities.",
    signs: { JP: "免税店", DE: "Duty-Free", BR: "Free Shop" },
    badge: { id: "opportunity-hunter", name: "Opportunity Hunter", icon: "bag" },
    theoryText: "Opportunities come from changes and gaps in the environment: unmet needs, new rules, new technology, habits that competitors ignore. They are discovered by actively searching and by using local knowledge. A good opportunity meets a real local need, fits local rules, and is something the company can actually deliver."
  },
  {
    id: 6, question: "Are we ready to land?", motto: "Land it", name: "Runway", icon: "landing", mechanic: "final",
    theory: "All theories combined",
    mission: "Bring Flight 3C in for a smooth landing.",
    signs: { JP: "滑走路", DE: "Landebahn", BR: "Pista" },
    badge: { id: "captain", name: "Landing Captain", icon: "pilot" }
  }
];

// Avatar spec: skin, hair style, hair colour, shirt colour, accessory
// mechanic-specific "task" objects are described in game.js
const CHARACTERS = [
  // ───────────── Zone 1: Passport Control (general vs task environment)
  {
    id: 1, zone: 1, name: "Kenji Watanabe", country: "JP", role: "Job candidate", type: "Employee",
    avatar: { skin: "#f1c9a5", hair: "short", hairColor: "#1d1d26", shirt: "#4a6fa5", acc: "glasses" },
    personality: "Careful, ambitious, thinks long-term",
    expects: "A stable employer with a clear career path",
    reaction: "Nordly's job ads were only in English and only on LinkedIn. Kenji almost didn't apply.",
    intro: "I'd love to join Nordly, but you're competing with every company in Tokyo for engineers like me.",
    rule: "Japan's population is ageing and tech talent is scarce, so hiring is a competition shaped by the general environment, and many candidates value stability and a long-term path.",
    dialogue: {
      prompt: "Kenji looks unsure about Nordly's offer. What do you say?",
      options: [
        { text: "What would make a job at a foreign company feel safe and attractive to you?", best: true, mood: "happy",
          reply: "Honestly? A clear career path, training, and someone in HR who speaks Japanese. The best engineers here have many offers." },
        { text: "We're a hot start-up. The stock options should be enough.", push: true, mood: "neutral",
          reply: "Options are nice, but my family will ask whether Nordly will still be here in five years." },
        { text: "We'll just copy whatever the big Japanese corporations offer.", copy: true, mood: "neutral",
          reply: "Then why would I pick you over them? Your openness is actually what interested me." }
      ]
    },
    task: {
      bins: ["General environment", "Task environment"],
      items: [
        { t: "Ageing population shrinks the pool of young engineers", bin: 0, tag: "S – Sociocultural" },
        { t: "The recruiting agency Nordly hires through", bin: 1, tag: "Partner" },
        { t: "Candidates like Kenji choosing between employers", bin: 1, tag: "Labour market actor" },
        { t: "Slow national economic growth", bin: 0, tag: "E – Economic" }
      ]
    },
    why: "Separating broad trends (ageing population) from actors you can work with (agencies, candidates) shows where Nordly must adapt and where it can act.",
    real: "Before hiring abroad, list the demographic and economic trends you can't change, then design your offer for the specific candidates and partners you can reach."
  },
  {
    id: 2, zone: 1, name: "Hannah Schulz", country: "DE", role: "Potential customer", type: "Customer",
    avatar: { skin: "#f6d7c3", hair: "long", hairColor: "#c98b3b", shirt: "#7b5ea7", acc: "" },
    personality: "Precise, sceptical, fair",
    expects: "Clear answers about data and contracts before buying",
    reaction: "Nordly's sales deck didn't mention data protection at all. Hannah stopped the call after ten minutes.",
    intro: "Before I sign anything: where is my data stored, and who can access it?",
    rule: "In Germany, privacy is a strong social value backed by EU law (GDPR). Customers expect data protection to be explained up front, not after the sale.",
    dialogue: {
      prompt: "Hannah has her arms crossed. How do you respond?",
      options: [
        { text: "Good question. What would you need to see from us to feel confident?", best: true, mood: "happy",
          reply: "A clear data-processing agreement, EU hosting if possible, and a contact person for privacy questions. Then we can talk." },
        { text: "Don't worry, everyone uses cloud tools these days.", push: true, mood: "upset",
          reply: "That is exactly the answer that makes me worry." },
        { text: "We'll rebuild the whole product just for Germany.", copy: true, mood: "neutral",
          reply: "That sounds expensive. I just need transparency, not a different product." }
      ]
    },
    task: {
      bins: ["General environment", "Task environment"],
      items: [
        { t: "EU-wide data-protection law (GDPR)", bin: 0, tag: "L – Legal" },
        { t: "Hannah's company as a potential customer", bin: 1, tag: "Customer" },
        { t: "Strong public attitudes in favour of privacy", bin: 0, tag: "S – Sociocultural" },
        { t: "The data-protection authority that could audit Nordly", bin: 1, tag: "Regulator" }
      ]
    },
    why: "The law and public attitudes are general forces. Hannah and the regulator are specific actors Nordly must talk to directly.",
    real: "Prepare a 'privacy one-pager' in the local language before the first sales meeting in a privacy-sensitive market."
  },
  {
    id: 3, zone: 1, name: "Rafael Costa", country: "BR", role: "Reseller partner", type: "Partner",
    avatar: { skin: "#c98e63", hair: "short", hairColor: "#2b1d14", shirt: "#e0703a", acc: "beard" },
    personality: "Warm, energetic, practical",
    expects: "Prices his clients can plan around",
    reaction: "Nordly sent Rafael a price list in euros only. His clients couldn't budget for it.",
    intro: "Your product is great, but my clients pay in reais. When the exchange rate jumps, they panic.",
    rule: "In Brazil, currency swings and inflation make partners wary of foreign-currency prices. Prices in reais with clear adjustment rules build trust.",
    dialogue: {
      prompt: "Rafael wants to sell Nordly, but something is blocking him.",
      options: [
        { text: "How do your clients usually plan their budgets when prices can change?", best: true, mood: "happy",
          reply: "They want prices in reais, fixed for the year, with an inflation adjustment written in the contract. Predictability sells here." },
        { text: "Euros are more stable. Your clients will get used to it.", push: true, mood: "upset",
          reply: "Then they'll buy from someone who prices in reais." },
        { text: "We'll give big discounts until they say yes.", copy: true, mood: "neutral",
          reply: "Discounts are nice, but the problem is uncertainty, not the price." }
      ]
    },
    task: {
      bins: ["General environment", "Task environment"],
      items: [
        { t: "Exchange rate between the euro and the real", bin: 0, tag: "E – Economic" },
        { t: "Rafael's reseller company", bin: 1, tag: "Partner" },
        { t: "Inflation rate in Brazil", bin: 0, tag: "E – Economic" },
        { t: "The local payment provider Nordly integrates with", bin: 1, tag: "Supplier" }
      ]
    },
    why: "Nordly can't control exchange rates or inflation (general environment), but it can design pricing together with partners and suppliers (task environment).",
    real: "In markets with volatile currencies, price in local currency and agree clear adjustment rules with partners."
  },
  {
    id: 4, zone: 1, name: "Yuki Tanaka", country: "JP", role: "Employee at a local rival", type: "Competitor",
    avatar: { skin: "#f3cfae", hair: "bob", hairColor: "#3a2a4a", shirt: "#2f9c95", acc: "" },
    personality: "Direct, playful, very informal",
    expects: "To be taken seriously as competition",
    reaction: "Nordly's market report said 'no local competition'. Yuki laughed.",
    intro: "My start-up already sells a similar tool in Tokyo. And we use first names and Slack too. Not all of Japan works the same way!",
    rule: "There are strong local rivals, and Tokyo's start-up scene can be as informal as Nordly. Culture is a tendency, not a rule for every person or company.",
    counter: "Breaks the pattern: informal and very direct, like Nordly.",
    dialogue: {
      prompt: "Yuki is surprisingly frank. What do you ask?",
      options: [
        { text: "What do local customers love about your product that we might be missing?", best: true, mood: "happy",
          reply: "Japanese support, fast answers, and we fit how clients approve purchases. Foreign tools often ignore that." },
        { text: "We're bigger in Europe, so we'll beat you anyway.", push: true, mood: "neutral",
          reply: "Europe isn't Tokyo. Good luck!" },
        { text: "So we should act exactly like a traditional Japanese company?", copy: true, mood: "neutral",
          reply: "Ha! That's a stereotype. Talk to real customers instead." }
      ]
    },
    task: {
      bins: ["General environment", "Task environment"],
      items: [
        { t: "Yuki's start-up competing for the same clients", bin: 1, tag: "Competitor" },
        { t: "Government push for digital transformation", bin: 0, tag: "P – Political" },
        { t: "Fast adoption of cloud tools across society", bin: 0, tag: "T – Technological" },
        { t: "The co-working space in Shibuya Nordly rents from", bin: 1, tag: "Supplier" }
      ]
    },
    why: "Competitors sit in the task environment. Policy and technology trends are general forces that shape the whole market, rivals included.",
    real: "Never write 'no competition' in a market report: interview local players before entering."
  },
  {
    id: 5, zone: 1, name: "Lukas Becker", country: "DE", role: "Hosting supplier", type: "Supplier",
    avatar: { skin: "#efd2bd", hair: "short", hairColor: "#6b4a2b", shirt: "#3e5c76", acc: "beard" },
    personality: "Calm, technical, reliable",
    expects: "Long-term contracts and quality over the cheapest price",
    reaction: "Nordly picked the cheapest non-EU hosting. Lukas's local offer was ignored.",
    intro: "My servers cost a bit more, but they're in Frankfurt. Your German customers will ask about that.",
    rule: "Many German buyers prefer data hosted in Germany or the EU, so a local supplier can be worth a higher price.",
    dialogue: {
      prompt: "Lukas offers local hosting at a higher price.",
      options: [
        { text: "How often do your customers ask where their data is hosted?", best: true, mood: "happy",
          reply: "Almost always, especially public sector and bigger companies. 'Hosted in Germany' is a selling point." },
        { text: "Price is all that matters to us.", push: true, mood: "neutral",
          reply: "Then you may save on servers and lose on sales." },
        { text: "We'll move everything to German servers immediately, whatever it costs.", copy: true, mood: "neutral",
          reply: "Maybe start with the customers who need it. No need to panic." }
      ]
    },
    task: {
      bins: ["General environment", "Task environment"],
      items: [
        { t: "Lukas's hosting company", bin: 1, tag: "Supplier" },
        { t: "High energy prices raising data-centre costs", bin: 0, tag: "E – Economic" },
        { t: "Growing expectations for green, low-energy data centres", bin: 0, tag: "E – Environmental" },
        { t: "Other hosting providers bidding for Nordly's contract", bin: 1, tag: "Suppliers" }
      ]
    },
    why: "Energy prices and environmental expectations affect every company. Lukas and rival hosts are suppliers Nordly can negotiate with.",
    real: "Choose suppliers abroad by what local customers value, not only by price."
  },

  // ───────────── Zone 2: Customs Hall (sociocultural)
  {
    id: 6, zone: 2, name: "Aiko Sato", country: "JP", role: "New team member", type: "Employee",
    avatar: { skin: "#f4d3b5", hair: "long", hairColor: "#141018", shirt: "#d97aa0", acc: "" },
    personality: "Thoughtful, observant, quietly brilliant",
    expects: "A chance to share ideas without public confrontation",
    reaction: "In a big meeting, the manager asked 'Any objections?' Aiko stayed silent, then the plan failed for reasons she had noticed.",
    intro: "I had concerns about the plan... but saying them in front of everyone didn't feel right.",
    rule: "In many Japanese teams, disagreement is shared privately and before meetings, and consensus is built in advance (nemawashi). Silence in a meeting isn't agreement.",
    dialogue: {
      prompt: "Aiko looks uncomfortable after the meeting.",
      options: [
        { text: "Would it help if we talked one-on-one before big decisions?", best: true, mood: "happy",
          reply: "Yes! If I can share concerns before the meeting, the meeting itself goes much better." },
        { text: "At Nordly we speak up in meetings. You'll get used to it.", push: true, mood: "upset",
          reply: "...I understand." },
        { text: "Let's stop asking for opinions in meetings at all.", copy: true, mood: "neutral",
          reply: "I do want to give my opinion, just in a different way." }
      ]
    },
    task: {
      items: [
        { t: "Asking 'Any objections?' in a big meeting and treating silence as agreement", ans: "adapt", why: "Collect views one-on-one before the meeting." },
        { t: "Valuing everyone's honest input", ans: "keep", why: "A core value worth keeping in every country." },
        { t: "Making some decisions quickly", ans: "explain", why: "Explain why speed matters, and when there is time for consultation." }
      ]
    },
    why: "Nordly's value (honest input) is good, but its practice (open objections in meetings) doesn't work here. Changing the practice protects the value.",
    real: "In consensus-oriented cultures, hold short one-on-ones before key meetings so people can raise concerns safely."
  },
  {
    id: 7, zone: 2, name: "Takeshi Mori", country: "JP", role: "Senior client", type: "Customer",
    avatar: { skin: "#ecc39f", hair: "grey", hairColor: "#9a9aa5", shirt: "#2c3e63", acc: "tie" },
    personality: "Formal, loyal, values long relationships",
    expects: "Respect for seniority and a senior contact person",
    reaction: "A junior Nordly employee emailed him 'Hey Takeshi!' and sent a contract the next day.",
    intro: "Your young colleague is very energetic. But who at Nordly is actually responsible for our relationship?",
    rule: "Titles and seniority matter in Japanese business relationships. Clients expect formal address (family name + san) and a senior counterpart.",
    dialogue: {
      prompt: "Takeshi is polite, but clearly disappointed.",
      options: [
        { text: "How would you like us to organise the relationship with your company?", best: true, mood: "happy",
          reply: "A senior person from Nordly should meet our director. Your junior colleague can then handle daily work." },
        { text: "We're a flat company, titles don't mean anything to us.", push: true, mood: "upset",
          reply: "To us, they mean you take us seriously." },
        { text: "We'll invent impressive titles for everyone.", copy: true, mood: "neutral",
          reply: "Titles alone won't help. I want to know who decides." }
      ]
    },
    task: {
      items: [
        { t: "Juniors calling senior clients by their first name", ans: "adapt", why: "Use family name + san until invited otherwise." },
        { t: "Treating every client with respect", ans: "keep", why: "A core value. Only the way respect is shown changes." },
        { t: "Nordly's flat internal titles", ans: "explain", why: "Keep them inside Nordly, but explain them and send a senior person to key meetings." }
      ]
    },
    why: "Respect is universal, but how it's shown differs. Adapting forms of address keeps the relationship without changing Nordly's internal culture.",
    real: "Map who the decision-makers are on the client side and match them with someone senior on your side."
  },
  {
    id: 8, zone: 2, name: "Jonas Weber", country: "DE", role: "Software engineer", type: "Employee",
    avatar: { skin: "#f3d8c6", hair: "short", hairColor: "#d2b35f", shirt: "#4b8f5a", acc: "glasses" },
    personality: "Structured, honest, dependable",
    expects: "Agreed plans that don't change overnight",
    reaction: "Nordly changed the release scope the day before launch. Jonas worked all night and is now frustrated.",
    intro: "We agreed on the plan two weeks ago. Then it changed in a chat message at 22:00.",
    rule: "In German teams, plans, punctuality and written agreements are often highly valued. Last-minute changes feel like broken promises.",
    dialogue: {
      prompt: "Jonas is clearly annoyed.",
      options: [
        { text: "What kind of change process would feel fair to you?", best: true, mood: "happy",
          reply: "Agree on a cut-off date. After it, changes go into the next release unless it's an emergency. And write it down." },
        { text: "Start-ups move fast. That's just how it is.", push: true, mood: "upset",
          reply: "Fast and chaotic aren't the same thing." },
        { text: "Fine, we'll plan everything a year ahead.", copy: true, mood: "neutral",
          reply: "That's not what I meant. Just stick to what we agree." }
      ]
    },
    task: {
      items: [
        { t: "Changing the release scope the day before launch", ans: "adapt", why: "Set a cut-off date and keep agreements." },
        { t: "Fast experimentation and learning", ans: "keep", why: "A Nordly strength, as long as it happens within agreed plans." },
        { t: "The 'move fast, fix later' motto", ans: "explain", why: "Explain what it really means, so it doesn't sound like 'chaos is fine'." }
      ]
    },
    why: "Nordly can stay fast and experimental while respecting agreed plans. Reliability builds trust with local staff.",
    real: "When expanding to planning-oriented cultures, write down decisions and introduce clear change deadlines."
  },
  {
    id: 9, zone: 2, name: "Beatriz Lima", country: "BR", role: "Sales lead", type: "Employee",
    avatar: { skin: "#a86f4c", hair: "curly", hairColor: "#24170f", shirt: "#f2b134", acc: "earrings" },
    personality: "Charismatic, persistent, people-first",
    expects: "Time to build relationships before selling",
    reaction: "HQ told her to send the price list in the first email and close deals in one video call.",
    intro: "Here, nobody buys from a stranger. First we have lunch, then we talk business.",
    rule: "In Brazil, trust and personal relationships often come before business. Rushing to the price can feel cold.",
    dialogue: {
      prompt: "Beatriz is frustrated with the sales targets from HQ.",
      options: [
        { text: "What does a good first meeting with a client look like here?", best: true, mood: "happy",
          reply: "Get to know each other, understand their business, maybe meet in person. The price comes later, and the deal is stronger." },
        { text: "Our process works in Europe, so just follow it.", push: true, mood: "upset",
          reply: "Then my pipeline will stay empty." },
        { text: "Let's drop all sales targets in Brazil.", copy: true, mood: "neutral",
          reply: "Targets are fine! They just need to fit a longer sales cycle." }
      ]
    },
    task: {
      items: [
        { t: "Sending the price list in the first email", ans: "adapt", why: "Build the relationship first, then talk price." },
        { t: "Honest, transparent pricing", ans: "keep", why: "A core value: transparency builds trust everywhere." },
        { t: "Nordly's remote-first sales model", ans: "explain", why: "Keep it, but explain it and meet key clients in person." }
      ]
    },
    why: "Transparent pricing (value) stays. The order of the sales conversation (practice) adapts to a relationship-first culture.",
    real: "Adjust sales-cycle targets to local buying habits instead of copying HQ timelines."
  },
  {
    id: 10, zone: 2, name: "Camila Rocha", country: "BR", role: "Product designer", type: "Employee",
    avatar: { skin: "#d6a27a", hair: "bun", hairColor: "#5a3220", shirt: "#8e6cc4", acc: "" },
    personality: "Creative, sensitive, collaborative",
    expects: "Feedback that is honest but kind",
    reaction: "A Vilnius colleague posted 'This design is bad' in a public Slack channel.",
    intro: "I want feedback! But in public, with no 'hello' and no context? It felt like an attack.",
    rule: "In many Brazilian teams, feedback is given warmly and privately, and relationships matter in every message.",
    dialogue: {
      prompt: "Camila is upset about the Slack message.",
      options: [
        { text: "How could we give honest feedback in a way that feels right to you?", best: true, mood: "happy",
          reply: "Message me privately, say what works first, then what to improve. I can take honest feedback, just not public shaming." },
        { text: "It's just how we communicate. Don't take it personally.", push: true, mood: "upset",
          reply: "It's hard not to when the whole team sees it." },
        { text: "We'll stop giving critical feedback in Brazil.", copy: true, mood: "neutral",
          reply: "No! Then I won't improve. Just change the way it's done." }
      ]
    },
    task: {
      items: [
        { t: "Blunt critical feedback posted in a public channel", ans: "adapt", why: "Give critical feedback privately and warmly." },
        { t: "Giving regular, honest feedback", ans: "keep", why: "A core value that helps everyone grow." },
        { t: "Short, to-the-point written messages", ans: "explain", why: "Explain that short messages aren't meant as rude, and add a friendly line." }
      ]
    },
    why: "Honest feedback (value) is kept. Public bluntness (practice) is adapted. That's how Nordly keeps its identity and gains acceptance.",
    real: "Agree team 'feedback rules' across offices: private for critique, public for praise."
  },

  // ───────────── Zone 3: Visa & Legal Office (legal)
  {
    id: 11, zone: 3, name: "Klaus Hoffmann", country: "DE", role: "Works council member", type: "Official",
    avatar: { skin: "#f0cdb6", hair: "grey", hairColor: "#b9b9c0", shirt: "#5b6b7a", acc: "glasses" },
    personality: "Principled, patient, protective of colleagues",
    expects: "To be consulted before changes that affect employees",
    reaction: "Nordly announced a new activity-tracking tool and on-call rota in a Slack message.",
    intro: "In Germany, when a works council exists, some decisions about employees are not made alone. We must be involved.",
    rule: "Where a German company has a works council, it has co-determination rights on topics like working hours and employee monitoring tools.",
    dialogue: {
      prompt: "Klaus has asked for a meeting.",
      options: [
        { text: "Which of our planned changes need your involvement, and how do we start?", best: true, mood: "happy",
          reply: "Monitoring tools and working-time rules, for sure. Bring us in early and we'll find a solution together." },
        { text: "We're a start-up, we can't wait for committees.", push: true, mood: "upset",
          reply: "Then you may have to undo the changes later." },
        { text: "We'll cancel every change for the next year to be safe.", copy: true, mood: "neutral",
          reply: "That's not necessary. Just involve us properly." }
      ]
    },
    task: {
      items: [
        { t: "Introducing a tool that tracks employee activity without involving the works council", ans: "no", why: "Monitoring tools need the works council's agreement." },
        { t: "Changing team working hours with a works council agreement", ans: "allowed", why: "Done properly, with co-determination." },
        { t: "Announcing a new on-call rota by Slack message only", ans: "adapt", why: "Working-time changes need consultation first." }
      ]
    },
    why: "Employment law can turn a normal HQ decision into one that requires formal consultation.",
    real: "Before changing tools or schedules abroad, check which decisions require employee representatives."
  },
  {
    id: 12, zone: 3, name: "Sophie Krüger", country: "DE", role: "Client's privacy officer", type: "Customer",
    avatar: { skin: "#f5dccb", hair: "bob", hairColor: "#7a3f2a", shirt: "#c94f6d", acc: "" },
    personality: "Exact, friendly, thorough",
    expects: "Data handled according to GDPR",
    reaction: "Nordly's privacy policy is in English only, and customer data goes to servers outside the EU.",
    intro: "Our legal team can only approve vendors that clearly follow EU data protection rules.",
    rule: "Under GDPR, personal data needs a legal basis, and transfers outside the EU need proper safeguards.",
    dialogue: {
      prompt: "Sophie sends a long compliance checklist.",
      options: [
        { text: "Which items on the checklist matter most for your approval?", best: true, mood: "happy",
          reply: "The data-processing agreement, where data is stored and transferred, and a clear privacy policy in German." },
        { text: "Can't you just approve us? We're a small company.", push: true, mood: "upset",
          reply: "The rules are the same for everyone." },
        { text: "We'll stop collecting any data at all.", copy: true, mood: "neutral",
          reply: "Your product needs some data. Just handle it lawfully." }
      ]
    },
    task: {
      items: [
        { t: "Storing customer data outside the EU without proper safeguards", ans: "no", why: "Transfers outside the EU need legal safeguards." },
        { t: "Collecting only the data the product needs", ans: "allowed", why: "Data minimisation is exactly what GDPR expects." },
        { t: "A privacy policy only in English", ans: "adapt", why: "Policies should be clear and understandable for local users: add German." }
      ]
    },
    why: "Data protection rules decide whether customers are even allowed to buy from Nordly.",
    real: "Prepare GDPR documents (DPA, hosting details, local-language policy) before selling to EU companies."
  },
  {
    id: 13, zone: 3, name: "Mariana Alves", country: "BR", role: "HR consultant", type: "Official",
    avatar: { skin: "#b97a54", hair: "long", hairColor: "#1f130c", shirt: "#3aa6a0", acc: "earrings" },
    personality: "Organised, honest, a great teacher",
    expects: "Employment that follows Brazilian labour law",
    reaction: "Nordly wanted to use its Lithuanian contract template and skip the '13th salary'.",
    intro: "Brazilian labour law (the CLT) is detailed. If you hire people here, you follow it.",
    rule: "Brazilian employment follows the CLT labour law, including a mandatory 13th-month salary for employees.",
    dialogue: {
      prompt: "Mariana is reviewing Nordly's hiring plan.",
      options: [
        { text: "What are the most common mistakes foreign companies make when hiring here?", best: true, mood: "happy",
          reply: "Wrong contracts, forgetting the 13th salary, and calling employees 'freelancers'. Get those right and you're on a good path." },
        { text: "Our Lithuanian contracts are fine everywhere.", push: true, mood: "upset",
          reply: "Not in Brazil, I'm afraid." },
        { text: "Let's not hire anyone in Brazil, then.", copy: true, mood: "neutral",
          reply: "You can! You just need to do it the Brazilian way." }
      ]
    },
    task: {
      items: [
        { t: "Skipping the 13th-month salary for employees", ans: "no", why: "It's mandatory for employees in Brazil." },
        { t: "Offering meal vouchers as an extra benefit", ans: "allowed", why: "A common and welcome benefit." },
        { t: "Using Nordly's Lithuanian contract template", ans: "adapt", why: "Contracts must follow Brazilian labour law." }
      ]
    },
    why: "What counts as a normal employment package differs by law. Copying HQ contracts can be illegal.",
    real: "Work with a local HR or legal partner before the first hire in a new country."
  },
  {
    id: 14, zone: 3, name: "Hiroshi Kato", country: "JP", role: "Legal advisor", type: "Official",
    avatar: { skin: "#efc7a3", hair: "short", hairColor: "#2a2a2a", shirt: "#55606e", acc: "glasses" },
    personality: "Calm, precise, quietly humorous",
    expects: "Working-hours rules to be respected",
    reaction: "Nordly's launch plan assumed 'whatever overtime it takes', and nobody tracks hours.",
    intro: "Japan has strict rules on working hours and overtime. Tracking time isn't optional.",
    rule: "In Japan, overtime requires a formal labour-management agreement and must be paid, and employers must track working hours.",
    dialogue: {
      prompt: "Hiroshi reviews the launch schedule.",
      options: [
        { text: "How should we plan the launch so it stays within the rules?", best: true, mood: "happy",
          reply: "Agree overtime limits formally, record hours, and plan the launch with enough people. It's possible." },
        { text: "Everyone works extra before a launch. It's normal.", push: true, mood: "upset",
          reply: "Normal for you, maybe. Here it's a legal risk." },
        { text: "We'll ban all overtime forever.", copy: true, mood: "neutral",
          reply: "Not necessary. Just follow the rules." }
      ]
    },
    task: {
      items: [
        { t: "Expecting unlimited unpaid overtime before launches", ans: "no", why: "Overtime must be agreed and paid." },
        { t: "Overtime set out in a formal labour-management agreement and paid", ans: "allowed", why: "That's the legal way to do it." },
        { t: "Not tracking employees' working hours", ans: "adapt", why: "Employers must record working time." }
      ]
    },
    why: "A start-up habit (heroic overtime) collides with labour law. Legal factors set hard limits on how Nordly can work.",
    real: "Add working-time rules to your launch checklist in each country."
  },
  {
    id: 15, zone: 3, name: "Ana Ferreira", country: "BR", role: "Accountant", type: "Partner",
    avatar: { skin: "#c48b63", hair: "bun", hairColor: "#2e1f16", shirt: "#4f7fd1", acc: "glasses" },
    personality: "Punctual, data-driven, very organised",
    expects: "Deadlines kept and numbers correct",
    reaction: "Nordly sends PDF invoices from its Lithuanian system and assumes GDPR covers Brazil.",
    intro: "I'm always on time and I love spreadsheets. Please don't assume every Brazilian is relaxed about deadlines!",
    rule: "Brazil requires official electronic invoices (nota fiscal) and has its own data protection law (LGPD). And many Brazilians are very punctual: culture is a tendency, not a rule.",
    counter: "Breaks the pattern: extremely punctual and process-driven.",
    dialogue: {
      prompt: "Ana has a list of problems, sorted by priority.",
      options: [
        { text: "Which issue should we fix first, and what's the deadline?", best: true, mood: "happy",
          reply: "Invoicing first: without a valid nota fiscal, clients can't pay you. Then LGPD. I've made you a timeline." },
        { text: "Brazilian bureaucracy is too complicated, we'll skip it.", push: true, mood: "upset",
          reply: "Then you won't get paid. It's that simple." },
        { text: "We'll let you decide everything about Brazil.", copy: true, mood: "neutral",
          reply: "I'll help, but Nordly needs to own its decisions." }
      ]
    },
    task: {
      items: [
        { t: "Sending only PDF invoices from Nordly's Lithuanian system", ans: "adapt", why: "Brazil requires official electronic invoices (nota fiscal)." },
        { t: "Paying local taxes through a registered local entity or partner", ans: "allowed", why: "The correct way to operate." },
        { t: "Assuming GDPR compliance automatically covers Brazil's LGPD", ans: "adapt", why: "GDPR helps, but LGPD has its own requirements." }
      ]
    },
    why: "Tax and data rules are country-specific. Even a well-prepared EU company must adapt.",
    real: "Check invoicing and data-protection rules before your first sale, not after."
  },

  // ───────────── Zone 4: Control Tower Radar (Five Forces)
  {
    id: 16, zone: 4, name: "Sato Hiroko", country: "JP", role: "CEO of a local rival", type: "Competitor",
    avatar: { skin: "#f2cbaa", hair: "bob", hairColor: "#202024", shirt: "#a23b52", acc: "" },
    personality: "Strategic, confident, loyal to her clients",
    expects: "Nordly to underestimate her",
    reaction: "Nordly's plan assumed it could win Tokyo with its European product as it is.",
    intro: "Our clients have worked with us for ten years. Why would they switch to you?",
    rule: "Competitive rivalry in Tokyo is high: established local rivals have long-term, loyal client relationships.",
    dialogue: {
      prompt: "Sato is polite but confident.",
      options: [
        { text: "What do you think clients still find missing in this market?", best: true, mood: "happy",
          reply: "Ha, you're asking your competitor? Fine: integrations with global tools. We're weaker there." },
        { text: "Our product is simply better.", push: true, mood: "neutral",
          reply: "Better in Europe. Here, relationships decide." },
        { text: "Maybe we should just become a copy of your company.", copy: true, mood: "neutral",
          reply: "Then clients have no reason to switch." }
      ]
    },
    task: {
      force: "Competitive rivalry", forceIndex: 0, level: 2,
      levelWhy: "Several established local rivals with loyal clients make rivalry high.",
      responses: [
        { t: "Differentiate with global integrations local rivals lack, and partner with a respected local firm", best: true, why: "Competes where rivals are weak instead of head-on." },
        { t: "Start a price war", why: "Rivals with loyal clients can survive longer than a newcomer." },
        { t: "Ignore them; our product is better", why: "Underestimating local rivals is a classic market-entry mistake." }
      ]
    },
    why: "High rivalry means Nordly must find a clear difference instead of competing on the same terms.",
    real: "Rate each force before entering. Where rivalry is high, enter through a niche or a partner."
  },
  {
    id: 17, zone: 4, name: "Felix Neumann", country: "DE", role: "Start-up founder", type: "Competitor",
    avatar: { skin: "#f4d6c2", hair: "curly", hairColor: "#9c6b3c", shirt: "#3b8ea5", acc: "" },
    personality: "Fast, ambitious, well-funded",
    expects: "To copy Nordly's features within months",
    reaction: "Nordly thought being first in Berlin was enough.",
    intro: "With EU and German start-up funding, we can build a tool like yours in six months.",
    rule: "The threat of new entrants in Berlin is high: funding is available and software is easy to copy.",
    dialogue: {
      prompt: "Felix is openly planning to compete.",
      options: [
        { text: "What would make it hard for you to win our customers?", best: true, mood: "happy",
          reply: "If you had deep integrations, German support and long-term contracts, I'd go after someone else." },
        { text: "You'll never catch up with us.", push: true, mood: "neutral",
          reply: "We'll see." },
        { text: "Let's merge so there's no competition.", copy: true, mood: "neutral",
          reply: "Interesting, but premature!" }
      ]
    },
    task: {
      force: "Threat of new entrants", forceIndex: 1, level: 2,
      levelWhy: "Available funding and easy-to-copy software make the threat of new entrants high.",
      responses: [
        { t: "Build switching value: integrations, German-language support and long-term contracts", best: true, why: "Makes it costly for customers to switch to a newcomer." },
        { t: "Lobby to block new start-ups", why: "Unrealistic and damages Nordly's reputation." },
        { t: "Give the product away for free", why: "Burns cash without building loyalty." }
      ]
    },
    why: "When entry is easy, Nordly needs customer loyalty and switching costs, not just a first-mover advantage.",
    real: "In markets with easy entry, invest early in local service and integrations that are hard to copy."
  },
  {
    id: 18, zone: 4, name: "Thiago Souza", country: "BR", role: "Small business owner", type: "Customer",
    avatar: { skin: "#9c6644", hair: "short", hairColor: "#140c08", shirt: "#e4572e", acc: "beard" },
    personality: "Resourceful, busy, price-conscious",
    expects: "Something easier than what he already uses",
    reaction: "Nordly assumed small businesses would happily pay for its software.",
    intro: "I run everything with WhatsApp groups and a spreadsheet. It's free and it works.",
    rule: "The threat of substitutes in Brazil is high: free tools like WhatsApp and spreadsheets already do 'good enough' work.",
    dialogue: {
      prompt: "Thiago is happy with his current tools.",
      options: [
        { text: "What's the most annoying part of running things on WhatsApp?", best: true, mood: "happy",
          reply: "Things get lost in chats. If your tool worked WITH WhatsApp, I'd try it." },
        { text: "Spreadsheets are outdated. You need real software.", push: true, mood: "upset",
          reply: "My spreadsheet has worked for ten years." },
        { text: "We'll turn our product into a free spreadsheet.", copy: true, mood: "neutral",
          reply: "Then what's the point of you?" }
      ]
    },
    task: {
      force: "Threat of substitutes", forceIndex: 2, level: 2,
      levelWhy: "Free, familiar tools are strong substitutes for small businesses.",
      responses: [
        { t: "Integrate with WhatsApp and import spreadsheets so switching is easy", best: true, why: "Works with the substitute instead of fighting it." },
        { t: "Tell customers their tools are outdated", why: "Insulting customers' habits doesn't make them switch." },
        { t: "Wait until customers come to us", why: "With strong substitutes, they won't." }
      ]
    },
    why: "A substitute isn't always a competitor's product. Sometimes it's the customer's own habit.",
    real: "Ask 'what do customers do today instead of buying us?' before entering a market."
  },
  {
    id: 19, zone: 4, name: "Greta Fischer", country: "DE", role: "Enterprise purchasing lead", type: "Customer",
    avatar: { skin: "#f6dccc", hair: "long", hairColor: "#e3c27a", shirt: "#405d8a", acc: "glasses" },
    personality: "Tough negotiator, fair, detail-oriented",
    expects: "Discounts and custom contract terms",
    reaction: "Nordly's sales team either said yes to everything or refused to talk.",
    intro: "We're a large company. We expect a discount, custom terms and German-language support.",
    rule: "Buyer power in Berlin is medium: big buyers negotiate hard, but few vendors offer EU hosting and German support.",
    dialogue: {
      prompt: "Greta opens with a list of demands.",
      options: [
        { text: "Which of these terms matter most to your company?", best: true, mood: "happy",
          reply: "German support and EU hosting are essential. The discount is... negotiable." },
        { text: "Our prices and terms are the same for everyone.", push: true, mood: "upset",
          reply: "Then we'll ask your competitors." },
        { text: "We'll accept all your demands.", copy: true, mood: "neutral",
          reply: "...That was easier than expected. Are you sure that's sustainable?" }
      ]
    },
    task: {
      force: "Buyer power", forceIndex: 3, level: 1,
      levelWhy: "Big buyers negotiate hard, but few vendors meet their requirements, so their power is medium.",
      responses: [
        { t: "Offer tiered packages and a reference-customer programme, but hold the core price", best: true, why: "Gives buyers choice without giving away value." },
        { t: "Accept every custom demand", why: "Custom deals for everyone destroy margins and focus.", identity: -5 },
        { t: "Refuse to negotiate at all", why: "Ignores the real buyer power in this market." }
      ]
    },
    why: "Knowing buyer power helps Nordly decide how much to negotiate.",
    real: "Find out what buyers can't get elsewhere, and protect it in negotiations."
  },
  {
    id: 20, zone: 4, name: "Mei Nakamura", country: "JP", role: "Distribution partner", type: "Partner",
    avatar: { skin: "#f0c8a4", hair: "bun", hairColor: "#2b1e24", shirt: "#6c4f9c", acc: "earrings" },
    personality: "Well-connected, strategic, demanding",
    expects: "A fair, long-term partnership",
    reaction: "Nordly's sales team tried to call her clients directly, behind her back.",
    intro: "I introduce you to the big corporate clients. Without me, those doors stay closed.",
    rule: "Partner/supplier power in Tokyo is high: a few well-connected distributors control access to large corporate clients.",
    dialogue: {
      prompt: "Mei is not happy about the cold calls.",
      options: [
        { text: "How can we build a partnership that works well for both of us?", best: true, mood: "happy",
          reply: "Shared goals, regular meetings, and no going around me. Then I'll open the right doors." },
        { text: "We don't need middlemen.", push: true, mood: "upset",
          reply: "Good luck getting a meeting, then." },
        { text: "We'll give you exclusive rights to Japan forever.", copy: true, mood: "neutral",
          reply: "Generous... but you'd lose all flexibility." }
      ]
    },
    task: {
      force: "Supplier/partner power", forceIndex: 4, level: 2,
      levelWhy: "Few well-connected distributors control access to big clients.",
      responses: [
        { t: "Build a long-term partnership with shared goals, while slowly building direct relationships", best: true, why: "Respects the partner's power and reduces dependence over time." },
        { t: "Go around Mei and cold-call her clients", why: "Destroys trust with the gatekeeper." },
        { t: "Give her exclusive rights forever", why: "Makes Nordly completely dependent." }
      ]
    },
    why: "When partners control access, the relationship itself becomes a strategic asset.",
    real: "In relationship-driven markets, invest in a few strong partners rather than many weak ones."
  },

  // ───────────── Zone 5: Duty-Free Market (opportunity discovery)
  {
    id: 21, zone: 5, name: "Rin Yamamoto", country: "JP", role: "Office manager", type: "Customer",
    avatar: { skin: "#f5d1b3", hair: "long", hairColor: "#3b2b2b", shirt: "#e48fb0", acc: "" },
    personality: "Efficient, kind, tired of paperwork",
    expects: "Tools that fit how her company approves things",
    reaction: "Foreign tools keep ignoring Japanese approval chains.",
    intro: "Every purchase here needs several approvals. No foreign tool handles that well.",
    rule: "Japanese approval chains and consensus-building are a local need that foreign tools often ignore: an opportunity.",
    dialogue: {
      prompt: "Rin shows you her approval spreadsheet.",
      options: [
        { text: "Can you show me how an approval moves through your company?", best: true, mood: "happy",
          reply: "Of course! From team to manager to finance, each with a digital stamp. It takes days." },
        { text: "Approval chains slow everything down. Just remove them.", push: true, mood: "upset",
          reply: "That's not how it works here." },
        { text: "We'll build whatever any client asks for.", copy: true, mood: "neutral",
          reply: "Hmm, that sounds unfocused." }
      ]
    },
    task: {
      budget: 3,
      ideas: [
        { t: "Approval-chain workflow with digital stamps", cost: 2, need: true, rules: true, can: true, clue: "Rin's team does this every day." },
        { t: "Translate the app into Japanese", cost: 1, need: true, rules: true, can: true, clue: "Users prefer tools in Japanese." },
        { t: "A national TV advertising campaign", cost: 3, need: true, rules: true, can: false, clue: "Very expensive for a newcomer." },
        { t: "Remove all approval steps to 'liberate' teams", cost: 1, need: false, rules: true, can: true, clue: "Nobody asked for this." }
      ]
    },
    why: "A cultural difference (approval chains) became a product opportunity that local rivals don't serve well.",
    real: "Look for local habits that global tools ignore. They're often the best opportunities."
  },
  {
    id: 22, zone: 5, name: "Paul Richter", country: "DE", role: "IT lead", type: "Customer",
    avatar: { skin: "#efd0bb", hair: "short", hairColor: "#3d2b1f", shirt: "#2f6d5a", acc: "beard" },
    personality: "Cautious, loyal once convinced",
    expects: "Privacy and reliability as standard",
    reaction: "Nordly treated privacy as a legal burden, not a selling point.",
    intro: "We only buy from vendors with EU data hosting. Most foreign tools fail that test.",
    rule: "Strict privacy expectations in Germany create an opportunity: privacy can be a selling point, not just a cost.",
    dialogue: {
      prompt: "Paul lists his requirements.",
      options: [
        { text: "If we met all your requirements, what would you be willing to pay for?", best: true, mood: "happy",
          reply: "Certified EU hosting and support in German. We'd pay more for that." },
        { text: "Privacy rules are just red tape.", push: true, mood: "upset",
          reply: "For us, they're the first filter." },
        { text: "We'll do anything to win you.", copy: true, mood: "neutral",
          reply: "I'd prefer you did a few things very well." }
      ]
    },
    task: {
      budget: 3,
      ideas: [
        { t: "EU-only hosting option with certification", cost: 2, need: true, rules: true, can: true, clue: "Paul's first requirement." },
        { t: "German-language support line", cost: 1, need: true, rules: true, can: true, clue: "Buyers want help in German." },
        { t: "Selling customer usage data to advertisers", cost: 1, need: false, rules: false, can: true, clue: "Would break privacy rules and trust." },
        { t: "Opening five offices across Germany at once", cost: 3, need: false, rules: true, can: false, clue: "Far beyond Nordly's resources." }
      ]
    },
    why: "Legal and sociocultural factors can create opportunities, not only barriers.",
    real: "Turn strict local requirements into a quality signal that weaker competitors can't match."
  },
  {
    id: 23, zone: 5, name: "Júlia Santos", country: "BR", role: "Shop owner", type: "Customer",
    avatar: { skin: "#b07650", hair: "curly", hairColor: "#3b2416", shirt: "#f28c8c", acc: "earrings" },
    personality: "Friendly, mobile-first, busy",
    expects: "Tools that work on her phone and with WhatsApp",
    reaction: "Nordly's product only works well on a desktop computer.",
    intro: "My customers order on WhatsApp and pay with Pix. My whole business is on my phone!",
    rule: "Brazilian small businesses run on WhatsApp and instant Pix payments: a clear opportunity for mobile-first integration.",
    dialogue: {
      prompt: "Júlia is serving customers while she talks.",
      options: [
        { text: "What would save you the most time every day?", best: true, mood: "happy",
          reply: "Orders from WhatsApp going straight into one list, and Pix payments matched automatically." },
        { text: "You should use a computer for business.", push: true, mood: "upset",
          reply: "I don't have time to sit at a desk!" },
        { text: "We'll build a new app just for you.", copy: true, mood: "neutral",
          reply: "Just make it work with what I already use." }
      ]
    },
    task: {
      budget: 3,
      ideas: [
        { t: "WhatsApp integration for orders", cost: 2, need: true, rules: true, can: true, clue: "Her customers already order there." },
        { t: "Instant payments via Pix", cost: 1, need: true, rules: true, can: true, clue: "Pix is how her customers pay." },
        { t: "A desktop-only version with more features", cost: 1, need: false, rules: true, can: true, clue: "She runs everything on her phone." },
        { t: "Marketing messages sent without customers' opt-in", cost: 1, need: false, rules: false, can: true, clue: "Breaks data-protection rules (LGPD)." }
      ]
    },
    why: "Local technology habits (WhatsApp, Pix) show exactly where the opportunity is.",
    real: "Study which apps locals already use daily, and integrate with them."
  },
  {
    id: 24, zone: 5, name: "Daniel Braun", country: "DE", role: "Freelance designer", type: "Customer",
    avatar: { skin: "#f2d4bf", hair: "messy", hairColor: "#5b3a24", shirt: "#ef8354", acc: "" },
    personality: "Spontaneous, flexible, hates rigid plans",
    expects: "Flexible tools without long contracts",
    reaction: "Nordly assumed all German customers want long, detailed contracts.",
    intro: "I'm German and I hate rigid plans! Freelancers like me need flexibility, not 12-month contracts.",
    rule: "Freelancers in Germany are an overlooked segment that values flexibility. Not every German customer fits the 'planning' pattern.",
    counter: "Breaks the pattern: spontaneous and allergic to long-term plans.",
    dialogue: {
      prompt: "Daniel laughs at Nordly's enterprise contract.",
      options: [
        { text: "What would a perfect tool for freelancers like you look like?", best: true, mood: "happy",
          reply: "Monthly plan, cancel any time, and invoices that work for German taxes. That's it!" },
        { text: "All German customers want long contracts.", push: true, mood: "upset",
          reply: "Well, I'm German, and I don't." },
        { text: "We'll make a separate company just for freelancers.", copy: true, mood: "neutral",
          reply: "That's a bit much. Just give me a flexible plan." }
      ]
    },
    task: {
      budget: 3,
      ideas: [
        { t: "Flexible monthly plan for freelancers", cost: 1, need: true, rules: true, can: true, clue: "Exactly what Daniel asked for." },
        { t: "Invoice template that fits German tax rules", cost: 2, need: true, rules: true, can: true, clue: "Freelancers must invoice correctly." },
        { t: "Mandatory 12-month contracts", cost: 1, need: false, rules: true, can: true, clue: "Freelancers want the opposite." },
        { t: "A full accounting software suite", cost: 3, need: true, rules: true, can: false, clue: "Too big for Nordly to build now." }
      ]
    },
    why: "Looking past stereotypes revealed a whole segment that competitors ignore.",
    real: "Segment each new market by real needs, not by national clichés."
  },
  {
    id: 25, zone: 5, name: "Larissa Oliveira", country: "BR", role: "Customer success manager", type: "Employee",
    avatar: { skin: "#c08a64", hair: "long", hairColor: "#2a1a10", shirt: "#5aa9e6", acc: "" },
    personality: "Creative, connected, proactive",
    expects: "HQ to listen to local ideas",
    reaction: "HQ sent a playbook from Vilnius and ignored her ideas.",
    intro: "I have an idea nobody at HQ thought of. Will anyone listen?",
    rule: "Local employees spot opportunities outsiders miss. Listening to them is part of opportunity discovery.",
    dialogue: {
      prompt: "Larissa has a notebook full of ideas.",
      options: [
        { text: "Tell me your idea. What have you noticed that we haven't?", best: true, mood: "happy",
          reply: "Clients here learn from each other. A mentor network and local community events would grow us faster than ads." },
        { text: "Please just follow the HQ playbook.", push: true, mood: "upset",
          reply: "Then why did you hire someone local?" },
        { text: "You decide everything in Brazil from now on.", copy: true, mood: "neutral",
          reply: "I'd love more say, but we need a shared direction." }
      ]
    },
    task: {
      budget: 3,
      ideas: [
        { t: "Larissa's idea: a Portuguese-speaking client mentor network", cost: 1, need: true, rules: true, can: true, clue: "Clients learn from each other here." },
        { t: "Local customer community events", cost: 2, need: true, rules: true, can: true, clue: "Relationships drive growth here." },
        { t: "Copy the HQ playbook word for word", cost: 1, need: false, rules: true, can: true, clue: "Ignores local knowledge." },
        { t: "Only hire Lithuanian staff for Brazil", cost: 2, need: false, rules: true, can: false, clue: "Loses local knowledge and language." }
      ]
    },
    why: "The best opportunity came from a local employee. Discovery is a team activity.",
    real: "Give local staff a real channel to propose ideas to HQ."
  }
];

const FORCE_NAMES = ["Competitive rivalry", "Threat of new entrants", "Threat of substitutes", "Buyer power", "Supplier/partner power"];
const LEVELS = ["Low", "Medium", "High"];

const EVENTS = [
  {
    id: "resign", title: "A key local hire wants to resign", stat: "acc",
    text: "After another culture clash, a talented local employee in {city} hands in a resignation letter.",
    options: [
      { t: "Meet privately, listen, and fix the cause of the clash", cost: 10, fx: { acc: 8, insight: 4 } },
      { t: "Offer a big raise to make them stay", cost: 25, fx: { acc: 3 } },
      { t: "Let them go. People come and go.", cost: 0, fx: { acc: -10, trust: -3 } }
    ]
  },
  {
    id: "law", title: "New regulation announced", stat: "legal",
    text: "The government in {country} announces a new rule on employee data. It starts in three months.",
    options: [
      { t: "Hire a local legal advisor to prepare now", cost: 15, fx: { legal: 10 } },
      { t: "Ask HQ's lawyer in Vilnius to check it", cost: 5, fx: { legal: 3 } },
      { t: "Wait and see if anyone enforces it", cost: 0, fx: { legal: -12 } }
    ]
  },
  {
    id: "price", title: "A local competitor cuts prices", stat: "market",
    text: "A local rival in {city} cuts prices by 30% to block Nordly's entry.",
    options: [
      { t: "Show customers the value only Nordly offers", cost: 10, fx: { market: 6, trust: 3 } },
      { t: "Match the price cut", cost: 25, fx: { market: 3, identity: -3 } },
      { t: "Do nothing", cost: 0, fx: { market: -10 } }
    ]
  },
  {
    id: "viral", title: "A viral post criticises Nordly", stat: "trust",
    text: "A post in {country} goes viral: 'Foreign start-up treats local staff like robots'.",
    options: [
      { t: "Respond honestly, apologise for real mistakes and show what's changing", cost: 5, fx: { trust: 8, acc: 3 } },
      { t: "Pay for positive ads to drown it out", cost: 20, fx: { trust: -2 } },
      { t: "Ignore it", cost: 0, fx: { trust: -10 } }
    ]
  },
  {
    id: "fx", title: "Exchange-rate shock", stat: "market",
    text: "The local currency in {country} suddenly drops 15% against the euro.",
    options: [
      { t: "Keep local prices stable for current customers", cost: 15, fx: { trust: 8, market: 3 } },
      { t: "Raise prices immediately", cost: 0, fx: { trust: -8, market: -3 } },
      { t: "Pause sales until things calm down", cost: 0, fx: { market: -8 } }
    ]
  },
  {
    id: "hq", title: "HQ pushes the old way again", stat: "acc",
    text: "A new manager from Vilnius tells the {city} team: 'We do it the Nordly way, no exceptions.'",
    options: [
      { t: "Coach the manager on the local rules you discovered", cost: 5, fx: { acc: 8, identity: 2 } },
      { t: "Let local staff ignore the manager", cost: 0, fx: { acc: 2, identity: -5 } },
      { t: "Back the manager: one way of working everywhere", cost: 0, fx: { acc: -10, identity: 5 } }
    ]
  },
  {
    id: "idea", title: "A local employee suggests an opportunity", stat: "market",
    text: "A local employee in {city} spots a customer need nobody at HQ noticed.",
    options: [
      { t: "Give them a small budget to test it", cost: 10, fx: { market: 8, acc: 4 } },
      { t: "Add it to the HQ backlog", cost: 0, fx: { acc: -3 } },
      { t: "Say it's not part of the plan", cost: 0, fx: { acc: -6, market: -2 } }
    ]
  }
];

const FINAL_CALLS = [
  {
    country: "JP", title: "Tokyo tower: culture clash",
    text: "An HQ manager criticised Aiko's team in a public meeting. The team has gone silent.",
    options: [
      { t: "Apologise privately and agree team feedback norms", ap: 2, fx: { JP: { acc: 10, identity: 2 } } },
      { t: "Replace the manager immediately", ap: 3, fx: { JP: { acc: 4, identity: -4 } } },
      { t: "Ignore it, they'll get over it", ap: 0, fx: { JP: { acc: -12 } } }
    ]
  },
  {
    country: "DE", title: "Berlin tower: legal risk",
    text: "A new employee-monitoring tool is scheduled to launch tomorrow. The works council hasn't been involved.",
    options: [
      { t: "Pause the launch and consult the works council", ap: 2, fx: { DE: { legal: 12, acc: 4 } } },
      { t: "Cancel the tool completely", ap: 1, fx: { DE: { legal: 6, market: -3 } } },
      { t: "Launch anyway", ap: 0, fx: { DE: { legal: -15, acc: -6 } } }
    ]
  },
  {
    country: "BR", title: "São Paulo tower: competitor attack",
    text: "A local rival cuts prices by 30% and tells clients Nordly 'doesn't understand Brazil'.",
    options: [
      { t: "Show your WhatsApp and Pix integrations and your local team", ap: 2, fx: { BR: { market: 10, trust: 4 } } },
      { t: "Match the price cut", ap: 2, fx: { BR: { market: 3, identity: -4 } } },
      { t: "Do nothing", ap: 0, fx: { BR: { market: -10 } } }
    ]
  },
  {
    country: "ALL", title: "All towers: choose the first opportunity",
    text: "You can fund one opportunity right now. Which market gets it?",
    options: [
      { t: "Tokyo: approval-chain workflow", ap: 2, fx: { JP: { market: 10, trust: 4 } } },
      { t: "Berlin: certified EU hosting", ap: 2, fx: { DE: { market: 10, trust: 4 } } },
      { t: "São Paulo: WhatsApp integration", ap: 2, fx: { BR: { market: 10, trust: 4 } } }
    ]
  },
  {
    country: "ALL", title: "HQ: what do we keep?",
    text: "The CEO asks: 'Should we drop radical honesty everywhere because it causes friction?'",
    options: [
      { t: "Keep honesty as a core value; adapt how it's delivered in each country", ap: 2, fx: { ALL: { identity: 10, acc: 4 } } },
      { t: "Drop it everywhere to avoid conflict", ap: 1, fx: { ALL: { identity: -15, acc: 3 } } },
      { t: "Force the same blunt style everywhere", ap: 0, fx: { ALL: { acc: -8, identity: 4 } } }
    ]
  },
  {
    country: "ALL", title: "HQ: share what you learned",
    text: "HQ needs to understand the local rules before the next expansion.",
    options: [
      { t: "Run a workshop where local staff present their rules to HQ", ap: 2, fx: { ALL: { insight: 6, acc: 4 } } },
      { t: "Email the CEO a short summary", ap: 1, fx: { ALL: { insight: 2 } } },
      { t: "Don't bother, HQ is busy", ap: 0, fx: { ALL: { acc: -4 } } }
    ]
  }
];

const FINAL_AP = 10;

const SKILLS = [
  { id: "env", name: "Environment Scanner", icon: "passport", zone: 1, text: "You can separate broad forces (PESTEL) from the specific actors you deal with (task environment)." },
  { id: "culture", name: "Culture Reader", icon: "suitcase", zone: 2, text: "You spot sociocultural rules: how respect, feedback, time and trust work locally." },
  { id: "legal", name: "Legal Navigator", icon: "scroll", zone: 3, text: "You check what local law allows before importing a home practice." },
  { id: "radar", name: "Radar Analyst", icon: "radar", zone: 4, text: "You rate Porter's Five Forces for each new market and respond to the strongest one." },
  { id: "opp", name: "Opportunity Hunter", icon: "bag", zone: 5, text: "You find opportunities in local gaps that meet a need, fit the rules and are doable." },
  { id: "bridge", name: "Bridge Builder", icon: "bridge", requires: ["culture"], text: "You keep core values and adapt practices, so Nordly is accepted without losing itself." },
  { id: "listener", name: "Local Listener", icon: "ear", requires: ["env"], text: "You learn local rules by asking locals good questions instead of guessing." }
];

const ACHIEVEMENTS = [
  { id: "first-stamp", name: "First Stamp", icon: "stamp", text: "Clear your first character." },
  { id: "perfect", name: "Flawless Landing Card", icon: "perfect", text: "Finish a mission with a perfect score." },
  { id: "listener10", name: "Good Listener", icon: "ear", text: "Ask the best question to 10 characters." },
  { id: "storm", name: "Storm Chaser", icon: "storm", text: "Handle 3 turbulence events." },
  { id: "pattern", name: "Pattern Breaker", icon: "puzzle", text: "Meet all 3 characters who break cultural stereotypes." },
  { id: "bridge", name: "Bridge Builder", icon: "bridge", text: "Land with Nordly identity at 50+ in every country." },
  { id: "smooth", name: "Smooth Operator", icon: "landing", text: "Get a Smooth Landing in all three countries." },
  ...ZONES.map(z => ({ id: z.badge.id, name: z.badge.name, icon: z.badge.icon, text: "Complete the " + z.name + "." }))
];

// ───────────────────────────── Expansion budget: what the money can buy (one purchase per country)
const INVESTMENTS = [
  { id: "advisor", icon: "advisor", name: "Hire a local advisor", cost: 30, fx: { insight: 8, acc: 4 }, perk: "hint",
    effect: "+8 cultural insight, +4 staff acceptance. Your next mission in this city shows which question a local would ask.",
    theory: "Opportunity discovery: insiders spot local gaps faster than outsiders." },
  { id: "translate", icon: "translate", name: "Translate & localise materials", cost: 20, fx: { acc: 5, trust: 5 },
    effect: "+5 staff acceptance, +5 customer trust.",
    theory: "PESTEL · sociocultural: language and tone signal respect." },
  { id: "legal", icon: "scales", name: "Legal & compliance review", cost: 25, fx: { legal: 10 }, perk: "legalShield",
    effect: "+10 legal compliance. The next turbulence event in this city can't hit twice as hard.",
    theory: "PESTEL · legal: check local law before importing a home practice." },
  { id: "research", icon: "search", name: "Market research sprint", cost: 20, fx: { insight: 12, market: 3 },
    effect: "+12 cultural insight (clears the fog), +3 market position.",
    theory: "General vs task environment: scan before you act." },
  { id: "partner", icon: "partner", name: "Local partnership", cost: 40, fx: { trust: 10, market: 6 },
    effect: "+10 customer trust, +6 market position: a partner softens rivalry and new-entrant pressure.",
    theory: "Porter's Five Forces: alliances reduce competitive pressure." },
  { id: "reserve", icon: "reserve", name: "Crisis reserve", cost: 15, fx: {}, perk: "reserve",
    effect: "Pays the next turbulence response in this city automatically.",
    theory: "Task environment: be ready for actors you can't control." }
];

// ───────────────────────────── Terminal announcements (every 3 minutes while music is on)
// Placeholders: {city} current destination, {zone} next zone, {gate} gate number, {done} rules discovered
const ANNOUNCEMENTS = [
  "Ladies and gentlemen, this is the final call for passengers on Flight 3C to {city}. Please proceed immediately to gate {gate}.",
  "Flight 3C to {city} is now boarding at gate {gate}. Passengers in group A, please have your boarding passes ready.",
  "Passengers are reminded not to leave baggage unattended. Unattended baggage may be removed and destroyed.",
  "Will passenger Nordly, travelling to {city}, please return to the {zone}. Passenger Nordly to the {zone}, please.",
  "Attention please. Flight 3C to {city} is delayed while the crew checks local rules. We apologise for any inconvenience.",
  "This is a security announcement. Please keep your personal belongings with you at all times.",
  "Good afternoon. Passengers for Flight 3C are kindly requested to have their passports and landing cards ready for inspection.",
  "Attention all passengers. The {zone} is now open. Please follow the signs and listen to the locals.",
  "Ladies and gentlemen, Flight 3C has discovered {done} of 25 local rules. Thank you for flying curiously.",
  "This is a gate change announcement. Flight 3C to {city} will now depart from gate {gate}.",
  "Passengers are reminded that smoking is not permitted anywhere in the terminal.",
  "Welcome to the terminal. Free wifi is available throughout the building. Please remember: adapt your practices, keep your values.",
  "Would the passenger who left a laptop at the {zone} security checkpoint please contact the information desk.",
  "Last call. The duty-free market closes for Flight 3C passengers in ten minutes. Please make your final purchases."
];

// ───────────────────────────── Cabin-crew congratulations, one per zone
// Placeholders: {city} city of the character you just cleared, {next} next zone name
const CREW_MESSAGES = {
  1: "Ladies and gentlemen, on behalf of the whole crew, congratulations! You have cleared Passport Control, with your final stamp in {city}. You asked “What's around us?” and mapped the general and task environment, the first step of every safe landing. Please remain seated while we prepare your next zone: {next}.",
  2: "Ladies and gentlemen, the captain has switched off the seatbelt sign: the Customs Hall is cleared! In {city} and beyond you asked “How do people behave here?” and learned which practices to adapt and which values to keep. Please collect your belongings and proceed to {next}.",
  3: "Good news from the cabin: the Visa & Legal Office has stamped every document. You answered “What are we allowed to do?” before importing home habits, and that is exactly how compliant companies land. Your connecting zone, {next}, is now boarding.",
  4: "Ladies and gentlemen, the control tower confirms clear skies. You read all five forces on the radar and answered “Who are we competing with?” with confidence, finishing in {city}. Please fasten your seatbelts for {next}.",
  5: "Congratulations from all of us on board! The Duty-Free Market is cleared. You asked “What can we gain here?” and found real local opportunities: needed, allowed and doable. The runway lights are on: please proceed to {next}.",
  6: "Ladies and gentlemen, welcome to your destination! Flight 3C has landed. You asked “Are we ready to land?” and brought Nordly in across three cultures. On behalf of the captain and crew, thank you for flying curiously, and we hope to see you on your next expansion."
};
