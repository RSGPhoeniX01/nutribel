/*ENGINE-START*/
function num(x) { if (x === '' || x == null) return null; var n = parseFloat(x); return isFinite(n) && n >= 0 ? n : null; }

var SUGAR_LATIN = ['high fructose corn syrup','invert sugar syrup','invert sugar','invert syrup','glucose syrup','liquid glucose','corn syrup','fruit juice concentrate','date syrup','rice syrup','maple syrup','cane juice','cane sugar','brown sugar','raw sugar','icing sugar','powdered sugar','barley malt','malt extract','molasses','treacle','dextrose','fructose','glucose','sucrose','maltose','maltodextrin','jaggery','honey','agave','sugar'];
var SUGAR_HINDI = ['चीनी','शक्कर','गुड़','शहद'];
var SUGAR_TERMS = SUGAR_LATIN.concat(SUGAR_HINDI).sort(function (a, b) { return b.length - a.length; });
function esc_re(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

var FLAG_DEFS = [
  { key: 'hydro', re: /hydrogenated|vanaspati|margarine|shortening/g },
  { key: 'palm', re: /palm oil|palmolein|palm kernel oil|palm kernel/g },
  { key: 'refined', re: /refined wheat flour|refined flour|maida/g },
  { key: 'sweet', re: /aspartame|acesulfame|sucralose|saccharin|steviol|stevia|sorbitol|maltitol|xylitol|erythritol|isomalt/g },
  { key: 'colour', re: /tartrazine|sunset yellow|carmoisine|ponceau|allura red|brilliant blue|indigo carmine|erythrosine|ins ?(?:102|110|122|124|127|129|132|133)\b/g },
  { key: 'msg', re: /monosodium glutamate|\bmsg\b|flavou?r enhancer|ins ?(?:621|627|631)\b|disodium (?:inosinate|guanylate)/g }
];
var WHOLE_RE = /whole wheat|wholewheat|whole grain|wholegrain|whole meal|wholemeal|\batta\b|ragi|jowar|bajra|millet|\boats?\b|rolled oats|bengal gram|chana|besan/;
var REFINED_RE = /refined wheat flour|refined flour|maida/;
var FRUIT_RE = /fruit|pulp|juice|puree|purée|mango|apple|orange|grape|guava|lychee|litchi|banana|strawberry|pineapple|lemon|berry|berries|papaya|pomegranate/;
var NOT_FRUIT_RE = /flavou?r|essence|colou?r|acid|regulator|stabili[sz]er|antioxidant/;

function splitIngredients(text) {
  var src = (text || '').replace(/^\s*(ingredients?|सामग्री)\s*[:\-]?\s*/i, '').replace(/\.\s*$/, '');
  var out = [], depth = 0, cur = '';
  for (var i = 0; i < src.length; i++) {
    var ch = src[i];
    if ('([{'.indexOf(ch) >= 0) depth++;
    else if (')]}'.indexOf(ch) >= 0) depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';' || ch === '\n' || ch === '।') && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function analyzeIngredients(text) {
  var items = splitIngredients(text);
  var sugarHits = [], names = [], firstSugar = -1;
  items.forEach(function (item, idx) {
    var rest = item.toLowerCase();
    SUGAR_TERMS.forEach(function (term) {
      var latin = /^[a-z ]+$/.test(term);
      var found = false;
      if (latin) {
        var re = new RegExp('\\b' + esc_re(term) + '\\b', 'g');
        if (re.test(rest)) { found = true; rest = rest.replace(re, ' '.repeat(term.length)); }
      } else if (rest.indexOf(term) >= 0) {
        found = true; rest = rest.split(term).join(' '.repeat(term.length));
      }
      if (found) {
        sugarHits.push({ name: term, index: idx });
        if (names.indexOf(term) < 0) names.push(term);
        if (firstSugar < 0) firstSugar = idx;
      }
    });
  });
  var whole = items.join(', ').toLowerCase();
  var flags = [];
  FLAG_DEFS.forEach(function (f) {
    var m = whole.match(f.re);
    if (m) {
      var uniq = [];
      m.forEach(function (x) { if (uniq.indexOf(x) < 0) uniq.push(x); });
      flags.push({ key: f.key, names: uniq });
    }
  });
  var lower = items.map(function (x) { return x.toLowerCase(); });
  var refinedEarly = lower.slice(0, 3).some(function (x) { return REFINED_RE.test(x); });
  var refinedFirstTwo = lower.slice(0, 2).some(function (x) { return REFINED_RE.test(x); });
  var wholeFirst = lower.length > 0 && WHOLE_RE.test(lower[0]) && !REFINED_RE.test(lower[0]);
  var fruitIndex = -1;
  lower.forEach(function (x, i) { if (fruitIndex < 0 && FRUIT_RE.test(x) && !NOT_FRUIT_RE.test(x)) fruitIndex = i; });
  return {
    count: items.length, items: items, sugarHits: sugarHits, sugarNames: names,
    sugarFirstIndex: firstSugar, sugarEarly: firstSugar >= 0 && firstSugar <= 2,
    flags: flags, refinedEarly: refinedEarly, refinedFirstTwo: refinedFirstTwo, wholeFirst: wholeFirst, fruitIndex: fruitIndex
  };
}

function analyze(s) {
  var liquid = s.kind === 'drink';
  var cut = liquid
    ? { sugar: [2.5, 11.25], sat: [0.75, 2.5], fat: [1.5, 8.75], sodium: [120, 600], trans: [0, 2] }
    : { sugar: [5, 22.5], sat: [1.5, 5], fat: [3, 17.5], sodium: [120, 600], trans: [0, 2] };
  var val = { sugar: s.sugars != null ? s.sugars : s.added, sat: s.sat, fat: s.fat, sodium: s.sodium, trans: s.trans };
  var rows = [];
  ['sugar', 'sat', 'fat', 'sodium', 'trans'].forEach(function (k) {
    if (val[k] == null) return;
    var lo = cut[k][0], hi = cut[k][1];
    var level = val[k] <= lo ? 'low' : val[k] > hi ? 'high' : 'medium';
    rows.push({ key: k, value: val[k], level: level, lo: lo, hi: hi, unit: k === 'sodium' ? 'mg' : 'g' });
  });
  var row = function (k) { for (var i = 0; i < rows.length; i++) if (rows[i].key === k) return rows[i]; return null; };
  var ing = analyzeIngredients(s.ingredients);
  var highs = rows.filter(function (r) { return r.level === 'high'; }).map(function (r) { return r.key; });
  var meds = rows.filter(function (r) { return r.level === 'medium'; }).map(function (r) { return r.key; });
  var complete = ['sugar', 'sat', 'sodium'].every(function (k) { return !!row(k); });
  var hydro = ing.flags.some(function (f) { return f.key === 'hydro'; });
  var status = highs.length ? 'red' : !complete ? 'incomplete' : meds.length >= 2 ? 'amber' : 'green';
  if (hydro && status === 'green') status = 'amber';

  var serving = s.serving > 0 ? s.serving : null;
  var per = function (v) { return v == null || !serving ? null : v * serving / 100; };
  var sugarDay = s.added != null ? s.added : s.sugars;
  var daily = [];
  if (serving) {
    [['sugar', per(sugarDay), 50, 'g'], ['sat', per(s.sat), 22, 'g'], ['sodium', per(s.sodium), 2000, 'mg'], ['energy', per(s.energy), 2000, 'kcal']].forEach(function (d) {
      if (d[1] != null) daily.push({ key: d[0], amount: d[1], limit: d[2], unit: d[3], pct: d[1] / d[2] * 100 });
    });
  }
  var a = { rows: rows, row: row, ing: ing, highs: highs, meds: meds, status: status, hydro: hydro, daily: daily, serving: serving };
  a.claims = (s.claims || []).map(function (id) { return checkClaim(id, a, s); });
  return a;
}

function checkClaim(id, a, s) {
  var liquid = s.kind === 'drink';
  var ing = a.ing, hasIng = ing.count > 0;
  var r = function (status, key, p) { return { id: id, status: status, key: key, p: p || {} }; };
  var sugarNames = ing.sugarNames;
  switch (id) {
    case 'natural': {
      var processed = ing.count >= 4 || ing.flags.some(function (f) { return ['hydro', 'sweet', 'colour', 'msg'].indexOf(f.key) >= 0; });
      return processed ? r('warn', 'c_natural_warn') : r('info', 'c_natural_info');
    }
    case 'healthy': {
      var bad = a.highs;
      return bad.length ? r('bad', 'c_healthy_bad', { nl: bad }) : r('info', 'c_healthy_info');
    }
    case 'nas': {
      if (sugarNames.length) return r('bad', 'c_nas_bad_names', { names: sugarNames });
      if (s.added != null && s.added > 0) return r('bad', 'c_nas_bad_added', { n: s.added });
      if (!hasIng) return r('info', 'c_nas_info');
      var tot = s.sugars;
      if (tot != null && tot > 5) return r('warn', 'c_nas_warn', { n: tot });
      return r('ok', 'c_nas_ok');
    }
    case 'sf': {
      if (s.sugars == null) return r('info', 'c_sf_info');
      if (s.sugars > 0.5) return r('bad', 'c_sf_bad', { n: s.sugars });
      if (sugarNames.length) return r('warn', 'c_sf_warn', { names: sugarNames });
      return r('ok', 'c_sf_ok');
    }
    case 'lf': {
      if (s.fat == null) return r('info', 'c_lf_info');
      var limit = liquid ? 1.5 : 3;
      return s.fat > limit ? r('bad', 'c_lf_bad', { n: s.fat, limit: limit }) : r('ok', 'c_lf_ok', { n: s.fat, limit: limit });
    }
    case 'mg': {
      if (a.ing.refinedFirstTwo) return r('warn', 'c_mg_warn');
      if (a.ing.wholeFirst) return r('ok', 'c_mg_ok');
      return r('info', 'c_mg_info');
    }
    case 'ww': {
      if (a.ing.refinedFirstTwo && !a.ing.wholeFirst) return r('bad', 'c_ww_bad');
      if (a.ing.wholeFirst) return r('ok', 'c_ww_ok');
      return r('info', 'c_ww_info');
    }
    case 'rf': {
      if (!hasIng) return r('info', 'c_rf_info');
      if (ing.fruitIndex < 0) return r('bad', 'c_rf_bad');
      if (ing.sugarFirstIndex >= 0 && ing.sugarFirstIndex < ing.fruitIndex) return r('warn', 'c_rf_warn');
      return r('info', 'c_rf_info');
    }
    case 'cf': {
      var satRow = a.row('sat');
      var concern = a.hydro || (satRow && satRow.level !== 'low');
      return concern ? r('warn', 'c_cf_warn') : r('info', 'c_cf_info');
    }
    case 'tf': {
      var hy = ing.flags.filter(function (f) { return f.key === 'hydro'; })[0];
      if (hy) return r('bad', 'c_tf_bad', { names: hy.names });
      if (s.trans == null) return r('info', 'c_tf_info');
      if (s.trans > 0) return r('warn', 'c_tf_warn', { n: s.trans });
      return r('ok', 'c_tf_ok');
    }
    case 'db': {
      var sg = a.row('sugar');
      if (sg && sg.level === 'high') return r('bad', 'c_db_bad', { n: sg.value });
      return r('warn', 'c_db_warn');
    }
    case 'bk': {
      return a.highs.length ? r('warn', 'c_bk_warn', { nl: a.highs }) : r('info', 'c_bk_info');
    }
  }
  return r('info', 'c_bk_info');
}
/*ENGINE-END*/
