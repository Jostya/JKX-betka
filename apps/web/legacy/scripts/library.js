"use strict";

const libraryRoot = new URL('../', document.currentScript.src);
const lessonLibraryFiles = [
  ['Презентация', 'PDF', 'materials/lesson-01-slides.pdf', 'teacher'],
  ['Конспект', 'DOCX', 'materials/lesson-01-notes.docx', 'glossary'],
  ['Текст урока', 'DOCX', 'materials/lesson-01-source.docx', 'book'],
];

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
        ${e(label)}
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
    <ul class="library-file-list">${lessonLibraryFiles.map(([title, fileType, path, glyph]) => {
      const isPdf = fileType === 'PDF';
      const behavior = isPdf ? 'target="_blank" rel="noopener"' : 'download';
      return `<li><a class="library-file" href="${new URL(path, libraryRoot)}" ${behavior}
        aria-label="${e(title)}. ${isPdf ? 'Открыть PDF в новой вкладке' : 'Скачать DOCX'}">
        ${icon(glyph, 24)}<span><strong>${e(title)}</strong><small>${fileType}</small></span>${icon('chevron', 17)}
      </a></li>`;
    }).join('')}</ul>
  </section>`;
}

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
  const image = new URL('assets/pilot-house.webp', libraryRoot);
  const example = isHouse ? `<div class="library-illustrated-example">
    <figure><img src="${image}" alt="Разрез многоквартирного дома с общей лестницей, квартирами и водопроводом" width="1360" height="907">
    <figcaption>Вход в подъезд, общая лестница и площадки перед лифтом служат всему дому.</figcaption></figure>
    <aside><h2>Пример</h2><p>Лестничная площадка и лампа над ней нужны жителям разных квартир. Если лампа перегорела, о проблеме сообщают в обслуживающую организацию.</p></aside>
  </div>` : `<aside class="library-example"><h2>${e(note.example[0])}</h2><p>${e(note.example[1])}</p></aside>`;
  const linkedMission = Object.hasOwn(pilotMissions, index);
  const practice = linkedMission ? action('mission', 'К заданию', '', 'arrow', index) : '';
  return libraryFrame(`<h1 data-focus="heading" tabindex="-1">${e(title)}</h1>${explanation}${example}${practice}`, { activeIndex: index });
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