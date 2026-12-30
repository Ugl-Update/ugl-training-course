"""The Hazmat section: built from the CellEx / SafeDrive Academy hazmat guide.

sources/hazmat/guide.html and checklist.html (private content repo) are the two pages as published on
hazmat.cellexconnect.com, without their scripts, styles and logos. Their text is carried over piece by
piece, not retyped; `check()` fails the build when a sentence of a source is missing from its page.

What changes on the way: site styles instead of theirs; Print becomes Copy, because printing a lesson
counts toward blocking the account (ugl-guard.js); and the quiz score goes to the admin page as a drill
result. Nothing is sent to CellEx from here: the last step links to their own sign-off form.

company.html, company-guide-note.html and company-quiz.js (same private folder) are our own rules: the lesson
"Our Hazmat Rules" and the note above the guide. tool/test.js holds the lesson to the photo checker's answers.
"""
import html, json, pathlib, re, subprocess
from bs4 import BeautifulSoup

GUIDE_URL = "https://hazmat.cellexconnect.com/"
esc = html.escape
CREDIT = ('<p class="note">Source: <a href="%s" target="_blank" rel="noopener">CellEx Consulting Group, Inc. and SafeDrive Academy</a>, '
          '790 Busse Road, Elk Grove Village, IL 60007, (224) 404-6114. <a href="https://cellexconnect.com/free-resources" target="_blank" rel="noopener">More free resources from CellEx</a>. '
          'Training aid, checked December 2026. It does not replace the regulations.</p>')
CSS = """<style>
.hz h3.sub:first-child{margin-top:0}
.hz .sec a,.hz .note a{color:var(--u-live-ink)}
.hz .steps label{display:flex;gap:12px;align-items:flex-start;cursor:pointer;flex:1;min-width:0}
.hz .steps span b{color:var(--u-text)}
.hz .tick{display:flex;gap:12px;align-items:flex-start;padding:8px 0;font-size:15px;line-height:1.5;color:var(--u-text-2);cursor:pointer}
.hz .tick input{flex:0 0 18px;height:18px;margin-top:2px;accent-color:var(--u-live)}
.hz .steps .blank{appearance:auto;height:auto;margin:0 4px;width:130px;max-width:100%;padding:6px 9px;border:1px solid var(--u-line-2);border-radius:var(--u-r-ctl);background:var(--u-inset);color:var(--u-text);font:500 14px var(--u-mono);display:inline-block;cursor:text}
.hz .tbl th{cursor:default}
#cases .tbl td{white-space:normal}#cases .tbl td:first-child{width:46%}#cases .tbl td:nth-child(2){width:20%}
.hz>.gate{margin-bottom:28px}
.hz .line{font:600 19px var(--u-mono);color:var(--u-text)}
.hz .out{border-radius:var(--u-r-card);padding:14px 16px;margin-top:14px;font-size:14.5px;line-height:1.55;color:var(--u-text-2);background:var(--u-inset)}
.hz .out b{display:block;font-size:16.5px;color:var(--u-text);margin-bottom:3px}
.hz .out.good{background:rgba(var(--u-green-rgb),.12)}.hz .out.good b{color:var(--u-green)}
.hz .out.bad{background:rgba(var(--u-neg-rgb),.12);color:var(--u-text-2)!important}.hz .out.bad b{color:var(--u-neg)}
.hz .out.warn{background:rgba(226,179,90,.14)}.hz .out.warn b{color:var(--u-amber)}
.hz .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.hz .cell,.hz .opt{font:500 14.5px/1.4 var(--u-font);text-align:left;color:var(--u-text);background:var(--u-inset);border:1px solid var(--u-line-2);border-radius:var(--u-r-ctl);padding:11px 13px;min-height:46px;cursor:pointer}
.hz .cell{flex:1 1 var(--b,150px)}.hz .opt{display:block;width:100%;margin-top:8px}
.hz .cell:hover,.hz .opt:hover:not(:disabled){border-color:var(--u-text-3)}
.hz .cell.is-bad,.hz .opt.is-bad{border-color:var(--u-neg);background:rgba(var(--u-neg-rgb),.12)}
.hz .opt.is-good{border-color:var(--u-green);background:rgba(var(--u-green-rgb),.12)}
.hz .load{font-size:17px;font-weight:600;color:var(--u-text);margin:4px 0 12px}
.hz .hz-flow{overflow-x:auto}.hz .hz-flow svg{min-width:600px}
.hz .card>h3{margin-bottom:12px}
.hz .choice{margin-bottom:10px;display:flex;gap:20px;flex-wrap:wrap}
.hz .btn{margin-top:14px}.hz .answers .btn{margin-top:0}
</style>"""
COPY_JS = """function copyText(b,t,label){function done(ok){b.textContent=ok?'Copied. Paste it into your email.':'Could not copy. Try again.';b.classList.toggle('is-copied',ok);setTimeout(function(){b.textContent=label;b.classList.remove('is-copied')},3500)}
 if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){done(true)},function(){done(false)});else done(false)}"""


def sid(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60].strip("-")


def flow(svg):
    """Their decision chart in the site's diagram classes, so it follows the light and dark theme."""
    s = str(svg)
    s = re.sub(r'<svg[^>]*>', '<svg class="dg__svg" viewBox="0 0 760 542" role="img" aria-label="Three questions decide whether you can book the load" font-size="15">', s, count=1)
    s = re.sub(r'fill="#55606f"(?=/?>\s*</marker>|></path></marker>)', 'class="dg-arrowhead"', s)
    s = re.sub(r'fill="none" stroke="#55606f" stroke-width="1.5"|stroke="#55606f" stroke-width="1.5"', 'class="dg-l"', s)
    for fill, cls in (("#fff", "dg-box"), ("#e6f4ea", "dg-leaf"), ("#fbe9e7", "dg-warn")):
        s = re.sub(r'(<rect[^>]*?)\s*fill="%s"([^>]*)' % fill, lambda m: m.group(1) + f' class="{cls}"' + re.sub(r'\s*stroke(-width)?="[^"]*"', "", m.group(2)), s)
    s = re.sub(r'<text([^>]*?)\s*fill="#55606f"([^>]*)>', r'<text\1\2 class="dg-m">', s)
    s = re.sub(r'<text(?![^>]*class=)([^>]*)>', r'<text\1 class="dg-t">', s)
    return f'<figure class="dg"><div class="hz-flow">{s}</div></figure>'


def restyle(el):
    """Their markup to the site's classes, in place."""
    for t in el.select("table"): t["class"] = "tbl tbl--doc"
    for t in el.select(".tw"): t["class"] = "tbl-wrap"
    for t in el.select("ul.check"): t["class"] = "steps"
    for t in el.select("ul:not(.steps),ol"): t["class"] = "plain plain--doc"
    for t in el.select("strong"): t.name = "b"
    for t in el.select("svg"): t.parent.replace_with(BeautifulSoup(flow(t), "html.parser"))
    for t in el.select(".btn"): t["class"] = "btn" if "alt" not in t["class"] else "btn btn--ghost"
    for t in el.select(".out"): t["class"] = "out"
    for t in el.select("label.fl"):
        first = t.contents[0]; field = t.find(["select", "input"])
        t.replace_with(BeautifulSoup(f'<div class="field"><label for="{field["id"]}">{esc(str(first))}</label>{field}</div>', "html.parser"))
    for t in el.select(".grid"): t["class"] = "grid2"
    for t in el.select("label.ck"): t["class"] = "tick"; del t["style"]
    for t in el.select(".w"): t["class"] = "card"
    for t in el.select(".card>h4"): t.name = "h3"
    for t in el.select("#gcount,#qcount"): t.name = "small"
    for t in el.select("blockquote"): t.replace_with(BeautifulSoup('<div class="quote"><span class="line">' + esc(t.get_text(strip=True)) + "</span></div>", "html.parser"))
    for t in el.select("[data-go],[data-print]"): t.decompose()
    for t in el.select(".steps input[type=checkbox]"): t["aria-label"] = "Tick when confirmed"
    return el


def sections(panel, part):
    """A handout as site sections: one per h3 (Ask the Course and the contents list work by section)."""
    h2 = panel.find("h2"); title = h2.get_text(" ", strip=True)
    out, cur = [], [title, []]
    def walk(node):
        nonlocal cur
        for c in list(node.children):
            if getattr(c, "name", None) == "h2": continue
            if getattr(c, "name", None) == "div" and c.find("h3", recursive=False) and "card" not in (c.get("class") or []) and not c.get("id"):
                walk(c); continue
            if getattr(c, "name", None) == "h3":
                out.append(cur); cur = [c.get_text(" ", strip=True), []]; continue
            if str(c).strip(): cur[1].append(str(c))
    walk(panel); out.append(cur)
    toc, body = [], []
    for i, (h, parts) in enumerate(out):
        s = part if i == 0 else sid(h)
        toc.append((s, h) if i == 0 else (s, h, "sub"))
        body.append(f'<section class="sec" id="{s}"><h2>{esc(h)}</h2>{"".join(parts)}</section>')
    return toc, "".join(body)


def norm(s):
    return re.sub(r"[\s_]+", "", s)


def check(name, source, page, allow):
    """Every text of the source page is on ours."""
    have = norm(BeautifulSoup(re.sub(r"<(script|style).*?</\1>", "", page, flags=re.S), "html.parser").get_text())
    missing = [t for t in (x.strip() for x in source.find_all(string=True)) if norm(t) and norm(t) not in have and t not in allow]
    assert not missing, f"{name}: text of the source is missing: {missing}"


def load(path):
    return BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser").find("main")


def guide(src, shell, toc_script):
    raw, main = load(src / "guide.html"), load(src / "guide.html")
    for p in main.select(".po"):
        p.replace_with(BeautifulSoup('<div class="gate"><span><b>Dispatcher sign-off.</b> I have read this handout. I will not book hazmat without a written release from Safety. '
                                     'You sign once, at the end: <a href="#quiz">quiz and sign-off</a>.</span></div>', "html.parser"))
    restyle(main)
    toc, body = [], ""
    for pid in ("book", "bol", "exempt"):
        t, b = sections(main.find(id=pid), pid); toc += t; body += b
    toc.append(("quiz", "Quiz and sign-off"))
    body += """<section class="sec" id="quiz"><h2>Dispatcher quiz</h2><p>Get 8 out of 8, then sign off. Do this before you book another hazmat load.</p>
<div class="card"><h3>Make the call <small id="qcount"></small></h3><div id="qbody"></div></div>
<form class="card" id="sign" hidden><h3>Sign off</h3><div class="grid2"><div class="field"><label for="fname">Full name</label><input id="fname" required autocomplete="name" maxlength="100"></div>
<div class="field"><label for="fco">Company</label><input id="fco" required autocomplete="organization" maxlength="120" value="Unified Service and Consulting"></div></div>
<label class="tick"><input type="checkbox" required><span>I have read these handouts. I will not book hazmat without a written release from Safety.</span></label>
<button class="btn btn--primary" type="submit">Sign off</button></form>
<div id="recwrap" hidden><div class="card"><h3>Hazmat booking sign-off</h3><p><b>Name:</b> <span id="rname"></span></p><p><b>Company:</b> <span id="rco"></span></p><p><b>Quiz score:</b> <span id="rscore"></span></p><p><b>Date:</b> <span id="rdate"></span></p>
<p>I have read these handouts. I will not book hazmat without a written release from Safety.</p><button class="btn" type="button" id="rcopy">Copy this record</button></div>
<p>Send the copied record to Safety. To send your name, company, score and number of tries to CellEx as well, use <a href="https://hazmat.cellexconnect.com/#quiz" target="_blank" rel="noopener">their own quiz and sign-off form</a>.</p></div></section>"""
    page = shell("Hazmat Loads: Stop Before You Book", "Hazmat", "For dispatchers. Learn which loads your carrier can take, how the BOL must look, and when to stop.",
                 body + CREDIT % GUIDE_URL, chips=["3 handouts", "load checker", "8-question quiz", "!Safety makes the final call"], script=CSS + toc_script + GUIDE_JS, toc=toc,
                 before=(src / "company-guide-note.html").read_text(encoding="utf-8"))
    page = page.replace('<main class="page', '<main class="hz page')
    check("guide", raw, page, {"Name: ____________________  Signature: ____________________  Date: ______________", "Sign and send to Safety",
                               "Your name, company, score and number of tries go to CellEx.", "Print or save this record",
                               "Next: 2. Reading the BOL", "Next: 3. No-placard loads", "Next: Quiz and sign-off"})
    return page


def company(src, shell, toc_script):
    """Our own rules, the real cases and ten practice loads."""
    main = BeautifulSoup((src / "company.html").read_text(encoding="utf-8"), "html.parser")
    toc = []
    for s in main.find_all("section", recursive=False):
        s["class"] = "sec"; toc.append((s["id"], s.h2.get_text(strip=True)))
    for t in main.select("table"): t.wrap(main.new_tag("div", attrs={"class": "tbl-wrap"}))
    quiz = json.loads(subprocess.run(["node", str(src / "company-quiz.js")], capture_output=True, text=True, check=True).stdout)
    toc.append(("quiz", "Practice"))
    body = str(main) + f"""<section class="sec" id="quiz"><h2>Practice</h2><p>{len(quiz)} loads. Choose what you do first.</p>
<div class="card"><h3>Make the call <small id="qcount"></small></h3><div id="qbody"></div></div></section>"""
    page = shell("Our Hazmat Rules", "Hazmat", "What we haul, what we refuse, and where hazmat hides on the paper. Read it after the hazmat guide.",
                 body, chips=["real cases", f"{len(quiz)} practice loads", "!Safety makes the final call"],
                 script=CSS + toc_script + quiz_script("hazmat-our-rules", quiz, CALLS, "Read “Where hazmat hides” and “Real cases” again, then take it again."), toc=toc)
    return page.replace('<main class="page', '<main class="hz page')


def checklist(src, shell, toc_script):
    raw, main = load(src / "checklist.html"), load(src / "checklist.html")
    panel = main.find("section")
    for a in panel.select('a[href^="/#"]'): a["href"] = "module.html?m=hazmat-guide#" + a["href"][2:]
    note = panel.select_one("p.np"); note.extract(); del note["class"]
    restyle(panel)
    lines = [p for p in panel.find_all("p", recursive=False) if p.find("input")]
    lines[0].replace_with(BeautifulSoup('<h3>Decision</h3><div class="card" id="decide"><div class="choice"><label class="tick"><input type="radio" name="dec" value="Released"> Released</label> <label class="tick"><input type="radio" name="dec" value="Refused"> Refused</label></div>'
        '<div class="grid2"><div class="field"><label for="sname">Safety name:</label><input id="sname"></div><div class="field"><label for="swhen">Date and time:</label><input id="swhen"></div></div>'
        '<div class="answers"><button class="btn btn--primary" type="button" id="ccopy">Copy the record</button><button class="btn btn--ghost" type="button" id="cclear">Clear</button></div><p class="note" id="cleft" role="status"></p></div>', "html.parser"))
    lines[1].decompose()
    toc, body = sections(panel, "release")
    body = body.replace("</h2>", f"</h2><p>{note.decode_contents()}</p>", 1)
    page = shell("Hazmat Release Checklist", "Hazmat", "For safety personnel. Nothing you enter here is saved or sent. Copy the record into the load file when you are done.",
                 body + f'<p class="note">Need it on paper? Open the <a href="{GUIDE_URL}safety-checklist.html" target="_blank" rel="noopener">printable version on the CellEx site</a>; printing is turned off inside the course.</p>' + CREDIT % (GUIDE_URL + "safety-checklist.html"),
                 chips=["Handout 4", "16 checks"], script=CSS + toc_script + CHECK_JS, toc=toc)
    page = page.replace('<main class="page', '<main class="hz page')
    check("checklist", raw, page, {"Print or save as PDF", "Decision:"})
    return page


def check_bol(src, shell):
    """The photo checker (Tools tab). The rules (bol.js), the page's script (bol_page.js) and their
    tests are in sources/hazmat/tool of the private content repo: they state company policy."""
    js = "\n".join((src / "tool" / f).read_text(encoding="utf-8") for f in ("bol.js", "bol_page.js"))
    css = """<style>
.bol-photos{display:flex;flex-wrap:wrap;gap:12px;margin:14px 0 0}.bol-photos:empty{display:none}
.bol-photos figure{flex:1 1 260px;max-width:100%;margin:0}.bol-photos img{display:block;width:100%;max-height:560px;object-fit:contain;object-position:top;background:var(--u-inset);border-radius:var(--u-r-ctl)}
.hz .bol-photos .btn{margin-top:8px;padding:6px 11px;font-size:13px}
.hz #bol-file{position:absolute;width:1px;height:1px;opacity:0}.hz #bol-file:focus-visible+label{outline:2px solid var(--u-live);outline-offset:2px}.hz #bol-file:disabled+label{opacity:.6;pointer-events:none}
.bol-t td{padding:7px 8px}.bol-t th{padding:9px 8px}.bol-t .bol-txt td{border-bottom:0;padding-bottom:0;color:var(--u-text);overflow-wrap:anywhere}
.bol-t input:not([type=checkbox]),.bol-t select{background:var(--u-inset);border:1px solid var(--u-line-2);border-radius:var(--u-r-ctl);color:var(--u-text);font:500 13.5px var(--u-mono);padding:7px 8px;min-width:0}
.bol-t input[type=checkbox]{width:18px;height:18px;accent-color:var(--u-live)}
#bol-verdict{margin:22px 0 34px;scroll-margin-top:90px}.hz #bol-verdict .out b{font-size:20px}.bol-open{margin-top:10px;font-weight:600;color:var(--u-text)}
#bol-msg:empty{display:none}#bol-verdict details{margin-top:10px}#bol-verdict summary{cursor:pointer;font-weight:600}#bol-verdict details b{display:inline;font-size:inherit}
</style>"""
    body = """<div class="card"><h3>Photo of the BOL</h3><p>Whole page, flat, in good light. Up to 3 pages, as photos or a PDF.</p>
<div class="field" style="margin:14px 0 0;max-width:460px"><label for="bol-cover">Class 9 only: is this load approved in writing?</label><select id="bol-cover"><option value="">No, or not sure</option><option value="yes">Yes, by Safety and by insurance</option></select></div>
<div class="answers" style="margin-top:14px"><input type="file" id="bol-file" accept="image/*,application/pdf" multiple><label class="btn" for="bol-file">Add a photo or PDF</label><button type="button" class="btn btn--primary" id="bol-go" disabled>Check this BOL</button></div>
<p class="note" id="bol-msg" role="status"></p><div class="bol-photos" id="bol-photos"></div></div>
<div id="bol-out"></div>
<p class="note">The photo is sent to Groq, an outside AI service, only to read the text. This site does not keep the photo or what it says. The answer comes from the rules in the <a href="module.html?m=hazmat-guide">hazmat guide</a>, not from the AI. The reader can make mistakes, and the tool does not check second hazards or every exception. Safety makes the final call.</p>"""
    page = shell("Check a BOL for Hazmat", "Hazmat", "Add a photo of the BOL or the manifest. The tool tells you if there is hazmat, if we can haul it, if it needs placards, and what is wrong on the paper.",
                 body, chips=["photo or PDF", "!Safety makes the final call"], script=CSS + css + "<script>\n" + js + "</script>", wide=True)
    return page.replace('<main class="page', '<main class="hz page')


def pages(sources, shell, toc_script):
    """{bucket path: html} for the section."""
    src = pathlib.Path(sources) / "hazmat"
    return {"pages/hazmat-guide.html": guide(src, shell, toc_script), "pages/hazmat-checklist.html": checklist(src, shell, toc_script),
            "pages/hazmat-our-rules.html": company(src, shell, toc_script),
            "pages/check-bol.html": check_bol(src, shell)}


CHECK_JS = "<script>(function(){" + COPY_JS + """
var d=document,boxes=[].slice.call(d.querySelectorAll('.steps input[type=checkbox]'));function $(i){return d.getElementById(i)}
function text(b){var s=b.parentNode.querySelector('span').cloneNode(true),f=b.parentNode.querySelectorAll('.blank');[].forEach.call(s.querySelectorAll('.blank'),function(x,i){x.replaceWith(f[i].value.trim()||'____')});return s.textContent.replace(/\\s+/g,' ').trim()}
function left(){var n=boxes.filter(function(b){return !b.checked}).length;$('cleft').textContent=n?(boxes.length-n)+' of '+boxes.length+' checks ticked. A load without placards does not need the five placard checks.':'All '+boxes.length+' checks ticked.'}
boxes.forEach(function(b){b.addEventListener('change',function(){b.closest('li').classList.toggle('done',b.checked);left()})});left();
$('ccopy').onclick=function(){var r=d.querySelector('input[name=dec]:checked');
 if(!r){$('cleft').textContent='Choose Released or Refused first.';return}
 var out=['HAZMAT RELEASE CHECKLIST'];[].forEach.call(d.querySelectorAll('.sec'),function(s){var li=s.querySelectorAll('.steps input[type=checkbox]');if(!li.length)return;out.push('',s.querySelector('h2').textContent);[].forEach.call(li,function(b){out.push((b.checked?'[x] ':'[ ] ')+text(b))})});
 out.push('','Decision: '+r.value,'Safety name: '+($('sname').value.trim()||'____'),'Date and time: '+($('swhen').value.trim()||'____'));copyText(this,out.join('\\n'),'Copy the record')};
$('cclear').onclick=function(){boxes.forEach(function(b){b.checked=false;b.closest('li').classList.remove('done')});[].forEach.call(d.querySelectorAll('.blank,#sname,#swhen'),function(i){i.value=''});[].forEach.call(d.querySelectorAll('input[name=dec]'),function(i){i.checked=false});left()};
})();</script>"""

CALLS = [["no", "Do not haul or book it"], ["nine", "Stop: send the papers to Safety and insurance"], ["ask", "Stop: ask the broker first"], ["ok", "Normal freight"]]


def quiz_script(stop, quiz, options, again, unit="Load", following="Next load"):
    """The practice card: quiz is [[text, right answer, why, own options?]], an option is [answer, label]."""
    js = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
    values = {"$QUIZ": quiz, "$OPTIONS": options, "$STOP": stop, "$AGAIN": again, "$UNIT": unit + " ", "$NEXT": following}
    return re.sub(r"\$(?:QUIZ|OPTIONS|STOP|AGAIN|UNIT|NEXT)\b", lambda m: js(values[m.group(0)]), QUIZ_JS)


QUIZ_JS = "<script>(function(){" + COPY_JS + r"""
var d=document,$=function(i){return d.getElementById(i)},Q=$QUIZ,A=$OPTIONS,i,score,missed,tries=0,order;
[].forEach.call(d.querySelectorAll('[data-copy]'),function(b){b.onclick=function(){copyText(b,b.parentNode.querySelector('.say').innerText.trim(),'Copy this message')}});
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function say(tone,head,why){var m=el('div','out '+tone);m.setAttribute('role','status');m.appendChild(el('b','',head));m.appendChild(d.createTextNode(why));$('qbody').appendChild(m)}
function start(){tries++;order=Q.slice();if(tries>1)order.sort(function(){return Math.random()-.5});i=0;score=0;missed=[];ask()}
function ask(){var b=$('qbody'),q=order[i],O=q[3]||A;b.textContent='';$('qcount').textContent=$UNIT+(i+1)+' of '+Q.length;b.appendChild(el('p','load',q[0]));
 var bs=O.map(function(o){var x=el('button','opt',o[1]);x.type='button';x.onclick=function(){var ok=o[0]===q[1];if(ok)score++;else missed.push(Q.indexOf(q)+1);
  bs.forEach(function(y,k){y.disabled=true;if(O[k][0]===q[1])y.classList.add('is-good');else if(y===x)y.classList.add('is-bad')});say(ok?'good':'bad',ok?'Correct':'Not this one',q[2]);
  var n=el('button','btn',i+1===Q.length?'See my score':$NEXT);n.type='button';n.onclick=function(){i++;i<Q.length?ask():end()};b.appendChild(n);n.focus({preventScroll:true})};b.appendChild(x);return x})}
// The result goes to the admin page like a stop's drills.
function end(){if(window.uglReport)window.uglReport('drill',{stop:$STOP,right:score,n:Q.length,missed:missed});$('qbody').textContent='';$('qcount').textContent='Finished';var p=score===Q.length;
 say(p?'good':'warn',score+' of '+Q.length+' correct',p?'Every call was right.':$AGAIN);var r=el('button','btn','Take it again');r.type='button';r.onclick=start;$('qbody').appendChild(r)}
start();
})();</script>"""

GUIDE_JS = "<script>(function(){" + COPY_JS + r"""
var d=document,$=function(i){return d.getElementById(i)};
$('copyq').onclick=function(){var li=[].map.call(this.parentNode.querySelectorAll('ol')[0].querySelectorAll('li'),function(l,i){return(i+1)+'. '+l.textContent.trim()}).join('\n');copyText(this,'Before we can book this load, please answer in writing:\n\n'+li,'Copy these questions')};
function out(el,tone,head,why){el.className='out '+tone;el.textContent='';if(head){var b=d.createElement('b');b.textContent=head;el.appendChild(b)}el.appendChild(d.createTextNode(why))}
function check(){var m=$('mat').value,p=$('pkg').value,w=Number($('lbs').value),hasW=w>0,miss=[$('ins').checked?'':'coverage of $1 million with hazmat not excluded',$('train').checked?'':'a hazmat-trained driver',$('bolok').checked?'':'correct shipping paperwork'].filter(Boolean).join(', '),v=$('verdict');
 var plac=m==='t1'||(m==='t2'&&p!=='lq'&&(p==='bulk'||(hasW&&w>=1001)));
 if(!m)return out(v,'','Pick the material to start','The answer shows here as you fill in the load.');
 if(m==='none')return out(v,'good','Book as normal freight','Make sure the shipper confirmed it is not regulated.');
 if(m==='unsure')return out(v,'bad','Stop: do not book yet','Ask the broker for the UN number, shipping name, class and packing group. Not sure counts as hazmat.');
 if(m==='t1'&&p==='lq')return out(v,'bad','Stop: call Safety','Most Table 1 materials cannot ship as limited quantity. Safety must check the exact rule.');
 if(m==='t2'&&p==='small'&&!hasW)return out(v,'warn','Get the weight first','Add up the gross weight of all Table 2 hazmat that will be on the trailer.');
 if(plac){var r=m==='t1'?'Table 1 needs placards at any amount.':p==='bulk'?'Table 2 in bulk needs placards at any amount.':w.toLocaleString('en-US')+' lb is at or over the 1,001 lb limit.';
  if($('ready').value!=='yes')return out(v,'bad','Placards required: do not book this carrier',r+' Only a hazmat-qualified carrier can take it.');
  if(miss)return out(v,'warn','Placards required: not ready yet',r+' Still missing: '+miss+'.');
  return out(v,'good','Placards required: send to Safety for release',r+' Safety checks registration, the H endorsement and whether this load needs $5 million coverage before you book.')}
 if(miss)return out(v,'warn','No placards, but not ready yet','Still missing: '+miss+'.');
 out(v,'good','No placards: send to Safety for release',m==='c9'&&p==='bulk'?'Bulk Class 9 must still show the UN number. Book after Safety releases it in writing.':'It is still hazmat. Book after Safety releases it in writing.')}
['mat','pkg','lbs','ready','ins','train','bolok'].forEach(function(i){$(i).addEventListener('input',check);$(i).addEventListener('change',check)});check();
var G=[[['Shipper: Sample Coatings Co.',200,0,'That part is fine. The shipper is named.'],['Page 1 of 1',110,0,'That part is fine. The page count is there.']],[['Packages: 2 pallets',150,1,'Right. Pallets hide what the freight is packed in. It should say 80 pails on 2 pallets.'],['HM: (blank)',100,1,'Right. Nothing makes the hazmat stand out. Put an X in the HM column.'],['Flammable paint UN1263',190,1,'Right, and there are two errors here. The order and name are wrong, and the class and packing group are missing. It should say UN1263, Paint, 3, PG II.'],['Weight: TBD',110,1,'Right. Without a weight nobody can check the 1,001 lb limit. It should say 4,800 lb.']],[['10 pallets, brushes and rollers, not regulated, 4,000 lb',400,0,'That line is fine. It is not hazmat and it is clear.']],[['Emergency: call the shipping office, 8 to 5',240,1,'Right. The number must be answered 24 hours a day by someone who knows the material or can reach someone who does.'],['Shipper signature: (blank)',180,1,'Right. The shipper must sign the certification.']]];
function game(){var box=$('gcells'),n=0;box.textContent='';$('gcount').textContent='0 of 6 found';out($('gmsg'),'','','Tap any part of the BOL that looks wrong.');
 G.forEach(function(r){var row=d.createElement('div');row.className='row';r.forEach(function(c){var b=d.createElement('button');b.type='button';b.className='cell';b.style.setProperty('--b',c[1]+'px');b.textContent=c[0];b.onclick=function(){if(c[2]&&!b.classList.contains('is-bad')){b.classList.add('is-bad');b.setAttribute('aria-pressed','true');n++;$('gcount').textContent=n+' of 6 found'}out($('gmsg'),c[2]?'good':'',n===6?'You found them all. This truck does not load until the shipper corrects the BOL.':'',c[3])};row.appendChild(b)});box.appendChild(row)})}
$('greset').onclick=game;game();
var Q=[['8 pails, UN1263, Paint, 3, PG II, 480 lb. The BOL is correct.','ok','Class 3 is in Table 2, the pails are small packages, and 480 lb is under 1,001 lb. No placards.'],['1 tote (275 gal), UN1805, Phosphoric acid solution, 8, PG III. The broker says it is only one tote.','hm','A tote over 119 gallons is bulk. The 1,001 lb exception never covers bulk.'],['Three pallets of cleaning chemicals. No UN number. The broker says it is not really hazmat.','stop','Not sure counts as hazmat. Get the UN number, name, class and packing group in writing first.'],['12 boxes, UN3480, Lithium ion batteries, 9, 9,000 lb. The BOL is correct.','ok','Class 9 needs no placard inside the U.S. at any weight. It is still hazmat, so Safety must release it.'],['1 drum, UN1428, Sodium, 4.3, PG I, 100 lb.','hm','Division 4.3 is in Table 1. It needs placards at any amount.'],['The trailer already has 600 lb of UN1263 in pails. The broker offers 500 lb of UN1805 in pails.','hm','Add them together: 1,100 lb of Table 2 material is over the limit.'],['20 cylinders, UN1072, Oxygen, compressed, 2.2 (5.1), 2,800 lb. The driver has his H endorsement, but the carrier has no hazmat registration.','hm','Placards are required, and the endorsement qualifies only the driver. The carrier needs registration too.'],['6 pails, UN1993, Flammable liquids, n.o.s., 3, PG II, 400 lb. No technical name on the BOL.','stop','This n.o.s. entry needs the technical name in parentheses. The load waits until the shipper corrects the BOL.']];
var O=[['ok','OK for a $1 million carrier with a trained driver, after Safety releases it'],['hm','Hazmat-qualified carrier only'],['stop','Stop: get better information first']],tries=0,order,i,score,missed=[];
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function start(){tries++;order=Q.slice();if(tries>1)order.sort(function(){return Math.random()-.5});i=0;score=0;missed=[];$('sign').hidden=true;ask()}
function ask(){var b=$('qbody'),q=order[i];b.textContent='';$('qcount').textContent='Load '+(i+1)+' of '+Q.length;b.appendChild(el('p','load',q[0]));var bs=O.map(function(o){var x=el('button','opt',o[1]);x.type='button';x.onclick=function(){var ok=o[0]===q[1];if(ok)score++;else missed.push(Q.indexOf(q)+1);bs.forEach(function(y,k){y.disabled=true;if(O[k][0]===q[1])y.classList.add('is-good');else if(y===x)y.classList.add('is-bad')});var m=el('div');m.setAttribute('role','status');b.appendChild(m);out(m,ok?'good':'bad',ok?'Correct':'Not this one',q[2]);var n=el('button','btn',i+1===Q.length?'See my score':'Next load');n.type='button';n.onclick=function(){i++;i<Q.length?ask():end()};b.appendChild(n);n.focus({preventScroll:true})};b.appendChild(x);return x})}
// The result goes to the admin page like a stop's drills.
function end(){if(window.uglReport)window.uglReport('drill',{stop:'hazmat-guide',right:score,n:Q.length,missed:missed});var b=$('qbody'),p=score===Q.length;b.textContent='';$('qcount').textContent='Finished';var m=el('div');m.setAttribute('role','status');b.appendChild(m);out(m,p?'good':'warn',score+' of '+Q.length+' correct',p?'Every call was right. Sign off below.':'You need 8 of 8 to sign off. Read Handouts 1 to 3 again, then retake the quiz.');if(p){$('sign').hidden=false}else{var r=el('button','btn','Take it again');r.type='button';r.onclick=start;b.appendChild(r)}}
start();
$('sign').addEventListener('submit',function(e){e.preventDefault();$('rname').textContent=$('fname').value;$('rco').textContent=$('fco').value;$('rscore').textContent=score+' of '+Q.length;$('rdate').textContent=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});this.hidden=true;$('recwrap').hidden=false});
$('rcopy').onclick=function(){copyText(this,'Hazmat booking sign-off\nName: '+$('rname').textContent+'\nCompany: '+$('rco').textContent+'\nQuiz score: '+$('rscore').textContent+'\nDate: '+$('rdate').textContent+'\nI have read these handouts. I will not book hazmat without a written release from Safety.','Copy this record')};
})();</script>"""
