{
const $=s=>document.querySelector(s);
/* lokale Navigation einblenden, sobald der erste Bereich verlassen ist */
const ln=$('#lnav'),first=document.querySelector('.phero,.hero');
if(ln&&first){const navObs=new IntersectionObserver(e=>ln.classList.toggle('on',!e[0].isIntersecting),{threshold:.15});navObs.observe(first)}

/* Hintergrundvideos: Pause-Schalter, bei reduzierter Bewegung gar nicht abspielen */
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('video[data-loop]').forEach(v=>{
  if(reduce){v.removeAttribute('autoplay');v.pause();return}
  const p=v.play();if(p)p.catch(()=>{});
});
document.querySelectorAll('[data-toggle]').forEach(b=>{
  const v=document.getElementById(b.dataset.toggle);if(!v)return;
  const set=()=>{b.textContent=v.paused?'▶':'❚❚';b.setAttribute('aria-label',v.paused?'Video abspielen':'Video pausieren')};
  b.onclick=()=>{v.paused?v.play().catch(()=>{}):v.pause();set()};
  v.addEventListener('play',set);v.addEventListener('pause',set);set();
});

/* Projektfilter */
const chips=document.querySelectorAll('.chips button');
chips.forEach(c=>c.onclick=()=>{
  chips.forEach(x=>x.setAttribute('aria-pressed',x===c));
  const k=c.dataset.f;
  document.querySelectorAll('.pgrid figure').forEach(f=>{f.hidden=!(k==='alle'||f.dataset.k===k)});
});

/* Kontaktformular – ohne Server noch kein Versand */
const form=$('#form');
if(form){
  try{const d=JSON.parse(localStorage.getItem('sm-draft')||'{}');for(const k in d){const el=document.getElementById(k);if(el)el.value=d[k]}}catch(e){}
  form.addEventListener('input',()=>{try{const d={};form.querySelectorAll('[id^=f-]').forEach(el=>d[el.id]=el.value);localStorage.setItem('sm-draft',JSON.stringify(d))}catch(e){}});
  const pre=new URLSearchParams(location.search).get('format')||location.hash.replace('#','');
  const sel=$('#f-fmt');if(sel&&pre){[...sel.options].forEach(o=>{if(o.dataset.k===pre)sel.value=o.value})}
  form.addEventListener('submit',e=>{e.preventDefault();
    const v=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
    const body=['Name: '+v('f-name'),'E-Mail: '+v('f-mail'),v('f-tel')?'Telefon: '+v('f-tel'):'',v('f-date')?'Wunschtermin: '+v('f-date'):'','Format: '+v('f-fmt'),'',v('f-msg')].filter((x,i)=>x!==''||i===5).join('\n');
    const href='mailto:step_motion@outlook.de?subject='+encodeURIComponent('Projektanfrage: '+v('f-fmt'))+'&body='+encodeURIComponent(body);
    const ok=$('#ok');ok.style.display='block';
    ok.textContent='Danke, '+(v('f-name')||'du')+'! Dein E-Mail-Programm öffnet sich mit der fertigen Anfrage. Falls nicht, schreib uns direkt an step_motion@outlook.de.';
    location.href=href;
  });
}
}

/* ================= Motion-Layer ================= */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const root=document.documentElement;
if(!RM)root.classList.add('motion');

/* Scroll-Fortschritt */
const bar=document.createElement('div');bar.className='progress';document.body.appendChild(bar);
const onScroll=()=>{const h=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?scrollY/h:0)+')'};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* Überschriften Wort für Wort */
const splitSel='.promise,.phero h1,.feat h2,.case h2,.cta h2,.steps h2,.panel-h h2,.hl-head .h2,.intro .h2,.clients .h2,.dir .h2,.legal h1';
document.querySelectorAll(splitSel).forEach(el=>{
  if(el.classList.contains('grad'))return;
  let i=0;
  const walk=node=>{[...node.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){frag.appendChild(document.createTextNode(p));return}
        const w=document.createElement('span');w.className='wr';const s=document.createElement('span');s.textContent=p;s.style.setProperty('--i',i++);w.appendChild(s);frag.appendChild(w)});
      c.replaceWith(frag)}
    else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};
  walk(el);el.classList.add('split');
});

/* Elemente beim Scrollen einblenden */
const rvSel='.eyebrow,.lead,.intro .copy,.ticks li,.facts,.media,.screen,.phone,.tile,.val,.steps li,.pgrid figure,.card,.wide,.marquee,.slide,.pi,.platter,.pname,.faq details,.dir .cols>div,.chips,.macro,.panel,.legal p,.legal h2';
const groups=new Map();
document.querySelectorAll(rvSel).forEach(el=>{
  if(el.closest('.rv'))return;
  el.classList.add('rv');
  const p=el.parentElement;const n=groups.get(p)||0;groups.set(p,n+1);
  el.style.setProperty('--d',Math.min(n,6)*0.08+'s');
});
const ioRv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ioRv.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
document.querySelectorAll('.rv,.split').forEach(el=>ioRv.observe(el));

/* Spotlight + 3D-Neigung */
if(FINE){
  document.querySelectorAll('.tile,.val,.card,.steps li,.pgrid .m,.pi .m,.slide,.platter').forEach(el=>{
    el.classList.add('spot');
    const g=document.createElement('span');g.className='glow';const r=document.createElement('span');r.className='ring';el.append(g,r);
    const tilt=el.matches('.pgrid .m,.pi .m,.val,.tile')&&!RM;if(tilt)el.classList.add('tilt');
    el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();const x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
      el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');
      if(tilt){el.style.setProperty('--ry',((x-.5)*7).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*7).toFixed(2)+'deg');el.style.setProperty('--s',1.02)}});
    el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.style.setProperty('--s',1)});
  });
  /* Magnetische Buttons */
  if(!RM)document.querySelectorAll('.btn').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.25}px)`});
    b.addEventListener('pointerleave',()=>{b.style.transform=''});
  });
}

/* Projekt-Vorschau beim Überfahren */
if(FINE)document.addEventListener('pointerover',e=>{
  const m=e.target.closest&&e.target.closest('.m[data-preview]');if(!m||m.dataset.pvOn)return;
  m.dataset.pvOn='1';
  let v=m.querySelector('video.pv');
  if(!v){v=document.createElement('video');v.className='pv';v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';v.src=m.dataset.preview;v.setAttribute('aria-hidden','true');
    m.insertBefore(v,m.firstChild);const d=document.createElement('span');d.className='live-dot';d.textContent='Vorschau';m.appendChild(d);
    v.addEventListener('playing',()=>{if(m.dataset.pvOn)v.classList.add('on')})}
  const p=v.play();if(p)p.catch(()=>{});
  const leave=()=>{delete m.dataset.pvOn;v.classList.remove('on');v.pause();m.removeEventListener('pointerleave',leave)};
  m.addEventListener('pointerleave',leave);
});

/* Limelight-Navigation */
const links=document.querySelector('.gnav .links');
if(links){
  const lime=document.createElement('span');lime.className='lime';links.appendChild(lime);
  const cur=links.querySelector('[aria-current=page]');
  const place=a=>{if(!a){lime.style.opacity=0;return}lime.style.left=a.offsetLeft+'px';lime.style.width=a.offsetWidth+'px';lime.style.opacity=1};
  links.querySelectorAll('a').forEach(a=>a.addEventListener('pointerenter',()=>place(a)));
  links.addEventListener('pointerleave',()=>place(cur));
  requestAnimationFrame(()=>place(cur));addEventListener('resize',()=>place(cur));
}

/* Kunden als Laufband */
document.querySelectorAll('.marks').forEach(mk=>{
  const wrap=document.createElement('div');wrap.className='marquee';const track=document.createElement('div');track.className='track';
  mk.parentNode.insertBefore(wrap,mk);wrap.appendChild(track);track.appendChild(mk);
  const clone=mk.cloneNode(true);clone.setAttribute('aria-hidden','true');track.appendChild(clone);
});

/* Zahlen hochzählen */
const ioN=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;ioN.unobserve(e.target);const el=e.target;const to=+el.dataset.to;const from=to>1000?to-24:0;
  if(RM){el.textContent=to;return}
  const t0=performance.now(),dur=1400;
  const step=t=>{const k=Math.min(1,(t-t0)/dur);const ease=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*ease);if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}),{threshold:.6});
document.querySelectorAll('.tile .n').forEach(el=>{const t=el.textContent.trim();if(/^\d+$/.test(t)){el.dataset.to=t;ioN.observe(el)}});

/* Bewegtes Gitter in Unterseiten-Titeln */
document.querySelectorAll('.phero').forEach(h=>{const g=document.createElement('div');g.className='grid-bg';h.insertBefore(g,h.querySelector('.wrap'))});

}

/* ================= Handy-Menü ================= */
{
const nav=document.querySelector('.gnav'),btn=nav&&nav.querySelector('.menu-btn');
if(btn){
  const set=open=>{nav.classList.toggle('open',open);document.body.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',open);btn.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen')};
  btn.addEventListener('click',()=>set(!nav.classList.contains('open')));
  nav.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>set(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus()}});
  matchMedia('(min-width:701px)').addEventListener('change',e=>{if(e.matches)set(false)});
}
}

/* ================= Scrollstil ================= */
{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=s=>[...document.querySelectorAll(s)];

/* Rahmenlinien und +-Marker an Abschnittsgrenzen */
const fr=document.createElement('div');fr.className='frame';fr.setAttribute('aria-hidden','true');document.body.appendChild(fr);
$$('body>section,body>footer').forEach((s,i)=>{if(i===0)return;const x=document.createElement('i');x.className='xl';x.setAttribute('aria-hidden','true');s.appendChild(x)});

/* Wörter füllen sich beim Scrollen */
const fills=$$('.intro .lead,.chap .lead').map(p=>{
  const walk=n=>[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(t));return}const w=document.createElement('span');w.className='fw';w.textContent=t;f.appendChild(w)});c.replaceWith(f)}
    else if(c.nodeType===1)walk(c)});
  walk(p);p.classList.add('fill');p.classList.remove('rv');return{p,w:[...p.querySelectorAll('.fw')]};
});

/* Angepinnte Timeline */
const pins=$$('.tl-pin').map(sec=>({sec,rows:[...sec.querySelectorAll('.tr')].map(r=>({r,s:+r.dataset.s,l:+r.dataset.l,f:r.querySelector('.fillb')})),caps:[...sec.querySelectorAll('.tcap')],tracks:sec.querySelector('.tracks'),tc:sec.querySelector('#tc')}));
pins.forEach(o=>{o.caps.length&&o.caps[0].classList.add('on')});

/* Partikel-Trichter im Hero */
const hero=document.querySelector('.hero');let funnel=null;
if(hero&&!RM){
  const c=document.createElement('canvas');c.className='funnel';c.setAttribute('aria-hidden','true');hero.insertBefore(c,hero.firstChild);
  const ctx=c.getContext('2d');const pts=[];const RINGS=innerWidth<700?44:72,PER=innerWidth<700?44:72;
  for(let i=0;i<RINGS;i++){const y=-1+2*i/(RINGS-1);for(let k=0;k<PER;k++)pts.push({y,a:k/PER*Math.PI*2+i*.07,j:0,s:Math.random()})}
  let W=0,H=0,run=true,raf=0,sp=0;
  const size=()=>{W=c.width=hero.clientWidth;H=c.height=hero.clientHeight};
  const funRO=new ResizeObserver(size);funRO.observe(hero);size();
  const draw=now=>{
    const t=now/1000;ctx.clearRect(0,0,W,H);
    const zoom=1+sp*1.6,cx=W/2,cy=H*.4,R=Math.min(W*.62,H*1.1)*zoom,fade=Math.max(0,1-sp*1.15);
    for(const p of pts){
      const r=.1+Math.pow(Math.abs(p.y),2.2)*1.35;             // Sanduhr-Form
      const ang=p.a+t*.16;
      const x3=Math.cos(ang)*r,z3=Math.sin(ang)*r;
      const persp=1/(1.6-z3*.55);
      const x=cx+x3*R*persp,y=cy+p.y*H*.58*zoom+z3*18;
      if(x<-4||x>W+4||y<-4||y>H+4)continue;
      const depth=Math.max(0,Math.min(1,(z3/Math.max(r,.1)+1)/2));const a=Math.min(1,(.12+depth*.95)*fade)*(.7+.3*Math.sin(t*1.6+p.s*6));
      ctx.fillStyle=p.s>.86?`rgba(191,227,234,${a})`:`rgba(235,240,242,${a*.8})`;
      const sz=depth>.75?1.7:1.2;ctx.fillRect(x,y,sz,sz);
    }
    if(run)raf=requestAnimationFrame(draw);
  };
  const funIO=new IntersectionObserver(es=>{run=es[0].isIntersecting&&!document.hidden;cancelAnimationFrame(raf);if(run)raf=requestAnimationFrame(draw)});funIO.observe(hero);
  funnel={set:v=>{sp=v}};
}

/* Fallende Linien in den Aufruf-Bereichen */
$$('.cta').forEach(sec=>{
  if(RM)return;const c=document.createElement('canvas');c.className='rain';c.setAttribute('aria-hidden','true');sec.insertBefore(c,sec.firstChild);
  const ctx=c.getContext('2d');let W=0,H=0,run=false,raf=0;const drops=[];
  const size=()=>{W=c.width=sec.clientWidth;H=c.height=sec.clientHeight;drops.length=0;const n=Math.round(W/9);for(let i=0;i<n;i++)drops.push({x:Math.random()*W,y:Math.random()*H,v:.6+Math.random()*2.2,l:20+Math.random()*90,a:.05+Math.random()*.22,t:Math.random()<.12})};
  const rainRO=new ResizeObserver(size);rainRO.observe(sec);size();
  const draw=()=>{ctx.clearRect(0,0,W,H);for(const d of drops){d.y+=d.v;if(d.y-d.l>H){d.y=-10;d.x=Math.random()*W}
      const g=ctx.createLinearGradient(d.x,d.y-d.l,d.x,d.y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,d.t?`rgba(191,227,234,${d.a*2})`:`rgba(255,255,255,${d.a})`);
      ctx.fillStyle=g;ctx.fillRect(d.x,d.y-d.l,1,d.l)}
    if(run)raf=requestAnimationFrame(draw)};
  const rainIO=new IntersectionObserver(es=>{run=es[0].isIntersecting&&!document.hidden;cancelAnimationFrame(raf);if(run)raf=requestAnimationFrame(draw)});rainIO.observe(sec);
});

/* Eine Scroll-Schleife für alles */
let ticking=false;
const fmt=n=>String(n).padStart(2,'0');
const update=()=>{
  ticking=false;const vh=innerHeight;
  if(funnel&&hero){const r=hero.getBoundingClientRect();funnel.set(Math.min(1,Math.max(0,-r.top/r.height)))}
  fills.forEach(({p,w})=>{const r=p.getBoundingClientRect();const k=Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.35)));const on=Math.round(k*w.length);w.forEach((x,i)=>x.classList.toggle('on',RM||i<on))});
  pins.forEach(o=>{
    const r=o.sec.getBoundingClientRect();const span=o.sec.offsetHeight-vh;
    const p=span>0?Math.min(1,Math.max(0,-r.top/span)):1;
    o.tracks.style.setProperty('--p',p.toFixed(4));
    let act=0;o.rows.forEach((row,i)=>{const f=Math.min(1,Math.max(0,(p-row.s)/row.l));row.f.style.setProperty('--f',f.toFixed(3));if(p>=row.s)act=i;row.r.classList.toggle('act',p>=row.s&&p<=row.s+row.l+.02)});
    o.caps.forEach((c,i)=>c.classList.toggle('on',i===act));
    if(o.tc){const fr=Math.round(p*8*60*25);o.tc.textContent='00:'+fmt(Math.floor(fr/1500))+':'+fmt(Math.floor(fr/25)%60)+':'+fmt(fr%25)}
  });
};
const plx=$$('[data-parallax]');
const upd2=()=>{if(RM)return;const vh=innerHeight;plx.forEach(im=>{const r=im.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const k=(r.top+r.height/2-vh/2)/(vh/2+r.height/2);im.style.setProperty('--py',(-6+k*6).toFixed(2)+'%')})};
addEventListener('scroll',upd2,{passive:true});upd2();
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});
addEventListener('resize',update);update();
}
