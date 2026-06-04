export type Severity = "not-vegan" | "maybe";

export type Category =
  | "dairy"
  | "egg"
  | "meat"
  | "fish"
  | "honey"
  | "additive"
  | "other";

export interface IngredientEntry {
  /** Stable id, used as a React key and for de-duplicating matches. */
  id: string;
  category: Category;
  severity: Severity;
  /** Short human explanation shown to the user. */
  note: string;
  /**
   * Search terms across languages. The scanner does not know which language
   * the label is in, so every term from every language is matched.
   */
  terms: string[];
}

export interface Match {
  entry: IngredientEntry;
  /** The exact substring from the scanned text that triggered the match. */
  matchedText: string;
}

/** Output of running the local ingredient matcher over some text. */
export interface MatchResult {
  rawText: string;
  notVegan: Match[];
  maybe: Match[];
}

/** Open Food Facts' own vegan analysis for a product. */
export type OffStatus = "vegan" | "non-vegan" | "maybe" | "unknown";

export interface ProductInfo {
  barcode: string;
  name?: string;
  brand?: string;
  imageUrl?: string;
  /** Open Food Facts' computed vegan status. */
  offStatus: OffStatus;
  /** Human-readable labels from OFF, e.g. "Vegan", "Organic". */
  labels: string[];
}

/**
 * A complete result shown to the user. Comes from either an OCR scan of an
 * ingredients list, or a barcode lookup against Open Food Facts (which may
 * also be run through the local matcher to highlight specific ingredients).
 */
export interface ScanResult extends MatchResult {
  source: "ocr" | "barcode";
  /** Present for barcode scans where the product was found. */
  product?: ProductInfo;
  /** The scanned barcode (whether or not a product was found). */
  barcode?: string;
  /** Barcode scanned but not in the Open Food Facts database. */
  notFound?: boolean;
  /** Couldn't reach Open Food Facts (e.g. offline). */
  lookupError?: boolean;
}
