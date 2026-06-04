import type { IngredientEntry } from "../types";

/**
 * Multilingual database of ingredients that are not vegan (or may not be).
 *
 * The scanner does not know which language a label is written in, so every
 * term from every language is matched against the scanned text. Matching is
 * done on a diacritic-stripped, lower-cased version of the text (see
 * lib/matcher.ts), so terms here can be written without accents.
 *
 * Languages currently covered: English (en), Spanish (es), French (fr),
 * German (de), Italian (it), Portuguese (pt), Dutch (nl).
 *
 * NOTE: This is an MVP list, not a substitute for reading the label. When in
 * doubt the UI tells the user to double-check.
 */
export const INGREDIENTS: IngredientEntry[] = [
  // ----------------------------- DAIRY -----------------------------
  {
    id: "milk",
    category: "dairy",
    severity: "not-vegan",
    note: "Milk is an animal product.",
    terms: [
      "milk", "leche", "lait", "milch", "vollmilch", "magermilch", "latte",
      "leite", "melk", "buttermilk", "buttermilch", "suero de leche",
    ],
  },
  {
    id: "butter",
    category: "dairy",
    severity: "not-vegan",
    note: "Dairy butter.",
    terms: [
      "butter", "mantequilla", "beurre", "burro", "manteiga", "boter",
      "butterfat", "butteroil", "butterreinfett",
    ],
  },
  {
    id: "cheese",
    category: "dairy",
    severity: "not-vegan",
    note: "Cheese is made from milk.",
    terms: [
      "cheese", "queso", "fromage", "kase", "formaggio", "queijo", "kaas",
      "parmesan", "parmigiano", "mozzarella", "cheddar", "ricotta",
    ],
  },
  {
    id: "cream",
    category: "dairy",
    severity: "not-vegan",
    note: "Dairy cream.",
    terms: [
      "cream", "nata", "creme de leite", "creme", "crema de leche", "creme",
      "sahne", "rahm", "panna", "room", "schlagsahne",
    ],
  },
  {
    id: "whey",
    category: "dairy",
    severity: "not-vegan",
    note: "Whey is a milk by-product.",
    terms: [
      "whey", "suero lacteo", "lactoserum", "petit-lait", "molke", "molkenpulver",
      "siero di latte", "soro de leite", "wei-eiwit", "wei poeder",
    ],
  },
  {
    id: "casein",
    category: "dairy",
    severity: "not-vegan",
    note: "Casein / caseinate is a milk protein.",
    terms: [
      "casein", "caseinate", "caseina", "caseinato", "caseine", "kasein",
      "caseinaat",
    ],
  },
  {
    id: "lactose",
    category: "dairy",
    severity: "not-vegan",
    note: "Lactose is milk sugar.",
    terms: ["lactose", "lactosa", "laktose", "lattosio"],
  },
  {
    id: "yogurt",
    category: "dairy",
    severity: "not-vegan",
    note: "Yogurt is usually made from milk.",
    terms: ["yogurt", "yoghurt", "yogur", "yaourt", "joghurt", "iogurte"],
  },
  {
    id: "milk-solids",
    category: "dairy",
    severity: "not-vegan",
    note: "Milk powder / milk solids.",
    terms: [
      "milk powder", "milk solids", "milk fat", "skimmed milk", "leche en polvo",
      "lait en poudre", "milchpulver", "milcheiweiss", "latte in polvere",
      "leite em po", "melkpoeder",
    ],
  },
  {
    id: "ghee-curd",
    category: "dairy",
    severity: "not-vegan",
    note: "Ghee / curd / quark are dairy.",
    terms: ["ghee", "curd", "quark", "cuajada", "caillebotte", "topfen", "kwark"],
  },

  // ------------------------------ EGG ------------------------------
  {
    id: "egg",
    category: "egg",
    severity: "not-vegan",
    note: "Eggs are an animal product.",
    terms: [
      "egg", "eggs", "huevo", "huevos", "oeuf", "oeufs", "eier", "eipulver",
      "vollei", "eigelb", "eiklar", "uovo", "uova", "ovo", "ovos",
    ],
  },
  {
    id: "albumen",
    category: "egg",
    severity: "not-vegan",
    note: "Albumen / albumin is egg white protein.",
    terms: [
      "albumen", "albumin", "ovalbumin", "ovoalbumina", "albumina", "albumine",
      "eialbumin",
    ],
  },
  {
    id: "lysozyme",
    category: "egg",
    severity: "not-vegan",
    note: "Lysozyme (E1105) is usually derived from egg white.",
    terms: ["lysozyme", "lisozima", "lysozym", "e1105", "e 1105"],
  },

  // ------------------------------ MEAT -----------------------------
  {
    id: "meat",
    category: "meat",
    severity: "not-vegan",
    note: "Meat is an animal product.",
    terms: ["meat", "carne", "viande", "fleisch", "vlees"],
  },
  {
    id: "pork",
    category: "meat",
    severity: "not-vegan",
    note: "Pork.",
    terms: [
      "pork", "bacon", "ham", "cerdo", "jamon", "porc", "jambon", "schwein",
      "schinken", "speck", "maiale", "prosciutto", "porco", "presunto",
      "varken", "spek",
    ],
  },
  {
    id: "beef",
    category: "meat",
    severity: "not-vegan",
    note: "Beef / veal.",
    terms: [
      "beef", "veal", "ternera", "vacuno", "boeuf", "rindfleisch", "rind",
      "manzo", "vitello", "rund",
    ],
  },
  {
    id: "poultry",
    category: "meat",
    severity: "not-vegan",
    note: "Chicken / poultry.",
    terms: [
      "chicken", "poultry", "pollo", "poulet", "volaille", "hahnchen", "huhn",
      "gefluegel", "frango", "kip", "gevogelte",
    ],
  },
  {
    id: "sausage-meat",
    category: "meat",
    severity: "not-vegan",
    note: "Sausage / processed meat.",
    terms: [
      "sausage", "salami", "chorizo", "salchicha", "saucisse", "wurst",
      "salsiccia", "salsicha", "worst",
    ],
  },
  {
    id: "gelatin",
    category: "meat",
    severity: "not-vegan",
    note: "Gelatin is made from animal collagen.",
    terms: [
      "gelatin", "gelatine", "gelatina", "gelatine", "gelee", "e441",
    ],
  },
  {
    id: "lard",
    category: "meat",
    severity: "not-vegan",
    note: "Lard / animal fat.",
    terms: [
      "lard", "tallow", "suet", "manteca de cerdo", "saindoux", "schmalz",
      "talg", "strutto", "sego", "banha", "reuzel", "dripping",
    ],
  },
  {
    id: "rennet",
    category: "meat",
    severity: "not-vegan",
    note: "Rennet (used in cheese) is usually from animal stomachs.",
    terms: [
      "rennet", "cuajo", "presure", "lab-ferment", "labferment", "caglio",
      "coalho", "stremsel",
    ],
  },

  // ------------------------------ FISH -----------------------------
  {
    id: "fish",
    category: "fish",
    severity: "not-vegan",
    note: "Fish.",
    terms: [
      "fish", "pescado", "poisson", "fisch", "pesce", "peixe", "vis",
      "tuna", "atun", "thon", "thunfisch", "tonno", "atum",
      "salmon", "saumon", "lachs", "salmone", "cod", "bacalao", "kabeljau",
    ],
  },
  {
    id: "anchovy",
    category: "fish",
    severity: "not-vegan",
    note: "Anchovy (often hidden in sauces and dressings).",
    terms: ["anchovy", "anchovies", "anchoa", "anchois", "sardelle", "acciuga", "anchova"],
  },
  {
    id: "shellfish",
    category: "fish",
    severity: "not-vegan",
    note: "Shellfish / crustaceans / molluscs.",
    terms: [
      "shellfish", "shrimp", "prawn", "crab", "lobster", "mussel", "oyster",
      "clam", "squid", "octopus", "gamba", "camaron", "marisco", "crevette",
      "garnele", "krabbe", "muschel", "gambero", "calamar", "pulpo", "lula",
      "garnaal", "mossel",
    ],
  },
  {
    id: "fish-sauce",
    category: "fish",
    severity: "not-vegan",
    note: "Fish sauce / oyster sauce / surimi.",
    terms: ["fish sauce", "oyster sauce", "surimi", "salsa de pescado", "nuoc mam"],
  },
  {
    id: "isinglass",
    category: "fish",
    severity: "not-vegan",
    note: "Isinglass is a fish-derived fining agent (common in some beers/wines).",
    terms: ["isinglass", "colle de poisson", "hausenblase", "colla di pesce"],
  },
  {
    id: "caviar-roe",
    category: "fish",
    severity: "not-vegan",
    note: "Fish roe / caviar.",
    terms: ["caviar", "roe", "hueva", "rogen", "kaviaar"],
  },

  // ------------------------------ HONEY ----------------------------
  {
    id: "honey",
    category: "honey",
    severity: "not-vegan",
    note: "Honey is made by bees.",
    terms: ["honey", "miel", "honig", "miele", "mel", "honing"],
  },
  {
    id: "beeswax",
    category: "honey",
    severity: "not-vegan",
    note: "Beeswax (E901).",
    terms: [
      "beeswax", "cera de abejas", "cire d'abeille", "bienenwachs",
      "cera d'api", "cera de abelha", "bijenwas", "e901",
    ],
  },
  {
    id: "propolis-royal-jelly",
    category: "honey",
    severity: "not-vegan",
    note: "Propolis / royal jelly are bee products.",
    terms: ["propolis", "royal jelly", "jalea real", "gelee royale", "pappa reale", "geleia real"],
  },

  // --------------------------- ADDITIVES ---------------------------
  {
    id: "carmine",
    category: "additive",
    severity: "not-vegan",
    note: "Carmine / cochineal (E120) is a red dye made from insects.",
    terms: [
      "carmine", "carminic", "cochineal", "cochinilla", "carmin", "cochenille",
      "karmin", "cocciniglia", "carminio", "cochonilha", "e120", "e 120",
    ],
  },
  {
    id: "shellac",
    category: "additive",
    severity: "not-vegan",
    note: "Shellac (E904) is secreted by the lac insect.",
    terms: [
      "shellac", "goma laca", "gomme-laque", "schellack", "gommalacca",
      "goma-laca", "schellak", "e904", "e 904",
    ],
  },
  {
    id: "lanolin",
    category: "additive",
    severity: "not-vegan",
    note: "Lanolin (E913) comes from sheep's wool.",
    terms: ["lanolin", "lanolina", "lanoline", "e913"],
  },
  {
    id: "bone-phosphate",
    category: "additive",
    severity: "not-vegan",
    note: "Bone phosphate / bone char (E542).",
    terms: ["bone phosphate", "bone char", "fosfato de hueso", "e542"],
  },

  // ----------------------- MAYBE / AMBIGUOUS -----------------------
  {
    id: "natural-flavour",
    category: "other",
    severity: "maybe",
    note: "Natural flavours can be plant- or animal-derived. Check with the brand.",
    terms: [
      "natural flavour", "natural flavor", "natural flavouring", "aroma natural",
      "arome naturel", "natuerliches aroma", "aroma naturale",
    ],
  },
  {
    id: "lecithin",
    category: "additive",
    severity: "maybe",
    note: "Lecithin (E322) is usually soy/sunflower (vegan) but can be from egg.",
    terms: ["lecithin", "lecitina", "lecithine", "e322", "e 322"],
  },
  {
    id: "mono-diglycerides",
    category: "additive",
    severity: "maybe",
    note: "Mono- & diglycerides (E471) can be plant- or animal-derived.",
    terms: [
      "mono- and diglycerides", "monoglycerides", "diglycerides",
      "mono y digliceridos", "mono- et diglycerides", "monoglyceride",
      "e471", "e 471",
    ],
  },
  {
    id: "glycerin",
    category: "additive",
    severity: "maybe",
    note: "Glycerin / glycerol (E422) can be plant- or animal-derived.",
    terms: ["glycerin", "glycerol", "glicerina", "glycerine", "glicerol", "e422"],
  },
  {
    id: "stearate",
    category: "additive",
    severity: "maybe",
    note: "Stearic acid / stearates (E470/E471) can be plant- or animal-derived.",
    terms: [
      "stearic acid", "magnesium stearate", "stearate", "acido estearico",
      "acide stearique", "stearinsaure", "e470",
    ],
  },
  {
    id: "vitamin-d3",
    category: "additive",
    severity: "maybe",
    note: "Vitamin D3 (cholecalciferol) is often from lanolin or fish. D2 is vegan.",
    terms: ["vitamin d3", "cholecalciferol", "colecalciferol", "vitamine d3"],
  },
  {
    id: "collagen",
    category: "other",
    severity: "maybe",
    note: "Collagen is animal-derived (bovine or marine).",
    terms: ["collagen", "colageno", "collagene", "kollagen", "collageen"],
  },
  {
    id: "l-cysteine",
    category: "additive",
    severity: "maybe",
    note: "L-cysteine (E920) is sometimes from feathers or hair. Can be synthetic.",
    terms: ["l-cysteine", "l-cisteina", "l-cystein", "e920"],
  },
  {
    id: "omega-3",
    category: "other",
    severity: "maybe",
    note: "Omega-3 is often from fish oil. Algae-based omega-3 is vegan.",
    terms: ["omega-3", "omega 3", "fish oil", "aceite de pescado", "huile de poisson", "fischol"],
  },
  {
    id: "mayonnaise",
    category: "egg",
    severity: "maybe",
    note: "Mayonnaise usually contains egg unless labelled vegan.",
    terms: ["mayonnaise", "mayonesa", "mayonnaise", "maionese"],
  },
];

/**
 * Phrases that CONTAIN a flagged term but are actually vegan (or are not the
 * animal product). When one of these phrases is present in the text, any
 * flagged-term match that falls inside it is suppressed.
 *
 * Example: "milk" is flagged, but "coconut milk" / "milk thistle" are vegan.
 */
export const VEGAN_EXCEPTIONS: string[] = [
  // plant milks
  "coconut milk", "soy milk", "soya milk", "almond milk", "oat milk",
  "rice milk", "cashew milk", "hazelnut milk", "hemp milk", "pea milk",
  "plant milk", "plant-based milk", "milk thistle", "milk-free", "milkless",
  "leche de coco", "leche de soja", "leche de soya", "leche de almendra",
  "leche de almendras", "leche de avena", "leche de arroz", "cardo mariano",
  "lait de coco", "lait de soja", "lait d'amande", "lait d'avoine",
  "lait de riz", "chardon-marie",
  "kokosmilch", "sojamilch", "mandelmilch", "hafermilch", "reismilch",
  "mariendistel", "latte di cocco", "latte di soia", "latte di mandorla",
  "latte di avena", "latte di riso", "leite de coco", "leite de soja",
  "leite de amendoa", "leite de aveia", "kokosmelk", "sojamelk",
  "amandelmelk", "havermelk", "rijstmelk",
  // vegan butters
  "cocoa butter", "cacao butter", "peanut butter", "shea butter",
  "almond butter", "nut butter", "coconut butter", "apple butter",
  "seed butter", "sunflower butter", "body butter",
  "manteca de cacao", "mantequilla de cacao", "manteca de cacahuete",
  "manteca de karite", "beurre de cacao", "beurre de cacahuete",
  "beurre d'arachide", "beurre de karite", "beurre d'amande",
  "kakaobutter", "erdnussbutter", "sheabutter", "burro di cacao",
  "burro di arachidi", "burro di karite", "manteiga de cacau",
  "manteiga de amendoim", "cacaoboter", "pindakaas", "sheaboter",
  // cream / misc
  "cream of tartar", "coconut cream", "creamed coconut", "crema de coco",
  // egg false-positives
  "eggplant", "veggie", "veggies", "egg-free", "eggless", "egg replacer",
  "egg substitute", "egg-free",
  // meat false-positives
  "meat-free", "meatless", "coconut meat", "nutmeat", "carne de coco",
  // honey false-positives
  "honeydew", "honeysuckle",
  // fish false-positives
  "fish-free", "fishless", "shellfish-free", "starfish",
];
