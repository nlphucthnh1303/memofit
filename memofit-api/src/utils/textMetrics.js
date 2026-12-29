const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeToken = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, '')
    .trim();

const normalizeSentence = (str) =>
  String(str || '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const normalizeKeywordList = (keywords) => {
  if (!Array.isArray(keywords)) return [];
  const unique = new Set();
  for (const item of keywords) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) unique.add(trimmed);
    }
  }
  return Array.from(unique);
};

const analyzeKeywordUsage = (text, targetKeywords = []) => {
  const content = String(text || '');
  const cleanKeywords = normalizeKeywordList(targetKeywords);
  const usedKeywords = cleanKeywords.filter((kw) => {
    const escaped = escapeRegex(kw.toLowerCase());
    const pattern = kw.includes(' ')
      ? new RegExp(`\\b${escaped}\\b`, 'i')
      : new RegExp(`\\b${escaped}(?:s|es|ed|d|ing|ly|er|est)?\\b`, 'i');
    return pattern.test(content);
  });
  return { targetKeywords: cleanKeywords, usedKeywords };
};

const analyzeTextMetrics = (content, targetKeywords = []) => {
  const text = String(content || '');
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const { targetKeywords: cleanKeywords, usedKeywords } = analyzeKeywordUsage(text, targetKeywords);
  return {
    wordCount: words.length,
    targetKeywords: cleanKeywords,
    usedKeywords
  };
};

const formatToeicPartLabel = (part) => {
  if (!part) return '';
  return String(part).replace(/(?:[A-Z]+_)?PART_(\d)/g, 'Part $1');
};

module.exports = {
  escapeRegex,
  normalizeToken,
  normalizeSentence,
  normalizeKeywordList,
  analyzeKeywordUsage,
  analyzeTextMetrics,
  formatToeicPartLabel
};
