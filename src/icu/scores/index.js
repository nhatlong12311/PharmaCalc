import neuro from './neuro.js';
import organs from './organs.js';
import vascular from './vascular.js';
import prevention from './prevention.js';
import situations from './situations.js';
import {roundsGuides,neuroGuides,organGuides,vascularGuides,preventionGuides,situationGuides,reviewGuides} from './guides.js';

function topic(key,title,tools,guides){
  const items=[...tools,...guides].map(item=>({...item,group:key,score:true}));
  return {key,title,items,score:true};
}

export const scoreGroups=[
  topic('daily','Đi buồng',[],roundsGuides),
  topic('neuro','An thần, ý thức, đau và sảng',neuro,neuroGuides),
  topic('organs','Suy tạng và độ nặng',organs,organGuides),
  topic('vascular','Tim mạch, huyết khối và chảy máu',vascular,vascularGuides),
  topic('prevention','Dự phòng',prevention,preventionGuides),
  topic('situations','Đánh giá theo tình huống',situations,situationGuides),
  topic('review','Điểm dễ sai và nguồn tham khảo',[],reviewGuides)
];
