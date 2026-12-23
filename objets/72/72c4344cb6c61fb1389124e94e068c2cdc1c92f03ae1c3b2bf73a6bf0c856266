// Mode classé : six rangs, trois paliers de 100 points par rang (sauf le dernier), logos et calcul des points.
const PALIER=100,ROMAIN=['III','II','I'];
// nom, points pour y entrer, couleur, couleur sombre, signe, poids d'une défaite
export const RANGS=[['Éveillé',0,'#b9c4d6','#3b4354','初',.35],['Rōnin',300,'#5fd08a','#114a33','浪',.5],['Shinobi',600,'#4db4ff','#123a78','忍',.65],['Samouraï',900,'#c07bff','#3f1378','侍',.8],['Shōgun',1200,'#ff5a4a','#6a0f16','将',.95],['Zen',1500,'#ffd45c','#7a4306','禅',1.1]];
const n=RANGS.length-1;
export function rang(pz){let i=0;while(i<n&&pz>=RANGS[i+1][1])i++;const [nom,a,c]=RANGS[i];if(i===n)return{i,nom,div:'',titre:nom,c,suite:1,reste:0,prochain:''};
  const p=Math.floor((pz-a)/PALIER),dans=pz-a-p*PALIER,suivant=p<2?`${nom} ${ROMAIN[p+1]}`:RANGS[i+1][0]+(i+1<n?' III':'');return{i,nom,div:ROMAIN[p],titre:`${nom} ${ROMAIN[p]}`,c,suite:dans/PALIER,reste:PALIER-dans,prochain:suivant}}
// points d'une partie : l'écart de niveau, la série de victoires, les éliminations et une partie sans perdre de vie comptent
export function calcul({pz,serie=0},gagne,lui,{parfait=false,ko=0}={}){const e=Math.max(-5,Math.min(5,(lui-pz)/PALIER)),i=rang(pz).i,R=RANGS[i],L=[],k=Math.max(0,Math.min(3,ko|0));let g;
  if(gagne){const b=Math.max(18,Math.round(30+e*2)),s=Math.min(15,5*serie),p=parfait?6:0;L.push(['Victoire',b]);if(s)L.push([`Série de ${serie+1}`,s]);if(k)L.push(['Éliminations',k*2]);if(p)L.push(['Sans perdre de vie',p]);g=b+s+k*2+p}
  else{const d=Math.max(5,Math.round((20-e*2)*R[5])),c=Math.min(d-2,k*2);L.push(['Défaite',-d]);if(c>0)L.push(['Éliminations',c]);g=-d+Math.max(0,c);
    if(pz+g<R[1]&&pz>R[1]){L.push(['Rang protégé',R[1]-pz-g]);g=R[1]-pz}else if(pz+g<0){g=-pz}} // une défaite ramène au plus à l'entrée du rang ; on ne descend que si on perd encore à cet endroit
  return{gain:g||0,detail:L}}
// ---------- logos : images peintes, une par rang ----------
export function embleme(pz,t=44,seul=null){const r=seul===null?rang(pz):{i:seul,titre:RANGS[seul][0]};return`<span class="blason" role="img" aria-label="${r.titre}" style="--t:${t}px;background-image:url(rang-${r.i}.webp)"></span>`}
