"use strict";

const districtRoutes = {
  home: 'district', map: 'map', lessons: 'missions', library: 'theory', theory: 'read', mission: 'play',
  shop: 'yard', awards: 'rewards', gloss: 'glossary', profile: 'profile', stats: 'stats',
  certificate: 'certificate', teacher: 'teacher', authored: 'lesson',
};

const pilotMissions = {
  0: { title: 'Осмотр дома', summary: 'Разберись, кому принадлежат лестница, лифт и другие части дома.', image: 'pilot-house.webp' },
  1: { title: 'Подключи дом', summary: 'Соедини городские сети с приборами в доме.', image: 'pilot-water.webp' },
  5: { title: 'Бюджет двора', summary: 'Распредели жетоны между светом, скамейками и зеленью.', image: 'pilot-yard.webp' },
  6: { title: 'Разговор во дворе', summary: 'Помоги соседям договориться о месте для велосипедов.', image: 'pilot-talk.webp' },
};

const pilotGroups = [
  { title: 'Мой дом', subtitle: 'Многоквартирный дом', place: 0, missions: [0, 1, 5] },
  { title: 'Наш двор', subtitle: 'Часть участка дома', place: 7, missions: [5, 6] },
];

const pilotNoticeKey='school-zhkh-latest-lesson';
function announcePilotLesson(title) {
  try { localStorage.setItem(pilotNoticeKey,'Опубликован урок «'+title+'»'); } catch { }
}
function pilotPublishedNotice() {
  try { return localStorage.getItem(pilotNoticeKey); } catch { return null; }
}

function routeHash() {
  if (Base.teacher && page.screen === 'mission') return '#/teacher';
  const route = page.screen === 'theory' && !page.fromLibrary ? 'brief' : districtRoutes[page.screen];
  if (page.screen === 'authored' && !Base.teacher && page.authored?.id) return '#/lesson/' + page.authored.id;
  if (page.screen === 'home' && Number.isInteger(page.place)) return '#/district/' + (page.place + 1);
  if (page.screen === 'mission' || page.screen === 'theory') {
    const origin = page.screen === 'mission' && page.authoredOrigin ? '/' + encodeURIComponent(page.authoredOrigin) : '';
    return '#/' + route + '/' + (page.mission + 1) + origin;
  }
  return '#/' + route;
}

function activeDistrictSection() {
  if (Base.teacher) return 'teacher';
  if (['home','map','shop'].includes(page.screen)) return 'home';
  if (['lessons','mission'].includes(page.screen)) return 'lessons';
  if (['library','authored','theory','gloss'].includes(page.screen)) return 'library';
  return 'profile';
}

function pilotHeader() {
  const section = activeDistrictSection();
  const links = [['home','Мой район'],['lessons','Миссии'],['library','Уроки']];
  return `<header class="pilot-header"><div class="pilot-header-inner">
    <button class="pilot-brand" type="button" data-action="go" data-value="${Base.teacher ? 'teacher' : 'home'}">Школа ЖКХ</button>
    ${Base.teacher
      ? '<nav class="pilot-nav" aria-label="Разделы"><button type="button" data-action="go" data-value="teacher" aria-current="page">Кабинет учителя</button></nav>'
      : `<nav class="pilot-nav" aria-label="Разделы">${links.map(([id,label]) => `<button type="button" data-action="go" data-value="${id}" ${section===id?'aria-current="page"':''}>${label}</button>`).join('')}</nav>`}
    <div class="pilot-tools">
      ${Base.teacher ? action('mode','К ученику','secondary','profile') : `
        <button class="pilot-icon" type="button" data-action="notifications" aria-label="Уведомления" title="Уведомления">${icon('bell',21)}</button>
        <button class="pilot-icon pilot-avatar" type="button" data-action="go" data-value="profile" aria-label="Профиль" title="Профиль" ${section==='profile'?'aria-current="page"':''}>${icon('profile',20)}</button>`}
    </div></div></header>`;
}

function pilotMissionCard(index) {
  const item = pilotMissions[index];
  const done = Base.pupil.completed.includes(index);
  const started = Base.pupil.studied.includes(index) || Base.pupil.current === index;
  return `<article class="pilot-mission"><img src="${new URL(item.image,artRoot)}" alt="" width="620" height="320" loading="lazy">
    <div><h3>${item.title}</h3><p>${item.summary}</p><div class="pilot-mission-actions">
    ${action('mission',done?'Открыть снова':started?'Продолжить':'Начать','','',index)}
    ${done?'<span class="pilot-done">Пройдено</span>':`<span class="pilot-earn">${Lesson.rewards[index][5]} монет</span>`}</div></div></article>`;
}

function pilotMissionGroup(group) {
  return `<section class="pilot-mission-group"><div class="pilot-section-heading"><h2>${group.title}</h2>
    ${group.place===7?action('go','Улучшения двора','secondary','', 'shop'):''}
    </div><div class="pilot-mission-grid ${group.missions.length===3?'has-feature':''}">${group.missions.map(pilotMissionCard).join('')}</div></section>`;
}

function districtHome() {
  const selected = Number.isInteger(page.place) ? page.place : null;
  const place = selected === null ? null : Lesson.places[selected];
  const group = pilotGroups.find(item => item.place === selected);
  const description = selected === 0 ? 'Осмотри общие части дома, подключи сети и придумай, как сделать двор удобнее.'
    : selected === 7 ? 'Двор на участке дома. От подъезда сюда ведёт дорожка.'
    : place?.[2] ?? 'Выбери дом на карте, чтобы увидеть его задания.';
  return `<header class="pilot-heading"><p class="pilot-eyebrow">Мой район</p><h1 data-focus="heading" tabindex="-1">Район Солнечный</h1></header>
    <div class="pilot-district">
      <section class="pilot-map" aria-label="Карта района"><div class="pilot-map-picture">${Art.district()}
        ${Lesson.places.map(([name,,,,glyph,x,y],i) => `<button class="pilot-pin ${i===0?'pilot-pin-home':''} ${selected===i?'selected':''}"
          type="button" style="--x:${x}%;--y:${y}%" data-action="pilot-place" data-value="${i}" aria-label="${e(i===7?'Наш двор':name)}" aria-pressed="${selected===i}" title="${e(name)}">${icon(glyph,18)}${i===0||i===7?`<span>${i===0?'Мой дом':'Двор'}</span>`:''}</button>`).join('')}
        ${improvements.filter(item=>Base.pupil.purchases.includes(item.id)).map(item=>`<span class="pilot-installed" style="--x:${item.spot[0]}%;--y:${item.spot[1]}%" role="img" tabindex="-1" data-focus="map-upgrade-${item.id}" aria-label="${e(item.title)}" title="${e(item.title)}">${icon(item.icon,16)}</span>`).join('')}
      </div><details class="pilot-landmarks"><summary>Объекты района</summary><div>${Lesson.places.map(([name],i)=>action('pilot-place',i===7?'Наш двор':name,'secondary','',i)).join('')}</div></details></section>
      <aside class="pilot-location"><p class="pilot-eyebrow">${group?.subtitle??(place?.[1]??'Первая остановка')}</p>
        <h2 tabindex="-1" data-focus="selected-place">${e(group?.title??place?.[0]??'Мой дом')}</h2><p>${e(description)}</p>
        ${selected===null?action('pilot-place','Выбрать дом','','',0):group?action('pilot-mission-list','К миссиям','',''):''}
        ${selected===7?action('go','Улучшения двора','secondary','','shop'):''}
      </aside>
    </div>${group?`<div id="location-missions" tabindex="-1">${pilotMissionGroup(group)}</div>`:''}`;
}

function pilotMissionIndex() {
  return pageHead('Миссии', 'Выбери задание дома или во дворе. Прогресс виден и здесь, и на карте.') +
    pilotGroups.map(group=>pilotMissionGroup(group.place===0?{...group,missions:[0,1]}:group)).join('');
}
