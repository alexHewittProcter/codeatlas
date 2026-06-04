import { scan } from "../src/lib/matcher";

interface Case {
  name: string;
  text: string;
  expectNotVegan: string[]; // entry ids that must be flagged not-vegan
  expectMaybe?: string[];
  expectClear?: boolean; // nothing flagged at all
}

const cases: Case[] = [
  {
    name: "English dairy + egg (milk powder beats generic milk)",
    text: "Ingredients: wheat flour, sugar, whole milk powder, eggs, salt.",
    expectNotVegan: ["milk-solids", "egg"],
  },
  {
    name: "Plant milk should NOT flag milk",
    text: "Ingredients: water, coconut milk, oat milk, sugar.",
    expectNotVegan: [],
    expectClear: true,
  },
  {
    name: "Cocoa butter / peanut butter are vegan",
    text: "Ingredients: cocoa butter, cocoa mass, sugar, peanut butter.",
    expectNotVegan: [],
    expectClear: true,
  },
  {
    name: "Eggplant and veggie are not eggs",
    text: "Ingredients: eggplant, veggie stock, tomato.",
    expectNotVegan: [],
    expectClear: true,
  },
  {
    name: "German compound 'Vollmilchpulver'",
    text: "Zutaten: Zucker, Vollmilchpulver, Haselnüsse, Sojalecithin.",
    expectNotVegan: ["milk-solids"],
    expectMaybe: ["lecithin"],
  },
  {
    name: "Spanish gelatin + carmine",
    text: "Ingredientes: azúcar, gelatina, colorante cochinilla (E120).",
    expectNotVegan: ["gelatin", "carmine"],
  },
  {
    name: "French honey + butter",
    text: "Ingrédients: farine, beurre, miel, sucre, oeufs.",
    expectNotVegan: ["butter", "honey", "egg"],
  },
  {
    name: "Milk thistle is a plant",
    text: "Supplement: milk thistle extract, turmeric.",
    expectNotVegan: [],
    expectClear: true,
  },
  {
    name: "Natural flavour is 'maybe'",
    text: "Ingredients: water, sugar, natural flavour, citric acid.",
    expectNotVegan: [],
    expectMaybe: ["natural-flavour"],
  },
  {
    name: "Fully vegan label stays clear",
    text: "Ingredients: oats, sunflower oil, sea salt, sunflower lecithin.",
    expectNotVegan: [],
    expectMaybe: ["lecithin"],
  },
];

let failed = 0;
for (const c of cases) {
  const r = scan(c.text);
  const nv = r.notVegan.map((m) => m.entry.id).sort();
  const mb = r.maybe.map((m) => m.entry.id).sort();
  const errs: string[] = [];

  for (const id of c.expectNotVegan) if (!nv.includes(id)) errs.push(`missing not-vegan '${id}'`);
  if (c.expectClear && (nv.length || mb.length)) errs.push(`expected clear, got nv=[${nv}] maybe=[${mb}]`);
  if (c.expectMaybe) for (const id of c.expectMaybe) if (!mb.includes(id)) errs.push(`missing maybe '${id}'`);
  // any not-vegan not expected is a false positive
  for (const id of nv) if (!c.expectNotVegan.includes(id)) errs.push(`unexpected not-vegan '${id}'`);

  if (errs.length) {
    failed++;
    console.log(`✗ ${c.name}\n    ${errs.join("\n    ")}`);
  } else {
    console.log(`✓ ${c.name}`);
  }
}

console.log(`\n${failed === 0 ? "All passed" : failed + " FAILED"} (${cases.length} cases)`);
process.exit(failed ? 1 : 0);
