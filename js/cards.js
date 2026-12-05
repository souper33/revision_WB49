import{h,mount,shuffle}from'./ui.js';import{markCard}from'./store.js';
export function runCards(subj,cards){
  let deck=shuffle(cards.map((c,i)=>({id:subj+i,f:c[0],b:c[1]}))),i=0,shown=false;
  const draw=()=>{if(i>=deck.length)return mount(h('div',{class:'card'},h('h2',{},'Paquet terminé 🎉'),
      h('button',{onclick:()=>{deck=shuffle(deck);i=0;draw()}},'Recommencer'),' ',h('a',{class:'btn',href:'#/s/'+subj},'Retour')));
    const c=deck[i],face=h('div',{class:'card flip'},shown?c.b:c.f);
    face.onclick=()=>{shown=!shown;draw()};
    const nx=k=>{markCard(c.id,k);if(!k)deck.push(c);i++;shown=false;draw()};
    mount(h('div',{},h('h2',{},`Flashcards ${i+1}/${deck.length}`),face,
      h('p',{class:'mut'},'Touche la carte pour la retourner'),
      shown?h('div',{},h('button',{class:'ko',onclick:()=>nx(false)},'À revoir'),' ',h('button',{class:'ok',onclick:()=>nx(true)},'Je savais')):''));};
  draw();}
