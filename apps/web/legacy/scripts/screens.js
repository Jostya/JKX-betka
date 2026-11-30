"use strict";

function brand(){
  return '<button type="button" class="brand" data-action="go" data-value="home"><span class="brandmark">'+icon('building',24)+'</span><strong>Школа ЖКХ</strong></button>';
}
function sidebar(){
  const n=Base.pupil.completed.length;
  return '<aside class="sidebar'+(page.menu?' open':'')+'" id="sidebar">'+brand()+'<nav class="nav" aria-label="Разделы">'+navItems.filter(([id])=>id!=='shop'||!Base.teacher).map(([id,symbol,label])=>{
    const active=page.screen===id||(id==='home'&&page.screen==='map')||(id==='lessons'&&['theory','mission'].includes(page.screen));
    return '<button type="button" data-action="go" data-value="'+id+'" class="'+(active?'active':'')+'"'+(active?' aria-current="page"':'')+'>'+icon(symbol,18)+e(label)+'</button>';
  }).join('')+'</nav><div class="sidebar-foot"><div class="mini-progress"><div><span>Прогресс урока</span><span>'+n+'/'+TOTAL+'</span></div>'+bar(n,TOTAL,'Прогресс урока')+'</div><button type="button" class="side-mode" data-action="mode">'+icon('teacher',18)+(Base.teacher?'Режим ученика':'Режим преподавателя')+'</button></div></aside>';
}
function topbar(){
  const info=score(Base.pupil);
  const text=({home:'Мой район',map:'Карта района',theory:'Теория',mission:'Игровая практика',lessons:'Уроки',shop:'Улучшения района',gloss:'Словарь',awards:'Достижения',profile:'Мой профиль',stats:'Статистика',teacher:'Преподаватель',certificate:'Сертификат'})[page.screen];
  return '<header class="topbar"><div class="row"><button class="icon-btn menu-toggle" type="button" data-action="menu" aria-label="Меню" aria-controls="sidebar" aria-expanded="'+page.menu+'">'+icon('menu',19)+'</button><div class="crumb">'+icon('home',16)+'<span>Школа ЖКХ</span>'+icon('chevron',12)+'<b>'+e(text)+'</b></div></div><div class="top-actions">'+
    (Base.teacher?'<span class="chip teacher-label">'+icon('teacher',15)+'Класс</span><button type="button" class="icon-btn" data-action="go" data-value="teacher" aria-label="План урока" title="План урока">'+icon('book',17)+'</button><button type="button" class="icon-btn" data-action="project" aria-label="'+(page.project?'Выйти из полноэкранного режима':'Полноэкранный режим')+'" title="Полноэкранный режим">'+icon('expand',17)+'</button>':'<span class="chip xp" aria-label="Опыт '+info.xp+'">'+icon('bolt',15)+info.xp+' XP</span><button type="button" class="chip cash" data-action="go" data-value="shop" aria-label="Улучшения района. Монеты: '+info.coins+'" title="Потратить монеты">'+icon('coins',15)+info.coins+'</button>')+
    '<button class="user-icon" type="button" data-action="'+(Base.teacher?'mode':'go')+'" data-value="profile" aria-label="'+(Base.teacher?'Режим ученика':'Мой профиль')+'" title="'+(Base.teacher?'Режим ученика':'Мой профиль')+'">'+icon(Base.teacher?'home':'profile',17)+'</button></div></header>';
}
function mapView(wide=false){
  const done=new Set(Base.state.completed);
  const upgrades=improvements.filter(item=>Base.state.purchases.includes(item.id));
  return '<div class="surface map-frame'+(wide?' map-wide':'')+'"><div class="map-toolbar"><div class="map-caption">'+icon('pin',15)+' Район Солнечный</div>'+
    (done.has(1)?'<span class="map-connection">'+icon('check',15)+' Дом подключён</span>':'')+
    (wide?'':'<button type="button" class="map-full" data-action="go" data-value="map" title="Открыть большую карту" aria-label="Открыть большую карту">'+icon('expand',17)+'</button>')+
    '</div><div class="map-canvas">'+Art.district()+
    Lesson.places.map(([name,,,mission,symbol,x,y],i)=>{
      const ready=done.has(i===0?1:mission);
      return '<button type="button" class="city-pin'+(i===0?' home-pin':'')+(ready?' map-pin-ready':'')+'" style="--x:'+x+'%;--y:'+y+'%" data-action="place" data-value="'+i+'" aria-label="'+e(name)+'" title="'+e(name)+'"'+(i===0?' data-focus="first-pin"':'')+'>'+icon(symbol,i===0?21:17)+'</button>';
    }).join('')+upgrades.map(({id,title,icon:symbol,spot:[x,y]})=>
      '<span class="map-upgrade" data-upgrade="'+id+'" style="--x:'+x+'%;--y:'+y+'%" role="img" aria-label="'+e(title+' добавлено')+'" title="'+e(title)+'">'+icon(symbol,15)+'</span>'
    ).join('')+'</div></div>';
}
function statsGrid(stats){
  return '<div class="stats-grid">'+STAT_LABELS.map(([label,symbol],i)=>'<div class="surface stat"><div class="stat-top"><span>'+icon(symbol,16)+'</span><b>'+label+'</b><strong>'+stats[i]+'%</strong></div>'+bar(stats[i],100,label)+'</div>').join('')+'</div>';
}
function home(){
  const next=upcoming(), row=Lesson.rewards[next], data=Base.state;
  const call=next<0?action('go','Забрать сертификат','','award','certificate'):action('mission',data.current===next?'Продолжить тему':'Начать тему','','arrow',next);
  return '<header class="welcome"><div><div class="eyebrow">'+icon('book',14)+' Урок 1 · Основы ЖКХ</div><h1 data-focus="heading" tabindex="-1">Мой район</h1><p>Управляй домом и узнавай, как устроено ЖКХ.</p></div>'+action('go','Все уроки','secondary','arrow','lessons')+'</header>'+
    '<div class="dash-grid">'+mapView()+'<aside class="next-card"><div><div class="eyebrow">'+(next<0?'Урок завершён':'Тема '+(next+1)+' из '+TOTAL)+'</div><h2>'+e(next<0?'Район в надёжных руках':row[0])+'</h2><p>'+e(next<0?'Все восемь миссий пройдены.':studyNotes[next].goal)+'</p>'+
    (next<0?'':'<div class="home-stages">'+studyStages(0)+'</div>')+'</div><div>'+(row?'<div class="reward-line">'+icon('bolt',14)+' +'+row[4]+' XP · '+row[5]+' монет</div>':'')+call+'</div></aside></div>'+
    '<section aria-label="Состояние района"><div class="section-head"><h2>Состояние района</h2><button class="text-btn" type="button" data-action="go" data-value="stats">Статистика '+icon('arrow',14)+'</button></div>'+statsGrid(score().stats)+'</section>'+
    '<section aria-label="Маршрут урока"><div class="section-head"><h2>Маршрут урока</h2><span class="fine">'+data.completed.length+' из '+TOTAL+' пройдено</span></div><div class="chapter-strip">'+Lesson.rewards.map((r,i)=>'<button type="button" class="chapter-mini" data-action="mission" data-value="'+i+'"'+(isOpen(i)?'':' disabled')+'>'+marker(r[2],16)+'<span>'+e(r[0])+'</span>'+icon(data.completed.includes(i)?'check':isOpen(i)?'chevron':'lock',14)+'</button>').join('')+'</div></section>';
}
function mapScreen(){
  return back('home','Мой район')+pageHead('Карта района','Выбери здание или городскую службу, чтобы узнать её роль.')+mapView(true)+'<div class="section-head"><h2>Объекты района</h2></div><div class="chapter-strip">'+Lesson.places.map(([name,,,,symbol],i)=>'<button class="chapter-mini" type="button" data-action="place" data-value="'+i+'">'+marker(symbol,16)+'<span>'+e(name)+'</span>'+icon('chevron',14)+'</button>').join('')+'</div>';
}
function lessonsScreen(){
  const n=Base.state.completed.length,next=upcoming();
  return pageHead('Уроки','Разбери пример в теории, затем примени его в игре.')+
    '<div class="lesson-banner pad"><div><div class="eyebrow">Урок 1</div><h2>'+Lesson.title+'</h2><p>'+n+' из '+TOTAL+' тем пройдено</p>'+bar(n,TOTAL,'Прогресс урока')+'</div>'+
    (next<0?action('go','Сертификат','','award','certificate'):action('mission',n||Base.state.began?'Продолжить урок':'Начать урок','','arrow',next))+'</div><div class="lesson-list">'+
    Lesson.rewards.map((r,i)=>'<button type="button" class="mission-card" data-action="mission" data-value="'+i+'"'+(isOpen(i)?'':' disabled')+'>'+marker(r[2])+'<span><span class="chapter-num">Тема '+(i+1)+'</span><b>'+e(r[0])+'</b><small>'+e(studyNotes[i].title)+'</small></span>'+icon(Base.state.completed.includes(i)?'check':isOpen(i)?'chevron':'lock',20)+'</button>').join('')+'</div>';
}
function glossaryScreen(){
  return pageHead('Словарь ЖКХ','Ищи по названию, аббревиатуре или определению.')+
    '<label class="surface glossary-search pad">'+icon('search',19)+'<span class="sr-only">Поиск в словаре</span><input type="search" id="glossary-filter" placeholder="Например, ТКО"></label><div class="glossary-list" id="glossary-results">'+glossaryResults('')+'</div>';
}
function glossaryResults(query){
  const search=query.toLocaleLowerCase('ru').trim().replaceAll('ё','е');
  const results=gloss.filter(row=>row.join(' ').toLocaleLowerCase('ru').replaceAll('ё','е').includes(search));
  return results.length?results.map(([name,desc])=>'<article class="surface pad"><h3>'+e(name)+'</h3><p>'+e(desc)+'</p></article>').join(''):'<p class="fine" role="status">По этому запросу ничего не найдено.</p>';
}
function shopScreen(){
  const data=Base.pupil, {coins}=score(data);
  return back('home','Мой район')+pageHead('Улучшения района','За монеты из миссий можно обустроить двор. На карте появятся отметки купленных улучшений.')+
    '<div class="shop-balance">'+marker('coins')+'<div><b>'+coins+' монет</b><p>Твой баланс</p></div></div>'+
    '<div class="shop-grid">'+improvements.map(item=>{
      const owned=data.purchases.includes(item.id), shortage=item.cost-coins;
      const effect=item.gains.map((gain,i)=>gain?STAT_LABELS[i][0]+' +'+gain:'').filter(Boolean).join(' · ');
      return '<article class="surface upgrade-card">'+marker(item.icon,20)+'<div class="upgrade-copy">'+
        '<h3 data-focus="upgrade-'+item.id+'" tabindex="-1">'+e(item.title)+'</h3><p>'+e(item.detail)+'</p><small>'+e(effect)+'</small></div>'+
        '<div class="upgrade-action">'+(owned?'<span class="upgrade-owned">'+icon('check',16)+' Уже во дворе</span>':
        '<p><b>'+item.cost+' монет</b>'+(shortage>0?'<small>Не хватает '+shortage+'</small>':'')+'</p>'+
        action('buy','Купить','','coins',item.id,shortage>0))+'</div></article>';
    }).join('')+'</div>';
}
function awardsScreen(){
  const count=Base.pupil.completed.length;
  return pageHead('Достижения','Получено '+count+' из '+TOTAL+' наград урока.')+'<div class="awards-grid">'+Lesson.rewards.map((row,i)=>{
    const yes=Base.pupil.completed.includes(i);
    return '<article class="surface award-card'+(yes?'':' locked')+'">'+marker(yes?row[2]:'lock')+'<h3>'+e(row[3])+'</h3><p>'+e(yes?'Получено · +'+row[4]+' XP':'Пройди миссию «'+row[0]+'».')+'</p></article>';
  }).join('')+'</div>';
}
function metrics(rows){
  return '<div class="metric-grid">'+rows.map(([value,label])=>'<div class="metric"><b>'+e(value)+'</b><span>'+e(label)+'</span></div>').join('')+'</div>';
}
function profileScreen(){
  const data=Base.pupil, s=score(data);
  const max=Lesson.thresholds[s.level]??Lesson.thresholds.at(-1);
  return pageHead('Мой профиль','Твои результаты в районе Солнечном.')+
    '<div class="split"><section class="surface pad stack"><div class="key-display">'+icon('key',78)+'</div><h2>'+e(s.rank)+'</h2><p class="fine">Уровень '+s.level+' из '+Lesson.ranks.length+(s.level===Lesson.ranks.length?' · максимальный уровень':' · следующий на '+max+' XP')+'</p>'+bar(s.xp,max,'Опыт до следующего уровня')+
    metrics([[s.xp,'XP'],[s.coins,'Монеты'],[data.completed.length+'/'+TOTAL,'Миссии']])+'<div class="row">'+action('go','Статистика','secondary','chart','stats')+action('go','Награды','secondary','award','awards')+'</div></section>'+
    '<section class="surface pad stack"><h2>Прогресс</h2><p class="fine">'+(Base.storageOK?'Прогресс ученика хранится в этом браузере.':'Браузер ограничил сохранение. Прогресс текущего сеанса остаётся доступным, пока страница открыта.')+'</p>'+
    (data.date?action('go','Сертификат','','award','certificate'):'<p class="fine">Сертификат откроется после прохождения всех миссий.</p>')+
    action('reset-dialog','Сбросить прогресс','danger','redo')+'</section></div>';
}
function statsScreen(){
  const data=Base.pupil,s=score(data);
  return back('profile','Мой профиль')+pageHead('Статистика обучения','Результаты ученика и состояние его района.')+
    statsGrid(s.stats)+'<div class="surface pad" style="margin-top:14px"><h2>Итоги урока</h2>'+
    metrics([[data.completed.length+'/'+TOTAL,'Миссии'],[s.xp,'Опыт'],[data.best===null?'—':data.best+'/'+Lesson.quiz.length,'Лучший экзамен']])+
    bar(data.completed.length,TOTAL,'Выполнено миссий')+'</div><div class="section-head"><h2>По миссиям</h2></div><div class="lesson-list">'+
    Lesson.rewards.map((r,i)=>'<div class="mission-card">'+marker(r[2])+'<span><b>'+e(r[0])+'</b><small>'+e(data.completed.includes(i)?'Пройдено':data.current===i?'В процессе':'Предстоит пройти')+'</small></span>'+icon(data.completed.includes(i)?'check':'book',17)+'</div>').join('')+'</div>';
}
function certificateScreen(){
  const data=Base.pupil;
  if(!data.date||data.completed.length!==TOTAL)return back('lessons','К уроку')+pageHead('Сертификат откроется после урока','Пройди все восемь миссий и итоговый экзамен.');
  return back('profile','Мой профиль')+pageHead('Сертификат','Готов к печати или сохранению в PDF через меню печати.')+
    '<article class="cert">'+marker('award',34)+'<div class="eyebrow">Школа ЖКХ</div><h2>Сертификат прохождения</h2><p>Урок 1 «Основы ЖКХ»</p><h3>'+e(score(data).rank)+'</h3><p>'+e(TOTAL+' миссий пройдено · '+data.best+'/'+Lesson.quiz.length+' за экзамен · '+sequenceDay())+'</p></article>'+
    '<div class="cert-actions row">'+action('print','Печать / PDF','','print')+action('go','На карту','secondary','map','home')+'</div>';
}
function teacherScreen(){
  const i=page.slide, row=Lesson.lessons[i], note=studyNotes[i];
  return pageHead('Режим преподавателя','Выберите тему, обсудите её с классом и откройте коллективную миссию.')+
    '<div class="teacher-layout"><nav aria-label="Темы урока">'+Lesson.lessons.map(([topic],j)=>'<button type="button" data-action="slide" data-value="'+j+'" aria-pressed="'+(j===i)+'" class="tab-btn">'+(j+1)+'. '+e(topic)+'</button>').join('')+'</nav>'+
    '<div class="stack"><article class="teacher-slide"><div class="eyebrow">Урок 1 · Тема '+(i+1)+' из '+TOTAL+'</div><h2>'+e(note.title)+'</h2><p>'+e(note.summary)+'</p>'+theoryIdeas(note)+workedExample(note)+'</article>'+
    '<div class="surface pad stack"><h3>Вопрос классу</h3><p>'+e(row[3])+'</p><div class="row">'+action('mission','Перейти к игре','','arrow',i)+action('project',page.project?'Выйти из полноэкранного режима':'На весь экран','secondary','expand')+'</div></div>'+
    '<div class="mission-nav">'+action('slide','Назад','secondary','',i-1,i===0)+action('slide','Дальше','secondary','arrow',i+1,i===TOTAL-1)+'</div></div></div>';
}
