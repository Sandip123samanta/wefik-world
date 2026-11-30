/**
 * Convert a Title Case headline to sentence case for display, while keeping
 * brand names, product names and acronyms intact.
 *
 * Rules: the first word stays capitalised; any word (or hyphen part) with an
 * inner capital (WordPress, PageSpeed, SaaS, HTML, WPForms) is kept as is;
 * listed proper nouns and multi-word names are protected; everything else is
 * lower-cased.
 */

const PROTECTED_PHRASES = [
  'Slider Revolution',
  'Tailwind UI',
  'Envato Elements',
  'WP Rocket',
  'Apex Forms',
  'Zenith Agency',
  'Agency Pro',
  'Core Web Vitals',
];

const PROTECTED_WORDS = new Set([
  'Elementor', 'Astra', 'Yoast', 'Divi', 'Tailwind', 'Bootstrap', 'Wefik', 'Wefik.world', 'India', 'Gutenberg',
  'Next.js', 'React', 'Google', 'Razorpay', 'Envato', 'ThemeForest',
]);

function keepPart(part: string): boolean {
  if (!part) return true;
  if (PROTECTED_WORDS.has(part)) return true;
  if (/[0-9₹]/.test(part)) return true;
  // inner capitals => brand / acronym (WordPress, HTML, SaaS, PageSpeed)
  return /[A-Z]/.test(part.slice(1));
}

export function toSentenceCase(title: string): string {
  const tokens: string[] = [];
  let text = title;
  PROTECTED_PHRASES.forEach((phrase, i) => {
    if (text.includes(phrase)) {
      tokens[i] = phrase;
      text = text.split(phrase).join(`\u0000${i}\u0000`);
    }
  });

  let first = true;
  const out = text
    .split(/(\s+)/)
    .map((word) => {
      if (/^\s+$/.test(word) || word.includes('\u0000')) {
        if (word.includes('\u0000')) first = false;
        return word;
      }
      const lead = word.match(/^[^A-Za-z0-9₹]*/)?.[0] ?? '';
      const core = word.slice(lead.length);
      const converted = core
        .split('-')
        .map((part, idx) => {
          const bare = part.replace(/[^A-Za-z0-9.₹]/g, '');
          if (first && idx === 0) return part;
          if (keepPart(bare)) return part;
          return part.toLowerCase();
        })
        .join('-');
      if (core) first = false;
      return lead + converted;
    })
    .join('');

  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
}
