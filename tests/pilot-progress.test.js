import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function loadPilot(saved) {
  const localStorage = new Map(saved ? [['school-zhkh-progress-v1', JSON.stringify(saved)]] : []);
  const sandbox = vm.createContext({
    icon: () => '',
    localStorage: {
      getItem: key => localStorage.get(key) ?? null,
      setItem: (key, value) => localStorage.set(key, value),
    },
  });
  for (const name of ['content', 'game', 'district']) {
    const script = readFileSync(new URL('../apps/web/legacy/scripts/' + name + '.js', import.meta.url), 'utf8');
    vm.runInContext(script, sandbox);
  }
  return script => vm.runInContext(script, sandbox);
}

test('карта и каталог используют прежние идентификаторы всех шести доступных миссий', () => {
  const run = loadPilot();
  assert.equal(run('Object.keys(pilotMissions).join(",")'), '0,1,3,4,5,6');
  assert.equal(run('Object.keys(pilotMissions).every(index => isOpen(Number(index)))'), true);
  assert.equal(run('pilotGroups.every(group => group.missions.every(index => Object.hasOwn(pilotMissions,index)))'), true);
  assert.equal(run('districtMapAreas.length'), run('Lesson.places.length'));
});

test('из «Моего дома» открываются все миссии в порядке каталога без повторов', () => {
  const run = loadPilot({ studied: [0, 3], completed: [0], runs: Array(8).fill(null) });
  const home = run('districtLocation(0)');
  const ids = [...home.matchAll(/data-action="mission" data-value="(\d+)"/g)].map(match => Number(match[1]));
  assert.deepEqual(ids, [0, 1, 5, 6, 3, 4]);
  assert.equal(ids.join(','), run('pilotGroups.flatMap(group => group.missions).join(",")'));
  assert.match(home, /Осмотр дома<\/strong><small>Пройдено/);
  assert.match(home, /Смена диспетчера<\/strong><small>Продолжить/);
});

test('карточки служб показывают актуальные описания, бюджет остаётся у двора и дома', () => {
  const run = loadPilot();
  const company = run('districtLocation(2)');
  assert.match(company, />Управляющая компания<\/h2>/);
  assert.doesNotMatch(company, /Диспетчерская/i);
  assert.match(company, /Здесь диспетчер принимает заявки жителей для скорейшего устранения проблем в доме\./);
  assert.match(company, /Смена диспетчера/);
  assert.match(run('districtLocation(5)'), /В квартиру тепло поступает по трубам к радиаторам \(батареям\)\./);
  assert.doesNotMatch(run('districtLocation(9)'), /data-action="mission"|Бюджет двора/);
  assert.match(run('districtLocation(7)'), /Бюджет двора/);
});

test('прежний прогресс, выбранные части дома и баланс доступны в пилоте', () => {
  const saved = {
    completed: [0, 1],
    studied: [0, 1],
    purchases: ['bench'],
    runs: [{ done: [0, 2], select: 2 }, { done: [0] }, {}, {}, {}, { amount: [0, 0, 0, 0] }, {}, {}],
  };
  const run = loadPilot(saved);
  assert.equal(run('Base.pupil.runs[0].done.join(",")'), '0,2');
  assert.equal(run('score(Base.pupil).coins'), 20);
  assert.equal(run('Base.pupil.purchases[0]'), 'bench');
  assert.equal(run('Base.pupil.readTopics.length'), 0);
  assert.equal(run('Base.pupil.profile.avatar'), 'key');
});

test('старые и новые покупки сохраняют свою цену, а наград за шесть миссий хватает на все ступени', () => {
  const saved = {
    completed: [0, 1], purchases: ['bench', 'lights'], purchasePrices: { lights: 10 },
    runs: [{}, {}, {}, {}, {}, {}, {}, {}],
  };
  const run = loadPilot(saved);
  assert.equal(run('score(Base.pupil).coins'), 10);
  assert.equal(run('yardNextUpgrade(yardTracks.find(track => track.id === "lights"), Base.pupil.purchases).id'), 'lights-2');
  assert.equal(run(`
    yardTracks.flatMap(track => track.levels).reduce((total, item) => total + item.cost, 0)
    <= Object.keys(pilotMissions).reduce((total, index) => total + Lesson.rewards[index][5], 0)
  `), true);
});
