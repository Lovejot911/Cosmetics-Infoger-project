export const VERSION = "2026-12-05.1";

export const SOURCES = {
  fdaAllergens: { title: "FDA - Allergens in Cosmetics", url: "https://www.fda.gov/cosmetics/cosmetic-ingredients/allergens-cosmetics" },
  fdaFragrance: { title: "FDA - Fragrances in Cosmetics", url: "https://www.fda.gov/cosmetics/cosmetic-ingredients/fragrances-cosmetics" },
  fdaAha: { title: "FDA - Alpha Hydroxy Acids", url: "https://www.fda.gov/cosmetics/cosmetic-ingredients/alpha-hydroxy-acids" },
  fdaBha: { title: "FDA - Beta Hydroxy Acids", url: "https://www.fda.gov/cosmetics/cosmetic-ingredients/beta-hydroxy-acids" },
  euCosing: { title: "European Commission - CosIng", url: "https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-ingredient-database_en" },
  euPreservatives: { title: "EU Cosmetics Regulation - Preservatives", url: "https://webgate.ec.europa.eu/reqs2/public/v2/requirement/auxi/eu/32009R1223_spcosmet_annex_5.pdf" },
  cir: { title: "Cosmetic Ingredient Review", url: "https://www.cir-safety.org/ingredients" },
};

const make = (name, aliases, role, risk, summary, source = "euCosing", extra = {}) => ({ name, aliases, role, risk, summary, source, ...extra });

const lower = [
  ["Aqua", ["water", "eau", "aqua (water)", "water (aqua)"], "Solvent", "Water-based carrier"],
  ["Glycerin", ["glycerol"], "Humectant", "Helps attract water to skin"],
  ["Niacinamide", ["nicotinamide", "vitamin b3"], "Skin conditioning", "Supports the skin barrier"],
  ["Sodium Hyaluronate", [], "Humectant", "Water-binding conditioner"],
  ["Hyaluronic Acid", [], "Humectant", "Water-binding conditioner"],
  ["Panthenol", ["provitamin b5", "d-panthenol"], "Skin conditioning", "Soothing moisture support"],
  ["Squalane", [], "Emollient", "Skin-softening emollient"],
  ["Dimethicone", [], "Skin conditioner", "Helps reduce moisture loss"],
  ["Cetyl Alcohol", [], "Fatty alcohol / emollient", "Softens skin; not drying ethanol"],
  ["Cetearyl Alcohol", [], "Fatty alcohol / stabilizer", "Supports texture and softness"],
  ["Stearyl Alcohol", [], "Fatty alcohol / emollient", "Supports texture and softness"],
  ["Stearic Acid", [], "Emulsifier / emollient", "Supports texture and skin feel"],
  ["Carbomer", [], "Viscosity control", "Formula thickener"],
  ["Xanthan Gum", [], "Viscosity control", "Formula thickener"],
  ["Allantoin", [], "Skin conditioning", "Common soothing conditioner"],
  ["Caprylic/Capric Triglyceride", [], "Emollient", "Skin-softening emollient"],
  ["Disodium EDTA", [], "Chelating", "Helps formula stability"],
  ["Butylene Glycol", [], "Humectant / solvent", "Supports hydration and texture"],
  ["Propanediol", [], "Humectant / solvent", "Supports hydration and texture"],
  ["Pentylene Glycol", [], "Humectant / solvent", "Supports hydration and preservation"],
  ["Betaine", [], "Humectant", "Water-binding conditioner"],
  ["Ceramide NP", ["ceramide 3"], "Skin conditioning", "Barrier-supporting lipid"],
  ["Ceramide AP", ["ceramide 6 ii"], "Skin conditioning", "Barrier-supporting lipid"],
  ["Ceramide EOP", ["ceramide 1"], "Skin conditioning", "Barrier-supporting lipid"],
  ["Cholesterol", [], "Skin conditioning", "Barrier-supporting lipid"],
  ["Urea", [], "Humectant", "Hydrating; concentration affects exfoliation"],
  ["Aloe Barbadensis Leaf Juice", ["aloe vera", "aloe vera leaf juice"], "Skin conditioning", "Common soothing botanical"],
  ["Centella Asiatica Extract", ["cica", "gotu kola extract"], "Skin conditioning", "Common soothing botanical"],
  ["Colloidal Oatmeal", ["avena sativa kernel flour", "oatmeal"], "Skin protectant", "Soothing barrier support"],
  ["Zinc Oxide", [], "Skin protectant / UV filter", "Mineral topical ingredient"],
  ["Titanium Dioxide", ["ci 77891"], "Colorant / UV filter", "Mineral topical ingredient"],
].map(([name, aliases, role, benefit]) => make(name, aliases, role, 0, "No common profile-specific concern is flagged for typical topical use in this screening dataset.", "euCosing", { benefit }));

const mild = [
  ["Tocopherol", ["vitamin e"], "Antioxidant"], ["Tocopheryl Acetate", ["vitamin e acetate"], "Antioxidant"],
  ["Ascorbic Acid", ["vitamin c", "l-ascorbic acid"], "Antioxidant"], ["Sodium Ascorbyl Phosphate", [], "Antioxidant"],
  ["Magnesium Ascorbyl Phosphate", [], "Antioxidant"], ["Phenoxyethanol", [], "Preservative"],
  ["Ethylhexylglycerin", [], "Preservative booster"], ["Potassium Sorbate", [], "Preservative"],
  ["Sodium Benzoate", [], "Preservative"], ["Methylparaben", [], "Preservative"],
  ["Propylparaben", [], "Preservative"], ["Ethylparaben", [], "Preservative"], ["Butylparaben", [], "Preservative"],
].map(([name, aliases, role]) => make(name, aliases, role, 1, "Generally a lower-concern match, but concentration, formula and individual response still matter.", "cir", { profileRisks: { sensitive: 1, eczema: 1 } }));

const fragrance = ["Linalool", "Limonene", "Citral", "Geraniol", "Eugenol", "Coumarin", "Citronellol", "Benzyl Alcohol", "Benzyl Benzoate", "Benzyl Salicylate", "Hexyl Cinnamal", "Hydroxycitronellal", "Isoeugenol", "Farnesol", "Cinnamal", "Cinnamyl Alcohol", "Amyl Cinnamal"].map((name) => make(name, name === "Limonene" ? ["d-limonene"] : [], "Fragrance allergen", 2, "FDA lists this among fragrance ingredients associated with allergic reactions in some people.", "fdaAllergens", {
  profileRisks: { sensitive: 1, eczema: 1, fragrance: 2 }, leaveOnAdjustment: 1,
  profileReasons: { sensitive: "Sensitive skin can be more reactive to fragrance allergens.", eczema: "Fragrance allergens may be unsuitable for an eczema-prone barrier.", fragrance: "You selected fragrance allergy or sensitivity." },
}));

const strong = [
  ["Methylisothiazolinone", ["MI", "MIT"]], ["Methylchloroisothiazolinone", ["MCI", "CMIT"]],
  ["Formaldehyde", []], ["DMDM Hydantoin", []], ["Diazolidinyl Urea", []], ["Imidazolidinyl Urea", []],
  ["Quaternium-15", ["dowicil 200"]], ["Sodium Hydroxymethylglycinate", []], ["Bronopol", ["2-bromo-2-nitropropane-1,3-diol"]],
].map(([name, aliases]) => make(name, aliases, "Preservative / allergen concern", 3, "FDA identifies this preservative group among common cosmetic allergen concerns.", name.includes("isothiazolinone") ? "euPreservatives" : "fdaAllergens", {
  profileRisks: { sensitive: 1, eczema: 1 }, leaveOnAdjustment: 1,
  profileReasons: { sensitive: "Your sensitive-skin profile increases this concern.", eczema: "Your eczema-prone profile increases this concern." },
}));

const alcohol = (name, aliases) => make(name, aliases, "Solvent", 1, "Effect depends on amount and formula; it may feel drying or sting a compromised barrier.", "euCosing", {
  profileRisks: { dry: 1, sensitive: 1, eczema: 2 }, profileReasons: { dry: "It may add dryness for dry skin.", sensitive: "It may sting sensitive skin.", eczema: "It may be uncomfortable on a compromised barrier." },
});
const acid = (name) => make(name, [], "Alpha hydroxy acid (AHA)", 2, "AHA exfoliation depends on concentration and pH and can increase sun sensitivity.", "fdaAha", {
  profileRisks: { sensitive: 1, eczema: 1 }, leaveOnAdjustment: 1, profileReasons: { sensitive: "Exfoliating acids can irritate sensitive skin.", eczema: "Exfoliating acids may aggravate a compromised barrier." },
});
const retinoid = (name, aliases = []) => make(name, aliases, "Retinoid", 2, "Retinoids can cause dryness and irritation; strength and formulation matter.", "euCosing", {
  profileRisks: { sensitive: 1, dry: 1, eczema: 1, pregnancy: 2 }, leaveOnAdjustment: 1,
  profileReasons: { sensitive: "Retinoids can irritate sensitive skin.", dry: "Retinoids can increase dryness.", eczema: "Retinoids may aggravate a compromised barrier.", pregnancy: "You selected pregnant or trying; discuss topical retinoids with your clinician." },
});

export const INGREDIENTS = [
  ...lower, ...mild, ...fragrance, ...strong,
  make("Parfum", ["fragrance", "perfume", "aroma"], "Fragrance mixture", 2, "A general fragrance declaration can hide multiple components and may concern sensitive users.", "fdaFragrance", { profileRisks: { sensitive: 1, eczema: 1, fragrance: 2 }, leaveOnAdjustment: 1, profileReasons: { sensitive: "Fragrance can trigger sensitive skin.", eczema: "Fragrance may be unsuitable for an eczema-prone barrier.", fragrance: "You selected fragrance allergy or sensitivity." } }),
  alcohol("Alcohol Denat.", ["alcohol denat", "denatured alcohol", "sd alcohol", "sd alcohol 40-b"]), alcohol("Ethanol", ["ethyl alcohol", "alcohol"]),
  acid("Glycolic Acid"), acid("Lactic Acid"), acid("Mandelic Acid"),
  make("Salicylic Acid", ["beta hydroxy acid", "bha"], "Beta hydroxy acid (BHA)", 2, "BHA is an exfoliant and should be formulated to avoid irritation and increased sun sensitivity.", "fdaBha", { benefit: "Can suit oily or blemish-prone routines", profileRisks: { sensitive: 1, eczema: 1 }, leaveOnAdjustment: 1, profileReasons: { sensitive: "Exfoliating acids can irritate sensitive skin.", eczema: "Exfoliating acids may aggravate a compromised barrier." } }),
  retinoid("Retinol", ["vitamin a1"]), retinoid("Retinal", ["retinaldehyde"]),
  make("Retinyl Palmitate", ["vitamin a palmitate"], "Retinoid derivative", 1, "A vitamin A derivative; concentration and tolerance matter.", "euCosing", { profileRisks: { sensitive: 1, pregnancy: 3 }, profileReasons: { sensitive: "Vitamin A derivatives may irritate sensitive skin.", pregnancy: "Discuss topical vitamin A derivatives with your clinician." } }),
  make("Hydroquinone", [], "Depigmenting active", 3, "This active needs professional or region-specific guidance.", "euCosing", { profileRisks: { sensitive: 1, pregnancy: 1 }, profileReasons: { sensitive: "This active may irritate sensitive skin.", pregnancy: "Ask your clinician before use." } }),
  make("Menthol", [], "Cooling / fragrance", 2, "Cooling sensation can mask irritation and may be uncomfortable for sensitive skin.", "fdaAllergens", { profileRisks: { sensitive: 1, eczema: 1, fragrance: 1 } }),
  make("Lavandula Angustifolia Oil", ["lavender oil", "lavender flower oil"], "Essential oil / fragrance", 2, "FDA includes lavender oil among fragrance-related extracts relevant to allergy concerns.", "fdaAllergens", { profileRisks: { sensitive: 1, eczema: 1, fragrance: 2 }, leaveOnAdjustment: 1 }),
  make("Citrus Limon Peel Oil", ["lemon peel oil", "citrus limon (lemon) peel oil"], "Essential oil / fragrance", 2, "FDA includes lemon peel oil among fragrance-related extracts relevant to allergy concerns.", "fdaAllergens", { profileRisks: { sensitive: 1, eczema: 1, fragrance: 2 }, leaveOnAdjustment: 1 }),
];
