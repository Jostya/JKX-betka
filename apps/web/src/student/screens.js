import { escape, heading, icon, illustrations, link, progressBar } from '../app/ui.js';
import { REWARD_XP } from '../core/lesson.js';

export function dashboard(lessons, progress) {
  const next = lessons.find(lesson => !progress[lesson.id]?.completed);
  const completed = lessons.filter(lesson => progress[lesson.id]?.completed).length;
  return `
    <header class="page-heading"><h1 tabindex="-1">Мой район</h1><p>Узнай, как устроен дом и кто заботится о районе.</p></header>
    <section class="district-hero" aria-label="Следующий шаг">
      <img src="legacy/assets/district.jpg" alt="Макет района с жилыми домами, двором и городскими службами" fetchpriority="high">
      <div class="district-copy">
        <span class="district-label">${icon('pin')} Район Солнечный</span>
        <h2>${next ? escape(next.title) : 'Маршрут пройден'}</h2>
        <p>${next ? escape(next.summary) : 'Открой карту и примени знания в играх про дом и двор.'}</p>
        ${next ? link('#/lesson/' + next.id, progress[next.id]?.next ? 'Продолжить урок' : 'Начать урок') : link('#/games', 'Открыть игры')}
      </div>
    </section>
    <section class="course" aria-labelledby="course-title">
      <div class="section-heading"><div><h2 id="course-title">Маршрут обучения</h2><p>Основы ЖКХ</p></div><span class="count">${completed} из ${lessons.length} пройдено</span></div>
      ${progressBar(completed, lessons.length, 'Прогресс по урокам')}
      <div class="lesson-grid">${lessons.map(lesson => lessonCard(lesson, progress[lesson.id])).join('')}</div>
    </section>`;
}

function lessonCard(lesson, progress) {
  const done = progress?.completed;
  const state = done ? 'Пройден' : progress?.next ? 'В процессе' : 'Доступен';
  return `
    <a class="lesson-card" href="#/lesson/${lesson.id}">
      <span class="lesson-art theme-${lesson.theme}"><img src="legacy/assets/${illustrations[lesson.theme]}" alt="" loading="lazy"></span>
      <span class="lesson-info">
        <span class="lesson-state${done ? ' done' : ''}">${done ? icon('check') : ''}${state}</span>
        <strong>${escape(lesson.title)}</strong>
        <small>${icon('clock')} ${lesson.minutes} мин</small>
      </span>
    </a>`;
}

export function games() {
  return heading('Игры района', 'Попробуй себя в роли диспетчера, распредели бюджет двора и разберись с другими задачами района.') + `
    <section class="game-feature">
      <img src="legacy/assets/district.jpg" alt="Макет игрового района">
      <div><h2>Карта района Солнечного</h2><p>Восемь миссий. Исследуй дом, подключи сети, разбери обращения жителей и договорись с соседями.</p>
      ${link('legacy/', 'Открыть карту и миссии')}
      <p class="hint">Карта сохраняет свой игровой прогресс. XP за учебные уроки видны в разделе «Прогресс».</p></div>
    </section>`;
}

export function achievements(lessons, progress) {
  const completed = lessons.filter(lesson => progress[lesson.id]?.completed);
  return heading('Мой прогресс', 'Здесь появятся результаты пройденных уроков и награды за практику.') + `
    <div class="progress-summary">
      <div><strong>${completed.length} / ${lessons.length}</strong><span>Уроки</span></div>
      <div><strong>${completed.length * REWARD_XP} XP</strong><span>Опыт</span></div>
    </div>
    <section class="progress-list"><h2>Награды</h2>
      ${completed.length ? completed.map(lesson => `<div class="award-row"><span class="tile-icon">${icon('award')}</span><div><strong>${escape(lesson.badge ?? 'Урок пройден')}</strong><p>${escape(lesson.title)}</p></div><b>+${REWARD_XP} XP</b></div>`).join('')
      : `<p>Реши миссию в любом уроке, чтобы получить первую награду.</p>${link('#/', 'К урокам', 'secondary')}`}
    </section>`;
}

export function lessonScreen({ lesson, progress, preview = false, practice = false, previewIndex = 0 }) {
  const safeIndex = Number.isInteger(previewIndex) ? Math.min(Math.max(0, previewIndex), lesson.questions.length - 1) : 0;
  const index = preview ? safeIndex : progress?.next ?? 0;
  const done = !preview && progress?.completed;
  const inPractice = !done && (practice || index > 0);
  const base = preview ? '#/teacher/preview/' : '#/lesson/';
  const theory = '<div class="theory-text">' + lesson.theory.split(/\r?\n\s*\r?\n/).map(text => '<p>' + escape(text) + '</p>').join('') + '</div>';
  return `
    <div class="lesson-page">
      <a class="back-link" href="${preview ? (lesson.status === 'draft' ? '#/teacher/edit/' + lesson.id : '#/teacher') : '#/'}">${preview ? (lesson.status === 'draft' ? 'К редактору' : 'К моим урокам') : 'К маршруту'}</a>
      ${heading(lesson.title || 'Черновик урока', lesson.summary)}
      ${preview ? '<p class="notice">Предпросмотр. Ответы и награды ученика здесь не сохраняются.</p>' : ''}
      <div class="lesson-steps"><span class="${inPractice ? '' : 'active'}">${icon('book')} Теория</span><span class="${inPractice ? 'active' : ''}">${icon('bolt')} Миссия</span></div>
      ${done ? `<section class="lesson-panel success-panel">
        <span class="tile-icon">${icon('award')}</span>
        <h2>${escape(lesson.badge ?? 'Урок пройден')}</h2><p>Ты решил все задачи урока и получил ${REWARD_XP} XP.</p>
        ${link('#/', 'К маршруту')} <details><summary>Перечитать теорию</summary>${theory}${attachment(lesson)}</details>
      </section>` : inPractice ? mission(lesson, index, preview, base) :
      `<section class="lesson-panel"><h2>Разберёмся в теме</h2>${theory}${attachment(lesson)}
        <div class="lesson-actions">${link(base + lesson.id + '/mission', index ? 'Продолжить миссию' : 'К миссии')}</div>
      </section>`}
    </div>`;
}

function attachment(lesson) {
  return lesson.pdf ? `<button class="button secondary" type="button" data-action="pdf">${icon('file')} Скачать PDF · ${escape(lesson.pdf.name)}</button>` : '';
}

function mission(lesson, index, preview, base) {
  const question = lesson.questions[index];
  if (!question) return '<p class="notice">Добавьте вопрос в редакторе урока.</p>';
  return `<section class="lesson-panel mission-panel">
    <div class="section-heading"><h2 tabindex="-1" id="mission-heading">Задача ${index + 1} из ${lesson.questions.length}</h2><span class="count">+${REWARD_XP} XP за урок</span></div>
    ${progressBar(index, lesson.questions.length, 'Выполнено задач')}
    <form id="answer" data-index="${index}">
      <fieldset><legend>${escape(question.prompt || 'Текст вопроса')}</legend>
        ${question.options.map((option, i) => `<label class="answer"><input name="answer" type="radio" value="${i}" required><span>${escape(option || 'Вариант ' + (i + 1))}</span></label>`).join('')}
      </fieldset>
      <p id="answer-hint" class="answer-hint" role="status"></p>
      ${preview ? `<p class="notice">Правильный вариант: ${escape(question.options[question.correct] || 'выберите ответ в редакторе')}. ${escape(question.explanation)}</p>
        ${index > 0 ? link(base + lesson.id + '/mission/' + (index - 1), 'Предыдущая задача', 'secondary') : ''}
        ${index + 1 < lesson.questions.length ? link(base + lesson.id + '/mission/' + (index + 1), 'Следующая задача', 'secondary') : ''}`
        : '<button class="button primary" type="submit">Проверить ответ</button>'}
      <details class="theory-details"><summary>Открыть теорию</summary><div class="theory-text">${escape(lesson.theory)}</div>${attachment(lesson)}</details>
    </form>
  </section>`;
}
