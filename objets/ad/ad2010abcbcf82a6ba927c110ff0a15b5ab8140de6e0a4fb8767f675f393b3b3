// Règles du combat et adversaire ordinateur. Dessin : vue.js, menus : menus.js, touches : touches.js, son : sons.js.
import {CHARS,WEAPONS,ARMS,PRIX,SECOND,EVEIL,DUREE,PV,CLASSE,RYTHME} from './fiches.js';
const cl=f=>CLASSE[CHARS[f.c].id];export const prix=f=>cl(f)==='mage'?PRIX*.75:PRIX;
import {opt,human,videAppuis} from './touches.js';
import {ton as ton0} from './sons.js';
import {jouer as son0,voix as voix0} from './bruitages.js';
import {SOL as MAIN,ARENES,decalage} from './arenes.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rnd=(a,b)=>a+alea()*(b-a);
// hasard des règles : une suite fixée par une graine, identique chez les deux joueurs en ligne
const alea=()=>{E.g=(E.g+0x6D2B79F5)|0;let t=E.g;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};

// ---------- Réglages ----------
const G=.62, HW=17, HH=78, PEND=94; // PEND : hauteur du corps suspendu au bord
let THIN=[],RINGS=[]; // selon l'arène
const ULTIME={kuro:1.85,morgane:1.95,nyra:2.07,zia:2.44,aldric:3.05,nox:2.56,flora:2.93,yuki:2.7,seraphine:3.17,rok:3.29,klaus:2.6}; // l'ultime frappe bien plus fort que tout le reste
const DOSE=.80; // réglage général : combien de PV coûte un coup
const BLAST={l:-190,r:1470,t:-330,b:960};
// ---------- État ----------
export const E={mode:'',F:[],items:[],shots:[],tick:0,stop:0,intro:0,over:0,touche:0,gel:0,temps:0,entr:{actif:false},g:1,cmd:[0,0],att:[0,0]};
let nextItem=0,F=[],V=null;
export const brancher=v=>{V=v};
// En ligne, une image peut être recalculée quand les touches de l'autre arrivent : un effet déjà montré ne l'est pas deux fois.
let relu=false,image=0;const montres=new Map();
const passe=k=>{if(E.mode!=='ligne')return true;const a=montres.get(k);if(relu&&a!==undefined&&Math.abs(a-image)<=5)return false;montres.set(k,image);return true};
const fx=(t,x,y,o)=>V&&passe('f'+t+(o?.c??o?.i??''))&&V.effet({t,x,y,...o});
const son=(n,o)=>{if(passe('s'+n))son0(n,o)},voix=(c,n,o)=>{if(passe('v'+c+n))voix0(c,n,o)},ton=(...a)=>{if(passe('t'+a[0]))ton0(...a)};
// mode Chaos : 1 lune, 2 jauge, 3 pluie d'objets, 4 coups de géant, 5 turbo, 6 vampires, 7 éveil permanent
export const folie=()=>E.mode==='ligne'?E.regles?.folie|0:0;
const regle=()=>E.mode==='ligne'?E.regles:E.mode==='demo'?{vies:3,temps:0,objets:true}:E.mode==='classe'?{vies:4,temps:8,objets:false}:opt;

// À quatre : les pairs contre les impairs. L'adversaire d'un combattant est le plus proche encore debout.
export const ennemis=i=>F.filter(q=>(q.i&1)!==(i&1));
function adv(f,x=f.x,y=f.y){if(F.length===2)return F[1-f.i];let m=null,d=1e12;for(const q of F){if((q.i&1)===(f.i&1))continue;const v=(q.dead>0?1e9:0)+(q.lives<=0?1e10:0)+(q.x-x)**2+(q.y-y)**2;if(v<d){d=v;m=q}}return m}
const hz=()=>E.mode==='ligne'?alea():Math.random(); // hasard du robot : le même partout quand la partie est en ligne
function fighter(i,c,vies){const x=[460,820,360,920][i];return{i,c,x,y:MAIN.y,px:x,py:MAIN.y,vx:0,vy:0,dir:i&1?-1:1,dmg:0,lives:vies,arm:'poings',ground:true,thin:false,jumps:2,walls:3,wall:0,
  stun:0,feu:0,puant:0,froid:0,calme:0,ev:0,evU:false,evCd:0,echo:0,bord:0,bordCd:0,course:false,derape:0,lourd:0,plonge:false,bloc:0,blocT:'',sec:null,tapT:0,tapK:'',dodge:0,cdD:0,cdG:0,inv:0,dead:0,drop:0,atk:null,hook:null,sp:null,en:0,prev:{},mem:{},spin:0,ai:{t:0,I:{}},lances:0,inflige:0,coups:0,feinte:0,calmeM:0,chutes:0,morts:0,ko:0,max:0,serie:0,serieT:0,meilleure:0,ultimes:0,tueur:-1,cb:0,cbT:0,enc:0,encT:0,cdR:0,parf:0,combos:0,parfs:0,ultis:0}}
let LIM=1e9; // hauteur de l'eau, en pixels
export function start(mode,choix,intro=100,arene=0,graine=Math.random()*2**31|0){E.g=graine;E.cmd=choix.map(()=>0);E.att=choix.map(()=>0);montres.clear();relu=false;image=0;const eau=ARENES[arene].decor.eau;LIM=eau===undefined?1e9:500-eau*30;
  THIN=ARENES[arene].fines.map(p=>({...p,b0:p.x0,b1:p.x1,dx:0}));RINGS=ARENES[arene].anneaux;
  const R=(E.mode=mode,regle());Object.assign(E,{over:0,tick:0,stop:0,gel:0,items:[],shots:[],intro,arene,debut:intro,fini:'',ralenti:0,par:null,temps:R.temps*60*RYTHME,mort:false});
  E.F=F=choix.map((_,i)=>fighter(i,choix[i],mode==='entr'?1:R.vies));nextItem=90;E.objT=520;for(const [k,x] of (choix.length>2?[340,560,720,940]:[430,850]).entries())E.items.push({x,y:-160-k*10,vy:8,arm:apparition(),land:false,t:0});
}
export function vider(){E.F=F=[];E.items=[];E.shots=[];E.gel=0}

// son d'un coup : selon l'arme, la force et la matière, plus la voix de celui qui le reçoit
const e_haut=(o,f)=>o.y-f.y<-34||Math.random()<.3;
function frapper(o,f,kb,d){const a=E.par||o.arm,x=f.x,v=Math.min(1,.55+kb*.03),L={epee:['lame','lameForte'],dagues:['lame','lameForte'],lance:['pique','lameForte'],hache:['lame','masse'],gants:['poing','poingFort'],arc:['poing','poingFort'],trait:['fleche','fleche'],kusarigama:['pique','lameForte'],trident:['pique','lameForte'],ancre:['poing','masse'],rapiere:['pique','lameForte'],guitare:['poingFort','masse'],fleau:['lame','masse'],faux:['lame','lameForte'],piolet:['pique','lameForte'],objet:['poing','poingFort'],fruit:['plouf','plouf']}[a]||['poing','poingFort'];
  son(L[kb>9?1:0],{x,v});if(kb>9)son('poingFort',{x,v:v*.75});if(kb>17)son('ejection',{x,v:.35,vit:1.5});voix(CHARS[f.c].id,'mal',{x,v:Math.min(.95,.5+d*.03),quand:.03})}
let eclat=false;
export function hit(f,d,k,g,dx,dy,by){
  const d0=d;
  if(f.inv>0||f.dodge>0||f.dead>0||E.over||f.sp&&!f.sp.q)return false; // un ultime ne s'interrompt pas, une technique si
  const o=F[by],n=CHARS[o.c].id,moi=CHARS[f.c].id;d*=(E.mode==='ligne'&&E.regles.doux?.85:1)*CHARS[o.c].force*(o.arm===CHARS[o.c].fav?1.1:1)*(o.ev>0?1.12:1);
  if(n==='rok'&&o.atk?.heavy&&!E.par)d*=1.32;if(n==='kuro'&&o.x!==f.x&&Math.sign(f.x-o.x)===f.dir)d*=1.2;if(n==='zia')d*=1+.08*Math.min(4,f.stun>0||o.serieT>0?o.serie:0); // atouts
  const C1=cl(o),C2=cl(f);let crit=false;
  if(d>0){if(C1==='ninja'&&o.feinte>0){d*=1.3;o.feinte=0;crit=true}if(C1==='demon'&&PV-o.dmg<40)d*=1.18;if(C1==='assassin'&&++o.coups%4===0){d*=1.6;crit=true}} // règles de classe
  if(o.parf>0&&d>0&&!crit){d*=1.25;o.parf=0;crit=true}
  if(o.sp&&!o.sp.q&&(!E.par||E.par==='jutsu')||E.par==='etoile'){d*=ULTIME[n]}
  // plus on s'acharne sur quelqu'un sans le laisser souffler, moins ça fait mal et moins ça le bloque. Un ultime garde toute sa force.
  const total=o.sp&&!o.sp.q||E.par==='etoile';f.enc=f.stun>0||f.encT>0?f.enc+1:1;f.encT=12;const use=total?0:Math.max(0,f.enc-2);d*=Math.max(.45,1-.14*use);
  d*=DOSE;if(!E.par&&o.atk?.w.vol)o.dmg=Math.max(0,o.dmg-d*o.atk.w.vol); // la faux boit la vie
  if(n==='nox'&&d>0)o.dmg=Math.max(0,o.dmg-d*(o.ev>0?.45:.15));if(n==='yuki'&&d>0)f.froid=o.ev>0?150:70;f.calme=0;
  if(folie()===6&&d>0)o.dmg=Math.max(0,o.dmg-d*.35);
  f.dmg=Math.min(PV,f.dmg+d);f.max=Math.max(f.max,f.dmg);o.inflige+=d;
  if(!o.sp&&E.par!=='jutsu')o.en=Math.min(100,o.en+d*.625*(n==='morgane'?1.35:1));f.en=Math.min(100,f.en+d*.4*(moi==='morgane'?1.35:1));
  o.serie=f.stun>0||o.serieT>0?o.serie+1:1;o.serieT=26;o.meilleure=Math.max(o.meilleure,o.serie);
  const kb=(folie()===4?1.55:1.1)*(k+g*f.dmg)/CHARS[f.c].weight*(moi==='aldric'?f.ev>0?.6:.86:1);
  // samouraï : la garde du coup puissant encaisse un coup léger sans s'arrêter
  if((C2==='samourai'||f.atk?.w.dur)&&f.atk?.heavy&&!f.atk.w.bow&&f.atk.t<f.atk.w.s&&kb<9&&f.dmg<PV&&!total){arreter(4,f,o);fx('coup',f.x,f.y-42,{p:kb*.6,i:by,dx,dy,c:f.i,arm:E.par||o.arm,d,garde:1});frapper(o,f,kb,d);return true}
  f.tueur=by;f.vx=dx*kb;f.vy=dy*kb;f.stun=Math.min(44,7+kb*1.1)*Math.max(.55,1-.1*use);f.atk=null;f.hook=null;f.sp=null;f.bloc=0;f.ground=false;f.spin=0;
  arreter(Math.min(14,3.4+kb*.42),f,o);
  f.bord=0;f.course=false;
  const haut=e_haut(o,f);fx('coup',f.x,f.y-42,{p:kb,i:by,dx,dy,c:f.i,arm:E.par||o.arm,d,haut,crit,ult:o.sp&&!o.sp.q&&(!E.par||E.par==='etoile')||E.par==='etoile'?n:''});frapper(o,f,kb,d);if(f.dmg>=PV&&f.lives===1&&E.mode!=='entr'&&E.mode!=='demo')E.ralenti=46;
  if(passe('k'+f.i))E.secoue?.(f.i,kb);
  // à quatre : un ultime ou un jutsu touche aussi l'autre adversaire s'il est tout près
  if(F.length>2&&o.sp&&!eclat){eclat=true;const s0=E.stop;for(const q of ennemis(by))if(q!==f&&q.dead<=0&&Math.abs(q.x-f.x)<120&&Math.abs(q.y-f.y)<95)hit(q,d0,k,g,dx,dy,by);E.stop=Math.max(E.stop,s0);eclat=false}
  return true;
}

// ---------- Commandes ----------
export const ROBOT=1<<27; // à la place des touches : ce combattant est joué par l'ordinateur
const CODE='lrudahgotspex',NB=13,MASQUE=(1<<NB)-1; // p : viser en haut
export function coder(I){let a=0,b=0;for(let i=0;i<NB;i++){const k=CODE[i]==='p'?'up':CODE[i];if(I[k])a|=1<<i;if(I.n?.[k])b|=1<<i}return a|b<<NB}
const decoder=v=>{const I={n:{}};for(let i=0;i<NB;i++){const k=CODE[i]==='p'?'up':CODE[i];if(v>>i&1)I[k]=true;if(v>>(i+NB)&1)I.n[k]=I[k]=true}return I};
export function seul(){const a=human(0),b=human(1);for(const k in b)if(k!=='n')a[k]=a[k]||b[k];Object.assign(a.n,b.n);return a}
function inputs(f){
  if(E.mode==='ligne'){if(E.cmd[f.i]!==ROBOT)return decoder(E.cmd[f.i]);const I=brain(f);I.ia=true;return I}
  if(E.mode==='duo')return human(f.i);
  if(E.mode!=='demo'&&f.i===0)return seul() // seul : les deux jeux de touches marchent
  if(E.mode==='entr'&&!E.entr.actif)return{};
  const I=brain(f);I.ia=true;return I;
}
function brain(f){
  const A=f.ai,e=adv(f),lv=E.mode==='demo'?1:E.mode==='classe'?E.nivRobot|0:E.mode==='ligne'?E.regles.niv??1:opt.lvl;
  if(--A.t>0){A.I.a=A.I.h=A.I.g=A.I.o=A.I.t=A.I.s=A.I.x=A.I.e=false;if(A.tient>0){A.tient--;if(f.atk?.w.bow)A.I[f.atk.heavy?'h':'a']=true}return A.I}
  A.t=[14,7,3,1][lv]+hz()*4|0;
  const I=A.I={},on=f.x>MAIN.x0-8&&f.x<MAIN.x1+8, W=WEAPONS[f.arm], go=x=>{if(x>f.x+10)I.r=true;else if(x<f.x-10)I.l=true};
  if(!on||f.y>MAIN.y+4){ // revenir sur l'île
    A.t=Math.min(A.t,4);
    const under=f.x>MAIN.x0-24&&f.x<MAIN.x1+24&&f.y>MAIN.b;
    go(under?(f.x<640?MAIN.x0-70:MAIN.x1+70):640);
    if(f.wall||f.bord){I.u=!f.prev.u;return I}
    if(f.vy>1&&f.y>MAIN.y-110){
      if(f.jumps>0)I.u=!f.prev.u;
      else if(f.cdG<=0&&!f.hook&&hz()<[.5,.8,1,1][lv]){I.g=true;I.u=f.y>MAIN.y+90}
      else if(f.cdD<=0&&!f.hook&&f.y>MAIN.y+20){I.o=I.u=true}
    }
    return I;
  }
  if(f.stun>0&&f.cdR<=0&&f.enc>=2&&hz()<[.03,.10,.24,.42][lv]){I.o=true;A.t=3;return I}
  if(e.dead>0){go(640);return I}
  const dx=e.x-f.x,dy=e.y-f.y,ad=Math.abs(dx),vers=()=>I[dx>0?'r':'l']=true;
  if(eveilPret(f)&&!f.stun&&!f.sp&&E.mode!=='entr'&&hz()<[.02,.06,.12,.2][lv]){I.d=I.x=true;return I}
  if(f.en>=100&&e.inv<=0&&!f.stun&&hz()<[.15,.4,.7,.9][lv]){const n=CHARS[f.c].id;
    if({nyra:ad<330&&Math.abs(dy)<60,rok:ad<130&&Math.abs(dy)<120&&f.ground,aldric:ad<560&&ad>60&&Math.abs(dy)<70,morgane:ad<560,nox:ad<120&&Math.abs(dy)<70,seraphine:e.ground||e.stun>0,kuro:ad<400,zia:ad<150&&Math.abs(dy)<110,yuki:e.ground||e.stun>0,flora:e.ground||e.stun>0,klaus:ad<620}[n]){vers();I.x=true;return I}}
  if(f.en>=prix(f)&&f.en<(lv?92:70)&&e.inv<=0&&!f.stun&&!f.atk&&hz()<[.03,.08,.13,.2][lv]){const h=Math.abs(dy),n=CHARS[f.c].id,ok={ // une technique quand la distance s'y prête
      a:{nyra:ad>90&&ad<480,rok:ad<210&&h<60,aldric:ad>70&&ad<270&&h<50,morgane:ad>90&&ad<380&&h<130,nox:ad>50&&ad<250&&h<50,seraphine:ad>110&&ad<560,kuro:ad>90&&ad<470&&e.y>f.y-90,zia:ad>70&&ad<470&&h<70,yuki:ad>50&&ad<330&&dy>-130&&f.ground,flora:ad>90&&ad<255&&h<60,klaus:ad>90&&ad<360&&h<110}[n],
      b:{nyra:ad>120&&ad<440,rok:ad>60&&ad<330&&dy>-150&&f.ground,aldric:ad<620,morgane:ad<170,nox:e.y>MAIN.y-120&&e.x>MAIN.x0&&e.x<MAIN.x1,seraphine:ad<115&&h<90||f.dmg>70&&ad>300,kuro:ad<430&&e.ground&&h<60,zia:ad<130&&h<90,yuki:ad<100&&h<80,flora:f.ground&&ad<330,klaus:e.y>MAIN.y-120&&e.x>MAIN.x0&&e.x<MAIN.x1}[n]};
    const q=ok.a&&ok.b?hz()<.5?'a':'b':ok.a?'a':ok.b?'b':'';if(q){if(q==='a')vers();else I.d=true;if(q==='a')I.up=true;I.s=true;f.prev.u=true;return I}}
  if(f.sec&&!f.atk&&ad<430&&ad>70&&Math.abs(dy)<100&&hz()<[.05,.12,.2,.3][lv]){vers();I.t=true;return I}
  {const q=aPortee(f);if(q&&f.arm!=='poings'&&f.arm!==CHARS[f.c].fav&&q.arm===CHARS[f.c].fav)I.e=true}
  let it=null,bd=420;
  if(f.arm==='poings')for(const o of E.items){const d=Math.abs(o.x-f.x)+Math.abs(o.y-f.y);if(o.land&&d<bd&&!SECOND[o.arm]){bd=d;it=o}}
  const tx=it?it.x:e.x, ty=it?it.y:e.y;
  if(e.atk&&e.atk!==A.vu&&ad<120&&Math.abs(dy)<90){A.vu=e.atk;if(f.cdD<=0&&!f.atk&&hz()<[0,.10,.24,.42][lv]){I.o=true;I[dx>0?'l':'r']=true;return I}}
  if(f.atk)A.repos=[30,15,6,1][lv];else if(A.repos>0)A.repos-=A.pas||1;A.pas=A.t;
  A.suite=lv>0&&f.cb>0&&f.cbT>0&&hz()<[0,.55,.85,.97][lv];if(A.suite)A.repos=0;
  if(e.inv<=0&&!(A.repos>0)&&hz()<[.4,.72,.93,1][lv]){
    if(!W);else if(W.L.bow&&(ad>=88||Math.abs(dy)>=70)){
      if(ad<560&&Math.abs(dy)<45){I[dx>0?'r':'l']=true;I[e.dmg>70&&hz()<.5?'h':'a']=true;A.tient=ad>220&&lv?10+hz()*34|0:0;A.t=Math.max(A.t,A.tient);return I}
    }else{
      const C_=W.C||W.L,R=C_.reach+C_.rad+8, heavy=A.suite?hz()<(f.cb>=2?.45:.18)?'h':'a':(e.dmg>65&&hz()<.55)||hz()<.15?'h':'a';
      if(ad<R&&Math.abs(dy)<52){I[dx>0?'r':'l']=true;I[heavy]=true;return I}
      if(ad<46&&dy<0&&dy>-R-30){I.u=f.prev.u;I.up=true;I[heavy]=true;return I}
      if(ad<40&&dy>0&&dy<R+30&&!f.ground){I.d=true;I[heavy]=true;return I}
    }
    if(ad>140&&ad<310&&f.cdG<=0&&hz()<[.04,.12,.22,.3][lv]){I[dx>0?'r':'l']=true;I.g=true;return I}
    if(f.arm!=='poings'&&f.arm!==CHARS[f.c].fav&&ad>150&&ad<380&&Math.abs(dy)<40&&hz()<.03){I[dx>0?'r':'l']=true;I.t=true;return I}
  }
  go(W?.L.bow&&!it&&ad<200?f.x-dx:tx);
  if((I.l&&f.x<MAIN.x0+45)||(I.r&&f.x>MAIN.x1-45))I.l=I.r=false;
  if(ty<f.y-60&&(f.ground||f.vy>0)&&!f.prev.u&&f.jumps>0)I.u=true;
  if(ty>f.y+60&&f.thin)I.d=!f.prev.d;
  return I;
}

// un projectile garde le son de ce qui a été lancé
function tir(s,e){E.par=s.arm||(s.genre?'etoile':'trait');const r=hit(e,s.w.d,s.w.k,s.w.g,Math.sign(s.vx||1)*.85,-.5,s.o);E.par=null;return r}
// ---------- Simulation ----------
function aim(I,dir){const x=(I.r?1:0)-(I.l?1:0),y=(I.d?1:0)-(I.u||I.up?1:0);return{x,y,dir:x||dir}} // direction tenue, sinon devant
function fireHook(f,I,auto){
  const m=aim(I,f.dir);f.dir=m.dir;
  let a=m.x||m.y?Math.atan2(m.y,m.x):Math.atan2(-1,f.dir);
  const ox=f.x,oy=f.y-44,e=adv(f);let best=.5,ba=a;
  if(auto){a=ba=Math.atan2(-.9,f.x<MAIN.x0?.75:f.x>MAIN.x1?-.75:I.r||I.l?m.dir*.6:0);best=1.25} // troisième saut : vers le haut, l'anneau le plus proche, et vers l'île si on est dehors
  for(const t of [...RINGS,...(e.dead>0||auto?[]:[{x:e.x,y:e.y-38}])]){
    if(auto&&t.y>oy-20)continue;
    if(Math.hypot(t.x-ox,t.y-oy)>350)continue;
    const b=Math.atan2(t.y-oy,t.x-ox),df=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));
    if(df<best){best=df;ba=b}
  }
  f.hook={x:ox,y:oy,vx:Math.cos(ba)*27,vy:Math.sin(ba)*27,t:0,s:'out'};f.cdG=75;
  son('chaine',{x:f.x,v:.7});
}
function solidAt(x,y){
  if(x>MAIN.x0&&x<MAIN.x1&&y>MAIN.y&&y<MAIN.b)return true;
  return THIN.some(p=>x>p.x0&&x<p.x1&&y>p.y-3&&y<p.y+20);
}
function stepHook(f){
  const h=f.hook,e=adv(f);if(!h)return;h.t++;
  if(h.s==='out'){
    for(let i=0;i<3&&h.s==='out';i++){
      h.x+=h.vx/3;h.y+=h.vy/3;
      if(e.dead<=0&&e.inv<=0&&e.dodge<=0&&Math.abs(h.x-e.x)<HW+12&&h.y>e.y-HH-8&&h.y<e.y+8){
        const dx=f.x-e.x,dy=f.y-e.y,l=Math.hypot(dx,dy)||1;
        hit(e,3,0,0,0,0,f.i);e.vx=dx/l*13;e.vy=dy/l*11-4;e.stun=17;
        h.s='foe';h.t=0;return;
      }
      const r=RINGS.find(r=>Math.hypot(r.x-h.x,r.y-h.y)<26);
      if(r){h.x=r.x;h.y=r.y;h.s='self'}else if(solidAt(h.x,h.y)&&h.t>1)h.s='self';
      if(h.s==='self'){h.t=0;f.atk=null;f.ground=false;fx('accroche',h.x,h.y);son('accroche',{x:h.x,v:.6});return}
    }
    if(h.t>13)h.s='back';
  }else if(h.s==='back'){
    h.x+=(f.x-h.x)*.35;h.y+=(f.y-44-h.y)*.35;if(h.t>22)f.hook=null;
  }else if(h.s==='foe'){h.x=e.x;h.y=e.y-38;if(h.t>12)f.hook=null}
}
const TENUE=25; // images pour bander l'arc à fond
// ---------- Toucher ----------
// La zone de frappe suit tout le trajet de l'arme, du corps jusqu'à la pointe : aucun trou quand on est collés.
const HX=21, ELAN=[46,64]; // demi-largeur touchable ; distance que l'élan peut combler (coup rapide, coup puissant)
function dansZone(f,A,e){
  const w=A.w,m=A.m,D=f.dir;let x0,x1,y0,y1,r=w.rad,kv=.62; // kv : tolérance en hauteur, un coup balaie de haut en bas
  if(m.y<0){x0=f.x-8;x1=f.x+8;y0=f.y-54-w.reach*.95;y1=f.y-54;r+=6;kv=1}
  else if(m.y>0&&A.air){x0=f.x-8;x1=f.x+8;y0=f.y-44;y1=f.y-24+w.reach*.95;r+=6;kv=1}
  else if(m.y>0){x0=f.x-D*14;x1=f.x+D*w.reach;y0=y1=f.y-18;kv=.85}
  else{x0=f.x+D*r*.5;x1=f.x+D*w.reach;y0=y1=f.y-42}
  if(x0>x1)[x0,x1]=[x1,x0];
  const dx=Math.max(0,e.x-HX-x1,x0-e.x-HX),dy=Math.max(0,e.y-HH-4-y1,y0-e.y-2)*kv;return dx*dx+dy*dy<r*r}
// La direction tenue est respectée, mais on ne frappe pas dans le vide si l'adversaire est à portée d'un autre côté.
function viser(f,e,I,w){
  const m=aim(I,f.dir);if(e.dead>0||w.bow)return m;
  const dx=e.x-f.x,dy=e.y-f.y,ad=Math.abs(dx),R=w.reach+w.rad+HX+ELAN[0],pres=ad<R&&Math.abs(dy)<R,L=w.reach*.7+w.rad,dessus=dy<-64&&ad<L,dessous=dy>64&&ad<L;
  if(m.y<0&&!dessus&&(pres||!f.ground))m.y=0; // la touche de saut encore tenue n'envoie plus le coup en l'air
  if(m.y>0&&!f.ground&&!dessous&&pres)m.y=0;
  if(!pres)return m;
  if(ad>6&&(!m.x||ad<34))m.dir=Math.sign(dx); // rien de tenu, ou collés : on se tourne vers lui
  if(!m.y){if(dessus)m.y=-1;else if(dessous&&!f.ground)m.y=1}
  return m}
// petit élan vers l'adversaire pendant la préparation du coup
function elan(f,e,A,mx){const w=A.w,dx=e.x-f.x,dy=e.y-f.y,ad=Math.abs(dx);A.elan=0;if(w.bow||A.el2)return;
  if(e.dead<=0&&!A.m.y&&Math.sign(dx)===f.dir&&Math.abs(dy)<95){const vide=ad-w.reach*.8;const el=ELAN[A.heavy?1:0]+(f.cbT>0||A.fin?50:0);if(vide>0&&vide<el+30)A.elan=f.dir*Math.min(vide+4,el)/Math.max(3,w.s-A.t+1);if(!f.ground)f.vy=clamp(f.vy+clamp(dy,-70,70)*.055,-10,10)}
  if(!A.elan&&f.ground&&mx===f.dir&&!A.m.y)A.elan=f.dir*3.4}
const actif=A=>A&&!A.done&&!A.w.bow&&A.t>=A.w.s&&A.t<=A.w.s+A.w.a;
// ---------- Enchaînements : deux coups rapides qui touchent ouvrent quatre fins différentes ----------
// final : rapide, rapide, rapide. envol : rapide, rapide, puissant (au sol). meteore : pareil, en l'air. perce : rapide, puissant.
const FINS={final:{d:1.45,k:1.3,g:1.15,v:[.88,-.52]},envol:{d:.95,k:2,g:.5,v:[.10,-1]},meteore:{d:1.1,k:1.15,g:.8,v:[.32,.95]},perce:{d:.9,k:.75,g:.35,v:[-.30,-.95]}};
// le coup que donne l'arme : à l'arc, tout dépend de la distance
function coupDe(f,e,fort){const W=WEAPONS[f.arm];if(W.C&&e.dead<=0&&Math.abs(e.x-f.x)<92&&Math.abs(e.y-f.y)<80)return fort?W.P:W.C;return W[fort?'H':'L']}
function finir(f,A){if(A.w.bow||A.m.y||A.el2||f.cbT<=0||!f.cb)return;const q=A.heavy?f.cb>=2?f.ground?'envol':'meteore':'perce':f.cb>=2?'final':'';if(!q)return;const w=A.w,F_=FINS[q];
  A.fin=q;A.w={...w,d:w.d*F_.d,k:w.k*F_.k,g:w.g*F_.g,reach:w.reach+14,rad:w.rad+8,s:q==='final'?w.s+2:Math.min(w.s,11),r:Math.round(w.r*(q==='final'?1.25:.85)),tire:0,accord:0};f.cb=0;f.cbT=0}
function porter(f,A,e){ // le coup touche : renvoie vrai s'il fait mal
  const w=A.w,m=A.m,s=Math.sign(e.x-f.x)||f.dir,v=A.fin?[f.dir*FINS[A.fin].v[0],FINS[A.fin].v[1]]:m.y<0?[s*.2,-1]:m.y>0?(A.air?[s*.25,.8]:[s*.5,-.85]):[f.dir*.87,-.5];
  // la pointe des armes longues : toucher de loin récompense
  const bout=WEAPONS[f.arm].pointe&&!m.y&&Math.abs(e.x-f.x)>w.reach*.78;
  if(!hit(e,w.d*(bout?1.3:1),w.k,w.g,v[0],v[1],f.i))return false;if(bout){fx('pointe',e.x,e.y-42,{i:f.i});son('pique',{x:e.x,v:.7,vit:1.25})}
  A.done=true;if(f.ev>0)coupEveil(f,e);
  if(A.fin){f.combos++;fx('fin',e.x,e.y-42,{q:A.fin,i:f.i,dir:f.dir});son(A.fin==='final'?'masse':'poingFort',{x:e.x,v:.7,vit:A.fin==='envol'?1.35:1});if(A.fin==='meteore'&&!f.ground)f.vy=-5;if(CHARS[f.c].id==='klaus')f.dmg=Math.max(0,f.dmg-4)}
  else if(!A.heavy&&!m.y&&!A.el2&&e.stun>0){ // un coup rapide garde l'adversaire à portée : la suite peut partir
    f.cb=(f.cbT>0?f.cb:0)+1;f.cbT=34;e.vx=f.dir*1.5;e.vy=f.ground?-1.6:-3;e.stun=clamp(w.s+10,14,19)*(e.enc>3?.6:1);if(!f.ground)f.vy=Math.min(f.vy,-2.6)}
  if(WEAPONS[f.arm].relance&&A.heavy&&!A.fin)A.relance=true;
  if(w.tire){e.vx=-s*Math.min(13,Math.abs(e.x-f.x)*.075+4);e.vy=-6.5;son('chaine',{x:e.x})} // la chaîne ramène
  if(w.gele){e.froid=Math.max(e.froid,w.gele);if(A.heavy){fx('givrepetit',e.x,e.y-42,{});son('casse',{x:e.x,vit:1.6,v:.6})}}
  if(w.brule){e.feu=w.brule;son('feu',{x:e.x,v:.5,vit:1.4})}
  return true}
function endAtkHit(f,A,e){
  const w=A.w,m=A.m;
  if(w.bow){
    if(A.done)return;A.done=true;
    const q=A.ch/TENUE,pw=A.heavy&&q>=1,v=pw?39:27+9*q,W=pw?{...w,d:17.5,k:8.4,g:.135}:q?{...w,d:w.d*(1+.8*q),k:w.k*(1+.25*q),g:w.g*(1+.5*q)}:w;let base=m.y?Math.atan2(m.y,m.x):(f.dir>0?0:Math.PI);
    // la flèche se corrige vers l'adversaire s'il est à peu près dans l'axe, en tenant compte de sa course et de la chute
    if(e.dead<=0){const X=e.x-f.x,Y=e.y-f.y+6,t=Math.hypot(X,Y)/v,a=Math.atan2(Y+clamp(e.ground?0:e.vy,-8,8)*t*.35-.04*t*t+.6*(1-q)*t,X+clamp(e.vx,-9,9)*t*.6),d=Math.atan2(Math.sin(a-base),Math.cos(a-base));if(Math.abs(d)<.75&&Math.abs(X)<820)base+=d*.95}
    const nb=pw?1:w.bow;if(pw){f.vx-=Math.cos(base)*7;if(!f.ground)f.vy=Math.min(f.vy,-2);fx('puissante',f.x+Math.cos(base)*34,f.y-46+Math.sin(base)*34,{a:base,i:f.i});son('poingFort',{x:f.x,v:.7,vit:1.3})}
    for(let i=0;i<nb;i++){const a=base+(i-(nb-1)/2)*.13;
      E.shots.push({x:f.x+Math.cos(a)*30,y:f.y-46+Math.sin(a)*30,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.6*(1-q),o:f.i,w:W,q,t:0,...(pw?{pw:1}:{})})}
    son('corde',{x:f.x,v:.75});return;
  }
  if(w.accord&&!A.son){A.son=true;sort(f,'accord',{x:f.x+f.dir*52,vx:f.dir*8.5});son('accord',{x:f.x})}
  if(A.done||!dansZone(f,A,e))return;
  if(e.dodge>0||e.inv>0){if(e.dodge>0&&!A.rate){A.rate=true;if(e.dodge>=9){e.parf=80;e.parfs++;e.en=Math.min(100,e.en+4);A.w={...A.w,r:A.w.r+9};fx('parfaite',e.x,e.y-44,{i:e.i})}else fx('rate',e.x,e.y-44,{i:e.i});son('esquive',{x:e.x,v:.7,vit:1.4})}return}
  // deux coups en même temps : les deux portent, personne n'est favorisé par son numéro de joueur
  const B=actif(e.atk)&&dansZone(e,e.atk,f)?e.atk:null;
  // choc : deux coups de même force se croisent. Personne n'a mal, les deux reculent et peuvent rejouer ; le katana garde l'avantage.
  if(B&&!A.m.y&&!B.m.y&&A.heavy===B.heavy&&f.dir!==e.dir&&f.inv<=0){const X=Math.sign(e.x-f.x)||f.dir,ka=f.arm==='epee',kb=e.arm==='epee';A.done=B.done=true;f.atk=e.atk=null;f.vx=-X*(ka&&!kb?3:9);e.vx=X*(kb&&!ka?3:9);if(ka&&!kb)e.stun=11;if(kb&&!ka)f.stun=11;f.enc=e.enc=0;arreter(7,f,e);fx('choc',(f.x+e.x)/2,f.y-46,{i:f.i});son('lame',{x:f.x,v:.9,vit:1.3});son('accroche',{x:f.x,v:.8,vit:1.5});return}
  if(porter(f,A,e)&&B&&f.inv<=0&&f.dodge<=0)porter(e,B,f);
}
function lancer(f,I){ // l'arme tenue
  const m=aim(I,f.dir),v=17;f.dir=m.dir;const l=Math.hypot(m.x,m.y);
  E.shots.push({x:f.x+f.dir*20,y:f.y-46,vx:l?m.x/l*v:f.dir*v,vy:(l?m.y/l*v:0)-1.5,o:f.i,arm:f.arm,w:{d:9,k:6,g:.06},t:0});
  f.arm='poings';son('ventFort',{x:f.x,v:.6});voix(CHARS[f.c].id,'effort',{x:f.x,v:.5});
}
const JET={bombe:[13,-5],collante:[12.5,-5.2],fruit:[14,-4.4],tomate:[15,-4.2],shuriken:[19,-.4],boomerang:[17,-1],fiole:[12,-6],petard:[12,-5.5],boule:[16,-3.4]}; // élan de chaque objet
function jeter(f,mx){const k=f.sec.k,e=adv(f);let [v,h]=JET[k];if(mx)f.dir=mx;else face(f,e);f.jet=14;
  {const X=(e.x-f.x)*f.dir,Y=e.y-f.y+8;if(e.dead<=0&&X>30&&X<520){const g=k==='shuriken'?.02:k==='boomerang'?0:.46;let V=g>.1?clamp(X/26,8,v+3):v;const t=X/V;v=V;h=clamp(Y/t-g*t/2,-13,7)}} // la force du lancer s'adapte à la distance
  E.shots.push({x:f.x+f.dir*22,y:f.y-50,vx:f.dir*v,vy:h,o:f.i,genre:'obj',obj:k,j:true,t:0,n:0,colle:-1});
  if(--f.sec.n<=0)f.sec=null;son('ventFort',{x:f.x,v:.5,vit:1.2});if(Math.random()<.5)voix(CHARS[f.c].id,'effort',{x:f.x,v:.45})}
function exploser(x,y,o,p=1){fx('explosion',x,y,{p});son('explosion',{x,v:p<1?.55:1,vit:p<1?1.6:1});for(const e of ennemis(o)){const d=Math.hypot(e.x-x,e.y-40-y);if(d<125*(p<1?.6:1)){E.par='objet';if(hit(e,17*p,p<1?5:7,.115*p,Math.sign(e.x-x||1)*.7,-.75,o))F[o].lances++;E.par=null}}}

// ---------- Coups ultimes : un par combattant ----------
const face=(f,e)=>{if(e.dead<=0&&!f.prev.l&&!f.prev.r&&Math.abs(e.x-f.x)>8)f.dir=Math.sign(e.x-f.x)};
function lancerUltime(f){const c=CHARS[f.c],e=adv(f);if(e.dead<=0&&Math.abs(e.x-f.x)>8)f.dir=Math.sign(e.x-f.x);f.sp={t:0,dir:f.dir,x:e.dead>0?f.x+f.dir*160:e.x};f.en=0;f.dodge=0;f.mem={};f.atk=null;f.hook=null;f.ultimes++;f.ultis++;f.inv=20;geler(f);
  fx('special',f.x,f.y-44,{cle:c.id});son('charge',{x:f.x,v:.9});voix(c.id,'effort',{x:f.x,v:.9,quand:.35});if(passe('u'+f.i))E.annonceUltime?.(f)}
const vivant=e=>e.dead<=0;
// Substitution : le combattant disparaît dans un nuage de fumée et réapparaît derrière celui qui le frappait.
const RETOUR=300; // attente avant la suivante, en images
export const substitutionPrete=f=>f.stun>0&&f.cdR<=0&&f.dead<=0&&f.enc>0&&!(F[f.tueur]?.sp&&!F[f.tueur].sp.q)&&f.dmg<PV;
function substitution(f,e){if(!substitutionPrete(f))return false;const a=F[f.tueur]&&F[f.tueur].dead<=0&&(f.tueur&1)!==(f.i&1)?F[f.tueur]:e,x0=f.x,y0=f.y;f.mem.o=0;f.cdR=RETOUR;fx('buche',x0,y0-42,{i:f.i});son('esquive',{x:x0,v:1,vit:.8});son('masse',{x:x0,v:.35,vit:1.5});
  const loin=a.dead>0||Math.hypot(a.x-f.x,a.y-f.y)>420,X=loin?Math.sign(640-f.x)||1:Math.sign(a.x-f.x)||a.dir;let x=loin?f.x+X*170:a.x+X*74,y=loin?Math.min(f.y,MAIN.y-60):a.y;if(auSol(loin?640:a.x))x=clamp(x,MAIN.x0+22,MAIN.x1-22);if(!auSol(x))y=Math.min(y,MAIN.y-40);
  Object.assign(f,{x,y:auSol(x)?Math.min(y,MAIN.y):y,stun:0,enc:0,encT:0,vx:0,vy:0,spin:0,atk:null,hook:null,inv:20,cdD:0,jumps:Math.max(1,f.jumps),ground:false,bloc:0,cb:0,cbT:0,feinte:62});f.px=f.x;f.py=f.y;if(a.dead<=0)f.dir=Math.sign(a.x-f.x)||1;if(!E.par&&a.atk)a.atk.w={...a.atk.w,r:a.atk.w.r+8};fx('apparait',f.x,f.y-42,{i:f.i});voix(CHARS[f.c].id,'effort',{x:f.x,v:.6});return true}
// l'arrêt sur image d'un coup, et celui de l'appel d'un ultime. À quatre, ils ne concernent que ceux qui se battent : les deux autres continuent sans à-coup
function arreter(n,f,o){if(F.length<3){E.stop=n;E.touche=f.i;return}n=Math.round(n);f.fige=Math.max(f.fige||0,n);if(!E.par)o.fige=Math.max(o.fige||0,n)}
function geler(f){if(F.length<3){E.gel=f.i+1;E.gelT=38}else f.fige=f.appel=26}
// ---------- Éveil : une fois par vie, quand on est bien amoché. Bas + ultime. ----------
export const eveilPret=f=>f.ev<=0&&!f.evU&&f.dead<=0&&(f.dmg>=EVEIL||E.mode==='entr');
function lancerEveil(f){const c=CHARS[f.c],e=adv(f);f.ev=DUREE;f.evU=E.mode!=='entr';f.evCd=0;f.atk=null;f.hook=null;f.sp=null;f.ultimes++;f.inv=Math.max(f.inv,26);f.vy=Math.min(f.vy,-3);f.feu=f.puant=f.froid=0;geler(f);
  fx('special',f.x,f.y-44,{cle:c.id});son('charge',{x:f.x});son('tonnerre',{x:f.x,v:.6});voix(c.id,'effort',{x:f.x,v:1,quand:.3});
  if(vivant(e)&&e.inv<=0&&Math.hypot(e.x-f.x,e.y-f.y)<150){e.vx=Math.sign(e.x-f.x||f.dir)*10;e.vy=-7;e.stun=16;e.atk=null;e.hook=null;e.ground=false;if(e.sp?.q)e.sp=null}
  if(passe('u'+f.i))E.annonceUltime?.(f,true)}
// quand un coup touche
function coupEveil(f,e){const n=CHARS[f.c].id;if(n==='nyra')f.echo=11;if(n==='rok')e.feu=Math.max(e.feu,90);if(n==='aldric'&&f.evCd<=0){sort(f,'foudre',{x:e.x,y:MAIN.y,vx:f.dir*.01,t:4});f.evCd=40}if(n==='yuki'&&f.evCd<=-60){f.evCd=30;e.bloc=26;e.blocT='glace';e.stun=0;son('casse',{x:e.x,vit:1.3})}}
// quand une attaque part, touchée ou non
function elanEveil(f,e){if(f.evCd>0)return;const n=CHARS[f.c].id,X=f.dir,pose=(cd,...a)=>{sort(f,...a);f.evCd=cd},x=clamp(f.x+X*95,MAIN.x0+15,MAIN.x1-15);
  if(n==='klaus')pose(64,'cadeau',{x:f.x+X*20,y:f.y-62,vx:X*9,vy:-5.5,d:7});else if(n==='rok')pose(55,'pilier',{x,y:MAIN.y,vx:X*.01});else if(n==='nox')pose(80,'lotus',{x:f.x+X*36,vx:X*14.5});else if(n==='kuro')pose(80,'tigre',{x:f.x+X*30,y:f.y,vx:X*11.5});else if(n==='zia'){pose(24,'accord',{x:f.x+X*40,vx:X*11});son('accord',{x:f.x,v:.6})}
  else if(n==='yuki')pose(45,'glace',{x,y:MAIN.y,vx:X*.01,c:1});else if(n==='flora')pose(70,'champi',{x:clamp(vivant(e)?e.x:x,MAIN.x0+15,MAIN.x1-15),y:MAIN.y,vx:X*.01});else if(n==='seraphine')pose(34,'glaive',{x:f.x-X*26,y:f.y-104,n:0,vx:X*.01,t:6});
  else if(n==='morgane'){f.evCd=34;E.shots.push({x:f.x-X*20,y:f.y-90,vx:X*7,vy:-5,o:f.i,genre:'etoile',w:{d:3,k:3,g:.03},t:0});son('prise',{x:f.x,v:.5,vit:1.3})}}
function vieEveil(f,e){if(f.ev>0)f.ev--;if(f.evCd>-999)f.evCd--;
  if(f.echo>0&&--f.echo===0&&vivant(e)&&Math.abs(e.x-f.x)<230&&Math.abs(e.y-f.y)<190){E.par='jutsu';const s=e.stun;if(hit(e,3.6,1,0,0,0,f.i)){e.vx=Math.sign(e.x-f.x||f.dir)*5;e.vy=-4;e.stun=Math.max(14,s);fx('tranche',e.x,e.y-42,{cle:'nyra'});fx('eclabousse',e.x,e.y-42);son('eau',{x:e.x,vit:1.5,v:.6})}E.par=null}}
function ultime(f,I,mx,e){ // renvoie la gravité à appliquer
  const s=f.sp,t=++s.t,n=CHARS[f.c].id,pres=(r,h=80)=>e.dead<=0&&Math.abs(e.x-f.x)<r&&Math.abs(e.y-f.y)<h,fin=()=>{f.sp=null;f.inv=Math.max(f.inv,14)};let g=0;f.inv=2;
  if(n==='nyra'){ // ruée de lames
    if(t<=24){const bord=auSol(f.x)&&(f.x+s.dir*90<MAIN.x0||f.x+s.dir*90>MAIN.x1);f.vx=bord?0:s.dir*16;if(bord)e.vx=0;f.vy=0;if(t%5===1&&pres(105)){if(hit(e,3.5,1,0,s.dir*.9,-.1,f.i)){e.vx=bord?0:s.dir*15.5;e.vy=-.6;e.stun=16}fx('tranche',e.x,e.y-42,{cle:n})}}
    else{f.vx*=.8;if(t===26&&pres(120,100))hit(e,8,7.5,.105,s.dir*.8,-.62,f.i);if(t===26){fx('tranche',f.x+s.dir*50,f.y-42,{cle:n});son('lameForte',{x:f.x})}if(t>38)fin();g=t>30?G:0}}
  else if(n==='rok'){ // bond puis séisme
    if(t===1){f.vy=-15;f.ground=false}f.vx=(mx||!s.sol&&e.dead<=0&&Math.abs(e.x-f.x)>30&&Math.sign(e.x-f.x)*1.5||0)*4.5;if(t<13)g=.9;else if(!s.sol){f.vy=24;if(f.ground&&t>14){s.sol=t;f.vx=0;fx('seisme',f.x,f.y);son('seisme',{x:f.x});son('feu',{x:f.x});if(pres(185,95))hit(e,20,8,.115,Math.sign(e.x-f.x||1)*.45,-.9,f.i)}}
    if(s.sol&&t>s.sol+16||t>75)fin();else if(s.sol){f.vx=0;f.vy=0;g=G}}
  else if(n==='aldric'){ // rayon : la foudre se concentre, puis balaie tout devant
    f.vx*=.8;f.vy*=.6;if(t===22){son('foudre',{x:f.x});son('tonnerre',{x:f.x});son('ejection',{x:f.x,v:.6,vit:1.5})}
    if(t>=22&&t<=58){f.vx=-s.dir*.7;const L=(e.x-f.x)*s.dir,ok=e.dead<=0&&L>-10&&L<(t-20)*70&&Math.abs(e.y-f.y)<66;if(t===58){if(ok)hit(e,6.5,8,.115,s.dir*.86,-.52,f.i)}else if(t%6===4&&ok&&hit(e,2.3,1,0,s.dir*.6,-.05,f.i)){e.vx=s.dir*5;e.vy=-.9;e.stun=15}}
    if(t>74)fin()}
  else if(n==='morgane'){f.vx=mx*2;f.vy=-.4;if(t===10){fx('ciel',s.x,60,{cle:n});son('neant',{x:s.x})}if(t>=16&&t<=40&&t%4===0){const a=Math.PI/2+(t-28)*.07;E.shots.push({x:s.x+(t-28)*17,y:-40,vx:Math.cos(a)*8,vy:Math.sin(a)*8,o:f.i,genre:'etoile',w:{d:3.8,k:4.2,g:.043},t:0});son('prise',{x:f.x,v:.6,vit:.8+t*.02})}if(t>48)fin()}
  else if(n==='klaus'){f.vx=mx*1.5;f.vy=Math.min(f.vy,.4);if(vivant(e)&&t<44)s.x+=(e.x-s.x)*.06;if(t>=14&&t<=38&&t%4===2)sort(f,'cadeau',{x:s.x+[-70,40,-20,80,-50,10,0][(t-14)/4|0],y:-60,vx:0,vy:9,pluie:1,d:2.4});if(t===46)sort(f,'cadeau',{x:clamp(s.x,MAIN.x0-60,MAIN.x1+60),y:-140,vx:0,vy:12,gros:1,d:14});if(t>88)fin()}
  else if(n==='kuro'){ // disparaît dans l'encre, frappe de tous les côtés
    f.vx=f.vy=0;if(t===14)s.pres=pres(430,260)&&e.inv<=0;if(t>=14&&t<62&&s.pres&&vivant(e)){f.inv=3;if((t-14)%7===0){const c=(t-14)/7,a=c*2.4+.6;f.x=clamp(e.x+Math.cos(a)*62,BLAST.l+60,BLAST.r-60);f.y=Math.min(e.y+Math.sin(a)*34,auSol(e.x)?MAIN.y:1e4);f.px=f.x;f.py=f.y;f.dir=s.dir=Math.sign(e.x-f.x)||1;fx('encre',e.x,e.y-42,{cle:n,a});son('ventLame',{x:e.x});if(hit(e,2.5,.6,0,0,-.1,f.i)){e.vx=0;e.vy=-.9;e.stun=16}}}
    if(t===64){if(s.pres&&vivant(e)&&pres(130,120)){fx('taillade',e.x,e.y-42,{cle:n,dir:s.dir});son('lameForte',{x:e.x});hit(e,7,8,.105,s.dir*.8,-.62,f.i)}}if(t>76||t>30&&!s.pres)fin();g=t>66?G:0}
  else if(n==='zia'){f.vx*=.7;if(t<44&&e.dead<=0&&Math.abs(e.x-f.x)>70&&auSol(f.x+Math.sign(e.x-f.x)*60))f.vx+=Math.sign(e.x-f.x)*2.4;f.vy=Math.min(f.vy,.6);g=.05;if(t>=18&&t<=70&&(t-18)%13===0){const c=(t-18)/13;fx('concert',f.x,f.y-42,{cle:n,p:c});son('accord',{x:f.x,vit:.8+c*.1});son('seisme',{x:f.x,v:.3+c*.12});if(pres(110+c*24,120+c*8)){if(c===4)hit(e,8,8.2,.108,Math.sign(e.x-f.x||s.dir)*.78,-.66,f.i);else if(hit(e,3,1,0,0,0,f.i)){e.vx=(f.x-e.x)*.03;e.vy=-2.2;e.stun=17}}}if(t>84)fin()}
  else if(n==='yuki'){f.vx*=.8;f.vy=f.ground?0:-.2;if(t<18&&vivant(e))s.x+=(e.x-s.x)*.25;if(t<36&&vivant(e))e.vx*=.94;if(t===4)son('neant',{x:f.x,vit:1.8,v:.5});if(t===38){const y=auSol(s.x)?MAIN.y:e.y;fx('cristal',s.x,y,{cle:n});son('casse',{x:s.x});son('seisme',{x:s.x});if(vivant(e)&&Math.abs(e.x-s.x)<92)hit(e,19,8,.112,Math.sign(e.x-s.x||1)*.35,-.93,f.i)}if(t>56)fin()}
  else if(n==='flora'){f.vx*=.8;f.vy=f.ground?0:-.2;if(t<14&&vivant(e))s.x+=(e.x-s.x)*.25;if(t===8)son('ronce',{x:s.x,vit:.7});if(t===30){s.x=clamp(s.x,MAIN.x0+30,MAIN.x1-30);fx('fleur',s.x,MAIN.y,{cle:n});son('ronce',{x:s.x});son('seisme',{x:s.x});f.dmg=Math.max(0,f.dmg-8);if(vivant(e)&&Math.abs(e.x-s.x)<112&&e.y>MAIN.y-300&&e.y<MAIN.y+20)hit(e,18,8.4,.112,Math.sign(e.x-s.x||1)*.32,-.95,f.i)}if(t>62)fin()}
  else if(n==='nox'){f.vx+=((mx||(e.dead<=0&&Math.abs(e.x-f.x)>24&&auSol(f.x+Math.sign(e.x-f.x)*50)?Math.sign(e.x-f.x):0))*6.5-f.vx)*.2;f.vy=Math.min(f.vy,1.5);if(t<=44){if(t%7===1){son('ventLame',{x:f.x,v:.8});if(pres(105,85)){if(hit(e,2.9,1,0,0,0,f.i)){e.vx=(f.x-e.x)*.09+f.vx;e.vy=-1.2;e.stun=15}fx('tranche',e.x,e.y-42,{cle:n})}}g=.12}else if(t===48){fx('tranche',f.x,f.y-42,{cle:n});if(pres(120,95))hit(e,8,8,.105,Math.sign(e.x-f.x||s.dir)*.75,-.7,f.i)}else if(t>60)fin()}
  else{f.vx*=.8;f.vy=f.ground?0:-.2;if(t<16&&e.dead<=0)s.x+=(e.x-s.x)*.25;const y=MAIN.y;if(t===6)son('sacre',{x:f.x});if(t===16)fx('cible',s.x,s.x>MAIN.x0&&s.x<MAIN.x1?y:e.y);if(t===33){fx('jugement',s.x,s.x>MAIN.x0&&s.x<MAIN.x1?y:e.y);son('tonnerre',{x:s.x});if(e.dead<=0&&Math.abs(e.x-s.x)<82)hit(e,20,8,.11,Math.sign(e.x-s.x||1)*.3,-.95,f.i)}if(t>50)fin()}
  if(f.ground&&g===0&&f.vy>0)f.vy=0;return f.ground?g||G:g;
}
// ---------- Techniques : deux par combattant, pour une partie de la jauge ----------
const auSol=x=>x>MAIN.x0&&x<MAIN.x1;
function sort(f,genre,o){E.shots.push({x:f.x,y:f.y-44,vx:0,vy:0,o:f.i,genre,j:true,t:0,n:0,...o})}
function touche(e,o,d,k,g,dx,dy){E.par='jutsu';const r=hit(e,d,k,g,dx,dy,o);E.par=null;return r}
function lancerTechnique(f,q){const c=CHARS[f.c],e=adv(f);face(f,e);f.sp={t:0,dir:f.dir,x:e.dead>0?f.x+f.dir*160:e.x,q};f.en-=prix(f);f.atk=null;f.hook=null;f.ultimes++;
  fx('signe',f.x,f.y-44,{cle:c.id,q,i:f.i});son('charge',{x:f.x,v:.55,vit:1.35});voix(c.id,'effort',{x:f.x,v:.8,quand:.18});if(passe('u'+f.i))E.annonceTechnique?.(f,q)}
function technique(f,I,mx,e){
  const s=f.sp,t=++s.t,k=CHARS[f.c].id+s.q,X=s.dir,vif=e.dead<=0,fin=()=>{f.sp=null};f.vx*=.8;if(!f.ground)f.vy=Math.min(f.vy,1);let g=f.ground?G:.08;
  if(k==='nyraa'){if(t===16){sort(f,'dragon',{x:f.x+X*40,vx:X*9});son('eau',{x:f.x})}if(t>32)fin()}
  else if(k==='nyrab'){ // disparaît, revient dans le dos
    if(t===8)fx('brume',f.x,f.y-42,{cle:'nyra'});if(t>8&&t<20)f.inv=Math.max(f.inv,2);
    if(t===14){const loin=!vif||Math.hypot(e.x-f.x,e.y-f.y)>460;const x=loin?f.x+X*210:e.x+(Math.sign(e.x-f.x)||X)*58,y=loin?f.y:e.y;f.x=f.px=auSol(f.x)?clamp(x,MAIN.x0+20,MAIN.x1-20):x;f.y=f.py=Math.min(y,MAIN.y);f.vx=f.vy=0;f.ground=false;if(vif)s.dir=f.dir=Math.sign(e.x-f.x)||X;fx('brume',f.x,f.y-42,{cle:'nyra',v:1});son('esquive',{x:f.x})}
    if(t>8)g=t>26?G:0;if(t===21){son('lameForte',{x:f.x});fx('taillade',f.x+s.dir*45,f.y-42,{cle:'nyra',dir:s.dir});if(vif&&Math.abs(e.x-f.x)<105&&Math.abs(e.y-f.y)<80)touche(e,f.i,10,6.6,.1,s.dir*.8,-.6)}if(t>36)fin()}
  else if(k==='roka'){if(t===14)son('feu',{x:f.x});if(t>=16&&t<=46&&(t-16)%5===0&&vif){const L=(e.x-f.x)*X;if(L>-5&&L<Math.min(250,(t-13)*22)&&Math.abs(e.y-f.y)<44+L*.22){if(t===46)touche(e,f.i,3.5,7,.1,X*.86,-.5);else if(touche(e,f.i,2.1,1,0,X*.5,-.1)){e.vx=X*4;e.vy=-1;e.stun=14}}}if(t>58)fin()}
  else if(k==='rokb'){if(t===14){son('seisme',{x:f.x,v:.8});fx('fissure',f.x,f.y,{cle:'rok'})}if(t>=16&&(t-16)%7===0&&t<=37){const x=f.x+X*(80+(t-16)/7*88);if(auSol(x))sort(f,'pilier',{x,y:MAIN.y,vx:X*.01})}if(t>46)fin()}
  else if(k==='aldrica'){ // la foudre au poing
    if(t<18){f.vy=0;g=0}else if(t<=30&&!s.sol){if(t===4)son('foudre',{x:f.x,v:.6,vit:1.3});if(t===18){son('foudre',{x:f.x});fx('foudroie',f.x,f.y-42,{cle:'aldric',i:f.i})}f.vx=X*25;f.vy=0;g=0;if(vif&&Math.abs(e.x-f.x)<58&&Math.abs(e.y-f.y)<72&&touche(e,f.i,14,7.4,.108,X*.84,-.56)){s.sol=t;fx('foudroie',e.x,e.y-42,{cle:'aldric',i:f.i})}}else{f.vx*=.7;if(t>42)fin()}}
  else if(k==='aldricb'){if(t===14||t===25||t===36)sort(f,'foudre',{x:vif?e.x:f.x+X*160,y:MAIN.y,vx:X*.01});if(t>44)fin()}
  else if(k==='morganea'){f.vy=0;g=0;if(t===18){sort(f,'neant',{x:f.x+X*60,vx:X*3.3});son('neant',{x:f.x})}if(t>32)fin()}
  else if(k==='morganeb'){if(t===14){for(let i=0;i<5;i++)sort(f,'astre',{n:i,vx:X*.01});son('sacre',{x:f.x,v:.6,vit:.75})}if(t>26)fin()}
  else if(k==='noxa'){if(t===14){sort(f,'lotus',{x:f.x+X*36,vx:X*14.5});son('ventLame',{x:f.x})}if(t>28)fin()}
  else if(k==='noxb'){if(t<20&&vif)s.x+=(e.x-s.x)*.3;if(t===20){s.x=clamp(auSol(s.x)?s.x:f.x+X*150,MAIN.x0+40,MAIN.x1-40);sort(f,'epines',{x:s.x,y:MAIN.y,vx:X*.01})}if(t>40)fin()}
  else if(k==='seraphinea'){f.vy=0;g=0;if(t>=12&&t<=36&&(t-12)%6===0){const i=(t-12)/6;sort(f,'glaive',{x:f.x-X*(26+34*(i%3)),y:f.y-92-26*(i%2)-14*i,n:i,vx:X*.01});son('prise',{x:f.x,v:.5,vit:1.2+i*.08})}if(t>46)fin()}
  else if(k==='kuroa'){if(t===14){sort(f,'tigre',{x:f.x+X*30,y:f.y,vx:X*11.5});son('ejection',{x:f.x,v:.5,vit:.8})}if(t>28)fin()}
  else if(k==='kurob'){if(t===12){sort(f,'ombre',{x:f.x+X*20,y:f.y,vx:X*13});son('neant',{x:f.x,v:.6,vit:1.5})}if(t>26)fin()}
  else if(k==='ziaa'){if(t===13){sort(f,'riff',{x:f.x+X*40,vx:X*8.2});son('accord',{x:f.x})}if(t>27)fin()}
  else if(k==='ziab'){if(t===12){for(const c of [-1,1])sort(f,'basse',{x:f.x+c*78,y:f.y,n:c,vx:c*.01});son('masse',{x:f.x,v:.6})}if(t>24)fin()}
  else if(k==='yukia'){if(t===12)son('casse',{x:f.x,v:.5,vit:1.4});if(t>=13&&t<=33&&(t-13)%5===0){const x=f.x+X*(62+(t-13)/5*62);if(auSol(x))sort(f,'glace',{x,y:MAIN.y,n:0,vx:X*.01,c:(t-13)/5})}if(t>42)fin()}
  else if(k==='yukib'){if(t===13){fx('givre',f.x,f.y-42,{cle:'yuki'});son('casse',{x:f.x,vit:1.3});if(vif&&Math.abs(e.x-f.x)<118&&Math.abs(e.y-f.y)<95&&touche(e,f.i,6,.4,0,0,-.05)){e.stun=0;e.bloc=62;e.blocT='glace'}}if(t>28)fin()}
  else if(k==='floraa'){if(t===11){sort(f,'liane',{x:f.x+X*24,vx:X*.01});son('ronce',{x:f.x,vit:1.4})}if(t>30)fin()}
  else if(k==='klausa'){if(t===13){sort(f,'cadeau',{x:f.x+X*22,y:f.y-62,vx:X*8.6,vy:-6.2});son('ventFort',{x:f.x,v:.6})}if(t>26)fin()}
  else if(k==='klausb'){if(t<16&&vif)s.x+=(e.x-s.x)*.3;if(t===16){s.x=clamp(auSol(s.x)?s.x:f.x+X*150,MAIN.x0+20,MAIN.x1-20);sort(f,'cannes',{x:s.x,y:MAIN.y,vx:X*.01})}if(t>32)fin()}
  else if(k==='florab'){if(t===14){for(const c of [-1,0,1])sort(f,'champi',{x:clamp(f.x+X*95+c*70,MAIN.x0+15,MAIN.x1-15),y:MAIN.y,vx:X*.01});son('prise',{x:f.x,vit:.6})}if(t>26)fin()}
  else{f.vy=0;g=0;if(t===18){f.dmg=Math.max(0,f.dmg-14);fx('aurore',f.x,f.y-42,{cle:'seraphine'});son('sacre',{x:f.x});son('ventFort',{x:f.x,v:.7});if(vif&&Math.abs(e.x-f.x)<135&&Math.abs(e.y-f.y)<115)touche(e,f.i,8,7.2,.09,Math.sign(e.x-f.x||X)*.85,-.55)}if(t>38)fin()}
  if(f.ground&&g===0&&f.vy>0)f.vy=0;return g;
}
// ce qu'une technique laisse dans l'arène ; renvoie faux quand c'est fini
function magie(s,e){
  const f=F[s.o],vif=e.dead<=0,t=s.t,dx=e.x-s.x,dy=e.y-42-s.y,D=Math.sign(s.vx)||1;
  if(s.genre==='dragon'){if(vif&&t>6&&t<64){const a=Math.atan2(dy,dx),v=10.5;s.vx+=(Math.cos(a)*v-s.vx)*.05;s.vy+=(Math.sin(a)*v-s.vy)*.07}else s.vy+=.0;s.x+=s.vx;s.y+=s.vy+Math.sin(t*.28)*1.6;if(s.y>MAIN.y-24&&auSol(s.x))s.y=MAIN.y-24;
    if(s.n)return t-s.n<16;if(vif&&Math.abs(dx)<44&&Math.abs(dy)<62&&touche(e,s.o,13,7,.105,D*.82,-.58)){s.n=t;fx('eclabousse',s.x,s.y);son('eau',{x:s.x,vit:1.4})}return t<96}
  if(s.genre==='pilier'){if(t===2)son('feu',{x:s.x,v:.6,vit:1.35});if(!s.n&&t>=3&&t<16&&vif&&Math.abs(dx)<44&&e.y>s.y-190&&e.y<s.y+12&&touche(e,s.o,8.5,7,.1,D*.3,-.95))s.n=1;return t<40}
  if(s.genre==='foudre'){if(t===16){son('foudre',{x:s.x});son('tonnerre',{x:s.x,v:.5});fx('foudroie',s.x,auSol(s.x)?s.y:e.y-42,{cle:'aldric',i:s.o});if(vif&&Math.abs(dx)<40&&touche(e,s.o,6.2,5.6,.075,Math.sign(dx)*.25||.1,-.8))s.n=1}return t<34}
  if(s.genre==='neant'){s.x+=s.vx;s.vx*=.988;const d=Math.hypot(dx,dy);if(vif&&t>8&&t<92&&d<220&&e.inv<=0&&e.dodge<=0){const q=(1-d/220)*1.05;e.vx-=dx/(d||1)*q;e.vy-=dy/(d||1)*q*.8;if(d<52&&t%12===0)touche(e,s.o,1.6,.6,0,0,-.1)}
    if(t===96){fx('implosion',s.x,s.y,{cle:'morgane'});son('explosion',{x:s.x});if(vif&&d<112)touche(e,s.o,8.5,7.6,.105,Math.sign(dx||D)*.7,-.72)}return t<112}
  if(s.genre==='astre'){if(f.dead>0||t>250)return false;const a=t*.085+s.n*1.2566,R=Math.min(84,t*7);s.x=f.x+Math.cos(a)*R;s.y=f.y-44+Math.sin(a)*R*.62;const u=e.x-s.x,v=e.y-42-s.y;if(vif&&t>12&&Math.abs(u)<30&&Math.abs(v)<50&&touche(e,s.o,2.7,4.4,.045,Math.sign(e.x-f.x||1)*.8,-.5)){fx('tranche',s.x,s.y,{cle:'morgane'});return false}return true}
  if(s.genre==='lotus'){if(t>1){if(t<34)s.vx-=D*0;const R=Math.sign(f.x-s.x)||1;if(t>16)s.vx=clamp(s.vx+R*.95,-15,15);else s.vx*=.955}s.x+=s.vx;s.y+=(f.y-44-s.y)*(t>16?.06:0);if(s.n>0)s.n--;if(!s.n&&vif&&Math.abs(e.x-s.x)<50&&Math.abs(dy)<58&&touche(e,s.o,6.4,5.2,.07,Math.sign(s.vx)*.8,-.5)){s.n=20;fx('tranche',e.x,e.y-42,{cle:'nox'})}return t<110&&!(t>22&&Math.abs(f.x-s.x)<30)}
  if(s.genre==='epines'){if(t===12){son('ronce',{x:s.x});fx('ronces',s.x,s.y,{cle:'nox'})}if(!s.n&&t>=12&&t<22&&vif&&Math.abs(dx)<74&&e.y>s.y-150&&e.y<s.y+12&&touche(e,s.o,12.5,7.2,.108,Math.sign(dx)*.3,-.95))s.n=1;return t<52}
  if(s.genre==='glaive'){if(t<16){s.y+=Math.sin(t*.3)*.3;return true}if(t===16){const x=vif?dx:D*200,y=vif?dy:60,l=Math.hypot(x,y)||1;s.vx=x/l*21;s.vy=y/l*21;son('ventLame',{x:s.x,v:.6})}
    for(let i=0;i<2;i++){s.x+=s.vx/2;s.y+=s.vy/2;if(vif&&Math.abs(e.x-s.x)<30&&Math.abs(e.y-42-s.y)<52&&touche(e,s.o,3.3,3.7,.042,Math.sign(s.vx||1)*.8,-.45)){fx('tranche',s.x,s.y,{cle:'seraphine'});return false}if(solidAt(s.x,s.y)){fx('impact',s.x,s.y);son('fleche',{x:s.x,v:.5});return false}}return t<80}
  if(s.genre==='tigre'){s.vy=Math.min(14,s.vy+.7);const p=s.y;s.x+=s.vx;s.y+=s.vy;for(const q of [...THIN,MAIN])if(s.x>q.x0&&s.x<q.x1&&p<=q.y+2&&s.y>=q.y){s.y=q.y;s.vy=0}if(s.n)return t-s.n<14;if(vif&&s.vy===0&&Math.abs(dx)<110&&e.y<s.y-30&&t<60)s.vy=-9.5;
    if(vif&&Math.abs(dx)<48&&Math.abs(e.y-s.y)<70&&touche(e,s.o,12,7,.104,D*.8,-.6)){s.n=t;fx('encre',e.x,e.y-42,{cle:'kuro',a:.4});son('lameForte',{x:s.x})}return t<74&&s.y<BLAST.b}
  if(s.genre==='ombre'){s.x+=s.vx;if(s.n)return t-s.n<62&&e.bloc>0;if(!auSol(s.x)&&!THIN.some(q=>s.x>q.x0&&s.x<q.x1&&Math.abs(q.y-s.y)<6))return false;if(vif&&e.ground&&Math.abs(dx)<26&&Math.abs(e.y-s.y)<14&&touche(e,s.o,5,.2,0,0,0)){e.stun=0;e.vy=0;e.ground=true;e.bloc=58;e.blocT='ombre';s.n=t;s.vx=0;s.x=e.x;son('chaine',{x:s.x})}return t<44}
  if(s.genre==='cadeau'){const p=s.y;s.vy=Math.min(15,s.vy+.52);s.x+=s.vx;s.y+=s.vy;if(!s.gros&&!s.pluie)for(const q of [...THIN,MAIN])if(s.x>q.x0&&s.x<q.x1&&p<=q.y-14&&s.y>=q.y-14&&s.vy>0){s.y=q.y-14;s.vy*=-.58;s.vx*=.8;son('tendre',{x:s.x,v:.4})}
    const R=s.gros?150:78,pres=vif&&Math.abs(dx)<(s.gros?70:34)&&Math.abs(dy)<(s.gros?80:56)&&e.inv<=0&&e.dodge<=0,sol=(s.gros||s.pluie)&&(s.y>=MAIN.y-(s.gros?46:14)&&auSol(s.x));
    if(pres&&t>3||sol||!s.gros&&!s.pluie&&t>74){fx('cadeau',s.x,s.y,{q:s.gros?2:s.pluie?0:1});son(s.gros?'seisme':'explosion',{x:s.x,v:s.gros?1:.55,vit:s.gros?1:1.35});if(vif&&Math.hypot(e.x-s.x,e.y-42-s.y)<R)touche(e,s.o,s.d||11.5,s.gros?8.6:s.pluie?2.2:7,s.gros?.12:s.pluie?.02:.1,Math.sign(e.x-s.x||D)*.7,-.72);return false}return s.y<BLAST.b}
  if(s.genre==='cannes'){if(t===2)son('ronce',{x:s.x,vit:.8});if(!s.n&&t>=3&&t<16&&vif&&Math.abs(dx)<62&&e.y>s.y-170&&e.y<s.y+12&&touche(e,s.o,12,7.2,.108,Math.sign(dx)*.3||.1,-.95))s.n=1;return t<54}
  if(s.genre==='riff'){s.x+=s.vx;const R=24+t*1.15;if(!s.n&&vif&&Math.abs(dx)<R&&Math.abs(dy)<R+34&&touche(e,s.o,10.5,7,.1,D*.84,-.52))s.n=t;return t<58&&!(s.n&&t-s.n>8)}
  if(s.genre==='accord'){s.x+=s.vx;if(!s.n&&vif&&Math.abs(dx)<34&&Math.abs(dy)<62){E.par='guitare';if(hit(e,5,4.5,.06,D*.8,-.4,s.o))s.n=t;E.par=null}return t<26&&!s.n}
  if(s.genre==='basse'){if(t%22===10){fx('pulse',s.x,s.y-40,{cle:'zia',i:s.n});son('accord',{x:s.x,v:.5,vit:.6});if(vif&&Math.abs(dx)<84&&Math.abs(e.y-s.y)<120)touche(e,s.o,4,5,.05,Math.sign(e.x-f.x||s.n)*.85,-.5)}return t<82}
  if(s.genre==='glace'){if(!s.n&&t>=2&&t<14&&vif&&Math.abs(dx)<36&&e.y>s.y-(70+s.c*18)&&e.y<s.y+12&&touche(e,s.o,8.5,6.6,.1,D*.45,-.85))s.n=1;return t<44}
  if(s.genre==='liane'){const L=Math.min(262,t*24);if(!s.n&&t<14&&vif&&(e.x-s.x)*D>0&&(e.x-s.x)*D<L+16&&Math.abs(dy)<46&&touche(e,s.o,8,1,0,0,0)){e.vx=-D*Math.min(15,Math.abs(e.x-f.x)*.062);e.vy=-4.5;e.stun=20;s.n=t}return t<26}
  if(s.genre==='champi'){if(s.n)return t-s.n<20;if(vif&&t>16&&Math.abs(dx)<34&&e.y>s.y-46&&e.y<s.y+10&&touche(e,s.o,6.5,6,.08,Math.sign(dx)*.4||.3,-.9)){e.puant=110;s.n=t;fx('spores',s.x,s.y-20,{cle:'flora'});son('tendre',{x:s.x,vit:.6})}return t<430}
  if(s.genre==='obj')return objetJete(s,e,f);
  return false;
}
// objets à jeter
function objetJete(s,e,f){
  const t=s.t,vif=e.dead<=0,k=s.obj,W=(d,kb,g,dx,dy)=>{E.par=k==='fruit'?'fruit':'objet';const r=hit(e,d,kb,g,dx,dy,s.o);E.par=null;if(r)f.lances++;return r},D=Math.sign(s.vx)||1;
  if(k==='flaque'){if(t%14===0&&vif&&Math.abs(e.x-s.x)<58&&e.y>s.y-60&&e.y<s.y+10&&e.inv<=0&&e.dodge<=0){e.feu=Math.max(e.feu,40);W(1.6,1.6,.012,0,-1)}return t<170}
  if(s.colle>=0){ // bombe collante posée ou accrochée à quelqu'un
    if(s.colle<9){const c=F[s.colle];if(c.dead>0)return false;s.x=c.x+s.cx;s.y=c.y+s.cy}
    if(t%Math.max(4,18-(t-s.n)/6|0)===0)ton(1500,1500,.04,'square',.03);if(t-s.n>=84){exploser(s.x,s.y,s.o,1.12);return false}return true}
  if(k==='boomerang'){const R=Math.sign(f.x-s.x)||1;if(t>13)s.vx=clamp(s.vx+R*1.15,-19,19);s.vy=t>13?(f.y-46-s.y)*.12:s.vy*.9}else if(k!=='shuriken')s.vy+=.46;else s.vy+=.02;
  if(s.n>0&&k==='boomerang')s.n--;
  for(let i=0;i<2;i++){s.x+=s.vx/2;s.y+=s.vy/2;
    const ici=vif&&Math.abs(s.x-e.x)<HW+13&&s.y>e.y-HH-8&&s.y<e.y+8&&e.dodge<=0&&e.inv<=0;
    if(k==='boomerang'){if(ici&&!s.n&&W(7,5,.06,D*.8,-.5)){s.n=16;fx('tourbillon',s.x,s.y,{i:e.i})}if(t>16&&f.dead<=0&&Math.hypot(f.x-s.x,f.y-46-s.y)<34){son('prise',{x:s.x,v:.5});return false}if(solidAt(s.x,s.y)&&t<14)s.vx*=-.5;continue}
    const mur=solidAt(s.x,s.y);
    if(ici){if(k==='bombe'||k==='petard'){exploser(s.x,s.y,s.o,k==='petard'?.42:1);return false}
      if(k==='collante'){s.colle=e.i;s.cx=clamp(s.x-e.x,-14,14);s.cy=clamp(s.y-e.y,-62,-22);s.n=t;son('fruit',{x:s.x,vit:1.5});return true}
      if(k==='fiole'){W(5,3.5,.04,D*.7,-.5);e.feu=110;flaque(s);return false}
      if(k==='fruit'){if(W(3.5,2.6,.02,D*.7,-.3)){e.puant=170;if(passe('ecl'+e.i))E.eclabousse?.(e.i)}fx('splat',s.x,s.y,{i:e.i});son('fruit',{x:s.x});return false}
      if(k==='tomate'){eclater(s);return false}
      if(k==='boule'){if(W(3.4,3.2,.026,D*.8,-.4))e.froid=Math.max(e.froid,120);fx('neige',s.x,s.y,{i:e.i});son('boule',{x:s.x});return false}
      if(k==='shuriken'){if(W(4.2,2.9,.032,D*.85,-.35)){fx('etoile',s.x,s.y,{i:e.i});return false}}}
    if(mur){if(k==='collante'){s.colle=9;s.vx=s.vy=0;s.n=t;son('fruit',{x:s.x,vit:1.5});return true}
      if(k==='tomate'){eclater(s);return false}
      if(k==='bombe'){exploser(s.x,s.y,s.o);return false}if(k==='fiole'){flaque(s);return false}
      if(k==='boule'){fx('neige',s.x,s.y,{i:-1});son('boule',{x:s.x,v:.7});return false}
      if(k==='fruit'){fx('splat',s.x,s.y,{i:-1});son('fruit',{x:s.x});return false}
      if(k==='petard'){s.y-=s.vy/2;s.vy*=-.55;s.vx*=.7;if(s.rb>2){exploser(s.x,s.y,s.o,.42);return false}s.rb=(s.rb||0)+1;break}
      fx('impact',s.x,s.y);son('fleche',{x:s.x,v:.4});return false}}
  if(k==='petard'&&t>58){exploser(s.x,s.y,s.o,.42);return false}
  return t<150&&s.y<BLAST.b;
}
// tomate : elle éclate et gicle sur tous ceux qui sont autour
function eclater(s){fx('tomate',s.x,s.y,{i:s.o});son('fruit',{x:s.x});son('plouf',{x:s.x,v:.8,vit:1.3});for(const e of ennemis(s.o))if(e.dead<=0&&Math.hypot(e.x-s.x,e.y-40-s.y)<96){E.par='fruit';if(hit(e,9,5.4,.06,Math.sign(e.x-s.x||s.vx||1)*.7,-.65,s.o)){F[s.o].lances++;if(passe('ecl'+e.i))E.eclabousse?.(e.i,'tomate')}E.par=null}}
function flaque(s){fx('brasier',s.x,s.y);son('casse',{x:s.x});son('feu',{x:s.x,v:.7});fx('impact',s.x,s.y);let y=null;for(const q of [...THIN,MAIN])if(s.x>q.x0-10&&s.x<q.x1+10&&q.y>=s.y-26&&(y===null||q.y<y))y=q.y;if(y!==null)E.shots.push({x:clamp(s.x,MAIN.x0+20,MAIN.x1-20),y,vx:0,vy:0,o:s.o,genre:'obj',obj:'flaque',j:true,t:0,n:0,colle:-1})}
export const montrerJutsu=(i,q)=>q==='u'?lancerUltime(F[i]):lancerTechnique(F[i],q);
// arme la plus proche que ce combattant peut prendre
export function aPortee(f){let m=null,d=70;for(const o of E.items){if(SECOND[o.arm])continue;const x=Math.abs(o.x-f.x);if(x<d&&o.y>f.y-HH-44&&o.y<f.y+30&&!(o.drop&&o.vy<0)){d=x;m=o}}return m}
function lacher(f){E.items.push({x:f.x+f.dir*10,y:f.y-46,vy:-4.5,vx:f.dir*2.6,arm:f.arm,land:false,drop:true,t:0});f.arm='poings';son('accroche',{x:f.x,v:.5,vit:1.2})}
function prendreArme(f,o){const a=f.arm;f.arm=o.arm;f.atk=null;E.items.splice(E.items.indexOf(o),1);fx('prise',f.x,f.y-40);son('prise',{x:f.x,v:.7});if(a!=='poings')E.items.push({x:f.x-f.dir*14,y:f.y-46,vy:-5,vx:-f.dir*3.2,arm:a,land:false,drop:true,t:0})}
function step(f){
  if(f.dead>0){if(--f.dead<=0){const X=F.length>2?580+f.i*40:640;Object.assign(f,{x:X,y:120,px:X,py:120,vx:0,vy:0,inv:130,enc:0,encT:0,cdR:0,mem:{},dmg:0,ev:0,evU:false,arm:'poings',jumps:2,cdG:0,cdD:0,feu:0,puant:0,froid:0,echo:0,bloc:0})}return}
  if(f.cdR>0)f.cdR--;if(f.stun<=0&&f.encT>0&&--f.encT===0)f.enc=0;if(f.feinte>0)f.feinte--;if(f.parf>0)f.parf--;if(f.cbT>0&&--f.cbT===0)f.cb=0;
  if(cl(f)==='moine'){if(f.ground&&!f.atk&&!f.stun&&!f.sp&&!f.dodge&&Math.abs(f.vx)<.6&&!E.intro&&!E.over){if(++f.calmeM>60){f.en=Math.min(100,f.en+.11);f.dmg=Math.max(0,f.dmg-.035);if(f.calmeM%20===0)fx('medite',f.x,f.y,{i:f.i,cle:CHARS[f.c].id})}}else f.calmeM=0}
  if(f.serieT>0&&ennemis(f.i).every(q=>q.stun<=0))f.serieT--;if(f.serieT<=0)f.serie=0;if(E.mode==='entr')f.en=100;else if(!E.intro&&!E.over&&!f.sp)f.en=Math.min(100,f.en+.0175*(CHARS[f.c].id==='morgane'?1.35:1)*(f.ev>0?2:1));
  const C=CHARS[f.c],e=adv(f),I=E.intro>0||E.over?{}:inputs(f),P={};
  // un appui compte même s'il a été relâché aussitôt, et reste en mémoire 9 images : un coup demandé un peu trop tôt part dès que possible
  for(const k of 'lrudahgotsex'){const neuf=(I.n&&I.n[k])||(I[k]&&!f.prev[k]);if(neuf)f.mem[k]=k==='x'?55:9;else if(f.mem[k]>0)f.mem[k]--;P[k]=k==='d'||k==='l'||k==='r'?neuf:f.mem[k]>0}
  const pris=(...L)=>{for(const k of L)f.mem[k]=0};
  f.prev={...I};
  f.inv--;if(f.bordCd>0)f.bordCd--;if(f.derape>0)f.derape--;if(f.lourd>0)f.lourd--;f.cdD--;f.cdG--;f.drop--;f.tapT--;if(f.jet>0)f.jet--;
  if(f.feu>0){f.feu--;if(f.feu%15===0&&!E.over){f.dmg=Math.min(PV,f.dmg+.7)}}if(f.puant>0)f.puant--;if(f.froid>0)f.froid--;f.calme++;if(CHARS[f.c].id==='flora'&&f.calme>110&&!E.over&&f.dmg>0)f.dmg=Math.max(0,f.dmg-(f.ev>0?.05:.013));vieEveil(f,e);
  if(f.bloc>0){f.bloc--;f.vx=0;f.vy=f.ground?0:Math.min(f.vy+.3,3);f.atk=f.hook=f.sp=null;f.x+=f.vx;if(!f.ground)f.y+=f.vy;if(!f.bloc)fx('libre',f.x,f.y-42,{cle:f.blocT,i:f.i});for(const k in I)if(k!=='n')I[k]=false;for(const k in P)P[k]=false;if(!f.ground&&auSol(f.x)&&f.y>=MAIN.y&&f.y<MAIN.y+20){f.y=MAIN.y;f.ground=true}return}
  // deux appuis rapides à gauche ou à droite : esquive (jamais pendant qu'on encaisse : ça gâcherait la substitution)
  if(!I.ia&&!f.stun)for(const k of 'lr')if(P[k]){if(f.tapK===k&&f.tapT>0&&f.cdD<=0){f.mem.o=3;P.o=true;f.tapT=0}else{f.tapK=k;f.tapT=13}}
  // bas + ultime : l'éveil
  if(P.x&&I.d&&!f.stun&&!f.sp&&!f.dodge&&eveilPret(f)){pris('x');lancerEveil(f);return}
  // l'ultime part quoi qu'on soit en train de faire : il coupe un coup, une esquive ou le grappin. Demandé trop tôt, il attend une seconde.
  if(P.x&&f.en>=100&&!f.stun&&!f.sp&&!f.bord&&!(I.d&&eveilPret(f))){lancerUltime(f);return}
  // substitution : pendant qu'on se fait enchaîner, esquiver fait disparaître et réapparaître dans le dos de l'attaquant
  if(f.stun>0&&f.mem.o===9&&!f.sp&&substitution(f,e))return;
  const mx=(I.r?1:0)-(I.l?1:0),fo=folie();let grav=fo===1?G*.5:G;if(fo===2&&!f.sp&&!E.intro&&!E.over)f.en=Math.min(100,f.en+.42);if(fo===5){f.cdD--;f.cdG--}if(fo===7&&!E.intro&&!E.over&&!f.stun)f.ev=Math.max(f.ev,3);
  const pull=f.hook&&f.hook.s==='self';
  if(f.bord>0){ // suspendu au bord : haut ou vers l'île pour remonter, bas ou l'autre sens pour lâcher
    const c=f.x<640?1:-1;f.bord++;f.vx=f.vy=0;f.x=c>0?MAIN.x0-HW:MAIN.x1+HW;f.y=MAIN.y+PEND;f.dir=c;f.jumps=C.id==='seraphine'?3:2;f.walls=3;f.wall=0;f.ground=false;
    if(f.bord>8&&(P.u||mx===c)){pris('u');f.bord=0;f.bordCd=26;f.vy=-C.jump*(P.u?1.02:.9);f.vx=c*(P.u?3.2:5);f.inv=Math.max(f.inv,8);son('saut',{x:f.x,v:.5});fx('poussiere',f.x+c*HW,MAIN.y,{n:7})}
    else if(P.d||mx===-c||f.bord>110){f.bord=0;f.bordCd=40;f.vy=2}
    else return}
  if(f.sp)grav=f.sp.q?technique(f,I,mx,e):ultime(f,I,mx,e);
  else if(f.stun>0){f.stun=Math.max(0,f.stun-1);f.vx=f.vx*.986+mx*.24;if(!f.stun&&f.enc>=4)f.inv=Math.max(f.inv,24);f.spin+=f.vx*.012+Math.sign(f.vx)*.1}
  else if(f.dodge>0){f.dodge--;grav=0;if(!f.dodge){f.course=f.ground&&mx!==0&&mx===Math.sign(f.vx);f.vx*=f.course?.8:.45;f.vy*=.4}}
  else if(pull){
    const h=f.hook,dx=h.x-f.x,dy=h.y-(f.y-38),l=Math.hypot(dx,dy);grav=0;
    f.vx+=(dx/(l||1)*17-f.vx)*.35;f.vy+=(dy/(l||1)*17-f.vy)*.35;
    if(l<36||h.t>34||P.u){pris('u');f.hook=null;f.vx*=.7;f.vy=Math.min(f.vy*.6,-9.5);f.jumps=Math.max(f.jumps,1)}
  }else{
    if(P.u&&!(f.atk&&f.atk.t<f.atk.w.s+f.atk.w.a)){
      const s=()=>{son('saut',{x:f.x,v:.55});if(Math.random()<.4)voix(CHARS[f.c].id,'effort',{x:f.x,v:.35})};
      if(f.ground||f.wall&&f.walls>0||f.jumps>0)pris('u');
      if(f.ground){f.vy=-C.jump;f.ground=false;f.jumps=C.id==='seraphine'?3:2;s();fx('poussiere',f.x,f.y,{n:7})}
      else if(f.wall&&f.walls>0){f.vy=-C.jump*.95;f.vx=-f.wall*7;f.walls--;s();fx('poussiere',f.x+f.wall*HW,f.y-20,{n:5})}
      else if(f.jumps>0){f.vy=-C.jump*.93;if(!(f.ev>0&&C.id==='seraphine'))f.jumps--;fx('saut',f.x,f.y);s()}
      else if(!I.ia&&f.cdG<=0&&!f.hook&&!f.atk){pris('u');fireHook(f,I,true)}
    }
    // une seule touche : arme à portée, on la prend (et on laisse la sienne) ; sinon on jette l'objet porté, sinon on lâche son arme
    if(P.e&&!f.atk){const q=aPortee(f);pris('e');if(q)prendreArme(f,q);else if(f.sec)jeter(f,mx);else if(!I.ia&&f.arm!=='poings')lacher(f)}
    if(P.d&&f.ground&&f.thin&&!P.a&&!P.h){f.drop=12;f.ground=false}
    if(f.mem.d>0&&!f.ground&&!f.plonge&&!f.atk&&f.vy>-11&&!I.ia){f.plonge=true;f.vy=Math.max(f.vy,9);fx('plonge',f.x,f.y-40,{i:f.i})}
    // une esquive ou un saut coupe la fin d'un coup ; avec les dagues, le coup entier
    if(f.atk&&f.cdD<=0&&P.o&&(f.atk.t>f.atk.w.s+f.atk.w.a||WEAPONS[f.arm].agile))f.atk=null;
    if(f.atk?.relance&&f.atk.t>f.atk.w.s+2&&(P.a||P.h))f.atk=null;
    const free=!f.atk;
    if(f.course&&(!mx||mx!==Math.sign(f.vx||mx)||f.atk||f.wall||f.puant>0)){if(f.ground&&!f.atk&&Math.abs(f.vx)>5){f.derape=14;fx('poussiere',f.x+f.dir*12,f.y,{n:9});son('atterrit',{x:f.x,v:.3})}f.course=false}
    if(free&&mx)f.dir=mx;
    const tgt=mx*C.speed*(fo===5?1.4:1)*(f.puant>0?.58:f.froid>0?.72:1)*(f.ev>0?1.16:1)*(f.course?1.42:1)*(free?1:f.atk.w.bow?.85:f.ground?f.atk.heavy?.38:.68:.85);
    f.vx+=(tgt-f.vx)*(f.ground?ARENES[E.arene].glisse&&!f.thin?.10:.28:.12);
    if(free){
      if(P.s&&f.en>=prix(f)){pris('s');lancerTechnique(f,I.d?'b':'a');return}
      if(P.o&&f.cdD<=0){pris('o');const m=aim(I,f.dir),l=Math.hypot(m.x,m.y)||1;f.feinte=62;f.dodge=17;f.cdD=C.id==='nyra'?26:48;f.vx=m.x/l*12;f.vy=m.y/l*12;f.ground=f.ground&&m.y>=0;son('esquive',{x:f.x,v:.6})}
      else if(f.sec&&(P.t||P.a&&I.d&&!I.ia)){pris('a','h','t');jeter(f,mx)}
      else if(P.t&&f.arm!=='poings'){pris('a','h','t');lancer(f,I)}
      else if(P.a||P.h){
        const fort=!!P.h;pris('a','h');
        const w0=coupDe(f,e,fort),m=viser(f,e,I,w0);f.dir=m.dir;
        if(m.y&&m.x&&!w0.bow&&f.ground)m.x=0;
        f.atk={w:w0,heavy:fort,m,t:0,ch:0,at:0,air:!f.ground,done:false,tenu:!fort&&!I.ia&&!!I.a,age:0};
        if(f.course&&f.ground&&!f.atk.w.bow&&!m.y){f.atk.el2=true;f.vx=f.dir*15;f.course=false;fx('ruade',f.x,f.y-40,{i:f.i,dir:f.dir})}
        finir(f,f.atk);if(f.atk.fin)f.atk.tenu=false;elan(f,e,f.atk,mx);if(f.atk.fin==='perce'){f.atk.elan=0;son('ventFort',{x:f.x,v:.6,vit:1.3})}
        if(f.ev>0)f.atk.el=true;if(!f.atk.w.bow){son(fort?'ventFort':/epee|dagues|lance/.test(f.arm)?'ventLame':'vent',{x:f.x,v:fort?.7:.5});if(fort||Math.random()<.35)voix(CHARS[f.c].id,'effort',{x:f.x,v:fort?.7:.45})}
      }
      else if(P.g&&f.cdG<=0&&!f.hook){pris('g');fireHook(f,I)}
    }
  }
  if(f.atk){const A=f.atk,mx_=(I.r?1:0)-(I.l?1:0);
    if(A.w.bow&&A.t===A.w.s-1&&I[A.heavy?'h':'a']&&(A.ch<TENUE||A.at<150)){if(A.ch<TENUE)A.ch++;else A.at++;const m=aim(I,f.dir);if(m.x||m.y)A.m=m;f.dir=A.m.dir;if(A.ch===6)son('tendre',{x:f.x,v:.55});if(A.ch===TENUE&&!A.at){son('pleine',{x:f.x,v:.6});fx('bande',f.x,f.y)}}
    else if(A.tenu&&!A.w.bow&&I.a&&A.age>=12&&A.t>=A.w.s+A.w.a){ // le premier coup est déjà parti ; touche toujours tenue : on enchaîne le coup puissant
      const w=WEAPONS[f.arm].P||WEAPONS[f.arm].H,m=viser(f,e,I,w);f.dir=m.dir;const N=f.atk={w,heavy:true,m,t:Math.max(0,Math.min(w.s-7,8)),ch:0,at:0,air:!f.ground,done:false,tenu:false,age:0};if(f.ev>0)N.el=true;elan(f,e,N,mx_);son('ventFort',{x:f.x,v:.7});voix(CHARS[f.c].id,'effort',{x:f.x,v:.7})}
    else{A.age++;if(A.tenu&&!I.a)A.tenu=false;A.t++}
    if(A.elan&&A.t<=A.w.s+1&&f.atk===A){const n=f.x+A.elan*3,p=f.ground&&(f.sur||MAIN);if(p&&(n<p.x0+8||n>p.x1-8))A.elan=0;else f.vx+=(A.elan-f.vx)*(f.ground?.8:.5)}
    if(A.el&&A.t>A.w.s){A.el=false;if(f.ev>0)elanEveil(f,e)}
    if(f.atk===A&&A.t>A.w.s&&A.t<=A.w.s+A.w.a&&(e.dead<=0||A.w.bow)){const V=F.length>2&&!A.w.bow&&!A.done?ennemis(f.i).filter(q=>q!==e&&q.dead<=0&&q.inv<=0&&q.dodge<=0&&dansZone(f,A,q)):[];endAtkHit(f,A,e);for(const q of V)porter(f,A,q)}
    if(f.atk===A&&A.fin==='perce'&&A.t>=A.w.s-3&&A.t<=A.w.s+A.w.a){const p=f.ground&&(f.sur||MAIN),n=f.x+f.dir*26;f.vx=p&&(n<p.x0+10||n>p.x1-10)?0:A.done&&(f.x-e.x)*f.dir>44?f.vx*.4:f.dir*19}
    if(f.atk===A&&A.fin==='perce'&&A.done&&!A.vire&&A.t>A.w.s+A.w.a){A.vire=true;f.vx*=.3;f.dir=Math.sign(e.x-f.x)||-f.dir}
    if(f.atk===A&&A.done&&!A.heavy&&!A.fin&&!A.w.bow&&A.t>=A.w.s+3&&(f.mem.a>0||f.mem.h>0||f.ai.suite))f.atk=null;
    if(f.atk===A&&A.fin==='envol'&&A.done&&f.vy<-6)f.atk=null; // on saute pour suivre celui qu'on vient d'envoyer en l'air
    if(f.atk===A&&A.t>=A.w.s+A.w.a+A.w.r)f.atk=null;}
  // mouvement et collisions
  const py=f.y;
  if(grav){f.vy+=grav;const mf=I.d&&!f.stun?18:f.wall&&mx===f.wall&&!f.stun?4:13;if(!f.stun||f.vy>16)f.vy=Math.min(f.vy,Math.max(mf,f.stun?18:0))}
  f.x+=f.vx;f.y+=f.vy;
  if(py<LIM&&f.y>=LIM){fx('plouf',f.x,LIM);son('plouf',{x:f.x})}
  const was=f.ground;f.ground=false;f.sur=null;f.thin=false;f.wall=0;
  const land=(y,thin)=>{
    if(f.stun>8&&f.vy>8){f.y=y;f.vy*=-.55;fx('poussiere',f.x,y,{n:12});son('casse',{x:f.x,v:.6});son('atterrit',{x:f.x});return}
    f.y=y;if(!was&&(f.plonge||f.vy>14.5)&&!f.atk&&!f.sp&&!f.stun){f.lourd=16;fx('lourd',f.x,y,{i:f.i});son('masse',{x:f.x,v:.35})}f.plonge=false;if(!was&&f.vy>6){fx('poussiere',f.x,y,{n:6});son('atterrit',{x:f.x,v:Math.min(.6,f.vy*.04)})}
    f.vy=0;f.ground=true;f.thin=thin;f.jumps=C.id==='seraphine'?3:2;f.walls=3;f.spin=0};
  if(f.x+HW>MAIN.x0&&f.x-HW<MAIN.x1&&f.y>=MAIN.y&&f.y-HH<MAIN.b){
    if(py<=MAIN.y+1){if(f.vy>=0)land(MAIN.y,false)}
    else if(py-HH>=MAIN.b-1){f.y=MAIN.b+HH;f.vy=Math.max(1,-f.vy*.3)}
    else if(f.x<640){f.x=MAIN.x0-HW;f.wall=1;f.vx=f.stun?-f.vx*.5:0}
    else{f.x=MAIN.x1+HW;f.wall=-1;f.vx=f.stun?-f.vx*.5:0}
  }
  if(!f.ground&&f.drop<=0&&f.vy>=0&&!pull)for(const p of THIN)
    if(f.x+HW*.6>p.x0&&f.x-HW*.6<p.x1&&py<=p.y+1&&f.y>=p.y){land(p.y,true);f.sur=p;break}
  // rattraper le bord en tombant
  if(!f.ground&&!f.bord&&!f.bordCd&&f.vy>0&&!f.stun&&!f.sp&&!f.atk&&f.dodge<=0&&!f.hook&&!I.d){const c=f.x<MAIN.x0?1:f.x>MAIN.x1?-1:0;if(c&&Math.abs(f.x-(c>0?MAIN.x0-HW:MAIN.x1+HW))<24&&mx!==-c&&py<MAIN.y+PEND-8&&f.y>=MAIN.y+PEND-8&&f.y<MAIN.y+PEND+20){f.bord=1;f.plonge=false;f.vx=f.vy=0;f.y=MAIN.y+PEND;f.inv=Math.max(f.inv,16);son('accroche',{x:f.x,v:.5});fx('poussiere',f.x+c*HW,MAIN.y,{n:5})}}
  if(f.ground)f.bord=0;
  stepHook(f);
  // ramasser : les objets à jeter tout seuls ; les armes avec la touche « prendre » (le robot, lui, les prend en passant)
  if(!f.stun&&!f.sp)for(const o of E.items){const p=Math.abs(o.x-f.x)<56&&o.y>f.y-HH-44&&o.y<f.y+30&&!(o.drop&&o.vy<0);if(!p)continue;if(SECOND[o.arm]){if(!f.sec||f.sec.k===o.arm&&f.sec.n<SECOND[o.arm].n){f.sec={k:o.arm,n:SECOND[o.arm].n};E.items.splice(E.items.indexOf(o),1);fx('prise',f.x,f.y-40);son('prise',{x:f.x,v:.6,vit:1.2});break}}
    else if(I.ia&&f.arm==='poings'&&(!f.atk||f.atk.t>f.atk.w.s+f.atk.w.a)){prendreArme(f,o);break}}
  // sortie de l'arène : une vie de moins
  if(f.x<BLAST.l||f.x>BLAST.r||f.y>BLAST.b||(f.y<BLAST.t&&f.stun>0)){f.chutes++;tomber(f,e)}
}
// une vie de moins : PV à zéro ou chute hors de l'arène. On revient avec 100 PV.
function tomber(f,e){
  const X=clamp(f.x,-120,1400),Y=clamp(f.y,-190,900),t=F[f.tueur];if(t&&F.length>2)e=t;
  if(E.mode!=='entr')f.lives--;f.morts++;e.ko++;E.ko?.(f);
  fx('ko',X,Y,{i:f.i,place:f.x>BLAST.l&&f.x<BLAST.r&&f.y<BLAST.b});
  son('ejection',{x:f.x});voix(CHARS[f.c].id,'mort',{x:clamp(f.x,200,1080),v:1});
  Object.assign(f,{dead:75,tueur:-1,ev:0,bord:0,course:false,plonge:false,lourd:0,derape:0,echo:0,froid:0,atk:null,hook:null,sp:null,stun:0,dodge:0,feu:0,puant:0,bloc:0,arm:'poings',spin:0,x:640,y:-100,px:640,py:-100,vx:0,vy:0,ground:false});
  if(f.lives<=0){f.dead=1e9;if(F.every(q=>(q.i&1)!==(f.i&1)||q.lives<=0)){E.over=1;E.gagnant=(ennemis(f.i).find(q=>q.lives>0)||e).i}}
}
// ---------- En ligne : avancer d'une image avec les touches données, sauver et reprendre un état ----------
const CHAMPS=['over','tick','stop','gel','gelT','intro','touche','temps','mort','fini','gagnant','ralenti','g','att','objT'];
export function etat(){const o={F,items:E.items,shots:E.shots,THIN,n:nextItem};for(const k of CHAMPS)o[k]=E[k];return structuredClone(o)}
export function reprendre(o){o=structuredClone(o);E.F=F=o.F;E.items=o.items;E.shots=o.shots;THIN=o.THIN;nextItem=o.n;for(const k of CHAMPS)E[k]=o[k]}
const fixe=v=>Math.round(v*1024)/1024; // mêmes nombres sur tous les navigateurs, au dernier chiffre près
export function pas(n,L,dejaVu=false){image=n;relu=dejaVu;
  const arret=E.gel||E.stop>0,bloque=F.map(f=>arret||f.fige>0);E.cmd=L.map((v,i)=>v===ROBOT?v:v|(E.att[i]<<NB));
  E.att=E.att.map((q,i)=>bloque[i]&&L[i]!==ROBOT?q|(L[i]>>NB&MASQUE):0);
  avancer();
  for(const o of [...F,...E.items,...E.shots]){o.x=fixe(o.x);o.y=fixe(o.y);o.vx=fixe(o.vx||0);o.vy=fixe(o.vy||0);if(o.spin)o.spin=fixe(o.spin);if(o.dmg)o.dmg=fixe(o.dmg);if(o.en)o.en=fixe(o.en);if(o.stun)o.stun=fixe(o.stun);if(o.hook){o.hook.x=fixe(o.hook.x);o.hook.y=fixe(o.hook.y)}}relu=false}
export function empreinte(o=null){const L=o||{F,items:E.items,shots:E.shots,g:E.g,tick:E.tick};let h=2166136261;const m=v=>{h=Math.imul(h^(Math.round(v*16)|0),16777619)};for(const f of L.F)[f.x,f.y,f.vx,f.vy,f.dmg,f.lives,f.stun,f.en,f.dead>1e6?1:f.dead].forEach(m);for(const q of [...L.items,...L.shots]){m(q.x);m(q.y)}m(L.g);m(L.tick);return h>>>0}
export function update(){
  if(avancer())videAppuis(); // un appui bref sert une seule fois, et attend la fin des arrêts sur image
}
// ce qui tombe du ciel : objets à jeter (celui de l'arène plus souvent), armes préférées, arme propre à l'arène, armes communes
const objet=()=>alea()<.4?ARENES[E.arene].objet:['bombe','collante','fruit','tomate','tomate'][alea()*5|0];
function apparition(){const A=ARENES[E.arene],deja=new Set(E.items.map(o=>o.arm)),w=alea();if(w<.26)return A.arme2&&alea()<.5?A.arme2:A.arme;if(w<.40){const c=CHARS[F[alea()*F.length|0].c].fav;if(ARMS.includes(c)||c===A.arme||c==='piolet')return c}const L=ARMS.filter(a=>!deja.has(a)),q=L.length?L:ARMS;return q[alea()*q.length|0]}
function avancer(){
  for(const f of F){f.px=f.x;f.py=f.y}
  if(E.gel){if(--E.gelT<=0)E.gel=0;return}
  if(E.stop>0){E.stop--;return}
  E.tick++;
  for(const p of THIN)if(p.mv){const x=p.b0+decalage(p,E.tick);p.dx=x-p.x0;p.x0=x;p.x1=x+p.b1-p.b0;for(const f of F)if(f.ground&&f.sur===p)f.x+=p.dx;for(const o of E.items)if(o.land&&o.sur===p)o.x+=p.dx}
  if(E.intro>0){E.intro--;if(E.intro===55)ton(330,330,.16,'square',.05);if(E.intro===0){ton(660,660,.35,'square',.06);son('poingFort',{v:.7})}}
  // l'ordre change d'une image à l'autre (pareil chez tous les joueurs) : sinon le même côté gagne toujours les coups simultanés
  const ordre=Math.imul(E.tick^E.debut<<3,0x9E3779B1)>>>17&1?[...F].reverse():F;
  for(const f of ordre){if(f.fige>0){f.fige--;continue}f.appel=0;step(f);if(E.gel)break}
  if(!E.gel)for(const f of F)if(f.dmg>=PV&&f.dead<=0&&!E.over&&!(f.fige>0))tomber(f,adv(f));
  for(const a of F)for(const b of F){if(a.i>=b.i||(a.i&1)===(b.i&1))continue;if(a.ground&&b.ground&&a.dead<=0&&b.dead<=0&&!a.sp&&!b.sp&&a.dodge<=0&&b.dodge<=0&&!a.stun&&!b.stun&&Math.abs(a.y-b.y)<30){const d=b.x-a.x,q=30-Math.abs(d);if(q>0){const s=(Math.sign(d)||a.dir)*q*.11,bord=(f,v)=>{const p=f.sur||MAIN;return f.x+v>p.x0+4&&f.x+v<p.x1-4?v:0};a.x+=bord(a,-s);b.x+=bord(b,s)}}}
  if(E.temps>0&&!E.intro&&!E.over){E.temps--;if(E.temps<=5*RYTHME&&E.temps%RYTHME===0&&E.temps)ton(880,880,.09,'square',.05);if(!E.temps){ // temps écoulé : vies, puis dégâts, sinon mort subite
    const S=(c,g)=>F.reduce((n,f)=>n+((f.i&1)===c&&f.lives>0?g(f):0),0),d=S(0,f=>f.lives)-S(1,f=>f.lives)||Math.round(S(0,f=>PV-f.dmg))-Math.round(S(1,f=>PV-f.dmg));if(d){E.over=1;const c=d>0?0:1;E.gagnant=F.find(f=>(f.i&1)===c&&f.lives>0).i;E.fini='temps'}else{E.mort=true;for(const f of F)if(f.dead<=0)f.dmg=PV-1}}}
  // il y a toujours au moins une arme de plus au sol que de combattants désarmés ; les objets à jeter sont rares
  const R=regle();if(!E.over&&E.intro<=0){const sol=E.items.filter(o=>!SECOND[o.arm]).length,sans=F.filter(f=>f.lives>0&&f.dead<=0&&f.arm==='poings').length,
      tombe=(arm,vy)=>E.items.push({x:rnd(MAIN.x0+50,MAIN.x1-50),y:-160,vy,arm,land:false,t:0});
    if(sol>sans)nextItem=rnd(70,120)|0;else if(--nextItem<=0){nextItem=sol<sans?rnd(35,65)|0:rnd(90,150)|0;tombe(apparition(),8)}
    const pl=folie()===3;if((R.objets||pl)&&--E.objT<=0){E.objT=pl?rnd(60,110)|0:rnd(620,900)|0;if(E.items.length-sol<(pl?5:1))tombe(pl&&alea()<.5?['bombe','petard','collante'][alea()*3|0]:objet(),5)}}
  E.items=E.items.filter(o=>{
    if(!o.land){const p=o.y;o.y+=o.vy;if(o.drop){o.vy+=.4;o.x+=o.vx||0}
      for(const s of [...THIN,MAIN])if(o.x>s.x0&&o.x<s.x1&&p<=s.y&&o.y>=s.y){o.y=s.y;o.land=true;o.sur=s;o.t=0;fx('poussiere',o.x,o.y,{n:6});break}}
    else o.t++;
    return o.y<BLAST.b&&o.t<900});
  const avant=E.shots;E.shots=[];const restent=avant.filter(s=>{
    s.t++;const e=adv(F[s.o],s.x,s.y);
    if(s.j)return magie(s,e);
    if(s.genre==='etoile'){if(e.dead<=0&&s.t>9){const a=Math.atan2(e.y-42-s.y,e.x-s.x),v=Math.min(17,8+s.t*.25);s.vx+=(Math.cos(a)*v-s.vx)*.13;s.vy+=(Math.sin(a)*v-s.vy)*.13}}else{s.vy+=s.arm?.35:.08;if(!s.arm&&s.q>=.6&&e.dead<=0&&s.t>4){const a=Math.atan2(e.y-42-s.y,e.x-s.x),v=Math.hypot(s.vx,s.vy);s.vx+=(Math.cos(a)*v-s.vx)*.07;s.vy+=(Math.sin(a)*v-s.vy)*.07}} // flèche mystique bien bandée : elle courbe vers sa cible
    for(let i=0;i<2;i++){s.x+=s.vx/2;s.y+=s.vy/2;
      const ici=e.dead<=0&&Math.abs(s.x-e.x)<HW+(s.arm||s.pw?18:14)&&s.y>e.y-HH-6&&s.y<e.y+6;
      if(ici&&tir(s,e)){
        if(s.arm)E.items.push({x:s.x,y:s.y,vy:-6,vx:-Math.sign(s.vx)*2,arm:s.arm,land:false,drop:true,t:0});return false}
      if(solidAt(s.x,s.y)){fx('impact',s.x,s.y);son(s.arm?'accroche':'fleche',{x:s.x,v:.4});
        if(s.arm)E.items.push({x:s.x-s.vx,y:s.y-s.vy-8,vy:-4,vx:0,arm:s.arm,land:false,drop:true,t:0});return false}}
    return s.t<130});E.shots=[...restent,...E.shots];
  if(E.over){E.over++;if(E.over===95)passe('fin')&&E.finish?.()}
  return true;
}

