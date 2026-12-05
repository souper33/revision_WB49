import{auth,db}from'./firebase.js';
import{createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,deleteUser}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import{doc,getDoc,getDocs,updateDoc,writeBatch,collection,query,where,limit}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
// Profil en cache (lecture synchrone pour l'UI), écritures Firestore en arrière-plan.
let me=null,prof=null,admin=false,pending=false; // pending = compte Google sans pseudo choisi
const mail=p=>p+'@revisions.app',ref=()=>doc(db,'rev_users',me.uid),claim=p=>doc(db,'rev_pseudos',p);
const fresh=pseudo=>({pseudo,xp:0,best:{},cards:{},created:Date.now()});
const clean=p=>{p=p.toLowerCase();if(!/^[a-z0-9_-]{3,20}$/.test(p))throw{code:'app/pseudo'};return p};
// Timeout : si Firestore ne répond pas, on affiche une vraie erreur au lieu de rester bloqué
const T=(p,ms=15000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'app/timeout'}),ms))]);
const reset=()=>{me=prof=null;admin=false;pending=false};
// En cas d'échec d'une connexion, on repart d'un état propre (déconnecté)
const guard=fn=>async(...a)=>{try{return await fn(...a)}catch(e){try{await signOut(auth)}catch{}reset();throw e}};
async function taken(p){
  if((await T(getDoc(claim(p)))).exists())return true;
  return !(await T(getDocs(query(collection(db,'rev_users'),where('pseudo','==',p),limit(1))))).empty;}
// Crée profil + réservation du pseudo en une seule écriture atomique
async function createProfile(p){
  if(await taken(p))throw{code:'app/taken'};
  const b=writeBatch(db);prof=fresh(p);b.set(ref(),prof);b.set(claim(p),{uid:me.uid});
  try{await T(b.commit())}catch(e){prof=null;throw e.code==='permission-denied'?{code:'app/taken'}:e}
  pending=false;}
async function load(){
  pending=false;prof=null;admin=false;
  const s=await T(getDoc(ref()));
  if(s.exists())prof=s.data();
  else if(me.providerData.some(i=>i.providerId==='google.com'))pending=true;
  else await createProfile(me.email.split('@')[0]);
  if(prof)try{admin=(await T(getDoc(doc(db,'rev_admins',me.uid)))).exists()}catch{admin=false}}
export const ready=()=>new Promise(res=>{const off=onAuthStateChanged(auth,async u=>{off();me=u;if(u)try{await load()}catch{}res(u)})});
export const user=()=>prof?.pseudo??null;
export const needsPseudo=()=>pending&&!!me;
export const isAdmin=()=>admin;
export const uid=()=>me?.uid;
export const signup=guard(async(p,pw)=>{p=clean(p);
  me=(await createUserWithEmailAndPassword(auth,mail(p),pw)).user;
  try{await createProfile(p)}catch(e){await deleteUser(me).catch(()=>{});throw e}});
export const login=guard(async(p,pw)=>{p=clean(p);me=(await signInWithEmailAndPassword(auth,mail(p),pw)).user;await load()});
export const loginGoogle=guard(async()=>{me=(await signInWithPopup(auth,new GoogleAuthProvider())).user;await load()});
export async function choosePseudo(p){await createProfile(clean(p));admin=false}
export const logout=async()=>{await signOut(auth);reset()};
export const progress=()=>prof??fresh('');
export function record(subj,mode,score,total){
  const id=subj+':'+mode,pct=Math.round(score/total*100);
  prof.best[id]=Math.max(prof.best[id]||0,pct);prof.xp+=score*10;
  updateDoc(ref(),{xp:prof.xp,best:prof.best}).catch(e=>console.error(e));return pct;}
export function markCard(id,known){prof.cards[id]=known;updateDoc(ref(),{['cards.'+id]:known}).catch(e=>console.error(e));}
const NOFS='Firestore ne répond pas. Vérifie : base Firestore créée, règles publiées, bloqueur de pub désactivé. Clique sur « Diagnostic ».';
export const errMsg=e=>({'app/pseudo':'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou -).','app/taken':'Ce pseudo est déjà pris.','app/timeout':NOFS,'unavailable':NOFS,
  'auth/invalid-credential':'Pseudo ou mot de passe incorrect.','auth/email-already-in-use':'Ce pseudo est déjà pris.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).',
  'auth/operation-not-allowed':'Cette méthode de connexion n’est pas activée dans Firebase Authentication.',
  'auth/popup-closed-by-user':'Fenêtre Google fermée avant la fin.','auth/popup-blocked':'Popup bloquée : autorise-la pour ce site.',
  'auth/unauthorized-domain':'Domaine non autorisé : ajoute '+location.host+' dans Authentication > Paramètres > Domaines autorisés.',
  'auth/network-request-failed':'Pas de connexion réseau vers Firebase.','failed-precondition':'Base Firestore introuvable : crée-la dans la console Firebase.',
  'permission-denied':'Accès refusé : publie les règles firestore.rules dans Firebase.'}[e.code]||'Erreur : '+(e.code||e.message));
