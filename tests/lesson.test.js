import test from 'node:test';
import assert from 'node:assert/strict';
import { introLessons } from '../apps/web/src/content/lessons.js';
import { earnedXp, recordCorrect, validateLesson, validatePdf } from '../apps/web/src/core/lesson.js';

const [lesson] = introLessons;

test('все стартовые уроки проходят проверку публикации', () => {
  for (const entry of introLessons) assert.equal(validateLesson(entry), '', entry.title);
});

test('публикация требует тему, теорию и уникальные варианты с отмеченным ответом', () => {
  const draft = structuredClone(lesson);
  draft.theory = '   ';
  assert.match(validateLesson(draft), /Теория/);
  draft.theory = lesson.theory;
  draft.questions[0].correct = null;
  assert.match(validateLesson(draft), /правильный/);
  draft.questions[0].correct = 0;
  draft.questions[0].options[1] = '  ' + draft.questions[0].options[0].toUpperCase();
  assert.match(validateLesson(draft), /отличаться/);
});

test('неверный ответ, прежний и будущий шаги не продвигают урок', () => {
  assert.equal(recordCorrect(lesson, undefined, 0, 2), undefined);
  assert.equal(recordCorrect(lesson, undefined, 1, 1), undefined);
  const next = recordCorrect(lesson, undefined, 0, 0);
  assert.equal(recordCorrect(lesson, next, 0, 0), next);
  assert.equal(earnedXp([lesson], { [lesson.id]: next }), 0);
  const done = recordCorrect(lesson, next, 1, 1);
  assert.equal(recordCorrect(lesson, done, 1, 1), done);
  assert.equal(earnedXp([lesson], { [lesson.id]: done }), 30);
});

test('прикрепление PDF проверяет расширение, размер и сигнатуру', async () => {
  await validatePdf(new File(['%PDF-1.7'], 'Урок.PDF'));
  await assert.rejects(validatePdf(new File(['not PDF'], 'урок.pdf')), /распознать/);
  await assert.rejects(validatePdf(new File(['%PDF-1.7'], 'урок.exe')), /до 10 МБ/);
  await assert.rejects(validatePdf(new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'урок.pdf')), /до 10 МБ/);
});
