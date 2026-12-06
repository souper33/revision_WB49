import{h,mount}from'./ui.js';import{db}from'./firebase.js';import*as S from'./store.js';import{gradeOf}from'./grades.js';
import{collection,getDocs,query,orderBy,limit}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
export async function leaderboard(){
  mount(h('p',{},'Chargement du classement…'));
  try{const snap=await getDocs(query(collection(db,'rev_users'),orderBy('xp','desc'),limit(20)));
    const medal=['🥇','🥈','🥉'];
    mount(h('div',{},h('h2',{},'🏆 Classement général'),h('a',{href:'#/'},'← Accueil'),h('div',{class:'card'},
      snap.empty?h('p',{},'Personne pour l’instant : sois le premier !'):
      snap.docs.map((d,i)=>{const u=d.data();return h('p',{style:d.id===S.uid()?'font-weight:700':''},
        `${medal[i]||(i+1)+'.'} ${u.pseudo} — ${gradeOf(u.xp).name} — ${u.xp} XP`)}))));
  }catch(e){mount(h('p',{},S.errMsg(e)))}}
