export const REWARD_XP = 30;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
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
  if (lesson.questions.length < 1 || lesson.questions.length > 5) {
    return 'Добавьте от одного до пяти вопросов.';
  }
  for (const [index, question] of lesson.questions.entries()) {
    const label = 'Вопрос ' + (index + 1);
    fields.push([question.prompt, label, limits.question], [question.explanation, 'Объяснение к вопросу ' + (index + 1), limits.explanation]);
    if (question.options.length !== 3 || ![0, 1, 2].includes(question.correct)) {
      return label + '. Добавьте три варианта и отметьте правильный.';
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

export function recordCorrect(lesson, progress, index, answer) {
  const next = progress?.next ?? 0;
  if (index !== next || !lesson.questions[index] || lesson.questions[index].correct !== answer) {
    return progress;
  }
  return {
    next: next + 1,
    completed: next + 1 === lesson.questions.length,
  };
}

export function earnedXp(lessons, progress) {
  return lessons.filter(lesson => progress[lesson.id]?.completed).length * REWARD_XP;
}
