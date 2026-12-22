// 모든 페이지가 같이 쓰는 상단 메뉴, 아이콘, 프로젝트 목록 순서와 도우미.
// root: 사이트 루트까지의 상대 경로 ("" 또는 "../")
const SITE = {
  email: "jinnnny.jin@gmail.com",
  links: [
    ["GitHub", "https://github.com/Jinnnyjin"],
    ["Velog", "https://velog.io/@jinnnyjin/posts"],
    ["itch.io", "https://itch.io/profile/jinnnyjin"],
    ["YouTube", "https://youtube.com/@JinnnyJin-v9q"]
  ],
  // 포트폴리오 목록·다음 프로젝트 순서 (최근 순)
  order: ["nomorepotion", "infectstella", "dungeon", "monster"]
};
const ICON = {
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  up: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>'
};
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// PDF 저장: index.html을 그대로 인쇄해 둔 pdf/portfolio.pdf를 내려받는다 (만드는 법: tools/build_site_pdf.py)
const pdfButton = (root, cls = "") => `<a class="btn acc${cls}" href="${root}pdf/portfolio.pdf" download="JinnnyJin_portfolio.pdf">PDF 저장 ↓</a>`;

// 상단 메뉴. index.html(root "")에서는 스크롤 위치에 따라 현재 섹션을 표시하고, 다른 페이지는 current로 고정 표시한다
const MENU = [["about", "About"], ["projects", "Projects"], ["skills", "Skills"], ["cover-letter", "Cover Letter"], ["background", "Background"], ["contact", "Contact"]];
function siteHeader(root, current){
  const to = id => root ? `${root}index.html#${id}` : `#${id}`;
  return `<header class="site-h"><div class="wrap nav">
    <a class="logo" href="${to("top")}">JinnnyJin</a>
    <nav class="menu" id="site-menu" aria-label="주요 메뉴">${MENU.map(([id, label]) => `<a href="${to(id)}"${current === id ? ' aria-current="true"' : ""}>${label}</a>`).join("")}</nav>
    <div class="hright">${pdfButton(root, " sm")}<button type="button" class="burger" aria-label="메뉴" aria-expanded="false" aria-controls="site-menu">${ICON.menu}</button></div>
  </div></header>`;
}
// 좁은 화면의 햄버거 메뉴: 메뉴를 고르거나 바깥을 누르거나 Esc면 닫는다
function toggleMenu(open){
  const h = document.querySelector(".site-h"); if (!h) return;
  h.classList.toggle("open", open);
  h.querySelector(".burger").setAttribute("aria-expanded", h.classList.contains("open"));
}
document.addEventListener("click", e => {
  if (e.target.closest(".burger")) toggleMenu();
  else if (e.target.closest(".menu a") || !e.target.closest(".site-h")) toggleMenu(false);
});
document.addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });

// 프로젝트 데이터에서 목록용 값 꺼내기
const fact = (p, k) => { const f = p.facts.find(([n]) => n === k); return f ? f[1] : null; };
const teamSize = p => { const m = /\((\d+)인\)/.exec(fact(p, "유형") || ""); return m ? m[1] + "인" : null; };
// 팀 내 직책 (역할 칸 맨 앞의 "팀장"/"부팀장") → 인원 옆 괄호 표기용. 예: "3인 (팀장)"
const leadOf = p => { const m = /^(부?팀장)/.exec(fact(p, "역할") || ""); return m ? m[1] : ""; };
const teamWithLead = p => teamSize(p) + (leadOf(p) ? ` (${leadOf(p)})` : "");
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
// 썸네일: 카드 이미지 > 대표 이미지 > YouTube 썸네일
const thumbOf = (p, root) => p.thumb ? root + p.thumb : (p.hero && p.hero.src) ? root + p.hero.src : p.video ? ytThumb(p.video) : null;

const scrollToTop = () => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
// 맨 위로 버튼. 바닥글(.foot, 자체 맨 위로 버튼이 있음)이 보이면 겹치지 않게 숨긴다
function mountToTop(){
  const b = document.createElement("button");
  b.type = "button"; b.className = "to-top"; b.setAttribute("aria-label","맨 위로"); b.title = "맨 위로"; b.innerHTML = ICON.up;
  b.addEventListener("click", scrollToTop);
  document.body.appendChild(b);
  const foot = document.querySelector(".foot");
  const onScroll = () => b.classList.toggle("show", window.scrollY > 600 && !(foot && foot.getBoundingClientRect().top < innerHeight));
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
// 배포 주소: 인쇄할 때 사이트 안 링크를 이 주소 기준 절대 주소로 바꿔, PDF에서 눌러도 열리게 한다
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
  a.className = "btn ev-back";
  a.href = `${root}index.html#${from}`;
  a.textContent = "← 자기소개서로 돌아가기";
  // 돌아간 자기소개서 쪽에서 그 블록을 잠깐 하이라이트하도록 표시만 남긴다 (주소는 그대로)
  a.addEventListener("click", () => { try { sessionStorage.setItem("evBack", from); } catch (e) {} });
  document.body.appendChild(a);
  // 버튼이 떠 있는 동안 본문 맨 아래에 버튼 높이만큼 여백 (390px에서 마지막 문단을 가리지 않게)
  document.documentElement.style.setProperty("--evb", a.offsetHeight + "px");
  document.body.classList.add("ev-has-back");
}
// index.html에서 호출: 돌아가기 버튼으로 돌아왔으면 그 블록을 잠깐 하이라이트,
// 인쇄할 때는 사이트 안 링크를 배포 주소 기준 절대 주소로 바꿨다가 인쇄가 끝나면 되돌린다
function mountEvidenceLinks(){
  let back = null;
  try { back = sessionStorage.getItem("evBack"); sessionStorage.removeItem("evBack"); } catch (e) {}
  if (back && EV_FROM_RE.test(back) && location.hash === "#" + back) {
    const el = document.getElementById(back);
    if (el) flashEvidence(el, EV_FLASH_MS + 1000); // 배경이 빠진 뒤 1초 더 세로줄을 두고 지운다
  }
  const links = () => [...document.querySelectorAll("a[href]")].filter(a => !/^([a-z]+:|#)/i.test(a.getAttribute("href")));
  addEventListener("beforeprint", () => links().forEach(a => {
    a.dataset.rel = a.getAttribute("href");
    a.href = new URL(a.dataset.rel, SITE_URL).href;
  }));
  addEventListener("afterprint", () => links().forEach(a => {
    if (a.dataset.rel) { a.setAttribute("href", a.dataset.rel); delete a.dataset.rel; }
  }));
}
