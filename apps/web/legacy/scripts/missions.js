"use strict";

const plainButton = (id,label,arg,pressed,symbol='') => '<button type="button" class="tab-btn" data-action="'+id+'" data-value="'+arg+'" aria-pressed="'+pressed+'">'+(symbol?icon(symbol,15):'')+e(label)+'</button>';
function houseGame(run){
  const [name,kind,desc]=Lesson.house[run.select];
  const already=run.done.includes(run.select);
  const pins=Lesson.house.map(([label,,,x,y,symbol],i)=>{
    return '<button type="button" class="city-pin'+(run.done.includes(i)?' is-done':'')+'" style="--x:'+x+'%;--y:'+y+'%" data-action="house-select" data-value="'+i+'" aria-pressed="'+(i===run.select)+'" aria-label="'+e(label)+'" title="'+e(label)+'">'+icon(run.done.includes(i)?'check':symbol,15)+'</button>';
  }).join('');
  return '<div class="surface activity stack"><div class="tabs" aria-label="Тип дома">'+plainButton('house-type','Многоквартирный дом','multi',run.type==='multi','building')+plainButton('house-type','Частный дом','private',run.type==='private','home')+'</div>'+
    (run.type==='private'?'<div class="split"><div class="private-scene">'+Art.privateHouse()+'</div><div class="activity-side"><h2>Свой дом</h2><p>Рассмотри крышу, окна, вход и участок, а затем вернись к заданию.</p>'+action('house-type','К многоквартирному дому','','arrow','multi')+'</div></div>':
    '<div class="split"><div class="stack"><div class="cutaway">'+Art.house()+pins+'</div><div class="house-index" aria-label="Части дома">'+Lesson.house.map(([label],i)=>plainButton('house-select',label,i,run.select===i,run.done.includes(i)?'check':'')).join('')+'</div></div>'+
    '<div class="activity-side"><h2>'+e(name)+'</h2><p class="fine">Кому принадлежит эта часть дома?</p>'+
    choices('house-answer',['Собственнику квартиры','Всем собственникам'],{icons:['key','users'],chosen:already?kind:null,correct:kind,show:already||page.reveal,disabled:already})+
    feedback(page.reveal?'Ответ для класса: '+(kind?'общее имущество. ':'личное имущество. ')+desc:already?desc:null)+'</div></div>')+'</div>';
}
function networkGame(run){
  const order=[3,0,4,1,2];
  const sources=['Водоканал','Электросеть','Газовая служба','Котельная','Станция очистки'];
  const completed=run.done.length===5;
  return '<div class="surface activity stack"><div class="network-label">'+icon('bolt',18)+' Выбери службу и сеть двумя нажатиями или перетащи службу на нужную сеть.</div>'+
    Art.network(run.done,run.select)+'<div class="split"><div class="net-list"><h3>Городские службы</h3>'+
    sources.map((name,i)=>'<button type="button" class="role-btn network-port" style="--wire:'+Lesson.services[i][1]+'" data-action="network-source" data-value="'+i+'" aria-pressed="'+(run.select===i)+'"'+(run.done.includes(i)?' disabled':' draggable="true"')+'><span>'+icon(Lesson.services[i][2],16)+e(name)+'</span>'+(run.done.includes(i)?icon('check',16):'')+'</button>').join('')+
    '</div><div class="net-list"><h3>Сети дома</h3>'+order.map(i=>'<button type="button" class="role-btn network-port" style="--wire:'+(run.done.includes(i)?Lesson.services[i][1]:'#afc0b6')+'" data-action="network-link" data-value="'+i+'"'+(run.done.includes(i)?' disabled':'')+'><span>'+e(Lesson.services[i][0])+'</span>'+(run.done.includes(i)?icon('check',16):'')+'</button>').join('')+'</div></div>'+
    feedback(page.reveal?sources.map((name,i)=>name+' — '+Lesson.services[i][0].toLowerCase()).join(' · '):completed?'Все сети подключены. В доме есть свет, вода и отопление.':null)+'</div>';
}
const roleOrder=[3,0,6,4,1,7,2,5];
function rolesGame(run){
  const role=Lesson.roles[run.select], match=roleOrder[run.step];
  return '<div class="surface activity split"><div class="stack"><h2>Команда района</h2><div class="roles-list">'+Lesson.roles.map(([name,symbol],i)=>'<button type="button" class="role-btn'+(run.done.includes(i)?' done':'')+'" data-action="role-select" data-value="'+i+'" aria-pressed="'+(run.select===i)+'">'+icon(run.done.includes(i)?'check':symbol,17)+e(name)+'</button>').join('')+'</div></div>'+
    '<div class="activity-side"><h2>Распредели обязанности</h2>'+stepDots(Lesson.roles.length,run.step)+
    (match===undefined?feedback('Все обязанности распределены.'):
    '<div class="case-file"><span class="case-meta">Обязанность '+(run.step+1)+' из '+Lesson.roles.length+'</span><p>'+e(Lesson.roles[match][3])+'</p></div>'+
    action('role-match','Назначить: '+role[0],'','check')+
    feedback(page.reveal?'Ответ для класса: '+Lesson.roles[match][0]+'.':null))+'</div></div>';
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
    (complete?'<div class="completion celebrate"><div class="row">'+marker('award',20)+'<div><h3>'+e(Base.teacher?'Задание класса завершено':'Миссия выполнена')+'</h3><p>'+e(Base.teacher?row[3]:row[3]+' · '+row[4]+' XP · '+row[5]+' монет')+'</p></div></div>'+
      (i===TOTAL-1?action('go',Base.teacher?'К плану урока':'Получить сертификат','','award',Base.teacher?'teacher':'certificate'):action(Base.teacher?'teacher-topic':'mission','Следующая тема','','arrow',i+1))+'</div>':'')+
    '<div class="mission-nav">'+(Base.teacher?action('go','План урока','secondary','book','teacher'):action('go','На карту','secondary','map','home'))+
      action('retry',complete?'Пройти заново':'Начать миссию заново','secondary','redo',i,n===0&&!page.advance)+'</div>';
}
