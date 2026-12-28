(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* izvēlne */
const nav=$('#menu'),bg=$('.burger'),menu=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=e=>e.target.closest('a')&&menu(false);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bg.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.top'))menu(false)});
const io=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`nav a[href="#${e.target.id}"]`);a&&a.classList.toggle('cur',e.isIntersecting)}),{rootMargin:'-45% 0px -50%'});
$$('main section[id]').forEach(s=>io.observe(s));

/* gaismas stars pirmajā skatā: seko pelei, telefonā vienreiz pārslīd pāri */
const lit=$('.lit'),hero=$('#hero');let x=34,y=42,tx=34,ty=42,raf=0;
const put=()=>{x+=(tx-x)*.1;y+=(ty-y)*.1;lit.style.setProperty('--x',x+'%');lit.style.setProperty('--y',y+'%');raf=Math.abs(tx-x)+Math.abs(ty-y)>.05?requestAnimationFrame(put):0};
const go=(a,b)=>{tx=a;ty=b;raf||(raf=requestAnimationFrame(put))};
if(!calm){
  if(matchMedia('(hover:hover)').matches)hero.addEventListener('pointermove',e=>{const r=lit.getBoundingClientRect();go((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)});
  else{x=-20;tx=-20;put();setTimeout(()=>go(50,46),500)}
}

/* pakalpojumi */
const arts=$$('#svc article'),pic=$('#svcPic');
const pics=arts.map((a,i)=>{const m=$('img',a).cloneNode();m.alt='';m.className=i?'':'on';pic.append(m);return m});
const show=(i,toggle)=>arts.forEach((a,k)=>{const on=k===i&&!(toggle&&a.classList.contains('on')&&innerWidth<961);a.classList.toggle('on',on);$('button',a).setAttribute('aria-expanded',on);k===i&&pics.forEach((p,j)=>p.classList.toggle('on',j===i))});
arts.forEach((a,i)=>$('button',a).onclick=()=>show(i,true));

/* 24 stundu ciparnīca */
const NS='http://www.w3.org/2000/svg',C=200,R=150,t=[20,8];let full=false;
const pt=(h,r)=>{const a=h/24*2*Math.PI-Math.PI/2;return[C+r*Math.cos(a),C+r*Math.sin(a)]};
const el=(n,o,p)=>{const e=document.createElementNS(NS,n);for(const k in o)e.setAttribute(k,o[k]);p.append(e);return e};
for(let h=0;h<24;h++){const[a,b]=pt(h,h%6?121:115),[c,d]=pt(h,127);el('line',{x1:a,y1:b,x2:c,y2:d,class:'tick'},$('#ticks'));if(h%3===0){const[u,v]=pt(h,188);el('text',{x:u,y:v+5,class:'tl'},$('#ticks')).textContent=h}}
const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
const len=()=>full?24:(t[1]-t[0]+24)%24||24;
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
  const L=len(),[ax,ay]=pt(t[0],R),[bx,by]=pt(t[1],R),arc=$('#arc');
  if(L===24){const[mx,my]=pt(t[0]+12,R);arc.setAttribute('d',`M${ax} ${ay}A${R} ${R} 0 0 1 ${mx} ${my}A${R} ${R} 0 0 1 ${ax} ${ay}`)}
  else arc.setAttribute('d',`M${ax} ${ay}A${R} ${R} 0 ${L>12?1:0} 1 ${bx} ${by}`);
  [0,1].forEach(i=>{const k=$('#h'+i),[u,v]=pt(t[i],R);k.setAttribute('transform',`translate(${u} ${v})`);k.setAttribute('aria-valuenow',t[i]);k.setAttribute('aria-valuetext',hm(t[i]))});
  $('#h1').style.display=full?'none':'';
  $('#dHours').textContent=num(L)+' h';$('#dRange').textContent=L===24?'visa diennakts':hm(t[0])+'–'+hm(t[1]);
  $$('.presets button').forEach(b=>{const[p,q]=b.dataset.h.split(',').map(Number);b.setAttribute('aria-pressed',q===24?L===24:!full&&p===t[0]&&q===t[1])});
  sum();
}
const set=(i,h)=>{h=(Math.round(h*2)/2+24)%24;full=false;if(h===t[1-i])return;t[i]=h;draw()};
$$('.presets button').forEach(b=>b.onclick=()=>{const[p,q]=b.dataset.h.split(',').map(Number);full=q===24;t[0]=p;t[1]=q%24;draw()});
[0,1].forEach(i=>{const k=$('#h'+i),svg=$('#dial');
  k.addEventListener('pointerdown',e=>{k.setPointerCapture(e.pointerId);k.focus({preventScroll:true});e.preventDefault()});
  k.addEventListener('pointermove',e=>{if(!k.hasPointerCapture(e.pointerId))return;const r=svg.getBoundingClientRect();set(i,((Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)+Math.PI/2)/(2*Math.PI)*24+24)%24)});
  k.addEventListener('keydown',e=>{const s={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5,PageUp:3,PageDown:-3}[e.key];if(s){e.preventDefault();set(i,t[i]+s)}});
});
f.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');$('#err').textContent='';if(e.target.name==='from')f.elements.to.min=val('from');sum()});
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{const r=$(`#what input[value="${a.dataset.pick}"]`);r.checked=true;sum()}));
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
