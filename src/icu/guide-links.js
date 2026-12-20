import {studyHash} from './academy/routes.js';

// Keep the normal link free of local state. Old bookmarks only carry a
// validated course locator. Transfers are distinct, opt-in links.
export const studyURL='https://so-tay-icu.kh-ng-gian-l-8982.chatgpt.site/';
export function courseLink({kind,id}){
  return studyURL+studyHash(kind,id);
}
export function courseProgressLink(raw){
  try{
    const ids=JSON.parse(raw);
    if(!Array.isArray(ids)||!ids.length||ids.length>84||
      !ids.every(id=>Number.isInteger(id)&&id>=1&&id<=84))return '';
    return studyURL+'#nhap-duoc='+[...new Set(ids)].join(',');
  }catch{return ''}
}
export function transferLinks(){
  try{
    return {
      course:courseProgressLink(localStorage.getItem('pharmacalc.icu.course.completed.v1')),
      simulator:progressLink(localStorage.getItem('pharmacalc.icu-learning.v1'))
    };
  }catch{return {}}
}
export function progressLink(raw){
  try{
    const {cases,lessons}=JSON.parse(raw);
    const valid=(list,max,pattern)=>Array.isArray(list)&&list.length<=max&&
      list.every(id=>typeof id==='string'&&pattern.test(id));
    if(!valid(cases,86,/^[EMIT][0-9]{2}$/)||!valid(lessons,369,/^(?:[0-9]{2}\.|[A-ZĐ])[0-9]{2}$/))return '';
    if(!cases.length&&!lessons.length)return '';
    return studyURL+'#tien-do='+cases.join(',')+'~'+lessons.map(encodeURIComponent).join(',');
  }catch{return ''}
}
