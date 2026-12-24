// Rendu 3D : arène, combattants, caméra, effets. La simulation (jeu.js) reste en 2D, en « pixels » ;
// ici 30 pixels = 1 unité 3D, et le sol de l'arène est à y = 0.
import * as T from 'three';
import {teintes} from './peaux.js';
import {Pantin,FICHES,charger,charge,charges,decharger,leModele,squelette,teinteVisage,eclairage,duree} from './perso.js';
import {STYLES,garde,coupFin,coup,bornes} from './gestes.js';
import {arme,fleche,bombe} from './armes.js';
import {OBJETS} from './arsenal.js';
import {ARENES,decalage} from './arenes.js';
import {charger as chargerLieu,temps} from './lieux.js';
import {passeFinale} from './image.js';
import {CHARS,SECOND as SECONDE} from './fiches.js';
import {creerJutsus} from './jutsus.js';
import {jouer as bruit} from './bruitages.js';
import {vibrer} from './touches.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {creerVie} from './vie.js';

import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
// un objet caché ne calcule plus sa position ni celle de ses enfants (squelettes, effets en réserve) : ça représente la plupart des objets
{const P=T.Object3D.prototype,maj=P.updateMatrixWorld;P.updateMatrixWorld=function(f){if(this.visible||this.isLight||this.isCamera||!this.parent)maj.call(this,f)}}

const S=1/30, wx=x=>(x-640)*S, wy=y=>(500-y)*S;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a);
// couleur d'effet de chaque arme : celle de l'arme elle-même, ou de l'apparence qu'on lui a mise
const LUEUR={epee:'#dfe8f5',dagues:'#3fd69a',lance:'#ff4a4a',gants:'#ffb43a',faux:'#b03dff',arc:'#f08a4a',hache:'#ffc04a',kusarigama:'#ff6a6a',trident:'#3fd8d0',ancre:'#8fb4e0',rapiere:'#ffe9b0',guitare:'#ff4fb0',fleau:'#ff8a3a',piolet:'#8fe8ff'},MAIN='#ffd9a0';
const cN=new T.Color(),noir=c=>{cN.set(c);return Math.max(cN.r,cN.g,cN.b)<.05}; // une teinte noire se peint, elle ne s'éclaire pas
const clair=c=>'#'+new T.Color(c).lerp(new T.Color('#ffffff'),noir(c)?.12:.45).getHexString();
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const EQUIPE=['#ff2f3d','#1f8bff','#ff2f3d','#1f8bff'];
export const AURA={nyra:'#39f3e2',rok:'#ff7a22',aldric:'#4db4ff',morgane:'#b04dff',nox:'#ff2f55',seraphine:'#ffd35a',kuro:'#dfe6ff',zia:'#ff4fb0',yuki:'#8fe0ff',flora:'#8fd94a',klaus:'#ff5b55'};

// ---------- Textures dessinées ----------
function toile(n,f){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const doux=()=>toile(64,(x,n)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffa0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,n,n)});
const etoile=()=>toile(256,(x,n)=>{const h=n/2;x.translate(h,h);x.globalCompositeOperation='lighter';let g=x.createRadialGradient(0,0,0,0,0,h);for(const [p,a] of [[0,.95],[.07,.62],[.18,.22],[.42,.07],[1,0]])g.addColorStop(p,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(-h,-h,n,n);
  for(const [a,l,w,o] of [[0,1,2.6,.95],[Math.PI/2,.72,2.2,.85],[.785,.36,1.6,.5],[2.356,.36,1.6,.5]])for(const s of [0,Math.PI]){x.save();x.rotate(a+s);g=x.createLinearGradient(0,0,h*l,0);g.addColorStop(0,`rgba(255,255,255,${o})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,-w*2);x.lineTo(h*l,0);x.lineTo(0,w*2);x.closePath();x.fill();x.restore()}});
// fumée : bouffée irrégulière plutôt qu'un simple rond flou
const bouffee=()=>toile(128,(x,n)=>{for(let i=0;i<46;i++){const a=i*2.4,d=Math.sqrt(i/46)*38,r=12+((i*29)%19),g=x.createRadialGradient(64+Math.cos(a)*d,64+Math.sin(a)*d,0,64+Math.cos(a)*d,64+Math.sin(a)*d,r);const c=205+((i*53)%50);g.addColorStop(0,`rgba(${c},${c},${c},.30)`);g.addColorStop(1,`rgba(${c},${c},${c},0)`);x.fillStyle=g;x.fillRect(0,0,n,n)}x.globalCompositeOperation='destination-in';const m=x.createRadialGradient(64,64,30,64,64,63);m.addColorStop(0,'#000');m.addColorStop(1,'#0000');x.fillStyle=m;x.fillRect(0,0,n,n)});
// ---------- Particules ----------
class Poudre{
  constructor(n,additif,carte){this.n=n;this.i=0;this.p=[];const g=this.geo=new T.BufferGeometry();
    this.P=new Float32Array(n*3);this.C=new Float32Array(n*4);this.Z=new Float32Array(n);
    g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('color',new T.BufferAttribute(this.C,4));g.setAttribute('t',new T.BufferAttribute(this.Z,1));
    this.o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additif?T.AdditiveBlending:T.NormalBlending,uniforms:{m:{value:carte},k:{value:1}},
      vertexShader:'attribute float t;attribute vec4 color;varying vec4 c;uniform float k;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=t*k/-p.z;}',
      fragmentShader:'uniform sampler2D m;varying vec4 c;void main(){vec4 q=texture2D(m,gl_PointCoord);float a=q.a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*mix(1.,q.r,.6),a);}'}));
    this.o.frustumCulled=false;for(let i=0;i<n;i++)this.p.push({v:0})}
  jet(x,y,z,vx,vy,vz,vie,t,c,o={}){const p=this.p[this.i];this.i=(this.i+1)%this.n;Object.assign(p,{x,y,z,vx,vy,vz,v:vie,m:vie,t,c,a:1,g:0,f:.93,gr:0},o)}
  avance(k){for(let i=0;i<this.n;i++){const p=this.p[i];if(p.v>0){p.v-=k;const f=Math.pow(p.f,k);p.vx*=f;p.vy=p.vy*f-p.g*k;p.vz*=f;p.x+=p.vx*k;p.y+=p.vy*k;p.z+=p.vz*k}
    const u=p.v>0?p.v/p.m:0;this.P.set([p.x||0,p.y||0,p.z||0],i*3);this.Z[i]=u?p.t*(1+p.gr*(1-u)):0;if(u)this.C.set([p.c.r,p.c.g,p.c.b,p.a*Math.min(1,u*1.6)],i*4)}
    for(const a in this.geo.attributes)this.geo.attributes[a].needsUpdate=true}
}

// étincelles : traits de lumière orientés dans le sens de leur vitesse
class Etincelles{
  constructor(n){this.n=n;this.i=0;this.p=Array.from({length:n},()=>({v:0}));const g=new T.PlaneGeometry(1,1);this.o=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#fff',blending:T.AdditiveBlending,transparent:true,depthWrite:false}),n);this.o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);this.o.frustumCulled=false;this.b=new T.Object3D();this.k=new T.Color()}
  jet(x,y,z,vx,vy,vie,t,c,g=.012,f=.93){Object.assign(this.p[this.i=(this.i+1)%this.n],{x,y,z,vx,vy,v:vie,m:vie,t,c,g,f})}
  avance(k){const b=this.b;for(let i=0;i<this.n;i++){const p=this.p[i];if(p.v>0){p.v-=k;const f=Math.pow(p.f,k);p.vx*=f;p.vy=p.vy*f-p.g*k;p.x+=p.vx*k;p.y+=p.vy*k;const u=Math.max(0,p.v/p.m),s=Math.hypot(p.vx,p.vy);b.position.set(p.x,p.y,p.z);b.rotation.z=Math.atan2(p.vy,p.vx);b.scale.set(Math.max(p.t*.8,s*2.6),p.t*(.35+.65*u),1);this.k.copy(p.c).multiplyScalar(u*u);this.o.setColorAt(i,this.k)}else b.scale.set(0,0,0);b.updateMatrix();this.o.setMatrixAt(i,b.matrix)}this.o.instanceMatrix.needsUpdate=this.o.instanceColor.needsUpdate=true}
}
// traînée d'arme : ruban qui suit vraiment la lame
class Trainee{
  constructor(){this.N=14;this.S=5;this.h=[];const n=this.N*this.S;this.P=new Float32Array(n*6);this.A=new Float32Array(n*4);const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('a',new T.BufferAttribute(this.A,2));const I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);
    this.o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color()},o:{value:0}},vertexShader:'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float o;varying vec2 v;float h(float n){return fract(sin(n*127.1)*43758.5);}void main(){float y=v.y,x=v.x,f=y*22.,s=mix(h(floor(f)),h(floor(f)+1.),smoothstep(0.,1.,fract(f)));float fil=smoothstep(.84,.96,y)*smoothstep(1.,.985,y);float b=pow(y,2.)*(.10+1.05*s*s*s)*pow(x,1.9)*.85+fil*pow(x,1.15)*1.25;vec3 q=mix(c*1.15,vec3(2.),clamp(fil*x*.75+pow(x,9.)*y*.6,0.,1.));gl_FragColor=vec4(q,b*o);}'}));this.o.frustumCulled=false}
  ajoute(a,b,actif,c){if(actif)this.h.unshift([a.clone(),b.clone()]);else if(this.h.length)this.h.pop();if(this.h.length>this.N)this.h.length=this.N;const H=this.h,m=H.length;this.o.visible=m>2;if(m<3)return;this.o.material.uniforms.c.value.copy(c);this.o.material.blending=Math.max(c.r,c.g,c.b)<.08?T.NormalBlending:T.AdditiveBlending;this.o.material.uniforms.o.value+=((actif?1.15:.7)-this.o.material.uniforms.o.value)*.5;
    const n=(m-1)*this.S+1,cr=(p,q,r,s,t)=>.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t);let k=0;for(let i=0;i<n;i++){const u=i/this.S,j=Math.min(m-2,u|0),t=u-j,w=[H[Math.max(0,j-1)],H[j],H[j+1],H[Math.min(m-1,j+2)]];for(const e of [0,1])for(const x of ['x','y','z'])this.P[k++]=cr(w[0][e][x],w[1][e][x],w[2][e][x],w[3][e][x],t);const f=1-i/(n-1);this.A.set([f,0,f,1],i*4)}
    this.g.setDrawRange(0,(n-1)*6);this.g.attributes.position.needsUpdate=this.g.attributes.a.needsUpdate=true}
  vide(){this.h=[];this.o.visible=false}
}

export async function creer(cv,progres){
  // ---- chargement ----
  const qui=Object.keys(FICHES),total=qui.length+1;let fait=0;const un=()=>progres(++fait/total);
  await Promise.race([Promise.all([document.fonts.load('40px "Yuji Boku"','夜虎縛音波壁冬氷凍森花飴蔓茸水霧影火岩震雷天蒼無星流蓮棘血剣光神土風月闇花'),squelette()]),new Promise(r=>setTimeout(r,6000))]).catch(()=>{});
  await Promise.all([squelette().then(un),...(document.documentElement.classList.contains('tact')?[]:qui).map(async k=>{await charger(k);un()})]);
  const rr=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});rr.debug.checkShaderErrors=false;
  rr.shadowMap.enabled=true;rr.shadowMap.type=T.PCFSoftShadowMap;rr.toneMapping=T.NoToneMapping;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,900),hemi=new T.HemisphereLight();sc.add(hemi);
  const sol=new T.DirectionalLight();sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0004;sol.shadow.normalBias=.04;
  Object.assign(sol.shadow.camera,{left:-22,right:22,top:17,bottom:-15,near:1,far:110});sc.add(sol,sol.target);
  const tDoux=doux(),or={roughness:.28,metalness:.85,color:'#ffc446'};

  // ---- sceaux de grappin : cercles de lumière gravés de signes ----
  const tSceau=(()=>{const t=toile(512,(x,n)=>{x.translate(256,256);x.strokeStyle=x.fillStyle='#fff';const c=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()};c(236,10);c(206,4);c(150,5);for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);x.fillRect(-2,-236,4,30);x.font='700 34px "Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';x.textAlign='center';x.fillText('風林火山雷水月空剣心技体'[i],0,-166);x.restore()}});return t})();
  const sceaux=[0,1,2].map(i=>{const g=new T.Group();for(const [s,o,v] of [[2.3,.95,.25],[1.35,.6,-.5]]){const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:tSceau,color:new T.Color('#ffc65a').multiplyScalar(1.7),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.userData.v=v;g.add(m)}const h=new T.Sprite(new T.SpriteMaterial({map:tDoux,color:'#ff9a2a',blending:T.AdditiveBlending,transparent:true,opacity:.35,depthWrite:false}));h.scale.setScalar(3.6);g.add(h);sc.add(g);return g});

  // ---- particules d'ambiance propres à chaque lieu ----
  const semis={};const air=new T.Group();sc.add(air);
  function semer([genre,c,n]){const k=genre;if(semis[k])return semis[k];const S0=new Float32Array(n*4);for(let i=0;i<n*4;i++)S0[i]=Math.random();const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));ge.setAttribute('s',new T.BufferAttribute(S0,4));
    const P={petale:[11,1.,-1,0],poussiere:[5,.35,1,1],pluie:[26,9,-1,1],braise:[6,.9,1,1],flocon:[6,1.1,-1,0]}[genre];const m=new T.Points(ge,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:P[3]?T.AdditiveBlending:T.NormalBlending,uniforms:{t:temps,c:{value:new T.Color(c)},l:{value:new T.Color('#fff')},hp:{value:1}},
      vertexShader:`attribute vec4 s;uniform float t,hp;varying float r,o;void main(){float v=${P[1].toFixed(2)}*(.6+.8*s.w);vec3 p;p.y=(fract(s.y+${P[2].toFixed(1)}*t*v*.05)-.5)*34.+3.;p.x=(fract(s.x+t*v*${genre==='pluie'?'.006':'.012'})-.5)*70.+${genre==='pluie'?'0.':'sin(t*(.5+s.w)+s.z*40.)*1.3'};p.z=(s.z-.6)*44.;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=hp*${P[0].toFixed(1)}*(.6+.7*s.w)*30./-q.z;r=t*(1.+s.x*2.)+s.y*6.28;o=.5+.5*sin(t*(1.+s.w*2.)+s.x*20.);}`,
      fragmentShader:`uniform vec3 c,l;varying float r,o;void main(){vec2 q=gl_PointCoord-.5;float a;${genre==='petale'?'q=mat2(cos(r),-sin(r),sin(r),cos(r))*q;q.y/=.28+.5*abs(cos(r*1.7));float d=length(q)*2.;a=smoothstep(1.,.75,d);if(q.x>.2&&abs(q.y)<(q.x-.2)*.8)a=0.;':genre==='pluie'?'a=smoothstep(.045,.0,abs(q.x+q.y*.06))*(.5-abs(q.y))*.42;':genre==='flocon'?'float d=length(q)*2.;a=smoothstep(1.,.15,d)*.85;':'float d=length(q)*2.;a=pow(max(0.,1.-d),2.)*o;'}if(a<.01)discard;gl_FragColor=vec4(c*l,a);}`}));m.frustumCulled=false;air.add(m);return semis[k]=m}

  const recul=new T.Mesh(new T.PlaneGeometry(160,70),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0}},vertexShader:'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float o;varying float y;void main(){gl_FragColor=vec4(.012,.016,.045,o*smoothstep(-.2,2.6,y));}'}));recul.position.set(0,20,-2.4);recul.renderOrder=2;recul.visible=false;sc.add(recul);
  // ---- effets ----
  const fumee=new Poudre(420,false,bouffee()),eclat=new Poudre(700,true,tDoux),trait=new Etincelles(420);sc.add(fumee.o,eclat.o,trait.o);
  const tE=etoile(),flashs=[];
  for(let i=0;i<10;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tE,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));m.visible=false;m.userData={v:0,m:1,s:1};sc.add(m);flashs.push(m)}
  const ondes=[];for(let i=0;i<8;i++){const m=new T.Mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.userData={v:0,m:1,s:1};sc.add(m);ondes.push(m)}
  const colonne=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color()},p:{value:0},t:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 c;uniform float p,t;varying vec2 u;void main(){float w=abs(u.x-.5)*2.;float e=.35+.65*(1.-u.y)+.0;float r=sin(u.x*40.+sin(u.y*9.-t*18.)*1.5)*.25+.75;float b=smoothstep(e,e*.25,w);float a=b*r*smoothstep(1.,.1,u.y)*p;gl_FragColor=vec4(mix(c*2.2,vec3(3.),smoothstep(e*.5,0.,w)*.8),a);}`}));m.visible=false;m.userData.v=0;sc.add(m);return m});
  let kf=0,ko=0;
  const flash=(x,y,s,c,v=9,z=1.6)=>{const m=flashs[kf++%10];m.material.depthTest=z<0;m.position.set(x,y,z);m.material.color.set(c).multiplyScalar(1.8);m.material.rotation=rnd(0,6);m.userData={v,m:v,s};m.visible=true};
  // entaille : trait courbe qui se trace puis s'affine ; rayons : étoile de choc aux pointes nettes ; brisure : anneau qui éclate
  const mEn=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{c:{value:new T.Color()},p:{value:0},g:{value:0},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 c;uniform float p,g,s;varying vec2 u;float h(float n){return fract(sin(n*91.345)*47453.5453);}
   void main(){float q=1.-p,a=0.;vec3 k=c;
    if(g<.5){float v=s<.5?-1.:1.,y=u.y-v*(.40*(1.-u.x*u.x)-.20),e=pow(max(0.,1.-u.x*u.x),1.3),w=e*(.115*p*p+.014);float tr=smoothstep(0.,.35,q*7.-1.2-u.x)*smoothstep(q*2.7-1.75,q*2.7-1.05,u.x),d=abs(y);float co=smoothstep(w*.62,w*.18,d),bo=smoothstep(w*1.35,w*.55,d),ha=exp(-d*d/(w*w*14.+.0006))*.34*e;a=(bo+ha)*tr;k=mix(c*1.7,vec3(3.1),co);}
    else if(g<1.5){float r=length(u),t=(atan(u.y,u.x)/6.28318+.5)*11.,i=floor(t),f=abs(fract(t)-.5)*2.,l=mix(.42,1.,pow(h(i+s*31.),1.5));float R=l*(.50+.50*min(1.,q*4.5)),b=.17*(1.-q)+(R-.17*(1.-q))*pow(1.-f,2.1);float tr=smoothstep(.22,1.,q)*R*1.08;a=smoothstep(b,b-.035,r)*smoothstep(tr-.05,tr+.02,r);k=mix(c*1.9,vec3(3.2),smoothstep(b*.96,b*.52,r)*(1.-q*.55));a+=pow(max(0.,1.-r),3.)*.40*p*p;}
    else if(g>2.5&&g<3.5){float r=length(u),t=atan(u.y,u.x)*(s<.5?-1.:1.),A=2.15,he=mix(-A,A+.3,min(1.,q*3.4)),ta=mix(-A-.7,A,smoothstep(.12,1.,q)),e=pow(max(0.,cos(clamp(t/A,-1.,1.)*1.5708)),.8),w=.46*e*e*(.22+.78*p)+.004,d=(.96-r)/w,st=.55+.45*h(floor(r*46.)+floor(s*90.));a=smoothstep(0.,.05,d)*pow(max(0.,1.-d),1.15)*smoothstep(ta,ta+.8,t)*smoothstep(he,he-.12,t)*st;a=min(1.,a*1.25);k=mix(c*(.75+.5*d),mix(c,vec3(1.),.75)*2.6,smoothstep(.16,.03,d)*e);}
    else if(g>3.5&&g<4.5){float x=u.x,l=smoothstep(-1.,-.9+q*.2,x)*smoothstep(1.,.98,x),w=(.085*p+.006)*pow(max(0.,1.-abs(x)),.6);a=smoothstep(w,w*.2,abs(u.y))*l;a+=exp(-abs(u.y)/(w*2.6+.004))*.35*l;for(int i=0;i<3;i++){float f=float(i),X=-.35+f*.42+q*.25,R=(.20+.17*f)*min(1.,q*4.+.2),D=abs(length(vec2((x-X)*3.6,u.y))-R);a+=smoothstep(.035*p+.004,.0,D)*p*.9;}k=mix(c*1.8,vec3(3.2),smoothstep(w*.7,0.,abs(u.y)));}
    else if(g>4.5&&g<5.5){float x=(u.x+1.)*3.5+s*40.+floor(q*9.)*7.,i=floor(x),f=fract(x),y=mix(h(i),h(i+1.),f)-.5,y2=mix(h(i+31.),h(i+32.),f)-.5,e=1.-u.x*u.x,d=abs(u.y-y*e*1.3),d2=abs(u.y-y2*e*1.7);a=(smoothstep(.05*p+.012,0.,d)+smoothstep(.03*p+.006,0.,d2)*.7+exp(-d*14.)*.4)*min(1.,p*2.)*step(.02,e);k=mix(c*2.,vec3(3.4),smoothstep(.03,0.,min(d,d2)));}
    else if(g>5.5){float r=length(u),t=(atan(u.y,u.x)/6.28318+.5)*17.,i=floor(t),f=abs(fract(t)-.5)*2.,l=.25+.72*pow(h(i+s*51.),1.2),R=l*(1.-pow(1.-min(1.,q*2.6),3.)),b=R*(.34+.42*smoothstep(1.,.1,f)),go=smoothstep(.075*(1.-q)+.012,0.,length(vec2((fract(t)-.5)*r*.37,r-R)));a=max(smoothstep(b,b-.03,r)*smoothstep(b*q*1.15-.12,b*q*1.15,r)*(1.-q*q),go*(1.-q));k=mix(c*.95,c*1.9+.35,smoothstep(b*.75,0.,r)*(1.-q));}
    else{float r=length(u),t=atan(u.y,u.x),R=.28+.68*(1.-pow(p,3.)),n=.5+.5*sin(t*5.+s*20.)*sin(t*3.-s*9.),w=(.036*p*p+.003)*(.25+1.1*n),d=abs(r-R);a=smoothstep(w,w*.35,d)*min(1.,p*1.6);k=mix(c*1.6,vec3(2.6),smoothstep(w*.5,0.,d));}
    if(a<.004)discard;gl_FragColor=vec4(k,min(a,1.));}`});
  const eclairs=[];for(let i=0;i<30;i++){const m=new T.Mesh(new T.PlaneGeometry(2,2),mEn());m.visible=false;m.renderOrder=12;m.userData={v:0,m:1};sc.add(m);eclairs.push(m)}let kl=0;
  const forme=(g,x,y,a,lx,ly,c,v,z)=>{const m=eclairs[kl++%30],U=m.material.uniforms;m.material.blending=g===3||g===6||noir(c)?T.NormalBlending:T.AdditiveBlending; // arcs et giclées gardent leur vraie couleur, même devant la neige
   m.position.set(x,y,z);m.rotation.z=a;m.scale.set(lx,ly,1);U.c.value.set(c);U.g.value=g;U.s.value=Math.random();U.p.value=1;m.userData={v,m:v};m.visible=true;return m};
  const entaille=(x,y,a,l,c,v)=>forme(0,x,y,a,l,l*.36,c,v,1.5),rayons=(x,y,l,v,c='#ffb04a')=>forme(1,x,y,rnd(0,6),l,l,c,v,1.45),brisure=(x,y,l,v,c='#fff1d8')=>forme(2,x,y,rnd(0,6),l,l,c,v,1.4);
  const lune=(x,y,a,l,c,v,sens)=>{const m=forme(3,x,y,a,l,l*.92,c,v,1.55);m.material.uniforms.s.value=sens>0?.25+rnd(0,.2):.6+rnd(0,.3);return m},perce=(x,y,a,l,c,v)=>forme(4,x,y,a,l,l*.62,c,v,1.55),foudre=(x,y,a,l,c,v)=>forme(5,x,y,a,l,l*.5,c,v,1.6),gicle=(x,y,l,c,v)=>forme(6,x,y,rnd(0,6),l,l,c,v,1.35);
  // effets en plusieurs temps : la suite part quelques images plus tard
  let suites=[];const plus=(d,f)=>{if(suites.length<40)suites.push({d,f})};
  const onde=(x,y,s,c,v=16,plat=false)=>{const m=ondes[ko++%8];m.position.set(x,y,.4);m.rotation.x=plat?-1.35:0;m.material.color.set(c).multiplyScalar(1.5);m.material.blending=noir(c)?T.NormalBlending:T.AdditiveBlending;m.userData={v,m:v,s};m.visible=true};
  const bl=new T.Color('#fff'),jaune=new T.Color('#ffd35a').multiplyScalar(1.6),gris=new T.Color('#cfc8c2'),sombre=new T.Color('#5a5458'),orange=new T.Color('#ff8a2b').multiplyScalar(1.8);
  let secousse=0;
  const blanc=new T.Color('#eef4f6'),TRANCHE={faux:1,epee:1,dagues:1,hache:1,lance:1,kusarigama:1,rapiere:1};
  // petits mots au-dessus d'un combattant (Critique, Esquivé, Encaissé)
  const chiffres=[];for(let i=0;i<12;i++){const c=document.createElement('canvas');c.width=192;c.height=112;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));m.visible=false;m.renderOrder=20;m.userData={v:0,x:c.getContext('2d'),t};sc.add(m);chiffres.push(m)}let kc=0;
  // un coup porté : la réaction dépend de l'arme, de la force, de la hauteur et du sens
  const teinte=(i,arm)=>{const a=arm==='trait'?'arc':arm;return teintes[J[i]?.p?.peau?.[a]]||LUEUR[a]||''};
  let choc=0,zoom=0,choqueEn=new T.Vector3();
  function impact(e,x,y){const p=e.p,f=clamp(p/18,.12,1.4),ang=Math.atan2(-e.dy,e.dx),ta=teinte(e.i,e.arm),obs=ta&&noir(ta),coul=new T.Color(ta||MAIN).multiplyScalar(2.2),lame=TRANCHE[e.arm],feu=obs?new T.Color('#8f86a8'):ta?coul:new T.Color('#ffb35a').multiplyScalar(2.6),bla=new T.Color('#fff1d8').multiplyScalar(2.6);
    const v=J[e.c];if(v?.p){v.p.frapper(Math.sign(e.dx)||1,e.dy,clamp(p/11,.35,1.5),e.haut);v.reac={n:p>8?'hit-knockback':e.haut?'hit-head':'hit-chest',t:0,var:['tumbling','freefall','death-spin-rm'][Math.random()*3|0]};v.p.flash=.24}
    // étoile de choc, puis matière : entailles pour les lames, anneau brisé pour le reste, étincelles dans le sens du coup
    const fort=p>9,ton=ta||(fort?'#ff8a2a':MAIN);if(e.crit){mot('Critique',x,y+.7,'#ffe14a');brisure(x,y,2.6,16,'#ffe14a')}if(e.garde)mot('Encaissé',x,y+.6,'#9fd4ff');
    signature(e,x,y,p,f,fort,ang,ton);
    if(fort)flash(x,y,1.0+f,obs?'#8f86a8':ta||'#ffb45a',6);rayons(x,y,.8+f*1.1,9+f*4,ton);
    if(lame){const n=1;for(let i=0;i<n;i++)entaille(x+rnd(-.08,.08),y+rnd(-.08,.08),ang+(i?-.62:.42)+rnd(-.16,.16),2.1+f*2.3-i*.4,i?'#ffffff':ton,9+f*5+i*2);for(let i=0;i<6+f*9;i++){const a=ang+rnd(-.62,.62),w=rnd(.10,.36)*(1+f);trait.jet(x,y,rnd(-.2,.7),Math.cos(a)*w,Math.sin(a)*w,rnd(12,30),rnd(.025,.055),i%4?feu:bla)}}
    else{if(fort)brisure(x,y,1.1+f*1.4,14,ton);for(let i=0;i<6+f*9;i++){const a=i%3?ang+rnd(-1.0,1.0):rnd(0,6.28),w=rnd(.08,.28)*(1+f*.8);trait.jet(x,y,rnd(-.2,.7),Math.cos(a)*w,Math.sin(a)*w,rnd(10,24),rnd(.03,.065),i%3?feu:coul)}}
    for(let i=0;i<3+f*7;i++)fumee.jet(x+rnd(-.25,.25),y+rnd(-.3,.3),rnd(-.3,.4),Math.cos(ang)*rnd(.02,.12)*f+rnd(-.03,.03),Math.sin(ang)*rnd(.02,.12)*f+rnd(-.01,.04),0,rnd(16,30),rnd(.4,.9),gris,{a:.20,gr:1.6});
    if(p>10){choc=Math.max(choc,clamp(p/22,.35,1));choqueEn.set(x,y,0);zoom=Math.max(zoom,clamp(p/20,.4,1));}
    secousse=Math.max(secousse,Math.min(.62,p*.030));vibrer(clamp(p/20,.18,1),p>9?190:75)}
  // la marque propre à chaque arme : on reconnaît le coup sans regarder qui le donne
  function signature(e,x,y,p,f,fort,ang,ton){const cla=clair(ton),obs=noir(ton),L=1.5+f*1.2,cl=c=>new T.Color(c).multiplyScalar(2.3),D=Math.sign(e.dx)||1,nu=(n,c,a,o,v,t,g=0)=>{const C=cl(c);for(let i=0;i<n;i++){const b=a+rnd(-o,o),w=rnd(.4,1)*v;obs&&c!=='#ffffff'&&!e.ult?fumee.jet(x+rnd(-.3,.3),y+rnd(-.3,.3),rnd(-.2,.6),Math.cos(b)*w*.6,Math.sin(b)*w*.6,0,rnd(18,38),rnd(1.6,3.2)*t,new T.Color(ton),{a:.7,gr:1.4}):eclat.jet(x+rnd(-.2,.2),y+rnd(-.3,.3),rnd(-.2,.6),Math.cos(b)*w,Math.sin(b)*w,0,rnd(16,34),rnd(.6,1.2)*t,C,{g,f:.95})}};
    if(e.ult){const c=AURA[e.ult];lune(x,y,ang,3.2,c,17,D);plus(4,()=>lune(x,y,ang+2.6,2.7,c,15,-D));foudre(x,y,ang+rnd(-.6,.6),4.6,c,12);onde(x,y,5.4,c,20);gicle(x,y,3.4,c,18);nu(26,c,0,3.14,.34,.3)}
    switch(e.arm){
      case'epee':lune(x,y,ang+.35,L,ton,18+f*4,D);if(fort)plus(5,()=>lune(x,y,ang-1.1,L*.9,ton,16,-D));nu(8+f*10,cla,ang,.8,.22,.18,.004);break;
      case'dagues':for(let i=0;i<(fort?4:3);i++)plus(i*2,()=>entaille(x+rnd(-.25,.25),y+rnd(-.4,.4),ang+(i%2?.75:-.75)+rnd(-.2,.2),1.7+f*1.3,i%2?'#ffffff':ton,10));if(fort)foudre(x,y,ang,3,ton,9);nu(10,ton,0,3.14,.2,.14);break;
      case'lance':perce(x+Math.cos(ang)*.5,y+Math.sin(ang)*.5,ang,2.5+f*1.7,ton,14+f*5);if(fort){plus(3,()=>onde(x+D*.8,y,3.2,ton,16));foudre(x,y,ang,3.4,cla,9)}nu(10+f*8,ton,ang,.35,.4,.18);break;
      case'rapiere':for(let i=0;i<(fort?3:1);i++)plus(i*3,()=>perce(x+rnd(-.1,.1),y+(i-1)*.45,ang+(i-1)*.16,2.3+f,i?'#ffffff':ton,11));rayons(x,y,1.5+f,8,ton);nu(9,ton,ang,.6,.24,.13);break;
      case'hache':lune(x,y,ang+.5*D,L*1.25,ton,15+f*5,D);gicle(x,y,1.8+f*1.6,cla,12+f*6);if(fort){plus(2,()=>brisure(x,y,4,17,cla));for(let i=0;i<14;i++)fumee.jet(x+rnd(-.4,.4),y-.3,rnd(-.2,.5),rnd(-.14,.14),rnd(.06,.24),0,rnd(26,44),rnd(.14,.34),sombre,{a:1,g:.013,gr:0})}nu(12+f*14,cla,ang,1.1,.3,.22,.008);break;
      case'gants':for(let i=0;i<(fort?3:2);i++)plus(i*3,()=>onde(x+D*i*.45,y,1.4+f*1.5+i*.55,i%2?'#ffffff':ton,12));perce(x+D*.4,y,ang,1.7+f,ton,9);gicle(x,y,1.5+f*1.5,ton,11);nu(8,cla,ang,.7,.26,.2);break;
      case'faux':lune(x,y,ang+.2,L*1.35,ton,18+f*5,D);plus(4,()=>lune(x,y,ang+3.0,L*.85,cla,14,D));for(let i=0;i<16;i++){const a=rnd(0,6.28),R=rnd(.6,1.8);plus(rnd(0,9)|0,()=>eclat.jet(x+Math.cos(a)*R,y+Math.sin(a)*R,.3,-Math.cos(a)*.05,-Math.sin(a)*.05+.035,0,34,.3,cl(i%2?cla:cla)))}break;
      case'arc':onde(x,y,1.6+f*1.6,ton,13);lune(x,y,ang+.3,L*1.1,cla,14+f*5,D);if(fort){foudre(x,y,ang,3.4,ton,10);plus(3,()=>onde(x,y,4,'#ffffff',15))}nu(10+f*10,cla,ang,.8,.26,.2);break;
      case'trait':perce(x-Math.cos(ang)*.7,y-Math.sin(ang)*.7,ang,2.1+f*1.5,ton,13);plus(2,()=>rayons(x,y,2.1+f*1.6,12,ton));if(fort)plus(4,()=>onde(x,y,3.4,cla,16));nu(16,cla,0,3.14,.2,.18);break;
      case'kusarigama':lune(x,y,ang,L,ton,13,D);for(let i=0;i<12;i++){const a=i/12*6.283;plus(i%4,()=>trait.jet(x+Math.cos(a)*.9,y+Math.sin(a)*.9,.4,-Math.sin(a)*.26*D,Math.cos(a)*.26*D,14,.045,cl(cla),0,.93))}break;
      case'trident':case'ancre':gicle(x,y,2.2+f*1.9,cla,17+f*4);lune(x,y,ang+.6,L*1.1,cla,14,D);for(let i=0;i<20;i++)fumee.jet(x+rnd(-.3,.3),y,rnd(-.2,.5),D*rnd(.02,.22),rnd(.06,.3),0,rnd(22,38),rnd(.14,.4),blanc,{a:.85,g:.013,gr:.4});break;
      case'guitare':for(let i=0;i<3;i++)plus(i*3,()=>onde(x,y,2+f*1.6+i*.7,i%2?cla:ton,15));foudre(x,y,rnd(-.5,.5),3+f,ton,12);foudre(x,y,1.57,2.6+f,cla,10);nu(12,ton,0,3.14,.26,.2);break;
      case'fleau':gicle(x,y,2+f*1.8,ton,16);for(let i=0;i<18+f*12;i++)eclat.jet(x+rnd(-.5,.5),y+rnd(-.5,.4),rnd(-.2,.5),D*rnd(0,.12),rnd(.03,.17),0,rnd(20,40),rnd(.18,.44),cl(i%3?cla:cla),{f:.95});break;
      case'piolet':brisure(x,y,2.2+f*1.6,14,cla);entaille(x,y,ang+.8,L,ton,12);for(let i=0;i<14;i++){const a=ang+rnd(-1.2,1.2);trait.jet(x,y,.4,Math.cos(a)*rnd(.1,.36),Math.sin(a)*rnd(.1,.36),rnd(14,28),.07,cl(cla),.008,.95)}break;
      case'objet':gicle(x,y,1.6+f*1.4,'#ffb45a',11);break;
      case'poings':default:{gicle(x,y,1.0+f*1.7,'#ffc46a',9+f*6);onde(x,y,1.3+f*1.4,'#ffe2b0',11);if(fort)plus(3,()=>onde(x+D*.5,y,2.6+f,'#ffb04a',14));nu(6+f*8,'#ffca7a',ang,.9,.24,.17,.003)}}}
  function mot(t,x,y,c){const m=chiffres[kc++%12],u=m.userData,g=u.x;g.clearRect(0,0,192,112);{const z=t.length>9?33:50;g.font=`italic 900 ${z}px "Barlow Condensed",Impact,sans-serif`;g.textAlign='center';g.lineJoin='round';g.lineWidth=z>40?12:9;g.strokeStyle='#0a1222';g.strokeText(t,96,78,178);g.fillStyle=c;g.fillText(t,96,78,178)}u.t.needsUpdate=true;Object.assign(u,{v:36,m:36,vx:rnd(-.01,.01),vy:.075,s:1.28});m.position.set(x,y+1.5,2);m.visible=true}
  function effet(e){
    let x=wx(e.x||0),y=wy(e.y||0);
    if(e.t==='medite'){const c=new T.Color(AURA[e.cle]).multiplyScalar(1.7);onde(x,y+.05,1.9,AURA[e.cle],22,true);for(let i=0;i<5;i++)eclat.jet(x+rnd(-.7,.7),y+rnd(0,.4),rnd(-.4,.4),0,rnd(.03,.07),0,38,.16,c);return}
    if(e.t==='ko'&&!e.place){const h=dist*tan*.94,l=h*cam.aspect;x=clamp(x,cible.x-l,cible.x+l);y=clamp(y,cible.y-h,cible.y+h)} // l'explosion part du bord visible
    if(e.t==='ko'&&J[e.i])J[e.i].mo={t:0,x,y,ec:!calme&&(e.y>200||e.place)&&((e.x|0)+(e.y|0))%5<2,s:Math.sign(cible.x-x)||1};
    if(JU.effet(e,x,y))return;JU.complement(e,x,y);
    if(e.t==='coup')impact(e,x,y);
    if(e.t==='fin'){const c={final:'#ffd35a',envol:'#7ff0ff',meteore:'#ff7a3a',perce:'#c9a4ff'}[e.q];mot({final:'Combo',envol:'Envol',meteore:'Météore',perce:'Traverse'}[e.q],x,y+.9,c);brisure(x,y,2.1,15,c);onde(x,y,2.8,c,14);
      if(e.q==='perce')entaille(x,y,e.dir>0?0:Math.PI,4.2,c,13);else if(e.q==='final'){lune(x,y,e.dir>0?0:Math.PI,2.9,c,15,1)}else{const h=e.q==='envol'?1:-1,q=new T.Color(c).multiplyScalar(2);for(let i=0;i<22;i++)eclat.jet(x+rnd(-.5,.5),y,rnd(-.3,.5),rnd(-.05,.05),h*rnd(.12,.55),0,rnd(16,34),rnd(.1,.3),q,{f:.93});entaille(x,y,h*1.57,3.4,c,14)}secousse=Math.max(secousse,.32)}
    if(e.t==='choc'){for(const j of J)if(j.p?.g.visible&&Math.abs(j.p.g.position.x-x)<4){j.garde_=18;j.p.elan(Math.sign(j.p.g.position.x-x)*7,3)}mot('Choc',x,y+.9,'#fff1b0');flash(x,y,3.6,'#fff6d0',8);onde(x,y,3.4,'#ffe08a',14);rayons(x,y,1.9,12,'#ffffff');brisure(x,y,2.6,14,'#ffe9a8');for(let i=0;i<26;i++){const a=rnd(0,6.283);trait.jet(x,y,.4,Math.cos(a)*rnd(.12,.42),Math.sin(a)*rnd(.12,.42),rnd(10,20),.05,jaune,.01,.94)}secousse=Math.max(secousse,.3);return}
    if(e.t==='pointe'){const c=EQUIPE[e.i];entaille(x,y,0,3,'#fff3c0',11);rayons(x,y,1.3,7,c);mot('Pointe',x,y+.5,'#ffe08a');return}
    if(e.t==='buche'){const jj=J[e.i];if(jj?.p&&!calme)JU.ombre(jj.p,EQUIPE[e.i],26);onde(x,y,2.8,'#ffffff',16);brisure(x,y,2.2,12,'#dfe6ff');flash(x,y,2.4,'#ffffff',7);for(let i=0;i<24;i++){const a=rnd(0,6.283),q=rnd(.04,.16);fumee.jet(x+rnd(-.4,.4),y+rnd(-1,1),rnd(-.9,-.1),Math.cos(a)*q,Math.sin(a)*q+.02,0,rnd(20,36),rnd(.7,1.4),blanc,{a:.85,gr:1.1,f:.94})}for(let i=0;i<16;i++){const a=rnd(0,6.283);trait.jet(x,y,.4,Math.cos(a)*rnd(.1,.3),Math.sin(a)*rnd(.1,.3),rnd(12,22),.05,bl,0,.94)}mot('Substitution',x,y+1,'#ffffff');return}
    if(e.t==='apparait'){const c=EQUIPE[e.i];onde(x,y,2.4,c,14);for(let i=0;i<20;i++){const a=rnd(0,6.283),q=rnd(.02,.1);fumee.jet(x+rnd(-.3,.3),y+rnd(-1,1),rnd(-.5,.1),Math.cos(a)*q,Math.sin(a)*q,0,rnd(16,30),rnd(.6,1.2),blanc,{a:.7,gr:1.2})}return}
    if(e.t==='parfaite'){mot('Parfait',x,y+.8,'#8dffd0');onde(x,y,3.2,'#8dffd0',16);brisure(x,y,2.4,15,'#8dffd0')}
    if(e.t==='rate'){const c=EQUIPE[e.i],j=J[e.i];mot('Esquivé',x,y,'#c9f0ff');entaille(x-.2,y+.1,rnd(-.3,.3),1.9,'#9fdcff',12);for(let i=0;i<12;i++)trait.jet(x+rnd(-.5,.5),y+rnd(-1,1.1),rnd(-.3,.4),rnd(-.26,.26),rnd(-.02,.05),rnd(9,16),.028,new T.Color(i%2?'#cfeeff':c).multiplyScalar(1.6),0,.95);if(j?.p&&!calme)JU.ombre(j.p,c,16)}
    if(e.t==='plouf'){onde(x,y+.1,2.4,'#cfe4ea',30,true);onde(x,y+.1,1.3,'#cfe4ea',22,true);for(let i=0;i<46;i++){const a=rnd(.5,2.64),v=rnd(.08,.36);fumee.jet(x+rnd(-.6,.6),y,rnd(-.4,.6),Math.cos(a)*v*.7,Math.sin(a)*v,0,rnd(24,46),rnd(.25,.7),blanc,{a:.75,g:.012,f:.97,gr:.5})}}
    if(e.t==='poussiere'){const nv=ici?.d?.neige;for(let i=0;i<e.n*(nv?2:1);i++)fumee.jet(x+rnd(-.3,.3),y+.08,rnd(-.3,.6),rnd(-.10,.10),rnd(.005,nv?.09:.035),0,rnd(14,nv?34:26),rnd(nv?.2:.5,nv?.7:.9),nv?blanc:gris,{a:nv?.8:.5,gr:1.3,g:nv?.004:0})}
    if(e.t==='tomate'){gicle(x,y,3.6,'#ff2418',26);plus(3,()=>gicle(x,y,2.6,'#ff5a30',20));flash(x,y,2.4,'#ff5a3a',7);onde(x,y,3,'#ff8a6a',14);const R=new T.Color('#c4140c'),G=new T.Color('#f0452a');for(let i=0;i<54;i++){const a=rnd(0,6.283),q=rnd(.05,.36);fumee.jet(x,y,rnd(-.3,.7),Math.cos(a)*q,Math.sin(a)*q+.06,0,rnd(28,60),rnd(.16,.6),i%3?R:G,{a:1,g:.012,gr:.2,f:.96})}for(let i=0;i<8;i++)fumee.jet(x,y,.5,rnd(-.16,.16),rnd(.05,.25),0,50,.13,new T.Color('#ffe9a0'),{a:1,g:.012,gr:0});secousse=Math.max(secousse,.3);return}
    if(e.t==='etoile'){rayons(x,y,2.2,9,'#dfe8ff');entaille(x,y,.8,1.8,'#ffffff',9);entaille(x,y,-.8,1.8,'#9fc0ff',9);return}
    if(e.t==='tourbillon'){lune(x,y,0,2.2,'#ffd08a',14,1);lune(x,y,3.14,2.2,'#ffffff',14,1);onde(x,y,2.4,'#ffb04a',12);return}
    if(e.t==='brasier'){gicle(x,y,3,'#ff7a1e',20);flash(x,y,3.4,'#ffb347',12);for(let i=0;i<34;i++)eclat.jet(x+rnd(-1.2,1.2),y,rnd(-.4,.6),rnd(-.08,.08),rnd(.05,.24),0,rnd(20,46),rnd(.2,.5),i%3?orange:jaune,{f:.95});secousse=Math.max(secousse,.25);return}
    if(e.t==='neige'){flash(x,y,1.6,'#dff0ff',6);for(let i=0;i<30;i++){const a=rnd(0,6.283),q=rnd(.03,.24);fumee.jet(x,y,rnd(-.2,.6),Math.cos(a)*q,Math.sin(a)*q+.04,0,rnd(18,40),rnd(.14,.5),blanc,{a:.95,g:.010,gr:.5})}for(let i=0;i<10;i++)eclat.jet(x,y,.2,rnd(-.2,.2),rnd(-.02,.24),0,rnd(16,34),.12,new T.Color('#cfe8ff').multiplyScalar(1.8),{g:.008})}
    if(e.t==='givrepetit'){flash(x,y,3.6,'#cfeeff',9);onde(x,y,3,'#a8ecff',14);for(let i=0;i<26;i++){const a=rnd(0,6.283),q=rnd(.05,.26);eclat.jet(x,y,rnd(-.3,.6),Math.cos(a)*q,Math.sin(a)*q,0,rnd(20,40),rnd(.10,.26),new T.Color('#dff6ff').multiplyScalar(1.8),{f:.94})}}
    if(e.t==='prise'){flash(x,y,2.6,'#ffd35a',12);onde(x,y,1.8,'#ffd35a');for(let i=0;i<18;i++)eclat.jet(x,y,0,rnd(-.12,.12),rnd(-.05,.16),rnd(-.05,.1),rnd(18,34),.24,jaune,{g:.004})}
    if(e.t==='saut'){const c=new T.Color(e.c2||'#ffffff');onde(x,y+.05,2.1,'#dff1ff',16,true);onde(x,y+.05,1.2,'#ffffff',10,true);for(let i=0;i<14;i++){const a=i/14*6.283;trait.jet(x+Math.cos(a)*.35,y,Math.sin(a)*.35,Math.cos(a)*.11,-rnd(.02,.09),12,.03,c,0,.95)}for(let i=0;i<5;i++)fumee.jet(x+rnd(-.4,.4),y,rnd(-.2,.3),rnd(-.04,.04),-.03,0,22,.6,gris,{a:.36,gr:1.6})}
    if(e.t==='lourd'){onde(x,y+.05,3.4,'#ffffff',16,true);for(let i=0;i<16;i++){const s=i%2?1:-1;fumee.jet(x+s*rnd(.1,.6),y+.1,rnd(-.4,.5),s*rnd(.05,.17),rnd(.005,.035),0,rnd(24,42),rnd(.6,1.1),gris,{a:.45,gr:1.8})}for(let i=0;i<10;i++)eclat.jet(x,y+.05,.2,rnd(-.16,.16),rnd(.04,.17),0,rnd(14,24),.14,orange,{g:.009});secousse=Math.max(secousse,.14)}
    if(e.t==='plonge')onde(x,y+1.2,1.5,EQUIPE[e.i],12,true);
    if(e.t==='ruade'){onde(x-e.dir*.6,y,2.2,EQUIPE[e.i],12);for(let i=0;i<16;i++)trait.jet(x-e.dir*rnd(0,1.6),y+rnd(-1.1,1.2),rnd(-.5,.5),-e.dir*rnd(.14,.3),0,rnd(9,16),.035,new T.Color(EQUIPE[e.i]).multiplyScalar(1.7),0,.97);for(let i=0;i<6;i++)fumee.jet(x-e.dir*.5,y-1.2,rnd(-.3,.3),-e.dir*.08,.02,0,28,.8,gris,{a:.4,gr:1.7})}
    if(e.t==='brise'){flash(x,y,3.4,'#ffffff',9);onde(x,y,3,'#ffd35a',16);const ac=new T.Color('#e9eef6').multiplyScalar(1.7),o2=new T.Color('#ffb52e').multiplyScalar(2);for(let i=0;i<46;i++){const a=rnd(0,6.283),q=rnd(.06,.32);eclat.jet(x+rnd(-.3,.3),y+rnd(-.4,.4),rnd(-.2,.6),Math.cos(a)*q,Math.sin(a)*q+.05,rnd(-.05,.08),rnd(24,52),rnd(.10,.30),i%3?ac:o2,{g:.010,f:.96})}for(let i=0;i<14;i++){const a=rnd(0,6.283);trait.jet(x,y,.4,Math.cos(a)*.3,Math.sin(a)*.3,14,.05,ac,.01,.94)}}
    if(e.t==='impact')for(let i=0;i<8;i++)eclat.jet(x,y,.2,rnd(-.1,.1),rnd(-.02,.12),0,rnd(8,18),.18,orange,{g:.006});
    if(e.t==='puissante'){const a=-e.a;flash(x,y,1.7,'#ffe08a',7);onde(x,y,2.6,'#ffd35a',15);perce(x+Math.cos(a)*1.2,y+Math.sin(a)*1.2,a,3.6,'#ffd35a',14);rayons(x,y,1.35,8,'#ffe9a8');secousse=Math.max(secousse,.3);if(J[e.i])vibrer(.6,110)}
    if(e.t==='bande'){const j=J.find(j=>j.p&&Math.abs(j.p.g.position.x-x)<1);if(j?.p.pointe){j.p.pointe.getWorldPosition(v1);flash(v1.x,v1.y,1.5,'#ffe08a',10);onde(v1.x,v1.y,1.1,'#ffe08a',14)}}
    if(e.t==='accroche'){flash(x,y,1.6,'#aee8ff',8);onde(x,y,1.1,'#aee8ff',10)}
    if(e.t==='explosion'||e.t==='seisme'){const s=e.t==='seisme',pt=e.p&&e.p<.9;if(pt){flash(x,y,2.6,'#ffb347',9);onde(x,y,2.4,'#ffd08a',12);for(let i=0;i<26;i++){const a=rnd(0,6.28),v=rnd(.05,.3);eclat.jet(x,y,rnd(-.2,.6),Math.cos(a)*v,Math.sin(a)*v,0,rnd(14,30),rnd(.12,.3),i%3?orange:jaune,{g:.007})}secousse=Math.max(secousse,.25);return}flash(x,y+(s?.4:0),s?5:4.6,'#ffb347',14);onde(x,y+.1,s?6.5:4.5,'#ffd08a',18,s);if(s)onde(x,y+.1,4.5,'#ff6a2b',24,true);
      for(let i=0;i<70;i++){const a=s?rnd(0,3.14):rnd(0,6.28),v=rnd(.05,.42);eclat.jet(x+(s?rnd(-3,3):0),y,rnd(-.4,1),Math.cos(a)*v,Math.sin(a)*v*(s?1.2:1),rnd(-.1,.12),rnd(18,44),rnd(.2,.5),i%3?orange:jaune,{g:.007,f:.94})}
      for(let i=0;i<22;i++){const a=rnd(0,6.28),v=rnd(.02,.13);fumee.jet(x+(s?rnd(-3.5,3.5):0),y+rnd(0,.4),rnd(-.4,.4),Math.cos(a)*v,Math.abs(Math.sin(a)*v),0,rnd(30,55),1.7,gris,{a:.6,gr:1.5})}secousse=.75}
    if(e.t==='special'){const c=new T.Color(AURA[e.cle]).multiplyScalar(2);onde(x,y,4,AURA[e.cle],26);flash(x,y,5,AURA[e.cle],24,-1.4);for(let i=0;i<60;i++){const a=rnd(0,6.28),d=rnd(1,3.2);eclat.jet(x+Math.cos(a)*d,y+Math.sin(a)*d,0,-Math.cos(a)*d*.045,-Math.sin(a)*d*.045,0,24,rnd(.2,.5),c,{f:1})}}
    if(e.t==='jugement'){onde(x,y,6,'#ffe9a8',22,true);flash(x,y+1,6,'#ffe9a8',16);secousse=.8}
    if(e.t==='cible'){onde(x,y+.05,2.6,'#ffd35a',34,true)}
    if(e.t==='tranche'){flash(x,y,2.8,AURA[e.cle],7);for(let i=0;i<12;i++)eclat.jet(x+rnd(-1.4,1.4),y+rnd(-.8,.8),.5,rnd(-.2,.2),rnd(-.05,.05),0,12,.3,new T.Color(AURA[e.cle]).multiplyScalar(2))}
    if(e.t==='ko'&&e.place){const c=new T.Color(EQUIPE[e.i]).multiplyScalar(2.4);flash(x,y,7,EQUIPE[e.i],18);brisure(x,y,5.5,26,'#ffffff');rayons(x,y,4.2,16,EQUIPE[e.i]);onde(x,y,6.5,EQUIPE[e.i],24);for(let i=0;i<90;i++){const a=rnd(0,6.28),v=rnd(.06,.55);eclat.jet(x,y,rnd(-.6,.8),Math.cos(a)*v,Math.sin(a)*v+.06,0,rnd(24,56),rnd(.2,.55),i%4?c:bl,{g:.005,f:.95})}secousse=.7}
    else if(e.t==='ko'){const m=colonne[e.i];m.userData.v=48;m.visible=true;m.material.uniforms.c.value.set(EQUIPE[e.i]);
      const h=Math.abs(e.x-640)>740, bas=e.y>800;m.scale.set(7,26,1);m.rotation.z=h?(e.x<640?-Math.PI/2:Math.PI/2):bas?0:Math.PI;
      const d=13;m.position.set(x+(h?(e.x<640?d:-d):0),y+(h?0:bas?d:-d),1);
      flash(x,y,11,EQUIPE[e.i],22);onde(x,y,9,'#ffffff',26);
      const c=new T.Color(EQUIPE[e.i]).multiplyScalar(2.4),dx=h?(e.x<640?1:-1):0,dy=h?0:bas?1:-1;
      for(let i=0;i<130;i++){const v=rnd(.1,1.1);eclat.jet(x,y,rnd(-1,1),dx*v+rnd(-.22,.22),dy*v+rnd(-.22,.22),rnd(-.1,.1),rnd(26,60),rnd(.25,.7),i%4?c:bl,{g:.004,f:.95})}
      secousse=.9}
  }
  // arc lumineux des coups
  const croissant=()=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{p:{value:0},o:{value:0},c:{value:new T.Color()}},
    vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float p,o;uniform vec3 c;varying vec2 v;void main(){float r=length(v),a=atan(v.y,v.x);float t=mix(1.7,-1.35,p);float q=(a-t)/1.9;if(q<0.||q>1.)discard;float k=1.-q;
      float in_=mix(.985,.90,k);float b=smoothstep(in_,in_+.05,r)*smoothstep(1.,.985,r)+.16*smoothstep(.55,1.,r)*step(r,.99)*k;float f=pow(k,1.5);gl_FragColor=vec4(mix(c*1.7,vec3(2.4),smoothstep(.95,.99,r)*k),b*f*o*1.7);}`}));m.visible=false;sc.add(m);return m};

  // ---- combattants à l'écran ----
  const J=[0,1,2,3].map(i=>{const tr=[new Trainee(),new Trainee()];tr.forEach(t=>sc.add(t.o));return{i,p:null,cle:'',cr:croissant(),tr,chaine:null,roul:0,ty:0,n:0,atk:null,dbl:0,sol:0,leve:0,pas:0,reac:null}});
  const ombres=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tDoux,color:'#000',transparent:true,opacity:.5,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=1;sc.add(m);return m});
  const gM=new T.TorusGeometry(.13,.042,6,12);gM.scale(1.5,1,1);
  for(const j of J){j.chaine=new T.InstancedMesh(gM,new T.MeshStandardMaterial({color:'#d9e2ee',metalness:.9,roughness:.25,emissive:EQUIPE[j.i],emissiveIntensity:.35}),70);j.chaine.frustumCulled=false;j.chaine.castShadow=true;sc.add(j.chaine);
    j.croc=new T.Group();for(let k=0;k<3;k++){const c=new T.Mesh(new T.TorusGeometry(.24,.05,6,14,2.4),new T.MeshStandardMaterial(or));c.rotation.set(k*2.094,0,0);const h=new T.Group();h.rotation.x=k*2.094;c.rotation.set(0,0,.4);c.position.set(-.1,-.22,0);h.add(c);j.croc.add(h)}sc.add(j.croc);j.poids=new T.Mesh(new T.OctahedronGeometry(.17,1),new T.MeshStandardMaterial({color:'#c9d2de',metalness:.9,roughness:.3}));j.poids.scale.set(1.3,1,1);j.poids.visible=false;j.poids.castShadow=true;sc.add(j.poids);
    j.rond=new T.Mesh(new T.PlaneGeometry(2.1,2.1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(EQUIPE[j.i])},t:temps},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float t;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x)+t*.5;float l=smoothstep(.030,.008,abs(r-.62))*(.55+.45*smoothstep(-.2,.5,sin(a*3.)));float g=exp(-pow((r-.62)*9.,2.))*.30+smoothstep(.62,.0,r)*.10*step(r,.62);float al=min(1.,smoothstep(.055,.035,abs(r-.62))*.85+smoothstep(.62,.2,r)*.16);if(al<.01)discard;gl_FragColor=vec4(c*.9,al);}'}));j.rond.rotation.x=-Math.PI/2;j.rond.renderOrder=2;sc.add(j.rond);
    const c=document.createElement('canvas');c.width=128;c.height=96;const x=c.getContext('2d');x.fillStyle=EQUIPE[j.i];x.strokeStyle='#fff';x.lineWidth=6;x.lineJoin='round';x.beginPath();x.moveTo(12,8);x.lineTo(116,8);x.lineTo(116,58);x.lineTo(80,58);x.lineTo(64,86);x.lineTo(48,58);x.lineTo(12,58);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.font='italic 900 42px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';j.etq=c;j.ctx=x;
    const t=j.tq=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;j.nom=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,toneMapped:false,fog:false}));sc.add(j.nom)}
  function etiquettes(a){J.forEach((j,i)=>{if(!a[i])return;const x=j.ctx;x.fillStyle=a[i]==='TOI'?'#ffc531':EQUIPE[i];x.fillRect(17,13,94,41);x.fillStyle=a[i]==='TOI'?'#15122a':'#fff';x.fillText(a[i],63,49,88);j.tq.needsUpdate=true})}
  const cache={};
  // téléphone : combattants chargés à la demande, les moins récents sont libérés
  const usage={},enCharge={};
  const amener=k=>{const m=leModele(k);usage[m]=performance.now();return charge(k)?Promise.resolve():enCharge[m]||(enCharge[m]=charger(k).finally(()=>delete enCharge[m]))};
  function elaguer(garde,max){const L=charges().filter(m=>!garde.has(m)).sort((a,b)=>(usage[b]||0)-(usage[a]||0));for(const m of L.slice(Math.max(0,max-garde.size))){
    for(const k in cache)if(leModele(cache[k].cle)===m){for(const j of J)if(j.p===cache[k]){j.p=null;j.cle=''}cache[k].detruire();delete cache[k]}
    for(const id in troupe){const q=troupe[id];if(leModele(q.cle)===m){q.detruire();q.om.removeFromParent();q.tr0.forEach(t=>t.o.removeFromParent());delete troupe[id]}}decharger(m)}}
  async function combattants(cles){if(!MOB)return;await Promise.all(cles.map(amener));elaguer(new Set(cles.map(leModele)),4)}
  function changer(j,cle){if(j.cle===cle)return;if(j.p)sc.remove(j.p.g);const k=cle+j.i;j.p=cache[k]||(cache[k]=Object.assign(new Pantin(cle,EQUIPE[j.i],.55),{ry:0,flash:0}));if(j.p.cape)j.p.cape.neuf=true;sc.add(j.p.g);j.cle=cle;j.reac=null}
  // au début d'un combat, si tout était fluide, on tente un cran plus beau
  function equiper(cles,peaux,armes){if(auto&&bon>900&&niveau>haut){qualite(niveau-1);bon=vues=0;lent=0;surNiveau?.(niveau,haut)}cles.forEach((c,i)=>{const j=J[i];changer(j,c);j.p.peau=peaux?.[i];for(const a of armes)j.p.forger(a);j.p.tenue=null})}
  const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),ob=new T.Object3D(),qK=new T.Quaternion();

  const LONG={arc:.75,faux:1.35,kusarigama:.95,trident:1.5,ancre:1.15,rapiere:1.42,guitare:1.15,fleau:1.15,piolet:1.2,epee:1.28,dagues:.72,lance:1.62,hache:1.3,gants:.32,poings:.18};
  const tireVu=(j,A)=>{const v=j.tv===A;if(!v&&A.t>A.w.s)j.tv=A;return v};
  const TROIS=.62;
  // quand l'autre vient de perdre une vie, chacun fête ça à sa façon ; et ce qu'on fait quand on attend
  const NARGUE={nyra:'victory-fist-pump',rok:'angry',aldric:'salute',morgane:'cheer-one-arms',nox:'idle-foldarms',seraphine:'cheer-two-arms',kuro:'insult',zia:'dab',yuki:'salute',flora:'victory',klaus:'cheer-two-arms'},PAUSE=[['weapon-draw',1.5],['idle-foldarms',2.4]];
  // après l'éjection : 'ec' il s'écrase contre la vitre puis glisse ; sinon il file au loin et finit en étoile
  function chute(j,f,st,k,dt){const m=j.mo,p=j.p,avant=m.t;m.t+=k;const t=m.t,fin=m.ec?66:54;if(t>fin||!(f.dead>0)||st.fin){j.mo=null;p.pivot.scale.setScalar(1);return false}
    p.g.visible=true;for(const o of [j.nom,j.rond,j.cr,j.chaine,j.croc,j.poids,ombres[j.i]])o.visible=false;j.tr.forEach(q=>q.vide());if(avant===0)p.cape&&(p.cape.neuf=true);if(p.tenue!=='')p.arme('');p.visage('mal');
    if(m.ec){const u=Math.min(1,t/19),e=u*u,g=Math.max(0,t-38);v2.set((m.s*-.34),.05-g*g*.0042,-4.1).applyMatrix4(cam.matrixWorld);v1.set(m.x,m.y,0);p.g.position.lerpVectors(v1,v2,e);p.g.position.y-=1.55+.38*e;p.jouer(u<1?'death-spin-rm':'freefall',1.6,u<1?null:.5);p.fondre(1);p.corps.rotation.y=u<1?t*.5:0;p.pivot.rotation.z=u<1?t*.42*m.s:m.s*.32+g*.006*m.s;p.pivot.scale.set(u<1?1:1.10,u<1?1:.96,u<1?1:.55);
      if(avant<19&&t>=19){secousse=.95;choc=1;vibrer(.9,260);v3.copy(v2).project(cam);V_.surVitre?.((v3.x*.5+.5)*innerWidth,(-v3.y*.5+.5)*innerHeight)}}
    else{const u=t/fin,e=1-Math.pow(1-u,1.45);v1.set(m.x,m.y,0);v2.set(lerp(m.x,cible.x,.45)+m.s*3,cible.y+dist*.40,-34);p.g.position.lerpVectors(v1,v2,e);p.g.position.y+=Math.sin(e*3.14)*7-1.5;p.jouer('death-spin-rm',2);p.fondre(1);p.corps.rotation.y=t*.34;p.pivot.rotation.z=-t*.46*m.s;p.pivot.scale.setScalar(1);
      if(((t/2|0)!==(avant/2|0))){fumee.jet(p.g.position.x,p.g.position.y+1.4,p.g.position.z,rnd(-.02,.02),rnd(-.01,.03),0,34,1.1*(1-u*.5),gris,{a:.42,gr:1.8});eclat.jet(p.g.position.x,p.g.position.y+1.4,p.g.position.z,0,0,0,22,.5,new T.Color(EQUIPE[j.i]).multiplyScalar(2),{f:1})}
      if(avant<fin-6&&t>=fin-6){const X=p.g.position;for(const [q,l,c] of [[7,16,'#ffffff'],[4,26,EQUIPE[j.i]]]){const f_=flashs.find(o=>!o.visible)||flashs[0];f_.visible=true;f_.position.set(X.x,X.y+1.4,X.z+1);f_.material.color.set(c).multiplyScalar(2.2);f_.userData.v=f_.userData.m=l;f_.userData.s=q}bruit('sacre',{x:f.x,v:.35,vit:2.2})}}
    p.maj(dt,{k,sol:false,tension:0});return true}
  function animer(j,f,st,k,dt){if(f.fige>0)st={...st,sec:true,touche:f.stun>0?f.i:-1,...(f.appel?{gel:f.i+1,gelT:f.fige*38/26}:{})};
    if(!f.dodge)j.esq=0;
    // images fantômes quand il file
    if(!calme&&!st.pause&&!st.sec&&j.p?.g.visible&&!f.sp&&Math.abs(f.vx)>10.5&&!(f.dead>0)&&(f.dodge>0||f.course||f.atk)){j.fant=(j.fant||0)-k;if(j.fant<=0){j.fant=4;JU.ombre(j.p,f.ev>0?AURA[j.cle]:EQUIPE[f.i],11)}}
    if(j.mo){if(st.pause)return;if(chute(j,f,st,k,Math.max(dt,k/60)))return}
    const p=j.p,Y=STYLES[j.cle],lieu=ici?.d;p.g.visible=!(f.dead>0);j.nom.visible=p.g.visible&&!st.demo&&!st.fin;j.rond.visible=j.nom.visible&&st.F.length>2;const om=ombres[j.i];
    if(!p.g.visible){j.cr.visible=j.chaine.visible=j.croc.visible=j.poids.visible=om.visible=false;j.tr.forEach(t=>t.vide());p.cape&&(p.cape.neuf=true);j.reac=null;return}
    if(p.tenue!==f.arm)p.arme(f.arm);p.objet(f.sec?.k);
    p.melee=f.arm==='arc'&&!!f.atk&&!f.atk.w.bow;const A=f.atk,mvt=Math.abs(f.vx),marche=f.ground&&mvt>1;const marche_=f.course;let salto=0,tir=null,fondu=.3,penche=0,ry=f.dir*1.2,hum='',tens=0,tour=0,bond=0,coupE=null,libre=true,mur=false;
    if(f.ground&&!j.auSol)j.sol=9;j.auSol=f.ground;j.sol-=k;if(!f.ground&&f.jumps<j.sauts&&f.vy<0&&!f.stun){j.dbl=26;j.quel=j.airs=(j.airs||0)+1}if(f.ground||f.wall||f.bord)j.airs=0;j.sauts=f.jumps;j.dbl-=k;if(f.stun>0&&!f.ground)j.vol=true;if(f.ground&&j.vol&&f.stun<=0){j.vol=false;j.leve=20}if(marche||A||!f.ground)j.leve=0;j.leve-=k;
    if(A&&A!==j.atk){if(st.t-j.quand>1.1)j.n=0;else j.n++;j.quand=st.t;j.temps_=0;j.sens=j.n%2?-1:1}j.atk=A;
    // le corps travaille avec le coup : il s'arme, se détend d'un coup sec, puis rebondit
    if(!calme&&!st.pause&&A&&!A.w.bow&&!st.fin){const fo=A.heavy||A.fin?1.5:1,s=(j.sens||1)*f.dir;if(!j.temps_){j.temps_=1;p.elan(f.dir*1.6*fo,s*3.4*fo)}else if(j.temps_===1&&A.t>=A.w.s-1){j.temps_=2;p.elan(-f.dir*4.2*fo,-s*8.5*fo,-f.dir*3*fo)}else if(j.temps_===2&&A.done){j.temps_=3;p.elan(f.dir*2.4*fo,s*2.6*fo);j.ec=(j.ec||1)*(A.heavy?1.10:1.05)}}
    // il regarde toujours son adversaire
    {let q=null,d=1e9;for(const z of st.F)if((z.i&1)!==(f.i&1)&&!(z.dead>0)&&Math.abs(z.x-f.x)<d){d=Math.abs(z.x-f.x);q=z}const V=p.vise||(p.vise={x:0,y:0}),ok=q&&!f.sp&&!f.stun&&!st.fin&&!f.dodge&&!(f.dead>0),s=ok?Math.sign(q.x-f.x)||f.dir:0,y=ok?s===f.dir?f.dir*.42:-f.dir*.85:0,h=ok?clamp((q.y-f.y)*.0035,-.55,.45):0,r=1-Math.pow(.86,k);V.y+=(y-V.y)*r;V.x+=(h-V.x)*r;j.cibleKO=!q&&st.F.some(z=>(z.i&1)!==(f.i&1)&&z.dead>0&&z.dead<1e6)}
    if(st.fin){p.jouer(Y.victoire,1);ry=.15;hum='joie'}
    else if(st.intro>0){p.jouer(Y.entree,1);ry=f.dir*.75}
    else if(f.sp?.q){hum='colere';const t=f.sp.t+st.alpha,q=j.cle+f.sp.q;fondu=.5;ry=f.dir*1.25;const cl=(n,a,b,d)=>p.jouer(n,1,Math.min(duree(n)-.02,duree(n)*lerp(a,b,clamp(t/d,0,1)))); // techniques
      if(q==='nyraa')cl('two-hand-blast',.05,.75,34);else if(q==='nyrab'){if(t<9)cl('spell-simple-shoot',.05,.3,9);else p.jouer('dual-wield-cross-slash',1,.2+Math.max(0,t-13)*.03)}
      else if(q==='roka'){if(t<15){cl('power-up',.1,.4,15);penche=.18}else{p.jouer('angry',1,.7);penche=-.24}}else if(q==='rokb')cl('attack-ground-pound',.06,.85,40)
      else if(q==='aldrica'){if(t<18){cl('punch-cross',.02,.2,18);penche=-.2}else{p.jouer('punch-cross',1,duree('punch-cross')*.42);penche=-.5}}else if(q==='aldricb')cl('cheer-one-arms',.1,.6,46)
      else if(q==='morganea')cl('spell-simple-shoot',.05,.8,32);else if(q==='morganeb')cl('power-burst',.1,.7,26)
      else if(q==='kuroa')cl('spell-simple-shoot',.05,.8,28);else if(q==='kurob')cl('attack-ground-pound',.06,.7,26);else if(q==='ziaa')cl('two-handed-horizontal-swing',.1,.8,27);else if(q==='ziab')cl('two-handed-overhead-slam',.1,.7,24)
      else if(q==='yukia')cl('attack-ground-pound',.06,.7,40);else if(q==='yukib')cl('power-burst',.1,.8,28);else if(q==='floraa')cl('spear-throw',.12,.75,28);else if(q==='florab')cl('overhandthrow',.05,.8,26)
      else if(q==='klausa')cl('overhandthrow',.05,.8,26);else if(q==='klausb')cl('attack-ground-pound',.06,.75,32);else if(q==='noxa')cl('spear-throw',.12,.85,28);else if(q==='noxb'){cl('attack-ground-pound',.05,.75,40)}
      else{if(q==='seraphinea')cl('levitate-entrance',.05,.5,40);else cl('levitate-entrance',.05,.6,34);bond=.32*Math.sin(Math.min(1,t/14)*1.57)*(1-clamp((t-34)/8,0,1))}}
    else if(f.sp){hum='colere';const t=f.sp.t+st.alpha,n=j.cle;fondu=.5;
      if(st.gel){p.jouer('power-up',1.4);ry=f.dir*.55}
      else if(n==='nyra'){if(t<25)p.jouer('dual-wield-combo',3.4);else p.jouer('dual-wield-cross-slash',1,.3+(t-25)*.028);penche=-.35}
      else if(n==='rok'){p.jouer('jump-attack',1,f.sp.sol?1.2:f.vy<0?.86:1.04);penche=f.vy>4?-.3:0}
      else if(n==='aldric'){p.jouer('two-hand-blast',1,t<22?.12+t*.016:.52+Math.min(t-22,36)*.0025+.012*Math.sin(t*2));penche=t>=22&&t<60?-.10:.08}
      else if(n==='nox'){p.jouer('staff-spin',2.4);tour=t*.55}
      else if(n==='kuro'){if(t<14)p.jouer('ninjajump-start',1,t*.03);else if(t<64)p.jouer('dual-wield-combo',3.2);else p.jouer('dual-wield-cross-slash',1,.3+(t-64)*.03)}
      else if(n==='zia'){p.jouer('chop-tree',1,.08+((t%13)/13)*.42);penche=.12*Math.sin(t*.48)}
      else if(n==='yuki'){p.jouer('power-burst',1,.5+Math.min(t,40)*.025);bond=.35*Math.sin(Math.min(1,t/16)*1.57)*(1-clamp((t-44)/10,0,1))}
      else if(n==='klaus')p.jouer('cheer-two-arms',1,Math.min(duree('cheer-two-arms')-.05,t*.024));
      else if(n==='flora')p.jouer('attack-ground-pound',1,Math.min(duree('attack-ground-pound')-.02,.2+t*.026))
      else if(n==='morgane'){p.jouer('power-burst',1,.7+Math.min(t,34)*.03);bond=.35*Math.sin(Math.min(1,t/12)*1.57)}
      else{p.jouer('levitate-entrance',1,Math.min(.9,t*.03));bond=.4*Math.sin(Math.min(1,t/16)*1.57)}}
    else if(A){coupE=A.el2?(f.arm==='poings'?['kick-side',.23,{pen:.25}]:['sword-dash-rm',.34,{pen:.28}]):A.fin?coupFin(f.arm,A.fin):coup(j.cle,p.melee?'arcm':f.arm,A.heavy,j.n,A.m.y,A.air);const [g]=coupE,[a,b,c]=bornes(coupE),o=coupE[2]||{},w=A.w,t=A.t+(st.sec?0:st.alpha);const u=t<w.s?lerp(a,b,Math.pow(t/w.s,1.7)):t<w.s+w.a?lerp(b,b+.09,(t-w.s)/w.a):lerp(b+.09,c,Math.pow((t-w.s-w.a)/w.r,.85));hum='colere';
      p.jouer(g,1,Math.min(u,duree(g)-.01));fondu=.72;const q=clamp(t/(w.s+w.a),0,1);if(o.tour)tour=Math.PI*2*o.tour*(q<1?q*q*(3-2*q):0)*f.dir;if(o.haut&&f.ground)bond=o.haut*Math.sin(clamp(t/(w.s+w.a+w.r*.4),0,1)*Math.PI);penche=-(o.pen||0);
      if(f.arm==='arc'&&w.bow){const q=A.ch/34,an=A.m.y?Math.atan2(-A.m.y,Math.abs(A.m.x)||.001):.02,av=t<=w.s;if(!tireVu(j,A)&&!av)j.lache=st.t;tir={v:an,t:av?Math.min(1,.68*Math.pow(Math.min(1,t/(w.s-1)),.7)+.32*Math.sqrt(q))*(q>=1?1-.012*Math.sin(st.t*60):1):0,r:av?9:st.t-(j.lache||st.t),l:1};ry=f.dir*1.45;bond=0;tour=0;
        { // les jambes suivent ce qu'il fait vraiment ; les bras, eux, restent sur la corde
          const r=av?9:st.t-(j.lache||st.t),recul=Math.exp(-r*9)*(A.heavy?1:.5);if(!f.ground)p.jouer(Y.vole?Y.air:'jump-air',1);else if(mvt>1.6&&av)p.jouer(Y.course,clamp(mvt/5.4,.55,1.3)*Y.vc);else if(av)p.jouer('bow-pull',1,Math.min(duree('bow-pull')-.05,(.15+.85*tir.t)*(duree('bow-pull')-.05)));else p.jouer('bow-release',1,Math.min(duree('bow-release')-.05,r*1.9));
          penche=an*.22-(av?.05+.09*q:0)+recul*.34;if(!av&&A.heavy&&f.ground)bond=.10*recul;fondu=av?.4:.8}
        if(q>.25&&!st.pause&&p.pointe){p.pointe.getWorldPosition(v1);if(Math.random()<q*k)eclat.jet(v1.x+rnd(-.5,.5),v1.y+rnd(-.5,.5),v1.z,(rnd(-.02,.02)),rnd(.0,.03),0,14,.12+.16*q,new T.Color(q>=1?'#ffd35a':EQUIPE[f.i]).multiplyScalar(2));if(q>=1&&Math.random()<k*.5)eclat.jet(v1.x,v1.y,v1.z+.1,0,0,0,6,.75,new T.Color('#ffd35a').multiplyScalar(1.4),{a:.6})}}else if(A.m.y<0)penche+=.42;else if(A.m.y>0)penche-=A.air?.6:.2;else penche-=.07}
    else if(f.bloc>0){hum='mal';p.jouer(f.blocT==='glace'?'hit-chest':'dizzy',f.blocT==='glace'?.001:.8);fondu=.3}
    else if(f.jet>0&&!A){libre=false;p.jouer(f.jet%2&&0?'knife-throw':'overhandthrow',1,.12+(14-f.jet+st.alpha)*.028);fondu=.7}
    else if(f.stun>0){hum='mal';const R=j.reac||(j.reac={n:'hit-chest',t:0,var:'tumbling'});R.t+=dt;fondu=.55;
      if(R.n==='hit-knockback'){if(f.stun>10&&R.t>.2){p.jouer(R.var,R.var==='death-spin-rm'?1.7:1.25);fondu=.22}else p.jouer('hit-knockback',1,.06+R.t*1.15)}else p.jouer(R.n,1,Math.min(.03+R.t,duree(R.n)-.02))}
    else if(f.dodge>0){const u=(17-f.dodge+st.alpha)/17;if(f.dodge>=16&&!j.esq){j.esq=1;j.nEsq=(j.nEsq||0)+1}
      const v=(j.nEsq||0)%3,arr=f.vx*f.dir<-1,n=!f.ground&&v?'ninjajump-idle':v===1?arr?'backflip':'roll':v===2?'slide':Y.esquive;
      if(n==='ninjajump-idle'){salto=-Math.sign(f.vx||f.dir)*Math.PI*2*u*u*(3-2*u);p.jouer(n,1,.05+u*.2)}else p.jouer(n,1,n==='roll'?.18+u*.95:n==='slide'?.05+u*.6:n==='backflip'?.30+u*.95:.05+u*.45);if(v===0)tour=f.dir*Math.PI*2*u*u*(3-2*u);penche=clamp(f.vx*f.dir*-.012,-.3,.3);fondu=.62}
    else if(f.bord>0){libre=false;p.jouer('ledge-hang',1);ry=f.dir*1.5;mur=true;fondu=.5;bond=0}
    else if(f.hook){libre=false;if(f.hook.s==='self'){p.jouer('rope-swing',1.4);penche=clamp(f.vy*-.03,-.4,.6)}else p.jouer('overhandthrow',1,.3+Math.min(.35,f.hook.t*.03));fondu=.55}
    else if(f.wall&&!f.ground){p.jouer('climb-wall',1,.3);ry=f.wall*1.45;mur=true}
    else if(!f.ground){if(f.plonge){p.jouer('ninjajump-idle',1,.1);penche=.12;ry=f.dir*1.1;fondu=.4}
      else if(j.dbl>0&&!Y.vole&&(j.quel||1)%2===1){const u=1-j.dbl/26,q=u*u*(3-2*u);salto=-f.dir*Math.PI*2*q*((f.vx*f.dir<-2)?-1:1);p.jouer('ninjajump-idle',1,.05+u*.2);fondu=.5;ry=f.dir*1.4}
      else if(j.dbl>0&&(j.quel||1)%2===0){const u=1-j.dbl/26;tour=f.dir*Math.PI*4*(1-Math.pow(1-u,2.2));p.jouer('jump-air',1);penche=.08;fondu=.45}
      else if(j.dbl>0){p.jouer(Y.double,1,(Y.double==='backflip'?.28:.05)+(1-j.dbl/24)*(Y.double==='backflip'?.75:.4));fondu=.5}else if(f.vy<-2)p.jouer(Y.saut,1.5,null,false);else p.jouer(Y.air,1);penche=clamp(-f.vx*f.dir*.02,-.18,.18)}
    else if(j.garde_>0){j.garde_-=k;p.jouer(/epee|dagues|rapiere|fleau|piolet|poings|gants/.test(f.arm)?'sword-block':'weapon-block',1,.16+(18-j.garde_)*.018);penche=.22;fondu=.75;ry=f.dir*1.2;hum='colere'}
    else if(j.cibleKO&&f.ground&&!marche){j.nargue=j.nargue||NARGUE[j.cle]||'victory';p.jouer(j.nargue,1.25);ry=f.dir*.35;hum='joie';fondu=.2}
    else if(j.leve>0){p.jouer('laytoidle',1,1.35*(1-j.leve/20)+.12);fondu=.5;hum='mal'}
    else if(f.derape>0&&!marche_){p.jouer('dodge-back',1,.25);penche=.20;ry=f.dir*1.3;fondu=.5}
    else if(f.lourd>0&&mvt<3){p.jouer('land-three-point',1,Math.min(duree('land-three-point')-.02,TROIS+(16-f.lourd+st.alpha)*.022));fondu=.6}
    else if(f.course&&marche&&!Y.vole){p.jouer('sprint',clamp(mvt/6.2,1,1.9));ry=f.dir*1.5;penche=-.20;fondu=.4}
    else if(marche){p.jouer(!Y.vole&&/lance|trident|hache|faux|ancre/.test(f.arm)?'polearm-run':Y.course,clamp(mvt/5.4,.7,1.6)*(!Y.vole&&/lance|trident|hache|faux|ancre/.test(f.arm)?1.15:Y.vc));if(!Y.vole)penche=-.07*clamp(mvt/6,0,1.4);ry=f.dir*1.42;if(Y.vole)penche=-.28}
    else if(j.sol>0){p.jouer('jump-land',1,.08+(1-j.sol/9)*.3);fondu=.5}
    else{const mal=f.dmg>70;j.pose_=(j.pose_||0)+dt;
      if(mal&&f.dmg>88&&j.pose_>1.2)p.jouer('tired-hunched',1.2);
      else if(!mal&&j.pose_>4&&j.pose_<4+PAUSE[f.i&1][1]&&!Y.vole){p.jouer(/lance|trident|hache|faux|ancre|guitare|kusarigama/.test(f.arm)?'staff-spin':PAUSE[f.i&1][0],/lance|trident|hache|faux/.test(f.arm)?1.1:1);fondu=.16}
      else{if(j.pose_>9)j.pose_=0;p.jouer(garde(j.cle,f.arm,mal),mal?1.3:1.12)}
      ry=f.dir*.95;fondu=.24;if(!calme){const b=st.t*(mal?3.4:5.6)+f.i*2;penche+=.035*Math.sin(b*.5);ry+=.09*Math.sin(b*.5+1);j.souffle=1+(mal?.030:.020)*Math.sin(b)}}
    if(marche||A||!f.ground||f.stun||f.dodge)j.pose_=0;if(!j.cibleKO)j.nargue=0;if(marche||A||!f.ground)j.souffle=1;if(A||f.stun||f.dodge)j.garde_=0
    p.fondre(1-Math.pow(1-fondu,k));p.visage(hum);
    p.ry+=(ry-p.ry)*(st.fin?1:1-Math.pow(.58,k));
    const tr=st.sec&&st.touche===f.i&&!calme?rnd(-.11,.11)*(1+choc):0;
    const lx=Math.abs(f.x-f.px)<90?lerp(f.px,f.x,st.alpha):f.x,ly=Math.abs(f.y-f.py)<90?lerp(f.py,f.y,st.alpha):f.y;p.g.position.set(wx(lx)+tr,wy(ly)+bond,0);
    const rot=f.stun>12?-f.spin*.8:0;j.roul=f.stun>12?rot:j.roul*Math.pow(.6,k);
    // le corps s'étire en montant, s'écrase en retombant ; il se penche quand il accélère
    {const c=calme||f.sp||st.fin?1:f.stun>10?1:!f.ground?(f.plonge?1.10:clamp(1+Math.abs(f.vy)*.0105,1,1.15)):j.sol>4||f.lourd>11?.80:A&&!A.w.bow&&(A.heavy||A.fin)&&A.t<A.w.s-2?.91:f.course?1.03:j.souffle||1;j.ec=(j.ec||1)+(c-(j.ec||1))*(1-Math.pow(.62,k));const e=j.ec;p.pivot.scale.set(1/Math.sqrt(e),e,1/Math.sqrt(e));j.inc=(j.inc||0)+(clamp((f.vx-(j.vxa||0))*-.075,-.34,.34)-(j.inc||0))*(1-Math.pow(.8,k));j.vxa=(j.vxa||0)+(f.vx-(j.vxa||0))*(1-Math.pow(.86,k));if(marche&&!A&&!f.sp&&!f.stun)penche+=j.inc*f.dir}
    p.pivot.position.y=1.4*(f.ground?j.ec:1);p.pivot.rotation.z=j.roul+salto+penche*f.dir;p.corps.position.y=-1.4;p.corps.rotation.y=p.ry+tour;
    const fl=f.stun>0&&st.sec&&st.touche===f.i?.17:f.dodge>0?.10:f.inv>0&&f.inv<1e6&&!st.fin&&!f.sp?.07+.07*Math.sin(st.t*22):0;p.flash+=(fl-p.flash)*(fl>p.flash?1:.35);p.flasher(p.flash);
    p.deuxMains=libre&&!f.stun&&!mur&&!f.dodge&&j.dbl<=0&&(!A||!/kick|punch|jab|spell|blast|oneshot/.test(coupE[0]));
    p.tir=tir;
    p.maj(dt,{k:st.pause?0:st.sec?k*.25:k,tension:tens,sol:f.ground&&!bond});
    // pas : un bruit et un peu de poussière à chaque appui
    if(marche&&!st.pause&&!Y.vole&&p.cour){const D=duree(Y.course),ph=((p.cour.t%D)/D*2)|0;if(ph!==j.pas){j.pas=ph;if(lieu){bruit(lieu.pas,{x:f.x,v:.20,salle:false});fumee.jet(p.g.position.x-f.dir*.2,p.g.position.y+.08,rnd(-.2,.3),-f.dir*.035,.018,0,20,.45,gris,{a:.3,gr:1.4})}}}
    // ombre de contact, sur le sol ou la plateforme en dessous
    {let y=null;const X=wx(lx);if(f.ground)y=p.g.position.y-bond;else{if(Math.abs(X)<11.4&&p.g.position.y>=-.2)y=0;for(const q of ici?.fines||[]){const d=decalage(q,st.tick||0),py=wy(q.y);if(lx>q.x0+d-8&&lx<q.x1+d+8&&p.g.position.y>=py-.1)y=Math.max(y??-9,py)}}om.visible=y!==null;if(y!==null){const h=p.g.position.y-y,s=1.9+h*.16;om.position.set(X,y+.035,.05);om.scale.set(s,s*.62,1);om.material.opacity=clamp(.62-h*.085,.10,.62)}}
    // traînée de l'arme (ou du poing, du pied)
    if(!st.pause){const c=new T.Color(f.sp||f.ev>0?AURA[j.cle]:teinte(f.i,f.arm)||(A?.heavy?'#ff9a3a':MAIN)).multiplyScalar(f.sp||f.ev>0?1.6:1.15),act=!!((A&&!A.w.bow&&A.t>=A.w.s-3&&A.t<=A.w.s+A.w.a+2)||(f.sp&&!st.gel&&/nyra|nox|aldric|kuro/.test(j.cle)));const pied=A&&coupE&&/kick|slide/.test(coupE[0]),L=LONG[f.arm]||.2;
      ['R','L'].forEach((m,i)=>{if((f.arm==='arc'?!i:i&&!/dagues|gants|poings/.test(f.arm))&&!pied){j.tr[i].vide();return}if(pied){p.os[`J_Bip_${m}_Foot`].getWorldPosition(v1);p.os[`J_Bip_${m}_LowerLeg`].getWorldPosition(v2);v1.addScaledVector(v3.copy(v1).sub(v2),.35);j.tr[i].ajoute(v2,v1,act,c)}else{p.main[m].updateWorldMatrix(true,false);v2.set(0,L*.25,0).applyMatrix4(p.main[m].matrixWorld);v1.set(0,L,0).applyMatrix4(p.main[m].matrixWorld);j.tr[i].ajoute(v2,v1,act,c)}})}
    if(f.sp&&!st.pause&&Math.random()<k){const c=new T.Color(AURA[j.cle]).multiplyScalar(2);for(let i=0;i<3;i++)eclat.jet(p.g.position.x+rnd(-.9,.9),p.g.position.y+rnd(0,2.6),rnd(-.5,.5),0,rnd(.03,.12),0,rnd(14,26),rnd(.15,.36),c)}
    else if(f.en>=100&&!st.pause&&!st.fin&&Math.random()<k*.4)eclat.jet(p.g.position.x+rnd(-.6,.6),p.g.position.y+rnd(0,.6),rnd(-.4,.4),0,rnd(.04,.09),0,34,.18,new T.Color(AURA[j.cle]).multiplyScalar(1.8));
    // épuisement : fumée légère, puis dense quand il ne reste presque rien
    if(f.dmg>70&&!st.pause&&!st.fin&&Math.random()<k*(f.dmg>85?.22:.09))fumee.jet(p.g.position.x+rnd(-.35,.35),p.g.position.y+rnd(1.2,2.3),rnd(-.2,.2),rnd(-.01,.01),rnd(.02,.045),0,44,.55,sombre,{a:.42,gr:2});
    if(f.froid>0&&!st.pause&&Math.random()<k*.6)eclat.jet(p.g.position.x+rnd(-.6,.6),p.g.position.y+rnd(.1,2.4),rnd(-.3,.5),rnd(-.01,.01),-rnd(.01,.03),0,rnd(24,44),rnd(.10,.2),new T.Color('#bfe8ff').multiplyScalar(1.6));
    // repère au sol et étiquette
    j.rond.position.set(p.g.position.x,f.ground?p.g.position.y+.03:-99,0);
    const e=clamp(dist*(st.F.length>2?.033:.028),.55,1.9);{let n=0;if(st.F.length>2)for(const q of st.F)if(q.i<f.i&&!(q.dead>0)&&Math.abs(q.x-f.x)<62&&Math.abs(q.y-f.y)<70)n++;j.et=(j.et||0)+(n-(j.et||0))*.2;j.nom.position.set(p.g.position.x,p.g.position.y+3.75+j.et*e*.52,0)}j.nom.scale.set(e*1.33,e,1);
    // arc du coup
    const c=j.cr;c.visible=false;
    if(A&&!A.w.bow){const w=A.w,t=A.t+st.alpha;if(t>w.s-1.5&&t<w.s+w.a+7){c.visible=true;const u=c.material.uniforms;u.p.value=clamp((t-w.s+1.5)/(w.a+1.5),0,1);u.o.value=(t<w.s+w.a?1:1-(t-w.s-w.a)/7)*(f.arm==='poings'?.22:0);u.c.value.set(teinte(f.i,f.arm)||(A.heavy?'#ff9d2e':MAIN));if(j.geste!==A&&t>=w.s&&!st.pause&&!w.bow){j.geste=A;const X=p.g.position.x,Y=p.g.position.y+1.2,a=A.m.y<0?1.57:A.m.y>0?-1.57:f.dir>0?0:3.14,R=(w.reach+w.rad)*S,k=teinte(f.i,f.arm)||MAIN;if(/lance|rapiere/.test(f.arm))perce(X+Math.cos(a)*R*.55,Y+Math.sin(a)*R*.55,a,R*.85,k,A.heavy?13:9);else if(f.arm!=='poings'&&f.arm!=='gants'){lune(X,Y,a,R*.92,k,A.heavy?18:13,f.dir)}else if(A.heavy)perce(X+Math.cos(a)*R*.5,Y+Math.sin(a)*R*.5,a,R*.8,k,9)}
      const r=(w.reach+w.rad)*S*1.12;const b=A.m.y<0?Math.PI/2:A.m.y>0?-Math.PI/2:0;c.position.set(p.g.position.x,p.g.position.y+1.15,.75);c.scale.set(r*f.dir,r,1);c.rotation.z=b*f.dir;c.rotation.x=-.22}}
    // images laissées derrière soi : esquive, sprint, salto, ruade, plongée
    if(!st.pause&&!calme&&!st.sec&&!f.stun&&(st.tick||0)!==j.tk){j.tk=st.tick||0;const viteV=f.dodge>0||A?.el2&&A.t<14||f.plonge,moyen=f.course||j.dbl>4&&!Y.vole;if(viteV&&j.tk%3===0||moyen&&j.tk%6===0)JU.ombre(p,f.ev>0?AURA[j.cle]:EQUIPE[f.i],viteV?13:9)}
    if(k>.3&&!st.pause&&!f.stun){const X=p.g.position.x,H=p.g.position.y;if(f.course){if(Math.random()<k*.7)trait.jet(X-f.dir*rnd(.2,1.4),H+rnd(.2,2.4),rnd(-.6,.6),-f.dir*rnd(.12,.26),0,rnd(8,14),.028,new T.Color('#ffffff'),0,.98);if(Math.random()<k*.45)fumee.jet(X-f.dir*.4,H+.1,rnd(-.3,.3),-f.dir*.06,rnd(.01,.04),0,rnd(20,34),rnd(.45,.8),gris,{a:.34,gr:1.7})}
      if(f.derape>0&&f.ground&&Math.random()<k*.8){fumee.jet(X+f.dir*.4,H+.08,rnd(-.3,.3),f.dir*.07,.02,0,24,.6,gris,{a:.4,gr:1.6});eclat.jet(X+f.dir*.35,H+.05,.1,f.dir*rnd(.04,.12),rnd(.02,.08),0,12,.12,orange,{g:.006})}
      if(f.plonge&&!f.ground&&Math.random()<k)trait.jet(X+rnd(-.5,.5),H+rnd(.6,2.8),rnd(-.3,.3),0,.16,12,.035,new T.Color(EQUIPE[f.i]).multiplyScalar(1.6),0,.97);
      if(f.wall&&!f.ground&&f.vy>1&&Math.random()<k*.7){fumee.jet(X+f.wall*.5,H+rnd(.2,1.6),.2,-f.wall*.03,.04,0,22,.45,gris,{a:.34,gr:1.5});eclat.jet(X+f.wall*.55,H+1.8,.3,-f.wall*rnd(.01,.06),rnd(.02,.09),0,12,.11,orange,{g:.006})}}
    // chaîne du grappin
    j.chaine.visible=j.croc.visible=!!f.hook;j.poids.visible=false;
    if(f.hook){p.main.R.getWorldPosition(v1);v2.set(wx(f.hook.x),wy(f.hook.y),0);const l=v1.distanceTo(v2),n=Math.min(70,Math.max(1,Math.floor(l/.24)));const a=Math.atan2(v2.y-v1.y,v2.x-v1.x);
      for(let i=0;i<n;i++){ob.position.lerpVectors(v1,v2,(i+.5)/n);if(f.hook.s==='out'&&!calme)ob.position.y+=Math.sin(i*.8+st.t*30)*.07;ob.rotation.set(i%2*1.57,0,0);ob.rotation.z=0;ob.quaternion.setFromAxisAngle(new T.Vector3(0,0,1),a).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),i%2*1.57));ob.updateMatrix();j.chaine.setMatrixAt(i,ob.matrix)}
      j.chaine.count=n;j.chaine.instanceMatrix.needsUpdate=true;j.croc.position.copy(v2);j.croc.rotation.z=a}
    // kusarigama : la chaîne lestée file jusqu'au bout de la zone de frappe, puis revient
    if(!f.hook&&A&&f.arm==='kusarigama'&&A.t>A.w.s*.35){const w=A.w,t=A.t+(st.sec?0:st.alpha),q=t<w.s?Math.pow((t/w.s-.35)/.65,2.2):t<w.s+w.a?1:clamp(1-(t-w.s-w.a)/(w.r*.7),0,1);if(q>.04){const R=(w.reach+w.rad*.8)*S*q,h=A.m.y,X=p.g.position.x+(h?0:f.dir*R)+(h>0&&f.ground?f.dir*R:0),Y=p.g.position.y+(h<0?1.8+R:h>0?(f.ground?.6:1.1-R):1.4);p.main.R.getWorldPosition(v1);v2.set(X,Y,.15);const l=v1.distanceTo(v2),n=Math.min(70,Math.max(1,Math.floor(l/.22))),a=Math.atan2(v2.y-v1.y,v2.x-v1.x);j.chaine.visible=true;
      for(let i=0;i<n;i++){const u=(i+.5)/n;ob.position.lerpVectors(v1,v2,u);ob.position.y+=Math.sin(u*3.14)*(1-q)*.7+Math.sin(u*9+t*.9)*.05*(1-q*.6);ob.quaternion.setFromAxisAngle(v3.set(0,0,1),a).multiply(qK.setFromAxisAngle(v3.set(1,0,0),i%2*1.57));ob.updateMatrix();j.chaine.setMatrixAt(i,ob.matrix)}j.chaine.count=n;j.chaine.instanceMatrix.needsUpdate=true;j.poids.visible=true;j.poids.position.copy(v2);if(q>.9&&!st.pause)eclat.jet(v2.x,v2.y,v2.z,0,0,0,7,.5,new T.Color(A.heavy?'#ff9a3a':EQUIPE[f.i]).multiplyScalar(1.5),{a:.7})}}
    // traînées
    if(k>.3){if(f.stun>12){fumee.jet(p.g.position.x+rnd(-.2,.2),p.g.position.y+1.2+rnd(-.3,.3),-.3,0,.012,0,rnd(20,32),.8,gris,{a:.26,gr:1.5});const V=Math.hypot(f.vx,f.vy);if(V>12)for(let i=0;i<2;i++)trait.jet(p.g.position.x+rnd(-.5,.5),p.g.position.y+1.2+rnd(-.8,.8),rnd(-.3,.3),-f.vx*S*.25,f.vy*S*.25,16,.045,orange,0,.98)}
      if(f.dodge>0)eclat.jet(p.g.position.x+rnd(-.3,.3),p.g.position.y+rnd(.2,2.2),.1,0,0,0,14,.4,new T.Color(EQUIPE[f.i]))}
  }

  // ---- armes au sol et projectiles ----
  const TYPES=['epee','faux','hache','lance','dagues','arc','gants','kusarigama','trident','ancre','rapiere','guitare','fleau','piolet','bombe',...Object.keys(OBJETS)],depot=[],proj=[],moules={};
  const centre=(k,c)=>{let h=moules[k];if(!h){const m=k==='bombe'?bombe():OBJETS[k]?OBJETS[k]():arme(k,c),b=new T.Box3().setFromObject(m),q=b.getCenter(new T.Vector3());h=moules[k]=new T.Group();m.position.sub(q);h.add(m);h.scale.setScalar(k==='ancre'?1.6:OBJETS[k]?2.1:1.75)}return h.clone()}; // un seul exemplaire fabriqué, puis copié
  const sortir=(g,k)=>{if(!g.m[k]){g.m[k]=centre(k,'#ffb52e');g.add(g.m[k])}return g.m[k]};
  for(let i=0;i<8;i++){const g=new T.Group();g.m={};
    const h=new T.Sprite(new T.SpriteMaterial({map:tDoux,color:new T.Color('#ffc24a'),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));h.scale.setScalar(3.4);g.add(h);g.halo=h;
    const f=new T.Mesh(new T.CylinderGeometry(.55,.55,9,20,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying float b;void main(){u=uv;b=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying float b;void main(){gl_FragColor=vec4(1.6,1.05,.35,pow(1.-u.y,2.6)*pow(b,3.)*.15);}'}));f.position.y=4.1;g.add(f);g.f=f;g.visible=false;sc.add(g);depot.push(g)}
  for(let i=0;i<16;i++){const g=new T.Group();g.m={};const t=fleche('#ffe08a');t.scale.setScalar(1.9);t.rotation.z=-Math.PI/2;g.m.trait=new T.Group();g.m.trait.add(t);
    for(const k in g.m)g.add(g.m[k]);g.visible=false;sc.add(g);proj.push(g)}
  function objets(st,k){
    depot.forEach((g,i)=>{const o=st.items[i];g.visible=!!o&&!(o.land&&o.t>720&&o.t%16<8);if(!g.visible)return;sortir(g,o.arm);for(const n in g.m)g.m[n].visible=n===o.arm;g.position.set(wx(o.x),wy(o.y)+(o.land?1.25+Math.sin(st.t*2.6)*.1:.7),0);const h=g.m[o.arm];h.rotation.set(0,st.t*1.8,o.arm==='bombe'||OBJETS[o.arm]?0:-.5);if(o.drop&&!o.land)h.rotation.z=st.t*12;g.f.visible=!o.drop||o.land;const pr=!SECONDE[o.arm]&&st.F.some(f=>f.dead<=0&&Math.abs(f.x-o.x)<70&&o.y>f.y-122&&o.y<f.y+30);g.scale.setScalar(pr?1.16:1);g.halo.material.opacity=(pr?.55:.20)+.07*Math.sin(st.t*(pr?9:4))});
    proj.forEach(g=>g.visible=false);const pris=new Set();
    for(const s of st.shots){if(s.genre&&(s.genre!=='obj'||s.obj==='flaque'))continue;const n=s.arm||s.obj||'trait',g=proj.find(g=>!pris.has(g));if(!g)continue;if(n!=='trait')sortir(g,n);pris.add(g);g.visible=true;for(const x in g.m)g.m[x].visible=x===n;g.position.set(wx(s.x),wy(s.y),0);g.rotation.z=s.arm?-s.t*.45*Math.sign(s.vx||1):s.obj?(s.colle>=0?0:-s.t*(s.obj==='shuriken'||s.obj==='boomerang'?.9:.22)*Math.sign(s.vx||1)):Math.atan2(-s.vy,s.vx);if(s.obj==='shuriken'||s.obj==='boomerang')g.rotation.x=-.5;else g.rotation.x=0;if(n==='trait'){const c=new T.Color(s.pw?'#ffd35a':teinte(s.o,'arc')).multiplyScalar(2),z=s.pw?.34:.16;if(!st.pause)for(let i=0;i<(s.pw?4:2);i++)eclat.jet(wx(s.x)-Math.cos(g.rotation.z)*rnd(0,1.2),wy(s.y)-Math.sin(g.rotation.z)*rnd(0,1.2)+rnd(-.05,.05),0,0,0,0,s.pw?16:10,rnd(z*.5,z),c,{f:1})}g.scale.setScalar(s.pw?2.1:n==='trait'?1.25:s.colle>=0?1+.10*Math.max(0,Math.sin(s.t*(.25+(s.t-s.n)*.006))):1);
      if(st.pause)continue;const c=EQUIPE[s.o];eclat.jet(g.position.x,g.position.y,0,0,0,0,9,s.arm?.8:s.obj?.3:.34+.3*(s.q||0),new T.Color(s.q>=1?'#ffd35a':c).multiplyScalar(1.4),{a:.7})}
  }

  // ---- caméra ----
  let W=1,H=1,dist=34;const cible=new T.Vector3(0,3,0),pos=new T.Vector3(0,6,40),vc=new T.Vector3(),vp=new T.Vector3();
  const tan=Math.tan(15*Math.PI/180);
  function camera(st,k){
    let d,x,y,h=.1,lat=0,vit=.08;
    if(st.gel){const f=st.F[st.gel-1];x=wx(f.x);y=wy(f.y)+1.6;d=11;h=.03;lat=f.dir*.24;vit=.2}
    else if(st.fin){const f=st.F[st.fin-1];x=wx(f.x)+(W>800?1.35:0);y=wy(f.y)+(W>800?1.45:-1.1);d=W>800?9.6:17;h=.02;lat=-.18+Math.sin(st.t*.3)*.08;vit=calme?1:.09}
        else{const a=st.F.filter(f=>f.dead<=0),l=a.length?a:[{x:640,y:400}];const xs=l.map(f=>clamp(f.x,-140,1420)),ys=l.map(f=>clamp(f.y-35,-230,830));
      const x0=Math.min(...xs,540),x1=Math.max(...xs,740),y0=Math.min(...ys,395),y1=Math.max(...ys,520);
      const larg=(x1-x0+310)*S,haut=(y1-y0+225)*S;d=clamp(Math.max(haut/(2*tan),larg/(2*tan*cam.aspect)),17.5,64);x=wx((x0+x1)/2);y=wy((y0+y1)/2)+d*tan*.27;if(st.F.some(f=>f.sp&&!f.sp.q))d=Math.max(d,26);lat=-x*.006;h=.022+.05*clamp((d-24)/26,0,1);vit=calme?1:.062;
      if(st.intro>0&&!calme){const q=clamp(1-(st.intro-(st.alpha||0))/96,0,1),e=q*q*(3-2*q);d=lerp(41,d,e);y=lerp(y+3.1,y,e);lat+=lerp(-.20,0,e);h=lerp(.075,h,e);vit=1}} // l'arène se découvre, puis la caméra plonge sur les combattants
    d*=1-.045*zoom;zoom*=Math.pow(.90,k);const q=1-Math.pow(1-vit,k);dist+=(d-dist)*Math.max(q,zoom*.25);vc.set(x,y,0);cible.lerp(vc,q);
    vp.set(cible.x+Math.sin(lat)*dist,cible.y+dist*h,Math.cos(lat)*dist);pos.lerp(vp,vit===1?1:1-Math.pow(1-Math.min(1,vit*2.2),k));cam.position.copy(pos);
    if(secousse>.01&&!calme&&tremble){cam.position.x+=rnd(-1,1)*secousse*.42;cam.position.y+=rnd(-1,1)*secousse*.42}secousse*=Math.pow(.82,k);
    cam.lookAt(cible);
  }

  // ---- image ----
  const comp=new EffectComposer(rr,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));
  // un seul pixel invalide suffit, une fois étalé par le halo lumineux, à noircir tout l'écran : on les neutralise ici
  for(const t of [comp.renderTarget1,comp.renderTarget2]){t.depthTexture=new T.DepthTexture(4,4);t.depthTexture.type=T.UnsignedIntType}
  const encre=new ShaderPass({uniforms:{tDiffuse:{value:null},tP:{value:null},px:{value:new T.Vector2(1e-3,1e-3)},pr:{value:new T.Vector2(.5,900)},fo:{value:1},al:{value:0},ce:{value:new T.Color('#1a1238')}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse,tP;uniform vec2 px,pr;uniform float fo,al;uniform vec3 ce;varying vec2 u;
    float P(vec2 q){float d=texture2D(tP,q).x;return pr.x*pr.y/(pr.y-d*(pr.y-pr.x));}
    void main(){vec4 c=texture2D(tDiffuse,u);if(any(isnan(c))||any(isinf(c)))c=vec4(.3,.3,.35,1.);c.rgb=clamp(c.rgb,0.,30.);
     if(fo>.01){float p=P(u);if(p<230.){vec2 h=vec2(px.x,0.),v=vec2(0.,px.y);float a=1./P(u+h),b=1./P(u-h),e=1./P(u+v),f=1./P(u-v),m=1./p; // en 1/profondeur, une surface plane reste plane : seuls les bords et les plis ressortent
      float k=(abs(a+b-2.*m)+abs(e+f-2.*m))*p;float t=smoothstep(.0045,.014,k)*(1.-smoothstep(70.,190.,p)*.7);float fe=step(c.a,.75);t*=mix(1.,.16,fe);float l=dot(c.rgb,vec3(.3,.59,.11));t*=1.-smoothstep(1.2,2.6,l);c.rgb=mix(c.rgb,c.rgb*.16+ce*.05,t*.86*fo);}}
     gl_FragColor=vec4(c.rgb,al>.5?c.a:1.);}`});comp.addPass(encre);{const rd=encre.render.bind(encre);encre.render=(r,w,q,...z)=>{encre.uniforms.tP.value=q.depthTexture;rd(r,w,q,...z)}}
  const eclatP=new UnrealBloomPass(new T.Vector2(4,4),.20,.62,1.25);comp.addPass(eclatP);const finale=new ShaderPass(passeFinale()),FU=finale.uniforms;comp.addPass(finale);
  let fige=null,niveau=0,lent=0,vues=0,auto=true,imp=0;
  const MOB=document.documentElement.classList.contains('tact'),POINTS=MOB?[1.6e6,1.1e6,.8e6,.62e6,.5e6]:[5e6,3.4e6,2.1e6,2.08e6,1.45e6],LISSE=MOB?[4,4,2,2,2]:[4,4,4,4,2],OMBRE=MOB?[1536,1536,1536,1024,1024]:[2048,2048,1536,1024,1024],PERIODE=MOB?[1,1,2,2,3]:[1,2,2,3,3];if(MOB)rr.shadowMap.type=T.PCFShadowMap;
  function taille(){W=innerWidth;H=innerHeight;const pr=Math.min(devicePixelRatio||1,2,Math.sqrt(POINTS[niveau]/Math.max(1,W*H)));rr.setPixelRatio(pr);rr.setSize(W,H,false);comp.setPixelRatio(pr);comp.setSize(W,H);{const g=Math.max(1,H*pr/860);encre.uniforms.px.value.set(g/(W*pr),g/(H*pr))}cam.aspect=W/H;FU.asp.value=W/H;cam.updateProjectionMatrix();for(const k in semis)semis[k].material.uniforms.hp.value=H*pr/720;
    fumee.o.material.uniforms.k.value=eclat.o.material.uniforms.k.value=H*pr/(2*tan)}
  function qualite(n){n=Math.max(0,Math.min(4,n));if(n===niveau&&qualite.ok)return;qualite.ok=true;niveau=n;for(const t of [comp.renderTarget1,comp.renderTarget2]){const l=MOB&&t===comp.renderTarget1?0:LISSE[n];if(t.samples!==l){t.samples=l;t.dispose()}}const o=OMBRE[n];if(sol.shadow.mapSize.x!==o){sol.shadow.mapSize.set(o,o);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}fige=null;taille()}
  // en automatique : dès que les images arrivent en retard sur ce que l'écran peut montrer, on allège d'un cran
  let but=16.7,surNiveau=null,bon=0,haut=1; // bon : images d'affilée à la bonne vitesse ; haut : meilleur cran que cet ordinateur tient
  function surveiller(ms,seuil){if(!auto||document.hidden||ms>(MOB?700:200))return;if(MOB)ms=Math.min(ms,120);vues++;if(vues<(MOB?8:25))return;lent=lent?lent*.95+ms*.05:ms;if(lent<but*1.07)bon++;if(vues>(MOB?26:75)&&lent>Math.max(but*1.17,but+1.3)*seuil&&niveau<4){qualite(niveau+(MOB&&lent>but*1.6?2:1));haut=niveau;bon=vues=0;lent=0;surNiveau?.(niveau,haut)}}
  // ---- arènes : chargées à la demande, deux gardées en mémoire ----
  const lieux=new Map(),enCours={};let ici=null,amb='';
  function lieu(n,avance){if(lieux.has(n))return Promise.resolve(lieux.get(n));return enCours[n]||(enCours[n]=chargerLieu({id:n,...ARENES.find(a=>a.id===n).decor},rr,avance).then(L=>{L.d=ARENES.find(a=>a.id===n).decor;L.fines=ARENES.find(a=>a.id===n).fines;L.vie=creerVie(n,L,{eclat,fumee,bruit});sc.add(L.M);lieux.set(n,L);delete enCours[n];for(const [k,q] of lieux)if(lieux.size>(MOB?1:2)&&k!==n&&k!==amb){sc.remove(q.M);q.vie.liberer();q.liberer();lieux.delete(k)}return L}).catch(e=>{delete enCours[n];throw e}))}
  async function ambiance(n,avance){const L=await lieu(n,avance);amb=n;ici=L;poserAmb(n,L);if(studio){const s=studio;studio='';entrerStudio(s)}return L}
  function poserAmb(n,L){sc.environment=L.env.tex;sc.environmentIntensity=1.1;for(const [k,q] of lieux)q.M.visible=k===n;const a=ARENES.find(q=>q.id===n),d=a.decor,X=L.X;
    sol.color.set(d.soleilC);sol.intensity=d.soleilI*X;sol.position.set(...d.soleil).normalize().multiplyScalar(45);sol.shadow.radius=d.adoucir||1.4;
    const h=L.env.haut,b=L.env.bas,k=Math.PI*1.75;hemi.color.setRGB(h[0]*k,h[1]*k,h[2]*k);hemi.groundColor.setRGB((b[0]*.7+h[0]*.3)*k,(b[1]*.7+h[1]*.3)*k,(b[2]*.7+h[2]*.3)*k);hemi.intensity=1;
    const s=new T.Color(d.soleilC).multiplyScalar(d.soleilI*X*.72/Math.PI);{const L3=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722,cl=new T.Color(d.soleilC),C=[cl.r,cl.g,cl.b].map((v,i)=>v*d.soleilI*X/Math.PI+1.75*(h[i]*.6+b[i]*.4)),l=L3(C);eclairage.g.value.set(...C.map(v=>clamp(2.35*lerp(v/l,1,.42)/v,.5,3)));{const q=.42/Math.max(.02,L3(h));eclairage.k.value.setRGB(...h.map(v=>lerp(v*q,.42,.25)))}
      const c=[s.r+h[0]*1.45,s.g+h[1]*1.45,s.b+h[2]*1.45].map((v,i,a)=>lerp(v,Math.max(...a),.38)),m=Math.max(...c),q=Math.max(.95,Math.min(m,1.12))/m;visage0=c.map(v=>v*q);teinteVisage(enScene?visage0.map(v=>Math.min(1.25,v*1.32)):visage0)}
    for(const k in semis)semis[k].visible=false;const m=semer(d.semis);m.visible=true;m.material.uniforms.l.value.setRGB(...(d.semis[0]==='petale'?[s.r+h[0],s.g+h[1],s.b+h[2]]:[1,1,1]));eclatP.strength=d.lueur||.17;{const [o,c,k,q]=d.ton||['#ffffff','#ffffff'];FU.om.value.set(o);FU.ha.value.set(c);FU.co.value=k||1.36;FU.sa.value=q||1.26}taille();
    a.anneaux.forEach((q,i)=>sceaux[i].position.set(wx(q.x),wy(q.y),0));for(let i=a.anneaux.length;i<3;i++)sceaux[i].position.y=-999}
  // ---- studio : de vrais combattants, éclairés et ombrés, posés dans un décor peint. Un seul dessin, sans arène derrière. ----
  const LUM={bambous:{p:[6,13,-9],c:'#fff4d4',i:11,h:[2.25,2.25,2.0],b:[1.35,1.7,1.15],g:[.92,.95,.86],k:[.8,.9,.5],o:'#1c2c14'},temple:{p:[10,10,-7],c:'#ffcf98',i:11.5,h:[2.35,1.75,2.3],b:[1.9,1.15,1.2],g:[.95,.86,.92],k:[1.1,.62,.34],o:'#2a1030'},the:{p:[9,12,-7],c:'#fff0cc',i:11,h:[2.2,2.15,2.4],b:[1.8,1.5,1.4],g:[.92,.92,.95],k:[.9,.8,.6],o:'#3a2030'},podium:{p:[-6,12,9],c:'#ffe9c0',i:9.5,h:[1.9,1.75,2.7],b:[1.5,1.2,1.7],g:[.9,.9,1],k:[.7,.6,1.1],o:'#0c0824'}};
  let studio='';const fondsS={},plan=new T.Mesh(new T.PlaneGeometry(70,40),new T.ShadowMaterial({opacity:.5}));plan.rotation.x=-Math.PI/2;plan.position.y=.004;plan.receiveShadow=true;plan.material.depthWrite=false;plan.visible=false;sc.add(plan);
  function entrerStudio(id){if(studio===id)return;studio=id;const l=LUM[id];if(ici)ici.M.visible=false;air.visible=false;recul.visible=false;plan.visible=id!=='podium';plan.material.color.set(l.o);sol.position.set(...l.p).normalize().multiplyScalar(45);sol.color.set(l.c);sol.intensity=l.i;hemi.color.setRGB(...l.h);hemi.groundColor.setRGB(...l.b);hemi.intensity=1;eclairage.g.value.set(...l.g);eclairage.k.value.setRGB(...l.k);teinteVisage([1.12,1.08,1.05]);
    FU.om.value.set('#f6f2ff');FU.ha.value.set('#ffffff');FU.co.value=1.36;FU.sa.value=1.26;FU.vi.value=0;encre.uniforms.al.value=1;FU.fo.value=1;rr.setClearAlpha(0);rr.shadowMap.needsUpdate=true}
  function sortirStudio(){if(!studio)return;fige=null;studio='';plan.visible=false;air.visible=true;if(ici)ici.M.visible=true;encre.uniforms.al.value=0;FU.fo.value=0;FU.vi.value=.16;rr.setClearAlpha(1);cam.clearViewOffset();cam.aspect=W/H;cam.updateProjectionMatrix();if(ici)poserAmb(amb,ici);rr.shadowMap.needsUpdate=true}
  function cadrerStudio(s){const f=fondsS[s.fond]||(fondsS[s.fond]=(()=>{const t=new T.TextureLoader().load(s.fond);t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t})()),q=s.cadre();FU.tF.value=f;FU.uF.value.set(W/q.width,H/q.height,-q.left/q.width,(q.bottom-H)/q.height);cam.aspect=q.width/q.height;cam.setViewOffset(q.width,q.height,-q.left,-q.top,W,H)}
  // l'arrivée d'un combattant dans le studio : souffle de poussière, onde et trait de lumière à sa couleur
  function atterrir(x,y,z,c){const C=new T.Color(c).multiplyScalar(2);onde(x,y+.08,2.6,c,20,true);flash(x,y+1.2,2.6,c,9);for(let i=0;i<22;i++){const a=rnd(0,6.28),w=rnd(.05,.17);fumee.jet(x+Math.cos(a)*.3,y+.12,z+Math.sin(a)*.3,Math.cos(a)*w,rnd(.005,.03),Math.sin(a)*w*.5,rnd(20,38),rnd(.5,1.0),blanc,{a:.55,gr:1.8});if(i%2)trait.jet(x,y+rnd(.1,.9),z+.3,Math.cos(a)*rnd(.1,.24),rnd(.05,.26),rnd(14,26),.04,C)}}

  taille();addEventListener('resize',taille);
  // reflet de la scène dans l'eau : une seconde prise de vue, symétrique, à demi-résolution
  const mir=new T.PerspectiveCamera(),rMir=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),mPl=new T.Plane(),mV=new T.Vector4(),mQ=new T.Vector4();let tic=0;
  function reflet(){const e=ici?.flaques||ici?.mer;if(!e)return;const U=e.u||e.material.uniforms,on=niveau<=1&&!MOB;U.uR.value=on?1:0;if(!on)return;if(niveau===1&&U.tR.value&&(tic=(tic+1)%3))return;const fin_=niveau?.32:.5; // le reflet coûte cher : une image sur trois, en plus petit
    const w=Math.max(8,W*rr.getPixelRatio()*fin_|0),h=Math.max(8,H*rr.getPixelRatio()*fin_|0);if(rMir.width!==w||rMir.height!==h)rMir.setSize(w,h);const y=e.u?e.y:e.position.y;
    cam.updateMatrixWorld();mir.position.set(cam.position.x,2*y-cam.position.y,cam.position.z);v1.set(0,0,-1).transformDirection(cam.matrixWorld);v1.y*=-1;v2.set(0,1,0).transformDirection(cam.matrixWorld);v2.set(-v2.x,v2.y,-v2.z).negate();mir.up.set(0,1,0);v1.add(mir.position);mir.lookAt(v1);mir.updateMatrixWorld();mir.projectionMatrix.copy(cam.projectionMatrix);
    U.mR.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mir.projectionMatrix).multiply(mir.matrixWorldInverse);
    mPl.set(v3.set(0,1,0),-y-.02).applyMatrix4(mir.matrixWorldInverse);mV.set(mPl.normal.x,mPl.normal.y,mPl.normal.z,mPl.constant);const p=mir.projectionMatrix;mQ.set((Math.sign(mV.x)+p.elements[8])/p.elements[0],(Math.sign(mV.y)+p.elements[9])/p.elements[5],-1,(1+p.elements[10])/p.elements[14]);mV.multiplyScalar(2/mV.dot(mQ));p.elements[2]=mV.x;p.elements[6]=mV.y;p.elements[10]=mV.z+1;p.elements[14]=mV.w;
    const caches=[];for(const o of [...(e.L||[e]),JU.G,air,fumee.o,eclat.o,trait.o,...sceaux,...ombres,...J.flatMap(j=>[j.rond,j.nom]),recul])if(o.visible){o.visible=false;caches.push(o)}const au=rr.shadowMap.autoUpdate,nu=rr.shadowMap.needsUpdate;rr.shadowMap.autoUpdate=false;rr.shadowMap.needsUpdate=false;
    rr.setRenderTarget(rMir);rr.clear();rr.render(sc,mir);rr.setRenderTarget(null);rr.shadowMap.autoUpdate=au;rr.shadowMap.needsUpdate=nu;for(const o of caches)o.visible=true;U.tR.value=rMir.texture}
  // téléphone : les ombres du décor sont calculées une seule fois par arène, puis gardées. Les combattants ont leur rond d'ombre au sol.
  function figerOmbres(){if(fige===ici)return;fige=ici;const L=[];sc.traverseVisible(o=>{if(o.isMesh&&o.castShadow)L.push(o)});const decor=new Set();ici.M.traverse(o=>decor.add(o));const D=L.filter(o=>!decor.has(o));for(const o of D)o.castShadow=false;const c=rr.getRenderTarget();rr.shadowMap.needsUpdate=true;rr.setRenderTarget(rChaud);rr.render(sc,cam);rr.setRenderTarget(c);for(const o of D)o.castShadow=true}
  function dessiner(){if(!studio)reflet();eclatP.enabled=niveau<(MOB?1:3)&&!studio;comp.render()} // en automatique, seule la finesse baisse : l'image ne change pas d'aspect en plein combat
  const JU=creerJutsus({sc,cam,J,FU,eclat,trait,fumee,flash,onde,entaille,rayons,secouer:v=>{secousse=Math.max(secousse,v)},CHARS,AURA,calme});
  function effets(k,st){
    if(suites.length){const S0=suites;suites=[];for(const q of S0)(q.d-=k)<=0?q.f():suites.push(q)}
    const kp=st.sec?k*.25:k;fumee.avance(kp);eclat.avance(kp);trait.avance(kp);for(const m of eclairs)if(m.visible){m.userData.v-=k;const u=m.userData.v/m.userData.m;m.visible=u>0;m.material.uniforms.p.value=clamp(u,0,1)}for(const m of chiffres)if(m.visible){const u=m.userData;u.v-=k;const q=1-u.v/u.m;m.visible=u.v>0;u.vy*=Math.pow(.93,k);m.position.x+=u.vx*k;m.position.y+=u.vy*k;const s=u.s*(q<.12?.6+q/.12*.75:1.35-.35*Math.min(1,(q-.12)/.12))*clamp(dist*.032,.7,1.5);m.scale.set(s*1.71,s,1);m.material.opacity=clamp((1-q)*3,0,1)}
    for(const m of flashs)if(m.visible){m.userData.v-=k;const u=m.userData.v/m.userData.m;m.visible=u>0;m.scale.setScalar(m.userData.s*(1.25-.45*u));m.material.opacity=clamp(u*1.5,0,1)}
    for(const m of ondes)if(m.visible){m.userData.v-=k;const u=m.userData.v/m.userData.m;m.visible=u>0;m.scale.setScalar(m.userData.s*(1-u*u)+.05);m.material.opacity=clamp(u*u,0,1)*.55}
    for(const m of colonne)if(m.visible){m.userData.v-=k;m.visible=m.userData.v>0;m.material.uniforms.p.value=clamp(m.userData.v/26,0,1);m.material.uniforms.t.value=st.t}
  }
  // ---- scènes des menus : les combattants posés dans l'arène, filmés librement ----
  const troupe={},echecs={};let derniers=[],enScene=false,visage0=null;
  const lampe=new T.DirectionalLight('#fff1e0',0);sc.add(lampe,lampe.target);
  function scene(s,ms){if(!ici)return;fige=null;if(s.studio)entrerStudio(s.studio.id);else sortirStudio();const k=Math.min(4,ms/16.67)*(s.v??1),dt=k/60,st={t:s.t,sec:false,tick:s.t*60|0};
    surveiller(ms,1.25);
    if(!enScene){enScene=true;recul.visible=false;cacher();JU.cacher();if(visage0)teinteVisage(visage0.map(v=>Math.min(1.25,v*1.32)));for(const g of [...depot,...proj,...sceaux])g.visible=false}
    temps.value=s.t;if(!studio&&ici.mob&&ici.fines[0]?.mv)ici.mob.position.x=wx((ici.fines[0].x0+ici.fines[0].x1)/2+decalage(ici.fines[0],st.tick));if(!studio)ici.vie.maj(s.t,k,H*rr.getPixelRatio()/720);
    rr.shadowMap.autoUpdate=PERIODE[niveau]===1;if(PERIODE[niveau]>1&&(imp=(imp+1)%PERIODE[niveau])===0)rr.shadowMap.needsUpdate=true;choc*=Math.pow(.9,k);FU.ab.value=calme?0:choc*.6;FU.ce.value.set(.5,.5);FU.fl.value=0;FU.t.value=s.t%10;FU.gr.value+=(0-FU.gr.value)*.2;
    if(MOB)derniers=s.acteurs.map(a=>leModele(a.cle));const vus=new Set();for(const a of s.acteurs){const id=a.id+a.cle;vus.add(id);let q=troupe[id];if(MOB){usage[leModele(a.cle)]=performance.now();if(!charge(a.cle)){if(!(echecs[a.cle]>performance.now()))amener(a.cle).then(()=>elaguer(new Set(derniers),4)).catch(()=>{echecs[a.cle]=performance.now()+4000});continue}}if(!q){q=troupe[id]=Object.assign(new Pantin(a.cle,'#ffffff',.5),{neuf:true});q.tr0=[new Trainee(),new Trainee()];q.tr0.forEach(t=>sc.add(t.o));q.om=new T.Mesh(ombres[0].geometry,ombres[0].material.clone());q.om.rotation.x=-Math.PI/2;q.om.renderOrder=1;sc.add(q.om);sc.add(q.g)}
      const reveil=!q.g.visible||q.neuf;q.g.visible=q.om.visible=true;q.neuf=false;if(a.peau&&q.peau!==a.peau){q.peau=a.peau;q.tenue=null}if(q.tenue!==a.arme)q.arme(a.arme||'');q.jouer(a.clip,a.v??1,a.temps??null,a.boucle??true);if(reveil){q.net();if(q.cape)q.cape.neuf=true}q.fondre(1-Math.pow(1-(a.fondu??.16),k));q.visage(a.hum||'');
      q.g.position.set(a.x,a.y||0,a.z||0);q.pivot.position.y=1.4;q.pivot.rotation.z=a.penche||0;q.corps.position.y=-1.4;q.corps.rotation.y=a.ry||0;q.deuxMains=a.deux!==false;q.tir=a.tir||null;q.flasher(a.flash||0);q.maj(dt,{k,sol:(a.y||0)<=(a.sol||0)+.01,tension:0});const h=Math.max(0,(a.y||0)-(a.sol||0));q.om.position.set(a.x,.035+(a.sol||0),(a.z||0)+.05);if(!studio&&a.sol)a.sol=0;q.om.scale.set(1.9+h*.2,1.2+h*.12,1);q.om.material.opacity=clamp(.6-h*.1,.08,.6);
      const L=LONG[a.arme]||.2,c=new T.Color(a.trace||AURA[a.cle]).multiplyScalar(1.25);['R','L'].forEach((m,i)=>{if(!a.trace||i&&!/dagues|gants/.test(a.arme)){q.tr0[i].vide();return}q.main[m].updateWorldMatrix(true,false);v2.set(0,L*.25,0).applyMatrix4(q.main[m].matrixWorld);v1.set(0,L,0).applyMatrix4(q.main[m].matrixWorld);q.tr0[i].ajoute(v2,v1,true,c)})}
    for(const id in troupe)if(!vus.has(id)&&troupe[id].g.visible){const q=troupe[id];q.g.visible=q.om.visible=false;q.tr0.forEach(t=>t.vide())}
    effets(k,st);const c=s.cam;let f=c.f||30;if(studio)cadrerStudio(s.studio);else if(cam.aspect<1.25)f=Math.min(70,f*1.25/cam.aspect*.9);if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}cam.position.set(...c.p);if(secousse>.01&&!calme&&tremble){cam.position.x+=rnd(-1,1)*secousse*.5;cam.position.y+=rnd(-1,1)*secousse*.5}secousse*=Math.pow(.86,k);cam.lookAt(...c.c);if(c.roulis)cam.rotateZ(c.roulis);JU.maj({F:[],shots:[],t:s.t},k);s.fx?.(JU.libre,troupe,k);dessiner()}
  function finScene(){if(!enScene)return;enScene=false;JU.cacher();if(visage0)teinteVisage(visage0);for(const id in troupe){const q=troupe[id];q.g.visible=q.om.visible=false;q.tr0.forEach(t=>t.vide())}for(const g of sceaux)g.visible=true;cam.fov=30;cam.updateProjectionMatrix()}
  function rendre(st,ms){
    sortirStudio();finScene();recul.visible=true;recul.material.uniforms.o.value+=((st.fin?0:.20)-recul.material.uniforms.o.value)*.08;
    const k=Math.min(4,ms/16.67)*(st.pause?0:st.lent||1),dt=st.pause||st.sec?0:k/60;
    // la qualité baisse d'elle-même si l'ordinateur peine
    surveiller(ms,1);
    if(!ici)return;temps.value=st.t;if(ici.mob&&ici.fines[0]?.mv)ici.mob.position.x=wx((ici.fines[0].x0+ici.fines[0].x1)/2+decalage(ici.fines[0],(st.tick||0)+(st.pause?0:st.alpha)));
    ici.vie.maj(st.t,st.pause?0:k,H*rr.getPixelRatio()/720,!st.pause&&!st.demo);
    for(const g of sceaux){g.children.forEach(m=>{if(m.userData.v)m.rotation.z=st.t*m.userData.v});g.scale.setScalar(1+.03*Math.sin(st.t*2+g.position.x))}
    // ombres : une image sur deux quand l'ordinateur peine
    rr.shadowMap.autoUpdate=PERIODE[niveau]===1;if(MOB)rr.shadowMap.autoUpdate=false;else if(PERIODE[niveau]>1&&(imp=(imp+1)%PERIODE[niveau])===0)rr.shadowMap.needsUpdate=true;choc*=Math.pow(.86,k);v3.copy(choqueEn).project(cam);FU.ab.value=calme?0:choc*.22;FU.ce.value.set(v3.x*.5+.5,v3.y*.5+.5);FU.fl.value=0;FU.t.value=st.t%10;FU.gr.value+=((st.ralenti>0?.5:0)-FU.gr.value)*.2;
    if(!st.F.length)cacher();else for(let i=st.F.length;i<4;i++)if(J[i].p?.g.visible||J[i].nom.visible||J[i].rond.visible)cacheUn(J[i],i);st.F.forEach((f,i)=>{const j=J[i];changer(j,st.cles[i]);if(j.p.peau!==st.peaux?.[i]){j.p.peau=st.peaux?.[i];j.p.tenue=null}if((st.fin&&st.fin-1!==i)){j.p.g.visible=j.rond.visible=j.nom.visible=j.cr.visible=j.chaine.visible=j.croc.visible=j.poids.visible=ombres[i].visible=false;j.tr.forEach(t=>t.vide());return}animer(j,f,st,k,dt)});
    objets(st,k);camera(st,k);JU.maj(st,k);effets(k,st);if(MOB)figerOmbres();dessiner();
  }
  const cacheUn=(j,i)=>{ombres[i].visible=false;j.tr.forEach(t=>t.vide());if(j.p)j.p.g.visible=false;for(const o of [j.rond,j.nom,j.cr,j.chaine,j.croc,j.poids])o.visible=false};
  function cacher(){J.forEach(cacheUn)}
  let tremble=1;const reglages=o=>{tremble=o.secousse?1:0;if(o.qualite!==undefined&&o.qualite>=0){auto=false;qualite({0:0,1:2,3:4}[o.qualite]??2)}else{if(!auto||!qualite.ok){haut=o.nivHaut??1;qualite(o.nivAuto??2)};auto=true;vues=0;lent=0}};
  function ecran(x,y){const v=new T.Vector3(wx(x),wy(y),0).project(cam);return{x:(v.x*.5+.5)*W,y:(-v.y*.5+.5)*H}}
  // Tout ce qui peut apparaître pendant un combat est dessiné une fois, en tout petit et hors de l'écran, dans le même genre d'image que le vrai rendu.
  // Sinon la carte graphique prépare chaque effet au moment où il sort : une saccade au premier ultime, au premier jutsu, à la première chute.
  const rChaud=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,samples:4});
  function prechauffer(){sortirStudio();const caches=[],coupes=[],vides=[],pris=new Set();
    for(const [k,q] of lieux)if(k!==amb)pris.add(q.M); // l'arène gardée en mémoire n'a rien à faire là
    const parcours=o=>{if(pris.has(o)||o.isLight)return;if(!o.visible){caches.push(o);o.visible=true}if(o.frustumCulled){coupes.push(o);o.frustumCulled=false}if(o.isInstancedMesh&&!o.count){vides.push(o);o.count=1}for(const e of o.children)parcours(e)};
    try{JU.preparer()}catch(e){}parcours(sc);for(const t of JU.images)rr.initTexture(t);const c=rr.getRenderTarget(),au=rr.shadowMap.autoUpdate,nu=rr.shadowMap.needsUpdate;
    try{rr.shadowMap.needsUpdate=true;rr.setRenderTarget(rChaud);rr.render(sc,cam)}catch(e){console.error(e)}
    rr.setRenderTarget(c);rr.shadowMap.autoUpdate=au;rr.shadowMap.needsUpdate=nu;for(const o of caches)o.visible=false;for(const o of coupes)o.frustumCulled=true;for(const o of vides)o.count=0}

  // ---- illustrations des combattants ----
  // déjà dessinées, livrées en images : plus rien à calculer au démarrage
  async function illustrations(){const u=n=>new URL(`./${n}.webp`,import.meta.url).href,out={armes:{}};for(const n in FICHES)out[n]={regard:u('regard-'+n)};for(const n of TYPES)out.armes[n]=u('icone-'+n);return out}
  async function portraits(avance=()=>{}){
    const c=document.createElement('canvas'),q=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});q.toneMapping=T.NeutralToneMapping;q.toneMappingExposure=1;q.shadowMap.enabled=true;q.shadowMap.type=T.PCFSoftShadowMap;
    const s=new T.Scene(),g=new T.PMREMGenerator(q);s.environment=g.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.4;
    s.add(new T.HemisphereLight('#dbe8ff','#6b4a4a',1.1));const a=new T.DirectionalLight('#fff1dc',3.3);a.position.set(-3,5,5);a.castShadow=true;a.shadow.mapSize.set(2048,2048);a.shadow.bias=-.0006;a.shadow.normalBias=.02;Object.assign(a.shadow.camera,{left:-3,right:3,top:4,bottom:-1});a.shadow.radius=4;s.add(a);
    const b=new T.DirectionalLight('#8fc4ff',2.6);b.position.set(4,3,-4);s.add(b);const d=new T.DirectionalLight('#ff9a7a',1.4);d.position.set(-4,1,-3);s.add(d);
    const out={},k=new T.PerspectiveCamera(22,1,.1,50),t=new T.Vector3();const im=(w,h,px,py,pz,ly,ty='image/webp')=>{q.setSize(w,h,false);k.aspect=w/h;k.position.set(px,py,pz);k.lookAt(px,ly,0);k.updateProjectionMatrix();q.render(s,k);return c.toDataURL(ty,.9)};teinteVisage([1,1,1]);
    for(const n in FICHES){const F=FICHES[n],p=new Pantin(n,'#ffffff',.6);const po=(a,ti,ar,ry,h)=>{p.arme(ar);p.jouer(a,1,ti);p.net();p.dy=0;p.corps.rotation.y=ry;p.visage(h);if(p.cape)p.cape.neuf=true;for(let i=0;i<45;i++)p.maj(i?0:.0001,{k:1,tension:0});p.cl=2};
      s.add(p.g);po(F.pose[0],F.pose[1],F.arme,F.ry,'');const plein=im(900,900,0,1.75,10.2,1.62);
      p.os.J_Bip_C_Head.getWorldPosition(t);po('idle-subtle',.2,'',.32,'colere');p.os.J_Bip_C_Head.getWorldPosition(t);const buste=im(300,300,t.x,t.y+(n==='morgane'?.32:.16),n==='morgane'?3.9:3.1,t.y+(n==='morgane'?.26:.1)),regard=im(1100,400,t.x,t.y+.17,1.75,t.y+.15);out[n]={plein,buste,regard};p.liberer();avance(Object.keys(out).length/Object.keys(FICHES).length);await new Promise(r=>setTimeout(r,0))}
    s.traverse(o=>{if(o.isDirectionalLight)o.castShadow=false});const armes={};s.environmentIntensity=1.5;for(const n of TYPES){const h=centre(n,'#ffb52e');h.rotation.z=n==='bombe'||OBJETS[n]?0:-.75;h.rotation.y=n==='arc'?1.4:0;const b=new T.Box3().setFromObject(h).getSize(t);h.scale.multiplyScalar(2.1/Math.max(b.x,b.y));s.add(h);armes[n]=im(160,160,0,0,5.5,0);s.remove(h)}s.environmentIntensity=.55;out.armes=armes;
    teinteVisage(null);s.traverse(o=>{if(o.isDirectionalLight)o.shadow?.map?.dispose()});q.dispose();q.forceContextLoss();
    return out;
  }
  progres(1);
  const V_={combattants,atterrir,JU,sc,lieux,FU,rendre,scene,effet,impact:(...a)=>impact(...a),etincelle:(x,y,f=1)=>{for(const [s,l,g] of [[2.2,9,1.6],[1,14,2.4]])eclat.jet(x,y,1,0,0,0,l+f*3,s*(.7+f*.5),new T.Color('#ffcf8a').multiplyScalar(g),{f:1});const b=new T.Color('#ffb35a').multiplyScalar(2.6);for(let i=0;i<26+f*50;i++){const a=rnd(0,6.28),w=rnd(.06,.34)*(1+f*.6);trait.jet(x,y,rnd(.6,1.6),Math.cos(a)*w,Math.sin(a)*w,rnd(14,34),rnd(.014,.035),b)}secousse=Math.max(secousse,.18*f);choc=Math.max(choc,.5*f)},ecran,ambiance,lieu,prechauffer,portraits,illustrations,etiquettes,qualite,get niveau(){return niveau},cadence:(ms,f)=>{but=ms;surNiveau=f},equiper,rr,pantins:J,reglages};
  return V_;
}
