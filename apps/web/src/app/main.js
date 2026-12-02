import { heading, link, shell } from './ui.js';
import { introLessons } from '../content/lessons.js';
import { chooseNextLesson, isCorrect, validateLesson, validatePdf } from '../core/lesson.js';
import { listLessons, listProgress, saveAnswer, saveLesson, startLesson } from '../core/repository.js';
import { dashboard, lessonScreen } from '../student/screens.js';
import { editor, emptyQuestion, newDraft, questionEditor, readEditor, teacherHome } from '../teacher/screens.js';

const app = document.getElementById('app');
let activeLesson;
let draft;
let renderVersion = 0;
let savedId;
let publishedTitle;

const route = () => location.hash.slice(2).split('/');
const navigate = path => {
  if (location.hash === path) void render();
  else location.hash = path;
};

async function render(focus = true, focusMission = false) {
  const version = ++renderVersion;
  const from = location.hash;
  try {
    const [custom, progress] = await Promise.all([listLessons(), listProgress()]);
    if (version !== renderVersion || from !== location.hash) return;

    const all = [...introLessons, ...custom];
    const published = all.filter(lesson => lesson.status === 'published');
    const [area, page, id, step, task] = route();
    const teacher = area === 'teacher';

    let body;
    activeLesson = null;
    draft = null;

    if (teacher) {
      if (!page) {
        body = teacherHome(all, progress, publishedTitle);
        publishedTitle = null;
      }
      if (page === 'new') {
        draft = newDraft();
        body = editor(draft);
      }
      if (page === 'edit') {
        draft = custom.find(lesson => lesson.id === id && lesson.status === 'draft');
        if (draft) body = editor(draft, savedId === id ? 'Черновик сохранён.' : '');
        savedId = null;
      }
      if (page === 'preview') {
        activeLesson = all.find(lesson => lesson.id === id);
        if (activeLesson) body = lessonScreen({
          lesson: activeLesson, preview: true, practice: step === 'mission', previewIndex: Number(task) || 0,
        });
      }
    } else if (area === 'lesson') {
      activeLesson = published.find(lesson => lesson.id === page);
      if (activeLesson) {
        const lesson = activeLesson;
        const stored = progress[page];
        const practice = id === 'mission' || (!id && (stored?.phase === 'mission' || stored?.next > 0));
        const current = stored?.completed ? stored : await startLesson(lesson.id, practice ? 'mission' : 'theory');
        if (version !== renderVersion || from !== location.hash) return;
        const next = chooseNextLesson(published.filter(item => item.id !== lesson.id), progress);
        body = lessonScreen({ lesson, progress: current, practice, next, nextProgress: progress[next?.id] });
      }
    } else if (!area || ['games', 'progress', 'record'].includes(area)) {
      body = dashboard(published, progress);
    }

    const fallback = heading('Страница недоступна', 'Выберите доступный урок в списке.') +
      link(teacher ? '#/teacher' : '#/', teacher ? 'Мои уроки' : 'К маршруту');
    app.innerHTML = shell({ teacher, home: teacher ? !page : area !== 'lesson', body: body ?? fallback });
    const title = app.querySelector('h1');
    document.title = title.textContent + ' · Уроки ЖКХ';
    if (focus) {
      window.scrollTo(0, 0);
      const mission = focusMission && app.querySelector('#mission-heading');
      if (mission) {
        mission.focus({ preventScroll: true });
        mission.scrollIntoView({ block: 'start' });
      } else if (area === 'record') {
        app.querySelector('#record')?.scrollIntoView({ block: 'start' });
        app.querySelector('#skill-title')?.focus({ preventScroll: true });
      } else title.focus({ preventScroll: true });
    }
  } catch {
    if (version !== renderVersion || from !== location.hash) return;
    app.innerHTML = `<main class="loading"><h1>Не удалось открыть платформу</h1><p>Обновите страницу. Если ошибка повторится, проверьте настройки хранения данных в браузере.</p><button class="button primary" data-action="reload">Обновить страницу</button></main>`;
  }
}

function editorMessage(form, message) {
  const status = form.querySelector('#editor-feedback');
  status.textContent = message;
  status.focus();
}

async function handleEditor(event) {
  const form = event.target;
  const current = draft;
  const intent = event.submitter?.value ?? 'save';
  const data = readEditor(form, current);
  const file = form.elements.pdf.files[0];
  const buttons = [...form.querySelectorAll('.editor-actions button')];
  buttons.forEach(button => { button.disabled = true; });
  try {
    if (form.elements.removePdf?.checked) delete data.pdf;
    if (file) {
      await validatePdf(file);
      data.pdf = file;
    }
    if (intent === 'publish') {
      const error = validateLesson(data);
      if (error) {
        editorMessage(form, error);
        return;
      }
    }
    const saved = await saveLesson(data, intent === 'publish' ? 'published' : 'draft');
    if (!saved) {
      editorMessage(form, 'Этот урок изменён в другой вкладке. Откройте его из списка черновиков.');
      return;
    }
    if (!form.isConnected) return;
    if (intent === 'publish') {
      publishedTitle = saved.title;
      navigate('#/teacher');
    }
    else if (intent === 'preview') navigate('#/teacher/preview/' + saved.id);
    else {
      savedId = saved.id;
      navigate('#/teacher/edit/' + saved.id);
    }
  } catch (error) {
    editorMessage(form, error instanceof Error && error.name === 'Error' ? error.message : 'Не удалось сохранить урок. Проверьте свободное место и повторите.');
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
}

async function handleAnswer(form) {
  const lesson = activeLesson;
  const index = Number(form.dataset.index);
  const question = lesson.questions[index];
  const selected = new FormData(form).getAll('answer').map(Number);
  const answer = question.kind === 'checklist' ? selected : selected[0];
  const status = form.querySelector('#answer-hint');
  const button = form.querySelector('button[type="submit"]');

  if (button.disabled) return;
  if (question.kind === 'checklist' && selected.length !== question.correct.length) {
    status.textContent = 'Выбери два пункта и проверь решение.';
    status.dataset.state = 'hint';
    return;
  }
  if (!isCorrect(question, answer)) {
    status.textContent = question.hint ?? 'Попробуй ещё раз. Разбор темы можно открыть ниже.';
    status.dataset.state = 'hint';
    return;
  }
  button.disabled = true;
  try {
    await saveAnswer(lesson, index, answer);
    if (!form.isConnected) return;
    form.querySelectorAll('input').forEach(input => { input.disabled = true; });
    status.textContent = 'Верно. ' + question.explanation;
    status.dataset.state = 'success';
    const dispatchState = app.querySelector('#dispatch-state');
    if (dispatchState) {
      dispatchState.textContent = 'Принята';
      dispatchState.dataset.state = 'success';
    }
    button.outerHTML = '<button type="button" class="button primary" data-action="next">' +
      (index + 1 === lesson.questions.length ? 'К результату' : 'Следующая задача') + '</button>';
    form.querySelector('[data-action="next"]').focus({ preventScroll: true });
  } catch {
    button.disabled = false;
    status.textContent = 'Ответ не сохранился. Попробуй ещё раз.';
    status.dataset.state = 'hint';
  }
}

app.addEventListener('change', event => {
  if (event.target.name !== 'answer') return;
  const list = app.querySelector('#dispatch-details');
  if (!list) return;
  const form = event.target.form;
  const question = activeLesson.questions[Number(form.dataset.index)];
  const details = new FormData(form).getAll('answer').map(index => question.options[Number(index)]);
  if (!details.length) details.push('Выбери, что добавить в заявку.');
  list.replaceChildren(...details.map(detail => {
    const item = document.createElement('li');
    item.textContent = detail;
    return item;
  }));
});

app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'editor' && draft && !event.submitter?.disabled) void handleEditor(event);
  if (event.target.id === 'answer' && route()[0] === 'lesson') void handleAnswer(event.target);
});

app.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, index } = button.dataset;

  if (action === 'reload') location.reload();
  if (action === 'next') void render(true, true);
  if (action === 'pdf' && activeLesson?.pdf) {
    const url = URL.createObjectURL(activeLesson.pdf);
    const download = document.createElement('a');
    download.href = url;
    download.download = activeLesson.pdf.name;
    download.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  if (action === 'add-question' || action === 'remove-question') {
    const form = button.form;
    const current = readEditor(form, draft);
    if (action === 'add-question' && current.questions.length < 5) current.questions.push(emptyQuestion());
    if (action === 'remove-question' && current.questions.length > 1) current.questions.splice(Number(index), 1);
    draft = current;
    const list = form.querySelector('#questions');
    list.innerHTML = draft.questions.map(questionEditor).join('');
    form.querySelector('[data-action="add-question"]').disabled = draft.questions.length === 5;
    const focusIndex = action === 'add-question' ? draft.questions.length - 1 : Math.min(Number(index), draft.questions.length - 1);
    form.elements['prompt-' + focusIndex].focus();
  }
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('content')?.focus();
});
window.addEventListener('hashchange', () => void render());
void render(false);
