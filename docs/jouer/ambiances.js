// Le fond sonore de chaque arène : vent, vagues, pluie, feu, fête au loin. Une boucle sans raccord par lieu, fabriquée au chargement.
const SR=22050,TAU=Math.PI*2,D=14;let g0=4211;const al=()=>(g0=(g0*16807)%2147483647)/2147483647,bl=()=>al()*2-1,u=(a,b)=>a+al()*(b-a);
const N=SR*D|0,vide=()=>new Float32Array(N);
// bruit filtré en bande, dont la hauteur et la force varient lentement ; f et v dépendent du temps (en secondes)
const souffle=(f,q,v)=>{const o=vide();let x1=0,x2=0,y1=0,y2=0,a=0,c=0,b=1;for(let i=0;i<N;i++){const t=i/SR;if(i%32===0){const w=TAU*f(t)/SR,s=Math.sin(w)/(2*q);a=s;c=2*Math.cos(w);b=1/(1+s)}const x=bl(),y=(a*x-a*x2+c*y1-(1-a)*y2)*b;x2=x1;x1=x;y2=y1;y1=y;o[i]=y*v(t)}return o};
const onde=(p,h=0)=>t=>.5+.5*Math.sin(TAU*t*p/D+h); // p : nombre entier de tours par boucle, pour un raccord parfait
const somme=(...L)=>{const o=vide();for(const [d,v] of L)for(let i=0;i<N;i++)o[i]+=d[i]*v;return o};
const evts=(n,f)=>{const o=vide();for(let i=0;i<n;i++)f(o,(i+al())/n*N|0,i);return o};
const pose=(o,s,l,f)=>{for(let i=0;i<l*SR;i++)o[(s+i)%N]+=f(i/SR)};
const crepite=(n,F)=>evts(n,(o,s)=>{const f=u(F*.5,F*1.7),v=Math.pow(al(),3),k=u(260,900);pose(o,s,.02,t=>Math.sin(TAU*f*t)*Math.exp(-t*k)*v+bl()*.4*Math.exp(-t*k*1.6)*v)});
const grillon=(f,n)=>evts(n,(o,s)=>{const v=u(.4,1);for(let k=0;k<4;k++)pose(o,s+k*.045*SR|0,.03,t=>Math.sin(TAU*f*t)*Math.sin(Math.PI*t/.03)*v)});
const mouette=n=>evts(n,(o,s)=>{const v=u(.35,1),h=u(.85,1.2),r=2+al()*3|0;let p=0;for(let k=0;k<r;k++){const d=s+k*(.24+.05*k)*SR|0;p=0;pose(o,d,.22,t=>{const q=t/.22;p+=(1050+900*Math.sin(Math.PI*Math.min(1,q*1.35)))*h/SR;return (Math.sin(TAU*p)+.45*Math.sin(TAU*2*p)+.2*Math.sin(TAU*3*p))*Math.sin(Math.PI*q)*v*(1-k*.12)})}});
const foule=v=>somme([souffle(onde(3),1.1,t=>0),0],[souffle(t=>420+120*onde(5)(t),1.4,t=>.5+.5*onde(4,1)(t)*onde(7,2)(t)),v],[souffle(t=>900+260*onde(6,1)(t),2.2,t=>onde(5,3)(t)*onde(9)(t)),v*.5]);
const clapot=v=>evts(34,(o,s)=>{const f=u(380,820),w=u(.3,1)*v;pose(o,s,.11,t=>Math.sin(TAU*(f+900*t)*t)*Math.exp(-t*34)*w)});
const LIEUX={
  japon:()=>somme([foule(1),.5],[grillon(4300,17),.05],[grillon(3900,13),.04],[clapot(1),.10],[evts(8,(o,s,i)=>{const v=i%4===0?1:.55;let p=0;pose(o,(i<4?i*.42:7+(i-4)*.42)*SR|0,.7,t=>{p+=(62+70*Math.exp(-t*40))/SR;return Math.sin(TAU*p)*Math.exp(-t*7)*v})}),.30]),
  australie:()=>somme([souffle(t=>420+900*Math.pow(onde(2)(t),2),.7,t=>.25+Math.pow(onde(2,-.5)(t),2.4)),1.0],[souffle(t=>2600,.8,t=>Math.pow(onde(2,-1)(t),5)),.35],[mouette(5),.085],[clapot(1),.10]),
  france:()=>somme([souffle(t=>150+40*onde(3)(t),.9,t=>.8+.2*onde(5)(t)),1.0],[souffle(t=>520+180*onde(2)(t),1,t=>.4+.6*onde(3,1)(t)),.30],[clapot(1),.14],[grillon(4700,9),.03]),
  usa:()=>somme([souffle(t=>5200,.5,t=>.85+.15*onde(3)(t)),.42],[souffle(t=>95+20*onde(2)(t),1.2,t=>.8+.2*onde(7)(t)),1.5],[crepite(900,3400),.22]),
  citadelle:()=>somme([souffle(t=>300+260*onde(2)(t)*onde(3,1)(t),2.0,t=>.35+.65*onde(3,2)(t)),1.0],[crepite(150,1500),.55],[souffle(t=>260,.6,t=>.5+.3*onde(11)(t)*onde(17)(t)),.45]),
  neige:()=>somme([souffle(t=>520+420*onde(2)(t)*onde(3,1)(t),4.5,t=>.25+.75*onde(2,1)(t)*onde(5)(t)),1.0],[souffle(t=>260+110*onde(3)(t),1.1,t=>.5+.5*onde(2,2)(t)),1.1],[souffle(t=>3800,.8,t=>.3+.7*onde(3)(t)),.10])};
const cache={};
export function fabriquer(n){if(cache[n]||!LIEUX[n])return cache[n];const d=LIEUX[n]();let s=0;for(let i=0;i<N;i++)s+=d[i]*d[i];const k=.085/Math.sqrt(s/N);for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]*k*1.1);return cache[n]=d}
export {SR as FREQ};
