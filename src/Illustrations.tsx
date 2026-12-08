import {destinations} from './culture';

const continents=[
  'M43 69 70 47 104 44 131 28 174 32 191 49 218 48 231 63 208 74 190 96 174 97 164 112 157 137 129 139 106 120 79 116 62 100 48 93Z',
  'M152 137 173 140 188 160 219 169 239 187 232 206 223 218 215 246 196 264 182 243 172 217 162 198 158 171Z',
  'M229 43 245 22 275 18 287 38 274 64 252 73 233 62Z',
  'M298 89 314 68 336 63 345 45 365 43 378 29 430 35 463 25 506 30 543 20 568 32 607 34 629 44 668 44 687 65 665 85 630 91 625 111 598 119 588 137 573 150 566 174 550 171 544 144 524 136 504 152 491 173 475 156 457 153 438 136 422 127 402 137 381 115 358 114 347 104 323 113 304 106Z',
  'M306 121 335 112 369 119 392 137 409 157 399 183 378 186 367 219 350 229 327 210 323 188 307 174 298 151Z',
  'M598 196 623 181 650 184 675 201 681 222 662 236 637 230 615 240 599 220Z',
  'M578 175 595 169 616 179 623 189 605 185 589 187Z',
];
const origin:[number,number]=[386,74];

export function FlightMap({unlocked,visited,active,onChoose}:{unlocked:number;visited:boolean[];active:number;onChoose?:(i:number)=>void}) {
  return <svg viewBox="0 0 720 284" className="world-map" aria-label="World map and flight routes">
    <defs><pattern id="grid" width="36" height="32" patternUnits="userSpaceOnUse"><path d="M36 0H0V32" fill="none" stroke="#aac7d0" strokeWidth=".6"/></pattern></defs>
    <rect width="720" height="284" fill="#d9eaf0"/><rect width="720" height="284" fill="url(#grid)"/>
    {continents.map(path=><path key={path} d={path} fill="#b9d1c0" stroke="#89a99c" strokeWidth="1.1" strokeLinejoin="round"/>)}
    <path d="m640 96 8-7 4 5-10 14-7 2Z" fill="#b9d1c0" stroke="#89a99c"/>
    {destinations.map((d,i)=>i===5&&unlocked<5?null:<path key={d.code} d={`M${origin.join(' ')} Q${(origin[0]+d.point[0])/2} ${Math.min(origin[1],d.point[1])-(i===1?10:48)} ${d.point.join(' ')}`} fill="none" stroke={i===active?'#ba562d':i<=unlocked?'#628b8b':'#9cb1b2'} strokeWidth={i===active?2.2:1.2} strokeDasharray="5 6" className={i===active?'flight-route':''}/>)}
    <g transform={`translate(${origin.join(' ')})`}><circle r="7" fill="#18384b" stroke="#f8f6e8" strokeWidth="2"/><text x="12" y="0" className="origin-label">Vilnius</text></g>
    {destinations.map((d,i)=>i===5&&unlocked<5?null:<g key={d.code} transform={`translate(${d.point.join(' ')})`} className={i<=unlocked&&onChoose?'map-pin':''} role={onChoose?'button':undefined} tabIndex={onChoose&&i<=unlocked?0:undefined} aria-label={`${d.city}${i>unlocked?' locked':''}`} aria-disabled={onChoose?i>unlocked:undefined} onClick={()=>{if(i<=unlocked)onChoose?.(i);}} onKeyDown={e=>{if(i<=unlocked&&onChoose&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onChoose(i);}}}>
      <circle r="13" fill={i===active?'#efb786':'transparent'}/><circle r="7" fill={visited[i]?'#267665':i<=unlocked?'#be5d36':'#6d858b'} stroke="#fff9ee" strokeWidth="2"/>
      <text x={i===0?-12:12} y={i===1?13:4} textAnchor={i===0?'end':'start'}>{d.city}</text>
    </g>)}
    <path d="M30 228v28m-10-12h20m-10-16 4 10-4-3-4 3Z" stroke="#577981" fill="#577981"/><text x="27" y="222">N</text>
  </svg>;
}

export function Airplane({className=''}:{className?:string}) {
  return <g className={className}><path d="M-65 17H73l16 7-14 7H-70Z" fill="#293d4e" opacity=".17"/><path d="m-62 0-13-24 13-1 35 26m8 7 28-43 19 1-13 41" fill="#b4ccd2"/><path d="M-79 4q0-9 24-9H57q21 0 34 14-7 11-35 11H-57q-22 0-22-16" fill="#fffdf3" stroke="#517180" strokeWidth="2"/><path d="M-74 13h154l-13 6H-60Z" fill="#e1a071"/><path d="m-17 11 31 30 19-2-9-28" fill="#d8e6e5" stroke="#7798a1" strokeWidth="2"/><path d="m66 1 11 4 6 4H66Z" fill="#344b64"/>{Array.from({length:10},(_,i)=><circle key={i} cx={-50+i*11} cy="5" r="2.5" fill="#527b91"/>)}</g>;
}
const skylineShapes=[
  [22,42,16,66,38,53,24,80,40,48,22,32],
  [52,24,43,38,88,49,26,32,28,66,47,38],
  [19,28,39,58,27,105,47,31,76,45,24,35],
  [42,56,89,29,69,55,37,96,60,48,71,35],
  [21,38,42,29,42,21,64,43,29,48,35,22],
  [23,45,70,37,34,60,38,83,56,43,25,48],
];
export function AirportScene({index,arriving=false}:{index:number;arriving?:boolean}) {
  const d=destinations[index]??destinations[0];
  const buildings=skylineShapes[index]??skylineShapes[0];
  return <svg viewBox="0 0 800 328" className="scene" role="img" aria-label={index<0?'Illustrated Vilnius airport terminal':`Illustrated ${d.city} airport terminal`}>
    <rect width="800" height="328" fill={index<0?'#b8dce4':d.color}/>
    <circle cx="630" cy="68" r="37" fill="#fff1cb" opacity=".74"/>
    <g fill="#fff8e4" opacity=".78" className="clouds"><ellipse cx="93" cy="55" rx="56" ry="12"/><circle cx="90" cy="48" r="18"/><ellipse cx="420" cy="40" rx="52" ry="10"/><circle cx="408" cy="32" r="15"/></g>
    <path d={index===2?'M0 139 147 76 331 142 530 99 800 145V220H0Z':index===4?'M0 144 184 91 324 143 488 104 800 140V222H0Z':'M0 148 161 114 361 143 548 105 800 143V224H0Z'} fill="#718f91" opacity=".46"/>
    <g opacity=".78">{buildings.map((height,i)=><g key={i} transform={`translate(${19+i*65} 156)`}><path d={`M0 0v-${height}h44v${height}Z`} fill={i%3===0?d.ink:'#527881'}/>{Array.from({length:Math.floor(height/16)},(_,j)=><path key={j} d={`M8 ${-9-j*14}h8m7 0h8`} stroke="#eaf0df" strokeWidth="2" opacity=".7"/>)}</g>)}</g>
    <path d="M0 171 120 150 800 160V328H0Z" fill="#91b6a4"/>
    <path d="M-35 295 535 169 816 227 378 338H0Z" fill="#576c7b" stroke="#ecf1dc" strokeWidth="7"/>
    <path d="M43 307 533 194 759 239 394 327" fill="none" stroke="#f6e6b9" strokeWidth="3" strokeDasharray="20 14"/>
    <path d="M80 194 288 134 379 159 171 226Z" fill="#f3eddc" stroke="#faf7e9" strokeWidth="3"/>
    <path d="M80 194 171 226 171 270 80 239Z" fill="#6c8c99"/><path d="M171 226 379 159 379 205 171 270Z" fill="#31556a"/>
    {Array.from({length:8},(_,i)=><path key={i} d={`M${181+i*24} ${230-i*7.7}l16-5v21l-16 5Z`} fill={i%3===0?'#f8d1a0':'#afd2cf'}/>)}
    <path d="M83 183 169 213 379 146v13L171 226l-91-32Z" fill={d.ink}/>
    <g transform="translate(207 194) rotate(-17)"><rect width="109" height="20" rx="2" fill="#203849"/><text x="54" y="13.5" textAnchor="middle" fill="#fff1c9" fontSize="10" letterSpacing="2">{index<0?'VNO / VILNIUS':d.code+' / '+d.city.toUpperCase()}</text></g>
    <g transform="translate(602 236) rotate(12)"><Airplane className={arriving?'arrive-plane':'park-plane'}/></g>
    <g transform="translate(405 302) rotate(-14) scale(.5)"><Airplane className="taxi-plane"/></g>
    {Array.from({length:7},(_,i)=><g key={i} transform={`translate(${96+i*33} ${262-i*3})`}><g className="traveler" style={{animationDelay:`${i*-.42}s`}}><ellipse cy="7" rx="6" ry="2" fill="#425e67" opacity=".4"/><rect x="-3" y="-3" width="6" height="10" rx="2" fill={i%2?'#e98d65':'#284d5d'}/><circle cy="-6" r="3.7" fill={i%2?'#bd815c':'#8c5f4c'}/><rect x="5" y="1" width="4" height="5" rx="1" fill="#e3c36c"/></g></g>)}
  </svg>;
}
const skin=['#c58a67','#efbb91','#a76c56','#f1c7a6','#9a644d'];
const hair=['#342e3c','#57424b','#282b34','#7f523e','#3f3135','#ad7650'];
export function Portrait({id,large=false}:{id:number;large?:boolean}) {
  return <svg viewBox="0 0 64 64" className={`portrait ${large?'portrait-large':''}`} aria-hidden="true">
    <rect width="64" height="64" rx="13" fill={['#f5d6ad','#e5dbc9','#c9e6d9','#d2ddf0','#efd5d0'][id%5]}/>
    <path d="M8 64c2-13 9-17 24-17s23 4 24 17" fill={['#496978','#a96756','#59755b','#5b628c'][id%4]}/>
    <path d="M25 42h14v11H25z" fill={skin[id%5]}/><ellipse cx="32" cy="31" rx="15" ry="18" fill={skin[id%5]}/>
    <path d={['M16 32C8 8 44 3 48 24l-3 10-4-15c-10 8-18 6-25 13','M16 34C9 10 34 3 47 17l2 19-9-10-4-9c-10 13-15 10-20 17','M16 32C10 24 11 8 24 10c6-11 24-3 25 9l-3 14-5-13-21 1Z','M16 36C3 9 44 1 50 21l-1 24-7 1 2-23-12-5-13 9 2 17-6-2Z'][id%4]} fill={hair[(id*5)%6]}/>
    <circle cx="26" cy="32" r="1.5" fill="#263049"/><circle cx="38" cy="32" r="1.5" fill="#263049"/><path d="M28 39q4 4 8 0" fill="none" stroke="#77454a" strokeWidth="1.4" strokeLinecap="round"/>
    {id%3===1&&<path d="M21 28h9v8h-9zm13 0h9v8h-9zm-4 3h4" fill="none" stroke="#413e57" strokeWidth="1.5"/>}
  </svg>;
}
export function Suitcase({packed=0}:{packed?:number}) {
  return <svg viewBox="0 0 112 91" className="case-art" role="img" aria-label={`Suitcase with ${packed} adjustments`}>
    <path d="M37 18v-6q0-6 7-6h23q7 0 7 6v6" fill="none" stroke="#243d4e" strokeWidth="6"/>
    <rect x="5" y="18" width="102" height="65" rx="10" fill="#bc7751" stroke="#663d38" strokeWidth="3"/>
    <path d="M19 19v63m73-63v63" stroke="#f2bc7e" strokeWidth="7"/><path d="M7 56h98" stroke="#8f553e" strokeWidth="2"/>
    {Array.from({length:Math.min(5,packed)},(_,i)=><rect key={i} x={32+(i%3)*16} y={33+Math.floor(i/3)*18} width="12" height="10" rx="2" transform={`rotate(${i%2?7:-9} ${37+i*8} 44)`} fill={i%2?'#bde6d1':'#fff0c1'}/>)}
    <circle cx="24" cy="84" r="4" fill="#23394a"/><circle cx="88" cy="84" r="4" fill="#23394a"/>
  </svg>;
}
