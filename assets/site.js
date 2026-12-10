// 모든 페이지가 같이 쓰는 상단 메뉴, 아이콘, 프로젝트 목록 순서와 도우미.
// root: 사이트 루트까지의 상대 경로 ("" 또는 "../")
const SITE = {
  email: "jinnnny.jin@gmail.com",
  phone: "010-6761-0388", // 홈 연락처와 이력서에만 표시
  job: "게임 클라이언트 프로그래머",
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
  home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>',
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

// 상단 메뉴
function siteHeader(root, current){
  const item = (href, label, key) => `<a href="${root}${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<header class="site-h"><div class="wrap nav">
    <a class="logo" href="${root}index.html" title="홈으로"${current === "home" ? ' aria-current="page"' : ""}><i>${ICON.home}</i><b>JinnnyJin <span>포트폴리오</span></b></a>
    <nav class="menu" aria-label="주요 메뉴">${item("portfolio.html","포트폴리오","portfolio")}${item("resume.html","이력서","resume")}${item("coverletter.html","자기소개서","coverletter")}<a class="cta" href="${root}index.html#contact">연락처</a></nav>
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
