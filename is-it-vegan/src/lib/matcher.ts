import { INGREDIENTS, VEGAN_EXCEPTIONS } from "../data/ingredients";
import type { Match, MatchResult } from "../types";

/**
 * Lower-case, strip diacritics, and collapse punctuation/whitespace to single
 * spaces. Returns the normalized string plus a map back to original indices so
 * we could highlight in future. For the MVP we only need the normalized text.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip combining accent marks
    .replace(/[^a-z0-9'\- ]+/g, " ") // keep letters, digits, apostrophe, hyphen
    .replace(/\s+/g, " ")
    .trim();
}

interface Range {
  start: number;
  end: number;
}

/** Find every [start,end) range where any exception phrase occurs. */
function exceptionRanges(text: string): Range[] {
  const ranges: Range[] = [];
  for (const phrase of VEGAN_EXCEPTIONS) {
    const p = normalize(phrase);
    if (!p) continue;
    let from = 0;
    let idx: number;
    while ((idx = text.indexOf(p, from)) !== -1) {
      ranges.push({ start: idx, end: idx + p.length });
      from = idx + p.length;
    }
  }
  return ranges;
}

function overlapsException(start: number, end: number, ranges: Range[]): boolean {
  return ranges.some((r) => start < r.end && end > r.start);
}

/**
 * Scan normalized text for known non-vegan terms.
 *
 * Matching is substring-based (so it catches e.g. German compounds like
 * "vollmilch"), but each candidate match is rejected if it sits inside a known
 * vegan phrase (e.g. "coconut milk", "milk thistle", "veggie"). Very short
 * terms are required to sit on a word boundary to avoid noise.
 */
export function scan(rawText: string): MatchResult {
  const text = normalize(rawText);
  const exceptions = exceptionRanges(text);

  const notVegan: Match[] = [];
  const maybe: Match[] = [];
  const seen = new Set<string>(); // entry.id, so each ingredient appears once

  for (const entry of INGREDIENTS) {
    if (seen.has(entry.id)) continue;
    for (const term of entry.terms) {
      const t = normalize(term);
      if (!t) continue;

      let from = 0;
      let idx: number;
      let matched: string | null = null;
      while ((idx = text.indexOf(t, from)) !== -1) {
        const start = idx;
        const end = idx + t.length;
        from = end;

        // Short single tokens must be whole words to avoid false hits.
        if (t.length <= 4 && !t.includes(" ")) {
          const before = start === 0 ? " " : text[start - 1];
          const after = end >= text.length ? " " : text[end];
          const isBoundary = !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
          if (!isBoundary) continue;
        }

        if (overlapsException(start, end, exceptions)) continue;

        matched = text.slice(start, end);
        break;
      }

      if (matched) {
        const m: Match = { entry, matchedText: matched };
        if (entry.severity === "not-vegan") notVegan.push(m);
        else maybe.push(m);
        seen.add(entry.id);
        break;
      }
    }
  }

  return { rawText, notVegan: dedupe(notVegan), maybe: dedupe(maybe) };
}

/**
 * Drop a match whose matched text is contained in another match's text, so a
 * generic hit ("milk") is hidden in favour of the more specific one
 * ("milk powder") for the same label.
 */
function dedupe(matches: Match[]): Match[] {
  return matches.filter(
    (m) =>
      !matches.some(
        (other) =>
          other !== m &&
          other.matchedText.length > m.matchedText.length &&
          other.matchedText.includes(m.matchedText),
      ),
  );
}
