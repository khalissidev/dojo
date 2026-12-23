// Arènes en décor d'anime : géométrie fabriquée dans Blender, lumière précalculée puis réduite à trois tons francs,
// matières et lointains repeints à la gouache, ombres teintées. Le trait d'encre est ajouté dans vue.js. Chaque arène n'est chargée que lorsqu'on en a besoin.
import * as T from 'three';
const img=u=>new Promise((ok,non)=>new T.TextureLoader().load(new URL(u,import.meta.url).href,ok,undefined,()=>non(new Error('image '+u))));
const octets=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const gonfler=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
const TEX={};const tex=(n,srgb)=>TEX[n]||(TEX[n]=img(`./m-${n}.webp`).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t}));
export const temps={value:0};
const BRUIT=`float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){return (n2(p.xy+p.z*1.7)+n2(p.yz+p.x*1.3+7.)+n2(p.zx+p.y*1.9+13.))/3.;}`;
const VOILE=`float dv=length(vW-cameraPosition);float vo=1.-exp(-max(0.,dv-uB.x)*uB.y);`;

function matiere(d,m,A,lm,env){
  const o=new T.MeshLambertMaterial({color:'#fff',side:T.DoubleSide,shadowSide:T.DoubleSide});
  if(m.emit){const tn={value:new T.Vector3(...m.tint).multiplyScalar(m.emit*A.X)};(A.lampes[d.m]||(A.lampes[d.m]=[])).push({u:tn,b:tn.value.clone()});const e=new T.MeshBasicMaterial({color:'#fff',map:m.c||null});e.onBeforeCompile=s=>{Object.assign(s.uniforms,A.u,{tn,uT:temps});s.vertexShader='attribute vec4 col;varying vec3 vC,vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvC=col.rgb*col.rgb*2.5;vW=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader='uniform float uT;uniform vec3 tn,uV;uniform vec2 uB;varying vec3 vC,vW;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight=diffuseColor.rgb*tn*vC*(.955+.045*sin(uT*4.7+dot(floor(vW*.8),vec3(3.1,1.7,5.3))));${VOILE}outgoingLight=mix(outgoingLight,uV,vo);\n#include <opaque_fragment>`)};e.customProgramCacheKey=()=>'lampe'+!!m.c;return e}
  if(m.c){o.map=m.c;if(m.alpha)o.alphaTest=.5}
  const u={uL:{value:lm},ls:{value:A.ls},tn:{value:new T.Vector3(...m.tint)},we:{value:m.wet||0},br:{value:m.metal>.3||m.rough!==null&&m.rough<.5?1:0}};
  const D={};if(d.lm>=0)D.LM=1;if(m.alpha)D.FEUILLE=1;if(m.wet)D.MOUILLE=1;if(m.wet&&A.flaques){D.MIROIR=1;Object.assign(u,A.flaques.u)}if(m.tissu)D.TISSU=1;if(m.nei)D.NEIGE=1;o.defines={...o.defines,...D};
  o.onBeforeCompile=s=>{Object.assign(s.uniforms,A.u,u,{uT:temps});
    s.vertexShader='attribute vec4 col;attribute vec4 lit;attribute vec2 uv2;uniform float uT;varying vec3 vC,vW,vL,vWN;varying vec2 vU2,vU1;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vC=col.rgb*col.rgb*2.5;vL=lit.rgb;vU2=uv2;vU1=uv;
      #ifdef FEUILLE
      {float a=position.x*.35+position.z*.3+uT*1.3;transformed+=vec3(sin(a)+.5*sin(a*2.7+uv.x*3.),.35*sin(a*1.7),.6*cos(a*1.3))*.05*(.4+uv.y);}
      #endif
      #ifdef TISSU
      {float w=min(uv.y*1.25,6.);transformed.z+=(sin(position.x*1.9+uT*2.5+position.y*.8)*.05+sin(position.x*4.3-uT*3.6+position.y)*.02)*w;} // le vent, plus fort en bas du tissu
      #endif
      vW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);`);
    s.fragmentShader=`uniform float uT;
#ifdef MIROIR
uniform sampler2D tR;uniform mat4 mR;uniform float uR,uY;
#endif
uniform sampler2D uL;uniform float ls,we,br,aX;uniform vec3 tn,uV,aO,aM,aC,aF;uniform vec4 aP;uniform vec2 uB;uniform float uEX;uniform vec2 uP;varying vec3 vC,vW,vL,vWN;varying vec2 vU2,vU1;float flaque=0.;vec3 iL;\n${BRUIT}\n`+s.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        #ifdef FEUILLE
        diffuseColor.rgb=textureLod(map,vMapUv,6.).rgb*mix(vec3(1.),textureLod(map,vMapUv,2.).rgb*2.,.18);
        #endif
        diffuseColor.rgb*=tn*vC;
        #ifdef MOUILLE
        flaque=we*smoothstep(.50,.515,n2(vW.xz*.23+3.)*.65+n2(vW.xz*.9)*.35)*smoothstep(.6,.95,vWN.y);
        #endif`)
      .replace('#include <lights_fragment_maps>',`
        #ifdef LM
        iL=pow(texture2D(uL,vU2,2.4).rgb,vec3(2.2))*ls; // un peu floue : pas de taches dans les aplats
        #else
        iL=pow(vL,vec3(2.2))*ls;
        #endif`)
      .replace('#include <opaque_fragment>',`
        {vec3 alb=pow(max(diffuseColor.rgb,vec3(.0005)),vec3(aP.z)); // couleurs de gouache : plus claires, plus vives
         float ga=dot(alb,vec3(.3,.59,.11));alb=max(vec3(0.),mix(vec3(ga),alb,aP.w));
         vec3 E=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.0005)),T_=iL+E;float v=dot(T_,vec3(.3,.59,.11))/aP.x;
         vec3 te=T_/max(dot(T_,vec3(.3,.59,.11)),1e-4);te=mix(vec3(1.),clamp(te,.35,2.2),aP.y);
         float pin=(n2(vW.xy*1.9+vW.z*1.3)+.5*n2(vW.xy*vec2(5.,2.2)+vW.z*3.7)-.75)*.06; // le bord des ombres suit le pinceau
         #ifdef FEUILLE
         // feuillage : des masses, pas des feuilles. Le dessus prend la lumière, le dessous s'enfonce
         float m1=n2(vW.xy*.62+vW.z*.5),m2=n2(vW.xy*1.6-vW.z*.9+7.);v=.22+.72*m1+.26*m2+.16*clamp(v,0.,1.6)-.12;pin=0.;alb=mix(alb,aF*ga*1.7,step(.01,aF.g)*.9);
         float a1=smoothstep(.46,.54,v)*.7+.3,a2=smoothstep(.76,.83,v);
         #else
         v+=pin;float a1=smoothstep(.17,.27,v),a2=smoothstep(.58,.70,v);
         #ifdef NEIGE
         a2=smoothstep(.30,.95,v);a1=smoothstep(.05,.45,v); // la neige diffuse : ses ombres restent douces
         #endif
         #endif
         float bl=smoothstep(.36,.62,min(alb.r,min(alb.g,alb.b)));vec3 to=mix(mix(aO,mix(aO,aM,.45),bl),mix(aM,aC,a2),a1);to*=mix(.90,1.10,smoothstep(0.,1.3,v)); // un souffle de dégradé dans chaque aplat
         outgoingLight=alb*to*te*aX;
         if(br>.5){vec3 Vv=normalize(cameraPosition-vW);float f=dot(reflect(-Vv,normalize(vWN)),normalize(vec3(-.35,.75,.55)));outgoingLight+=alb*aC*aX*smoothstep(.80,.82,f)*.9;} // éclat net sur le métal et la laque
        }
        #ifdef MIROIR
        if(uR>.5&&vWN.y>.9){vec4 q=mR*vec4(vW.x,uY,vW.z,1.);vec2 e=vec2(sin(vW.z*5.+uT*1.1)*.0009,0.);vec3 rf=textureLod(tR,clamp(q.xy/q.w+e,.002,.998),.6).rgb;outgoingLight=mix(outgoingLight,min(rf,vec3(3.))*vec3(.82,.9,1.08),flaque*.62);outgoingLight+=aC*aX*.35*flaque*step(.985,n2(vec2(vW.x*1.4,vW.z*9.)));}
        #endif
        #ifdef NEIGE
        {vec3 q=vW*9.;vec3 c=floor(q);float h=h2(c.xz+c.y*7.1);vec2 f=abs(fract(q.xz)-.5);float g=step(.985,h)*step(f.x+f.y,.10+.08*sin(uT*2.+h*900.));outgoingLight+=vec3(.9,.97,1.05)*g*aX;} // petits éclats de neige
        #endif
        {float ar=smoothstep(-1.3,-4.6,vW.z);outgoingLight=mix(outgoingLight,outgoingLight*aM+uV*.10,ar*uP.x*1.4);} // l'arrière-plan prend l'air du lieu
        ${VOILE}outgoingLight=mix(outgoingLight,uV,vo);\n#include <opaque_fragment>
        #ifdef FEUILLE
        gl_FragColor.a=.5; // marque pour le trait : pas d'encre dans les feuilles
        #endif`)};
  o.customProgramCacheKey=()=>'anime'+Object.keys(D).join();return o}

// lumière d'ambiance (reflets) : panorama rendu depuis la scène, remis en lumière réelle
function panorama(t,sc,rr){const c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0);const p=x.getImageData(0,0,c.width,c.height).data,n=c.width*c.height,f=new Float32Array(n*4);
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){const a=(j*c.width+i)*4,b=((c.height-1-j)*c.width+i)*4;for(let k=0;k<3;k++)f[b+k]=Math.pow(p[a+k]/255,2.2)*sc;f[b+3]=1}
  const d=new T.DataTexture(f,c.width,c.height,T.RGBAFormat,T.FloatType);d.mapping=T.EquirectangularReflectionMapping;d.minFilter=d.magFilter=T.LinearFilter;d.needsUpdate=true;const g=new T.PMREMGenerator(rr),r=g.fromEquirectangular(d);
  let h=[0,0,0],b=[0,0,0],nh=0,nb=0;for(let i=0;i<n;i++){const y=(i/c.width|0)/c.height;const w=Math.sin(y*Math.PI);const q=y>.5?h:b;for(let k=0;k<3;k++)q[k]+=Math.min(f[i*4+k],3)*w;if(y>.5)nh+=w;else nb+=w}
  g.dispose();d.dispose();return{rt:r,tex:r.texture,haut:h.map(v=>v/nh),bas:b.map(v=>v/nb)}}

export async function charger(d,rr,avance=()=>{}){
  const n=d.id,M=await import(`./arene-${n}.js`);avance(.3);const I=M.info,b=await gonfler(octets(M.geo));avance(.45);
  const lms=[...new Set(I.parts.map(p=>p.lm).filter(v=>v>=0))];const [loin,envT,...LM]=await Promise.all([img(`./arene-${n}-loin.webp`),img(`./arene-${n}-env.webp`),...lms.map(i=>img(`./arene-${n}-lm${i}.webp`))]);avance(.7);
  for(const t of LM){t.flipY=true;t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.anisotropy=4}
  await Promise.all(Object.values(I.mats).filter(m=>m.tex).map(async m=>{[m.c,m.nt]=await Promise.all([tex(m.tex+'_c',true),null])}));avance(.9);
  const X=Math.pow(2,d.expo),E=panorama(envT,12*X,rr),G=new T.Group(),A={d,X,ls:I.ls*X,u:{uV:{value:new T.Color(d.voile[0]).multiplyScalar((d.voile[3]||1)*X)},uB:{value:new T.Vector2(d.voile[2],d.voile[1])},aF:{value:new T.Color(d.anime?.f||'#000')},aX:{value:X*(d.anime?.x||1)},aO:{value:new T.Color(d.anime?.o||'#4a4a9a')},aM:{value:new T.Color(d.anime?.m||'#b0a8d8')},aC:{value:new T.Color(d.anime?.c||'#fff4e0')},aP:{value:new T.Vector4((d.anime?.ref||.5)*X,d.anime?.te??.6,d.anime?.g||.70,d.anime?.s||1.12)},uEX:{value:1},uP:{value:new T.Vector2(...(d.recul||[.16,.16]))}},lampes:{},flaques:d.flaques?{y:0,L:[],u:{tR:{value:null},mR:{value:new T.Matrix4()},uR:{value:0},uY:{value:0}}}:null};const TY={uint16:Uint16Array,int16:Int16Array,int8:Int8Array,uint8:Uint8Array,uint32:Uint32Array};
  const blancs=n=>{const a=new Uint8Array(n*4);return new T.BufferAttribute(a,4,true)};
  const MOB=new T.Group();G.add(MOB);
  for(const p of I.parts){const L=p.o.map(([o,t],i)=>{const C=TY[t],k=i===p.o.length-1?p.i:p.n*(i===2||(i===3&&p.lm>=0)?2:4);return new C(b.buffer,b.byteOffset+o,k)});const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(decode(L[0],p),3));g.setAttribute('normal',new T.BufferAttribute(L[1],4,true));const uv=new Float32Array(p.n*2);for(let i=0;i<uv.length;i++)uv[i]=L[2][i]/32767*p.us;g.setAttribute('uv',new T.BufferAttribute(uv,2));
    if(p.lm>=0){g.setAttribute('uv2',new T.BufferAttribute(L[3],2,true));g.setAttribute('lit',blancs(p.n))}else{if(TISSU.has(p.m))lisser(L[0],L[3],p.n);g.setAttribute('lit',new T.BufferAttribute(L[3],4,true));g.setAttribute('uv2',new T.BufferAttribute(new Uint8Array(p.n*2),2,true))}
    g.setAttribute('col',new T.BufferAttribute(L[4],4,true));g.setIndex(new T.BufferAttribute(L[5],1));const m=I.mats[p.m],me=new T.Mesh(g,matiere(p,m,A,p.lm>=0?LM[lms.indexOf(p.lm)]:null,E.tex));if(m.wet&&A.flaques)A.flaques.L.push(me);me.castShadow=!m.emit&&!p.mob;me.receiveShadow=!m.emit;me.frustumCulled=true;if(p.mob){MOB.add(me);me.frustumCulled=false}else G.add(me)}
  // décor lointain peint, sur un plan à 130 unités
  loin.colorSpace=T.NoColorSpace;loin.anisotropy=4;loin.wrapS=T.MirroredRepeatWrapping;const y0=d.eau??d.bas??-14,y1=80,HW=145;
  const pl=new T.Mesh(new T.PlaneGeometry(700,260),new T.ShaderMaterial({depthWrite:false,uniforms:{t:{value:loin},b:{value:new T.Vector4(HW,y0,y1,6*X*(d.anime?.l||1))}},vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D t;uniform vec4 b;varying vec3 p;void main(){vec2 u=vec2(p.x/(2.*b.x)+.5,(p.y-b.y)/(b.z-b.y));gl_FragColor=vec4(pow(texture2D(t,vec2(u.x,clamp(u.y,.001,.999))).rgb,vec3(2.2))*b.w,1.);}'}));pl.position.set(0,60,-130);pl.renderOrder=-5;G.add(pl);
  let mer=null;if(d.eau!==undefined)G.add(mer=eau(d,loin,E,A,y0,y1,HW));
  // nappes de brume : elles dérivent lentement devant le décor lointain et fondent les raccords
  for(const [i,[z,b0,h,al,c]] of (d.nappes||[]).entries()){const m=new T.Mesh(new T.PlaneGeometry(520,h),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:temps,c:{value:c?new T.Color(c).multiplyScalar((d.voile[3]||1)*X):A.u.uV.value},p:{value:new T.Vector4(b0,h,al,i*17.3)}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`uniform float uT;uniform vec3 c;uniform vec4 p;varying vec3 w;${BRUIT}float f(vec2 q){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(q);q=q*2.03+vec2(1.7,9.2);a*=.5;}return s;}
    void main(){float v=(w.y-p.x)/p.y;vec2 q=vec2(w.x*.022+uT*.018+p.w,w.y*.075-uT*.006+p.w);float n=f(q+f(q*1.7)*.9);float a=p.z*smoothstep(0.,.32,v)*pow(1.-smoothstep(0.,1.,v+.42*(n-.5)),1.35)*(.55+.75*n);if(a<.004)discard;gl_FragColor=vec4(c,min(a,.96));}`}));m.position.set(0,b0+h/2,z);m.renderOrder=3+i;m.userData.brume=true;G.add(m)}
  G.visible=false;avance(1);return{M:G,env:E,mob:MOB,X,mer,lampes:A.lampes,flaques:A.flaques,liberer(){G.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});for(const t of [loin,...LM])t.dispose();E.rt.dispose();if(document.documentElement.classList.contains('tact'))for(const m of Object.values(I.mats))m.c?.dispose?.()}}}
// tissus : la lumière est calculée point par point, on la répartit entre voisins pour qu'elle glisse sans damier
const TISSU=new Set(['drap','toile','cuir']);
function lisser(P,C,n){const c=v=>v*v*.00392,M=new Map(),k=i=>(P[i*4]>>5)*4194304+(P[i*4+1]>>5)*2048+(P[i*4+2]>>5);const F=[1,6];
  for(const d of F){M.clear();const K=i=>d===1?k(i):((P[i*4]/(32*d))|0)*4194304+((P[i*4+1]/(32*d))|0)*2048+((P[i*4+2]/(32*d))|0);for(let i=0;i<n;i++){const q=K(i);let s=M.get(q);if(!s)M.set(q,s=[0,0,0,0]);for(let j=0;j<3;j++)s[j]+=c(C[i*4+j]);s[3]++}for(let i=0;i<n;i++){const s=M.get(K(i));for(let j=0;j<3;j++)C[i*4+j]=Math.sqrt((s[j]/s[3]*(d===1?1:.6)+c(C[i*4+j])*(d===1?0:.4))/.00392)}}}
function decode(a,p){const n=p.n,f=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)f[i*3+k]=a[i*4+k]/65535*p.sp[k]+p.lo[k];return f}

// eau : vagues fines, reflet du décor lointain et du ciel, écume contre les pilotis
function eau(d,loin,E,A,y0,y1,HW){const m=new T.ShaderMaterial({uniforms:{...A.u,t:{value:loin},b:{value:new T.Vector4(HW,y0,y1,6*A.X*(d.anime?.l||1))},uT:temps,cf:{value:new T.Color(d.eauC).multiplyScalar(A.X)},so:{value:new T.Vector3(...d.soleil).normalize()},sc:{value:new T.Color(d.soleilC).multiplyScalar(d.soleilI*A.X)},ag:{value:d.vagues||1},tR:{value:null},mR:{value:new T.Matrix4()},uR:{value:0},om:{value:new T.Vector4(...(d.ombre||[11.6,-9.2,3.2,1]))}},
  vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform sampler2D t,tR;uniform mat4 mR;uniform float uR;uniform vec4 b,om;uniform float uT,ag;uniform vec3 cf,so,sc,uV;uniform vec2 uB;varying vec3 vW;${BRUIT}
   float H(vec2 p){float s=0.,a=.5;vec2 q=p*vec2(.32,.62);for(int i=0;i<4;i++){s+=a*(1.-abs(2.*n2(q+uT*vec2(.13,.21)*(1.+float(i)*.6))-1.));q=mat2(.8,.6,-.6,.8)*q*2.03+3.1;a*=.48;}return s;}
   void main(){vec3 V=cameraPosition-vW;float d=length(V);V/=d;float lo=1./(1.+d*d*.00022);vec2 e=vec2(.09+d*.0016,0.);float h=H(vW.xz),hx=H(vW.xz+e),hz=H(vW.xz+e.yx);vec3 N=normalize(vec3((h-hx)/e.x*.20*ag*lo,1.,(h-hz)/e.x*.20*ag*lo));
   vec3 R=reflect(-V,N);R.y=abs(R.y);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);
   vec3 rf;{float k=(-130.-vW.z)/min(R.z,-.02);vec2 p=vW.xy+R.xy*k;vec2 u=vec2(p.x/(2.*b.x)+.5,clamp((p.y-b.y)/(b.z-b.y),.0,.985));rf=pow(textureLod(t,u,2.).rgb,vec3(2.2))*b.w;}
   // la scène au-dessus assombrit l'eau et s'y reflète
   float so_=smoothstep(om.x+3.,om.x-2.,abs(vW.x+N.x*6.))*smoothstep(om.y-4.,om.y+1.,vW.z)*smoothstep(om.z+7.,om.z-1.,vW.z)*om.w*(1.-uR);rf=mix(rf,uV*.03,so_*.85);
   // reflet réel de l'arène, brisé par les vagues
   if(uR>.5){vec4 q=mR*vec4(vW.x,b.y,vW.z,1.);vec2 p=q.xy/q.w+N.xz*vec2(.10,.16)*(1./(1.+d*.02));p.y=clamp(p.y,.002,.998);p.x=clamp(p.x,.002,.998);rf=min(textureLod(tR,p,1.2).rgb,vec3(6.))*.96;}
   vec3 c=mix(cf*(1.-.5*so_),rf,clamp(fr*1.1+.06,0.,1.));c+=sc*pow(max(dot(R,so),0.),420.)*2.*(1.-so_);
   c+=vec3(.5)*uV*smoothstep(.80,.93,h)*.10*ag*lo;
   ${VOILE}c=mix(c,uV,vo*.8);gl_FragColor=vec4(c,1.);}`});
  const o=new T.Mesh(new T.PlaneGeometry(900,260),m);o.rotation.x=-Math.PI/2;o.position.set(0,y0,-0);o.renderOrder=-4;return o}
