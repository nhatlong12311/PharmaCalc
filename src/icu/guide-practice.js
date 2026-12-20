import filters from './practice-filter.js';
import physiology from './practice-phys.js';
import patients from './practice-pop.js';
import liver from './practice-liver.js';
import antibiotics from './practice-ab.js';
import antifungalNeuro from './practice-fungi.js';
import other from './practice-other.js';

const lessons={...filters,...physiology,...patients,...liver};
for(const group of [antibiotics,antifungalNeuro,other]){
  for(const [name,practice] of Object.entries(group))lessons['tdm-'+name]=practice;
}
export const practiceFor=id=>lessons[id];

// Index only published lesson content, never form values or patient history.
const searchTerms=new Map(Object.entries(lessons).map(([id,p])=>[id,
  [p.title,...p.rows.flat(),...p.steps.flat(),p.result,p.monitor,p.alt.title,...p.alt.steps.flat(),p.alt.result,p.alt.monitor].join(' ')]));
export const practiceText=id=>searchTerms.get(id)||'';

// The subtools of the special situation modules open in their parent panel.
// No estimates from the cases are transferred into a patient form.
export const lessonTools={
  common:'sp-general',renal:'crcl',combined:'crrt',
  ihd:'sp-ihd',tpe:'sp-tpe',adsorption:'sp-ads',ecmo:'sp-ecmo',
  arc:'sp-arc',weight:'sp-weight',albumin:'sp-albumin',burns:'sp-burn',
  shock:'sp-sepsis',temperature:'sp-ttm',frailty:'sp-older',pregnancy:'sp-preg',
  cardiac:'sp-heart',transplant:'sp-graft',neuro:'sp-neuro',hematology:'sp-heme',
  'tdm-vancomycin':'tdm','tdm-vancomycin-crrt':'crrt','tdm-vancomycin-ihd':'sp-ihd',
  'tdm-gentamicin':'tdm','tdm-amikacin':'tdm',
  'tdm-beta-lactam':'beta-css-mic','tdm-cefepim':'beta-free','tdm-linezolid':'linezolid-trough',
  'tdm-colistin':'colistin','tdm-polymyxin-b':'polymyxin-dose','tdm-daptomycin':'crrt',
  'tdm-voriconazol':'voriconazol-trough','tdm-fluconazol':'fluconazol-mic',
  'tdm-posaconazol':'posaconazol-trough','tdm-itraconazol':'itraconazol-trough',
  'tdm-isavuconazol':'isavuconazol-trough','tdm-flucytosin':'flucytosin-renal',
  'tdm-phenytoin':'phenytoin-albumin-icu','tdm-levetiracetam':'levetiracetam-trough',
  'tdm-digoxin':'digoxin-crcl','tdm-enoxaparin':'enox-anti-xa','tdm-heparin':'ufh-adjust',
  'tdm-tacrolimus':'tacrolimus-trough','tdm-ciclosporin':'sp-graft',
  'tdm-mycophenolat':'sp-graft','tdm-theophylin':'hepatic'
};

export const relatedCases={
  common:'tdm-vancomycin',renal:'tdm-levetiracetam',combined:'tdm-beta-lactam',
  'hepatic-infection':'tdm-voriconazol','hepatic-monitoring':'tdm-levetiracetam',
  'hepatic-tiers':'tdm-mtor','hepatic-acute':'tdm-echinocandin',
  ihd:'tdm-vancomycin-ihd',albumin:'tdm-phenytoin',ecmo:'tdm-isavuconazol',arc:'tdm-cefepim',
  weight:'tdm-gentamicin',burns:'tdm-enoxaparin',shock:'tdm-amikacin',
  transplant:'tdm-tacrolimus',hematology:'tdm-beta-lactam',tpe:'tdm-warfarin',
  neuro:'tdm-valproat',frailty:'tdm-digoxin',cardiac:'tdm-digoxin',
  'tdm-vancomycin':'common','tdm-vancomycin-ihd':'ihd','tdm-vancomycin-crrt':'crrt',
  'tdm-gentamicin':'weight','tdm-amikacin':'shock','tdm-tobramycin':'ihd',
  'tdm-linezolid':'hepatic-infection','tdm-beta-lactam':'combined','tdm-cefepim':'arc',
  'tdm-teicoplanin':'albumin','tdm-daptomycin':'albumin','tdm-colistin':'crrt','tdm-polymyxin-b':'crrt',
  'tdm-itraconazol':'transplant','tdm-posaconazol':'transplant','tdm-isavuconazol':'ecmo',
  'tdm-flucytosin':'renal','tdm-fluconazol':'crrt','tdm-voriconazol':'hepatic-infection',
  'tdm-echinocandin':'hepatic-acute','tdm-amphotericin-b':'renal',
  'tdm-phenytoin':'albumin','tdm-levetiracetam':'hepatic-monitoring','tdm-valproat':'neuro',
  'tdm-lacosamid':'crrt','tdm-phenobarbital':'ihd','tdm-carbamazepin':'hepatic',
  'tdm-digoxin':'frailty','tdm-enoxaparin':'burns','tdm-heparin':'hepatic-monitoring',
  'tdm-argatroban':'hepatic-acute','tdm-bivalirudin':'combined','tdm-warfarin':'tpe',
  'tdm-tacrolimus':'transplant','tdm-ciclosporin':'transplant','tdm-mtor':'hepatic-tiers',
  'tdm-mycophenolat':'albumin','tdm-theophylin':'hepatic-tiers','tdm-lithium':'ihd'
};
