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
