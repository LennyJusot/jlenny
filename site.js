{
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const img = ([s,w,h],alt,cls='')=>`<img class="${cls}" src="images/${s}" width="${w}" height="${h}" alt="${alt}">`;
const media = p=>p.video?`<video src="images/${p.video}" poster="images/${p.image[0]}" width="${p.image[1]}" height="${p.image[2]}" muted loop playsinline preload="metadata" aria-label="${p.alt}"></video>`:img(p.image,p.alt);
let mx=-1, my=-1, maj=()=>{}; const t0 = performance.now();

/* ---------- contenus, à partir de projets.js ---------- */
if($('#liste-films')) $('#liste-films').innerHTML = FILMS.map((f,i)=>`<article class="film f${i%4+1} ${i%2?'d':''}" id="${f.id}"><a href="film.html#${f.id}" data-explore><span class="k ancre"></span><span class="cadre">${img(f.images[0],'Image du film '+f.titre)}</span><span class="nom">${f.titre}</span><span class="quoi">${f.role}</span><span class="tag">explore more</span></a></article>`).join('');
if($('#projets')) $('#projets').innerHTML = FILMS.map(f=>`<section class="projet" id="${f.id}"><h2>${f.titre}</h2><div class="une"><a class="lire" href="https://youtu.be/${f.youtube}" target="_blank" rel="noopener" data-yt="${f.youtube}" data-titre="${f.titre}">${img(f.images[0],'Image du film '+f.titre)}<span>Lire le film</span></a><div>${f.info.map(t=>`<p>${t}</p>`).join('')}<p><a class="lien" href="https://youtu.be/${f.youtube}" target="_blank" rel="noopener">Voir sur YouTube</a></p></div></div><div class="vues">${f.images.slice(1).map((im,i)=>img(im,`${f.titre}, image ${i+2}`,im[2]>im[1]?'haute':'')).join('')}</div></section>`).join('');
if($('#liste-art')) $('#liste-art').innerHTML = ART.map((p,i)=>`<li class="${i?'':'on'}"><button type="button" data-art="${i}" data-explore><span class="nom">${p.titre}</span><span class="oe">${media(p)}</span><span class="tag">explore more</span></button></li>`).join('');

/* ---------- encadré « explore more » qui suit la souris ---------- */
if(souris){
  const ex=document.createElement('div'); ex.id='explore'; ex.textContent='explore more'; ex.setAttribute('aria-hidden','true'); document.body.append(ex);
  maj=()=>{ const el=mx<0?null:document.elementFromPoint(mx,my), z=el&&el.closest('[data-explore]'); ex.classList.toggle('on',!!z&&(!el.closest('.film')||!!el.closest('.film.on')));
    ex.style.transform=`translate(${Math.min(mx+20,innerWidth-ex.offsetWidth-8)}px,${Math.min(my+16,innerHeight-ex.offsetHeight-8)}px)`; };
  addEventListener('pointermove',e=>{ mx=e.clientX; my=e.clientY; maj(); },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>ex.classList.remove('on'));
}

/* ---------- page film : lecture sur place (sur ton site en ligne) ---------- */
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-yt]'); if(!a||!/(^|\.)jlenny\.com$|\.github\.io$/.test(location.hostname)) return;
  e.preventDefault(); const f=document.createElement('iframe');
  f.src=`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`; f.title=a.dataset.titre; f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true; f.referrerPolicy='strict-origin-when-cross-origin';
  a.replaceWith(f); f.focus();
});

/* ---------- page 3D ---------- */
const lis=$$('#liste-art li');
const montre=k=>lis.forEach((l,i)=>l.classList.toggle('on',i===k));
let sx=-1, sy=-1, etape=0;
lis.forEach((li,i)=>{ const b=li.querySelector('button');
  b.addEventListener('pointermove',e=>{ if(e.clientX===sx&&e.clientY===sy) return; sx=e.clientX; sy=e.clientY; montre(i); }); /* seulement si la souris bouge vraiment */
  b.addEventListener('focusin',()=>{ if(b.matches(':focus-visible')) montre(i); }); });
/* le défilement passe d'une image à l'autre, dans les deux sens, puis libère la page */
const piste=$('.piste'); piste?.style.setProperty('--n',lis.length);
function defile3d(){
  if(!piste) return; const large=innerWidth>760, y=-piste.getBoundingClientRect().top;
  $('.haut').style.transform=large?`translateY(${Math.min(0,piste.offsetHeight-innerHeight-y)}px)`:'';
  if(!large) return; const k=clamp(Math.floor(y/(innerHeight*.42)+.02),0,lis.length-1);
  if(k!==etape){ etape=k; montre(k); }
}
const fen=$('#fen');
if(fen){
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-art]'); if(!b) return; const p=ART[b.dataset.art];
    fen.querySelector('h2').textContent=p.titre; fen.querySelector('.i').textContent=p.info; fen.querySelector('.v').innerHTML=media(p); fen.showModal(); fen.querySelector('video')?.play().catch(()=>{}); });
  fen.addEventListener('close',()=>fen.querySelector('.v').innerHTML='');
  fen.addEventListener('click',e=>{ if(e.target.closest('button')||e.target.matches('.v')) fen.close(); });
}

/* ---------- vidéos : lecture quand elles sont à l'écran, bouton son ---------- */
$$('video').forEach(v=>{ if(calme){ v.controls=true; return; } new IntersectionObserver(e=>{ e[0].isIntersecting?v.play().catch(()=>{}):v.pause(); },{threshold:.2}).observe(v); });
const son=$('#son'), vid=$('#video');
if(son) son.onclick=()=>{ vid.muted=!vid.muted; vid.play().catch(()=>{}); son.textContent=vid.muted?'Activer le son':'Couper le son'; son.setAttribute('aria-pressed',!vid.muted); };

/* ---------- page about : la photo touchée passe devant et devient nette ---------- */
const flous=$$('.flou'); let pile=3;
const devant=f=>{ if(+f.style.zIndex!==pile||pile===3) f.style.zIndex=++pile; };
flous.forEach(f=>['pointerenter','focusin'].forEach(t=>f.addEventListener(t,()=>devant(f))));
if(!souris&&flous.length){ /* téléphone : celle qui est au milieu de l'écran, ou celle qu'on touche */
  const net=f=>flous.forEach(x=>{ const o=x===f; if(o&&!x.classList.contains('net')) devant(x); x.classList.toggle('net',o); });
  const milieu=()=>{ const m=innerHeight*.5; let b=null,d=1e9; flous.forEach(f=>{ const r=f.getBoundingClientRect(), e=Math.abs(r.top+r.height/2-m); if(e<d&&r.top<m&&r.bottom>m){ d=e; b=f; } }); net(b); };
  addEventListener('scroll',milieu,{passive:true}); milieu(); flous.forEach(f=>f.addEventListener('click',()=>net(f)));
}

/* ---------- page email ---------- */
if($('#copier')) $('#copier').onclick=async e=>{ try{ await navigator.clipboard.writeText('jusotlenny@gmail.com'); e.target.textContent='Adresse copiée'; }catch{ e.target.textContent='Copie impossible'; } };

/* ---------- nom : chaque lettre s'élargit près de la souris ---------- */
const lettres=[];
$$('.accueil h1 span').forEach(s=>{ s.innerHTML=[...s.textContent].map(c=>`<i>${c}</i>`).join(''); lettres.push(...s.children); });
const base=()=>innerWidth>760?112:88, larg=lettres.map(()=>50);
function animNom(t){
  if(calme||!lettres.length||scrollY>innerHeight) return;
  const B=base(), F=lettres[0].offsetHeight;
  const cible=lettres.map((l,i)=>{ if(t-t0<250+i*70) return 50; if(mx<0) return B;
    const r=l.getBoundingClientRect(), d=Math.hypot(mx-r.left-r.width/2,my-r.top-r.height/2); return B-14+52*Math.exp(-((d/(F*1.1))**2)); });
  lettres.forEach((l,i)=>{ const n=larg[i]+(cible[i]-larg[i])*.09; if(Math.abs(n-larg[i])>.05){ larg[i]=n; l.style.fontStretch=n.toFixed(1)+'%'; } });
}

/* ---------- dessins en points : caméra (accueil, about) ou @ (email) ---------- */
const cv=$('#points'), C=84, R=97; let pts=null, N=1, im0=70, W=0, H=0, etat='', cx;
const hasard=cv?Array.from({length:C*R},()=>[Math.random()-.5,Math.random()-.5,Math.random()]):[];
const lire=(src,cols,n)=>{ const o=document.createElement('canvas'); o.width=C*cols; o.height=R*Math.ceil(n/cols); const c=o.getContext('2d',{willReadFrequently:true}); src(c); const d=c.getImageData(0,0,o.width,o.height).data; pts=new Uint8Array(C*R*n); N=n;
  for(let k=0;k<n;k++) for(let y=0;y<R;y++) for(let x=0;x<C;x++) pts[k*C*R+y*C+x]=d[(((k/cols|0)*R+y)*C*cols+(k%cols)*C+x)*4]; etat=''; };
if(cv){ cx=cv.getContext('2d');
  if(cv.dataset.dessin==='@') document.fonts.load('600 90px Anybody','@').then(()=>lire(c=>{ c.fillStyle='#000'; c.fillRect(0,0,C,R); c.fillStyle='#8a8a8a'; c.font='600 92px Anybody'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('@',C/2,R/2,C-2); },1,1));
  else { const im=new Image(); im.onload=()=>lire(c=>c.drawImage(im,0,0),10,100); im.src=CAMERA_POINTS; }
}
function taille(){ if(!cv) return; const d=Math.min(devicePixelRatio||1,2); W=cv.clientWidth; H=cv.clientHeight; cv.width=W*d; cv.height=H*d; cx.setTransform(d,0,0,d,0,0); etat=''; }
function dessine(t){
  if(!pts||scrollY>innerHeight) return;
  const but = souris&&mx>=0 ? mx/innerWidth*99 : calme?70:55+42*Math.sin(t/2600);
  im0+=(but-im0)*.08;
  const entree=calme?1:clamp((t-t0)/1500,0,1), p=cv.closest('.accueil')?clamp(scrollY/H,0,1):0, at=cv.dataset.dessin==='@';
  const ecl=(1-entree)**3+p*p*1.6, k=N>1?clamp(Math.round(im0),0,N-1):0, s=at?`${mx},${my},${scrollY}`:'', e2=k+'|'+ecl.toFixed(3)+s;
  if(e2===etat) return; etat=e2;
  const petit=W<=760, vh=Math.min(H,innerHeight), h=petit?Math.min(vh*(cv.closest('.accueil')?.47:.38),W*1.05):vh*.82, pas=h/R, x0=W-C*pas-W*.045, y0=petit?100:vh*.085;
  cx.clearRect(0,0,W,H); cx.fillStyle='#131017'; cx.beginPath();
  const cy=my+scrollY;
  for(let i=0,o=k*C*R;i<C*R;i++){ const v=pts[o+i]; if(v<26) continue;
    const a=hasard[i]; let r=pas*.46*v/255, x=x0+(i%C+.5)*pas+a[0]*ecl*W*.9, y=y0+((i/C|0)+.5)*pas+(a[1]-p*.4*a[2])*ecl*H*.9;
    if(at&&mx>=0){ const g=Math.exp(-(((x-mx)**2+(y-cy)**2)/12000)); r*=1+g*1.1; }
    cx.moveTo(x+r,y); cx.arc(x,y,r,0,6.283); }
  cx.fill();
}

/* ---------- accueil : trajectoire. Tout dépend de la position, donc tout se rejoue à l'envers en remontant ---------- */
const chemin=$('#trajet path'), tete=$('#tete'), films=$$('.film'); let table=[], ys=[];
function trace(){
  if(!chemin) return; const sec=$('#films'), s=sec.getBoundingClientRect(), P=[[s.width*.5,-innerHeight*.12]];
  ys=films.map(f=>{ const a=f.querySelector('.ancre').getBoundingClientRect(), p=[a.left+a.width/2-s.left,a.top+a.height/2-s.top]; P.push(p); return p[1]; });
  P.push([P.at(-1)[0]-s.width*.03,s.height-innerHeight*.04]);
  let d=`M${P[0]}`; for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], h=(b[1]-a[1])*.5; d+=`C${a[0]},${a[1]+h} ${b[0]},${b[1]-h} ${b[0]},${b[1]}`; }
  chemin.setAttribute('d',d); const L=chemin.getTotalLength(); table=[]; for(let i=0;i<=500;i++){ const q=chemin.getPointAtLength(L*i/500); table.push([q.x,q.y]); }
}
function suit(){
  if(!table.length) return; const y=innerHeight*.6-$('#films').getBoundingClientRect().top;
  let i=table.findIndex(q=>q[1]>=y); if(i<0) i=table.length-1;
  tete.style.transform=`translate(${table[i][0]}px,${table[i][1]}px) rotate(45deg)`;
  films.forEach((f,k)=>f.classList.toggle('on',y>=ys[k]-4));
}

/* ---------- boucle ---------- */
const suivi=()=>{ suit(); defile3d(); maj(); };
function mesure(){ taille(); trace(); suivi(); }
let att=false; addEventListener('scroll',()=>{ if(!att){ att=true; requestAnimationFrame(()=>{ att=false; suivi(); }); } },{passive:true});
new ResizeObserver(mesure).observe(document.body); addEventListener('resize',mesure);
/* arrivée depuis l'accueil : on va directement au projet cliqué */
const aller=()=>{ const c=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1))); if(c&&c.matches('.projet')) scrollTo({top:c.getBoundingClientRect().top+scrollY+innerHeight*.12,behavior:'instant'}); };
mesure(); aller(); document.fonts?.ready.then(()=>{ mesure(); if(performance.now()-t0<1500) aller(); }); addEventListener('hashchange',aller);
if(cv||lettres.length)(function boucle(t){ animNom(t); dessine(t); requestAnimationFrame(boucle); })(performance.now());
}
