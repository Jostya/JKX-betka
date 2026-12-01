"use strict";

const dispatcherPosts = [
  ['Электрик', 'Освещение дома', 'bolt'],
  ['Аварийная служба', 'Протечки и аварии', 'wrench'],
  ['Регоператор по ТКО', 'Вывоз отходов', 'leaf'],
  ['Лифтовая служба', 'Работа лифта', 'building'],
  ['Теплотехник', 'Отопление дома', 'sun'],
  ['Служба двора', 'Уход за площадкой', 'tree'],
];

const dispatcherIntake = [
  ['Подъезд · 2–3 этажи', 'Светильник погас, но соседний освещает площадку.', 0],
  ['Технический подвал', 'Из общедомовой трубы течёт вода. Лужа быстро растёт.', 1],
  ['Контейнерная площадка', 'Мусоровоз пропустил рейс. Проход вокруг контейнеров свободен.', 0],
  ['Подъезд · лифт', 'Кабина не приезжает. Внутри никого нет, дверь закрыта.', 0],
  ['Квартиры по стояку', 'Батареи остыли в нескольких квартирах. На улице тепло.', 0],
  ['Детская площадка', 'У качелей оторвалось сиденье. Дети могут подойти к ним.', 1],
];

function districtGamePicture(file, className) {
  return '<img class="'+className+'" src="'+new URL(file,artRoot).href+'" alt="" draggable="false" width="768" height="512">';
}

function dispatcherPost(index, addressed, disabled) {
  const [name, specialty, symbol] = dispatcherPosts[index];
  return '<button class="dispatcher-post'+(addressed?' dispatched':'')+'" type="button" data-action="dispatch-send" data-value="'+index+'"'+
    ' data-district-drop="dispatch"'+(disabled?' disabled':'')+'>'+icon(addressed?'check':symbol,21)+
    '<span><strong>'+e(name)+'</strong><small>'+e(specialty)+'</small></span></button>';
}

function dispatcherTicket(run, incident, legacyPending) {
  const [place, report] = dispatcherIntake[run.step];
  const prepared = Boolean(run.priorityReady || run.picked);
  const urgent = dispatcherIntake[run.step][2] === 1;
  return '<div class="dispatcher-ticket"><span class="dispatcher-ticket-kicker">'+e(place)+'</span>'+
    '<h2 data-focus="dispatch-next" tabindex="-1">'+e(incident[0])+'</h2><p>'+e(report)+'</p>'+
    (legacyPending ? action('advance','Закрыть заявку','secondary','check')
      : prepared ? '<button class="dispatcher-slip" type="button" data-action="dispatch-pick" data-district-drag="dispatch" aria-pressed="'+Boolean(run.picked)+'">'+
        icon('book',19)+'<span>'+(run.picked?'Заявка выбрана':'Взять заявку')+'</span>'+
        '<small>'+(urgent?'Срочно':'По очереди')+'</small></button>'
      : '<div class="dispatcher-priority" role="group" aria-label="Срочность заявки">'+
        '<button type="button" data-action="dispatch-priority" data-value="0">По очереди</button>'+
        '<button type="button" data-action="dispatch-priority" data-value="1">Срочно</button></div>')+'</div>';
}

function pilotDispatchGame(run) {
  const incident = Lesson.incidents[run.step];
  const legacyPending = page.advance && typeof run.pending === 'string';
  const previous = Lesson.incidents[run.step-1];
  const accepted = legacyPending ? incident : previous;
  const activePosts = Lesson.incidents.slice(0,run.step+Number(legacyPending)).map(row=>row[3]);
  return '<section class="surface activity district-game dispatcher-game"><div class="dispatcher-desk">'+
    districtGamePicture('dispatch.webp','dispatcher-picture')+
    (incident ? dispatcherTicket(run,incident,legacyPending)
      : '<div class="dispatcher-ticket"><h2>Смена завершена</h2><p>Все заявки у специалистов.</p></div>')+
    '</div><div class="district-game-panel"><header><h2>Посты служб</h2><p>'+
    (incident ? 'Отметь срочность. Затем перетащи заявку на пост или возьми её и выбери службу.' : 'Каждый пост принял своё обращение.')+
    '</p></header><div class="dispatcher-board" role="group" aria-label="Кому отправить заявку">'+
    [1,3,5,0,2,4].map(index=>dispatcherPost(index,activePosts.includes(index),!incident||legacyPending)).join('')+
    '</div>'+feedback(page.reveal&&incident ? incident[4] : accepted?.[4])+
    (accepted ? '<div class="dispatcher-receipt">'+icon('check',18)+'<span><strong>В работе</strong> '+e(accepted[0])+'</span></div>' : '')+
    '</div></section>';
}

const sortingPositions = [
  [20,75],[40,75],[60,75],[80,75],
  [20,91],[40,91],[60,91],[80,91],
];
const sortingBinNames = ['Бумага','Пластик','Стекло','Пищевые','Остатки'];
const sortingBinCenters = [14.8,32.6,50.4,67.7,85.5];

function sortingCollected(run) {
  const step = Math.min(Lesson.waste.length, Math.max(0, Number(run.step) || 0));
  const legacyCollected = Lesson.waste.slice(0,step).map((_,index)=>index);
  return Array.isArray(run.sorted) && run.sorted.length===step ? run.sorted : legacyCollected;
}

function sortingObject(item, id, selected) {
  const [x,y] = sortingPositions[id];
  return '<button type="button" class="sorting-object" style="--x:'+x+'%;--y:'+y+'%"'+
    ' data-action="sorting-select" data-value="'+id+'" data-district-drag="sort" aria-label="'+e(item[0])+
    '" aria-pressed="'+selected+'" title="'+e(item[0])+'">'+Art.item(item[3])+'</button>';
}

function sortingBin(index, picked, sorted, disabled, recent) {
  const [name] = Lesson.bins[index];
  const count = sorted.filter(item=>Lesson.waste[item][1]===index).length;
  return '<button type="button" class="sorting-bin'+(recent===index?' just-filled':'')+'" style="--x:'+
    sortingBinCenters[index]+'%" data-action="sorting-drop" data-value="'+index+'"'+
    ' data-district-drop="sort" '+(index===0?'data-focus="sorting-first-bin" ':'')+'aria-label="'+
    e('Контейнер: '+name.toLowerCase()+', предметов: '+count+(picked?' · выбран предмет «'+picked[0]+'»':''))+
    '"'+(disabled?' disabled':'')+'><span>'+sortingBinNames[index]+'</span><b aria-hidden="true">'+count+'</b></button>';
}

function pilotSortingGame(run) {
  const legacyPending = page.advance && typeof run.pending === 'string';
  const sorted = legacyPending ? [...sortingCollected(run),run.step] : sortingCollected(run);
  const pickedId = !sorted.includes(run.sortPick) && !legacyPending ? run.sortPick : null;
  const picked = Lesson.waste[pickedId];
  const complete = sorted.length === Lesson.waste.length;
  const last = Lesson.waste[sorted.at(-1)];
  return '<section class="surface activity district-game sorting-game"><div class="sorting-stage" role="group" aria-label="Контейнерная площадка">'+
    districtGamePicture('sorting-station.webp','sorting-picture')+
    Lesson.waste.map((item,id)=>sorted.includes(id)?'':sortingObject(item,id,pickedId===id)).join('')+
    Lesson.bins.map((_,index)=>sortingBin(index,picked,sorted,complete||legacyPending,last?.[1])).join('')+
    '</div><div class="district-game-panel"><header><h2 data-focus="sorting-status" tabindex="-1">'+
      e(complete?'Площадка чистая':picked?.[0]??'Найди предмет на площадке')+'</h2><p>'+
      e(complete?'Все отходы разложены по контейнерам.':picked?'Теперь выбери контейнер.':'Перетащи предмет или нажми на него, а затем на контейнер.')+
      '</p></header>'+feedback(last?.[2])+
      (legacyPending?action('advance','Продолжить сортировку','secondary','check'):'')+
      '<p class="sorting-local-note">В этой игре пять контейнеров. В своём дворе сверяйся с надписями на баках.</p>'+
      '</div></section>';
}

function isDistrictGame(index) {
  return page.screen==='mission' && page.mission===index && !Base.teacher && !page.advance;
}

function districtGameUpdate(tone, message, focus) {
  page.feedback = message ? {tone,text:message} : null;
  Base.save();
  render(focus);
}

const districtGameActions = {
  'dispatch-priority'(run,value) {
    const intake = dispatcherIntake[run.step];
    if(!isDistrictGame(3) || !intake || run.priorityReady || run.picked || ![0,1].includes(value))return;
    if(value!==intake[2]){
      districtGameUpdate('bad',intake[2] ? 'Проблема может навредить людям или дому. Передай заявку срочно.' :
        'Место сейчас безопасно. Отметь заявку, которую можно обработать по очереди.');
      return;
    }
    run.priorityReady = true;
    districtGameUpdate('good','Срочность отмечена. Передай заявку нужной службе.');
    const ticket = root.querySelector('[data-action="dispatch-pick"]');
    ticket?.focus({preventScroll:true});
    const board = root.querySelector('.dispatcher-board');
    if(board?.getBoundingClientRect().bottom>window.innerHeight)ticket?.closest('.district-game')?.scrollIntoView({block:'start'});
  },
  'dispatch-pick'(run) {
    if(!isDistrictGame(3) || !dispatcherIntake[run.step] || !(run.priorityReady||run.picked))return;
    run.picked = true;
    districtGameUpdate(null,null);
    root.querySelector('[data-action="dispatch-send"]')?.focus({preventScroll:true});
  },
  'dispatch-send'(run,value) {
    const incident = Lesson.incidents[run.step];
    if(!isDistrictGame(3) || !incident || !dispatcherPosts[value])return;
    if(!run.picked){
      districtGameUpdate('bad',run.priorityReady ? 'Сначала возьми заявку со стола.' : 'Сначала отметь срочность заявки.');
      return;
    }
    if(value!==incident[3]){
      run.returned = (run.returned||0)+1;
      districtGameUpdate('bad','Заявка вернулась. Посмотри, за что отвечает каждый пост.');
      return;
    }
    run.step++;
    delete run.priorityReady;
    delete run.picked;
    if(run.step===COUNT[3])success(3,incident[4]);
    else districtGameUpdate('good',incident[4],'dispatch-next');
  },
  'sorting-select'(run,value) {
    if(!isDistrictGame(4) || !Lesson.waste[value] || sortingCollected(run).includes(value))return;
    run.sortPick = value;
    districtGameUpdate(null,null,'sorting-first-bin');
  },
  'sorting-drop'(run,value) {
    if(!isDistrictGame(4) || !Lesson.bins[value])return;
    const item = Lesson.waste[run.sortPick];
    const sorted = sortingCollected(run);
    if(!item||sorted.includes(run.sortPick)){
      districtGameUpdate('bad','Выбери предмет на площадке.');
      return;
    }
    if(value!==item[1]){
      run.streak = 0;
      const hint = run.sortPick===4 ? 'Подумай, можно ли переработать уже использованную салфетку.' :
        'Подумай, из чего сделан этот предмет.';
      districtGameUpdate('bad',hint);
      return;
    }
    run.sorted = [...sorted,run.sortPick];
    run.step = run.sorted.length;
    run.streak = (run.streak||0)+1;
    run.bestStreak = Math.max(run.bestStreak||0,run.streak);
    delete run.sortPick;
    if(run.step===COUNT[4])success(4,item[2]);
    else {
      districtGameUpdate('good',item[2]);
      root.querySelector('[data-action="sorting-select"]')?.focus({preventScroll:true});
    }
  },
};

let districtDrag = null;
let districtClickUntil = 0;

function districtDragTarget(x,y,kind) {
  return document.elementFromPoint(x,y)?.closest('[data-district-drop="'+kind+'"]:not(:disabled)');
}

function clearDistrictDrag() {
  districtDrag?.ghost?.remove();
  districtDrag?.target?.classList.remove('district-over');
  districtDrag?.source.classList.remove('district-dragging');
  districtDrag = null;
}

document.addEventListener('pointerdown',event=>{
  districtClickUntil = 0;
  const source = event.target.closest('[data-district-drag]');
  if(districtDrag || !event.isPrimary || event.button!==0 || !source)return;
  districtDrag = {id:event.pointerId,source,x:event.clientX,y:event.clientY};
});

document.addEventListener('pointermove',event=>{
  const drag = districtDrag;
  if(!drag||drag.id!==event.pointerId)return;
  if(!drag.ghost){
    if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
    drag.ghost = drag.source.cloneNode(true);
    drag.ghost.classList.add('district-drag-ghost');
    drag.ghost.removeAttribute('title');
    drag.ghost.setAttribute('aria-hidden','true');
    drag.ghost.tabIndex = -1;
    drag.source.classList.add('district-dragging');
    document.body.append(drag.ghost);
    drag.source.setPointerCapture(event.pointerId);
  }
  drag.ghost.style.left = event.clientX+'px';
  drag.ghost.style.top = event.clientY+'px';
  const target = districtDragTarget(event.clientX,event.clientY,drag.source.dataset.districtDrag);
  drag.target?.classList.remove('district-over');
  target?.classList.add('district-over');
  drag.target = target;
});

document.addEventListener('pointerup',event=>{
  const drag = districtDrag;
  if(!drag||drag.id!==event.pointerId)return;
  const kind = drag.source.dataset.districtDrag;
  const target = drag.ghost && districtDragTarget(event.clientX,event.clientY,kind);
  if(drag.ghost)districtClickUntil = performance.now()+250;
  clearDistrictDrag();
  if(!target)return;
  const value = Number(target.dataset.value);
  if(kind==='dispatch' && isDistrictGame(3)){
    const run = Base.state.runs[3];
    run.picked = true;
    districtGameActions['dispatch-send'](run,value);
  }
  if(kind==='sort' && isDistrictGame(4)){
    const run = Base.state.runs[4];
    run.sortPick = Number(drag.source.dataset.value);
    districtGameActions['sorting-drop'](run,value);
  }
});

document.addEventListener('pointercancel',event=>{
  if(districtDrag?.id===event.pointerId)clearDistrictDrag();
});

document.addEventListener('click',event=>{
  if(event.detail && performance.now()<districtClickUntil && event.target.closest('[data-district-drag],[data-district-drop]')){
    districtClickUntil = 0;
    event.stopImmediatePropagation();
    event.preventDefault();
  }
},true);
