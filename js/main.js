import{h,mount,load}from'./ui.js';import*as S from'./store.js';
import{runQuiz}from'./quiz.js';import{runCards}from'./cards.js';
import{leaderboard}from'./leaderboard.js';import{adminView}from'./admin.js';import{lesson}from'./lessons.js';
import{diag}from'./diag.js';import{shop}from'./shop.js';import{collection}from'./collection.js';import{gradeOf}from'./grades.js';import{firebaseConfig}from'./config.js';
const SUBJECTS=['coo'];
const cache={};const data=async s=>cache[s]??=await load(s);
const card=(href,...k)=>h('a',{class:'card',href,style:'text-decoration:none;color:inherit'},...k);
function head(){const w=document.getElementById('who');w.replaceChildren();
  if(S.user())w.append(h('nav',{style:'display:inline'},h('a',{href:'#/rank'},'🏆 Classement'),S.isAdmin()?h('a',{href:'#/admin'},'🛠 Admin'):''),
    `👤 ${S.user()} · ${gradeOf(S.progress().xp).name} · ${S.progress().xp} XP · ${S.progress().coins} 🪙 `,
    h('button',{class:'alt',style:'width:auto;display:inline;padding:4px 8px',onclick:async()=>{await S.logout();route()}},'Quitter'));}
function loginView(){
  const p=h('input',{placeholder:'Pseudo',maxlength:20,autocomplete:'username'}),w=h('input',{type:'password',placeholder:'Mot de passe (6 min.)',autocomplete:'current-password'}),e=h('p',{class:'mut'});
  const go=fn=>async()=>{e.className='mut';e.textContent='Un instant…';
    try{await fn(p.value.trim(),w.value);route()}catch(x){console.error(x);e.className='err';e.textContent=S.errMsg(x)}};
  w.onkeydown=k=>k.key==='Enter'&&go(S.login)();
  mount(h('div',{class:'card'},h('h2',{},'Bienvenue 👋'),h('p',{},'Ton compte et ta progression sont enregistrés en ligne : retrouve-les sur n’importe quel appareil.'),
    p,' ',w,h('p',{}),h('button',{onclick:go(S.login)},'Se connecter'),' ',
    h('button',{class:'alt',style:'width:auto',onclick:go(S.signup)},'Créer un compte'),' ',
    h('button',{class:'alt',style:'width:auto',onclick:go(S.loginGoogle)},'Continuer avec Google'),
    h('div',{style:'margin-top:12px'},e),h('p',{},h('a',{href:'#/diag'},'🔧 Diagnostic'))));}
function pseudoView(){const p=h('input',{placeholder:'Ton pseudo',maxlength:20}),e=h('p',{class:'mut'});
  const go=async()=>{e.className='mut';e.textContent='Un instant…';try{await S.choosePseudo(p.value.trim());route()}catch(x){console.error(x);e.className='err';e.textContent=S.errMsg(x)}};
  p.onkeydown=k=>k.key==='Enter'&&go();
  mount(h('div',{class:'card'},h('h2',{},'Dernière étape 🎉'),h('p',{},'Choisis le pseudo affiché dans le classement (3 à 20 caractères : lettres, chiffres, _ ou -). Il ne pourra plus être changé.'),
    p,' ',h('button',{onclick:go},'Valider'),' ',h('button',{class:'alt',style:'width:auto',onclick:async()=>{await S.logout();route()}},'Annuler'),h('div',{style:'margin-top:12px'},e)));}
function home(){const p=S.progress(),g=gradeOf(p.xp);
  const best=Math.max(0,...Object.entries(p.best).filter(([k])=>k.startsWith('coo:')).map(([,v])=>v));
  mount(h('div',{},
    h('div',{class:'card'},h('h3',{},'🎖 '+g.name),h('div',{class:'bar'},h('i',{style:`width:${g.pct}%`})),
      h('p',{class:'mut'},g.next?`Encore ${g.left} XP avant « ${g.next} »`:'Grade maximum atteint !')),
    h('div',{class:'grid'},
      card('#/s/coo',h('h3',{},'🧩 COO — Conception orientée objet'),h('span',{class:'mut'},'Meilleur score : '+best+'%')),
      card('#/shop',h('h3',{},'🛒 Boosters'),h('span',{class:'mut'},`${p.coins} 🪙 · ${S.BOOSTER_PRICE} 🪙 le booster`)),
      card('#/collection',h('h3',{},'🗂 Collection'),h('span',{class:'mut'},`${Object.keys(p.owned).length} cartes différentes`)),
      card('#/rank',h('h3',{},'🏆 Classement'),h('span',{class:'mut'},'Les meilleurs joueurs'))))); }
async function subject(s){const d=await data(s),p=S.progress();
  mount(h('div',{},h('h2',{},d.title),h('a',{href:'#/'},'← Accueil'),
    d.lessons?h('div',{class:'card'},h('h3',{},'📖 Cours simplifié'),h('p',{},`${d.lessons.length} leçons avec des images mentales et du code.`),h('a',{class:'btn',href:`#/s/${s}/lesson/0`},'Commencer')):'',
    h('div',{class:'card'},h('h3',{},'📝 QCM par niveaux'),d.levels.map((l,k)=>
      h('p',{},h('a',{class:'btn',href:`#/s/${s}/quiz/${k}`},l.name),` meilleur : ${p.best[s+':q'+k]||0}%`))),
    h('div',{class:'grid'},
      card(`#/s/${s}/cards`,h('h3',{},'🃏 Flashcards'),h('span',{class:'mut'},d.cards.length+' cartes')),
      card(`#/s/${s}/chrono`,h('h3',{},'⚡ Chrono 15 s'),h('span',{class:'mut'},'Toutes les questions, mélangées'))))); }
async function route(){head();
  const[,k,s,m,n]=location.hash.split('/');
  if(k==='diag')return diag();
  if(String(firebaseConfig.apiKey).includes('REMPLACE'))
    return mount(h('div',{class:'card'},h('h2',{},'Configuration manquante'),h('p',{},'Ouvre js/config.js et colle la config de ton app Web Firebase (voir README.md).')));
  if(S.needsPseudo())return pseudoView();
  if(!S.user())return loginView();
  if(k==='rank')return leaderboard();
  if(k==='admin')return adminView();
  if(k==='shop')return shop();
  if(k==='collection')return collection();
  if(k!=='s'||!SUBJECTS.includes(s))return home();
  const d=await data(s);
  if(m==='lesson')return lesson(s,d.lessons,+n);
  if(m==='quiz'){const l=d.levels[+n];return runQuiz(s,'q'+n,`${d.title} — ${l.name}`,l.questions);}
  if(m==='chrono')return runQuiz(s,'chrono',`${d.title} — Chrono`,d.levels.flatMap(l=>l.questions),{timer:15});
  if(m==='cards')return runCards(s,d.cards);
  subject(s);}
S.onChange(head);addEventListener('hashchange',route);
mount(h('p',{},'Chargement…'));S.ready().then(route).catch(()=>route());
