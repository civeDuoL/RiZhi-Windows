'use strict';

(function exposeJournalTags(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.RizhiJournalTags = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const DEFAULT_JOURNAL_TAGS = [
    { id: 'legacy-1', color: '#9ca3af', shortName: '低', fullName: '有点低落，想歇一歇' },
    { id: 'legacy-2', color: '#60a5fa', shortName: '缓', fullName: '慢悠悠地过了一天' },
    { id: 'legacy-3', color: '#34d399', shortName: '稳', fullName: '平常又踏实的一天' },
    { id: 'legacy-4', color: '#f59e0b', shortName: '好', fullName: '心情不错，有件开心的小事' },
    { id: 'legacy-5', color: '#ef4444', shortName: '亮', fullName: '有个瞬间，想一直记得' }
  ];
  const LEGACY_RATING_TO_TAG_ID = {
    '一星': 'legacy-1',
    '二星': 'legacy-2',
    '三星': 'legacy-3',
    '四星': 'legacy-4',
    '五星': 'legacy-5'
  };

  function normalizeJournalTagId(value) {
    return String(value || '').trim();
  }

  function normalizeJournalTagIds(value) {
    const values = Array.isArray(value) ? value : [value];
    return [...new Set(values.map(normalizeJournalTagId).filter(Boolean))];
  }

  function legacyRatingToTagId(value) {
    return LEGACY_RATING_TO_TAG_ID[normalizeJournalTagId(value)] || '';
  }

  return {
    DEFAULT_JOURNAL_TAGS,
    legacyRatingToTagId,
    normalizeJournalTagId,
    normalizeJournalTagIds
  };
}));
