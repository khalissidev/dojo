// Mise en scène de l'introduction et des menus : qui est là, ce qu'il fait, et où va la caméra.
import {CHARS,WEAPONS} from './fiches.js';
import {STYLES,garde,coup,bornes} from './gestes.js';
import {duree} from './perso.js';
const L=(a,b,t)=>a+(b-a)*t,dx=t=>t<0?0:t>1?1:t*t*(3-2*t),sort=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3),V3=(a,b,t)=>a.map((v,i)=>L(v,b[i],t));
const arme=c=>CHARS.find(q=>q.id===c).fav;
// un combattant au repos qui, de temps en temps, essaie un coup ou prend la pose
class Figurant{
  constructor(cle,id=''){Object.assign(this,{cle,id,att:1+Math.random()*3,fin:0,g:null,t:0})}
  salue(){this.att=0}
  vivre(dt,o){const S=STYLES[this.cle],W=arme(this.cle);this.att-=dt;this.fin-=dt;this.t+=dt;
    if(this.att<=0){const r=Math.random();if(W==='arc'&&r>.4){this.g=['bow-pull-hold',0,2.3,'colere',1]}else if(r<.25){this.g=[S.victoire,0,Math.min(2.2,duree(S.victoire)),'joie']}else{const q=coup(this.cle,W==='arc'?'poings':W,Math.random()<.5,Math.random()*6|0,0,false),[a,,z]=bornes(q);this.g=[q[0],a,z,'colere']}this.t=0;this.fin=this.g[2]-this.g[1]+.15;this.att=this.fin+3+Math.random()*3.5}
    const a={id:this.id,cle:this.cle,arme:W,x:0,z:1,ry:.3,...o};
    if(this.fin>0&&this.g){a.clip=this.g[0];a.temps=Math.min(this.g[1]+this.t,duree(this.g[0])-.02);a.hum=this.g[3];a.fondu=.3;if(this.g[4]){a.temps=.5;a.fondu=.2;const t=this.t,d=1.35;a.ry=(o.ry||0)<0?-1.15:1.15;a.tir={v:.12,l:Math.min(1,t*5)*Math.min(1,Math.max(0,(2.3-t)*4)),t:t<d?dx(Math.min(1,Math.max(0,(t-.15)/.7))):0,r:t<d?9:t-d};a.deux=false}else if(this.g[3]==='colere'&&this.t<.45)a.trace=1}else a.clip=garde(this.cle,W,false);
    if(a.trace===1)a.trace=null;return a}
}
export const STATIONS={ligne:-8.4,ranked:-4.2,solo:0,arcade:4.2,entr:8.4};
export class Cinema{
  constructor(V){Object.assign(this,{V,mode:'',t:0,T:0,plan:-1,focus:'ligne',cam:null,figs:{},choix:['nyra','rok'],actif:0})}
  fig(cle,id=''){return this.figs[id+cle]||(this.figs[id+cle]=new Figurant(cle,id))}
  aller(m){if(this.mode===m)return;const de=this.mode;this.mode=m;this.t=0;this.st=null;this.plan=-1;this.vus=new Set();if(!de||m==='titre')this.coupe=true}
  viser(f){if(f===this.focus)return;this.focus=f;for(const k of this.dans(f))this.fig(k,'m').salue()}
  dans(f){return{ligne:['nyra','aldric'],solo:['rok'],ranked:['nox','aldric'],arcade:['morgane'],entr:['seraphine']}[f]||[]}
  une(k,f){if(!this.vus.has(k)){this.vus.add(k);f()}}
  image(ms){const dt=Math.min(ms,80)/1000;this.t+=dt;this.T+=dt;const s=this[this.mode]?.(dt);if(!s)return;
    // la caméra glisse d'un cadre à l'autre comme sur un rail, sauf lors d'une coupe franche
    let c=s.cam;if(!s.franc){if(!this.cam||this.coupe)this.cam={p:[...c.p],c:[...c.c],f:c.f};else{const q=1-Math.pow(.0012,dt*(s.vite||1));this.cam.p=V3(this.cam.p,c.p,q);this.cam.c=V3(this.cam.c,c.c,q);this.cam.f=L(this.cam.f,c.f,q)}c=this.cam}else this.cam={p:[...c.p],c:[...c.c],f:c.f};this.coupe=false;
    this.V.scene({t:this.T,studio:s.studio,acteurs:s.acteurs,cam:{...c,roulis:s.cam.roulis||0},v:s.v},ms)}

  // ---------- écran titre ----------
  titre(dt){const t=this.t,a=this.fig('nyra','t').vivre(dt,{x:1.0,z:.4,ry:.55}),b=this.fig('nox','t').vivre(dt,{x:5.0,z:.2,ry:-.35}),c=this.fig('aldric','t').vivre(dt,{x:3.0,z:1.9,ry:.05});
    return{franc:this.t<.05,acteurs:[a,b,c],cam:{p:[.7+Math.sin(t*.22)*.7,1.75+Math.sin(t*.17)*.2,11.2-1.2*sort(t/5)],c:[.75,2.25,0],f:30}}}
  // ---------- menu ----------
  menu(dt){const A=[],f=STATIONS[this.focus]!==undefined?this.focus:'',X=f?STATIONS[f]:0,cx=this.cam?.c[0]??X;
    const pose=(m,L)=>{const x=STATIONS[m];if(Math.abs(x-cx)<8.2)for(const [k,o] of L)A.push(this.fig(k,'m').vivre(dt,{...o,x:x+o.x}))};
    pose('ligne',[['nyra',{x:-.75,z:1.3,ry:-.55}],['aldric',{x:.85,z:.7,ry:.6}]]);pose('solo',[['rok',{x:.1,z:1.2,ry:-.25}]]);pose('ranked',[['nox',{x:-1.35,z:1.1,ry:1.15}],['aldric',{x:1.35,z:1.1,ry:-1.15}]].map(([k,o],i)=>i?['seraphine',{...o}]:[k,o]));pose('arcade',[['morgane',{x:.1,z:1.2,ry:-.2}]]);pose('entr',[['nyra',{x:.15,z:1.2,ry:-.3}]].map(()=>['rok',{x:.15,z:1.2,ry:-.35}]));
    const t=this.T,l=Math.sin(t*.3)*.18;if(!f)return{acteurs:A,cam:{p:[-3+l*4,5.2,22],c:[-3.5,3.4,0],f:32}};
    return{acteurs:A,vite:1.15,cam:{p:[X+.25+l,1.85+Math.sin(t*.23)*.08,10],c:[X-.3,1.95,0],f:30}}}
  // ---------- studio : les écrans de choix, avec de vrais combattants dans un décor peint ----------
  // place : [x, y, z, angle] ; ils tombent du ciel, se relèvent, montrent leur garde, puis s'entraînent
  heros(L){this.st||=[];L.forEach((o,i)=>{const a=this.st[i];if(a?.cle!==o?.cle||a?.peau!==o?.peau)this.st[i]=o&&{...o,ne:this.T+(this.mode&&a!==undefined?0:i*.22),pose:false}});this.st.length=L.length}
  vrai(i,dt,[x,y,z,ry],{calme=false,fete=false}={}){const o=this.st?.[i];if(!o)return null;const t=this.T-o.ne,S=STYLES[o.cle],W=arme(o.cle),b={id:'s'+i,cle:o.cle,arme:W,peau:o.peau,x,z,ry,sol:y},vole=S.vole||o.cle==='seraphine',coul=o.c||'#ffffff';if(t<0)return null;
    const pose=()=>{if(!o.pose){o.pose=true;this.V.atterrir(x,y,z,coul)}};
    if(vole){if(t<.95){const u=dx(t/.95);if(t>.12)pose();return{...b,y:y+(1-u)*2.4,clip:'levitate-entrance',temps:Math.min(t*1.2,duree('levitate-entrance')-.02),fondu:.4,flash:Math.max(0,.6-t*2.2)}}}
    else if(t<.26){const u=t/.26;return{...b,y:y+(1-u*u)*5.2,clip:'jump-air',fondu:1,flash:.45*(1-u)}}
    else if(t<.72){pose();return{...b,y,clip:'land-three-point',temps:Math.min(.06+(t-.26)*1.1,duree('land-three-point')-.02),fondu:.55,flash:Math.max(0,.55-(t-.26)*4)}}
    const E=S.entree==='land-three-point'?S.victoire:S.entree,D=Math.min(1.7,duree(E)-.03),d=vole?.95:.72;
    if(t<d+D&&!calme)return{...b,y,clip:E,temps:t-d,fondu:.2,hum:fete?'joie':'colere'};
    if(fete){const n=S.victoire,q=duree(n),k=(t-d)%(q+3.2);return{...b,y,hum:'joie',fondu:.14,clip:k<q?n:garde(o.cle,W,false),...(k<q?{temps:Math.min(k,q-.02)}:{})}}
    if(calme)return{...b,y,fondu:.16,clip:garde(o.cle,W,false)};
    return{...this.fig(o.cle,'s'+i).vivre(dt,{x,z,ry}),y,sol:y,arme:W,peau:o.peau}}
  plateau(sel,id,fond,cam,acteurs){this.cadre=this.cadre||{};const e=this.cadre[sel]||(this.cadre[sel]=document.querySelector(sel));return{franc:true,acteurs:acteurs.filter(Boolean),cam,studio:{id,fond,cadre:()=>e.getBoundingClientRect()}}}
  perso(dt){return this.plateau('#perso .plateau','bambous','lieu-bambous.webp',{p:[0,1.58,10.4],c:[0,1.58,0],f:30},[this.vrai(0,dt,[-1.18,0,0,.5]),this.vrai(1,dt,[1.2,0,0,-.5])])}
  ranked(dt){return this.plateau('#ranked .plateau','temple','lieu-temple.webp',{p:[0,1.53,8.6],c:[0,1.53,0],f:30},[this.vrai(0,dt,[-1.62,0,0,.3])])}
  carriere(dt){return this.plateau('#carriere .plateau','the','lieu-the.webp',{p:[0,1.53,8.6],c:[0,1.53,0],f:30},[this.vrai(0,dt,[2.75,0,0,-.38])])}
  rangs(dt){return this.plateau('#rangs .plateau','podium','fond-podium.webp',{p:[0,3.24,14.2],c:[0,3.24,0],f:30},[this.vrai(0,dt,[3.38,2.46,0,-.08],{fete:true}),this.vrai(1,dt,[.915,1.69,0,.22],{calme:true}),this.vrai(2,dt,[5.74,1.2,0,-.42],{calme:true})])}
  // ---------- avant un combat en ligne : tout le monde dans l'arène choisie, face à face ----------
  avant(dt){const Q=this.salle||[],q4=Q.length>2,l=Math.sin(this.T*.22)*.18,A=Q.map((o,i)=>{o.e=Math.min(1,(o.e??0)+dt*3);const x=q4?o.rang?3.45:1.55:1.75;return this.fig(o.cle,'a'+i).vivre(dt,{x:o.cote*(x+(1-sort(o.e))*3),z:q4&&o.rang?.5:1.5,ry:-o.cote*(q4?.32:.5)})});
    return{acteurs:A,cam:{p:[l*2,1.75,q4?14.6:12.4],c:[l*.3,q4?1.3:1.0,0],f:30}}}
  placer(L){const av=this.salle||[];this.salle=L.map((o,i)=>{const v=av[i],m=v&&v.cle===o.cle;if(!m||o.pret&&!v.pret)this.fig(o.cle,'a'+i).salue();return{...o,e:m?v.e:0}})}
  changer(i,k){if(this.choix[i]===k)return;this.choix[i]=k;(this.arr||(this.arr=[1,1]))[i]=0;if(k)this.fig(k,'p'+i).salue()}
  // ---------- fin du combat : le vainqueur prend la pose, le perdant reste derrière ----------
  fin(dt){const [w,l]=this.finale||['nyra','rok'],t=this.t,S=STYLES[w],D=duree(S.victoire),k=t%(D+3.4),A=[{id:'v',cle:w,arme:arme(w),x:0,z:1.5,ry:.12,clip:k<D?S.victoire:garde(w,arme(w),false),fondu:.14,hum:'joie',deux:k>=D},{id:'d',cle:l,arme:'',x:-3.1,z:-.4,ry:.5,clip:'tired-hunched',v:.8,hum:'mal'}];if(k<D)A[0].temps=Math.min(k,D-.02);
    const e=sort(t/1.5),d=Math.sin(t*.22)*.25;return{franc:t<.05,vite:3,acteurs:A,cam:{p:V3([2.6,.7,5.4],[1.7+d,1.55,8.7],e),c:V3([.2,2.4,1.2],[1.72,1.98,0],e),f:30,roulis:L(-.05,0,e)}}}
  // ---------- en ligne ----------
  ligne(dt){const A=[this.fig(this.choix[0]||'nyra','l').vivre(dt,{x:0,z:1.4,ry:.18})];const l=Math.sin(this.T*.25)*.2;return{acteurs:A,cam:{p:[.75+l,1.75,9.9],c:[.62,1.62,0],f:30}}}
}
