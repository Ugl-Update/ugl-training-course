// Check a BOL: the page. BolRules (tools/bol.js) comes right before this in the same script.
(function () {
  var d = document, $ = function (i) { return d.getElementById(i); }, MAX = 3, photos = [], bol = null, busy = false, run = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function say(t) { $('bol-msg').textContent = t || ''; }
  // A phone photo is 5 to 12 MB; 2000 px on the long side keeps small print readable.
  function shrink(src, w, h) {
    var k = Math.min(1, 2000 / Math.max(w, h)), c = d.createElement('canvas'), q = .85, u;
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
    do { u = c.toDataURL('image/jpeg', q); q -= .15; } while (u.length > 3700000 && q > .3);
    return u;
  }
  function fromImage(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { try { ok([shrink(im, im.naturalWidth, im.naturalHeight)]); } catch (e) { no(e); } URL.revokeObjectURL(u); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('This file could not be opened. Use a JPG or PNG photo, or a PDF.')); };
      im.src = u;
    });
  }
  function fromPdf(file) {
    return Promise.all([import(new URL('vendor/pdfjs/pdf.min.mjs', location.href).href), file.arrayBuffer()]).then(function (r) {
      r[0].GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.mjs';
      return r[0].getDocument({ data: new Uint8Array(r[1]), standardFontDataUrl: 'vendor/pdfjs/standard_fonts/', isEvalSupported: false }).promise;
    }).then(function (pdf) {
      if (pdf.numPages > MAX - photos.length) throw new Error('This PDF has ' + pdf.numPages + ' pages. The tool takes up to ' + MAX + ' pages at a time: add photos of the BOL pages only.');
      var out = [], p = Promise.resolve();
      for (var i = 1; i <= pdf.numPages; i++) (function (n) {
        p = p.then(function () { return pdf.getPage(n); }).then(function (pg) {
          var b = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: 2000 / Math.max(b.width, b.height) }), c = d.createElement('canvas');
          c.width = vp.width; c.height = vp.height;
          return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { out.push(shrink(c, c.width, c.height)); });
        });
      })(i);
      return p.then(function () { return out; });
    });
  }
  function thumbs() {
    $('bol-photos').innerHTML = photos.map(function (u, i) { return '<figure><img src="' + u + '" alt="BOL photo ' + (i + 1) + '"><button type="button" class="btn btn--ghost" data-del="' + i + '"' + (busy ? ' disabled' : '') + '>Remove</button></figure>'; }).join('');
    $('bol-go').disabled = busy || !photos.length; $('bol-file').disabled = busy;
    $('bol-go').textContent = busy ? 'Reading…' : photos.length > 1 ? 'Check these ' + photos.length + ' pages' : 'Check this BOL';
  }
  function reset() { run++; bol = null; $('bol-out').innerHTML = ''; }
  $('bol-file').addEventListener('change', function () {
    var files = [].slice.call(this.files), p = Promise.resolve(); this.value = ''; reset(); say('Preparing the photo…');
    files.forEach(function (f) { p = p.then(function () {
      if (photos.length >= MAX) throw new Error('Up to ' + MAX + ' pages at a time.');
      return (f.type === 'application/pdf' || /\.pdf$/i.test(f.name) ? fromPdf(f) : fromImage(f)).then(function (u) { photos = photos.concat(u); });
    }); });
    p.then(function () { say(''); }, function (e) { say(e.message || 'This file could not be opened.'); }).then(thumbs);
  });
  $('bol-photos').addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (b && !busy) { photos.splice(+b.getAttribute('data-del'), 1); reset(); say(''); thumbs(); } });

  var ERR = { limit: 'You have used today’s checks. Use the load checker in the hazmat guide, or send the BOL to Safety.', 'team-limit': 'The team has used today’s free reading. Use the load checker in the hazmat guide, or send the BOL to Safety.',
    signin: 'Please sign in again.', blocked: 'This account is blocked.', 'not-configured': 'The photo reader is not switched on yet.', 'too-big': 'The photo is too big. Take it again a little further away.', 'too-long': 'This page has too many lines to read in one photo. Take two photos, the top half and the bottom half.' };
  function wait(s, me) { return new Promise(function (ok, no) { (function tick() { if (me !== run) return no(new Error('')); if (s <= 0) return ok(); say('The reader is busy. Trying again in ' + s + ' seconds…'); s--; setTimeout(tick, 1000); })(); }); }
  function read(img, n, me, tries) {
    say(photos.length > 1 ? 'Reading page ' + (n + 1) + ' of ' + photos.length + '…' : 'Reading the photo…');
    return window.uglDb.auth.getSession().then(function (r) {
      var tok = r.data && r.data.session && r.data.session.access_token; if (!tok) throw new Error(ERR.signin);
      return fetch(window.uglFn('check-bol'), { method: 'POST', headers: { Authorization: 'Bearer ' + tok, apikey: window.UGL_CONFIG.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ image: img }) });
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.read) return j;
      if (j.error === 'busy' && tries < 5) return wait(Math.min(90, (j.wait || 25) + Math.floor(Math.random() * 6)), me).then(function () { return read(img, n, me, tries + 1); });
      throw new Error(ERR[j.error] || 'The photo could not be read. Try again in a minute, or send the BOL to Safety.');
    });
  }
  $('bol-go').addEventListener('click', function () {
    if (busy || !photos.length) return;
    reset(); busy = true; thumbs(); var me = run, got = [], left = null, p = Promise.resolve();
    photos.forEach(function (img, n) { p = p.then(function () { return read(img, n, me, 0); }).then(function (j) { got.push(j.read); left = j.remaining; }); });
    p.then(function () { if (me !== run) return; bol = BolRules.merge(got); bol.checked = false; say(left != null && left < 10 ? left + ' photos left today.' : ''); draw(); },
      function (e) { if (me === run) say(/fetch|network|json/i.test(e.message) ? 'No connection to the photo reader. Try again, or send the BOL to Safety.' : e.message); }).then(function () { busy = false; thumbs(); });
  });

  var COLS = [['un', 'UN/NA', 7], ['name', 'Shipping name', 20], ['class', 'Class', 5], ['pg', 'PG', 4], ['count', 'Count', 5], ['package', 'Package', 10], ['weight', 'Weight', 8]];
  function draw() {
    $('bol-out').innerHTML = '<div id="bol-verdict"></div><section class="sec" id="bol-read"><h2>What it read</h2><p>Compare every line with the photo. Correct what is wrong: the answer changes as you type.</p>' +
      (bol.unsure && bol.unsure.length ? '<div class="callout"><b>Hard to read on the photo</b><p>' + bol.unsure.map(esc).join('<br>') + '</p></div>' : '') +
      '<div class="tbl-wrap"><table class="tbl bol-t"><thead><tr><th>Line</th><th>HM</th>' + COLS.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th></th></tr></thead><tbody></tbody></table></div>' +
      '<label class="tick"><input type="checkbox" id="bol-ok"><span>I compared every line with the photo, and the values above are right.</span></label></section><div id="bol-probs"></div>';
    var tb = $('bol-out').querySelector('tbody');
    bol.lines.forEach(function (l, i) {
      var u = '<select data-i="' + i + '" data-k="unit" aria-label="Unit, line ' + (i + 1) + '"><option' + (l.unit === 'kg' ? '' : ' selected') + '>lb</option><option' + (l.unit === 'kg' ? ' selected' : '') + '>kg</option></select>';
      tb.insertAdjacentHTML('beforeend', '<tr class="bol-txt"><td><b>' + (i + 1) + '</b></td><td colspan="9">' + (esc(l.text) || '<i>no description read</i>') + '</td></tr><tr><td></td><td><input type="checkbox" data-i="' + i + '" data-k="hm" aria-label="HM, line ' + (i + 1) + '"' + (l.hm ? ' checked' : '') + '></td>' +
        COLS.map(function (c) { return '<td><input data-i="' + i + '" data-k="' + c[0] + '" size="' + c[2] + '" aria-label="' + c[1] + ', line ' + (i + 1) + '" value="' + esc(l[c[0]]) + '"></td>'; }).join('') + '<td>' + u + '</td></tr>');
    });
    tb.addEventListener('input', edit); tb.addEventListener('change', edit);
    $('bol-ok').addEventListener('change', function () { bol.checked = this.checked; verdict(); });
    verdict(); $('bol-verdict').scrollIntoView({ block: 'nearest' });
  }
  function edit(e) {
    var t = e.target, k = t.getAttribute('data-k'), l = bol.lines[+t.getAttribute('data-i')]; if (!k || !l) return;
    if (k === 'hm') l.hm = t.checked;
    else if (k === 'count' || k === 'weight') { var n = parseFloat(t.value.replace(/,/g, '')); l[k] = n > 0 ? n : null; }
    else l[k] = t.value.trim() || null;
    // A corrected value replaces the misread text too, so the order of the line is judged on what the person says.
    if (['un', 'name', 'class', 'pg'].indexOf(k) >= 0) l.text = [l.un, l.name, l['class'] && l['class'] + (l.sub ? ' (' + l.sub + ')' : ''), l.pg && 'PG ' + l.pg].filter(Boolean).join(', ');
    verdict();
  }
  function verdict() {
    var r = BolRules.decide(bol), open = !bol.checked && r.tone !== 'bad' && bol.is_bol && bol.lines.length;
    $('bol-verdict').innerHTML = '<div class="out ' + (open ? 'warn' : r.tone) + '" role="status"><b>' + esc(r.head) + '</b>' + esc(r.why) + (r.steps.length ? '<ul class="plain">' + r.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '') +
      (open ? '<p class="bol-open">Not final yet: compare the lines below with the photo and tick the box.</p>' : '') + '</div>';
    $('bol-probs').innerHTML = !r.haz.length || !bol.is_bol ? '' : '<section class="sec"><h2>Is the BOL correct?</h2>' + (r.problems.length ? '<p>The shipper must fix or explain these:</p><div class="tbl-wrap"><table class="tbl tbl--doc"><thead><tr><th>Where</th><th>What is wrong</th><th>What it should say</th></tr></thead><tbody>' +
      r.problems.map(function (p) { return '<tr><td>' + (p.line ? 'Line ' + p.line : 'BOL') + '</td><td>' + esc(p.what) + '</td><td>' + esc(p.should) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p>Nothing missing that this tool can see. Safety still checks it.</p>') + '</section>';
  }
  thumbs();
})();
