"use strict";

const libraryRoot = new URL('../', document.currentScript.src);
const lessonLibraryFiles = [
  { title:'Презентация', format:'PDF', path:'materials/lesson-01-slides.pdf', glyph:'teacher', slides:22 },
  { title:'Конспект', format:'DOCX', path:'materials/lesson-01-notes.docx', preview:'materials/lesson-01-notes.html', glyph:'glossary' },
  { title:'Текст урока', format:'DOCX', path:'materials/lesson-01-source.docx', preview:'materials/lesson-01-source.html', glyph:'book' },
];
const materialDialog = document.getElementById('material-dialog');
let materialTrigger = null;
let materialObjectUrl = null;
let materialSlide = 1;
let materialSlides = 0;
const downloadIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';

const libraryGroups = [
  ['Дом', [[0, 'Общее имущество'], [2, 'Кто за что отвечает'], [3, 'Заявка о поломке'], [5, 'Текущий и капитальный ремонт']]],
  ['Сети', [[1, 'Ресурсы и сети дома'], [4, 'Отходы и переработка']]],
  ['Соседи', [[6, 'Добрососедство'], [7, 'Повторение материала']]],
];

function libraryNavigation(activeIndex, customId) {
  const groups = libraryGroups.map(([group, topics]) => `<section class="library-group">
    <h2>${e(group)}</h2>
    <ul>${topics.map(([index, label]) => `<li data-library-item>
      <button type="button" class="library-topic" data-action="theory-open" data-value="${index}"${activeIndex === index ? ' aria-current="page"' : ''}>
        ${e(label)}${Base.pupil.readTopics.includes(index)?'<span class="library-topic-done" aria-label="Пройдено">'+icon('check',16)+'</span>':''}
      </button></li>`).join('')}</ul></section>`).join('');
  return `<details class="library-navigation" ${matchMedia('(min-width: 760px)').matches ? 'open' : ''}>
    <summary>Темы уроков</summary>
    <nav aria-label="Темы уроков">${groups}${window.DistrictStudio?.publishedList(customId) ?? ''}
    <p class="library-no-results" hidden>По этому запросу ничего не найдено.</p></nav>
  </details>`;
}

function lessonLibraryMaterials() {
  return `<section class="library-materials" id="lesson-materials" aria-labelledby="lesson-materials-title">
    <h2 id="lesson-materials-title">Материалы урока</h2>
    <ul class="library-file-list">${lessonLibraryFiles.map(({title,format,path,glyph},index)=>`<li class="library-material-row">
      <button class="library-file" type="button" data-action="material-preview" data-value="${index}" aria-haspopup="dialog">
        ${icon(glyph,24)}<span><strong>${e(title)}</strong><small>${format} · Смотреть</small></span></button>
      <a class="library-download" href="${new URL(path,libraryRoot)}" download aria-label="Скачать ${e(title)}" title="Скачать">${downloadIcon}</a>
    </li>`).join('')}</ul>
  </section>`;
}

function showMaterialPreview({title, url, preview=url, filename='', slides=0}, trigger) {
  materialTrigger=trigger;
  materialSlides=slides;
  materialSlide=1;
  materialDialog.innerHTML=`<header class="material-header"><h2 id="material-title">${e(title)}</h2>
    <div><a class="btn secondary" href="${e(url)}" download="${e(filename)}">${downloadIcon}<span>Скачать</span></a>
    <button class="pilot-icon" type="button" data-material-close aria-label="Закрыть просмотр" autofocus>${icon('close',23)}</button></div>
    </header>${slides?`<div class="material-slide-stage"><img alt="" width="900" height="675"></div>
      <div class="material-pagination"><button type="button" class="btn secondary" data-slide-step="-1">Назад</button>
      <span aria-live="polite"></span><button type="button" class="btn secondary" data-slide-step="1">Дальше</button>
      <button type="button" class="btn secondary" data-slide-zoom aria-label="Увеличить слайд" aria-pressed="false" title="Увеличить слайд">${icon('search',20)}</button></div>`:
      `<iframe title="${e(title)}" class="material-frame" src="${e(preview)}"></iframe>`}`;
  if(slides)updateMaterialSlide();
  materialDialog.showModal();
}

function updateMaterialSlide() {
  const picture=materialDialog.querySelector('.material-slide-stage img');
  picture.src=new URL('materials/slides/page-'+materialSlide+'.webp',libraryRoot).href;
  picture.alt='Слайд '+materialSlide+' презентации «Основы ЖКХ»';
  materialDialog.querySelector('.material-pagination span').textContent=materialSlide+' из '+materialSlides;
  materialDialog.querySelector('[data-slide-step="-1"]').disabled=materialSlide<=1;
  materialDialog.querySelector('[data-slide-step="1"]').disabled=materialSlide>=materialSlides;
}

function openLibraryMaterial(index, trigger) {
  const file=lessonLibraryFiles[index];
  if(!file)return;
  const url=new URL(file.path,libraryRoot).href;
  showMaterialPreview({title:file.title,url,preview:file.preview&&new URL(file.preview,libraryRoot).href,slides:file.slides},trigger);
}

function openAttachedPdf(file, trigger) {
  materialObjectUrl=URL.createObjectURL(file.slice(0,file.size,'application/pdf'));
  showMaterialPreview({title:file.name,url:materialObjectUrl,filename:file.name},trigger);
}

function closeMaterialPreview() {
  if(materialDialog.open)materialDialog.close();
}

materialDialog.addEventListener('click',event=>{
  if(event.target===materialDialog||event.target.closest('[data-material-close]'))closeMaterialPreview();
  const zoom=event.target.closest('[data-slide-zoom]');
  if(zoom){
    const stage=materialDialog.querySelector('.material-slide-stage');
    const active=stage.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed',String(active));
    if(!active)stage.scrollTo(0,0);
    return;
  }
  const step=event.target.closest('[data-slide-step]');
  if(!step||step.disabled)return;
  materialSlide+=Number(step.dataset.slideStep);
  updateMaterialSlide();
  if(step.disabled)materialDialog.querySelector('[data-slide-step]:not(:disabled)')?.focus();
});
materialDialog.addEventListener('close',()=>{
  materialDialog.replaceChildren();
  if(materialObjectUrl)URL.revokeObjectURL(materialObjectUrl);
  materialObjectUrl=null;
  if(materialTrigger?.isConnected)materialTrigger.focus({preventScroll:true});
  materialTrigger=null;
});

function libraryFrame(reader, { activeIndex = null, customId = null, materials = lessonLibraryMaterials() } = {}) {
  return `<div class="library-shell">
    <div class="library-toolbar"><span>Библиотека уроков</span>
      <label class="library-search">${icon('search', 20)}<input type="search" placeholder="Поиск по библиотеке" aria-label="Поиск по библиотеке"></label>
    </div>
    <div class="library-layout">
      ${libraryNavigation(activeIndex, customId)}
      <article class="library-reader">${reader}</article>
      ${materials}
    </div>
  </div>`;
}

function libraryScreen() {
  return libraryTopicScreen(0);
}

function libraryTopicScreen(index) {
  const note = studyNotes[index];
  const title = libraryGroups.flatMap(([, topics]) => topics).find(([topic]) => topic === index)?.[1] ?? note.title;
  const isHouse = index === 0;
  const explanation = isHouse ? `<p>Общее имущество — части многоквартирного дома, которыми пользуются жители нескольких квартир. Собственники квартир владеют ими сообща.</p>
    <p>К общему имуществу относятся, например:</p>
    <ul><li>подъезды, лестницы и лестничные площадки;</li><li>лифты, если они есть;</li><li>крыша, фасад и помещения общего пользования;</li>
    <li>внутридомовые сети, обслуживающие несколько помещений.</li></ul>
    <p>Если в подъезде погас свет или шатаются перила, эти вопросы касаются всего дома.</p>`
  : `<p>${e(note.summary)}</p>${note.ideas.map(([, heading, body]) => `<section class="library-reading-section">
    <h2>${e(heading)}</h2><p>${e(body)}</p></section>`).join('')}`;
  const image = new URL('assets/house-common-core.webp', libraryRoot);
  const example = isHouse ? `<div class="library-illustrated-example">
    <figure><img src="${image}" alt="Разрез многоквартирного дома с общей лестницей, квартирами и водопроводом" width="1360" height="907">
    <figcaption>Вход в подъезд, общая лестница и площадки перед лифтом служат всему дому.</figcaption></figure>
    <aside><h2>Пример</h2><p>Лестничная площадка и лампа над ней нужны жителям разных квартир. Если лампа перегорела, о проблеме сообщают в обслуживающую организацию.</p></aside>
  </div>` : `<aside class="library-example"><h2>${e(note.example[0])}</h2><p>${e(note.example[1])}</p></aside>`;
  const linkedMission = Object.hasOwn(pilotMissions, index);
  const practice = linkedMission ? action('mission', 'К миссии', 'secondary', '', index) : '';
  const read=Base.pupil.readTopics.includes(index);
  const marked=`<button class="btn lesson-mark${read?' secondary':''}" type="button" data-action="mark-topic" data-value="${index}" aria-pressed="${read}">
    ${icon('check',19)}${read?'Урок пройден':'Отметить пройденным'}</button>`;
  return libraryFrame(`<h1 data-focus="heading" tabindex="-1">${e(title)}</h1>${explanation}${example}<div class="library-lesson-actions">${marked}${practice}</div>`, { activeIndex: index });
}

document.addEventListener('input', event => {
  const field = event.target.closest('.library-search input');
  if (!field) return;
  const navigation = field.closest('.library-shell').querySelector('.library-navigation');
  const term = field.value.trim().toLocaleLowerCase('ru');
  if (term) navigation.open = true;
  let anyMatches = false;
  for (const section of navigation.querySelectorAll('.library-group')) {
    let sectionMatches = false;
    for (const row of section.querySelectorAll('[data-library-item]')) {
      const matches = row.textContent.toLocaleLowerCase('ru').includes(term);
      row.hidden = !matches;
      sectionMatches ||= matches;
    }
    section.hidden = !sectionMatches;
    anyMatches ||= sectionMatches;
  }
  navigation.querySelector('.library-no-results').hidden = anyMatches;
});
