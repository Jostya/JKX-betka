export const REWARD_XP = 30;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
export const MAX_RESPONSE_CHARS = 3000;
export const responseFileTypes = ['.pdf', '.docx', '.pptx', '.txt', '.jpg', '.jpeg', '.png', '.webp'];
export const limits = { title: 100, summary: 240, theory: 6000, question: 300, option: 160, explanation: 400 };
export const themes = ['house', 'services', 'neighbors'];

export function validateLesson(lesson) {
  const fields = [
    [lesson.title, 'Название', limits.title],
    [lesson.summary, 'Описание', limits.summary],
    [lesson.theory, 'Теория', limits.theory],
  ];
  if (!Number.isInteger(lesson.minutes) || lesson.minutes < 1 || lesson.minutes > 45) {
    return 'Укажите длительность от 1 до 45 минут.';
  }
  if (!themes.includes(lesson.theme)) return 'Выберите тему урока.';
  if (lesson.assignmentType === 'open') {
    fields.push([lesson.assignment ?? '', 'Открытое задание', limits.theory]);
  } else if (lesson.questions.length < 1 || lesson.questions.length > 5) {
    return 'Добавьте от одного до пяти вопросов.';
  }
  const questions = lesson.assignmentType === 'open' ? [] : lesson.questions;
  for (const [index, question] of questions.entries()) {
    const label = 'Вопрос ' + (index + 1);
    fields.push([question.prompt, label, limits.question], [question.explanation, 'Объяснение к вопросу ' + (index + 1), limits.explanation]);
    const validAnswer = question.kind === 'checklist'
      ? Array.isArray(question.correct) && question.correct.length === 2 &&
        new Set(question.correct).size === 2 && question.correct.every(answer => [0, 1, 2].includes(answer))
      : [0, 1, 2].includes(question.correct);
    if (question.options.length !== 3 || !validAnswer) {
      return label + '. Заполните три варианта и отметьте правильный ответ.';
    }
    if (new Set(question.options.map(option => option.trim().toLocaleLowerCase('ru'))).size !== 3) {
      return label + '. Варианты ответа должны отличаться.';
    }
    question.options.forEach(option => fields.push([option, label + ', вариант ответа', limits.option]));
  }
  for (const [value, label, limit] of fields) {
    if (!value.trim() || value.length > limit) {
      return label + '. Введите текст до ' + limit + ' знаков.';
    }
  }
  return '';
}

export async function validatePdf(file) {
  if (file.size > MAX_PDF_BYTES || !file.name.toLowerCase().endsWith('.pdf')) {
    throw new Error('Выберите PDF размером до 10 МБ.');
  }
  if (await file.slice(0, 5).text() !== '%PDF-') {
    throw new Error('Файл не удалось распознать как PDF.');
  }
}

export async function validateAttachment(file) {
  const name = file.name.toLowerCase();
  if (file.size > MAX_PDF_BYTES || !/\.(pdf|pptx)$/.test(name)) {
    throw new Error('Выберите PDF или PPTX размером до 10 МБ.');
  }
  if (name.endsWith('.pdf')) return validatePdf(file);
  const bytes = new Uint8Array(await file.slice(0, 4).arrayBuffer());
  if (bytes[0] !== 80 || bytes[1] !== 75 || bytes[2] !== 3 || bytes[3] !== 4
    || !(await file.text()).includes('ppt/presentation.xml')) {
    throw new Error('Файл не удалось распознать как презентацию PPTX.');
  }
}

export function validateResponse(text, file) {
  if (!text && !file) return 'Напиши ответ или приложи файл.';
  if (text.length > MAX_RESPONSE_CHARS) return 'Сократи ответ до 3000 знаков.';
  if (file && (file.size === 0 || file.size > MAX_PDF_BYTES || !responseFileTypes.some(ext => file.name.toLowerCase().endsWith(ext)))) {
    return 'Приложи PDF, документ Office, TXT или изображение размером до 10 МБ.';
  }
  return '';
}

export function isCorrect(question, answer) {
  if (question.kind !== 'checklist') return answer === question.correct;
  return Array.isArray(answer) && answer.length === question.correct.length &&
    new Set(answer).size === answer.length && answer.every(option => question.correct.includes(option));
}

export function openStep(progress, step, time) {
  if (progress?.completed) return progress;
  return {
    ...progress,
    next: progress?.next ?? 0,
    phase: step === 'mission' || progress?.phase === 'mission' || progress?.next > 0 ? 'mission' : 'theory',
    startedAt: time,
  };
}

export function recordCorrect(lesson, progress, index, answer) {
  const next = progress?.next ?? 0;
  if (index !== next || !lesson.questions[index] || !isCorrect(lesson.questions[index], answer)) return progress;
  return {
    ...progress,
    phase: 'mission',
    next: next + 1,
    completed: next + 1 === lesson.questions.length,
  };
}

export function chooseNextLesson(lessons, progress) {
  const remaining = lessons.filter(lesson => !progress[lesson.id]?.completed);
  const started = remaining.filter(lesson => progress[lesson.id]?.phase || progress[lesson.id]?.next > 0);
  started.sort((a, b) => (progress[b.id]?.startedAt ?? 0) - (progress[a.id]?.startedAt ?? 0));
  return started[0] ?? remaining[0];
}

export function earnedXp(lessons, progress) {
  return lessons.filter(lesson => progress[lesson.id]?.completed).length * REWARD_XP;
}
