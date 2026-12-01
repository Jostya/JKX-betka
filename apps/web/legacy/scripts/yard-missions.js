"use strict";

const yardPathRepair = { slot: 0, name: 'Ремонт дорожки', symbol: 'wrench', target: 300, need: 'Трещины и лужи у подъезда', ready: 'Все дорожки во дворе переложили. Даже после дождя удобно дойти до подъезда, скамеек и площадки.' };
const pilotJars = [
  yardPathRepair,
  { slot: 2, name: 'Свет на дорожке', symbol: 'sun', upgrade: 'lights-2', target: 300, need: 'Вечером на тропинке темно', ready: 'Вечером видно дорожки, вход в дом и границы игровой площадки.' },
  { slot: 1, name: 'Игровая площадка', symbol: 'home', upgrade: 'play-2', target: 300, need: 'Старые качели сняли', ready: 'У детей снова есть качели и горка.' },
  { slot: 3, name: 'Клумбы', symbol: 'tree', upgrade: 'garden-2', target: 200, need: 'Сад у входа поредел', ready: 'Клумбы и аккуратные кусты появились по всему двору.' },
];
const yardRepairFunded = amounts => amounts?.[yardPathRepair.slot]>=yardPathRepair.target;
const yardFundSlot = -1;
const yardFund = { slot: yardFundSlot, name: 'Общая касса', symbol: 'coins' };
const yardTokenSize = 100;
const yardTokenFormat = new Intl.NumberFormat('ru', { maximumFractionDigits: 2 });
const yardBudgetValue = amount => yardTokenFormat.format(amount / yardTokenSize);
const yardDestinations = [yardFund, ...pilotJars];

function yardBudgetOutcome(amounts) {
  const rows=pilotJars.map(item=>{
    const assigned=amounts[item.slot];
    return {...item,assigned,funded:assigned>=item.target,excess:Math.max(0,assigned-item.target)};
  });
  const urgent=rows.filter(item=>item.slot===0||item.slot===2);
  const protectedRoutes=urgent.filter(item=>item.funded).length;
  const reserve=BUDGET_LIMIT-amounts.reduce((sum,amount)=>sum+amount,0);
  const stranded=rows.reduce((sum,item)=>sum+(item.funded?item.excess:item.assigned),0);
  return {rows, reserve, stranded, title:protectedRoutes===2?'Жители поддержали план':
    protectedRoutes===1?'Мнения жителей разделились':'Жители просят переделать план'};
}

function yardBudgetTokens(run) {
  const left = Math.max(0, BUDGET_LIMIT - run.amount.reduce((sum, amount) => sum + amount, 0));
  const amounts = [left, ...run.amount];
  if (Array.isArray(run.yardTokens) &&
      amounts.every((amount, index) => amount === run.yardTokens.reduce((sum, token) => sum + (token.slot === index - 1 ? token.value : 0), 0))) {
    return run.yardTokens;
  }
  return amounts.flatMap((amount, index) => Array.from({ length: Math.ceil(amount / yardTokenSize) }, (_, i) => ({
    value: Math.min(yardTokenSize, amount - i * yardTokenSize),
    slot: index - 1,
  })));
}

function yardBudgetToken({ value }, index, run, vessel) {
  const label = yardBudgetValue(value);
  if (run.accepted) return '<span class="yard-token" aria-hidden="true">' + label + '</span>';
  return '<button class="yard-token" type="button" data-action="yard-budget-select" data-value="' + index +
    '" data-focus="yard-token-' + index + '" data-yard-drag="' + index + '" aria-pressed="' + (run.yardSelected === index) +
    '" aria-label="' + e('Жетон ' + label + ' · ' + vessel.name) + '" title="' + e('Переместить жетон из «' + vessel.name + '»') + '">' +
    label + '</button>';
}

function yardBudgetVessel(vessel, tokens, run) {
  const { slot, name, symbol, target } = vessel;
  const coins = tokens.flatMap((token, index) => token.slot === slot ? [yardBudgetToken(token, index, run, vessel)] : []);
  const amount = tokens.reduce((sum, token) => token.slot === slot ? sum + token.value : sum, 0);
  const selected = tokens[run.yardSelected];
  const available = selected && selected.slot !== slot && !run.accepted;
  const funds = slot === yardFundSlot;
  const complete = target && amount >= target;
  const className = 'yard-vessel' + (funds ? ' yard-vessel-fund' : '') + (complete ? ' is-funded' : '');
  const goal = target ? ' / ' + yardBudgetValue(target) : '';
  const heading = icon(complete ? 'check' : symbol, funds ? 23 : 21) +
    '<span class="yard-vessel-name">' + e(name) + '</span><strong>' + yardBudgetValue(amount) + goal + '</strong>';
  return '<section class="' + className + '" aria-label="' + e(name) + '"' +
    (!run.accepted ? ' data-yard-drop="' + slot + '"' : '') + '>' +
    (run.accepted ? '<div class="yard-vessel-heading">' + heading + '</div>' :
      '<button class="yard-vessel-heading" type="button" data-action="yard-budget-move" data-value="' + slot +
      '" data-focus="yard-slot-' + slot + '" aria-disabled="' + Boolean(selected && !available) + '" aria-label="' +
      e((available ? 'Переместить жетон сюда. ' : '') + name + ' · ' + yardBudgetValue(amount) + goal + ' жет.') + '">' + heading + '</button>') +
    (target ? '<p class="yard-vessel-need">'+e(vessel.need)+'</p><progress value="' + Math.min(amount, target) + '" max="' + target + '" aria-label="' + e(name + ' · собрано') + '"></progress>' : '') +
    '<div class="yard-vessel-tokens">' + coins.join('') + (coins.length ? '' : '<span aria-hidden="true" class="yard-vessel-empty">—</span>') + '</div></section>';
}

function yardBudgetPicture(ready) {
  const description=ready.length?'Работы в плане: '+ready.map(item=>item.name.toLocaleLowerCase('ru')).join(', ')+'.':'Двор до работ.';
  return '<figure class="yard-budget-picture"><div class="yard-budget-image-window">'+
    pilotYardScene(ready.flatMap(item=>item.upgrade?[item.upgrade]:[]),{repair:ready.some(item=>item.slot===yardPathRepair.slot),label:description})+
    '</div><figcaption aria-live="polite"><strong>Прогноз двора</strong><span>'+e(description)+'</span></figcaption></figure>';
}

function yardBudgetReport(outcome) {
  const legacy=outcome===null;
  const title=legacy?'План прошлого собрания сохранён':outcome.title;
  return `<section class="yard-budget-report" aria-labelledby="yard-budget-result">
    <h3 id="yard-budget-result" tabindex="-1" data-focus="yard-budget-result">${e(title)}</h3>
    ${legacy?'<p>Попробуй новый сценарий, чтобы узнать реакцию жителей на свой выбор.</p>':`
    <ul>${outcome.rows.map(item=>`<li>${icon(item.funded?'check':'close',17)}
      <div><strong>${e(item.name)}</strong><p>${e(item.funded?item.ready:
        item.assigned?'На работы не хватило '+yardBudgetValue(item.target-item.assigned)+' жет. '+item.need+'.':
        'В этот раз отложили. '+item.need+'.')}</p></div></li>`).join('')}</ul>
    <p><strong>В резерве ${yardBudgetValue(outcome.reserve)} жет.</strong>
      ${outcome.stranded?' Ещё '+yardBudgetValue(outcome.stranded)+' жет. распределены сверх цены работ или на работы, которые пока не оплачены целиком.':''}</p>`}
    ${action('retry','Составить другой план','secondary','','5')}</section>`;
}

function pilotBudgetGame(run) {
  const tokens = yardBudgetTokens(run);
  const outcome = yardBudgetOutcome(run.amount);
  const ready = outcome.rows.filter(item=>item.funded);
  const selected = tokens[run.yardSelected];
  const message = selected ? 'Жетон ' + yardBudgetValue(selected.value) + ' выбран. Куда положим?' :
    'Перетащи жетон или нажми на него, а затем на копилку.';
  return '<section class="surface activity yard-budget" aria-label="Распределение средств">' +
    '<div class="yard-budget-work"><header><h2>Собрание перед осенью</h2><p>' +
    'У подъезда разбита дорожка, на прогулочной тропинке вечером темно, а старые качели сняли. Соседи ещё просят обновить цветники. В кассе 9 жетонов, на всё нужно 11. Реши, что сделать сейчас и что отложить.</p></header>' +
    (run.accepted ? yardBudgetReport(run.yardBudgetScenario===1?outcome:null) :
    yardBudgetVessel(yardFund, tokens, run) +
    '<div class="yard-budget-jars">' + pilotJars.map(item => yardBudgetVessel(item, tokens, run)).join('') + '</div>' +
    '<p class="yard-budget-note" role="status" data-focus="yard-budget-note" tabindex="-1">' + e(message) + '</p>' +
    feedback(null) + action('pilot-budget-accept', 'Показать план жителям', '', 'check')) +
    '</div>' + yardBudgetPicture(ready) + '</section>';
}

function yardMoveToken(run, tokenIndex, slot) {
  const tokens = yardBudgetTokens(run);
  const token = tokens[tokenIndex];
  if (run.accepted || !token || !yardDestinations.some(destination => destination.slot === slot) || token.slot === slot) return;
  if (token.slot >= 0) run.amount[token.slot] -= token.value;
  if (slot >= 0) run.amount[slot] += token.value;
  run.yardTokens = tokens.map((item, index) => index === tokenIndex ? { ...item, slot } : item);
  delete run.yardSelected;
  clearTurn();
  Base.save();
  render('yard-token-' + tokenIndex);
}

const pilotTalkScenes = [
  {
    title: 'У подъезда тесно',
    messages: [
      ['Мира', 'Велосипеды у двери. Соседка с коляской еле проехала.'],
      ['Даня', 'Мой велосипед тоже там. Больше некуда пристегнуть.'],
    ],
    options: [
      { line: 'Кому ещё нужно место для велосипеда? Давайте найдём его вместе.', speaker: 'Даня', reply: 'У соседей с третьего этажа тоже два. Давайте поищем место для всех.', works: true },
      { line: 'Пусть все убирают велосипеды домой.', speaker: 'Даня', reply: 'У нас в квартире тесно, а на лестнице они помешают другим соседям.' },
      { line: 'Давайте просто отодвинем велосипеды.', speaker: 'Мира', reply: 'Сейчас проход освободится, но завтра велосипеды снова будут у двери.', archived: true },
    ],
  },
  {
    title: 'Ищем место',
    messages: [['Даня', 'Вот два места: у самой двери и чуть дальше, возле ограды. Где лучше поставить стойку?']],
    options: [
      { line: 'У двери, чтобы не идти лишние шаги.', speaker: 'Мира', reply: 'Тогда коляска снова упрётся в велосипеды. Посмотри, где проходит дорожка.' },
      { line: 'У ограды. Дорожка к подъезду останется свободной.', speaker: 'Мира', reply: 'Да, тут велосипеды не задевают прохожих, и до дома близко.', works: true },
      { line: 'Посмотрим, где вдоль ограды хватит места для всех.', speaker: 'Даня', reply: 'Хорошо, проверим, чтобы ничего не выступало на дорожку.', works: true, archived: true },
    ],
  },
  {
    title: 'Решаем вместе',
    messages: [['Мира', 'У ограды места хватает. Стойка будет общей, как договоримся с жителями?']],
    options: [
      { line: 'Покажем место соседям и запишем, о чём договорились.', speaker: 'Даня', reply: 'Договорились. Покажем, где стойка, и вместе проверим, что проход свободен.', works: true },
      { line: 'Согласуем пробное место с соседями.', speaker: 'Мира', reply: 'Хорошо. Попробуем и вместе проверим проход.', works: true, archived: true },
      { line: 'Поставим её сегодня, пока место свободно.', speaker: 'Даня', reply: 'Стойкой будут пользоваться все. Соседи ещё не знают, где и что мы хотим поставить.' },
    ],
  },
];

const pilotTalkStep = run => Math.min(pilotTalkScenes.length, Math.floor(run.step / 2));
const yardTalkMessage = ([speaker, line], focus = false) =>
  '<li class="yard-talk-message' + (speaker === 'Ты' ? ' is-mine' : '') + '"' +
  (focus ? ' role="status" data-focus="feedback" tabindex="-1"' : '') + '><b>' + e(speaker) + '</b><p>' + e(line) + '</p></li>';

function yardTalkExchange(scene, answer, focus) {
  return answer ? yardTalkMessage(['Ты', answer.line]) + yardTalkMessage([answer.speaker, answer.reply], focus) : '';
}

function pilotTalkGame(run) {
  const step = pilotTalkStep(run);
  const scene = pilotTalkScenes[step];
  const answer = scene?.options[run.pilotAnswer];
  const last = step === pilotTalkScenes.length - 1;
  const prior = pilotTalkScenes.slice(0, step).map((finished, index) => finished.messages.map(line => yardTalkMessage(line)).join('') +
    yardTalkExchange(finished, finished.options[run.yardTalkLog?.[index]], false)).join('');
  const portrait = scene ? 'pilot-talk.webp' : 'yard-talk-finished.webp';
  const alt = scene ? 'Мира и Даня с велосипедами у подъезда' : 'Велосипеды стоят у ограды, дорожка к подъезду свободна';
  return '<section class="surface activity yard-talk" aria-label="Разговор жителей">' +
    '<figure class="yard-talk-picture"><img src="' + new URL(portrait, artRoot).href + '" alt="' + alt +
    '" width="768" height="512"><figcaption>' + (scene ? 'У подъезда' : 'Велосипедам нашли место') + '</figcaption></figure>' +
    '<div class="yard-talk-work"><h2 data-focus="pilot-talk-step" tabindex="-1">' + e(scene?.title ?? 'Соседи договорились') + '</h2>' +
    (prior ? '<details class="yard-talk-history"><summary>Предыдущие реплики</summary><ol aria-label="История разговора">' + prior + '</ol></details>' : '') +
    (scene ? '<ol class="yard-talk-dialogue" aria-label="Реплики">' +
      scene.messages.map(line => yardTalkMessage(line)).join('') + yardTalkExchange(scene, answer, true) + '</ol>' +
      (page.advance ? action('pilot-talk-next', last ? 'Увидеть результат' : 'Продолжить разговор') :
        '<div class="yard-talk-replies" role="group" aria-label="Твоя реплика"><p>' + (answer ? 'Что скажешь теперь?' : 'Твоя реплика') + '</p>' +
        scene.options.map((option, index) => option.archived ? '' :
          '<button class="yard-talk-reply" type="button" data-action="pilot-talk-answer" data-value="' + index + '"' +
          (index === run.pilotAnswer ? ' disabled' : '') + '>' + icon('chat', 19) + '<span>' + e(option.line) + '</span></button>').join('') + '</div>') :
      '<div class="yard-talk-result">' + icon('check', 22) + '<p>Жители договорились проверить место у ограды. Так стойка будет рядом с домом, а проход к подъезду останется свободным.</p></div>') + '</div></section>';
}

const pilotMissionActions = {
  'yard-budget-select'(run, index) {
    if (page.mission !== 5 || run.accepted || !yardBudgetTokens(run)[index]) return;
    if (run.yardSelected === index) delete run.yardSelected;
    else run.yardSelected = index;
    clearTurn();
    Base.save();
    render();
  },
  'yard-budget-move'(run, slot) {
    if (page.mission !== 5 || run.accepted) return;
    if (run.yardSelected === undefined) {
      tell('bad', 'Сначала нажми на жетон, который хочешь переместить.');
      return;
    }
    yardMoveToken(run, run.yardSelected, slot);
  },
  'pilot-budget-accept'(run) {
    if (page.mission !== 5 || run.accepted) return;
    if (!run.amount.some(Boolean)) return tell('bad','Распредели хотя бы один жетон, чтобы показать жителям свой план.');
    run.accepted = true;
    run.yardBudgetScenario=1;
    if (yardRepairFunded(run.amount)) Base.state.yardPathsRepaired=true;
    delete run.yardSelected;
    finish(5);
    clearTurn();
    render('yard-budget-result');
    root.querySelector('[data-focus="yard-budget-result"]')?.scrollIntoView({block:'nearest'});
  },
  'pilot-talk-answer'(run, value) {
    const answer = pilotTalkScenes[pilotTalkStep(run)]?.options[value];
    if (page.mission !== 6 || page.advance || !answer || answer.archived) return;
    run.pilotAnswer = value;
    decide(Boolean(answer.works), answer.reply, answer.reply);
  },
  'pilot-talk-next'(run) {
    const step = pilotTalkStep(run);
    if (page.mission !== 6 || !page.advance || step >= pilotTalkScenes.length) return;
    run.yardTalkLog ??= [];
    if (Number.isInteger(run.pilotAnswer)) run.yardTalkLog[step] = run.pilotAnswer;
    delete run.pilotAnswer;
    delete run.pending;
    clearTurn();
    run.step = Math.min(COUNT[6], (step + 1) * 2);
    if (doneCount(6) === COUNT[6]) {
      success(6, 'Договорились о велопарковке и свободном проходе.');
      return;
    }
    Base.save();
    render('pilot-talk-step');
  },
};

let yardDrag = null;
let yardDragEnded = 0;

function yardDropTarget(event) {
  return document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-yard-drop]');
}

function yardClearDrag() {
  yardDrag?.target?.classList.remove('yard-drop-hover');
  yardDrag?.source.classList.remove('is-dragging');
  yardDrag?.ghost?.remove();
  yardDrag = null;
}

document.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || page.screen !== 'mission' || page.mission !== 5) return;
  yardDragEnded = 0;
  const source = event.target.closest('[data-yard-drag]');
  if (source) yardDrag = { source, pointer: event.pointerId, x: event.clientX, y: event.clientY };
});

document.addEventListener('pointermove', event => {
  const drag = yardDrag;
  if (!drag || drag.pointer !== event.pointerId) return;
  if (!drag.source.isConnected) { yardClearDrag(); return; }
  if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
  if (!drag.ghost) {
    drag.source.setPointerCapture?.(event.pointerId);
    drag.source.classList.add('is-dragging');
    drag.ghost = document.createElement('span');
    drag.ghost.className = 'yard-token yard-token-ghost';
    drag.ghost.textContent = drag.source.textContent;
    drag.ghost.setAttribute('aria-hidden', 'true');
    document.body.append(drag.ghost);
  }
  drag.ghost.style.transform = 'translate(' + event.clientX + 'px,' + event.clientY + 'px) translate(-50%,-50%)';
  drag.target?.classList.remove('yard-drop-hover');
  const target = yardDropTarget(event);
  drag.target = target === drag.source.closest('[data-yard-drop]') ? null : target;
  drag.target?.classList.add('yard-drop-hover');
});

document.addEventListener('pointerup', event => {
  const drag = yardDrag;
  if (!drag || drag.pointer !== event.pointerId) return;
  const target = drag.ghost && yardDropTarget(event);
  yardClearDrag();
  if (!drag.source.isConnected || page.screen !== 'mission' || page.mission !== 5) return;
  const run = Base.state.runs[5];
  const tokenIndex = Number(drag.source.dataset.yardDrag);
  if (!drag.ghost) {
    if (event.pointerType === 'touch' && event.target === drag.source) {
      yardDragEnded = performance.now() + 350;
      pilotMissionActions['yard-budget-select'](run, tokenIndex);
    }
    return;
  }
  yardDragEnded = performance.now() + 350;
  if (target) yardMoveToken(run, tokenIndex, Number(target.dataset.yardDrop));
});

document.addEventListener('pointercancel', event => {
  if (yardDrag?.pointer === event.pointerId) yardClearDrag();
});

document.addEventListener('click', event => {
  if (event.detail && performance.now() < yardDragEnded && event.target.closest('.yard-budget')) {
    yardDragEnded = 0;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || page.screen !== 'mission' || page.mission !== 5) return;
  const run = Base.state.runs[5];
  if (run.yardSelected === undefined) return;
  delete run.yardSelected;
  clearTurn();
  Base.save();
  render('yard-budget-note');
});
