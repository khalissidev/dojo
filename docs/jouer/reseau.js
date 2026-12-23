// Combat en ligne : chaque ordinateur calcule tout le combat. On joue tout de suite avec une supposition des touches des autres,
// puis on recalcule les dernières images quand leurs vraies touches arrivent (« rollback »). De deux à quatre combattants, robots compris.
import {RYTHME} from './fiches.js';
import {pas,etat,reprendre,empreinte,coder,E,ROBOT} from './jeu.js';
const RETARD=2,AVANCE=16,GARDE=300; // images : délai volontaire, avance maximale sur les autres, historique conservé
const TOUCHES=8191; // sans les appuis brefs : on suppose que l'autre garde ses touches enfoncées
export class Duel{
  constructor(moi,total,robots,envoyer){const t=performance.now();Object.assign(this,{moi,envoyer,n:0,etats:new Map(),recule:0,reprises:0,attente:0,controle:new Map(),sauve:null,demande:null,faux:1e9,nr:0});
    this.J=Array.from({length:total},(_,i)=>({i,t:[],conf:-1,vu:-1,n:0,nt:t,dernier:t,robot:-1,suppose:new Map(),sait:[]}));this.mien=this.J[moi].t;for(let i=0;i<RETARD;i++)this.mien[i]=0;for(const i of robots)this.rendreRobot(i,0)}
  autres(){return this.J.filter(j=>j.i!==this.moi&&j.robot<0)}
  get conf(){return Math.min(1e9,...this.autres().map(j=>j.conf))}get vuPar(){return Math.min(this.mien.length-1,...this.autres().map(j=>j.vu))}
  get hote(){return this.J.find(j=>j.robot<0).i} // le premier humain encore là
  // quelqu'un est parti : l'ordinateur le remplace à partir d'une image dont tout le monde connaît les touches d'avant
  rendreRobot(i,f){const j=this.J[i];if(i===this.moi){this.exclu=true;return}if(j.robot>=0&&j.robot<=f)return;j.robot=f;this.faux=Math.min(this.faux,f)}
  remplacer(i){const L=[this.J[i].conf,...this.autres().filter(j=>j.i!==i).map(j=>j.sait[i]??-1)];this.rendreRobot(i,Math.max(0,Math.min(...L)+1))}
  // message reçu du joueur i : m={n, d, i:[…], a:[…], h:[image, empreinte], s, q, b:[[joueur, image]…]}
  recevoir(i,m){const j=this.J[i];if(!j||i===this.moi||j.robot>=0||!m||typeof m!=='object'||!Array.isArray(m.i)||!Number.isInteger(m.d)||m.i.length>200)return;j.dernier=performance.now();
    if(m.n>j.n){j.n=m.n;j.nt=j.dernier}if(Array.isArray(m.a)){j.sait=m.a;if(Number.isInteger(m.a[this.moi]))j.vu=Math.max(j.vu,Math.min(m.a[this.moi],this.mien.length-1))}
    this.prendre(j,m.d,m.i);
    // deux joueurs qui ne se joignent pas directement passent par un troisième : touches (r) et accusés de réception (v)
    if(Array.isArray(m.v))for(const [k,a] of m.v.slice(0,4)){const q=this.J[k];if(!q||k===this.moi||!Array.isArray(a))continue;q.sait=a.map((x,z)=>Math.max(x|0,q.sait[z]??-1));if(Number.isInteger(a[this.moi]))q.vu=Math.max(q.vu,Math.min(a[this.moi],this.mien.length-1))}
    if(Array.isArray(m.r))for(const [k,d,L] of m.r.slice(0,4)){const q=this.J[k];if(!q||k===this.moi||q.robot>=0||!Number.isInteger(d)||!Array.isArray(L)||L.length>200)continue;const c=q.conf;this.prendre(q,d,L);if(q.conf>c){q.dernier=j.dernier;if(q.conf-RETARD+1>q.n){q.n=q.conf-RETARD+1;q.nt=j.dernier}}}
    if(Array.isArray(m.b))for(const [k,f] of m.b)if(this.J[k]&&Number.isInteger(f)&&f>=0&&f>this.n-GARDE+20)this.rendreRobot(k,f);
    const h=this.hote;if(Array.isArray(m.h)&&i===h){const c=this.controle.get(m.h[0]);if(c!==undefined&&c!==m.h[1])this.demande=m.h[0]}
    if(this.moi===h&&Number.isInteger(m.q))this.renvoi=m.q;
    if(i===h&&m.s&&m.s.k>(this.corrige??-1)&&m.s.k<=this.conf+1&&m.s.k<=this.n&&this.n-m.s.k<GARDE-20){this.corrige=m.s.k;this.demande=null;try{this.etats.set(m.s.k,m.s.e);this.faux=Math.min(this.faux,m.s.k);this.reprises++}catch(e){}}}
  prendre(j,d,L){for(let k=0;k<L.length;k++){const f=d+k;if(f!==j.conf+1||!Number.isInteger(L[k]))continue;const v=L[k]&67108863;j.conf=f;const p=j.suppose.get(f);j.t[f]=v;if(f<this.n&&p!==v)this.faux=Math.min(this.faux,f)}}
  cote(j,f){if(j.robot>=0&&f>=j.robot)return ROBOT;const s=j.t[f];if(j.i===this.moi)return s||0;if(s!==undefined)return s;const p=j.conf>=0?j.t[j.conf]&TOUCHES:0;j.suppose.set(f,p);return p}
  jouer(f,deja){pas(f,this.J.map(j=>this.cote(j,f)),deja)}
  // retourne vrai si une image a été jouée
  tic(I){
    if(this.faux<this.n){const d=this.faux;this.faux=1e9;const e=this.etats.get(d);if(e){reprendre(e);for(let f=d;f<this.n;f++){if(f>d)this.etats.set(f,etat());this.jouer(f,true)}this.recule=this.n-d}}
    this.faux=1e9;this.verifier();const A=this.autres(),t=performance.now();
    // trop loin devant : on laisse passer une image pour que les autres rattrapent
    if(A.length){const lui=Math.min(...A.map(j=>j.n+Math.min(8,(t-j.nt)/(1000/RYTHME))));if(this.n-this.conf>AVANCE||this.n-lui>3&&this.n%5===0&&!this.saute){this.saute=true;this.attente++;if(t-(this.dit||0)>30)this.emettre();return false}}this.saute=false;
    const f=this.n+RETARD;if(this.mien.length<=f)this.mien[f]=coder(I);
    if(A.length)this.etats.set(this.n,etat());this.etats.delete(this.n-GARDE);for(const j of A)j.suppose.delete(this.n-GARDE);this.jouer(this.n,false);this.n++;this.emettre();return true}
  // compare régulièrement les calculs, sur des images dont toutes les touches sont connues
  verifier(){const k=Math.floor(Math.min(this.conf,this.n-1)/60)*60;if(k>0&&!this.controle.has(k)&&this.etats.has(k)){const e=this.etats.get(k);this.controle.set(k,empreinte(e));this.sauve={k,e};this.dernierH=[k,this.controle.get(k)];if(this.controle.size>20)this.controle.delete(this.controle.keys().next().value)}}
  emettre(){const A=this.autres();if(!A.length)return;this.dit=performance.now();const d=Math.max(0,this.vuPar+1),m={n:this.n,d,i:this.mien.slice(d,d+90).map(v=>v||0),a:this.J.map(j=>j.i===this.moi?this.n:Math.min(j.conf,1e8))};if(this.dernierH)m.h=this.dernierH;if(this.demande!==null)m.q=this.demande;
    if(A.length>1){const R=[];for(const j of A){const bas=Math.min(...A.filter(q=>q!==j).map(q=>q.sait[j.i]??-1));if(j.conf-bas>6&&this.n>12)R.push([j.i,bas+1,j.t.slice(bas+1,Math.min(j.conf,bas+80)+1)])}if(R.length)m.r=R;m.v=A.map(j=>[j.i,j.sait])}
    const b=this.J.filter(j=>j.robot>0).map(j=>[j.i,j.robot]);if(b.length)m.b=b;
    if(this.renvoi!==undefined&&this.sauve&&this.sauve.k>=this.renvoi){const s={k:this.sauve.k,e:this.sauve.e};if(JSON.stringify(s).length<(window.JZ_DIRECT?16000:3000))m.s=s;if(++this.nr>40){this.renvoi=undefined;this.nr=0}}this.envoyer(m)}
  silenceDe(i){return performance.now()-this.J[i].dernier}
  get silence(){return Math.max(0,...this.autres().map(j=>performance.now()-j.dernier))}
}
