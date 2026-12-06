// Grades selon l'XP : [seuil, nom]
export const GRADES=[[0,'Stagiaire du code'],[100,'Apprenti objet'],[300,'Codeur de classes'],[600,'Instance confirmée'],
  [1000,'Architecte junior'],[1600,'Maître du polymorphisme'],[2500,'Gourou SOLID'],[4000,'Légende de la COO']];
export function gradeOf(xp=0){let i=0;GRADES.forEach(([t],k)=>{if(xp>=t)i=k});
  const cur=GRADES[i],nx=GRADES[i+1];
  return{name:cur[1],next:nx?nx[1]:null,left:nx?nx[0]-xp:0,pct:nx?Math.round((xp-cur[0])/(nx[0]-cur[0])*100):100};}
