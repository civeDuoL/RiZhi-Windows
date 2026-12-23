'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const { createReadStream } = require('node:fs');
const { replaceText } = require('./jsonCommit');
const { referencedFiles } = require('./mediaRecovery');
const { formatLocalDate } = require('../shared/dateUtils');
const { validDay, moments } = require('../shared/dayTools');
const scrypt = promisify(crypto.scrypt);
const filename = /^(\d{4}-\d\d-\d\d)T\d{2}-\d{2}-\d{2}-\d{3}Z-(manual|daily|removed|full|sealed)-[a-f0-9-]{36}\.json$/;
const mediaName = /^\d{4}-\d{2}\/\d{4}-\d{2}-\d{2}\/[^/:\\]+\.(?:jpg|jpeg|png|gif|webp|bmp|avif|tiff?|heic|heif|mp4|m4v|mov|webm|mkv|avi|3gp|wav)$/i;
const digest = (data) => crypto.createHash('sha256').update(data).digest('hex');
const salt = () => crypto.randomBytes(16).toString('hex');
const derive = (key, value) => scrypt(key, value, 32, { N: 32768, maxmem: 64 * 1024 * 1024 });
const contains = (parent, file) => {
  const rel = path.relative(parent, file);
  return !rel.startsWith('..') && !path.isAbsolute(rel);
};
async function checkedDirectory(root, target, create = true) {
  if (!path.isAbsolute(root) || !contains(root, target)) throw new Error('目录超出范围。');
  let cursor = root;
  const real = await fs.realpath(root);
  if ((await fs.lstat(root)).isSymbolicLink()) throw new Error('请使用实际目录。');
  for (const part of path.relative(root, target).split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, part);
    if (create) await fs.mkdir(cursor).catch((e) => { if (e.code !== 'EEXIST') throw e; });
    const stat = await fs.lstat(cursor);
    if (!stat.isDirectory() || stat.isSymbolicLink() || !contains(real, await fs.realpath(cursor))) throw new Error('目录包含链接。');
  }
  return target;
}
async function regular(file) {
  const stat = await fs.lstat(file);
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('只能读取普通文件。');
  return file;
}
async function hashFile(file) {
  const hash = crypto.createHash('sha256');
  for await (const chunk of createReadStream(await regular(file))) hash.update(chunk);
  return hash.digest('hex');
}
async function config(root, name, fallback) {
  try {
    return JSON.parse(await fs.readFile(await regular(path.join(root, name)), 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw error;
  }
}
function hasLoss(before, next) {
  const ids = new Set(next.tasks.map((t) => t.id));
  if (before.tasks.some((t) => !ids.has(t.id))) return true;
  const days = new Map(next.journals.map((j) => [j.date, j]));
  return before.journals.some((j) => {
    const day = days.get(j.date);
    return !day || (j.content && !day.content) || moments(j).some((m) => !moments(day).some((x) => x.id === m.id))
      || (j.media || []).some((m) => !(day.media || []).some((x) => x.id === m.id));
  });
}
async function seal(text, pass) {
  if (typeof pass !== 'string' || pass.length < 8) throw new Error('请使用至少 8 位的备份密码。');
  const value = salt();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', await derive(pass, value), iv);
  const payload = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return { salt: value, iv: iv.toString('hex'), tag: cipher.getAuthTag().toString('hex'), payload: payload.toString('base64') };
}
async function unseal(body, pass) {
  try {
    const cipher = crypto.createDecipheriv('aes-256-gcm', await derive(pass, body.salt), Buffer.from(body.iv, 'hex'), { authTagLength: 16 });
    cipher.setAuthTag(Buffer.from(body.tag, 'hex'));
    return Buffer.concat([cipher.update(body.payload, 'base64'), cipher.final()]).toString('utf8');
  } catch { throw new Error('密码错误或副本损坏，未更改任何记录。'); }
}

function createArchive(app) {
  const home = app.getPath('userData');
  const optionsFile = 'day-backups.json';
  const lockFile = 'day-screen.json';
  let locked = false;
  let checked = false;
  let lastDaily = '';
  let lastError = '';
  async function options() {
    const settings = await config(home, optionsFile, {});
    const parent = settings.parent || home;
    if (!path.isAbsolute(parent) || (!app.isPackaged && !contains(home, parent))) throw new Error('备份目录超出范围。');
    if (!app.isPackaged) await checkedDirectory(home, parent, false);
    const folder = path.join(parent, 'rizhi-backups');
    return { parent, folder, daily: Boolean(settings.daily) };
  }
  async function folder() {
    const value = await options();
    return checkedDirectory(value.parent, value.folder);
  }
  async function configure(changes) {
    const previous = await options();
    const parent = changes.parent || previous.parent;
    if (!app.isPackaged && !contains(home, parent)) throw new Error('开发版不允许使用外部目录。');
    if (!app.isPackaged) await checkedDirectory(home, parent, false);
    await checkedDirectory(parent, path.join(parent, 'rizhi-backups'));
    await replaceText(path.join(home, optionsFile), JSON.stringify({ parent, daily: changes.daily ?? previous.daily }));
    lastDaily = '';
  }
  async function status() {
    const enabled = await config(home, lockFile, null);
    if (!checked) { locked = Boolean(enabled?.hash); checked = true; }
    return { enabled: Boolean(enabled?.hash), idle: enabled?.idle, locked };
  }
  async function screen(action, args = {}) {
    const state = await status();
    if (action === 'status') return state;
    if (action === 'lock') {
      if (state.enabled) locked = true;
      return status();
    }
    const old = await config(home, lockFile, null);
    if (old?.hash) {
      const match = crypto.timingSafeEqual(Buffer.from(old.hash, 'hex'), await derive(String(args.password || ''), old.salt));
      if (!match) throw new Error('密码不正确。');
    }
    if (action === 'unlock') locked = false;
    else if (action === 'password') {
      if (locked) throw new Error('请先解锁。');
      const pass = args.next;
      if (typeof pass !== 'string' || (pass && pass.length < 8)) throw new Error('密码至少需要 8 位。');
      const value = salt();
      const record = pass ? { salt: value, hash: (await derive(pass, value)).toString('hex'),
        idle: [0, 5, 15, 30].includes(args.idle) ? args.idle : 15 } : {};
      await replaceText(path.join(home, lockFile), JSON.stringify(record));
    }
    return status();
  }
  async function mediaFiles(data, paths, destination) {
    const files = [];
    for (const item of referencedFiles(data.journals, paths).values()) {
      if (![paths.dataDirectory, paths.mediaDirectory, path.join(paths.dataDirectory, 'images')].some((root) => !path.relative(root, item.root))
        || !mediaName.test(item.relative) || !contains(item.root, item.file)) throw new Error('存在独立位置的附件，请单独备份该目录。');
      await checkedDirectory(item.root, path.dirname(item.file), false);
      const hash = await hashFile(item.file);
      if (destination) {
        const target = path.join(destination, hash);
        await fs.copyFile(item.file, target, fs.constants.COPYFILE_EXCL).catch((e) => { if (e.code !== 'EEXIST') throw e; });
        if (await hashFile(target) !== hash) throw new Error('附件副本校验未通过。');
      }
      files.push({ relative: item.relative, hash });
    }
    return files;
  }
  async function write(data, paths, kind, pass) {
    if (!data || !['daily', 'removed', 'manual', 'sealed', 'full'].includes(kind)) throw new Error('请先完整读取日织。');
    const directory = await folder();
    const name = new Date().toISOString().replace(/[:.]/g, '-') + '-' + kind + '-' + crypto.randomUUID() + '.json';
    const files = kind === 'full' ? await mediaFiles(data, paths, await checkedDirectory(directory, path.join(directory, 'media'))) : [];
    const payload = JSON.stringify({ data, files, day: formatLocalDate(new Date()), kind });
    const body = kind === 'sealed' ? await seal(payload, pass) : { payload, hash: digest(payload) };
    await fs.writeFile(path.join(directory, name), JSON.stringify(body), { flag: 'wx', flush: true });
    return name;
  }
  async function read(name, pass, verifyFiles = true) {
    if (!filename.test(name)) throw new Error('无效的版本。');
    const directory = await folder();
    const body = JSON.parse(await fs.readFile(await regular(path.join(directory, name)), 'utf8'));
    const text = name.includes('-sealed-') ? await unseal(body, pass) : body.payload;
    if (!name.includes('-sealed-') && digest(text) !== body.hash) throw new Error('副本校验失败，请换一个版本。');
    const result = JSON.parse(text);
    if (!Array.isArray(result.data?.tasks) || !Array.isArray(result.data.journals)
      || !Array.isArray(result.files) || !result.data.tasks.every((t) => validDay(t.date))
      || !result.data.journals.every((j) => validDay(j.date))) throw new Error('副本格式异常。');
    if (verifyFiles && result.files.length) {
      const media = await checkedDirectory(directory, path.join(directory, 'media'), false);
      for (const entry of result.files) {
        if (!mediaName.test(entry.relative) || !/^[a-f0-9]{64}$/.test(entry.hash)
          || await hashFile(path.join(media, entry.hash)) !== entry.hash) throw new Error('附件副本校验失败。');
      }
    }
    return result;
  }
  async function list() {
    const directory = await folder();
    return (await fs.readdir(directory)).filter((name) => filename.test(name)).sort().reverse();
  }
  async function daily(data, paths) {
    const day = formatLocalDate(new Date());
    if (day === lastDaily || !data) return;
    try {
      if ((await options()).daily) {
        const latest = (await list()).find((name) => name.includes('-daily-'));
        if (!latest || (await read(latest)).day !== day) await write(data, paths, 'daily');
      }
      lastError = '';
      lastDaily = day;
    } catch (error) { lastError = error.message; }
  }
  async function beforeSave(before, after, paths) {
    if (!before) return;
    if (hasLoss(before, after)) {
      try { await write(before, paths, 'removed'); }
      catch (error) { throw new Error('未能写入移除前的快照，原记录已保留。请在设置中核对备份位置。' + error.message); }
    }
    await daily(before, paths);
  }

  // Copy back only missing, managed attachments; an existing file always wins.
  async function recoverFiles(result, paths, days) {
    const directory = await folder();
    const files = new Map(result.files.map((f) => [f.relative, f.hash]));
    const chosen = result.data.journals.filter((j) => days.includes(j.date));
    for (const item of referencedFiles(chosen, paths).values()) {
      const { relative } = item;
      if (!mediaName.test(relative) || path.relative(item.root, paths.mediaDirectory)) throw new Error('旧附件目录不同，请先单独核对。');
      const dest = path.join(paths.mediaDirectory, relative);
      const expected = files.get(relative);
      try {
        await checkedDirectory(paths.mediaDirectory, path.dirname(dest), false);
        await regular(dest);
        if (expected && await hashFile(dest) !== expected) throw new Error('同名附件内容不同，已保留现有附件。');
        continue;
      } catch (e) { if (e.code !== 'ENOENT') throw e; }
      let source = '';
      if (expected) source = path.join(directory, 'media', expected);
      else {
        const recycle = path.join(paths.mediaDirectory, '.rizhi-recycle');
        try {
          await checkedDirectory(paths.mediaDirectory, recycle, false);
          for (const batch of await fs.readdir(recycle)) {
            if (!/^[a-f0-9-]{36}$/.test(batch)) continue;
            const file = path.join(recycle, batch, relative);
            try {
              await checkedDirectory(recycle, path.dirname(file), false);
              await regular(file);
              if (source) throw new Error('回收目录有多份同名附件，请单独核对。');
              source = file;
            } catch (e) { if (e.code !== 'ENOENT') throw e; }
          }
        } catch (e) { if (e.code !== 'ENOENT') throw e; }
      }
      if (!source) throw new Error('找不到附件。可取消勾选恢复附件，只补回文字。');
      await checkedDirectory(paths.mediaDirectory, path.dirname(dest));
      await fs.copyFile(await regular(source), dest, fs.constants.COPYFILE_EXCL);
    }
  }
  return { options, configure, folder, list, write, read, daily, beforeSave, screen, status, recoverFiles, mediaFiles,
    get locked() { return locked; }, get error() { return lastError; } };
}

module.exports = { createArchive, hasLoss, checkedDirectory };
