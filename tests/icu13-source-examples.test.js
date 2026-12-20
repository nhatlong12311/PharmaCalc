// Independent fixtures from the last paragraph of §25, in document order.
// Use the form parser with explicit UI values rather than calculator samples,
// and compare numerical results at the precision printed in the document.
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate} from '../src/icu/core.js';
import crrt from '../src/icu/crrt-form.js';
import extracorp from '../src/special/extracorp.js';
import renal from '../src/special/renal.js';
import shock from '../src/special/shock.js';
import patients from '../src/special/patients.js';

const tools=[...extracorp,...renal,...shock,...patients,crrt];
const indexed='mL/phút/1,73 m²';
const elder={age:80,sex:'F',height:150,weight:45,scr:'0,6'};
const obese={sex:'M',height:165,weight:120};
const machine={drug:'meropenem',modality:'cvvh',hours:24,sc:'0,9',weight:70,blood:200,hct:30};
const anuric={...machine,goal:'css',preFlow:0,postFlow:1750,net:0,renal:'anuria',outside:50,css:8};

function example(name,id,inputs,verify){
  test('ICU gộp · Ca đối chiếu mục 25 · '+name,()=>{
    const calc=tools.find(c=>c.id===id);
    assert.ok(calc,id);
    const values=Object.fromEntries(Object.entries(inputs).map(([field,value])=>[field,String(value)]));
    const result=evaluate(calc,values);
    const row=(label,unit)=>{
      const matches=result.rows.filter(([key,,units])=>label.test(key)&&units===unit);
      assert.equal(matches.length,1,name+' · '+label+' · '+unit);
      return matches[0][1];
    };
    verify(row);
  });
}
function rounded(value,expected,digits){
  assert.ok(Number.isFinite(value));
  assert.equal(Number(value.toFixed(digits)),expected);
}
const fraction=(row,label)=>row(label,'%')/100;

// §15.2 gives 53.1 using the 45 kg measured weight. The separate BMI rule
// would choose Devine's 43.316 kg IBW. The two rows must remain distinct.
example('cg','sp-elder-renal',elder,r=>{
  rounded(r(/^CG theo TBW/,'mL/phút'),53.1,1);
  rounded(r(/^CG theo BMI.*IBW/,'mL/phút'),51.14,2);
  rounded(r(/^CG chuẩn hóa.*TBW/,indexed),67.1,1);
});
example('ckd_epi_2021','sp-elder-renal',elder,r=>rounded(r(/^CKD-EPI 2021$/,indexed),90.7,1));
example('bis1','sp-elder-renal',elder,r=>rounded(r(/^BIS1$/,indexed),74.4,1));
example('crcl_measured','sp-arc-measured',
  {height:170,weight:70,ucr:45,urine:1400,scr:'0,6',minutes:480},
  r=>assert.equal(r(/mCrCl tuyệt đối/,'mL/phút'),218.75));
example('arctic_score','sp-arc-score',
  {normal:'yes',age:35,sex:'M',scr:'0,6',trauma:'yes',msofa:4},
  r=>assert.equal(r(/^ARCTIC$/,'điểm'),9));
example('adjbw','sp-obesity-size',obese,r=>{
  rounded(r(/^IBW$/,'kg'),61.466,3);
  rounded(r(/^AdjBW$/,'kg'),84.88,2);
});
example('lbw','sp-obesity-size',obese,r=>rounded(r(/^LBW$/,'kg'),68.66,2));
example('meropenem_ci_pea','sp-arc-pea',{drug:'mero',crcl:200,mero:8},
  r=>rounded(r(/Pea/,'g/24 giờ'),3.54,2));

example('cl_crrt','crrt',{...machine,goal:'filter',preFlow:2000,postFlow:0,net:100},
  r=>rounded(r(/CL quả lọc trung bình/,'mL/phút'),25.4,1));
example('frec','crrt',anuric,r=>{
  assert.equal(r(/CL quả lọc trung bình/,'mL/phút'),26.25);
  rounded(fraction(r,/Tỷ lệ CL qua quả lọc/),0.34,2);
});
example('dose_for_css','crrt',anuric,r=>{
  assert.equal(r(/CL toàn phần/,'mL/phút'),76.25);
  // §4.2 quotes about 880. §25 prints 878 to the nearest mg.
  rounded(r(/Duy trì truyền liên tục/,'mg/24 giờ'),878.4,1);
  rounded(r(/Duy trì truyền liên tục/,'mg/24 giờ'),878,0);
});
example('removed_fraction','sp-ihd-removal',{method:'known',filter:6,base:'0,23',vd:21,hours:4},
  r=>rounded(fraction(r,/Bị loại trong cả phiên/),0.69,2));
// §25 omits before_72h (False) and returns the same maintenance value
// for both endpoints. The UI merges equal endpoints into one number.
example('vancomycin_ihd','sp-vanco-ihd',{kg:70,timing:'sau',membrane:'cao',pause:'usual'},r=>{
  assert.equal(r(/^Nạp/,'mg'),1750);
  assert.equal(r(/^Duy trì/,'mg'),700);
});
example('colistin_cba_day','sp-colistin-intermittent',{schedule:'sled',hours:8},
  r=>assert.equal(r(/Duy trì/,'mg CBA/ngày'),234));
example('tpe_removed_body','sp-tpe-removal',{method:'kaplan',kg:70,hct:35,volumes:'1,5',vdKg:'0,15'},r=>{
  rounded(r(/Thể tích huyết tương/,'L'),2.9575,4);
  assert.equal(r(/Vd toàn cơ thể/,'L'),10.5);
  rounded(fraction(r,/Loại khỏi toàn cơ thể/),0.22,2);
});
example('column_cl','sp-column-clearance',{method:'measured',blood:120,hct:30,inlet:100,outlet:10},
  r=>rounded(r(/CL qua cột/,'mL/phút'),75.6,1));
example('argatroban_ecmo','sp-ecmo-argatroban',{msofa:10},r=>rounded(r(/Dingman/,'mcg/kg/phút'),0.42,2));
example('fu_at_albumin','sp-albumin-fu',{fu:5,alb:20,normal:40},
  r=>rounded(fraction(r,/Tỷ lệ tự do/),0.095,3));
example('phenytoin_corrected','sp-albumin-correct',{pheny:8,alb:2},
  r=>assert.equal(r(/Phenytoin.*0,2$/,'mg/L'),16));

example('burn_fluid','sp-burn-fluid',{mode:'parkland',kg:70,tbsa:40},r=>{
  assert.equal(r(/24 giờ đầu.*Parkland/,'mL'),11200);
  assert.equal(r(/8 giờ đầu/,'mL/giờ'),700);
  assert.equal(r(/16 giờ tiếp/,'mL/giờ'),350);
});
example('vanc_cl_burn','sp-burn-pk',{mode:'vanc',crcl:160},
  r=>rounded(r(/^CL vancomycin/,'L/giờ'),8.68,2));
example('cl_fraction_hypothermia','sp-cooling',{mode:'cyp',temp:33,pct:7},
  r=>rounded(fraction(r,/CL còn lại/),0.75,2));
example('midazolam_cl_icu','sp-elder-sedation',{age:80,sex:'F'},
  r=>rounded(r(/CL midazolam/,'L/giờ'),8.08,2));
example('apixaban_af_dose_mg','sp-elder-dose',{drug:'apix',age:80,weight:45,scr:'0,6'},
  r=>assert.equal(r(/^Apixaban/,'mg/lần'),2.5));
example('cpo','sp-cardiac-power',{map:60,co:3},r=>rounded(r(/Công suất tim/,'W'),0.40,2));
example('milrinone_rate_label','sp-milrinone-label',{indexed:35},
  r=>rounded(r(/Đối chiếu bảng thận/,'mcg/kg/phút'),0.355,3));
example('tac_with_azole','sp-cni-azole',{drug:'tac',azole:'vori',tac:10},
  r=>rounded(r(/^Tacrolimus$/,'mg/ngày'),3.33,2));
example('esett_dose','sp-esett',{drug:'levetiracetam',kg:70},r=>assert.equal(r(/^Levetiracetam$/,'mg'),4200));
example('pcc_warfarin','sp-pcc-warfarin',{inr:5,kg:70},r=>assert.equal(r(/^PCC/,'đơn vị'),2450));
example('mascc','sp-mascc',{burden:'moderate',hypotension:'yes',copd:'no',solid:'yes',dehydration:'no',outpatient:'no',age:45},
  r=>assert.equal(r(/^MASCC$/,'điểm'),16));
example('meropenem_lee','sp-meropenem-lee',{crcl:150,kg:70},r=>{
  rounded(r(/Thanh thải meropenem/,'L/giờ'),12.1,1);
  rounded(r(/Thể tích phân bố/,'L'),16.8,1);
});

// Additional guardrails for the dose caps encoded next to the §25 fixtures.
example('esett_dose · trần 4500 mg','sp-esett',{drug:'levetiracetam',kg:100},
  r=>assert.equal(r(/^Levetiracetam$/,'mg'),4500));
for(const [inr,cap] of [[3,2500],[5,3500],[7,5000]]){
  example('pcc_warfarin · trần '+cap,'sp-pcc-warfarin',{inr,kg:140},
    r=>assert.equal(r(/^PCC/,'đơn vị'),cap));
}
