export const minimumSimilarity = 0.5;
const leadFraction = { numerator: 1n, denominator: 5n };
export const minimumLead = Number(leadFraction.numerator) / Number(leadFraction.denominator);

const commonWords = new Set(['a', 'an', 'the', 'show', 'me', 'please', 'about', 'tell', 'or', 'and', 'ଦେଖାନ୍ତୁ']);
const normalizedWords = phrase =>
  phrase.normalize('NFKC').toLowerCase().replace(/\p{Script=Latin}\p{M}*/gu, letter => letter.normalize('NFD').replace(/\p{M}/gu, ''))
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const tokenize = phrase => new Set(normalizedWords(phrase).filter(word => !commonWords.has(word)));


function similarity(a, b) {
  const shared = [...a].filter(token => b.has(token)).length;
  return a.size && b.size ? (2 * shared) / (a.size + b.size) : 0;
}

function exactLeadPasses(input, ranks) {
  const fraction = rank => {
    const example = tokenize(rank?.example ?? '');
    const shared = [...input].filter(token => example.has(token)).length;
    return { n: BigInt(2 * shared), d: BigInt(input.size + example.size || 1) };
  };
  const a = fraction(ranks[0]), b = fraction(ranks[1]);
  return (a.n * b.d - b.n * a.d) * leadFraction.denominator
    >= a.d * b.d * leadFraction.numerator;
}

export function classifyPhrase(phrase, crafts) {
  const input = tokenize(phrase);
  const ranks = crafts.map(craft => {
    let score = 0;
    let example = '';
    for (const candidate of craft.examples) {
      const match = similarity(input, tokenize(candidate));
      if (match > score) {
        score = match;
        example = candidate;
      }
    }
    return { id: craft.id, score, example };
  }).sort((a, b) => b.score - a.score);

  const [first] = ranks;
  const matches = first && first.score >= minimumSimilarity;
  const clearLead = matches && exactLeadPasses(input, ranks);
  return {
    craftId: clearLead ? first.id : null,
    reason: clearLead ? 'match' : matches ? 'ambiguous' : 'unfamiliar',
    ranks,
  };
}


/** Explains the very same token sets, strongest examples and exact-count lead decision. */
export function explainPhrase(phrase, crafts) {
  const words = normalizedWords(phrase);
  const input = tokenize(phrase);
  const result = classifyPhrase(phrase, crafts);
  const topScore = result.ranks[0]?.score ?? 0;
  const runnerUpScore = result.ranks[1]?.score ?? 0;
  return {
    inputTokens: [...input],
    ignoredWords: [...new Set(words.filter(word => commonWords.has(word)))],
    duplicatesRemoved: words.filter(word => !commonWords.has(word)).length - input.size,
    comparisons: result.ranks.map(rank => {
      if (!rank.example) return { id: rank.id, score: rank.score, comparison: null };
      const example = tokenize(rank.example);
      const shared = [...input].filter(token => example.has(token));
      return { id: rank.id, score: rank.score, comparison: {
        example: rank.example, exampleTokens: [...example], sharedTokens: shared,
        numerator: 2 * shared.length, denominator: input.size + example.size,
      } };
    }),
    decision: {
      topScore, runnerUpScore, lead: topScore - runnerUpScore,
      similarityThreshold: minimumSimilarity, leadThreshold: minimumLead,
      passesSimilarity: topScore >= minimumSimilarity,
      passesLead: exactLeadPasses(input, result.ranks),
    },
    result,
  };
}
