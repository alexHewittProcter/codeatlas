import type { ScanResult } from "../types";

export type VerdictKind = "ok" | "bad" | "warn" | "unknown";

export interface Verdict {
  kind: VerdictKind;
  emoji: string;
  title: string;
  subtitle: string;
}

/**
 * Decide the headline verdict for a result.
 *
 * For barcode scans we trust Open Food Facts' own analysis first; if OFF is
 * unsure (or the product wasn't found) we fall back to the local matcher run
 * over whatever ingredient text we have. OCR scans always use the matcher.
 */
export function computeVerdict(r: ScanResult): Verdict {
  if (r.source === "barcode") {
    if (r.lookupError) {
      return {
        kind: "unknown",
        emoji: "📡",
        title: "Couldn't reach the database",
        subtitle: "No internet? Try scanning the ingredients list instead.",
      };
    }
    if (r.notFound) {
      return {
        kind: "unknown",
        emoji: "🔍",
        title: "Product not found",
        subtitle:
          "It isn't in Open Food Facts yet. Try scanning the ingredients list instead.",
      };
    }
    switch (r.product?.offStatus) {
      case "non-vegan":
        return {
          kind: "bad",
          emoji: "🚫",
          title: "Not vegan",
          subtitle: "Open Food Facts lists animal-derived ingredients.",
        };
      case "vegan":
        return {
          kind: "ok",
          emoji: "✅",
          title: "Vegan",
          subtitle: "Open Food Facts marks this product as vegan.",
        };
      case "maybe":
        return {
          kind: "warn",
          emoji: "⚠️",
          title: "Might not be vegan",
          subtitle: "Open Food Facts isn't sure — check the ingredients below.",
        };
      // "unknown" → fall through to the local matcher
    }
  }

  if (r.notVegan.length > 0) {
    return {
      kind: "bad",
      emoji: "🚫",
      title: "Not vegan",
      subtitle: "We spotted animal-derived ingredients.",
    };
  }
  if (r.maybe.length > 0) {
    return {
      kind: "warn",
      emoji: "⚠️",
      title: "Might not be vegan",
      subtitle: "Some ingredients could be animal-derived — check the brand.",
    };
  }
  if (r.source === "barcode") {
    return {
      kind: "unknown",
      emoji: "❓",
      title: "Couldn't determine",
      subtitle: "No vegan status available — please read the ingredients yourself.",
    };
  }
  return {
    kind: "ok",
    emoji: "✅",
    title: "No non-vegan ingredients found",
    subtitle: "Nothing in our list turned up — but OCR isn't perfect, so give it a quick read.",
  };
}
