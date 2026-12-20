import {handbookGroups} from './icu/catalog.js';

// Routes that already have a dedicated page keep that page, its search and pins.
// Small families expand directly in the toolkit. No calculator is copied.
export const generalTools=['crcl','tdm','colistin','drugs'];
export const icuTools=[
  {key:'scores',id:'scores'},
  ...handbookGroups.map(({key,title,items})=>{
    if(items.length===1)return {key,id:items[0].id};
    if(['special','electro','insulin','icu-tdm','cardio'].includes(key))return {key,id:key};
    return {key,title,items};
  })
];
