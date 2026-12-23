'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { validDay } = require('../shared/dayTools');
const { checkedDirectory } = require('./dayArchive');
const rate = 16000;
const maxSamples = rate * 90;

// Only the application-generated, mono 16-bit PCM format is accepted for re-transcription.
function header(length) {
  const data = Buffer.alloc(44);
  data.write('RIFF');
  data.writeUInt32LE(36 + length * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(length * 2, 40);
  return data;
}

async function storeVoiceNote(root, date, samples) {
  if (typeof date !== 'string' || !validDay(date)) throw new Error('录音日期无效。');
  if (!(samples instanceof Float32Array) || !samples.length || samples.length > maxSamples) throw new Error('录音长度无效。');
  const id = 'voice-' + randomUUID();
  const sourcePath = date.slice(0, 7) + '/' + date + '/' + id + '.wav';
  const file = path.join(root, sourcePath);
  const wav = Buffer.alloc(44 + samples.length * 2);
  header(samples.length).copy(wav);
  for (let i = 0; i < samples.length; i++) {
    wav.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32768))), 44 + i * 2);
  }
  await fs.mkdir(root, { recursive: true });
  await checkedDirectory(root, path.dirname(file));
  await fs.writeFile(file, wav, { flag: 'wx', mode: 0o600, flush: true });
  return { id, kind: 'audio', originalName: date + ' 日记录音.wav', sourcePath, mediaRoot: root,
    contentType: 'audio/wav', size: wav.length, uploadedAt: new Date().toISOString() };
}

async function readVoiceNote(item) {
  if (item?.kind !== 'audio' || !/^\d{4}-\d\d\/\d{4}-\d\d-\d\d\/voice-[a-f0-9-]{36}\.wav$/.test(item.sourcePath)) {
    throw new Error('未找到这段日记录音。');
  }
  const file = path.join(item.mediaRoot, item.sourcePath);
  await checkedDirectory(item.mediaRoot, path.dirname(file), false);
  const stat = await fs.lstat(file);
  const length = (stat.size - 44) / 2;
  if (!stat.isFile() || length <= 0 || length > maxSamples || !Number.isInteger(length)) throw new Error('录音长度异常。');
  const data = await fs.readFile(file);
  if (data.length !== stat.size || !header(length).equals(data.subarray(0, 44))) throw new Error('录音格式异常。');
  const samples = new Float32Array(length);
  for (let i = 0; i < length; i++) samples[i] = data.readInt16LE(44 + i * 2) / 32768;
  return samples;
}

module.exports = { storeVoiceNote, readVoiceNote };
