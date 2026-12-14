(function(){
var TYPES={services:'Services',courses:'Courses',products:'Products',blog:'Blog'};
var data=null,type='services',editing=null,busy=false;
var $=function(id){return document.getElementById(id)};
var login=$('login'),form=$('edit');
function say(msg,bad){var s=$('status');s.textContent=msg;s.className=msg?'note '+(bad?'err':'ok'):'';if(msg)s.scrollIntoView({block:'nearest'})}
function el(tag,cls,text){var x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x}

function api(path,opt){
 opt=opt||{};
 return fetch('/api/gh?p='+encodeURIComponent(path),{method:opt.method||'GET',cache:'no-store',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:opt.body&&JSON.stringify({message:opt.body.message,content:opt.body.content,sha:opt.body.sha})}).then(function(r){
  if(r.ok)return r.json();
  return r.json().catch(function(){return{}}).then(function(j){var e=new Error(j.error||({401:'Session expired. Please sign in again.',409:'The file changed meanwhile. Please try again.',422:'GitHub rejected the change. Please try again.'}[r.status])||('Error '+r.status));e.status=r.status;throw e});
 });
}
function b64(bytes){var s='';for(var i=0;i<bytes.length;i+=32768)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+32768));return btoa(s)}
function read(){
 return api('/contents/data/content.json').then(function(f){
  var bin=atob(f.content.replace(/\n/g,''));
  var d=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,function(c){return c.charCodeAt(0)})));
  Object.keys(TYPES).forEach(function(k){d[k]=d[k]||[]});
  return{d:d,sha:f.sha};
 });
}
function put(path,content,message,sha){return api('/contents/'+path,{method:'PUT',body:{message:message,content:content,sha:sha}})}
/* always edit the newest copy, so an older tab cannot overwrite newer work */
function commit(change,message){
 return read().then(function(x){change(x.d);return put('data/content.json',b64(new TextEncoder().encode(JSON.stringify(x.d,null,2))),message,x.sha).then(function(){data=x.d})});
}
function run(promiseFn,done){
 if(busy)return;busy=true;say('Saving…');
 promiseFn().then(function(){render();say(done)}).catch(function(e){say(e.message,true)}).then(function(){busy=false});
}
/* resize and re-encode the picture; this also strips photo metadata such as location */
function upload(file){
 if(!file)return Promise.resolve(null);
 return createImageBitmap(file).then(function(img){
  var k=Math.min(1,1200/img.width),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  var url=c.toDataURL('image/webp',.82),ext=url.indexOf('data:image/webp')===0?'webp':'png';
  var path='assets/uploads/'+Date.now()+'.'+ext;
  return put(path,url.split(',')[1],'Upload picture').then(function(){return path});
 });
}
function open(i){
 editing=i;form.reset();
 ['title','summary','body','price','date','link'].forEach(function(k){form.elements[k].value=(i&&i[k])||''});
 form.elements.icon.value=(i&&i.icon)||'i-shield';
 form.elements.hidden.checked=!!(i&&i.hidden);
 if(!i&&type==='blog')form.elements.date.value=new Date().toISOString().slice(0,10);
 form.querySelector('[data-if=image]').hidden=!(i&&i.image);
 $('formtitle').textContent=i?'Edit: '+i.title:'Add new';
}
function btn(text,fn,cls){var b=el('button','btn sm '+(cls||''),text);b.type='button';b.addEventListener('click',fn);return b}
function find(d,id){return d[type].findIndex(function(x){return x.id===id})}
function render(){
 $('tabs').textContent='';
 Object.keys(TYPES).forEach(function(k){var b=btn(TYPES[k]+' ('+data[k].length+')',function(){type=k;say('');render()});b.setAttribute('role','tab');b.setAttribute('aria-selected',k===type);$('tabs').appendChild(b)});
 $('heading').textContent=TYPES[type];
 var rows=$('rows');rows.textContent='';
 data[type].forEach(function(i){
  var tr=el('tr'),name=el('td','',i.title+(i.hidden?' (hidden)':'')),cell=el('td'),acts=el('div','acts');
  var move=function(step){run(function(){return commit(function(d){var a=find(d,i.id),b=a+step;if(a<0||b<0||b>=d[type].length)return;var t=d[type][a];d[type][a]=d[type][b];d[type][b]=t},'Reorder '+type)},'Order saved.')};
  acts.appendChild(btn('Edit',function(){open(i);form.scrollIntoView()}));
  acts.appendChild(btn('↑',function(){move(-1)}));acts.appendChild(btn('↓',function(){move(1)}));
  acts.appendChild(btn('Delete',function(){if(!confirm('Delete "'+i.title+'"?'))return;run(function(){return commit(function(d){var a=find(d,i.id);if(a>=0)d[type].splice(a,1)},'Delete from '+type).then(function(){open(null)})},'Deleted.')},'danger'));
  cell.appendChild(acts);tr.appendChild(name);tr.appendChild(cell);rows.appendChild(tr);
 });
 if(!data[type].length){var tr=el('tr');tr.appendChild(el('td','','Nothing here yet. Use the form below to add your first item.'));rows.appendChild(tr)}
 form.querySelectorAll('[data-for]').forEach(function(x){x.hidden=x.dataset.for.indexOf(type)<0});
 if(!editing||find(data,editing.id)<0)open(null);
}
form.addEventListener('submit',function(e){
 e.preventDefault();
 var el_=form.elements,old=editing,t=type,link=el_.link.value.trim();
 if(link&&!/^https:\/\//i.test(link)){say('The button link must start with https://',true);return}
 run(function(){
  return upload(el_.file.files[0]).then(function(path){
   var title=el_.title.value.trim();
   var item=Object.assign({},old||{id:(title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item')+'-'+Date.now().toString(36)});
   ['summary','body','price','date','link'].forEach(function(k){item[k]=el_[k].value.trim()});
   item.title=title;item.hidden=el_.hidden.checked;
   if(t==='services')item.icon=el_.icon.value;
   if(path)item.image=path;else if(el_.noimage.checked)delete item.image;
   return commit(function(d){var a=d[t].findIndex(function(x){return x.id===item.id});if(a>=0)d[t][a]=item;else if(t==='services')d[t].push(item);else d[t].unshift(item)},(old?'Update ':'Add ')+t+': '+title).then(function(){editing=null});
  });
 },'Saved. It will appear on the website in a few minutes.');
});
$('cancel').addEventListener('click',function(){open(null)});
[['i-shield','Shield'],['i-net','Network'],['i-cloud','Cloud'],['i-web','Web'],['i-eye','Monitoring'],['i-desk','Computer'],['i-cam','Camera'],['i-cap','Training'],['i-code','Code'],['i-lock','Lock'],['i-db','Database'],['i-gear','Gear']].forEach(function(p){var o=el('option','',p[1]);o.value=p[0];form.elements.icon.appendChild(o)});

function enter(){
 read().then(function(x){data=x.d;login.hidden=true;$('dash').hidden=false;say('');render()}).catch(function(e){login.hidden=false;$('dash').hidden=true;if(!/Session expired/.test(e.message))say(e.message,true)});
}
login.addEventListener('submit',function(e){
 e.preventDefault();var f=login.elements;say('Signing in…');
 fetch('/api/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:JSON.stringify({password:f.password.value,code:f.code.value})}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||'Sign-in failed.');f.password.value='';f.code.value='';enter()})}).catch(function(e){say(e.message,true)});
});
$('out').addEventListener('click',function(){fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'X-Admin':'1'}}).then(function(){location.reload()})});
enter();
})();
