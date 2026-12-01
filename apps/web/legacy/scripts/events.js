"use strict";

const root=document.getElementById('app');
const modal=document.getElementById('modal');
const toastNode=document.getElementById('toast');
let toastTimer=0;
let modalTrigger=null;
const screens={welcome:pupilWelcomeScreen,home:districtHome,map:districtHome,lessons:pilotMissionIndex,library:libraryScreen,theory:theoryScreen,mission:missionScreen,shop:pilotYardScreen,gloss:glossaryScreen,awards:pilotProfileScreen,profile:pilotProfileScreen,stats:statsScreen,certificate:certificateScreen,teacher:teacherScreen,authored:()=>window.DistrictStudio?.screen() ?? pageHead('Урок', 'Открываем материал…')};
let restoringRoute=false;
let lastHash=location.hash;
function syncPageRoute(){
  const view=routeHash();
  if(restoringRoute||view===location.hash)return;
  history.pushState(null,'',view);
  lastHash=location.hash;
}
function render(focus=null,scroll=false,placeholder=null,syncRoute=scroll){
  const scrollY=window.scrollY;
  const active = placeholder ?? document.activeElement;
  const oldAction=active?.dataset.action;
  const oldValue=active?.dataset.value;
  const begin=oldAction?Array.from(root.querySelectorAll('[data-action]')).filter(node=>node.dataset.action===oldAction&&node.dataset.value===oldValue).indexOf(active):-1;
  if(syncRoute)syncPageRoute();
  document.body.classList.toggle('teacher-project',page.project);
  document.body.dataset.screen=page.screen;
  root.innerHTML=pilotHeader()+'<div class="app-body"><main class="content" id="content" tabindex="-1">'+screens[page.screen]()+'</main></div>';
  window.scrollTo({top:scroll?0:scrollY,behavior:'instant'});
  const target=focus?root.querySelector('[data-focus="'+focus+'"]'):null;
  const controls=oldAction?Array.from(root.querySelectorAll('[data-action]')).filter(node=>node.dataset.action===oldAction&&node.dataset.value===oldValue):[];
  const control=controls[Math.max(0,begin)];
  if(target)target.focus({preventScroll:true});
  else if(control&&!control.disabled)control.focus({preventScroll:true});
}
function toast(text){
  clearTimeout(toastTimer);
  toastNode.hidden=false;
  toastNode.textContent=text;
  toastTimer=setTimeout(()=>{toastNode.hidden=true;toastNode.textContent='';},3100);
}
function clearTurn(){
  page.reveal=false;
  page.feedback=null;
  page.advance=false;
}
function go(screen){
  if(!Object.hasOwn(screens,screen))return;
  if(screen==='teacher'&&!Base.teacher)return;
  if(screen==='shop'&&Base.teacher)return;
  if(screen==='authored'&&!window.DistrictStudio)return;
  if(screen==='theory'&&(Base.teacher||page.screen!=='mission'))return;
  page.menu=false;
  if(screen==='welcome')page.welcomeStep='profile';
  page.screen=screen;
  clearTurn();
  render('heading',true);
}
function validMission(index){
  return Number.isInteger(index)&&index>=0&&index<TOTAL;
}
function openTheory(index, fromLibrary=true){
  if(!validMission(index)||Base.teacher)return;
  page.mission=index;
  page.fromLibrary=fromLibrary;
  clearTurn();
  page.menu=false;
  page.screen='theory';
  render('heading',true);
}
function openMission(index, trigger){
  if(!validMission(index)||!isOpen(index))return;
  page.mission=index;
  page.fromLibrary=false;
  page.authoredOrigin=trigger?.dataset.authoredOrigin || null;
  const data=Base.state;
  data.current=index;
  data.began=true;
  Base.save();
  if(Base.teacher||Object.hasOwn(pilotMissions,index)||data.studied.includes(index)){
    enterPractice();
    return;
  }
  openTheory(index,false);
}
function enterPractice(){
  const data=Base.state, index=page.mission;
  if(!validMission(index)||!isOpen(index))return;
  data.current=index;
  data.began=true;
  clearTurn();
  page.menu=false;
  page.fromLibrary=false;
  page.screen='mission';
  const first=!Base.teacher&&index===0&&!data.studied.includes(index);
  if(!Base.teacher&&!data.studied.includes(index))data.studied.push(index);
  const pending=data.runs[index].pending;
  if(typeof pending==='string'){
    page.advance=true;
    page.feedback={tone:'good',text:pending};
  }
  Base.save();
  render('heading',true);
  if(first)toast('Домыч передал ключ от твоего учебного дома.');
}
function showModal(title,body,buttons,symbol,trigger){
  modalTrigger=trigger;
  modal.innerHTML='<div class="modal-inner"><header class="modal-head"><div>'+marker(symbol)+'<h2 id="modal-title">'+e(title)+'</h2></div><button type="button" class="icon-btn" data-action="close" aria-label="Закрыть" autofocus>'+icon('close',18)+'</button></header>'+body+'<div class="modal-actions">'+buttons+'</div></div>';
  modal.showModal();
}
function closeModal(){
  if(modal.open)modal.close();
}
modal.addEventListener('close',()=>{
  if(modalTrigger?.isConnected)modalTrigger.focus({preventScroll:true});
  modalTrigger=null;
});
function showPlace(index,trigger){
  const [title,type,body,target,symbol]=Lesson.places[index];
  const available=isOpen(target);
  const extra=index===2&&isOpen(3)?action('modal-mission','Диспетчерская','secondary','headset',3):'';
  showModal(title,'<div class="eyebrow">'+e(type)+'</div><p>'+e(body)+'</p>'+
    (available?'':'<p class="fine">'+e('Тема «'+Lesson.rewards[target][0]+'» откроется после предыдущей темы.')+'</p>'),
    action('close','Закрыть','secondary')+extra+(available?action('modal-mission',Base.teacher?'К игре':'К теме','','arrow',target):''),symbol,trigger);
}
async function setProjection(on){
  page.project=on;
  render();
  try {
    if(on&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
    if(!on&&document.fullscreenElement)await document.exitFullscreen();
  } catch {
    if(on)toast('Включён крупный режим. Полноэкранный просмотр ограничен браузером.');
  }
}
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement&&page.project){
    page.project=false;
    render();
  }
});
function tell(tone,text){
  page.feedback={tone,text};
  Base.save();
  render('feedback');
}
function success(index,text){
  if(doneCount(index)!==COUNT[index]){
    tell('good',text);
    return;
  }
  finish(index);
  page.feedback={tone:'good',text};
  render('mission-result');
  document.querySelector('[data-focus="mission-result"]')?.closest('.completion')?.scrollIntoView({block:'nearest'});
}
function decide(ok,explanation,error){
  if(page.advance)return;
  page.advance=ok;
  if(ok)Base.state.runs[page.mission].pending=explanation;
  tell(ok?'good':'bad',ok?explanation:error);
}
const missionActions={
  'house-type'(run,value){run.type=value;page.feedback=null;Base.save();render();},
  'house-select'(run,value){
    if(!Lesson.house[value])return;
    run.select=value;
    page.feedback=null;
    Base.save();
    render('house-object');
  },
  'house-next'(run){
    const next=Lesson.house.findIndex((_,i)=>!run.done.includes(i));
    if(next!==-1)missionActions['house-select'](run,next);
  },
  'house-answer'(run,value){
    const [name,kind,description]=Lesson.house[run.select];
    if(run.done.includes(run.select))return;
    if(value!==kind){tell('bad',description+' Выбери другую папку.');return;}
    run.done.push(run.select);
    success(0,name+' — '+(kind?'общее имущество.':'имущество собственника квартиры.')+' '+description);
  },
  'network-source'(run,value){
    if(!Lesson.services[value]||run.done.includes(value))return;
    run.select=run.select===value?null:value;
    page.feedback=null;
    Base.save();
    render(run.select===null?null:'network-target');
  },
  'network-link'(run,value){
    if(!Lesson.services[value]||run.done.includes(value))return;
    if(!Lesson.services[run.select]){tell('bad','Сначала выбери городскую службу.');return;}
    if(run.select!==value){tell('bad','Соединение не подошло. '+Lesson.services[run.select][3]);return;}
    run.done.push(value);
    run.select=null;
    success(1,Lesson.services[value][3]);
  },
  'role-match'(run,value){
    const role=Lesson.roles[value], answer=roleOrder[run.step];
    if(!role||answer===undefined||run.done.includes(value))return;
    if(value!==answer){tell('bad',role[2]+' Попробуй поручить эту работу другому участнику.');return;}
    run.done.push(value);
    run.select=value;
    run.step++;
    success(2,'Поручение принято: '+role[0]+'. '+role[2]);
  },
  'case-pick'(run){
    if(page.mission!==3||page.advance||!Lesson.incidents[run.step])return;
    run.picked=true;
    page.feedback=null;
    Base.save();
    render();
    root.querySelector('.dispatch-slot:not(:disabled)')?.focus();
  },
  'case-answer'(run,value){
    const row=Lesson.incidents[run.step];
    if(page.mission!==3||!row||page.advance)return;
    if(!run.picked){tell('bad','Сначала возьми заявку со стола.');return;}
    const accepted=value===row[3];
    if(!accepted)run.returned=(run.returned??0)+1;
    decide(accepted,row[4],'Заявка вернулась: эта служба не обслуживает указанный объект.');
  },
  'sort'(run,value){
    const row=Lesson.waste[run.step];
    const correct=value===row[1];
    run.streak=correct?(run.streak??0)+1:0;
    run.bestStreak=Math.max(run.bestStreak??0,run.streak);
    decide(correct,row[2],'Этот контейнер не подходит. Проверь, из чего сделан предмет.');
  },
  'budget-adjust'(run,value){
    const i=Math.floor(value/2), project=Lesson.projects[i];
    if(page.mission!==5||!project||run.accepted)return;
    const delta=value%2===1?50:-50;
    const amount=run.amount[i]+delta;
    if(amount<0||amount>project[1]+100||(delta>0&&evaluateBudget(run.amount).left<50))return;
    run.amount[i]=amount;
    page.feedback=null;
    Base.save();
    render();
  },
  'budget-commit'(run){
    const value=evaluateBudget(run.amount);
    if(!value.eligible){
      let text='Пока не выполнены цели по безопасности или комфорту. Сравни прогноз с целевыми значениями.';
      if(value.left<0)text='Ты превысил лимит. Сократи расходы и снова посмотри прогноз.';
      else if(!value.funded)text='Выдели средства на каждое из четырёх направлений.';
      tell('bad',text);return;
    }
    run.accepted=true;
    success(5,'План принят. Осталось '+value.left+' ед. Безопасность: '+value.safe+'%. Комфорт: '+value.comfort+'%.');
  },
  'talk-answer'(run,value){
    const row=Lesson.talks[run.step];
    decide(value===row[3],row[4],'Собеседник расстроился, и проблема осталась. Попробуй выбрать ответ, который помогает договориться безопасно.');
  },
  'advance'(run){
    if(!page.advance)return;
    page.advance=false;
    page.reveal=false;
    page.feedback=null;
    delete run.pending;
    delete run.picked;
    run.step++;
    if(doneCount(page.mission)===COUNT[page.mission]){
      success(page.mission,'Все задания выполнены.');
      return;
    }
    Base.save();
    render();
    const next=root.querySelector('.case-file,.sort-stage,.dialogue-person,.completion,.activity h2');
    if(next){next.setAttribute('tabindex','-1');next.focus({preventScroll:true});}
  },
  'quiz-answer'(run,value){
    run.answers.push(value);
    page.reveal=false;
    page.feedback=null;
    if(run.answers.length===Lesson.quiz.length)finish(7);
    Base.save();
    render();
    const heading=root.querySelector('.activity h2');
    if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
  },
  'quiz-skip'(run){missionActions['quiz-answer'](run,-1);},
  ...pilotMissionActions,
  ...districtGameActions,
};
function selectDistrictPlace(index){
  page.place=index;
  const panel=root.querySelector('.pilot-location');
  if(!panel){render('selected-place',false,null,true);return;}
  for(const zone of root.querySelectorAll('[data-map-zone]')){
    const active=Number(zone.dataset.value)===index;
    zone.classList.toggle('selected',active);
    zone.classList.toggle('suggested',index===null&&zone.dataset.value==='0');
    if(active)zone.setAttribute('aria-current','location');
    else zone.removeAttribute('aria-current');
  }
  const replaceFocus=panel.contains(document.activeElement);
  panel.innerHTML=districtLocation(index);
  const heading=panel.querySelector('[data-focus="selected-place"]');
  if(replaceFocus)heading.focus({preventScroll:true});
  else root.querySelector('.district-place-announce').textContent=heading.textContent;
  syncPageRoute();
}

const commonActions={
  'go':go, 'welcome-next':showWelcomeTour, 'welcome-finish':finishPupilWelcome, 'mission':openMission, 'practice':enterPractice, 'place':showPlace, 'close':closeModal,
  'theory-open'(index){openTheory(index,true);},
  'material-preview':openLibraryMaterial,
  'mark-topic'(index){
    if(Base.teacher||!validMission(index))return;
    const read=Base.pupil.readTopics;
    const position=read.indexOf(index);
    if(position===-1)read.push(index);
    else read.splice(position,1);
    Base.save();
    render();
    toast(position===-1?'Урок отмечен пройденным.':'Отметка снята.');
  },
  'pilot-place'(index){
    if(!Lesson.places[index])return;
    page.screen='home';
    selectDistrictPlace(index);
  },
  'authored-return'(){
    const id=page.authoredOrigin;
    page.authoredOrigin=null;
    if(id)window.DistrictStudio?.open(id);
    if(page.screen!=='authored')go('library');
  },
  'notifications'(_,trigger){
    openPupilNotices(trigger);
  },
  'buy'(value){
    if(page.screen!=='shop'||Base.teacher)return;
    const data=Base.pupil;
    const item=improvements.find(candidate=>candidate.id===value);
    const track=yardTracks.find(candidate=>candidate.id===item?.track);
    if(!track||yardNextUpgrade(track,data.purchases)!==item||score(data).coins<item.cost)return;
    data.purchases.push(value);
    data.purchasePrices[value]=item.cost;
    page.recentYardTrack=track.id;
    recordPupilNotice('upgrade',value);
    Base.save();
    render('yard-track-'+track.id);
    toast(item.title+' теперь во дворе.');
  },
  'view-upgrade'(value){
    if(value!=='yard'&&!Base.pupil.purchases.includes(value))return;
    page.place=7;
    go('home');
  },
  'yard-jump'(target){
    const heading=document.getElementById(target==='catalog'?'pilot-yard-catalog':'yard-now');
    heading?.focus({preventScroll:true});
    const section=target==='catalog'?heading?.parentElement:root.querySelector('.yard-overview-grid');
    section?.scrollIntoView({block:'start'});
  },
  'modal-mission'(value){closeModal();openMission(value);},
  'menu'(){
    page.menu=!page.menu;
    render();
    (page.menu?document.querySelector('.nav button'):document.querySelector('.menu-toggle'))?.focus();
  },
  'mode'(){
    const next=!Base.teacher;
    if(!next&&page.project)setProjection(false);
    Base.setMode(next);
    go(next?'teacher':'home');
  },
  'project'(){if(Base.teacher)setProjection(!page.project);},
  'slide'(value){if(Base.teacher&&value>=0&&value<TOTAL){page.slide=value;render();}},
  'teacher-topic'(value){
    if(Base.teacher&&value>=0&&value<TOTAL){page.slide=value;go('teacher');}
  },
  'reveal'(){if(Base.teacher){page.reveal=!page.reveal;page.feedback=null;render();}},
  'print'(){if(page.screen==='certificate'&&Base.pupil.date)window.print();},
  'retry'(value){
    Base.restart(value);
    clearTurn();
    render('heading',true);
  },
  'reset-dialog'(_,trigger){
    showModal('Сбросить прогресс?','<p>Результаты, монеты, улучшения и сертификат в этом браузере будут удалены.</p>',
      action('close','Отмена','secondary')+action('reset','Сбросить','danger','redo'),'redo',trigger);
  },
  'reset'(){
    closeModal();
    Base.reset();
    go('home');
    toast('Прогресс сброшен.');
  }
};
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action], [data-map-zone], [data-house-zone]');
  if(!button||button.disabled)return;
  if(button.hasAttribute('data-map-zone')){
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
  }
  const id=button.dataset.action;
  const raw=button.dataset.value;
  const value=raw!==undefined&&/^-?\d+$/.test(raw)?Number(raw):raw;
  if(Object.hasOwn(commonActions,id)){
    commonActions[id](value,button);
    return;
  }
  if(page.screen==='mission'&&Object.hasOwn(missionActions,id))missionActions[id](Base.state.runs[page.mission],value);
});
document.addEventListener('input',event=>{
  const target=event.target;
  if(target.id==='glossary-filter')document.getElementById('glossary-results').innerHTML=glossaryResults(target.value);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&page.menu&&!modal.open){page.menu=false;render();document.querySelector('.menu-toggle')?.focus();}
});
document.addEventListener('dragstart',event=>{
  if(event.target.closest('[data-case-ticket][draggable="true"]')){
    event.dataTransfer.setData('application/x-zhkh-ticket','case');
    event.dataTransfer.effectAllowed='move';
  }
  if(event.target.closest('.waste-item')){
    event.dataTransfer.setData('text/plain','lesson-waste');
    event.dataTransfer.effectAllowed='move';
  }
  const source=event.target.closest('[data-action="network-source"]:not(:disabled)');
  if(source){
    event.dataTransfer.setData('application/x-zhkh-network',source.dataset.value);
    event.dataTransfer.effectAllowed='link';
  }
});
const dropTargets='.bin:not(:disabled), .dispatch-slot:not(:disabled), [data-action="network-link"]:not(:disabled)';
document.addEventListener('dragover',event=>{
  const target=event.target.closest(dropTargets);
  if(!target)return;
  const type=target.matches('.bin')?'text/plain':target.matches('.dispatch-slot')?'application/x-zhkh-ticket':'application/x-zhkh-network';
  if(!event.dataTransfer.types.includes(type))return;
  event.preventDefault();
  target.classList.add('dragover');
});
document.addEventListener('dragleave',event=>event.target.closest(dropTargets)?.classList.remove('dragover'));
document.addEventListener('dragend',()=>document.querySelectorAll('.dragover').forEach(bin=>bin.classList.remove('dragover')));
document.addEventListener('drop',event=>{
  const target=event.target.closest(dropTargets);
  if(!target)return;
  target.classList.remove('dragover');
  if(target.matches('.bin')&&event.dataTransfer.getData('text/plain')==='lesson-waste'){
    event.preventDefault();
    target.click();
    return;
  }
  if(page.screen==='mission'&&page.mission===3&&target.matches('.dispatch-slot')&&event.dataTransfer.getData('application/x-zhkh-ticket')==='case'){
    event.preventDefault();
    Base.state.runs[3].picked=true;
    target.click();
    return;
  }
  const source=event.dataTransfer.getData('application/x-zhkh-network');
  if(page.screen!=='mission'||page.mission!==1||!target.matches('[data-action="network-link"]')||!(/^[0-4]$/.test(source)))return;
  const run=Base.state.runs[1];
  if(run.done.includes(Number(source)))return;
  event.preventDefault();
  run.select=Number(source);
  missionActions['network-link'](run,Number(target.dataset.value));
});

function readRoute(){
  const hash=location.hash;
  if(hash==='#lesson-materials'){
    if(page.screen!=='library'){
      Base.setMode(false);
      page.screen='library';
      render('heading',true);
      document.getElementById('lesson-materials')?.scrollIntoView();
    }
    return;
  }
  const [route, step, origin] = hash.startsWith('#/') ? hash.slice(2).split('/') : [];
  const aliases={games:'lessons',progress:'profile',record:'profile',rewards:'profile',brief:'theory'};
  const target=aliases[route] ?? Object.keys(districtRoutes).find(key=>districtRoutes[key]===route) ?? 'home';
  const onDistrict=page.screen==='home'&&Boolean(root.querySelector('.district-zones'));
  closeModal();
  if(noticePanel.open)noticePanel.close();
  if(materialDialog.open)closeMaterialPreview();
  clearTurn();
  page.menu=false;
  if(page.project&&target!=='teacher')void setProjection(false);
  Base.setMode(target==='teacher');
  page.screen=target==='authored'?'library':target==='map'?'home':target;
  if(target==='welcome')page.welcomeStep=step==='tour'?'tour':'profile';
  if(page.screen==='home'){
    const place=step&&Lesson.places[Number(step)-1]?Number(step)-1:null;
    if(onDistrict){selectDistrictPlace(place);return;}
    page.place=place;
  }
  if(target==='authored'&&step&&window.DistrictStudio){
    window.DistrictStudio.open(step);
    if(page.screen==='authored')return;
  }
  page.authoredOrigin=target==='mission'&&origin&&/^[a-z0-9-]+$/i.test(origin)?origin:null;
  if(target==='theory'||target==='mission'){
    const index=Number(step)-1;
    if(validMission(index)){
      page.mission=index;
      page.fromLibrary=target==='theory'&&route!=='brief';
      if(target==='mission'){
        page.screen=isOpen(index)?'mission':'lessons';
        const pending=Base.state.runs[index].pending;
        if(page.screen==='mission'&&typeof pending==='string'){
          page.advance=true;
          page.feedback={tone:'good',text:pending};
        }
      }
    }else page.screen=target==='theory'?'library':'lessons';
  }
  render('heading',true);
}

function routeChange(){
  if(location.hash===lastHash)return;
  lastHash=location.hash;
  restoringRoute=true;
  readRoute();
  restoringRoute=false;
}
window.addEventListener('hashchange',routeChange);
window.addEventListener('popstate',routeChange);
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  document.getElementById('content')?.focus();
});
restoringRoute=true;
if(location.hash)readRoute();
else if(shouldWelcomePupil()){
  page.screen='welcome';
  lastHash=routeHash();
  history.replaceState(null,'',lastHash);
  render();
}else render();
restoringRoute=false;
