"""사이트 PDF 생성기 → pdf/home.pdf, pdf/portfolio.pdf, pdf/resume.pdf

각 페이지(index.html, portfolio.html, resume.html)를 로컬 서버로 띄우고 Chrome/Edge(헤드리스)로 인쇄한다.
레이아웃은 assets/style.css의 @media print 규칙을 쓴다 (A4, 머리글·바닥글 없음, 배경색 포함).
상단 바의 「PDF 저장」은 이 세 파일 중 고른 것을 브라우저에서 순서대로 이어 붙여 내려받는다 (assets/site.js의 mountPdfSave).
페이지 문구나 인쇄 CSS를 바꾸면 다시 만들어 함께 커밋한다.

사용법 (레포 루트에서):
    python tools/build_site_pdf.py              # 세 개 모두
    python tools/build_site_pdf.py resume       # 하나만 (home / portfolio / resume)

준비는 tools/build_pdf.py와 같다 (python -m pip install playwright, 설치된 Chrome 또는 Edge 사용).

브라우저 명령줄 인쇄(chrome --headless --print-to-pdf) 대신 이 스크립트를 쓰는 이유:
- 지연 로딩 이미지(loading="lazy")를 인쇄 전에 모두 불러오고, 인쇄 크기의 2배로 줄여 PDF 용량을 줄인다
- 사이트 안 링크(기술 문서, 설계서 등)를 배포 주소(https://jinnnyjin.github.io/...)로 바꿔 인쇄한다.
  그대로 인쇄하면 PDF 링크가 http://localhost:.../ 로 남는다. GitHub 등 외부 링크는 그대로 둔다
"""
import functools
import http.server
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://jinnnyjin.github.io/"
PAGES = {"home": "index.html", "portfolio": "portfolio.html", "resume": "resume.html"}

PREPARE = """async (site) => {
  const imgs = [...document.images];
  imgs.forEach(i => { i.loading = "eager"; });
  await Promise.all(imgs.map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; })));
  await document.fonts.ready;
  // 이미지: 인쇄될 크기의 2배(약 190dpi)로 줄여 JPEG로 (원본 그대로면 PDF가 수 MB씩 커진다)
  for (const i of imgs) {
    const r = i.getBoundingClientRect();
    if (!r.width || !i.naturalWidth) continue;
    const w = Math.min(i.naturalWidth, Math.ceil(r.width * 2));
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
    names = sys.argv[1:] or list(PAGES)
    for n in names:
        if n not in PAGES:
            sys.exit(f"알 수 없는 이름: {n} (home / portfolio / resume)")
    handler = functools.partial(Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}/"
    (ROOT / "pdf").mkdir(exist_ok=True)
    try:
        with sync_playwright() as pw:
            browser = launch(pw)
            for n in names:
                out = ROOT / "pdf" / f"{n}.pdf"
                page = browser.new_page(viewport={"width": 1280, "height": 900})
                page.goto(base + PAGES[n], wait_until="networkidle")
                page.emulate_media(media="print")
                page.evaluate(PREPARE, SITE_URL)
                page.pdf(path=str(out), prefer_css_page_size=True, print_background=True, display_header_footer=False)
                page.close()
                print(f"저장: pdf/{n}.pdf ({out.stat().st_size / 1e6:.1f}MB)")
            browser.close()
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
