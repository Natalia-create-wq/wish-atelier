// Each group contains thumbnails observed in Pinterest's results for this subject.
const pinGroups = [
 ['Париж зимой','париж франци эйфел башн зим снег снеж paris france eiffel winter tower snow','d00d28c16d519d3175788803609d3e0b 985fa62733009417ad136958961d8755 bf4ef0405c826a069d5bb8ee8b92bd5c f070c79f5cf9075a6f7f782aa219bd64','париж эйфел paris eiffel франци france'],
 ['Улицы Токио','япон токио улиц japan tokyo street','c4effc198c346999d99129e0e556f755 413e2797d37b59f60c848594621f01bd a2b2b664830b3f7c55614edf24e2e0c7','япон токио japan tokyo'],
 ['Осака · Дотонбори','осак дотонбор япон ночн вечер osaka dotonbori japan night','d9520e20410e35375a99648321b7b8cc 95d490d27af2e3e5662e7d8656982026 66e6416c092cfea7265c40e7e4ef2c95','осак дотонбор япон osaka dotonbori japan'],
 ['Студия пилатеса','пилатес реформер студи pilates studio reformer','de3e02854ff823b2f4704761dfbb02b9 f931ce2ec709bf67962707f05217a17f 52fa1cf70f42d4774a7f761d9d6329b4','пилатес реформер pilates reformer'],
 ['Розовые наушники','розов наушник pink headphone','8e25fb9836551be62f06d52f8520eb7c c40bb469018ac60e1f2c0082205ba0c3 05452658ecc5d963f4d1dcbc16804695','наушник headphone'],
 ['Букет розовых пионов','букет цвет пион розов peon flower pink bouquet','6fa7f89de1b2ef2b402b1232ac876ce5 f285e0319c039dce4f7bcb7d68cf4b65 ae9cc939ca3359e3a1b3cf91eeb0aba7','букет цвет пион peon flower bouquet'],
 ['Уютная спальня с гирляндой','спальн уютн комнат гирлянд интерьер bedroom cozy room light','edc427240243be13d6ec3f8aedbc85f2 00d6395c80c0664c3a2bb6fb7bef7be3 fb3ff21485f56fa3633be81a10043eac','спальн комнат bedroom room интерьер'],
 ['Пляжи Мальдив','море моря мальдив океан пляж остров beach maldive ocean sea island','70ed84f0a1010a428ff14f5f7fd0d14d 0f4ada8a18bd37d77302b2b6214e998f a0b66deb616586c844dd785978773c46','море моря мальдив океан пляж остров beach maldive ocean sea island'],
 ['Учёба за уютным столом','учеб конспект стол рабоч уютн study desk note cozy','54f3c0f31c70133de0df35324433be05 af15ba29f914b1f71784dd59de6d94c5 6a5c8fa5d68459c1790fef89a56e4d68','учеб конспект стол study desk note'],
 ['Новогодняя ёлка','елк новогодн нов год рождеств украшен розов christmas tree ornament pink','65f416c3c460f7aec317848ab16c306a 6ab1ff926ed7f7c59d9f5f320d608eb4 c12b450ac5cd4ccaf251b934bab19cf5','елк новогодн рождеств год christmas tree']
];
// Extra words describe a wish. Only a subject match makes a collection eligible.
function findPinGroups(term) {
 const words = [...new Set(term.toLowerCase().replaceAll('ё','е').match(/[\p{L}\d]+/gu) || [])];
 const query = words.join(' ');
 const colors = /^(?:бел(?:ый|ые|ая|ую|ого|ых|ыми|ом|ой|ое)|черн|красн|голуб|син(?:ий|яя|ие|их|юю|его)|зелен|фиолет|серебр|желт|бордов|white$|black$|blue$|red$|green$|purple$|yellow$)/;
 function matches(word, tags) {
   if (tags.includes(word)) return true;
   if (/^(?:цвета|цветом|цветной|цветная|цветные|цвету|столиц|столет|годовщин)/.test(word)) return false;
   if (word === 'моря' || word === 'морю' || word === 'морем') return tags.includes('море');
   return tags.some(tag => tag.length >= 3 && word.startsWith(tag));
 }
 const ranked = [];
 for (const group of pinGroups) {
   const tags = group[1].split(' '), subjects = group[3].split(' ');
   const subjectsFound = words.filter(word => matches(word, subjects));
   if (!subjectsFound.length) continue;
   if (subjectsFound.every(word => /^год/.test(word)) && !/нов(?:ый|ого|ом|ому|ым) год/.test(query)) continue;
   if (tags.includes('розов') && words.some(word => colors.test(word))) continue;
   if (tags.includes('зим') && words.some(word => /^(?:летом|летн|осен|весн|spring$|summer$|autumn$|fall$)/.test(word))) continue;
   const score = subjectsFound.length * 2 + words.filter(word => matches(word, tags)).length;
   ranked.push({group, score});
 }
 const best = Math.max(0,...ranked.map(item => item.score));
 return ranked.filter(item => item.score === best).map(item => item.group);
}
function enablePictureSearch(form) {
 const {imageQuery:query,title,chosenImage:choice,imageSource:source}=form.elements;
 const results=form.querySelector('.picture-results'),status=form.querySelector('.picture-status');
 const tools=document.createElement('div');
 tools.innerHTML='<a target="_blank" rel="noopener noreferrer" class="pin-search-link">Открыть поиск в Pinterest ↗</a><details><summary>Добавить свой пин по ссылке</summary><label>Ссылка на пин или изображение<input type="url" placeholder="https://www.pinterest.com/pin/…"></label><button type="button" class="new">Добавить пин</button></details><div class="pin-preview"></div>';
 results.after(tools);
 const link=tools.querySelector('a'),input=tools.querySelector('input'),preview=tools.querySelector('.pin-preview');
 function select(image,url,label){
   choice.value=image;source.value=url;preview.replaceChildren();
   const node=image?new Image():document.createElement('iframe');
   if(image){node.alt=label;node.src=image}else{node.src='https://assets.pinterest.com/ext/embed.html?id='+url.split('/')[4];node.title='Выбранный пин Pinterest'}
   const caption=document.createElement('p');caption.textContent='Выбрано · '+label;
   const clear=document.createElement('button');clear.type='button';clear.textContent='Убрать';clear.onclick=()=>{choice.value='';source.value='';preview.replaceChildren();for(const b of results.children)b.setAttribute('aria-pressed','false')};
   preview.append(node,caption,clear);
   for(const b of results.children)b.setAttribute('aria-pressed',String(b.dataset.src===image));
 }
 tools.querySelector('button').onclick=()=>{
   let u;try{u=new URL(input.value.trim())}catch{}
   const match=u?.pathname.match(/^\/pin\/(?:[^/]*--)?(\d+)\/?$/);
   if(u?.protocol==='https:'&&/^(?:[a-z]+\.)?pinterest\.(?:com|ru|co\.uk|fr|de|ca)$/.test(u.hostname)&&match)select('','https://www.pinterest.com/pin/'+match[1]+'/','Мой пин');
   else if(u?.protocol==='https:'&&u.hostname==='i.pinimg.com')select(u.href,u.href,'Мой пин');
   else {status.textContent='Открой пин в браузере и скопируй полный адрес со словом /pin/ или адрес картинки i.pinimg.com.';return}input.value='';
 };
 function search(){
   const q=(query.value.trim()||title.value.trim()).slice(0,100);
   results.replaceChildren();link.hidden=!q;link.href='https://www.pinterest.com/search/pins/?q='+encodeURIComponent(q+' эстетика');
   const groups=q.length>1?findPinGroups(q):[];
   status.textContent=q.length<2?'':groups.length?'Выбери фото из подборки Pinterest.':'Для этой темы открой поиск Pinterest и добавь понравившийся пин по ссылке.';
   for(const [name,,ids] of groups)for(const hash of ids.split(' ')){
     const src='https://i.pinimg.com/474x/'+[hash.slice(0,2),hash.slice(2,4),hash.slice(4,6),hash+'.jpg'].join('/');
     const b=document.createElement('button');b.type='button';b.title=name;b.dataset.src=src;b.setAttribute('aria-pressed',String(src===choice.value));
     const img=new Image();img.alt=name;img.referrerPolicy='no-referrer';img.src=src;b.append(img);b.onclick=()=>select(src,src,name);results.append(b);
   }
 }
 query.addEventListener('input',search);title.addEventListener('input',()=>{if(!query.value.trim())search()});search();
}
