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

/* dežūras stundas */
const t=[20,8];
const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
const len=()=>(t[1]-t[0]+24)%24||24;
const num=n=>String(n).replace('.',',');
const f=$('#form'),val=n=>(f.elements[n].value||'').trim();
const dt=s=>s?s.split('-').reverse().join('.')+'.':'';
const talk=()=>val('what')==='Konsultācija';
const days=()=>{const a=val('from'),b=val('to');return a&&b?Math.round((Date.parse(b)-Date.parse(a))/864e5)+1:0};
const range=()=>len()===24?'visu diennakti':hm(t[0])+'–'+hm(t[1]);
/* ja dežūra iet pāri pusnaktij, datumi ir dežūru sākuma dienas */
function sum(){
  const d=days(),a=val('from'),b=val('to');let s=val('what');
  if(!talk())s+=', '+range()+' ('+num(len())+' h)';
  if(a&&b&&a!==b)s+=', '+dt(a)+'–'+dt(b);else if(a||b)s+=', '+dt(a||b);
  if(val('place'))s+=', '+val('place');
  $('#sum').textContent=s+'.'+(d>1&&!talk()?` Kopā ${num(d*len())} stundas.`:'');
}
function draw(){
  const[p,q]=t,L=len(),[x,y]=$$('#day i'),bar=(e,l,w)=>{e.style.left=l/24*100+'%';e.style.width=w/24*100+'%'};
  if(L===24){bar(x,0,24);bar(y,0,0)}else if(p<q){bar(x,p,q-p);bar(y,0,0)}else{bar(x,p,24-p);bar(y,0,q)}
  f.elements.h0.value=p;f.elements.h1.value=q;
  $$('.presets button').forEach(b=>{const[m,n]=b.dataset.h.split(',').map(Number);b.setAttribute('aria-pressed',m===n?L===24:m===p&&n===q)});
  $('#hours').hidden=talk();sum();
}
$$('.presets button').forEach(b=>b.onclick=()=>{[t[0],t[1]]=b.dataset.h.split(',').map(Number);draw()});
f.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('#err').textContent='';if(e.target.name==='from')f.elements.to.min=val('from');t[0]=+val('h0');t[1]=+val('h1');draw()});
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{const r=$(`#what input[value="${a.dataset.pick}"]`);r.checked=true;draw()}));
const n=new Date(),today=[n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');
f.elements.from.min=f.elements.to.min=today;

/* pieteikums: atver apmeklētāja e-pastu vai SMS, serveris nav vajadzīgs */
const copy=async s=>{try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}};
f.addEventListener('submit',async e=>{
  e.preventDefault();const how=e.submitter?e.submitter.value:'mail',bad=(n,m)=>{f.elements[n].setAttribute('aria-invalid','true');$('#err').textContent=m;f.elements[n].focus()};
  if(!val('name'))return bad('name','Ierakstiet savu vārdu.');
  if(val('phone').replace(/\D/g,'').length<8)return bad('phone','Ierakstiet tālruņa numuru ar vismaz 8 cipariem.');
  if(days()<0||(val('from')&&val('to')&&val('to')<val('from')))return bad('to','Beigu datums ir pirms sākuma datuma.');
  const L=['Kas jāsargā: '+val('what')];
  if(!talk())L.push('Laiks: '+range()+' ('+num(len())+' h)');
  if(val('from')||val('to'))L.push('Datums: '+[dt(val('from')),dt(val('to'))].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' – '));
  if(val('place'))L.push('Vieta: '+val('place'));if(val('note'))L.push('Piezīmes: '+val('note'));
  L.push('Vārds: '+val('name'),'Tālrunis: '+val('phone'));
  const txt='Apsardzes pieteikums\n'+L.join('\n'),done=$('#done');
  if(how==='copy'){await copy(txt);done.textContent='Teksts nokopēts. Sūtiet uz info@vanagsdrosiba.lv vai 29 418 399.'}
  else{location.href=how==='sms'?'sms:+37129418399?&body='+encodeURIComponent(txt):'mailto:info@vanagsdrosiba.lv?subject='+encodeURIComponent('Apsardzes pieteikums: '+val('what'))+'&body='+encodeURIComponent(L.join('\r\n'));
    done.textContent='Pieteikums ir sagatavots. Nosūtiet to atvērtajā lietotnē. Ja nekas neatvērās, izmantojiet „Kopēt tekstu” vai zvaniet 29 418 399.'}
});

/* reģistra numurs un logi */
$('#copyReg').onclick=async e=>{const b=e.currentTarget,o=b.textContent;await copy('40103272390');b.textContent='Numurs nokopēts';setTimeout(()=>b.textContent=o,2200)};
[['#lffOpen','#lff'],['#privOpen','#priv']].forEach(([b,d])=>{d=$(d);$(b).onclick=()=>d.showModal();$('.x',d).onclick=()=>d.close();d.onclick=e=>e.target===d&&d.close()});
draw();
})();
