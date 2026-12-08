import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Airport, {Plane} from './Airport';
import {countries,events,finale,finalResponses,kotter,lessons,lewin,officePractice,people,skills,stats,zones} from './missions';
import TerminalExercise from './TerminalExercise';
import './style.css';

type Save = { cleared:number[]; stats:number[]; budget:number; actions:number; xp:number; demo:boolean; events:number; eventOrder:number[]; pending:boolean; ending:string; changeStages:number; mistakes:number; finaleScores:number[]; exercises:number[] };
function eventDeck() {
  const deck=events.map((_,i)=>i);
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}
const initial = (demo=false):Save => ({cleared:[], stats:[42,28,34,40,36,31],budget:18,actions:9,xp:0,demo,events:0,eventOrder:eventDeck(),pending:false,ending:'',changeStages:0,mistakes:0,finaleScores:[],exercises:[]});
const storageKey='startup-airlines-flight-025';
function load():Save|null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    return saved && Array.isArray(saved.cleared) && Array.isArray(saved.stats) ? {...initial(),...saved} : null;
  } catch {return null;}
}
const clamp=(value:number)=>Math.max(0,Math.min(100,value));
const adjust=(values:number[],changes:Record<number,number>)=>values.map((value,i)=>clamp(value+(changes[i]??0)));
const reorder=(count:number,seed:number)=>Array.from({length:count},(_,i)=>(i+seed)%count).reverse();
const flags:Record<string,string>={LT:'🇱🇹',DE:'🇩🇪',ES:'🇪🇸'};
const skin=['#bd7f5e','#f2bf95','#e7a079','#9e6650','#f4cca7'];
const hair=['#2d253b','#8b5138','#593c57','#c48742','#343a4b'];
function Avatar({id,large=false,mood='neutral'}:{id:number;large?:boolean;mood?:string}) {
  const bg=['#e3d8fb','#ffe5b8','#d0edda','#f6d2cf','#cce6ff'][id%5];
  return <svg className={`avatar ${large?'large':''}`} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="14" fill={bg}/><path d="M7 64c1-14 10-19 25-19s24 5 25 19" fill={['#58568b','#617f85','#9a536e','#6b729f'][id%4]}/>
    <path d="M25 42h14v11H25z" fill={skin[id%5]}/><ellipse cx="32" cy="31" rx="15" ry="17" fill={skin[id%5]}/>
    <path d={['M16 31C8 8 44 3 48 24l-3 10-4-15c-10 8-18 6-25 12','M16 34C9 10 34 3 47 17l2 19-9-10-4-9c-10 13-15 10-20 17','M16 32C10 24 11 8 24 10c6-11 24-3 25 9l-3 14-5-13-21 1Z','M16 36C3 9 44 1 50 21l-1 24-7 1 2-23-12-5-13 9 2 17-6-2Z'][id%4]} fill={hair[(id*3)%5]}/>
    <circle cx="26" cy="32" r="1.6" fill="#263049"/><circle cx="38" cy="32" r="1.6" fill="#263049"/>
    {id%4===0&&<path d="M21 29h9v7h-9zm13 0h9v7h-9zm-4 3h4" fill="none" stroke="#42405b" strokeWidth="1.4"/>}
    <path d={mood==='happy'?'M28 39q4 5 8 0':mood==='concerned'?'M28 41q4-5 8 0':'M29 40h6'} fill="none" stroke="#723f4c" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}
function App() {
  const [saved]=useState(load);
  const [game,setGame]=useState<Save>(saved??initial());
  const [started,setStarted]=useState(false);
  const [panel,setPanel]=useState('map');
  const [zone,setZone]=useState(0);
  const [person,setPerson]=useState<number|null>(null);
  const [dialogue,setDialogue]=useState('');
  const [selection,setSelection]=useState<number|null>(null);
  const [lesson,setLesson]=useState('');
  const [wrong,setWrong]=useState('');
  const [order,setOrder]=useState<string[]>([]);
  const [stage,setStage]=useState(0);
  const [finalActions,setFinalActions]=useState(8);
  const [sound,setSound]=useState(()=>localStorage.getItem('flight-025-muted')==='false');
  const [music,setMusic]=useState(false);
  const [boarding,setBoarding]=useState(false);
  const [notice,setNotice]=useState('');
  const [dragging,setDragging]=useState<number|null>(null);
  const [confirmRestart,setConfirmRestart]=useState(false);
  const [audio,setAudio]=useState<AudioContext|null>(null);
  const counts=zones.map((_,i)=>game.cleared.filter(id=>Math.floor(id/5)===i).length);
  const firstOpen=counts.findIndex(count=>count<5);
  const unlocked=game.demo||firstOpen===-1?4:firstOpen;
  const employee=person===null?null:people[person];
  const nextEmployee=people.find(p=>p.zone===zone&&!game.cleared.includes(p.id));
  const canDepart=game.cleared.length===25 && game.changeStages===2;
  useEffect(()=>{if(started)localStorage.setItem(storageKey,JSON.stringify(game));},[game,started]);
  useEffect(()=>{localStorage.setItem('flight-025-muted',String(!sound));},[sound]);
  function play(notes:number[],force=false) {
    if(!sound&&!force)return;
    const context=audio??new AudioContext();
    if(!audio)setAudio(context);
    void context.resume();
    notes.forEach((note,i)=>{
      const oscillator=context.createOscillator(), gain=context.createGain(), time=context.currentTime+i*.14;
      oscillator.frequency.value=note;
      gain.gain.setValueAtTime(.055,time);
      gain.gain.exponentialRampToValueAtTime(.001,time+.23);
      oscillator.connect(gain); gain.connect(context.destination);
      oscillator.start(time); oscillator.stop(time+.24);
    });
  }
  useEffect(()=>{
    if(!music||!sound||!audio)return;
    const interval=window.setInterval(()=>play(boarding?[440,554,659,880]:[262,330,392,330]),3900);
    return ()=>window.clearInterval(interval);
  },[music,sound,audio,boarding]);
  function start(mode:'new'|'continue'|'demo') {
    const next=mode==='continue'?load()??initial():initial(mode==='demo');
    setGame(next); setZone(Math.max(0,zones.findIndex((_,i)=>next.cleared.filter(id=>Math.floor(id/5)===i).length<5)));
    setStarted(true); setPanel('map'); setPerson(null); setConfirmRestart(false);
    play([392,523,659]);
  }
  function navigate(next:string) {setPanel(next);setPerson(null);setNotice('');}
  function openMission(id:number) {
    window.scrollTo(0,0);
    setPerson(id);setPanel('mission');setDialogue('');setSelection(null);setLesson('');setWrong('');setDragging(null);
  }
  function resolveMission() {
    if(!employee||selection===null||game.actions<1||game.budget<(employee.zone===4?3:2))return;
    const cost=employee.zone===4?3:2;
    const [primary,secondary]=employee.impact;
    if(selection!==0){
      setGame(previous=>({...previous,actions:previous.actions-1,budget:previous.budget-cost,mistakes:previous.mistakes+1,stats:adjust(previous.stats,{[primary]:-3,[secondary]:-1})}));
      setWrong(`${employee.name}: “That still leaves my original problem unresolved. Can we try a different intervention?”`);
      setSelection(null);play([247,196]);return;
    }
    const already=game.cleared.includes(employee.id);
    const count=game.cleared.length+1;
    setGame(previous=>({...previous,actions:previous.actions-1,budget:previous.budget-cost+(already?0:4),xp:previous.xp+(already?0:100),cleared:already?previous.cleared:[...previous.cleared,employee.id],stats:adjust(previous.stats,{[primary]:already?2:6,[secondary]:already?1:3}),pending:previous.pending||(!already&&count%3===0&&previous.events<events.length)}));
    setLesson(`${lessons[employee.id]} Try it in your startup: ${officePractice[employee.zone]}`);
    setWrong('');play([523,659,784]);
  }
  function rest() {
    setGame(previous=>({...previous,actions:Math.max(previous.actions,9),budget:Math.max(previous.budget,12),stats:adjust(previous.stats,{4:2})}));
    setNotice('New shift started. Action points and operating funds restored.');
  }
  function resolveEvent(good:boolean) {
    const impact=events[game.eventOrder[game.events]][3];
    setGame(previous=>({...previous,pending:false,events:previous.events+1,stats:adjust(previous.stats,{[impact]:good?5:(previous.stats[impact]<50?-7:-4)}),xp:previous.xp+(good?35:0)}));
    setNotice(good?'The intervention stabilized the team.':'The situation worsened. Review the affected metric and revisit a mission.');
  }
  function chooseSequence(item:string) {
    if(!order.includes(item))setOrder(previous=>[...previous,item]);
  }
  function checkSequence() {
    const expected=game.changeStages===0?lewin:kotter;
    if(order.length!==expected.length)return;
    if(expected.some((item,i)=>item!==order[i])){
      setWrong('The sequence leaves a dependency out of order. Remove steps or clear the route and try again.');return;
    }
    setGame(previous=>({...previous,changeStages:previous.changeStages+1,xp:previous.xp+100,stats:adjust(previous.stats,{5:6})}));
    setOrder([]);setWrong('');play([440,587,740]);
  }
  function startFinal() {
    setStage(0);setFinalActions(8);setGame(previous=>({...previous,ending:'',finaleScores:[]}));setPanel('final');setNotice('');
  }
  function handleFinal(intervention:0|1|2) {
    const cost=intervention===2?2:1;
    if(finalActions-cost<finale.length-stage-1)return;
    const nextStats=adjust(game.stats,{[finale[stage][3]]:intervention===2?12:intervention===1?2:-12});
    const scores=[...game.finaleScores,intervention];
    setFinalActions(finalActions-cost);
    if(stage<5){setStage(stage+1);setGame(previous=>({...previous,stats:nextStats,finaleScores:scores}));return;}
    const average=nextStats.reduce((sum,n)=>sum+n,0)/nextStats.length;
    const fullInterventions=scores.filter(score=>score===2).length;
    const ending=fullInterventions===2&&average>=62&&Math.min(...nextStats)>=47?'Perfect Takeoff':average>=53&&fullInterventions>=1?'Heavy Turbulence':average>=43?'Return to Gate':'Flight Cancelled';
    setGame(previous=>({...previous,stats:nextStats,finaleScores:scores,ending}));
    setBoarding(ending==='Perfect Takeoff'||ending==='Heavy Turbulence');
    setPanel('report');play([392,523,659,784,1047]);
  }
  const status=game.ending==='Perfect Takeoff'||game.ending==='Heavy Turbulence'?'Cleared for takeoff':canDepart?'Final clearance':'Awaiting clearance';
  const event=game.pending?events[game.eventOrder[game.events]]:null;
  const candidateOrder=employee?reorder(employee.choices.length,employee.id):[];
  return <div className="shell">
    <header className="top"><button className="brand" onClick={()=>started?navigate('map'):setPanel('map')}><span className="logo">✈</span><span>STARTUP <b>AIRLINES</b><small>VILNIUS · BERLIN · MADRID</small></span></button>
      {started&&<nav aria-label="Game navigation">{[['map','Airport'],['passports','Passports'],['skills','Skills'],['report','Report']].map(([key,label])=><button key={key} className={panel===key?'current':''} onClick={()=>navigate(key)}>{label}</button>)}</nav>}
      <div className="audio"><button aria-label={sound?'Mute sound':'Enable sound'} title="Sound effects" onClick={()=>{setSound(!sound);if(!sound)play([392,523,659],true);}}>{sound?'♪':'♩'} <span>{sound?'Sound on':'Sound off'}</span></button><button className={music?'current':''} aria-pressed={music} onClick={()=>{setMusic(!music);if(!music){setSound(true);play([262,330,392],true);}}}>Music</button></div>
    </header>
    {!started?<main className="opening">
      <section className="hero">
        <div className="hero-copy">
          <div className="boarding-status"><span>FLIGHT 025</span><b>DELAYED</b></div>
          <h1>Startup Airlines</h1>
          <p>Help 25 coworkers across Vilnius, Berlin and Madrid get ready for departure. Start at check-in, where people are getting conflicting instructions.</p>
          <div className="buttons">
            {load()?<button className="primary" onClick={()=>start('continue')}>Continue game</button>:<button className="primary" onClick={()=>start('new')}>Start game</button>}
            <button onClick={()=>setPanel(panel==='help'?'map':'help')} aria-expanded={panel==='help'}>How to play</button>
          </div>
          <div className="opening-options">
            {load()&&<button onClick={()=>setConfirmRestart(true)}>New game</button>}
            <button onClick={()=>load()?setConfirmRestart(true):start('demo')}>Classroom demo</button>
          </div>
        </div>
        <Airport cleared={counts} active={-1} open={-1} onZone={()=>{}}/>
      </section>
      {panel==='help'&&<section className="help quick-start"><h2>How to play</h2><ol>
        <li><b>Pick a coworker.</b> At check-in, start with Lukas or choose anyone in the terminal.</li>
        <li><b>Make a decision.</b> Read what happened, choose a response and see what changes.</li>
        <li><b>Clear the terminal.</b> Help all five coworkers to open the next terminal. Use <b>New shift</b> if you run low on actions or budget.</li>
      </ol><p>Classroom demo lets you visit any terminal right away.</p></section>}
    </main>:<main className="dashboard">
      <div className="flight-strip"><div><span className="signal"/><strong>FLIGHT 025</strong>{game.demo&&<small>CLASSROOM DEMO</small>}</div><div><b>{game.cleared.length}/25</b> cleared</div><div><b>{game.actions}</b> actions</div><div><b>{game.budget}</b> budget</div><div><b>{game.xp}</b> XP</div><button onClick={rest}>New shift ↻</button></div>
      {notice&&<p className="notice" role="status">{notice}</p>}
      {event&&panel!=='final'&&<aside className="event"><div className="eyebrow">OPERATIONS ALERT</div><h3>{event[0]}</h3><div className="buttons"><button onClick={()=>resolveEvent(false)}>{event[2]}</button><button onClick={()=>resolveEvent(true)}>{event[1]}</button></div></aside>}
      {panel==='map'&&<>
        <div className="workspace"><section className="map-card"><div className="map-caption"><h1>Airport map</h1></div><Airport cleared={counts} active={zone} open={unlocked} onZone={setZone}/><div className="map-legend"><span>● Active terminal</span><span>● Cleared</span><span>● Locked</span></div></section>
        <aside className="side"><h2>Departures</h2><div className="board">{zones.map((item,i)=><button key={item[0]} className={zone===i?'selected':''} disabled={i>unlocked} onClick={()=>setZone(i)}><span>{item[0]}</span><b>{counts[i]}/5</b><small className={counts[i]===5?'clear':''}>{counts[i]===5?'Cleared':i>unlocked?'Locked':'Delayed'}</small></button>)}<div className="flight-row"><span>Flight 025</span><b>{game.cleared.length}/25</b><small>{status}</small></div></div><h3>Team readiness</h3><div className="meters">{stats.map((name,i)=><div key={name}><span>{name}</span><meter min="0" max="100" value={game.stats[i]} aria-label={name}/><b>{game.stats[i]}</b></div>)}</div></aside></div>
        <section className="terminal"><div className="section-title"><div><h2>{zones[zone][0]}</h2><p>{zones[zone][3]}. Help five coworkers to clear this terminal.</p></div><span className="pill">{counts[zone]}/5 cleared</span></div>
          {counts[zone]===5&&zone<4&&zone<unlocked&&<div className="next-action"><strong>All five coworkers cleared.</strong><button className="primary" onClick={()=>setZone(zone+1)}>Go to {zones[zone+1][0]}</button></div>}
          {nextEmployee&&<div className="next-action"><div><strong>{game.cleared.length===0?'Start here':'Next coworker'}</strong><span>{nextEmployee.name} · {nextEmployee.job}</span></div><button className="primary" onClick={()=>openMission(nextEmployee.id)}>Talk to {nextEmployee.name}</button></div>}
          {zone===0&&<div className="visual-network" aria-label="Reporting structure"><b>Founder</b><span>┬</span><small>Operations lead → Lukas, Jonas, Matas</small><small>Product lead → Emma, Sofia</small></div>}
          {zone===1&&<div className="visual-network"><b>Listening lounge</b><small>Recognition · Learning · Dissent · Inclusion · Feedback</small></div>}
          {zone===2&&<div className="visual-network"><b>Approval queue</b><small>{Math.max(2,37-counts[2]*7)} requests awaiting review</small><div className="queue">{Array.from({length:6-counts[2]},(_,i)=><span key={i}>▰</span>)}</div></div>}
          {zone===3&&<div className="visual-network route"><b>VNO Vilnius</b><span>↔</span><b>BER Berlin</b><span>↔</span><b>MAD Madrid</b><small>Destination: better activation · Milestone: 42% → 60%</small></div>}
          <div className="crew">{people.filter(p=>p.zone===zone).map(p=><button className="crew-card" key={p.id} onClick={()=>openMission(p.id)}><Avatar id={p.id} mood={game.cleared.includes(p.id)?'happy':'neutral'}/><strong>{p.name} {flags[p.country]}</strong><span>{p.job}</span><small>{game.cleared.includes(p.id)?'Cleared':'Talk'}</small></button>)}</div>
          <TerminalExercise key={zone} zone={zone} completed={game.exercises.includes(zone)} onComplete={()=>setGame(previous=>previous.exercises.includes(zone)?previous:{...previous,exercises:[...previous.exercises,zone],xp:previous.xp+40,stats:adjust(previous.stats,{[[1,0,4,2,5][zone]]:3})})}/>
          {zone===4&&<div className="buttons runway-actions"><button onClick={()=>{setPanel('sequence');setOrder([]);setWrong('');}}>{game.changeStages===2?'✓ Change roadmap':'Build change roadmap'}</button></div>}
          {canDepart&&<div className="runway-actions"><button className="primary" onClick={startFinal}>Open final dispatch →</button></div>}
        </section>
      </>}
      {panel==='mission'&&employee&&<section className="detail"><button className="back" onClick={()=>navigate('map')}>{zones[employee.zone][0]}</button><div className="mission-profile"><Avatar id={employee.id} large mood={lesson?'happy':wrong?'concerned':'neutral'}/><div><div className="person-location">{countries[employee.country]}</div><h1>{employee.name}</h1><p>{employee.job} · {employee.experience}</p><small>{employee.personality} · Strength: {employee.strength} · Motivation: {Math.min(100,employee.motivation+(game.cleared.includes(employee.id)?16:0))}/100</small></div></div>
      <blockquote>{employee.story}</blockquote>
      {!lesson&&<details className="conversation"><summary>Ask a follow-up</summary><div className="buttons"><button onClick={()=>setDialogue(`${employee.name}: “I want a solution I can use on my next shift. It needs to address what got in the way.”`)}>What would help?</button><button onClick={()=>setDialogue(`${employee.name}: “If we leave it as it is, the same problem will land on somebody else’s desk.”`)}>What if we wait?</button></div>{dialogue&&<p className="speech">{dialogue}</p>}</details>}
      {!lesson&&<><h2>What would you do?</h2>
      <p className="micro">Choose a response, then confirm it. This uses 1 action and {employee.zone===4?3:2} budget.</p>
      <div className="choices">{candidateOrder.map(i=><button draggable onDragStart={e=>{setDragging(i);e.dataTransfer.setData('text/plain',String(i));}} onDragEnd={()=>setDragging(null)} className={selection===i?'selected':''} aria-pressed={selection===i} key={i} onClick={()=>setSelection(i)}>{employee.choices[i]}</button>)}</div>
      <div className={`drop ${dragging!==null?'ready':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragging!==null)setSelection(dragging);setDragging(null);}}>{selection===null?'Drag a response here if you prefer':employee.choices[selection]}</div>
      <button className="primary" disabled={selection===null||game.actions<1||game.budget<(employee.zone===4?3:2)} onClick={resolveMission}>Confirm decision</button>{(game.actions<1||game.budget<(employee.zone===4?3:2))&&<p className="micro">Start a new shift to replenish resources.</p>}{wrong&&<p role="status" className="notice">{wrong}</p>}</>}
      {lesson&&<div className="lesson" role="status"><span className="stamp">CLEARED FOR BOARDING</span><h2>Captain’s Lesson</h2><b>{employee.theory}</b><p>{lesson}</p><button className="primary" onClick={()=>navigate('map')}>Back to terminal</button></div>}</section>}
      {panel==='sequence'&&<section className="detail"><button className="back" onClick={()=>navigate('map')}>Back to runway</button><div className="eyebrow">CHANGE ROADMAP</div><h1>{game.changeStages===0?'Lewin’s three stages':game.changeStages===1?'Kotter’s eight steps':'Roadmap cleared'}</h1>
      {game.changeStages<2?<><p>Choose the steps in the order you would run them.</p><div className="choices">{reorder(game.changeStages===0?3:8,game.changeStages+1).map(i=>{const item=(game.changeStages===0?lewin:kotter)[i];return <button disabled={order.includes(item)} onClick={()=>chooseSequence(item)} key={item}>{item}</button>;})}</div><ol>{order.map(item=><li key={item}><button onClick={()=>setOrder(previous=>previous.filter(value=>value!==item))}>{item} ×</button></li>)}</ol><div className="buttons"><button onClick={()=>setOrder([])}>Clear route</button><button className="primary" disabled={order.length!==(game.changeStages===0?3:8)} onClick={checkSequence}>Check sequence</button></div>{wrong&&<p role="status">{wrong}</p>}{game.changeStages===1&&<p className="lesson">Captain’s Lesson · Lewin starts by loosening old routines, then introduces the change and stabilizes the new workflow.</p>}</>:<p className="lesson">Captain’s Lesson · Kotter begins with urgency and support, builds momentum with visible wins, then embeds new practices.</p>}</section>}
      {panel==='passports'&&<section className="terminal"><div className="eyebrow">CREW DOCUMENTS</div><h1>Employee passports</h1><div className="passport-grid">{people.map(p=><article key={p.id} className="passport"><div className="eyebrow">CREW PASSPORT · {String(p.id+1).padStart(2,'0')}</div><Avatar id={p.id}/><h3>{p.name} <small>{countries[p.country]}</small></h3><b>{p.job}</b><p>{p.story}</p><small>{p.theory}</small><p>{game.cleared.includes(p.id)?p.choices[0]:'Mission pending'}</p><span className={game.cleared.includes(p.id)?'stamp':'pill'}>{game.cleared.includes(p.id)?'CLEARED FOR BOARDING':'AWAITING CLEARANCE'}</span></article>)}</div></section>}
      {panel==='skills'&&<section className="terminal"><div className="eyebrow">CAPTAIN DEVELOPMENT</div><h1>Management skill tree</h1><p>{game.cleared.length} management skill points earned</p><div className="skill-tree">{skills.map(([label,description,needed],i)=><details key={label} className={game.cleared.length>=needed?'earned':''}><summary><span>0{i+1}</span> {label} <small>{game.cleared.length>=needed?'Unlocked':`${needed} points`}</small></summary><p>{description}</p></details>)}</div><h2>Achievements</h2><div className="badges">{zones.map((item,i)=><span key={item[2]} className={counts[i]===5?'earned':''}>✦ {item[2]}</span>)}</div></section>}
      {panel==='final'&&<section className="detail"><div className="eyebrow">FINAL DISPATCH · {stage+1}/6</div><h1>Flight 025</h1><p className="pill">{finalActions} action points available</p><h2>{finale[stage][0]}</h2><p>Reserve at least one action point for each remaining incident.</p><div className="choices"><button disabled={finalActions-2<5-stage} onClick={()=>handleFinal(2)}>{finale[stage][1]} · 2 AP</button><button onClick={()=>handleFinal(1)}>{finalResponses[stage]} · 1 AP</button><button onClick={()=>handleFinal(0)}>{finale[stage][2]} · 1 AP</button></div></section>}
      {panel==='report'&&<section className="detail report"><div className="eyebrow">MANAGEMENT REPORT</div><h1>{game.ending||'Flight readiness'}</h1>
      {game.ending&&<p className="boarding-status">{status==='Cleared for takeoff'?'FLIGHT 025 – CLEARED FOR TAKEOFF':`FLIGHT 025 – ${game.ending.toUpperCase()}`}</p>}
      {boarding&&status==='Cleared for takeoff'&&<div className="boarding"><div className="confetti" aria-hidden="true">{Array.from({length:24},(_,i)=><i key={i} style={{left:`${(i*37)%100}%`,animationDelay:`${2.5+(i%7)*.12}s`}}/>)}</div><svg viewBox="0 0 410 100" aria-label="Flight 025 takes off"><g transform="translate(200 49)"><Plane className="takeoff"/></g></svg><div className="boarding-crew">{people.map(p=><span style={{animationDelay:`${p.id*.1}s`}} key={p.id}><Avatar id={p.id}/></span>)}</div></div>}
      <div className="meters">{stats.map((label,i)=><div key={label}><span>{label}</span><meter min="0" max="100" value={game.stats[i]} aria-label={label}/><b>{game.stats[i]}</b></div>)}</div>
      <p><b>Strongest area</b> · {stats[game.stats.indexOf(Math.max(...game.stats))]}<br/><b>Most room to improve</b> · {stats[game.stats.indexOf(Math.min(...game.stats))]}</p>
      <p>{game.cleared.length}/25 cleared · {game.xp} XP · {game.mistakes} mission setbacks</p>
      <p><b>Skills unlocked</b> · {skills.filter(skill=>game.cleared.length>=skill[2]).map(skill=>skill[0]).join(', ')||'None yet'}<br/><b>Skills to develop</b> · {skills.filter(skill=>game.cleared.length<skill[2]).map(skill=>skill[0]).join(', ')||'All skills unlocked'}</p><div className="buttons"><button onClick={()=>navigate('map')}>Revisit missions</button>{canDepart&&<button className="primary" onClick={startFinal}>Run final dispatch</button>}<button onClick={()=>setConfirmRestart(true)}>Restart game</button></div></section>}
    </main>}
    {confirmRestart&&<div className="modal"><section role="dialog" aria-modal="true" aria-labelledby="restart-title"><h2 id="restart-title">Start a new flight?</h2><p>This replaces your saved progress on this device.</p><div className="buttons"><button onClick={()=>setConfirmRestart(false)}>Keep progress</button><button className="primary" onClick={()=>start('new')}>Start fresh</button><button onClick={()=>start('demo')}>Classroom demo</button></div></section></div>}
    <footer><span>STARTUP AIRLINES / FLIGHT 025</span><span>Management training game</span></footer>
  </div>;
}
createRoot(document.getElementById('root')!).render(<App/>);
