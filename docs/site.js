const DL='https://github.com/khalissidev/dojo/releases/latest/download/',$=(s,r=document)=>r.querySelector(s),Q=(s,r=document)=>[...r.querySelectorAll(s)];
// ---------- système du visiteur ----------
const ua=navigator.userAgent,mobile=/Android|iPhone|iPad|Mobile/i.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,sys=mobile?'':/Win/.test(ua)?'win':/Mac/.test(ua)?'mac':'',calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
Q('[data-f]').forEach(a=>a.href=DL+a.dataset.f);
const guide=s=>{Q('.sys button').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===s));Q('.guide').forEach(g=>g.hidden=g.dataset.g!==s)};Q('.sys button').forEach(b=>b.onclick=()=>guide(b.dataset.s));guide(mobile?'tel':sys||'win');
if(sys==='win'){$('[data-sys]').textContent='Pour Windows 10 et 11';Q('[data-dl]').forEach(a=>a.addEventListener('click',()=>{const l=document.createElement('a');l.href=DL+'Dojo-Setup.exe';l.click()}))}else if(sys==='mac')$('[data-sys]').textContent='Pour Mac';
if(mobile){document.body.classList.add('mob');const b=$('.bt[data-dl]');b.href='app/';b.textContent='Jouer';$('.tete .go[data-dl]').addEventListener('click',()=>guide('win'))}
Q('[data-pc]').forEach(a=>a.addEventListener('click',()=>guide(mobile?'win':sys||'win')));
// ---------- déjà connecté sur la page du compte ? ----------
try{const m=JSON.parse(localStorage.getItem('dojo-moi'));if(m?.pseudo){const a=$('#moi');a.textContent=m.pseudo;if(/^[a-z]{2,20}$/.test(m.avatar||'')){const i=new Image(34,34);i.src=`av/${m.avatar}.webp`;i.alt='';a.prepend(i)}}}catch(e){}
// ---------- le bouton qui se met à jour ----------
const b=$('#bouton');if(!calme){let v=0;const pas=()=>{v+=1;const p=Math.min(100,v-26);if(v<26||p>=100){b.className=v>=126?'neuf':'';b.children[1].textContent='Jouer';b.children[2].textContent='';if(v>190)v=0}else{b.className='charge';b.style.setProperty('--p',p+'%');b.children[1].textContent='Mise à jour';b.children[2].textContent=p+' %'}};let h=0;new IntersectionObserver(([e])=>{clearInterval(h);if(e.isIntersecting)h=setInterval(pas,45)}).observe(b)}
// ---------- dernière version, lue là où Dojo la lit ----------
fetch('https://raw.githubusercontent.com/khalissidev/dojo/main/catalogue.json').then(r=>r.json()).then(c=>{const n=c.jeux[0]?.nouveautes[0];if(n)$('#der').textContent=`Dernière mise à jour : ${n.t}, version ${n.v}.`}).catch(()=>{});
const h=$('#haut');const s=()=>h.classList.toggle('bas',scrollY>40);addEventListener('scroll',s,{passive:true});s();
