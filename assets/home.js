(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
var BASE_TITLE=document.title;

/* ---- DTR: keyword into H1/H2s, title, hidden fields ---- */
var kw='';
try{
  var qs=new URLSearchParams(location.search);
  kw=qs.get('keywords')||qs.get('keyword')||qs.get('kw')||qs.get('utm_term')||'';
  kw=kw.replace(/[<>{}]/g,'').replace(/\s+/g,' ').trim().slice(0,90);
  if(kw&&kw===kw.toLowerCase())kw=kw.replace(/\b[a-z]/g,function(c){return c.toUpperCase()});
  if(kw){
    $$('[data-kw]').forEach(function(n){n.textContent=kw});
    document.title=kw+': Call for Today’s Best Fares | Flightsfirst';
    var md=$('meta[name=description]');if(md)md.setAttribute('content','Searching for '+kw+'? Speak to a UK flight expert on 0203 981 0232 for phone-only fares, flexible dates and secure phone bookings.');
  }
  $$('.kwf').forEach(function(i){i.value=kw||'Cheap Flights'});
  var g=qs.get('gclid'),ms=qs.get('msclkid');
  if(g){$$('.gclid').forEach(function(i){i.value=g.slice(0,120)});if(ls('ff_cookie_consent')==='accepted')ls('ff_gclid',g);}
  else if(ls('ff_cookie_consent')==='accepted'){var sg=ls('ff_gclid');if(sg)$$('.gclid').forEach(function(i){i.value=sg});}
  if(ms)$$('.msclkid').forEach(function(i){i.value=ms.slice(0,80)});
}catch(e){}
var y=$('#year');if(y)y.textContent=new Date().getFullYear();

/* ---- mobile menu ---- */
var mb=$('#menuBtn'),mn=$('#mnav');
if(mb&&mn){
  mb.addEventListener('click',function(){var o=mn.classList.toggle('open');mb.setAttribute('aria-expanded',String(o))});
  $$('a',mn).forEach(function(a){a.addEventListener('click',function(){mn.classList.remove('open');mb.setAttribute('aria-expanded','false')})});
}

/* ---- search card ---- */
var sc=$('#sc');
var dep=$('#rtDep'),ret=$('#rtRet'),more=$('#more'),msg=$('#msg');
var t=new Date();t.setMinutes(t.getMinutes()-t.getTimezoneOffset());var today=t.toISOString().slice(0,10);
$$('input[type=date]',sc).forEach(function(d){d.min=today;
  ['click','focus'].forEach(function(ev){d.addEventListener(ev,function(){try{if(this.showPicker)this.showPicker()}catch(e){}})});});
function trip(){var r=$('input[name=trip_type]:checked',sc);return r?r.value:'Round Trip'}
function mode(){var v=trip();return v==='One Way'?'oneway':v==='Multi-City'?'multi':'round'}
function openMore(){if(more.classList.contains('open'))return;more.classList.add('open');more.removeAttribute('inert')}
function setTrip(){
  var m=mode();sc.setAttribute('data-trip',m);
  ret.disabled=(m!=='round');if(m!=='round')ret.value='';
  msg.textContent='';
  if(m==='oneway'&&dep.value)openMore();
  if(m==='multi')checkMulti();
}
$$('input[name=trip_type]',sc).forEach(function(r){r.addEventListener('change',setTrip)});
dep.addEventListener('change',function(){
  if(dep.value){ret.min=dep.value;if(ret.value&&ret.value<dep.value)ret.value='';if(mode()==='oneway')openMore();}
});
ret.addEventListener('change',function(){if(ret.value)openMore()});

/* swap */
function swapIn(a,b){var v=a.value;a.value=b.value;b.value=v}
$('#rtSwap').addEventListener('click',function(){swapIn($('#rtFrom'),$('#rtTo'))});

/* passengers */
var pax={a:1,c:0,i:0},pb=$('#paxBox'),pbt=$('#paxBtn');
function paxRender(){
  var n=pax.a+pax.c+pax.i;
  $('#pa').textContent=pax.a;$('#pc').textContent=pax.c;$('#pi').textContent=pax.i;
  $('#paxTxt').textContent=n+(n===1?' Traveller':' Travellers');
  var parts=[pax.a+(pax.a===1?' Adult':' Adults')];
  if(pax.c)parts.push(pax.c+(pax.c===1?' Child':' Children'));
  if(pax.i)parts.push(pax.i+(pax.i===1?' Infant':' Infants'));
  $('#paxVal').value=parts.join(', ');
  $$('[data-p="a"][data-d="-1"]',pb)[0].disabled=pax.a<=1;
  $$('[data-p="i"][data-d="1"]',pb)[0].disabled=pax.i>=pax.a;
  $$('button[data-d="1"]',pb).forEach(function(b){if(b.dataset.p!=='i')b.disabled=(pax.a+pax.c+pax.i)>=9});
  $$('[data-p="c"][data-d="-1"]',pb)[0].disabled=pax.c<=0;
  $$('[data-p="i"][data-d="-1"]',pb)[0].disabled=pax.i<=0;
}
$$('button[data-p]',pb).forEach(function(b){b.addEventListener('click',function(){
  var k=b.dataset.p,d=+b.dataset.d;pax[k]=Math.max(0,pax[k]+d);if(pax.a<1)pax.a=1;if(pax.i>pax.a)pax.i=pax.a;paxRender()})});
function paxToggle(o){pb.classList.toggle('open',o);pbt.setAttribute('aria-expanded',String(o))}
pbt.addEventListener('click',function(e){e.stopPropagation();paxToggle(!pb.classList.contains('open'))});
$('#paxDone').addEventListener('click',function(){paxToggle(false)});
document.addEventListener('click',function(e){if(!pb.contains(e.target)&&e.target!==pbt)paxToggle(false)});
paxRender();

/* multi-city legs */
var legsEl=$('#legs'),addBtn=$('#addLeg'),MAXL=5;
function legs(){return $$('li.leg',legsEl)}
function renum(){
  legs().forEach(function(li,i){var n=i+1;
    var f=$('input[data-dir=from]',li),to=$('input[data-dir=to]',li),d=$('input[type=date]',li);
    f.name='leg'+n+'_from';to.name='leg'+n+'_to';d.name='leg'+n+'_date';
    f.setAttribute('aria-label','Flight '+n+' from');to.setAttribute('aria-label','Flight '+n+' to');d.setAttribute('aria-label','Flight '+n+' date');
    $('.leg-rm',li).hidden=legs().length<=2;
  });
  addBtn.disabled=legs().length>=MAXL;
  addBtn.textContent=legs().length>=MAXL?'Maximum 5 flights':'+ Add another flight';
}
function wireLeg(li){
  $$('.ac-in',li).forEach(function(i){if(window.ffAC)window.ffAC(i)});
  $('.swap',li).addEventListener('click',function(){swapIn($('input[data-dir=from]',li),$('input[data-dir=to]',li))});
  $('.leg-rm',li).addEventListener('click',function(){li.remove();renum();checkMulti()});
  $('input[type=date]',li).addEventListener('change',function(){
    var ds=$$('input[type=date]',legsEl),i=ds.indexOf(this);
    if(ds[i+1]&&this.value)ds[i+1].min=this.value;checkMulti();});
  $('input[data-dir=to]',li).addEventListener('change',function(){
    var nx=li.nextElementSibling;if(nx){var f=$('input[data-dir=from]',nx);if(f&&!f.value)f.value=this.value}});
}
function addLeg(from,to){
  if(legs().length>=MAXL)return null;
  var last=legs()[legs().length-1],li=last.cloneNode(true);
  $$('input',li).forEach(function(i){i.value='';i.removeAttribute('data-ac');i.removeAttribute('role');i.removeAttribute('aria-expanded');i.removeAttribute('aria-controls')});
  $$('.ac-list',li).forEach(function(u){u.remove()});
  var lt=$('input[data-dir=to]',last);if(!from&&lt)from=lt.value;
  $('input[data-dir=from]',li).value=from||'';if(to)$('input[data-dir=to]',li).value=to;
  legsEl.appendChild(li);wireLeg(li);renum();return li;
}
legs().forEach(wireLeg);
addBtn.addEventListener('click',function(){var li=addLeg();if(li)$('input[data-dir=to]',li).focus()});
$('#clearAll').addEventListener('click',function(){
  while(legs().length>2)legs()[legs().length-1].remove();
  legs().forEach(function(li){$$('input',li).forEach(function(i){i.value=''})});
  $('input[data-dir=from]',legs()[0]).value='London Heathrow (LHR)';renum();
});
renum();
function checkMulti(){if(mode()!=='multi')return;var ds=$$('input[type=date]',legsEl);if(ds.length&&ds.every(function(d){return d.value}))openMore()}
$('input[data-dir=from]',legs()[0]).value='London Heathrow (LHR)';

/* multi-city ideas */
var CODE={'London':'London Heathrow (LHR)','Dubai':'Dubai (DXB)','Lahore':'Lahore (LHE)','Lagos':'Lagos (LOS)','Accra':'Accra (ACC)','Johannesburg':'Johannesburg (JNB)','Cape Town':'Cape Town (CPT)','Nairobi':'Nairobi (NBO)','Zanzibar':'Zanzibar (ZNZ)','Victoria Falls':'Victoria Falls (VFA)','New York':'New York (JFK)','Chicago':'Chicago (ORD)','Cairo':'Cairo (CAI)','Marrakech':'Marrakech (RAK)'};
$$('.idea').forEach(function(b){b.addEventListener('click',function(){
  var st=JSON.parse(b.getAttribute('data-idea'));
  var r=$('input[name=trip_type][value="Multi-City"]',sc);r.checked=true;setTrip();
  var n=st.length-1;
  while(legs().length>n)legs()[legs().length-1].remove();
  while(legs().length<n)addLeg('','');
  legs().forEach(function(li,i){$('input[data-dir=from]',li).value=CODE[st[i]]||st[i];$('input[data-dir=to]',li).value=CODE[st[i+1]]||st[i+1]});
  renum();
  var top=sc.getBoundingClientRect().top+window.scrollY-80;window.scrollTo({top:top,behavior:'smooth'});
  var d=$('input[type=date]',legs()[0]);setTimeout(function(){try{d.focus({preventScroll:true})}catch(e){}},500);
})});

/* ---- submit helpers ---- */
function goThanksFactory(){var gone=false;return function(){if(gone)return;gone=true;try{sessionStorage.setItem('ff_back',location.href)}catch(e){}location.href='thank-you.html?from='+encodeURIComponent(location.pathname)}}
function send(form,goThanks,onFail){
  var fd=new FormData(form);
  setTimeout(goThanks,4000);
  fetch('https://formsubmit.co/ajax/info@luxfly.co.uk',{method:'POST',body:fd,headers:{Accept:'application/json'},keepalive:true})
  .then(function(r){if(!r.ok)throw 0;return r.json()})
  .then(function(d){if(d&&(d.success===false||d.success==='false'))throw 0;setTimeout(goThanks,600)})
  .catch(function(){try{
    var fr=document.createElement('iframe');fr.name='ffhid';fr.style.display='none';document.body.appendChild(fr);
    var f2=document.createElement('form');f2.method='POST';f2.action='https://formsubmit.co/info@luxfly.co.uk';f2.target='ffhid';f2.style.display='none';
    fd.forEach(function(v,k){if(typeof v!=='string')return;var i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;f2.appendChild(i)});
    document.body.appendChild(f2);f2.submit();setTimeout(goThanks,1500);
  }catch(x){if(onFail)onFail()}});
}
function okPhone(v){return v.replace(/[^\d+]/g,'').length>=9}
function okMail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)}
function mark(el,on){var s=el.closest('.seg');if(s)s.classList.toggle('err',!!on)}
function fail(el,text){mark(el,true);msg.textContent=text;try{el.focus()}catch(e){}el.addEventListener('input',function f(){mark(el,false);el.removeEventListener('input',f)});}

var done=false;
sc.addEventListener('submit',function(e){
  e.preventDefault();msg.textContent='';
  var m=mode(),from=$('#rtFrom'),to=$('#rtTo');
  if(m==='multi'){
    var ls_=legs(),i,F,T,D,parts=[];
    for(i=0;i<ls_.length;i++){
      F=$('input[data-dir=from]',ls_[i]);T=$('input[data-dir=to]',ls_[i]);D=$('input[type=date]',ls_[i]);
      if(!F.value.trim())return fail(F,'Please enter where flight '+(i+1)+' departs from.');
      if(!T.value.trim())return fail(T,'Please enter where flight '+(i+1)+' goes to.');
      if(!D.value)return fail(D,'Please choose a date for flight '+(i+1)+'.');
      parts.push((i+1)+') '+F.value.trim()+' to '+T.value.trim()+' on '+D.value);
    }
    $('#routeSummary').value=parts.join('; ');
  }else{
    if(!from.value.trim())return fail(from,'Please enter where you are flying from.');
    if(!to.value.trim())return fail(to,'Please enter where you want to fly to.');
    if(!dep.value)return fail(dep,'Please choose your departure date.');
    if(m==='round'&&!ret.value)return fail(ret,'Please choose your return date, then add your contact details.');
    $('#routeSummary').value=from.value.trim()+' to '+to.value.trim()+' ('+trip()+')';
  }
  openMore();
  var nm=$('#scName'),ph=$('#scPhone'),em=$('#scEmail');
  if(!nm.value.trim())return fail(nm,'Please enter your name.');
  if(!okPhone(ph.value))return fail(ph,'Please enter a valid phone number so we can call you back.');
  if(!okMail(em.value.trim()))return fail(em,'Please enter a valid email address.');
  if($('input[name=_honey]',sc).value)return;
  if(done)return;done=true;
  var b=$('#sendBtn');b.disabled=true;b.textContent='Sending…';
  var go=goThanksFactory();
  ss('hre_done','1');
  send(sc,go,function(){b.disabled=false;b.textContent='Get Free Quote';done=false;msg.innerHTML='We could not confirm your request. Please call <a href="tel:02039810232">0203 981 0232</a>.'});
  sc.innerHTML='<div class="ok" role="status">'+'<svg class="icon" aria-hidden="true"><use href="#icon-check-circle"></use></svg><h3>Request received</h3><p>A flight expert will call you back shortly. Prefer to talk now? Call <a href="tel:02039810232"><b>0203 981 0232</b></a>.</p></div>';
});

/* ---- exit intent (desktop) ---- */
var ex=$('#exitModal'),exF=$('#exitForm'),armed=false,moved=false,shown=false;
function openEx(){if(shown||done||ss('hre_done')||ss('hre_exit'))return;shown=true;ss('hre_exit','1');ex.classList.add('open');var f=$('#exName');if(f)setTimeout(function(){f.focus()},50)}
function closeEx(){ex.classList.remove('open')}
$('#exitX').addEventListener('click',closeEx);
ex.addEventListener('click',function(e){if(e.target===ex)closeEx()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeEx()});
document.addEventListener('mousemove',function(){moved=true},{once:true});
setTimeout(function(){armed=true},8000);
document.documentElement.addEventListener('mouseleave',function(e){if(armed&&moved&&e.clientY<=0&&window.innerWidth>900)openEx()});
exF.addEventListener('submit',function(e){
  e.preventDefault();var em=$('#exMsg');em.textContent='';
  var ph=$('#exPhone');if(!okPhone(ph.value)){em.textContent='Please enter a valid phone number.';ph.focus();return}
  if($('input[name=_honey]',exF).value)return;
  var b=$('#exBtn');b.disabled=true;b.textContent='Sending…';ss('hre_done','1');
  var go=goThanksFactory();
  send(exF,go,function(){b.disabled=false;b.textContent='Request my callback';em.innerHTML='Could not send. Please call <a href="tel:02039810232">0203 981 0232</a>.'});
  exF.innerHTML='<div class="ok" role="status"><svg class="icon" aria-hidden="true"><use href="#icon-check-circle"></use></svg><h3>Request received</h3><p>A flight expert will call you back shortly.</p></div>';
});

/* ---- cookie notice ---- */
var cb=$('#cookieBanner');
if(cb&&!ls('ff_cookie_consent')){
  setTimeout(function(){cb.classList.add('show')},700);
  $('#cookieAccept').addEventListener('click',function(){ls('ff_cookie_consent','accepted');cb.classList.remove('show')});
  $('#cookieDecline').addEventListener('click',function(){ls('ff_cookie_consent','declined');cb.classList.remove('show')});
}
})();
