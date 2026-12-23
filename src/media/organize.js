'use strict';

const MediaOrganizer = (() => {
  const { button, el, input, panel, commit } = DayUi;
  function render(holder, items, pending, append = false) {
    const current = items.filter(item => !item.removed);
    // Keep the active text field and its IME composition when another phone sends a file.
    if (!append) holder.replaceChildren();
    const existing = holder.children.length;
    if (existing && existing < current.length) holder.lastElementChild.querySelector('.move-down').disabled = false;
    for (const [index, item] of current.entries()) {
      if (index < existing) continue;
      const row = el('div', 'pending-media-row');
      row.dataset.mediaId = item.id;
      const thumb = createMediaThumbElement(item, { interactive: pending, pending });
      const detail = el('div', 'pending-media-detail');
      const extension = item.originalName.match(/\.[a-z0-9]{1,8}$/i)?.[0] || '';
      const name = input('text', item.name ?? item.originalName.slice(0, item.originalName.length - extension.length), '文件名');
      name.setAttribute('aria-label', '文件名');
      name.maxLength = 70;
      name.oninput = () => { item.name = name.value; };
      const annotation = input('text', item.annotation || '', '添加备注');
      annotation.maxLength = 1000;
      annotation.setAttribute('aria-label', '备注');
      annotation.oninput = () => { item.annotation = annotation.value; };
      const actions = el('div', 'media-actions');
      actions.append(el('span', '', (index + 1) + ' · ' + (item.kind === 'live' ? '实况' : item.kind === 'video' ? '视频' : '照片') + ' ' + extension));
      for (const delta of [-1, 1]) {
        const move = button(delta < 0 ? '上移' : '下移', () => {
          const neighbor = items.filter(i => !i.removed)[index + delta];
          if (!neighbor) return;
          const a = items.indexOf(item), b = items.indexOf(neighbor);
          [items[a], items[b]] = [items[b], items[a]];
          render(holder, items, pending);
          Array.from(holder.children).find(row => row.dataset.mediaId === item.id)?.scrollIntoView({block:'nearest'});
        });
        if (delta > 0) move.classList.add('move-down');
        move.disabled = !current[index + delta];
        actions.append(move);
      }
      if (pending) actions.append(button('移除', () => removePendingMediaItem(item.id)));
      detail.append(actions, name, annotation);
      row.append(thumb, detail);
      holder.append(row);
    }
  }

  function manage(journal) {
    journal = journals.find(j => journalIdentity(j) === journalIdentity(journal)) || journal;
    const { d, main, footer } = panel('organizeAlbum', '整理相册', '调整顺序、显示名称和备注。原文件保留在原位置。');
    const items = normalizeJournalMedia(journal.media).filter(item => item.kind !== 'audio');
    const holder = el('div', 'album-items');
    main.append(holder);
    render(holder, items, false);
    footer.append(button('取消', () => d.close()), button('保存更改', async () => {
      const current = journals.find(j => journalIdentity(j) === journalIdentity(journal));
      if (!current || JSON.stringify(current.media) !== JSON.stringify(journal.media)) throw new Error('附件有变化，请重新打开相册。');
      let i = 0;
      const media = current.media.map(previous => {
        if (previous.kind === 'audio') return previous;
        const { name, ...item } = items[i++];
        if (name?.trim()) {
          const ext = item.originalName.match(/\.[a-z0-9]{1,8}$/i)?.[0] || '';
          const base = name.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/\.+$/,'');
          if (base) item.originalName = base.toLowerCase().endsWith(ext.toLowerCase()) ? base : base + ext;
        }
        return item;
      });
      const next = { ...current, media, updatedAt: new Date().toISOString() };
      await commit({ journals: journals.map(j => j === current ? next : j) });
      d.close();
      Life.renderDay();
      renderJournalList();
      openJournalEntry(next);
    }, 'day-primary'));
  }
  return { render, manage };
})();
