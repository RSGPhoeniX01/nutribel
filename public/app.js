'use strict';

const claimIds = ['natural', 'healthy', 'nas', 'sf', 'lf', 'mg', 'ww', 'rf', 'cf', 'tf', 'db', 'bk'];
const nutrientFields = {
  energy_kcal: ['f_energy', 'n_energy'],
  total_sugars_g: ['f_sugars', 'n_sugars'],
  added_sugars_g: ['f_added', 'n_added'],
  total_fat_g: ['f_fat', 'n_fat'],
  saturated_fat_g: ['f_sat', 'n_sat'],
  trans_fat_g: ['f_trans', 'n_trans'],
  sodium_mg: ['f_sodium', 'n_sodium']
};
const extraText = {
  en: {
    step_upload: '1. Upload', step_review: '2. Review', step_verdict: '3. Verdict',
    upload_title: 'Scan a food packet', upload_hint: 'Add up to 4 clear photos: nutrition table, ingredients, front of pack, and barcode. Resized on your phone before upload.',
    btn_camera: 'Take Photo', btn_gallery: 'Choose Photos', btn_extract: 'Read Label with AI', btn_manual: 'Skip photos & enter manually',
    privacy_note: 'Photos are resized in your browser and sent for label extraction. They are not stored by this app.',
    review_title: 'Check & correct extracted values', review_hint: 'Yellow fields were blank or had low confidence. Confirm the label values before viewing the verdict.',
    product_name: 'Product name', brand_name: 'Brand', basis_label: 'Detected table basis',
    basis_per_100g: 'Per 100 g', basis_per_100ml: 'Per 100 ml', basis_per_serve: 'Per serve only', basis_both: 'Both (using per 100)', basis_unknown: 'Unknown',
    convert_serve_btn: 'Convert per-serve values to per 100 using serving size',
    btn_see_verdict: 'Confirm & See Verdict', btn_back_upload: 'Scan Another Pack',
    tab_consumer: 'Consumer Verdict', tab_brand: 'Brand Label Check (Draft)',
    btn_share_img: 'Share Result as Image', btn_edit_values: 'Edit Values', btn_print_report: 'Print / Save PDF Report',
    btn_install_app: 'Install App', salt_hint: 'Salt is shown on the label, but sodium is not. They are not the same value; enter sodium only if the label provides it.',
    no_rows: 'Enter the nutrition values from the label.', scan_error: 'Could not scan this image. Try a clearer photo.',
    upload_count_error: 'Choose between 1 and 4 images.', size_error: 'An image could not be resized. Choose a JPEG, PNG, or WebP photo.',
    no_serving: 'Enter a serving size to see per-serving amounts.', brand_disclaimer: 'Draft checks only; these are not an official FSSAI compliance determination.',
    field_fssai: 'FSSAI Licence Number', field_veg: 'Veg / Non-Veg Mark', field_qty: 'Net Quantity',
    field_date: 'Date Marking', field_allergen: 'Allergen Statement', field_address: 'Manufacturer Address Present?',
    present: 'Present', missing: 'Missing', unknown: 'Not provided', nutrition: 'Nutrition', status: 'Status', details: 'Details',
    image_ready: 'Image ready to share or download.', language: 'Language'
  },
  hi: {
    step_upload: '1. फोटो', step_review: '2. जांचें', step_verdict: '3. नतीजा',
    upload_title: 'खाने के पैकेट को स्कैन करें', upload_hint: 'पोषण तालिका, सामग्री, पैकेट के आगे और बारकोड की अधिकतम 4 साफ़ तस्वीरें जोड़ें। अपलोड से पहले ब्राउज़र में उनका आकार घटेगा।',
    btn_camera: 'फोटो लें', btn_gallery: 'फोटो चुनें', btn_extract: 'AI से लेबल पढ़ें', btn_manual: 'फोटो छोड़ें और खुद भरें',
    privacy_note: 'तस्वीरें ब्राउज़र में छोटी करके लेबल पढ़ने के लिए भेजी जाती हैं; यह ऐप उन्हें सहेजता नहीं है।',
    review_title: 'पढ़े गए आंकड़े जांचें और सुधारें', review_hint: 'पीले खाने खाली थे या कम भरोसे वाले थे। नतीजा देखने से पहले लेबल के आंकड़े जांचें।',
    product_name: 'उत्पाद का नाम', brand_name: 'ब्रांड', basis_label: 'तालिका का आधार',
    basis_per_100g: 'प्रति 100 ग्राम', basis_per_100ml: 'प्रति 100 मिली', basis_per_serve: 'केवल प्रति सर्विंग', basis_both: 'दोनों (प्रति 100 इस्तेमाल)', basis_unknown: 'पता नहीं',
    convert_serve_btn: 'सर्विंग के आधार पर प्रति 100 में बदलें',
    btn_see_verdict: 'पुष्टि करें और नतीजा देखें', btn_back_upload: 'दूसरा पैकेट स्कैन करें',
    tab_consumer: 'खरीदार के लिए नतीजा', tab_brand: 'ब्रांड लेबल जांच (मसौदा)',
    btn_share_img: 'नतीजे की तस्वीर साझा करें', btn_edit_values: 'आंकड़े बदलें', btn_print_report: 'रिपोर्ट प्रिंट / PDF करें',
    btn_install_app: 'ऐप इंस्टॉल करें', salt_hint: 'लेबल पर नमक है, सोडियम नहीं। दोनों अलग हैं; सोडियम तभी भरें जब लेबल पर दिया हो।',
    no_rows: 'लेबल से पोषण के आंकड़े भरें।', scan_error: 'तस्वीर नहीं पढ़ी जा सकी। अधिक साफ़ फोटो आज़माएं।',
    upload_count_error: '1 से 4 तस्वीरें चुनें।', size_error: 'तस्वीर का आकार नहीं बदला जा सका। JPEG, PNG या WebP चुनें।',
    no_serving: 'एक सर्विंग के आंकड़े देखने के लिए मात्रा भरें।', brand_disclaimer: 'ये केवल मसौदा जांच हैं, FSSAI की आधिकारिक अनुपालन पुष्टि नहीं।',
    field_fssai: 'FSSAI लाइसेंस नंबर', field_veg: 'शाकाहारी / मांसाहारी निशान', field_qty: 'कुल मात्रा',
    field_date: 'तारीख का विवरण', field_allergen: 'एलर्जी की जानकारी', field_address: 'निर्माता का पता मौजूद?',
    present: 'मौजूद', missing: 'नहीं मिला', unknown: 'नहीं दिया', nutrition: 'पोषण', status: 'स्थिति', details: 'जानकारी',
    image_ready: 'तस्वीर साझा करने या डाउनलोड करने के लिए तैयार है।', language: 'भाषा'
  }
};
const brandText = {
  en: {
    draft_banner: 'Draft check - not an official FSSAI compliance determination',
    brand_title: 'Brand Label Check',
    brand_intro: 'Add the label details, then review the extracted fields before checking the draft compliance report.',
    step1_inputs: '1. Inputs',
    step3_review: '3. Review',
    step4_report: '4. Report',
    category: 'Category',
    pack_area: 'Pack area (cm2, optional)',
    pdp_area: 'Principal display panel area (cm2, optional)',
    shelf_life: 'Shelf life (days, optional)',
    imported: 'Imported',
    physical_form: 'Physical form',
    label_files: 'Label photos or PDF (up to 6)',
    extract_brand: 'Read Label with AI',
    test_sample: 'Test with Sample Label',
    detailed_notes: 'Detailed notes are in English',
    review_brand: 'Step 3 - Review Extracted Label',
    yellow_note: 'Yellow fields were empty or unreadable. Confirm or correct them before generating the report.',
    back_inputs: 'Back to Inputs',
    generate_report: 'Generate Step 4 Report',
    share_brand: 'Share Result as Image',
    edit_review: 'Edit Review',
    panels_seen: 'Panels seen',
    no_panels: 'No panels detected',
    missing_back: 'No back panel photo was supplied. Missing items may not be visible, not absent.',
    hide_na: 'Hide N/A items',
    summary: 'Summary',
    item: 'Check',
    status: 'Status',
    value: 'Value',
    details: 'Details',
    claims_table: 'Claims',
    claim: 'Claim',
    verdict: 'Verdict',
    manual_checks: 'Manual checks',
    notices: 'Notices',
    present: 'Present',
    missing: 'Missing',
    violation: 'Violation',
    unclear: 'Unclear',
    manual: 'Manual',
    na: 'N/A'
  },
  hi: {
    draft_banner: 'मसौदा जांच - आधिकारिक FSSAI अनुपालन निर्धारण नहीं',
    brand_title: 'ब्रांड लेबल जांच',
    brand_intro: 'लेबल की जानकारी जोड़ें, मसौदा अनुपालन रिपोर्ट बनाने से पहले पढ़े गए आंकड़े जांचें।',
    step1_inputs: '1. इनपुट',
    step3_review: '3. जांच',
    step4_report: '4. रिपोर्ट',
    category: 'श्रेणी',
    pack_area: 'पैकेट का क्षेत्रफल (वर्ग सेमी, वैकल्पिक)',
    pdp_area: 'मुख्य प्रदर्शन पैनल क्षेत्रफल (वर्ग सेमी, वैकल्पिक)',
    shelf_life: 'शेल्फ लाइफ (दिन, वैकल्पिक)',
    imported: 'आयातित',
    physical_form: 'भौतिक रूप',
    label_files: 'लेबल फोटो या PDF (अधिकतम 6)',
    extract_brand: 'AI से लेबल पढ़ें',
    test_sample: 'नमूना लेबल आज़माएं',
    detailed_notes: 'विस्तृत नोट अंग्रेज़ी में हैं',
    review_brand: 'चरण 3 - पढ़े गए लेबल की जांच',
    yellow_note: 'पीले खाने खाली थे या पढ़े नहीं जा सके। रिपोर्ट बनाने से पहले उन्हें जांचें या सुधारें।',
    back_inputs: 'इनपुट पर वापस जाएं',
    generate_report: 'चरण 4 रिपोर्ट बनाएं',
    share_brand: 'नतीजे की तस्वीर साझा करें',
    edit_review: 'जांच बदलें',
    panels_seen: 'देखे गए पैनल',
    no_panels: 'कोई पैनल नहीं मिला',
    missing_back: 'पीछे का पैनल नहीं दिया गया। संभव है कि कोई चीज़ गायब नहीं बल्कि फोटो में दिखाई नहीं दे रही हो।',
    hide_na: 'N/A आइटम छिपाएं',
    summary: 'सारांश',
    item: 'जांच',
    status: 'स्थिति',
    value: 'मान',
    details: 'जानकारी',
    claims_table: 'दावे',
    claim: 'दावा',
    verdict: 'नतीजा',
    manual_checks: 'मैनुअल जांच',
    notices: 'सूचनाएं',
    present: 'मौजूद',
    missing: 'नहीं मिला',
    violation: 'उल्लंघन',
    unclear: 'स्पष्ट नहीं',
    manual: 'मैनुअल',
    na: 'लागू नहीं'
  }
};
const analyticsEvents = new Set([
  'scan_started',
  'scan_succeeded',
  'verdict_viewed',
  'brand_check_viewed'
]);

const examples = {
  biscuit: { kind: 'solid', basis: 'per_100g', serving: 30, energy: 480, sugars: 25, added: 20, fat: 22, sat: 10, trans: 0.2, sodium: 650, ingredients: 'Refined wheat flour, sugar, palm oil, invert sugar, hydrogenated vegetable oil, salt', claims: ['nas', 'ww', 'bk'] },
  noodles: { kind: 'solid', basis: 'per_100g', serving: 70, energy: 430, sugars: 3, added: 1, fat: 15, sat: 7, trans: 0.1, sodium: 1100, ingredients: 'Refined wheat flour, palm oil, salt, sugar, monosodium glutamate, flavour enhancer', claims: ['natural', 'healthy'] },
  drink: { kind: 'drink', basis: 'per_100ml', serving: 200, energy: 55, sugars: 12, added: 10, fat: 0, sat: 0, trans: 0, sodium: 20, ingredients: 'Water, sugar, fruit juice (8%), acidity regulator, added colour', claims: ['rf', 'nas'] },
  chana: { kind: 'solid', basis: 'per_100g', serving: 40, energy: 390, sugars: 2, added: 0, fat: 10, sat: 1, trans: 0, sodium: 350, ingredients: 'Bengal gram, salt', claims: ['natural', 'healthy'] }
};

let language = 'en';
let photos = [];
let installPrompt = null;
let lastAnalysis = null;
let brandLabel = null;
let brandRules = null;
let brandReport = null;
let brandFiles = [];
const $ = (id) => document.getElementById(id);

function text(key, params) {
  const dict = window.I18N[language] || window.I18N.en;
  const extra = extraText[language] || extraText.en;
  let value = dict[key] || extra[key] || key;
  if (params) {
    Object.keys(params).forEach((name) => {
      const replacement = Array.isArray(params[name]) ? params[name].join(', ') : String(params[name]);
      value = value.replaceAll(`{${name}}`, replacement);
    });
  }
  return value;
}

function trackEvent(event) {
  if (!analyticsEvents.has(event)) return;
  fetch('/api/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event }),
    credentials: 'omit',
    keepalive: true,
    cache: 'no-store',
    referrerPolicy: 'no-referrer'
  }).then((response) => {
    if (!response.ok) console.warn('Analytics event was not accepted.');
  }).catch(() => {
    console.warn('Analytics event could not be sent.');
  });
}

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value != null) node.textContent = value;
  return node;
}

function nutrientLabel(key) {
  return text(key === 'sugar' ? 'n_sugars' : `n_${key}`);
}

function setLanguage(next) {
  language = next;
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n;
    if (text(key) !== key) node.textContent = text(key);
  });
  $('langEn').classList.toggle('active', language === 'en');
  $('langHi').classList.toggle('active', language === 'hi');
  $('langEn').setAttribute('aria-pressed', String(language === 'en'));
  $('langHi').setAttribute('aria-pressed', String(language === 'hi'));
  $('f_ingredients').placeholder = window.I18N[language].ingPh;
  document.querySelectorAll('#claimsGrid [data-claim]').forEach((label) => {
    label.querySelector('span').textContent = text(`cl_${label.dataset.claim}`);
  });
  setBrandLanguage();
  if (lastAnalysis) renderVerdict();
}

function showStep(step) {
  ['screenUpload', 'screenReview', 'screenVerdict'].forEach((id, index) => {
    $(id).classList.toggle('hidden', index + 1 !== step);
  });
  [1, 2, 3].forEach((number) => {
    const button = $(`navStep${number}`);
    button.classList.toggle('active', number === step);
    button.classList.toggle('done', number < step);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showUploadError(message) {
  const box = $('uploadError');
  box.textContent = message;
  box.classList.remove('hidden');
}

function clearUploadError() {
  $('uploadError').textContent = '';
  $('uploadError').classList.add('hidden');
}

function renderPhotos() {
  const grid = $('photoGrid');
  grid.replaceChildren();
  photos.forEach((photo, index) => {
    const tile = element('div', 'photo-tile');
    const image = document.createElement('img');
    image.src = photo.url;
    image.alt = `Label photo ${index + 1}`;
    const remove = element('button', '', '×');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove photo ${index + 1}`);
    remove.addEventListener('click', () => {
      URL.revokeObjectURL(photo.url);
      photos.splice(index, 1);
      renderPhotos();
    });
    tile.append(image, remove);
    grid.appendChild(tile);
  });
  $('extractBtn').disabled = photos.length === 0;
}

function addPhotos(fileList) {
  clearUploadError();
  const incoming = Array.from(fileList || []);
  if (photos.length + incoming.length > 4) {
    showUploadError(text('upload_count_error'));
    return;
  }
  for (const file of incoming) {
    if (!file.type.startsWith('image/')) {
      showUploadError(text('size_error'));
      continue;
    }
    photos.push({ file, url: URL.createObjectURL(file) });
  }
  renderPhotos();
}

function resizeImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const source = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(source);
        reject(new Error(text('size_error')));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(source);
      resolve({ data: canvas.toDataURL('image/jpeg', 0.84), mimeType: 'image/jpeg' });
    };
    image.onerror = () => {
      URL.revokeObjectURL(source);
      reject(new Error(text('size_error')));
    };
    image.src = source;
  });
}

function setField(id, value) {
  $(id).value = value == null ? '' : String(value);
}

function confidenceFor(entry) {
  return entry && typeof entry.confidence === 'number' ? entry.confidence : 0;
}

function fillNutrition(block) {
  Object.entries(nutrientFields).forEach(([key, [id]]) => {
    const entry = block && block[key];
    setField(id, entry ? entry.value : null);
    const wrapper = $(id).closest('.field');
    wrapper.classList.toggle('needs-review', !entry || entry.value == null || confidenceFor(entry) < 0.7);
    wrapper.querySelector('.conf-badge')?.remove();
    if (entry && entry.value != null) {
      const badge = element('span', 'conf-badge', `${Math.round(confidenceFor(entry) * 100)}%`);
      badge.title = 'Extraction confidence';
      $(id).previousElementSibling.appendChild(badge);
    }
  });
}

function selectClaims(claims) {
  const values = Array.isArray(claims) ? claims : [];
  document.querySelectorAll('#claimsGrid input').forEach((input) => {
    const match = values.some((claim) => {
      const value = claim.toLowerCase();
      if (value === input.value) return true;
      const aliases = {
        natural: ['natural'], healthy: ['healthy'], nas: ['no added sugar', 'no added sugars'],
        sf: ['sugar free', 'sugar-free'], lf: ['low fat', 'low-fat'],
        mg: ['multigrain', 'multi-grain'], ww: ['whole wheat', 'whole-wheat', 'atta'],
        rf: ['real fruit', 'made with fruit'], cf: ['cholesterol free', 'cholesterol-free'],
        tf: ['zero trans fat', 'trans fat free', 'trans-fat-free'],
        db: ['diabetic friendly', 'diabetes friendly'], bk: ['baked', 'not fried']
      };
      return aliases[input.value].some((alias) => value.includes(alias));
    });
    input.checked = match;
  });
}

function populateFromExtraction(data) {
  setField('f_product_name', data.product_name);
  setField('f_brand', data.brand);
  const basis = ['per_100g', 'per_100ml', 'per_serve', 'both', 'unknown'].includes(data.nutrition_basis)
    ? data.nutrition_basis : 'unknown';
  setField('f_basis', basis);
  if (data.serving_size && data.serving_size.value != null) setField('f_serving', data.serving_size.value);

  const per100 = data.nutrition_per_100 || {};
  const perServe = data.nutrition_per_serve || {};
  const per100HasValues = Object.values(per100).some((entry) => entry && entry.value != null);
  const selectedBlock = basis === 'per_serve' && !per100HasValues ? perServe : per100;
  fillNutrition(selectedBlock);
  $('convertServeWrap').classList.toggle('hidden', basis !== 'per_serve');

  setField('f_ingredients', data.ingredients_text);
  setField('f_fssai', data.fssai_licence_number);
  setField('f_veg_mark', data.veg_mark || '');
  const quantity = data.net_quantity && data.net_quantity.value != null
    ? `${data.net_quantity.value} ${data.net_quantity.unit || ''}`.trim() : '';
  setField('f_net_qty', quantity);
  setField('f_date_marking', data.date_marking);
  setField('f_allergen', data.allergen_statement);
  setField('f_mfr_addr', data.manufacturer_address_present == null ? '' : String(data.manufacturer_address_present));
  selectClaims(data.front_claims);

  const notes = $('qualityNotesBox');
  if (data.image_quality_notes || (data.unreadable_fields && data.unreadable_fields.length)) {
    notes.textContent = [
      data.image_quality_notes || '',
      data.unreadable_fields && data.unreadable_fields.length
        ? `Unreadable: ${data.unreadable_fields.join(', ')}` : ''
    ].filter(Boolean).join(' ');
    notes.classList.remove('hidden');
  } else {
    notes.textContent = '';
    notes.classList.add('hidden');
  }
  const saltEntry = per100.salt_g || perServe.salt_g;
  const sodiumEntry = per100.sodium_mg || perServe.sodium_mg;
  const saltHint = $('saltHintBox');
  saltHint.textContent = saltEntry && saltEntry.value != null && (!sodiumEntry || sodiumEntry.value == null)
    ? text('salt_hint') : '';
  saltHint.classList.toggle('hidden', !saltHint.textContent);
  showStep(2);
}

async function extractLabel() {
  clearUploadError();
  if (!photos.length || photos.length > 4) {
    showUploadError(text('upload_count_error'));
    return;
  }
  trackEvent('scan_started');
  const button = $('extractBtn');
  button.disabled = true;
  const original = button.textContent;
  button.innerHTML = '<span class="loader" aria-hidden="true"></span>';
  try {
    const images = await Promise.all(photos.map((photo) => resizeImage(photo.file)));
    const response = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ images })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || text('scan_error'));
    if (!result.data || typeof result.data !== 'object') throw new Error(text('scan_error'));
    trackEvent('scan_succeeded');
    populateFromExtraction(result.data);
  } catch (error) {
    showUploadError(error.message || text('scan_error'));
  } finally {
    button.textContent = original;
    button.disabled = photos.length === 0;
  }
}

function buildClaimInputs() {
  const grid = $('claimsGrid');
  grid.replaceChildren();
  claimIds.forEach((id) => {
    const label = element('label', 'claim-check');
    label.dataset.claim = id;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = id;
    const caption = element('span', '', text(`cl_${id}`));
    label.append(checkbox, caption);
    grid.appendChild(label);
  });
}

function loadExample(name) {
  const sample = examples[name];
  if (!sample) return;
  setField('f_product_name', sample.product || '');
  setField('f_brand', sample.brand || '');
  setField('f_kind', sample.kind);
  setField('f_basis', sample.basis);
  setField('f_serving', sample.serving);
  setField('f_energy', sample.energy);
  setField('f_sugars', sample.sugars);
  setField('f_added', sample.added);
  setField('f_fat', sample.fat);
  setField('f_sat', sample.sat);
  setField('f_trans', sample.trans);
  setField('f_sodium', sample.sodium);
  setField('f_ingredients', sample.ingredients);
  setField('f_fssai', '');
  setField('f_veg_mark', '');
  setField('f_net_qty', '');
  setField('f_date_marking', '');
  setField('f_allergen', '');
  setField('f_mfr_addr', '');
  selectClaims(sample.claims);
  fillNutrition(Object.fromEntries(Object.keys(nutrientFields).map((key) => [key, {
    value: ({
      energy_kcal: sample.energy, total_sugars_g: sample.sugars, added_sugars_g: sample.added,
      total_fat_g: sample.fat, saturated_fat_g: sample.sat, trans_fat_g: sample.trans, sodium_mg: sample.sodium
    })[key], confidence: 1
  }])));
  $('qualityNotesBox').classList.add('hidden');
  $('saltHintBox').classList.add('hidden');
  $('convertServeWrap').classList.add('hidden');
  showStep(2);
}

function readNumber(id) {
  const raw = $(id).value.trim();
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function readForm() {
  return {
    kind: $('f_kind').value,
    basis: $('f_basis').value,
    serving: readNumber('f_serving'),
    energy: readNumber('f_energy'),
    sugars: readNumber('f_sugars'),
    added: readNumber('f_added'),
    fat: readNumber('f_fat'),
    sat: readNumber('f_sat'),
    trans: readNumber('f_trans'),
    sodium: readNumber('f_sodium'),
    ingredients: $('f_ingredients').value,
    claims: Array.from(document.querySelectorAll('#claimsGrid input:checked'), (input) => input.value)
  };
}

function renderVerdict() {
  if (!lastAnalysis) return;
  const { analysis, form } = lastAnalysis;
  const banner = $('verdictBanner');
  banner.className = `verdict-banner verdict-${analysis.status}`;
  banner.replaceChildren();
  banner.appendChild(element('div', 'verdict-kicker', text('verdictKicker')));
  const headline = element('div', 'verdict-headline', text({
    red: 'v_red', amber: 'v_amber', green: 'v_green', incomplete: 'v_incomplete'
  }[analysis.status]));
  banner.appendChild(headline);
  const summaryKey = analysis.highs.length ? 's_high' : analysis.meds.length ? 's_med' :
    analysis.status === 'incomplete' ? 's_incomplete' : 's_none';
  banner.appendChild(element('div', '', text(summaryKey, { nl: analysis.highs.concat(analysis.meds).map(nutrientLabel) })));
  if (analysis.hydro) banner.appendChild(element('div', 'small', text('s_hydro')));

  $('trafficHeading').textContent = text('lvlHead', { per: text(form.kind === 'drink' ? 'per_drink' : 'per_solid') });
  const traffic = $('trafficList');
  traffic.replaceChildren();
  analysis.rows.forEach((row) => {
    const line = element('div', 'traffic-row');
    const label = element('span', '', nutrientLabel(row.key));
    const value = element('span', '', `${row.value} ${row.unit}`);
    const level = element('span', `pill pill-${row.level}`, text(`lvl_${row.level}`));
    line.append(label, value, level);
    traffic.appendChild(line);
  });
  if (!analysis.rows.length) traffic.appendChild(element('p', 'muted', text('no_rows')));

  renderServing(form, analysis);
  renderIngredients(analysis.ing);
  renderClaims(analysis.claims);
  renderBrandReport(form, analysis);
}

function renderServing(form, analysis) {
  const card = $('servingCard');
  card.replaceChildren();
  card.appendChild(element('h3', '', text('serv_title', {
    amt: `${form.serving || '—'} ${form.kind === 'drink' ? text('u_ml') : text('u_g')}`
  })));
  card.appendChild(element('p', 'muted', text('serv_sub')));
  if (!analysis.daily.length) {
    card.appendChild(element('p', '', text('no_serving')));
    return;
  }
  analysis.daily.forEach((item) => {
    const row = element('div', 'bar-wrap');
    const label = element('div', 'bar-label');
    label.append(element('span', '', text(`d_${item.key}`)), element('span', '', `${item.amount.toFixed(1)} ${item.unit} · ${item.pct.toFixed(0)}%`));
    const track = element('div', 'bar-track');
    const fill = element('div', `bar-fill${item.pct > 100 ? ' over' : ''}`);
    fill.style.width = `${Math.min(100, item.pct)}%`;
    track.appendChild(fill);
    row.append(label, track);
    card.appendChild(row);
  });
  card.appendChild(element('p', 'muted small', text('limitsNote')));
}

function renderIngredients(ingredients) {
  const card = $('ingredientsCard');
  card.replaceChildren(element('h3', '', text('ing_title')));
  if (!ingredients.count) {
    card.appendChild(element('p', 'muted', text('ing_none')));
    return;
  }
  if (!ingredients.sugarNames.length) {
    card.appendChild(element('p', '', text('sug_none')));
  } else if (ingredients.sugarNames.length === 1) {
    card.appendChild(element('p', '', text('sug_one', { names: ingredients.sugarNames })));
  } else {
    card.appendChild(element('p', '', text('sug_many', { n: ingredients.sugarNames.length })));
    const list = document.createElement('ul');
    ingredients.sugarNames.forEach((name) => list.appendChild(element('li', '', name)));
    card.appendChild(list);
  }
  if (ingredients.sugarEarly) {
    card.append(element('p', '', text('sug_early')), element('p', '', text('sug_split')));
  }
  ingredients.flags.forEach((flag) => {
    card.appendChild(element('p', '', text(`f_${flag.key}`, { names: flag.names })));
  });
}

function renderClaims(claims) {
  const card = $('claimsCard');
  card.replaceChildren(element('h3', '', text('claims_title')));
  if (!claims.length) {
    card.appendChild(element('p', 'muted', text('claims_none')));
    return;
  }
  claims.forEach((claim) => {
    const panel = element('div', `alert alert-${claim.status === 'bad' ? 'err' : claim.status === 'warn' ? 'warn' : 'info'}`);
    const heading = element('strong', '', `${text(`cl_${claim.id}`)} · ${text(`st_${claim.status}`)}`);
    const params = { ...claim.p, per: text(formBasisUnit()), g: text('u_g') };
    if (params.names) params.names = params.names.join(', ');
    if (params.nl) params.nl = params.nl.map(nutrientLabel);
    if (params.n != null) params.n = String(params.n);
    panel.append(heading, document.createTextNode(` ${text(claim.key, params)}`));
    card.appendChild(panel);
  });
}

function formBasisUnit() {
  return lastAnalysis.form.kind === 'drink' ? 'per_drink' : 'per_solid';
}

function brandTextValue(key) {
  return (brandText[language] || brandText.en)[key] || key;
}

function setBrandLanguage() {
  document.querySelectorAll('[data-brand-i18n]').forEach((node) => {
    const key = node.dataset.brandI18n;
    node.textContent = brandTextValue(key);
  });
  const categoryLabels = language === 'hi'
    ? { generic: 'सामान्य', single_spice: 'एक मसाला', spice_mix: 'मसाला मिश्रण', sprinkler_masala: 'छिड़काव मसाला', chilli_powder: 'मिर्च पाउडर', pepper: 'काली मिर्च', salt: 'नमक', edible_oil: 'खाने का तेल', snack_bakery: 'स्नैक / बेकरी', beverage: 'पेय', packaged_water: 'पैक्ड पानी', milk_powder: 'दूध पाउडर', liquid_milk: 'तरल दूध', honey: 'शहद', pan_masala: 'पान मसाला' }
    : { generic: 'Generic', single_spice: 'Single spice', spice_mix: 'Spice mix', sprinkler_masala: 'Sprinkler masala', chilli_powder: 'Chilli powder', pepper: 'Pepper', salt: 'Salt', edible_oil: 'Edible oil', snack_bakery: 'Snack / bakery', beverage: 'Beverage', packaged_water: 'Packaged water', milk_powder: 'Milk powder', liquid_milk: 'Liquid milk', honey: 'Honey', pan_masala: 'Pan masala' };
  document.querySelectorAll('#brandCategory option').forEach((option) => {
    option.textContent = categoryLabels[option.value] || option.textContent;
  });
  document.querySelectorAll('#brandImported option').forEach((option) => {
    option.textContent = language === 'hi' ? (option.value === 'true' ? 'हां' : 'नहीं') : (option.value === 'true' ? 'Yes' : 'No');
  });
  document.querySelectorAll('#brandPhysicalForm option').forEach((option) => {
    option.textContent = language === 'hi' ? (option.value === 'liquid' ? 'तरल' : 'ठोस') : (option.value === 'liquid' ? 'Liquid' : 'Solid');
  });
  if (brandReport) renderBrandReport();
}

function showBrandStep(step) {
  [1, 3, 4].forEach((number) => {
    $(`brandStep${number}`).classList.toggle('hidden', number !== step);
  });
  document.querySelectorAll('[data-brand-step]').forEach((button) => {
    button.classList.toggle('active', Number(button.dataset.brandStep) === step);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function readBrandInputs() {
  return {
    category: $('brandCategory').value,
    pack_area_cm2: readOptionalNumber($('brandPackArea').value),
    pdp_area_cm2: readOptionalNumber($('brandPdpArea').value),
    shelf_life_days: readOptionalNumber($('brandShelfLife').value),
    imported: $('brandImported').value === 'true',
    physical_form: $('brandPhysicalForm').value
  };
}

function readOptionalNumber(value) {
  if (value === '' || value == null) return null;
  const number = Number(value);
  return isFinite(number) ? number : null;
}

async function loadBrandRules() {
  if (brandRules) return brandRules;
  const response = await fetch('/config/label-compliance-rules.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load compliance rules.');
  brandRules = await response.json();
  return brandRules;
}

function brandReviewField(container, id, label, value, options) {
  const settings = options || {};
  const wrapper = element('div', 'field');
  wrapper.dataset.brandField = id;
  if (settings.empty) wrapper.classList.add('brand-field-empty');
  const labelNode = element('label', '', label);
  labelNode.htmlFor = `brand_${id}`;
  let input;
  if (settings.select) {
    input = document.createElement('select');
    (settings.options || []).forEach((optionValue) => {
      const option = document.createElement('option');
      option.value = optionValue;
      option.textContent = settings.labels && settings.labels[optionValue] ? settings.labels[optionValue] : String(optionValue);
      input.appendChild(option);
    });
    input.value = value == null ? '' : String(value);
  } else if (settings.textarea) {
    input = document.createElement('textarea');
    input.value = Array.isArray(value) ? value.join('\n') : (value == null ? '' : String(value));
  } else {
    input = document.createElement('input');
    input.type = settings.number ? 'number' : 'text';
    input.value = value == null ? '' : String(value);
  }
  input.id = `brand_${id}`;
  wrapper.append(labelNode, input);
  container.appendChild(wrapper);
  return input;
}

function buildBrandReview(label) {
  brandLabel = label && typeof label === 'object' ? label : {};
  const container = $('brandReviewFields');
  container.replaceChildren();
  const unreadable = new Set(Array.isArray(brandLabel.unreadable_fields) ? brandLabel.unreadable_fields : []);
  const nutrition = brandLabel.nutrition || {};
  const values = nutrition.values || {};
  const veg = brandLabel.veg_mark || {};
  const manufacturer = brandLabel.manufacturer || {};
  const fssai = brandLabel.fssai || {};
  const dates = brandLabel.dates || {};
  const empty = (id, value) => unreadable.has(id) || value == null || value === '';

  brandReviewField(container, 'name_of_food', 'Name of food', brandLabel.name_of_food, { empty: empty('name_of_food', brandLabel.name_of_food) });
  brandReviewField(container, 'brand_name', 'Brand name', brandLabel.brand_name, { empty: empty('brand_name', brandLabel.brand_name) });
  brandReviewField(container, 'ingredients_text', 'Ingredients', brandLabel.ingredients_text, { textarea: true, empty: empty('ingredients_text', brandLabel.ingredients_text) });
  brandReviewField(container, 'language', 'Mandatory information language', brandLabel.language, { select: true, empty: empty('language', brandLabel.language), options: ['english', 'hindi', 'both', 'other_only'] });
  brandReviewField(container, 'nutrition_present', 'Nutrition table present', nutrition.present, { select: true, empty: false, options: ['true', 'false'] });
  brandReviewField(container, 'nutrition_basis', 'Nutrition basis', nutrition.basis, { select: true, empty: empty('nutrition.basis', nutrition.basis), options: ['per100', 'per_serve'] });
  brandReviewField(container, 'nutrition_serving_size_text', 'Serving size text', nutrition.serving_size_text, { empty: empty('nutrition.serving_size_text', nutrition.serving_size_text) });
  brandReviewField(container, 'nutrition_servings_per_pack', 'Servings per pack', nutrition.servings_per_pack, { number: true, empty: empty('nutrition.servings_per_pack', nutrition.servings_per_pack) });
  brandReviewField(container, 'nutrition_rda_percent_present', '% RDA shown', nutrition.rda_percent_present, { select: true, empty: nutrition.rda_percent_present == null, options: ['', 'true', 'false'], labels: { '': 'Unknown', true: 'Present', false: 'Missing' } });

  ['energy_kcal', 'protein_g', 'carbohydrate_g', 'total_sugars_g', 'added_sugars_g', 'total_fat_g', 'saturated_fat_g', 'trans_fat_g', 'cholesterol_mg', 'sodium_mg'].forEach((key) => {
    brandReviewField(container, `nutrition_${key}`, key.replace(/_/g, ' '), values[key], { number: true, empty: empty(`nutrition.values.${key}`, values[key]) });
  });

  brandReviewField(container, 'veg_present', 'Veg mark present', veg.present, { select: true, empty: false, options: ['true', 'false'] });
  brandReviewField(container, 'veg_type', 'Veg mark type', veg.type, { select: true, empty: empty('veg_mark.type', veg.type), options: ['', 'veg', 'non_veg'] });
  brandReviewField(container, 'veg_shape', 'Veg mark shape', veg.shape, { empty: empty('veg_mark.shape', veg.shape) });
  brandReviewField(container, 'veg_colour', 'Veg mark colour', veg.colour, { empty: empty('veg_mark.colour', veg.colour) });
  brandReviewField(container, 'manufacturer_name', 'Manufacturer name', manufacturer.name, { empty: empty('manufacturer.name', manufacturer.name) });
  brandReviewField(container, 'manufacturer_address', 'Manufacturer address', manufacturer.address, { textarea: true, empty: empty('manufacturer.address', manufacturer.address) });
  brandReviewField(container, 'manufacturer_qualifier', 'Manufacturer qualifier', manufacturer.qualifier_text, { empty: empty('manufacturer.qualifier_text', manufacturer.qualifier_text) });
  brandReviewField(container, 'manufacturer_importer', 'Importer text', manufacturer.importer_text, { empty: empty('manufacturer.importer_text', manufacturer.importer_text) });
  brandReviewField(container, 'fssai_logo_present', 'FSSAI logo present', fssai.logo_present, { select: true, empty: false, options: ['true', 'false'] });
  brandReviewField(container, 'fssai_licence_number', 'FSSAI licence number', fssai.licence_number, { empty: empty('fssai.licence_number', fssai.licence_number) });
  brandReviewField(container, 'net_quantity_text', 'Net quantity', brandLabel.net_quantity_text, { empty: empty('net_quantity_text', brandLabel.net_quantity_text) });
  brandReviewField(container, 'mrp_present', 'MRP present', brandLabel.mrp_present, { select: true, empty: false, options: ['true', 'false'] });
  brandReviewField(container, 'mrp_text', 'MRP text', brandLabel.mrp_text, { empty: empty('mrp_text', brandLabel.mrp_text) });
  brandReviewField(container, 'consumer_care_present', 'Consumer care present', brandLabel.consumer_care_present, { select: true, empty: false, options: ['true', 'false'] });
  brandReviewField(container, 'consumer_care_text', 'Consumer care text', brandLabel.consumer_care_text, { textarea: true, empty: empty('consumer_care_text', brandLabel.consumer_care_text) });
  brandReviewField(container, 'batch_text', 'Batch / lot / code', brandLabel.batch_text, { empty: empty('batch_text', brandLabel.batch_text) });
  brandReviewField(container, 'date_mfg', 'Manufacture / packing date', dates.mfg_or_pack_text, { empty: empty('dates.mfg_or_pack_text', dates.mfg_or_pack_text) });
  brandReviewField(container, 'date_expiry', 'Expiry / use-by date', dates.expiry_or_use_by_text, { empty: empty('dates.expiry_or_use_by_text', dates.expiry_or_use_by_text) });
  brandReviewField(container, 'date_best_before', 'Best before date', dates.best_before_text, { empty: empty('dates.best_before_text', dates.best_before_text) });
  brandReviewField(container, 'date_other', 'Unlabelled / other date', dates.other_text, { empty: empty('dates.other_text', dates.other_text) });
  brandReviewField(container, 'country_of_origin_text', 'Country of origin', brandLabel.country_of_origin_text, { empty: empty('country_of_origin_text', brandLabel.country_of_origin_text) });
  brandReviewField(container, 'instructions_text', 'Instructions', brandLabel.instructions_text, { textarea: true, empty: empty('instructions_text', brandLabel.instructions_text) });
  brandReviewField(container, 'allergen_text', 'Allergen text', brandLabel.allergen_text, { textarea: true, empty: empty('allergen_text', brandLabel.allergen_text) });
  brandReviewField(container, 'declarations_found', 'Declarations found', brandLabel.declarations_found, { textarea: true, empty: !Array.isArray(brandLabel.declarations_found) || brandLabel.declarations_found.length === 0 });
  brandReviewField(container, 'spice_content_text', 'Minimum spice content', brandLabel.spice_content_text, { empty: empty('spice_content_text', brandLabel.spice_content_text) });
  brandReviewField(container, 'salt_percent_text', 'Salt percent', brandLabel.salt_percent_text, { empty: empty('salt_percent_text', brandLabel.salt_percent_text) });
  brandReviewField(container, 'oil_declaration_text', 'Oil declaration', brandLabel.oil_declaration_text, { empty: empty('oil_declaration_text', brandLabel.oil_declaration_text) });
  brandReviewField(container, 'claims', 'Claims', brandLabel.claims, { textarea: true, empty: !Array.isArray(brandLabel.claims) || brandLabel.claims.length === 0 });

  const panels = Array.isArray(brandLabel.panels_seen) ? brandLabel.panels_seen : [];
  const panelBox = $('brandPanelsSeen');
  panelBox.replaceChildren();
  const heading = element('strong', '', `${brandTextValue('panels_seen')}: `);
  panelBox.appendChild(heading);
  if (!panels.length) panelBox.appendChild(element('span', 'brand-panel-chip', brandTextValue('no_panels')));
  else panels.forEach((panel) => panelBox.appendChild(element('span', 'brand-panel-chip', panel)));
}

function brandValue(id) {
  const node = $(`brand_${id}`);
  return node ? node.value : '';
}

function brandOptionalText(id) {
  const value = brandValue(id).trim();
  return value || null;
}

function brandOptionalNumber(id) {
  const value = brandValue(id);
  if (value === '') return null;
  const number = Number(value);
  return isFinite(number) ? number : null;
}

function brandOptionalBoolean(id) {
  const value = brandValue(id);
  if (value === '') return null;
  return value === 'true';
}

function brandTextLines(id) {
  return brandValue(id).split(/\r?\n|,/).map((value) => value.trim()).filter(Boolean);
}

function readBrandReview() {
  const result = {
    panels_seen: brandLabel.panels_seen || [],
    unreadable_fields: brandLabel.unreadable_fields || [],
    name_of_food: brandOptionalText('name_of_food'),
    brand_name: brandOptionalText('brand_name'),
    ingredients_text: brandOptionalText('ingredients_text'),
    language: brandOptionalText('language'),
    nutrition: {
      present: brandOptionalBoolean('nutrition_present') === true,
      basis: brandOptionalText('nutrition_basis'),
      values: {},
      serving_size_text: brandOptionalText('nutrition_serving_size_text'),
      servings_per_pack: brandOptionalNumber('nutrition_servings_per_pack'),
      rda_percent_present: brandOptionalBoolean('nutrition_rda_percent_present'),
      notes: brandLabel.nutrition && brandLabel.nutrition.notes || null
    },
    veg_mark: {
      present: brandOptionalBoolean('veg_present') === true,
      type: brandOptionalText('veg_type'),
      shape: brandOptionalText('veg_shape'),
      colour: brandOptionalText('veg_colour')
    },
    manufacturer: {
      name: brandOptionalText('manufacturer_name'),
      address: brandOptionalText('manufacturer_address'),
      qualifier_text: brandOptionalText('manufacturer_qualifier'),
      importer_text: brandOptionalText('manufacturer_importer')
    },
    fssai: {
      logo_present: brandOptionalBoolean('fssai_logo_present') === true,
      licence_number: brandOptionalText('fssai_licence_number')
    },
    net_quantity_text: brandOptionalText('net_quantity_text'),
    mrp_present: brandOptionalBoolean('mrp_present') === true,
    mrp_text: brandOptionalText('mrp_text'),
    consumer_care_present: brandOptionalBoolean('consumer_care_present') === true,
    consumer_care_text: brandOptionalText('consumer_care_text'),
    batch_text: brandOptionalText('batch_text'),
    dates: {
      mfg_or_pack_text: brandOptionalText('date_mfg'),
      expiry_or_use_by_text: brandOptionalText('date_expiry'),
      best_before_text: brandOptionalText('date_best_before'),
      other_text: brandOptionalText('date_other')
    },
    country_of_origin_text: brandOptionalText('country_of_origin_text'),
    instructions_text: brandOptionalText('instructions_text'),
    allergen_text: brandOptionalText('allergen_text'),
    declarations_found: brandTextLines('declarations_found'),
    spice_content_text: brandOptionalText('spice_content_text'),
    salt_percent_text: brandOptionalText('salt_percent_text'),
    oil_declaration_text: brandOptionalText('oil_declaration_text'),
    claims: brandTextLines('claims')
  };
  ['energy_kcal', 'protein_g', 'carbohydrate_g', 'total_sugars_g', 'added_sugars_g', 'total_fat_g', 'saturated_fat_g', 'trans_fat_g', 'cholesterol_mg', 'sodium_mg'].forEach((key) => {
    result.nutrition.values[key] = brandOptionalNumber(`nutrition_${key}`);
  });
  Object.assign(result, readBrandInputs());
  return result;
}

async function loadBrandSample() {
  try {
    const response = await fetch('/config/sample-label.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load sample label.');
    const sample = await response.json();
    if (sample.category) $('brandCategory').value = sample.category;
    buildBrandReview(Object.assign({}, sample, readBrandInputs()));
    showBrandStep(3);
  } catch (error) {
    window.alert(error.message);
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ data: String(reader.result), mimeType: file.type });
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

async function extractBrandLabel() {
  if (!brandFiles.length) return;
  const button = $('brandExtractBtn');
  button.disabled = true;
  try {
    const images = [];
    for (const file of brandFiles) {
      if (file.type === 'application/pdf') {
        images.push(await readFileAsDataUrl(file));
      } else {
        images.push(await resizeImage(file));
      }
    }
    const response = await fetch('/api/brand-extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ images })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Brand extraction failed.');
    buildBrandReview(Object.assign({}, payload.data, readBrandInputs()));
    showBrandStep(3);
  } catch (error) {
    window.alert(error.message);
  } finally {
    button.disabled = false;
  }
}

async function generateBrandReport() {
  try {
    const rules = await loadBrandRules();
    const label = readBrandReview();
    brandReport = window.LabelCompliance.check(label, rules, { today: new Date().toISOString().slice(0, 10) });
    renderBrandReport();
    showBrandStep(4);
  } catch (error) {
    window.alert(error.message);
  }
}

function brandStatusText(status) {
  return brandTextValue(status === 'na' ? 'na' : status);
}

function appendBrandTable(container, headers, rows) {
  const wrap = element('div', 'brand-table-wrap');
  const table = element('table', 'table-clean');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  headers.forEach((header) => headRow.appendChild(element('th', '', header)));
  thead.appendChild(headRow);
  table.appendChild(thead);
  const body = document.createElement('tbody');
  rows.forEach((cells) => {
    const tr = document.createElement('tr');
    cells.forEach((cell) => tr.appendChild(cell));
    body.appendChild(tr);
  });
  table.appendChild(body);
  wrap.appendChild(table);
  container.appendChild(wrap);
}

function renderBrandReport() {
  if (!brandReport) return;
  const report = $('brandReportArea');
  report.replaceChildren();
  report.appendChild(element('div', 'alert alert-warn', brandTextValue('draft_banner')));
  report.appendChild(element('h2', '', brandTextValue('summary')));

  const summary = element('div', 'brand-summary');
  const counts = brandReport.summary.items;
  ['present', 'missing', 'violation', 'unclear', 'manual', 'na'].forEach((status) => {
    const item = element('div', 'brand-summary-item');
    item.append(element('strong', '', String(counts[status] || 0)), element('span', '', brandStatusText(status)));
    summary.appendChild(item);
  });
  report.appendChild(summary);

  const toggleRow = element('label', 'brand-toggle-row');
  const hideNa = document.createElement('input');
  hideNa.type = 'checkbox';
  hideNa.id = 'brandHideNa';
  toggleRow.append(hideNa, document.createTextNode(brandTextValue('hide_na')));
  report.appendChild(toggleRow);

  const panels = brandLabel && Array.isArray(brandLabel.panels_seen) ? brandLabel.panels_seen : [];
  if (!panels.includes('back')) report.appendChild(element('div', 'brand-notice', brandTextValue('missing_back')));

  const tableWrap = element('div', 'brand-table-wrap');
  const table = element('table', 'table-clean');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  [brandTextValue('item'), brandTextValue('status'), brandTextValue('value'), brandTextValue('details')].forEach((label) => headRow.appendChild(element('th', '', label)));
  thead.appendChild(headRow);
  table.appendChild(thead);
  const body = document.createElement('tbody');
  brandReport.items.forEach((item) => {
    const tr = document.createElement('tr');
    tr.dataset.brandStatus = item.status;
    tr.appendChild(element('td', '', item.label));
    const statusCell = element('td', '');
    statusCell.appendChild(element('span', `brand-status brand-status-${item.status}`, brandStatusText(item.status)));
    tr.append(statusCell, element('td', '', item.value == null ? '' : String(item.value)), element('td', '', `${item.message}${item.ref ? ` [${item.ref}]` : ''}`));
    body.appendChild(tr);
  });
  table.appendChild(body);
  tableWrap.appendChild(table);
  report.appendChild(tableWrap);

  hideNa.addEventListener('change', () => {
    table.querySelectorAll('tr[data-brand-status="na"]').forEach((tr) => tr.classList.toggle('hidden', hideNa.checked));
  });

  report.appendChild(element('h3', '', brandTextValue('claims_table')));
  const claimRows = brandReport.claims.map((claim) => {
    const trStatus = element('td', '');
    trStatus.appendChild(element('span', `brand-status brand-status-${claim.status}`, brandStatusText(claim.status)));
    return [element('td', '', claim.claim), trStatus, element('td', '', claim.verdict), element('td', '', `${claim.message}${claim.ref ? ` [${claim.ref}]` : ''}`)];
  });
  appendBrandTable(report, [brandTextValue('claim'), brandTextValue('status'), brandTextValue('verdict'), brandTextValue('details')], claimRows);

  report.appendChild(element('h3', '', brandTextValue('manual_checks')));
  const manualRows = brandReport.manual_checks.map((item) => {
    const status = element('td', '');
    status.appendChild(element('span', 'brand-status brand-status-manual', brandTextValue('manual')));
    return [element('td', '', item.label), status, element('td', '', `${item.message}${item.ref ? ` [${item.ref}]` : ''}`)];
  });
  appendBrandTable(report, [brandTextValue('item'), brandTextValue('status'), brandTextValue('details')], manualRows);

  report.appendChild(element('h3', '', brandTextValue('notices')));
  brandReport.notices.forEach((notice) => report.appendChild(element('div', 'brand-notice', notice)));
}

function seeVerdict() {
  const form = readForm();
  const analysis = analyze({
    kind: form.kind,
    serving: form.serving,
    energy: form.energy,
    sugars: form.sugars,
    added: form.added,
    fat: form.fat,
    sat: form.sat,
    trans: form.trans,
    sodium: form.sodium,
    ingredients: form.ingredients,
    claims: form.claims
  });
  form.product = $('f_product_name').value.trim();
  form.brand = $('f_brand').value.trim();
  form.fssai = $('f_fssai').value.trim();
  form.veg = $('f_veg_mark').value;
  form.quantity = $('f_net_qty').value.trim();
  form.date = $('f_date_marking').value.trim();
  form.allergen = $('f_allergen').value.trim();
  form.address = $('f_mfr_addr').value;
  lastAnalysis = { form, analysis };
  trackEvent('verdict_viewed');
  renderVerdict();
  showStep(3);
}

function convertPerServe() {
  const serving = readNumber('f_serving');
  if (!serving) {
    $('f_serving').focus();
    return;
  }
  Object.values(nutrientFields).forEach(([id]) => {
    const value = readNumber(id);
    if (value != null) setField(id, (value * 100 / serving).toFixed(2));
  });
  setField('f_basis', $('f_kind').value === 'drink' ? 'per_100ml' : 'per_100g');
  $('convertServeWrap').classList.add('hidden');
  $('qualityNotesBox').textContent = text('convert_serve_btn');
  $('qualityNotesBox').classList.remove('hidden');
}

async function shareBrandResult() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create result image.');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(brandTextValue('brand_title'), 60, 80);
  ctx.font = 'bold 28px sans-serif';
  let y = 150;
  ['present', 'missing', 'violation', 'unclear', 'manual', 'na'].forEach((status) => {
    const count = brandReport.summary.items[status] || 0;
    ctx.fillText(`${brandStatusText(status)}: ${count}`, 60, y);
    y += 46;
  });
  ctx.font = '24px sans-serif';
  y += 20;
  brandReport.claims.slice(0, 7).forEach((claim) => {
    ctx.fillText(`${claim.claim}: ${claim.verdict}`, 60, y, 960);
    y += 42;
  });
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(brandTextValue('draft_banner'), 60, 680, 960);
  const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not export result image.')), 'image/png'));
  const file = new File([blob], 'brand-label-check-result.png', { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    await navigator.share({ files: [file], title: brandTextValue('brand_title') });
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}

async function shareResult() {
  if (!$('brandView').classList.contains('hidden') && brandReport) {
    await shareBrandResult();
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create result image.');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText(text('title'), 60, 90);
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(text({ red: 'v_red', amber: 'v_amber', green: 'v_green', incomplete: 'v_incomplete' }[lastAnalysis.analysis.status]), 60, 170);
  ctx.font = '28px sans-serif';
  let y = 235;
  lastAnalysis.analysis.rows.forEach((row) => {
    ctx.fillText(`${text(`n_${row.key}`)}: ${row.value} ${row.unit} (${text(`lvl_${row.level}`)})`, 60, y);
    y += 46;
  });
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(text('foot_disc'), 60, 660, 960);
  const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not export result image.')), 'image/png'));
  const file = new File([blob], 'label-decoder-result.png', { type: 'image/png' });
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
    await navigator.share({ files: [file], title: text('title') });
  } else {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}

function initInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    $('installBtn').classList.remove('hidden');
  });
  $('installBtn').addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $('installBtn').classList.add('hidden');
  });
}

function init() {
  buildClaimInputs();
  setLanguage('en');
  $('langEn').addEventListener('click', () => setLanguage('en'));
  $('langHi').addEventListener('click', () => setLanguage('hi'));
  document.querySelectorAll('[data-brand-step]').forEach((button) => {
    button.addEventListener('click', () => showBrandStep(Number(button.dataset.brandStep)));
  });
  $('brandFiles').addEventListener('change', (event) => {
    const incoming = Array.from(event.target.files || []);
    if (incoming.length > 6) {
      event.target.value = '';
      brandFiles = [];
      $('brandFileStatus').textContent = language === 'hi' ? 'अधिकतम 6 फोटो या PDF चुनें।' : 'Choose up to 6 photos or PDFs.';
      $('brandExtractBtn').disabled = true;
      return;
    }
    brandFiles = incoming.filter((file) => ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type));
    $('brandFileStatus').textContent = brandFiles.length ? `${brandFiles.length} ${language === 'hi' ? 'फाइलें चुनी गईं' : 'files selected'}` : '';
    $('brandExtractBtn').disabled = brandFiles.length === 0;
  });
  $('brandExtractBtn').disabled = true;
  $('brandExtractBtn').addEventListener('click', extractBrandLabel);
  $('brandSampleBtn').addEventListener('click', loadBrandSample);
  $('brandBackInputsBtn').addEventListener('click', () => showBrandStep(1));
  $('brandGenerateBtn').addEventListener('click', generateBrandReport);
  $('brandEditReviewBtn').addEventListener('click', () => showBrandStep(3));
  $('brandShareBtn').addEventListener('click', () => shareResult().catch((error) => window.alert(error.message)));
  $('cameraBtn').addEventListener('click', () => $('cameraInput').click());
  $('galleryBtn').addEventListener('click', () => $('galleryInput').click());
  $('cameraInput').addEventListener('change', (event) => {
    addPhotos(event.target.files);
    event.target.value = '';
  });
  $('galleryInput').addEventListener('change', (event) => {
    addPhotos(event.target.files);
    event.target.value = '';
  });
  $('extractBtn').addEventListener('click', extractLabel);
  $('manualBtn').addEventListener('click', () => {
    fillNutrition({});
    $('qualityNotesBox').classList.add('hidden');
    $('saltHintBox').classList.add('hidden');
    $('convertServeWrap').classList.add('hidden');
    showStep(2);
  });
  document.querySelectorAll('[data-example]').forEach((button) => {
    button.addEventListener('click', () => loadExample(button.dataset.example));
  });
  $('f_basis').addEventListener('change', () => {
    $('convertServeWrap').classList.toggle('hidden', $('f_basis').value !== 'per_serve');
  });
  $('convertServeBtn').addEventListener('click', convertPerServe);
  $('seeVerdictBtn').addEventListener('click', seeVerdict);
  $('backToUploadBtn').addEventListener('click', () => showStep(1));
  $('scanAnotherBtn').addEventListener('click', () => showStep(1));
  $('editValuesBtn').addEventListener('click', () => showStep(2));
  $('editValuesBtn2').addEventListener('click', () => showStep(2));
  $('navStep1').addEventListener('click', () => showStep(1));
  $('navStep2').addEventListener('click', () => showStep(2));
  $('navStep3').addEventListener('click', () => {
    if (lastAnalysis) showStep(3);
  });
  $('tabConsumer').addEventListener('click', () => {
    $('consumerView').classList.remove('hidden');
    $('brandView').classList.add('hidden');
    $('tabConsumer').classList.add('active');
    $('tabBrand').classList.remove('active');
  });
  $('tabBrand').addEventListener('click', () => {
    trackEvent('brand_check_viewed');
    $('consumerView').classList.add('hidden');
    $('brandView').classList.remove('hidden');
    $('tabBrand').classList.add('active');
    $('tabConsumer').classList.remove('active');
    showBrandStep(brandReport ? 4 : brandLabel ? 3 : 1);
  });
  $('shareImgBtn').addEventListener('click', () => shareResult().catch((error) => window.alert(error.message)));
  $('printBrandBtn').addEventListener('click', () => window.print());
  initInstallPrompt();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker registration failed:', error));
  }
}

document.addEventListener('DOMContentLoaded', init);
