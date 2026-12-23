'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const fields = ['sourcePath', 'previewPath', 'thumbnailPath', 'motionSourcePath', 'motionPreviewPath'];

function referencedFiles(journals, paths) {
  const files = new Map();
  for (const journal of journals) {
    if (!Array.isArray(journal.media)) continue;
    for (const item of journal.media) {
      for (const key of fields) {
        if (!item?.[key] || typeof item[key] !== 'string') continue;
        const value = item[key].replace(/\\/g, '/');
        const legacy = value.startsWith('images/');
        const root = path.resolve(item.mediaRoot || (legacy ? path.join(paths.dataDirectory, 'images') : paths.mediaDirectory));
        const relative = legacy ? value.slice(7) : value;
        const file = path.resolve(root, relative);
        files.set(process.platform === 'win32' ? file.toLowerCase() : file, { root, relative, file });
      }
    }
  }
  return files;
}

async function recycleRemovedMedia(previous, retained, paths) {
  const remaining = referencedFiles(retained, paths);
  const removed = referencedFiles(previous, paths);
  const allowed = [paths.dataDirectory, paths.mediaDirectory, path.join(paths.dataDirectory, 'images')];
  const batch = randomUUID();
  const warnings = [];
  for (const [key, { root, relative, file }] of removed) {
    if (remaining.has(key)) continue;
    try {
      if (!allowed.some((dir) => !path.relative(dir, root))
        || !/^\d{4}-\d{2}\/\d{4}-\d{2}-\d{2}\/[^/:\\]+\.(?:jpg|jpeg|png|gif|webp|bmp|avif|tiff?|heic|heif|mp4|m4v|mov|webm|mkv|avi|3gp|wav)$/i.test(relative)) {
        throw new Error('非归档路径');
      }
      const actualRoot = await fs.realpath(root);
      if (path.relative(path.join(actualRoot, relative), await fs.realpath(file)) || !(await fs.lstat(file)).isFile()) {
        throw new Error('附件路径包含链接');
      }
      const recycle = path.join(root, '.rizhi-recycle');
      await fs.mkdir(recycle, { recursive: true });
      if (path.relative(path.join(actualRoot, '.rizhi-recycle'), await fs.realpath(recycle))) throw new Error('回收目录包含链接');
      const destination = path.join(recycle, batch, relative);
      await fs.mkdir(path.dirname(destination), { recursive: true });
      await fs.rename(file, destination);
    } catch (error) {
      if (error.code !== 'ENOENT') warnings.push(path.basename(file));
    }
  }
  return warnings;
}

module.exports = { referencedFiles, recycleRemovedMedia };
