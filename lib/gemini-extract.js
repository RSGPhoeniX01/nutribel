const { GoogleGenAI, Type } = require('@google/genai');

const EXTRACTION_PROMPT = `You read photos of Indian packaged-food labels and return data as JSON.
Rules:
1. Copy values exactly as printed. Never guess, estimate or calculate. If a value is not visible or not readable, use null.
2. Say which basis the nutrition table uses: per 100 g, per 100 ml, per serve, or both. Fill nutrition_per_100 only from a per-100 column. If only a per-serve column exists, fill nutrition_per_serve and set nutrition_basis to 'per_serve'.
3. Keep units as printed. Energy in kJ goes in energy_kj and energy in kcal goes in energy_kcal. Sodium goes in sodium_mg. If the label gives only salt, put it in salt_g and leave sodium_mg null.
4. Copy the ingredient list word for word, in printed order, including INS numbers, percentages and brackets. Labels may be in English, Hindi or both. Keep the original language.
5. List every front-of-pack claim you can see, exactly as written (for example 'No added sugar', 'Multigrain').
6. Give each nutrient a confidence from 0 to 1. Use below 0.7 for blurry, curved, glared or partly hidden text.
7. Name the fields you could not read in unreadable_fields. Describe photo problems in image_quality_notes.
8. Output only JSON that matches the schema. No commentary.`;

function nutrientFieldSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      value: { type: Type.NUMBER, nullable: true },
      confidence: { type: Type.NUMBER }
    },
    required: ['value', 'confidence']
  };
}

function nutritionBlockSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      energy_kcal: nutrientFieldSchema(),
      energy_kj: nutrientFieldSchema(),
      protein_g: nutrientFieldSchema(),
      carbohydrate_g: nutrientFieldSchema(),
      total_sugars_g: nutrientFieldSchema(),
      added_sugars_g: nutrientFieldSchema(),
      total_fat_g: nutrientFieldSchema(),
      saturated_fat_g: nutrientFieldSchema(),
      trans_fat_g: nutrientFieldSchema(),
      cholesterol_mg: nutrientFieldSchema(),
      dietary_fibre_g: nutrientFieldSchema(),
      sodium_mg: nutrientFieldSchema(),
      salt_g: nutrientFieldSchema()
    }
  };
}

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    product_name: { type: Type.STRING, nullable: true },
    brand: { type: Type.STRING, nullable: true },
    net_quantity: {
      type: Type.OBJECT,
      nullable: true,
      properties: { value: { type: Type.NUMBER, nullable: true }, unit: { type: Type.STRING, nullable: true } }
    },
    serving_size: {
      type: Type.OBJECT,
      nullable: true,
      properties: { value: { type: Type.NUMBER, nullable: true }, unit: { type: Type.STRING, nullable: true } }
    },
    servings_per_pack: { type: Type.NUMBER, nullable: true },
    nutrition_basis: { type: Type.STRING, enum: ['per_100g', 'per_100ml', 'per_serve', 'both', 'unknown'] },
    nutrition_per_100: nutritionBlockSchema(),
    nutrition_per_serve: nutritionBlockSchema(),
    ingredients_text: { type: Type.STRING, nullable: true },
    ingredients_language: { type: Type.STRING, nullable: true, enum: ['en', 'hi', 'both'] },
    front_claims: { type: Type.ARRAY, items: { type: Type.STRING } },
    allergen_statement: { type: Type.STRING, nullable: true },
    veg_mark: { type: Type.STRING, nullable: true, enum: ['veg', 'non_veg'] },
    fssai_licence_number: { type: Type.STRING, nullable: true },
    date_marking: { type: Type.STRING, nullable: true },
    manufacturer_address_present: { type: Type.BOOLEAN, nullable: true },
    unreadable_fields: { type: Type.ARRAY, items: { type: Type.STRING } },
    image_quality_notes: { type: Type.STRING, nullable: true }
  },
  required: ['nutrition_basis', 'nutrition_per_100', 'nutrition_per_serve', 'front_claims', 'unreadable_fields']
};

const NUTRIENT_KEYS = [
  'energy_kcal', 'energy_kj', 'protein_g', 'carbohydrate_g',
  'total_sugars_g', 'added_sugars_g', 'total_fat_g', 'saturated_fat_g',
  'trans_fat_g', 'cholesterol_mg', 'dietary_fibre_g', 'sodium_mg', 'salt_g'
];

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

function normalizeBlock(block) {
  const out = {};
  const src = block && typeof block === 'object' ? block : {};
  for (const key of NUTRIENT_KEYS) {
    const entry = src[key];
    if (entry && typeof entry === 'object') {
      const v = typeof entry.value === 'number' && isFinite(entry.value) && entry.value >= 0 ? entry.value : null;
      const c = typeof entry.confidence === 'number' && isFinite(entry.confidence)
        ? Math.max(0, Math.min(1, entry.confidence))
        : (v == null ? 0 : 0.8);
      out[key] = { value: v, confidence: c };
    } else {
      out[key] = { value: null, confidence: 0 };
    }
  }
  return out;
}

function validateAndNormalize(raw) {
  const allowedBasis = ['per_100g', 'per_100ml', 'per_serve', 'both', 'unknown'];
  return {
    product_name: typeof raw.product_name === 'string' ? raw.product_name.trim() || null : null,
    brand: typeof raw.brand === 'string' ? raw.brand.trim() || null : null,
    net_quantity: raw.net_quantity && typeof raw.net_quantity === 'object'
      ? { value: typeof raw.net_quantity.value === 'number' ? raw.net_quantity.value : null, unit: typeof raw.net_quantity.unit === 'string' ? raw.net_quantity.unit : null }
      : { value: null, unit: null },
    serving_size: raw.serving_size && typeof raw.serving_size === 'object'
      ? { value: typeof raw.serving_size.value === 'number' ? raw.serving_size.value : null, unit: typeof raw.serving_size.unit === 'string' ? raw.serving_size.unit : null }
      : { value: null, unit: null },
    servings_per_pack: typeof raw.servings_per_pack === 'number' ? raw.servings_per_pack : null,
    nutrition_basis: allowedBasis.includes(raw.nutrition_basis) ? raw.nutrition_basis : 'unknown',
    nutrition_per_100: normalizeBlock(raw.nutrition_per_100),
    nutrition_per_serve: normalizeBlock(raw.nutrition_per_serve),
    ingredients_text: typeof raw.ingredients_text === 'string' ? raw.ingredients_text.trim() || null : null,
    ingredients_language: ['en', 'hi', 'both'].includes(raw.ingredients_language) ? raw.ingredients_language : null,
    front_claims: Array.isArray(raw.front_claims) ? raw.front_claims.filter((x) => typeof x === 'string') : [],
    allergen_statement: typeof raw.allergen_statement === 'string' ? raw.allergen_statement.trim() || null : null,
    veg_mark: ['veg', 'non_veg'].includes(raw.veg_mark) ? raw.veg_mark : null,
    fssai_licence_number: typeof raw.fssai_licence_number === 'string' ? raw.fssai_licence_number.trim() || null : null,
    date_marking: typeof raw.date_marking === 'string' ? raw.date_marking.trim() || null : null,
    manufacturer_address_present: typeof raw.manufacturer_address_present === 'boolean' ? raw.manufacturer_address_present : null,
    unreadable_fields: Array.isArray(raw.unreadable_fields) ? raw.unreadable_fields.filter((x) => typeof x === 'string') : [],
    image_quality_notes: typeof raw.image_quality_notes === 'string' ? raw.image_quality_notes.trim() || null : null
  };
}

async function extractLabelFromImages(images) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!hasGeminiApiKey()) {
    const err = new Error('Server is missing GEMINI_API_KEY. Add it to .env.');
    err.statusCode = 500;
    throw err;
  }
  if (!Array.isArray(images) || images.length === 0 || images.length > 4) {
    const err = new Error('Please upload between 1 and 4 label images.');
    err.statusCode = 400;
    throw err;
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  const parts = [{ text: EXTRACTION_PROMPT }];
  for (const img of images) {
    if (!img || typeof img.data !== 'string' || !allowedMimes.includes(img.mimeType)) {
      const err = new Error('Invalid image payload. Expected JPEG, PNG, or WebP base64.');
      err.statusCode = 400;
      throw err;
    }
    const cleanBase64 = img.data.replace(/^data:image\/[a-z]+;base64,/i, '');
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
    config: { temperature: 0, responseMimeType: 'application/json', responseSchema: RESPONSE_SCHEMA }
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

  if (!response.text) {
    const err = new Error('Empty response from Gemini API.');
    err.statusCode = 502;
    throw err;
  }
  return validateAndNormalize(JSON.parse(response.text));
}

module.exports = { extractLabelFromImages, validateAndNormalize, hasGeminiApiKey, EXTRACTION_PROMPT, RESPONSE_SCHEMA };