"""사이트 PDF 생성기 → pdf/portfolio.pdf

index.html을 로컬 서버로 띄우고 설치된 Chrome/Edge(헤드리스)로 A4 가로 PDF를 만든다. 발표 자료처럼 한 쪽에 한 주제를 담는다.
문구 · 이미지는 index.html 그대로 쓰고, 쪽 구성은 LANDSCAPE_JS, 배치는 LANDSCAPE_CSS가 정한다
(assets/style.css 맨 아래 @media print 규칙 위에 덧씌운다). 한 쪽을 넘치면 경고를 낸다.
사이트의 「PDF 저장 ↓」 버튼(assets/site.js의 pdfButton)은 이 파일을 JinnnyJin_portfolio.pdf로 내려받는다.
index.html 문구, assets/projects.js, 인쇄 CSS를 바꾸면 다시 만들어 함께 커밋한다.

사용법 (레포 루트에서):
    python tools/build_site_pdf.py

준비: python -m pip install playwright pypdf (설치된 Chrome 또는 Edge 사용).

브라우저에서 바로 인쇄하지 않고 이 스크립트를 쓰는 이유:
- 브라우저 인쇄(Ctrl+P)는 세로 배치다. 가로 쪽 구성은 이 스크립트에만 있다
- 웹과 같은 크림색 + 옅은 격자를 종이 끝까지 깐다 (브라우저 인쇄는 종이 여백에 배경을 칠하지 못해 흰색으로 남는다)
- 지연 로딩 이미지(loading="lazy")를 인쇄 전에 모두 불러오고, 인쇄 크기에 맞게 줄여 PDF 용량을 줄인다
- 사이트 안 링크(기술 문서, 설계서 등)를 배포 주소(https://jinnnyjin.github.io/...)로 확실히 바꿔 인쇄한다.
  #으로 시작하는 링크는 PDF 안에서 이동하고, GitHub 등 외부 링크는 그대로 둔다
"""
import functools
import http.server
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

from pdf_background import paint_background

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://jinnnyjin.github.io/"
PAGE = "index.html"
OUT = ROOT / "pdf" / "portfolio.pdf"

PREPARE = """async (site) => {
  const imgs = [...document.images];
  imgs.forEach(i => { i.loading = "eager"; });
  await Promise.all(imgs.map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
  await document.fonts.ready;
  // 이미지: 인쇄될 크기의 2.5배(약 240dpi)로 줄여 JPEG로 (원본 그대로면 PDF가 수 MB씩 커진다)
  for (const i of imgs) {
    const r = i.getBoundingClientRect();
    if (!r.width || !i.naturalWidth) continue;
    const w = Math.min(i.naturalWidth, Math.ceil(r.width * 2.5));
    if (w >= i.naturalWidth) continue;
    const h = Math.round(i.naturalHeight * w / i.naturalWidth);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); g.drawImage(i, 0, 0, w, h);
    i.removeAttribute("srcset");
    i.src = c.toDataURL("image/jpeg", 0.88);
    await i.decode().catch(() => {});
  }
  for (const a of document.querySelectorAll("a[href]")) {
    const h = a.getAttribute("href");
    if (/^(https?:|mailto:|tel:|#|data:)/.test(h)) continue;
    a.setAttribute("href", new URL(h, site).href);
  }
}"""


# ---------- 가로 쪽 구성 ----------
# 섹션을 한 쪽씩(.lp) 묶고, 인쇄 CSS 위에 가로용 배치를 덧씌운다. 문구 · 이미지는 그대로 쓴다
LANDSCAPE_JS = """() => {
  const $ = s => document.querySelector(s), main = $("main");
  const page = (cls, ...nodes) => { const d = document.createElement("div"); d.className = "lp " + cls; d.append(...nodes); return d; };
  const box = (cls, ids) => { const d = document.createElement("div"); d.className = cls; d.append(...ids.map(i => document.getElementById(i))); return d; };
  const head = s => [s.querySelector(".eyb"), s.querySelector("h2")];
  const wrap = id => document.getElementById(id).querySelector(".wrap");
  // 표지: 왼쪽 이름 · 소개 · 연락처, 오른쪽 기술 스택
  const hero = $(".hero"); hero.querySelector(".wrap").append($("#contact"));
  const pages = [page("p-hero", hero, $("#skills"))];
  const rows = [...document.querySelectorAll(".pj .row")];
  for (let i = 0; i < rows.length; i += 2) pages.push(page("p-pj", ...(i ? [] : head($("#projects"))), ...rows.slice(i, i + 2)));
  const more = $("#pj-more"); if (!more.hidden) pages.push(page("p-more", more));
  // About Me와 경력 · 교육 · 활동을 한 쪽에
  pages.push(page("p-about", ...head($("#about")), wrap("about").querySelector(".about"), ...head($("#background")), $(".bg3")));
  // 자기소개서: 한 쪽에 가로형 카드 2개
  [["cl-structure", "cl-record"], ["cl-weak", "cl-ai-debug"], ["cl-ai-request", "cl-ai-data"], ["cl-motive", "cl-vow"]].forEach((ids, i) =>
    pages.push(page("p-cl", ...(i ? [] : head($("#cover-letter"))), ...ids.map(id => document.getElementById(id)))));
  main.replaceChildren(...pages);
  // 쪽 안 이동 링크(#projects 등)가 계속 맞게 섹션 id를 새 쪽에 붙인다
  $(".p-pj").id = "projects"; $(".p-about").id = "about"; $(".p-cl").id = "cover-letter"; $(".p-about .bg3").id = "background";
}"""
LANDSCAPE_CSS = """
@page{size:A4 landscape;margin:12mm 14mm}
.lp{height:184mm;display:flex;flex-direction:column;padding:0 5px 6px 0;break-after:page;break-inside:avoid}
.lp:last-child{break-after:auto}
.lp .eyb{margin:0 0 1mm} .lp h2{margin:0 0 5mm;font-size:21pt;line-height:1.25;font-weight:700;letter-spacing:-.03em}
.p-hero{display:grid;grid-template-columns:minmax(0,1fr) 104mm;gap:14mm;align-items:center;position:relative}
.p-hero .hero .wrap{padding:0;position:static}
.p-hero .hero h1{font-size:72pt} .p-hero .hero .job{margin-top:6mm;font-size:20pt} .p-hero .hero .lead{margin-top:3mm;font-size:24pt}
.p-hero .contact{margin-top:16mm;padding-top:6mm;border-top:2px solid var(--ink);width:100%}
.p-hero .contact h3{font-size:10pt} .p-hero .mail a{font-size:17pt}
.p-hero .hero .contact .btns{display:grid !important;margin-top:5mm;grid-template-columns:repeat(4,max-content);gap:7mm} .p-hero .contact .btn{font-size:11.5pt} .p-hero .contact .bi{width:11pt;height:11pt}
.p-hero .skbox{margin:0;padding:8mm} .p-hero .skbox h3{font-size:16pt;margin-bottom:6mm;padding-bottom:4mm}
.p-hero .sk{grid-template-columns:1fr;gap:6mm} .p-hero .sk dt{font-size:10pt;margin-bottom:2.5mm} .p-hero .sk .chips{gap:2mm} .p-hero .sk .chips li{font-size:11.5pt;padding:1.1mm 4mm}
.btn.to-web{top:1mm;right:5px;font-size:12pt;padding:2.4mm 6mm}
.p-pj{justify-content:space-between} .p-pj:not(#projects){justify-content:center;gap:12mm}
.p-pj h2{margin-bottom:0}
.p-pj .row,.p-pj .row:nth-child(even){grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14mm}
.p-pj .row .shot{order:0;height:76mm;width:auto;justify-self:start;aspect-ratio:16/9;max-width:100%}
.p-pj .row.r .shot{order:2;justify-self:end}
.row .tx{gap:3mm} .row .mt{font-size:9.5pt} .row h3{font-size:25pt} .row .rl{font-size:12.5pt} .chips li{font-size:9.5pt} .row .btns{margin-top:2mm} .row .btn{font-size:10.5pt}
.p-about .about{grid-template-columns:48mm minmax(0,1fr);gap:0 10mm;margin-bottom:9mm}
.p-about .big{font-size:17pt} .p-about .why p{font-size:10.6pt;line-height:1.7} .p-about .txt{gap:3.5mm}
.p-cl{gap:7mm} .p-cl .eyb,.p-cl h2{margin:0} .p-cl .eyb{margin-bottom:-6mm} .p-cl h2{margin-bottom:-2mm}
.lp .clcard{flex:1 1 auto;margin:0;padding:7.5mm 9mm;display:grid;grid-template-columns:74mm minmax(0,1fr);grid-template-rows:auto auto 1fr;gap:2mm 9mm}
.lp .clcard h3{margin:0;font-size:10pt} .lp .clcard .big{font-size:17pt;line-height:1.42}
.lp .clcard>.case,.lp .clcard>.why{grid-column:2;grid-row:1/4;align-self:stretch;align-content:center;padding-left:9mm;border-left:1px solid var(--line)}
.lp .clcard>.why{justify-content:center}
.lp .clcard .why{gap:3mm} .lp .clcard .why p{font-size:10.4pt;line-height:1.7}
.lp .clcard .case{grid-template-columns:minmax(0,1fr) 64mm;gap:7mm;align-items:center}
.lp .clcard>.eos,.lp .clcard>.eo{grid-column:1;grid-row:3;align-self:end;justify-self:start} .lp .clcard .eos{flex-direction:column;align-items:flex-start;gap:2mm} .lp .clcard .btn{font-size:10pt}
.fdia .dr span,.fdia .da{font-size:8.5pt} .cfig figcaption{font-size:8.5pt}
.bg3{gap:6mm} .bcard{padding:5mm 6mm}
.bcard h3{margin-bottom:3mm;padding-bottom:2mm;font-size:13pt} .bcard .when{font-size:8.5pt} .bcard b{font-size:11pt} .bcard small,.bcard p,.bcard li{font-size:9.3pt;line-height:1.55} .bcard .it{gap:.8mm} .bcard .it+.it{margin-top:3mm;padding-top:3mm}
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def launch(pw):
    for ch in ("chrome", "msedge", None):
        try:
            return pw.chromium.launch(channel=ch) if ch else pw.chromium.launch()
        except Exception:
            continue
    sys.exit("브라우저를 찾지 못했습니다. Chrome/Edge를 설치하거나 `python -m playwright install chromium`을 실행하세요.")


def main():
    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    OUT.parent.mkdir(exist_ok=True)
    try:
        with sync_playwright() as pw:
            browser = launch(pw)
            # 인쇄 폭(A4 가로 297mm - 여백 28mm = 약 1016px)에 맞춰야 이미지 크기 계산이 맞는다
            page = browser.new_page(viewport={"width": 1016, "height": 703})
            page.goto(base + PAGE, wait_until="networkidle")
            page.emulate_media(media="print")
            page.evaluate(LANDSCAPE_JS)
            page.add_style_tag(content=LANDSCAPE_CSS)
            page.evaluate("document.querySelectorAll('.p-pj .row').forEach((r, i) => r.classList.toggle('r', i % 2 === 1))")
            for bad in page.evaluate("[...document.querySelectorAll('.lp,.lp .clcard,.lp .bcard')].filter(e => e.scrollHeight > e.clientHeight + 2).map(e => `${e.className} ${e.id} ${e.scrollHeight}/${e.clientHeight}`)"):
                print(f"  경고: 한 쪽을 넘침 {bad}", file=sys.stderr)
            page.evaluate(PREPARE, SITE_URL)
            page.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True, display_header_footer=False)
            paint_background(OUT)
            print(f"저장: pdf/{OUT.name} ({OUT.stat().st_size / 1e6:.1f}MB)")
            browser.close()
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
