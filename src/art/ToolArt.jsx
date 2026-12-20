import kidney from './nephron.svg';
import assay from './assay.svg';
import bottle from './dispensary.svg';

// Hand-drawn miniatures. Flat layers keep the highlights independent of SVG
// paint-server IDs, even when a tool appears in several lists at once.
const ivory='#fffdf1',ink='#213d54',mint='#168467';
const cross=<path fill={mint} d="M16 16h4v3h3v4h-3v3h-4v-3h-3v-4h3z"/>;

function Tube({cap,liquid}){
  return <>
    <rect x="13" y="6" width="10" height="27" rx="5" fill="#829eac"/>
    <rect x="13" y="6" width="9" height="25" rx="4.5" fill={ivory}/>
    <path d="M14 16h7v11a3.5 3.5 0 0 1-7 0Z" fill={liquid}/>
    <path d="M15.5 12v13" stroke="white" opacity=".62" strokeWidth="1.8"/>
    <rect x="11" y="3" width="14" height="7" rx="2" fill={cap}/>
    <path d="M14 5h6" stroke="white" opacity=".5"/>
  </>;
}

function Book({cover,spine}){
  return <>
    <path fill={spine} d="M5 0h23v9H5a4.5 4.5 0 1 1 0-9"/>
    <path fill={ivory} d="M5 1.7h22v5.6H5a2.8 2.8 0 1 1 0-5.6"/>
    <path fill="#c4d6c8" d="M5 1.7h22v1.8H6q-3 0-2 3.6-4-3 1-5.4"/>
    <path d="M9 5.4h14" stroke="#d5cdb7" strokeWidth=".75"/>
    <path d="M5 1h23" stroke={cover} strokeWidth="2.2"/>
  </>;
}

function Bag({color,shadow}){
  return <g transform="rotate(9 18 18)">
    <path fill="none" stroke={ink} strokeWidth="2" d="M14 7V5a4 3.5 0 0 1 8 0v2M17 29v2q0 3 4 3"/>
    <rect x="6" y="5" width="24" height="24.5" rx="4" fill="#738da0"/>
    <rect x="6" y="5" width="22.5" height="23" rx="4" fill={ivory}/>
    <path fill={shadow} d="M8 14c7-5 11 3 19-1v10q0 3-3 3H11q-3 0-3-3Z"/>
    <path fill={color} d="M8 14c7-5 11 3 17 0v9q0 1-1 1H8Z"/>
    <path d="M11 10v10" stroke="white" strokeWidth="2.6" opacity=".75"/>
    <path d="M23 10h2m-4 4h4m-2 4h2" stroke={ink} strokeWidth="1.6" fill="none"/>
    <path stroke={ink} strokeWidth="3.5" d="M14 29h6"/>
  </g>;
}

const stethoscope=<g transform="rotate(-9 18 18)" fill="none">
  <path d="M12 18v5a8.5 8.5 0 0 0 17 0v-5" stroke="#12435a" strokeWidth="4.4"/>
  <path d="M11.3 18v5a8.5 7.5 0 0 0 17 0v-5" stroke="#249e90" strokeWidth="2.4"/>
  <path d="M8 4H6q-2 0-2 3v2c0 12 16 12 16 0V7q0-3-2-3h-2" stroke="#567286" strokeWidth="3"/>
  <path d="M4 11c2 10 14 10 16 0" stroke={ink} strokeWidth="4.5"/>
  <path d="M4 11c2 9 13 9 15 0" stroke="#249e90" strokeWidth="2.2"/>
  <path d="M8 3v2m8-2v2" stroke={ink} strokeWidth="4"/>
  <circle cx="29" cy="15" r="6" fill={ink}/>
  <circle cx="28.5" cy="14" r="4.5" fill={ivory}/>
  <circle cx="28.5" cy="14" r="2.6" fill="#71c4bf"/>
</g>;

const guide=<g transform="rotate(-9 18 18)">
  <path fill="#0a5948" d="M2 8Q10 5 18 9q8-4 16-1v22q-8-3-16 1-8-4-16-1Z"/>
  <path fill="#1c9671" d="M2 7Q10 4 18 8q8-4 16-1v21q-8-3-16 1-8-4-16-1Z"/>
  <path fill="#b8cfb8" d="M4 7q7-4 14 1 7-5 14-1v19q-8-3-14 2-6-5-14-2Z"/>
  <path fill={ivory} d="M4 5q7-3 14 2 7-5 14-2v19q-7-3-14 2-7-5-14-2Z"/>
  <path fill="#e4e4ca" d="M18 7q2-1.5 4-2v19q-2 .5-4 2Z"/>
  <path fill="#f5a62c" d="M23 4q2-.5 4-.4V15l-2-2-2 2Z"/>
  <path fill={mint} d="M9.5 8h3v2.5H15v3h-2.5V16h-3v-2.5H7v-3h2.5Z"/>
  <path d="M7 18q4-1 8 1m7-1q4-2 7-1m-7 4q4-2 7-1" fill="none" stroke="#79a693" strokeWidth="1.45"/>
</g>;

const art={
  guide,
  ibcc:<g transform="rotate(-8 18 18)">
    <g transform="translate(3 23)"><Book cover="#32988b" spine="#095f55"/></g>
    <g transform="translate(31 14) scale(-1 1)"><Book cover="#ffb343" spine="#ba5d25"/></g>
    <g transform="translate(5 5)"><Book cover="#499df3" spine="#22559c"/></g>
    <path d="M10 8h5v10l-2.5-2-2.5 2Z" fill="#e7434c"/>
  </g>,
  quick:<g transform="rotate(7 18 18)">
    <rect x="11" y="4" width="14" height="10" rx="3.5" stroke={ink} strokeWidth="4" fill="none"/>
    <path d="M13 3h5" stroke="#7492a2" strokeWidth="1.5"/>
    <rect x="2" y="9" width="32" height="22.5" rx="5" fill="#a5412c"/>
    <rect x="2" y="8" width="30.5" height="21.5" rx="5" fill="#f4763a"/>
    <path d="M3 19h29" stroke="#c85626" strokeWidth="2"/>
    <path d="M4 14q0-4 5-4h6" fill="none" stroke="#ffd096" strokeWidth="2"/>
    <path d="M7 15v6m21-6v6" stroke={ink} strokeWidth="3"/>
    <circle cx="17.5" cy="18.5" r="8.4" fill={ivory}/>
    <path d="M15.5 12.5h4v4h4v4h-4v4h-4v-4h-4v-4h4Z" fill="#e4582e"/>
  </g>,
  history:<g transform="rotate(-10 18 18)">
    <circle cx="19" cy="19.3" r="14.8" fill="#15483f"/>
    <circle cx="17.5" cy="17.5" r="15" fill="#289e7e"/>
    <circle cx="17.5" cy="17.5" r="12" fill="#c8d9bf"/>
    <circle cx="18" cy="18.5" r="11" fill={ivory}/>
    <path d="M5 12q2-6 9-8" stroke="#a7ebbd" strokeWidth="1.8" fill="none"/>
    <path stroke="#72958b" strokeWidth="1.8" d="M9 18h1m15 0h1m-8 8v1"/>
    <path stroke={ink} strokeWidth="2.6" d="M17.5 10v8l4 2" fill="none"/>
    <path stroke="#e25934" strokeWidth="1.5" d="M17.5 18 13 23"/>
    <circle cx="17.5" cy="18" r="2" fill="#f18531"/>
  </g>,
  infusion:<Bag color="#5fbdee" shadow="#3689d7"/>,
  tpe:<Bag color="#f7c951" shadow="#dd9738"/>,
  rounds:stethoscope,
  situations:stethoscope,
  combined:stethoscope,
  pk:<g transform="rotate(-10 18 18)">
    <rect x="3" y="4" width="23" height="27" rx="4" fill="#678aaf"/>
    <rect x="2" y="3" width="22" height="26" rx="4" fill="#c7e5f9"/>
    {[[8,10],[18,10],[8,21],[18,21]].map(([x,y])=>
      <g key={x+'-'+y} transform={'translate('+x+' '+y+')'}>
        <circle cy="1" r="4.6" fill="#83a8ca"/>
        <circle r="4" fill={ivory}/>
        <path stroke="#c9c6aa" strokeWidth="1.15" d="M-2 2 2-2"/>
      </g>)}
    <g transform="rotate(39 23 22)">
      <rect x="17" y="9" width="12" height="26" rx="6" fill="#b24822"/>
      <rect x="17" y="9" width="10" height="24.5" rx="5" fill="#ff8b27"/>
      <path d="M17 22v-7a6 6 0 0 1 12 0v7Z" fill={ivory}/>
      <path d="M26 10q3 2 3 5v7h-2v-7q0-3-1-5" fill="#dfd7b6"/>
      <path d="M20 14v4m0 6v3" stroke="white" strokeWidth="2" opacity=".7"/>
    </g>
  </g>,
  nutrition:<g transform="rotate(-7 18 18)">
    <path d="M17 15Q14 1 30 4q-1 10-13 11" fill="#228453"/>
    <path stroke="#a8d965" d="M19 11l6-4" strokeWidth="1.7"/>
    <path d="M18 15q1-7-5-11" fill="none" stroke="#783e30" strokeWidth="3.3"/>
    <path fill="#a52d3e" d="M18 13C-5 2 5 39 18 32 31 39 43 5 18 13"/>
    <path fill="#ed5441" d="M18 13C-4 2 4 35 18 30 29 36 39 4 18 13"/>
    <path d="M9 21q-1-5 4-6" fill="none" stroke="#ffbc95" strokeWidth="3"/>
  </g>,
  neuro:<g transform="rotate(-9 18 18)">
    {[0,1].map(i=><g key={i} transform={i?'translate(36) scale(-1 1)':undefined}>
      <path d="M18 8Q15 1 9 8q-6 1-5 8-5 7 1 10 1 6 7 5 5 3 6-2Z" fill="#ab395f"/>
      <path d="M17 7Q15 0 9 6q-6 1-5 8-5 7 1 10 1 6 7 5 5 3 5-2Z" fill="#f58ba8"/>
      <path d="M9 7q-2 6 4 6M5 24q0-5 5-5m7 5q-4 0-4-4" fill="none" stroke="#d2517e" strokeWidth="2.3"/>
      <path stroke="#ffded2" fill="none" d="M12 7l1-1M5 19l1-2" strokeWidth="2.3"/>
    </g>)}
  </g>,
  organs:<g transform="rotate(-6 18 18)">
    {[0,1].map(i=><g key={i} transform={i?'translate(36) scale(-1 1)':undefined}>
      <path d="M16 14c1-19-14 1-14 14q1 7 8 3l4-2q3-1 2-9Z" fill="#b5314a"/>
      <path d="M15 13C16-3 2 15 2 27q0 5 6 2l5-2q2-1 2-7Z" fill="#f77471"/>
      <path d="M7 19q1-4 4-7" stroke="#ffd0a7" strokeWidth="2.6" fill="none"/>
    </g>)}
    <path d="M18 4v11l7 6m-7-6-7 6" stroke="#266391" fill="none" strokeWidth="3.8"/>
    <path d="M17.5 4v10l7 6m-7-6-7 6" stroke="#6bcafa" fill="none" strokeWidth="1.9"/>
  </g>,
  vascular:<g transform="rotate(-12 18 18)">
    <path fill="#af2545" d="M18 2Q3 17 5 24a13 11 0 0 0 26-2Q31 16 18 2"/>
    <path fill="#f5504e" d="M18 2Q3 17 5 23a12 10 0 0 0 24-2Q29 16 18 2"/>
    <path d="M11 16l3-5" stroke="#ffcfac" strokeWidth="2.5"/>
    <path d="M7 23h6l3-4 4 8 3-4h4" fill="none" stroke={ivory} strokeWidth="2.2"/>
  </g>,
  prevention:<g transform="rotate(9 18 18)">
    <path fill="#1a5480" d="M18 2Q12 6 4 6v8q0 13 14 20 14-7 14-20V6Q24 6 18 2"/>
    <path fill="#4493ee" d="M17 2Q11 6 4 6v8q0 12 13 17 12-5 12-17V6Q23 6 17 2"/>
    <path fill="#62b5ff" d="M17 2Q11 6 4 6v8q0 12 13 17Z"/>
    <path d="M8 10l6-2" stroke="#c4eaff" strokeWidth="2"/>
    <path d="M10 17l5 5 9-11" fill="none" stroke={ivory} strokeWidth="4"/>
  </g>,
  review:<>
    <g transform="translate(0 -1) scale(.89)">{guide}</g>
    <path stroke={ink} strokeWidth="5.6" d="M24 25l7 7"/>
    <circle cx="20.5" cy="21.5" r="8" stroke={ink} strokeWidth="3" fill="#a9e5fb"/>
    <path stroke="white" d="M17 21q0-3 4-4" strokeWidth="2.8" fill="none"/>
  </>,
  weight:<g transform="rotate(-9 18 18)">
    <rect x="4" y="5" width="29" height="28" rx="6" fill="#2f4f62"/>
    <rect x="3" y="4" width="28" height="26" rx="5" fill="#608da5"/>
    <path fill={ivory} d="M7 10q10-5 20 0l-4 8H11Z"/>
    <path stroke="#d74642" d="M17 17l4-6" strokeWidth="2.3"/>
    <path stroke="#a3d9e7" d="M9 21v5m4-5v5m8-5v5m4-5v5" strokeWidth="2.4"/>
  </g>,
  arc:<g transform="rotate(-8 18 18)">
    <rect x="4" y="21" width="7" height="10" fill="#58af97" rx="2"/>
    <rect x="14" y="17" width="7" height="14" fill={mint} rx="2"/>
    <rect x="24" y="13" width="7" height="18" fill="#175a49" rx="2"/>
    <path stroke={ink} d="M5 15l8-6 5 2 10-7m-7-1h8v6" fill="none" strokeWidth="3.4"/>
  </g>,
  colistin:<g transform="rotate(13 18 18)">
    <rect x="7" y="9" width="22" height="24" rx="6" fill="#a44722"/>
    <rect x="7" y="8" width="20" height="23" rx="5" fill="#ee8726"/>
    <path fill={ivory} d="M7 14q10 2 20 0v13q-10 2-20 0z"/>
    <path fill="#d9c6a2" d="M27 14l2-1v13l-2 1z"/>
    {cross}
    <rect x="8" y="3" width="20" height="7" rx="2" fill={ink}/>
    <rect x="8" y="2" width="18" height="6" rx="2" fill="#507389"/>
    <path d="M11 4h7M10 12v1" stroke="white" opacity=".7"/>
  </g>,
  crrt:<g transform="rotate(8 18 18)">
    <path fill="#17529f" d="M16 2C11 10 4 16 4 22a12 12 0 0 0 24 0c0-7-8-14-12-20"/>
    <path fill="#278ff0" d="M16 2C11 10 4 16 4 22c0 11 20 12 20-2 0-6-5-13-8-18"/>
    <path fill="#2ab6cf" d="M29 6q-10 13 0 13t0-13"/>
    <path d="M12 14q-5 6-3 10M28 12l-1 2" stroke="white" strokeWidth="2.6"/>
    <circle cx="12" cy="27" r="1.3" fill="#9ef6ff"/>
  </g>,
  scores:<g transform="rotate(-9 18 18)">
    <rect x="5" y="5" width="26" height="29" rx="4" fill="#125542"/>
    <rect x="5" y="4" width="25" height="28" rx="4" fill={mint}/>
    <path fill={ivory} d="M8 8h19v21H8z"/>
    <rect x="12" y="3" width="11" height="7" rx="2" fill="#eba32c"/>
    <path stroke="#fff1a6" d="M15 5h5"/>
    <path d="M12 15l1.5 1.5 3-4M12 23l1.5 1.5 3-4" fill="none" stroke={mint}/>
    <path stroke={ink} d="M20 15h4m-4 8h4"/>
  </g>,
  'syringe-rate':<g transform="rotate(44 18 18)">
    <path stroke={ink} d="M18 25v12"/>
    <path stroke="#6653ac" strokeWidth="6" d="M18 0v30"/>
    <rect x="11" y="7" width="14" height="20" rx="2" fill="#9189cc"/>
    <path fill={ivory} d="M11 7h11v18H11z"/>
    <path fill="#369bdb" d="M11 13h11v12H11z"/>
    <path stroke="#344b77" d="M19 11h4m-3 4h3m-4 4h4m-3 4h3"/>
    <path stroke="white" opacity=".78" d="M14 10v12"/>
    <path stroke="#6543ae" strokeWidth="4" d="M13 0h10M9 7h18"/>
  </g>,
  cardio:<g transform="rotate(-8 18 18)">
    <path fill="#af2347" d="M18 9C9-2-4 12 6 23l10 9q2 2 4 0l10-9C40 10 26-1 18 9"/>
    <path fill="#f44758" d="M18 9C10-2-4 10 6 21l11 10 11-11C37 9 25-1 18 9"/>
    <path stroke="#ffb9ab" d="M7 13q0-4 5-5"/>
    <path stroke={ivory} strokeWidth="2.6" fill="none" d="M6 18h6l3-5 4 11 3-6h7"/>
  </g>,
  electro:<g transform="rotate(9 18 18)">
    <path fill="#297b84" d="M11 5v10L3 27q-3 6 4 6h22q7 0 4-6l-8-12V5Z"/>
    <path fill={ivory} d="M13 6v10L5 28q-1 2 2 2h21q3 0 2-2l-8-12V6Z"/>
    <path fill="#19b49c" d="M11 20q4-3 8 0t6 0l5 8q1 2-2 2H7q-3 0-2-2z"/>
    <path d="M11 5h14" stroke={ink} strokeWidth="4"/>
    <path d="M13 22l-3 5" stroke="white"/>
    <circle cx="19" cy="25" r="1.8" fill="#b4faaf"/>
    <circle cx="17" cy="15" r="2" fill="#19b49c"/>
  </g>,
  insulin:<g transform="rotate(39 18 18)">
    <path stroke={ink} d="M18 28v10"/>
    <rect x="13" y="-1" width="10" height="32" rx="3" fill={ink}/>
    <rect x="13" y="1" width="7" height="27" rx="2" fill="#6552bb"/>
    <path d="M13 9h10v5H13zM13 23h10v6H13z" fill={ivory}/>
    <path d="M14 25h7" stroke="#49b9d5"/>
    <path stroke="#ff8840" strokeWidth="5" d="M15 0h6M15 32h6"/>
    <path d="M15 4v2m0 11v3" stroke="#afa6fa"/>
  </g>,
  'icu-tdm':<>
    <g transform="translate(-6 0) rotate(-14 18 18)"><Tube cap={mint} liquid="#eda526"/></g>
    <g transform="translate(7 1) rotate(13 18 18)"><Tube cap={ink} liquid="#da3b48"/></g>
  </>,
  nicardipine:<g transform="rotate(41 18 18)">
    <rect x="9" y="1" width="18" height="34" rx="9" fill="#19559c"/>
    <rect x="9" y="1" width="15" height="31" rx="7.5" fill="#3988ec"/>
    <path fill={ivory} d="M9 18V10a9 9 0 1 1 18 0v8z"/>
    <path fill="#bcd7f3" d="M24 18V9q0-5-3-7 6 2 6 8v8z"/>
    <path stroke="white" strokeWidth="3" opacity=".72" d="M13 10v4m0 7v5"/>
  </g>,
  hepatic:<g transform="rotate(-6 18 18)">
    <path fill="#902f43" d="M2 26Q2 1 19 7q6 2 12 2c7 1 1 11-9 13S2 39 2 26"/>
    <path fill="#d9584f" d="M2 25Q2 1 19 7c-3 4 0 10-4 13Q2 32 2 25M21 8q7 2 11 1c4 3-4 8-13 10 2-3 0-8 2-11"/>
    <path stroke="#ffa58b" strokeWidth="3" fill="none" d="M7 16q1-5 6-6"/>
  </g>,
  special:<g transform="rotate(-7 18 18)">
    <rect x="12" y="5" width="12" height="9" rx="3" stroke={ink} fill="none" strokeWidth="4"/>
    <rect x="2" y="10" width="32" height="22" rx="5" fill="#0a5948"/>
    <rect x="2" y="9" width="30" height="20" rx="5" fill={mint}/>
    <path d="M4 16q0-5 6-5" fill="none" stroke="#7ed9b0"/>
    <circle cx="18" cy="20" r="8" fill={ivory}/>
    <g transform="translate(0 -1)">{cross}</g>
  </g>
};

const aliases=new Map([
  ['ihd','crrt'],['ecmo','cardio'],['daily','scores'],['common','scores']
]);
const illustrations=new Map([['crcl',kidney],['renal',kidney],['tdm',assay],['drugs',bottle]]);

export function ToolArt({id,className,fallback}){
  const key=aliases.get(id)||id;
  const illustration=illustrations.get(key);
  if(!illustration&&!Object.hasOwn(art,key))return fallback;
  return <svg className={className} aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" strokeLinecap="round" strokeLinejoin="round">
    {illustration?<image href={illustration} width="36" height="36"/>:<>
      <ellipse cx="18" cy="32" rx="12" ry="2" fill={ink} opacity=".13"/>
      {art[key]}
    </>}
  </svg>;
}
