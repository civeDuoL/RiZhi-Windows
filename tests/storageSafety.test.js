'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { loadData, saveData, resetData, previewStorageRoot } = require('../src/storage/localDataStore');
const { revision } = require('../src/storage/jsonCommit');

async function run() {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'rizhi-safety-'));
  const appFor = (name) => ({ isPackaged: false, getPath: () => path.join(temp, name) });
  const app = appFor('normal');
  try {
    const data = {
      tasks: [{ id: 'a', date: '2040-03-31', title: '三月' }, { id: 'b', date: '2040-04-01', title: '四月' }],
      journals: [], profile: { display: 1 }
    };
    const { paths } = await saveData(app, data);
    const [march, april] = paths.monthlyDataFiles;
    const read = (file) => fs.readFile(file, 'utf8');
    const originalMarch = await read(march);
    const before = await revision(april);
    const renamed = (title) => ({ ...data, tasks: [{ ...data.tasks[0], title }, data.tasks[1]] });
    await Promise.all([saveData(app, renamed('编辑一')), saveData(app, renamed('编辑二'))]);
    assert.equal(JSON.parse(await read(march)).tasks[0].title, '编辑二');
    assert.equal(JSON.parse(await read(march + '.previous.bak')).tasks[0].title, '编辑一');
    assert.equal(await revision(april), before);
    await assert.rejects(saveData(app, { tasks: [] }), /格式异常/);
    await assert.rejects(saveData(app, { ...data, tasks: [{ date: 'bad' }] }), /格式异常/);
    await assert.rejects(previewStorageRoot(app, path.join(temp, 'outside'), data), /开发版/);

    const current = await read(march);
    const rename = fs.rename;
    fs.rename = async (from, to) => {
      if (to === april) throw new Error('simulated disk failure');
      return rename(from, to);
    };
    try {
      await assert.rejects(resetData(app, { ...data, tasks: [] }), /simulated disk failure/);
    } finally {
      fs.rename = rename;
    }
    assert.equal(await read(march), current);
    assert.equal(await revision(april), before);
    assert.equal((await loadData(app)).data.tasks.length, 2);
    await fs.writeFile(april, '{broken');
    await assert.rejects(saveData(app, renamed('新标题')), /外发生变化/);
    const cold = appFor('normal');
    await assert.rejects(loadData(cold), /格式异常/);
    await assert.rejects(saveData(cold, renamed('新标题')), /格式异常/);
    assert.equal(await read(march), current);
    assert.equal(await read(april), '{broken');
    await fs.writeFile(april, '{"tasks":{},"journals":[]}');
    await assert.rejects(loadData(cold), /格式异常/);
    await fs.writeFile(april, originalMarch);
    await fs.writeFile(paths.settingsFilePath, '{invalid');
    await assert.rejects(loadData(appFor('normal')), /格式异常/);
    assert.equal(await read(paths.settingsFilePath), '{invalid');

    const mediaApp = appFor('media');
    const root = (await loadData(mediaApp)).paths.mediaDirectory;
    const folder = '2040-03/2040-03-31';
    await fs.mkdir(path.join(root, folder), { recursive: true });
    for (const name of ['image.jpg', 'unrelated.jpg']) await fs.writeFile(path.join(root, folder, name), 'synthetic');
    const journal = { id: 'j', date: '2040-03-31', media: [{ sourcePath: folder + '/image.jpg' }] };
    const withMedia = { ...data, journals: [journal] };
    await saveData(mediaApp, withMedia);
    await resetData(mediaApp, withMedia, { clearMedia: true });
    assert.equal(await read(path.join(root, folder, 'image.jpg')), 'synthetic');
    await resetData(mediaApp, { tasks: [], journals: [], profile: {} }, { clearMedia: true });
    assert.equal(await read(path.join(root, folder, 'unrelated.jpg')), 'synthetic');
    const recycle = path.join(root, '.rizhi-recycle');
    const [batch] = await fs.readdir(recycle);
    assert.equal(await read(path.join(recycle, batch, folder, 'image.jpg')), 'synthetic');
    assert.equal((await loadData(mediaApp)).data.tasks.length, 0);
    await fs.writeFile(path.join(root, '.rizhi-write-pending.json'), '[]');
    await assert.rejects(loadData(appFor('media')), /保存中断/);

    const packaged = () => ({
      isPackaged: true,
      getPath: (key) => key === 'userData' ? path.join(temp, 'profile') : path.join(temp, 'rizhi', 'rizhi', '日织.exe')
    });
    const oldRoot = path.join(temp, 'rizhi', 'rizhi', 'memory');
    const normalRoot = path.join(temp, 'rizhi', 'memory');
    await fs.mkdir(oldRoot, { recursive: true });
    await fs.mkdir(path.join(temp, 'profile'));
    const pointer = path.join(temp, 'profile', 'rizhi-settings-location.json');
    const oldSettings = path.join(oldRoot, 'whbr-settings.json');
    await fs.writeFile(pointer, JSON.stringify({ settingsFilePath: oldSettings }));
    await fs.writeFile(oldSettings, JSON.stringify({ profile: { display: 1 } }));
    await fs.writeFile(path.join(oldRoot, 'whbr-data.json'), JSON.stringify(data));
    const installation = packaged();
    const loaded = await loadData(installation);
    assert.equal(loaded.paths.dataDirectory, normalRoot);
    assert.equal(loaded.data.tasks.length, 2);
    await saveData(installation, loaded.data);
    await saveData(installation, renamed('已更改'));
    assert.equal((await loadData(packaged())).data.tasks[0].title, '已更改');
    assert.equal(await read(path.join(normalRoot, 'whbr-data.json')), JSON.stringify(data));
    const custom = path.join(temp, 'different-location', 'memory');
    await fs.mkdir(custom, { recursive: true });
    await fs.writeFile(pointer, JSON.stringify({ settingsFilePath: path.join(custom, 'rizhi-settings.json') }));
    await assert.rejects(loadData(packaged()), /找不到已指定/);
    await fs.writeFile(path.join(custom, 'rizhi-settings.json'), JSON.stringify({ dataDirectory: custom }));
    assert.equal((await loadData(packaged())).paths.dataDirectory, custom);
    await fs.writeFile(pointer, '{bad');
    await assert.rejects(loadData(packaged()), /格式异常/);
    assert.equal(await read(pointer), '{bad');
    console.log('storage safety tests passed');
  } finally {
    if (path.dirname(temp) === path.resolve(os.tmpdir()) && path.basename(temp).startsWith('rizhi-safety-')) {
      await fs.rm(temp, { recursive: true, force: true });
    }
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
