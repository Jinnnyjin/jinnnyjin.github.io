"""프로젝트 기술 문서 PDF 생성기.

웹 상세 페이지와 같은 데이터(assets/projects.js)에서 프로젝트별 A4 PDF를 만들어 pdf/<id>.pdf로 저장한다.
구성: 표지(프로젝트 정보, 링크, 쪽 번호가 들어간 목차) → 구현 내용 → 트러블 슈팅, 항목마다 새 쪽에서 시작.
코드는 본문에 넣지 않고 "코드 제목 / 파일·줄 범위 / GitHub에서 보기" 링크로 넣는다.

사용법 (레포 루트에서):
    python tools/build_pdf.py              # 내용이 있는 프로젝트 전부
    python tools/build_pdf.py dungeon      # 하나만

준비 (처음 한 번):
    python -m pip install playwright pypdf
    브라우저는 설치된 Microsoft Edge 또는 Chrome을 쓴다. 둘 다 없으면 `python -m playwright install chromium`

순서: 인쇄용 HTML → 1차 PDF → 1차 PDF에서 각 항목 시작 쪽 읽기 → 쪽 번호 넣은 HTML → 최종 PDF
"""
import html
import io
import json
import re
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
SITE_URL = "https://jinnnyjin.github.io/"
EMAIL = "jinnnny.jin@gmail.com"
JOB = "게임 클라이언트 프로그래머"

E = lambda s: html.escape(str(s))


def F(s):
    """본문 문구: 이스케이프 후 강조 표기 변환 (웹 assets/detail.js의 mark와 같은 규칙)
    **글자** → 굵게 + 강조색, [R1] → 요구사항 번호 칩"""
    h = E(s)
    h = re.sub(r"\[R(\d+)\]\s*", r'<span class="rq">R\1</span>', h)
    return re.sub(r"\*\*(.+?)\*\*", r'<strong class="em">\1</strong>', h)


def load_projects():
    src = (ROOT / "assets" / "projects.js").read_text(encoding="utf-8")
    return json.loads(src[src.index("{"): src.rindex("}") + 1])


def asset(src):
    """사이트 루트 기준 경로 → 로컬 파일 주소"""
    return (ROOT / src).as_uri()


def li(i):
    if isinstance(i, dict) and "table" in i:
        t = i["table"]
        head = "".join(f"<th>{E(h)}</th>" for h in t["head"])
        rows = "".join("<tr>" + "".join((f"<td>{F(c)}</td>" if k else f"<th>{F(c)}</th>") for k, c in enumerate(r)) + "</tr>" for r in t["rows"])
        return f'<li class="t"><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></li>'
    if isinstance(i, list):
        return f"<li>{F(i[0])}<ul>" + "".join(li(x) for x in i[1]) + "</ul></li>"
    return f"<li>{F(i)}</li>"


def L(a):
    return ("<ul>" + "".join(li(x) for x in a) + "</ul>") if a else ""


def figs(a, web):
    """실제 이미지만 넣는다(캡션만 있는 자리는 생략). 영상(mp4)은 웹 페이지 링크로 대신한다."""
    real = [i for i in (a or []) if isinstance(i, dict) and i.get("src")]
    if not real:
        return ""
    out = ""
    for i in real:
        if i["src"].lower().endswith(".mp4"):
            out += f'<figure><a class="ph" href="{E(web)}">영상: 웹 페이지에서 재생 ↗</a><figcaption>{E(i["cap"])}</figcaption></figure>'
        else:
            # 움직이는 이미지는 still(정지 장면)이 있으면 그것을 넣는다
            out += f'<figure><img src="{asset(i.get("still") or i["src"])}" alt=""><figcaption>{E(i["cap"])}</figcaption></figure>'
    return f'<div class="figs">{out}</div>'


def lines_text(c):
    return ", ".join(f"{a}줄" if a == b else f"{a}~{b}줄" for a, b in c.get("lines") or [])


def codes(a):
    if not a:
        return ""
    rows = ""
    for c in a:
        ref = " ".join(x for x in [c.get("file", ""), lines_text(c)] if x)
        gh = c.get("gh") or []
        if len(gh) == 1:
            links = f'<a href="{E(gh[0])}" class="gh">GitHub에서 보기 ↗</a>'
        else:
            links = "".join(f'<a href="{E(u)}" class="gh">{a}~{b}줄 ↗</a>' for u, (a, b) in zip(gh, c.get("lines") or []))
        note = f'<span class="cnote">{E(c["note"])}</span>' if c.get("note") else ""
        rows += f'<li><span class="cn">{E(c["title"])}{note}</span><span class="cr">{E(ref)}</span><span class="ghs">{links}</span></li>'
    return f'<ul class="codes">{rows}</ul>'


def field(label, body, cls=""):
    return f'<div class="f {cls}"><h4>{label}</h4>{body}</div>' if body else ""


# 기능 설명 칸 안의 요구사항 (data: req)
def req_block(a):
    return f'<div class="req"><h5>요구사항</h5>{L(a)}</div>' if a else ""


CSS = """
@page { size: A4; margin: 22mm 18mm 20mm; }
:root{--ink:#111827;--ink2:#273142;--mut:#3D4757;--line:#CBD5E1;--fill:#E1E7EF;--acc:#7CB2FF;--card:#F8FAFC;--link:#2C6FD6}
*{box-sizing:border-box}
body{margin:0;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;color:var(--ink);font-size:10pt;line-height:1.65;word-break:keep-all;overflow-wrap:break-word}
a{color:inherit}
.page-start{break-before:page}
.cover .badge{display:inline-block;background:var(--acc);font-size:8.5pt;font-weight:700;padding:3px 10px;border-radius:99px}
.cover h1{font-size:30pt;font-weight:900;letter-spacing:-.04em;margin:10px 0 6px;line-height:1.1}
.cover .sum{font-size:11pt;color:var(--ink2);margin:0 0 14px}
.hero{height:60mm;border-radius:10px;overflow:hidden;margin-bottom:14px;background:var(--fill)}
.hero img{width:100%;height:100%;object-fit:cover;display:block}
.info{width:100%;border-collapse:collapse;font-size:9.5pt;margin-bottom:10px}
.info caption{text-align:left;font-weight:700;font-size:9pt;padding-bottom:6px;border-bottom:1.5px solid var(--ink)}
.info th{width:24mm;text-align:left;color:var(--mut);font-weight:500;padding:5px 0;border-bottom:1px solid var(--line);vertical-align:top}
.info td{padding:5px 0;border-bottom:1px solid var(--line);font-weight:700}
.links{display:flex;flex-direction:column;gap:2px;font-size:8.5pt;margin:8px 0 14px}
.lk{display:flex;gap:10px} .lk b{min-width:24mm;color:var(--mut);font-weight:500}
.lk a{color:var(--link);font-weight:700;text-decoration:underline;text-underline-offset:2px;word-break:break-all}
.toc{border-top:1.5px solid var(--ink);padding-top:8px;break-inside:avoid}
.toc h3{font-size:9pt;margin:0 0 4px}
.toc ul{list-style:none;margin:0;padding:0;font-size:9pt}
.toc li.g{font-weight:700;color:var(--mut);margin-top:6px;font-size:8.5pt}
.toc a{text-decoration:none;display:flex;gap:8px;padding:1px 0}
.toc a b{color:var(--link);min-width:14px}
.toc .tl{flex:0 1 auto} .toc .dots{flex:1 1 auto;border-bottom:1px dotted #9AA6B8;margin:0 4px 5px;min-width:12px}
.toc .pn{flex:none;font-variant-numeric:tabular-nums;color:var(--mut);min-width:14px;text-align:right}
.sec-eyebrow{font-size:8.5pt;font-weight:700;color:var(--link)}
h2{font-size:15pt;font-weight:900;margin:2px 0 12px;line-height:1.35;letter-spacing:-.01em;padding-bottom:8px;border-bottom:1.5px solid var(--ink)}
.vel{display:inline-block;font-size:8.5pt;font-weight:700;border:1px solid var(--ink);border-radius:99px;padding:2px 10px;margin:-4px 0 10px;text-decoration:none}
.f{margin:0 0 12px}
.f h4,h2,.sec-eyebrow,.vel{break-after:avoid;page-break-after:avoid}
.f>ul>li:first-child{break-before:avoid}
li{break-inside:avoid}
.f h4{margin:0 0 4px;font-size:9pt;font-weight:700;color:var(--mut);background:var(--fill);display:inline-block;padding:1px 8px;border-radius:4px}
.f.lim h4{background:#F7E8C6;color:#6B4A00}
.req{margin-top:6px;padding:6px 10px 6px;border-left:3px solid var(--acc);background:var(--card);break-inside:avoid}
.req h5{margin:0 0 2px;font-size:8.5pt;font-weight:700;color:var(--link)}
.em{font-weight:700;color:#1D5BBF}
.rq{display:inline-block;margin-right:5px;padding:0 4px;border-radius:3px;font:700 7.5pt/1.5 'IBM Plex Mono',Consolas,monospace;background:var(--acc);color:var(--ink);border:1px solid var(--acc)}
.req .rq{background:transparent;color:var(--link)}
li:has(>.rq:first-child){list-style:none;margin-left:-16px}
ul{margin:0;padding-left:16px} ul ul{color:var(--ink2);font-size:9.5pt}
li{margin:2px 0} li.t{list-style:none;margin-left:-16px}
table{border-collapse:collapse;font-size:8.5pt;margin:4px 0;break-inside:avoid}
li.t table th,li.t table td{border:1px solid var(--line);padding:4px 8px;text-align:left;vertical-align:top}
li.t thead th{background:var(--fill)}
li.t tbody th{background:var(--card);white-space:nowrap}
.codes{list-style:none;padding:0;margin:0;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.codes li{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;padding:5px 10px;margin:0;border-top:1px solid var(--line);font-size:9pt;break-inside:avoid}
.codes li:first-child{border-top:0}
.cn{font-weight:700} .cnote{display:block;font-weight:400;font-size:7.5pt;color:var(--mut)}
.cr{color:var(--mut);font-family:'IBM Plex Mono',Consolas,monospace;font-size:8pt}
.ghs{margin-left:auto;display:flex;gap:8px}
.gh{white-space:nowrap;color:var(--link);font-weight:700;text-decoration:none;font-size:8.5pt}
.figs{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:6px}
.figs figure{margin:0;break-inside:avoid}
.figs img{display:block;width:100%;max-height:70mm;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:6px}
.ph{height:30mm;background:var(--fill);border:1px dashed #7B8BA3;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:8pt;color:var(--link);font-weight:700;text-decoration:none}
figcaption{font-size:7.5pt;color:var(--mut);margin-top:3px;line-height:1.4}
"""


def build_html(pid, p, pages):
    web = f"{SITE_URL}projects/{pid}.html"
    toc, body = [], ""
    for i, d in enumerate(p["designs"], 1):
        aid = f"impl{i}"
        toc.append(("구현 내용", f"{i})", d["what"], aid))
        vel = f'<a class="vel" href="{E(d["link"])}">Velog 원문 ↗</a>' if d.get("link") else ""
        body += f'''<section class="page-start" id="{aid}"><div class="sec-eyebrow">구현 내용 {i}</div><h2>{E(d["what"])}</h2>{vel}
        {field("기능 설명", L(d.get("desc")) + req_block(d.get("req")))}{field("선택 이유", L(d.get("choice")))}{field("구현 내용", L(d.get("impl")))}{field("설계 이유", L(d.get("why")))}{field("대안과 트레이드오프", L(d.get("alt")))}
        {field("결과", L(d.get("result")))}{field("한계", L(d.get("limit")), "lim")}
        {field("증빙 이미지", figs(d.get("imgs"), f"{web}#impl-{i}"))}{field("중심 코드", codes(d.get("code")))}</section>'''
    for i, t in enumerate(p["troubles"], 1):
        aid = f"ts{i}"
        toc.append(("트러블 슈팅", str(i), t["title"], aid))
        vel = f'<a class="vel" href="{E(t["link"])}">Velog 원문 ↗</a>' if t.get("link") else ""
        anchor = f"{web}#ts-{i}"
        body += f'''<section class="page-start" id="{aid}"><div class="sec-eyebrow">트러블 슈팅 {i}</div><h2>{E(t["title"])}</h2>{vel}
        {field("증상", L(t.get("s")) + figs(t.get("s_imgs"), anchor))}{field("가설 수립", L(t.get("h")))}{field("검증", L(t.get("v")))}{field("원인", L(t.get("cause")))}
        {field("해결", L(t.get("f")) + L(t.get("alt")) + figs(t.get("f_imgs"), anchor))}{field("한계", L(t.get("limit")), "lim")}{field("교훈", L(t.get("lesson")))}{field("코드", codes(t.get("code")))}</section>'''

    g, toch = "", ""
    for grp, no, label, aid in toc:
        if grp != g:
            g = grp
            toch += f'<li class="g">{grp}</li>'
        toch += f'<li><a href="#{aid}"><b>{no}</b><span class="tl">{E(label)}</span><i class="dots"></i><span class="pn">{pages.get(aid, "")}</span></a></li>'

    meta = "".join(f"<tr><th>{E(k)}</th><td>{E(v)}</td></tr>" for k, v in p["facts"] if v)
    # 표지 링크: 값이 있는 것만
    lk = [(n.split(" ")[0].replace("YouTube", "영상").replace("GitHub", "코드") + (" " + n[n.index("("):] if "(" in n else ""), u) for n, u in p["links"] if u]
    lk += [("웹 기술 문서", web), ("이메일", f"mailto:{EMAIL}")]
    links = "".join(f'<div class="lk"><b>{E(n)}</b><a href="{E(u)}">{E(u.replace("mailto:", "").replace("https://", ""))}</a></div>' for n, u in lk)
    hero_src = p.get("thumb") or (p["hero"].get("src") if isinstance(p.get("hero"), dict) else None)
    hero = f'<div class="hero"><img src="{asset(hero_src)}" alt=""></div>' if hero_src else (
        f'<div class="hero"><img src="https://i.ytimg.com/vi/{p["video"]}/maxresdefault.jpg" alt=""></div>' if p.get("video") else "")
    summary = f'<p class="sum">{E(p["oneline"])}</p>' if p.get("oneline") else ""
    return f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>{E(p["title"])} 기술 문서</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<section class="cover"><span class="badge">기술 문서</span><h1>{E(p["title"])}</h1>{summary}{hero}
<table class="info"><caption>프로젝트 정보</caption>{meta}</table>
<div class="links">{links}</div>
<div class="toc"><h3>목차</h3><ul>{toch}</ul></div></section>
{body}</body></html>'''


def render(browser, html_text, title, out_path=None):
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8", dir=tempfile.gettempdir()) as f:
        f.write(html_text)
        src = Path(f.name)
    try:
        page = browser.new_page()
        page.goto(src.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        font = "font-family:'Malgun Gothic',sans-serif;font-size:7.5pt;color:#3D4757"
        head = f'<div style="width:100%;margin:0 18mm;{font};display:flex;justify-content:space-between;border-bottom:1px solid #111827;padding-bottom:4px"><b style="color:#111827">JinnnyJin · 진희진</b><span>{E(title)} 기술 문서</span></div>'
        foot = f'<div style="width:100%;margin:0 18mm;{font};display:flex;justify-content:space-between;border-top:1px solid #CBD5E1;padding-top:4px"><span>{JOB} · {EMAIL}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>'
        data = page.pdf(format="A4", print_background=True, display_header_footer=True, header_template=head, footer_template=foot,
                        margin={"top": "22mm", "bottom": "20mm", "left": "18mm", "right": "18mm"}, path=str(out_path) if out_path else None)
        page.close()
        return data
    finally:
        src.unlink(missing_ok=True)


def start_pages(pdf_bytes):
    """1차 PDF에서 '구현 내용 N' / '트러블 슈팅 N' 머리글이 처음 나오는 쪽(표지 다음부터)"""
    out = {}
    for n, pg in enumerate(PdfReader(io.BytesIO(pdf_bytes)).pages, 1):
        if n == 1:
            continue
        t = pg.extract_text() or ""
        # 줄 전체가 머리글인 경우만 (본문 속 "→ 트러블 슈팅 3" 같은 참조는 제외)
        for m in re.finditer(r"(?m)^\s*(구현\s*내용|트러블\s*슈팅)\s*(\d+)\s*$", t):
            out.setdefault(("impl" if "구현" in m.group(1) else "ts") + m.group(2), n)
    return out


def launch(pw):
    for ch in ("msedge", "chrome", None):
        try:
            return pw.chromium.launch(channel=ch) if ch else pw.chromium.launch()
        except Exception:
            continue
    sys.exit("브라우저를 찾지 못했습니다. Edge/Chrome을 설치하거나 `python -m playwright install chromium`을 실행하세요.")


def main():
    P = load_projects()
    ids = sys.argv[1:] or [k for k, p in P.items() if p["designs"] or p["troubles"]]
    (ROOT / "pdf").mkdir(exist_ok=True)
    with sync_playwright() as pw:
        browser = launch(pw)
        for pid in ids:
            p = P[pid]
            first = render(browser, build_html(pid, p, {}), p["title"])
            pages = start_pages(first)
            expected = len(p["designs"]) + len(p["troubles"])
            if len(pages) != expected:
                print(f"  경고: {pid} 목차 쪽 번호 {len(pages)}/{expected}개만 찾음", file=sys.stderr)
            out = ROOT / "pdf" / f"{pid}.pdf"
            render(browser, build_html(pid, p, pages), p["title"], out)
            n = len(PdfReader(out).pages)
            print(f"{out.relative_to(ROOT)}  {n}쪽  {pages}")
        browser.close()


if __name__ == "__main__":
    main()
