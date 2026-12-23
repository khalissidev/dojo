// Lancement : le nom du studio, puis l'écran titre pendant que le jeu se charge, puis « appuie sur une touche ».
// Tout ce qui bouge ici est animé par le navigateur lui-même (style.css) : rien ne saccade pendant que le jeu travaille.
(()=>{const $=i=>document.getElementById(i),C=$('charge');
  addEventListener('pointermove',e=>{const d=document.documentElement.style;d.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));d.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3))});
  const F=window.OUVERTURE={geste:false,surGeste:null,fini:false};let suite=null,titre=false;
  if(location.hash==='#direct'){F.fini=true;return}
  const CONSEILS=['Trois coups rapides de suite : le dernier frappe plus fort.','Rapide, rapide, puissant : l’adversaire s’envole. Saute pour le suivre.','Rapide puis puissant : tu passes derrière lui.','Esquive au tout dernier moment : ton prochain coup fait plus mal.','À 40 PV ou moins, Bas et Ultime ensemble déclenchent ton éveil.','Chaque combattant a son atout : regarde sa fiche avant de choisir.','Garde l’attaque enfoncée : un coup puissant suit le coup rapide.','À Shirogane, le sol gelé glisse : freine plus tôt.','Un troisième saut lance le grappin vers l’anneau le plus proche.','Chaque arène a une arme que tu ne trouves nulle part ailleurs.'];
  let n=Math.random()*CONSEILS.length|0;const conseil=()=>{const e=$('conseil');e.textContent=CONSEILS[n=(n+1)%CONSEILS.length];e.className='';void e.offsetWidth;e.className='va'},tour=setInterval(conseil,6000);conseil();
  // musique de l'écran titre : tout de suite dans Dojo, au premier geste dans un navigateur
  let son=null;const musique=fetch('chargement.webm').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  async function jouer(){if(son){son.a.resume?.().catch(()=>{});return}let v=60;try{const o=JSON.parse(localStorage.getItem('duel-grappin')||'{}');if(typeof o.musique==='number')v=o.musique}catch(e){}if(!v)return;
    try{const a=new AudioContext(),g=a.createGain();g.gain.value=Math.min(1,Math.pow(v/100,1.5)*1.9);g.connect(a.destination);son={a,g};const d=await musique;if(!d)return;const b=await a.decodeAudioData(d);if(F.fini)return;const s=a.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=Math.min(10.2,b.duration);s.connect(g);s.start()}catch(e){}}
  function silence(){if(!son)return;const {a,g}=son;g.gain.setValueAtTime(g.gain.value,a.currentTime);g.gain.linearRampToValueAtTime(0,a.currentTime+.6);setTimeout(()=>a.close().catch(()=>{}),800)}
  if(window.JZ_DIRECT)setTimeout(jouer,1900);
  function montrerTitre(){if(titre)return;titre=true;C.classList.add('titre')}
  const image=$('titreim'),studio=setTimeout(()=>(image.decode?.()||Promise.resolve()).catch(()=>{}).then(montrerTitre),2300);
  function finir(){if(F.fini)return;F.fini=true;clearInterval(tour);clearTimeout(studio);removeEventListener('keydown',touche,true);removeEventListener('pointerdown',clic,true);clearInterval(manettes);silence();C.classList.add('part');setTimeout(()=>{C.hidden=true},560);suite()}
  // appelé par le jeu quand tout est chargé
  F.pret=f=>{suite=f;C.classList.add('pret')};
  function geste(){F.geste=true;F.surGeste?.();jouer();if(!titre){clearTimeout(studio);montrerTitre();return}if(suite)finir()}
  function touche(e){if(e.key==='Tab'||e.ctrlKey||e.metaKey||e.altKey||/^F\d/.test(e.key))return;e.preventDefault();e.stopPropagation();if(!e.repeat)geste()}
  function clic(e){e.stopPropagation();geste()}
  let bas=false;const manettes=setInterval(()=>{const b=[...(navigator.getGamepads?.()||[])].some(m=>m?.buttons.some(b=>b.pressed));if(b&&!bas)geste();bas=b},60);
  addEventListener('keydown',touche,true);addEventListener('pointerdown',clic,true)})();
