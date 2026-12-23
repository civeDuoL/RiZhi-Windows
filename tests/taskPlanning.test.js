'use strict';

const assert = require('node:assert/strict');
const { planMove, applyMove, addMinutes, phaseFor } = require('../src/shared/taskPlanning');
const day = '2040-02-29';
const task = (id, startTime, endTime, date = day) => ({
  id, title: id, date, startTime, endTime, weekday: '周三', planDetails: '原计划', status: '未评价'
});
const tasks = [
  task('early', '17:00', '18:00'),
  task('main', '22:00', '23:00'),
  task('equal', '22:00', '22:20'),
  task('later', '23:30', '00:15'),
  task('tomorrow', '01:30', '02:00', '2040-03-01'),
  task('untimed', '', ''),
  task('yesterday', '23:00', '01:30', '2040-02-28')
];
const single = planMove(tasks, 'main', day, '22:30');
assert.equal(single.shifts.length, 1);
assert.equal(single.conflicts, 0); // Ending when another begins is OK.
assert.deepEqual(planMove(tasks, 'main', day, '23:10').shifts[0].conflicts, ['later']);
assert.deepEqual(planMove(tasks, 'main', day, '00:30').shifts[0].conflicts, ['yesterday']);
const batch = planMove(tasks, 'main', '2040-03-01', '00:00', true);
assert.equal(batch.delta, 120);
assert.deepEqual(batch.shifts.map((change) => change.id), ['main', 'later']);
assert.equal(batch.shifts[1].after.date, '2040-03-01');
assert.equal(batch.shifts[1].after.startTime, '01:30');
assert.equal(batch.shifts[1].after.endTime, '02:15');
assert.deepEqual(batch.shifts[1].conflicts, ['tomorrow']);
assert.equal(tasks[1].date, day);
const moved = applyMove(tasks, batch.shifts);
assert.deepEqual(applyMove(moved, batch.shifts, true), tasks);
assert.throws(() => applyMove(moved, batch.shifts), /时间已变化/);
moved[1].planDetails = '改期后补充的文字';
const undone = applyMove(moved, batch.shifts, true);
assert.equal(undone[1].planDetails, '改期后补充的文字');
assert.deepEqual(applyMove(undone, batch.shifts), moved);
const crossing = planMove(tasks, 'main', day, '23:40');
assert.equal(crossing.shifts[0].after.endTime, '00:40');
assert.equal(crossing.shifts[0].after.timeModel, 'start-date-v1');
assert.throws(() => planMove(tasks, 'untimed', day, '09:00'), /起止时间/);
assert.throws(() => planMove(tasks, 'main', '2040-02-30', '09:00'), /有效/);
assert.throws(() => planMove([task('allday', '00:00', '00:00')], 'allday', day, '15:00'), /全天/);
assert.deepEqual(addMinutes('2040-01-01', '00:00', -15), { date: '2039-12-31', time: '23:45' });
const work = task('work', '23:00', '00:15');
const cycle = { cycleEnabled: true, focusMinutes: 50, breakMinutes: 10 };
const rest = phaseFor(work, cycle, new Date(2040, 1, 29, 23, 55));
assert.equal(rest.state, 'break');
assert.equal(rest.remaining, 300);
assert.equal(rest.progress, .5);
const last = phaseFor(work, cycle, new Date(2040, 2, 1, 0, 10));
assert.equal(last.remaining, 300);
assert.equal(last.progress, 2 / 3);
assert.equal(phaseFor(work, {}, new Date(2040, 2, 1, 0, 0)).progress, .8);
console.log('task planning tests passed');
