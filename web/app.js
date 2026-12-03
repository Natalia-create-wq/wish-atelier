const app=document.querySelector('#app'), modal=document.querySelector('#modal'), form=document.querySelector('#form');
const key='wish-atelier-v1';
let data=JSON.parse(localStorage.getItem(key)||'[]'), page, current,mode;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={board:'Карты желаний',list:'Виш-листы'},sing={board:'Карта желаний',list:'Виш-лист'};
const id=()=>crypto.randomUUID();
function go(p){location.hash=p}
function persist(next){localStorage.setItem(key,JSON.stringify(next));data=next}
function tiles(items){return '<div class="grid">'+items.map(o=>'<button class="tile" data-go="'+o.type+'/'+o.id+'"><span class="meta">'+sing[o.type]+'</span><h3>'+esc(o.title)+'</h3><span class="meta">Добавлено желаний · '+o.items.length+'</span></button>').join('')+'</div>'}
function choice(type,title,desc,label,art){return '<button class="choice '+(type==='list'?'pink':'')+'" data-go="'+type+'"><span class="ico">'+(type==='list'?'♡':'▧')+'</span><h2>'+title+'</h2><p>'+desc+'</p><span class="pill">'+label+'</span><span class="art" aria-hidden="true">'+art+'</span></button>'}
function entries(o){return '<div class="grid '+(o.type==='board'?'collage':'')+'">'+o.items.map(x=>'<article class="tile '+(x.done?'done':'')+'">'+(x.image?'<img alt="" referrerpolicy="no-referrer" src="'+esc(x.image)+'">':/^https:\/\/www\.pinterest\.com\/pin\/\d+\/$/.test(x.imageSource||'')?'<iframe loading="lazy" title="Пин Pinterest" src="https://assets.pinterest.com/ext/embed.html?id='+x.imageSource.split('/')[4]+'"></iframe>':'')+(x.imageSource?'<a class="photo-source" target="_blank" rel="noopener noreferrer" href="'+esc(x.imageSource)+'">Источник фото</a>':'')+(x.author?'<span class="meta">Загадал(а) · '+esc(x.author)+'</span>':'')+'<h3>'+esc(x.title)+'</h3>'+(x.note?'<p>'+esc(x.note)+'</p>':'')+(x.url?'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">Открыть ссылку</a></p>':'')+((o.type==='board'||o.owner)?'<div class="row"><button class="new" data-toggle="'+x.id+'">'+(x.done?'✓ Исполнилось':'♡ Хочу')+'</button><button class="del" data-remove="'+x.id+'">Удалить</button></div>':'')+'</article>').join('')+'</div>'}
let remote=null;
function render(){
 const [p,uid]=location.hash.slice(1).split('/');page=Object.hasOwn(names,p)?p:'home';current=(page==='list'&&remote?.id===uid?remote:null)||data.find(o=>o.type===page&&o.id===uid);
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===page));
 if(page==='home'){app.innerHTML='<div class="wrap"><section class="hero"><canvas class="winter" aria-hidden="true"></canvas><span class="sky" aria-hidden="true">✧ ❄ ✧</span><span class="star s1">✧</span><span class="star s2">✦</span><h1>Загадай <i>желание</i></h1><p>Мечты на новый год и подарки для самых близких.</p></section><div class="choices">'+choice('board','Карта желаний','Собери свой год из красивых кадров, планов и больших мечтаний.','Мои карты','<span class="pol"><b></b></span><span class="pol front"><b></b></span>')+choice('list','Виш-листы','Узнай, что друзья хотят найти под ёлкой, и собери идеи подарков.','Мои списки','<span class="gift"><i class="bow"></i><i class="bow r"></i></span>')+'</div><section class="recent"><div class="row"><h2>Мои коллекции</h2><button class="new" data-create>＋ Создать</button></div>'+(data.length?tiles(data):'<div class="empty"><strong>Здесь будут твои коллекции</strong>Создай первую карту или виш-лист.</div>')+'</section></div>';paintWinter();return}
 const grouped=data.filter(o=>o.type===page);
 app.innerHTML='<section class="wrap section"><button class="back" data-go="'+(current?page:'home')+'">‹ '+(current?names[page]:'Главная')+'</button><div class="row"><h1>'+esc(current?current.title:names[page])+'</h1><button class="primary" '+(current?'data-add':'data-create')+'>'+(current?'＋ Желание':page==='board'?'＋ Создать карту':'＋ Создать список')+'</button></div>'+(current&&page==='list'?'<div class="share"><span>🎁 Друзья могут добавлять подарки по ссылке</span><button class="new" data-share>Скопировать ссылку</button></div>':'')+(current?(current.items.length?entries(current):'<div class="empty">Добавь первое желание в свою коллекцию.</div>')+((page!=='list'||current.owner)?'<p><button class="del" data-delete>Удалить коллекцию</button></p>':''):grouped.length?tiles(grouped):'<div class="empty">'+(page==='board'?'Создай первую карту и добавь на неё картинки своих мечтаний.':'Создай первый виш-лист и собери идеи подарков.')+'</div>')+'</section>';
}
function openForm(item){
 mode=item?'item':'collection';form.reset();document.querySelector('#err').textContent='';
 document.querySelector('#formtitle').textContent=item?'Новое желание':page==='home'?'Новая коллекция':page==='board'?'Новая карта':'Новый виш-лист';
 document.querySelector('#fields').innerHTML=(!item&&page==='home'?'<label>Тип коллекции<select name="type"><option value="board">Карта желаний</option><option value="list">Виш-лист</option></select></label>':'')+'<label>Название<input required maxlength="100" name="title" placeholder="'+(item?'О чём ты мечтаешь?':page==='list'?'Например, подарки на Новый год':'Например, мой 2027 год')+'"></label>'+(item?'<label>Заметка<textarea name="note" maxlength="1500" rows="2"></textarea></label>'+(page==='list'?'<label>Твоё имя<input name="author" required maxlength="100" placeholder="Как тебя зовут?"></label><label>Ссылка на подарок<input name="url" type="url" placeholder="https://"></label>':'')+(page==='board'?'<label>Поиск картинок<input name="imageQuery" type="search" maxlength="100" placeholder="Например, Париж зимой"></label><input type="hidden" name="chosenImage"><input type="hidden" name="imageSource"><p class="picture-status" role="status"></p><div class="picture-results"></div>':''):'');if(item&&page==='board')enablePictureSearch(form);modal.showModal()
}
form.onsubmit=async e=>{e.preventDefault();const submit=form.querySelector('.primary');if(submit.disabled)return;submit.disabled=true;try{const f=new FormData(form),title=f.get('title').trim();if(!title)throw Error('Введи название.');if(mode==='collection'){const o={id:id(),type:f.get('type')||page,title,items:[]};if(o.type==='list')Object.assign(o,await request('/api/lists','POST',{title}));persist([o,...data]);go(o.type+'/'+o.id)}else{const url=(f.get('url')||'').trim();if(url&&!/^https?:\/\//i.test(url))throw Error('Добавь ссылку с https:// или http://.');if(current.type==='list'){await request('/api/lists/'+current.id+'/items','POST',{title,note:f.get('note'),url,author:f.get('author').trim()});modal.close();await route();return}const image=f.get('chosenImage')||'';const x={id:id(),title,note:f.get('note'),url,image,imageSource:f.get('imageSource')||'',done:false};persist(data.map(o=>o.id===current.id?{...o,items:[x,...o.items]}:o))}modal.close();render()}catch(error){document.querySelector('#err').textContent=error.name==='QuotaExceededError'?'Память браузера заполнена. Попробуй картинку меньшего размера.':error.message}finally{submit.disabled=false}};
document.querySelector('#close').onclick=()=>modal.close();
async function click(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('share'in d){const link=location.href;try{await navigator.clipboard.writeText(link);b.textContent='Ссылка скопирована ✓'}catch{prompt('Ссылка для друзей',link)}return}
 if(d.go)go(d.go);else if('create'in d)openForm(false);else if('add'in d)openForm(true);else if('delete'in d&&confirm('Удалить эту коллекцию со всеми желаниями?')){if(page==='list')await request('/api/lists/'+current.id,'DELETE',null,current.owner);persist(data.filter(o=>o.id!==current.id));go(page)}else if(d.toggle||d.remove){if(d.remove&&!confirm('Удалить желание?'))return;if(page==='list'){const xid=d.remove||d.toggle;await request('/api/lists/'+current.id+'/items/'+xid,d.remove?'DELETE':'PATCH',{done:!current.items.find(x=>x.id===xid).done},current.owner);await route();return}persist(data.map(o=>o.id!==current.id?o:{...o,items:d.remove?o.items.filter(x=>x.id!==d.remove):o.items.map(x=>x.id===d.toggle?{...x,done:!x.done}:x)}));render()}};

async function request(path,method='GET',body,owner){
 const headers={'Content-Type':'application/json'};if(owner)headers['X-Owner-Key']=owner;
 const response=await fetch(path,{method,headers,body:body?JSON.stringify(body):undefined,cache:'no-store'});
 if(!response.ok)throw Error(response.status===404?'Этот список удалён или ссылка неверна.':'Не удалось сохранить или загрузить список. Проверь соединение и попробуй ещё раз.');
 return response.json()
}
async function route(){
 const hash=location.hash,[section,uid]=hash.slice(1).split('/');
 if(section==='list'&&uid){
 if(remote?.id!==uid)app.innerHTML='<div class="wrap section">Открываем виш-лист…</div>';
 try{const result=await request('/api/lists/'+encodeURIComponent(uid));if(hash!==location.hash)return;
 remote={...result,id:uid,type:'list',owner:data.find(o=>o.id===uid)?.owner};
 if(remote.owner)persist(data.map(o=>o.id===uid?{...o,title:result.title,items:result.items}:o))}
 catch(err){if(hash===location.hash)app.innerHTML='<div class="wrap section"><p>'+esc(err.message)+'</p><button class="new" data-go="home">На главную</button></div>';return}
 }else remote=null;render()
}
document.onclick=e=>click(e).catch(err=>alert(err.message));
window.onhashchange=()=>{route();scrollTo(0,0)};
window.onfocus=()=>{if(location.hash.startsWith('#list/')&&!modal.open)route()};
route();
