// A timed urine collection extends the anuric example in ICU §4.2.
// Keep the original clearance-only mode for comparing the four scenarios.
import {calculateDose} from './crrt-dose.js';

export const urineSample={ucr:48,scr:2,volume:360,duration:12};
export const meropenemCase={outside:50,renalNormal:130,css:8,weight:70,sc:0.9};

export function guideMeropenem(hours,withRenal,goal='clearance'){
  const {outside,renalNormal,css,weight,sc}=meropenemCase;
  return calculateDose({
    drug:'meropenem',goal,modality:'cvvh',weight,sc,css,
    preFlow:0,postFlow:25*weight,net:0,blood:200,hct:30,hours,outside,
    ...(withRenal?{renal:'collection',...urineSample,renalNormal}:{renal:'anuria'})
  });
}
