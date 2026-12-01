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
    '<div class="play-split play-house"><div class="cutaway play-cutaway">'+
    (symbol==='tree'?sceneImage('courtyard','Двор на общем участке дома'):Art.house())+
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
  const index=page.mission, row=Lesson.rewards[index], run=Base.state.runs[index];
  const pilot=Base.teacher?null:pilotMissions[index];
  const pilotOrder=[...new Set(pilotGroups.flatMap(group=>group.missions))];
  const position=pilotOrder.indexOf(index);
  const complete=doneCount(index)===COUNT[index]&&(index!==5||run.accepted);
  let progress=doneCount(index), total=COUNT[index];
  if(pilot&&index===5){
    total=2;
    progress=complete?2:run.amount.some(Boolean)?1:0;
  }
  if(pilot&&index===6){
    total=pilotTalkScenes.length;
    progress=pilotTalkStep(run);
  }
  const inProgress=progress>0||page.advance||(index===5&&run.amount.some(Boolean))||(index===6&&Number.isInteger(run.pilotAnswer));
  const next=pilot?pilotOrder[position+1]:index+1;
  const nextAction=pilot&&next===undefined?action('go','К миссиям','','arrow','lessons'):
    index===TOTAL-1?action('go',Base.teacher?'К плану урока':'Получить сертификат','','award',Base.teacher?'teacher':'certificate'):
    action(Base.teacher?'teacher-topic':'mission','Следующая миссия','','arrow',next);
  const title=pilot?.title??row[0], description=pilot?.summary??row[1];
  const progressName=pilot&&index===5?'План':pilot&&index===6?'Шаги':pilot&&index===0?'Объекты':pilot&&index===1?'Подключения':'Задания';
  const coins=complete&&!Base.teacher?score(Base.pupil).coins:0;
  const canImproveYard=coins>0&&yardTracks.some(track=>{
    const next=yardNextUpgrade(track,Base.pupil.purchases);
    return next&&coins>=next.cost;
  });
  const originalGame=[houseGame,networkGame,rolesGame,dispatchBoard,recyclingBoard,budgetBoard,neighborBoard,examGame][index];
  const game=(pilot&&({0:pilotHouseGame,1:pilotNetworkGame,3:pilotDispatchGame,4:pilotSortingGame,5:pilotBudgetGame,6:pilotTalkGame})[index])||originalGame;
  return (pilot?back('lessons','Миссии'):back(Base.teacher?'teacher':'theory',Base.teacher?'К теории для класса':'К теории'))+
    '<header class="mission-top'+(pilot?' pilot-mission-top':'')+'"><div>'+
    (pilot?'':'<div class="eyebrow">'+icon(row[2],16)+' Урок 1 · Тема '+(index+1)+' из '+TOTAL+'</div>')+
    '<h1 data-focus="heading" tabindex="-1">'+e(title)+'</h1><p>'+e(description)+'</p></div>'+
    '<div class="progress-box"><div><span>'+progressName+'</span><strong id="mission-progress-text">'+progress+' / '+total+'</strong></div>'+
    bar(progress,total,'Прогресс миссии')+'</div></header>'+
    (Base.teacher?'<div class="teacher-note"><b>Для класса.</b> '+e(Lesson.lessons[index][3])+
      ' <button type="button" class="text-btn" data-action="reveal" aria-pressed="'+page.reveal+'">'+(page.reveal?'Скрыть ответ':'Показать ответ')+'</button></div>':
      pilot?'<div class="pilot-mission-tools">'+(page.authoredOrigin?action('authored-return','К своему уроку','secondary','book'):action('theory-open','К уроку','secondary','book',index))+'</div>':studyStages(1))+
    game(run)+
    (complete?'<div class="completion celebrate"><div class="row">'+marker('award',20)+'<div><h3 data-focus="mission-result" tabindex="-1">'+
      e(Base.teacher?'Задание класса завершено':'Миссия выполнена')+'</h3><p>'+
      e(Base.teacher?row[3]:row[3]+' · '+row[4]+' XP · '+row[5]+' монет')+'</p></div></div>'+
      nextAction+(canImproveYard?action('go','Потратить монеты','secondary','coins','shop'):'')+'</div>':'')+
    '<div class="mission-nav">'+(Base.teacher?action('go','План урока','secondary','book','teacher'):action('go','В район','secondary','map','home'))+
    action('retry',complete?'Пройти заново':'Начать миссию заново','secondary','redo',index,!inProgress)+'</div>';
}
