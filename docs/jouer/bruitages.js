// Bruitages : impacts, armes, pas, explosions. Chaque son est composé de plusieurs couches (grave, corps, claquement, matière)
// et existe en plusieurs variantes pour ne jamais se répéter à l'identique. Les cris sont de vraies voix.
import VOIX,{SR as SRV} from './voix.js';
export const SR=32000;const TAU=Math.PI*2;let g0=771;const bl=()=>{g0=(g0*16807)%2147483647;return g0/1073741823.5-1},u=(a,b)=>a+(bl()*.5+.5)*(b-a);
const son=(t,f)=>{const n=Math.floor(t*SR),d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=f(i/SR,i);return d};
const pb=(d,c)=>{const f=typeof c==='function'?c:()=>c;let a=0,b=0;for(let i=0;i<d.length;i++){const k=1-Math.exp(-TAU*f(i/SR)/SR);a+=k*(d[i]-a);b+=k*(a-b);d[i]=b}return d};
const ph=(d,c)=>{const k=1-Math.exp(-TAU*c/SR);let a=0;for(let i=0;i<d.length;i++){a+=k*(d[i]-a);d[i]-=a}return d};
const bp=(d,f,q)=>{let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const F=typeof f==='function'?f(i/SR):f,w=TAU*Math.min(F,SR*.45)/SR,a=Math.sin(w)/(2*q),c=Math.cos(w),x=d[i],y=(a*x-a*x2+2*c*y1-(1-a)*y2)/(1+a);x2=x1;x1=x;y2=y1;y1=y;d[i]=y}return d};
const mix=(...L)=>{const n=Math.max(...L.map(l=>l[0].length+((l[2]||0)*SR|0))),o=new Float32Array(n);for(const [d,v,t=0] of L){const s=t*SR|0;for(let i=0;i<d.length;i++)o[s+i]+=d[i]*v}return o};
const fin=(d,g=1.6,m=.95)=>{let p=0;for(let i=0;i<d.length;i++){d[i]=Math.tanh(d[i]*g);p=Math.max(p,Math.abs(d[i]))}const e=Math.min(d.length,240);for(let i=0;i<e;i++)d[d.length-1-i]*=i/e;for(let i=0;i<d.length;i++)d[i]*=m/p;return d};
// couches
const grave=(f0,f1,k,l)=>{let p=0;return son(l,t=>{p+=(f1+(f0-f1)*Math.exp(-t*k))/SR;return Math.sin(TAU*p)*Math.exp(-t*(5/l))*Math.min(1,t*900)})};
const claque=(f,q,l)=>bp(son(l,t=>bl()*Math.exp(-t*(7/l))),f,q);
const metal=(f,l,n=9)=>{const P=[];for(let i=0;i<n;i++)P.push([f*(1+i*u(.37,.62)+i*i*.05),u(.3,1)/(1+i*.35),u(2.5,7)*(1+i*.3),u(0,6)]);return son(l,t=>{let s=0;for(const [a,v,k,h] of P)s+=Math.sin(TAU*a*t+h)*v*Math.exp(-t*k/l*.9);return s*Math.min(1,t*3000)})};
const gravier=(l,d,f)=>{const o=son(l,()=>0);for(let i=0;i<d;i++){const s=Math.pow(u(0,1),1.6)*l*.8*SR|0,n=u(60,420)|0,F=u(f*.5,f*1.6),a=u(.2,1)*(1-s/SR/l);for(let k=0;k<n&&s+k<o.length;k++)o[s+k]+=Math.sin(TAU*F*k/SR)*Math.exp(-k/n*5)*a*(.6+.4*bl())}return o};
const F={
  // corps à corps
  poing:()=>fin(mix([grave(u(170,210),58,42,.2),1.1],[claque(u(900,1300),1.1,.075),1.5],[claque(u(2600,3600),.9,.03),.8],[pb(son(.12,t=>bl()*Math.exp(-t*38)),620),2.2])),
  poingFort:()=>fin(mix([grave(u(150,180),38,24,.42),1.7],[claque(u(700,1000),.9,.13),2],[claque(u(2200,3000),.8,.05),1.1],[pb(son(.26,t=>bl()*Math.exp(-t*17)),480),3],[gravier(.2,26,1400),.5,.015]),2.4),
  // lames : sifflement, entaille, tintement
  lame:()=>fin(mix([bp(son(.16,t=>bl()*Math.exp(-Math.pow((t-.022)*26,2))),t=>7200-26000*t,1.5),2.6],[claque(u(3200,4400),1.2,.07),1.6],[metal(u(1500,2100),.5),.17],[grave(190,70,40,.13),.8],[pb(son(.13,t=>bl()*Math.exp(-t*34)),1500),1.3])),
  lameForte:()=>fin(mix([bp(son(.3,t=>bl()*Math.exp(-Math.pow((t-.035)*15,2))),t=>6400-15000*t,1.3),3],[metal(u(820,1100),1.1),.3],[metal(u(2300,2900),.6),.12],[grave(150,42,26,.36),1.5],[claque(u(1600,2200),.9,.14),1.9]),2.1),
  masse:()=>fin(mix([grave(u(120,145),30,18,.6),2],[metal(u(300,390),.9),.34],[claque(u(480,700),.8,.2),2.2],[gravier(.38,60,900),.7,.02],[pb(son(.34,t=>bl()*Math.exp(-t*12)),420),3]),2.6),
  pique:()=>fin(mix([claque(u(2100,2900),1.6,.05),2.2],[grave(230,85,55,.12),1],[bp(son(.09,t=>bl()*Math.exp(-t*46)),5200,1.4),1.5],[metal(u(1900,2400),.32),.12])),
  fleche:()=>fin(mix([claque(u(1100,1500),2.4,.05),2],[grave(260,120,60,.09),1],[son(.24,t=>Math.sin(TAU*(190+26*Math.sin(TAU*31*t))*t)*Math.exp(-t*17)),.5])),
  // gestes dans le vide
  vent:()=>fin(bp(son(.2,t=>bl()*Math.exp(-Math.pow((t-.075)*20,2))),t=>900+5200*Math.exp(-Math.pow((t-.08)*17,2)),1.7),1.2,.8),
  ventFort:()=>fin(mix([bp(son(.36,t=>bl()*Math.exp(-Math.pow((t-.15)*10.5,2))),t=>420+2600*Math.exp(-Math.pow((t-.16)*9,2)),1.3),1],[bp(son(.36,t=>bl()*Math.exp(-Math.pow((t-.17)*13,2))),t=>1800+5200*Math.exp(-Math.pow((t-.17)*12,2)),2.2),.45]),1.2,.9),
  ventLame:()=>fin(mix([bp(son(.22,t=>bl()*Math.exp(-Math.pow((t-.08)*20,2))),t=>2400+6800*Math.exp(-Math.pow((t-.08)*16,2)),2.4),1],[metal(2900,.22),.03]),1.2,.8),
  corde:()=>fin(mix([son(.34,t=>Math.sin(TAU*(150+60*Math.exp(-t*30))*t)*Math.exp(-t*13)*(1+.6*Math.sin(TAU*73*t))),1],[claque(2600,1.2,.04),1],[bp(son(.2,t=>bl()*Math.exp(-Math.pow((t-.05)*24,2))),4200,2),.8])),
  tendre:()=>{const o=[];for(let i=0;i<11;i++)o.push([claque(u(700,1500),7,.03),u(.3,.8),.02+i*.036+u(0,.014)]);o.push([son(.46,t=>Math.sin(TAU*(88+150*t)*t)*(.5+.5*Math.sin(TAU*31*t))*Math.min(1,t*8)*Math.max(0,1-t/.46)),.7]);return fin(mix(...o),1.2,.7)},
  pleine:()=>fin(mix([metal(u(2300,2600),.45,5),.6],[son(.3,t=>Math.sin(TAU*(880+500*t)*t)*Math.exp(-t*13)),.5]),1.1,.6),
  // déplacements
  pasBois:()=>fin(mix([grave(u(170,220),95,50,.07),1],[claque(u(420,640),2.2,.05),1.4],[claque(2200,1,.015),.4]),1.2,.75),
  pasNeige:()=>fin(mix([gravier(.11,26,1500),1.2],[bp(son(.12,t=>bl()*Math.exp(-t*26)*(1+.6*Math.sin(t*900))),t=>900+500*t*8,1.6),1.5]),1.2,.62),
  boule:()=>fin(mix([pb(son(.26,t=>bl()*Math.exp(-t*22)),1500),3.4],[gravier(.20,40,2100),.9],[grave(150,70,40,.12),.8]),1.7,.8),
  pasPierre:()=>fin(mix([claque(u(900,1500),1,.045),1.3],[gravier(.08,14,2600),.5],[grave(140,80,50,.05),.6]),1.2,.7),
  saut:()=>fin(mix([bp(son(.17,t=>bl()*Math.exp(-Math.pow((t-.05)*24,2))),t=>500+2300*t*6,1.1),1],[grave(190,110,40,.07),.6]),1.2,.75),
  atterrit:()=>fin(mix([grave(130,55,34,.18),1.3],[pb(son(.14,t=>bl()*Math.exp(-t*30)),900),2]),1.5,.85),
  esquive:()=>fin(bp(son(.26,t=>bl()*Math.exp(-Math.pow((t-.08)*14,2))),t=>1300+4800*t*4,1.2),1.2,.75),
  chaine:()=>{const o=[];for(let i=0;i<7;i++)o.push([metal(u(2600,4200),.09,5),u(.25,.5),i*.021+u(0,.006)]);o.push([bp(son(.2,t=>bl()*Math.exp(-Math.pow((t-.06)*20,2))),3200,1.4),.6]);return fin(mix(...o),1.4,.8)},
  accroche:()=>fin(mix([metal(u(1200,1500),.7),.7],[claque(3000,1.2,.04),1.4],[grave(300,140,50,.1),.8])),
  prise:()=>fin(mix([metal(u(1700,2000),.5,6),.5],[claque(2400,1.4,.03),.8]),1.2,.7),
  // grands moments
  explosion:()=>fin(mix([grave(95,24,7,1.5),2.6],[pb(son(1.6,t=>bl()*Math.exp(-t*3.4)*Math.min(1,t*300)),t=>3800*Math.exp(-t*5)+190),6],[gravier(1.2,120,700),.7,.05],[claque(1500,.7,.09),2]),2.6),
  seisme:()=>fin(mix([grave(70,20,4,1.9),3],[pb(son(1.8,t=>bl()*Math.exp(-t*2.6)*(.7+.3*Math.sin(t*46))),t=>1300*Math.exp(-t*3)+110),7],[gravier(1.6,220,480),1]),2.6),
  ejection:()=>fin(mix([grave(210,26,3.2,1.7),2.2],[bp(son(1.5,t=>bl()*Math.exp(-t*2.8)*Math.min(1,t*60)),t=>5200*Math.exp(-t*2.4)+240,.8),4],[claque(900,.7,.13),2.4],[metal(210,1.6),.25]),2.3),
  charge:()=>fin(mix([son(.75,t=>Math.sin(TAU*(110+520*t*t)*t)*Math.pow(t/.75,1.4)*(1+.4*Math.sin(TAU*24*t))),.7],[bp(son(.75,t=>bl()*Math.pow(t/.75,2)),t=>500+6200*t*t,2),2],[grave(60,40,2,.75),1]),1.6),
  accord:()=>fin(mix(...[82.4,123.5,164.8,207.7,246.9].map((f,i)=>[son(1.1,t=>{let s=0;for(let k=1;k<9;k++)s+=Math.sin(TAU*f*k*t*(1+.0006*k))/k*Math.exp(-t*k*.5);return Math.tanh(s*3.2)*Math.exp(-t*2.6)*Math.min(1,t*600)}),.42,i*.006]),[claque(2400,.8,.05),1.2],[grave(110,55,10,.4),1.2]),1.9,.86),
  fruit:()=>fin(mix([pb(son(.32,t=>bl()*Math.exp(-t*20)),t=>1700*Math.exp(-t*14)+260),4],[bp(son(.26,t=>bl()*Math.exp(-Math.pow((t-.05)*19,2))),t=>520+900*Math.sin(t*46)**2,3),2.4],[grave(180,70,30,.18),1.1]),1.9,.8),
  // éléments des jutsus
  eau:()=>fin(mix([bp(son(1.0,t=>bl()*Math.min(1,t*8)*Math.exp(-t*3)),t=>420+1500*Math.exp(-t*3.4)+320*Math.sin(t*31),1.0),2.2],[pb(son(1.0,t=>bl()*Math.min(1,t*5)*Math.exp(-t*2.8)),360),3.4],[gravier(.9,90,760),.34,.05]),1.5,.9),
  feu:()=>fin(mix([pb(son(1.15,t=>bl()*Math.min(1,t*7)*Math.exp(-t*2.1)*(.72+.28*Math.sin(TAU*(17+5*Math.sin(t*9))*t))),t=>900+1500*Math.exp(-t*3)),5],[bp(son(1.1,t=>bl()*Math.min(1,t*4)*Math.exp(-t*2.6)),2700,.7),.7],[grave(95,38,4,1.0),1.4],[gravier(1.0,46,1500),.3,.08]),2.0,.95),
  foudre:()=>fin(mix([son(.5,t=>bl()*Math.exp(-t*7)*(Math.sin(TAU*58*t)*Math.sin(TAU*23*t+1)>.05?1:.16)),1.7],[claque(4200,.7,.10),2.4],[bp(son(.45,t=>bl()*Math.exp(-t*8)),5200,1.6),1.6],[grave(130,40,14,.5),1.3]),2.1,.92),
  neant:()=>{let p=0,q=0;return fin(mix([son(1.5,t=>{p+=(46+70*Math.exp(-t*2.2))/SR;q+=(47.5+74*Math.exp(-t*2.1))/SR;return(Math.sin(TAU*p)+.7*Math.sin(TAU*q))*Math.min(1,t*5)*Math.exp(-t*1.7)}),1.6],[bp(son(1.4,t=>bl()*Math.pow(Math.min(1,t/.9),2)*Math.exp(-Math.max(0,t-.9)*9)),t=>240+1900*Math.pow(Math.min(1,t),2),2.2),1.2]),1.6,.92)},
  sacre:()=>fin(mix(...[523.25,783.99,1046.5,1318.5,1567.98,2093].map((f,i)=>[son(1.6,t=>Math.sin(TAU*f*t+.4*Math.sin(TAU*5.2*t))*Math.min(1,t*(26-i*3))*Math.exp(-t*(2.0+i*.45))),.5/(1+i*.35),i*.035]),[bp(son(1.0,t=>bl()*Math.min(1,t*5)*Math.exp(-t*3.6)),7200,2),.35]),1.1,.72),
  ronce:()=>fin(mix([gravier(.6,70,620),1.5],[claque(900,.8,.16),1.6],[grave(120,46,16,.4),1.3],[bp(son(.4,t=>bl()*Math.exp(-Math.pow((t-.06)*13,2))),t=>1200+2600*t,1.6),1.4]),2.0,.9),
  tonnerre:()=>fin(mix([pb(son(1.9,t=>bl()*(Math.exp(-t*2.4)+.8*Math.exp(-Math.pow((t-.22)*9,2)))),t=>5200*Math.exp(-t*6)+260),6],[claque(3400,.6,.08),3],[grave(80,28,5,1.6),2]),2.5),
  plouf:()=>fin(mix([pb(son(1.1,t=>bl()*Math.exp(-t*4.6)*Math.min(1,t*40)),t=>2600*Math.exp(-t*3)+420),4],[gravier(1,90,900),.6,.08],[grave(120,45,12,.4),1.2]),1.7),
  // le décor : bouquet au loin, métro qui passe
  artifice:()=>fin(mix([pb(son(1.5,t=>bl()*(Math.exp(-t*7)+.35*Math.exp(-Math.pow((t-.16)*7,2)))),t=>1500*Math.exp(-t*5)+170),5],[grave(76,30,7,.9),1.6],[gravier(1.4,120,2600),.10,.28]),1.6,.8),
  metro:()=>fin(mix([pb(son(3.9,t=>{const e=Math.exp(-Math.pow((t-1.9)/.95,2));return bl()*e*(.65+.35*Math.sin(TAU*7.5*t))}),t=>300+1500*Math.exp(-Math.pow((t-1.9)/.7,2))),5],[bp(son(3.9,t=>bl()*Math.exp(-Math.pow((t-1.9)/.6,2))*.5),t=>2600-420*t,3),1.1],[son(3.9,t=>Math.sin(TAU*(58-3*t)*t)*Math.exp(-Math.pow((t-1.9)/1.0,2))),.9]),1.5,.8),
  casse:()=>fin(mix([claque(700,1,.12),2],[gravier(.45,70,1500),.9],[grave(140,60,26,.25),1.2]),1.8)};
const N={poing:4,poingFort:3,lame:4,lameForte:3,masse:3,pique:3,fleche:2,vent:4,ventFort:3,ventLame:4,pasBois:6,pasPierre:6,pasNeige:6,boule:3,atterrit:2,chaine:2,artifice:3};
let ac=null,sortie=null,echo=null;const B={},V={};
export async function preparer(a,s){ac=a;sortie=s;
  const cv=ac.createConvolver(),n=ac.sampleRate*1.3|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)*(i<400?i/400:1)}cv.buffer=ir;echo=ac.createGain();echo.gain.value=.16;echo.connect(cv).connect(sortie);
  for(const k in VOIX){const b=Uint8Array.from(atob(VOIX[k]),c=>c.charCodeAt(0)),i=new Int16Array(b.buffer),f=new Float32Array(i.length);for(let j=0;j<i.length;j++)f[j]=i[j]/32768;const q=ac.createBuffer(1,f.length,SRV);q.copyToChannel(f,0);V[k]=q}
  for(const k in F){B[k]=[];for(let i=0;i<(N[k]||1);i++){const d=F[k](),q=ac.createBuffer(1,d.length,SR);q.copyToChannel(d,0);B[k].push(q)}await new Promise(r=>setTimeout(r,0))}}
export const FABRIQUE=F;
function emettre(b,v,pan,vit,salle,quand=0){if(!b||!ac)return;const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+quand;s.buffer=b;s.playbackRate.value=vit;g.gain.value=v;let q=s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.75,Math.min(.75,pan));q=q.connect(p)}q.connect(sortie);if(salle&&echo)q.connect(echo);s.start(t)}
// x : position dans l'arène (pixels) pour la stéréo
export function jouer(n,{v=1,x=640,vit=1,salle=true,quand=0}={}){const L=B[n];if(!L?.length)return;emettre(L[Math.random()*L.length|0],v,(x-640)/760,vit*(.94+Math.random()*.12),salle,quand)}
// voix : hauteur propre à chaque combattant
const HAUT={klaus:.86,nyra:1.38,rok:.9,aldric:1.04,morgane:1.3,nox:1.24,seraphine:1.46},vu={};
export function voix(cle,type,{x=640,v=.8,quand=0}={}){const L=type==='mort'?['mort1','mort2','mort3','mort4','mort5']:type==='mal'?['mal1','mal2','mal3','mal4','mal5','mal6']:['mal2','mal4','mal6'],t=performance.now();if(type!=='mort'&&t-(vu[cle]||0)<(type==='mal'?260:420))return;vu[cle]=t;const h=(HAUT[cle]||1)*(type==='effort'?1.1:1)*(.96+Math.random()*.08);emettre(V[L[Math.random()*L.length|0]],v,(x-640)/760,h,true,quand)}
