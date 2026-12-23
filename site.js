{
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const img = ([s,w,h],alt,cls='')=>`<img class="${cls}" src="images/${s}" width="${w}" height="${h}" alt="${alt}">`;
let mx=-1, my=-1, maj=()=>{}; const t0 = performance.now();

/* ---------- contenus, à partir de projets.js ---------- */
if($('#liste-films')) $('#liste-films').innerHTML = FILMS.map((f,i)=>`<article class="film f${i%4+1} ${i%2?'d':''}" id="${f.id}"><a href="film.html#${f.id}" data-explore><span class="k ancre"></span><span class="cadre">${img(f.images[0],'Image du film '+f.titre)}</span><span class="nom">${f.titre}</span><span class="quoi">${f.role}</span><span class="tag">explore more</span></a></article>`).join('');
if($('#projets')) $('#projets').innerHTML = FILMS.map(f=>`<section class="projet" id="${f.id}"><h2>${f.titre}</h2><div class="une"><a class="lire" href="https://youtu.be/${f.youtube}" target="_blank" rel="noopener" data-yt="${f.youtube}" data-titre="${f.titre}">${img(f.images[0],'Image du film '+f.titre)}<span>Lire le film</span></a><div>${f.info.map(t=>`<p>${t}</p>`).join('')}<p><a class="lien" href="https://youtu.be/${f.youtube}" target="_blank" rel="noopener">Voir sur YouTube</a></p></div></div><div class="vues">${f.images.slice(1).map((im,i)=>img(im,`${f.titre}, image ${i+2}`,im[2]>im[1]?'haute':'')).join('')}</div></section>`).join('');
if($('#liste-art')) $('#liste-art').innerHTML = ART.map((p,i)=>`<li class="${i?'':'on'}"><button type="button" data-art="${i}" data-explore><span class="nom">${p.titre}</span><span class="oe">${img(p.image,p.alt)}</span><span class="tag">explore more</span></button></li>`).join('');
if($('#tl')) $('#tl').insertAdjacentHTML('afterbegin',`<div class="fait"></div><a href="#debut"><span class="k"></span><span>${$('#tl').dataset.debut}</span></a>`+FILMS.map(f=>`<a href="#${f.id}"><span class="k"></span><span>${f.titre}</span></a>`).join('')+'<div class="lect"><span class="tc"></span></div>');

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
lis.forEach(li=>['pointerenter','focusin'].forEach(t=>li.querySelector('.nom').parentNode.addEventListener(t,()=>lis.forEach(l=>l.classList.toggle('on',l===li)))));
const fen=$('#fen');
if(fen){
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-art]'); if(!b) return; const p=ART[b.dataset.art];
    fen.querySelector('h2').textContent=p.titre; fen.querySelector('.i').textContent=p.info; fen.querySelector('.v').innerHTML=img(p.image,p.alt); fen.showModal(); });
  fen.addEventListener('click',e=>{ if(e.target.closest('button')||e.target.matches('.v')) fen.close(); });
}

/* ---------- page motion ---------- */
$$('video').forEach(v=>{ if(calme){ v.controls=true; return; } new IntersectionObserver(e=>{ e[0].isIntersecting?v.play().catch(()=>{}):v.pause(); },{threshold:.2}).observe(v); });
const son=$('#son'), vid=$('#video');
if(son) son.onclick=()=>{ vid.muted=!vid.muted; vid.play().catch(()=>{}); son.textContent=vid.muted?'Activer le son':'Couper le son'; son.setAttribute('aria-pressed',!vid.muted); };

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
  const petit=W<=760, vh=Math.min(H,innerHeight), h=petit?Math.min(vh*(cv.closest('.accueil')?.47:.38),W*1.05):vh*.82, pas=h/R*(petit||!cv.closest('.about')?1:.74), x0=W-C*pas-W*.045, y0=petit?100:vh*.085;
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

/* ---------- timeline ---------- */
const tl=$('#tl'); let S=[], X=[];
const maxi=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
const but=el=>el.id==='debut'?0:clamp(el.getBoundingClientRect().top+scrollY-(el.matches('.film')?innerHeight*.24:-innerHeight*.12),0,maxi());
if(tl){
  const lect=tl.querySelector('.lect'), fait=tl.querySelector('.fait'), tc=tl.querySelector('.tc'), liens=[...tl.querySelectorAll('a')], cibles=liens.map(a=>$(a.getAttribute('href'))), d2=n=>String(n).padStart(2,'0');
  const interp=(v,A,B)=>{ for(let i=1;i<A.length;i++) if(v<=A[i]||i===A.length-1) return B[i-1]+(B[i]-B[i-1])*clamp((v-A[i-1])/Math.max(1,A[i]-A[i-1]),0,1); };
  tl.place=()=>{ S=cibles.map(but); S.push(maxi()); const w=tl.clientWidth; X=S.map(s=>s/maxi()*w); const m=innerWidth>760?100:30; X[X.length-2]=Math.min(X.at(-2),w-(innerWidth>760?44:14)); for(let i=X.length-3;i>0;i--) X[i]=Math.min(X[i],X[i+1]-m); liens.forEach((a,i)=>a.style.left=X[i]+'px'); };
  tl.maj=()=>{ const x=interp(scrollY,S,X), fr=Math.round(scrollY/maxi()*180*24); lect.style.transform=`translateX(${x}px)`; fait.style.transform=`scaleX(${x/tl.clientWidth})`;
    tc.textContent=`00:${d2(fr/1440|0)}:${d2((fr/24|0)%60)}:${d2(fr%24)}`; let c=0; S.slice(0,-1).forEach((s,i)=>{ if(scrollY>=s-innerHeight*.3) c=i; }); if(scrollY<innerHeight*.3) c=0; liens.forEach((a,i)=>i===c?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')); };
  let gl=null, bouge=false; const vers=e=>interp(e.clientX-tl.getBoundingClientRect().left,X,S);
  tl.addEventListener('pointerdown',e=>{ gl=e.clientX; bouge=false; });
  addEventListener('pointermove',e=>{ if(gl===null||(!bouge&&Math.abs(e.clientX-gl)<5)) return; bouge=true; tl.classList.add('scrub'); scrollTo({top:vers(e),behavior:'instant'}); });
  addEventListener('pointerup',e=>{ if(gl===null) return; if(!bouge&&!e.target.closest('.tl a')) scrollTo({top:vers(e),behavior:calme?'auto':'smooth'}); gl=null; tl.classList.remove('scrub'); });
  addEventListener('pointercancel',()=>{ gl=null; tl.classList.remove('scrub'); });
  tl.addEventListener('dragstart',e=>e.preventDefault());
  tl.addEventListener('click',e=>{ const a=e.target.closest('a'); if(!a) return; e.preventDefault(); if(bouge) return; scrollTo({top:but($(a.getAttribute('href'))),behavior:calme?'auto':'smooth'}); });
}

/* ---------- boucle ---------- */
const suivi=()=>{ suit(); tl?.maj(); maj(); };
function mesure(){ taille(); trace(); tl?.place(); suivi(); }
let att=false; addEventListener('scroll',()=>{ if(!att){ att=true; requestAnimationFrame(()=>{ att=false; suivi(); }); } },{passive:true});
new ResizeObserver(mesure).observe(document.body); addEventListener('resize',mesure);
/* arrivée depuis l'accueil : on va directement au projet cliqué */
const aller=()=>{ const c=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1))); if(c&&c.matches('.projet')) scrollTo({top:but(c),behavior:'instant'}); };
mesure(); aller(); document.fonts?.ready.then(()=>{ mesure(); if(performance.now()-t0<1500) aller(); }); addEventListener('hashchange',aller);
if(cv||lettres.length)(function boucle(t){ animNom(t); dessine(t); requestAnimationFrame(boucle); })(performance.now());
}
