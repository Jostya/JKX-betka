import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

function loadPilot(saved) {
  const localStorage = new Map(saved ? [['school-zhkh-progress-v1', JSON.stringify(saved)]] : []);
  const sandbox = vm.createContext({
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
