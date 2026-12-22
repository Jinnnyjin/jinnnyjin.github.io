"""PDF 배경: 웹과 같은 크림색 + 옅은 격자를 종이 끝까지 깐다 (build_site_pdf.py, build_pdf.py가 같이 쓴다)"""
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject

# 웹 배경(assets/style.css의 --bg, --grid, 32px 간격)과 같은 값. 격자선은 크림 위에 겹친 색으로 미리 계산한다
BG = (0xF7, 0xF5, 0xEE)
GRID = tuple(c + (22 - c) * 0.055 for c in BG)
STEP = 24  # 32px = 24pt


def paint_background(path):
    """모든 쪽의 내용 뒤에 배경을 깐다. 글자 · 링크 · 책갈피는 그대로 둔다"""
    writer = PdfWriter(clone_from=PdfReader(str(path)))
    rgb = lambda c: " ".join(f"{v / 255:.4f}" for v in c)
    for page in writer.pages:
        w, h = float(page.mediabox.width), float(page.mediabox.height)
        ops = [f"q {rgb(BG)} rg 0 0 {w:.2f} {h:.2f} re f {rgb(GRID)} RG 0.75 w"]
        x, y = (w % STEP) / 2, (h % STEP) / 2
        while x < w:
            ops.append(f"{x:.2f} 0 m {x:.2f} {h:.2f} l")
            x += STEP
        while y < h:
            ops.append(f"0 {y:.2f} m {w:.2f} {y:.2f} l")
            y += STEP
        ops.append("S Q\n")
        body = DecodedStreamObject()
        body.set_data("\n".join(ops).encode() + b"q\n" + page.get_contents().get_data() + b"\nQ")
        page.replace_contents(body)
        page.compress_content_streams()
    writer.write(str(path))
