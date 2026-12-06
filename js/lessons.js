import{h,mount}from'./ui.js';
// Cours simplifié : une page par leçon (paragraphes + code optionnel)
export function lesson(subj,lessons,n){
  const l=lessons[n];if(!l)return mount(h('p',{},'Leçon introuvable.'));
  mount(h('div',{},h('a',{href:'#/s/'+subj},'← Retour'),h('p',{class:'mut'},`Leçon ${n+1}/${lessons.length}`),
    h('div',{class:'card'},h('h2',{},l.t),l.p.map(x=>h('p',{},x)),l.code?h('pre',{},l.code):''),
    n>0?h('a',{class:'btn',href:`#/s/${subj}/lesson/${n-1}`},'← Précédente'):'',' ',
    n<lessons.length-1?h('a',{class:'btn',href:`#/s/${subj}/lesson/${n+1}`},'Suivante →'):h('a',{class:'btn',href:`#/s/${subj}/quiz/0`},'Passer au QCM')));}
