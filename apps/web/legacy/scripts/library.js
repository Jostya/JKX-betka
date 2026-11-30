"use strict";

const libraryRoot = new URL('../', document.currentScript.src);
const lessonLibraryFiles = [
  {
    name: 'Основы ЖКХ',
    description: 'Полный текст первого урока.',
    format: 'DOCX',
    path: 'materials/lesson-01-source.docx',
  },
  {
    name: 'Презентация к уроку',
    description: 'Слайды с понятиями и схемами.',
    format: 'PDF',
    path: 'materials/lesson-01-slides.pdf',
  },
  {
    name: 'Конспект урока',
    description: 'План занятия и вопросы для обсуждения.',
    format: 'DOCX',
    path: 'materials/lesson-01-notes.docx',
  },
];

function lessonLibraryTopics() {
  return `<ol class="library-topic-list">${studyNotes.map((note, index) => {
    const reward = Lesson.rewards[index];
    return `<li><button type="button" class="library-topic" data-action="theory-open" data-value="${index}"
      aria-labelledby="library-topic-${index}" aria-describedby="library-summary-${index}">
      <span class="library-topic-icon">${icon(reward[2], 22)}</span>
      <span class="library-topic-copy">
        <span class="library-topic-title" id="library-topic-${index}">${e(note.title)}</span>
        <span class="library-topic-description" id="library-summary-${index}">${e(note.goal)}</span>
      </span>
      ${icon('chevron', 16)}
    </button></li>`;
  }).join('')}</ol>`;
}

function lessonLibraryMaterials() {
  return `<section class="surface library-materials" id="lesson-materials" aria-labelledby="lesson-materials-title">
    <h2 id="lesson-materials-title">Материалы урока</h2>
    <ul class="library-file-list">${lessonLibraryFiles.map(file => {
      const isPdf = file.format === 'PDF';
      const behavior = isPdf ? 'target="_blank" rel="noopener"' : 'download';
      return `<li><a class="library-file" href="${new URL(file.path, libraryRoot)}" ${behavior}>
        <span class="library-file-icon">${icon(isPdf ? 'teacher' : 'book', 20)}</span>
        <span class="library-file-copy">
          <strong>${e(file.name)}</strong>
          <span>${e(file.description)}</span>
          <span class="library-file-format">${isPdf ? 'Открыть PDF в новой вкладке' : 'Скачать DOCX'}</span>
        </span>
      </a></li>`;
    }).join('')}</ul>
  </section>`;
}

function libraryScreen() {
  return back('home', 'Мой район')
    + pageHead('Теория и материалы', 'Разберись в теме и применяй её в заданиях района.')
    + `<a class="library-materials-jump" href="#lesson-materials">${icon('book', 18)} Материалы урока</a>
      <div class="library-layout">
        <section class="surface library-topics" aria-labelledby="library-topics-title">
          <h2 id="library-topics-title">Основы ЖКХ</h2>
          ${lessonLibraryTopics()}
          ${window.DistrictStudio?.publishedList() ?? ''}
        </section>
        ${lessonLibraryMaterials()}
      </div>`;
}
