"use strict";

const welcomeStops=[
  ['bolt','Миссии','Разгадай, как устроен дом, и заработай монеты.'],
  ['book','Уроки','Найди объяснения и материалы от учителя.'],
  ['bench','Мой двор','Потрать монеты на фонари, скамейки и другие улучшения.'],
];

function shouldWelcomePupil() {
  const {welcomeSeen,began,profile,completed,studied,purchases,readTopics}=Base.pupil;
  return !(welcomeSeen||began||profile.name||profile.grade||completed.length||
    studied.length||purchases.length||readTopics.length);
}

function domychGuideArt() {
  return `<img class="domych-guide-art" src="${new URL('domych-guide.webp',artRoot)}" width="172" height="172"
    alt="" draggable="false">`;
}

function welcomeProfileForm() {
  const {name,grade}=Base.pupil.profile;
  return `<h1 id="welcome-title" data-focus="heading" tabindex="-1">Как тебя зовут?</h1>
    <p class="welcome-intro">Привет! Я Домыч. Покажу тебе район Солнечный и помогу с первой миссией.</p>
    <form class="welcome-form" id="welcome-profile">
      <label for="welcome-name">Имя или ник</label>
      <input id="welcome-name" name="name" maxlength="32" autocomplete="off" placeholder="Например, Саша" value="${e(name??'')}" required>
      <fieldset class="welcome-grade">
        <legend>В каком ты классе?</legend>
        <div class="welcome-grade-options">
          ${pupilGrades.map(value=>`<label class="welcome-grade-option">
            <input type="radio" name="grade" value="${value}" aria-label="${value} класс"${Number(grade)===value?' checked':''} required>
            <span aria-hidden="true">${value}</span>
          </label>`).join('')}
        </div>
      </fieldset>
      <p class="welcome-hint">Имя и класс сохранятся в этом браузере.</p>
      <div class="welcome-actions">
        <button class="btn" type="submit">Дальше${icon('chevron',19)}</button>
        <button class="welcome-text-button" type="button" data-action="welcome-next">Пропустить</button>
      </div>
    </form>`;
}

function welcomeTour() {
  const name=String(Base.pupil.profile.name??'').trim();
  return `<h1 id="welcome-title" data-focus="heading" tabindex="-1">${name?`${e(name)}, добро пожаловать!`:'Добро пожаловать!'}</h1>
    <p class="welcome-intro">Выбирай места на карте и узнавай, как люди заботятся о доме и дворе.</p>
    <ul class="welcome-stops">
      ${welcomeStops.map(([symbol,title,description])=>`<li>${marker(symbol,21)}
        <div><h2>${title}</h2><p>${description}</p></div></li>`).join('')}
    </ul>
    <div class="welcome-actions">
      ${action('welcome-finish','Начать осмотр дома','','chevron','mission')}
      ${action('welcome-finish','Открыть карту','secondary','','map')}
    </div>
    <button class="welcome-text-button welcome-back" type="button" data-action="go" data-value="welcome">${icon('arrow',17)} Назад</button>`;
}

function pupilWelcomeScreen() {
  const tour=page.welcomeStep==='tour';
  return `<section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-main">
      <p class="welcome-step">Знакомство <span>${tour?'2':'1'} из 2</span></p>
      ${tour?welcomeTour():welcomeProfileForm()}
    </div>
    <figure class="welcome-visual">
      <div class="welcome-image">
        ${tour?Art.house():Art.district()}
        ${domychGuideArt()}
      </div>
      <figcaption class="welcome-visual-caption">
        ${icon(tour?'key':'map',25)}
        <div><p>${tour?'Первая миссия':'Карта района'}</p><strong>${tour?'Осмотр дома':'Район Солнечный'}</strong></div>
      </figcaption>
    </figure>
  </section>`;
}

function showWelcomeTour() {
  page.screen='welcome';
  page.welcomeStep='tour';
  render('heading',true);
}

function finishPupilWelcome(target) {
  if(page.screen!=='welcome'||Base.teacher)return;
  Base.pupil.welcomeSeen=true;
  Base.save();
  if(target==='mission'){
    openMission(0);
  }else{
    page.place=null;
    go('home');
  }
}

document.addEventListener('submit',event=>{
  if(event.target.id!=='welcome-profile'||Base.teacher)return;
  event.preventDefault();
  const name=event.target.elements.namedItem('name');
  if(!name.value.trim()){
    name.setCustomValidity('Введи имя или ник.');
    name.reportValidity();
    return;
  }
  savePupilIdentity(new FormData(event.target));
  Base.save();
  showWelcomeTour();
});
document.addEventListener('input',event=>{
  if(event.target.id==='welcome-name')event.target.setCustomValidity('');
});
