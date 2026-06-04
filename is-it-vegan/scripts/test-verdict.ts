import { parseOffStatus } from "../src/lib/openFoodFacts";
import { computeVerdict } from "../src/lib/verdict";
import type { ScanResult } from "../src/types";

let failed = 0;
function check(name: string, cond: boolean, detail = "") {
  if (cond) {
    console.log(`✓ ${name}`);
  } else {
    failed++;
    console.log(`✗ ${name} ${detail}`);
  }
}

// --- parseOffStatus ---
check("non-vegan tag wins", parseOffStatus(["en:vegan", "en:non-vegan"]) === "non-vegan");
check("vegan tag", parseOffStatus(["en:vegan", "en:vegetarian"]) === "vegan");
check("maybe-vegan tag", parseOffStatus(["en:maybe-vegan"]) === "maybe");
check("unknown when no tag", parseOffStatus(["en:palm-oil-free"]) === "unknown");
check("unknown when undefined", parseOffStatus(undefined) === "unknown");

// --- computeVerdict ---
const base: ScanResult = { source: "barcode", rawText: "", notVegan: [], maybe: [] };
const product = (offStatus: "vegan" | "non-vegan" | "maybe" | "unknown") => ({
  barcode: "1", offStatus, labels: [] as string[],
});

check(
  "OFF non-vegan → bad",
  computeVerdict({ ...base, product: product("non-vegan") }).kind === "bad",
);
check(
  "OFF vegan → ok",
  computeVerdict({ ...base, product: product("vegan") }).kind === "ok",
);
check(
  "OFF maybe → warn",
  computeVerdict({ ...base, product: product("maybe") }).kind === "warn",
);
check(
  "OFF unknown + no matches → unknown",
  computeVerdict({ ...base, product: product("unknown") }).kind === "unknown",
);
check(
  "barcode not found → unknown",
  computeVerdict({ ...base, notFound: true }).kind === "unknown",
);
check(
  "lookup error → unknown",
  computeVerdict({ ...base, lookupError: true }).kind === "unknown",
);

const fakeMatch = {
  entry: { id: "x", category: "meat" as const, severity: "not-vegan" as const, note: "", terms: [] },
  matchedText: "meat",
};
check(
  "OFF unknown but matcher finds meat → bad",
  computeVerdict({ ...base, product: product("unknown"), notVegan: [fakeMatch] }).kind === "bad",
);

// OCR results
check(
  "OCR clean → ok",
  computeVerdict({ source: "ocr", rawText: "oats", notVegan: [], maybe: [] }).kind === "ok",
);
check(
  "OCR with not-vegan → bad",
  computeVerdict({ source: "ocr", rawText: "", notVegan: [fakeMatch], maybe: [] }).kind === "bad",
);

console.log(`\n${failed === 0 ? "All passed" : failed + " FAILED"}`);
process.exit(failed ? 1 : 0);
