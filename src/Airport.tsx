const buildings = [
  {x:270,y:254,w:130,d:81,h:53,color:'#ffd297',front:'#f4a982',name:'CHECK-IN'},
  {x:523,y:224,w:120,d:67,h:50,color:'#dfc2ff',front:'#ad92d9',name:'LOUNGE'},
  {x:415,y:137,w:52,d:45,h:90,color:'#c8defb',front:'#89a9cf',name:'TOWER'},
  {x:635,y:340,w:139,d:69,h:64,color:'#b9f1d8',front:'#77bcaf',name:'GATES'},
  {x:231,y:389,w:106,d:53,h:32,color:'#f9c2a8',front:'#d98d83',name:'RUNWAY'},
];
const points = (...pairs: number[][]) => pairs.map(pair=>pair.join(',')).join(' ');
export function Plane({className=''}:{className?:string}) {
  return <g className={className}><path d="M-74 17 70 17 94 25 83 32-62 32-84 26Z" fill="#435e7a" opacity=".22"/><path d="m-73 1-13-24 13-1 35 25m13 7 28-42 19 1-12 40" fill="#a5a7ed"/><path d="M-83 3Q-81-4-62-4H62Q79-4 93 9 86 19 63 19H-60Q-83 19-83 3" fill="#fffdf3" stroke="#6984a6" strokeWidth="2"/><path d="M-77 12h160l-12 6H-61Z" fill="#9ea5ed"/><path d="m-19 12 33 32 19-2-9-30" fill="#cec9ff" stroke="#8c96c9" strokeWidth="2"/><path d="m67 1 11 4 5 4H67Z" fill="#344b64"/>{Array.from({length:10},(_,i)=><circle key={i} cx={-50+i*11} cy="5" r="2.5" fill="#6584a7"/>)}</g>;
}
function Building({x,y,w,d,h,color,front,name}:{x:number;y:number;w:number;d:number;h:number;color:string;front:string;name:string}) {
  const skew = d*.55;
  return <g transform={`translate(${x} ${y})`}>
    <polygon points={points([-w/2-9,3],[w/2+skew+15,3],[w/2+skew+28,d*.48],[w/2+9,d*.64],[-w/2-12,9])} fill="#628b88" opacity=".28"/>
    <polygon points={points([-w/2,-h],[w/2,-h+d*.57],[w/2+skew,-h+d*.15],[-w/2+skew,-h-d*.42])} fill={color} stroke="#fff9eb" strokeWidth="3" strokeLinejoin="round"/>
    <polygon points={points([w/2,-h+d*.57],[w/2+skew,-h+d*.15],[w/2+skew,0],[w/2,d*.57])} fill="#536f91"/>
    <polygon points={points([-w/2,-h],[w/2,-h+d*.57],[w/2,d*.57],[-w/2,0])} fill={front}/>
    {Array.from({length:Math.floor(w/19)},(_,i)=><rect key={i} x={-w/2+8+i*19} y={-h+18+((8+i*19)/w)*d*.57} width="12" height={Math.min(19,h-20)} rx="2" fill="#385a77" opacity=".83"/>)}
    <rect x={-Math.max(w-12,54)/2} y={-h-13} width={Math.max(w-12,54)} height="21" rx="5" fill="#243d55"/>
    <text x="0" y={-h+1} textAnchor="middle" fill="#fff8e9" fontSize="10" fontWeight="800" letterSpacing="2">{name}</text>
  </g>;
}
export default function Airport({cleared,active,open,onZone}:{cleared:number[];active:number;open:number;onZone:(i:number)=>void}) {
  return <svg className={`airport ${cleared.every(count=>count===5)?'airport-ready':''}`} viewBox="0 0 900 520" aria-label="Interactive illustrated airport map">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#92c8e6"/><stop offset="1" stopColor="#d8efe8"/></linearGradient><pattern id="grass" width="31" height="23" patternUnits="userSpaceOnUse"><path d="M6 17l3-4m17-5 2-3" stroke="#8fc2ad" strokeWidth="2" strokeLinecap="round"/></pattern></defs>
    <rect width="900" height="520" fill="url(#sky)"/>
    <path d="M0 173 322 23 905 229V520H0Z" fill="#b5ddc1"/><path d="M0 173 322 23 905 229V520H0Z" fill="url(#grass)" opacity=".7"/>
    <path d="M-50 330 459 94 831 237 333 485Z" fill="#a9c7c7" stroke="#d6e5d7" strokeWidth="8"/>
    <path d="M-45 476 382 279 825 433 607 540H0Z" fill="#60768a" stroke="#f3f5dd" strokeWidth="12"/>
    <path d="M-28 489 381 313 754 443 560 532" fill="none" stroke="#fff2bf" strokeWidth="4" strokeDasharray="28 18"/>
    <path d="M137 319 414 183 685 282 523 363 416 323 304 380" fill="none" stroke="#f9e3a8" strokeWidth="4" strokeDasharray="8 8"/>
    <path d="M60 173 267 74m500 159 99 37M654 483l104-48" stroke="#ecf1dc" strokeWidth="7" strokeLinecap="round"/>
    {Array.from({length:25},(_,i)=>{
      const x = i<13? 23+i*22 : 611+(i-13)*23;
      const y = i<13? 218-i*8+(i%3)*15 : 150+(i-13)*9+(i%3)*10;
      return <g key={i} transform={`translate(${x} ${y})`}><ellipse rx="11" ry="5" fill="#75a591" opacity=".45"/><path d="M0 0v-16" stroke="#786f70" strokeWidth="3"/><circle cy="-16" r={8+i%4} fill={i%3===0?'#84b78c':'#65a99a'}/><circle cy="-20" cx="-3" r="4" fill="#9cccaa"/></g>;
    })}
    <g transform="translate(335 287) rotate(-23)" aria-hidden="true">
      <rect x="-32" y="-7" width="72" height="14" rx="6" fill="#314c61" stroke="#e6eee0" strokeWidth="2"/>
      <path d="M-25 0h58" stroke="#8b9fad" strokeWidth="2" strokeDasharray="3 4"/>
      <g className="belt-bag"><rect x="-24" y="-5" width="12" height="9" rx="2" fill="#edb574"/><rect x="-3" y="-5" width="12" height="9" rx="2" fill="#bba9e8"/></g>
    </g>
    <g transform="translate(715 401) rotate(19)"><Plane className="parked-plane"/></g>
    <g transform="translate(111 403) rotate(-23) scale(.62)"><Plane className="taxi-plane"/></g>
    {buildings.map((b,i)=><g key={b.name} role="button" aria-label={b.name+' '+(i>open?'locked':cleared[i]===5?'complete':'open')} aria-disabled={i>open} tabIndex={i<=open?0:-1} className={`map-zone ${i>open?'locked':''} ${i===active?'active':''}`} onClick={()=>i<=open&&onZone(i)} onKeyDown={e=>{if(i<=open&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onZone(i);}}}>
      <ellipse cx={b.x+10} cy={b.y+22} rx={b.w*.63} ry="33" fill={cleared[i]===5?'#b8f5a0':'#fff4bf'} className="halo"/>
      <Building {...b} color={cleared[i]===5?'#b9f1d8':b.color} front={cleared[i]===5?'#77bcaf':b.front}/>
      {cleared[i]!==5&&i<=open&&<g transform={`translate(${b.x-b.w*.53} ${b.y+9})`}><path d="M0-12 11 8H-11Z" fill="#ffdd86" stroke="#996247" strokeWidth="1.5"/><text y="5" textAnchor="middle" fill="#68472e" fontSize="12" fontWeight="800">!</text></g>}
      <g transform={`translate(${b.x} ${b.y+42})`}><rect x="-32" y="-13" width="64" height="25" rx="12" fill={cleared[i]===5?'#b4ecd2':'#fff5dc'} stroke="#6b8b92"/><text y="4" textAnchor="middle" fill="#223b52" fontSize="11" fontWeight="800">{i>open?'LOCKED':cleared[i]===5?'✓ CLEAR':`${cleared[i]} / 5`}</text></g>
    </g>)}
    {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${105+i*74} ${i%2===0?300+i*5:145+i*13})`}><g className="walker" style={{animationDelay:`${i*-.42}s`}}><ellipse cy="8" rx="7" ry="3" fill="#5b7f85" opacity=".35"/><rect x="-4" y="-4" width="8" height="12" rx="3" fill={['#846ab8','#e88674','#f9d48c'][i%3]}/><circle cy="-8" r="5" fill="#79566b"/></g></g>)}
    <g className="cloud" opacity=".77" fill="#fffdf4"><ellipse cx="70" cy="65" rx="59" ry="15"/><circle cx="53" cy="55" r="21"/><circle cx="83" cy="47" r="27"/><ellipse cx="735" cy="60" rx="67" ry="15"/><circle cx="720" cy="52" r="23"/><circle cx="754" cy="43" r="27"/></g>
    {cleared[4]<5&&open===4&&<g className="cloud" fill="#6c719b" opacity=".55"><ellipse cx="170" cy="380" rx="79" ry="22"/><circle cx="150" cy="364" r="32"/><circle cx="199" cy="355" r="28"/></g>}
  </svg>;
}
