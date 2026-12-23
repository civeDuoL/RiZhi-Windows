'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createArchive } = require('../src/storage/dayArchive');
const { storeVoiceNote, readVoiceNote } = require('../src/storage/voiceNote');
const { loadData, saveData, resetData, inspectSaved, setArchive } = require('../src/storage/localDataStore');
const { exportFiles } = require('../src/storage/exchange');

async function run() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'rizhi-archive-'));
  const app = { isPackaged: false, getPath: () => temp };
  try {
    const archive = createArchive(app);
    setArchive(app, archive);
    const day = '2040-02-29';
    const relative = '2040-02/2040-02-29/demo.png';
    const journal = { id: 'j', date: day, content: '橘子汽水', moments: [{ id: 'm', stamp: '☕', text: '' }],
      media: [{ id: 'p', sourcePath: relative, previewPath: relative }] };
    const task = { date: day, id: 'one', title: '=1+1', startTime: '09:00', endTime: '10:00', fixed: true };
    const original = { tasks: [task], journals: [journal], profile: { inbox: [{ id: 'todo', title: '海边' }] } };
    const { paths } = await saveData(app, original);
    const file = path.join(paths.mediaDirectory, relative);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, 'picture', { flag: 'wx' });
    const samples = Float32Array.from([0, -1, 0.125, 0.5, -0.25]);
    await assert.rejects(storeVoiceNote(paths.mediaDirectory, '../outside', samples), /日期/);
    await assert.rejects(storeVoiceNote(paths.mediaDirectory, day, new Float32Array(0)), /长度/);
    await assert.rejects(storeVoiceNote(paths.mediaDirectory, day, new Float32Array(1440001)), /长度/);
    const note = await storeVoiceNote(paths.mediaDirectory, day, samples);
    assert.deepEqual(await readVoiceNote(note), samples);
    await assert.rejects(readVoiceNote({ ...note, sourcePath: '../outside.wav' }), /未找到/);
    journal.media.push(note);
    await saveData(app, original);
    assert.equal((await loadData(app)).data.journals[0].moments[0].stamp, '☕');
    assert.equal((await archive.list()).length, 0);
    await assert.rejects(archive.configure({ parent: path.dirname(temp) }), /开发版/);
    await assert.rejects(archive.read('../outside'), /无效/);
    await archive.configure({ daily: true });
    await inspectSaved(app, archive.daily);
    await createArchive(app).daily(original, paths);
    assert.equal((await archive.list()).length, 1);
    const name = await archive.write(original, paths, 'full');
    assert.equal((await archive.read(name)).files.length, 2);
    const pass = 'test fixtures only';
    const sealed = await archive.write(original, paths, 'sealed', pass);
    const folder = await archive.folder();
    assert.ok(!(await fs.readFile(path.join(folder, sealed), 'utf8')).includes(journal.content));
    await assert.rejects(archive.read(sealed, 'wrong'), /密码错误/);
    assert.deepEqual((await archive.read(sealed, pass)).data, original);
    const data = { tasks: [], journals: [], profile: original.profile };
    setArchive(app, { beforeSave: async () => { throw new Error('备份盘断开'); } });
    await assert.rejects(resetData(app, data, { clearMedia: true }), /备份盘断开/);
    assert.equal((await loadData(app)).data.tasks[0].id, task.id);
    assert.equal(await fs.readFile(file, 'utf8'), 'picture');
    setArchive(app, archive);
    await resetData(app, data, { clearMedia: true });
    await assert.rejects(fs.access(file), { code: 'ENOENT' });
    await assert.rejects(readVoiceNote(note), { code: 'ENOENT' });
    const removed = (await archive.list()).find((f) => f.includes('-removed-'));
    const history = await archive.read(removed);
    assert.equal(history.data.journals[0].content, journal.content);
    await archive.recoverFiles(history, paths, [day]);
    assert.deepEqual(await readVoiceNote(note), samples);
    assert.equal(await fs.readFile(file, 'utf8'), 'picture');
    await fs.writeFile(file, 'do not replace');
    await assert.rejects(archive.recoverFiles(await archive.read(name), paths, [day]), /同名附件/);
    assert.equal(await fs.readFile(file, 'utf8'), 'do not replace');
    const result = JSON.parse(await fs.readFile(path.join(folder, removed), 'utf8'));
    result.payload += ' ';
    await fs.writeFile(path.join(folder, removed), JSON.stringify(result));
    await assert.rejects(archive.read(removed), /校验失败/);
    const outside = { journals: [{ media: [{ sourcePath: '../stray.png' }] }] };
    await assert.rejects(archive.mediaFiles(outside, paths), /附件/);
    await archive.screen('password', { next: pass, idle: 5 });
    const fresh = createArchive(app);
    assert.equal((await fresh.status()).locked, true);
    await assert.rejects(fresh.screen('unlock', { password: 'x' }), /不正确/);
    assert.equal((await fresh.screen('unlock', { password: pass })).locked, false);
    await fresh.screen('password', { password: pass, next: '' });
    assert.equal((await createArchive(app).status()).enabled, false);
    const out = await exportFiles(folder, original);
    assert.equal((await fs.readdir(out)).length, 4);
    assert.match(await fs.readFile(path.join(out, '日织.md'), 'utf8'), /☕/);
    const xlsx = require('xlsx');
    const sheet = xlsx.readFile(path.join(out, '日织.xlsx')).Sheets['任务'];
    assert.equal(sheet.D2.t, 's');
    assert.equal(sheet.D2.v, task.title);
    assert.equal(sheet.D2.f, undefined);
    console.log('archive, restore, export and app lock tests passed');
  } finally {
    if (path.dirname(temp) === path.resolve(os.tmpdir()) && path.basename(temp).startsWith('rizhi-archive-')) {
      await fs.rm(temp, { recursive: true, force: true });
    }
  }
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
