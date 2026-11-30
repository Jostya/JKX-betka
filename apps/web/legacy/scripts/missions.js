"use strict";

const plainButton = (id,label,arg,pressed,symbol='') => '<button type="button" class="tab-btn" data-action="'+id+'" data-value="'+arg+'" aria-pressed="'+pressed+'">'+(symbol?icon(symbol,15):'')+e(label)+'</button>';
const houseFolders=[
  {label:'Личное',symbol:'key'},
  {label:'Общее',symbol:'users'}
];

function houseGame(run){
  const tabs='<div class="tabs play-tabs" role="group" aria-label="Тип дома">'+
    plainButton('house-type','Многоквартирный дом','multi',run.type==='multi','building')+
    plainButton('house-type','Частный дом','private',run.type==='private','home')+'</div>';
  if(run.type==='private'){
    return '<section class="surface activity play-board stack">'+tabs+
      '<div class="play-split"><div class="private-scene">'+Art.privateHouse()+'</div>'+
      '<div class="activity-side"><h2>Частный дом</h2><p>Рассмотри крышу, окна, вход и участок. За содержание своего дома отвечает собственник.</p>'+
      action('house-type','К многоквартирному дому','','arrow','multi')+'</div></div></section>';
  }

  const [name,kind,description,x,y,symbol]=Lesson.house[run.select];
  const recorded=run.done.includes(run.select);
  const next=Lesson.house.findIndex((_,i)=>!run.done.includes(i));
  const objects=Lesson.house.map(([label,,,,,glyph],i)=>
    plainButton('house-select',label,i,run.select===i,run.done.includes(i)?'check':glyph)).join('');
  const folders=houseFolders.map(({label,symbol},i)=>{
    const records=run.done.filter(id=>Lesson.house[id][1]===i);
    const isAnswer=i===kind&&(recorded||page.reveal);
    return '<div class="play-folder'+(isAnswer?' is-answer':'')+'">'+
      '<button type="button" class="play-control" data-action="house-answer" data-value="'+i+'"'+(recorded?' disabled':'')+'>'+
      icon(symbol,22)+'<span>'+e(label)+'</span>'+
      (isAnswer?icon('check',17)+'<span class="sr-only">Подходящая папка</span>':'')+'</button>'+
      (records.length?'<ul>'+records.map(id=>'<li>'+e(Lesson.house[id][0])+'</li>').join('')+'</ul>':'')+'</div>';
  }).join('');

  return '<section class="surface activity play-board stack">'+tabs+
    '<div class="play-split play-house"><div class="cutaway play-cutaway">'+Art.house()+
    '<span class="play-house-highlight'+(recorded?' is-recorded':'')+'" style="--x:'+x+'%;--y:'+y+'%" aria-hidden="true">'+
    icon(recorded?'check':symbol,18)+'</span></div>'+
    '<div class="activity-side"><div class="play-ticket">'+marker(symbol,21)+
    '<div><h2 data-focus="house-object" tabindex="-1">'+e(name)+'</h2>'+
    '<p>'+e(recorded?'Внесено в ведомость.':'В чью папку внести этот объект?')+'</p></div></div>'+
    feedback(page.reveal?houseFolders[kind].label+'. '+description:recorded?description:null)+
    '<div class="play-folders" role="group" aria-label="Папки ведомости">'+folders+'</div>'+
    (recorded&&next!==-1?action('house-next','Следующий объект','','arrow'):'')+'</div>'+
    '<div class="play-object-list" role="group" aria-label="Части дома">'+objects+'</div></div></section>';
}

const networkSources=['Водоканал','Электросеть','Газовая служба','Котельная','Станция очистки'];
function networkGame(run){
  const order=[3,0,4,1,2];
  const complete=run.done.length===networkSources.length;
  const selected=Number.isInteger(run.select)&&!run.done.includes(run.select)?run.select:null;
  return '<section class="surface activity play-board stack"><div class="play-split play-network">'+
    '<div class="stack"><div class="play-network-scene">'+Art.network(run.done,selected)+'</div>'+
    '<ul class="play-network-status" aria-label="Состояние сетей">'+Lesson.services.map(([name,,symbol],i)=>{
      const online=run.done.includes(i);
      return '<li class="'+(online?'is-online':'')+'">'+icon(online?'check':symbol,16)+e(name)+
        '<span class="sr-only"> '+(online?'Подключено':'Ожидает подключения')+'</span></li>';
    }).join('')+'</ul></div>'+
    '<div class="activity-side"><div class="play-ticket">'+marker('bolt',21)+'<div><h2>Пульт подключения</h2>'+
    '<p>'+e(complete?'Все пять сетей работают.':selected===null?'Выбери службу, затем сеть дома.':networkSources[selected]+' → выбери сеть дома.')+'</p></div></div>'+
    feedback(page.reveal?networkSources.map((name,i)=>name+' → '+Lesson.services[i][0].toLowerCase()).join(' · '):
      complete?'На схеме горят окна, идёт вода и работает отопление.':null)+
    '<div class="play-ports"><div class="net-list" role="group" aria-label="Городские службы"><h3>Служба</h3>'+
    networkSources.map((name,i)=>{
      const online=run.done.includes(i);
      return '<button type="button" class="play-control network-port" style="--wire:'+Lesson.services[i][1]+
        '" data-action="network-source" data-value="'+i+'" aria-pressed="'+(selected===i)+'"'+
        (online?' disabled':' draggable="true"')+'>'+icon(Lesson.services[i][2],17)+'<span>'+e(name)+'</span>'+
        (online?icon('check',15)+'<span class="sr-only">Подключено</span>':'')+'</button>';
    }).join('')+'</div><div class="net-list" role="group" aria-label="Сети дома"><h3 data-focus="network-target" tabindex="-1">Сеть дома</h3>'+
    order.map(i=>{
      const online=run.done.includes(i);
      return '<button type="button" class="play-control network-port" style="--wire:'+(online?Lesson.services[i][1]:'#aabdb4')+
        '" data-action="network-link" data-value="'+i+'"'+(online?' disabled':'')+'><span>'+e(Lesson.services[i][0])+'</span>'+
        (online?icon('check',15)+'<span class="sr-only">Подключено</span>':'')+'</button>';
    }).join('')+'</div></div></div></div></section>';
}

const roleOrder=[3,0,6,4,1,7,2,5];
const roleJobs=['Выбрать способ управления домом','Организовать текущий ремонт','Управлять домом через ТСЖ',
  'Обеспечить дом ресурсами','Вывезти отходы по графику','Заказать капитальный ремонт',
  'Передать предложения жителей в УК','Проверить соблюдение требований'];
function rolesGame(run){
  const match=roleOrder[run.step];
  const complete=match===undefined;
  const assigned=run.done.map(id=>'<li>'+icon('check',16)+'<div><strong>'+e(roleJobs[id])+'</strong>'+
    '<span>'+e(Lesson.roles[id][0])+'</span></div></li>').join('');
  return '<section class="surface activity play-board play-split play-roles"><div class="stack">'+
    (complete?'<div class="play-ticket">'+marker('check',21)+'<h2>Все поручения на своих местах</h2></div>':
      '<div class="play-ticket play-duty">'+marker('book',21)+'<div><span>Поручение '+(run.step+1)+' из '+roleOrder.length+'</span>'+
      '<h2>'+e(roleJobs[match])+'</h2><p>'+e(Lesson.roles[match][3])+'</p></div></div>')+feedback(!complete&&page.reveal?'Поручение получает '+Lesson.roles[match][0]+'.':null)+
    (complete?'':'<div class="play-role-list" role="group" aria-label="Кому поручить работу">'+
      Lesson.roles.map(([name,symbol],i)=>{
        const done=run.done.includes(i);
        return '<button type="button" class="play-control" data-action="role-match" data-value="'+i+'"'+(done?' disabled':'')+'>'+
          icon(done?'check':symbol,19)+'<span>'+e(name)+'</span>'+
          (done?'<span class="sr-only">Уже есть поручение</span>':'')+'</button>';
      }).join('')+'</div>')+'</div>'+
    '<aside class="play-assigned" aria-label="Доска назначений"><h3>На работе <span>'+run.done.length+' / '+roleOrder.length+'</span></h3>'+
    (assigned?'<ol>'+assigned+'</ol>':'<p>Здесь появятся поручения, которые команда приняла.</p>')+'</aside></section>';
}
function incidentGame(run){
  const caseData=Lesson.incidents[run.step];
  if(!caseData)return '<div class="surface activity stack"><h2>Смена завершена</h2>'+metrics([[run.step,'Заявок направлено'],[run.returned??0,'Возвращено на уточнение']])+feedback('Жители получили помощь, а службы знают, где нужны работы.')+'</div>';
  const [title,body,symbol,correct,why]=caseData;
  const ids=[1,3,5,0,2,4];
  return '<div class="surface activity split"><div class="stack"><div class="case-file">'+marker(symbol)+'<span class="case-meta">Заявка '+(run.step+1)+' из '+Lesson.incidents.length+'</span><h2>'+e(title)+'</h2><p>'+e(body)+'</p></div>'+stepDots(Lesson.incidents.length,run.step)+'<p class="fine">Принято: '+run.step+' · Возвращено: '+(run.returned??0)+'</p></div>'+
    '<div class="activity-side"><h2>Кому передать заявку?</h2>'+choices('case-answer',ids.map(i=>Lesson.responders[i]),{ids,correct:ids.indexOf(correct),show:page.reveal||page.advance,disabled:page.advance})+feedback(page.reveal?why:null)+(page.advance?action('advance','Следующая заявка','','arrow'):'')+'</div></div>';
}
function sortGame(run){
  const item=Lesson.waste[run.step];
  const binArt='<svg viewBox="0 0 40 42" aria-hidden="true"><path d="M8 13h24l-3 22a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3Z" fill="currentColor"/><path d="M6 11h28M15 8V5h10v3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M16 18l1 13m7-13-1 13" stroke="white" stroke-opacity=".65" stroke-width="2" stroke-linecap="round"/></svg>';
  return '<div class="surface activity stack">'+
    (item?'<div class="sort-stage waste-item" draggable="'+!page.advance+'" aria-label="'+e(item[0])+'">'+(page.advance?marker('check',30):Art.item(item[3]))+'<h3>'+e(item[0])+'</h3></div><div class="bins" aria-label="Контейнеры">'+
    Lesson.bins.map(([name,c],i)=>'<button type="button" class="bin" style="--bin:'+c+'" data-action="sort" data-value="'+i+'" aria-label="'+e('Контейнер: '+name)+'"'+(page.advance?' disabled':'')+'>'+binArt+e(name)+((page.reveal||page.advance)&&i===item[1]?icon('check',13):'')+'</button>').join('')+'</div>':'<div class="sort-stage">'+marker('leaf',22)+'<h3>Двор стал чище</h3></div>')+
    '<div class="sort-score"><div class="network-label">'+icon('leaf',17)+' Чистота двора: '+Math.floor(run.step/Lesson.waste.length*100)+'%</div><div class="network-label">'+icon('bolt',17)+(item?' Серия: '+(run.streak??0):' Лучшая серия: '+(run.bestStreak??0))+'</div></div>'+bar(run.step,Lesson.waste.length,'Экологическое состояние двора')+
    feedback(!item?'Все предметы разложены.':page.reveal?item[2]:'Перетащи предмет или выбери контейнер.')+(page.advance?action('advance','Следующий предмет','','arrow'):'')+'</div>';
}
function budgetGame(run){
  const estimate=evaluateBudget(run.amount);
  return '<div class="surface activity split"><div class="stack"><h2>Бюджет: '+BUDGET_LIMIT+' ед.</h2><p>Выдели средства на все четыре направления. Добейся безопасности от '+BUDGET_GOALS.safety+'% и комфорта от '+BUDGET_GOALS.comfort+'%, уложившись в бюджет.</p><div>'+
    Lesson.projects.map(([label,max,desc,symbol],i)=>'<div class="allocation"><label for="money-'+i+'">'+icon(symbol,15)+' '+e(label)+'</label><output for="money-'+i+'" id="amount-'+i+'">'+run.amount[i]+'</output><input type="range" id="money-'+i+'" data-budget="'+i+'" min="0" max="'+(max+100)+'" step="50" value="'+run.amount[i]+'"'+(run.accepted?' disabled':'')+' aria-describedby="budget-help-'+i+'"><span class="sr-only" id="budget-help-'+i+'">'+e(desc)+'</span></div>').join('')+'</div>'+
    '<div class="surplus'+(estimate.left<0?' bad':'')+'" id="budget-sum"><span>Остаток</span><strong id="budget-left">'+estimate.left+' ед.</strong></div>'+
    (run.accepted?'':action('budget-commit','Утвердить бюджет','','check'))+
    feedback(page.reveal?'Один подходящий план: 300 на ремонт, 150 на двор, 200 на свет и 250 на содержание.':run.accepted?'Бюджет принят.':null)+
    '</div><div class="activity-side"><div class="activity-note stack"><h3>Прогноз для дома</h3><div>Безопасность: <b id="budget-safe">'+estimate.safe+'%</b></div>'+bar(estimate.safe,100,'Прогноз безопасности')+'<div>Удовлетворённость: <b id="budget-comfort">'+estimate.comfort+'%</b></div>'+bar(estimate.comfort,100,'Прогноз удовлетворённости')+'</div>'+
    '<div class="receipt"><h3>Учебная квитанция</h3><dl><dt>Вода</dt><dd>105 ед.</dd><dt>Электричество</dt><dd>120 ед.</dd><dt>Содержание дома</dt><dd>180 ед.</dd><dt>Взнос на капремонт</dt><dd>95 ед.</dd><dt><b>Итого</b></dt><dd><b>500 ед.</b></dd></dl><p class="fine">Условный пример для чтения квитанции.</p></div>'+
    '</div></div>';
}
function dialogueGame(run){
  const talk=Lesson.talks[run.step];
  if(!talk)return '<div class="surface activity stack"><h2>Двор, в котором умеют договариваться</h2>'+feedback('Ты помог соседям договориться, сохранить общие вещи и выбрать дела для двора.')+'</div>';
  const [name,prompt,answers,correct,why]=talk;
  return '<div class="surface activity split"><div class="stack"><div class="dialogue-person'+(page.feedback?' mood-'+page.feedback.tone:'')+'">'+Art.person(name)+'<div class="speech"><h3>'+e(name)+'</h3><p>'+e(prompt)+'</p></div></div>'+stepDots(Lesson.talks.length,run.step)+'</div>'+
    '<div class="activity-side"><h2>Что ты предложишь?</h2>'+choices('talk-answer',answers,{correct,show:page.reveal||page.advance,disabled:page.advance})+feedback(page.reveal?why:null)+(page.advance?action('advance','Продолжить разговор','','arrow'):'')+'</div></div>';
}
function examGame(run){
  const position=run.answers.length, row=Lesson.quiz[position];
  if(row){
    const [question,options,correct,why]=row;
    return '<div class="surface activity quiz-card stack"><div class="eyebrow">'+(position<10?'Практика из урока':'Дополнительная ситуация')+' · '+(position+1)+' из '+Lesson.quiz.length+'</div><h2>'+e(question)+'</h2>'+
      choices('quiz-answer',options,{correct,show:page.reveal})+feedback(page.reveal?'Ответ: '+options[correct]+' '+why:null)+
      (Base.teacher?action('quiz-skip','Следующий вопрос','secondary','arrow'):'')+'</div>';
  }
  const correct=run.answers.filter((choice,i)=>choice===Lesson.quiz[i][2]).length;
  const percentage=Math.round(correct/Lesson.quiz.length*100);
  const s=score();
  return '<div class="surface activity stack"><h2>Результат экзамена</h2>'+
    metrics([[correct+'/'+Lesson.quiz.length,'Правильно'],[percentage+'%','Результат'],[Base.teacher?Lesson.quiz.length:'180 XP',Base.teacher?'Вопросов':'Награда за экзамен']])+
    '<p>'+(Base.teacher?'':'<b>Твоё звание — '+e(s.rank)+'.</b> ')+e(correct===Lesson.quiz.length?'Все ответы верны.':'Разберите вопросы, где можно улучшить результат.')+'</p>'+
    '<div class="stack">'+Lesson.quiz.map(([question,options,answer,why],i)=>{
      const selected=run.answers[i], yes=selected===answer;
      return '<article class="review-card'+(yes?'':' bad')+'"><b>'+e((i+1)+'. '+question)+'</b>'+
        (yes?'':'<p>Твой ответ: '+e(options[selected]??'пропущен')+'</p>')+
        '<p><strong>'+e(yes?'Верно: ':'Правильный ответ: ')+'</strong>'+e(options[answer])+'</p><p class="fine">'+e(why)+'</p></article>';
    }).join('')+'</div></div>';
}
function missionScreen(){
  const i=page.mission, row=Lesson.rewards[i], run=Base.state.runs[i], n=doneCount(i), max=COUNT[i];
  const complete=n===max&&(i!==5||run.accepted);
  return back(Base.teacher?'teacher':'theory',Base.teacher?'К теории для класса':'К теории')+
    '<header class="mission-top"><div><div class="eyebrow">'+icon(row[2],16)+' Урок 1 · Тема '+(i+1)+' из '+TOTAL+'</div><h1 data-focus="heading" tabindex="-1">'+e(row[0])+'</h1><p>'+e(row[1])+'</p></div><div class="progress-box"><div><span>Задания</span><strong id="mission-progress-text">'+n+' / '+max+'</strong></div>'+bar(n,max,'Прогресс миссии')+'</div></header>'+
    (Base.teacher?'<div class="teacher-note"><b>Для класса.</b> '+e(Lesson.lessons[i][3])+' <button type="button" class="text-btn" data-action="reveal" aria-pressed="'+page.reveal+'">'+(page.reveal?'Скрыть ответ':'Показать ответ')+'</button></div>':studyStages(1))+
    [houseGame,networkGame,rolesGame,incidentGame,sortGame,budgetGame,dialogueGame,examGame][i](run)+
    (complete?'<div class="completion celebrate"><div class="row">'+marker('award',20)+'<div><h3 data-focus="mission-result" tabindex="-1">'+e(Base.teacher?'Задание класса завершено':'Миссия выполнена')+'</h3><p>'+e(Base.teacher?row[3]:row[3]+' · '+row[4]+' XP · '+row[5]+' монет')+'</p></div></div>'+
      (i===TOTAL-1?action('go',Base.teacher?'К плану урока':'Получить сертификат','','award',Base.teacher?'teacher':'certificate'):action(Base.teacher?'teacher-topic':'mission','Следующая миссия','','arrow',i+1))+
      (!Base.teacher&&score().coins>=15?action('go','Потратить монеты','secondary','coins','shop'):'')+'</div>':'')+
    '<div class="mission-nav">'+(Base.teacher?action('go','План урока','secondary','book','teacher'):action('go','В район','secondary','map','home'))+
      action('retry',complete?'Пройти заново':'Начать миссию заново','secondary','redo',i,n===0&&!page.advance)+'</div>';
}
