const DL='https://github.com/khalissidev/dojo/releases/latest/download/',$=(s,r=document)=>r.querySelector(s),Q=(s,r=document)=>[...r.querySelectorAll(s)],ec=t=>String(t??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
// ---------- système du visiteur ----------
const ua=navigator.userAgent,mobile=/Android|iPhone|iPad|Mobile/i.test(ua)||/Mac/.test(ua)&&navigator.maxTouchPoints>1,sys=mobile?'':/Win/.test(ua)?'win':/Mac/.test(ua)?'mac':'';
Q('[data-f]').forEach(a=>a.href=DL+a.dataset.f);
const guide=s=>{Q('.sys button').forEach(b=>b.setAttribute('aria-selected',b.dataset.s===s));Q('.guide').forEach(g=>g.hidden=g.dataset.g!==s)};Q('.sys button').forEach(b=>b.onclick=()=>guide(b.dataset.s));guide(sys||'win');
if(sys==='win'){$('[data-sys]').textContent='Pour Windows 10 et 11';Q('[data-dl]').forEach(a=>a.addEventListener('click',()=>{const l=document.createElement('a');l.href=DL+'Dojo-Setup.exe';l.click()}))}else if(sys==='mac')$('[data-sys]').textContent='Pour Mac';
if(mobile){$('#mobile').hidden=false;$('#copier').onclick=async e=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);e.target.textContent='Lien copié'}catch(x){e.target.textContent=location.host}}}
// ---------- combattants ----------
const L=await fetch('combattants.json').then(r=>r.json());let ici=-1;
$('#rang').innerHTML=L.map((c,k)=>`<button role="tab" data-k="${k}" style="--c:${c.c}" aria-label="${ec(c.n)}"><img src="img/av-${c.i}.webp" alt="" width="96" height="96" loading="lazy"></button>`).join('');
function montrer(k){if(k===ici)return;ici=k;const c=L[k],p=$('#perso');$('#combattants').style.setProperty('--c',c.c);Q('#rang button').forEach((b,i)=>{b.setAttribute('aria-selected',i===k);b.tabIndex=i===k?0:-1});$('#kanji').textContent=c.k;p.classList.remove('la');p.onload=()=>{void p.offsetWidth;p.classList.add('la')};p.alt=c.n;p.src=`img/${c.i}.webp`;
  $('#fiche').innerHTML=`<p>${ec(c.cl)}</p><h3>${ec(c.n)}</h3><p class="ti">${ec(c.t)}</p><dl>${[c.a,c.b,c.u].map(([n,d],i)=>`<dt${i===2?' class="ult"':''}>${ec(n)}${i===2?' <small>Ultime</small>':''}</dt><dd>${ec(d)}</dd>`).join('')}</dl>`}
$('#rang').onclick=e=>{const b=e.target.closest('button');if(b)montrer(+b.dataset.k)};$('#rang').onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();montrer((ici+d+L.length)%L.length);$(`#rang [data-k="${ici}"]`).focus()};montrer(0);
// ---------- arènes ----------
$('.cartes').innerHTML=[['japon','Hanagumo','La fête des mille lanternes'],['usa','Kurogane','Les toits de néon'],['citadelle','Tenrō','La forteresse enchaînée'],['neige','Shirogane','La station sous l’aurore'],['france','Tsukikage','Le quai sous la lune géante'],['australie','Aonami','La baie du soleil couchant']].map(([i,n,t])=>`<figure tabindex="0"><img src="img/map-${i}.webp" alt="" loading="lazy"><figcaption><b>${n}</b><span>${t}</span></figcaption></figure>`).join('');
// ---------- nouveautés, lues là où Dojo les lit ----------
fetch('https://raw.githubusercontent.com/khalissidev/dojo/main/catalogue.json').then(r=>r.json()).then(c=>{const N=c.jeux.flatMap(j=>j.nouveautes.map(n=>({...n,j:j.nom}))).slice(0,3);if(!N.length)return;$('.nouv').innerHTML=N.map(n=>`<article><small>${ec(n.j)} ${ec(n.v)}, ${ec(n.d)}</small><h3>${ec(n.t)}</h3><ul>${n.l.map(x=>`<li>${ec(x)}</li>`).join('')}</ul></article>`).join('');$('#nouveau').hidden=false}).catch(()=>{});
const h=$('#haut');addEventListener('scroll',()=>h.classList.toggle('bas',scrollY>40),{passive:true});h.classList.toggle('bas',scrollY>40);
