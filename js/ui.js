export const $=(s,r=document)=>r.querySelector(s);
export function h(tag,attrs={},...kids){const e=document.createElement(tag);
  for(const[k,v]of Object.entries(attrs))k.startsWith('on')?e.addEventListener(k.slice(2),v):e.setAttribute(k,v);
  kids.flat().forEach(c=>e.append(c?.nodeType?c:document.createTextNode(c)));return e;}
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const mount=n=>{$('#app').replaceChildren(n)};
export const load=async f=>(await fetch('data/'+f+'.json')).json();
