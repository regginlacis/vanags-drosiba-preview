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

/* pieteikums: atver apmeklētāja e-pastu vai SMS ar gatavu tekstu */
const f=$('#form'),val=n=>f.elements[n].value.trim(),done=$('#done');
if(f.dataset.send)$('button[value=mail]',f).textContent='Nosūtīt pieteikumu';
const text=nl=>['Kas jāsargā: '+val('what'),val('info')&&'Kur un kad: '+val('info'),'Tālrunis: '+val('phone')].filter(Boolean).join(nl);
/* pakalpojums atveras logā: tā pati forma uz laiku pārceļas uz logu, pakalpojums jau izvēlēts */
const pop=$('#pop'),home=f.parentElement;let picked;
const pick=()=>{$(`#what input[value="${picked}"]`).checked=true};
const openPop=a=>{seen();
  picked=a.dataset.pick;pick();$('#popT').textContent=a.textContent;$('#popP').textContent=$('p',a.closest('li')).textContent;
  $('#err').textContent='';f.elements.phone.removeAttribute('aria-invalid');$('#done').hidden=$('#ok').hidden=true;
  $('#popF').append(f);pop.showModal();pop.scrollTop=0};
$$('[data-pick]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openPop(a)}));

/* piedāvājums: pats parādās vienu reizi apmeklējumā, pēc 15 sekundēm vai kad pakalpojumi ir apskatīti; netraucē, ja jau raksta pieteikumu */
const off=$('#offer');let was=false;
try{was=!!sessionStorage.piedavajums}catch{}
function seen(){was=true;off.hidden=true;try{sessionStorage.piedavajums=1}catch{}}
const show=()=>{
  if(was||document.hidden||$('dialog[open]')||nav.classList.contains('open')||f.contains(document.activeElement)||val('info')||val('phone'))return;
  const b=$('#pieteikt').getBoundingClientRect(),k=$('#kontakti').getBoundingClientRect();
  if(b.top<innerHeight*.7&&b.bottom>innerHeight*.3||k.top<innerHeight*.7)return; /* forma vai kontakti jau ir acu priekšā */
  seen();off.hidden=false};
const t0=Date.now();
setInterval(()=>{if(!was&&(Date.now()-t0>15000||Date.now()-t0>5000&&scrollY>innerHeight*.6))show()},1000);
$('.x',off).onclick=seen;$('#offGo').onclick=()=>openPop($('.services [data-pick="Konsultācija"]'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!off.hidden)seen()});
pop.addEventListener('close',()=>{home.append(f);$('#done').hidden=$('#ok').hidden=true});
$('.x',pop).onclick=()=>pop.close();pop.addEventListener('click',e=>{if(e.target===pop)pop.close()});
f.addEventListener('reset',()=>pop.open&&setTimeout(pick));
f.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('#err').textContent=''});
let busy=false;
f.addEventListener('submit',async e=>{
  e.preventDefault();
  if(val('phone').replace(/\D/g,'').length<8){f.elements.phone.setAttribute('aria-invalid','true');$('#err').textContent='Ierakstiet tālruņa numuru ar vismaz 8 cipariem.';f.elements.phone.focus();return}
  if(busy)return;busy=true;setTimeout(()=>busy=false,1500); /* atkārtoti pieskārieni neatver ziņu vairākas reizes */
  const sms=e.submitter&&e.submitter.value==='sms';
  /* ja data-send norāda uz serveri (sutit.php), e-pasts aiziet uzreiz; ja neizdodas, atveras e-pasta lietotne */
  if(!sms&&f.dataset.send){
    const b=e.submitter||$('button[value=mail]',f);b.disabled=true;
    const sent=await fetch(f.dataset.send,{method:'POST',body:new FormData(f)}).then(r=>r.ok).catch(()=>false);
    b.disabled=false;if(sent){f.reset();done.hidden=true;$('#ok').hidden=false;return}
  }
  $('#ok').hidden=true;
  location.href=sms?'sms:+37129418399?&body='+encodeURIComponent('Apsardzes pieteikums\n'+text('\n')):'mailto:info@vanagsdrosiba.lv?subject='+encodeURIComponent('Apsardzes pieteikums: '+val('what'))+'&body='+encodeURIComponent(text('\r\n'));
  done.hidden=false;
});
$('#copy').onclick=async e=>{const b=e.currentTarget;
  try{await navigator.clipboard.writeText('Apsardzes pieteikums\n'+text('\n'));b.textContent='teksts nokopēts'}catch{b.textContent='neizdevās nokopēt'}
  setTimeout(()=>b.textContent='nokopējiet tekstu',2500)};

/* federācijas pateicība lielā izmērā */
const d=$('#lff');$('#lffOpen').onclick=()=>d.showModal();$('.x',d).onclick=()=>d.close();d.onclick=e=>e.target===d&&d.close();
})();

/* gaismas pirmajā skatā: sākas, kad bildes ir ielādētas un lapa ir redzama */
const pic=document.querySelector('.hero-pic');
const start=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',start);pic.classList.add('on')}};
Promise.all([...pic.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{document.addEventListener('visibilitychange',start);start()});
