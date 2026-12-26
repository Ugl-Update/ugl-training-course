// Check a BOL: the rules. Pure functions, no page: tested by tools/bol_tests/test.js.
// They follow the hazmat guide (pages/hazmat-guide.html, Handouts 2 and 3) and always fall to the safe side:
// a value that is missing or odd is "find out", never "fine".
var BolRules = (function () {
  var LIMIT = 1001;
  // Hazard class by common UN number, to catch a misread digit. A number that is not here is not checked.
  var UN = { 12: '1.4', 335: '1.3', 336: '1.4', 337: '1.4', 1013: '2.2', 1017: '2.3', 1066: '2.2', 1072: '2.2', 1073: '2.2', 1075: '2.1', 1090: '3', 1133: '3', 1139: '3', 1170: '3', 1202: '3', 1203: '3', 1210: '3', 1219: '3', 1230: '3', 1247: '3',
    1263: '3', 1267: '3', 1268: '3', 1294: '3', 1307: '3', 1402: '4.3', 1428: '4.3', 1479: '5.1', 1760: '8', 1789: '8', 1791: '8', 1805: '8', 1824: '8', 1830: '8', 1845: '9', 1863: '3', 1866: '3', 1942: '5.1', 1956: '2.2', 1977: '2.2', 1978: '2.1', 1987: '3',
    1993: '3', 2014: '5.1', 2067: '5.1', 2794: '8', 2795: '8', 2796: '8', 2800: '8', 3077: '9', 3082: '9', 3090: '9', 3091: '9', 3166: '9', 3171: '9', 3264: '8', 3265: '8', 3266: '8', 3267: '8', 3268: '9', 3480: '9', 3481: '9' };
  var WORDS = /\b(hazmat|hazardous|haz|flammable|combustible|corrosive|oxidi[sz]er|poison|toxic|explosive|radioactive|paints?|lacquer|varnish|stain|thinner|solvents?|adhesives?|resins?|epoxy|sealants?|aerosols?|batter(?:y|ies)|lithium|acids?|bleach|chlorine|peroxide|ammonia|caustic|cleaners?|cleaning|chemicals?|detergents?|disinfectants?|sanitizers?|pesticides?|herbicides?|insecticides?|fertilizers?|fuels?|gasoline|diesel|kerosene|propane|butane|oxygen|nitrogen|helium|argon|acetylene|refrigerants?|compressed gas|cylinders?|alcohol|ethanol|methanol|acetone|toluene|xylene|perfumes?|fragrances?|inks?|fireworks|ammunition|airbags?|fire extinguishers?|lighters?|matches|dry ice|asbestos)\b/i;
  var OLD = [[/non-?\s?flam\w* gas/i, '2.2'], [/flam\w* gas/i, '2.1'], [/poison gas|toxic gas/i, '2.3'], [/flam\w* solid/i, '4.1'], [/flam\w* liq/i, '3'], [/combustible/i, '3'], [/corrosive/i, '8'], [/oxidi[sz]er/i, '5.1'], [/organic peroxide/i, '5.2']];

  function division(c) {
    var s = String(c || '').trim(), m = s.match(/(?:^|[^\d.])([1-9](?:\.[1-6])?)(?![\d.])/);
    if (m) return m[1];
    for (var i = 0; i < OLD.length; i++) if (OLD[i][0].test(s)) return OLD[i][1];
    return '';
  }
  function unNo(l) { var m = String(l.un || '').match(/(?:UN|NA)?\s*-?\s*(\d{4})\b/i); return m ? m[1] : ''; }
  function isHaz(l) { return !!(l.hm || unNo(l) || division(l['class']) || l.limited || /\b(?:UN|NA)\s?-?\d{4}\b/i.test(l.text || '')); }
  // 'small', 'bulk' or '' (cannot tell: a pallet is not a package).
  function pack(l) {
    var p = String(l['package'] || '') + ' ';
    if (l.gallons > 119) return 'bulk';
    if (/tote|\bibc|tank(?!s? ?top)|bulk|hopper|isotainer/i.test(p + (l.text || '').replace(/non-?bulk/ig, ''))) return 'bulk';
    if (/drum|pail|box|bx|case|\bcs\b|\bct?ns?\b|carton|cyl|can|bag|bottle|jug|jerr|bucket|keg|pkg|package/i.test(p)) return 'small';
    return '';
  }
  function lb(l) { return l.weight > 0 ? (l.unit === 'kg' ? l.weight * 2.20462 : l.weight) : 0; }
  // 1: Table 1, 2: Table 2, 9: Class 9, 0: cannot tell, with why.
  function table(l) {
    var d = division(l['class']), t = [l.text, l.name, l['class'], l.sub].join(' '), pih = /inhalation|\bPIH\b|\bTIH\b|\bzone [A-D]\b/i.test(t);
    if (pih) return { t: 1, why: 'poison by inhalation' };
    if (!d) return { t: 0, why: 'the hazard class is missing' };
    if (d === '1' || d === '2' || d === '4' || d === '5' || d === '6') return { t: 0, why: 'the BOL says class ' + d + ' without the division, such as ' + d + '.1' };
    if (/^1\.[123]$/.test(d) || d === '2.3' || d === '4.3') return { t: 1, why: 'class ' + d + ' is in Table 1' };
    if (/4\.3/.test(l.sub || '')) return { t: 1, why: 'the second hazard is 4.3, dangerous when wet' };
    if (d === '7') return { t: 0, why: 'it is radioactive and Safety must check the label' };
    if (d === '5.2' && /type\s*B/i.test(t)) return /temperature|temp\b/i.test(t) ? { t: 1, why: 'it is a temperature controlled Type B peroxide' } : { t: 0, why: 'it is a Type B peroxide: Safety must check if it is temperature controlled' };
    if (d === '6.1' && String(l.pg).toUpperCase() === 'I') return { t: 0, why: 'it is a PG I poison: Safety must check if it is an inhalation hazard' };
    if (d === '9') return { t: 9, why: 'class 9 needs no placard inside the U.S.' };
    return { t: 2, why: 'class ' + d + ' is in Table 2' };
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  function problems(b, haz) {
    var out = [];
    function add(line, what, should) { out.push({ line: line, what: what, should: should }); }
    haz.forEach(function (l) {
      var n = b.lines.indexOf(l) + 1, un = unNo(l), d = division(l['class']), t = String(l.text || '');
      if (!un) add(n, 'No UN or NA number', 'The number first, such as UN1263');
      if (!l.name) add(n, 'No shipping name', 'The official shipping name');
      if (!d) add(n, 'No hazard class', 'The class after the name, such as 3');
      if (un && d && UN[+un] && UN[+un] !== d) add(n, 'UN' + un + ' is normally class ' + UN[+un] + ', but this says ' + d, 'Check both on the photo; if the BOL really says this, the shipper must explain it');
      if (!l.pg && /^(3|4\.[123]|5\.1|6\.1|8)$/.test(d) && !/batter/i.test(t)) add(n, 'No packing group', 'PG I, II or III after the class');
      var u = t.search(/\b(?:UN|NA)\s?-?\d{4}/i), nm = l.name ? t.toLowerCase().indexOf(l.name.toLowerCase()) : -1, c = l['class'] ? t.lastIndexOf(l['class']) : -1;
      if ((u >= 0 && nm >= 0 && nm < u) || (nm >= 0 && c >= 0 && c < nm && u < 0)) add(n, 'The line is in the wrong order', 'UN number, shipping name, class, packing group');
      if (!l.hm && b.lines.length > 1 && b.lines.some(function (x, i) { return i < n - 1 && !isHaz(x); })) add(n, 'Nothing makes the hazmat stand out', 'Listed first, in another color, or X in the HM column');
      else if (!l.hm && b.lines.length === 1) add(n, 'No X in the HM column', 'X in the HM column');
      if (/n\.?\s?o\.?\s?s/i.test(t) && !l.technical) add(n, 'An “n.o.s.” name without the technical name', 'The technical name in parentheses');
      if (!(l.weight > 0)) add(n, 'No weight', 'The gross weight, such as 22,000 lb');
      if (!l.count || !l['package']) add(n, 'No number or type of packages', 'Such as 40 drums');
      else if (!pack(l)) add(n, '“' + l['package'] + '” hides what the freight is packed in', 'Such as 80 pails on 2 pallets');
    });
    if (!haz.length) return out;
    var e = String(b.emergency_text || '');
    if (!b.emergency_phone) add(0, 'No emergency phone number', 'A number answered 24 hours a day');
    else if (!/24/.test(e)) add(0, 'The emergency number does not say 24 hours', 'A number answered 24 hours a day. Ask the shipper, or call it');
    if (b.emergency_phone && !/contract|chemtrec|infotrac|chem-?tel|perse?|verisk|3e|#|no\./i.test(e)) add(0, 'No name or contract number with the emergency number', 'Who arranged the emergency number');
    if (!b.certification) add(0, 'No shipper’s certification', 'The certification statement');
    if (b.shipper_signed === 'no') add(0, 'The shipper did not sign', 'Signed by the shipper');
    if (b.shipper_signed === 'unclear') add(0, 'The shipper’s signature is not clear', 'Look at the paper: the shipper must sign');
    var pg = String(b.page || '').match(/(\d+)\s*(?:of|\/)\s*(\d+)/i);
    if (pg && +pg[2] > (b.photos || 1)) add(0, 'This is page ' + pg[1] + ' of ' + pg[2], 'Add a photo of every page: another page can list more hazmat');
    return out;
  }

  // -> { tone: 'bad' | 'warn' | 'good', head, why, placards: 'yes' | 'no' | 'unknown', steps, problems, haz, table2 }
  function decide(b) {
    var haz = b.lines.filter(isHaz), r = { placards: 'unknown', problems: problems(b, haz), haz: haz, table2: 0, steps: [] };
    function done(tone, head, why, steps) { r.tone = tone; r.head = head; r.why = why; r.steps = steps || []; return r; }
    if (!b.is_bol) return done('warn', 'This does not look like a BOL', 'Take a photo of the whole BOL page, flat and in good light.');
    var pg = String(b.page || '').match(/(\d+)\s*(?:of|\/)\s*(\d+)/i), more = pg && +pg[2] > (b.photos || 1);
    var unclear = b.legible === 'poor' && !b.checked;
    var T = haz.map(function (l) { return { l: l, n: b.lines.indexOf(l) + 1, t: table(l), p: l.limited ? 'lq' : pack(l), w: lb(l) }; });
    var ship = r.problems.length ? ['The truck does not load until the shipper corrects the BOL. Only the shipper corrects it.'] : [];
    // Placards for certain: one line is enough, whatever else cannot be read.
    var sure = T.filter(function (x) { return x.t.t === 1 && x.p !== 'lq' || x.t.t === 2 && x.p === 'bulk'; })[0];
    r.table2 = T.reduce(function (s, x) { return x.t.t === 2 && x.p !== 'lq' && x.p !== 'bulk' ? s + x.w : s; }, 0);
    if (sure || r.table2 >= LIMIT) {
      r.placards = 'yes';
      return done('bad', 'Placards required: hazmat-qualified carrier only', sure ? 'Line ' + sure.n + ': ' + sure.t.why + (sure.t.t === 1 ? ', which needs placards at any amount.' : ', and a tote or tank over 119 gallons needs placards at any amount.')
        : 'All Table 2 hazmat together is ' + fmt(r.table2) + ' lb. The limit is 1,001 lb.', ['Any other carrier: do not book.', 'Send the BOL to Safety and wait for a written release.'].concat(ship));
    }
    if (unclear || !b.lines.length) return done('warn', 'The photo is not clear enough', 'A freight line, class or weight could not be read for certain. Take the photo again: flat, whole page, good light.', ['Not sure counts as hazmat: do not book from this photo.']);
    if (haz.length) {
      var ask = [];
      T.forEach(function (x) {
        if (x.p === 'lq' && x.t.t === 1) ask.push('Line ' + x.n + ': Table 1 material marked limited quantity. Safety must check the exact rule.');
        else if (x.t.t === 0) ask.push('Line ' + x.n + ': ' + x.t.why + '.');
        else if (x.t.t === 2 && x.p !== 'lq' && !x.p) ask.push('Line ' + x.n + ': what is it packed in? A tote or tank over 119 gallons needs placards at any amount.');
        if (x.t.t === 2 && x.p !== 'lq' && !x.w) ask.push('Line ' + x.n + ': the gross weight is missing, so nobody can check the 1,001 lb limit.');
      });
      if (more) ask.push('There are more pages. Hazmat on another page counts too.');
      if (ask.length) return done('bad', 'Stop: get better information first', 'This load has hazmat, but the BOL does not say enough to decide about placards.', ask.concat(ship));
      r.placards = 'no';
      var why = T.every(function (x) { return x.t.t === 9; }) ? 'It is all class 9, which needs no placard inside the U.S.' : r.table2 ? 'All Table 2 hazmat together is ' + fmt(r.table2) + ' lb, under the 1,001 lb limit, and none of it is in bulk.' : 'The hazmat is marked limited quantity or class 9.';
      var steps = ['It is still hazmat. Book only after Safety releases it in writing.', 'The carrier needs $1 million coverage with hazmat not excluded, and a hazmat-trained driver.', 'Count other stops too: hazmat already on the trailer adds to the 1,001 lb.'];
      if (T.some(function (x) { return x.t.t === 9 && x.p === 'bulk'; })) steps.push('Bulk class 9 must still show the UN number.');
      return done(r.problems.length ? 'warn' : 'good', r.problems.length ? 'No placards, but the BOL has problems' : 'Hazmat, no placards: send to Safety for release', why, steps.concat(ship));
    }
    var odd = b.lines.map(function (l, i) { var m = !/not (?:regulated|hazardous|hazmat)|non-?(?:regulated|haz)/i.test(l.text) && String(l.text).match(WORDS); return m ? 'Line ' + (i + 1) + ': “' + l.text + '”' : ''; }).filter(Boolean);
    if (b.placards || b.emergency_phone) odd.push('The BOL has ' + (b.placards ? 'placards' : 'an emergency number') + ', which normally means there is hazmat.');
    if (odd.length) return done('bad', 'Stop: ask if this is hazmat', 'No UN number or X on the BOL, but this can be hazmat:', odd.concat('Ask the broker for the UN number, shipping name, class and packing group, in writing. Not sure counts as hazmat.'));
    if (more || b.legible !== 'good' && !b.checked) return done('warn', 'No hazmat found so far', more ? 'There are more pages. Add a photo of every page.' : 'Part of the photo is hard to read. Check every line against the paper, or take the photo again.');
    return done('good', 'No hazmat found on this BOL', 'No UN number, hazard class or X in the HM column.', ['Book as normal freight when the shipper confirms it is not regulated.']);
  }
  // Several photos of one BOL: all lines together, the header facts from whichever page has them.
  function merge(list) {
    if (list.length === 1) { list[0].photos = 1; return list[0]; }
    var o = { is_bol: list.every(function (b) { return b.is_bol; }), legible: 'good', lines: [], unsure: [], certification: false, shipper_signed: 'no', photos: list.length };
    list.forEach(function (b) {
      o.lines = o.lines.concat(b.lines); o.unsure = o.unsure.concat(b.unsure || []);
      if (b.legible === 'poor' || (b.legible === 'partly' && o.legible === 'good')) o.legible = b.legible;
      ['emergency_phone', 'emergency_text', 'page', 'placards'].forEach(function (k) { o[k] = o[k] || b[k] || null; });
      o.certification = o.certification || b.certification;
      if (b.shipper_signed === 'yes' || (b.shipper_signed === 'unclear' && o.shipper_signed === 'no')) o.shipper_signed = b.shipper_signed;
    });
    return o;
  }
  return { decide: decide, merge: merge, isHaz: isHaz, division: division, pack: pack };
})();
if (typeof module !== 'undefined') module.exports = BolRules;
