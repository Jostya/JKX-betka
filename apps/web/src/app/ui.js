const paths = {
  home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 6c-2-2-5-3-9-2v15c4-1 7 0 9 2 2-2 5-3 9-2V4c-4-1-7 0-9 2Zm0 0v15"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8 13-2 8 6-3 6 3-2-8"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 2 2-3 3 2 2-2 2-2-2-3 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  staff: '<path d="m2 9 10-5 10 5-10 5zM6 11v6c3 3 9 3 12 0v-6m4-2v7"/>',
  file: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m2-16a3 3 0 0 1 0 6m1 4a4 4 0 0 1 3 4v2"/>',
  ticket: '<path d="M4 4h16v12H9l-5 4zM8 8h8m-8 4h6"/>',
  route: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h9"/>',
};

export function icon(name) {
  return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);

export const topicIcons = { house: 'home', services: 'ticket', neighbors: 'people' };

export function shell({ teacher, home, body }) {
  const roleHome = teacher ? '#/teacher' : '#/';
  const navigation = teacher ? 'Мои уроки' : 'Маршрут';
  return `<div class="layout ${teacher ? 'is-teacher' : ''}">
    <header class="topbar"><div class="top-inner">
      <a class="brand" href="${roleHome}"><span class="brand-mark">${icon('home')}</span><span>Уроки ЖКХ</span></a>
      <nav aria-label="Навигация"><a class="top-nav" href="${roleHome}" ${home ? 'aria-current="page"' : ''}>${icon(teacher ? 'book' : 'route')}${navigation}</a></nav>
      <a class="role-link" href="${teacher ? '#/' : '#/teacher'}" aria-label="${teacher ? 'Вернуться в режим ученика' : 'Кабинет учителя'}">
        ${icon(teacher ? 'route' : 'staff')}<span>${teacher ? 'К ученику' : 'Учителю'}</span>
      </a>
    </div></header>
    <main id="content" class="main" tabindex="-1">${body}</main>
  </div>`;
}

export const heading = (title, summary) =>
  `<header class="page-heading"><h1 tabindex="-1">${escape(title)}</h1><p>${escape(summary)}</p></header>`;

export const link = (href, label, kind = 'primary') =>
  `<a class="button ${kind}" href="${escape(href)}">${escape(label)}</a>`;

export function progressBar(done, total, label) {
  return `<progress value="${done}" max="${total || 1}" aria-label="${escape(label)}">${done} из ${total}</progress>`;
}
