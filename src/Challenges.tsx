import {useState} from 'react';
import {type Exercise} from './culture';

const marketResults=[
  ['Five of six owners mentioned missed handovers.','Five of six completed the prototype.','Four of six shops used it twice and asked to pay monthly.'],
  ['Four owners thought it looked interesting.','Two clicked the demo, neither requested a trial.','No shop paid or asked to repeat it.'],
  ['Two owners liked the new look.','The redesigned lounge did not improve booking completion.','One liked the look, but repeat bookings did not change.'],
];
const forces=['Rivalry','New entrants','Suppliers','Buyers','Substitutes'];

export default function Challenge({exercise,completed,onPass,onSpend}:{exercise:Exercise;completed:boolean;onPass:()=>void;onSpend:(cost:number)=>boolean}) {
  const [values,setValues]=useState<number[]>([]);
  const [checked,setChecked]=useState(false);
  const [message,setMessage]=useState('');
  const [opportunity,setOpportunity]=useState<number|null>(null);
  const [selected,setSelected]=useState<number|null>(null);
  const [strengths,setStrengths]=useState<number[]>([]);
  const [vendor,setVendor]=useState('');
  const [chain,setChain]=useState<string[]>([]);
  const {type}=exercise;
  const sum=values.reduce((total,value)=>total+value+1,0);
  const market=type==='market';
  const radar=type==='radar';
  const scanner=type==='scanner';
  const final=type==='briefing';
  const complete=exercise.items.every((_,i)=>values[i]!==undefined);
  function assign(item:number,value:number) {
    setValues(previous=>{const next=[...previous]; next[item]=value;return next;});
    setMessage('');setChecked(false);setSelected(null);
  }
  function finish() {setMessage(exercise.explain);onPass();}
  function check() {
    if(market){if(!onSpend(2)){setMessage('You need two expansion credits to run the test. Request a bridge grant in Settings.');return;}setChecked(true);setMessage('Compare what customers did with what they said. Choose the offer with the strongest evidence.');return;}
    if(exercise.solution.some((value,i)=>value!==values[i])){setMessage('Some calls need a second look. Review the notebook and check the wording on each item.');return;}
    if(radar||scanner||final){setChecked(true);setMessage(exercise.explain);return;}
    finish();
  }
  if(completed)return <div className="challenge complete"><p className="tag">Exercise cleared</p><h3>{exercise.title}</h3><p>{exercise.explain}</p></div>;
  return <section className={`challenge challenge-${type}`}>
    <h3>{exercise.title}</h3><p>{exercise.description}</p>
    {type==='documents'&&<div className="officer"><b>Passport Control Officer</b><span>Mark the clear records and return any incomplete paperwork. Refer conflicting terms to Tariq for a legal review.</span></div>}
    {radar&&<div className="market-dossiers"><details><summary>Competitor files</summary><p>RosterLane advertises discount entry. ShiftCart offers short contracts. GateDesk bundles analytics. All three target small event venues.</p></details><details><summary>Alternative products</summary><p>Spreadsheets are cheap and familiar. None of the sample templates could sync with the trial venues’ ticketing system.</p></details></div>}
    {scanner?<div className="scanner">
      <div className="belt"><div className="belt-stripes"/><span>SCANNER</span><div className="belt-tags">{exercise.items.map((item,i)=><button key={item} draggable onDragStart={e=>{e.dataTransfer.setData('text/plain',String(i));}} aria-pressed={selected===i} className={values[i]!==undefined?'screened':''} onClick={()=>setSelected(i)}>{i+1}</button>)}</div></div>
      {selected!==null&&<p className="scanner-detail">{exercise.items[selected]}</p>}
      <div className="scanner-lanes">{exercise.options.map((option,i)=><button key={option} onClick={()=>{if(selected===null){setMessage('Select a numbered suitcase or drag one here.');return;}assign(selected,i);}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const data=e.dataTransfer.getData('text/plain');const index=Number(data);if(data!==''&&Number.isInteger(index)&&index>=0&&index<exercise.items.length)assign(index,i);}}>{option}</button>)}</div>
      <ol className="scanner-list">{exercise.items.map((item,i)=><li key={item}><button onClick={()=>setSelected(i)}>{item}</button><span>{values[i]===undefined?'Unsorted':exercise.options[values[i]]}</span></li>)}</ol>
    </div>:<>
      {radar&&<div className="radar" aria-label="Five Forces telemetry"><div className="sweep"/>{forces.map((force,i)=><button key={force} className={`radar-pin pin-${i}`} onClick={()=>document.getElementById(`force-${i}`)?.focus()}>{force}<b>{values[i]===undefined?'—':exercise.options[values[i]]}</b></button>)}<span className="radar-core">VENUE APPS</span></div>}
      <div className="challenge-rows">{exercise.items.map((item,i)=><label key={item} className={type==='documents'?'document':''}><span>{type==='documents'&&<small>FILE {String(i+1).padStart(2,'0')}</small>}{item}</span>
        <select id={radar?`force-${i}`:undefined} value={values[i]??''} onChange={e=>{if(e.target.value!=='')assign(i,Number(e.target.value));}}>
          <option value="" disabled>{market?'Choose test depth':radar?'Choose strength':'Select a lane'}</option>
          {exercise.options.map((option,j)=><option key={option} value={j}>{option}</option>)}
        </select></label>)}</div>
    </>}
    {market&&<p className={sum>6?'warning':'tag'}>{sum} / 6 testing credits assigned</p>}
    <button className="button primary" disabled={!complete||(market&&sum>6)} onClick={check}>{market?'Run tests · 2 credits':radar?'Check radar':scanner?'Check classifications':'Review decisions'}</button>
    {message&&<p className="feedback" aria-live="polite">{message}</p>}
    {market&&checked&&<div className="test-results">{marketResults.map((reports,i)=><article key={exercise.items[i]}><h4>{exercise.items[i]}</h4><p>{reports[values[i]]}</p><button aria-pressed={opportunity===i} onClick={()=>setOpportunity(i)}>Choose this offer</button></article>)}<button className="button primary" disabled={opportunity===null} onClick={()=>{
      if(opportunity===0&&values[0]>=1)finish();else setMessage('Look for repeat use or a completed prototype. Increase the test depth on the offer that solves the recurring staffing problem.');
    }}>Validate offer</button></div>}
    {radar&&checked&&<div className="follow-on"><h4>Supplier negotiation</h4><p>Capacity is scarce today. What can you offer without committing to a single vendor indefinitely?</p>
      {['A short capacity option','A multi-year exclusive deal','No deal and no contingency'].map(option=><button key={option} aria-pressed={vendor===option} onClick={()=>setVendor(option)}>{option}</button>)}
      <button className="button primary" disabled={!vendor} onClick={()=>vendor==='A short capacity option'?finish():setMessage('Review the timing. A second integrator is entering the market; preserve your options while protecting the pilot.')}>Submit supplier plan</button></div>}
    {scanner&&checked&&<div className="follow-on"><h4>Trace one direct impact</h4><p>Choose the two linked clues that explain why your app needs an offline fallback.</p>
      {['Regional mobile rollout','Venue still reports dropouts','Rival raised advertising spend'].map(option=><button key={option} aria-pressed={chain.includes(option)} onClick={()=>setChain(previous=>previous.includes(option)?previous.filter(item=>item!==option):[...previous,option])}>{option}</button>)}
      <button className="button primary" disabled={chain.length!==2} onClick={()=>chain.includes('Regional mobile rollout')&&chain.includes('Venue still reports dropouts')?finish():setMessage('The direct evidence came from a venue. Pair it with the broader connectivity trend.')}>Confirm link</button></div>}
    {final&&checked&&<div className="follow-on"><h4>Rate this market’s pressures</h4><p>Use your own notes to check market structure before signing a plan.</p>
      {['Rivalry: two established vendors discount','New entrants: live payments require a separate clearance','Supplier leverage: only one certified integrator is available','Buyer leverage: a cooperative buys for ten venues','Substitutes: manual lists cover some jobs'].map((statement,i)=><label key={statement}>{statement}<select value={strengths[i]??''} onChange={e=>{const value=Number(e.target.value);setStrengths(previous=>{const next=[...previous];next[i]=value;return next;});}}><option value="" disabled>Choose strength</option><option value="0">Weak</option><option value="1">Moderate</option><option value="2">Strong</option></select></label>)}
      <button className="button primary" disabled={[0,1,2,3,4].some(i=>strengths[i]===undefined)} onClick={()=>[2,1,2,2,1].every((value,i)=>strengths[i]===value)?finish():setMessage('Revisit the notes on concentration, barriers and substitutes before committing the strategy.')}>Confirm market assessment</button>
    </div>}
  </section>;
}
