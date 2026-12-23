'use strict';
const assert = require('node:assert/strict');
const { freeTime, series, track, actual, report, makeTasks, poolItem } = require('../src/shared/dayTools');
const { planMove, applyMove } = require('../src/shared/taskPlanning');
const { fromIcs, toIcs } = require('../src/storage/exchange');
const day = '2040-02-29';
const task = (id, startTime, endTime, date = day) => ({ id, date, startTime, endTime, title: id, type: '学习' });
const fixed = { ...task('fixed', '11:00', '12:00'), fixed: true };
const morning = task('work', '09:00', '10:00');
const items = [task('moon', '23:45', '00:30', '2040-02-28'), morning, fixed, task('noon', '11:30', '13:00'), task('night', '23:00', '02:00')];
assert.deepEqual(freeTime(items, day, '00:00', '23:59', 10), [
  { start: '00:40', end: '08:50', minutes: 490 },
  { start: '10:10', end: '10:50', minutes: 40 },
  { start: '13:10', end: '22:50', minutes: 580 }
]);
assert.deepEqual(freeTime([...items, task('全天', '00:00', '00:00')], day, '09:00', '16:00'), []);
assert.equal(freeTime(items, day, '09:00', '16:00', 0, new Date(2040, 1, 29, 10, 6))[0].start, '10:10');
assert.equal(freeTime([task('next', '00:05', '00:20', '2040-03-01')], day, '22:00', '23:59', 10)[0].end, '23:55');
assert.deepEqual(series('2040-01-31', 'monthly', '2040-04-30'), ['2040-01-31', '2040-03-31']);
assert.deepEqual(series(day, 'alternate', '2040-03-05', '2040-03-02'), [day, '2040-03-04']);
assert.deepEqual(series(day, 'fortnight', '2040-03-17'), [day, '2040-03-14']);
assert.throws(() => series(day, 'daily', '2042-03-17'));
assert.throws(() => series(day, 'daily', '2040-03-17', 'abc'));
let id = 1;
const more = makeTasks({ title: '睡前听歌', minutes: 30, type: '生活' }, {
  date: day, start: '23:55', pattern: 'weekly', until: '2040-03-09'
}, () => String(id++));
assert.equal(more[0].endTime, '00:25');
assert.equal(more.length, 2);
assert.equal(more[0].groupId, more[1].groupId);
const plan = planMove(items, 'work', day, '10:30', true);
assert.equal(plan.skipped, 1);
assert.deepEqual(plan.shifts[0].conflicts, ['fixed']);
const moved = applyMove(items, plan.shifts);
assert.deepEqual(moved.find((t) => t.id === 'fixed'), fixed);
assert.throws(() => planMove(items, 'fixed', day, '12:00'));
assert.deepEqual(applyMove(moved, plan.shifts, true), items);
const instant = (n) => new Date(2040, 1, 29, 9, n);
const running = track(morning, 'start', instant(0));
assert.equal(actual(running, instant(90)), 60 * 60000);
const paused = track(running, 'pause', instant(15));
assert.equal(actual(paused, instant(45)), 15 * 60000);
const done = track(track(paused, 'start', instant(35)), 'done', instant(45));
assert.equal(done.status, '已完成');
assert.equal(actual(done, instant(50)), 25 * 60000);
assert.equal(actual(morning, instant(55)), null);
assert.equal(actual(track(fixed, 'done', instant(55)), instant(55)), null);
const totals = report([done, fixed], instant(55));
assert.equal(totals.count, 1);
assert.equal(totals.scheduled, 60);
assert.equal(totals.total, 25);
assert.equal(poolItem(done).trackedMs, undefined);
assert.equal(poolItem(done).originId, morning.id);
const title = '今日小事，' + '一片叶子'.repeat(20) + ';,\\';
const calendar = toIcs([{ ...more[0], title, planDetails: '两行\n备注' }, task('全天', '00:00', '00:00')]);
assert.ok(calendar.split('\r\n').every((s) => Buffer.byteLength(s) <= 75));
assert.deepEqual(fromIcs(calendar).events[0], { date: day, startTime: '23:55', endTime: '00:25', title, planDetails: '两行\n备注' });
assert.equal(fromIcs(calendar).events[1].endTime, '00:00');
assert.equal(fromIcs(calendar.replace('BEGIN:VEVENT', 'BEGIN:VEVENT\r\nRRULE:FREQ=DAILY')).skipped, 1);
console.log('day tools and calendar tests passed');
