import{h,mount,shuffle}from'./ui.js';import{record}from'./store.js';
// Moteur partagé : QCM normal ou mode chrono (opts.timer = secondes par question)
export function runQuiz(subj,mode,title,questions,opts={}){
  const qs=shuffle(questions);let i=0,score=0,t,left;
  const next=()=>{clearInterval(t);if(i>=qs.length)return end();
    const q=qs[i],order=shuffle(q.c.map((c,k)=>[c,k]));let done=false;
    const bar=h('div',{class:'bar'},h('i',{style:`width:${i/qs.length*100}%`}));
    const info=h('div',{class:'mut'},`Question ${i+1}/${qs.length} · Score ${score}`);
    const fb=h('div',{});const timer=h('b',{});let btns=[];
    const answer=(k,btn)=>{if(done)return;done=true;clearInterval(t);const good=k===q.a;
      if(good)score++;if(btn)btn.classList.add(good?'ok':'ko');
      btns.forEach((b,j)=>{if(order[j][1]===q.a)b.classList.add('ok')});
      fb.replaceChildren(h('p',{},(good?'✅ Bien joué ! ':k<0?'⏱ Temps écoulé. ':'❌ Raté. ')+q.w),
        h('button',{onclick:()=>{i++;next()}},i+1<qs.length?'Suivante →':'Résultat'));};
    btns=order.map(([c,k])=>{const b=h('button',{class:'alt'},c);b.onclick=()=>answer(k,b);return b});
    mount(h('div',{},h('h2',{},title),bar,info,h('div',{class:'card'},h('h3',{},q.q),btns,fb),timer));
    if(opts.timer){left=opts.timer;timer.textContent=`⏱ ${left}s`;
      t=setInterval(()=>{left--;timer.textContent=`⏱ ${left}s`;if(left<=0)answer(-1)},1000);}};
  const end=()=>{const r=record(subj,mode,score,qs.length),pct=r.pct;
    mount(h('div',{class:'card'},h('h2',{},`${score}/${qs.length} (${pct}%)`),h('p',{},`+${r.xp} XP · +${r.coins} 🪙`),
      h('p',{},pct>=80?'🔥 Excellent !':pct>=50?'👍 Pas mal, refais-le pour fixer.':'💪 Relis les flashcards puis réessaie.'),
      h('button',{onclick:()=>runQuiz(subj,mode,title,questions,opts)},'Rejouer'),' ',
      h('a',{class:'btn',href:'#/s/'+subj},'Retour')));};
  next();}
