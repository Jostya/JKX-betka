"use strict";

const profileAvatars = { key:'Ключ', home:'Дом', sun:'Солнце', leaf:'Лист' };
const pupilGrades = Array.from({length:11},(_,i)=>i+1);
const noticePanel = document.getElementById('notice-drawer');
let noticeTrigger = null;

function profileAvatar(id) {
  return Object.hasOwn(profileAvatars,id) ? id : 'key';
}

function pupilName() {
  const {name}=Base.pupil.profile;
  return typeof name==='string' && name.trim() ? name.trim() : 'Ученик района';
}

function recordPupilNotice(kind, value, title) {
  const id=kind+'-'+value;
  const entries=Base.pupil.notices;
  if(entries.some(entry=>entry?.id===id))return;
  entries.push({id,kind,value,title,date:Date.now()});
  if(kind==='lesson')Base.savePupil();
}

function announcePilotLesson(title, id) {
  recordPupilNotice('lesson',id,title);
}

function pupilNotices() {
  const data=Base.pupil;
  const saved=data.notices.filter(entry=>entry && ['mission','upgrade','lesson'].includes(entry.kind));
  const legacy=data.completed.map(index=>({id:'mission-'+index,kind:'mission',value:index}));
  legacy.push(...data.purchases.map(id=>({id:'upgrade-'+id,kind:'upgrade',value:id})));
  try {
    const previous=localStorage.getItem('school-zhkh-latest-lesson');
    if(previous)legacy.push({id:'old-lesson',kind:'lesson',title:previous});
  } catch { }
  const recorded=new Set(saved.map(entry=>entry.id));
  return [...legacy.filter(entry=>!recorded.has(entry.id)),...saved].reverse();
}

function unreadPupilNotices() {
  const seen=new Set(Base.pupil.seenNotices);
  return pupilNotices().filter(entry=>!seen.has(entry.id));
}

function pupilNoticeRow(entry, unseen) {
  let title, description, glyph;
  if(entry.kind==='mission'){
    const reward=Lesson.rewards[entry.value];
    if(!reward)return '';
    title=reward[3];
    description='Миссия пройдена. Награда — '+pilotYardCoins(reward[5])+'.';
    glyph='award';
  }else if(entry.kind==='upgrade'){
    const item=improvements.find(candidate=>candidate.id===entry.value);
    if(!item)return '';
    title=item.title;
    description='Улучшение появилось во дворе.';
    glyph=item.icon;
  }else{
    title=entry.title;
    description=entry.id==='old-lesson'?'Урок доступен в библиотеке.':'Новый урок в библиотеке.';
    glyph='book';
  }
  const date=Number.isFinite(entry.date)?new Intl.DateTimeFormat('ru',{day:'numeric',month:'long'}).format(entry.date):'';
  return `<li class="notice-row${unseen?' unread':''}">${marker(glyph,20)}<div>
    <strong>${e(title)}</strong><p>${e(description)}</p>
    ${date?`<time datetime="${new Date(entry.date).toISOString()}">${e(date)}</time>`:''}</div>
    ${unseen?'<span class="notice-row-dot"><span class="sr-only">Новое</span></span>':''}</li>`;
}

function openPupilNotices(trigger) {
  noticeTrigger=trigger;
  const seen=new Set(Base.pupil.seenNotices);
  const rows=pupilNotices();
  noticePanel.innerHTML=`<header class="notice-head"><h2 id="notice-title">Уведомления</h2>
    <button class="pilot-icon" type="button" data-notice-close aria-label="Закрыть уведомления" autofocus>${icon('close',22)}</button></header>
    ${rows.length?`<ul class="notice-list">${rows.map(entry=>pupilNoticeRow(entry,!seen.has(entry.id))).join('')}</ul>`:
      `<div class="notice-empty">${marker('bell',26)}<h3>Пока тихо</h3><p>Здесь появятся награды, улучшения двора и новые уроки.</p></div>`}`;
  noticePanel.showModal();
  Base.pupil.seenNotices=rows.map(entry=>entry.id);
  Base.save();
  trigger.querySelector('.notice-dot')?.remove();
  trigger.setAttribute('aria-label','Уведомления');
}

noticePanel.addEventListener('click',event=>{
  if(event.target===noticePanel || event.target.closest('[data-notice-close]'))noticePanel.close();
});
noticePanel.addEventListener('close',()=>{
  if(noticeTrigger?.isConnected)noticeTrigger.focus({preventScroll:true});
  noticeTrigger=null;
});

function pupilGradeOptions(grade) {
  return pupilGrades.map(value=>
    `<option value="${value}"${Number(grade)===value?' selected':''}>${value} класс</option>`).join('');
}

function savePupilIdentity(fields) {
  const name=String(fields.get('name')??'').trim().slice(0,32);
  const grade=Number(fields.get('grade'));
  Base.pupil.profile.name=name;
  Base.pupil.profile.grade=Number.isInteger(grade)&&grade>=1&&grade<=11?String(grade):'';
}

function profileSettings() {
  const {name,grade,avatar}=Base.pupil.profile;
  return `<details class="pilot-profile-settings" ${page.profileSettingsOpen?'open':''}><summary>Настройки профиля</summary>
    <form class="pupil-settings-form" id="pupil-settings">
      <label>Имя или ник<input name="name" maxlength="32" autocomplete="off" value="${e(name??'')}"></label>
      <label>Класс<select name="grade"><option value="">Не указан</option>${pupilGradeOptions(grade)}</select></label>
      <fieldset><legend>Значок профиля</legend><div class="pupil-avatars">${Object.entries(profileAvatars).map(([id,label])=>
        `<label><input type="radio" name="avatar" value="${id}"${profileAvatar(avatar)===id?' checked':''}>
          <span>${icon(id,22)}${e(label)}</span></label>`).join('')}</div></fieldset>
      <button type="submit" class="btn" data-focus="profile-save">Сохранить</button>
    </form>
    <div class="profile-storage"><p>${Base.storageOK?'Профиль и прогресс хранятся в этом браузере.':'Сохранение в этом браузере недоступно.'}</p>
    ${action('reset-dialog','Сбросить прогресс','danger','redo')}</div>
  </details>`;
}

document.addEventListener('submit',event=>{
  if(event.target.id!=='pupil-settings'||Base.teacher)return;
  event.preventDefault();
  const fields=new FormData(event.target);
  savePupilIdentity(fields);
  Base.pupil.profile.avatar=profileAvatar(fields.get('avatar'));
  Base.save();
  page.profileSettingsOpen=true;
  render('profile-save');
  toast(Base.storageOK?'Настройки сохранены.':'Настройки применены до закрытия страницы.');
});
