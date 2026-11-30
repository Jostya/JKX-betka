"use strict";

const dispatchIcons=['bolt','shield','leaf','building','sun','tree'];
const budgetEffects=['Ремонт','Благоустройство','Освещение','Содержание дома'];

function sceneImage(name, alt) {
  return '<img class="activity-scene" src="'+new URL(name+'.webp',artRoot).href+'" width="768" height="512" alt="'+e(alt)+'">';
}

function dispatchBoard(run) {
  const row=Lesson.incidents[run.step];
  const sent=run.step+Number(page.advance);
  const ticket=row?'<article class="case-file" data-case-ticket draggable="'+!page.advance+'">'+
    marker(row[2])+'<span class="case-meta">Заявка '+(run.step+1)+' из '+Lesson.incidents.length+'</span><h2>'+e(row[0])+'</h2><p>'+e(row[1])+'</p>'+
    (page.advance?'':action('case-pick',run.picked?'Заявка в руках':'Взять заявку','secondary','book',null,run.picked))+'</article>':'';
  return '<div class="surface activity scene-game"><div class="scene-column">'+sceneImage('dispatch','Окно диспетчерской и рабочий стол')+
    '<div class="scene-tally"><strong>'+sent+' / '+Lesson.incidents.length+'</strong> направлено <span>Возвраты: '+(run.returned??0)+'</span></div>'+ticket+'</div>'+
    '<div class="scene-column"><h2>'+(row?'Пульт диспетчера':'Смена завершена')+'</h2>'+
    (row?'<p>Возьми заявку и выбери, на чей пост её отправить. На компьютере заявку можно перетащить.</p><div class="dispatch-board">'+
      [1,3,5,0,2,4].map(i=>{
        const delivered=Lesson.incidents.slice(0,sent).filter(incident=>incident[3]===i).length;
        return '<button class="scene-control dispatch-slot" type="button" data-action="case-answer" data-value="'+i+'"'+(page.advance?' disabled':'')+'>'+
          marker(dispatchIcons[i])+'<span>'+e(Lesson.responders[i])+'</span><b aria-label="Получено заявок: '+delivered+'">'+delivered+'</b></button>';
      }).join('')+'</div>':'<p>Все заявки разложены по постам.</p>')+
    feedback(page.reveal&&row?row[4]:null)+(page.advance?action('advance','Следующая заявка','','arrow'):'')+'</div></div>';
}

function recyclingBoard(run) {
  const item=Lesson.waste[run.step];
  const total=run.step+Number(page.advance);
  return '<div class="surface activity scene-game"><div class="scene-column">'+sceneImage('recycle','Площадка для сортировки отходов')+
    '<div class="scene-tally"><strong>'+total+' / '+Lesson.waste.length+'</strong> убрано из двора</div>'+
    (item?'<div class="sort-stage waste-item" draggable="'+!page.advance+'" aria-label="'+e(item[0])+'">'+Art.item(item[3])+'<h3>'+e(item[0])+'</h3></div>':'')+
    '</div><div class="scene-column"><h2>'+(item?'Разложи отходы':'Двор чистый')+'</h2>'+
    (item?'<p>Перетащи предмет или нажми на подходящий контейнер.</p>':'')+
    '<div class="scene-bins">'+Lesson.bins.map(([name,color],i)=>{
      const count=Lesson.waste.slice(0,total).filter(entry=>entry[1]===i).length;
      return '<button type="button" class="bin scene-control" style="--bin:'+color+'" data-action="sort" data-value="'+i+'" aria-label="Контейнер: '+e(name)+
        ', предметов: '+count+'"'+(!item||page.advance?' disabled':'')+'><span>'+e(name)+'</span><b>'+count+'</b></button>';
    }).join('')+'</div>'+feedback(page.reveal&&item?item[2]:null)+(page.advance?action('advance','Следующий предмет','','arrow'):'')+'</div></div>';
}

function budgetBoard(run) {
  const {left,safe,comfort}=evaluateBudget(run.amount);
  return '<div class="surface activity scene-game"><div class="scene-column">'+sceneImage('courtyard','Пример благоустроенного двора')+
    '<div class="scene-tally"><strong>'+left+'</strong> из '+BUDGET_LIMIT+' ед. осталось</div>'+
    '<h3>Работы в плане</h3><div class="scene-effects">'+budgetEffects.map((effect,i)=>'<span class="'+(run.amount[i]>0?'funded':'')+'">'+
      icon(run.amount[i]>0?'check':Lesson.projects[i][3],16)+e(effect)+'</span>').join('')+'</div></div>'+
    '<div class="scene-column"><h2>Куда направить бюджет?</h2><p>Разложи жетоны по четырём работам. Цели: безопасность от '+
    BUDGET_GOALS.safety+'%, комфорт от '+BUDGET_GOALS.comfort+'%.</p>'+
    '<div class="budget-tiles">'+Lesson.projects.map(([name,max,description,symbol],i)=>{
      const amount=run.amount[i],count=Math.floor(amount/50);
      return '<article class="budget-tile">'+marker(symbol)+'<div><h3>'+e(name)+'</h3><p>'+e(description)+'</p>'+
        '<span class="token-row" aria-hidden="true">'+Array.from({length:count},()=>'<i></i>').join('')+'</span></div>'+
        '<div class="budget-controls">'+action('budget-adjust','−50','secondary','',i*2,run.accepted||amount<50)+
        '<strong>'+amount+'</strong>'+action('budget-adjust','+50','secondary','',i*2+1,run.accepted||amount>=max+100||left<50)+'</div></article>';
    }).join('')+'</div><div class="scene-tally"><span>Безопасность <strong>'+safe+'%</strong></span><span>Комфорт <strong>'+comfort+'%</strong></span></div>'+
    (run.accepted?'':action('budget-commit','Утвердить план','','check'))+feedback(page.reveal?'Попробуй распределить 300 / 150 / 200 / 250 ед.':null)+'</div></div>';
}

function neighborBoard(run) {
  const row=Lesson.talks[run.step];
  const settled=run.step+Number(page.advance);
  return '<div class="surface activity scene-game"><div class="scene-column">'+sceneImage('neighbors-scene','Жители обсуждают дела двора')+
    '<div class="scene-tally"><strong>'+settled+' / '+Lesson.talks.length+'</strong> договорённостей</div>'+
    '<ol class="neighbor-log">'+Lesson.talks.slice(0,settled).map((dialogue,i)=>'<li><strong>'+e(dialogue[0])+': </strong>'+
      e(dialogue[2][dialogue[3]])+'</li>').join('')+'</ol></div><div class="scene-column">'+
    (row?'<div class="case-file"><h2>'+e(row[0])+'</h2><p>'+e(row[1])+'</p></div><h3>Предложи решение</h3>'+
      choices('talk-answer',row[2],{correct:row[3],show:page.reveal||page.advance,disabled:page.advance}):'<h2>Соседи договорились</h2>')+
    feedback(page.reveal&&row?row[4]:null)+(page.advance?action('advance','К следующему соседу','','arrow'):'')+'</div></div>';
}
