(function () {
  const TOPICS = window.TOPICS || [];
  const sidebarList = document.getElementById("sidebar-list");
  const filterInput = document.getElementById("topic-filter");
  const content = document.getElementById("content");

  function esc(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function renderSidebar(activeId, query) {
    const q = (query || "").trim().toLowerCase();
    const filtered = q
      ? TOPICS.filter(
          (t) =>
            t.id.includes(q) ||
            t.title.toLowerCase().includes(q) ||
            t.group.toLowerCase().includes(q)
        )
      : TOPICS;

    const groups = [];
    const byGroup = {};
    filtered.forEach((t) => {
      if (!byGroup[t.group]) {
        byGroup[t.group] = [];
        groups.push(t.group);
      }
      byGroup[t.group].push(t);
    });

    if (!groups.length) {
      sidebarList.innerHTML = `<p style="font-size:13px;color:var(--muted);padding:6px;">No matching topics.</p>`;
      return;
    }

    sidebarList.innerHTML = groups
      .map(
        (group) => `
          <div class="group-label">${esc(group)}</div>
          ${byGroup[group]
            .map(
              (t) => `
                <a class="nav-item ${t.id === activeId ? "active" : ""}" href="#${t.id}">
                  <span class="nav-num">${t.id}</span>
                  <span>${esc(t.title)}</span>
                </a>`
            )
            .join("")}
        `
      )
      .join("");
  }

  function nodeSize(node) {
    if (node.kind === "start" || node.kind === "end") {
      return { w: Math.max(82, node.label.length * 8.4 + 28), h: 34 };
    }
    return { w: Math.max(122, node.label.length * 8.4 + 34), h: 40 };
  }

  function labelWidth(text) {
    return Math.ceil(text.length * 7.2 + 16);
  }

  function clipRect(cx, cy, w, h, tx, ty) {
    const dx = tx - cx;
    const dy = ty - cy;
    if (dx === 0 && dy === 0) return [cx, cy];
    const hw = w / 2;
    const hh = h / 2;
    const sx = dx !== 0 ? hw / Math.abs(dx) : Infinity;
    const sy = dy !== 0 ? hh / Math.abs(dy) : Infinity;
    const scale = Math.min(sx, sy);
    return [cx + dx * scale, cy + dy * scale];
  }

  function renderDiagram(diagram) {
    const sizes = {};
    diagram.nodes.forEach((n) => {
      sizes[n.id] = nodeSize(n);
    });

    let COL_W = 215;
    const ROW_H = 112;

    diagram.edges.forEach((e) => {
      const na = diagram.nodes.find((n) => n.id === e.from);
      const nb = diagram.nodes.find((n) => n.id === e.to);
      const colDiff = Math.abs(nb.col - na.col);
      if (colDiff > 0) {
        const wa = sizes[na.id].w;
        const wb = sizes[nb.id].w;
        const lw = e.label ? labelWidth(e.label) : 16;
        const gap = Math.abs(nb.row - na.row) < 0.6 ? lw + 28 : 42;
        COL_W = Math.max(COL_W, Math.ceil((wa / 2 + wb / 2 + gap) / colDiff));
      }
    });

    const minCol = Math.min(...diagram.nodes.map((n) => n.col));
    const minRow = Math.min(...diagram.nodes.map((n) => n.row));

    const pos = {};
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    function expand(x, y) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }

    diagram.nodes.forEach((n) => {
      const { w, h } = sizes[n.id];
      const x = (n.col - minCol) * COL_W;
      const y = (n.row - minRow) * ROW_H;
      pos[n.id] = { ...n, x, y, w, h };
      expand(x - w / 2, y - h / 2);
      expand(x + w / 2, y + h / 2);
    });

    const edgePaths = [];
    const edgeLabels = [];

    diagram.edges.forEach((e) => {
      const a = pos[e.from];
      const b = pos[e.to];
      const bend = e.bend || 0;
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const cx = mx + (-dy / len) * bend;
      const cy = my + (dx / len) * bend;

      const [x1, y1] = clipRect(a.x, a.y, a.w, a.h, bend ? cx : b.x, bend ? cy : b.y);
      const [x2, y2] = clipRect(b.x, b.y, b.w + 8, b.h + 8, bend ? cx : a.x, bend ? cy : a.y);

      if (bend) {
        for (let t = 0; t <= 1; t += 0.1) {
          const mt = 1 - t;
          expand(mt * mt * x1 + 2 * mt * t * cx + t * t * x2, mt * mt * y1 + 2 * mt * t * cy + t * t * y2);
        }
      } else {
        expand(x1, y1);
        expand(x2, y2);
      }

      const d = bend ? `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`;
      const isCond = e.kind === "conditional";
      const color = isCond ? "#8a5a12" : "#0e4d26";
      const dash = isCond ? 'stroke-dasharray="5 4"' : "";
      const marker = isCond ? "url(#arr-cond)" : "url(#arr)";

      edgePaths.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="1.7" ${dash} marker-end="${marker}"></path>`);

      if (e.label) {
        const lx = bend ? 0.25 * x1 + 0.5 * cx + 0.25 * x2 : (x1 + x2) / 2;
        const ly = bend ? 0.25 * y1 + 0.5 * cy + 0.25 * y2 : (y1 + y2) / 2;
        const lw = labelWidth(e.label);
        expand(lx - lw / 2, ly - 10);
        expand(lx + lw / 2, ly + 10);
        edgeLabels.push(`
          <rect x="${lx - lw / 2}" y="${ly - 10}" width="${lw}" height="20" rx="5" fill="#fbfaf6" stroke="#e3ddd2" stroke-width="0.9"></rect>
          <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="11.5" fill="#5e5a53">${esc(e.label)}</text>
        `);
      }
    });

    const nodesSvg = diagram.nodes
      .map((n) => {
        const p = pos[n.id];
        let fill = "#ffffff";
        let stroke = "#17803d";
        let textFill = "#1d1c19";
        let rx = 10;
        if (n.kind === "start") {
          fill = "#0e4d26";
          stroke = "none";
          textFill = "#ffffff";
          rx = p.h / 2;
        } else if (n.kind === "end") {
          fill = "#3f3a33";
          stroke = "none";
          textFill = "#ffffff";
          rx = p.h / 2;
        } else if (n.kind === "interrupt") {
          fill = "#fff8ee";
          stroke = "#8a5a12";
        } else if (n.kind === "store") {
          fill = "#f4f0e6";
          stroke = "#8a5a12";
        }
        return `
          <g>
            <rect x="${p.x - p.w / 2}" y="${p.y - p.h / 2}" width="${p.w}" height="${p.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"></rect>
            <text x="${p.x}" y="${p.y + 4.5}" text-anchor="middle" font-size="13" font-weight="650" fill="${textFill}">${esc(n.label)}</text>
          </g>
        `;
      })
      .join("");

    const pad = 22;
    const vx = Math.floor(minX - pad);
    const vy = Math.floor(minY - pad);
    const vw = Math.ceil(maxX - minX + pad * 2);
    const vh = Math.ceil(maxY - minY + pad * 2);

    return `
      <div class="diagram-box">
        <svg viewBox="${vx} ${vy} ${vw} ${vh}" style="width:100%;max-width:${vw}px;height:auto;" role="img" aria-label="Workflow diagram">
          <defs>
            <marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L7,3 L0,6 Z" fill="#0e4d26"></path>
            </marker>
            <marker id="arr-cond" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L7,3 L0,6 Z" fill="#8a5a12"></path>
            </marker>
          </defs>
          ${edgePaths.join("")}
          ${nodesSvg}
          ${edgeLabels.join("")}
        </svg>
        <div class="diagram-foot">
          <div class="legend">
            <span><i class="swatch"></i>direct edge</span>
            <span><i class="swatch cond"></i>conditional / state store</span>
          </div>
          ${diagram.note ? `<span>${esc(diagram.note)}</span>` : ""}
        </div>
      </div>
    `;
  }

  function renderOverview() {
    renderSidebar(null, filterInput.value);
    content.innerHTML = `
      <section class="topic-card-panel">
        <p class="kicker">LangGraph Practice Series</p>
        <h1>Agentic AI Theory (01–29)</h1>
        <p class="lede">Concise notes, architecture flow diagrams, and core state-graph snippets for every script in this repository.</p>
        <div class="overview-grid">
          ${TOPICS.map(
            (t) => `
              <a class="overview-card" href="#${t.id}">
                <span class="nav-num">Topic ${t.id} · ${esc(t.group)}</span>
                <h2>${esc(t.title)}</h2>
                <p>${esc(t.summary)}</p>
              </a>
            `
          ).join("")}
        </div>
      </section>
    `;
  }

  function renderTopic(topic, idx) {
    renderSidebar(topic.id, filterInput.value);
    const prev = idx > 0 ? TOPICS[idx - 1] : null;
    const next = idx < TOPICS.length - 1 ? TOPICS[idx + 1] : null;

    content.innerHTML = `
      <article class="topic-card-panel">
        <p class="kicker">Topic ${topic.id} of ${TOPICS.length} · ${esc(topic.group)}</p>
        <h1>${esc(topic.title)}</h1>
        <p class="lede">${esc(topic.summary)}</p>

        <div class="section-label">Flow</div>
        ${renderDiagram(topic.diagram)}

        <div class="section-label">Shared State</div>
        <div class="state-pills">
          ${topic.state.map((s) => `<span class="pill">${esc(s)}</span>`).join("")}
        </div>

        <div class="section-label">How It Works</div>
        <ul class="points">
          ${topic.points.map((pt) => `<li>${esc(pt)}</li>`).join("")}
        </ul>

        <div class="section-label">Core Pattern</div>
        <pre><code>${esc(topic.code)}</code></pre>
        <p class="script-ref">Script: <code>${esc(topic.script)}</code></p>

        <div class="callout">${esc(topic.takeaway)}</div>

        <div class="pager">
          <span>${prev ? `<a href="#${prev.id}">← ${prev.id}. ${esc(prev.title)}</a>` : `<a href="#overview">← Overview</a>`}</span>
          <span>${next ? `<a href="#${next.id}">${next.id}. ${esc(next.title)} →</a>` : `<a href="#overview">All Topics →</a>`}</span>
        </div>
      </article>
    `;
  }

  function route() {
    const hash = location.hash.replace("#", "").trim();
    if (!hash || hash === "overview") {
      renderOverview();
      return;
    }
    const idx = TOPICS.findIndex((t) => t.id === hash);
    if (idx >= 0) {
      renderTopic(TOPICS[idx], idx);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      renderOverview();
    }
  }

  filterInput.addEventListener("input", () => {
    const active = location.hash.replace("#", "").trim();
    renderSidebar(active, filterInput.value);
  });

  window.addEventListener("hashchange", route);
  route();
})();
