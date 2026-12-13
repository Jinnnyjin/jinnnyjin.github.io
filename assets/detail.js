// 프로젝트 상세 페이지 렌더러. projects/<id>.html이 renderDetail("<id>")를 호출한다.
// 구조는 Notion 기술 문서 순서: 프로젝트 개요 → 플레이 영상 → 목차 → 구현 내용 → 트러블 슈팅 (회고 없음)
// 이미지 src는 사이트 루트 기준(예: "img/dungeon/x.webp")으로 적고, 상세 페이지(projects/)에서는 ROOT를 붙인다.
const ROOT = "../";
// 본문 속 코드 식별자(PascalCase, camelCase, 점·괄호 붙은 이름)를 인라인 코드로 표시
const ID_RE = /\b(?:[A-Za-z]+_[A-Za-z]+|[A-Z][A-Za-z0-9]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*(?:\(\))?|[a-z]+[A-Z][A-Za-z0-9]*(?:\(\))?|[A-Za-z]+\.[A-Za-z][A-Za-z0-9.]*\(\)|static readonly|const string)(?![A-Za-z0-9_])/g;
const KEEP = new Set(["Unity","PC","RPC","PhysX","Actor","Ctrl","Box","Convex","Master","Client","HUD","UI","GIF","PNG","API","NULL","URP","SO","RTT","Tier1","Tier2","Tier3","Kinematic","ON","OFF","Placed","Grabbed","Thrown","Dropped","Init","Shoot","Drop","Stop","Sprite","Undo","MMF","Feel","Directional","Light","Multiplayer","Play","Mode","Photon","PUN2","Scene","Fisher","Yates","Item","Variant","BFS","DFS","GC","Alloc","Profiler","Start","Boss","Normal","Rough","Wall","Seed","ESC","Action","Map","Input","System","Velog","GitHub","YouTube","Windows","Git","Firebase","Auth","Realtime","Database","Visual","Studio","Notion","MinHeap","Dijkstra","Physics","Physics2D","Rigidbody","Rigidbody2D",
  // 코드 이름이 아닌 일반 단어·제품명
  "Standard","Room","Grid","Layout","Group","Player","Tools","Model","Icons","Read","Write","View","Crash","Properties","JSON","Newtonsoft","Base64","Operation","DOTween","UniTask"]);
// 강조 표기 (projects.js 문구 안에서 사용)
//   **글자**  → 굵게 + 강조색 (핵심 조건·결정·수치에만, 블록당 1~2개)
//   [R1]     → 요구사항 번호 칩. 요구사항과 결과에 같은 번호를 달아 1:1로 잇는다
const mark = h => h
  .replace(/\[R(\d+)\]\s*/g, '<span class="rq">R$1</span>')
  .replace(/\*\*(.+?)\*\*/g, '<strong class="em">$1</strong>');
const fmt = s => mark(esc(s).replace(ID_RE, m => (KEEP.has(m) || (m.length < 4 && !/[.()]/.test(m))) ? m : `<code class="i">${m}</code>`));
const tbl = t => `<div class="tw"><table><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c,i) => i ? `<td>${fmt(c)}</td>` : `<th>${fmt(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
// 목록: 문자열 / [문자열, [하위 항목]] / {table:{head, rows}}
const li = i => (i && i.table) ? `<li class="t">${tbl(i.table)}</li>` : Array.isArray(i) ? `<li>${fmt(i[0])}<ul class="b">${i[1].map(li).join("")}</ul></li>` : `<li>${fmt(i)}</li>`;
const L = a => (a && a.length) ? `<ul class="b">${a.map(li).join("")}</ul>` : "";
// 이미지: {src, cap}만 그린다. 문자열(캡션만 있는 빈 자리)은 표시하지 않는다. .mp4면 자동재생·반복·음소거 영상
// w·h(원본 크기)로 자리를 미리 잡아 목차 이동 위치가 밀리지 않게 한다
const dims = i => i.w && i.h ? ` width="${i.w}" height="${i.h}" style="aspect-ratio:${i.w}/${i.h}"` : "";
const media = i => /\.mp4$/i.test(i.src)
  ? `<video src="${ROOT}${i.src}"${dims(i)} autoplay loop muted playsinline preload="metadata" aria-label="${esc(i.cap)}"></video>`
  : `<a href="${ROOT}${i.src}" target="_blank" rel="noopener"><img src="${ROOT}${i.src}"${dims(i)} alt="${esc(i.cap)}" loading="lazy"></a>`;
const figs = arr => {
  const real = (arr || []).filter(i => i && typeof i === "object" && i.src);
  return real.length ? `<div class="figs">${real.map(i => `<figure>${media(i)}<figcaption>${esc(i.cap)}</figcaption></figure>`).join("")}</div>` : "";
};
// 코드 위치 표기: "Item.cs 73~95줄, 196~212줄"
const linesText = c => (c.lines && c.lines.length) ? " " + c.lines.map(([a,b]) => a === b ? `${a}줄` : `${a}~${b}줄`).join(", ") : "";
const codeRef = c => c.file ? c.file + linesText(c) : "";
// 코드: 접어 두고, 옆에 GitHub 링크(현재 커밋 기준 고정 주소)
const codes = arr => (arr && arr.length) ? `<div class="codes">${arr.map(c => {
  const gh = c.gh || [];
  const label = (k) => gh.length === 1 ? "GitHub ↗" : (c.lines && c.lines[k]) ? `${c.lines[k][0]}${c.lines[k][1] !== c.lines[k][0] ? "~" + c.lines[k][1] : ""}줄 ↗` : "GitHub ↗";
  const ghHtml = gh.length ? `<div class="gh">${gh.map((u,k) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${esc(c.title)} GitHub에서 보기${gh.length > 1 ? " " + label(k) : ""}">${label(k)}</a>`).join("")}</div>` : "";
  return `<div class="cbox n${Math.min(gh.length,3)}">${ghHtml}<details><summary><span class="ct">${esc(c.title)}</span>${codeRef(c) ? `<span class="cf">${esc(codeRef(c))}</span>` : ""}</summary>${c.note ? `<p class="note">${esc(c.note)}</p>` : ""}<pre><code class="language-csharp">${esc(c.code)}</code></pre></details></div>`;
}).join("")}</div>` : "";
const field = (label, body, cls = "") => body ? `<div class="f ${cls}"><h4>${label}</h4><div>${body}</div></div>` : "";
// 기능 설명 칸 안의 요구사항 (data: req). 기능 설명 아래에 작은 라벨과 함께 따로 적는다
const reqBlock = a => (a && a.length) ? `<div class="req"><h5>요구사항</h5>${L(a)}</div>` : "";
const ext = (u, label, cls = "btn") => `<a class="${cls}" href="${u}" target="_blank" rel="noopener">${label}</a>`;

function renderDetail(id){
  const p = projects[id];
  document.title = `${p.title} 기술 문서 · 진희진`;
  document.getElementById("hdr").outerHTML = siteHeader(ROOT, "portfolio");

  // 목차와 본문 (항목 주소: #impl-1, #ts-1)
  const toc = [];
  let body = "";
  if (p.designs.length) {
    body += `<div class="part"><span>01</span><h2>구현 내용</h2></div>`;
    p.designs.forEach((d, i) => {
      const aid = `impl-${i+1}`;
      toc.push({ grp: "구현 내용", aid, no: `${i+1})`, label: d.what.replace(/\s*\(.*\)\s*$/, "") });
      body += `<section class="card" id="${aid}"><h3><small>${i+1})</small>${esc(d.what)}</h3>
        ${d.link ? `<a class="vlink" href="${d.link}" target="_blank" rel="noopener">Velog에서 자세히 보기 ↗</a>` : ""}
        ${field("기능 설명", L(d.desc) + reqBlock(d.req))}${field("선택 이유", L(d.choice))}${field("구현 내용", L(d.impl))}${field("설계 이유", L(d.why))}${field("대안과 트레이드오프", L(d.alt))}
        ${field("결과", L(d.result))}${field("한계", L(d.limit), "lim")}${field("증빙 이미지", figs(d.imgs))}${field("중심 코드", codes(d.code))}
      </section>`;
    });
  }
  if (p.troubles.length) {
    body += `<div class="part"><span>${p.designs.length ? "02" : "01"}</span><h2>트러블 슈팅</h2></div>`;
    p.troubles.forEach((t, i) => {
      const aid = `ts-${i+1}`;
      toc.push({ grp: "트러블 슈팅", aid, no: String(i+1), label: t.title });
      body += `<section class="card" id="${aid}"><h3><small>트러블 슈팅 ${i+1}</small>${fmt(t.title)}</h3>
        ${t.link ? `<a class="vlink" href="${t.link}" target="_blank" rel="noopener">Velog에서 자세히 보기 ↗</a>` : ""}
        ${field("증상", L(t.s) + figs(t.s_imgs))}${field("가설 수립", L(t.h))}${field("검증", L(t.v))}${field("원인", L(t.cause))}
        ${field("해결", L(t.f) + L(t.alt) + figs(t.f_imgs))}${field("한계", L(t.limit), "lim")}${field("교훈", L(t.lesson))}${field("코드", codes(t.code))}
      </section>`;
    });
  }
  const order = SITE.order, nextId = order[(order.indexOf(id) + 1) % order.length];
  body += `<nav class="next" aria-label="다른 프로젝트"><a href="${ROOT}portfolio.html"><small>← 목록으로</small><b>포트폴리오 전체 보기</b></a><a class="dark" href="${nextId}.html"><small>다음 프로젝트 →</small><b>${esc(projects[nextId].title)}</b></a></nav>`;

  // 개요: 값이 비어 있는 항목은 생략
  const facts = p.facts.filter(([, v]) => v != null && v !== "");
  const links = p.links.filter(([, u]) => u);
  const yt = links.find(([n]) => n.startsWith("YouTube"));
  const btns = [
    p.pdf ? `<a class="btn acc" href="${ROOT}${p.pdf}" download="진희진_${p.title}_기술문서.pdf">${ICON.down}PDF 다운로드</a>` : "",
    ...links.filter(([n]) => n.startsWith("GitHub")).map(([n,u]) => ext(u, esc(n))),
    yt ? ext(yt[1], "영상", "btn solid") : ""
  ].join("");
  const visual = p.video
    ? `<figure class="visual"><div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/${p.video}" title="${esc(p.title)} 플레이 영상" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div><figcaption>${esc(p.title)} 플레이 영상</figcaption></figure>`
    : (p.hero && p.hero.src)
    ? `<figure class="visual"><div class="frame"><img src="${ROOT}${p.hero.src}" alt="${esc(p.hero.cap)}"></div><figcaption>${esc(p.hero.cap)}</figcaption></figure>`
    : "";
  let tocHtml = "", g = "";
  toc.forEach(t => { if (t.grp !== g) { g = t.grp; tocHtml += `<div class="grp">${g}</div>`; } tocHtml += `<a href="#${t.aid}" data-id="${t.aid}"><span>${t.no}</span>${esc(t.label)}</a>`; });

  document.getElementById("detail").innerHTML = `
    <nav class="crumb" aria-label="현재 위치"><a href="${ROOT}portfolio.html">← 포트폴리오</a><span aria-hidden="true">/</span><span>${esc(p.title)}</span></nav>
    <section class="dtitle">
      <div><span class="eyebrow">프로젝트 · 기술 문서</span><h1>${esc(p.title)}</h1>${p.oneline ? `<p class="lede">${esc(p.oneline)}</p>` : ""}</div>
      ${btns ? `<div class="btns">${btns}</div>` : ""}
    </section>
    ${facts.length ? `<dl class="meta">${facts.map(([k,v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
    ${visual}
    ${toc.length ? `<div class="cols"><nav class="toc" aria-label="문서 목차" id="toc">${tocHtml}<div class="prog"><div><i id="bar"></i></div><small id="pos"></small></div></nav><article class="doc">${body}</article></div>` : `<div class="doc">${body}</div>`}`;

  if (window.Prism && Prism.languages.csharp) Prism.highlightAllUnder(document.getElementById("detail"));
  if (toc.length) watchToc(toc);
  mountLightbox(document.getElementById("detail"));
  mountToTop();
}

// 증빙 이미지를 누르면 같은 화면 위 팝업(<dialog>)으로 크게 보여 준다.
// 링크 href(원본 파일)는 그대로 두어, 스크립트가 안 돌거나 Ctrl·가운데 클릭이면 예전처럼 원본이 새 탭에서 열린다
function mountLightbox(root){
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
    const a = e.target.closest(".figs a");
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

// 지금 읽고 있는 항목을 목차에서 강조하고 진행 막대를 채운다
function watchToc(toc){
  const tocEl = document.getElementById("toc");
  const secs = toc.map(t => document.getElementById(t.aid));
  const links = [...tocEl.querySelectorAll("a[data-id]")];
  tocEl.addEventListener("click", e => {
    const a = e.target.closest("a[data-id]"); if (!a) return;
    e.preventDefault();
    document.getElementById(a.dataset.id).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", "#" + a.dataset.id);
  });
  let last = -1;
  function spy(){
    let cur = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = i; });
    if (cur === last) return;
    last = cur;
    links.forEach((a, i) => a.setAttribute("aria-current", i === cur ? "true" : "false"));
    document.getElementById("bar").style.width = ((cur + 1) / secs.length * 100) + "%";
    document.getElementById("pos").textContent = `${cur + 1} / ${secs.length} · ${toc[cur].label}`;
    // 목차가 길어 스크롤될 때 현재 항목이 보이게
    const a = links[cur];
    if (tocEl.scrollHeight > tocEl.clientHeight && getComputedStyle(tocEl).position === "sticky") {
      const top = a.offsetTop - tocEl.clientHeight / 2;
      tocEl.scrollTo({ top, behavior: "auto" });
    }
  }
  addEventListener("scroll", spy, { passive: true }); spy();
}
