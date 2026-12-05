import{h,mount}from'./ui.js';import{db}from'./firebase.js';import*as S from'./store.js';
import{collection,getDocs,updateDoc,deleteDoc,doc,query,orderBy,limit}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
export async function adminView(){
  if(!S.isAdmin())return mount(h('p',{},'Accès réservé aux administrateurs.'));
  mount(h('p',{},'Chargement…'));
  try{const snap=await getDocs(query(collection(db,'rev_users'),orderBy('xp','desc'),limit(500)));
    const rows=snap.docs.map(d=>({id:d.id,...d.data()}));
    const tb=h('tbody');
    rows.forEach(r=>{const xp=h('td',{},String(r.xp||0)),tr=h('tr',{},h('td',{},r.pseudo),xp,
      h('td',{},h('button',{class:'alt',style:'width:auto;display:inline;padding:4px 8px',onclick:async()=>{
          if(!confirm('Remettre à zéro '+r.pseudo+' ?'))return;
          await updateDoc(doc(db,'rev_users',r.id),{xp:0,best:{},cards:{}});xp.textContent='0'}},'Reset'),' ',
        h('button',{class:'ko',style:'padding:4px 8px',onclick:async()=>{
          if(!confirm('Supprimer le profil '+r.pseudo+' ?'))return;
          await deleteDoc(doc(db,'rev_users',r.id));await deleteDoc(doc(db,'rev_pseudos',r.pseudo)).catch(()=>{});tr.remove()}},'Supprimer')));tb.append(tr)});
    mount(h('div',{},h('h2',{},'🛠 Administration'),
      h('div',{class:'card'},`${rows.length} comptes · ${rows.reduce((a,r)=>a+(r.xp||0),0)} XP au total`),
      h('div',{class:'card',style:'overflow:auto'},h('table',{},h('thead',{},h('tr',{},h('th',{},'Pseudo'),h('th',{},'XP'),h('th',{},'Actions'))),tb)),
      h('p',{class:'mut'},'Supprimer un profil ne supprime pas le compte de connexion : fais-le dans Firebase Authentication si besoin.')));
  }catch(e){mount(h('p',{},S.errMsg(e)))}}
 
