'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const pendingName = '.rizhi-write-pending.json';

async function revision(file) {
  try {
    const stat = await fs.lstat(file, { bigint: true });
    if (!stat.isFile()) throw new Error(`不是普通文件，已暂停保存：${file}`);
    return [stat.dev, stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs].join('/');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function checkPending(directory) {
  if (await revision(path.join(directory, pendingName))) {
    throw new Error(`上次保存中断。请保留 ${directory} 中的原文件、.previous.bak 和 ${pendingName}，核对后再恢复写入。`);
  }
}

async function assertUnchanged(file, expected) {
  if (await revision(file) !== expected) {
    throw new Error(`文件在日织外发生变化，已暂停保存，避免覆盖：${file}`);
  }
}

async function replaceText(file, text) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporary, text, { encoding: 'utf8', flag: 'wx', flush: true });
    await fs.rename(temporary, file);
  } finally {
    await fs.rm(temporary, { force: true }).catch(() => {});
  }
}

// Only replace live files once every change and its recovery copy have been staged.
// A crash between renames leaves a marker so a partial save cannot become the next baseline.
async function commitChanges(directory, changes) {
  if (!changes.length) return;
  const pending = path.join(directory, pendingName);
  const id = randomUUID();
  const staged = [];
  const applied = [];
  let marked = false;
  try {
    for (const { file, value, expected } of changes) {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await assertUnchanged(file, expected);
      const temporary = `${file}.${id}.tmp`;
      const backup = `${file}.previous.bak`;
      staged.push({ file, temporary, expected, backup });
      await fs.writeFile(temporary, JSON.stringify(value, null, 2), { flag: 'wx', flush: true });
      if (expected) await replaceText(backup, await fs.readFile(file));
    }
    if (changes.length > 1) {
      await fs.writeFile(pending, JSON.stringify(staged, null, 2), { flag: 'wx', flush: true });
      marked = true;
    }
    for (const change of staged) {
      await assertUnchanged(change.file, change.expected);
      await fs.rename(change.temporary, change.file);
      applied.push(change);
    }
    if (marked) await fs.unlink(pending);
    marked = false;
  } catch (error) {
    for (const { file, backup, expected, temporary } of applied.reverse()) {
      if (expected) await replaceText(file, await fs.readFile(backup));
      else await fs.rename(file, temporary);
    }
    if (marked) await fs.unlink(pending);
    marked = false;
    throw error;
  } finally {
    if (!marked) {
      await Promise.all(staged.map(({ temporary }) => fs.rm(temporary, { force: true }).catch(() => {})));
    }
  }
}

module.exports = { revision, checkPending, assertUnchanged, replaceText, commitChanges };
