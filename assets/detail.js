// 프로젝트 상세 페이지 렌더러. projects/<id>.html이 renderDetail("<id>")를 호출한다.
// 이미지 src는 사이트 루트 기준(예: "img/dungeon/x.webp")으로 적고, 상세 페이지(projects/)에서는 ROOT를 붙인다.
const ROOT = "../";
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
// 목록: 문자열 / [문자열, [하위 항목]] / {table:{head, rows}}
const tableHtml = t => `<div class="tblwrap"><table class="tbl"><thead><tr>${t.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((c,i)=>i===0?`<th>${esc(c)}</th>`:`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const item = i => (i && i.table) ? `<li class="tli">${tableHtml(i.table)}</li>`
  : Array.isArray(i) ? `<li>${esc(i[0])}<ul>${i[1].map(item).join("")}</ul></li>`
  : `<li>${esc(i)}</li>`;
const list = items => `<ul class="blist">${items.map(item).join("")}</ul>`;
// 이미지: {src, cap}만 그린다. 문자열(캡션만 있는 빈 자리)은 표시하지 않는다. src가 .mp4면 자동재생·반복·음소거 영상
// w·h(원본 크기)로 자리를 미리 잡아, 늦게 불러오는 이미지 때문에 목차 이동 위치가 밀리지 않게 한다
const dims = i => i.w && i.h ? ` width="${i.w}" height="${i.h}" style="aspect-ratio:${i.w}/${i.h}"` : "";
const media = i => /\.mp4$/i.test(i.src)
  ? `<video src="${ROOT}${i.src}"${dims(i)} autoplay loop muted playsinline preload="metadata" aria-label="${esc(i.cap)}"></video>`
  : `<a href="${ROOT}${i.src}" target="_blank" rel="noopener"><img src="${ROOT}${i.src}"${dims(i)} alt="${esc(i.cap)}" loading="lazy"></a>`;
const figs = arr => {
  const real = (arr || []).filter(i => i && typeof i === "object" && i.src);
  return real.length ? `<div class="figs">${real.map(i => `<figure>${media(i)}<figcaption>${esc(i.cap)}</figcaption></figure>`).join("")}</div>` : "";
};
const codes = arr => (arr && arr.length) ? arr.map(c => `<details class="code"><summary>코드: ${esc(c.title)}</summary><pre><code class="language-csharp">${esc(c.code)}</code></pre></details>`).join("") : "";
const ext = (u, label) => `<a href="${u}" target="_blank" rel="noopener">${label}</a>`;
const row = (label, items) => (items && items.length) ? `<dt>${label}</dt><dd>${list(items)}</dd>` : "";
// 대표 영역: YouTube ID가 있으면 임베드, 이미지가 있으면 이미지, 없으면 표시하지 않음
const heroHtml = p => p.video
  ? `<div class="media hero-media"><iframe src="https://www.youtube-nocookie.com/embed/${p.video}" title="${esc(p.title)} 플레이 영상" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`
  : (p.hero && typeof p.hero === "object")
  ? `<div class="media hero-media"><img src="${ROOT}${p.hero.src}" alt="${esc(p.hero.cap)}"></div>`
  : "";
function renderDetail(id){
  const p = projects[id];
  document.title = `${p.title} · 진희진 포트폴리오`;
  // 각 항목에 id를 붙여 목차와 외부 링크(예: dungeon.html#trouble-1)에서 바로 이동할 수 있게 한다
  const designs = p.designs.map((d,i)=>`
    <div class="design" id="design-${i+1}"><h3>${esc(d.what)}${d.link ? ` <span class="dlink">${ext(d.link,"Velog 글")}</span>` : ""}</h3><dl>
      ${row("기능 설명", d.desc)}${row("구현 내용", d.impl)}${row("설계 이유", d.why)}${row("대안과 트레이드오프", d.alt)}${row("결과", d.result)}${row("한계", d.limit)}
    </dl>${codes(d.code)}${figs(d.imgs)}</div>`).join("");
  const troubles = p.troubles.map((t,i)=>`
    <div class="design" id="trouble-${i+1}"><h3>${esc(t.title)}${t.link ? ` <span class="dlink">${ext(t.link,"Velog 글")}</span>` : ""}</h3><dl>
      ${row("증상", t.s)}${row("가설", t.h)}${row("검증", t.v)}${row("해결", t.f)}${row("검토한 대안", t.alt)}${row("한계", t.limit)}
    </dl>${codes(t.code)}${figs(t.imgs)}</div>`).join("");
  // 값이 비어 있는 항목은 줄째로, 비어 있는 섹션은 통째로 생략한다
  const facts = p.facts.filter(([,v]) => v != null && v !== "");
  const links = p.links.filter(([,u]) => u);
  const hero = heroHtml(p);
  const sec = (sid, title, body) => body ? `<section class="dsec" id="${sid}"><h2>${title}</h2>${body}</section>` : "";
  // 목차: 데이터에 있는 섹션과 항목만 넣는다
  const tocGroup = (sid, title, items, prefix) => items.length
    ? `<li><a href="#${sid}">${title}</a><ol>${items.map((t,i)=>`<li><a href="#${prefix}-${i+1}">${esc(t)}</a></li>`).join("")}</ol></li>` : "";
  const tocItems = [
    p.scope.length ? `<li><a href="#scope">맡은 범위</a></li>` : "",
    tocGroup("designs", "핵심 설계", p.designs.map(d=>d.what), "design"),
    tocGroup("troubles", "트러블슈팅", p.troubles.map(t=>t.title), "trouble"),
    p.retro ? `<li><a href="#retro">회고</a></li>` : ""
  ].join("");
  const hasToc = p.designs.length || p.troubles.length;
  const toc = hasToc ? `<nav class="toc" id="toc" aria-label="목차"><p class="toc-h">목차</p><ol>${tocItems}</ol></nav>` : "";
  document.getElementById("detail").innerHTML = `
    <a class="back" href="${ROOT}index.html#projects">전체 프로젝트로 돌아가기</a>
    <div class="dhead${hero ? "" : " no-hero"}">
      <div>
        <h1>${esc(p.title)}</h1>
        ${facts.length ? `<dl class="facts">${facts.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        ${links.length ? `<div class="btns">${links.map(([k,u])=>ext(u,k)).join("")}</div>` : ""}
        ${p.oneline ? `<p class="oneline">${esc(p.oneline)}</p>` : ""}
      </div>
      ${hero}
    </div>
    <div class="dbody${hasToc ? " has-toc" : ""}">
      ${toc}
      <div class="dmain">
        ${p.scope.length ? `<section class="dsec" id="scope"><h2>맡은 범위</h2><p class="hint">팀 프로젝트는 내가 한 것과 팀이 한 것을 구분합니다.</p><ul>${p.scope.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></section>` : ""}
        ${sec("designs", "핵심 설계", designs)}
        ${sec("troubles", "트러블슈팅", troubles)}
        ${p.retro ? `<section class="dsec lrow" id="retro"><h2>회고</h2><div><p class="retro">${esc(p.retro)}</p></div></section>` : ""}
      </div>
    </div>
    ${hasToc ? `<a class="to-toc" href="#toc">목차로</a>` : ""}
    <footer class="dfoot">
      <b>진희진</b><span>Unity 클라이언트 프로그래머</span>
      <a href="mailto:jinnnny.jin@gmail.com">jinnnny.jin@gmail.com</a>
      <a href="${ROOT}index.html">포트폴리오 메인</a>
    </footer>`;
  if (hasToc) watchToc();
  if (window.Prism && Prism.languages.csharp) Prism.highlightAllUnder(document.getElementById("detail"));
}
// 지금 읽고 있는 항목을 목차에서 강조하고, 좁은 화면에서는 목차를 지나면 "목차로" 버튼을 띄운다
function watchToc(){
  const links = [...document.querySelectorAll(".toc a")];
  const byId = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
  const targets = [...byId.keys()].map(k => document.getElementById(k)).filter(Boolean);
  const visible = new Set();
  const update = () => {
    const current = targets.find(t => visible.has(t.id) && t.classList.contains("design")) || targets.find(t => visible.has(t.id));
    links.forEach(a => a.classList.remove("on"));
    if (!current) return;
    byId.get(current.id).classList.add("on");
    if (current.classList.contains("design")) byId.get(current.closest("section").id)?.classList.add("on");
  };
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id));
    update();
  }, { rootMargin: "-15% 0px -70% 0px" });
  targets.forEach(t => io.observe(t));
  const btn = document.querySelector(".to-toc"), toc = document.getElementById("toc");
  new IntersectionObserver(([e]) => btn.classList.toggle("show", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(toc);
}
