"use strict";

const STORAGE = 'school-zhkh-progress-v1';
const TOTAL = Lesson.rewards.length;
const STAT_LABELS = [['Комфорт','heart'],['Безопасность','shield'],['Чистота','leaf'],['Инфраструктура','building']];
const START_STATS = [30,35,28,32];
const BUDGET_LIMIT = 900;
const BUDGET_GOALS = {safety:75, comfort:60};
const improvements = [
  {id:'bench', title:'Скамейка у площадки', cost:15, icon:'bench', detail:'Место, где можно отдохнуть во дворе.', gains:[7,0,0,0], spot:[56,59]},
  {id:'lights', title:'Фонари вдоль дорожки', cost:30, icon:'sun', detail:'Освещают путь от площадки к дому.', gains:[0,8,0,4], spot:[52,57]},
  {id:'garden', title:'Клумбы во дворе', cost:35, icon:'tree', detail:'Цветы и зелень вокруг детской площадки.', gains:[6,0,0,0], spot:[61,63]},
  {id:'sorting', title:'Контейнеры для сортировки', cost:45, icon:'leaf', detail:'Отдельные ёмкости для бумаги, пластика и стекла.', gains:[0,0,10,5], spot:[64,66]}
];
const COUNT = [7,5,8,6,8,4,6,12];
const newRuns = () => [
  {done:[], select:0, type:'multi'},
  {done:[], select:null},
  {done:[], select:0, step:0},
  {step:0, returned:0}, {step:0, streak:0, bestStreak:0},
  {amount:[0,0,0,0], accepted:false},
  {step:0},
  {answers:[]}
];
const fresh = () => ({completed:[], studied:[], purchases:[], runs:newRuns(), budget:null, best:null, date:null, began:false, current:null});
const Base = (() => {
  let storageOK = true;
  let pupil = fresh();
  try {
    const stored=JSON.parse(localStorage.getItem(STORAGE));
    if(stored && Array.isArray(stored.completed) && Array.isArray(stored.runs) && stored.runs.length===TOTAL){
      pupil={...fresh(),...stored};
      pupil.completed=[...new Set(stored.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<TOTAL))];
      const studied=Array.isArray(stored.studied)?stored.studied:pupil.completed;
      pupil.studied=[...new Set(studied.filter(i=>Number.isInteger(i)&&i>=0&&i<TOTAL))];
      const savedPurchases=Array.isArray(stored.purchases)?stored.purchases:[];
      pupil.purchases=improvements.filter(item=>savedPurchases.includes(item.id)).map(item=>item.id);
      pupil.runs.forEach((entry,i)=>{if(!entry||typeof entry!=='object') pupil.runs[i]=newRuns()[i];});
    }
  } catch { storageOK=false; }
  let teacher=fresh();
  let teacherMode=false;
  const save = () => {
    try {localStorage.setItem(STORAGE,JSON.stringify(pupil));storageOK=true;}
    catch {storageOK=false;}
  };
  return {
    get state(){return teacherMode?teacher:pupil;}, get pupil(){return pupil;},
    get teacher(){return teacherMode;}, get storageOK(){return storageOK;},
    setMode(active){teacherMode=active;},
    save(){if(!teacherMode)save();},
    reset(){pupil=fresh();save();},
    restart(index){this.state.runs[index]=newRuns()[index];this.save();}
  };
})();
function score(data=Base.state) {
  let xp=0,coins=0;
  const stats=[...START_STATS];
  for(const index of data.completed){
    const reward=Lesson.rewards[index];
    xp+=reward[4];
    coins+=reward[5];
    let gains=reward[6];
    if(index===5&&data.budget){
      const [repair, yard, lights, care]=data.budget;
      gains=[Math.min(9,Math.floor((yard+care)/50)),Math.min(13,Math.floor((repair+lights)/44)),Math.min(10,Math.floor((yard+care)/42)),Math.min(16,Math.floor((repair+care)/39))];
    }
    gains.forEach((gain,i)=>{ stats[i]=Math.min(100,stats[i]+gain); });
  }
  for(const item of improvements){
    if(!data.purchases.includes(item.id))continue;
    coins-=item.cost;
    item.gains.forEach((gain,i)=>{stats[i]=Math.min(100,stats[i]+gain);});
  }
  let level=1;
  for(const threshold of Lesson.thresholds.slice(1))if(xp>=threshold)level++;
  return {xp,coins,stats,level,rank:Lesson.ranks[level-1]};
}
function isOpen(index){
  return Base.teacher || [0,1,5,6].includes(index) || Base.state.completed.includes(index-1) || Base.state.completed.includes(index);
}
function upcoming(){
  const data=Base.state, saved=data.current;
  if(Number.isInteger(saved)&&isOpen(saved)&&!data.completed.includes(saved))return saved;
  return Lesson.rewards.findIndex((_,index)=>!data.completed.includes(index));
}
function doneCount(index){
  const run=Base.state.runs[index];
  if(index<3)return run.done.length;
  if(index===5)return run.accepted?4:run.amount.filter(n=>n>0).length;
  if(index===7)return run.answers.length;
  return run.step;
}
function finish(index){
  const data=Base.state;
  if(index===7){
    const correct=data.runs[7].answers.filter((answer,i)=>answer===Lesson.quiz[i][2]).length;
    data.best=Math.max(data.best??0,correct);
  }
  const first=!data.completed.includes(index);
  if(first){
    data.completed.push(index);
    if(index===5)data.budget=[...data.runs[5].amount];
    if(index===7)data.date=Date.now();
  }
  Base.save();
  if(first&&!Base.teacher)toast('Награда «'+Lesson.rewards[index][3]+'» · +'+Lesson.rewards[index][4]+' XP · +'+Lesson.rewards[index][5]+' монет');
}
function evaluateBudget(values){
  const [repair,yard,lights,care]=values;
  const left=BUDGET_LIMIT-values.reduce((a,b)=>a+b,0);
  const safe=Math.min(100,Math.round(25+repair/7+lights/8));
  const comfort=Math.min(100,Math.round(23+yard/5+care/10+lights/15));
  const funded=values.every(n=>n>0);
  return {left, safe, comfort, funded,
    eligible:left>=0 && funded && safe>=BUDGET_GOALS.safety && comfort>=BUDGET_GOALS.comfort};
}
const gloss = [
  ['ЖКХ','Жилищно-коммунальное хозяйство. Система, которая помогает содержать жильё, получать ресурсы, обслуживать дворы и обращаться с отходами.'],
  ['МКД','Многоквартирный дом. У разных помещений могут быть разные собственники, а общие части обслуживаются для всего дома.'],
  ['Общее имущество','Части дома и оборудование, которые обслуживают несколько помещений. Примеры — крыша, лестницы, общие инженерные сети и лифт.'],
  ['УК','Управляющая компания. Организует управление и обслуживание дома по договору.'],
  ['ТСЖ и ТСН','ТСЖ — товарищество собственников жилья. Это разновидность товарищества собственников недвижимости (ТСН).'],
  ['ЖСК','Жилищно-строительный кооператив. Объединение, которое может управлять многоквартирным домом.'],
  ['Совет многоквартирного дома','Избранные собственники, которые представляют интересы дома в пределах своих полномочий и взаимодействуют с УК.'],
  ['РСО','Ресурсоснабжающая организация. Поставляет коммунальный ресурс, например воду, тепло, газ или электричество.'],
  ['Водоотведение','Приём и отведение сточных вод по канализационной сети.'],
  ['ТКО','Твёрдые коммунальные отходы. В быту это отходы потребления и вещи, утратившие свои свойства.'],
  ['Регоператор по ТКО','Организует вывоз, обработку и дальнейшее обращение с ТКО на своей территории.'],
  ['Капитальный ремонт','Крупные работы по восстановлению или замене частей общего имущества дома.'],
  ['Жилищная инспекция','Региональный орган государственного жилищного надзора.'],
  ['Прибор учёта','Счётчик. Помогает узнать объём потребления воды, электроэнергии, тепла или газа.'],
  ['Жилищная культура','Уважительное общение, забота об общем имуществе и участие в жизни дома.'],
  ['Аварийно-диспетчерская служба','Принимает заявки о неисправностях, регистрирует их и организует реагирование.']
];
function e(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
}
const navItems = [['home','map','Район'],['lessons','bolt','Миссии'],['library','book','Теория'],['shop','coins','Улучшения двора'],['awards','award','Награды'],['gloss','glossary','Словарь'],['profile','profile','Мой профиль']];
const page = {screen:'home', mission:0, slide:0, reveal:false, feedback:null, advance:false, menu:false, project:false, fromLibrary:false, authored:null};
const action = (id,label,variant='',symbol='',arg=null,disabled=false) =>
  '<button type="button" class="btn '+variant+'" data-action="'+id+'"'+(arg===null?'':' data-value="'+arg+'"')+(disabled?' disabled':'')+'>'+e(label)+(symbol?icon(symbol,17):'')+'</button>';
const tag = (name, symbol) => '<span class="chip">'+(symbol?icon(symbol,15):'')+e(name)+'</span>';
const marker = (symbol,size=19) => '<span class="marker-icon">'+icon(symbol,size)+'</span>';
const bar = (value,max,label) => '<progress value="'+value+'" max="'+max+'" aria-label="'+e(label)+'"></progress>';
const stepDots = (count,step) => '<div class="sequence" aria-label="Выполнено '+step+' из '+count+'">'+Array.from({length:count},(_,i)=>'<i class="'+(i<step?'done':i===step?'current':'')+'"></i>').join('')+'</div>';
const pageHead = (title,subtitle) => '<header class="page-head"><h1 data-focus="heading" tabindex="-1">'+e(title)+'</h1>'+(subtitle?'<p>'+e(subtitle)+'</p>':'')+'</header>';
const back = (target,label) => '<button type="button" class="back" data-action="go" data-value="'+target+'">'+icon('arrow',16)+e(label)+'</button>';
function choices(id,values,opts={}){
  return '<div class="choices'+(opts.two?' two':'')+'">'+values.map((v,i)=>{
    const checked=opts.chosen===i, good=opts.correct===i;
    const status=opts.show?(good?' correct':checked?' wrong':''):'';
    return '<button type="button" class="choice'+status+'" data-action="'+id+'" data-value="'+(opts.ids?.[i]??i)+'"'+(opts.disabled?' disabled':'')+(opts.pressed?' aria-pressed="'+checked+'"':'')+'><span class="choice-letter">'+(opts.icons?icon(opts.icons[i],15):'АБВГДЕЖЗ'[i])+'</span>'+e(v)+(status?'<span class="sr-only">'+(good?' Правильный ответ':' Выбранный неверный ответ')+'</span>':'')+'</button>';
  }).join('')+'</div>';
}
function feedback(defaultText){
  const note=page.feedback;
  return note||defaultText?'<div class="feedback '+(note?.tone??'')+'" role="status" tabindex="-1" data-focus="feedback">'+e(note?.text??defaultText)+'</div>':'';
}
function sequenceDay(){return new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'long',day:'numeric'}).format(new Date(Base.pupil.date));}
