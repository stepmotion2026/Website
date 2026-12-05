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

/* Seidiger Shader hinter dem Hero */
const hero=document.querySelector('.hero');
if(hero&&!RM){
  const c=document.createElement('canvas');c.className='silk';c.setAttribute('aria-hidden','true');hero.insertBefore(c,hero.firstChild);
  const gl=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
      void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 q=uv;
        for(int i=1;i<6;i++){float f=float(i);q+=vec2(.35/f*sin(f*q.y*2.2+t*.22+f*1.7+m.x),.35/f*cos(f*q.x*1.8-t*.18+f*.9+m.y));}
        float s=.5+.5*sin(q.x*3.2+q.y*1.6);float band=smoothstep(.55,1.,s);
        vec3 teal=vec3(.506,.69,.729),violet=vec3(.42,.33,.75),deep=vec3(.02,.05,.06);
        vec3 col=mix(deep,teal,band*.8)+violet*pow(1.-s,6.)*.25;
        float vig=smoothstep(1.25,.15,length(uv*vec2(.85,1.25)));
        float a=(band*.7+.15)*vig;gl_FragColor=vec4(col*vig,a*.85);}`;
    const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
    if(gl.getProgramParameter(pr,gl.LINK_STATUS)){
      gl.useProgram(pr);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      const uR=gl.getUniformLocation(pr,'r'),uT=gl.getUniformLocation(pr,'t'),uM=gl.getUniformLocation(pr,'m');
      let mx=0,my=0,tx=0,ty=0,run=true,raf=0;
      const size=()=>{const s=.5;c.width=Math.max(1,hero.clientWidth*s|0);c.height=Math.max(1,hero.clientHeight*s|0);gl.viewport(0,0,c.width,c.height)};
      const silkRO=new ResizeObserver(size);silkRO.observe(hero);size();
      hero.addEventListener('pointermove',e=>{const b=hero.getBoundingClientRect();tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5});
      const t0=performance.now();
      const frame=now=>{mx+=(tx-mx)*.04;my+=(ty-my)*.04;gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,(now-t0)/1000);gl.uniform2f(uM,mx*1.2,my*1.2);gl.drawArrays(gl.TRIANGLES,0,3);if(run)raf=requestAnimationFrame(frame)};
      const silkIO=new IntersectionObserver(es=>{run=es[0].isIntersecting&&!document.hidden;cancelAnimationFrame(raf);if(run)raf=requestAnimationFrame(frame)});silkIO.observe(hero);
      document.addEventListener('visibilitychange',()=>{run=!document.hidden;cancelAnimationFrame(raf);if(run)raf=requestAnimationFrame(frame)});
    } else c.remove();
  } else c.remove();
}
}
