import {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Challenge from './Challenges';
import {Airplane,AirportScene,FlightMap,Portrait,Suitcase} from './Illustrations';
import {categories,destinations,disruptions,practices,statNames,type Category} from './culture';
import './style.css';

type Stage={ evidence:number[]; packing:Partial<Record<number,Category>>; exercise:boolean; cleared:boolean; attempted:boolean };
type Ending='Global Visionary'|'Cultural Turbulence'|'Lost in Translation'|'Strategic Explorer';
type Progress={name:string;company:string;demo:boolean;budget:number;stats:number[];stages:Stage[];events:number[];pending:number|null;mistakes:number;ending:Ending|null;funding:number[];active:number; nextEvent:number; plan:string};
type View='home'|'map'|'flights'|'baggage'|'notebook'|'passport'|'achievements'|'settings'|'destination'|'report';
const key='culture-airlines-v1';
const announcement='Attention, international entrepreneurs. Your journey toward global expansion is about to begin. Your business may be successful at home, but every destination has different expectations, opportunities and rules. Collect evidence, adapt your business and earn your international business passport.';
const practiceStats=[0,1,1,0,2,2,4,3,2,4];
const costs:Record<Category,number>={Keep:0,Adapt:1,Replace:2};
const navigation:[View,string,string][]=[
  ['home','Airport home','⌂'],['map','World map','◎'],['flights','Departures','▤'],['baggage','Business baggage','▣'],
  ['notebook','Evidence notebook','≡'],['passport','Business passport','▧'],['achievements','Achievements','✦'],['settings','Settings','⚙'],
];
function newRun(name='Traveler',company='Neris Studio',demo=false):Progress {
  return {name,company,demo,budget:40,stats:[44,45,43,33,39,20],stages:destinations.map(()=>({evidence:[],packing:{},exercise:false,cleared:false,attempted:false})),events:[],pending:null,mistakes:0,ending:null,funding:[],active:0,nextEvent:6,plan:''};
}
function load():Progress|null {
  try {const data=JSON.parse(localStorage.getItem(key)??'null');return data?.stages?.length===6?data:null;} catch{return null;}
}
function clamp(n:number){return Math.min(100,Math.max(0,n));}
function raise(stats:number[],changes:Partial<Record<number,number>>){return stats.map((n,i)=>clamp(n+(changes[i]??0)));}
function getStatus(run:Progress,i:number,unlocked:number){
  const stage=run.stages[i];
  if(i>unlocked)return 'Locked';
  if(i===5&&run.ending)return 'Completed';
  if(stage.cleared)return 'Cleared';
  if(stage.attempted)return 'Delayed';
  if(stage.evidence.length)return 'Under investigation';
  return i===run.active?'Boarding':'Ready';
}
function nextDisruption(next:Progress) {
  const count=next.stages.reduce((total,stage)=>total+stage.evidence.length,0);
  if(next.pending!==null||next.events.length>=disruptions.length||count<next.nextEvent)return next;
  const pool=disruptions.map((_,i)=>i).filter(i=>!next.events.includes(i));
  return {...next,pending:pool[Math.floor(Math.random()*pool.length)],nextEvent:count+7};
}
const endings:Record<Ending,string>={
  'Global Visionary':'You found a real customer problem, adapted the business around it and chose a launch plan the evidence supports.',
  'Cultural Turbulence':'The launch reached customers, but the team moved before the offer or operating practices were ready.',
  'Lost in Translation':'The team committed before it had enough evidence or acceptance. Ship a smaller experiment next time.',
  'Strategic Explorer':'You recognized where the risk outweighed the evidence. The decision to pause protects cash and leaves a credible route back.',
};
function App(){
  const [game,setGame]=useState<Progress|null>(load);
  const [view,setView]=useState<View>('home');
  const [tab,setTab]=useState<'interviews'|'exercise'|'decision'>('interviews');
  const [person,setPerson]=useState<number|null>(null);
  const [selected,setSelected]=useState<number|null>(null);
  const [dragged,setDragged]=useState<number|null>(null);
  const [notice,setNotice]=useState('');
  const [packingErrors,setPackingErrors]=useState<number[]>([]);
  const [evidenceFocus,setEvidenceFocus]=useState<number|null>(null);
  const [sound,setSound]=useState(()=>localStorage.getItem('culture-sound')==='on');
  const [menu,setMenu]=useState(false);
  const [help,setHelp]=useState(false);
  const [setup,setSetup]=useState<'new'|'demo'|null>(null);
  const [confirm,setConfirm]=useState(false);
  const [showLesson,setShowLesson]=useState(false);
  const [flight,setFlight]=useState(false);
  const [name,setName]=useState('');
  const [company,setCompany]=useState('');
  const audio=useRef<AudioContext|null>(null);
  const active=game?.active??0;
  const destination=destinations[active];
  const stage=game?.stages[active];
  const visited=game?.stages.map(item=>item.cleared)??destinations.map(()=>false);
  const stamps=visited.slice(0,5).filter(Boolean).length;
  const firstIncomplete=visited.slice(0,5).findIndex(value=>!value);
  const unlocked=game?.demo||firstIncomplete<0?5:firstIncomplete;
  const event=game?.pending==null?null:disruptions[game.pending];
  const used=stage?Object.keys(stage.packing).length:0;
  const plannedCost=stage?Object.values(stage.packing).reduce((total,category)=>total+(category?costs[category]:0),0):0;
  useEffect(()=>{if(game)localStorage.setItem(key,JSON.stringify(game));},[game]);
  useEffect(()=>{localStorage.setItem('culture-sound',sound?'on':'off');},[sound]);
  useEffect(()=>{if(!flight)return;const timeout=window.setTimeout(()=>setFlight(false),1000);return ()=>clearTimeout(timeout);},[flight]);
  function play(notes:number[],force=false){
    if(!sound&&!force)return;
    const context=audio.current??new AudioContext();audio.current=context;void context.resume();
    notes.forEach((value,i)=>{
      const start=context.currentTime+i*.14;
      const oscillator=context.createOscillator(),gain=context.createGain();
      oscillator.frequency.value=value;gain.gain.setValueAtTime(.035,start);gain.gain.exponentialRampToValueAtTime(.001,start+.25);
      oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start+.26);
    });
  }
  function navigate(next:View){
    setView(next);setMenu(false);setNotice('');setShowLesson(false);window.scrollTo(0,0);
  }
  function chooseFlight(i:number){
    if(!game||i>unlocked)return;
    setGame({...game,active:i});
    setTab('interviews');setPerson(null);setSelected(null);setDragged(null);setPackingErrors([]);setEvidenceFocus(null);setFlight(i!==active||view==='map'||view==='flights');
    navigate('destination');play([330,440,554]);
  }
  function start(demo:boolean){
    setGame(newRun(name.trim()||'Traveler',company.trim()||'Neris Studio',demo));setSetup(null);setConfirm(false);setHelp(false);setTab('interviews');setPerson(null);setPackingErrors([]);setEvidenceFocus(null);setSelected(null);navigate('map');play([392,523,659]);
  }
  function mutateStage(update:(prev:Stage)=>Stage,extra:(prev:Progress)=>Partial<Progress>=()=>({})){
    setGame(prev=>prev?{...prev,...extra(prev),stages:prev.stages.map((current,i)=>i===active?update(current):current)}:prev);
  }
  function collect(i:number){
    setEvidenceFocus(i);setNotice('');
    if(!game||!stage||stage.evidence.includes(i))return;
    if(game.budget<1){setNotice('You need 1 credit to record a new interview. Request a bridge grant in Settings.');return;}
    const statGain:Partial<Record<number,number>>={5:1};
    setGame(nextDisruption({...game,budget:game.budget-1,stats:raise(game.stats,statGain),stages:game.stages.map((item,k)=>k===active?{...item,evidence:[...item.evidence,i]}:item)}));
    play([523,659]);
  }
  function apply(category:Category,id:number|null=selected){
    if(id===null||!stage?.evidence.includes(id)||stage.cleared)return;
    mutateStage(prev=>({...prev,packing:{...prev.packing,[id]:category}}));
    setPackingErrors(previous=>previous.filter(i=>i!==id));setSelected(null);setDragged(null);setNotice('');
  }
  function finishExercise(){
    if(stage?.exercise)return;
    mutateStage(prev=>({...prev,exercise:true}),prev=>({stats:raise(prev.stats,{[active===0?0:active===1?3:active===3?4:active===4?2:5]:4})}));play([440,554,659]);
  }
  function submitPacking(plan?:'launch'|'pilot'|'pause'){
    if(!game||!stage||stage.cleared||!stage.exercise||used!==10)return;
    const errors=destination.evidence.flatMap(([answer],i)=>stage.packing[i]===answer?[]:[i]);
    const planCost=plan==='launch'?10:plan==='pilot'?4:0;
    if(!plan&&active===5)return;
    if(game.budget<plannedCost+planCost){setNotice('The plan exceeds your expansion budget. Review your choices or request a bridge grant in Settings.');return;}
    if(active<5&&errors.length){
      setPackingErrors(errors);
      mutateStage(prev=>({...prev,attempted:true}),prev=>({budget:Math.max(0,prev.budget-1),mistakes:prev.mistakes+1,stats:raise(prev.stats,{[practiceStats[errors[0]]]:-3})}));
      setNotice(`${errors.length} ${errors.length===1?'practice needs':'practices need'} another look. Review the marked tags and their evidence. Rework cost 1 credit.`);
      play([262,196]);return;
    }
    const changes:Partial<Record<number,number>>={5:3};
    destination.evidence.forEach((_,i)=>{const slot=practiceStats[i];changes[slot]=(changes[slot]??0)+(errors.includes(i)?-4:2);});
    const updatedStats=raise(game.stats,changes);
    const reserve=game.budget-plannedCost-planCost;
    let ending:Ending|null=null;
    if(active===5){
      const readiness=updatedStats.reduce((a,b)=>a+b,0)/updatedStats.length;
      ending=plan==='pause'?(errors.length<=4?'Strategic Explorer':'Lost in Translation'):
        readiness<45||errors.length>=6?'Lost in Translation':
        plan==='pilot'&&errors.length<=2&&reserve>=2&&updatedStats[2]>=55?'Global Visionary':'Cultural Turbulence';
    }
    mutateStage(prev=>({...prev,cleared:true,attempted:true}),prev=>({
      budget:reserve+(active<5?18:0),stats:updatedStats,ending,mistakes:prev.mistakes+errors.length,
      plan:plan==='pilot'?'Limited scheduling pilot':plan==='launch'?'Full market launch':plan==='pause'?'Postpone expansion':'',
    }));
    setPackingErrors([]);setNotice('');setShowLesson(true);if(active===5)setView('report');play([392,523,659,784]);
  }
  function handleEvent(investigate:boolean){
    if(!game||game.pending===null||!event||(investigate&&game.budget<3))return;
    const impact=event[3];
    setGame({...game,budget:game.budget-(investigate?3:0),events:[...game.events,game.pending],pending:null,stats:raise(game.stats,investigate?{[impact]:4,5:4}:{[impact]:-2,4:impact===4?-2:1})});
    setNotice(investigate?'You spent 3 credits and gathered new information.':'You kept the cash and accepted a short-term setback.');
  }
  function grant(){
    if(!game||game.funding.includes(active))return;
    setGame({...game,budget:game.budget+15,funding:[...game.funding,active],stats:raise(game.stats,{4:-5})});
    setNotice('15 credits added. Competitive position fell by 5 while you delayed the work.');
  }
  function renderPacking(){
    if(!stage||!game)return null;
    return <section className="packing">
      <div className="heading-row"><div><p className="tag">{destination.city} / BUSINESS BAGGAGE</p><h2>Pack for this market</h2><p>Read the local evidence, then drag or select a tag and choose where it belongs. Keeping a practice is free.</p></div><Suitcase packed={Object.values(stage.packing).filter(category=>category!=='Keep').length}/></div>
      <div className="pack-summary"><b>{used}/10 packed</b><span>{plannedCost} credits in planned changes</span><span>{game.budget} available</span></div>
      <div className="pack-lanes">{categories.map(category=><button key={category} disabled={stage.cleared||(selected===null&&dragged===null)} className={`lane lane-${category.toLowerCase()}`} onClick={()=>apply(category)} onDragOver={e=>{if(dragged!==null)e.preventDefault();}} onDrop={e=>{e.preventDefault();apply(category,dragged);}}><b>{category}</b><span>{category==='Keep'?'Use it as is':category==='Adapt'?'Modify it for the pilot':'Use a different approach'}</span><small>{costs[category]} {costs[category]===1?'credit':'credits'} · {Object.values(stage.packing).filter(value=>value===category).length} packed</small></button>)}</div>
      <div className="practice-list">{practices.map(([label,policy],i)=>{
        const hasEvidence=stage.evidence.includes(i);
        return <article key={label} className={`practice ${selected===i?'practice-current':''} ${packingErrors.includes(i)?'needs-review':''}`}>
          <button draggable={hasEvidence&&!stage.cleared} aria-pressed={selected===i} disabled={!hasEvidence||stage.cleared} onDragStart={e=>{setDragged(i);setSelected(i);e.dataTransfer.setData('text/plain',String(i));}} onDragEnd={()=>setDragged(null)} onClick={()=>setSelected(selected===i?null:i)}>
            <span className="bag-grip" aria-hidden="true">⠿</span><span><b>{label}</b><small>{policy}</small></span><span className="pack-label">{stage.packing[i]??(hasEvidence?'Select':'Interview first')}</span>
          </button>
          {hasEvidence&&<details><summary>{packingErrors.includes(i)?'Review this decision':'Read local evidence'}</summary><p>{destination.evidence[i][1]}</p>{stage.cleared&&<p><b>Suggested approach.</b> {destination.evidence[i][2]}</p>}</details>}
        </article>;
      })}</div>
      {!stage.cleared&&active<5&&<div className="buttons"><button className="button primary" disabled={!stage.exercise||used!==10} onClick={()=>submitPacking()}>Submit for clearance</button>
        {!stage.exercise&&<small>Complete the airport exercise before submitting.</small>}</div>}
      {!stage.cleared&&active===5&&<div className="final-plan"><h3>Choose an entry plan</h3><p>Use your evidence and preserve a cash reserve. Full entry includes the live payments feature.</p><div className="buttons"><button disabled={!stage.exercise||used!==10||plannedCost+10>game.budget} onClick={()=>submitPacking('launch')}>Launch now · 10 credits</button><button disabled={!stage.exercise||used!==10||plannedCost+4>game.budget} onClick={()=>submitPacking('pilot')}>Limited pilot · 4 credits</button><button className="button primary" disabled={!stage.exercise||used!==10||plannedCost>game.budget} onClick={()=>submitPacking('pause')}>Postpone entry · 0 credits</button></div></div>}
      {stage.cleared&&<div className="buttons"><button className="button primary" onClick={()=>active===5?navigate('report'):(setShowLesson(true),setTab('decision'))}>{active===5?'Read final report':'Read Captain’s Lesson'}</button>{active<5&&<button onClick={()=>chooseFlight(active+1)}>Board next flight</button>}</div>}
    </section>;
  }
  function renderLesson(){
    return <section className="lesson" role="status"><div className="stamp">{destination.stamp||'Journey complete'}</div><h2>Captain’s Lesson</h2>
      <p><b>{destination.theory||'Integrated market analysis'}</b></p><p>{destination.lesson}</p>
      <blockquote>{destination.evidence[1][1]}</blockquote><p>{destination.evidence[1][2]}</p>
      {active<5&&<div className="buttons"><button className="button primary" onClick={()=>chooseFlight(active+1)}>Board flight to {destinations[active+1].city}</button><button onClick={()=>navigate('passport')}>View passport</button></div>}
    </section>;
  }
  const screenTitle=view==='map'?'Routes from Vilnius':view==='flights'?'Departure board':view==='notebook'?'Evidence notebook':view==='passport'?'Business passport':view==='achievements'?'Journey achievements':view==='settings'?'Settings':view==='baggage'?'Business baggage':'';
  return <div className="app">
    <header className="topbar"><button className="brand" onClick={()=>navigate('home')}><span className="brand-mark" aria-hidden="true">✈</span><span>CULTURE <b>AIRLINES</b><small>PASSPORT TO SUCCESS</small></span></button>
      <div className="top-right">{game&&<span className="top-credit"><b>{game.budget}</b> credits</span>}<button aria-pressed={sound} aria-label={sound?'Mute game sound':'Enable game sound'} onClick={()=>{setSound(!sound);if(!sound)play([392,523,659],true);}}>{sound?'Sound on':'Sound off'}</button>{game&&<button className="menu-toggle" onClick={()=>setMenu(!menu)} aria-expanded={menu}>Menu</button>}</div>
    </header>
    <div className={`layout ${game&&view!=='home'?'with-nav':''}`}>
      {game&&view!=='home'&&<aside className={`sidebar ${menu?'menu-open':''}`}><nav aria-label="Airport navigation">{navigation.map(([target,label,icon])=><button className={view===target?'nav-active':''} key={target} onClick={()=>navigate(target)}><span aria-hidden="true">{icon}</span>{label}</button>)}</nav><div className="side-passport"><span className="tag">LT / {game.demo?'CLASSROOM':'BUSINESS TRAVEL'}</span><b>{game.company}</b><p>{stamps}/5 passport stamps</p><div className="stamp-dots" aria-hidden="true">{visited.slice(0,5).map((value,i)=><i key={i} className={value?'earned':''}/>)}</div></div></aside>}
      <main className={`main ${view==='home'?'home':''}`}>
        {view==='home'?<>
          <section className="hero"><div className="hero-content"><p className="tag orange">VILNIUS INTERNATIONAL / DEPARTURES</p><h1>Culture<br/>Airlines<span>.</span></h1><p className="subtitle">Passport to Success</p><p className="slogan">Same company. Different cultures. New rules.</p>
            <div className="buttons"><button className="button primary" onClick={()=>game?navigate('map'):(setSetup('new'),setConfirm(false))}>{game?'Continue journey':'Start game'}</button><button onClick={()=>setHelp(!help)} aria-expanded={help}>How to play</button></div>
            <button className="link-button" onClick={()=>{setSetup('demo');setConfirm(Boolean(game));}}>Classroom demo</button>
          </div><div className="hero-art"><AirportScene index={-1}/><div className="hero-documents"><div className="passport-cover"><span>LIETUVA</span><b>✧</b><span>PASSPORT</span></div><Suitcase packed={3}/></div></div></section>
          <div className="home-lower"><section className="announcement"><p className="tag">TERMINAL ANNOUNCEMENT</p><p>{announcement}</p></section><section className="mini-departures"><p className="tag">FIRST DEPARTURES</p>{destinations.slice(0,3).map((item,i)=><div key={item.code}><span>LT00{i+1}</span><b>{item.city}</b><span>{game?getStatus(game,i,unlocked):i===0?'Ready':'Locked'}</span></div>)}</section></div>
          {help&&<section className="paper help" aria-label="How to play"><h2>How to play</h2><ol><li><b>Take a flight.</b> Start in Tokyo or visit any market in classroom mode.</li><li><b>Ask questions.</b> Collect two clues from each person. Each new clue costs one credit.</li><li><b>Test what you learned.</b> Finish the airport exercise and classify each practice in your suitcase.</li><li><b>Get cleared.</b> Collect five stamps, then decide how to enter the final market.</li></ol></section>}
        </>:<>
          {screenTitle&&<div className="screen-heading"><p className="tag">{view==='map'?'INTERNATIONAL TERMINAL':'CULTURE AIRLINES'}</p><h1>{screenTitle}</h1></div>}
          {notice&&<p className="notice" role="status">{notice}</p>}
          {event&&view!=='report'&&<aside className="event"><div><p className="tag">FIELD UPDATE</p><h3>{event[0]}</h3></div><div className="buttons"><button disabled={!game||game.budget<3} onClick={()=>handleEvent(true)}>{event[1]} · 3 credits</button><button onClick={()=>handleEvent(false)}>{event[2]} · Free</button></div></aside>}
          {game&&view==='map'&&<><section className="map-frame"><FlightMap unlocked={unlocked} visited={visited} active={active} onChoose={chooseFlight}/><div className="map-footer"><span>● Open route</span><span>● Cleared</span><span>● Locked</span></div></section>
            <div className="journey-intro"><div><h2>{game.demo?'Choose any destination':'Your next flight'}</h2><p>{stamps===5?'All five stamps collected. The mystery destination is open.':'Earn one passport stamp at each airport. Returning to a cleared airport is free.'}</p></div><button className="button primary" onClick={()=>chooseFlight(game.demo?active:unlocked)}>{game.demo?'Resume '+destination.city:'Board '+destinations[unlocked].city}</button></div>
            <DepartureBoard game={game} unlocked={unlocked} choose={chooseFlight}/>
          </>}
          {game&&view==='flights'&&<DepartureBoard game={game} unlocked={unlocked} choose={chooseFlight}/>}
          {game&&stage&&view==='destination'&&<>
            <section className="destination-banner" style={{background:destination.color}}><div className="destination-copy"><p className="tag">{destination.code} / {destination.zone}</p><h1>{destination.city}</h1><p>{destination.country} · {destination.mission}</p></div><AirportScene index={active} arriving={flight}/></section>
            <p className="brief">{destination.brief}</p>
            <details className="live-stats"><summary>Business readiness</summary><StatMeters values={game.stats}/><small>These scores describe the simulation.</small></details>
            <div className="phase-tabs" aria-label="Destination stages">
              {([['interviews','Interview'],['exercise','Airport exercise'],['decision','Pack & decide']] as const).map(([id,label],i)=><button key={id} aria-current={tab===id?'step':undefined} onClick={()=>{setTab(id);setShowLesson(false);setNotice('');}}><span>{i+1}</span>{label}{id==='interviews'&&<small>{stage.evidence.length}/10</small>}{id==='exercise'&&stage.exercise&&<small>Done</small>}{id==='decision'&&stage.cleared&&<small>Cleared</small>}</button>)}
            </div>
            {tab==='interviews'&&<section className="paper">
              <div className="heading-row"><div><h2>Who should we talk to?</h2><p>Ask both questions to compare perspectives. The evidence applies to this fictional pilot.</p></div><span className="count">{stage.evidence.length}/10 clues</span></div>
              <div className="contacts">{destination.contacts.map(([contact,role],i)=><button key={contact} aria-pressed={person===i} onClick={()=>{setPerson(i);setEvidenceFocus(null);}}><Portrait id={active*5+i}/><b>{contact}</b><span>{role}</span><small>{stage.evidence.filter(id=>Math.floor(id/2)===i).length}/2 clues</small></button>)}</div>
              {person!==null&&<div className="conversation-panel"><div className="heading-row"><div><p className="tag">{destination.contacts[person][1]}</p><h3>{destination.contacts[person][0]}</h3><p>{destination.contacts[person][2]}</p></div><Portrait id={active*5+person} large/></div>
                <div className="buttons">{destination.contacts[person][3].map((question,j)=>{
                  const id=person*2+j;
                  return <button key={question} aria-pressed={evidenceFocus===id} disabled={!stage.evidence.includes(id)&&game.budget<1} onClick={()=>collect(id)}>{question} <small>{stage.evidence.includes(id)?'Recorded':'1 credit'}</small></button>;
                })}</div>
                {evidenceFocus!==null&&stage.evidence.includes(evidenceFocus)&&<blockquote><p>{destination.evidence[evidenceFocus][1]}</p><small>Added to the notebook · {practices[evidenceFocus][0]}</small></blockquote>}
                {game.budget<1&&<p className="warning">Out of interview credits. A bridge grant is available in Settings.</p>}
              </div>}
              <div className="buttons"><button className="button primary" onClick={()=>setTab('exercise')}>Go to airport exercise</button><button onClick={()=>navigate('notebook')}>Read notebook</button></div>
            </section>}
            {tab==='exercise'&&(stage.evidence.length<4?<section className="paper"><h2>Gather some evidence first</h2><p>You need at least four interview notes before using the {destination.zone.toLowerCase()} exercise.</p><button className="button primary" onClick={()=>setTab('interviews')}>Return to interviews</button></section>:<div className="paper"><Challenge key={active} exercise={destination.exercise} completed={stage.exercise} onPass={finishExercise} onSpend={cost=>{if(game.budget<cost)return false;setGame(previous=>previous?{...previous,budget:previous.budget-cost}:previous);return true;}}/>{stage.exercise&&<button className="button primary" onClick={()=>setTab('decision')}>Pack business baggage</button>}</div>)}
            {tab==='decision'&&<div className="paper">{showLesson&&stage.cleared?renderLesson():renderPacking()}</div>}
          </>}
          {view==='baggage'&&<div className="paper">{renderPacking()}</div>}
          {game&&view==='notebook'&&<section className="paper"><label className="select-destination">Destination <select value={active} onChange={e=>{setGame({...game,active:Number(e.target.value)});setPerson(null);setEvidenceFocus(null);setSelected(null);setPackingErrors([]);}}>{destinations.slice(0,unlocked+1).map((d,i)=><option value={i} key={d.code}>{d.city}</option>)}</select></label>
            <h2>{destination.city} field notes</h2><p>{stage?.evidence.length??0}/10 clues. Findings describe this pilot, and can differ between people.</p>
            {!stage?.evidence.length?<p>No evidence yet. Ask a local contact a question to record their answer.</p>:<div className="evidence-grid">{[...stage.evidence].sort((a,b)=>a-b).map(i=><article key={i}><p className="tag">{practices[i][0]}</p><h3>{destination.contacts[Math.floor(i/2)][0]}</h3><p>{destination.evidence[i][1]}</p><small>{destination.contacts[Math.floor(i/2)][1]}</small></article>)}</div>}
            <button className="button primary" onClick={()=>chooseFlight(active)}>Return to {destination.city}</button>
          </section>}
          {game&&view==='passport'&&<section className="passport"><div className="passport-identity"><div><p className="tag">LIETUVOS RESPUBLIKA</p><h2>{game.name}</h2><p>{game.company} · Lithuania</p></div><span className="passport-emblem" aria-hidden="true">✧</span></div><div className="passport-numbers"><span><b>{stamps}/5</b> stamps</span><span><b>{game.stages.filter(item=>item.evidence.length>0).length}</b> investigated markets</span><span><b>{game.stages.reduce((total,item)=>total+item.evidence.length,0)}</b> clues collected</span></div><div className="stamp-grid">{destinations.slice(0,5).map((d,i)=><article key={d.code} className={visited[i]?'passport-stamp stamped':'passport-stamp'} style={{borderColor:d.ink,color:d.ink}}><span>{d.code} / {d.city}</span><b>{d.stamp}</b><small>{visited[i]?'MARKET CLEARED':'AWAITING CLEARANCE'}</small></article>)}</div></section>}
          {game&&view==='achievements'&&<section className="paper"><div className="achievements">{destinations.slice(0,5).map((d,i)=><div key={d.code}><span className="medal" aria-hidden="true">{visited[i]?'✦':'◌'}</span><div><h3>{d.stamp}</h3><p>{visited[i]?d.lesson:`Clear ${d.city} to earn this stamp.`}</p></div></div>)}</div><h2>Business readiness</h2><StatMeters values={game.stats}/><p className="muted">Scores are fictional game mechanics, not forecasts.</p>{game.ending&&<button className="button primary" onClick={()=>navigate('report')}>Read final report</button>}</section>}
          {game&&view==='settings'&&<section className="paper settings"><h2>Your journey</h2><p>Progress is saved in this browser.</p><div className="buttons"><button aria-pressed={sound} onClick={()=>{setSound(!sound);if(!sound)play([392,523],true);}}>{sound?'Mute sound':'Enable sound'}</button><button onClick={()=>{setSetup('new');setConfirm(true);}}>Restart campaign</button><button onClick={()=>{setSetup('demo');setConfirm(true);}}>Start classroom demo</button></div><h3>Expansion budget</h3><p>You have {game.budget} credits. Request one 15-credit bridge grant per market in exchange for five points of competitive position.</p><button disabled={game.funding.includes(active)} onClick={grant}>{game.funding.includes(active)?'Grant used for '+destination.city:'Request bridge grant'}</button></section>}
          {game&&view==='report'&&game.ending&&<section className="paper final-report"><p className="tag">JOURNEY COMPLETE / {game.plan}</p><h1>{game.ending}</h1><p>{endings[game.ending]}</p><svg viewBox="0 0 640 130" className="ending-scene" role="img" aria-label={game.ending==='Global Visionary'?'Plane taking off':'Plane returning to gate'}><path d="M0 94h640v36H0Z" fill="#758994"/><path d="M0 111h640" stroke="#f4e3b0" strokeDasharray="22 14" strokeWidth="3"/><g transform="translate(270 66)"><Airplane className={game.ending==='Global Visionary'?'takeoff':'return-plane'}/></g></svg><StatMeters values={game.stats}/><p><b>{game.budget}</b> credits remaining · <b>{game.mistakes}</b> decisions flagged for review</p>{renderLesson()}<div className="buttons"><button onClick={()=>navigate('passport')}>View business passport</button><button onClick={()=>navigate('settings')}>Start a new journey</button></div></section>}
        </>}
      </main>
    </div>
    <footer><span>Culture Airlines</span><span>Fictional scenarios and simulated business outcomes.</span></footer>
    {setup&&<div className="modal"><form className="paper" role="dialog" aria-modal="true" aria-labelledby="setup-title" onSubmit={e=>{e.preventDefault();start(setup==='demo');}}><h2 id="setup-title">{setup==='demo'?'Classroom boarding pass':'Your boarding pass'}</h2>{confirm&&<p className="warning">Starting this journey replaces your saved progress on this device.</p>}<label>Your name<input autoFocus maxLength={40} placeholder="Traveler" value={name} onChange={e=>setName(e.target.value)}/></label><label>Company name<input maxLength={40} placeholder="Neris Studio" value={company} onChange={e=>setCompany(e.target.value)}/></label><div className="buttons"><button type="submit" className="button primary">Go to departures</button><button type="button" onClick={()=>setSetup(null)}>Cancel</button></div></form></div>}
  </div>;
}
function DepartureBoard({game,unlocked,choose}:{game:Progress;unlocked:number;choose:(i:number)=>void}){
  return <section className="departure" aria-label="Airport departures"><div className="departure-head"><span>Flight</span><span>Destination</span><span>Mission</span><span>Status</span></div>{destinations.map((d,i)=><button key={d.code} disabled={i>unlocked} onClick={()=>choose(i)}><span>LT00{i+1}</span><b>{i===5?'Mystery Destination':d.city}</b><span>{i===5?'Final Challenge':d.mission}</span><small className={game.stages[i].cleared?'status-clear':''}>{getStatus(game,i,unlocked)}</small></button>)}</section>;
}
function StatMeters({values}:{values:number[]}){
  return <div className="meters">{statNames.map((name,i)=><div key={name}><span>{name}</span><meter min={0} max={100} value={values[i]} aria-label={name}/><b>{values[i]}</b></div>)}</div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
