import { escape } from '../../src/app/ui.js';
import { isCorrect, validateLesson, validatePdf } from '../../src/core/lesson.js';
import { listLessons, listProgress, saveAnswer, saveLesson, startLesson } from '../../src/core/repository.js';
import { lessonScreen } from '../../src/student/screens.js';
import { editor, emptyQuestion, newDraft, questionEditor, readEditor } from '../../src/teacher/screens.js';

let lessons = [];
let progress = {};
let storageError = '';
let publishedTitle = '';

function studioButton(intent, label, { id = '', variant = 'secondary', index = '' } = {}) {
  return `<button type="button" class="btn ${variant}" data-studio="${intent}" data-lesson="${escape(id)}"
    data-index="${index}">${escape(label)}</button>`;
}

function lessonStatus(lesson) {
  if (lesson.status === 'draft') return 'Черновик';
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

function publishedList() {
  const published = lessons.filter(lesson => lesson.status === 'published');
  if (!published.length) return '';
  return `<section class="surface studio-list-panel" aria-labelledby="studio-published">
    <h2 id="studio-published">Уроки преподавателя</h2>
    <ul class="studio-list">${studioRows(published, false)}</ul>
  </section>`;
}

function teacherList() {
  return `<section class="surface studio-list-panel" aria-labelledby="studio-teacher">
    <div class="studio-list-head"><h2 id="studio-teacher">Мои уроки</h2>
    ${storageError ? '' : studioButton('new', 'Создать урок', { variant: '' })}</div>
    ${storageError ? `<p role="alert">${escape(storageError)}</p>` : ''}
    ${publishedTitle ? `<p class="studio-notice" role="status">Урок «${escape(publishedTitle)}» опубликован в разделе «Теория и материалы».</p>` : ''}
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
  show({ mode: 'student', id, practice: progress[id]?.phase === 'mission' });
  void rememberStep(id, progress[id]?.phase === 'mission' ? 'mission' : 'theory');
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
  return embed(lessonScreen({
    lesson,
    progress: progress[lesson.id],
    preview: previewing,
    practice: !!view.practice,
    previewIndex: view.index ?? 0,
  }), content => {
    const back = content.querySelector('.back-link');
    if (previewing && lesson.status === 'draft') rewriteLink(back, 'return-editor');
    else if (previewing) rewriteLink(back, 'return-teacher');
    else rewriteLink(back, 'return-library', 'К теории и материалам');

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
}

function screen() {
  const view = page.authored;
  if (view?.mode === 'edit' && Base.teacher) {
    return embed(editor(view.draft, view.message), content => {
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
    if (form.elements.removePdf?.checked) delete draft.pdf;
    if (file) {
      await validatePdf(file);
      draft.pdf = file;
    }
    if (intent === 'publish') {
      const message = validateLesson(draft);
      if (message) return editorMessage(form, message);
    }
    const saved = await saveLesson(draft, intent === 'publish' ? 'published' : 'draft');
    if (!saved) return editorMessage(form, 'Этот урок изменили в другой вкладке. Откройте его заново из списка.');
    const updated = lessons.some(lesson => lesson.id === saved.id);
    lessons = updated ? lessons.map(lesson => lesson.id === saved.id ? saved : lesson) : [...lessons, saved];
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

function downloadPdf() {
  const lesson = lessons.find(item => item.id === page.authored?.id);
  if (!lesson?.pdf) return;
  const url = URL.createObjectURL(lesson.pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = lesson.pdf.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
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
  if (studio === 'pdf') return downloadPdf();
  if (studio === 'next') return render(progress[view.id]?.completed ? 'heading' : 'studio-question', true);
  if (studio === 'practice') {
    if (view.mode === 'student') void rememberStep(view.id, 'mission');
    show({ ...view, practice: true, index: Number(index) || 0 }, 'studio-question');
  }
});

document.addEventListener('submit', event => {
  if (page.screen !== 'authored' || !event.target.closest('.district-studio')) return;
  event.preventDefault();
  if (event.target.id === 'editor') void handleEditor(event.target, event.submitter?.value ?? 'save');
  if (event.target.id === 'answer') void handleAnswer(event.target);
});

window.DistrictStudio = { publishedList, teacherList, screen, open, newLesson, edit };

Promise.all([listLessons(), listProgress()]).then(([saved, results]) => {
  lessons = saved;
  progress = results;
}).catch(() => {
  storageError = 'Уроки преподавателя сейчас недоступны. Проверьте разрешение на хранение данных в браузере.';
}).finally(() => {
  if (page.screen === 'teacher' || page.screen === 'library' || (page.screen === 'authored' && page.authored?.mode !== 'edit')) render();
});
