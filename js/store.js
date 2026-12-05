import{auth,db}from'./firebase.js';
import{createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import{doc,getDoc,setDoc,updateDoc}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
// Profil en cache (lecture synchrone pour l'UI), écritures Firestore en arrière-plan.
let me=null,prof=null,admin=false;
const mail=p=>p+'@revisions.app',ref=()=>doc(db,'rev_users',me.uid);
const fresh=pseudo=>({pseudo,xp:0,best:{},cards:{},created:Date.now()});
async function load(){
  const s=await getDoc(ref());
  if(s.exists())prof=s.data();
  else{prof=fresh(me.email.split('@')[0]);await setDoc(ref(),prof);}
  admin=(await getDoc(doc(db,'rev_admins',me.uid))).exists();}
export const ready=()=>new Promise(res=>{const off=onAuthStateChanged(auth,async u=>{off();me=u;if(u)try{await load()}catch{}res(u)})});
export const user=()=>prof?.pseudo??null;
export const isAdmin=()=>admin;
export const uid=()=>me?.uid;
const clean=p=>{p=p.toLowerCase();if(!/^[a-z0-9_-]{3,20}$/.test(p))throw{code:'app/pseudo'};return p};
export async function signup(p,pw){p=clean(p);me=(await createUserWithEmailAndPassword(auth,mail(p),pw)).user;
  prof=fresh(p);await setDoc(ref(),prof);admin=false;}
export async function login(p,pw){p=clean(p);me=(await signInWithEmailAndPassword(auth,mail(p),pw)).user;await load();}
export const logout=async()=>{await signOut(auth);me=prof=null;admin=false};
export const progress=()=>prof??fresh('');
export function record(subj,mode,score,total){
  const id=subj+':'+mode,pct=Math.round(score/total*100);
  prof.best[id]=Math.max(prof.best[id]||0,pct);prof.xp+=score*10;
  updateDoc(ref(),{xp:prof.xp,best:prof.best}).catch(()=>{});return pct;}
export function markCard(id,known){prof.cards[id]=known;updateDoc(ref(),{['cards.'+id]:known}).catch(()=>{});}
export const errMsg=e=>({'app/pseudo':'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou -).','auth/invalid-credential':'Pseudo ou mot de passe incorrect.',
  'auth/email-already-in-use':'Ce pseudo est déjà pris.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).',
  'auth/operation-not-allowed':'Active « E-mail/Mot de passe » dans Firebase Authentication.','permission-denied':'Accès refusé par les règles Firestore.'}[e.code]||'Erreur : '+(e.code||e.message));
