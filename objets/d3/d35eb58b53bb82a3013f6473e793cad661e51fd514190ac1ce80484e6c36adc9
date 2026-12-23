// Musiques originales, calculées par le jeu (aucun fichier son). Une par arène, plus le menu et la victoire.
export const SR=32000;
const hz=n=>440*Math.pow(2,(n-69)/12), TAU=6.283185307;
let g0=1234567;const bl=()=>{g0=(g0*16807)%2147483647;return g0/1073741823.5-1};
const pause=()=>new Promise(r=>setTimeout(r,0));

// ---------- Instruments : chacun renvoie un petit son prêt à être posé sur la piste ----------
const son=(t,f)=>{const n=Math.max(1,Math.floor(t*SR)),d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=f(i/SR,i);return d};
const scie=(p,dt)=>{p-=Math.floor(p);let v=2*p-1;if(p<dt){const t=p/dt;v-=t+t-t*t-1}else if(p>1-dt){const t=(p-1)/dt;v-=t*t+t+t+1}return v}; // dent de scie sans grésillement
const passeBas=(d,c)=>{const f=typeof c==='function'?c:()=>c;let a=0,b=0;for(let i=0;i<d.length;i++){const k=1-Math.exp(-TAU*f(i/SR)/SR);a+=k*(d[i]-a);b+=k*(a-b);d[i]=b}return d};
const passeHaut=(d,c)=>{const k=1-Math.exp(-TAU*c/SR);let a=0;for(let i=0;i<d.length;i++){a+=k*(d[i]-a);d[i]-=a}return d};
const formant=(d,f,q)=>{const w=TAU*f/SR,a=Math.sin(w)/(2*q),c=Math.cos(w);let x1=0,x2=0,y1=0,y2=0;return d.map(x=>{const y=(a*x-a*x2+2*c*y1-(1-a)*y2)/(1+a);x2=x1;x1=x;y2=y1;y1=y;return y})};
const env=(t,l,a,r)=>Math.min(1,t/a)*Math.min(1,Math.max(0,(l-t)/r));
// corde pincée (Karplus-Strong) : koto, shamisen, guitare
function corde(n,l,{brille=.5,tient=.996,frappe=0}={}){const h=.5-.42*brille,M=SR/hz(n)-h,D=Math.floor(M),fr=M-D,K=D+2,N=Math.floor(l*SR),y=new Float32Array(N+K);let q=0,m=0;for(let i=0;i<K;i++){q+=(bl()-q)*(.25+.75*brille);y[i]=q;m+=q}for(let i=0;i<K;i++)y[i]-=m/K;
  let p=0;for(let i=K;i<N+K;i++){const r=y[i-D]*(1-fr)+y[i-D-1]*fr;y[i]=((1-h)*r+h*p)*tient;p=r}
  return y.subarray(K).map((v,i)=>{const t=i/SR;return(v*1.5+(t<.012?bl()*frappe*(1-t/.012):0))*Math.min(1,(l-t)/.04)})}
const I={
  kick:()=>{let p=0;return son(.3,t=>{p+=(46+130*Math.exp(-t*38))/SR;return Math.tanh(Math.sin(p*TAU)*1.7*Math.exp(-t*11))+(t<.004?bl()*.4:0)})},
  taiko:(n=36)=>{let p=0;return son(.75,t=>{p+=hz(n)*(1+.7*Math.exp(-t*22))/SR;return Math.tanh((Math.sin(p*TAU)+.4*Math.sin(p*TAU*1.59)*Math.exp(-t*9))*1.6*Math.exp(-t*5.2))+bl()*.35*Math.exp(-t*70)})},
  shime:()=>formant(son(.14,t=>(bl()*.7+Math.sin(TAU*520*t))*Math.exp(-t*34)),620,2).map(v=>v*2.4),
  bois:(f=2100)=>son(.09,t=>(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*1.47*t))*Math.exp(-t*62)),
  caisse:()=>{const n=passeHaut(son(.26,t=>bl()*Math.exp(-t*17)),1100);return n.map((v,i)=>{const t=i/SR;return Math.tanh(v*1.5+Math.sin(TAU*(185*t+6*(1-Math.exp(-t*50))))*.75*Math.exp(-t*24))})},
  clap:()=>passeHaut(son(.2,t=>bl()*(Math.exp(-t*24)+(t<.03?.8*Math.abs(Math.sin(t*330)):0))*.7),900),
  char:()=>passeHaut(son(.05,t=>bl()*Math.exp(-t*85)),7000),
  charO:()=>passeHaut(son(.22,t=>bl()*Math.exp(-t*15)),6500),
  tamb:()=>passeHaut(son(.12,t=>bl()*(Math.exp(-t*40)+.35*Math.exp(-t*16)*Math.abs(Math.sin(t*900)))),4800),
  crash:()=>passeHaut(son(1.7,t=>bl()*Math.exp(-t*2.6)),3800),
  tom:n=>{let p=0;return son(.32,t=>{p+=(hz(n)*(1+.9*Math.exp(-t*26)))/SR;return Math.tanh(Math.sin(p*TAU)*1.5*Math.exp(-t*9.5))})},
  montee:l=>passeHaut(son(l,t=>bl()*Math.pow(t/l,2.4)*.6),2200),
  basse:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>(scie(f*t,f/SR)*.6+Math.sin(TAU*f*t)*.75)*env(t,l,.004,.03)),t=>350+1500*Math.exp(-t*14))},
  sub:(n,l,n2=n)=>{let p=0;return son(l,t=>{const f=hz(n)+(hz(n2)-hz(n))*Math.min(1,Math.max(0,(t-l*.55)/(l*.2)));p+=f*(1+1.2*Math.exp(-t*55))/SR;return Math.tanh(Math.sin(p*TAU)*2.1)*.8*env(t,l,.003,.05)*Math.exp(-t*.9)})},
  slap:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>{const p=f*t;return(scie(p,f/SR)-scie(p+.5,f/SR)*.6)*env(t,l,.002,.03)*Math.exp(-t*4)+bl()*.3*Math.exp(-t*160)}),t=>420+4200*Math.exp(-t*24))},
  guitare:(n,l,etouffe)=>{const F=[n,n+7,n+12].map(hz);const d=son(l,t=>{let v=0;for(const f of F)v+=scie(f*t*1.002,f/SR)+scie(f*t*.997+.3,f/SR);return Math.tanh(v*.95)*env(t,l,.003,.03)*(etouffe?Math.exp(-t*19):1)});return passeHaut(passeBas(d,etouffe?1700:3300),90)},
  koto:(n,l)=>corde(n,l,{brille:.55,tient:.9965,frappe:.25}),
  shami:(n,l)=>passeHaut(corde(n,l,{brille:.95,tient:.985,frappe:.9}),220).map(v=>Math.tanh(v*1.8)),
  seche:(n,l)=>corde(n,l,{brille:.8,tient:.992,frappe:.15}),
  flute:(n,l)=>{const f=hz(n);let p=0;return son(l,t=>{const v=1+.011*Math.sin(TAU*5.1*t)*Math.min(1,Math.max(0,t-.2)*4)-.05*Math.exp(-t*26);p+=f*v/SR;return(Math.sin(p*TAU)+.28*Math.sin(p*TAU*2)+.1*Math.sin(p*TAU*3)+bl()*(.09+.5*Math.exp(-t*30)))*env(t,l,.045,.09)*.8})},
  didge:(n,l)=>{const f=hz(n),d=son(l,t=>{const p=f*t;return(scie(p,f/SR)+.6*Math.sin(TAU*p))*env(t,l,.03,.05)*(.75+.25*Math.sin(TAU*f/2*t))});const w=t=>380+520*Math.pow(.5+.5*Math.sin(TAU*t*2.6-1),2);let a=0,b=0;return d.map((x,i)=>{const k=2*Math.sin(Math.PI*w(i/SR)/SR);a+=k*b;const h=x-a-.35*b;b+=k*h;return Math.tanh((b*1.4+x*.35)*1.1)})},
  marimba:(n,l)=>{const f=hz(n);return son(Math.min(l,.7),t=>(Math.sin(TAU*f*t)*Math.exp(-t*7)+.35*Math.sin(TAU*f*3.9*t)*Math.exp(-t*28)+.12*Math.sin(TAU*f*9.2*t)*Math.exp(-t*60)))},
  accord:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>{let v=0;for(const [d,q] of [[1,0],[1.0062,.3],[.9945,.6]]){const p=f*d*t+q;v+=scie(p,f/SR)-scie(p+.32,f/SR)}return v*.3*env(t,l,.028,.05)*(.9+.1*Math.sin(TAU*6*t))}),3600)},
  cordes:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>(scie(f*t,f/SR)+scie(f*1.006*t+.4,f/SR)+scie(f*.994*t+.7,f/SR))*.33*env(t,l,.09,.16)),2300)},
  filtre:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>(scie(f*t,f/SR)+scie(f*1.008*t+.4,f/SR)+scie(f*.993*t+.7,f/SR))*.4*env(t,l,.004,.05)),t=>500+3600*Math.exp(-t*9))},
  cuivre:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>(scie(f*t,f/SR)+scie(f*1.004*t+.2,f/SR))*.5*env(t,l,.022,.07)),t=>700+3400*Math.min(1,t/.06)*(.55+.45*Math.exp(-t*3)))},
  chant:(n,l)=>{const f=hz(n);let p=0,q=0;return passeBas(son(l,t=>{const v=1+.006*Math.sin(TAU*5.6*t)*Math.min(1,Math.max(0,t-.14)*6);p+=f*v/SR;q+=f*1.005*v/SR;return(scie(p,f/SR)*.55+(scie(q,f/SR)-scie(q+.5,f/SR))*.28)*env(t,l,.007,.045)*(.75+.25*Math.exp(-t*5))}),4600)},
  solo:(n,l)=>{const f=hz(n);let p=0;return passeBas(son(l,t=>{const v=1+.009*Math.sin(TAU*5.8*t)*Math.min(1,Math.max(0,t-.16)*5)-.03*Math.exp(-t*30);p+=f*v/SR;return Math.tanh((scie(p,f/SR)+.5*scie(p*1.003+.3,f/SR))*2.4)*.7*env(t,l,.006,.05)}),3400)},
  orgue:(n,l)=>{const f=hz(n);return son(l,t=>{const p=TAU*f*t+.25*Math.sin(TAU*6.4*t);return(Math.sin(p)+.7*Math.sin(p*2)+.45*Math.sin(p*3)+.25*Math.sin(p*4))*.4*env(t,l,.006,.03)})},
  perle:(n,l)=>{const f=hz(n);return passeBas(son(l,t=>(scie(f*t,f/SR)-scie(f*t+.36,f/SR))*.5*Math.exp(-t*11)*env(t,l,.002,.02)),t=>600+4200*Math.exp(-t*17))},
  cloche:(n,l)=>{const f=hz(n);return son(l,t=>(Math.sin(TAU*f*t+1.6*Math.exp(-t*7)*Math.sin(TAU*f*3.5*t))*Math.exp(-t*3.8))*env(t,l,.002,.05))}};

class Piste{
  constructor(bpm,mesures,{queue=2.4,salle=.8,swing=0}={}){this.p=60/bpm/4;this.sw=swing;this.salle=salle;this.n=Math.round(mesures*16*this.p*SR);const N=this.n+queue*SR|0;this.L=new Float32Array(N);this.R=new Float32Array(N);this.E=new Float32Array(N);this.S=new Float32Array(N);this.P=[];this.c=new Map()}
  // echo : répétitions ; salle : réverbération
  joue(nom,pas,vol,args=[],pan=0,echo=0,salle=.12){const k=nom+args.join();let d=this.c.get(k);if(!d)this.c.set(k,d=I[nom](...args));const q=pas+(Math.floor(pas)%2?this.sw:0),s=Math.round(q*this.p*SR),a=vol*Math.cos((pan+1)*Math.PI/4)*1.414,b=vol*Math.sin((pan+1)*Math.PI/4)*1.414,e=vol*echo,v=vol*salle,{L,R,E,S}=this;for(let i=0,j=s;i<d.length&&j<L.length;i++,j++){const x=d[i];L[j]+=x*a;R[j]+=x*b;if(e)E[j]+=x*e;S[j]+=x*v}}
  l(pas){return Math.round(pas*this.p*1000)/1000}
  pompe(pas){this.P.push(pas)} // creux de volume sur la grosse caisse
  async finir(boucle,gain){const {L,R,E,S,n}=this,d=Math.round(this.p*3*SR);
    for(let i=d;i<E.length;i++)E[i]+=E[i-d]*.38;for(let i=d;i<E.length;i++){L[i]+=E[i-d]*.55;if(i>=d*2)R[i]+=E[i-d*2]*.62;S[i]+=E[i]*.15}
    await pause();
    for(const [o,D] of [[L,[1123,1289,1427,1583]],[R,[1151,1321,1459,1613]]]){const W=new Float32Array(S.length);for(const q of D){const b=new Float32Array(q);let i=0,z=0;for(let k=0;k<S.length;k++){const y=b[i];z+=(y-z)*.55;b[i]=S[k]+z*.83;if(++i===q)i=0;W[k]+=y}}
      for(const q of [347,113]){const b=new Float32Array(q);let i=0;for(let k=0;k<W.length;k++){const y=b[i],x=W[k]*.3+0,v=x+y*.5;b[i]=v;W[k]=(y-v*.5)/.3;if(++i===q)i=0}}for(let k=0;k<W.length;k++)o[k]+=W[k]*this.salle*.3;await pause()}
    if(this.P.length)for(const t of this.P){const s=Math.round(t*this.p*SR),m=Math.round(this.p*3.6*SR);for(let i=0;i<m&&s+i<L.length;i++){const q=.42+.58*Math.min(1,Math.pow(i/m,.8));L[s+i]*=q;R[s+i]*=q}}
    this.K?.forEach(([k,t,v,a,p])=>this.joue(k,t,v,a,p,0,.03));
    let N=L.length;if(boucle){for(let i=n;i<N;i++){L[i-n]+=L[i];R[i-n]+=R[i]}N=n} // la fin résonne sur le début : boucle sans coupure
    let e=0;for(let i=0;i<N;i++)e+=L[i]*L[i]+R[i]*R[i];const G=gain*.24/Math.sqrt(e/N/2);let m=0;for(let i=0;i<N;i++){L[i]=Math.tanh(L[i]*G);R[i]=Math.tanh(R[i]*G);m=Math.max(m,Math.abs(L[i]),Math.abs(R[i]))}
    const k=.9/m;for(let i=0;i<N;i++){L[i]*=k;R[i]*=k}return[L.slice(0,N),R.slice(0,N)]}
  apres(k,t,v,a=[],p=0){(this.K||(this.K=[])).push([k,t,v,a,p])} // posé après le creux, pour garder tout son poids
}
// mélodie écrite [note, durée en croches] ; 0 = silence
const melodie=(P,t0,M,ins,vol,pan,echo,dec=0,salle=.25,tenue=.95)=>{let t=t0;for(const [n,l] of M){if(n)P.joue(ins,t,vol,[n+dec,P.l(l*2*tenue)],pan,echo,salle);t+=l*2}};
const rythme=(P,t,s,ins,vol,args=[],pan=0,salle=.08)=>{for(let i=0;i<s.length;i++){const c=s[i];if(c!=='.')P.joue(ins,t+i,vol*(c==='x'?1:c==='o'?.6:.35),args,pan,0,salle)}};

// ---------- Japon : koto, shamisen et taiko sur un rythme trap (gamme miyako-bushi en ré) ----------
async function sakura(){
  const P=new Piste(146,32,{salle:1});const B=[38,38,34,33,38,38,36,33],Ac=[[62,69,74],[62,69,74],[58,65,70],[57,62,69],[62,69,74],[62,69,74],[60,67,72],[57,62,69]];
  const A1=[[74,2],[75,1],[74,1],[69,2],[67,1],[69,1],[70,3],[69,1],[67,2],[62,2],[74,2],[75,1],[79,1],[81,3],[79,1],[75,2],[74,1],[75,1],[74,4],[69,1],[70,1],[74,2],[75,2],[74,1],[70,1],[69,2],[67,2],[69,4],[62,2],[63,2],[67,1],[69,1],[70,1],[74,1],[75,2],[74,2],[69,8]];
  const B1=[[81,6],[79,1],[81,1],[82,4],[81,2],[79,2],[75,6],[74,2],[79,4],[75,4],[81,6],[82,1],[81,1],[86,4],[82,4],[81,3],[79,1],[75,2],[79,2],[74,8]];
  for(let s=0;s<4;s++){const doux=s===0,fort=s===1||s===3;for(let b=0;b<8;b++){const t=(s*8+b)*16,r=B[b],a=Ac[b],fin=b===7;
      rythme(P,t,fin?'x..x..x.x.x.xxxx':b%2?'x.....x...x.....':'x.....x..x......','taiko',.5,[33],0,.3);rythme(P,t,b%2?'..o...o.o.o...o.':'..o...o...oo..o.','taiko',.24,[43],.35,.3);rythme(P,t,fin?'x.xxx.xxx.xxxxxx':'..x...x...x..xx.','shime',.2,[],-.35,.2);
      if(!doux){rythme(P,t,b%2?'x..x......x.....':'x.........x..x..','kick',.55);rythme(P,t,'........x.......','clap',.42);rythme(P,t,'........x.......','caisse',.3);rythme(P,t,b%4===3?'x.x.x.xxx.x.xxxx':'x.x.x.x.x.xxx.x.','char',.2,[],.25);P.joue('sub',t,.52,[r,P.l(9)]);P.joue('sub',t+10,.46,[r,P.l(5.5),b%2?r+3:r]);if(b===0)P.joue('crash',t,.22)}
      else{P.joue('sub',t,.38,[r,P.l(14)]);if(b===7)P.joue('montee',t,.16,[P.l(16)])}
      a.forEach((n,i)=>P.joue('cordes',t,.06,[n,P.l(16.5)],(i-1)*.6,0,.4));
      if(s!==3)[0,1,2,1,0,2,1,2].forEach((k,i)=>P.joue('koto',t+i*2,doux?.2:.13,[a[k]+(i%4===3?12:0),P.l(7)],i%2?.5:-.5,.25,.3));
      if(fort)rythme(P,t,'x..x..x.x..x..x.','shami',.12,[a[0]+12,P.l(2)],-.5,.15);if(b%3===2)await pause()}}
  melodie(P,0,A1,'koto',.36,.1,.35,0,.4,1.6);melodie(P,128,A1,'shami',.26,-.1,.3,0,.25,1.2);melodie(P,128,A1,'flute',.12,.25,.3,12,.5);
  melodie(P,256,B1,'flute',.3,0,.35,0,.6);melodie(P,256,B1,'koto',.12,.3,.2,12,.3,1.5);melodie(P,384,A1,'chant',.15,0,.35,0,.35);melodie(P,384,A1,'shami',.24,-.25,.2,0,.2,1.2);melodie(P,384,A1,'flute',.12,.3,.2,12,.5);
  return P.finir(true,1.05)}

// ---------- Australie : didgeridoo, claves, marimba et guitare sèche, tribal house ----------
async function outback(){
  const P=new Piste(126,32,{salle:.8});const C=[[45,[64,69,72]],[45,[64,69,72]],[41,[65,69,72]],[43,[62,67,71]],[45,[64,69,72]],[45,[64,69,72]],[41,[65,69,72]],[40,[64,68,71]]];
  const m=[[69,1],[72,1],[76,2],[74,1],[72,1],[69,2],[67,1],[69,1],[72,2],[69,4],[69,1],[72,1],[77,2],[76,1],[72,1],[69,2],[71,2],[74,2],[79,2],[74,2],[76,1],[74,1],[76,2],[81,1],[79,1],[76,2],[74,1],[72,1],[69,2],[72,4],[77,2],[76,1],[72,1],[69,2],[72,2],[71,2],[68,2],[76,4]];
  const m2=[[81,4],[79,2],[76,2],[79,3],[76,1],[74,2],[72,2],[77,4],[76,2],[72,2],[74,4],[71,4],[81,4],[84,2],[81,2],[79,3],[76,1],[79,4],[77,3],[76,1],[74,2],[72,2],[76,8]];
  for(let s=0;s<4;s++)for(let b=0;b<8;b++){const t=(s*8+b)*16,[r,a]=C[b],pl=s>0,fin=b===7;
      P.joue('didge',t,.36,[r-12>=33?r-12:r,P.l(11)],0,0,.15);P.joue('didge',t+12,.3,[r-12>=33?r-12:r,P.l(3.4)],0,0,.15);
      rythme(P,t,'x..x..x...x.x...','bois',.22,[2100],.4,.25);rythme(P,t,'....x..x....x.x.','bois',.13,[1500],-.4,.25);
      if(pl){for(const k of [0,4,8,12]){P.joue('kick',t+k,.6);P.joue('charO',t+k+2,.13,[],.2)}rythme(P,t,'....x.......x...','clap',.32);rythme(P,t,'x.xxx.x.x.xxx.x.','tamb',.12,[],-.3);if(b===0)P.joue('crash',t,.2)}
      rythme(P,t,fin?'x..xx.x.xx.xxxxx':'x..x..x...x..x..','taiko',pl?.24:.34,[40],-.2,.2);rythme(P,t,'...o..o.o....oo.','tom',.24,[52],.35,.15);
      if(pl)for(const [k,l] of [[0,1.5],[3,1],[6,1.5],[8,1],[11,1],[14,1.5]])P.joue('basse',t+k,.32,[r+(k===14?12:0),P.l(l)]);
      for(let k=0;k<16;k++)if(s!==2||k%2===0)P.joue('marimba',t+k,(k%4===0?.2:.13),[a[[0,1,2,1,0,2,1,2][(k+b)%8]]+(k%8===5?12:0),P.l(3)],k%2?.45:-.45,.12,.25);
      for(const k of [2,6,10,14])a.forEach((n,i)=>P.joue('seche',t+k+i*.12,.09,[n,P.l(2.2)],-.35+i*.1,0,.15));
      if(s===2)a.forEach((n,i)=>P.joue('cordes',t,.08,[n,P.l(16.5)],(i-1)*.6,0,.4));if(fin&&s<3)P.joue('montee',t,.15,[P.l(16)]);if(b%3===2)await pause()}
  melodie(P,128,m,'seche',.34,.1,.35,0,.3,1.7);melodie(P,128,m,'flute',.1,-.2,.2,12,.4);melodie(P,256,m2,'flute',.28,0,.35,0,.5);melodie(P,384,m,'cuivre',.18,0,.25,0,.25);melodie(P,384,m,'seche',.24,.3,.2,12,.25,1.5);
  return P.finir(true,1.05)}

// ---------- France : accordéon musette sur house filtrée ----------
async function montmartre(){
  const P=new Piste(124,32,{salle:.7});const C=[[45,[60,64,69]],[45,[60,64,69]],[38,[62,65,69]],[38,[62,65,69]],[40,[59,64,68]],[40,[62,64,68]],[45,[60,64,69]],[40,[62,64,68]]];
  const D=[[41,[60,65,69]],[43,[59,62,67]],[45,[60,64,69]],[45,[60,64,69]],[38,[62,65,69]],[40,[59,64,68]],[45,[60,64,69]],[40,[62,64,68]]];
  const m=[[76,1],[77,1],[76,1],[75,1],[76,2],[81,2],[76,3],[72,1],[69,4],[77,1],[79,1],[77,1],[76,1],[77,2],[81,2],[77,3],[74,1],[69,4],[76,1],[77,1],[76,1],[75,1],[76,2],[80,2],[83,3],[80,1],[76,4],[81,1],[80,1],[81,1],[83,1],[84,2],[81,2],[80,2],[76,2],[71,2],[76,2]];
  const m2=[[84,3],[81,1],[77,4],[83,3],[79,1],[74,4],[81,3],[84,1],[88,4],[86,1],[84,1],[83,1],[81,1],[76,4],[77,2],[81,2],[86,2],[84,2],[83,3],[80,1],[76,4],[81,8],[80,4],[83,4]];
  for(let s=0;s<4;s++)for(let b=0;b<8;b++){const t=(s*8+b)*16,[r,a]=(s===2?D:C)[b],pl=s>0,fin=b===7;
      if(pl)for(const k of [0,4,8,12]){P.apres('kick',t+k,.42);P.pompe(t+k);P.joue('charO',t+k+2,.18,[],.15)}rythme(P,t,'....x.......x...','clap',pl?.36:.2);rythme(P,t,'x.xox.xox.xox.xx','char',.13,[],-.3);if(b===0&&pl)P.joue('crash',t,.2);
      for(const k of [0,8])P.joue('basse',t+k,pl?.26:.42,[k?r+7-(r>42?12:0):r,P.l(3)]);if(pl)for(const [k,o] of [[2,0],[3,12],[6,0],[7,12],[10,0],[11,12],[14,12],[15,7]])P.joue('slap',t+k,.32,[r+o,P.l(1.3)]);
      for(const k of [4,12])a.forEach((n,i)=>P.joue('accord',t+k,.1,[n,P.l(1.8)],(i-1)*.3,0,.12)); // la pompe musette
      if(pl)for(const k of [0,3,6,10,13])a.forEach((n,i)=>P.joue('filtre',t+k,.1,[n+(s===3?12:0),P.l(2.2)],(i-1)*.6,.1,.2));
      if(fin)rythme(P,t,'........x.x.xxxx','caisse',.26);if(fin&&s<3)P.joue('montee',t,.14,[P.l(16)]);if(b%3===2)await pause()}
  melodie(P,0,m,'accord',.36,0,.2,0,.3);melodie(P,128,m,'accord',.34,.1,.2,0,.25);melodie(P,128,m,'cloche',.1,-.3,.2,12,.3);melodie(P,256,m2,'accord',.34,0,.25,0,.35);melodie(P,256,m2,'cordes',.12,0,.1,-12,.3);melodie(P,384,m,'chant',.17,0,.3,0,.3);melodie(P,384,m,'accord',.26,.2,.15,0,.25);melodie(P,384,m,'accord',.12,-.3,0,-12,.2);
  return P.finir(true,1.05)}

// ---------- États-Unis : hip-hop et rock, guitares, orgue et cuivres (blues en mi) ----------
async function brooklyn(){
  const P=new Piste(98,24,{salle:.7,swing:.16});const C=[[40,[64,67,71]],[40,[64,67,74]],[43,[62,67,71]],[45,[61,64,69]],[40,[64,67,71]],[40,[64,67,74]],[48-12,[60,64,67]],[47-12,[63,66,71]]];
  const riff=[[0,2,0],[3,1,3],[4,2,5],[7,1,3],[8,2,0],[11,1,-2],[12,3,0]];
  const m=[[76,2],[79,1],[76,1],[74,1],[71,1],[74,2],[76,3],[71,1],[67,2],[69,1],[70,1],[71,4],[67,1],[69,1],[71,2],[73,2],[76,2],[73,1],[69,1],[67,2],[76,2],[79,1],[81,1],[82,1],[81,1],[79,2],[76,3],[74,1],[76,4],[79,2],[76,1],[72,1],[67,2],[72,2],[71,4],[78,2],[75,2]];
  const br=[[88,3],[86,1],[83,4],[86,3],[83,1],[79,4],[83,3],[86,1],[91,4],[88,2],[85,2],[81,4],[88,3],[91,1],[93,2],[91,2],[88,3],[86,1],[83,4],[84,4],[79,2],[84,2],[83,4],[87,4]];
  for(let s=0;s<3;s++)for(let b=0;b<8;b++){const t=(s*8+b)*16,[r,a]=C[b],fin=b===7;
      rythme(P,t,b%2?'x..x..x...x..x..':'x.....x.x.x.....','kick',.66);rythme(P,t,fin?'....x..o.x.ox.xx':'....x..o....x...','caisse',.55,[],0,.2);rythme(P,t,'....x.......x...','clap',.25);rythme(P,t,b%4===3?'x.x.x.xxx.x.xxxx':'x.x.x.x.x.x.x.xo','char',.2,[],.25);if(b%4===0)P.joue('crash',t,.2,[],-.3);
      P.joue('sub',t,.4,[r-12<28?r:r-12,P.l(5.6)]);P.joue('sub',t+8,.36,[r-12<28?r:r-12,P.l(6.5)]);for(const [k,l,n] of riff){P.joue('slap',t+k,.34,[r+n,P.l(l)]);if(s!==1||b>5)for(const p of [-.7,.7])P.joue('guitare',t+k,.12,[r+n+(r<40?12:0),P.l(l*.95),k===3||k===7],p,0,.1)}
      if(s===1)a.forEach((n,i)=>P.joue('orgue',t,.09,[n,P.l(15.5)],(i-1)*.4,0,.3));for(const k of s===0?[6,14]:[0,6,14])a.forEach((n,i)=>P.joue('cuivre',t+k,.1,[n+12,P.l(k?1.6:2.6)],(i-1)*.4,.1,.3));if(b%3===2)await pause()}
  melodie(P,0,m,'solo',.17,.05,.25,0,.3);melodie(P,128,br,'cuivre',.24,0,.3,-12,.4);melodie(P,128,br,'solo',.08,.3,.3,0,.3);melodie(P,256,m,'solo',.18,-.1,.25,0,.3);melodie(P,256,m,'cuivre',.12,.3,.1,0,.3);melodie(P,256,m,'orgue',.1,-.3,.1,12,.3);
  return P.finir(true,1.1)}

// ---------- Citadelle : taikos et cuivres héroïques ----------
async function epique(){
  const P=new Piste(138,24,{salle:1.1});const C=[[38,[62,65,69]],[34,[58,62,65]],[36,[60,64,67]],[33,[57,61,64]],[38,[62,65,69]],[34,[58,62,65]],[31,[58,62,67]],[33,[57,61,64]]];
  const m=[[74,6],[69,2],[77,4],[76,2],[74,2],[76,6],[72,2],[73,4],[69,4],[74,4],[77,2],[81,2],[82,4],[81,2],[77,2],[79,4],[77,2],[74,2],[73,4],[76,4]];const n=[[81,6],[77,2],[82,4],[81,2],[79,2],[84,6],[79,2],[85,4],[81,4],[86,6],[84,2],[82,4],[81,2],[82,2],[79,4],[82,2],[86,2],[85,8]];
  for(let s=0;s<3;s++)for(let b=0;b<8;b++){const t=(s*8+b)*16,[r,a]=C[b],fin=b===7;rythme(P,t,fin?'x.x.x.xxx.xxxxxx':'x..x..x.x..x..x.','taiko',.55,[31],0,.35);rythme(P,t,'..o..o.o..o..ooo','taiko',.26,[40],.4,.3);rythme(P,t,'x.ooxoxox.ooxoxx','shime',.13,[],-.4,.2);if(s){rythme(P,t,'....x.......x...','caisse',.42,[],0,.3);if(b%4===0)P.joue('crash',t,.24)}
      for(let k=0;k<16;k++){const q=[0,0,1,0,2,0,1,0][k%8];P.joue('filtre',t+k,k%4?.1:.15,[a[q]-12,P.l(1.1)],k%2?.4:-.4,0,.2)}P.joue('basse',t,.4,[r,P.l(15)]);a.forEach((x,i)=>{P.joue('cordes',t,.12,[x,P.l(16.5)],(i-1)*.6,0,.4);P.joue('cordes',t,.07,[x+12,P.l(16.5)],(1-i)*.6,0,.4)});if(b%3===2)await pause()}
  melodie(P,0,m,'cuivre',.26,0,.2,-12,.5);melodie(P,128,m,'cuivre',.28,0,.2,0,.5);melodie(P,128,m,'cuivre',.18,.2,.1,-12,.4);melodie(P,256,n,'cuivre',.28,0,.2,0,.5);melodie(P,256,n,'chant',.12,0,.3,0,.4);melodie(P,256,n,'cuivre',.2,-.2,.1,-12,.4);
  return P.finir(true,1.05)}

// ---------- Shirogane : cloches, koto et cordes glacées sur un rythme vif (ré mineur) ----------
async function neige(){
  const P=new Piste(144,32,{salle:1.15});const C=[[38,[62,65,69]],[34,[58,62,65]],[41,[60,65,69]],[36,[60,64,67]],[38,[62,65,69]],[34,[58,62,65]],[43,[58,62,67]],[33,[61,64,69]]];
  const m=[[81,3],[77,1],[74,2],[77,2],[79,3],[77,1],[74,4],[72,2],[77,2],[81,3],[79,1],[79,4],[76,2],[72,2],[81,3],[82,1],[81,2],[77,2],[86,4],[82,2],[77,2],[79,2],[82,2],[86,2],[84,2],[85,4],[81,4]];
  const n=[[86,6],[84,1],[86,1],[82,4],[77,4],[81,6],[79,1],[81,1],[76,8],[86,4],[89,4],[86,4],[82,2],[86,2],[91,4],[86,2],[82,2],[85,6],[88,2]];
  for(let s=0;s<4;s++){const calme=s===0;for(let b=0;b<8;b++){const t=(s*8+b)*16,[r,a]=C[b],fin=b===7;
      a.forEach((k,i)=>{P.joue('cordes',t,.07,[k+12,P.l(16.5)],(i-1)*.6,0,.5);P.joue('orgue',t,.04,[k,P.l(15)],(1-i)*.4,0,.4)});
      [0,1,2,1,0,2,1,2,0,1,2,1,2,1,0,2].forEach((q,i)=>{if(i%2===0||s>1)P.joue('cloche',t+i,(i%4===0?.12:.07),[a[q]+24,P.l(5)],i%2?.55:-.55,.3,.5)});
      if(calme){P.joue('sub',t,.34,[r,P.l(14)]);rythme(P,t,'x.......x.......','taiko',.34,[33],0,.5);if(fin)P.joue('montee',t,.18,[P.l(16)])}
      else{rythme(P,t,fin?'x..x..x.x.x.xxxx':'x...x...x...x...','kick',.6);rythme(P,t,fin?'....x.....x.x.xx':'....x.......x...','clap',.36);rythme(P,t,'....x.......x...','caisse',.26);rythme(P,t,b%4===3?'x.xxx.x.xxx.xxxx':'x.x.x.x.x.x.x.xx','char',.17,[],.25);rythme(P,t,'..o...o...o...o.','charO',.13,[],-.2);if(b===0)P.joue('crash',t,.24);
        for(const [k,o] of [[0,0],[2,12],[3,0],[6,0],[7,12],[8,0],[10,12],[11,0],[14,12],[15,7]])P.joue('basse',t+k,.30,[r+o,P.l(1.4)]);rythme(P,t,b%2?'x.....x...x...x.':'x.....x...x.....','taiko',.26,[36],-.2,.25)}
      if(b%3===2)await pause()}}
  melodie(P,0,m,'koto',.34,0,.4,0,.5,1.7);melodie(P,128,m,'koto',.3,-.15,.3,0,.35,1.4);melodie(P,128,m,'flute',.2,.15,.35,0,.6);melodie(P,256,n,'cloche',.2,0,.35,0,.6,1.5);melodie(P,256,n,'flute',.24,-.1,.35,0,.6);melodie(P,384,m,'solo',.15,0,.3,0,.35);melodie(P,384,m,'shami',.22,-.25,.2,0,.2,1.2);melodie(P,384,m,'flute',.13,.3,.3,12,.5);
  return P.finir(true,1.05)}

// ---------- Menu : koto et flûte sur un rythme lo-fi ----------
async function menu(){
  const P=new Piste(88,16,{salle:1,swing:.14});const C=[[38,[57,60,65,69]],[34,[58,62,65,69]],[36,[55,60,64,67]],[33,[57,60,64,67]]];
  const k=[[74,3],[76,1],[81,4],[79,1],[76,1],[74,2],[69,4],[72,3],[74,1],[76,2],[79,2],[74,8],[74,3],[76,1],[81,2],[84,2],[81,1],[79,1],[76,2],[79,4],[76,1],[74,1],[72,2],[69,2],[72,2],[74,8]];
  const f=[[81,6],[79,2],[76,4],[74,4],[72,2],[74,2],[76,4],[69,8],[81,4],[84,4],[86,4],[84,2],[81,2],[79,3],[76,1],[74,2],[76,2],[74,8]];
  for(let b=0;b<16;b++){const t=b*16,[r,a]=C[b%4];rythme(P,t,b%2?'x......x..x.....':'x.........x.....','kick',.6);rythme(P,t,'....x.......x...','caisse',.3,[],0,.3);rythme(P,t,'x.o.x.o.x.o.x.oo','char',.15,[],.25);rythme(P,t,b%4===3?'..........o.o.oo':'..............o.','shime',.18,[],-.4,.3);if(b%4===0)P.joue('taiko',t,.4,[33],0,.5);
    P.joue('sub',t,.4,[r,P.l(9)]);P.joue('sub',t+10,.34,[r,P.l(5)]);a.forEach((n,i)=>{P.joue('orgue',t,.05,[n,P.l(15)],(i-1.5)*.4,0,.4);P.joue('cordes',t,.05,[n+12,P.l(16.5)],(1.5-i)*.4,0,.5)});
    [0,2,1,3,2,1,3,2].forEach((q,i)=>P.joue('koto',t+i*2,.12,[a[q]+12,P.l(8)],i%2?.55:-.55,.25,.4));if(b%4===3)await pause()}
  melodie(P,0,k,'koto',.4,0,.4,0,.5,1.8);melodie(P,128,f,'flute',.28,.05,.4,0,.7);melodie(P,128,k,'koto',.16,-.3,.3,0,.4,1.6);
  return P.finir(true,.9)}
// ---------- Victoire ----------
async function victoire(){
  const P=new Piste(132,3,{queue:2.4,salle:1.2});const M=[[74,1],[76,1],[81,2],[79,1],[81,1],[86,2],[86,8]];melodie(P,0,M,'cuivre',.3,0,.2,0,.4);melodie(P,0,M,'shami',.2,.2,.2,0,.3,1.3);melodie(P,0,M,'koto',.24,-.3,.2,12,.4,2);
  for(const [k,r,a] of [[0,38,[62,66,69]],[8,43,[59,62,67]],[12,45,[61,64,69]],[16,38,[62,66,69,74]]]){a.forEach((n,i)=>P.joue('cordes',k,.13,[n,P.l(k===16?22:4)],(i-1)*.5,0,.4));P.joue('basse',k,.4,[r,P.l(k===16?18:3.6)]);P.joue('taiko',k,.6,[31],0,.5)}
  rythme(P,0,'x.xxx.xxx.xxxxxx','taiko',.3,[40],.3,.3);P.joue('crash',16,.35);P.joue('taiko',16,.7,[31],0,.6);[74,78,81,86,90,93].forEach((n,i)=>P.joue('koto',19+i,.24,[n,1.6],(i-2.5)*.3,.3,.5));
  return P.finir(false,1)}
export const INSTRUMENTS=I;
export const MUSIQUES={menu,victoire,sakura,outback,montmartre,brooklyn,epique,neige};
export const TITRES={sakura:['Pétales de combat','Koto, shamisen et trap'],outback:['Marée rouge','Didgeridoo et percussions'],montmartre:['Valse de lune','Accordéon et house'],brooklyn:['Toits de néon','Hip-hop et guitares'],epique:['Le loup céleste','Tambours et cuivres'],neige:['Nuit blanche','Cloches, koto et cordes'],menu:['Jutsu Zen','Koto lo-fi']};
