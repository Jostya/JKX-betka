import { escape } from '../../src/app/ui.js';
import { isCorrect, MAX_RESPONSE_CHARS, responseFileTypes, validateAttachment, validateLesson, validateResponse } from '../../src/core/lesson.js';
import { listLessons, listProgress, listSubmissions, saveAnswer, saveLesson, saveSubmission, startLesson } from '../../src/core/repository.js';
import { lessonScreen } from '../../src/student/screens.js';
import { editor, emptyQuestion, newDraft, questionEditor, readEditor } from '../../src/teacher/screens.js';

let lessons = [];
let progress = {};
let submissions = {};
let storageError = '';
let publishedTitle = '';

function studioButton(intent, label, { id = '', variant = 'secondary', index = '' } = {}) {
  return `<button type="button" class="btn ${variant}" data-studio="${intent}" data-lesson="${escape(id)}"
    data-index="${index}">${escape(label)}</button>`;
}

function lessonStatus(lesson) {
  if (lesson.status === 'draft') return 'Черновик';
  if (submissions[lesson.id]) return 'Есть ответ ученика';
  if (progress[lesson.id]?.completed) return 'Пройден';
  if (progress[lesson.id]?.phase) return 'В процессе';
  return 'Опубликован';
}

function studioRows(entries, teacher) {
  return entries.map(lesson => `<li>
    <div><h3>${escape(lesson.title || 'Урок без названия')}</h3>
      <p>${lessonStatus(lesson)}${lesson.status === 'published' ? ` · ${lesson.minutes} мин` : ''}</p></div>
    ${teacher
      ? studioButton(lesson.status === 'draft' ? 'edit' : 'preview', lesson.status === 'draft' ? 'Редактировать' : 'Посмотреть', { id: lesson.id })
      : studioButton('open', progress[lesson.id]?.completed ? 'Посмотреть' : 'Открыть урок', { id: lesson.id })}
  </li>`).join('');
}

function publishedList(activeId) {
  const published = lessons.filter(lesson => lesson.status === 'published');
  if (!published.length) return '';
  return `<section class="library-group"><h2>От учителя</h2><ul>${published.map(lesson => `
    <li data-library-item><button type="button" class="library-topic" data-studio="open"
      data-lesson="${escape(lesson.id)}"${activeId === lesson.id ? ' aria-current="page"' : ''}>
      ${escape(lesson.title)}${submissions[lesson.id] ? '<small class="library-lesson-status">Ответ отправлен</small>' :
      progress[lesson.id]?.completed ? '<small class="library-lesson-status">Пройден</small>' : ''}
    </button></li>`).join('')}</ul></section>`;
}

function teacherList() {
  return `<section class="surface studio-list-panel" aria-labelledby="studio-teacher">
    <div class="studio-list-head"><h2 id="studio-teacher">Мои уроки</h2>
    ${storageError ? '' : studioButton('new', 'Создать урок', { variant: '' })}</div>
    ${storageError ? `<p role="alert">${escape(storageError)}</p>` : ''}
    ${publishedTitle ? `<p class="studio-notice" role="status">Урок «${escape(publishedTitle)}» опубликован в разделе «Уроки».</p>` : ''}
    <p class="studio-local">Демо для одного ученика. Уроки, ответы и файлы хранятся в этом браузере и доступны при смене роли на этом устройстве.</p>
    ${lessons.length ? `<ul class="studio-list">${studioRows(lessons, true)}</ul>` : '<p>Подготовьте собственный урок и опубликуйте его для учеников.</p>'}
  </section>`;
}

function show(view, focus = 'heading') {
  page.authored = view;
  if (page.screen === 'authored') render(focus, true);
  else go('authored');
}

function newLesson() {
  if (Base.teacher && !storageError) show({ mode: 'edit', draft: newDraft() });
}

function edit(id) {
  const lesson = lessons.find(item => item.id === id && item.status === 'draft');
  if (Base.teacher && lesson) show({ mode: 'edit', draft: lesson });
}

function preview(id) {
  if (Base.teacher && lessons.some(lesson => lesson.id === id)) show({ mode: 'preview', id });
}

function open(id) {
  if (Base.teacher || !lessons.some(lesson => lesson.id === id && lesson.status === 'published')) return;
  show({ mode: 'student', id, practice: false });
  void rememberStep(id, 'theory');
}

async function rememberStep(id, phase) {
  try {
    progress[id] = await startLesson(id, phase);
  } catch {
    // A response can still be retried if browser storage is temporarily unavailable.
  }
}

function embed(markup, change = () => {}) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  template.content.querySelector('h1')?.setAttribute('data-focus', 'heading');
  for (const control of template.content.querySelectorAll('.button')) {
    control.classList.add('btn');
    control.classList.remove('button');
  }
  change(template.content);
  return `<div class="district-studio">${template.innerHTML}</div>`;
}

function rewriteLink(link, intent, label = link.textContent, index = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = link.className;
  button.dataset.studio = intent;
  if (index !== '') button.dataset.index = index;
  button.textContent = label;
  link.replaceWith(button);
}

function studentScreen(view, lesson) {
  const previewing = view.mode === 'preview';
  if (!view.practice || lesson.assignmentType === 'open') return readingScreen(view, lesson);
  const markup = embed(lessonScreen({
    lesson,
    progress: progress[lesson.id],
    preview: previewing,
    practice: !!view.practice,
    previewIndex: view.index ?? 0,
  }), content => {
    const back = content.querySelector('.back-link');
    if (previewing && lesson.status === 'draft') rewriteLink(back, 'return-editor');
    else if (previewing) rewriteLink(back, 'return-teacher');
    else rewriteLink(back, 'return-theory', 'К теории урока');

    for (const link of content.querySelectorAll('a[href*="/mission"]')) {
      const index = link.hash.split('/mission/')[1] ?? '';
      rewriteLink(link, 'practice', link.textContent, index);
    }
    for (const link of content.querySelectorAll('a[href="#/"]')) rewriteLink(link, 'return-library', 'К теории и материалам');
    const picture = content.querySelector('.lesson-figure img');
    if (picture) picture.src = new URL('../../assets/apartment-cutaway.webp', import.meta.url);
    content.querySelector('.reward')?.remove();
    content.querySelector('#mission-heading')?.setAttribute('data-focus', 'studio-question');
    for (const control of content.querySelectorAll('button[data-action="pdf"]')) {
      control.removeAttribute('data-action');
      control.dataset.studio = 'pdf';
    }
  });
  return previewing ? markup : libraryFrame(markup, { customId: lesson.id, materials: authoredMaterials(lesson) });
}

function authoredMaterials(lesson) {
  const file = lesson.attachment ?? lesson.pdf;
  if (!file) return '';
  const format = file.name.toLowerCase().endsWith('.pptx') ? 'PPTX' : 'PDF';
  return `<aside class="library-materials" aria-labelledby="studio-files">
    <h2 id="studio-files">Материалы урока</h2>
    <button class="library-file" type="button" data-studio="pdf">${icon('book', 22)}
      <span><strong>${escape(file.name)}</strong><small>${format==='PDF'?'Смотреть':'Скачать'} ${format}</small></span>${icon('chevron', 17)}</button>
  </aside>`;
}

function responseCard(response, teacher) {
  if (!response) return teacher ? '<section class="studio-response"><h2>Ответ ученика</h2><p>Ответа пока нет.</p></section>' : '';
  const when = new Intl.DateTimeFormat('ru', { dateStyle: 'medium', timeStyle: 'short' }).format(response.submittedAt);
  return `<section class="studio-response"><h2>${teacher ? 'Ответ ученика' : 'Твой ответ'}</h2>
    <p class="studio-local">${teacher ? 'Сохранён' : 'Отправлен'} ${escape(when)}</p>
    ${response.text ? `<p class="studio-response-text">${escape(response.text)}</p>` : ''}
    ${response.file ? studioButton('response-file', 'Скачать ' + response.file.name) : ''}
  </section>`;
}

function studentAssignment(lesson) {
  const previous = submissions[lesson.id];
  return `<section class="studio-assignment">
    <h2>Задание</h2><p class="studio-response-text">${escape(lesson.assignment)}</p>
    ${responseCard(previous, false)}
    <form id="open-assignment">
      <label>${previous ? 'Обновить ответ' : 'Твой ответ'}<textarea rows="4" name="response" maxlength="${MAX_RESPONSE_CHARS}" placeholder="Напиши ответ">${escape(previous?.text)}</textarea></label>
      <label>Приложить файл <span class="studio-local">До 10 МБ</span><input type="file" name="responseFile" accept="${responseFileTypes.join(',')}"></label>
      ${previous?.file ? '<label class="studio-checkbox"><input type="checkbox" name="removeResponseFile"> Убрать прикреплённый файл</label>' : ''}
      <p class="studio-local">Ответ сохраняется для просмотра учителем в этом браузере.</p>
      <p class="studio-assignment-status" role="status" tabindex="-1"></p>
      <button class="btn" type="submit">${previous ? 'Сохранить новый ответ' : 'Отправить ответ'}</button>
    </form>
  </section>`;
}

function readingScreen(view, lesson) {
  const previewing = view.mode === 'preview';
  const picture = lesson.theory.split(/\r?\n\s*\r?\n/).map(paragraph => '<p>' + escape(paragraph) + '</p>').join('');
  const linkedMission = Object.hasOwn(pilotMissions, lesson.pilotMission);
  const mission = linkedMission && !previewing ? `<button class="btn" type="button" data-action="mission" data-value="${lesson.pilotMission}"
    data-authored-origin="${escape(lesson.id)}">К миссии «${escape(pilotMissions[lesson.pilotMission].title ?? Lesson.rewards[lesson.pilotMission][0])}»</button>` : '';
  const practice = lesson.assignmentType === 'open'
    ? previewing ? `<section class="studio-assignment"><h2>Открытое задание</h2><p class="studio-response-text">${escape(lesson.assignment)}</p></section>
      ${lesson.status === 'published' ? responseCard(submissions[lesson.id], true) : ''}` : studentAssignment(lesson)
    : studioButton('practice', !previewing && progress[lesson.id]?.completed ? 'Посмотреть результат' : 'К заданию', { variant: '' });
  const reader = `<h1 data-focus="heading" tabindex="-1">${escape(lesson.title || 'Черновик урока')}</h1>
    ${lesson.summary ? `<p class="studio-lesson-lead">${escape(lesson.summary)}</p>` : ''}
    <div class="studio-lesson-body">${picture}</div>
    ${mission ? `<div class="studio-linked-mission">${mission}</div>` : ''}
    ${practice}`;
  if (!previewing) return libraryFrame(reader, { customId: lesson.id, materials: authoredMaterials(lesson) });
  const returnToEditor = lesson.status === 'draft';
  return `<div class="district-studio studio-preview">
    ${studioButton(returnToEditor ? 'return-editor' : 'return-teacher', returnToEditor ? 'К редактору' : 'К урокам учителя')}
    <p class="studio-notice">Предпросмотр урока</p>${reader}${authoredMaterials(lesson)}
  </div>`;
}

function screen() {
  const view = page.authored;
  if (view?.mode === 'edit' && Base.teacher) {
    const missions = Object.keys(pilotMissions).map(Number).map(index => [index, pilotMissions[index].title ?? Lesson.rewards[index][0]]);
    return embed(editor(view.draft, view.message, missions), content => {
      rewriteLink(content.querySelector('.back-link'), 'return-teacher');
    });
  }
  const lesson = lessons.find(item => item.id === view?.id);
  if (lesson && (view.mode === 'preview' ? Base.teacher : !Base.teacher && lesson.status === 'published')) {
    return studentScreen(view, lesson);
  }
  return pageHead('Урок недоступен', 'Откройте список уроков ещё раз.');
}

function editorMessage(form, message) {
  const status = form.querySelector('#editor-feedback');
  status.textContent = message;
  status.focus();
}

async function handleEditor(form, intent) {
  const view = page.authored;
  if (!Base.teacher || view.saving) return;
  const draft = readEditor(form, view.draft);
  const file = form.elements.pdf.files[0];
  const buttons = [...form.querySelectorAll('button[name="intent"]')];
  view.saving = true;
  buttons.forEach(button => { button.disabled = true; });

  try {
    if (form.elements.removePdf?.checked || file) {
      delete draft.pdf;
      delete draft.attachment;
    }
    if (file) {
      await validateAttachment(file);
      draft.attachment = file;
    }
    if (intent === 'publish') {
      const message = validateLesson(draft);
      if (message) return editorMessage(form, message);
    }
    const saved = await saveLesson(draft, intent === 'publish' ? 'published' : 'draft');
    if (!saved) return editorMessage(form, 'Этот урок изменили в другой вкладке. Откройте его заново из списка.');
    const updated = lessons.some(lesson => lesson.id === saved.id);
    lessons = updated ? lessons.map(lesson => lesson.id === saved.id ? saved : lesson) : [...lessons, saved];
    if(intent==='publish')announcePilotLesson(saved.title,saved.id);
    if (page.authored !== view || !form.isConnected) return;
    if (intent === 'publish') {
      publishedTitle = saved.title;
      go('teacher');
    } else if (intent === 'preview') preview(saved.id);
    else show({ mode: 'edit', draft: saved, message: 'Черновик сохранён.' });
  } catch (error) {
    editorMessage(form, error?.name === 'Error' ? error.message : 'Не удалось сохранить урок. Проверьте настройки браузера.');
  } finally {
    view.saving = false;
    buttons.forEach(button => { button.disabled = false; });
  }
}

function changeQuestions(button) {
  const form = button.form;
  const view = page.authored;
  if (!Base.teacher || !form || view.saving) return;
  const data = readEditor(form, view.draft);
  const adding = button.dataset.action === 'add-question';
  const index = Number(button.dataset.index);
  if (adding && data.questions.length < 5) data.questions.push(emptyQuestion());
  if (!adding && data.questions.length > 1) data.questions.splice(index, 1);
  view.draft = data;
  const questions = data.questions;
  form.querySelector('#questions').innerHTML = questions.map(questionEditor).join('');
  form.querySelector('[data-action="add-question"]').disabled = questions.length === 5;
  const focusIndex = adding ? questions.length - 1 : Math.min(index, questions.length - 1);
  form.elements['prompt-' + focusIndex].focus();
}

async function handleAnswer(form) {
  const view = page.authored;
  if (Base.teacher || view.mode !== 'student') return;
  const lesson = lessons.find(item => item.id === view.id);
  const index = Number(form.dataset.index);
  const question = lesson?.questions[index];
  const submit = form.querySelector('button[type="submit"]');
  const message = form.querySelector('#answer-hint');
  if (!question || !submit || submit.disabled) return;
  const selected = new FormData(form).getAll('answer').map(Number);
  const answer = question.kind === 'checklist' ? selected : selected[0];
  if (!isCorrect(question, answer)) {
    message.textContent = question.hint ?? 'Попробуй ещё раз. Разбор темы можно открыть ниже.';
    message.dataset.state = 'hint';
    return;
  }
  submit.disabled = true;
  try {
    progress[lesson.id] = await saveAnswer(lesson, index, answer);
    if (!form.isConnected) return;
    form.querySelectorAll('input').forEach(input => { input.disabled = true; });
    message.textContent = 'Верно. ' + question.explanation;
    message.dataset.state = 'success';
    submit.outerHTML = studioButton('next', index + 1 === lesson.questions.length ? 'К результату' : 'Следующая задача', { variant: '' });
    form.querySelector('[data-studio="next"]').focus({ preventScroll: true });
  } catch {
    submit.disabled = false;
    message.textContent = 'Ответ не сохранился. Попробуй ещё раз.';
    message.dataset.state = 'hint';
  }
}

function downloadFile(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function submitAssignment(form) {
  const view = page.authored;
  if (Base.teacher || view.mode !== 'student') return;
  const previous = submissions[view.id];
  const text = form.elements.response.value.trim();
  const file = form.elements.responseFile.files[0] ?? (form.elements.removeResponseFile?.checked ? null : previous?.file) ?? null;
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.studio-assignment-status');
  const report = message => {
    status.textContent = message;
    status.focus();
  };
  if (button.disabled) return;
  const error = validateResponse(text, file);
  if (error) return report(error);
  button.disabled = true;
  try {
    const saved = await saveSubmission(view.id, text, file);
    if (!saved) return report('Задание недоступно. Открой урок заново.');
    submissions[view.id] = saved;
    if (page.authored === view && form.isConnected) {
      render();
      const confirmation = document.querySelector('.studio-assignment-status');
      if (confirmation) {
        confirmation.textContent = 'Ответ сохранён.';
        confirmation.focus();
      }
    }
  } catch {
    report('Ответ не сохранился. Проверь размер файла и доступное место в браузере.');
  } finally {
    button.disabled = false;
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-studio]');
  if (!button) {
    const question = event.target.closest('.district-studio button[data-action="add-question"], .district-studio button[data-action="remove-question"]');
    if (question && page.screen === 'authored') changeQuestions(question);
    return;
  }

  const { studio, lesson, index } = button.dataset;
  const view = page.authored;
  if (studio === 'new') return newLesson();
  if (studio === 'open') return open(lesson);
  if (studio === 'edit') return edit(lesson);
  if (studio === 'preview') return preview(lesson);
  if (page.screen !== 'authored') return;
  if (studio === 'return-editor') return edit(view.id);
  if (studio === 'return-teacher') return go('teacher');
  if (studio === 'return-library') return go('library');
  if (studio === 'return-theory') return show({ ...view, practice: false });
  if (studio === 'pdf') {
    const current = lessons.find(item => item.id === view.id);
    const file = current?.attachment ?? current?.pdf;
    return file?.name.toLowerCase().endsWith('.pdf') ? openAttachedPdf(file,button) : downloadFile(file);
  }
  if (studio === 'response-file') return downloadFile(submissions[view.id]?.file);
  if (studio === 'next') return render(progress[view.id]?.completed ? 'heading' : 'studio-question', true);
  if (studio === 'practice') {
    if (view.mode === 'student') void rememberStep(view.id, 'mission');
    show({ ...view, practice: true, index: Number(index) || 0 }, 'studio-question');
  }
});

document.addEventListener('change', event => {
  const select = event.target.closest('#editor select[name="assignmentType"]');
  if (!select) return;
  for (const fields of select.form.querySelectorAll('[data-assignment]')) {
    fields.hidden = fields.dataset.assignment !== select.value;
  }
});

document.addEventListener('submit', event => {
  if (page.screen !== 'authored') return;
  const form = event.target;
  if (!['editor', 'answer', 'open-assignment'].includes(form.id)) return;
  event.preventDefault();
  if (form.id === 'editor') void handleEditor(form, event.submitter?.value ?? 'save');
  if (form.id === 'answer') void handleAnswer(form);
  if (form.id === 'open-assignment') void submitAssignment(form);
});

window.DistrictStudio = { publishedList, teacherList, screen, open, newLesson, edit };

Promise.all([listLessons(), listProgress(), listSubmissions()]).then(([saved, results, responses]) => {
  lessons = saved;
  progress = results;
  submissions = responses;
  const id = /^#\/lesson\/([^/]+)$/.exec(location.hash)?.[1];
  if (id && !page.authored && !Base.teacher) open(id);
}).catch(() => {
  storageError = 'Уроки преподавателя сейчас недоступны. Проверьте разрешение на хранение данных в браузере.';
}).finally(() => {
  if (page.screen === 'teacher' || page.screen === 'library' || (page.screen === 'authored' && page.authored?.mode !== 'edit')) render();
});
