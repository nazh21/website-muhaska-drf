"""presentasi.html -> ../presentasi-tugas2.pptx (teks bisa diedit) dan .pdf.
Jalankan: uv run --with python-pptx python ke-pptx.py"""
import html, json, pathlib, re, subprocess, tempfile
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Pt

here = pathlib.Path(__file__).resolve().parent
src = (here / "presentasi.html").read_text()
js = """<script>addEventListener('load',()=>{const out=[...document.querySelectorAll('section')].map(s=>{const o=s.getBoundingClientRect();
const els=[...s.children].filter(e=>e.tagName!=='ASIDE').map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);
return {k:e.tagName==='IMG'?'img':e.classList.contains('t')?'t':'b',x:r.x-o.x,y:r.y-o.y,w:r.width,h:r.height,src:e.getAttribute('src'),text:e.innerText,
size:parseFloat(c.fontSize),lh:parseFloat(c.lineHeight),color:c.color,bold:+c.fontWeight>500,align:c.textAlign,fill:c.backgroundColor,
line:parseFloat(c.borderTopWidth)?c.borderTopColor:null,r:parseFloat(c.borderTopLeftRadius)}});
return {bg:getComputedStyle(s).backgroundColor,els,note:s.querySelector('aside').textContent}});
const p=document.createElement('pre');p.id='dump';p.textContent=JSON.stringify(out);document.body.appendChild(p)})</script>"""
chrome = ["google-chrome-stable", "--headless=new", "--hide-scrollbars", "--window-size=1280,720", "--virtual-time-budget=5000"]
with tempfile.TemporaryDirectory(dir=here) as tmp:
    page = here / "_dump.html"; page.write_text(src + js)
    dom = subprocess.run(chrome + [f"--user-data-dir={tmp}", "--dump-dom", page.as_uri()], capture_output=True, text=True, timeout=90).stdout
    page.unlink()
    subprocess.run(chrome + [f"--user-data-dir={tmp}/p", "--no-pdf-header-footer", f"--print-to-pdf={here.parent/'presentasi-tugas2.pdf'}", (here/'presentasi.html').as_uri()], capture_output=True, timeout=90, check=True)
data = json.loads(html.unescape(re.search(r'<pre id="dump">(.*?)</pre>', dom, re.S)[1]))

E = lambda px: Emu(round(px * 9525))
rgb = lambda c: RGBColor(*[int(v) for v in re.findall(r"\d+", c)[:3]])
prs = Presentation(); prs.slide_width, prs.slide_height = E(1280), E(720)
for d in data:
    sl = prs.slides.add_slide(prs.slide_layouts[6])
    sl.background.fill.solid(); sl.background.fill.fore_color.rgb = rgb(d["bg"])
    for e in d["els"]:
        pos = E(e["x"]), E(e["y"]), E(e["w"]), E(e["h"])
        if e["k"] == "img":
            from PIL import Image
            iw, ih = Image.open(here / e["src"]).size
            pic = sl.shapes.add_picture(str(here / e["src"]), *pos)
            boxr, imr = e["w"] / e["h"], iw / ih
            if imr > boxr: pic.crop_left = pic.crop_right = (1 - boxr / imr) / 2
            else: pic.crop_bottom = 1 - imr / boxr
        elif e["k"] == "b":
            sh = sl.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if e["r"] else MSO_SHAPE.RECTANGLE, *pos)
            if e["r"]: sh.adjustments[0] = min(0.5, e["r"] / min(e["w"], e["h"]))
            sh.shadow.inherit = False
            sh.fill.solid(); sh.fill.fore_color.rgb = rgb(e["fill"])
            if e["line"]: sh.line.color.rgb = rgb(e["line"]); sh.line.width = E(1)
            else: sh.line.fill.background()
        else:
            extra = 10
            x = e["x"] - (extra / 2 if e["align"] == "center" else extra if e["align"] == "right" else 0)
            tf = sl.shapes.add_textbox(E(x), E(e["y"]), E(e["w"] + extra), E(e["h"])).text_frame
            tf.word_wrap = True
            tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
            p = tf.paragraphs[0]; p.text = e["text"]; p.line_spacing = Pt(e["lh"] * 0.75)
            p.alignment = {"center": PP_ALIGN.CENTER, "right": PP_ALIGN.RIGHT}.get(e["align"], PP_ALIGN.LEFT)
            f = p.runs[0].font; f.name = "Arial"; f.size = Pt(e["size"] * 0.75); f.bold = e["bold"]; f.color.rgb = rgb(e["color"])
    sl.notes_slide.notes_text_frame.text = d["note"]
prs.save(here.parent / "presentasi-tugas2.pptx")
print("pptx:", len(prs.slides), "slide")
