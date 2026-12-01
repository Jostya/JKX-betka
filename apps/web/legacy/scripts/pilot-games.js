"use strict";

function pilotGameImage(file, alt) {
  return '<img class="pilot-game-image" src="'+new URL(file,artRoot).href+'" alt="'+e(alt)+
    '" width="1536" height="1024" decoding="async" draggable="false">';
}

// Paths and marker positions are aligned with the 900 × 600 house cutaway.
const houseInspectionRegions=[
  {x:436,y:38,path:'M51 62 91 51 281 45V8H309V43L423 22V12H444V23L559 44V8H586V46L797 51 829 62 808 75H72Z'},
  {x:506,y:247,path:'M489 112H523V172H489Z M489 205H523V268H489Z M489 305H523V377H489Z M525 137H531V150H525Z M525 230H531V243H525Z M525 331H531V346H525Z'},
  {x:454,y:479,path:'M400 404H510V523H400Z'},
  {x:365,y:350,path:'M310 156H340L403 121H437V174H404L380 190 411 221H437V270H406L380 291 411 327H437V379H407L376 402 397 423V469L346 433H310Z'},
  {x:212,y:336,path:'M98 283H299V378H98Z'},
  {x:282,y:524,path:'M119 500H385V544H119Z M523 500H756V544H523Z'},
  {x:853,y:541,path:'M814 507H899V571H804V535Z'},
];
const houseFloorNumbers=[
  {level:4,x:464,y:128},{level:3,x:464,y:220},{level:2,x:464,y:321},{level:1,x:488,y:443},
];

function houseArtPosition(x,y) {
  return `--x:${x/9}%;--y:${y/6}%`;
}

function houseInspectionZone({x,y,path},index,run) {
  const label=Lesson.house[index][0];
  const done=run.done.includes(index);
  const selected=run.select===index;
  return `<div class="pilot-house-region${done?' is-done':''}${selected?' is-active':''}">
    <svg viewBox="0 0 900 600" aria-hidden="true">
      <path d="${path}" data-house-zone data-action="house-select" data-value="${index}" vector-effect="non-scaling-stroke"/>
    </svg>
    <button class="pilot-house-zone" type="button" style="${houseArtPosition(x,y)}"
      data-action="house-select" data-value="${index}" aria-pressed="${selected}"
      title="${e(label)}" aria-label="${e(label+(done?' · осмотрено':''))}">
      <span aria-hidden="true">${done?icon('check',12):''}</span>
    </button>
  </div>`;
}

function pilotHouseGame(run) {
  const [name,kind,description,,,symbol]=Lesson.house[run.select];
  const recorded=run.done.includes(run.select);
  const next=Lesson.house.findIndex((_,index)=>!run.done.includes(index));
  const zones=houseInspectionRegions.map((region,index)=>houseInspectionZone(region,index,run)).join('');
  const floors=houseFloorNumbers.map(({level,x,y})=>`<span class="pilot-house-floor" style="${houseArtPosition(x,y)}"
    title="${level} этаж" aria-label="${level} этаж">${level}</span>`).join('');
  const folders=houseFolders.map((folder,index)=>{
    const records=run.done.filter(id=>Lesson.house[id][1]===index);
    const marked=index===kind&&(recorded||page.reveal);
    return '<section class="pilot-house-folder'+(marked?' is-key':'')+'">'+
      '<button class="pilot-game-button" type="button" data-action="house-answer" data-value="'+index+
      '"'+(recorded?' disabled':'')+'>'+icon(folder.symbol,23)+'<strong>'+
      (index===0?'Личное имущество':'Общее имущество')+'</strong>'+(marked?icon('check',17):'')+'</button>'+
      (records.length?'<ul aria-label="'+e('В папке «'+folder.label+'»')+'">'+
        records.map(id=>'<li>'+e(Lesson.house[id][0])+'</li>').join('')+'</ul>':'')+'</section>';
  }).join('');
  return '<section class="surface activity pilot-game pilot-game-split pilot-house-game">'+
    '<div class="pilot-house-visual"><div class="pilot-house-art" role="group" aria-label="Объекты на разрезе дома">'+
    pilotGameImage('house-common-core.webp','Четырёхэтажный дом с общей лестницей и лифтом. На втором этаже видна квартира. Внизу вход с улицы и трубы в подвале')+
    floors+zones+'</div><p class="pilot-game-caption">Нажимай на части дома, чтобы их осмотреть.</p></div>'+
    '<div class="pilot-game-side pilot-house-work"><div class="pilot-game-ticket">'+marker(symbol,23)+'<div>'+
    '<h2 data-focus="house-object" tabindex="-1">'+e(name)+'</h2><p>'+
    e(recorded?'Объект добавлен в ведомость.':'Это имущество собственника или всех жильцов?')+'</p></div></div>'+
    feedback(recorded||page.reveal?description:null)+
    (recorded&&next!==-1?action('house-next','Следующий объект','','',null):'')+
    '<div class="pilot-house-folders" role="group" aria-label="Ведомость осмотра">'+folders+'</div></div>'+
    '<details class="pilot-house-index"><summary>Все части дома</summary><div class="pilot-object-index" role="group" aria-label="Части дома">'+
    Lesson.house.map(([label],index)=>plainButton('house-select',label,index,run.select===index,run.done.includes(index)?'check':'')).join('')+
    '</div></details></section>';
}

// Percent coordinates and cable routes are aligned with network-workshop.webp.
const pilotPorts=[
  {source:[10,31],target:[52,49],sourceLabel:'Водоканал',targetLabel:'Кран',short:'Вода',online:'Вода идёт из крана',
    cable:'M10 31 C20 32 19 43 31 43 H39 C45 43 44 49 52 49'},
  {source:[27,34],target:[70,28],sourceLabel:'Электросеть',targetLabel:'Светильник',short:'Свет',online:'Лампа горит',
    cable:'M27 34 H37 Q41 34 41 28 V19 Q41 17 45 17 H65 Q70 17 70 28'},
  {source:[10,57],target:[78,64],sourceLabel:'Газовая служба',shortSourceLabel:'Газ',targetLabel:'Плита',short:'Газ',online:'Газ подведён к плите',
    cable:'M10 57 H19 Q22 57 22 61 V84 Q22 87 27 87 H71 Q78 87 78 79 V64'},
  {source:[28,56],target:[88,47],sourceLabel:'Котельная',targetLabel:'Радиатор',short:'Тепло',online:'Радиатор греет',
    cable:'M28 56 H36 Q43 56 43 54 H82 Q88 54 88 47'},
  {source:[16,73],target:[52,69],sourceLabel:'Очистные',targetLabel:'Слив',short:'Стоки',online:'Стоки идут на очистку',
    cable:'M52 69 H39 Q36 69 36 73 H16'}
];

const networkEffects=[
  '<path class="pilot-water-flow" d="M54.4 47 Q54.1 49 54.7 50 T55 54"/>',
  '<path class="pilot-light-beam" d="M68.6 29 H71.4 L77.5 48 H62.5 Z"/><ellipse class="pilot-light-glow" cx="70" cy="31" rx="3.5" ry="5"/>',
  '<path class="pilot-pulse pilot-stove-fire" d="M74.2 58.2 Q73.3 57 74.2 55 Q75 56.9 75.4 56 Q76.4 58 75.4 58.3 Z M79.1 58.2 Q78.3 57 79.1 55 Q79.9 57 80.4 56 Q81.4 58 80.3 58.3 Z"/>',
  '<path class="pilot-pulse pilot-heat-waves" d="M84.6 45 Q83.6 43 84.6 42 T84.6 39 M87.8 45 Q86.8 43 87.8 42 T87.8 39 M91 45 Q90 43 91 42 T91 39"/>',
  '<path class="pilot-drain-flow" d="M53.2 58 V61 Q53.2 63.5 51 63.5 T50.6 73"/>'
];

function pilotNetworkGame(run) {
  const selected=Number.isInteger(run.select)&&!run.done.includes(run.select)?run.select:null;
  const complete=run.done.length===pilotPorts.length;
  const firstTarget=[1,3,0,2,4].find(index=>!run.done.includes(index));
  const ports=(isSource,order)=>order.map(index=>{
    const port=pilotPorts[index];
    const [x,y]=isSource?port.source:port.target;
    const label=isSource?port.sourceLabel:port.targetLabel;
    const connected=run.done.includes(index);
    const accessibleName=(isSource?networkSources[index]:label)+(connected?' · подключено':'');
    const shortLabel=isSource?port.shortSourceLabel:null;
    const active=isSource&&selected===index?' aria-pressed="true"':isSource?' aria-pressed="false"':'';
    const focus=!isSource&&firstTarget===index?' data-focus="network-target"':'';
    return '<button type="button" class="pilot-network-port pilot-network-'+(isSource?'source':'target')+
      (connected?' is-linked':'')+'" style="--x:'+x+'%;--y:'+y+'%;--cable:'+Lesson.services[index][1]+';" data-action="'+
      (isSource?'network-source':'network-link')+'" '+(isSource?'data-pilot-drag':'data-pilot-drop')+'="wire" data-value="'+
      index+'" aria-label="'+e(accessibleName)+'"'+active+focus+(connected?' disabled':'')+'>'+
      '<span class="pilot-network-dot">'+(connected?icon('check',15):isSource?icon(Lesson.services[index][2],15):'')+
      '</span><span class="pilot-network-label">'+(shortLabel?'<span class="pilot-label-full">'+e(label)+
      '</span><span class="pilot-label-short">'+e(shortLabel)+'</span>':e(label))+'</span></button>';
  }).join('');
  const cables=run.done.map(index=>{
    const path=pilotPorts[index].cable;
    return '<path class="pilot-cable-outline" d="'+path+'"/><path class="pilot-cable" d="'+path+'" style="--cable:'+
      Lesson.services[index][1]+'"/><path class="pilot-cable-signal" d="'+path+'"/>';
  }).join('');
  const status=pilotPorts.map(({short,online},index)=>{
    const connected=run.done.includes(index);
    return '<li'+(connected?' class="is-ready"':'')+'>'+icon(connected?'check':Lesson.services[index][2],17)+
      (connected?e(online):e(short)+'<span class="sr-only"> · ещё не подключено</span>')+'</li>';
  }).join('');
  const prompt=complete?'Все пять сетей работают.':selected===null?
    'Выбери службу и прибор или протяни линию между ними.':'Выбрана служба «'+networkSources[selected]+'». Куда ведёт её линия?';
  return '<section class="surface activity pilot-game pilot-network-game">'+
    '<div class="pilot-network-instruction"><h2>Городские сети</h2><p>'+e(prompt)+'</p></div>'+
    '<div class="pilot-network-scene">'+pilotGameImage('network-workshop.webp','Городские службы слева, приборы в разрезе дома справа')+
    '<svg class="pilot-network-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
    cables+run.done.map(index=>networkEffects[index]).join('')+'</svg>'+
    '<div role="group" aria-label="Городские службы">'+ports(true,[0,1,2,3,4])+'</div>'+
    '<div role="group" aria-label="Приборы в доме">'+ports(false,[1,3,0,2,4])+'</div></div>'+
    feedback(page.reveal?networkSources.map((name,index)=>name+' → '+pilotPorts[index].targetLabel.toLowerCase()).join(' · '):null)+
    '<ul class="pilot-utility-status" aria-label="Состояние сетей">'+status+'</ul></section>';
}

let networkDrag=null;
let networkDragEnded=0;

function networkDropTarget(event) {
  return document.elementFromPoint(event.clientX,event.clientY)
    ?.closest('[data-pilot-drop="wire"]:not(:disabled)');
}

function clearNetworkDrag() {
  networkDrag?.target?.classList.remove('pilot-drop-hover');
  networkDrag?.source.classList.remove('pilot-dragging');
  networkDrag?.visual?.remove();
  networkDrag=null;
}

document.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  networkDragEnded=0;
  if(page.screen!=='mission'||page.mission!==1)return;
  const source=event.target.closest('button[data-pilot-drag="wire"]:not(:disabled)');
  if(!source)return;
  clearNetworkDrag();
  const bounds=source.querySelector('.pilot-network-dot').getBoundingClientRect();
  networkDrag={pointer:event.pointerId,source,x:event.clientX,y:event.clientY,
    originX:bounds.left+bounds.width/2,originY:bounds.top+bounds.height/2,visual:null,target:null};
});

document.addEventListener('pointermove',event=>{
  const drag=networkDrag;
  if(!drag||drag.pointer!==event.pointerId)return;
  if(!drag.source.isConnected){clearNetworkDrag();return;}
  if(!drag.visual&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8)return;
  if(!drag.visual){
    drag.source.classList.add('pilot-dragging');
    drag.source.setPointerCapture?.(event.pointerId);
    drag.visual=document.createElement('span');
    drag.visual.className='pilot-floating-wire';
    drag.visual.style.setProperty('--cable',Lesson.services[Number(drag.source.dataset.value)][1]);
    document.body.append(drag.visual);
  }
  const dx=event.clientX-drag.originX,dy=event.clientY-drag.originY;
  drag.visual.style.width=Math.hypot(dx,dy)+'px';
  drag.visual.style.transform='translate('+drag.originX+'px,'+drag.originY+'px) rotate('+Math.atan2(dy,dx)+'rad)';
  drag.target?.classList.remove('pilot-drop-hover');
  drag.target=networkDropTarget(event);
  drag.target?.classList.add('pilot-drop-hover');
});

document.addEventListener('pointerup',event=>{
  const drag=networkDrag;
  if(!drag||drag.pointer!==event.pointerId)return;
  const target=drag.visual&&networkDropTarget(event);
  clearNetworkDrag();
  if(!drag.visual)return;
  networkDragEnded=performance.now()+350;
  if(!target||!drag.source.isConnected||page.screen!=='mission'||page.mission!==1)return;
  const run=Base.state.runs[1];
  run.select=Number(drag.source.dataset.value);
  missionActions['network-link'](run,Number(target.dataset.value));
});

document.addEventListener('pointercancel',event=>{
  if(networkDrag?.pointer===event.pointerId)clearNetworkDrag();
});
document.addEventListener('click',event=>{
  if(event.detail&&performance.now()<networkDragEnded&&event.target.closest('.pilot-network-game')){
    networkDragEnded=0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
},true);
