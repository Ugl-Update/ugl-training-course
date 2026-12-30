"""Three equipment lessons: power only trailer inspection, flatbed securement, reefer and van claims.

Text, practice loads and photos are in sources/equipment (private content repo): one <id>.html per lesson,
quiz.json ({id: [[load, right option, why, [options]]]}) and photos/<name>.webp. In the text,
<photos>name|caption;name|caption</photos> is a row of pictures; they travel in media/<id>.pack like the road's.
"""
import html, io, json, pathlib, re
from bs4 import BeautifulSoup
from PIL import Image
from hazmat import CSS, quiz_script
from pack import pack

LESSONS = {
    "trailer-inspection": ("Power Only: Trailer Inspection", "What to look for on a trailer that is not ours: brakes, tires, wheels, airbags, and what to do when something is wrong.", "“What each picture must show” and “When something is wrong”"),
    "flatbed-securement": ("Flatbed Securement and Tarps", "How many straps or chains, when edge protectors are required, how to tarp, and when the driver checks again.", "“How many tie-downs?” and “Machinery, coils and crushed cars”"),
    "van-reefer-claims": ("Reefer and Van: Prevent the Claim", "Loading, the seal, a broken seal on the road, a driver without hours, and the cargo insurance limit.", "“The seal is broken on the road” and “Cargo insurance”"),
}
STYLE = """<style>.hz .tbl--doc td{white-space:normal}.hz .shot.ph img{height:210px;cursor:default}.hz .shot.ph--fit img{height:210px}</style>"""
FIT = {"fb-edge", "fb-signs"}  # drawings on white: shown whole


def lesson(src, id_, shell, toc_script):
    title, lead, again = LESSONS[id_]
    text, pictures = (src / f"{id_}.html").read_text(encoding="utf-8"), {}

    def row(m):
        out = []
        for item in m.group(1).split(";"):
            name, caption = item.split("|")
            data = (src / "photos" / f"{name}.webp").read_bytes(); pictures[name] = (data, "image/webp")
            w, h = Image.open(io.BytesIO(data)).size
            blank = f"data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22{w}%22%20height%3D%22{h}%22%2F%3E"
            out.append(f'<figure class="shot ph{" ph--fit" if name in FIT else ""}"><img src="{blank}#k={name}" width="{w}" height="{h}" alt="{html.escape(caption)}"><figcaption>{html.escape(caption)}</figcaption></figure>')
        return f'<div class="ph-grid">{"".join(out)}</div>'
    main = BeautifulSoup(re.sub(r"<photos>(.*?)</photos>", row, text, flags=re.S), "html.parser")
    toc = []
    for s in main.find_all("section", recursive=False):
        s["class"] = "sec"; toc.append((s["id"], s.h2.get_text(strip=True)))
    for t in main.select("table"): t.wrap(main.new_tag("div", attrs={"class": "tbl-wrap"}))
    quiz = json.loads((src / "quiz.json").read_text(encoding="utf-8"))[id_]
    assert all(0 <= right < len(options) for _, right, _, options in quiz), id_
    toc.append(("quiz", "Practice"))
    body = str(main) + f"""<section class="sec" id="quiz"><h2>Practice</h2><p>{len(quiz)} questions. Choose the best answer.</p>
<div class="card"><h3>Make the call <small id="qcount"></small></h3><div id="qbody"></div></div></section>"""
    script = quiz_script(id_, [[q, right, why, list(enumerate(options))] for q, right, why, options in quiz], [], f"Read {again} again, then take it again.", "Question", "Next question")
    page = shell(title, "Equipment", lead, body, chips=["with photos", f"{len(quiz)} practice questions"], script=CSS + STYLE + toc_script + script, toc=toc)
    return page.replace('<main class="page', '<main class="hz page'), pack(pictures)


def pages(sources, shell, toc_script):
    """{id: (title, page html, picture pack)}"""
    src = pathlib.Path(sources) / "equipment"
    return {i: (LESSONS[i][0], *lesson(src, i, shell, toc_script)) for i in LESSONS}
