// 모든 페이지가 같이 쓰는 상단 메뉴, 아이콘, 프로젝트 목록 순서와 도우미.
// root: 사이트 루트까지의 상대 경로 ("" 또는 "../")
const SITE = {
  email: "jinnnny.jin@gmail.com",
  phone: "010-6761-0388", // 홈 연락처와 이력서에만 표시
  job: "게임 클라이언트 개발자",
  links: [
    ["GitHub", "https://github.com/Jinnnyjin", "code"],
    ["itch.io", "https://itch.io/profile/jinnnyjin", "game"],
    ["YouTube", "https://youtube.com/@JinnnyJin-v9q", "play"],
    ["velog", "https://velog.io/@jinnnyjin/posts", "doc"]
  ],
  // 포트폴리오 목록·다음 프로젝트 순서 (최근 순)
  order: ["nomorepotion", "infectstella", "dungeon", "monster"]
};
const ICON = {
  code: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13.5 5-3 14"/></svg>',
  game: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 11v3"/><path d="M6 12.5h3"/><path d="M15.5 12h.01"/><path d="M17.5 14h.01"/></svg>',
  play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.5 5 2.5-5 2.5z"/></svg>',
  doc: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M8.5 11h7"/><path d="M8.5 15h5"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  up: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',
  prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
  next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  pause: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  resume: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>'
};
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// PDF 저장: 미리 만든 페이지별 PDF(pdf/<이름>.pdf, 만드는 법: tools/build_site_pdf.py) 중 고른 것을 이 순서로 내려받는다.
// 하나만 고르면 그 파일을 그대로, 여러 개면 브라우저에서 PDF 페이지를 이어 붙인다 (글자 · 링크가 그대로 남는다. pdf-lib 사용)
const PDF_PARTS = [["home", "홈"], ["portfolio", "포트폴리오"], ["resume", "이력서 · 자기소개서"]];
const PDF_ONE_NAME = { home: "진희진_홈.pdf", portfolio: "진희진_포트폴리오.pdf", resume: "이력서_자기소개서.pdf" };
const PDF_LIB = { src: "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js", sri: "sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI" };
function pdfName(keys){
  if (keys.length === 1) return PDF_ONE_NAME[keys[0]];
  if (keys.length === PDF_PARTS.length) return "진희진_포트폴리오_전체.pdf";
  return "진희진_" + keys.map(k => PDF_PARTS.find(([n]) => n === k)[1].replace(/ · /g, "_")).join("_") + ".pdf";
}
function saveAs(href, name){
  const a = document.createElement("a"); a.href = href; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}
let pdfLibLoading = null;
function loadPdfLib(){
  if (window.PDFLib) return Promise.resolve(window.PDFLib);
  return pdfLibLoading ||= new Promise((ok, fail) => {
    const sc = document.createElement("script");
    sc.src = PDF_LIB.src; sc.integrity = PDF_LIB.sri; sc.crossOrigin = "anonymous";
    sc.onload = () => ok(window.PDFLib); sc.onerror = () => { pdfLibLoading = null; fail(new Error("pdf-lib")); };
    document.head.appendChild(sc);
  });
}
async function mergePdfs(urls){
  const { PDFDocument } = await loadPdfLib();
  const out = await PDFDocument.create();
  for (const u of urls) {
    const res = await fetch(u); if (!res.ok) throw new Error(u);
    const src = await PDFDocument.load(await res.arrayBuffer());
    (await out.copyPages(src, src.getPageIndices())).forEach(pg => out.addPage(pg));
  }
  out.setTitle("진희진 포트폴리오");
  return new Blob([await out.save()], { type: "application/pdf" });
}
document.addEventListener("click", async e => {
  const btn = document.getElementById("pdf-save"), pop = document.getElementById("pdf-pop");
  if (!btn || !pop) return;
  const open = v => { pop.hidden = !v; btn.setAttribute("aria-expanded", v); };
  if (e.target.closest("#pdf-save")) { open(pop.hidden); if (!pop.hidden) pop.querySelector("input").focus(); return; }
  if (!e.target.closest("#pdf-pop")) { open(false); return; }
  const go = e.target.closest(".go"); if (!go) return;
  const st = pop.querySelector(".st"), root = btn.dataset.root || "";
  const keys = [...pop.querySelectorAll("input:checked")].map(i => i.value);
  if (!keys.length) return;
  const urls = keys.map(k => `${root}pdf/${k}.pdf`);
  if (keys.length === 1) { saveAs(urls[0], pdfName(keys)); open(false); return; }
  go.disabled = true; st.textContent = "PDF를 합치는 중입니다…";
  try {
    const url = URL.createObjectURL(await mergePdfs(urls));
    saveAs(url, pdfName(keys)); setTimeout(() => URL.revokeObjectURL(url), 10000);
    st.textContent = ""; open(false);
  } catch (err) {
    st.textContent = "합치지 못했습니다. 페이지를 하나씩 골라 저장해 주세요.";
  } finally { go.disabled = false; }
});
// 고른 페이지가 없으면 저장 버튼을 끈다 · Esc로 닫기
document.addEventListener("change", e => {
  const pop = e.target.closest("#pdf-pop"); if (!pop) return;
  pop.querySelector(".go").disabled = !pop.querySelector("input:checked");
});
document.addEventListener("keydown", e => {
  const pop = document.getElementById("pdf-pop");
  if (e.key === "Escape" && pop && !pop.hidden) { pop.hidden = true; const b = document.getElementById("pdf-save"); b.setAttribute("aria-expanded", "false"); b.focus(); }
});

// 상단 메뉴
function siteHeader(root, current){
  const item = (href, label, key) => `<a href="${root}${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<header class="site-h"><div class="wrap nav">
    <button type="button" class="pdfsave" id="pdf-save" data-root="${root}" aria-haspopup="dialog" aria-expanded="false" aria-controls="pdf-pop">${ICON.down}<span>PDF 저장</span></button>
    <div class="pdfpop" id="pdf-pop" role="dialog" aria-label="PDF로 저장할 페이지 고르기" hidden>
      <p class="t">저장할 페이지</p>
      ${PDF_PARTS.map(([k, label]) => `<label><input type="checkbox" value="${k}" checked> ${label}</label>`).join("")}
      <button type="button" class="btn acc go">${ICON.down}PDF 저장</button>
      <p class="st" role="status" aria-live="polite"></p>
    </div>
    <nav class="menu" aria-label="주요 메뉴">${item("index.html","홈","home")}${item("portfolio.html","포트폴리오","portfolio")}${item("resume.html","이력서·자기소개서","resume")}<a class="cta" href="${root}index.html#contact">연락처</a></nav>
  </div></header>`;
}

// 프로젝트 데이터에서 목록용 값 꺼내기
const fact = (p, k) => { const f = p.facts.find(([n]) => n === k); return f ? f[1] : null; };
const teamSize = p => { const m = /\((\d+)인\)/.exec(fact(p, "유형") || ""); return m ? m[1] + "인" : null; };
// 팀 내 직책 (역할 칸 맨 앞의 "팀장"/"부팀장") → 인원 옆 괄호 표기용. 예: "3인 (팀장)"
const leadOf = p => { const m = /^(부?팀장)/.exec(fact(p, "역할") || ""); return m ? m[1] : ""; };
const teamWithLead = p => teamSize(p) + (leadOf(p) ? ` (${leadOf(p)})` : "");
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
// 썸네일: 카드 이미지 > 대표 이미지 > YouTube 썸네일
const thumbOf = (p, root) => p.thumb ? root + p.thumb : (p.hero && p.hero.src) ? root + p.hero.src : p.video ? ytThumb(p.video) : null;

// 맨 위로 버튼
function mountToTop(){
  const b = document.createElement("button");
  b.type = "button"; b.className = "to-top"; b.setAttribute("aria-label","맨 위로"); b.title = "맨 위로"; b.innerHTML = ICON.up;
  b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  document.body.appendChild(b);
  const onScroll = () => b.classList.toggle("show", window.scrollY > 600);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
}

// 고정 상단바 높이를 --hh로 내보낸다 (목차 sticky 위치, #링크 이동 여백에 쓰임). 줄바꿈·글꼴 로딩으로 높이가 바뀌면 따라 갱신
function watchHeaderHeight(){
  const h = document.querySelector(".site-h");
  if (!h) return;
  const set = () => document.documentElement.style.setProperty("--hh", h.offsetHeight + "px");
  set();
  if (window.ResizeObserver) new ResizeObserver(set).observe(h);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchHeaderHeight); else watchHeaderHeight();

// 상세 페이지 증빙 이미지(.figs a), 자기소개서 근거 카드 이미지 등: 누르면 같은 화면 위 팝업(<dialog>)으로 크게 보여 준다.
// 링크 href(원본 파일)는 그대로 두어, 스크립트가 안 돌거나 Ctrl·가운데 클릭이면 예전처럼 원본이 새 탭에서 열린다
function mountLightbox(root, sel = ".figs a"){
  if (!window.HTMLDialogElement) return; // <dialog>를 못 쓰는 브라우저는 예전처럼 새 탭
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.setAttribute("aria-label", "이미지 크게 보기");
  dlg.innerHTML = `<button type="button" class="lb-x" aria-label="닫기"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <figure class="lb-fig"><img alt=""><figcaption></figcaption></figure>`;
  document.body.appendChild(dlg);
  const img = dlg.querySelector("img"), cap = dlg.querySelector("figcaption"), x = dlg.querySelector(".lb-x");
  let opener = null;
  root.addEventListener("click", e => {
    const a = e.target.closest(sel);
    if (!a || !a.querySelector("img")) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // 새 탭 열기는 그대로
    e.preventDefault();
    const src = a.querySelector("img");
    opener = a;
    img.src = a.href; img.alt = src.alt;
    cap.textContent = src.alt; cap.hidden = !src.alt;
    // 뒤 페이지 스크롤 잠금 (스크롤바가 사라지며 본문이 옆으로 밀리지 않게 그 폭만큼 여백)
    const sw = innerWidth - document.documentElement.clientWidth;
    document.documentElement.classList.add("lb-open");
    if (sw) document.documentElement.style.paddingRight = sw + "px";
    dlg.showModal();
    x.focus();
  });
  x.addEventListener("click", () => dlg.close());
  // 이미지 밖 어두운 배경을 누르면 닫기 (이미지·캡션·X 버튼은 제외)
  dlg.addEventListener("click", e => { if (e.target === dlg || e.target.classList.contains("lb-fig")) dlg.close(); });
  // Esc는 <dialog>가 기본으로 닫는다. 닫힐 때 잠금 해제 후 눌렀던 이미지로 포커스를 돌려준다
  dlg.addEventListener("close", () => {
    document.documentElement.classList.remove("lb-open");
    document.documentElement.style.paddingRight = "";
    img.removeAttribute("src");
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });
}

// ---------- 근거 연결: 자기소개서 → 근거 위치 → 돌아가기 ----------
// 자기소개서의 "근거 보기 →" 링크는 <대상 페이지>?from=<자소서 블록 id>#<대상 앵커> 형식.
// 배포 주소: 인쇄(PDF 저장)할 때 근거 링크를 이 주소 기준 절대 주소로 바꿔, PDF에서 눌러도 열리게 한다
const SITE_URL = "https://jinnnyjin.github.io/";
const EV_FROM_RE = /^cl-[a-z0-9-]+$/; // 자소서 블록 id만 받는다 (주소에 다른 값이 들어와도 무시)
// 하이라이트: 왼쪽 강조색 세로줄 + 연한 배경. 배경(ev-flash)은 한 번 천천히 빠지고(style.css의 ev-flash와 같은 길이),
// 세로줄(ev-hl)은 keepMs 동안 남긴다 (0이면 계속)
const EV_FLASH_MS = 4500;
function flashEvidence(el, keepMs = 0){
  el.classList.add("ev-hl", "ev-flash");
  setTimeout(() => el.classList.remove("ev-flash"), EV_FLASH_MS);
  if (keepMs) setTimeout(() => el.classList.remove("ev-hl"), keepMs);
}
// 근거 페이지(상세 페이지, 공모전 페이지)에서 호출. root: 사이트 루트까지의 상대 경로
// ?from= 값이 없으면(그냥 들어온 경우) 아무것도 하지 않는다
function mountEvidence(root = ""){
  const from = new URLSearchParams(location.search).get("from");
  if (!from || !EV_FROM_RE.test(from)) return;
  const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (target) flashEvidence(target);
  const a = document.createElement("a");
  a.className = "btn solid ev-back";
  a.href = `${root}resume.html#${from}`;
  a.textContent = "← 자기소개서로 돌아가기";
  // 돌아간 자기소개서 쪽에서 그 블록을 잠깐 하이라이트하도록 표시만 남긴다 (주소는 그대로)
  a.addEventListener("click", () => { try { sessionStorage.setItem("evBack", from); } catch (e) {} });
  document.body.appendChild(a);
  // 버튼이 떠 있는 동안 본문 맨 아래에 버튼 높이만큼 여백 (390px에서 마지막 문단을 가리지 않게)
  document.documentElement.style.setProperty("--evb", a.offsetHeight + "px");
  document.body.classList.add("ev-has-back");
}
// 자기소개서(resume.html)에서 호출: 돌아가기 버튼으로 돌아왔으면 그 블록을 잠깐 하이라이트,
// 인쇄할 때는 근거 링크(?from=)를 배포 주소 기준 절대 주소로 바꿨다가 인쇄가 끝나면 되돌린다
function mountEvidenceLinks(){
  let back = null;
  try { back = sessionStorage.getItem("evBack"); sessionStorage.removeItem("evBack"); } catch (e) {}
  if (back && EV_FROM_RE.test(back) && location.hash === "#" + back) {
    const el = document.getElementById(back);
    if (el) flashEvidence(el, EV_FLASH_MS + 1000); // 배경이 빠진 뒤 1초 더 세로줄을 두고 지운다
  }
  const links = () => [...document.querySelectorAll('a[href*="?from="]')];
  addEventListener("beforeprint", () => links().forEach(a => {
    a.dataset.rel = a.getAttribute("href");
    a.href = new URL(a.dataset.rel, SITE_URL).href;
  }));
  addEventListener("afterprint", () => links().forEach(a => {
    if (a.dataset.rel) { a.setAttribute("href", a.dataset.rel); delete a.dataset.rel; }
  }));
}
