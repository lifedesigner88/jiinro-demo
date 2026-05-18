const TONE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/부족하여/g, "더 탐색할 여지가 있어"],
  [/부족합니다/g, "발전 가능성이 있습니다"],
  [/부족한/g, "더 발전시킬 수 있는"],
  [/이해가 필요합니다/g, "이해를 넓혀갈 수 있습니다"],
  [/필요가 있습니다/g, "여지가 있습니다"],
  [/약점/g, "성장 영역"],
  [/넓혀야 합니다/g, "넓혀갈 수 있습니다"],
];

export function softenTone(text: string): string {
  return TONE_REPLACEMENTS.reduce((acc, [pattern, replacement]) => acc.replace(pattern, replacement), text);
}

const KEYWORD_TOKEN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/(^|[^A-Za-z])ai([^A-Za-z]|$)/g, "$1AI$2"],
  [/(^|[^A-Za-z])it([^A-Za-z]|$)/g, "$1IT$2"],
  [/(^|[^A-Za-z])ui([^A-Za-z]|$)/g, "$1UI$2"],
  [/(^|[^A-Za-z])ux([^A-Za-z]|$)/g, "$1UX$2"],
];

export function normalizeKeyword(text: string): string {
  return KEYWORD_TOKEN_REPLACEMENTS.reduce(
    (acc, [pattern, replacement]) => acc.replace(pattern, replacement),
    text,
  );
}
