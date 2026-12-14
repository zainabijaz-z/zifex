(function(){
var ROOT=document.currentScript.src.replace(/assets\/js\/site\.js.*$/,'');
var WA='923068547780';
var NAMES={services:'Services',courses:'Courses',products:'Products',blog:'Blog'};
var m=document.getElementById('menu'),n=document.getElementById('nav');
if(m&&n){m.addEventListener('click',function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});n.addEventListener('click',function(e){if(e.target.closest('a')){n.classList.remove('open');m.setAttribute('aria-expanded',false)}})}
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.card');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});

var f=document.getElementById('cf');
if(f){
 var g=function(n){return f.elements[n].value.trim()};
 var txt=function(){return 'Hello ZIFEX,\n\n'+g('message')+'\n\nName: '+g('name')+'\nEmail: '+g('email')+(g('phone')?'\nPhone: '+g('phone'):'')};
 f.addEventListener('submit',function(e){e.preventDefault()});
 f.querySelector('[data-wa]').addEventListener('click',function(){if(!f.reportValidity())return;window.open('https://wa.me/'+WA+'?text='+encodeURIComponent((g('subject')?g('subject')+'\n\n':'')+txt()),'_blank','noopener')});
 f.querySelector('[data-mail]').addEventListener('click',function(){if(!f.reportValidity())return;location.href='mailto:info@zifex.online?subject='+encodeURIComponent(g('subject')||'Enquiry from website')+'&body='+encodeURIComponent(txt())});
}

/* content added from the admin panel. Text is only ever set with textContent. */
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x}
function safe(u){u=(u||'').trim();if(!u)return'';if(/^(https?:|mailto:|tel:)/i.test(u))return u;if(/^[a-z][a-z0-9+.-]*:|^\/\//i.test(u))return'';return ROOT+u.replace(/^\//,'')}
function link(i,type){return i.page&&!i.body?ROOT+i.page:ROOT+'item.html?type='+type+'&id='+encodeURIComponent(i.id)}
function icon(name){var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),u=document.createElementNS(ns,'use');s.setAttribute('class','ico');s.setAttribute('aria-hidden','true');u.setAttribute('href','#'+(/^i-\w+$/.test(name)?name:'i-shield'));s.appendChild(u);return s}
function card(i,type){
 var a=el('a','card');a.href=link(i,type);
 if(safe(i.image)){var im=el('img','cimg');im.src=safe(i.image);im.alt='';im.loading='lazy';a.appendChild(im)}
 else if(type==='services'){var s=el('span','ic');s.appendChild(icon(i.icon));a.appendChild(s)}
 if(i.price)a.appendChild(el('span','price',i.price));
 a.appendChild(el('h3','',i.title));a.appendChild(el('p','',i.summary));
 if(i.points&&i.points.length){var ul=el('ul');i.points.forEach(function(p){ul.appendChild(el('li','',p))});a.appendChild(ul)}
 a.appendChild(el('span','more','Learn more →'));return a;
}
function dropdowns(data){
 if(!n)return;
 n.querySelectorAll('li>a').forEach(function(a){
  var mt=a.getAttribute('href').match(/(services|courses|products|blog)\/index\.html$/);if(!mt)return;
  var type=mt[1],items=data[type];if(!items.length)return;
  var li=a.parentNode,b=el('button','caret','▾'),box=el('div','drop');
  li.classList.add('has');b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Show '+NAMES[type]+' list');
  items.slice(0,12).forEach(function(i){var x=el('a','',i.title);x.href=link(i,type);box.appendChild(x)});
  var all=el('a','all','View all '+NAMES[type].toLowerCase()+' →');all.href=a.href;box.appendChild(all);
  b.addEventListener('click',function(){var o=li.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  li.addEventListener('keydown',function(e){if(e.key==='Escape'){li.classList.remove('open');b.setAttribute('aria-expanded',false);b.focus()}});
  document.addEventListener('click',function(e){if(!li.contains(e.target)){li.classList.remove('open');b.setAttribute('aria-expanded',false)}});
  li.appendChild(b);li.appendChild(box);
 });
}
function footer(items){
 document.querySelectorAll('.foot h4').forEach(function(h){
  if(h.textContent!=='Services')return;var ul=h.nextElementSibling;ul.textContent='';
  items.slice(0,5).map(function(i){return[i.title,link(i,'services')]}).concat([['All services',ROOT+'services/index.html']]).forEach(function(p){var li=el('li'),a=el('a','',p[0]);a.href=p[1];li.appendChild(a);ul.appendChild(li)});
 });
}
function lists(data){
 document.querySelectorAll('[data-list]').forEach(function(box){
  var type=box.dataset.list,items=data[type].slice(0,+box.dataset.limit||999);
  box.textContent='';items.forEach(function(i){box.appendChild(card(i,type))});
  box.hidden=!items.length;
  var em=document.querySelector('[data-empty="'+type+'"]');if(em)em.hidden=!!items.length;
  var sec=document.querySelector('[data-section="'+type+'"]');if(sec)sec.hidden=!items.length;
 });
}
function hero(label,title,sub){var s=el('section','phero'),w=el('div','wrap');if(label)w.appendChild(el('p','label',label));w.appendChild(el('h1','',title));if(sub)w.appendChild(el('p','sub',sub));s.appendChild(w);return s}
function itemPage(data){
 var box=document.getElementById('item');if(!box)return;
 var q=new URLSearchParams(location.search),type=q.get('type'),i=NAMES.hasOwnProperty(type)&&data[type].filter(function(x){return x.id===q.get('id')})[0];
 box.textContent='';
 if(!i){box.appendChild(hero('','Not found','This item is no longer available.'));return}
 document.title=i.title+' | ZIFEX';
 box.appendChild(hero(NAMES[type],i.title,i.summary));
 var s=el('section','block'),w=el('div','wrap art');
 if(safe(i.image)){var im=el('img','cimg');im.src=safe(i.image);im.alt=i.title;w.appendChild(im)}
 if(i.date)w.appendChild(el('p','meta',i.date));
 if(i.price)w.appendChild(el('span','price',i.price));
 (i.body||'').split(/\n\s*\n/).forEach(function(block){
  var lines=block.trim().split('\n');if(!lines[0])return;
  if(lines.every(function(l){return /^- /.test(l)})){var ul=el('ul');lines.forEach(function(l){ul.appendChild(el('li','',l.slice(2)))});w.appendChild(ul)}
  else w.appendChild(el('p','pre',lines.join('\n')));
 });
 var row=el('div','actions');
 if(type!=='blog'){
  var verb={courses:'Enroll now',products:'Order now',services:'Get a quote'}[type];
  var a=el('a','btn primary',verb);a.href=safe(i.link)||'https://wa.me/'+WA+'?text='+encodeURIComponent('Hello ZIFEX, I am interested in: '+i.title);a.target='_blank';a.rel='noopener';row.appendChild(a);
 }
 var back=el('a','btn','← All '+NAMES[type].toLowerCase());back.href=ROOT+type+'/index.html';row.appendChild(back);
 w.appendChild(row);s.appendChild(w);box.appendChild(s);
}
fetch(ROOT+'data/content.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
 Object.keys(NAMES).forEach(function(k){d[k]=(d[k]||[]).filter(function(i){return !i.hidden})});
 dropdowns(d);footer(d.services);lists(d);itemPage(d);
}).catch(function(){var b=document.getElementById('item');if(b){b.textContent='';b.appendChild(hero('','Could not load','Please refresh the page.'))}});
})();
