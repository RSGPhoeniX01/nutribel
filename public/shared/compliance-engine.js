/* Label compliance checker (draft, FSSAI starter rules).
   Usage:  var out = LabelCompliance.check(label, rules, { today: '2026-12-31' });
   Works in the browser (global LabelCompliance) and in Node (module.exports).
   Statuses: present (green) | missing (blue) | violation (red) | unclear (amber) | manual (grey) | na (grey)
   Rule of thumb used here:
     missing   = a required item was not found in the photos or on the label
     violation = something IS on the label but breaks a rule, or contradicts another part of the label
*/
(function (root) {
  'use strict';

  var COLOUR = { present: 'green', missing: 'blue', violation: 'red', unclear: 'amber', manual: 'grey', na: 'grey' };
  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var SUGAR_NAMES = ['high fructose corn syrup', 'invert sugar syrup', 'invert sugar', 'invert syrup', 'glucose syrup', 'liquid glucose', 'corn syrup', 'fruit juice concentrate', 'date syrup', 'rice syrup', 'maple syrup', 'cane juice', 'cane sugar', 'brown sugar', 'raw sugar', 'icing sugar', 'powdered sugar', 'barley malt', 'malt extract', 'molasses', 'treacle', 'dextrose', 'fructose', 'glucose', 'sucrose', 'maltose', 'maltodextrin', 'jaggery', 'honey', 'agave', 'sugar'];

  function txt(x) { return x == null ? '' : String(x).trim(); }
  function lc(x) { return txt(x).toLowerCase(); }
  function has(x) { return txt(x).length > 0; }
  function num(x) { if (x === '' || x == null) return null; var v = parseFloat(x); return isFinite(v) ? v : null; }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function mk(id, label, status, value, message, ref) {
    return { id: id, label: label, status: status, colour: COLOUR[status], value: value == null ? null : value, message: message || '', ref: ref || '' };
  }

  /* ---------- dates ---------- */
  function normYear(y) { return y < 100 ? 2000 + y : y; }
  function parseDate(t) {
    t = txt(t); if (!t) return null;
    var m, mon = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
    m = t.match(new RegExp('(\\d{1,2})\\s*[\\/\\-. ]\\s*' + mon + '\\s*[\\/\\-., ]\\s*(\\d{2,4})', 'i'));
    if (m) return { kind: 'dmy_text', d: +m[1], m: MONTHS[m[2].toLowerCase()], y: normYear(+m[3]), raw: m[0] };
    m = t.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4}|\d{2})\b/);
    if (m) return { kind: 'dmy', d: +m[1], m: +m[2], y: normYear(+m[3]), yy4: m[3].length === 4, raw: m[0] };
    m = t.match(new RegExp('\\b' + mon + '\\.?[\\s,\\-\\/]*(\\d{4}|\\d{2})\\b', 'i'));
    if (m) { var word = m[0].match(/[A-Za-z]+/)[0]; return { kind: 'my', m: MONTHS[m[1].toLowerCase()], y: normYear(+m[2]), caps: word === word.toUpperCase(), raw: m[0] }; }
    m = t.match(/\b(\d{1,2})\s*[\/\-]\s*(\d{4})\b/);
    if (m && +m[1] >= 1 && +m[1] <= 12) return { kind: 'my', m: +m[1], y: +m[2], caps: true, raw: m[0] };
    m = t.match(/(\d+)\s*(month|months|day|days)/i);
    if (m && /(from|of)\s*(manufactur|packag|pack)/i.test(t)) return { kind: 'relative', n: +m[1], unit: m[2].toLowerCase(), raw: m[0] };
    return null;
  }
  function toUtc(p) { return Date.UTC(p.y, p.m - 1, p.d || 1); }
  function validDmy(p) { return p.d >= 1 && p.d <= 31 && p.m >= 1 && p.m <= 12; }

  /* ---------- allergens ---------- */
  function groupsIn(text, groups) {
    var t = ' ' + lc(text) + ' ', out = [];
    groups.forEach(function (g) {
      var s = t;
      (g.strip || []).forEach(function (w) { s = s.split(w).join(' '); });
      var hit = g.words.some(function (w) { return new RegExp(/[\\\[\(]/.test(w) ? w : esc(w), 'i').test(s); });
      if (hit) out.push(g);
    });
    return out;
  }

  /* ---------- helpers ---------- */
  function tableRow(table, area) {
    for (var i = 0; i < table.length; i++) if (table[i].max_area == null || area <= table[i].max_area) return table[i];
    return null;
  }
  function claimId(text, rules) {
    var t = lc(text);
    var order = rules.claims.synonyms.slice().sort(function (a, b) { return Math.max.apply(0, b.patterns.map(function (p) { return p.length; })) - Math.max.apply(0, a.patterns.map(function (p) { return p.length; })); });
    for (var i = 0; i < order.length; i++) {
      for (var j = 0; j < order[i].patterns.length; j++) if (t.indexOf(order[i].patterns[j]) >= 0) return order[i].id;
    }
    return null;
  }

  /* ---------- main ---------- */
  function check(label, rules, opts) {
    opts = opts || {};
    label = label || {};
    var today = opts.today || new Date().toISOString().slice(0, 10);
    var catId = rules.categories[label.category] ? label.category : 'generic';
    var cat = rules.categories[catId];
    var area = num(label.pack_area_cm2);
    var small100 = area != null && area <= 100;
    var d30 = rules.small_pack.exempt_30_cm2_dates;
    var small30 = area != null && area < 30 && today >= d30.effective_from;
    var ingText = txt(label.ingredients_text), ing = lc(ingText);
    var form = label.physical_form || cat.physical_form || 'solid';
    var items = [];
    var add = function (it) { items.push(it); return it; };
    var exempt100 = function (id) { return small100 && rules.small_pack.exempt_100_cm2.indexOf(id) >= 0; };
    var smallNote = rules.small_pack.ref_100;

    /* 1. language */
    var lang = label.language;
    if (lang == null || lang === '') add(mk('language', 'Language of mandatory information', 'unclear', null, 'Language not detected. It must be English or Hindi in Devanagari script.', 'Reg 4(5)'));
    else if (lang === 'other_only') add(mk('language', 'Language of mandatory information', 'violation', 'Other language only', 'Mandatory particulars must be in English or Hindi (Devanagari). Other languages may be added but not instead.', 'Reg 4(5)'));
    else add(mk('language', 'Language of mandatory information', 'present', lang, '', 'Reg 4(5)'));

    /* 2. name of food */
    add(has(label.name_of_food)
      ? mk('name_of_food', 'Name of food', 'present', txt(label.name_of_food), 'The name must show the true nature of the food. This tool cannot judge that.', 'Reg 5(1)')
      : mk('name_of_food', 'Name of food', 'missing', null, 'Not found. It must be on the front of the pack.', 'Reg 5(1)'));

    /* 3. ingredients */
    if (cat.single_ingredient && !has(ingText)) add(mk('ingredients', 'List of ingredients', 'na', null, 'Not required for a single-ingredient food.', 'Reg 5(2)'));
    else if (exempt100('ingredients') && !has(ingText)) add(mk('ingredients', 'List of ingredients', 'na', null, smallNote, 'Reg 8(1)'));
    else add(has(ingText) ? mk('ingredients', 'List of ingredients', 'present', ingText, '', 'Reg 5(2)') : mk('ingredients', 'List of ingredients', 'missing', null, 'Not found in the photos. A list headed "Ingredients" is required unless the food has one ingredient.', 'Reg 5(2)'));

    /* 4. nutrition information */
    var ni = label.nutrition || {};
    var vals = ni.values || {};
    var niExempt = !!cat.ni_exempt;
    var niPresent = !!ni.present || Object.keys(vals).some(function (k) { return vals[k] != null; });
    if (!niPresent) {
      if (niExempt) add(mk('nutrition', 'Nutrition information', 'na', null, 'Exempt for this category (reg 5(3)(c)).', 'Reg 5(3)(c)'));
      else if (exempt100('nutrition')) add(mk('nutrition', 'Nutrition information', 'na', null, smallNote, 'Reg 8(1)'));
      else add(mk('nutrition', 'Nutrition information', 'missing', null, 'Not found in the photos. A nutrition table is required for this category.', 'Reg 5(3)'));
    } else {
      add(mk('nutrition', 'Nutrition information', 'present', null, niExempt ? 'Present. This category is exempt, so it is optional, but any values shown must be correct.' : '', 'Reg 5(3)'));
      if (!niExempt && !exempt100('nutrition')) {
        var absent = rules.nutrition_required.filter(function (r) { return vals[r.key] == null; }).map(function (r) { return r.label; });
        if (absent.length) add(mk('nutrition_values', 'Required nutrients declared', 'violation', 'Not found: ' + absent.join(', '), 'A nutrition table must declare energy, protein, carbohydrate, total sugars, added sugars, total fat, saturated fat, trans fat and sodium. Cholesterol is also needed for animal-origin fats above 0.5% fat.', 'Reg 5(3)'));
        else add(mk('nutrition_values', 'Required nutrients declared', 'present', 'All required nutrients found', '', 'Reg 5(3)'));
        add(has(ni.serving_size_text) && ni.servings_per_pack != null
          ? mk('nutrition_serving', 'Serving size and servings per pack', 'present', txt(ni.serving_size_text) + ', ' + ni.servings_per_pack + ' servings', '', 'Reg 5(3)')
          : mk('nutrition_serving', 'Serving size and servings per pack', 'violation', null, 'Serving size (g or ml) and number of servings must be declared.', 'Reg 5(3)'));
        add(ni.rda_percent_present === true
          ? mk('nutrition_rda', '% RDA per serve', 'present', null, '', 'Reg 5(3)')
          : mk('nutrition_rda', '% RDA per serve', ni.rda_percent_present === false ? 'violation' : 'unclear', null, ni.rda_percent_present === false ? 'Per-serve percentage of RDA must be declared.' : 'Could not tell if % RDA is shown.', 'Reg 5(3)'));
      }
      /* internal consistency */
      var w = [], v = function (k) { return vals[k]; };
      if (v('saturated_fat_g') != null && v('total_fat_g') != null && v('saturated_fat_g') > v('total_fat_g')) w.push('saturated fat is higher than total fat');
      if (v('trans_fat_g') != null && v('total_fat_g') != null && v('trans_fat_g') > v('total_fat_g')) w.push('trans fat is higher than total fat');
      if (v('added_sugars_g') != null && v('total_sugars_g') != null && v('added_sugars_g') > v('total_sugars_g')) w.push('added sugars are higher than total sugars');
      if (v('total_sugars_g') != null && v('carbohydrate_g') != null && v('total_sugars_g') > v('carbohydrate_g')) w.push('total sugars are higher than carbohydrate');
      if (v('energy_kcal') != null && v('protein_g') != null && v('carbohydrate_g') != null && v('total_fat_g') != null) {
        var exp = 4 * v('protein_g') + 4 * v('carbohydrate_g') + 9 * v('total_fat_g');
        if (exp > 0 && Math.abs(v('energy_kcal') - exp) / exp > 0.15) w.push('energy (' + v('energy_kcal') + ' kcal) is more than 15% away from the value worked out from protein, carbohydrate and fat (' + Math.round(exp) + ' kcal)');
      }
      if (w.length) add(mk('nutrition_consistency', 'Nutrition values consistent with each other', 'unclear', w.join('; '), 'Check the extracted numbers or the label.', 'Internal check, not a regulation'));
    }

    /* 5. veg / non-veg mark */
    var vm = label.veg_mark || {};
    if (cat.veg_exempt) add(mk('veg_mark', 'Veg / non-veg mark', 'na', null, 'Exempt for this category (reg 5(4)).', 'Reg 5(4)'));
    else if (!vm.present) add(mk('veg_mark', 'Veg / non-veg mark', 'missing', null, 'Not found. It must be on the principal display panel, near the name or brand name. Small packs are not exempt.', 'Reg 5(4)'));
    else {
      var vt = vm.type, probs = [];
      var nvHit = rules.non_veg_words.filter(function (wd) { return new RegExp('\\b' + esc(wd) + '\\b', 'i').test(ing); });
      if (vt !== 'veg' && vt !== 'non_veg') add(mk('veg_mark', 'Veg / non-veg mark', 'unclear', null, 'Mark found but its type could not be read.', 'Reg 5(4)'));
      else {
        var spec = rules.veg_symbol[vt];
        if (vm.shape && vm.shape !== spec.shape) probs.push('shape should be a ' + spec.shape + ' inside a square');
        if (vm.colour && vm.colour !== spec.colour) probs.push('colour should be ' + spec.colour);
        if (vt === 'veg' && nvHit.length) probs.push('ingredients include ' + nvHit.join(', ') + ', which are non-vegetarian');
        if (probs.length) add(mk('veg_mark', 'Veg / non-veg mark', 'violation', vt === 'veg' ? 'Veg' : 'Non-veg', 'Problem: ' + probs.join('; ') + '.', 'Reg 5(4)'));
        else if (vt === 'veg' && /\beggs?\b/.test(ing)) add(mk('veg_mark', 'Veg / non-veg mark', 'unclear', 'Veg', 'The product contains egg. Check whether a declaration that it contains egg is also needed beside the veg mark.', 'Reg 5(4)'));
        else add(mk('veg_mark', 'Veg / non-veg mark', 'present', vt === 'veg' ? 'Veg' : 'Non-veg', '', 'Reg 5(4)'));
      }
    }

    /* 6. additives declaration */
    if (exempt100('additives')) add(mk('additives', 'Food additives declared with class name and name or INS number', 'na', null, smallNote, 'Reg 8(1)'));
    else if (has(ingText)) {
      var classHit = rules.additive_class_words.filter(function (wd) { return ing.indexOf(wd) >= 0; });
      var hasIns = /\b(ins|e)\s?\d{3}[a-z]?(\([ivx]+\))?/i.test(ing) || /\(\s*\d{3}[a-z]?\s*\)/.test(ing);
      if (classHit.length && !hasIns) add(mk('additives', 'Food additives declared with class name and name or INS number', 'unclear', classHit.join(', '), 'A functional class is named but no additive name or INS number was found beside it.', 'Reg 5(5)'));
      else add(mk('additives', 'Food additives declared with class name and name or INS number', classHit.length ? 'present' : 'na', classHit.length ? 'Class names with INS numbers found' : null, classHit.length ? '' : 'No additive class names found in the ingredients.', 'Reg 5(5)'));
    }

    /* 7. manufacturer */
    var mf = label.manufacturer || {};
    var mfAll = [mf.name, mf.address, mf.qualifier_text].map(txt).join(' ');
    if (!has(mf.name) && !has(mf.address)) add(mk('manufacturer', 'Brand owner / manufacturer name and address', 'missing', null, 'Not found. Name and complete address are required.', 'Reg 5(6)'));
    else {
      var pr = [];
      if (!has(mf.name)) pr.push('name not found');
      if (!has(mf.address)) pr.push('address not found');
      if (!/(manufactured|mfg|mfd|marketed|mkt|packed|packer|bottled|brand owner|imported|importer)/i.test(mfAll)) pr.push('no qualifying phrase such as "Manufactured by", "Marketed by" or "Packed and marketed by"');
      add(pr.length ? mk('manufacturer', 'Brand owner / manufacturer name and address', has(mf.name) && has(mf.address) ? 'violation' : 'missing', [mf.name, mf.address].filter(has).join(', '), 'Problem: ' + pr.join('; ') + '.', 'Reg 5(6)') : mk('manufacturer', 'Brand owner / manufacturer name and address', 'present', [mf.name, mf.address].filter(has).join(', '), '', 'Reg 5(6)'));
    }
    if (label.imported) {
      add(exempt100('importer') ? mk('importer', 'Importer name and address', 'na', null, smallNote, 'Reg 8(1)') : has(mf.importer_text) ? mk('importer', 'Importer name and address', 'present', txt(mf.importer_text), '', 'Reg 5(6)') : mk('importer', 'Importer name and address', 'missing', null, 'Imported food needs the importer name and complete address.', 'Reg 5(6)'));
      add(has(label.country_of_origin_text) ? mk('country_of_origin', 'Country of origin', 'present', txt(label.country_of_origin_text), '', 'Reg 5(12)') : mk('country_of_origin', 'Country of origin', 'missing', null, 'Required for imported food.', 'Reg 5(12)'));
    }

    /* 8. FSSAI licence and logo */
    var fs = label.fssai || {};
    var lic = txt(fs.licence_number).replace(/\s+/g, '');
    if (exempt100('fssai_licence')) { add(mk('fssai_licence', 'FSSAI licence / registration number', 'na', null, smallNote, 'Reg 8(1)')); add(mk('fssai_logo', 'FSSAI logo', 'na', null, smallNote, 'Reg 8(1)')); }
    else {
      if (!lic) add(mk('fssai_licence', 'FSSAI licence / registration number', 'missing', null, 'Not found. The brand owner licence number is required (and the manufacturer number too if different).', 'Reg 5(7)'));
      else if (!/^\d{14}$/.test(lic)) add(mk('fssai_licence', 'FSSAI licence / registration number', 'unclear', lic, 'FSSAI numbers have 14 digits. This one does not, so check the reading or the label.', 'Reg 5(7)'));
      else add(mk('fssai_licence', 'FSSAI licence / registration number', 'present', lic, 'Format looks right. Validity is not checked here. Verify the number on FoSCoS.', 'Reg 5(7)'));
      add(fs.logo_present ? mk('fssai_logo', 'FSSAI logo', 'present', null, '', 'Reg 5(7)') : mk('fssai_logo', 'FSSAI logo', 'missing', null, 'Logo not found. The logo with the licence number is required.', 'Reg 5(7)'));
    }

    /* 9. Legal Metrology items */
    var nq = txt(label.net_quantity_text);
    if (!nq) add(mk('net_quantity', 'Net quantity', 'missing', null, 'Not found. Net quantity is required (Legal Metrology rules).', 'Reg 5(8); Legal Metrology'));
    else add(/\d/.test(nq) && /\b(g|gm|gms|gram|grams|kg|ml|l|ltr|litre|litres|pcs|nos|n|pieces|units)\b/i.test(nq) ? mk('net_quantity', 'Net quantity', 'present', nq, 'Declaration format and standard pack sizes follow the Legal Metrology rules, which are not checked here.', 'Reg 5(8); Legal Metrology') : mk('net_quantity', 'Net quantity', 'unclear', nq, 'A number with a unit (g, kg, ml, l, pieces) was expected.', 'Reg 5(8); Legal Metrology'));
    add(label.mrp_present ? mk('mrp', 'Retail sale price (MRP)', 'present', label.mrp_text || null, '', 'Reg 5(8); Legal Metrology') : mk('mrp', 'Retail sale price (MRP)', 'missing', null, 'Not found.', 'Reg 5(8); Legal Metrology'));
    add(label.consumer_care_present ? mk('consumer_care', 'Consumer care details', 'present', label.consumer_care_text || null, '', 'Reg 5(8); Legal Metrology') : mk('consumer_care', 'Consumer care details', 'missing', null, 'Not found.', 'Reg 5(8); Legal Metrology'));

    /* 10. batch */
    if (exempt100('batch') && !has(label.batch_text)) add(mk('batch', 'Batch / lot / code number', 'na', null, smallNote, 'Reg 8(1)'));
    else add(has(label.batch_text) ? mk('batch', 'Batch / lot / code number', 'present', txt(label.batch_text), '', 'Reg 5(9)') : mk('batch', 'Batch / lot / code number', 'missing', null, 'Not found. It may be stamped on the pack, so check that the photo shows it.', 'Reg 5(9)'));

    /* 11. dates */
    var dt = label.dates || {};
    var mfgT = txt(dt.mfg_or_pack_text), expT = txt(dt.expiry_or_use_by_text), bbT = txt(dt.best_before_text), othT = txt(dt.other_text);
    var pm = parseDate(mfgT), pe = parseDate(expT);
    var shelf = num(label.shelf_life_days);
    if (shelf == null && pm && pe && pm.kind !== 'relative' && pe.kind !== 'relative') shelf = Math.round((toUtc(pe) - toUtc(pm)) / 86400000);
    var fmt = function (p, which) {
      if (!p) return { s: 'unclear', m: 'The ' + which + ' date could not be read.' };
      if (p.kind === 'relative') return which === 'manufacture' ? { s: 'unclear', m: 'A relative date was found. Manufacture or packing date must be an actual date.' } : { s: 'unclear', m: 'A "months from manufacture" form is allowed for Best Before only. Expiry or use-by needs a date.' };
      if (p.kind === 'dmy' && !validDmy(p)) return { s: 'violation', m: 'The date ' + p.raw + ' is not a valid day/month.' };
      if (shelf != null && shelf <= 92) {
        if (p.kind === 'dmy') return p.yy4 ? { s: 'unclear', m: 'The format is DD/MM/YY (two-digit year) for shelf life up to 3 months.' } : { s: 'ok' };
        return { s: 'violation', m: 'For shelf life up to 3 months the date must show day, month and year as DD/MM/YY.' };
      }
      if (p.kind === 'my' && !p.caps) return { s: 'unclear', m: 'For longer shelf life, month and year are used with the month in capitals (for example OCT 2026).' };
      return { s: 'ok' };
    };
    var shelfNote = shelf != null ? ' Estimated shelf life: ' + shelf + ' days.' : '';
    if (small30) { add(mk('date_mfg', 'Date of manufacture or packing', 'na', null, d30.ref, 'Reg 8(1A)')); add(mk('date_expiry', 'Expiry / use-by date', 'na', null, d30.ref, 'Reg 8(1A)')); }
    else {
      if (shelf != null && shelf <= 7 && !has(mfgT) && has(expT)) add(mk('date_mfg', 'Date of manufacture or packing', 'na', null, 'Shelf life of 7 days or less: manufacture date is not required.', 'Reg 8(3)'));
      else if (has(mfgT)) { var f1 = fmt(pm, 'manufacture'); add(mk('date_mfg', 'Date of manufacture or packing', f1.s === 'ok' ? 'present' : f1.s, mfgT, (f1.m || '') + shelfNote, 'Reg 5(10)')); }
      else if (has(othT)) add(mk('date_mfg', 'Date of manufacture or packing', 'unclear', null, 'Only one unlabelled date ("' + othT + '") was found. It must be marked as manufacture/packing (Mfg, Pkd) so the reader knows which date it is.', 'Reg 5(10)'));
      else add(mk('date_mfg', 'Date of manufacture or packing', 'missing', null, 'Not found. It is mandatory together with the expiry or use-by date.', 'Reg 5(10)'));

      if (has(expT)) { var f2 = fmt(pe, 'expiry'); add(mk('date_expiry', 'Expiry / use-by date', f2.s === 'ok' ? 'present' : f2.s, expT, (f2.m || '') + shelfNote, 'Reg 5(10)')); }
      else if (has(othT) && !has(mfgT)) add(mk('date_expiry', 'Expiry / use-by date', 'unclear', null, 'The unlabelled date ("' + othT + '") could be either. Expiry or use-by must be clearly marked.', 'Reg 5(10)'));
      else if (has(bbT)) add(mk('date_expiry', 'Expiry / use-by date', 'missing', null, '"Best before" (' + bbT + ') is optional extra information. Expiry or use-by is still mandatory.', 'Reg 5(10)'));
      else add(mk('date_expiry', 'Expiry / use-by date', 'missing', null, 'Not found. It is mandatory.', 'Reg 5(10)'));
      if (pm && pe && pm.kind !== 'relative' && pe.kind !== 'relative' && toUtc(pe) < toUtc(pm)) add(mk('date_order', 'Expiry is after manufacture', 'violation', mfgT + ' / ' + expT, 'The expiry or use-by date is earlier than the manufacture date.', 'Reg 5(10)'));
    }

    /* 12. instructions */
    if (exempt100('instructions')) add(mk('instructions', 'Instructions for use / storage', 'na', null, smallNote, 'Reg 8(1)'));
    else add(has(label.instructions_text) ? mk('instructions', 'Instructions for use / storage', 'present', txt(label.instructions_text), '', 'Reg 5(13)') : mk('instructions', 'Instructions for use / storage', 'manual', null, 'Required where needed for proper use or safety (for example "Refrigerate after opening"). Decide whether this product needs them.', 'Reg 5(13)'));

    /* 13. allergens */
    var atext = lc(label.allergen_text);
    var ingGroups = has(ingText) ? groupsIn(ingText, rules.allergen_groups) : [];
    var mayIdx = atext.search(/may contain|processed in|manufactured in|packed in|traces|facility|shared line/);
    var cPart = mayIdx >= 0 ? atext.slice(0, mayIdx) : atext;
    var xPart = mayIdx >= 0 ? atext.slice(mayIdx) : '';
    var declared = /contain/.test(cPart) ? groupsIn(cPart, rules.allergen_groups) : [];
    var crossG = groupsIn(xPart, rules.allergen_groups);
    if (cat.raw_agri_allergen_exempt && !has(atext)) add(mk('allergen', 'Allergen declaration', 'na', null, 'Raw agricultural commodities are exempt (reg 5(14)).', 'Reg 5(14)'));
    else if (!has(ingText) && !has(atext)) add(mk('allergen', 'Allergen declaration', 'unclear', null, 'No ingredient list or allergen statement found, so allergens could not be checked.', 'Reg 5(14)'));
    else {
      var ids = function (a) { return a.map(function (g) { return g.id; }); };
      var missingG = ingGroups.filter(function (g) { return ids(declared).indexOf(g.id) < 0; });
      var hard = missingG.filter(function (g) { return !g.conditional; }), soft = missingG.filter(function (g) { return g.conditional; });
      var notes = [];
      if (has(atext) && !/contain/.test(atext)) notes.push('The statement does not use the wording "Contains ...".');
      if (has(xPart) && !/may contain/.test(xPart)) notes.push('FSSAI wording for cross-contamination is "May contain ...". This label says: "' + txt(label.allergen_text).slice(mayIdx) + '".');
      if (hard.length) add(mk('allergen', 'Allergen declaration', 'violation', txt(label.allergen_text) || null, 'The ingredients include ' + hard.map(function (g) { return g.label; }).join('; ') + ', which are not in the "Contains" statement. ' + hard.map(function (g) { return g.note || ''; }).join(' ') + (notes.length ? ' ' + notes.join(' ') : ''), 'Reg 5(14)'));
      else if (soft.length) add(mk('allergen', 'Allergen declaration', 'unclear', txt(label.allergen_text) || null, 'Sulphite-type ingredients were found. If sulphite is 10 mg/kg or more it must be declared as an allergen.' + (notes.length ? ' ' + notes.join(' ') : ''), 'Reg 5(14)'));
      else if (notes.length) add(mk('allergen', 'Allergen declaration', 'unclear', txt(label.allergen_text), notes.join(' '), 'Reg 5(14)'));
      else if (!ingGroups.length && !has(atext)) add(mk('allergen', 'Allergen declaration', 'na', null, 'No allergen from the FSSAI list was found in the ingredients. A "May contain" line is needed only where cross-contamination is possible.', 'Reg 5(14)'));
      else add(mk('allergen', 'Allergen declaration', 'present', txt(label.allergen_text) || 'None needed', ingGroups.length ? 'Declared: ' + ingGroups.map(function (g) { return g.label; }).join('; ') + '.' : 'No listed allergen found in the ingredients. Cross-contamination wording is present.', 'Reg 5(14)'));
    }

    /* 14. Schedule II declarations (triggered by ingredients) and category statements */
    var dtext = lc([].concat(label.declarations_found || []).join(' . ') + ' . ' + label.allergen_text);
    rules.schedule_ii_triggers.forEach(function (tr) {
      if (tr.only_categories && tr.only_categories.indexOf(catId) < 0) return;
      if (!new RegExp(tr.trigger, 'i').test(ing)) return;
      var ok = tr.need_re.every(function (r) { return new RegExp(r, 'i').test(dtext); });
      add(ok ? mk('decl_' + tr.id, 'Required declaration: ' + tr.id, 'present', tr.text, '', tr.ref) : mk('decl_' + tr.id, 'Required declaration: ' + tr.id, 'violation', null, 'The ingredients include ' + tr.id + ' but the required statement was not found: ' + tr.text + '.', tr.ref));
    });
    (cat.required_statements || []).forEach(function (st) {
      var ok = st.need_re.every(function (r) { return new RegExp(r, 'i').test(dtext); });
      add(ok ? mk('stmt_' + st.id, 'Required statement', 'present', st.text, '', st.ref) : mk('stmt_' + st.id, 'Required statement', 'missing', null, 'Not found: ' + st.text + '.', st.ref));
    });

    /* 15. category-specific checks */
    (cat.extra_checks || []).forEach(function (id) {
      if (id === 'spice_content') add(has(label.spice_content_text) ? mk('spice_content', 'Minimum spice content declared', 'present', txt(label.spice_content_text), '', 'FPS Reg 2.9.20(5)-(6)') : mk('spice_content', 'Minimum spice content declared', 'missing', null, 'Not found. The standard for mixed masala asks for the minimum spice content on the label.', 'FPS Reg 2.9.20(5)-(6)'));
      if (id === 'salt_over_5' && /\bsalt\b/.test(ing)) add(has(label.salt_percent_text) ? mk('salt_over_5', 'Salt content declared (if above 5%)', 'present', txt(label.salt_percent_text), '', 'FPS Reg 2.9.20') : mk('salt_over_5', 'Salt content declared (if above 5%)', 'manual', null, 'Salt is an ingredient. If it is above 5% of the product, the salt content must be declared. Check the recipe.', 'FPS Reg 2.9.20'));
      if (id === 'chilli_oil' && /\boil\b/.test(ing)) add(mk('chilli_oil', 'Oil in chilli powder declared (amount and nature)', has(label.oil_declaration_text) ? 'present' : 'manual', txt(label.oil_declaration_text) || null, has(label.oil_declaration_text) ? '' : 'Oil is listed. Up to 2.0% is allowed under a label declaration of the amount and nature of oil. Check that it is declared and within 2%.', 'FPS Reg 2.9.3(2)'));
      if (id === 'pepper_name') add(/(black|white|green)\s+pepper/i.test(txt(label.name_of_food)) ? mk('pepper_name', 'Pepper named correctly', 'present', txt(label.name_of_food), 'The form (whole, crushed, powder) must also appear on the label.', 'FPS Reg 2.9.15(4)') : mk('pepper_name', 'Pepper named correctly', 'violation', txt(label.name_of_food) || null, 'The name must be "Black Pepper", "White Pepper" or "Green Pepper".', 'FPS Reg 2.9.15(4)'));
    });

    /* 16. checks that need a ruler or a lab */
    var pdp = num(label.pdp_area_cm2), manual = [];
    rules.manual_checks.forEach(function (mc) {
      var msg = mc.text || '';
      if (mc.id === 'letter_height') msg = pdp != null ? 'For your panel area (' + pdp + ' cm2) letters and numerals must be at least ' + tableRow(mc.table, pdp).normal + ' mm (' + tableRow(mc.table, pdp).moulded + ' mm if blown, formed, moulded or perforated on the container). Measure on the printed pack.' : 'Enter the panel area to see the minimum height. Measure on the printed pack.';
      if (mc.id === 'veg_symbol_size') msg = pdp != null ? 'For your panel area the veg circle must be at least ' + tableRow(mc.table, pdp).circle + ' mm across (non-veg triangle side ' + tableRow(mc.table, pdp).triangle + ' mm, square side ' + tableRow(mc.table, pdp).square + ' mm). Measure on the printed pack.' : 'Enter the panel area to see the minimum size. Measure on the printed pack.';
      manual.push(mk(mc.id, mc.label, 'manual', null, msg, mc.ref));
    });

    /* 17. claims against the nutrition values */
    var claims = [];
    var per = function (k) { return vals[k] == null ? null : vals[k]; };
    var basisOk = ni.basis === 'per100' || ni.basis == null;
    var V = {
      energy_kcal: per('energy_kcal'), total_fat_g: per('total_fat_g'), saturated_fat_g: per('saturated_fat_g'), trans_fat_g: per('trans_fat_g'),
      cholesterol_mg: per('cholesterol_mg'), total_sugars_g: per('total_sugars_g'), added_sugars_g: per('added_sugars_g'), sodium_mg: per('sodium_mg')
    };
    V.sat_energy_pct = (V.saturated_fat_g != null && V.energy_kcal) ? V.saturated_fat_g * 9 / V.energy_kcal * 100 : null;
    var numericById = {}; rules.claims.numeric.forEach(function (c) { numericById[c.id] = c; });
    var sugarHits = SUGAR_NAMES.filter(function (nm) { return new RegExp('\\b' + esc(nm) + '\\b', 'i').test(ing); });
    var ingCount = has(ingText) ? splitCount(ingText) : 0;
    var additiveHit = rules.additive_class_words.some(function (wd) { return ing.indexOf(wd) >= 0; }) || /\bins ?\d{3}/.test(ing);

    (label.claims || []).forEach(function (raw) {
      var SPECIAL = ['no_added_sugar', 'no_added_salt', 'natural', 'pure', 'authentic_family', 'disease_claim', 'homemade'];
      var id = (/^[a-z_]+$/.test(raw) && (numericById[raw] || SPECIAL.indexOf(raw) >= 0)) ? raw : claimId(raw, rules);
      var text = txt(raw);
      var C = function (status, msg, ref) { claims.push({ claim: text, id: id, status: status, colour: COLOUR[status], verdict: status === 'violation' ? 'Cannot be claimed' : status === 'present' ? 'Can be claimed (on these numbers)' : status === 'unclear' ? 'Check before claiming' : 'Needs manual review', message: msg, ref: ref || '' }); };
      if (!id) return C('manual', 'No numeric FSSAI rule matched this claim. Check it against the Advertising and Claims Regulations, 2018 and make sure it is not false or misleading (Labelling and Display reg 4(3)).', 'Claims Regs 2018; L&D reg 4(3)');
      if (numericById[id]) {
        var c = numericById[id], lim = form === 'liquid' ? 'liquid' : 'solid', fails = [], unknown = [], passes = [];
        if (!basisOk) return C('unclear', 'The numbers on the label are not per 100 g / 100 ml, so the claim cannot be checked. Claim limits apply per 100 g or 100 ml.', c.ref);
        c.checks.forEach(function (ck) {
          var limit = ck[lim], val = V[ck.n];
          if (limit == null) { unknown.push(ck.n + ' (no limit set for ' + lim + 's)'); return; }
          if (val == null) { unknown.push(ck.n); return; }
          var pass = ck.op === '<' ? val < limit : val <= limit;
          (pass ? passes : fails).push(ck.n + ' ' + (Math.round(val * 100) / 100) + ' ' + ck.unit + ' (limit ' + ck.op + ' ' + limit + ')');
        });
        if (fails.length) return C('violation', c.label + ' needs: ' + c.checks.map(function (ck) { return ck.n.replace(/_/g, ' ') + ' ' + ck.op + ' ' + ck[lim]; }).join(' and ') + ' per 100 ' + (lim === 'liquid' ? 'ml' : 'g') + '. Your label: ' + fails.join('; ') + '.', c.ref);
        if (unknown.length) return C('unclear', 'Could not check: ' + unknown.join(', ') + ' not declared or not read.' + (c.note ? ' ' + c.note : ''), c.ref);
        return C('present', 'Meets the limit: ' + passes.join('; ') + '.' + (c.note ? ' ' + c.note : '') + ' Other conditions in the regulation may still apply.', c.ref);
      }
      if (id === 'no_added_sugar') {
        var why = [];
        if (sugarHits.length) why.push('sugar or a sugar source is in the ingredients (' + sugarHits.join(', ') + ')');
        if (V.added_sugars_g != null && V.added_sugars_g > 0) why.push('added sugars are declared as ' + V.added_sugars_g + ' g');
        if (why.length) return C('violation', 'Cannot claim "no added sugar": ' + why.join('; ') + '. All four conditions in reg 6(1)(a) must hold.', 'Claims Regs 2018, reg 6(1)(a)');
        if (!has(ingText)) return C('unclear', 'Ingredient list not read, so the ingredients could not be checked.', 'Claims Regs 2018, reg 6(1)');
        if (V.total_sugars_g != null && V.total_sugars_g > 0 && !/contains naturally occurring sugars/i.test(dtext)) return C('violation', 'Sugars are present (' + V.total_sugars_g + ' g per 100) and no sugar is added, so the label must also carry "CONTAINS NATURALLY OCCURRING SUGARS". It was not found.', 'Claims Regs 2018, reg 6(1)(b)');
        return C('present', 'No sugar source in the ingredients and the naturally-occurring-sugars statement is handled. The claim also requires that sugar content was not raised by other means (for example enzymatic hydrolysis of starch). That needs the process details.', 'Claims Regs 2018, reg 6(1)');
      }
      if (id === 'no_added_salt') {
        var saltHit = /\bsalt\b|sodium chloride|soy(a)? sauce|\bpickle/.test(ing);
        if (saltHit) return C('violation', 'Cannot claim "no added salt": salt or a salt-containing ingredient is listed.', 'Claims Regs 2018, reg 6(2)');
        if (!has(ingText)) return C('unclear', 'Ingredient list not read.', 'Claims Regs 2018, reg 6(2)');
        return C('present', 'No salt in the ingredients. Also confirm no ingredient contains added sodium salts.', 'Claims Regs 2018, reg 6(2)');
      }
      if (id === 'natural') {
        if (!has(ingText)) return C('unclear', 'Ingredient list not read.', 'Claims Regs 2018, Sch V');
        if (ingCount > 1 || additiveHit) return C('violation', 'A composite food or one with additives cannot be called "natural". It may say "made from natural ingredients" only if every ingredient qualifies. Phrases such as "natural goodness" are not allowed.', 'Claims Regs 2018, Sch V');
        return C('unclear', 'Single ingredient. "Natural" is allowed only if nothing is added and processing is limited. Confirm the processing.', 'Claims Regs 2018, Sch V');
      }
      if (id === 'pure') {
        if (!has(ingText)) return C('unclear', 'Ingredient list not read.', 'Claims Regs 2018, Sch V');
        if (ingCount > 1 || additiveHit) return C('violation', '"Pure" is for single-ingredient foods with nothing added. A compound food may say "made with pure ingredients" if every ingredient qualifies.', 'Claims Regs 2018, Sch V');
        return C('unclear', 'Single ingredient. It must also be free of avoidable contamination, with unavoidable contaminants below the prescribed levels. Needs test results.', 'Claims Regs 2018, Sch V');
      }
      if (id === 'authentic_family') return C('manual', 'Words like authentic, genuine, real, original and traditional may be used only if the label also explains how the quality is tangibly justified.', 'Claims Regs 2018, Sch V; FSSAI direction on such terms');
      if (id === 'disease_claim') return C('violation', 'Claims that suggest a food prevents, treats or cures a disease (or suits people with a disease, such as "diabetic friendly") are not allowed unless another FSSAI regulation permits them. The regulation text does not define "diabetic friendly".', 'Claims Regs 2018, reg 10(1), 10(4)');
      if (id === 'homemade') return C('unclear', '"Home-made" or "home-cooked" must not be used where it may give a wrong impression of the product.', 'Claims Regs 2018, reg 9(2)');
    });

    function splitCount(t) { var d = 0, c = 0, any = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if ('([{'.indexOf(ch) >= 0) d++; else if (')]}'.indexOf(ch) >= 0) d = Math.max(0, d - 1); if ((ch === ',' || ch === ';') && d === 0) c++; else if (!/\s/.test(ch)) any = true; } return any ? c + 1 : 0; }

    /* summary and notices */
    var counts = { present: 0, missing: 0, violation: 0, unclear: 0, manual: 0, na: 0 };
    items.forEach(function (i) { counts[i.status]++; });
    var cc = { violation: 0, present: 0, unclear: 0, manual: 0 };
    claims.forEach(function (c) { cc[c.status] = (cc[c.status] || 0) + 1; });
    var notices = [rules.meta.disclaimer];
    if (area == null) notices.push('Pack surface area was not given, so small-pack exemptions (reg 8) were not applied.');
    rules.meta.upcoming.forEach(function (u) { if (today < u.from) notices.push('Coming on ' + u.from + ': ' + u.text); });
    return { category: catId, category_label: cat.label, category_notes: cat.notes || '', items: items, manual_checks: manual, claims: claims, summary: { items: counts, claims: cc }, notices: notices };
  }

  var api = { check: check, claimId: claimId, parseDate: parseDate, COLOUR: COLOUR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LabelCompliance = api;
})(typeof window !== 'undefined' ? window : this);
