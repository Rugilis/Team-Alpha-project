import {useState} from 'react';

const exercises = [
  {
    title:'Build the reporting network',
    instruction:'Connect each employee to one direct manager. Managers may have more than one report.',
    entries:['Lukas · check-in operations','Sofia · product localization','Jonas · service recovery'],
    targets:['Operations lead','Product lead','People coordinator'],
    solution:[0,1,0],
    lesson:'Give every employee a single reporting line and coordinate cross-team requests through the appropriate lead.',
  },
  {
    title:'Set up the listening lounge',
    instruction:'Assign each conversation the privacy and audience it needs.',
    entries:['Pattern of managers dismissing concerns','Recognition for a forecast that caught a shortfall','A remote office missed a discussion'],
    targets:['Anonymous feedback channel','Specific recognition with consent','Written input and a shared decision record'],
    solution:[0,1,2],
    lesson:'Match the channel to the person’s needs. Recognition, open disagreement and protection for sensitive concerns each serve a different purpose.',
  },
  {
    title:'Allocate management attention',
    instruction:'Assign exactly six briefing blocks. Mateo needs three, Daniel needs two and Amelie needs one. Mia can work independently.',
    entries:['Mateo · first live demo','Daniel · launch practice','Amelie · renewal debrief','Mia · experienced migration lead'],
    targets:['0 blocks','1 block','2 blocks','3 blocks'],
    solution:[3,2,1,0],
    lesson:'Give more time where direction or coaching is needed, and avoid spending scarce time overseeing work a colleague can already own.',
  },
  {
    title:'Route the right information',
    instruction:'Send each message to the office responsible for acting on it.',
    entries:['New Spanish onboarding copy needs review','API interface changed before integration testing','Startup activation numbers need an owner'],
    targets:['Vilnius · growth','Berlin · integration','Madrid · localization'],
    solution:[2,1,0],
    lesson:'A communication route needs an owner and an action. Keep the decision visible to everyone affected.',
  },
  {
    title:'Schedule runway support',
    instruction:'Fund the intervention each person needs. You have five budget units. Each intervention costs one unit and covers one person.',
    entries:['Laura · Awareness','Hugo · Desire','Ben · Knowledge','Monika · Ability','Elena · Reinforcement'],
    targets:['Coached rehearsal','Adoption reminders','Business case and examples','Pilot with real input','Worked training example'],
    solution:[2,3,4,0,1],
    lesson:'ADKAR identifies a specific barrier for each person. Training helps with knowledge, while coached practice builds ability.',
  },
];

export default function TerminalExercise({zone,completed,onComplete}:{zone:number;completed:boolean;onComplete:()=>void}) {
  const exercise=exercises[zone];
  const [values,setValues]=useState<number[]>([]);
  const [feedback,setFeedback]=useState('');
  function check() {
    if(exercise.solution.every((answer,i)=>values[i]===answer)){
      onComplete();
      setFeedback(exercise.lesson);
    }else{
      setFeedback('Review the clues and adjust your assignments. You can try again.');
    }
  }
  return <details className="exercise">
    <summary>{exercise.title} {completed&&<span className="pill">✓ Complete</span>}</summary>
    <p>{exercise.instruction}</p>
    <div className="exercise-fields">{exercise.entries.map((entry,i)=><label key={entry}>{entry}<select value={values[i]??''} onChange={event=>{
      const value=event.currentTarget.value;
      setValues(previous=>{const next=[...previous]; next[i]=value===''?-1:Number(value);return next;});
    }}><option value="">Select…</option>{exercise.targets.map((target,j)=><option key={target} value={j}>{target}</option>)}</select></label>)}</div>
    {zone===2&&<p className="micro">{values.reduce((sum,value)=>sum+Math.max(0,value),0)} / 6 blocks assigned</p>}
    {zone===4&&<p className="micro">{values.filter(value=>value>=0).length} / 5 budget committed</p>}
    <button onClick={check} disabled={exercise.entries.some((_,i)=>!(values[i]>=0))}>Check plan</button>
    {(feedback||completed)&&<p className="notice" role="status">{feedback||exercise.lesson}</p>}
  </details>;
}
