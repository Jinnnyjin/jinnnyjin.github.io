"""사이트 PDF 생성기 → pdf/portfolio.pdf

index.html 한 페이지를 로컬 서버로 띄우고 설치된 Chrome/Edge(헤드리스)로 그대로 인쇄한다.
레이아웃은 assets/style.css 맨 아래 @media print 규칙을 쓴다 (A4, 여백 14mm, 머리글·바닥글 없음, 색 유지).
사이트의 「PDF 저장 ↓」 버튼(assets/site.js의 pdfButton)은 이 파일을 JinnnyJin_portfolio.pdf로 내려받는다.
index.html 문구, assets/projects.js, 인쇄 CSS를 바꾸면 다시 만들어 함께 커밋한다.

사용법 (레포 루트에서):
    python tools/build_site_pdf.py

준비는 tools/build_pdf.py와 같다 (python -m pip install playwright, 설치된 Chrome 또는 Edge 사용).

브라우저 명령줄로도 만들 수 있다 (python -m http.server 8123을 켜 둔 상태):
    chrome --headless --no-pdf-header-footer --print-to-pdf=pdf/portfolio.pdf http://localhost:8123/index.html
이 스크립트를 쓰는 이유:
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
            # 인쇄 폭(A4 210mm - 여백 28mm = 약 688px)에 맞춰야 이미지 크기 계산이 맞는다
            page = browser.new_page(viewport={"width": 688, "height": 1017})
            page.goto(base + PAGE, wait_until="networkidle")
            page.emulate_media(media="print")
            page.evaluate(PREPARE, SITE_URL)
            page.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True, display_header_footer=False)
            print(f"저장: pdf/{OUT.name} ({OUT.stat().st_size / 1e6:.1f}MB)")
            browser.close()
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
