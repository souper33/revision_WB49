import{h,mount}from'./ui.js';import{db,auth}from'./firebase.js';import{firebaseConfig as c}from'./config.js';
import{doc,getDoc}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
export async function diag(){
  const out=h('pre',{});mount(h('div',{},h('a',{href:'#/'},'← Retour'),h('h2',{},'🔧 Diagnostic'),h('div',{class:'card'},out)));
  const log=t=>out.append(t+'\n');
  log('Domaine : '+location.host);
  log('Projet Firebase : '+c.projectId+(String(c.apiKey).includes('REMPLACE')?'  ❌ js/config.js pas rempli':'  ✅'));
  log('Connecté : '+(auth.currentUser?auth.currentUser.email:'non'));
  log('Test Firestore…');const t0=Date.now();
  try{await Promise.race([getDoc(doc(db,'rev_pseudos','test')),new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),10000))]);
    log('✅ Firestore répond et les règles rev_pseudos sont publiées.')}
  catch(e){log(e.code==='permission-denied'?'⚠️ Firestore répond mais refuse la lecture (normal si tu n’es pas connecté). Si la connexion échoue, publie firestore.rules.':
    e.code==='timeout'?'❌ Aucune réponse en 10 s : base Firestore non créée, ou bloqueur de pub / réseau qui bloque firestore.googleapis.com.':'❌ '+(e.code||e.message))}
  log('('+(Date.now()-t0)+' ms)');}
