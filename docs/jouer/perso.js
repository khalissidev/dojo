// Combattants : modèles anime VRoid (CC0), animés avec les gestes de Mesh2Motion (CC0) mélangés à des réactions physiques.
import DATA,{os as OSA,clips as CL} from './anims.js';
import * as T from 'three';
import {peindre as peindreArme,liberer as libererPeau} from './peaux.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {REPOS} from './gestes.js';
import {masque,casque,diademe,couronne,bonnet,hotte,OBJETS} from './arsenal.js';
import {arme,bombe,epauliere,brassard,plastron,ceinture,chapeau,aureole,aile,metal,fleche} from './armes.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// teintes : [sombre, moyen, clair] remplace les couleurs du tissu ou des cheveux ; null garde l'original
export const FICHES={
  nyra:{taille:2.85,cheveux:null,jambes:'#1b2456',arme:'dagues',pose:['dual-wield-combo',.95],ry:.45,cape:['#19c9c0','#0b5a86',.16,.62,'echarpe'],
    pieces:o=>[['J_Bip_L_UpperArm',epauliere('#27407a','#7df5ea','#39f3e2',.8),[-.02,.045,0],[0,0,.5]]]},
  rok:{taille:3.02,large:1.17,cheveux:['#5a0d08','#d8361a','#ff9b4a'],yeux:['#3a1406','#d9731c','#ffd070'],haut:['#0b090d','#1f1820','#4a3437'],bord:['#ffb52e',.035],bas:['#0d0b10','#2a2530','#4a4450'],jambes:'#1c1820',jbas:.1,arme:'gants',pose:['melee-hook',.17],ry:.35,cape:null,
    pieces:o=>[['J_Bip_L_UpperArm',epauliere('#5c3b2a','#ffb52e','#ff7a22',1.12),[-.025,.05,0],[0,0,.45]],['J_Bip_R_UpperArm',epauliere('#5c3b2a','#ffb52e','#ff7a22',1.12),[.025,.05,0],[0,0,-.45]],['J_Bip_C_Hips',ceinture('#3a2118','#ffb52e',.165),[0,.06,0],[0,Math.PI,0]],
      ['J_Bip_L_LowerLeg',brassard('#4a3126','#ffb52e',.24,.062),[0,-.34,0],[0,Math.PI,0]],['J_Bip_R_LowerLeg',brassard('#4a3126','#ffb52e',.24,.062),[0,-.34,0],[0,Math.PI,0]]]},
  aldric:{taille:3.08,cheveux:['#8a5a1c','#f0c25a','#fff3b8'],yeux:['#0b2a66','#2f86f0','#a8e4ff'],haut:['#16244f','#31569e','#7fa6e8'],bas:['#141a30','#2a3557','#4a5880'],jambes:'#1f2844',jbas:.1,cache:/Accessory/,arme:'epee',pose:['sword-attack',.30],ry:.5,cape:['#2358d6','#0f2a78',.2,.98],
    pieces:o=>[['J_Bip_L_UpperArm',epauliere('#c9d6ea','#ffc94d','#4db4ff',1.08),[-.025,.05,0],[0,0,.45]],['J_Bip_R_UpperArm',epauliere('#c9d6ea','#ffc94d','#4db4ff',1.08),[.025,.05,0],[0,0,-.45]],['J_Bip_C_UpperChest',plastron('#c9d6ea','#ffc94d','#4db4ff',1.12),[0,.0,-.135],[0,Math.PI,0]],['J_Bip_C_Hips',ceinture('#2a2f45','#ffc94d',.145),[0,.075,0],[0,Math.PI,0]],
      ['J_Bip_L_LowerArm',brassard('#c9d6ea','#ffc94d',.2,.045),[-.22,0,0],[0,Math.PI,Math.PI/2]],['J_Bip_R_LowerArm',brassard('#c9d6ea','#ffc94d',.2,.045),[.22,0,0],[0,Math.PI,-Math.PI/2]],['J_Bip_L_LowerLeg',brassard('#c9d6ea','#ffc94d',.3,.056),[0,-.37,0],[0,Math.PI,0]],['J_Bip_R_LowerLeg',brassard('#c9d6ea','#ffc94d',.3,.056),[0,-.37,0],[0,Math.PI,0]]]},
  morgane:{taille:2.85,cheveux:null,arme:'arc',pose:['two-hand-blast',.12],ry:.2,cape:['#3c1a78','#160a38',.15,.8],
    pieces:o=>[['J_Bip_C_Head',chapeau('#2a1458','#ffc94d'),[0,.17,.015],[.12,Math.PI,0]]]},
  nox:{taille:2.82,cheveux:['#120a1c','#3b2352','#a07ad0'],yeux:['#4a0616','#ff2f55','#ffb0b8'],haut:['#0b080e','#241a2c','#5d3a63'],bord:['#d3163a',.05],jambes:'#191320',jbas:.1,arme:'lance',pose:['staff-combo',.05],ry:.55,cape:['#b3122f','#3a0512',.15,.72],
    pieces:o=>[['J_Bip_R_UpperArm',epauliere('#2b2333','#ff3c5c','#ff3c5c',.86),[.02,.045,0],[0,0,-.5]],['J_Bip_C_Hips',ceinture('#1a1420','#ff3c5c',.118),[0,.085,0],[0,Math.PI,0]]]},
  seraphine:{taille:2.85,cheveux:null,haut:['#7d5a1e','#d9b25a','#fff0c4'],bord:['#a8722a',.03],jambes:'#fff4f6',souliers:['#8a5f1e','#e0b04a','#fff0b8'],arme:'hache',pose:['two-handed-horizontal-swing',.04],ry:.4,cape:null,
    pieces:o=>[['J_Bip_C_Head',aureole('#ffd76a'),[0,.27,.03],[.18,0,0]],['J_Bip_C_UpperChest',aile('#ffe9a8'),[.03,.02,.1],[0,-.5,0],'aile'],['J_Bip_C_UpperChest',aile('#ffe9a8'),[-.03,.02,.1],[0,Math.PI+.5,0],'aile']]},
  // à débloquer. base : modèle partagé avec un autre combattant, entièrement rhabillé
  kuro:{base:'aldric',taille:3.0,cheveux:['#08080c','#1d1d28','#5c6078'],yeux:['#2a2e3c','#c9d2ea','#ffffff'],haut:['#07070a','#16161d','#33343f'],bord:['#e8ecff',.02],bas:['#060608','#121218','#2a2b34'],jambes:'#0e0e13',jbas:.1,cache:/Accessory/,arme:'dagues',pose:['dual-wield-combo',.95],ry:.45,cape:['#0d0d14','#e8ecff',.15,.95,'echarpe'],
    pieces:o=>[['J_Bip_C_Head',masque('#111118','#dfe6ff'),[0,0,0],[0,0,0]],['J_Bip_L_UpperArm',epauliere('#1a1b24','#cfd6ea','#ffffff',.92),[-.02,.045,0],[0,0,.5]],['J_Bip_C_Hips',ceinture('#0b0b10','#cfd6ea',.143),[0,.075,0],[0,Math.PI,0]],['J_Bip_L_LowerArm',brassard('#1a1b24','#cfd6ea',.2,.043),[-.22,0,0],[0,Math.PI,Math.PI/2]],['J_Bip_R_LowerArm',brassard('#1a1b24','#cfd6ea',.2,.043),[.22,0,0],[0,Math.PI,-Math.PI/2]],['J_Bip_L_LowerLeg',brassard('#1a1b24','#8a90a8',.28,.055),[0,-.37,0],[0,Math.PI,0]],['J_Bip_R_LowerLeg',brassard('#1a1b24','#8a90a8',.28,.055),[0,-.37,0],[0,Math.PI,0]]]},
  zia:{taille:2.88,cheveux:['#5a0a4a','#ff4fb0','#ffc2ea'],yeux:['#063a4a','#19d3e8','#d6fbff'],haut:['#0c0a14','#1d1830','#4a3f74'],bord:['#19e3ff',.04],bas:['#14061c','#4a1460','#a03ac0'],jambes:'#15111f',jbas:.1,souliers:['#1a0a24','#ff4fb0','#ffe0f4'],arme:'guitare',pose:['two-handed-horizontal-swing',.04],ry:.45,cape:null,
    pieces:o=>[['J_Bip_C_Head',casque('#ff4fb0','#19e3ff'),[0,0,0],[0,Math.PI,0]],['J_Bip_R_UpperArm',epauliere('#1d1830','#ff4fb0','#19e3ff',.84),[.02,.045,0],[0,0,-.5]],['J_Bip_C_Hips',ceinture('#1a1420','#19e3ff',.118),[0,.085,0],[0,Math.PI,0]]]},
  yuki:{taille:2.92,cheveux:['#5f86a8','#cfe9f7','#ffffff'],yeux:['#0a3a6a','#4fc3ff','#e6faff'],haut:['#27507a','#8fc4e6','#f2fbff'],bord:['#ffffff',.045],bas:['#1a3a60','#5c9ac8','#d6f0ff'],jambes:'#dfeefa',jbas:.1,souliers:['#3a5a80','#a8d0ea','#ffffff'],arme:'lance',pose:['staff-combo',.05],ry:.5,cape:['#bfe6fa','#4a8fc0',.17,.98],
    pieces:o=>[['J_Bip_C_Head',diademe('#e8f4ff','#8fe0ff'),[0,.015,0],[0,0,0]],['J_Bip_L_UpperArm',epauliere('#dcecf8','#8fd4ff','#bff2ff',.88),[-.02,.045,0],[0,0,.5]],['J_Bip_R_UpperArm',epauliere('#dcecf8','#8fd4ff','#bff2ff',.88),[.02,.045,0],[0,0,-.5]],['J_Bip_C_Hips',ceinture('#e8f4ff','#8fd4ff',.118),[0,.085,0],[0,Math.PI,0]]]},
  flora:{taille:2.7,cheveux:['#6a2410','#e0632a','#ffc27a'],yeux:null,arme:'fleau',pose:['one-hand-slash-combo',.37],ry:.4,cape:['#4f8a3a','#22481e',.13,.62],
    pieces:o=>[['J_Bip_C_Head',couronne('#5fa83a','#d83a2a'),[0,.01,0],[0,0,0]],['J_Bip_L_UpperArm',epauliere('#6a4a26','#8fc94a','#ffd35a',.74),[-.02,.04,0],[0,0,.5]]]},
  // boutique
  klaus:{base:'rok',taille:3.0,large:1.08,cheveux:['#8d9db4','#e6edf6','#ffffff'],yeux:['#0c3a1e','#2fae5a','#c4ffd6'],haut:['#3a0407','#a30f17','#dd3532'],bord:['#f7fbff',.05],bas:['#2a0406','#8e0f16','#d8433f'],jambes:'#3a0a0c',jbas:.1,souliers:['#0c0a0c','#241c1c','#4a3c38'],arme:'piolet',pose:['one-hand-slash-combo',.37],ry:.4,cape:['#c4161e','#f7fbff',.17,.86],
    pieces:o=>[['J_Bip_C_Head',bonnet(),[0,0,0],[0,Math.PI,0]],['J_Bip_C_UpperChest',hotte(),[0,-.02,.17],[-.12,0,0]],['J_Bip_C_Hips',ceinture('#1a1416','#ffc94d',.158),[0,.07,0],[0,Math.PI,0]],['J_Bip_L_LowerLeg',brassard('#f7fbff','#e8c25a',.12,.066),[0,-.24,0],[0,Math.PI,0]],['J_Bip_R_LowerLeg',brassard('#f7fbff','#e8c25a',.12,.066),[0,-.24,0],[0,Math.PI,0]]]}};
export const modele=k=>FICHES[k].base||k;

// os du modèle, dans l'ordre des animations
const OS=['Hips','Spine','Chest','UpperChest','Neck','Head',...['L','R'].flatMap(c=>['Shoulder','UpperArm','LowerArm','Hand'].map(n=>c+'_'+n)),...['L','R'].flatMap(c=>['UpperLeg','LowerLeg','Foot','ToeBase'].map(n=>c+'_'+n))].map(n=>/^[LR]_/.test(n)?'J_Bip_'+n:'J_Bip_C_'+n);
const NO=OS.length,PAS=NO*4+3,IPS=30;let GE=null;
export const duree=n=>(CL[n][1]-1)/IPS;
const octets=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const dem=(q)=>{q.x=-q.x;q.z=-q.z;return q}; // le modèle regarde vers -Z, le squelette vers +Z

let rampe=null;const lumiere={value:new T.Color('#fff')};
// éclairage propre aux combattants : même niveau de lumière dans toutes les arènes (g), contre-jour venu du ciel (k)
export const eclairage={g:{value:new T.Vector3(1,1,1)},k:{value:new T.Color(0,0,0)}};
let vraie=[1,1,1];export const teinteVisage=c=>{if(c){lumiere.value.setRGB(...c);if(c[0]!==1||c[1]!==1)vraie=c}else lumiere.value.setRGB(...vraie)};
// au bord d'un triangle, l'antialiasing lit la texture un peu à côté : « centroid » l'oblige à rester dedans (sinon, points clairs sur les coutures)
const dedans=s=>{for(const [c,v] of [['uv_pars','vec2 vMapUv'],['normal_pars','vec3 vNormal']])for(const [k,e] of [['vertexShader','vertex'],['fragmentShader','fragment']])s[k]=s[k].replace(`#include <${c}_${e}>`,T.ShaderChunk[c+'_'+e].replace('varying '+v,'centroid varying '+v))};
function toon(tx,coul,R,{rest=null}={}){
  if(!rampe){rampe=new T.DataTexture(new Uint8Array([120,120,120,255,176,176,176,255,255,255,255,255,255,255,255,255]),4,1);rampe.minFilter=rampe.magFilter=T.NearestFilter;rampe.needsUpdate=true}
  const m=new T.MeshToonMaterial({map:tx||null,gradientMap:rampe,side:T.DoubleSide});
  const u=m.userData.u={uR:{value:new T.Color(coul)},uF:{value:0},a:{value:new T.Color(R?.[0]||0)},b:{value:new T.Color(R?.[1]||0)},c:{value:new T.Color(R?.[2]||0)},k:{value:R?1:0},j:{value:new T.Color(rest?.c||0)},bo:{value:new T.Color(rest?.b?.[0]||0)},by:{value:rest?.b?.[1]||-9},jy:{value:new T.Vector2(rest?.y0||9,rest?.y1||9)}};
  m.onBeforeCompile=s=>{dedans(s);Object.assign(s.uniforms,u,{uG:eclairage.g,uK:eclairage.k});s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
    s.fragmentShader='uniform vec3 uG,uK,uR,a,b,c,j;uniform float uF,k,by;uniform vec3 bo;uniform vec2 jy;varying vec3 vO;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      #ifdef USE_MAP
      {vec4 t0=textureLod(map,vMapUv,0.);if(distance(sqrt(sampledDiffuseColor.rgb),sqrt(t0.rgb))>.15)diffuseColor.rgb=diffuse*t0.rgb;} // couture : la couleur exacte, sans celle du morceau voisin
      #endif
      {float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));l=pow(l,.55);vec3 q=l<.5?mix(a,b,l*2.):mix(b,c,l*2.-1.);diffuseColor.rgb=mix(diffuseColor.rgb,q,k);
      if(vO.y<by)diffuseColor.rgb=bo;if(vO.y>jy.x&&vO.y<jy.y&&abs(vO.x)<.24)diffuseColor.rgb=j*(.8+.4*smoothstep(-.1,.1,-vO.z));}`)
      .replace('#include <opaque_fragment>',`outgoingLight*=uG;vec3 V=normalize(vViewPosition);float nv=gl_FrontFacing?1.-saturate(dot(normal,V)):0.;if(!gl_FrontFacing)outgoingLight*=.62;float rl=smoothstep(.7,.82,nv);outgoingLight+=uK*smoothstep(.56,.78,nv)*saturate(normal.y*.75+.42);outgoingLight+=uR*rl*.34*(.4+.6*saturate(normal.y+.4));{float L=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(L>.62)outgoingLight*=(.62+(L-.62)/(1.+(L-.62)*2.1))/L;}outgoingLight=mix(outgoingLight,vec3(1.5),uF);\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'toon';return m;
}
function visage(tx,mode){const m=new T.MeshBasicMaterial({map:tx||null,transparent:mode==='BLEND',alphaTest:mode==='MASK'?.5:mode==='BLEND'?.01:0,depthWrite:mode!=='BLEND'});const u=m.userData.u={uF:{value:0},uR:{value:new T.Color()},a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},k:{value:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{lu:lumiere});s.fragmentShader='uniform float uF,k;uniform vec3 lu,a,b,c;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.6);vec3 q=l<.5?mix(a,b,l*2.):mix(b,c,l*2.-1.);diffuseColor.rgb=mix(diffuseColor.rgb,q,k);diffuseColor.rgb*=lu;}').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,vec3(1.5),uF);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'visage';return m}
function contour(l=.0032){const m=new T.MeshBasicMaterial({color:'#1a0f1c',side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(normal)*${l};`)};m.customProgramCacheKey=()=>'contour'+l;return m}

const BASE={};
// sur téléphone, on ne garde en mémoire que les combattants utiles
export const charge=k=>!!BASE[modele(k)],charges=()=>Object.keys(BASE),leModele=k=>modele(k);
export function decharger(m){const B=BASE[m];if(!B)return;delete BASE[m];for(const k in B.tex)B.tex[k].dispose();B.scene.traverse(o=>{o.geometry?.dispose();o.skeleton?.dispose();for(const x of [].concat(o.material||[]))x.dispose()})}
export async function charger(k){k=modele(k);if(BASE[k])return;const A=(await import(`./perso-${k}.js`)).default;const g=await new GLTFLoader().parseAsync(octets(A.glb),'');const tex={};
  await Promise.all(Object.entries(A.tex).map(async([n,u])=>{const t=await new T.TextureLoader().loadAsync(u);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;tex[n]=t}));fusionner(g.scene);BASE[k]={scene:g.scene,tex}}
// Les modèles sont livrés en plus de cent morceaux : on regroupe ceux qui ont la même matière (dix fois moins d'appels de dessin)
function fusionner(sc){sc.updateMatrixWorld(true);const G=new Map();sc.traverse(n=>{if(!n.isSkinnedMesh||n.morphTargetInfluences?.length)return;const m=n.material,k=[m.name.replace(/ \(Instance\).*/,''),m.userData.t,m.color.getHexString(),m.transparent,m.alphaTest,n.bindMatrix.elements.map(v=>v.toFixed(3)).join()].join('|');if(!G.has(k))G.set(k,[]);G.get(k).push(n)});
  for(const L of G.values()){if(L.length<2)continue;const os=[],inv=[],num=new Map(),A={position:[],normal:[],uv:[],skinIndex:[],skinWeight:[]},I=[];let o=0;
    for(const n of L){const g=n.geometry,c=n.skeleton.bones.map((b,i)=>{if(!num.has(b)){num.set(b,os.length);os.push(b);inv.push(n.skeleton.boneInverses[i])}return num.get(b)}),N=g.attributes.position.count;
      for(const a in A){const s=g.attributes[a],k={position:3,normal:3,uv:2,skinIndex:4,skinWeight:4}[a];for(let i=0;i<N;i++)for(let q=0;q<k;q++){const v=s?s.getComponent(i,q):0;A[a].push(a==='skinIndex'?c[v]||0:v)}}
      if(g.index)for(let i=0;i<g.index.count;i++)I.push(g.index.getX(i)+o);else for(let i=0;i<N;i++)I.push(i+o);o+=N}
    const g=new T.BufferGeometry();for(const a in A)g.setAttribute(a,a==='skinIndex'?new T.Uint16BufferAttribute(A[a],4):new T.Float32BufferAttribute(A[a],{position:3,normal:3,uv:2,skinWeight:4}[a]));g.setIndex(I);const f=L[0],m=new T.SkinnedMesh(g,f.material);m.name=f.name;f.parent.add(m);m.position.copy(f.position);m.quaternion.copy(f.quaternion);m.scale.copy(f.scale);m.bind(new T.Skeleton(os,inv),f.bindMatrix);for(const n of L)n.removeFromParent()}}
export async function squelette(){if(GE)return;const b=octets(DATA);GE=new Int16Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())}

const q1=new T.Quaternion(),q2=new T.Quaternion(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3(),m1=new T.Matrix4();
export class Pantin{
  constructor(cle,coul='#fff',force=1){
    const F=this.F=FICHES[cle],B=BASE[modele(cle)];this.cle=cle;this.coulO=coul;this.coulA=coul==='#ffffff'?'#ffd35a':coul;this.mats=[];this.g=new T.Group();this.pivot=new T.Group();this.corps=new T.Group();this.g.add(this.pivot);this.pivot.add(this.corps);
    const o=this.o=clone(B.scene);this.corps.add(o);o.rotation.y=Math.PI;this.os={};o.updateMatrixWorld(true);
    o.traverse(n=>{this.os[n.name]=n});const b=n=>this.os[n];
    const rim=new T.Color(coul==='#ffffff'?coul:'#dfe4ff').multiplyScalar(coul==='#ffffff'?force:force*.55);const hy=b('J_Bip_C_Hips').getWorldPosition(v1).y,ky=b('J_Bip_L_LowerLeg').getWorldPosition(v2).y;const cont=contour(.0034),lots=[];
    o.traverse(n=>{if(n.isMesh)lots.push(n)});this.haut=0;this.faces=[];
    for(const n of lots){const N=n.material.name,tx=B.tex[n.material.userData.t],co=n.material.color,tr=n.material.transparent?'BLEND':n.material.alphaTest?'MASK':'';n.frustumCulled=false;let m;
      if(/EyeExtra/.test(N)||F.cache?.test(N)){n.visible=false;continue}
      if(/_FACE|_EYE|_Face_00_SKIN/.test(N)){m=visage(tx,/_Face_00_SKIN/.test(N)?'':tr);if(/Iris/.test(N)&&F.yeux){const u=m.userData.u;u.k.value=.85;u.a.value.set(F.yeux[0]);u.b.value.set(F.yeux[1]);u.c.value.set(F.yeux[2])}n.renderOrder=/Highlight/.test(N)?6:/Brow/.test(N)?5:/lash/.test(N)?4:/line/.test(N)?3:0;n.castShadow=/_Face_00_SKIN/.test(N)}
      else{const R=/HAIR/.test(N)?F.cheveux:/Tops/.test(N)?F.haut:/Bottoms/.test(N)?F.bas:/Shoes/.test(N)?F.souliers||F.bas||(F.haut&&['#0c0910','#2b1a2e','#8a2740']):null;
        m=toon(tx,rim,R,/Body/.test(N)&&F.jambes?{rest:{c:F.jambes,y0:F.jbas||ky-.16,y1:hy+.1}}:/Tops/.test(N)&&F.bord?{rest:{b:[F.bord[0],(n.geometry.computeBoundingBox(),n.geometry.boundingBox.min.y)+F.bord[1]]}}:{});if(tr==='MASK'||tr==='BLEND')m.alphaTest=.45;n.castShadow=n.receiveShadow=true;
        const c=n.clone();c.material=cont;c.castShadow=c.receiveShadow=false;c.isContour=true;n.parent.add(c);if(c.isSkinnedMesh)c.bind(n.skeleton,n.bindMatrix)}
      if(!m.userData.u.k.value)m.color.copy(co);n.material=m;this.mats.push(m);if(n.morphTargetInfluences)this.faces.push(n)}
    // repos
    this.repos={};for(const t of OS)this.repos[t]=b(t).getWorldQuaternion(new T.Quaternion()).premultiply(q1.set(0,1,0,0)); // dans le repère du modèle
    const H=b('J_Bip_C_Hips');this.hanche=H.position.clone();this.jambe=hy-b('J_Bip_L_Foot').getWorldPosition(v2).y;
    const bo=new T.Box3();b('J_Bip_C_Head').getWorldPosition(v1);this.h0=v1.y+.22;this.ech=F.taille/this.h0;o.scale.setScalar(this.ech);
    if(F.large){const l=F.large;b('J_Bip_C_UpperChest').scale.set(l,1.03,l);b('J_Bip_C_Neck').scale.set(1/l,.97,1/l);b('J_Bip_C_Head').scale.setScalar(.97);for(const c of 'LR')b(`J_Bip_${c}_LowerArm`).scale.set(1,1.14,1.14)}
    for(const [n,p,pos,rot,t] of F.pieces(this)){p.position.set(...pos);p.rotation.set(...rot);p.userData.t=t;p.userData.ry=rot[1];if(t==='aile')(this.ailes||(this.ailes=[])).push(p);b(n).add(p)}
    // armes
    this.armes={};this.main={};for(const c of 'LR'){const h=new T.Group();h.scale.setScalar(1.12);b(`J_Bip_${c}_Hand`).add(h);h.position.set(c==='L'?-.075:.075,-.012,0);this.main[c]=h;this.prise=this.prise||{};h.quaternion.copy(this.prise[c]=this.repos[`J_Bip_${c}_Hand`].clone().premultiply(q1.set(0,1,0,0)).invert().multiply(q2.setFromEuler(_e.set(Math.PI/2,0,0))))}
    this.forger('arc');for(const m of this.armes.arc)m.visible=false;
    // gestes : pistes mélangées, puis réactions physiques (ressorts) ajoutées par-dessus
    this.pistes=[];this.cour=null;this.Q=new Float32Array(PAS);this.choc={};for(const k of ['torse','tete','bras','bassin'])this.choc[k]={a:0,v:0,b:0,w:0};this.vac=0;
    // mèches, jupes : ressorts
    this.res=[];o.traverse(n=>{if((/^J_Sec_/.test(n.name)||/^HairJoint/.test(n.name))&&n.children.some(c=>c.isBone||c.isObject3D&&!c.isMesh)){const c=n.children.find(c=>!c.isMesh);if(!c||c.position.length()<.004)return;const h=/^Hair/.test(n.name);this.res.push({n,ax:c.position.clone().normalize(),l:c.position.length(),q:n.quaternion.clone(),r:h?.055:/Bust/.test(n.name)?.5:.11,d:h?.26:.34,g:h?.006:.01,t:null,p:null})}});
    if(F.cape)this.cape=new Cape(this,F.cape,rim);
    this.humeur='';this.cl=2;this.temps=Math.random()*9;this.jouer('idle-subtle');this.maj(.016);
  }
  // n : geste ; v : vitesse ; temps : instant imposé (coups calés sur les règles), sinon le geste avance seul
  jouer(n,v=1,temps=null,boucle=true){let c=this.cour;if(!c||c.n!==n){c=this.pistes.find(p=>p.n===n);if(!c){c={n,t:Math.random()*.01,w:this.cour?0:1};this.pistes.push(c)}else if(temps===null&&c.w<.2)c.t=0;this.cour=c}c.v=v;c.f=temps!==null;c.b=boucle;if(c.f)c.t=Math.min(temps,duree(n)-.001);return c}
  fondre(k){for(const p of this.pistes){const c=p===this.cour?1:0;p.w+=(c-p.w)*k;if(Math.abs(c-p.w)<.01)p.w=c}this.pistes=this.pistes.filter(p=>p.w>0||p===this.cour)}
  net(){this.pistes=[this.cour];this.cour.w=1}
  // secousse reçue : dir = sens horizontal du choc (écran), f = force 0..1, haut = touché à la tête
  // élan donné par le combattant lui-même : le buste s'arme puis se détend, les bras et le bassin suivent
  elan(v,w,b=0){const c=this.choc;c.torse.w+=w;c.bassin.w-=w*.55;c.torse.v+=v;c.bras.v+=v*1.3+b;c.tete.w-=w*.5}
  frapper(dx,dy,f,haut){const c=this.choc;c.torse.v+=dx*-9*f;c.tete.v+=dx*-(haut?26:12)*f;c.bras.v+=dx*-20*f;c.bassin.v+=dx*7*f;c.torse.w+=(Math.random()-.5)*9*f;c.tete.w+=(Math.random()-.5)*16*f}
  pose(dt){const Q=this.Q;Q.fill(0);let W=0;
    for(const p of this.pistes){if(!p.f)p.t+=dt*p.v;const [o,n]=CL[p.n],D=(n-1)/IPS;let t=p.b&&!p.f?((p.t%D)+D)%D:Math.max(0,Math.min(p.t,D-.001));const x=t*IPS,i=Math.min(n-2,x|0),u=x-i,a=o+i*PAS,b=a+PAS,w=p.w;if(w<=0)continue;
      for(let k=0;k<3;k++)Q[k]+=w*(GE[a+k]*(1-u)+GE[b+k]*u)/8000;
      for(let j=0;j<NO;j++){const k=3+j*4;let s=GE[a+k]*GE[b+k]+GE[a+k+1]*GE[b+k+1]+GE[a+k+2]*GE[b+k+2]+GE[a+k+3]*GE[b+k+3]<0?-1:1;const X=GE[a+k]*(1-u)+s*GE[b+k]*u,Y=GE[a+k+1]*(1-u)+s*GE[b+k+1]*u,Z=GE[a+k+2]*(1-u)+s*GE[b+k+2]*u,V=GE[a+k+3]*(1-u)+s*GE[b+k+3]*u;s=(W>0&&Q[k]*X+Q[k+1]*Y+Q[k+2]*Z+Q[k+3]*V<0?-w:w)/32767;Q[k]+=X*s;Q[k+1]+=Y*s;Q[k+2]+=Z*s;Q[k+3]+=V*s}W+=w}
    if(W>0)for(let k=0;k<3;k++)Q[k]/=W}
  // une arme n'est fabriquée que la première fois où le combattant la tient
  forger(k){if(k==='poings'||!k)return;const pe=this.peau?.[k]||'';if(this.armes[k]){if((this.armes[k].peau||'')===pe)return;for(const m of this.armes[k]){m.removeFromParent();libererPeau(m)}delete this.armes[k]}const c=this.coulO==='#ffffff'?'#ffb52e':this.coulO,a=arme(k,c);this.main.R.add(a);this.armes[k]=[a];if(k==='dagues'||k==='gants'){const d=arme(k,c);this.main.L.add(d);this.armes[k].push(d)}if(k==='arc')this.main.L.add(a);if(k==='gants')for(const g of this.armes.gants)g.scale.setScalar(.86);for(const m of this.armes[k])peindreArme(m,pe);this.armes[k].peau=pe}
  // objet à jeter, porté à la ceinture
  objet(k){if(k===this.obj)return;this.obj=k;this.poche?.removeFromParent();this.poche=null;if(!k)return;const g=k==='bombe'?bombe():OBJETS[k]();g.scale.setScalar(k==='bombe'?.42:.5);g.position.set(.17,-.02,.05);this.os.J_Bip_C_Hips.add(g);this.poche=g}
  arme(k){this.forger(k);this.tenue=k;for(const a in this.armes)for(const m of this.armes[a])m.visible=a===k}
  flasher(v){if(v===this.fl)return;this.fl=v;for(const m of this.mats)m.userData.u.uF.value=v}
  visage(h){this.humeur=h}
  // copie le geste, pose les pieds, oriente les armes, puis ressorts et cape
  maj(dt,{k=1,sol=true,tension=0}={}){
    this.pose(dt);const W={},O=this.os,Q=this.Q,C=this.choc;
    // ressorts des chocs, axe perpendiculaire à l'écran ramené dans le repère du corps
    const kd=Math.min(dt||0,.05);for(const n in C){const c=C[n],K=n==='bras'?90:n==='tete'?170:130,F=n==='bras'?7:9;c.v+=(-K*c.a-F*c.v)*kd;c.a=clamp(c.a+c.v*kd,-1.25,1.25);c.w+=(-K*c.b-F*c.w)*kd;c.b=clamp(c.b+c.w*kd,-.9,.9)}
    this.o.getWorldQuaternion(q2);const ax=v3.set(0,0,1).applyQuaternion(q2.invert()),ay=v4.set(0,1,0);const cq={};for(const n in C)cq[n]=Math.abs(C[n].a)+Math.abs(C[n].b)>.002?new T.Quaternion().setFromAxisAngle(ax,C[n].a).multiply(q1.setFromAxisAngle(ay,C[n].b)):null;
    for(let i=0;i<NO;i++){const t=OS[i],k=3+i*4;q1.set(Q[k],Q[k+1],Q[k+2],Q[k+3]).normalize();dem(q1);if(this.vise&&(i===4||i===5)&&(this.vise.y||this.vise.x))q1.premultiply(qR.setFromEuler(_e.set(this.vise.x*.5,this.vise.y*.5,0,'YXZ')));const e=i===0?cq.bassin:i<4?cq.torse:i<6?cq.tete:i<14&&(i-6)%4?cq.bras:i<14?cq.torse:null;if(e)q1.premultiply(e);W[t]=q1.clone().multiply(this.repos[t])}
    const loc=t=>{const n=O[t];if(!n)return;let p=n.parent;const ch=[];while(p&&p!==this.o){if(W[p.name]){ch.push(W[p.name]);break}ch.push(p.quaternion);p=p.parent}const q=q2.identity();for(let i=ch.length-1;i>=0;i--)q.multiply(ch[i]);n.quaternion.copy(q.clone().invert().multiply(W[t]))};
    for(const t of OS)loc(t);
    const H=O.J_Bip_C_Hips;H.position.set(this.hanche.x-Q[0]*this.jambe,this.hanche.y+Q[1]*this.jambe,this.hanche.z-(this.surplace===false?0:Q[2]*this.jambe*.35));
    // doigts refermés
    const poing=this.tenue&&this.tenue!=='poings'?1:.8;for(const c of 'LR')for(const f of ['Index','Middle','Ring','Little'])for(let i=1;i<4;i++)O[`J_Bip_${c}_${f}${i}`].rotation.z=(c==='L'?1:-1)*1.25*poing;
    const doigt=this.tenue==='gants'?.02:1;if(doigt!==this.dg){this.dg=doigt;for(const c of 'LR')for(const f of ['Index1','Middle1','Ring1','Little1','Thumb1'])O[`J_Bip_${c}_${f}`]?.scale.setScalar(doigt)}
    for(const c of 'LR')O[`J_Bip_${c}_Thumb2`].rotation.y=(c==='L'?-1:1)*.7;
    this.o.position.y=0;this.g.updateMatrixWorld(true);
    // au sol, les pieds touchent toujours le plancher ; en l'air, on garde la hauteur du geste
    let y=9;for(const n of ['J_Bip_L_ToeBase','J_Bip_R_ToeBase','J_Bip_L_Foot','J_Bip_R_Foot']){O[n].getWorldPosition(v1);this.corps.worldToLocal(v1);y=Math.min(y,v1.y-(/Foot/.test(n)?.105:.03)*this.ech)}this.dy=(this.dy||0)+((sol?-y:-Math.min(0,y))-(this.dy||0))*(dt?Math.min(1,dt*22):1);this.o.position.y=sol?Math.max(-y-.02,this.dy):this.dy;this.o.updateMatrixWorld(true);
    for(const c of 'LR')this.main[c].quaternion.copy(this.prise[c]);
    if(this.tenue==='arc')this.arcTendu(dt);
    if(this.tenue==='gants')for(const c of 'LR')this.main[c].quaternion.setFromEuler(_e.set(0,c==='L'?Math.PI/2:-Math.PI/2,c==='L'?Math.PI/2:-Math.PI/2,'ZYX'));
    if(/hache|lance|trident|ancre|guitare|kusarigama/.test(this.tenue)&&this.deuxMains!==false)this.saisir();
    // visage
    this.temps+=dt;this.cl-=dt;const cli=this.cl<.12?1:0;if(this.cl<0)this.cl=2+Math.random()*3.5;
    const cible={colere:[0,1,0,0,0,.25],joie:[0,0,1,0,0,.3],mal:[.0,0,0,.6,.9,.6],'':[0,0,0,0,0,0]}[this.humeur]||[0,0,0,0,0,0];
    for(const f of this.faces){const i=f.morphTargetInfluences;for(let j=0;j<6;j++)i[j]+=(cible[j]-i[j])*.35;if(!this.humeur)i[0]=cli}
    if(this.ailes)for(const a of this.ailes){const s=a.userData.ry>1?-1:1;a.rotation.y=a.userData.ry+s*Math.sin(this.temps*3)*.16}
    this.ressorts(k);if(this.cape)this.cape.maj(k);
  }
  // main gauche ramenée sur le manche (bras à deux os)
  saisir(){const O=this.os,a=O.J_Bip_L_UpperArm,b=O.J_Bip_L_LowerArm,h=O.J_Bip_L_Hand;this.main.R.updateMatrixWorld(true);h.getWorldPosition(v1);this.main.R.worldToLocal(v1);let d=v1.y;d=Math.abs(d)<.2?(d<0?-.2:.2):d;d=clamp(d,-.42,.55);const cible=v4.set(0,d,0).applyMatrix4(this.main.R.matrixWorld);this.vers(a,b,h,cible)}
  vers(a,b,h,cible){for(let i=0;i<5;i++)for(const j of [b,a]){j.getWorldPosition(v1);h.getWorldPosition(v2);v2.sub(v1).normalize();v3.copy(cible).sub(v1).normalize();q1.setFromUnitVectors(v2,v3);j.getWorldQuaternion(q2);q1.multiply(q2);j.parent.getWorldQuaternion(q2);j.quaternion.copy(q2.invert().multiply(q1));j.updateMatrixWorld(true)}}
  // arc : tir = {v : angle visé (haut positif), t : corde tendue 0..1, r : temps depuis le lâcher (s), l : 1 visé, 0 au repos}
  arcTendu(dt){if(this.melee){this.main.L.quaternion.copy(this.prise.L);this.vl=0;if(this.enc)this.enc.visible=false;return}const T_=this.tir,c=this.main.L,O=this.os,A=this.armes.arc[0],h=A.children[0];const l=this.vl=(this.vl||0)+((T_?T_.l??1:0)-(this.vl||0))*Math.min(1,dt*20||1),e=this.ech*1.12,t=T_?T_.t:0,r=T_?.r??9;
    this.corps.getWorldQuaternion(qa);const an=T_?T_.v:(this.van||0);this.van=an;qb.setFromAxisAngle(ax1,-an).premultiply(qa);const dir=da.set(0,0,1).applyQuaternion(qb),haut=db.set(0,1,0).applyQuaternion(qb);
    if(l>.02){ // bras gauche tendu vers la cible
      O.J_Bip_L_UpperArm.getWorldPosition(p1);O.J_Bip_L_Hand.getWorldPosition(p2);const L=(O.J_Bip_L_LowerArm.position.length()+O.J_Bip_L_Hand.position.length())*this.ech*.97;p3.copy(p1).addScaledVector(dir,L).addScaledVector(haut,.02);p3.lerp(p2,1-l);this.vers(O.J_Bip_L_UpperArm,O.J_Bip_L_LowerArm,O.J_Bip_L_Hand,p3)}
    // l'arc suit la visée ; au repos il est porté en biais le long du corps
    qc.setFromEuler(_e.set(.55,0,.42)).premultiply(qa);qc.slerp(qb,l);O.J_Bip_L_Hand.getWorldQuaternion(q2);c.quaternion.copy(q2.invert().multiply(qc));c.updateMatrixWorld(true);
    // point d'ancrage : la joue droite
    O.J_Bip_C_Head.getWorldPosition(p1);p1.addScaledVector(haut,-.05*this.ech).addScaledVector(dir,.03);p2.setFromMatrixPosition(c.matrixWorld);const D=clamp(p2.sub(p1).dot(dir)/e,.34,.95);
    const vib=r<.5?.09*Math.exp(-r*11)*Math.cos(r*120):0,z=-.03-(D-.03)*t+vib;const g=h.getObjectByName('corde').geometry.attributes.position;h.scale.y=1-.10*t;h.scale.z=1+.35*t;g.setZ(1,z/h.scale.z);g.needsUpdate=true;
    if(!this.enc){this.enc=fleche(this.coulA||'#ffd35a');this.enc.rotation.x=Math.PI/2;this.enc.scale.setScalar(1.45);h.add(this.enc);this.pointe=new T.Object3D();this.enc.add(this.pointe);this.pointe.position.y=.4}
    this.enc.visible=!!T_&&t>.02&&r>1;this.enc.position.z=(z+.46)/h.scale.z;this.enc.scale.set(1.45,1.45/h.scale.z,1.45);
    if(l>.02){ // main droite : sur la corde, puis ouverte en arrière au lâcher
      O.J_Bip_R_Hand.getWorldPosition(p2);p3.set(0,0,r<.4?-D-.06-.12*Math.sin(Math.min(1,r*6)*1.57):z).applyMatrix4(c.matrixWorld);if(r<.4)p3.addScaledVector(haut,-.10*Math.min(1,r*5));p3.lerp(p2,1-l*(r<.4?1-Math.max(0,r-.22)*5.5:1));this.vers(O.J_Bip_R_UpperArm,O.J_Bip_R_LowerArm,O.J_Bip_R_Hand,p3)}}
  ressorts(k){k=Math.min(k,2);const s=this.ech;for(const r of this.res){const n=r.n;n.parent.updateWorldMatrix(false,false);const P=n.parent.matrixWorld;v1.copy(n.position).applyMatrix4(P);n.parent.getWorldQuaternion(q1).multiply(r.q);v2.copy(r.ax).applyQuaternion(q1);
      if(!r.t||r.t.distanceToSquared(v1)>9){r.t=v1.clone().addScaledVector(v2,r.l*s);r.p=r.t.clone()}
      if(k>0){v3.copy(r.t).sub(r.p).multiplyScalar(1-r.d);v3.clampLength(0,.12);r.p.copy(r.t);r.t.add(v3).addScaledVector(v2,r.r*k*s*.6);r.t.y-=r.g*k*s}
      v3.copy(r.t).sub(v1).normalize();const c=v3.dot(v2);if(c<.35)v3.addScaledVector(v2,.35-c+.05).normalize();r.t.copy(v1).addScaledVector(v3,r.l*s);
      q2.setFromUnitVectors(v2,v3).multiply(q1);n.parent.getWorldQuaternion(q1);n.quaternion.copy(q1.invert().multiply(q2));n.updateMatrix();n.matrixWorld.multiplyMatrices(P,n.matrix)}}
  detruire(){this.liberer();for(const m of this.mats)m.dispose();this.g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})}
  liberer(){this.cape?.mesh.removeFromParent();this.g.removeFromParent()}
}
const qR=new T.Quaternion(),_q3=new T.Quaternion(),_e=new T.Euler(),qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion(),ax1=new T.Vector3(1,0,0),da=new T.Vector3(),db=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),p3=new T.Vector3();
// Cape simulée : grille de points reliés, accrochée aux épaules
class Cape{
  constructor(p,[c1,c2,l,h,type],rim){this.p=p;this.X=type?4:8;this.Y=9;this.l=l;this.h=h;this.ty=type;const g=new T.PlaneGeometry(1,1,this.X-1,this.Y-1);const C=[],a=new T.Color(c1),b=new T.Color(c2),or=new T.Color(type?c1:'#ffc94d'),q=new T.Color();
    for(let y=0;y<this.Y;y++)for(let x=0;x<this.X;x++){q.copy(a).lerp(b,y/(this.Y-1));if(!type&&(y===this.Y-1))q.copy(or);C.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));
    const m=toon(null,rim,null);m.vertexColors=true;m.customProgramCacheKey=()=>'cape';this.mesh=new T.Mesh(g,m);p.mats.push(m);this.mesh.frustumCulled=false;this.mesh.castShadow=true;p.g.add(this.mesh);this.a=[];this.b=[];for(let i=0;i<this.X*this.Y;i++){this.a.push(new T.Vector3());this.b.push(new T.Vector3())}this.neuf=true;this.t=0}
  ancre(x,o){const u=x/(this.X-1)-.5,O=this.p.os.J_Bip_C_UpperChest;if(this.ty)return o.set(u*.1+.03,.085,.085).applyMatrix4(O.matrixWorld);return o.set(u*this.l*1.55,.1-Math.abs(u)*.02,.085-Math.abs(u)*.06).applyMatrix4(O.matrixWorld)}
  maj(k){const {X,Y,a,b}=this,e=this.p.ech,dy=this.h*e/(Y-1);this.t+=k/60;const O=this.p.os,ar=v4.set(0,0,-1).applyQuaternion(this.p.corps.getWorldQuaternion(q1)).clone();
    const larg=y=>this.l*e*(this.ty?.55:1.55+y/(Y-1)*1.25)/(X-1);this.ancre(0,v1);if(!this.neuf&&v1.distanceTo(a[0])>2.5)this.neuf=true;
    if(this.neuf){for(let y=0;y<Y;y++)for(let x=0;x<X;x++){const i=y*X+x;this.ancre(x,a[i]);a[i].y-=dy*y;a[i].addScaledVector(ar,.05*y);b[i].copy(a[i])}this.neuf=false}
    const n=k>0?2:0;for(let s=0;s<n;s++){
      for(let i=X;i<X*Y;i++){v1.copy(a[i]).sub(b[i]).multiplyScalar(.955).clampLength(0,.35);b[i].copy(a[i]);a[i].add(v1);a[i].y-=.0032*k;const y=i/X|0;a[i].addScaledVector(ar,(.0009+.0011*Math.sin(this.t*3+i%X*.7+y*.5))*k)}
      for(let it=0;it<5;it++){for(let x=0;x<X;x++)this.ancre(x,a[x]);
        for(let y=1;y<Y;y++)for(let x=0;x<X;x++){const i=y*X+x;v1.copy(a[i]).sub(a[i-X]);const l=v1.length()||1e-4;const f=(l-dy)/l;if(y===1)a[i].addScaledVector(v1,-f);else{a[i].addScaledVector(v1,-f*.6);a[i-X].addScaledVector(v1,f*.4)}
          if(x){v1.copy(a[i]).sub(a[i-1]);const L=v1.length()||1e-4,g=(L-larg(y))/L*.5;a[i].addScaledVector(v1,-g);a[i-1].addScaledVector(v1,g)}}
        // rester derrière le corps
        for(const [os,r] of [['J_Bip_C_Hips',.15],['J_Bip_C_Chest',.13],['J_Bip_L_LowerLeg',.085],['J_Bip_R_LowerLeg',.085],['J_Bip_L_UpperLeg',.12],['J_Bip_R_UpperLeg',.12]]){O[os].getWorldPosition(v2);const R=r*e*1.05;for(let i=X;i<X*Y;i++){v1.copy(a[i]).sub(v2);v1.y*=.45;const l=v1.length();if(l<R){a[i].addScaledVector(ar,(R-l)*.9)}}}}}
    const P=this.mesh.geometry.attributes.position;m1.copy(this.p.g.matrixWorld).invert();for(let i=0;i<a.length;i++){v1.copy(a[i]).applyMatrix4(m1);P.setXYZ(i,v1.x,v1.y,v1.z)}P.needsUpdate=true;this.mesh.geometry.computeVertexNormals()}
}
