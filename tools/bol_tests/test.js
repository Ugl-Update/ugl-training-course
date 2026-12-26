// node tools/bol_tests/test.js : the rules on the guide's own cases (Handouts 2, 3 and the quiz) and on hard ones.
const R = require('../bol.js'), assert = require('assert');
const line = (o) => Object.assign({ text: '', hm: false, un: null, name: null, class: null, sub: null, pg: null, technical: null, limited: false, count: null, package: null, gallons: null, weight: null, unit: 'lb' }, o);
const hz = (un, name, cls, pg, count, pack, weight, o) => { const m = String(cls).match(/^([^(]+?)(?: \((.*)\))?$/); return line(Object.assign({ text: [un, name, cls, pg && 'PG ' + pg].filter(Boolean).join(', '), hm: true, un, name, class: m && m[1], sub: m && m[2] || null, pg, count, package: pack, weight }, o)); };
const bol = (lines, o) => Object.assign({ is_bol: true, legible: 'good', lines, emergency_phone: '800-555-0199', emergency_text: '24-HR EMERGENCY: 800-555-0199 Contract No. 00000', certification: true, shipper_signed: 'yes', page: 'Page 1 of 1', placards: null, unsure: [], photos: 1 }, o);
const plain = { emergency_phone: null, emergency_text: null }, towels = line({ text: 'Paper towels', count: 18, package: 'PALLETS', weight: 21000 });
const T = [
  ['A paint drums', bol([hz('UN1263', 'Paint', '3', 'II', 40, 'drums', 22000)]), 'bad', 'yes', 0],
  ['B acid pails', bol([hz('UN1805', 'Phosphoric acid solution', '8', 'III', 6, 'pails', 390), towels]), 'good', 'no', 0],
  ['C wrong BOL', bol([line({ text: 'Flammable paint UN1263', un: 'UN1263', name: 'Flammable paint', count: 2, package: 'PALLETS' })], { ...plain, shipper_signed: 'no' }), 'bad', 'unknown', 7],
  ['1,000 lb', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 1000)]), 'good', 'no', 0],
  ['1,001 lb', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 1001)]), 'bad', 'yes', 0],
  ['500 + 600', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 500), hz('UN1805', 'Phosphoric acid solution', '8', 'III', 9, 'pails', 600)]), 'bad', 'yes', 0],
  ['455 kg is over', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 455, { unit: 'kg' })]), 'bad', 'yes', 0],
  ['tote, light', bol([hz('UN1805', 'Phosphoric acid solution', '8', 'III', 1, 'TOTE (275 GAL)', 300)]), 'bad', 'yes', 0],
  ['IBC', bol([hz('UN1805', 'Phosphoric acid solution', '8', 'III', 1, 'IBC', 300)]), 'bad', 'yes', 0],
  ['sodium', bol([hz('UN1428', 'Sodium', '4.3', 'I', 1, 'drum', 100)]), 'bad', 'yes', 0],
  ['oxygen', bol([hz('UN1072', 'Oxygen, compressed', '2.2 (5.1)', null, 20, 'cylinders', 2800)]), 'bad', 'yes', 0],
  ['lithium', bol([hz('UN3480', 'Lithium ion batteries', '9', null, 12, 'boxes', 9000)]), 'good', 'no', 0],
  ['n.o.s. no technical name', bol([hz('UN1993', 'Flammable liquids, n.o.s.', '3', 'II', 6, 'pails', 400)]), 'warn', 'no', 1],
  ['chemicals, no UN', bol([line({ text: 'Cleaning chemicals', count: 3, package: 'PALLETS', weight: 2900 })], plain), 'bad', 'unknown', 0],
  ['normal freight', bol([line({ text: 'Bottled water', count: 22, package: 'PALLETS', weight: 41800 })], plain), 'good', 'unknown', 0],
  ['brushes, not regulated', bol([line({ text: 'Paint brushes, not regulated', count: 2, package: 'PALLETS', weight: 900 })], plain), 'good', 'unknown', 0],
  ['no class', bol([hz('UN1263', 'Paint', null, null, 9, 'pails', 300)]), 'bad', 'unknown'],
  ['no weight', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', null)]), 'bad', 'unknown', 1],
  ['pallets only', bol([hz('UN1263', 'Paint', '3', 'II', 2, 'pallets', 300)]), 'bad', 'unknown', 1],
  ['pallets, but heavy', bol([hz('UN1263', 'Paint', '3', 'II', 2, 'pallets', 3000)]), 'bad', 'yes', 1],
  ['limited quantity', bol([hz('UN1950', 'Aerosols', '2.1', null, 90, 'cartons', 4000, { limited: true })]), 'good', 'no', 0],
  ['poison PG I', bol([hz('UN2810', 'Toxic liquid', '6.1', 'I', 1, 'drum', 100)]), 'bad', 'unknown', 0],
  ['inhalation', bol([hz('UN1580', 'Chloropicrin', '6.1', 'I', 1, 'drum', 100, { text: 'UN1580, Chloropicrin, 6.1, PG I, Poison-Inhalation Hazard Zone B' })]), 'bad', 'yes', 0],
  ['explosive 1.3', bol([hz('UN0335', 'Fireworks', '1.3G', null, 5, 'boxes', 50)]), 'bad', 'yes', 0],
  ['radioactive', bol([hz('UN2915', 'Radioactive material', '7', null, 1, 'box', 50)]), 'bad', 'unknown', 0],
  ['old class words', bol([hz('UN1263', 'Paint', 'FLAMMABLE LIQUID', 'II', 9, 'pails', 5000)]), 'bad', 'yes'],
  ['misread UN', bol([hz('UN1789', 'Paint', '3', 'II', 9, 'pails', 300)]), 'warn', 'no', 1],
  ['page 1 of 2, water', bol([line({ text: 'Bottled water', count: 2, package: 'PALLETS', weight: 900 })], { ...plain, page: '1 of 2' }), 'warn', 'unknown'],
  ['page 1 of 2, pails', bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 300)], { page: '1 of 2' }), 'bad', 'unknown'],
  ['blurry', bol([line({})], { ...plain, legible: 'poor' }), 'warn', 'unknown'],
  ['blurry, but a tote is there', bol([hz('UN1805', 'Phosphoric acid solution', '8', 'III', 1, 'tote', 300)], { legible: 'poor' }), 'bad', 'yes'],
  ['not a BOL', bol([], { is_bol: false }), 'warn', 'unknown'],
  ['no lines', bol([], plain), 'warn', 'unknown'],
  ['placards named, no line', bol([towels], { ...plain, placards: 'FLAMMABLE' }), 'bad', 'unknown'],
];
let bad = 0;
for (const [n, b, tone, pl, k] of T) { const r = R.decide(b); const ok = r.tone === tone && r.placards === pl && (k === undefined || r.problems.length === k); if (!ok) { bad++; console.log('FAIL', n, r.tone, r.placards, r.head, r.problems.map((p) => p.what)); } }
const two = R.merge([bol([hz('UN1263', 'Paint', '3', 'II', 9, 'pails', 600)], { page: '1 of 2' }), bol([hz('UN1805', 'Phosphoric acid solution', '8', 'III', 9, 'pails', 500)], { page: '2 of 2' })]);
assert.equal(R.decide(two).placards, 'yes'); assert.equal(R.decide(two).problems.length, 0);
console.log(bad ? bad + ' FAILED' : T.length + ' cases and the two-page BOL pass'); process.exit(bad ? 1 : 0);
