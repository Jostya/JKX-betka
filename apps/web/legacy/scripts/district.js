"use strict";

const districtRoutes = {
  home: 'district', map: 'map', lessons: 'missions', library: 'theory', theory: 'read', mission: 'play',
  shop: 'yard', awards: 'rewards', gloss: 'glossary', profile: 'profile', stats: 'stats',
  certificate: 'certificate', teacher: 'teacher', authored: 'lesson', welcome: 'welcome',
};

const pilotMissions = {
  0: { title: 'Осмотр дома', summary: 'Пройди от подвала до крыши и выясни, что в доме принадлежит всем.', image: 'house-common-core.webp' },
  1: { title: 'Подключи дом', summary: 'Соедини городские сети с приборами в доме.', image: 'network-workshop.webp' },
  3: { title: 'Смена диспетчера', summary: 'Оцени срочность обращения и передай заявку нужной службе.', image: 'dispatch.webp' },
  4: { title: 'Чистый двор', summary: 'Собери отходы на площадке и разложи их по контейнерам.', image: 'sorting-station.webp' },
  5: { title: 'Бюджет двора', summary: 'Реши, что оплатить из общей кассы, и узнай, как отреагируют жители.', image: 'yard-scenes/base.webp' },
  6: { title: 'Разговор во дворе', summary: 'Помоги соседям договориться о месте для велосипедов.', image: 'pilot-talk.webp' },
};

const pilotGroups = [
  { title: 'Мой дом', subtitle: 'Многоквартирный дом', place: 0, missions: [0, 1] },
  { title: 'Наш двор', subtitle: 'Часть участка дома', place: 7, missions: [5, 6] },
  { title: Lesson.places[2][0], subtitle: '', place: 2, missions: [3] },
  { title: 'Переработка', subtitle: 'Контейнерная площадка', place: 8, missions: [4] },
];

const pilotOrder = pilotGroups.flatMap(group => group.missions);

const districtMapAreas = [
  '263,299 317,211 599,195 613,231 613,339 428,340 427,370 392,372 353,461 272,462',
  '770,214 840,211 896,213 925,247 985,258 994,315 766,321',
  '23,260 49,236 106,237 110,224 154,224 156,233 196,233 187,338 27,342',
  '32,155 26,130 72,53 218,46 246,64 246,148 226,164 43,167',
  '298,143 305,60 327,32 472,30 487,53 496,149 303,153',
  '521,152 532,100 550,92 553,61 600,60 606,7 620,7 621,63 665,69 674,79 693,82 704,146',
  '750,149 792,61 942,54 975,145 967,163 754,162',
  '397,376 417,367 434,389 456,402 493,402 520,380 556,357 615,366 671,378 704,414 687,455 643,473 535,477 502,465 490,432 448,429 420,413',
  '789,587 793,524 810,507 938,511 953,533 943,583',
  '323,609 358,543 377,521 607,516 624,542 622,603 582,615 329,618',
  '19,496 47,465 91,461 112,453 149,459 180,475 198,589 23,597',
];

function districtPlaceName(index) {
  return index===7?'Наш двор':Lesson.places[index][0];
}

function routeHash() {
  if (Base.teacher && page.screen === 'mission') return '#/teacher';
  if (page.screen==='welcome'&&page.welcomeStep==='tour') return '#/welcome/tour';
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
  if (['home','map'].includes(page.screen)) return 'home';
  if (page.screen==='shop') return 'shop';
  if (page.screen==='gloss') return 'gloss';
  if (['lessons','mission'].includes(page.screen)) return 'lessons';
  if (['library','authored','theory'].includes(page.screen)) return 'library';
  return 'profile';
}

function pilotBrand(target) {
  return `<button class="pilot-brand" type="button" data-action="go" data-value="${target}">
    <img class="pilot-brand-portrait" src="${new URL('domych-brand.webp',artRoot)}" width="42" height="35" alt="">
    <span>Уроки <strong>ЖКХ</strong></span>
  </button>`;
}

function pilotHeader() {
  if(page.screen==='welcome'){
    return `<header class="pilot-header welcome-header"><div class="pilot-header-inner">
      ${pilotBrand('welcome')}
      <button type="button" class="welcome-text-button" data-action="mode">${icon('teacher',18)} Учителю</button>
    </div></header>`;
  }
  const section = activeDistrictSection();
  const links = [['home','Мой район'],['lessons','Миссии'],['library','Уроки'],['shop','Мой двор'],['gloss','Словарь']];
  const notices = Base.teacher ? 0 : unreadPupilNotices().length;
  const profile = Base.pupil.profile;
  return `<header class="pilot-header"><div class="pilot-header-inner">
    ${pilotBrand(Base.teacher?'teacher':'home')}
    ${Base.teacher
      ? '<nav class="pilot-nav" aria-label="Разделы"><button type="button" data-action="go" data-value="teacher" aria-current="page">Кабинет учителя</button></nav>'
      : `<nav class="pilot-nav" aria-label="Разделы">${links.map(([id,label]) => `<button type="button" data-action="go" data-value="${id}" ${section===id?'aria-current="page"':''}>${label}</button>`).join('')}</nav>`}
    <div class="pilot-tools">
      ${Base.teacher ? action('mode','К ученику','secondary','profile') : `
        <button class="pilot-icon notice-toggle" type="button" data-action="notifications" aria-haspopup="dialog" aria-controls="notice-drawer" aria-label="${notices?'Уведомления, непрочитанных '+notices:'Уведомления'}" title="Уведомления">${icon('bell',21)}${notices?'<span class="notice-dot"></span>':''}</button>
        <button class="pilot-icon pilot-avatar" type="button" data-action="go" data-value="profile" aria-label="Профиль" title="Профиль" ${section==='profile'?'aria-current="page"':''}>${icon(profile.name?profileAvatar(profile.avatar):'profile',20)}</button>`}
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

function districtMap(selected) {
  return `<section class="pilot-map" aria-label="Карта района"><div class="pilot-map-picture">${Art.district()}
    <svg class="district-zones" viewBox="0 0 1000 667" preserveAspectRatio="none" aria-label="Объекты на карте">
    ${districtMapAreas.map((points,i)=>`<a href="#/district/${i+1}" class="district-zone${selected===i?' selected':selected===null&&i===0?' suggested':''}" data-map-zone data-action="pilot-place"
      data-value="${i}" aria-label="${e(districtPlaceName(i))}"${selected===i?' aria-current="location"':''}><title>${e(districtPlaceName(i))}</title><polygon points="${points}" vector-effect="non-scaling-stroke"></polygon>
      ${i===1?'<polygon points="775,364 813,343 912,335 948,359 984,380 991,443 764,450" vector-effect="non-scaling-stroke"></polygon>':''}</a>`).join('')}
    </svg>
  </div><details class="pilot-landmarks"><summary>Объекты района</summary><div>${Lesson.places.map((_,i)=>action('pilot-place',districtPlaceName(i),'secondary','',i)).join('')}</div></details></section>`;
}

function districtMissionLink(index) {
  const done=Base.pupil.completed.includes(index);
  const started=Base.pupil.studied.includes(index)||Base.pupil.current===index;
  const label=done?'Пройдено':started?'Продолжить':'Начать';
  return `<button type="button" class="district-mission-link" data-action="mission" data-value="${index}">
    ${marker(Lesson.rewards[index][2],19)}<span><strong>${e(pilotMissions[index].title)}</strong><small>${label}</small></span>${icon(done?'check':'chevron',17)}
  </button>`;
}

function districtLocation(selected) {
  const place = Lesson.places[selected];
  const group = pilotGroups.find(item => item.place === selected);
  const subtitle = group?.subtitle ?? place?.[1] ?? 'Мой район';
  const description = selected === 0 ? 'Начни с осмотра дома или выбери любую миссию района.'
    : selected === 7 ? 'От подъезда сюда ведёт дорожка. Здесь соседи играют, отдыхают и решают общие дела.'
    : place?.[2] ?? 'Начни со своего дома или выбери на карте место, о котором хочется узнать.';
  const available = selected === 0 ? pilotOrder : group?.missions ?? (place && Object.hasOwn(pilotMissions,place[3]) ? [place[3]] : []);
  const current = Base.pupil.current;
  const resume = Object.hasOwn(pilotMissions,current)&&!Base.pupil.completed.includes(current);
  return `<div class="district-location-heading">${marker(place?.[4]??'map',23)}<div>
          ${subtitle ? `<p class="pilot-eyebrow">${e(subtitle)}</p>` : ''}
          <h2 id="selected-place-title" tabindex="-1" data-focus="selected-place">${e(group?.title??place?.[0]??'Начни с дома')}</h2>
        </div></div><p>${e(description)}</p>
        ${selected===null?action('pilot-place','Найти мой дом','','',0):''}
        ${available.length?`<div class="district-location-missions">${available.map(districtMissionLink).join('')}</div>`:''}
        ${selected===null&&resume?`<div class="district-location-missions"><h3>Продолжить миссию</h3>${districtMissionLink(current)}</div>`:''}
        ${selected===7?action('go','Открыть мой двор','secondary','','shop'):''}`;
}

function districtHome() {
  const selected=Number.isInteger(page.place)?page.place:null;
  const total=Object.keys(pilotMissions).length;
  const completed=Base.pupil.completed.filter(index=>Object.hasOwn(pilotMissions,index)).length;
  return `<header class="pilot-heading district-heading"><div><h1 data-focus="heading" tabindex="-1">Район Солнечный</h1>
    <p>Выбери здание или участок на карте.</p></div><div class="district-heading-stat">${icon('coins',20)}<span>${pilotYardCoins(score(Base.pupil).coins)}</span></div></header>
    <div class="pilot-district">
      ${districtMap(selected)}
      <div class="district-sidebar"><span class="sr-only district-place-announce" role="status"></span>
      <section class="pilot-location" aria-labelledby="selected-place-title">${districtLocation(selected)}</section>
      <section class="district-progress" aria-labelledby="district-progress-title">
        <div><h2 id="district-progress-title">Миссии района</h2><strong>${completed} из ${total}</strong></div>
        ${bar(completed,total,'Пройдено миссий')}
        ${action('go','Все миссии','secondary','','lessons')}
      </section>
      <aside class="district-guide" aria-label="Помощь Домыча">
        ${domychGuideArt()}<div><strong>Домыч</strong>
        <button class="welcome-text-button" type="button" data-action="welcome-next">Как всё устроено ${icon('chevron',16)}</button></div>
      </aside></div>
    </div>`;
}

function pilotMissionIndex() {
  return pageHead('Миссии района', 'Выбери задание по месту. Начатую миссию можно продолжить с карты.') +
    `<div class="district-mission-index">${pilotGroups.map(pilotMissionGroup).join('')}</div>`;
}
