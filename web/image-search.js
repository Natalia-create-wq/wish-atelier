function enablePictureSearch(form) {
  const query = form.elements.imageQuery;
  const title = form.elements.title;
  const results = form.querySelector('.picture-results');
  const status = form.querySelector('.picture-status');
  const choice = form.elements.chosenImage;
  let timer, controller, revision = 0;

  function schedule() {
    const term = (query.value.trim() || title.value.trim()).slice(0, 100);
    const version = ++revision;
    clearTimeout(timer);
    controller?.abort();
    results.replaceChildren();
    choice.value = '';
    form.elements.imageSource.value = '';
    status.textContent = '';
    if (term.length < 2) return;
    status.textContent = 'Ищем картинки…';
    timer = setTimeout(async () => {
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const params = new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrsearch:term,gsrlimit:'16',gsrnamespace:'0',prop:'pageimages|info',inprop:'url',piprop:'thumbnail',pithumbsize:'640'});
        const host = /[а-яё]/i.test(term) ? 'ru.wikipedia.org' : 'en.wikipedia.org';
        const response = await fetch('https://'+host+'/w/api.php?'+params,{signal:controller.signal});
        if (!response.ok) throw Error();
        const payload = await response.json();
        if(payload.error) throw Error();
        if(version !== revision || !query.isConnected) return;
        const pages = Object.values(payload.query?.pages || {}).filter(p=>p.thumbnail?.source?.startsWith('https://upload.wikimedia.org/')).sort((a,b)=>a.index-b.index).slice(0,9);
        status.textContent = pages.length ? 'Нажми на картинку, чтобы выбрать её.' : 'Картинок не нашлось. Попробуй более короткий запрос.';
        for(const p of pages) {
          const button = document.createElement('button');
          button.type = 'button';
          button.setAttribute('aria-pressed','false');
          button.title = p.title;
          const img = new Image();
          img.alt = p.title;
          img.src = p.thumbnail.source;
          button.append(img);
          button.onclick = () => {
            results.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
            button.setAttribute('aria-pressed','true');
            choice.value = p.thumbnail.source;
            form.elements.imageSource.value = p.fullurl;
            status.textContent = 'Выбрано: '+p.title;
          };
          results.append(button);
        }
      } catch {
        if(version === revision && query.isConnected) status.textContent = 'Не удалось загрузить картинки. Проверь интернет и попробуй ещё раз.';
      } finally {clearTimeout(timeout)}
    },350);
  }
  query.addEventListener('input',schedule);
  title.addEventListener('input',()=>{if(!query.value.trim())schedule()});
  form.closest('dialog').addEventListener('close',()=>{revision++;clearTimeout(timer);controller?.abort()},{once:true});
}
