import{auth,db}from'./firebase.js';
import{createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,deleteUser}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import{doc,getDoc,getDocs,updateDoc,writeBatch,collection,query,where,limit}from'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
// Profil en cache (lecture synchrone pour l'UI), écritures Firestore en arrière-plan.
let me=null,prof=null,admin=false,pending=false; // pending = compte Google sans pseudo choisi
const mail=p=>p+'@revisions.app',ref=()=>doc(db,'rev_users',me.uid),claim=p=>doc(db,'rev_pseudos',p);
const fresh=pseudo=>({pseudo,xp:0,best:{},cards:{},created:Date.now()});
const clean=p=>{p=p.toLowerCase();if(!/^[a-z0-9_-]{3,20}$/.test(p))throw{code:'app/pseudo'};return p};
// Pseudo pris ? (réservation rev_pseudos + anciens profils)
async function taken(p,signedIn){
  if((await getDoc(claim(p))).exists())return true;
  if(!signedIn)return false;
  return !(await getDocs(query(collection(db,'rev_users'),where('pseudo','==',p),limit(1)))).empty;}
// Crée profil + réservation du pseudo en une seule écriture atomique
async function createProfile(p){
  if(await taken(p,true))throw{code:'app/taken'};
  const b=writeBatch(db);prof=fresh(p);b.set(ref(),prof);b.set(claim(p),{uid:me.uid});
  try{await b.commit()}catch(e){prof=null;throw e.code==='permission-denied'?{code:'app/taken'}:e}
  pending=false;}
async function load(){
  pending=false;prof=null;admin=false;
  const s=await getDoc(ref());
  if(s.exists())prof=s.data();
  else if(me.providerData.some(i=>i.providerId==='google.com'))pending=true;
  else await createProfile(me.email.split('@')[0]);
  if(prof)admin=(await getDoc(doc(db,'rev_admins',me.uid))).exists();}
export const ready=()=>new Promise(res=>{const off=onAuthStateChanged(auth,async u=>{off();me=u;if(u)try{await load()}catch{}res(u)})});
export const user=()=>prof?.pseudo??null;
export const needsPseudo=()=>pending&&!!me;
export const isAdmin=()=>admin;
export const uid=()=>me?.uid;
export async function signup(p,pw){p=clean(p);
  if(await taken(p,false))throw{code:'app/taken'};
  me=(await createUserWithEmailAndPassword(auth,mail(p),pw)).user;
  try{await createProfile(p)}catch(e){await deleteUser(me).catch(()=>{});me=null;throw e}
  admin=false;}
export async function login(p,pw){p=clean(p);me=(await signInWithEmailAndPassword(auth,mail(p),pw)).user;await load();}
export async function loginGoogle(){me=(await signInWithPopup(auth,new GoogleAuthProvider())).user;await load();}
export async function choosePseudo(p){await createProfile(clean(p));admin=false;}
export const logout=async()=>{await signOut(auth);me=prof=null;admin=false;pending=false}; 
export const progress=()=>prof??fresh('');
export function record(subj,mode,score,total){
  const id=subj+':'+mode,pct=Math.round(score/total*100);
  prof.best[id]=Math.max(prof.best[id]||0,pct);prof.xp+=score*10;
  updateDoc(ref(),{xp:prof.xp,best:prof.best}).catch(()=>{});return pct;}
export function markCard(id,known){prof.cards[id]=known;updateDoc(ref(),{['cards.'+id]:known}).catch(()=>{});}
export const errMsg=e=>({'app/pseudo':'Pseudo : 3 à 20 caractères (lettres, chiffres, _ ou -).','app/taken':'Ce pseudo est déjà pris.','auth/invalid-credential':'Pseudo ou mot de passe incorrect.',
  'auth/email-already-in-use':'Ce pseudo est déjà pris.','auth/weak-password':'Mot de passe trop court (6 caractères minimum).',
  'auth/operation-not-allowed':'Active la méthode de connexion dans Firebase Authentication.',
  'auth/popup-closed-by-user':'Fenêtre Google fermée avant la fin.','auth/popup-blocked':'Popup bloquée : autorise-la pour ce site.',
  'auth/unauthorized-domain':'Ajoute ton domaine github.io dans Authentication > Paramètres > Domaines autorisés.',
  'permission-denied':'Accès refusé par les règles Firestore.'}[e.code]||'Erreur : '+(e.code||e.message));
