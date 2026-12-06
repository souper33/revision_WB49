import{h,mount,load}from'./ui.js';import*as S from'./store.js';
export const LABEL={commune:'Commune',rare:'Rare',legendaire:'Légendaire'};
export const tcard=(c,n=0)=>h('div',{class:'tcard '+c.r},h('div',{class:'em'},c.e),h('b',{},c.n),
  h('small',{},LABEL[c.r]+(n>1?' ×'+n:'')),h('small',{},c.t));
export async function shop(){
  const cards=await load('cards');
  const view=(got,err)=>{const p=S.progress(),can=p.coins>=S.BOOSTER_PRICE;
    const attrs={onclick:()=>{try{view(S.buyBooster(cards))}catch(e){view(null,S.errMsg(e))}}};if(!can)attrs.disabled='';
    mount(h('div',{},h('h2',{},'🛒 Boosters'),h('a',{href:'#/'},'← Accueil'),
      h('div',{class:'card'},h('p',{},`Tu as ${p.coins} 🪙. Un booster coûte ${S.BOOSTER_PRICE} 🪙 et contient 3 cartes.`),
        h('p',{class:'mut'},'Chances : commune 70 % · rare 25 % · légendaire 5 %. Gagne des pièces en terminant des QCM et des chronos.'),
        h('button',attrs,`Ouvrir un booster (${S.BOOSTER_PRICE} 🪙)`),err?h('p',{class:'err'},err):''),
      got?h('div',{},h('h3',{},'Tes nouvelles cartes !'),h('div',{class:'cards'},got.map(c=>tcard(c))),h('p',{},h('a',{href:'#/collection'},'Voir ma collection →'))):''));};
  view();}
