import{h,mount}from'./ui.js';import{db}from'./firebase.js';import*as S from'./store.js';import{gradeOf}from'./grades.js';
import{collection,getDocs,updateDoc,deleteDoc,doc,query,orderBy,limit}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
export async function adminView(){
  if(!S.isAdmin())return mount(h('p',{},'Accès réservé aux administrateurs.'));
  mount(h('p',{},'Chargement…'));
  try{const snap=await getDocs(query(collection(db,'rev_users'),orderBy('xp','desc'),limit(500)));
    const rows=snap.docs.map(d=>({id:d.id,...d.data()}));
    const amount=h('input',{type:'number',value:'100',style:'width:100px'}),n=()=>parseInt(amount.value)||0;
    const btn=(l,f,c='alt')=>h('button',{class:c,style:'width:auto;display:inline;padding:4px 8px;margin:2px',onclick:f},l);
    const tb=h('tbody');
    rows.forEach(r=>{const info=h('td',{}),show=()=>info.textContent=`${r.xp||0} XP · ${gradeOf(r.xp||0).name} · ${r.coins||0} 🪙 · ${Object.keys(r.owned||{}).length} cartes`;show();
      const upd=async patch=>{try{await updateDoc(doc(db,'rev_users',r.id),patch);Object.assign(r,patch);show()}catch(e){alert(S.errMsg(e))}};
      const tr=h('tr',{},h('td',{},r.pseudo),info,h('td',{},
        btn('+XP',()=>upd({xp:Math.max(0,(r.xp||0)+n())})),btn('+🪙',()=>upd({coins:Math.max(0,(r.coins||0)+n())})),
        btn('Reset',()=>confirm('Remettre à zéro '+r.pseudo+' ?')&&upd({xp:0,coins:0,best:{},cards:{},owned:{}})),
        btn('Supprimer',async()=>{if(!confirm('Supprimer le profil '+r.pseudo+' ?'))return;
          await deleteDoc(doc(db,'rev_users',r.id));await deleteDoc(doc(db,'rev_pseudos',r.pseudo)).catch(()=>{});tr.remove()},'ko')));tb.append(tr)});
    mount(h('div',{},h('h2',{},'🛠 Administration'),h('a',{href:'#/'},'← Accueil'),
      h('div',{class:'card'},`${rows.length} comptes · ${rows.reduce((a,r)=>a+(r.xp||0),0)} XP · ${rows.reduce((a,r)=>a+(r.coins||0),0)} 🪙 en circulation`),
      h('div',{class:'card'},h('label',{},'Montant pour +XP / +🪙 (négatif pour retirer) : '),amount),
      h('div',{class:'card',style:'overflow:auto'},h('table',{},h('thead',{},h('tr',{},h('th',{},'Pseudo'),h('th',{},'Profil'),h('th',{},'Actions'))),tb)),
      h('p',{class:'mut'},'Supprimer un profil ne supprime pas le compte de connexion : fais-le dans Firebase Authentication si besoin. Les changements d’un joueur s’affichent chez lui à sa prochaine connexion.')));
  }catch(e){mount(h('p',{},S.errMsg(e)))}}
