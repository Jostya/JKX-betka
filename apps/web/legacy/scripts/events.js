"use strict";

const root=document.getElementById('app');
const modal=document.getElementById('modal');
const toastNode=document.getElementById('toast');
let toastTimer=0;
let modalTrigger=null;
const screens={home,map:mapScreen,lessons:lessonsScreen,theory:theoryScreen,mission:missionScreen,shop:shopScreen,gloss:glossaryScreen,awards:awardsScreen,profile:profileScreen,stats:statsScreen,certificate:certificateScreen,teacher:teacherScreen};
function render(focus=null,scroll=false,placeholder=null){
  const active = placeholder ?? document.activeElement;
  const oldAction=active?.dataset.action;
  const oldValue=active?.dataset.value;
  const begin=oldAction?Array.from(root.querySelectorAll('[data-action]')).filter(node=>node.dataset.action===oldAction&&node.dataset.value===oldValue).indexOf(active):-1;
  document.body.classList.toggle('teacher-project',page.project);
  root.innerHTML=sidebar()+
    (page.menu?'<button type="button" class="menu-shade" data-action="menu" aria-label="Закрыть меню" tabindex="-1"></button>':'')+
    '<div class="app-body">'+topbar()+'<main class="content" id="content" tabindex="-1">'+screens[page.screen]()+'</main></div>';
  if(scroll)window.scrollTo(0,0);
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
  if(screen==='theory'&&(Base.teacher||page.screen!=='mission'))return;
  page.menu=false;
  page.screen=screen;
  clearTurn();
  render('heading',true);
}
function openMission(index){
  if(!Number.isInteger(index)||index<0||index>=TOTAL||!isOpen(index))return;
  page.mission=index;
  const data=Base.state;
  data.current=index;
  data.began=true;
  Base.save();
  if(!Base.teacher){
    clearTurn();
    page.menu=false;
    page.screen='theory';
    render('heading',true);
    return;
  }
  enterPractice();
}
function enterPractice(){
  if(!Base.teacher&&page.screen!=='theory')return;
  const data=Base.state, index=page.mission;
  clearTurn();
  page.menu=false;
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
  document.querySelector('[data-focus="feedback"]')?.scrollIntoView({block:'nearest'});
}
function success(index,text){
  if(doneCount(index)===COUNT[index])finish(index);
  tell('good',text);
}
function decide(ok,explanation,error){
  if(page.advance)return;
  page.advance=ok;
  if(ok)Base.state.runs[page.mission].pending=explanation;
  tell(ok?'good':'bad',ok?explanation:error);
}
function budgetInput(target){
  const i=Number(target.dataset.budget), run=Base.state.runs[5];
  run.amount[i]=Number(target.value);
  Base.save();
  const v=evaluateBudget(run.amount);
  document.getElementById('amount-'+i).textContent=target.value;
  document.getElementById('budget-left').textContent=v.left+' ед.';
  document.getElementById('budget-sum').classList.toggle('bad',v.left<0);
  document.getElementById('budget-safe').textContent=v.safe+'%';
  document.getElementById('budget-comfort').textContent=v.comfort+'%';
  const bars=document.querySelectorAll('.activity-note progress');
  bars[0].value=v.safe;
  bars[1].value=v.comfort;
  const done=doneCount(5);
  document.getElementById('mission-progress-text').textContent=done+' / 4';
  document.querySelector('.progress-box progress').value=done;
}
const missionActions={
  'house-type'(run,value){run.type=value;page.feedback=null;Base.save();render();},
  'house-select'(run,value){run.select=value;page.feedback=null;Base.save();render();},
  'house-answer'(run,value){
    const [name,kind,desc]=Lesson.house[run.select];
    if(value!==kind){tell('bad','Подумай, кто пользуется этой частью дома. Попробуй ещё раз.');return;}
    if(!run.done.includes(run.select))run.done.push(run.select);
    success(0,name+' — '+(kind?'общее имущество.':'личное имущество.')+' '+desc);
  },
  'network-source'(run,value){run.select=value;page.feedback=null;Base.save();render();},
  'network-link'(run,value){
    if(run.select===null){tell('bad','Сначала выбери городскую службу слева.');return;}
    if(run.select!==value){tell('bad','Эти точки пока не соединены. Проверь назначение выбранной сети.');return;}
    if(!run.done.includes(value))run.done.push(value);
    run.select=null;
    success(1,Lesson.services[value][3]);
  },
  'role-select'(run,value){run.select=value;page.feedback=null;Base.save();render();},
  'role-match'(run){
    const answer=roleOrder[run.step];
    if(run.select!==answer){tell('bad','Эту задачу выполняет другой участник. Попробуй другое назначение.');return;}
    run.done.push(answer);
    run.step++;
    success(2,'Назначено: '+Lesson.roles[answer][0]+'. '+Lesson.roles[answer][2]);
  },
  'case-answer'(run,value){
    const row=Lesson.incidents[run.step];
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
    run.step++;
    if(doneCount(page.mission)===COUNT[page.mission])finish(page.mission);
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
  'quiz-skip'(run){missionActions['quiz-answer'](run,-1);}
};
const commonActions={
  'go':go, 'mission':openMission, 'practice':enterPractice, 'place':showPlace, 'close':closeModal,
  'buy'(value){
    if(page.screen!=='shop'||Base.teacher)return;
    const item=improvements.find(candidate=>candidate.id===value);
    const data=Base.pupil;
    if(!item||data.purchases.includes(value)||score(data).coins<item.cost)return;
    data.purchases.push(value);
    Base.save();
    render('upgrade-'+value);
    toast('Улучшение появилось на карте района.');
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
  const button=event.target.closest('button[data-action]');
  if(!button||button.disabled)return;
  const id=button.dataset.action;
  const raw=button.dataset.value;
  const value=raw!==undefined&&/^-?\d+$/.test(raw)?Number(raw):raw;
  if(Object.hasOwn(commonActions,id)){commonActions[id](value,button);return;}
  if(page.screen==='mission'&&Object.hasOwn(missionActions,id))missionActions[id](Base.state.runs[page.mission],value);
});
document.addEventListener('input',event=>{
  const target=event.target;
  if(target.id==='glossary-filter')document.getElementById('glossary-results').innerHTML=glossaryResults(target.value);
  if(page.screen==='mission'&&page.mission===5&&target.matches('input[data-budget]'))budgetInput(target);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&page.menu&&!modal.open){page.menu=false;render();document.querySelector('.menu-toggle')?.focus();}
});
document.addEventListener('dragstart',event=>{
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
const dropTargets='.bin:not(:disabled), [data-action="network-link"]:not(:disabled)';
document.addEventListener('dragover',event=>{
  const target=event.target.closest(dropTargets);
  if(!target)return;
  const type=target.matches('.bin')?'text/plain':'application/x-zhkh-network';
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
  const source=event.dataTransfer.getData('application/x-zhkh-network');
  if(page.screen!=='mission'||page.mission!==1||!target.matches('[data-action="network-link"]')||!(/^[0-4]$/.test(source)))return;
  const run=Base.state.runs[1];
  if(run.done.includes(Number(source)))return;
  event.preventDefault();
  run.select=Number(source);
  missionActions['network-link'](run,Number(target.dataset.value));
});
render();
