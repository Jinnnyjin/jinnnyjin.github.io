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
  moon: '<svg class="moon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg class="sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  up: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>'
};
// 연락처 링크 로고 (Simple Icons, CC0). 키는 SITE.links의 이름과 같게 둔다
const BRAND = {
  "GitHub": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  "Velog": "M3 0C1.338 0 0 1.338 0 3v18c0 1.662 1.338 3 3 3h18c1.662 0 3-1.338 3-3V3c0-1.662-1.338-3-3-3H3Zm6.883 6.25c.63 0 1.005.3 1.125.9l1.463 8.303c.465-.615.846-1.133 1.146-1.553.465-.66.893-1.418 1.283-2.273.405-.855.608-1.62.608-2.295 0-.405-.113-.727-.338-.967-.21-.255-.608-.577-1.193-.967.6-.765 1.35-1.148 2.25-1.148.48 0 .878.143 1.193.428.33.285.494.704.494 1.26 0 .93-.39 2.093-1.17 3.488-.765 1.38-2.241 3.457-4.431 6.232l-2.227.156-1.711-9.628h-2.25V7.24c.6-.195 1.305-.406 2.115-.63.81-.24 1.358-.36 1.643-.36Z",
  "itch.io": "M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45 1.33 0 2.436-1.102 2.436-2.41 0 1.308 1.07 2.41 2.4 2.41 1.328 0 2.362-1.102 2.362-2.41 0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41 0 1.308 1.034 2.41 2.363 2.41 1.33 0 2.4-1.102 2.4-2.41 0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612-3.253-.114-5.508-.134-8.87-.133-3.362 0-7.945.053-8.87.133zm6.376 6.477a2.74 2.74 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.786 2.786 0 0 1-1.95-.795c-.182-.178-.32-.37-.446-.59-.127.222-.303.412-.486.59a2.788 2.788 0 0 1-1.95.795c-.092 0-.187-.025-.264-.052-.107 1.113-.152 2.176-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85 1.952.454 5.545.662 9.15.663 3.605 0 7.198-.21 9.15-.664 1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004c-.016-.775-.06-1.838-.168-2.95-.077.026-.172.052-.263.052a2.788 2.788 0 0 1-1.95-.795c-.184-.178-.36-.368-.486-.59-.127.22-.265.412-.447.59a2.786 2.786 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.74 2.74 0 0 1-.468-.602 2.738 2.738 0 0 1-.463.602 2.787 2.787 0 0 1-1.95.794h-.16a2.787 2.787 0 0 1-1.95-.793 2.738 2.738 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953.687-.072 1.406-.108 2.125-.107.72 0 1.438.035 2.125.107.873-.953 1.578-.95 2.372-.953.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07-2.03-.075-3.156-1.55-3.156-3.025-1.124.184-2.436.276-3.748.277-1.312 0-2.624-.093-3.748-.277 0 1.475-1.125 2.95-3.156 3.026-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z",
  "YouTube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
};
const brandIcon = n => BRAND[n] ? `<svg class="bi" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${BRAND[n]}"/></svg>` : "";
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// PDF 저장: index.html을 그대로 인쇄해 둔 pdf/portfolio.pdf를 내려받는다 (만드는 법: tools/build_site_pdf.py)
const pdfButton = (root, cls = "") => `<a class="btn acc${cls}" href="${root}pdf/portfolio.pdf" download="JinnnyJin_portfolio.pdf">PDF 저장 ↓</a>`;

// 다크 모드: 처음에는 기기 설정을 따르고, 버튼으로 기기 설정과 다르게 고르면 localStorage "mode"에 남긴다.
// 그리기 전에 적용하는 짧은 스크립트가 각 HTML <head>에 있다
const sysDark = matchMedia("(prefers-color-scheme: dark)");
const savedMode = () => { try { return localStorage.getItem("mode"); } catch (err) { return null; } };
const isDark = () => document.documentElement.dataset.theme === "dark";
function setDark(on){
  if (on) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
  document.querySelectorAll(".mode").forEach(b => b.setAttribute("aria-pressed", on));
}
const syncMode = () => { const m = savedMode(); setDark(m ? m === "dark" : sysDark.matches); };
document.addEventListener("click", e => {
  if (!e.target.closest(".mode")) return;
  const on = !isDark();
  setDark(on);
  try {
    if (on === sysDark.matches) localStorage.removeItem("mode"); // 기기 설정과 같아지면 다시 기기 설정을 따른다
    else localStorage.setItem("mode", on ? "dark" : "light");
  } catch (err) {}
});
sysDark.addEventListener("change", syncMode);
addEventListener("storage", e => { if (e.key === "mode") syncMode(); }); // 다른 탭과 맞춘다

// 상단 메뉴: Projects와 About 둘만 두고, 나머지 섹션은 About에 커서를 올리면 뜨는 세부 메뉴에 넣는다.
// index.html(root "")에서는 스크롤 위치에 따라 현재 섹션을 표시하고, 다른 페이지는 current로 고정 표시한다
const MENU = [
  ["projects", "Projects"],
  ["about", "About", [["about", "About Me"], ["cover-letter", "Cover Letter"], ["background", "Background"]]]
];
function siteHeader(root, current){
  const to = id => root ? `${root}index.html#${id}` : `#${id}`;
  const link = ([id, label], attr = "") => `<a href="${to(id)}"${attr}${current === id ? ' aria-current="true"' : ""}>${label}</a>`;
  const item = ([id, label, subs]) => subs
    ? `<div class="mi">${link([id, label], ' class="mh"')}<div class="sub"><div class="subin">${subs.map(s => link(s)).join("")}</div></div></div>`
    : link([id, label]);
  return `<header class="site-h"><div class="wrap nav">
    <a class="logo" href="${to("top")}">JinnnyJin</a>
    <nav class="menu" id="site-menu" aria-label="주요 메뉴">${MENU.map(item).join("")}</nav>
    <div class="hright">${pdfButton(root, " sm")}<button type="button" class="mode" aria-label="다크 모드" title="다크 모드" aria-pressed="${isDark()}">${ICON.moon}${ICON.sun}</button><button type="button" class="burger" aria-label="메뉴" aria-expanded="false" aria-controls="site-menu">${ICON.menu}</button></div>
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
document.addEventListener("keydown", e => { if (e.key === "Escape") { toggleMenu(false); showSub(false); } });

// About 세부 메뉴 (넓은 화면): 커서를 올리거나 Tab으로 들어가면 열리고, 벗어나거나 항목을 고르거나 Esc면 닫힌다.
// 좁은 화면에서는 햄버거 메뉴 안에 늘 펼쳐져 있다 (style.css)
function showSub(open){ const m = document.querySelector(".mi"); if (m) m.classList.toggle("show", open); }
const inSub = e => e.target instanceof Element && e.target.closest(".mi");
document.addEventListener("pointerover", e => { if (e.pointerType === "mouse") showSub(!!inSub(e)); });
document.documentElement.addEventListener("pointerleave", () => showSub(false));
document.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) showSub(!!inSub(e)); });
// 커서가 없는 넓은 터치 화면: About을 처음 누르면 세부 메뉴만 연다
document.addEventListener("click", e => {
  const head = e.target.closest(".mh"), m = document.querySelector(".mi");
  if (head && !m.classList.contains("show") && matchMedia("(hover: none) and (min-width: 961px)").matches) { e.preventDefault(); e.stopImmediatePropagation(); showSub(true); }
  else showSub(false);
}, true);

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
