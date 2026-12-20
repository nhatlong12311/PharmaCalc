import {useForm} from './parts.jsx';
import {language} from './i18n/locale.js';

// Presence, not validity. Do not interpolate clinical values or infer a dose.
export function EntryProgress(){
  const {mode,p}=useForm();
  const samples=!['crcl','v-emp','a-start'].includes(mode);
  const en=language==='en',crcl=mode==='crcl';
  const fields=samples?['t1','c1','t2','c2']:[
    'sex','age',...(!crcl||p.weightType!=='ideal'?['weight']:[]),
    ...(!crcl||p.weightType!=='real'?['height']:[]),'scr'
  ];
  const count=fields.filter(key=>String(p[key]??'').trim()!=='').length;
  const label=samples?(en?'Sample times and levels':'Thời điểm và nồng độ mẫu'):
    (en?'Patient information':'Thông tin bệnh nhân');
  return <div className="entry-progress" role="progressbar" aria-label={label}
    aria-valuemin={0} aria-valuemax={fields.length} aria-valuenow={count}>
    <div><span>{label}</span><b>{en?'Entered':'Đã nhập'} {count}/{fields.length}</b></div>
    <div aria-hidden="true">{fields.map((field,i)=>
      <span key={field} className={i<count?'entered':''}/>)}</div>
  </div>;
}
