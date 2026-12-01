"use strict";

function pilotGameImage(file, alt) {
  return '<img class="pilot-game-image" src="'+new URL(file,artRoot).href+'" alt="'+e(alt)+'" width="768" height="512">';
}

function pilotHouseGame(run) {
  const [name,kind,description,,,symbol]=Lesson.house[run.select];
  const recorded=run.done.includes(run.select);
  const next=Lesson.house.findIndex((_,i)=>!run.done.includes(i));
  const options=Lesson.house.map(([label,,,x,y,glyph],i)=>{
    const done=run.done.includes(i);
    return '<button class="pilot-house-pin'+(done?' is-done':'')+'" type="button" style="--x:'+x+'%;--y:'+y+'%"'+
      ' data-action="house-select" data-value="'+i+'" aria-pressed="'+(run.select===i)+'" aria-label="'+
      e(label+(done?' · осмотрено':''))+'" title="'+e(label)+'">'+icon(done?'check':glyph,19)+'</button>';
  }).join('');
  const folders=houseFolders.map((folder,i)=>{
    const records=run.done.filter(id=>Lesson.house[id][1]===i);
    const marked=i===kind&&(recorded||page.reveal);
    return '<section class="pilot-house-folder'+(marked?' is-key':'')+'">'+
      '<button class="pilot-game-button" type="button" data-action="house-answer" data-value="'+i+'"'+(recorded?' disabled':'')+'>'+
      icon(folder.symbol,23)+'<strong>'+e(folder.label)+'</strong>'+(marked?icon('check',17):'')+'</button>'+
      '<ul aria-label="'+e('В папке «'+folder.label+'»')+'">'+records.map(id=>'<li>'+e(Lesson.house[id][0])+'</li>').join('')+'</ul></section>';
  }).join('');
  return '<section class="surface activity pilot-game pilot-game-split pilot-house-game">'+
    '<div class="pilot-house-art" role="group" aria-label="Объекты на разрезе дома">'+Art.house()+options+'</div>'+
    '<div class="pilot-game-side pilot-house-work"><div class="pilot-game-ticket">'+marker(symbol,23)+'<div>'+
    '<h2 data-focus="house-object" tabindex="-1">'+e(name)+'</h2><p>'+
    e(recorded?'Объект добавлен в папку.':'Выбери папку для этого объекта.')+'</p></div></div>'+
    feedback(recorded||page.reveal?description:null)+'<div class="pilot-house-folders" role="group" aria-label="Папки осмотра">'+folders+'</div>'+
    (recorded&&next!==-1?action('house-next','Следующий объект','','arrow'):'')+'</div>'+
    '<details class="pilot-house-index"><summary>Все части дома</summary><div class="pilot-object-index" role="group" aria-label="Список объектов">'+
    Lesson.house.map(([label],i)=>plainButton('house-select',label,i,run.select===i,run.done.includes(i)?'check':'')).join('')+'</div></details></section>';
}

const pilotPorts=[
  {target:'Кран',short:'Вода',online:'В кране есть вода'},
  {target:'Освещение',short:'Свет',online:'В окнах горит свет'},
  {target:'Газовая плита',short:'Газ',online:'Газ подведён к плите'},
  {target:'Радиатор',short:'Тепло',online:'Радиатор греет'},
  {target:'Слив',short:'Стоки',online:'Стоки уходят на очистку'}
];
const pilotPortOrder=[3,0,4,1,2];

function pilotNetworkGame(run) {
  const selected=run.done.includes(run.select)?null:run.select;
  const complete=run.done.length===pilotPorts.length;
  const y=row=>10+20*row;
  const cables=run.done.map(i=>{
    const from=y(i), to=y(pilotPortOrder.indexOf(i));
    return '<path d="M1 '+from+' C40 '+from+' 60 '+to+' 99 '+to+'" style="--cable:'+Lesson.services[i][1]+'"/>';
  }).join('');
  const sources=networkSources.map((name,i)=>{
    const connected=run.done.includes(i);
    return '<button class="pilot-game-button pilot-port pilot-source" style="--row:'+(i+1)+';--cable:'+Lesson.services[i][1]+
      '" type="button" data-action="network-source" data-pilot-drag="wire" data-value="'+i+'" aria-pressed="'+(selected===i)+'"'+
      (connected?' disabled':'')+'>'+icon(connected?'check':Lesson.services[i][2],19)+'<span>'+e(name)+'</span></button>';
  }).join('');
  const targets=pilotPortOrder.map((i,row)=>{
    const connected=run.done.includes(i);
    return '<button class="pilot-game-button pilot-port pilot-target" style="--row:'+(row+1)+'" type="button" data-action="network-link"'+
      ' data-pilot-drop="wire" data-value="'+i+'"'+(connected?' disabled':'')+'>'+icon(connected?'check':Lesson.services[i][2],19)+
      '<span>'+e(pilotPorts[i].target)+'</span></button>';
  }).join('');
  const active=pilotPorts.map(({short,online},i)=>{
    const connected=run.done.includes(i);
    return '<li class="'+(connected?'is-ready':'')+'">'+icon(connected?'check':Lesson.services[i][2],17)+
      e(connected?online:short+' · не подключено')+'</li>';
  }).join('');
  return '<section class="surface activity pilot-game pilot-game-split pilot-network-game"><div class="pilot-game-side">'+
    '<div class="pilot-building-preview">'+Art.network(run.done,selected)+'</div><ul class="pilot-utility-status" aria-label="Состояние дома">'+active+'</ul></div>'+
    '<div class="pilot-game-side"><div class="pilot-game-ticket">'+marker('bolt',23)+'<div><h2>Пульт подключения</h2><p>'+
    e(complete?'Все пять сетей работают.':selected==null?'Перетащи линию или выбери службу и прибор.':networkSources[selected]+' · выбери прибор')+'</p></div></div>'+
    feedback(page.reveal?networkSources.map((name,i)=>name+' → '+pilotPorts[i].target.toLowerCase()).join(' · '):null)+
    '<div class="pilot-wire-head"><strong>Служба</strong><strong data-focus="network-target" tabindex="-1">Прибор в доме</strong></div>'+
    '<div class="pilot-wiring" role="group" aria-label="Соединения служб и приборов">'+sources+
    '<svg class="pilot-wire-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+cables+'</svg>'+targets+
    '</div></div></section>';
}

const pilotJars=[
  {name:'Свет',symbol:'sun',upgrade:'lights',slot:2,target:300,ready:'Дорожка освещена'},
  {name:'Скамейки',symbol:'bench',upgrade:'bench',slot:1,target:200,ready:'Есть где отдохнуть'},
  {name:'Зелень',symbol:'tree',upgrade:'garden',slot:3,target:200,ready:'Во дворе появились клумбы'}
];
const pilotCoinValue=100;
const pilotCoinLabel=amount=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(amount/pilotCoinValue);
const pilotBudgetLeft=run=>Math.max(0,BUDGET_LIMIT-run.amount.reduce((sum,value)=>sum+value,0));

function pilotBudgetVisual(ready) {
  if(typeof pilotYardScene==='function')return pilotYardScene(ready.map(item=>item.upgrade),{label:'Прогноз двора по текущему плану'});
  return '<div class="pilot-courtyard">'+pilotGameImage('courtyard.webp','Двор с дорожкой и свободным местом для улучшений')+
    '<div class="pilot-yard-icons" aria-hidden="true">'+ready.map(item=>
      '<span class="pilot-yard-'+item.upgrade+'">'+icon(item.symbol,34)+'</span>').join('')+'</div></div>';
}

function pilotBudgetGame(run) {
  const left=pilotBudgetLeft(run);
  const ready=pilotJars.filter(item=>run.amount[item.slot]>=item.target);
  const coinPicker='<button class="pilot-game-button pilot-coin" type="button" data-action="pilot-coin" data-pilot-drag="coin"'+
    ' aria-pressed="'+Boolean(run.pickingCoin)+'"'+(!left||run.accepted?' disabled':'')+'>'+
    icon('coins',21)+'<span>'+(!left?'Жетоны распределены':run.pickingCoin?'Выбери копилку':'Взять '+pilotCoinLabel(Math.min(pilotCoinValue,left))+' жет.')+'</span></button>';
  const jars=pilotJars.map((item,i)=>{
    const amount=run.amount[item.slot];
    const funded=amount>=item.target;
    return '<article class="pilot-jar'+(funded?' is-ready':'')+'"><button class="pilot-game-button pilot-jar-deposit"'+
      ' type="button" data-action="pilot-budget-add" data-pilot-drop="coin" data-value="'+i+'"'+
      ' aria-label="'+e('Добавить в копилку «'+item.name+'». Выделено '+pilotCoinLabel(amount)+' из '+pilotCoinLabel(item.target)+' жет.')+'"'+
      (run.accepted||!left?' disabled':'')+'>'+icon(item.symbol,23)+'<span><strong>'+e(item.name)+'</strong>'+
      '<small>'+pilotCoinLabel(amount)+' / '+pilotCoinLabel(item.target)+' жет.</small></span><b aria-hidden="true">+</b></button>'+
      bar(Math.min(amount,item.target),item.target,'Копилка «'+item.name+'»')+
      '<button class="pilot-coin-return" type="button" data-action="pilot-budget-back" data-value="'+i+'"'+
      ' aria-label="'+e('Вернуть жетон из копилки «'+item.name+'»')+'"'+(run.accepted||!amount?' disabled':'')+'>−</button></article>';
  }).join('');
  const statuses=pilotJars.map(item=>{
    const funded=ready.includes(item);
    return '<li class="'+(funded?'is-ready':'')+'">'+icon(funded?'check':item.symbol,17)+
      e(funded?item.ready:item.name+' · ещё в плане')+'</li>';
  }).join('');
  return '<section class="surface activity pilot-game pilot-game-split pilot-budget-game"><div class="pilot-game-side">'+
    pilotBudgetVisual(ready)+'<ul class="pilot-utility-status" aria-label="Прогноз для двора">'+statuses+'</ul></div>'+
    '<div class="pilot-game-side"><div class="pilot-game-ticket">'+marker('coins',23)+'<div><h2>План двора</h2>'+
    '<p>'+e(run.accepted?'Бюджет утверждён.':'Собери минимум для каждой работы. Оставшиеся жетоны можно сохранить.')+'</p></div></div>'+
    '<div class="pilot-budget-reserve"><strong>'+pilotCoinLabel(left)+' из '+pilotCoinLabel(BUDGET_LIMIT)+' жет. осталось</strong>'+(!run.accepted?coinPicker:'')+'</div>'+
    (run.amount[0]?'<p class="fine">Из прежнего плана на текущий ремонт выделено '+pilotCoinLabel(run.amount[0])+' жет.</p>':'')+
    feedback(page.reveal?'Для плана достаточно 3 жетонов на свет, 2 на скамейки и 2 на зелень.':null)+
    '<div class="pilot-jars" role="group" aria-label="Копилки двора">'+jars+'</div>'+
    (run.accepted?'':action('pilot-budget-accept','Утвердить план','','check'))+'</div></section>';
}

const pilotTalkScenes=[
  {speaker:'Мира', title:'Велосипеды у входа', line:'Велосипеды занимают часть прохода. Мне трудно проехать с коляской.',
    options:[
      {label:'Спросить, кому нужно место для велосипедов', reply:'Даня: «Я оставляю тут велосипед. Во дворе пока не к чему его пристегнуть».', works:true},
      {label:'Попросить больше не оставлять велосипеды во дворе', reply:'Даня: «А где их оставлять? Дома у нас мало места».', works:false},
      {label:'Подвинуть велосипеды и побыстрее уйти', reply:'Мира: «Сейчас я проеду. Но вечером велосипеды снова будут у входа».', works:false}
    ]},
  {speaker:'Даня', title:'Где поставить стойку?', line:'Место рядом с подъездом удобно. Как сделать так, чтобы оно никому не мешало?',
    options:[
      {label:'У самого входа, чтобы всем было ближе', reply:'Мира: «Если велосипеды стоят у двери, мне снова не проехать».', works:false},
      {label:'У края площадки, сохранив свободный проход', reply:'Мира: «У входа свободно. Давайте проверим, удобно ли здесь парковать велосипеды».', works:true},
      {label:'Посмотреть с соседями два места вдоль ограды', reply:'Даня: «Сравним оба места и оставим проход свободным».', works:true}
    ]},
  {speaker:'Мира', title:'Что решаем вместе?', line:'Нашли подходящие места. Как согласуем площадку и проверим, что она удобна жителям?',
    options:[
      {label:'Обсудить места и записать выбранный вариант', reply:'Даня: «Договорились. Обсудим с соседями, где будет стоять стойка и как сохранить проход».', works:true},
      {label:'Обозначить пробное место после согласования', reply:'Мира: «Хорошо. Попробуем и вместе проверим, остался ли проход свободным».', works:true},
      {label:'Сразу поставить стойку там, где нам ближе', reply:'Даня: «Мы ещё не спросили остальных, а стойкой будут пользоваться все».', works:false}
    ]}
];

const pilotTalkStep=run=>Math.min(pilotTalkScenes.length,Math.floor(run.step/2));

function pilotTalkGame(run) {
  const step=pilotTalkStep(run);
  const scene=pilotTalkScenes[step];
  const reply=scene?.options[run.pilotAnswer];
  const mood=reply?(reply.works?'good':'bad'):'';
  const reaction=reply?.reply;
  const results=[
    'Соседи услышали друг друга',
    'Место освобождает проход',
    'У жителей есть общий план'
  ];
  return '<section class="surface activity pilot-game pilot-game-split pilot-talk-game"><div class="pilot-game-side">'+
    '<div class="pilot-talk-art">'+pilotGameImage('pilot-talk.webp','Соседи разговаривают о велосипедах у подъезда')+'</div>'+
    '<ul class="pilot-utility-status" aria-label="Ход разговора">'+results.slice(0,step+Number(Boolean(scene&&page.advance))).map(text=>
      '<li class="is-ready">'+icon('check',17)+e(text)+'</li>').join('')+'</ul></div>'+
    '<div class="pilot-game-side">'+(scene?
    '<div class="pilot-game-ticket pilot-speech">'+marker('chat',23)+'<div><strong>'+e(scene.speaker)+'</strong><h2 data-focus="pilot-talk-step" tabindex="-1">'+
      e(scene.title)+'</h2><p>'+e(scene.line)+'</p></div></div>'+
    (reaction?'<div class="feedback '+mood+'" role="status" data-focus="feedback" tabindex="-1">'+e(reaction)+'</div>':
      feedback(page.reveal?scene.options.find(option=>option.works).label:null))+
    (page.advance?action('pilot-talk-next',step===pilotTalkScenes.length-1?'Завершить разговор':'Продолжить разговор','','arrow'):
      '<div class="pilot-replies" role="group" aria-label="Твои реплики">'+scene.options.map(({label},i)=>
        '<button class="pilot-game-button" type="button" data-action="pilot-talk-answer" data-value="'+i+'">'+
        icon('chat',18)+'<span>'+e(label)+'</span></button>').join('')+'</div>'):
    '<div class="pilot-game-ticket">'+marker('check',23)+'<div><h2>Соседи договорились</h2>'+
      '<p>У велосипедов будет своё место, а проход к подъезду останется свободным.</p></div></div>'+feedback(null))+'</div></section>';
}

const pilotMissionActions={
  'pilot-coin'(run) {
    if(run.accepted||!pilotBudgetLeft(run))return;
    run.pickingCoin=!run.pickingCoin;
    page.feedback=null;
    Base.save();
    render();
  },
  'pilot-budget-add'(run,value) {
    const jar=pilotJars[value], left=pilotBudgetLeft(run);
    if(!jar||run.accepted||!left)return;
    const amount=Math.min(left,pilotCoinValue);
    run.amount[jar.slot]+=amount;
    run.pickingCoin=false;
    page.feedback=null;
    Base.save();
    render();
  },
  'pilot-budget-back'(run,value) {
    const jar=pilotJars[value];
    if(!jar||run.accepted||!run.amount[jar.slot])return;
    run.amount[jar.slot]=Math.max(0,run.amount[jar.slot]-pilotCoinValue);
    run.pickingCoin=false;
    page.feedback=null;
    Base.save();
    render();
  },
  'pilot-budget-accept'(run) {
    if(run.accepted)return;
    const unready=pilotJars.find(item=>run.amount[item.slot]<item.target);
    if(unready){
      const missing=pilotCoinLabel(unready.target-run.amount[unready.slot]);
      const move=pilotBudgetLeft(run)<unready.target-run.amount[unready.slot]?' Верни лишние жетоны из другой копилки.':'';
      tell('bad','В копилку «'+unready.name+'» нужно ещё '+missing+' жет.'+move);
      return;
    }
    run.accepted=true;
    run.pickingCoin=false;
    success(5,'План утверждён. Во дворе будут свет, скамейки и зелень.');
  },
  'pilot-talk-answer'(run,value) {
    const reply=pilotTalkScenes[pilotTalkStep(run)]?.options[value];
    if(page.advance||!reply)return;
    run.pilotAnswer=value;
    decide(reply.works,reply.reply,reply.reply);
  },
  'pilot-talk-next'(run) {
    if(!page.advance)return;
    const next=pilotTalkStep(run)+1;
    delete run.pending;
    delete run.pilotAnswer;
    clearTurn();
    run.step=Math.min(COUNT[6],next*2);
    if(doneCount(6)===COUNT[6]){
      success(6,'Договорились о велопарковке и свободном проходе.');
      return;
    }
    Base.save();
    render('pilot-talk-step');
  }
};

let pilotDrag=null;
let pilotDragEnded=0;
function pilotDropTarget(event, type) {
  return document.elementFromPoint(event.clientX,event.clientY)
    ?.closest('[data-pilot-drop="'+type+'"]:not(:disabled)');
}

function clearPilotDrag() {
  pilotDrag?.target?.classList.remove('pilot-drop-hover');
  pilotDrag?.source.classList.remove('pilot-dragging');
  pilotDrag?.visual?.remove();
  pilotDrag=null;
}

document.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  pilotDragEnded=0;
  if(page.screen!=='mission')return;
  const source=event.target.closest('button[data-pilot-drag]:not(:disabled)');
  if(!source)return;
  const type=source.dataset.pilotDrag;
  if((type==='wire'&&page.mission!==1)||(type==='coin'&&page.mission!==5))return;
  clearPilotDrag();
  const bounds=source.getBoundingClientRect();
  pilotDrag={pointer:event.pointerId,source,type,x:event.clientX,y:event.clientY,
    originX:bounds.right,originY:bounds.top+bounds.height/2,visual:null,target:null};
});

document.addEventListener('pointermove',event=>{
  const drag=pilotDrag;
  if(!drag||drag.pointer!==event.pointerId)return;
  if(!drag.source.isConnected){clearPilotDrag();return;}
  if(!drag.visual&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
  if(!drag.visual){
    drag.source.classList.add('pilot-dragging');
    drag.source.setPointerCapture?.(event.pointerId);
    drag.visual=document.createElement('span');
    drag.visual.className='pilot-floating-'+drag.type;
    if(drag.type==='wire')drag.visual.style.setProperty('--cable',Lesson.services[Number(drag.source.dataset.value)][1]);
    else drag.visual.innerHTML=icon('coins',25);
    document.body.append(drag.visual);
  }
  if(drag.type==='wire'){
    const dx=event.clientX-drag.originX,dy=event.clientY-drag.originY;
    drag.visual.style.width=Math.hypot(dx,dy)+'px';
    drag.visual.style.transform='translate('+drag.originX+'px,'+drag.originY+'px) rotate('+Math.atan2(dy,dx)+'rad)';
  }else drag.visual.style.transform='translate('+event.clientX+'px,'+event.clientY+'px) translate(-50%,-50%)';
  drag.target?.classList.remove('pilot-drop-hover');
  drag.target=pilotDropTarget(event,drag.type);
  drag.target?.classList.add('pilot-drop-hover');
});

document.addEventListener('pointerup',event=>{
  const drag=pilotDrag;
  if(!drag||drag.pointer!==event.pointerId)return;
  const target=drag.visual&&pilotDropTarget(event,drag.type);
  clearPilotDrag();
  if(!drag.visual)return;
  pilotDragEnded=performance.now()+350;
  if(!target||!drag.source.isConnected||page.screen!=='mission')return;
  const value=Number(target.dataset.value);
  const run=Base.state.runs[page.mission];
  if(drag.type==='wire'&&page.mission===1){
    run.select=Number(drag.source.dataset.value);
    missionActions['network-link'](run,value);
  }else if(drag.type==='coin'&&page.mission===5){
    pilotMissionActions['pilot-budget-add'](run,value);
  }
});

document.addEventListener('pointercancel',event=>{
  if(pilotDrag?.pointer===event.pointerId)clearPilotDrag();
});
document.addEventListener('click',event=>{
  if(event.detail&&performance.now()<pilotDragEnded&&event.target.closest('.pilot-game')){
    pilotDragEnded=0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
},true);
