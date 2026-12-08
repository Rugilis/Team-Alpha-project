export const zones = [
  ['Check-in Hall','Check-in Chaos','Organizational Architect','Restore role clarity','check-in'],
  ['Employee Lounge','The Silent Lounge','Culture Builder','Make it safe to speak up','lounge'],
  ['Control Tower','Control Tower Crisis','Delegation Pilot','Give decisions an owner','tower'],
  ['Departure Gates','Wrong Destination','Global Navigator','Connect Vilnius, Berlin and Madrid','gates'],
  ['International Runway','Turbulence Ahead','Change Captain','Help the team adopt change','runway'],
];

export const stats = ['Employee motivation','Role clarity','Communication quality','Productivity','Founder energy','Change readiness'];

type MissionRow = [string,string,string,string,string,string,string[],string,number[]];
const rows: MissionRow[] = [
  ['Lukas','LT','Operations coordinator','Methodical and candid','Process mapping','“Both managers say their request comes first. If I pick wrong, one of them will blame me.”',['Operations lead → sole reporting manager','Product lead → separate reporting manager','Both managers → independent priorities'],'Fayol · Unity of command',[1,2]],
  ['Emma','DE','Customer researcher','Curious and observant','Customer interviews','“I can interview customers, but the tickets in my queue read like engineering tasks.”',['Customer discovery → interview and synthesize','Platform engineering → repair authentication','Finance → reconcile invoices'],'Fayol · Division of work',[1,3]],
  ['Jonas','LT','Support lead','Pragmatic and steady','Service recovery','“I’m measured on resolution time, but I need an approval for every €15 credit.”',['Authorize credits up to €50 and audit weekly','Keep the target and require founder sign-off','Allow unlimited credits with no review'],'Fayol · Authority and responsibility',[1,4]],
  ['Sofia','ES','Content designer','Inventive and warm','Localization','“I wrote the new Spanish guide. Berlin just told me they were writing the same thing.”',['Madrid owns localization, Berlin reviews technical accuracy','Both offices publish their own guides','Ask both teams to restart with the same brief'],'Fayol · Division of work',[1,3]],
  ['Matas','LT','Procurement specialist','Careful and dependable','Vendor evaluation','“We missed a supplier deadline while my request waited in the founder’s inbox.”',['Delegate routine purchases within a published cap','Move approvals to a weekly founder meeting','Split the purchase into several founder requests'],'Fayol · Authority and responsibility',[4,3]],
  ['Ieva','LT','Data analyst','Quiet and rigorous','Finding patterns','“My forecast caught a serious shortfall, but the work disappeared into a slide.”',['Ask how she wants recognition and credit her specific contribution','Give everyone the same vague praise','Reward only people who present results live'],'Hawthorne studies · Recognition',[0,5]],
  ['Noah','DE','QA engineer','Thoughtful and anxious','Fault isolation','“I missed a test case and hid it. I’m scared the team will stop trusting me.”',['Thank him for reporting it and review the process together','Promise nobody will ever be accountable','Name and shame him at the next meeting'],'Psychological safety · Learning from errors',[0,2]],
  ['Lucia','ES','Product designer','Direct and imaginative','Prototyping','“I think the release will confuse users. Last time I disagreed, the room went silent.”',['Invite evidence, thank dissent and explain the final decision','Wait until everyone agrees before deciding','Ask her to save all disagreement for after launch'],'Psychological safety · Respectful dissent',[0,2]],
  ['Oliver','DE','Remote developer','Reserved and generous','Technical writing','“I see decisions after the meeting ends. The time slot overlaps with school pickup.”',['Collect written input before decisions and rotate meeting times','Ask him to catch up with recordings on his own','Hold the same meeting twice with separate decisions'],'Hawthorne studies · Social relationships',[0,2]],
  ['Greta','LT','People coordinator','Patient and outspoken','Facilitation','“We already sent feedback. Nobody ever told us what happened to it.”',['Offer an anonymous route and publish themes and follow-up actions','Collect named responses in a shared spreadsheet','Open a new survey and keep all results private forever'],'Psychological safety · Feedback loops',[0,5]],
  ['Mateo','ES','Sales trainee','Enthusiastic and bold','Customer rapport','“I have my first live demo tomorrow. Can you help me figure out what to practice?”',['Directing → provide a script, clear steps and checkpoints','Delegating → leave the first demo entirely to him','Supporting → offer encouragement alone'],'Situational leadership · Directing',[3,0]],
  ['Mia','DE','Senior engineer','Independent and exacting','System design','“I’ve led three migrations. I’m spending longer explaining small edits than making them.”',['Delegating → agree on outcomes and give her autonomy','Directing → require approval for every edit','Coaching → repeat the basics before every decision'],'Situational leadership · Delegating',[4,1]],
  ['Daniel','ES','Growth associate','Resourceful and discouraged','Campaign testing','“I know some of the tools. After two failed launches, I’m not sure I can run another.”',['Coaching → practice weak spots together and explain the reasoning','Delegating → assign the whole launch without support','Directing → forbid questions until the launch ends'],'Situational leadership · Coaching',[0,3]],
  ['Amelie','DE','Account manager','Empathetic and diligent','Client negotiation','“I can run the renewal, but after a difficult call I need a sounding board.”',['Supporting → listen and let her choose the approach','Directing → read a script to her word for word','Delegating → refuse any discussion about the renewal'],'Situational leadership · Supporting',[0,4]],
  ['Tomas','LT','Co-founder','Committed and exhausted','Strategic partnerships','“My approval queue has 37 requests. I haven’t called a partner in two weeks.”',['Route routine choices to leads and escalate material risks','Approval queue → founder reviews every request overnight','Remove every escalation threshold'],'Fayol · Delegation and authority',[4,3]],
  ['Emilija','LT','Marketing lead','Energetic and analytical','Growth experiments','“Everyone says growth matters. Do you mean more trials, or customers who actually stay?”',['Improve onboarding → raise seven-day activation from 42% to 60%','Improve onboarding → run more meetings','Improve onboarding → feel more aligned'],'OKRs · Measurable key results',[1,3]],
  ['Felix','DE','Integration engineer','Precise and helpful','API integration','“The interface changed on Monday. We got the news on Thursday, after shipping.”',['Vilnius API team → shared change log and Berlin integration alerts','Vilnius API team → publish only to the sales channel','Vilnius API team → wait for the next monthly all-hands'],'International coordination · Communication routes',[2,3]],
  ['Carmen','ES','Sales lead','Ambitious and persuasive','Revenue strategy','“My team gets rewarded for signups. Support wants fewer low-fit customers.”',['Shared goal → increase activated customers who match the target profile','Sales goal → maximize raw signups regardless of fit','Support goal → prohibit sales from contacting new prospects'],'OKRs · Shared outcomes',[1,2]],
  ['Paul','DE','Project coordinator','Sociable and stretched','Cross-office planning','“Our three offices spend Tuesday reading status reports aloud to each other.”',['Async status update → shared notes, meeting only for unresolved decisions','Daily meeting → read the same status in every office','Private inbox → keep status updates between local managers'],'International communication · Channel choice',[2,3]],
  ['Aiste','LT','Onboarding specialist','Warm and meticulous','Customer education','“Am I judged by how many demos I run or whether customers can work independently?”',['Individual key result → lift first-week self-service completion from 45% to 65%','Individual key result → attend all onboarding meetings','Individual key result → improve onboarding somehow'],'OKRs · Individual alignment',[1,0]],
  ['Laura','LT','Finance analyst','Skeptical and careful','Cost analysis','“What exactly breaks if we keep the current approval rules?”',['Explain the reason with examples of delays and invite questions','Assign practice drills before explaining the reason','Threaten a penalty for asking why'],'ADKAR · Awareness',[5,2]],
  ['Hugo','ES','Partnerships manager','Independent and skeptical','Partner relations','“I understand the change. I don’t see why I should give up the system I built.”',['Discuss his concerns and enlist him in a pilot with real input','Repeat the same memo more loudly','Require public agreement before hearing his concerns'],'ADKAR · Desire',[5,0]],
  ['Ben','DE','Platform developer','Curious and patient','Automation','“I want to use the new workflow. Where do I start?”',['Teach the new steps with a worked example','Explain the business case a third time','Measure compliance before providing instructions'],'ADKAR · Knowledge',[5,3]],
  ['Monika','LT','Delivery lead','Determined and reflective','Delivery planning','“I can explain the new procedure, but I get stuck when I try it with live requests.”',['Offer coached practice with a sample request and rapid feedback','Send a second copy of the manual','Give her more live requests and remove support'],'ADKAR · Ability',[5,3]],
  ['Elena','ES','Support specialist','Practical and friendly','Customer triage','“When it gets busy we all slip back to the old queue. Nobody mentions it afterward.”',['Reinforce new habits with reminders, visible wins and a regular review','Run one more kickoff and then stop tracking adoption','Expand the old queue so it is easier to switch back'],'ADKAR · Reinforcement',[5,0]],
];

export const people = rows.map(([name,country,job,personality,strength,story,choices,theory,impact],id) => ({
  id, name,country,job,personality,strength,story,choices,theory,impact,zone:Math.floor(id/5),
  experience: ['Developing','Experienced','Advanced'][id%3],
  motivation: 32+(id*7)%46,
}));
export const countries: Record<string,string> = {LT:'🇱🇹 Lithuania',DE:'🇩🇪 Germany',ES:'🇪🇸 Spain'};
export const lewin = ['Unfreeze','Change','Refreeze'];
export const kotter = ['Create urgency','Build a guiding coalition','Form a strategic vision','Enlist volunteers','Remove barriers','Generate short-term wins','Sustain acceleration','Institute change'];
export const skills = [
  ['Role Architect','Fayol links clear roles to authority and one reporting line.',3],
  ['Delegation Master','Transfer authority alongside accountability and escalation limits.',5],
  ['Active Listener','Invite concerns, acknowledge them and follow through.',7],
  ['Culture Builder','Recognition and respectful dissent help people contribute.',10],
  ['Leadership Navigator','Adjust direction and support to the specific task.',15],
  ['OKR Specialist','Define a qualitative objective and measurable results.',17],
  ['International Communicator','Choose channels and timing that fit each office.',20],
  ['Change Strategist','Diagnose individual barriers and sustain the new behavior.',25],
] as const;
export const events = [
  ['A colleague considers resigning','Ask what is driving the decision and agree on follow-up','Offer a generic perk without asking what happened',0],
  ['The founder is overloaded again','Delegate low-risk approvals with explicit limits','Ask the founder to work later',4],
  ['Two managers give conflicting orders','Agree on one accountable manager and communicate priorities','Let each manager continue independently',1],
  ['Madrid misses a critical update','Log the decision and notify the responsible office','Wait for the next company-wide meeting',2],
  ['Activation misses its target','Review the data and test a change to onboarding','Replace the target with a count of meetings',3],
  ['The team resists a policy','Identify the barrier and offer a small supported pilot','Ask for immediate compliance without discussion',5],
  ['The old workflow returns','Review adoption and reinforce the new routine','Declare the change finished and stop checking',5],
] as const;
export const finale = [
  ['Two managers request incompatible releases','Assign one release owner and publicize the priority','Let both managers proceed',1],
  ['The founder has a queue of urgent approvals','Delegate routine calls and escalate only high-risk exceptions','Keep every decision with the founder',4],
  ['A junior colleague notices a release risk','Hear the concern before committing and thank them for raising it','Debate the concern after departure',0],
  ['Berlin and Madrid optimize competing metrics','Agree on a shared activation result with one measure','Let each office report whichever number looks better',3],
  ['Vilnius misses a change to the launch plan','Publish the decision and alert the owners asynchronously','Wait for next week’s stand-up',2],
  ['The team understands the new process but cannot apply it','Run a short supported rehearsal and check adoption','Send a reminder about the purpose of the change',5],
] as const;

export const lessons = [
  'One reporting manager resolves priorities. Product can still request work through a shared queue.',
  'Specialization gives Emma ownership of interviews and lets engineering own implementation.',
  'A bounded credit limit gives Jonas authority over the outcome he is measured on.',
  'Separate creation and review so both offices contribute without duplicating production.',
  'A spend limit frees the founder for strategic decisions while preserving a clear escalation path.',
  'Specific recognition shows which contribution mattered. Ask how the person wants it shared.',
  'Separate reporting a mistake from reviewing its causes. Set a follow-up action so learning changes the process.',
  'Inviting evidence before deciding makes disagreement useful and shows that raising concerns is safe.',
  'Written input lets people contribute across schedules and gives absent teammates the same decision record.',
  'A safe channel reduces the cost of speaking up. A visible response shows the team that feedback leads somewhere.',
  'A first-time performer needs concrete steps and quick checkpoints before trying the task alone.',
  'An experienced engineer can own the approach once outcomes and escalation boundaries are clear.',
  'Daniel needs both technical guidance and encouragement after setbacks. Practice provides both.',
  'Amelie knows the task. Listening and offering a sounding board restores confidence without taking over.',
  'Route decisions by risk and domain expertise so the founder spends time on genuinely consequential choices.',
  'The objective sets direction. The activation metric gives all offices the same test of progress.',
  'One durable change log records the update. A targeted alert reaches the integration owners in time to act.',
  'A shared activation measure gives sales and support a reason to improve onboarding together.',
  'Asynchronous status frees meeting time. Use live conversation for decisions that truly need discussion.',
  'The individual result measures customer independence and directly supports the company objective.',
  'A concrete example explains why the change is necessary before asking the team to adopt it.',
  'Participation in a genuine pilot lets Hugo shape the change and decide whether it solves his concerns.',
  'Worked examples turn willingness into procedural knowledge employees can apply to a real request.',
  'Coached practice develops ability. Observe where the employee gets stuck and give feedback there.',
  'Reminders, visible wins and a regular review make it easier for the new routine to persist under pressure.',
];

export const officePractice = [
  'Publish ownership and escalation rules in one place both offices can find.',
  'Make the response visible across offices without exposing anyone who gave private feedback.',
  'Agree on a checkpoint and verify the approach still fits as skill and confidence change.',
  'Keep the goal, owner and decision record visible to Vilnius, Berlin and Madrid.',
  'Run a small pilot across offices and check whether the new routine holds under pressure.',
];

export const finalResponses = [
  'Pause both releases and publish a temporary priority',
  'Triage approvals and postpone the lowest-risk requests',
  'Collect the concern immediately and pause the risky work',
  'Pause local targets for the release and publish one shared priority',
  'Send a targeted alert to the missing office now',
  'Give teams a temporary checklist and reserve follow-up coaching',
];
