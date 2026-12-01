"use strict";

// Raster crops share the camera and coordinates of the full 1000 × 667 scene.
const yardSceneAreas = {
  garden: [0,162,454,367],
  bench: [543,153,1000,369],
  lights: [0,358,450,667],
  play: [543,373,1000,667],
  repair: [424,182,573,667],
};

function yardRaster(name) {
  return new URL('yard-scenes/'+name+'.webp',artRoot).href;
}

function yardSceneLayer(name,area,object='') {
  const [left,top,right,bottom]=yardSceneAreas[area];
  return `<img class="yard-panorama-item" ${object?`data-yard-object="${object}"`:''} src="${yardRaster(name)}"
    style="left:${left/10}%;top:${top/667*100}%;width:${(right-left)/10}%;height:${(bottom-top)/667*100}%" alt="" draggable="false">`;
}

function pilotYardScene(purchases,{repair=false,label}={}) {
  const installed=yardTracks.map(track=>yardCurrentUpgrade(track,purchases)).filter(Boolean);
  return `<div class="pilot-yard-scene yard-panorama" role="img" aria-label="${e(label??(installed.length?'Двор. Установлено: '+installed.map(item=>item.title).join(', ')+'.':'Двор с садом, прогулочной тропинкой, скамейкой и небольшой игровой площадкой.'))}">
    <img class="yard-panorama-base" src="${yardRaster('base')}" width="1536" height="1024" alt="" draggable="false">
    ${installed.map(item=>yardSceneLayer(item.track+'-'+item.level,item.track,item.id)).join('')}
    ${repair?yardSceneLayer('repair','repair'):''}
  </div>`;
}

function pilotYardCoins(count) {
  const unit=new Intl.PluralRules('ru').select(count);
  const noun={one:'монета',few:'монеты',many:'монет',other:'монет'};
  return count+' '+noun[unit];
}

function yardStateTitle(installed) {
  if(installed===0)return 'Двор ждёт обновления';
  if(installed<=3)return 'Начали обустраивать';
  if(installed<=8)return 'Уютный двор';
  if(installed<12)return 'Двор для всей семьи';
  return 'Двор полностью обустроен';
}

function pilotYardUpgrade(track,purchases,coins) {
  const current=yardCurrentUpgrade(track,purchases);
  const next=yardNextUpgrade(track,purchases);
  const missing=next ? Math.max(0,next.cost-coins) : 0;
  const item=next??current;
  const level=current?.level??0;
  return `<article class="yard-track"><header><h3 tabindex="-1" data-focus="yard-track-${track.id}">${e(track.title)}</h3><span>${level} из ${track.levels.length}</span></header>
    <div class="yard-track-picture"><img src="${yardRaster(item.track+'-'+item.level)}" alt="" loading="lazy"></div>
    <div class="yard-track-copy"><strong>${e(item.title)}</strong><p>${e(item.detail)}</p></div>
    <div class="yard-track-actions">${next?`
      <span class="pilot-yard-price">${icon('coins',18)} ${pilotYardCoins(next.cost)}</span>
      ${action('buy',level?'Улучшить':'Установить','','',next.id,missing>0)}
      ${missing?`<small>Не хватает ${pilotYardCoins(missing)}</small>`:''}`:
      `<span class="pilot-yard-owned">${icon('check',17)} Максимальный уровень</span>`}
      ${current&&page.recentYardTrack===track.id?action('yard-jump','Посмотреть во дворе','secondary','','scene'):''}</div>
  </article>`;
}

function pilotYardScreen() {
  const {purchases}=Base.pupil;
  const {coins}=score(Base.pupil);
  const stages=yardTracks.flatMap(track=>track.levels);
  const installed=stages.filter(item=>purchases.includes(item.id)).length;
  const status=yardStateTitle(installed);
  return `<div class="pilot-yard-page yard-overhaul">
    <header class="pilot-yard-header"><div><h1 data-focus="heading" tabindex="-1">Мой двор</h1><p>Обустраивай двор за монеты из миссий.</p></div>
      <p class="pilot-yard-balance" aria-label="Баланс: ${pilotYardCoins(coins)}">${icon('coins',23)}<strong>${pilotYardCoins(coins)}</strong></p></header>
    <div class="yard-overview-grid">
      ${pilotYardScene(purchases)}
      <aside class="yard-overview-stats" aria-labelledby="yard-now">
        <h2 id="yard-now" tabindex="-1">${status}</h2><p>Установлено ${installed} из ${stages.length} улучшений</p>
        <dl>${yardTracks.map(track=>{
          const level=yardCurrentUpgrade(track,purchases)?.level??0;
          return `<div><dt>${icon(track.icon,20)} ${e(track.title)}</dt><dd>${level} из ${track.levels.length}</dd>${bar(level,track.levels.length,track.title)}</div>`;
        }).join('')}</dl>
        ${purchases.includes('sorting')?'<p>Контейнеры для сортировки уже установлены.</p>':''}
        <div class="yard-overview-actions">
          ${installed<stages.length?action('yard-jump','К улучшениям','','','catalog'):''}
          ${action('view-upgrade','Найти двор на карте','secondary','','yard')}
        </div>
      </aside>
    </div>
    <section class="pilot-yard-catalog" aria-labelledby="pilot-yard-catalog"><h2 id="pilot-yard-catalog" tabindex="-1">Улучшения</h2>
      <div class="yard-tracks">${yardTracks.map(track=>pilotYardUpgrade(track,purchases,coins)).join('')}</div>
    </section>
  </div>`;
}

function pilotProfileMedal(index) {
  const reward=Lesson.rewards[index];
  return '<li>'+marker(reward[2],21)+'<div><strong>'+e(reward[3])+'</strong><p>'+e(pilotMissions[index]?.title??reward[0])+'</p></div></li>';
}

function pilotProfileScreen() {
  const data=Base.pupil;
  const progress=score(data);
  const earned=data.completed.filter(index=>Lesson.rewards[index]);
  const pilotDone=earned.filter(index=>Object.hasOwn(pilotMissions,index)).length;
  const latest=earned.slice().reverse();
  const installed=improvements.filter(item=>data.purchases.includes(item.id));
  return '<div class="pilot-profile">'+
    '<header class="pilot-yard-header"><div><h1 data-focus="heading" tabindex="-1">Мой профиль</h1><p>Твои результаты в районе Солнечном.</p></div>'+
    '<button type="button" class="pilot-profile-teacher" data-action="mode">'+icon('teacher',16)+' Учителю</button></header>'+
    '<section class="pilot-profile-summary" aria-labelledby="pilot-profile-rank">'+
    marker(profileAvatar(data.profile.avatar),29)+'<div><h2 id="pilot-profile-rank">'+e(pupilName())+'</h2><p>'+
    (/^(?:[1-9]|10|11)$/.test(data.profile.grade)?e(data.profile.grade)+' класс · ':'')+e(progress.rank)+' · Уровень '+progress.level+'</p></div>'+
    '<dl><div><dt>Миссии</dt><dd>'+pilotDone+' из '+Object.keys(pilotMissions).length+'</dd></div><div><dt>Уроки курса</dt><dd>'+data.readTopics.length+' из '+TOTAL+'</dd></div><div><dt>Опыт</dt><dd>'+progress.xp+' XP</dd></div><div><dt>Баланс</dt><dd>'+pilotYardCoins(progress.coins)+'</dd></div></dl>'+
    '<div class="pilot-profile-controls">'+action('go','Статистика','secondary','chart','stats')+
    (data.date?action('go','Сертификат','secondary','award','certificate'):'')+'</div></section>'+
    '<div class="pilot-profile-grid"><section class="pilot-profile-panel" aria-labelledby="pilot-profile-medals"><h2 id="pilot-profile-medals">Мои значки</h2>'+
    (earned.length?'<ul class="pilot-profile-medals">'+earned.map(pilotProfileMedal).join('')+'</ul>':
      '<p>Заверши первую миссию, чтобы получить значок.</p>'+action('go','К миссиям','secondary','book','lessons'))+
    '</section><section class="pilot-profile-panel" aria-labelledby="pilot-profile-history"><h2 id="pilot-profile-history">История</h2>'+
    (latest.length||installed.length?'<ul class="pilot-profile-history">'+
      latest.map(index=>'<li>'+icon('check',18)+'<div><strong>'+e(pilotMissions[index]?.title??Lesson.rewards[index][0])+'</strong><p>Миссия пройдена · +'+pilotYardCoins(Lesson.rewards[index][5])+'</p></div></li>').join('')+
      installed.map(item=>'<li>'+icon(item.icon,18)+'<div><strong>'+e(item.title)+'</strong><p>Улучшение установлено</p></div></li>').join('')+'</ul>':
      '<p>Здесь появятся пройденные миссии и установленные улучшения.</p>')+
    '</section></div>'+
    profileSettings()+'</div>';
}
