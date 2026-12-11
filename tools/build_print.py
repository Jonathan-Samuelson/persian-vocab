# -*- coding: utf-8 -*-
"""Printable vocabulary booklet, one section per source (word list, presentation, assignment...).

Usage:
  python -I tools/build_print.py <browser.exe> <out.pdf> [work_dir]

Builds an A4 HTML page from docs/js/vocab.js and prints it to PDF with a headless
Chromium browser (Chrome or Edge), which shapes Persian and Hebrew correctly.
Two passes: the first finds the page each section starts on, the second writes those
page numbers into the table of contents and checks they did not move.
"""
import html, json, os, re, subprocess, sys, tempfile
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = [('רשימות מילים', lambda k: k[0] == 'L'),
          ('מצגות וחומרי שיעור', lambda k: k[0] == 'P' or k in ('S', 'F')),
          ('מטלות, בחנים ומבחנים לדוגמה', lambda k: k[0] in ('H', 'Q'))]
esc = lambda s: html.escape(str(s), quote=True)

def load():
    s = open(os.path.join(ROOT, 'docs', 'js', 'vocab.js'), encoding='utf8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])

FA_RUN = re.compile(r'[؀-ۿ‌]+(?:[\s‌/]+[؀-ۿ‌]+)*')
def he_html(s):
    # Isolate Persian inside Hebrew text so parentheses and '=' keep their order.
    return FA_RUN.sub(lambda m: f'<bdi lang="fa">{m.group(0)}</bdi>', esc(s))

def row(x):
    he = he_html(x['he']) + ('<span class="own">†</span>' if x.get('own') else '')
    stems = ''
    if x['kind'] == 'verb':
        stems = f'<span class="st">עבר <b lang="fa">{esc(x["stem"])}</b> · הווה <b lang="fa">{esc(x.get("pres", ""))}</b></span>'
    return (f'<div class="r{" v" if x["kind"] == "verb" else ""}"><span class="fa" lang="fa">{esc(x["fa"])}</span>'
            f'<span class="tx"><span class="hb">{esc(x.get("heb", ""))}</span><span class="tr" dir="ltr">{esc(x["tr"])}</span></span>'
            f'<span class="he">{he}{stems}</span></div>')

def build_html(d, pages=None):
    items = [dict(x, kind='word') for x in d['words']] + [dict(x, kind='verb') for x in d['verbs']]
    S = d['sources']
    toc, body = [], []
    for gi, (gname, test) in enumerate(GROUPS):
        keys = [k for k in S if test(k)]
        toc.append(f'<div class="tg">{esc(gname)}</div>')
        body.append(f'<h2 class="grp">{esc(gname)}</h2>')
        for k in keys:
            rows = [x for x in items if k in x['src'] and x['kind'] == 'word'] + [x for x in items if k in x['src'] and x['kind'] == 'verb']
            pg = str(pages.get(k, '')) if pages else '00'
            toc.append(f'<div class="te"><span>{esc(S[k])}</span><span class="dots"></span><span class="n">{len(rows)}</span><span class="p">{pg}</span></div>')
            head = f'<h3><span class="mk">@@{k}@@</span>{esc(S[k])}<small>{len(rows)}</small></h3>'
            # Keep the heading together with its first rows, so it is never left alone at the bottom of a column.
            first, rest = rows[:3], rows[3:]
            body.append(f'<section><div class="keep">{head}{"".join(row(x) for x in first)}</div>{"".join(row(x) for x in rest)}</section>')
    total = sum(len(x['src']) for x in items)
    return f'''<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<title>אוצר מילים פרסית 38126 – לפי מקור</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;700&family=Assistant:wght@400;600;700&display=block">
<style>
@page {{ size: A4; margin: 11mm 10mm 13mm 10mm;
  @bottom-center {{ content: "עמוד " counter(page) " מתוך " counter(pages); font: 8.5pt Assistant, Arial, sans-serif; color: #666; }}
  @top-center {{ content: "אוצר מילים פרסית 38126 · לפי מקור"; font: 8pt Assistant, Arial, sans-serif; color: #888; }} }}
@page :first {{ @top-center {{ content: none; }} }}
* {{ box-sizing: border-box; }}
html {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
body {{ margin: 0; font: 9.6pt/1.25 Assistant, Arial, sans-serif; color: #111; }}
.fa, [lang=fa] {{ font-family: Vazirmatn, Tahoma, sans-serif; }}
.cover h1 {{ font-size: 19pt; margin: 0 0 1mm; }}
.cover .sub {{ color: #444; margin: 0 0 3mm; font-size: 10pt; }}
.legend {{ display: flex; flex-wrap: wrap; gap: 2mm 6mm; font-size: 8.8pt; color: #333; border: .3mm solid #bbb; border-radius: 1.5mm; padding: 2mm 3mm; margin-bottom: 3mm; }}
.toc {{ column-count: 2; column-gap: 8mm; font-size: 9pt; margin-bottom: 4mm; }}
.tg {{ font-weight: 700; margin: 1.6mm 0 .6mm; break-after: avoid; }}
.te {{ display: flex; gap: 1.5mm; align-items: baseline; break-inside: avoid; }}
.te .dots {{ flex: 1; border-bottom: .25mm dotted #999; }}
.te .n {{ color: #777; font-size: 8pt; min-width: 6mm; text-align: center; }}
.te .p {{ font-weight: 700; min-width: 6mm; text-align: left; }}
.cols {{ column-count: 2; column-gap: 7mm; column-rule: .25mm solid #ddd; }}
h2.grp {{ font-size: 12pt; margin: 0 0 1.5mm; padding: 1mm 2mm; background: #1d5e63; color: #fff; border-radius: 1mm; break-after: avoid; break-inside: avoid; }}
section {{ margin-bottom: 2.6mm; }}
h3 {{ font-size: 10.6pt; margin: 0 0 .8mm; padding: .5mm 0 .6mm; border-bottom: .45mm solid #1d5e63; color: #1d5e63; display: flex; justify-content: space-between; align-items: baseline; }}
h3 small {{ font-weight: 400; color: #777; font-size: 8pt; }}
.mk {{ font-size: 1pt; color: #fff; }}
.keep, .r {{ break-inside: avoid; }}
.r {{ display: grid; grid-template-columns: 27% 27% 1fr; column-gap: 1.6mm; align-items: baseline; padding: .2mm 0; border-bottom: .15mm solid #e4e4e4; }}
.r .fa {{ font-weight: 700; font-size: 10.6pt; line-height: 1.22; overflow-wrap: anywhere; }}
.r .tx {{ display: flex; flex-direction: column; }}
.r .hb {{ font-size: 9.2pt; line-height: 1.2; color: #1d5e63; overflow-wrap: anywhere; }}
.r .tr {{ font-style: italic; color: #666; font-size: 6.8pt; line-height: 1.05; text-align: right; overflow-wrap: anywhere; }}
.r .he {{ font-size: 9pt; line-height: 1.2; }}
.r .st {{ display: block; font-size: 7.5pt; line-height: 1.15; color: #555; }}
.r .st b {{ font-weight: 700; font-size: 8.4pt; color: #222; }}
.own {{ color: #9a6a12; font-weight: 700; margin-inline-start: .8mm; }}
</style></head><body>
<div class="cover">
  <h1>אוצר מילים פרסית 38126 – לפי מקור</h1>
  <p class="sub">פרסית למתחילים, חלק א׳ · כל המילים מכל קובץ במודל, יחידות 1–19 · {len(items)} פריטים, {total} שורות ({len(S)} מקורות). מילה שמופיעה בכמה מקורות מופיעה תחת כל אחד מהם.</p>
  <div class="legend"><span>בכל שורה: <b lang="fa">פרסית</b> · תעתיק עברי מנוקד (ומתחתיו לטיני) · תרגום</span><span>בפעלים: גזע עבר · גזע הווה</span>
    <span><span class="own">†</span> = המורה לא תרגמה; התרגום שלנו</span><span>המספר הקטן ליד כל כותרת = מספר הפריטים</span></div>
  <div class="toc">{"".join(toc)}</div>
</div>
<div class="cols">{"".join(body)}</div>
</body></html>'''

def render(browser, src_html, out_pdf, work):
    hp = os.path.join(work, 'print.html')
    open(hp, 'w', encoding='utf8').write(src_html)
    prof = os.path.join(work, 'profile')
    cmd = [browser, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={prof}', '--no-pdf-header-footer',
           '--virtual-time-budget=15000', '--run-all-compositor-stages-before-draw', f'--print-to-pdf={out_pdf}',
           'file:///' + hp.replace('\\', '/')]
    if os.path.exists(out_pdf): os.remove(out_pdf)
    subprocess.run(cmd, check=True, timeout=180, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    assert os.path.exists(out_pdf), 'browser produced no PDF'

def section_pages(pdf):
    found = {}
    with pymupdf.open(pdf) as doc:
        for i, pg in enumerate(doc):
            for k in re.findall(r'@@(\w+)@@', pg.get_text()):
                found.setdefault(k, i + 1)
    return found

def main():
    browser, out_pdf = sys.argv[1], os.path.abspath(sys.argv[2])
    work = sys.argv[3] if len(sys.argv) > 3 else tempfile.mkdtemp(prefix='vocab_print_')
    os.makedirs(work, exist_ok=True)
    d = load()
    render(browser, build_html(d), out_pdf, work)           # pass 1: where does each section start?
    pages = section_pages(out_pdf)
    missing = [k for k in d['sources'] if k not in pages]
    assert not missing, f'sections not found in pass 1: {missing}'
    render(browser, build_html(d, pages), out_pdf, work)    # pass 2: write page numbers into the contents
    again = section_pages(out_pdf)
    moved = {k: (pages[k], again.get(k)) for k in pages if again.get(k) != pages[k]}
    assert not moved, f'page numbers moved between passes: {moved}'
    with pymupdf.open(out_pdf) as doc: n = doc.page_count
    print(f'{out_pdf}: {n} pages, {len(pages)} sections')

if __name__ == '__main__':
    main()
