// Flag retired public figures in visible text. Prices are not member counts.
export function figureFlags(text) {
  const withoutPrices = text.replace(
    /(?:\b(?:Rp|IDR|USD|AUD|EUR|SGD)\s*|(?:US|AU|S)?\$\s*)\d[\d,.]*/gi,
    ' ',
  );
  const patterns = [
    ['retired-2700', /(?<![0-9,$])(?:2,700|2700)(?:\+|-plus)?(?![0-9,])/],
    ['retired-2734', /(?<![0-9,$])(?:2,734|2734)\+?(?![0-9,])/],
    ['retired-2858', /(?<![0-9,$])(?:2,858|2858)(?![0-9,])/],
    ['retired-3900', /(?<![0-9,$])(?:3,900|3900)\+(?![0-9,])/],
    ['retired-1200', /(?<![0-9,$])(?:1,200|1200)\+(?![0-9,])/],
    ['retired-2100-members', /(?<![0-9,$])(?:2,100|2100)\+?\s+members?\b/i],
    ['retired-2500', /(?<![0-9,$])(?:2,500|2500)(?:\+|-plus|(?=\s+members?\b))(?![0-9,])/],
    ['retired-1300', /(?<![0-9,$])(?:1,300|1300)\+(?![0-9,])/],
    ['retired-4500-members', /(?<![0-9,$])(?:4,500|4500)\s+(?:members?|founders?|people)\b/i],
    ['unapproved-new-member-count', /(?<![0-9,$])\+?\s*\d[\d,]*\s+new\s+members?\b/i],
    ['retired-4400-attendees', /(?<![0-9,$])(?:4,400|4400)\+\s+attendees\b/i],
    ['retired-3400-attendees', /(?<![0-9,$])(?:3,400|3400)\+\s+attendees\b/i],
    ['retired-60-events', /(?<![0-9,$])60\+\s+events\b/i],
    ['retired-audience-percent', /(?:40\s*%\s*(?:startup )?founders|25\s*%\s*engineers|10\s*%\s*investors)/i],
  ];
  return patterns.filter(([, pattern]) => pattern.test(withoutPrices)).map(([name]) => name);
}
