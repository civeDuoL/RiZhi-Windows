'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const { formatLocalDate } = require('../shared/dateUtils');
const { taskInterval } = require('../shared/dailyCycle');
const { momentText, validDay } = require('../shared/dayTools');
const { duration } = require('../shared/taskPlanning');
function fold(line) {
  let current = '';
  const lines = [];
  for (const char of line) {
    if (Buffer.byteLength(current + char) > 75) { lines.push(current); current = ' '; }
    current += char;
  }
  return [...lines, current].join('\r\n');
}
function toIcs(tasks) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const escape = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, '\\$&');
  const time = (d) => formatLocalDate(d).replaceAll('-', '') + 'T'
    + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RiZhi//Day//ZH'];
  for (const t of tasks) {
    const interval = taskInterval(t);
    if (!interval) continue;
    const all = duration(t) === 1440;
    const spec = (d) => all ? ';VALUE=DATE:' + time(d).slice(0, 8) : ':' + time(d);
    lines.push('BEGIN:VEVENT', 'UID:' + encodeURIComponent(t.id || randomUUID()) + '@rizhi.local',
      'DTSTAMP:' + stamp, 'DTSTART' + spec(interval.start), 'DTEND' + spec(interval.end),
      'SUMMARY:' + escape(t.title), 'DESCRIPTION:' + escape(t.planDetails), 'END:VEVENT');
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
function fromIcs(text) {
  const events = [];
  let skipped = 0;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const readTime = (field) => {
    if (!field || field.zone && field.zone !== zone) return null;
    const m = /^(\d{4})(\d{2})(\d{2})(?:T([01]\d|2[0-3])([0-5]\d)(?:[0-5]\d)?(Z)?)?$/.exec(field.text);
    if (!m || !validDay(m.slice(1, 4).join('-'))) return null;
    const [y, month, day, hour, min] = m.slice(1, 6).map((v) => Number(v || 0));
    const d = m[6] ? new Date(Date.UTC(y, month - 1, day, hour, min)) : new Date(y, month - 1, day, hour, min);
    return { date: formatLocalDate(d), time: d.toTimeString().slice(0, 5),
      wall: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) / 60000, all: !m[4] };
  };
  const unescape = (v) => (v?.text || '').replace(/\\([nN\\;,])/g, (_m, c) => /n/i.test(c) ? '\n' : c).trim();
  const blocks = text.replace(/\r?\n[ \t]/g, '').split(/BEGIN:VEVENT\r?\n/i).slice(1);
  if (blocks.length > 2000) throw new Error('请按较短的日期范围分批导入。');
  for (const block of blocks) {
    const parts = Object.create(null);
    for (const line of block.split(/\r?\n/)) {
      if (/^(END:VEVENT|BEGIN:)/i.test(line)) break;
      const i = line.indexOf(':');
      if (i < 0) continue;
      const key = line.slice(0, i);
      parts[key.split(';')[0].toUpperCase()] = { text: line.slice(i + 1), zone: /;TZID=([^;]+)/i.exec(key)?.[1] };
    }
    const a = readTime(parts.DTSTART);
    const b = readTime(parts.DTEND);
    const title = unescape(parts.SUMMARY);
    if (!a || !b || !title || a.all !== b.all || parts.RRULE || parts.RDATE || parts.STATUS?.text === 'CANCELLED'
      || b.wall <= a.wall || b.wall - a.wall > 1440 || (b.wall - a.wall === 1440 && a.time !== '00:00')) {
      skipped++;
      continue;
    }
    events.push({ date: a.date, startTime: a.time, endTime: b.time, title, planDetails: unescape(parts.DESCRIPTION) });
  }
  return { events, skipped };
}
async function exportFiles(directory, data) {
  const folder = await fs.mkdtemp(path.join(directory, 'RiZhi-'));
  const write = (name, body) => fs.writeFile(path.join(folder, name), body, { flag: 'wx' });
  const excel = require('xlsx');
  const book = excel.utils.book_new();
  const safe = (value) => typeof value === 'string' ? value.slice(0, 32767) : value;
  const tasks = data.tasks.map((t) => [t.date, t.startTime, t.endTime, t.title, t.type, t.status, t.planDetails, t.details]);
  const days = data.journals.map((j) => [j.date, j.content, momentText(j), j.media?.length || 0]);
  for (const [name, rows] of [['任务', [['日期', '开始时间', '结束时间', '任务', '分类', '状态', '计划', '备注'], ...tasks]],
    ['生活记录', [['日期', '正文', '随手记', '附件数'], ...days]]]) {
    excel.utils.book_append_sheet(book, excel.utils.aoa_to_sheet(rows.map((r) => r.map(safe))), name);
  }
  const literal = (s) => String(s || '').replace(/[\\\x60*_[\]<>!#&|]/g, '\\$&');
  const md = ['# 日织', '## 任务', ...tasks.map((r) => '- ' + r.filter(Boolean).map(literal).join('　')),
    '## 生活记录', ...days.map(([day, content, notes]) => ['### ' + day, literal(content), literal(notes)].join('\n\n'))];
  await write('日织.json', JSON.stringify(data, null, 2));
  await write('日织.md', md.join('\n\n'));
  await write('日程.ics', toIcs(data.tasks));
  await write('日织.xlsx', excel.write(book, { type: 'buffer', bookType: 'xlsx' }));
  return folder;
}
module.exports = { fromIcs, toIcs, exportFiles };
