const paths = {
  home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  chart: '<path d="M4 3v17h17M9 15v-3m5 3V8m5 7V5"/>',
  book: '<path d="M12 6c-2-2-5-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v15"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8 13-2 8 6-3 6 3-2-8"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-3 3 2 2-2 2-2-2-3 3"/>',
  pin: '<path d="M19 10c0 6-7 11-7 11S5 16 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  staff: '<path d="m2 9 10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6m4-2v7"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
};

export function icon(name) {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);

const studentNav = [
  ['home', 'Мой район', '#/'],
  ['map', 'Игры', '#/games'],
  ['chart', 'Прогресс', '#/progress'],
];

export function shell({ screen, teacher, xp, body }) {
  const links = teacher ? [['book', 'Мои уроки', '#/teacher']] : studentNav;
  const navigation = links.map(([id, label, href]) =>
    '<a href="' + href + '" ' + (screen === id ? 'aria-current="page"' : '') + '>' + icon(id) + '<span>' + label + '</span></a>'
  ).join('');
  return `<div class="layout ${teacher ? 'is-teacher' : ''}">
    <header class="topbar">
      <a class="brand" href="${teacher ? '#/teacher' : '#/'}"><span class="brand-mark">${icon('home')}</span><span>Школа ЖКХ</span></a>
      <div class="top-actions">
        ${teacher ? '' : `<span class="xp-chip">${icon('bolt')} ${xp} XP</span>`}
        <a class="role-link" href="${teacher ? '#/' : '#/teacher'}">${icon(teacher ? 'home' : 'staff')}<span>${teacher ? 'Ученик' : 'Учителю'}</span></a>
      </div>
    </header>
    <aside class="rail">
      <p class="rail-label">${teacher ? 'Преподаватель' : 'Ученик'}</p>
      <nav aria-label="Основная навигация">${navigation}</nav>
      <p class="rail-footer">Демо · данные на этом устройстве</p>
    </aside>
    <main id="content" class="main" tabindex="-1">${body}</main>
  </div>`;
}

export const heading = (title, summary) =>
  `<header class="page-heading"><h1 tabindex="-1">${escape(title)}</h1><p>${escape(summary)}</p></header>`;

export const link = (href, label, kind = 'primary') =>
  `<a class="button ${kind}" href="${href}">${escape(label)}</a>`;

export function progressBar(done, total, label) {
  return `<progress value="${done}" max="${total || 1}" aria-label="${escape(label)}">${done} из ${total}</progress>`;
}

export const illustrations = {
  house: 'cutaway.jpg',
  services: 'district.jpg',
  neighbors: 'neighbors.jpg',
};
