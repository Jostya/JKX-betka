import { openStep, recordCorrect } from './lesson.js';

const database = new Promise((resolve, reject) => {
  const request = indexedDB.open('shkola-zhkh', 2);
  request.onupgradeneeded = event => {
    const db = request.result;
    if (event.oldVersion < 1) {
      db.createObjectStore('lessons', { keyPath: 'id' });
      db.createObjectStore('progress');
    }
    if (event.oldVersion < 2) db.createObjectStore('submissions');
  };
  request.onsuccess = () => {
    const db = request.result;
    db.onversionchange = () => db.close();
    resolve(db);
  };
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error('Закройте другие вкладки платформы и обновите страницу.'));
});

async function transaction(names, mode, run) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode);
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error ?? new Error('Изменения не удалось сохранить.'));
    run(tx, value => { result = value; });
  });
}

export function listLessons() {
  return transaction(['lessons'], 'readonly', (tx, finish) => {
    const request = tx.objectStore('lessons').getAll();
    request.onsuccess = () => finish(request.result.sort((a, b) => a.created - b.created));
  });
}

function listRecords(name) {
  return transaction([name], 'readonly', (tx, finish) => {
    const store = tx.objectStore(name);
    const keys = store.getAllKeys();
    const values = store.getAll();
    values.onsuccess = () => finish(Object.fromEntries(keys.result.map((key, i) => [key, values.result[i]])));
  });
}

export const listProgress = () => listRecords('progress');
export const listSubmissions = () => listRecords('submissions');

export function saveSubmission(id, text, file) {
  return transaction(['lessons', 'submissions'], 'readwrite', (tx, finish) => {
    const lesson = tx.objectStore('lessons').get(id);
    lesson.onsuccess = () => {
      if (lesson.result?.status !== 'published' || lesson.result.assignmentType !== 'open') return;
      const response = { text, file, submittedAt: Date.now() };
      tx.objectStore('submissions').put(response, id);
      finish(response);
    };
  });
}

export function saveLesson(draft, status) {
  return transaction(['lessons'], 'readwrite', (tx, finish) => {
    const store = tx.objectStore('lessons');
    const request = store.get(draft.id);
    request.onsuccess = () => {
      const existing = request.result;
      if (existing?.status === 'published' || (existing && existing.revision !== draft.revision)) {
        finish(null);
        return;
      }
      const saved = { ...draft, status, revision: (draft.revision ?? 0) + 1 };
      store.put(saved);
      finish(saved);
    };
  });
}

export function startLesson(id, phase) {
  return transaction(['progress'], 'readwrite', (tx, finish) => {
    const store = tx.objectStore('progress');
    const request = store.get(id);
    request.onsuccess = () => {
      const previous = request.result;
      const current = openStep(previous, phase, Date.now());
      if (current !== previous) store.put(current, id);
      finish(current);
    };
  });
}

export function saveAnswer(lesson, index, answer) {
  return transaction(['progress'], 'readwrite', (tx, finish) => {
    const store = tx.objectStore('progress');
    const request = store.get(lesson.id);
    request.onsuccess = () => {
      const previous = request.result;
      const next = recordCorrect(lesson, previous, index, answer);
      if (next !== previous) store.put(next, lesson.id);
      finish(next);
    };
  });
}
