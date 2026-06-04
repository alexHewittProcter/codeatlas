import type { OffStatus, ProductInfo } from "../types";

const API = "https://world.openfoodfacts.org/api/v2/product";
const FIELDS = [
  "code",
  "product_name",
  "brands",
  "ingredients_text",
  "ingredients_analysis_tags",
  "image_front_small_url",
  "labels_tags",
].join(",");

/**
 * Map Open Food Facts' `ingredients_analysis_tags` to a simple vegan status.
 * OFF emits tags like "en:vegan", "en:non-vegan", "en:maybe-vegan",
 * "en:vegan-status-unknown" (alongside vegetarian / palm-oil tags).
 */
export function parseOffStatus(tags: string[] | undefined): OffStatus {
  if (!tags) return "unknown";
  if (tags.includes("en:non-vegan")) return "non-vegan";
  if (tags.includes("en:vegan")) return "vegan";
  if (tags.includes("en:maybe-vegan")) return "maybe";
  return "unknown";
}

/** Turn OFF label tags ("en:vegan", "en:organic") into readable labels. */
function parseLabels(tags: string[] | undefined): string[] {
  if (!tags) return [];
  return tags
    .map((t) => t.replace(/^[a-z]{2}:/, "").replace(/-/g, " "))
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .slice(0, 6);
}

export interface LookupResult {
  /** The product, or null when the barcode isn't in the database. */
  product: ProductInfo | null;
  /** Raw ingredients text, passed to the local matcher for highlighting. */
  ingredientsText: string;
}

/**
 * Look up a barcode against Open Food Facts. Throws on network failure so the
 * caller can show an "offline" message; returns { product: null } when the
 * barcode is simply not in the database.
 */
export async function lookupBarcode(barcode: string): Promise<LookupResult> {
  const code = barcode.replace(/[^0-9]/g, "");
  const res = await fetch(`${API}/${code}.json?fields=${FIELDS}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Open Food Facts returned ${res.status}`);
  const data = await res.json();

  // v2 returns status 1 (found) / 0 (not found).
  if (data.status !== 1 || !data.product) {
    return { product: null, ingredientsText: "" };
  }

  const p = data.product;
  const product: ProductInfo = {
    barcode: code,
    name: p.product_name || undefined,
    brand: (p.brands || "").split(",")[0].trim() || undefined,
    imageUrl: p.image_front_small_url || undefined,
    offStatus: parseOffStatus(p.ingredients_analysis_tags),
    labels: parseLabels(p.labels_tags),
  };
  return { product, ingredientsText: p.ingredients_text || "" };
}
