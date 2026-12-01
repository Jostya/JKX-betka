import { escape, heading, icon, link, topicIcons } from '../app/ui.js';
import { limits, themes } from '../core/lesson.js';

export const emptyQuestion = () => ({ prompt: '', options: ['', '', ''], correct: null, explanation: '' });

function createDraftId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export const newDraft = () => ({
  id: createDraftId(),
  created: Date.now(),
  status: 'draft',
  source: 'teacher',
  title: '', summary: '', minutes: 8, theory: '', theme: 'house', questions: [emptyQuestion()],
  assignmentType: 'quiz', assignment: '', pilotMission: null,
});

export function teacherHome(lessons, progress, publishedTitle) {
  const drafts = lessons.filter(lesson => lesson.status === 'draft');
  const published = lessons.filter(lesson => lesson.status === 'published');
  return `<div class="teacher-heading">
      ${heading('Мои уроки', 'Создайте урок, проверьте его глазами ученика и опубликуйте в маршруте.')}
      ${link('#/teacher/new', 'Создать урок')}
    </div>
    ${publishedTitle ? `<p class="notice" role="status">Урок «${escape(publishedTitle)}» опубликован. Ученик увидит его в разделе «От учителя».</p>` : ''}
    <p class="teacher-context">${icon('route')} <span><strong>Курс «Основы ЖКХ»</strong><br>Публикации и результаты одного учебного профиля в этом браузере.</span></p>
    <div class="teacher-stats"><div><strong>${drafts.length}</strong>Черновики</div><div><strong>${published.length}</strong>Публикации</div><div><strong>${published.filter(lesson => progress[lesson.id]?.completed).length}</strong>Пройдено</div></div>
    <section class="teacher-list"><h2>Черновики</h2>
      ${drafts.length ? drafts.map(lesson => row(lesson, progress[lesson.id])).join('') : '<p class="muted">Создайте урок, чтобы начать работу над черновиком.</p>'}
    </section>
    <section class="teacher-list"><h2>Опубликованные уроки</h2>${published.map(lesson => row(lesson, progress[lesson.id])).join('')}</section>`;
}

function row(lesson, progress) {
  const draft = lesson.status === 'draft';
  const status = progress?.completed ? 'пройден' : (progress?.phase || progress?.next) ? 'в процессе' : 'ожидает ученика';
  return `<article class="teacher-row">
    <span class="tile-icon theme-${lesson.theme}">${icon(topicIcons[lesson.theme])}</span>
    <div><h3>${escape(lesson.title || 'Урок без названия')}</h3>
    <p>${draft ? 'Черновик' : (lesson.source === 'course' ? 'Стартовый курс' : 'Урок учителя') + ' · ' + status}</p></div>
    ${link((draft ? '#/teacher/edit/' : '#/teacher/preview/') + lesson.id, draft ? 'Редактировать' : 'Посмотреть', 'secondary')}
  </article>`;
}

const themeNames = { house: 'Дом', services: 'Службы', neighbors: 'Соседи' };

export function editor(lesson, message = '', missionOptions = []) {
  const material = lesson.attachment ?? lesson.pdf;
  const open = lesson.assignmentType === 'open';
  return `<div class="editor">
    <a class="back-link" href="#/teacher">К моим урокам</a>
    ${heading(lesson.revision ? 'Редактировать урок' : 'Новый урок', 'Добавьте теорию, материал и задание. Урок появится в библиотеке после публикации.')}
    <form id="editor" novalidate>
      <section class="editor-panel"><h2>Материал урока</h2>
        <label>Название<input name="title" maxlength="${limits.title}" value="${escape(lesson.title)}" required></label>
        <label>Описание для карточки<textarea name="summary" rows="2" maxlength="${limits.summary}" required>${escape(lesson.summary)}</textarea></label>
        <div class="editor-columns">
          <label>Тема<select name="theme">${themes.map(theme => `<option value="${theme}" ${theme === lesson.theme ? 'selected' : ''}>${themeNames[theme]}</option>`).join('')}</select></label>
          <label>Длительность, мин<input name="minutes" type="number" min="1" max="45" value="${lesson.minutes || ''}" required></label>
        </div>
        <label>Теория<textarea name="theory" rows="6" maxlength="${limits.theory}" required>${escape(lesson.theory)}</textarea></label>
        <label>Файл урока <span class="hint">PDF или PPTX, до 10 МБ</span><input name="pdf" type="file" accept=".pdf,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation"></label>
        ${material ? `<label class="check-label"><input type="checkbox" name="removePdf"> Убрать файл «${escape(material.name)}»</label>` : ''}
        ${missionOptions.length ? `<label>Связанная миссия<select name="pilotMission">
          <option value="">Без миссии</option>
          ${missionOptions.map(([index, label]) => `<option value="${index}" ${index === lesson.pilotMission ? 'selected' : ''}>${escape(label)}</option>`).join('')}
        </select></label>` : ''}
      </section>
      <section class="editor-panel"><h2>Задание</h2>
        <label>Формат задания<select name="assignmentType"><option value="quiz" ${open ? '' : 'selected'}>Вопросы с вариантами</option><option value="open" ${open ? 'selected' : ''}>Открытое задание</option></select></label>
        <div data-assignment="quiz" ${open ? 'hidden' : ''}>
          <div id="questions">${lesson.questions.map(questionEditor).join('')}</div>
          <button type="button" class="button secondary" data-action="add-question" ${lesson.questions.length === 5 ? 'disabled' : ''}>${icon('plus')} Добавить вопрос</button>
        </div>
        <div data-assignment="open" ${open ? '' : 'hidden'}>
          <label>Условие задания<textarea name="assignment" rows="4" maxlength="${limits.theory}">${escape(lesson.assignment)}</textarea></label>
        </div>
      </section>
      <p class="editor-feedback" id="editor-feedback" role="status" tabindex="-1">${escape(message)}</p>
      <div class="editor-actions">
        <button class="button secondary" name="intent" value="save">Сохранить черновик</button>
        <button class="button secondary" name="intent" value="preview">Предпросмотр</button>
        <button class="button primary" name="intent" value="publish">Опубликовать в курс</button>
      </div>
    </form>
  </div>`;
}

export function questionEditor(question, i, questions) {
  return `<fieldset class="question-editor"><legend>Вопрос ${i + 1}</legend>
    <label>Ситуация или вопрос<textarea name="prompt-${i}" rows="2" maxlength="${limits.question}" required>${escape(question.prompt)}</textarea></label>
    <div class="option-head"><span>Варианты ответа</span><span>Верно</span></div>
    ${question.options.map((option, j) => `<div class="option-input"><input aria-label="Вариант ${j + 1}, вопрос ${i + 1}" name="option-${i}-${j}" maxlength="${limits.option}" value="${escape(option)}" required><label class="correct-answer"><input type="radio" name="correct-${i}" value="${j}" aria-label="Вариант ${j + 1} правильный, вопрос ${i + 1}" ${j === question.correct ? 'checked' : ''}></label></div>`).join('')}
    <label>Объяснение ответа<textarea name="explanation-${i}" rows="2" maxlength="${limits.explanation}" required>${escape(question.explanation)}</textarea></label>
    <button class="button text" type="button" data-action="remove-question" data-index="${i}" ${questions.length === 1 ? 'disabled' : ''}>Убрать вопрос ${i + 1}</button>
  </fieldset>`;
}

export function readEditor(form, draft) {
  const formData = new FormData(form);
  const value = name => formData.get(name)?.trim() ?? '';
  return {
    ...draft,
    title: value('title'),
    summary: value('summary'),
    theme: value('theme'),
    minutes: Number(value('minutes')),
    theory: value('theory'),
    assignmentType: value('assignmentType') === 'open' ? 'open' : 'quiz',
    assignment: value('assignment'),
    pilotMission: value('pilotMission') ? Number(value('pilotMission')) : null,
    questions: draft.questions.map((_, i) => ({
      prompt: value('prompt-' + i),
      options: [0, 1, 2].map(j => value('option-' + i + '-' + j)),
      correct: formData.has('correct-' + i) ? Number(value('correct-' + i)) : null,
      explanation: value('explanation-' + i),
    })),
  };
}
