"use strict";

const districtRoutes = {
  home: 'district', map: 'map', lessons: 'missions', library: 'theory', theory: 'read', mission: 'play',
  shop: 'yard', awards: 'rewards', gloss: 'glossary', profile: 'profile', stats: 'stats',
  certificate: 'certificate', teacher: 'teacher', authored: 'lesson',
};

function routeHash() {
  if(Base.teacher && page.screen==='mission')return '#/teacher';
  const route = page.screen==='theory'&&!page.fromLibrary ? 'brief' : districtRoutes[page.screen];
  const step = page.screen === 'mission' || page.screen === 'theory' ? '/' + (page.mission + 1) : '';
  return '#/' + route + step;
}

function activeDistrictSection() {
  if (Base.teacher) return 'teacher';
  switch (page.screen) {
    case 'map': return 'home';
    case 'mission': return 'lessons';
    case 'authored': return 'library';
    case 'theory': return page.fromLibrary ? 'library' : 'lessons';
    case 'certificate':
    case 'stats':
    case 'shop': return 'awards';
    default: return page.screen;
  }
}

function mobileTabs() {
  if (Base.teacher) return '';
  const current = activeDistrictSection();
  const items = [['home','map','Район'],['lessons','bolt','Миссии'],['library','book','Теория'],['awards','award','Награды']];
  return '<nav class="mobile-tabs" aria-label="Разделы района">' + items.map(([id, glyph, title]) =>
    '<button type="button" data-action="go" data-value="' + id + '"' + (current === id ? ' aria-current="page"' : '') + '>' +
    icon(glyph, 20) + '<span>' + title + '</span></button>'
  ).join('') + '</nav>';
}

function districtHome() {
  const next = upcoming(), row = Lesson.rewards[next], pupil = Base.pupil;
  const complete = next < 0;
  const first = !pupil.began;
  const playing = !complete && pupil.studied.includes(next);
  const call = complete ? action('go','Получить сертификат','','award','certificate')
    : action('mission', first ? 'Начать первую миссию' : playing ? 'Продолжить миссию' : 'Открыть миссию','','arrow',next);
  const summary = complete ? 'Все восемь миссий пройдены. Забирай сертификат и заглядывай во двор.'
    : first ? 'Привет! Я Домыч. Давай осмотрим дом и заработаем на первое улучшение двора.'
    : studyNotes[next].goal;
  const { xp, coins } = score(pupil);
  const last = pupil.completed.at(-1);
  return '<header class="district-welcome"><div class="district-heading">' +
    '<h1 data-focus="heading" tabindex="-1">Район Солнечный</h1><p class="district-intro">Помоги жителям, пройди миссии и сделай двор удобнее.</p></div></header>' +
    '<div class="district-content">' +
    '<aside class="district-field-notes" aria-label="Следующий шаг">' +
    '<div class="district-coach">' + Art.mascot() + '<div class="coach-copy">' +
    '<div class="district-overline">' + (complete ? 'Урок завершён' : first ? 'Домыч' : 'Миссия ' + (next + 1) + ' из ' + TOTAL) + '</div>' +
    '<h2 class="coach-title">' + e(complete ? 'Район в надёжных руках' : row[0]) + '</h2><p>' + e(summary) + '</p></div>' +
    '<div class="coach-cta">' + call + (row?'<small class="coach-reward">+'+row[4]+' XP · +'+row[5]+' монет</small>':'') + '</div></div></aside>' +
    '<section class="district-board" aria-label="Карта района">' + mapView() +
    '<p class="district-pin-guide">'+icon('pin',18)+'<span>Нажми на значок, чтобы узнать, кто работает в районе.</span></p>' +
    '<details class="district-places"><summary>Объекты района списком</summary>' + placeList() + '</details></section>' +
    '<section class="district-reward-strip" aria-label="Награды и улучшения">' +
    '<div class="district-reward-heading"><h2>Мои награды</h2>' +
    '<button type="button" class="text-btn" data-action="go" data-value="awards">' + icon('award',17) + ' Все награды</button></div>' +
    '<div class="district-reward-values"><span><b>' + pupil.completed.length + ' / ' + TOTAL + '</b> миссий</span><span><b>' + xp + '</b> XP</span><span><b>' + coins + '</b> монет</span></div>' +
    (last === undefined ? '<p>Первая миссия даст 15 монет. Их хватит на скамейку во дворе.</p>'
      : '<p>Последняя награда: <b>' + e(Lesson.rewards[last][3]) + '</b>.</p>') +
    action('go','Улучшить двор','secondary','coins','shop') + '</section></div>';
}

function placeList() {
  return '<div class="chapter-strip">' + Lesson.places.map(([name,,,,symbol],i) =>
    '<button class="chapter-mini" type="button" data-action="place" data-value="' + i + '">' + marker(symbol,16) +
    '<span>' + e(name) + '</span>' + icon('chevron',14) + '</button>'
  ).join('') + '</div>';
}
