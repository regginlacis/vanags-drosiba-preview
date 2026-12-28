(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];

/* izvēlne */
const nav=$('#menu'),bg=$('.burger'),menu=o=>{$('#top').classList.toggle('open',o);nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=e=>e.target.closest('a')&&menu(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.top'))menu(false)});
const io=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`nav a[href="#${e.target.id}"]`);a&&a.classList.toggle('cur',e.isIntersecting)}),{rootMargin:'-45% 0px -50%'});
$$('main section[id]').forEach(s=>io.observe(s));

/* galvene: augšā daļa no pirmā skata, ritinot balta josla */
const top=$('#top'),stick=()=>top.classList.toggle('stuck',scrollY>12);
addEventListener('scroll',stick,{passive:true});stick();

/* pieteikums: sūta uz adresi, kas ierakstīta build.py (SEND), un atver paldies.html.
   Kamēr adreses nav, nekas netiek sūtīts, atveras tikai paldies lapa. Pirms palaišanas SEND jāaizpilda! */
const f=$('#form'),val=n=>f.elements[n].value.trim(),err=t=>{$('#err').textContent=t};
const pick=v=>{$(`#what input[value="${v}"]`).checked=true};
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>pick(a.dataset.pick)));
f.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');err('')});
let busy=false;
f.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  if(val('phone').replace(/\D/g,'').length<8){f.elements.phone.setAttribute('aria-invalid','true');err('Ierakstiet tālruņa numuru ar vismaz 8 cipariem.');f.elements.phone.focus();return}
  const b=$('button[type=submit]',f),t=b.textContent;busy=true;b.disabled=true;b.textContent='Nosūta...';
  const ok=!f.dataset.send||await fetch(f.dataset.send,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(r=>r.ok).catch(()=>false);
  busy=false;b.disabled=false;b.textContent=t;
  if(ok){f.reset();seen();location.href='paldies.html'}
  else err('Pieteikumu neizdevās nosūtīt. Mēģiniet vēlreiz vai zvaniet 29 418 399.');
});

/* piedāvājums, vienīgais uzlecošais logs: vienu reizi apmeklējumā, pēc 15 sekundēm vai kad cilvēks ritina; netraucē, ja jau raksta pieteikumu */
const off=$('#offer');let was=false;
try{was=!!sessionStorage.piedavajums}catch{}
function seen(){was=true;off.hidden=true;try{sessionStorage.piedavajums=1}catch{}}
/* logs nekad nestāv virs formas vai kontaktiem: ja tie ir ekrānā, to nerāda, un atvērtu aizver */
const near=()=>['#pieteikt','#kontakti'].some(s=>{const r=$(s).getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
addEventListener('scroll',()=>{if(!off.hidden&&near())seen()},{passive:true});
const show=()=>{
  if(was||document.hidden||nav.classList.contains('open')||f.contains(document.activeElement)||val('info')||val('name')||val('phone'))return;
  if(near())return;
  seen();off.hidden=false};
const t0=Date.now();
setInterval(()=>{if(!was&&(Date.now()-t0>15000||Date.now()-t0>5000&&scrollY>innerHeight*.6))show()},1000);
$('.x',off).onclick=seen;$('#offGo').onclick=()=>{seen();pick('Konsultācija');$('#pieteikt').scrollIntoView()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!off.hidden)seen()});
})();

/* gaismas pirmajā skatā: sākas, kad bildes ir ielādētas un lapa ir redzama */
const pic=document.querySelector('.hero-pic');
const start=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',start);pic.classList.add('on')}};
Promise.all([...pic.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{document.addEventListener('visibilitychange',start);start()});
