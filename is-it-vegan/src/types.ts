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

export interface ScanResult {
  rawText: string;
  notVegan: Match[];
  maybe: Match[];
}
