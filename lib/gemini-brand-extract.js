const { GoogleGenAI, Type } = require('@google/genai');

const BRAND_EXTRACTION_PROMPT = `You are reading photos or artwork of a packaged food label sold in India. Your only job is to copy what is printed into the JSON fields. Do not judge whether anything is legal or correct.

Rules:
1. Copy text exactly as printed, including capital letters, spelling and punctuation. Do not fix mistakes.
2. If a field is not visible in any photo, return null. Never guess and never fill from memory of the brand.
3. If something is printed but too blurred or cut off to read, return null and add the field name to "unreadable_fields".
4. "panels_seen": list which parts of the pack the photos show (front, back, side, top, nutrition_table, ingredients).
5. Nutrition values: copy the PER 100 g (or per 100 ml) column into "values". Set "basis" to "per100". If only a per-serve column exists, set "basis" to "per_serve" and copy those numbers. Numbers only, no units. If a value says "nil", "trace" or "<0.5", return null for the number and copy the printed text into "nutrition.notes".
6. Veg mark: describe the symbol you see. "type" is "veg" or "non_veg". "shape" is "circle" or "triangle". "colour" is "green" or "brown" or another colour word you see.
7. Dates: put each date in the field matching the word printed beside it (Mfd, Mfg, Pkd, Packed on go in mfg_or_pack_text. Exp, Expiry, Use by go in expiry_or_use_by_text. Best before goes in best_before_text). If a date has no word beside it, put it in other_text. Copy the printed words with the date, for example "MFD 21/05/26".
8. Allergen text: copy the full allergen statement (Contains / May contain / processed in a facility...) into allergen_text.
9. declarations_found: copy any other warning or special statement you see, one per array item (for example "CONTAINS CAFFEINE", "CHEWING OF PAN MASALA IS INJURIOUS TO HEALTH", "CONTAINS NATURALLY OCCURRING SUGARS", "Contains added MONOSODIUM GLUTAMATE").
10. claims: copy each claim printed on the pack as short text, one per item (for example "No added sugar", "100% natural", "Low fat", "Zero trans fat"). Include health words like "diabetic friendly" or "boosts immunity" if printed.
11. language: "english", "hindi", "both" or "other_only", for the mandatory information.
12. Return only JSON matching the schema.`;

function nullableString(enumValues) {
  const property = { type: Type.STRING, nullable: true };
  if (enumValues) property.enum = enumValues;
  return property;
}

function nullableNumber() {
  return { type: Type.NUMBER, nullable: true };
}

function nullableBoolean() {
  return { type: Type.BOOLEAN, nullable: true };
}

const BRAND_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    panels_seen: { type: Type.ARRAY, items: { type: Type.STRING } },
    unreadable_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
    name_of_food: nullableString(),
    brand_name: nullableString(),
    ingredients_text: nullableString(),
    language: nullableString(['english', 'hindi', 'both', 'other_only']),
    nutrition: {
      type: Type.OBJECT,
      properties: {
        present: { type: Type.BOOLEAN },
        basis: nullableString(['per100', 'per_serve']),
        values: {
          type: Type.OBJECT,
          properties: {
            energy_kcal: nullableNumber(),
            protein_g: nullableNumber(),
            carbohydrate_g: nullableNumber(),
            total_sugars_g: nullableNumber(),
            added_sugars_g: nullableNumber(),
            total_fat_g: nullableNumber(),
            saturated_fat_g: nullableNumber(),
            trans_fat_g: nullableNumber(),
            cholesterol_mg: nullableNumber(),
            sodium_mg: nullableNumber()
          }
        },
        serving_size_text: nullableString(),
        servings_per_pack: nullableNumber(),
        rda_percent_present: nullableBoolean(),
        notes: nullableString()
      }
    },
    veg_mark: {
      type: Type.OBJECT,
      properties: {
        present: { type: Type.BOOLEAN },
        type: nullableString(['veg', 'non_veg']),
        shape: nullableString(),
        colour: nullableString()
      }
    },
    manufacturer: {
      type: Type.OBJECT,
      properties: {
        name: nullableString(),
        address: nullableString(),
        qualifier_text: nullableString(),
        importer_text: nullableString()
      }
    },
    fssai: {
      type: Type.OBJECT,
      properties: {
        logo_present: { type: Type.BOOLEAN },
        licence_number: nullableString()
      }
    },
    net_quantity_text: nullableString(),
    mrp_present: { type: Type.BOOLEAN },
    mrp_text: nullableString(),
    consumer_care_present: { type: Type.BOOLEAN },
    consumer_care_text: nullableString(),
    batch_text: nullableString(),
    dates: {
      type: Type.OBJECT,
      properties: {
        mfg_or_pack_text: nullableString(),
        expiry_or_use_by_text: nullableString(),
        best_before_text: nullableString(),
        other_text: nullableString()
      }
    },
    country_of_origin_text: nullableString(),
    instructions_text: nullableString(),
    allergen_text: nullableString(),
    declarations_found: { type: Type.ARRAY, items: { type: Type.STRING } },
    spice_content_text: nullableString(),
    salt_percent_text: nullableString(),
    oil_declaration_text: nullableString(),
    claims: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ['panels_seen', 'nutrition', 'veg_mark', 'manufacturer', 'fssai', 'dates', 'claims']
};

function hasGeminiApiKey() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  return apiKey.length > 0 &&
    apiKey !== 'your_google_ai_studio_api_key_here' &&
    apiKey !== 'AIzaSyYourActualKeyHere';
}

function isTransientGeminiError(error) {
  return [
    error && error.status,
    error && error.statusCode,
    error && error.code,
    error && error.response && error.response.status,
    error && error.response && error.response.statusCode
  ].some((status) => Number(status) === 429 || Number(status) === 503);
}

function nullableText(value) {
  return typeof value === 'string' ? value : null;
}

function normalizeNumber(value) {
  return typeof value === 'number' && isFinite(value) ? value : null;
}

function normalizeStringArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
}

function validateAndNormalize(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const nutritionSrc = src.nutrition && typeof src.nutrition === 'object' ? src.nutrition : {};
  const valuesSrc = nutritionSrc.values && typeof nutritionSrc.values === 'object' ? nutritionSrc.values : {};
  const vegSrc = src.veg_mark && typeof src.veg_mark === 'object' ? src.veg_mark : {};
  const manufacturerSrc = src.manufacturer && typeof src.manufacturer === 'object' ? src.manufacturer : {};
  const fssaiSrc = src.fssai && typeof src.fssai === 'object' ? src.fssai : {};
  const datesSrc = src.dates && typeof src.dates === 'object' ? src.dates : {};

  const basis = ['per100', 'per_serve'].includes(nutritionSrc.basis) ? nutritionSrc.basis : null;
  const vegType = ['veg', 'non_veg'].includes(vegSrc.type) ? vegSrc.type : null;
  const language = ['english', 'hindi', 'both', 'other_only'].includes(src.language) ? src.language : null;

  return {
    panels_seen: normalizeStringArray(src.panels_seen),
    unreadable_fields: normalizeStringArray(src.unreadable_fields),
    name_of_food: nullableText(src.name_of_food),
    brand_name: nullableText(src.brand_name),
    ingredients_text: nullableText(src.ingredients_text),
    language,
    nutrition: {
      present: typeof nutritionSrc.present === 'boolean' ? nutritionSrc.present : false,
      basis,
      values: {
        energy_kcal: normalizeNumber(valuesSrc.energy_kcal),
        protein_g: normalizeNumber(valuesSrc.protein_g),
        carbohydrate_g: normalizeNumber(valuesSrc.carbohydrate_g),
        total_sugars_g: normalizeNumber(valuesSrc.total_sugars_g),
        added_sugars_g: normalizeNumber(valuesSrc.added_sugars_g),
        total_fat_g: normalizeNumber(valuesSrc.total_fat_g),
        saturated_fat_g: normalizeNumber(valuesSrc.saturated_fat_g),
        trans_fat_g: normalizeNumber(valuesSrc.trans_fat_g),
        cholesterol_mg: normalizeNumber(valuesSrc.cholesterol_mg),
        sodium_mg: normalizeNumber(valuesSrc.sodium_mg)
      },
      serving_size_text: nullableText(nutritionSrc.serving_size_text),
      servings_per_pack: normalizeNumber(nutritionSrc.servings_per_pack),
      rda_percent_present: typeof nutritionSrc.rda_percent_present === 'boolean' ? nutritionSrc.rda_percent_present : null,
      notes: nullableText(nutritionSrc.notes)
    },
    veg_mark: {
      present: typeof vegSrc.present === 'boolean' ? vegSrc.present : false,
      type: vegType,
      shape: nullableText(vegSrc.shape),
      colour: nullableText(vegSrc.colour)
    },
    manufacturer: {
      name: nullableText(manufacturerSrc.name),
      address: nullableText(manufacturerSrc.address),
      qualifier_text: nullableText(manufacturerSrc.qualifier_text),
      importer_text: nullableText(manufacturerSrc.importer_text)
    },
    fssai: {
      logo_present: typeof fssaiSrc.logo_present === 'boolean' ? fssaiSrc.logo_present : false,
      licence_number: nullableText(fssaiSrc.licence_number)
    },
    net_quantity_text: nullableText(src.net_quantity_text),
    mrp_present: typeof src.mrp_present === 'boolean' ? src.mrp_present : false,
    mrp_text: nullableText(src.mrp_text),
    consumer_care_present: typeof src.consumer_care_present === 'boolean' ? src.consumer_care_present : false,
    consumer_care_text: nullableText(src.consumer_care_text),
    batch_text: nullableText(src.batch_text),
    dates: {
      mfg_or_pack_text: nullableText(datesSrc.mfg_or_pack_text),
      expiry_or_use_by_text: nullableText(datesSrc.expiry_or_use_by_text),
      best_before_text: nullableText(datesSrc.best_before_text),
      other_text: nullableText(datesSrc.other_text)
    },
    country_of_origin_text: nullableText(src.country_of_origin_text),
    instructions_text: nullableText(src.instructions_text),
    allergen_text: nullableText(src.allergen_text),
    declarations_found: normalizeStringArray(src.declarations_found),
    spice_content_text: nullableText(src.spice_content_text),
    salt_percent_text: nullableText(src.salt_percent_text),
    oil_declaration_text: nullableText(src.oil_declaration_text),
    claims: normalizeStringArray(src.claims)
  };
}

async function extractBrandLabelFromImages(images) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!hasGeminiApiKey()) {
    const err = new Error('Server is missing GEMINI_API_KEY. Add it to .env.');
    err.statusCode = 500;
    throw err;
  }
  if (!Array.isArray(images) || images.length === 0 || images.length > 6) {
    const err = new Error('Please upload between 1 and 6 label photos or PDFs.');
    err.statusCode = 400;
    throw err;
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  const parts = [{ text: BRAND_EXTRACTION_PROMPT }];
  for (const img of images) {
    if (!img || typeof img.data !== 'string' || !allowedMimes.includes(img.mimeType)) {
      const err = new Error('Invalid file payload. Expected JPEG, PNG, WebP, or PDF base64.');
      err.statusCode = 400;
      throw err;
    }
    const cleanBase64 = img.data.replace(/^data:[^;]+;base64,/i, '');
    if (cleanBase64.length > 6 * 1024 * 1024) {
      const err = new Error('Image too large after resize.');
      err.statusCode = 413;
      throw err;
    }
    parts.push({ inlineData: { mimeType: img.mimeType, data: cleanBase64 } });
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fallbackModel = 'gemini-3.5-flash-lite';
  const generateContent = (selectedModel) => ai.models.generateContent({
    model: selectedModel,
    contents: [{ role: 'user', parts }],
    config: { temperature: 0, responseMimeType: 'application/json', responseSchema: BRAND_RESPONSE_SCHEMA }
  });

  let response;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await generateContent(model);
      break;
    } catch (error) {
      if (!isTransientGeminiError(error)) throw error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
      } else {
        if (model === fallbackModel) throw error;
        response = await generateContent(fallbackModel);
      }
    }
  }

  if (!response || !response.text) {
    const err = new Error('Empty response from Gemini API.');
    err.statusCode = 502;
    throw err;
  }
  return validateAndNormalize(JSON.parse(response.text));
}

module.exports = {
  extractBrandLabelFromImages,
  validateAndNormalize,
  hasGeminiApiKey,
  BRAND_EXTRACTION_PROMPT,
  BRAND_RESPONSE_SCHEMA
};
