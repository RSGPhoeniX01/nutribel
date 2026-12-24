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

function renderBrandReport(form, analysis) {
  const report = $('brandReportArea');
  report.replaceChildren();
  const intro = element('div', 'alert alert-warn', text('brand_disclaimer'));
  report.appendChild(intro);
  const title = element('h2', '', form.product || text('title'));
  report.appendChild(title);
  const table = element('table', 'table-clean');
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');
  [text('nutrition'), text('status'), text('details')].forEach((label) => headRow.appendChild(element('th', '', label)));
  head.appendChild(headRow);
  table.appendChild(head);
  const body = document.createElement('tbody');
  analysis.rows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.append(element('td', '', nutrientLabel(row.key)), element('td', '', text(`lvl_${row.level}`)), element('td', '', `${row.value} ${row.unit}`));
    body.appendChild(tr);
  });
  const metadata = [
    [text('field_fssai'), form.fssai || text('unknown')],
    [text('field_veg'), form.veg || text('unknown')],
    [text('field_qty'), form.quantity || text('unknown')],
    [text('field_date'), form.date || text('unknown')],
    [text('field_allergen'), form.allergen || text('unknown')],
    [text('field_address'), form.address === '' ? text('unknown') : form.address === 'true' ? text('present') : text('missing')]
  ];
  metadata.forEach(([name, value]) => {
    const tr = document.createElement('tr');
    tr.append(element('td', '', name), element('td', '', value), element('td', '', ''));
    body.appendChild(tr);
  });
  table.appendChild(body);
  report.appendChild(table);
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

async function shareResult() {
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
  });
  $('shareImgBtn').addEventListener('click', () => shareResult().catch((error) => window.alert(error.message)));
  $('printBrandBtn').addEventListener('click', () => window.print());
  initInstallPrompt();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker registration failed:', error));
  }
}

document.addEventListener('DOMContentLoaded', init);
