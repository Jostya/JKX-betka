"use strict";

const pilotYardObjects = {
  bench: '<path fill="#342e22" opacity=".27" d="M7 72h95l31 17H28z"/><path fill="#345a4b" d="M18 45h7v36h-7zm82 0h7v36h-7zM29 52h6v29h-6zm65 1h6v28h-6z"/><path fill="#825536" d="M22 18h81v36H22z"/><path fill="#e1a15e" d="M16 15h91v8H16zm1 12h91v8H17zm1 12h90v8H18z"/><path fill="#edb471" d="m20 50 89-1 14 12-91 2z"/><path fill="#b47843" d="m32 63 91-2v7l-91 3z"/><path fill="none" stroke="#3c6350" stroke-linecap="round" stroke-width="6" d="M18 42v25l11 9m72-34v23l10 10"/>',
  lights: '<path fill="#443d2b" opacity=".3" d="m14 90 23-5 41 8-8 5-56-2z"/><path fill="#ffe086" opacity=".28" d="M52 24 31 69l59 1-30-46z"/><path fill="none" stroke="#375c50" stroke-linecap="round" stroke-width="7" d="M30 90V28a16 16 0 0 1 32-1"/><path fill="#f3bf6b" d="M44 22h28l-3 15H48z"/><path fill="#fff1b7" d="M47 25h21c-1 7-5 10-10 10s-10-4-11-10z"/><path fill="#315247" d="M42 20q16-10 32 0v5H42zM22 89h16v6H22z"/>',
  garden: '<path fill="#403a2a" opacity=".27" d="M14 72h95l24 12-97 5z"/><path fill="#a96c4b" d="m12 54 93-4 24 12-5 20-91 4-21-13z"/><path fill="#744830" d="m18 57 87-4 19 10-89 5z"/><path fill="none" stroke="#63814f" stroke-linecap="round" stroke-width="6" d="m34 65-3-24m15 24 6-37m15 35 1-22m16 21 9-37m4 37 15-16"/><g fill="#e4a866"><circle cx="29" cy="40" r="10"/><circle cx="66" cy="40" r="9"/><circle cx="112" cy="46" r="8"/></g><g fill="#e29091"><circle cx="53" cy="28" r="11"/><circle cx="92" cy="24" r="11"/></g><g fill="#fff1bd"><circle cx="29" cy="40" r="4"/><circle cx="53" cy="28" r="4"/><circle cx="66" cy="40" r="3"/><circle cx="92" cy="24" r="4"/><circle cx="112" cy="46" r="3"/></g>',
  sorting: '<path fill="#372f26" opacity=".28" d="M8 80h110l17 11H26z"/><path fill="#326e75" d="M14 35h34l-4 49H19z"/><path fill="#c8964e" d="M52 37h34l-5 47H57z"/><path fill="#658353" d="M90 33h34l-5 51H95z"/><path fill="#428a91" d="M11 30h39v12H11z"/><path fill="#e2aa5d" d="M50 32h39v12H50z"/><path fill="#7fa36c" d="M87 28h39v12H87z"/><path fill="#fff0cf" d="M25 51h13v17H25zm38 1h12v17H63zm38-2h12v17h-12z"/><path fill="none" stroke="#536354" stroke-linecap="round" stroke-width="2" d="M28 56h7m-7 4h7m30-3h7m-7 4h7m31-5h6m-6 4h6"/>',
};

function pilotYardObject(id) {
  const shape=pilotYardObjects[id];
  return shape?'<svg viewBox="0 0 140 100" aria-hidden="true" focusable="false">'+shape+'</svg>':'';
}

function pilotYardScene(ids, {label}={}) {
  const installed=improvements.filter(item=>ids.includes(item.id));
  const description=label??(installed.length?'Двор. Установлено: '+installed.map(item=>item.title).join(', ')+'.':'Двор до установки улучшений.');
  return '<div class="pilot-yard-scene" role="img" aria-label="'+e(description)+'">'+
    '<img class="pilot-yard-background" src="'+e(new URL('pilot-yard.webp',artRoot).href)+'" width="768" height="512" alt="">'+
    installed.map(item=>'<span class="pilot-yard-object" data-yard-object="'+item.id+'">'+pilotYardObject(item.id)+'</span>').join('')+
    '</div>';
}

function pilotYardCoins(count) {
  const unit=new Intl.PluralRules('ru').select(count);
  const noun={one:'монета',few:'монеты',many:'монет',other:'монет'}[unit];
  return count+' '+noun;
}

function pilotYardFigure(label, ids) {
  return '<figure class="pilot-yard-figure">'+pilotYardScene(ids)+'<figcaption>'+e(label)+'</figcaption></figure>';
}

function pilotYardUpgrade(item, coins, owned, highlight) {
  const missing=item.cost-coins;
  const effect=item.gains.map((gain,i)=>gain?STAT_LABELS[i][0]+' +'+gain+' п. п.':'').filter(Boolean).join(' · ');
  const state=owned?'<span class="pilot-yard-owned">'+icon('check',16)+' Уже во дворе</span>':
    '<span class="pilot-yard-price">'+icon('coins',18)+' '+pilotYardCoins(item.cost)+'</span>';
  const control=owned
    ? (highlight?'':action('view-upgrade','Показать на карте','secondary','map',item.id))
    : action('buy','Купить','','',item.id,missing>0);
  return '<article class="pilot-yard-card">'+
    '<div class="pilot-yard-product" data-yard-product="'+item.id+'">'+pilotYardObject(item.id)+'</div>'+
    '<div class="pilot-yard-card-copy"><h3>'+e(item.title)+'</h3><p>'+e(item.detail)+'</p><p class="pilot-yard-effect">'+e(effect)+'</p></div>'+
    '<div class="pilot-yard-card-actions"><div>'+state+(!owned&&missing>0?'<p class="pilot-yard-shortage">Не хватает: '+pilotYardCoins(missing)+'</p>':'')+'</div>'+control+'</div></article>';
}

function pilotYardScreen() {
  const {purchases}=Base.pupil;
  const {coins}=score(Base.pupil);
  const added=improvements.find(item=>item.id===page.justBought&&purchases.includes(item.id));
  const previous=added?purchases.filter(id=>id!==added.id):[];
  return '<div class="pilot-yard-page">'+
    '<header class="pilot-yard-header"><div><h1 data-focus="heading" tabindex="-1">Улучшения двора</h1><p>Потрать монеты из миссий и посмотри, как изменится двор.</p></div>'+
    '<p class="pilot-yard-balance" aria-label="Баланс: '+pilotYardCoins(coins)+'">'+icon('coins',23)+'<strong>'+pilotYardCoins(coins)+'</strong></p></header>'+
    '<section class="pilot-yard-overview" aria-labelledby="pilot-yard-state">'+
    '<h2 id="pilot-yard-state"'+(added?' data-focus="upgrade-'+added.id+'" tabindex="-1"':'')+'>'+(added?e(added.title)+' теперь во дворе':'Твой двор')+'</h2>'+
    (purchases.length
      ? '<div class="pilot-yard-compare">'+pilotYardFigure('Было',previous)+pilotYardFigure('Стало',purchases)+'</div>'
      : '<div class="pilot-yard-empty-scene">'+pilotYardFigure('Двор сегодня',[])+'</div>')+
    (added?'<div class="pilot-yard-result"><p>'+e(added.detail)+'</p>'+action('view-upgrade','Показать во дворе','','map',added.id)+'</div>':
      '<p class="pilot-yard-intro">'+(purchases.length?'Найди установленные предметы на карте района.':'Здесь появятся скамейки, фонари и другие улучшения, которые ты выберешь.')+'</p><a class="btn pilot-yard-jump" href="#pilot-yard-catalog">Выбрать улучшение</a>')+
    '</section>'+
    '<section class="pilot-yard-catalog" aria-labelledby="pilot-yard-catalog"><h2 id="pilot-yard-catalog">Выбери улучшение</h2>'+
    '<div class="pilot-yard-grid">'+improvements.map(item=>pilotYardUpgrade(item,coins,purchases.includes(item.id),added?.id===item.id)).join('')+'</div>'+
    '</section></div>';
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
    marker('key',25)+'<div><h2 id="pilot-profile-rank">'+e(progress.rank)+'</h2><p>Уровень '+progress.level+' из '+Lesson.ranks.length+'</p></div>'+
    '<dl><div><dt>Пройдено в пилоте</dt><dd>'+pilotDone+' из '+Object.keys(pilotMissions).length+'</dd></div><div><dt>Опыт</dt><dd>'+progress.xp+' XP</dd></div><div><dt>Баланс</dt><dd>'+pilotYardCoins(progress.coins)+'</dd></div></dl>'+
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
    '<details class="pilot-profile-settings"><summary>Настройки прогресса</summary><p>'+
    (Base.storageOK?'Результаты сохраняются в этом браузере.':'Сохранение недоступно. Результаты остаются до закрытия страницы.')+
    '</p>'+action('reset-dialog','Сбросить прогресс','danger','redo')+'</details></div>';
}
