import{h,mount,load}from'./ui.js';import*as S from'./store.js';import{tcard,LABEL}from'./shop.js';
export async function collection(){
  const cards=await load('cards'),o=S.progress().owned,have=cards.filter(c=>o[c.id]).length;
  mount(h('div',{},h('h2',{},`🗂 Collection ${have}/${cards.length}`),h('a',{href:'#/'},'← Accueil'),
    h('div',{class:'bar'},h('i',{style:`width:${have/cards.length*100}%`})),
    h('div',{class:'cards',style:'margin-top:12px'},cards.map(c=>o[c.id]?tcard(c,o[c.id]):
      h('div',{class:'tcard locked'},h('div',{class:'em'},'❓'),h('b',{},'???'),h('small',{},LABEL[c.r]))))));}
