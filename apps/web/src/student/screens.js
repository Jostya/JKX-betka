import { escape, heading, icon, link, progressBar, topicIcons } from '../app/ui.js';
import { chooseNextLesson, earnedXp, REWARD_XP } from '../core/lesson.js';

const inMission = progress => progress?.phase === 'mission' || progress?.next > 0;
const started = progress => progress?.phase || progress?.next > 0;
export const lessonUrl = (lesson, progress) => '#/lesson/' + lesson.id +
  (progress?.completed ? '/result' : inMission(progress) ? '/mission' : '');
const launchLabel = progress => progress?.completed ? 'К итогу' : inMission(progress) ? 'Продолжить практику' : started(progress) ? 'Продолжить урок' : 'Начать урок';

export function dashboard(lessons, progress) {
  const next = chooseNextLesson(lessons, progress);
  const completed = lessons.filter(lesson => progress[lesson.id]?.completed);
  const base = lessons.filter(lesson => lesson.source === 'course');
  const published = lessons.filter(lesson => lesson.source === 'teacher');
  const current = next && progress[next.id];

  return `
    <header class="page-heading dashboard-heading">
      <h1 tabindex="-1">Мой маршрут</h1>
      <p>От устройства дома до решений, которые помогают всему двору.</p>
    </header>
    <section class="route-feature" aria-label="Следующий шаг">
      <div class="route-copy">
        <span class="feature-label">${icon('route')} ${next?.source === 'teacher' ? 'Урок от учителя' : 'Курс «Основы ЖКХ»'}</span>
        <h2>${next ? escape(next.title) : 'Все уроки пройдены'}</h2>
        <p>${next ? escape(next.summary) : 'Посмотри, какие навыки ты освоил, или вернись к любой теме.'}</p>
        <div class="route-action">
          ${next ? link(lessonUrl(next, current), launchLabel(current)) + `<span>${icon('clock')} ${next.minutes} мин</span>`
            : link('#/record', 'Мои навыки', 'secondary')}
        </div>
      </div>
      <div class="route-art"><img src="assets/apartment-cutaway.webp" alt="" width="960" height="720" fetchpriority="high"></div>
    </section>
    <div class="dashboard-grid">
      <div>
        <section class="course" aria-labelledby="course-title">
          <div class="section-heading"><h2 id="course-title">Основы ЖКХ</h2><span class="count">${base.length} темы</span></div>
          <ol class="lesson-list">${base.map((lesson, index) => lessonCard(lesson, progress[lesson.id], index + 1, next?.id === lesson.id)).join('')}</ol>
        </section>
        ${published.length ? `<section class="course" aria-labelledby="published-title"><div class="section-heading"><h2 id="published-title">От учителя</h2></div>
          <ul class="lesson-list teacher-lessons">${published.map(lesson => lessonCard(lesson, progress[lesson.id], null, next?.id === lesson.id)).join('')}</ul></section>` : ''}
      </div>
      <section class="skill-panel" id="record" aria-labelledby="skill-title">
        <h2 id="skill-title" tabindex="-1">Мои навыки</h2>
        <div class="skill-count"><strong>${completed.length} из ${lessons.length}</strong><span>уроков пройдено</span></div>
        ${progressBar(completed.length, lessons.length, 'Прогресс по урокам')}
        ${completed.length
          ? `<ul class="skill-list">${completed.map(lesson => `<li>${icon('award')} <span>${escape(lesson.badge ?? lesson.title)}</span></li>`).join('')}</ul>
            <p class="experience">${icon('bolt')} ${earnedXp(lessons, progress)} XP за пройденные уроки</p>`
          : '<p>Первый навык появится здесь после практики.</p>'}
      </section>
    </div>`;
}

function lessonCard(lesson, progress, ordinal, current) {
  const done = progress?.completed;
  const state = done ? 'Пройден' : started(progress) ? 'В процессе' : current ? 'Следующий урок' : 'К уроку';
  return `<li>
    <a class="lesson-card${current ? ' is-current' : ''}" href="${lessonUrl(lesson, progress)}">
      <span class="lesson-marker theme-${lesson.theme}" aria-hidden="true">${done ? icon('check') : ordinal ?? icon(topicIcons[lesson.theme])}</span>
      <span class="lesson-info"><strong>${escape(lesson.title)}</strong>
        <small>${lesson.minutes} мин · ${escape(lesson.mission ?? 'Практика')}</small></span>
      <span class="lesson-state${done ? ' done' : ''}">${state}</span>
    </a>
  </li>`;
}

export function lessonScreen({ lesson, progress, next, nextProgress, preview = false, practice = false, previewIndex = 0 }) {
  const safeIndex = Number.isInteger(previewIndex) ? Math.min(Math.max(0, previewIndex), lesson.questions.length - 1) : 0;
  const index = preview ? safeIndex : progress?.next ?? 0;
  const done = !preview && progress?.completed;
  const inPractice = !done && practice;
  const base = preview ? '#/teacher/preview/' : '#/lesson/';
  const scene = done ? 'result' : inPractice ? 'mission' : 'theory';
  const theory = `<div class="theory-text">${lesson.theory.split(/\r?\n\s*\r?\n/).map(text => '<p>' + escape(text) + '</p>').join('')}</div>`;
  const back = preview && lesson.status === 'draft' ? ['#/teacher/edit/' + lesson.id, 'К редактору'] :
    preview ? ['#/teacher', 'К урокам учителя'] : ['#/', 'К маршруту'];

  return `
    <div class="lesson-page">
      <a class="back-link" href="${back[0]}">${back[1]}</a>
      ${heading(lesson.title || 'Черновик урока', lesson.summary)}
      ${preview ? '<p class="notice">Предпросмотр урока. Ответы ученика здесь не меняются.</p>' : ''}
      ${lessonSteps(scene)}
      ${done ? resultPanel(lesson, next, nextProgress, theory) :
        inPractice ? mission(lesson, index, preview, base, theory) : `
        <section class="lesson-panel${lesson.theme === 'house' ? ' with-figure' : ''}">
          <div><h2>Разбор темы</h2>${theory}${attachment(lesson)}
            <div class="lesson-actions">${link(base + lesson.id + '/mission', index ? 'Продолжить практику' : 'К практике')}</div></div>
          ${lesson.theme === 'house' ? '<figure class="lesson-figure"><img src="assets/apartment-cutaway.webp" alt="Разрез дома с общей лестницей, квартирами и водопроводом" width="960" height="720"><figcaption>Общий подъезд соединяет этажи. Водопровод входит в дом и подаёт воду в квартиры.</figcaption></figure>' : ''}
        </section>`}
    </div>`;
}

function lessonSteps(scene) {
  const steps = [
    ['theory', 'Разбор', 'book'],
    ['mission', 'Практика', 'bolt'],
    ['result', 'Итог', 'award'],
  ];
  return `<ol class="lesson-steps" aria-label="Ход урока">${steps.map(([id, label, glyph]) =>
    `<li ${id === scene ? 'aria-current="step"' : ''}>${icon(glyph)}<span>${label}</span></li>`).join('')}</ol>`;
}

function resultPanel(lesson, next, nextProgress, theory) {
  return `<section class="lesson-panel success-panel">
    <span class="tile-icon">${icon('award')}</span>
    <h2>${escape(lesson.badge ?? 'Урок пройден')}</h2>
    <p>${escape(lesson.outcome ?? 'Ты выполнил практику и завершил урок.')}</p>
    <p class="reward">${icon('bolt')} +${REWARD_XP} XP за прохождение</p>
    <div class="lesson-actions">${next ? link(lessonUrl(next, nextProgress), 'Следующий урок') + link('#/', 'К маршруту', 'secondary') : link('#/', 'К маршруту')}</div>
    <details><summary>Перечитать разбор</summary>${theory}${attachment(lesson)}</details>
  </section>`;
}

function attachment(lesson) {
  return lesson.pdf ? `<button class="button secondary" type="button" data-action="pdf">${icon('file')} Скачать PDF · ${escape(lesson.pdf.name)}</button>` : '';
}

function ticket({ address, entrance }) {
  return `<section class="dispatch-ticket" aria-labelledby="dispatch-title">
    <div class="dispatch-head">
      <div><span class="tile-icon">${icon('ticket')}</span><div><h3 id="dispatch-title">Заявка на освещение</h3><p>${escape(address)}, ${escape(entrance.toLowerCase())}</p></div></div>
      <span class="dispatch-state" id="dispatch-state">Черновик</span>
    </div>
    <ul id="dispatch-details"><li>Выбери, что добавить в заявку.</li></ul>
  </section>`;
}

function mission(lesson, index, preview, base, theory) {
  const question = lesson.questions[index];
  if (!question) return '<p class="notice">Добавьте вопрос в редакторе урока.</p>';
  const checklist = question.kind === 'checklist';
  const solutions = checklist ? question.correct.map(i => question.options[i]).join(' · ') : question.options[question.correct];
  return `<section class="lesson-panel mission-panel">
    <div class="section-heading"><h2 id="mission-heading" tabindex="-1">${escape(lesson.mission ?? 'Практика')}</h2><span class="count">Задача ${index + 1} из ${lesson.questions.length}</span></div>
    ${progressBar(index, lesson.questions.length, 'Выполнено задач')}
    ${question.ticket ? ticket(question.ticket) : question.scene ? `<div class="mission-scene theme-${lesson.theme}"><span class="tile-icon">${icon(topicIcons[lesson.theme])}</span>
      <div><strong>${escape(question.scene.label)}</strong><p>${escape(question.scene.detail)}</p></div></div>` : ''}
    <form id="answer" data-index="${index}">
      <fieldset><legend>${escape(question.prompt || 'Текст вопроса')}</legend>
        ${question.options.map((option, i) => `<label class="answer"><input name="answer" type="${checklist ? 'checkbox' : 'radio'}" value="${i}" ${checklist || preview ? '' : 'required'} ${preview ? 'disabled' : ''}><span>${escape(option || 'Вариант ' + (i + 1))}</span></label>`).join('')}
      </fieldset>
      <p id="answer-hint" class="answer-hint" role="status"></p>
      ${preview ? `<p class="notice">Решение: ${escape(solutions || 'выберите ответ в редакторе')}. ${escape(question.explanation)}</p>
        ${index > 0 ? link(base + lesson.id + '/mission/' + (index - 1), 'Предыдущая задача', 'secondary') : ''}
        ${index + 1 < lesson.questions.length ? link(base + lesson.id + '/mission/' + (index + 1), 'Следующая задача', 'secondary') : ''}`
        : `<button class="button primary" type="submit">${question.ticket ? 'Отправить заявку' : 'Проверить решение'}</button>`}
      <details class="theory-details"><summary>Открыть разбор темы</summary>${theory}${attachment(lesson)}</details>
    </form>
  </section>`;
}
