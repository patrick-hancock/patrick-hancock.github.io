/* Regional Overview v1 (approved mockup docs/ui-variants/overview-mockup.html). Figures: the ov-data block written by build.py (ov_cube). */
const OV = JSON.parse(document.getElementById("ov-data").textContent);
const PROPS = OV.rows;
const META = OV.meta;
const BY_ID = Object.assign(Object.create(null), Object.fromEntries(PROPS.map(p => [p.id, p])));
const M = "−";
const MON = META.monthShort;  // e.g. "Oct 2026"
const MON3 = META.mon3;  // e.g. "Oct"

const DOMAINS = {
  fin: { name: "Financials", href: "financials.html" },
  mkt: { name: "Market Position", href: "market-position.html" },
  ls:  { name: "Leasing", href: "leasing.html" },
  st:  { name: "Staffing", href: "team.html" },
  rs:  { name: "Repairs & Service", href: "service.html" },
  re:  { name: "Resident Experience", href: "residents.html" }
};

const S = { dom: "fin", win: "oct", market: "ALL", filter: "all", sortKey: "noi", sortDir: "asc", activeId: null };

function fmtK(v, signed = true) {
  const abs = Math.abs(v);
  const s = abs >= 100000 ? "$" + Math.round(abs / 1000).toLocaleString() + "K"
          : abs >= 1000 ? "$" + (abs / 1000).toFixed(1) + "K"
          : "$" + Math.round(abs).toLocaleString();
  if (!signed) return s;
  return (v > 0 ? "+" : v < 0 ? M : "") + s;
}
function fmtK0(v, signed = true) {
  const abs = Math.abs(v);
  const s = "$" + Math.round(abs / 1000).toLocaleString() + "K";
  if (!signed) return s;
  return (v > 0 ? "+" : v < 0 ? M : "") + s;
}
function fmtPct(v, d = 1, signed = true) {
  const r = Number(v.toFixed(d));
  const s = Math.abs(r).toFixed(d) + "%";
  if (!signed) return s;
  return (r > 0 ? "+" : r < 0 ? M : "") + s;
}
function fmtPts(v, d = 1) {
  const r = Number(v.toFixed(d));
  return (r > 0 ? "+" : r < 0 ? M : "") + Math.abs(r).toFixed(d);
}
function fmtSgn(v, d = 2) {
  const r = Number(v.toFixed(d));
  return (r > 0 ? "+" : r < 0 ? M : "") + Math.abs(r).toFixed(d);
}
function esc(str) {
  return String(str).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function noiVal(p) { return S.win === "oct" ? p.octNoiV : p.y1NoiV; }
function noiPct(p) { return S.win === "oct" ? p.octNoiVP : p.y1NoiVP; }
function marketSubset() { return S.market === "ALL" ? PROPS : PROPS.filter(p => p.market === S.market); }

function filteredProps() {
  return marketSubset().filter(p => {
    if (S.filter === "priority") return p.tier === "priority";
    if (S.filter === "noi") return noiVal(p) < 0;
    if (S.filter === "occ") return p.occGap < 0;
    if (S.filter === "ar") return p.ar90 > 0;
    if (S.filter === "seats") return p.filled < p.auth;
    return true;
  });
}

/* ---------- 1. RENDER 6-KPI ACTION STRIP ---------- */
function renderStrip() {
  const sub = marketSubset();
  const n = sub.length;
  const units = sub.reduce((a, p) => a + p.units, 0);
  const vac = sub.reduce((a, p) => a + p.vac, 0);
  const ntc = sub.reduce((a, p) => a + p.ntc, 0);
  const unls = vac + ntc;
  const phys = ((units - vac) / units * 100).toFixed(1);
  const belowMkt = sub.filter(p => p.occGap < 0).length;
  const dual = sub.filter(p => p.occGap < 0 && !p.noPeer && p.renGap < 0).length;

  const isOct = S.win === "oct";
  const noiA = sub.reduce((a, p) => a + (isOct ? p.octNoiA : p.y1NoiA), 0);
  const noiB = sub.reduce((a, p) => a + (isOct ? p.octNoiB : p.y1NoiB), 0);
  const noiV = noiA - noiB;
  const noiVP = noiB ? (noiV / noiB * 100) : 0;
  const ar90 = sub.reduce((a, p) => a + p.ar90, 0);

  const openSeats = sub.reduce((a, p) => a + (p.auth - p.filled), 0);
  const authSeats = sub.reduce((a, p) => a + p.auth, 0);
  const maxWoT = Math.max(...sub.map(p => p.woTech));

  const openWos = sub.reduce((a, p) => a + p.openWo, 0);
  const urg = sub.reduce((a, p) => a + p.urgWo, 0);
  const over7 = sub.filter(p => p.maxAge > 7).length;
  const urgOrAge = urg + over7;

  const lowSent = sub.filter(p => p.sent < 3.2).length;
  const majorDrop = sub.filter(p => p.sentOut && p.sentChg < 0).length;
  const avgSent = (sub.reduce((a, p) => a + p.sent * p.reviews, 0) / Math.max(1, sub.reduce((a, p) => a + p.reviews, 0))).toFixed(2);

  const kpis = [
    {
      id: "fin", lbl: isOct ? "NOI vs. Budget" : "12M NOI vs. Budget",
      val: fmtK0(noiV), cls: noiV < 0 ? "flag" : "ok",
      sub: `${fmtPct(noiVP)} · ${ar90 > 0 ? fmtK0(ar90, false) + " 90+" : "0 90+ AR"}`
    },
    {
      id: "mkt", lbl: "Below Mkt Occ",
      val: `${belowMkt} / ${n}`, cls: belowMkt > 0 ? "flag" : "ok",
      sub: `${phys}% occ · ${dual} dual`
    },
    {
      id: "ls", lbl: "Unleased Units",
      val: String(unls), cls: unls > 0 ? "flag" : "ok",
      sub: `${vac} vac · ${ntc} ntc`
    },
    {
      id: "st", lbl: "Open Seats",
      val: `${openSeats} / ${authSeats}`, cls: openSeats > 0 ? "flag" : "ok",
      sub: `${openSeats > 0 ? Math.max(...sub.map(p => p.monthsOpen)) + "m open" : "100% filled"} · ${maxWoT.toFixed(0)} max WO/t`
    },
    {
      id: "rs", lbl: "Urgent / >7d WO",
      val: String(urgOrAge), cls: urgOrAge > 0 ? "flag" : "ok",
      sub: `${urg} urg · ${over7} >7d · ${openWos} open`
    },
    {
      id: "re", lbl: "Rating < 3.2",
      val: `${lowSent} ${lowSent === 1 ? "site" : "sites"}`, cls: lowSent > 0 ? "flag" : "ok",
      sub: `${avgSent} avg · ${majorDrop} major drop`
    }
  ];

  const strip = document.getElementById("ovStrip");
  const hadFocus = strip.contains(document.activeElement);
  strip.innerHTML = kpis.map(k => `
    <button type="button" class="kpi-btn" role="tab" data-dom="${k.id}" aria-selected="${S.dom === k.id}" tabindex="${S.dom === k.id ? "0" : "-1"}">
      <span class="kpi-lbl"><span>${k.lbl}</span><span class="kpi-chev" aria-hidden="true">▾</span></span>
      <span class="kpi-val ${k.cls}">${k.val}</span>
      <span class="kpi-sub">${k.sub}</span>
    </button>
  `).join("");
  if (hadFocus) {
    const activeBtn = strip.querySelector(`button[data-dom="${S.dom}"]`);
    if (activeBtn) activeBtn.focus();
  }
}

/* ---------- 2. SHARED CHART HELPERS ---------- */
function attachTip(wrap) {
  let tip = wrap.querySelector(".chart-tip");
  if (!tip) {
    tip = document.createElement("div");
    tip.className = "chart-tip";
    wrap.appendChild(tip);
  }
  wrap.querySelectorAll("[data-tip]").forEach(el => {
    el.addEventListener("mouseenter", () => { tip.textContent = el.dataset.tip; tip.classList.add("show"); });
    el.addEventListener("mousemove", e => {
      const rect = wrap.getBoundingClientRect();
      const x = Math.min(rect.width - tip.offsetWidth - 6, Math.max(6, e.clientX - rect.left + 10));
      const y = Math.max(4, e.clientY - rect.top - 28);
      tip.style.left = x + "px"; tip.style.top = y + "px";
    });
    el.addEventListener("mouseleave", () => tip.classList.remove("show"));
  });
}

function renderDivergingBars(el, items, cfg) {
  const rowH = 22, padT = 6, padB = 18, W = 540;
  const H = padT + items.length * rowH + padB;
  const lblW = 148, plotL = lblW + 52, plotR = W - 56, plotW = plotR - plotL;
  const vals = items.map(cfg.val);
  const minV = Math.min(0, ...vals), maxV = Math.max(0, ...vals);
  const span = (maxV - minV) || 1;
  const x0 = plotL + (Math.abs(minV) / span) * plotW;
  const xOf = v => plotL + ((v - minV) / span) * plotW;

  const rows = items.map((p, i) => {
    const v = cfg.val(p), y = padT + i * rowH, x = xOf(v);
    const bx = Math.min(x0, x), bw = Math.max(2, Math.abs(x - x0));
    const neg = v < 0;
    const fill = neg ? "#B5532F" : "#0F6E56";
    const tcol = neg ? "#A34A29" : "#0F6E56";
    const valX = neg ? bx - 5 : bx + bw + 5;
    const anc = neg ? "end" : "start";
    const act = S.activeId === p.id ? " active" : "";
    return `
      <g class="bar-row${act}" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
        <rect class="bar-bg" x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent" />
        <text x="${lblW - 8}" y="${y + 14.5}" text-anchor="end" font-size="11.5" font-weight="${cfg.bold(p) ? "600" : "400"}" fill="#2B2A27">${esc(p.name)}</text>
        <rect x="${bx.toFixed(1)}" y="${y + 4.5}" width="${bw.toFixed(1)}" height="12" rx="1.5" fill="${fill}" />
        <text x="${valX.toFixed(1)}" y="${y + 14.5}" text-anchor="${anc}" font-size="11" font-weight="600" fill="${tcol}" style="font-variant-numeric:tabular-nums">${cfg.fmt(p, v)}</text>
      </g>
    `;
  }).join("");

  el.innerHTML = `
    <svg class="ch-svg" viewBox="0 0 ${W} ${H}">
      ${rows}
      <line x1="${x0.toFixed(1)}" y1="${padT - 2}" x2="${x0.toFixed(1)}" y2="${padT + items.length * rowH + 2}" stroke="#2B2A27" stroke-width="1" />
      <text x="${x0.toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="10.5" fill="#5E5A51">${cfg.zeroLbl}</text>
    </svg>
  `;
}

function renderPositiveBars(el, items, cfg) {
  const rowH = 22, padT = 6, padB = 18, W = 540;
  const H = padT + items.length * rowH + padB;
  const lblW = 148, plotL = lblW + 4, plotR = W - (cfg.rightPad || 78), plotW = plotR - plotL;
  const maxV = Math.max(cfg.ref || 0, ...items.map(cfg.val), 1) * 1.06;
  const xOf = v => plotL + (v / maxV) * plotW;

  const rows = items.map((p, i) => {
    const v = cfg.val(p), y = padT + i * rowH;
    const bw = Math.max(v > 0 ? 3 : 0, xOf(v) - plotL);
    const fill = cfg.color(p, v);
    const tcol = cfg.tcol(p, v);
    const act = S.activeId === p.id ? " active" : "";
    return `
      <g class="bar-row${act}" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
        <rect class="bar-bg" x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent" />
        <text x="${lblW - 8}" y="${y + 14.5}" text-anchor="end" font-size="11.5" font-weight="${cfg.bold(p, v) ? "600" : "400"}" fill="#2B2A27">${esc(p.name)}</text>
        <rect x="${plotL}" y="${y + 4.5}" width="${bw.toFixed(1)}" height="12" rx="1.5" fill="${fill}" />
        <text x="${(plotL + bw + 6).toFixed(1)}" y="${y + 14.5}" font-size="11" font-weight="600" fill="${tcol}" style="font-variant-numeric:tabular-nums">${cfg.fmt(p, v)}</text>
      </g>
    `;
  }).join("");

  const refLine = cfg.ref != null ? `
    <line x1="${xOf(cfg.ref).toFixed(1)}" y1="${padT - 2}" x2="${xOf(cfg.ref).toFixed(1)}" y2="${padT + items.length * rowH + 2}" stroke="#2B2A27" stroke-width="1" stroke-dasharray="3 3" />
    <text x="${xOf(cfg.ref).toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="10.5" fill="#5E5A51">${cfg.refLbl}</text>
  ` : "";

  el.innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${rows}${refLine}</svg>`;
}

function renderQuadrant(el, items, cfg) {
  const W = 460, H = 334, mL = 44, mR = 16, mT = 14, mB = 30;
  const pW = W - mL - mR, pH = H - mT - mB;
  const xOf = v => mL + ((v - cfg.xMin) / (cfg.xMax - cfg.xMin)) * pW;
  const yOf = v => mT + ((cfg.yMax - v) / (cfg.yMax - cfg.yMin)) * pH;
  const x0 = xOf(0), y0 = yOf(0);

  const grid = [
    ...cfg.xTicks.map(t => `<line x1="${xOf(t).toFixed(1)}" y1="${mT}" x2="${xOf(t).toFixed(1)}" y2="${mT + pH}" stroke="#E7E1D3" stroke-width="1" />
      <text x="${xOf(t).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" fill="#5E5A51">${t > 0 ? "+" + t : t < 0 ? M + Math.abs(t) : "0"}</text>`),
    ...cfg.yTicks.filter(t => t >= cfg.yMin && t <= cfg.yMax).map(t => `<line x1="${mL}" y1="${yOf(t).toFixed(1)}" x2="${mL + pW}" y2="${yOf(t).toFixed(1)}" stroke="#E7E1D3" stroke-width="1" />
      <text x="${mL - 6}" y="${(yOf(t) + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#5E5A51">${t > 0 ? "+" + t : t < 0 ? M + Math.abs(t) : "0"}${cfg.yUnit}</text>`)
  ].join("");

  const dots = items.map(p => {
    const xv = cfg.xVal(p), yv = cfg.yVal(p);
    const cx = xOf(xv), cy = yOf(yv);
    const r = 4.8 + (p.units / 216) * 3.2;
    const fill = cfg.color(p, xv, yv);
    const act = S.activeId === p.id ? " active" : "";
    const spec = cfg.labels[p.id];
    const lbl = spec ? `<text x="${(cx + spec[0]).toFixed(1)}" y="${(cy + spec[1]).toFixed(1)}" text-anchor="${spec[2]}" font-size="10.5" font-weight="${p.tier === "priority" ? "600" : "400"}" fill="#2B2A27">${esc(p.short)}</text>` : "";
    return `
      <g class="dot-g${act}" data-open="${p.id}" data-tip="${esc(cfg.tip(p, xv, yv))}" tabindex="0" role="button" aria-label="${esc(p.name)}">
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="0.86" stroke="#FAF7F0" stroke-width="1.2" />
        ${lbl}
      </g>
    `;
  }).join("");

  el.innerHTML = `
    <svg class="ch-svg" viewBox="0 0 ${W} ${H}">
      <rect x="${mL}" y="${y0.toFixed(1)}" width="${(x0 - mL).toFixed(1)}" height="${(mT + pH - y0).toFixed(1)}" fill="#F8E8E1" fill-opacity="0.65" />
      <rect x="${x0.toFixed(1)}" y="${mT}" width="${(mL + pW - x0).toFixed(1)}" height="${(y0 - mT).toFixed(1)}" fill="#E2F0EB" fill-opacity="0.55" />
      ${grid}
      <line x1="${x0.toFixed(1)}" y1="${mT}" x2="${x0.toFixed(1)}" y2="${mT + pH}" stroke="#2B2A27" stroke-width="1" stroke-dasharray="3 3" />
      <line x1="${mL}" y1="${y0.toFixed(1)}" x2="${mL + pW}" y2="${y0.toFixed(1)}" stroke="#2B2A27" stroke-width="1" stroke-dasharray="3 3" />
      <text x="${mL + 6}" y="${mT + pH - 6}" font-size="10" font-weight="600" letter-spacing="0.05em" fill="#A34A29">DUAL PRESSURE</text>
      <text x="${mL + pW - 6}" y="${mT + 12}" text-anchor="end" font-size="10" font-weight="600" letter-spacing="0.05em" fill="#0F6E56">ABOVE BOTH</text>
      ${dots}
      <text x="${mL + pW / 2}" y="${H - 1}" text-anchor="middle" font-size="10.5" fill="#5E5A51">${cfg.xAxis}</text>
    </svg>
  `;
  attachTip(el);
}

/* ---------- 3. RENDER ACTIVE DOMAIN'S DUAL-CHART STAGE ---------- */
function renderStage() {
  const sub = marketSubset();
  const d = DOMAINS[S.dom];
  document.getElementById("stageTag").textContent = d.name;
  const lnk = document.getElementById("stageLink");
  lnk.href = d.href;
  lnk.innerHTML = `Open ${d.name} &rarr;`;

  const L = document.getElementById("leftChart");
  const R = document.getElementById("rightChart");
  const lt = document.getElementById("leftTitle"), lm = document.getElementById("leftMeta");
  const rt = document.getElementById("rightTitle"), rm = document.getElementById("rightMeta");

  if (S.dom === "fin") {
    const isOct = S.win === "oct";
    lt.textContent = "NOI Variance vs. Budget";
    lm.textContent = isOct ? `${MON} ($)` : "Last 12 Months ($)";
    renderDivergingBars(L, sub.slice().sort((a, b) => noiVal(a) - noiVal(b)), {
      val: noiVal, fmt: (p, v) => fmtK(v), bold: p => p.tier === "priority", zeroLbl: "$0 budget"
    });

    rt.textContent = "Occupancy vs. NOI Pressure";
    rm.textContent = `X: Occ vs. Mkt (pts) · Y: ${isOct ? MON3 : "12M"} NOI (%)`;
    const yVals = sub.map(noiPct);
    renderQuadrant(R, sub, {
      xMin: -5.2, xMax: 8.4,
      yMin: Math.min(-19, Math.floor(Math.min(...yVals) / 2) * 2 - 2),
      yMax: Math.max(7, Math.ceil(Math.max(...yVals) / 2) * 2 + 2),
      xTicks: [-4, -2, 0, 2, 4, 6, 8], yTicks: [-18, -12, -6, 0, 6], yUnit: "%",
      xVal: p => p.occGap, yVal: noiPct, xAxis: "Occupancy vs. Local Market (pts)",
      color: (p, x, y) => y > 0 ? "#0F6E56" : ((x < 0 && y < 0) || y <= -10 || p.ar90 > 0) ? "#B5532F" : "#6D675B",
      tip: (p, x, y) => `${p.name} · ${fmtPct(y)} NOI · ${fmtPts(x)} pts occ${p.ar90 ? " · 90+ " + fmtK0(p.ar90, false) : ""}`,
      labels: {
        "CHO-02": [9, 3, "start"], "CHO-01": [9, 3, "start"], "BLA-03": [8, 3, "start"],
        "FAR-01": [8, -7, "start"], "WAY-01": [8, 12, "start"], "BLA-01": [-8, 13, "end"],
        "CHO-04": [-8, 3, "end"], "CHO-03": [-8, -6, "end"], "LYN-03": [-8, -6, "end"],
        "WAY-02": [8, 3, "start"], "LYN-01": [8, 11, "start"], "LYN-02": [0, 15, "middle"]
      }
    });
  }
  else if (S.dom === "mkt") {
    lt.textContent = "Occupancy Gap vs. Local Comps";
    lm.textContent = `${MON} (percentage points)`;
    renderDivergingBars(L, sub.slice().sort((a, b) => a.occGap - b.occGap), {
      val: p => p.occGap, fmt: (p, v) => fmtPts(v) + " pts", bold: p => p.occGap <= -1.0, zeroLbl: "0 pts (comp avg)"
    });

    const peers = sub.filter(p => !p.noPeer);
    rt.textContent = "Occupancy vs. Renewal Pressure";
    rm.textContent = `${peers.length} peer-comparable sites (pts)`;
    renderQuadrant(R, peers, {
      xMin: -5.2, xMax: 8.4, yMin: -6.2, yMax: 11.5,
      xTicks: [-4, -2, 0, 2, 4, 6, 8], yTicks: [-6, -3, 0, 3, 6, 9], yUnit: "",
      xVal: p => p.occGap, yVal: p => p.renGap, xAxis: "Occupancy vs. Local Market (pts)",
      color: (p, x, y) => (x < 0 && y < 0) ? "#B5532F" : (x > 0 && y > 0) ? "#0F6E56" : "#6D675B",
      tip: (p, x, y) => `${p.name} · Occ ${fmtPts(x)} pts (${p.occ.toFixed(1)}%) · Ren ${fmtPts(y)} pts`,
      labels: {
        "FAR-01": [8, -5, "start"], "WAY-01": [8, 11, "start"], "BLA-03": [8, 3, "start"],
        "BLA-01": [-8, -6, "end"], "CHO-02": [-8, -6, "end"], "LYN-02": [8, 3, "start"],
        "CHO-03": [-8, 3, "end"], "LYN-01": [-8, 3, "end"], "LYN-03": [-8, -6, "end"],
        "CHO-01": [8, -5, "start"], "BLA-02": [8, 9, "start"]
      }
    });
  }
  else if (S.dom === "ls") {
    lt.textContent = "Unleased Exposure by Community";
    lm.textContent = "Vacant (rust) + On Notice (amber)";
    const items = sub.slice().sort((a, b) => b.unleased - a.unleased);
    const rowH = 22, padT = 6, padB = 18, W = 540;
    const H = padT + items.length * rowH + padB;
    const lblW = 148, plotL = lblW + 4, plotR = W - 64, plotW = plotR - plotL;
    const maxU = Math.max(...items.map(p => p.unleased), 1) * 1.08;
    const wOf = v => (v / maxU) * plotW;

    const rows = items.map((p, i) => {
      const y = padT + i * rowH;
      const wVac = wOf(p.vac), wNtc = wOf(p.ntc);
      const act = S.activeId === p.id ? " active" : "";
      return `
        <g class="bar-row${act}" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)} ${p.unleased} unleased">
          <rect class="bar-bg" x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent" />
          <text x="${lblW - 8}" y="${y + 14.5}" text-anchor="end" font-size="11.5" font-weight="${p.unleased >= 17 ? "600" : "400"}" fill="#2B2A27">${esc(p.name)}</text>
          <rect x="${plotL}" y="${y + 4.5}" width="${wVac.toFixed(1)}" height="12" rx="1.5" fill="#B5532F" />
          <rect x="${(plotL + wVac).toFixed(1)}" y="${y + 4.5}" width="${wNtc.toFixed(1)}" height="12" rx="1.5" fill="#C28B37" />
          <text x="${(plotL + wVac + wNtc + 6).toFixed(1)}" y="${y + 14.5}" font-size="11" font-weight="600" fill="${p.unleased >= 17 ? "#A34A29" : "#2B2A27"}" style="font-variant-numeric:tabular-nums">${p.unleased} (${p.vac}v/${p.ntc}n)</text>
        </g>
      `;
    }).join("");
    L.innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}">${rows}</svg>`;

    rt.textContent = "12-Month Leasing Funnel";
    rm.textContent = S.market === "ALL" ? "All 14 communities" : S.market;
    const leads = sub.reduce((a, p) => a + p.leads, 0);
    const tours = sub.reduce((a, p) => a + p.tours, 0);
    const apps = sub.reduce((a, p) => a + p.apps, 0);
    const leases = sub.reduce((a, p) => a + p.leases, 0);
    const stages = [
      { lbl: "Leads", val: leads, pct: "100%", step: "", col: "#3E5C6E" },
      { lbl: "Tours", val: tours, pct: (tours / Math.max(1, leads) * 100).toFixed(1) + "%", step: "Lead → Tour", col: "#B5532F" },
      { lbl: "Applications", val: apps, pct: (apps / Math.max(1, tours) * 100).toFixed(1) + "%", step: "Tour → App", col: "#C28B37" },
      { lbl: "New Leases", val: leases, pct: (leases / Math.max(1, apps) * 100).toFixed(1) + "%", step: "App → Lease", col: "#0F6E56" }
    ];
    const fw = 460, fh = 326, fPlotL = 94, fPlotW = 248;
    const stepH = 66, topY = 22;
    const fSvg = stages.map((st, i) => {
      const y = topY + i * stepH;
      const bw = Math.max(8, (st.val / Math.max(1, leads)) * fPlotW);
      const dropNote = i === 1 ? `<text x="${(fPlotL + bw + 8).toFixed(1)}" y="${y + 34}" font-size="10.5" font-weight="600" fill="#A34A29">Main drop-off (${(100 - tours / Math.max(1, leads) * 100).toFixed(1)}% exit)</text>` : "";
      return `
        <text x="${fPlotL - 10}" y="${y + 21}" text-anchor="end" font-size="12" font-weight="600" fill="#2B2A27">${st.lbl}</text>
        <rect x="${fPlotL}" y="${y + 6}" width="${fPlotW}" height="22" rx="2" fill="#E7E1D3" />
        <rect x="${fPlotL}" y="${y + 6}" width="${bw.toFixed(1)}" height="22" rx="2" fill="${st.col}" />
        <text x="${(fPlotL + fPlotW + 10).toFixed(1)}" y="${y + 21}" font-size="12.5" font-weight="600" fill="#2B2A27" style="font-variant-numeric:tabular-nums">${st.val.toLocaleString()}</text>
        <text x="${(fPlotL + fPlotW + 10).toFixed(1)}" y="${y + 35}" font-size="10.5" fill="#5E5A51">${i === 0 ? "12M volume" : st.pct + " " + st.step}</text>
        ${dropNote}
      `;
    }).join("");
    const l2lTot = (leases / Math.max(1, leads) * 100).toFixed(1);
    R.innerHTML = `
      <svg class="ch-svg" viewBox="0 0 ${fw} ${fh}">
        ${fSvg}
        <line x1="12" y1="${fh - 34}" x2="${fw - 12}" y2="${fh - 34}" stroke="#DDD6C5" stroke-width="1" />
        <text x="12" y="${fh - 14}" font-size="11.5" font-weight="600" fill="#2B2A27">Overall Lead-to-Lease: ${l2lTot}%</text>
        <text x="${fw - 12}" y="${fh - 14}" text-anchor="end" font-size="11" fill="#5E5A51">Avg response: ${META.respAvg.toFixed(2)} h</text>
      </svg>
    `;
  }
  else if (S.dom === "st") {
    lt.textContent = "Maintenance Load (WO / Tech / Mo)";
    lm.textContent = `12M average · ${META.woMed.toFixed(1)} regional median`;
    renderPositiveBars(L, sub.slice().sort((a, b) => b.woTech - a.woTech), {
      val: p => p.woTech, ref: META.woMed, refLbl: `${META.woMed.toFixed(1)} med`, rightPad: 58,
      color: (p, v) => v >= 22 ? "#B5532F" : v >= 19.5 ? "#C28B37" : "#6D675B",
      tcol: (p, v) => v >= 22 ? "#A34A29" : "#2B2A27",
      bold: (p, v) => v >= 22,
      fmt: (p, v) => v.toFixed(1)
    });

    rt.textContent = "Units per Staff & Open Seats";
    rm.textContent = `${MON} · ${META.upfMed.toFixed(1)} median · Rust = open seat`;
    renderPositiveBars(R, sub.slice().sort((a, b) => (a.filled < a.auth ? -1 : 0) - (b.filled < b.auth ? -1 : 0) || b.upf - a.upf), {
      val: p => p.upf, ref: META.upfMed, refLbl: `${META.upfMed.toFixed(1)} med`, rightPad: 96,
      color: (p, v) => p.filled < p.auth ? "#B5532F" : v >= 33 ? "#C28B37" : "#6D675B",
      tcol: (p, v) => p.filled < p.auth ? "#A34A29" : "#2B2A27",
      bold: (p, v) => p.filled < p.auth || v >= 33,
      fmt: (p, v) => p.filled < p.auth ? `${v.toFixed(1)} · ${p.filled}/${p.auth} open` : v.toFixed(1)
    });
  }
  else if (S.dom === "rs") {
    lt.textContent = "Annual Repair Spend per Unit";
    lm.textContent = `12M GL 6010–6110 · $${META.repAvg.toLocaleString()} avg`;
    renderPositiveBars(L, sub.slice().sort((a, b) => b.repCpu1y - a.repCpu1y), {
      val: p => p.repCpu1y, ref: META.repAvg, refLbl: `$${META.repAvg.toLocaleString()} avg`, rightPad: 62,
      color: (p, v) => v >= 1100 ? "#B5532F" : v >= 950 ? "#C28B37" : "#6D675B",
      tcol: (p, v) => v >= 1100 ? "#A34A29" : "#2B2A27",
      bold: (p, v) => v >= 1100,
      fmt: (p, v) => "$" + v.toLocaleString()
    });

    rt.textContent = "Open Work Orders & Aging Risk";
    rm.textContent = `${META.asOf} · Rust = urgent or >7 days`;
    renderPositiveBars(R, sub.slice().sort((a, b) => (b.urgWo * 20 + b.maxAge * 2 + b.openWo) - (a.urgWo * 20 + a.maxAge * 2 + a.openWo)), {
      val: p => p.openWo, ref: null, rightPad: 96,
      color: (p, v) => (p.urgWo > 0 || p.maxAge > 7) ? "#B5532F" : "#6D675B",
      tcol: (p, v) => (p.urgWo > 0 || p.maxAge > 7) ? "#A34A29" : "#2B2A27",
      bold: (p, v) => p.urgWo > 0 || p.maxAge > 7,
      fmt: (p, v) => {
        const tags = [];
        if (p.urgWo > 0) tags.push(p.urgWo + " urg");
        if (p.maxAge > 7) tags.push(p.maxAge + "d");
        return tags.length ? `${v} (${tags.join(", ")})` : String(v);
      }
    });
  }
  else if (S.dom === "re") {
    lt.textContent = "Year-over-Year Rating Shift";
    lm.textContent = "12M vs. prior 12M · ★ beyond typical swings";
    renderDivergingBars(L, sub.slice().sort((a, b) => a.sentChg - b.sentChg), {
      val: p => p.sentChg,
      fmt: (p, v) => fmtSgn(v, 2) + (p.sentOut ? " ★" : ""),
      bold: p => p.sentOut || p.sent < 3.2,
      zeroLbl: "0.00 (flat)"
    });

    rt.textContent = "Top Resident Complaint Theme";
    rm.textContent = "% of mentions · Rust = Maint · Slate = Noise · Ochre = Mgmt";
    renderPositiveBars(R, sub.slice().sort((a, b) => b.topThemePct - a.topThemePct), {
      val: p => p.topThemePct, ref: null, rightPad: 112,
      color: (p) => p.topTheme === "Maintenance" ? "#B5532F" : p.topTheme === "Management" ? "#C28B37" : "#3E5C6E",
      tcol: (p) => p.topTheme === "Maintenance" ? "#A34A29" : "#2B2A27",
      bold: (p) => p.sent < 3.2 || p.sentOut,
      fmt: (p, v) => `${v.toFixed(1)}% ${p.topTheme}`
    });
  }
}

/* ---------- 4. PORTFOLIO OPERATING MATRIX ---------- */
function sortValue(p, key) {
  if (key === "name") return p.name;
  if (key === "noi") return noiVal(p);
  if (key === "occ") return p.occGap;
  if (key === "l2l") return p.l2l;
  if (key === "staff") return (p.auth - p.filled) * -100 - p.woTech;
  if (key === "rep") return -(p.urgWo * 100 + p.maxAge * 5 + p.repCpu1y / 200);
  if (key === "sent") return p.sentChg;
  if (key === "focus") {
    const rank = { priority: 0, watch: 1, ok: 2 };
    return rank[p.tier] * 100000 + noiVal(p);
  }
  return 0;
}

function renderMatrix() {
  const rows = filteredProps().slice();
  rows.sort((a, b) => {
    const va = sortValue(a, S.sortKey), vb = sortValue(b, S.sortKey);
    let c = typeof va === "string" ? va.localeCompare(vb) : va - vb;
    if (c === 0) c = noiVal(a) - noiVal(b);
    return S.sortDir === "asc" ? c : -c;
  });

  document.getElementById("thNoiLbl").textContent = S.win === "oct" ? `${MON3} NOI ($ / %)` : "12M NOI ($ / %)";
  document.querySelectorAll("#mxTable thead th").forEach(th => {
    if (th.dataset.k === S.sortKey) th.setAttribute("aria-sort", S.sortDir === "asc" ? "ascending" : "descending");
    else th.removeAttribute("aria-sort");
    th.classList.toggle("dom-active", th.dataset.dom === S.dom);
  });

  const sub = marketSubset();
  const labels = {
    all: `All ${sub.length}`,
    priority: `Priority (${sub.filter(p => p.tier === "priority").length})`,
    noi: `Below NOI (${sub.filter(p => noiVal(p) < 0).length})`,
    occ: `Below Mkt (${sub.filter(p => p.occGap < 0).length})`,
    ar: `90+ AR (${sub.filter(p => p.ar90 > 0).length})`,
    seats: `Open Seats (${sub.filter(p => p.filled < p.auth).length})`
  };
  document.querySelectorAll("#mxFilterPills .pill").forEach(btn => { btn.textContent = labels[btn.dataset.f]; });

  document.getElementById("mxStatus").textContent = `${rows.length} of ${PROPS.length}`;
  document.getElementById("ovReset").disabled = (S.market === "ALL" && S.filter === "all" && S.win === "oct" && S.sortKey === "noi" && S.sortDir === "asc" && S.dom === "fin");

  if (!rows.length) {
    document.getElementById("mxBody").innerHTML = `<tr><td colspan="8" style="padding:16px;text-align:center;color:var(--ink-2)">No communities match. Click <b>Reset</b>.</td></tr>`;
    return;
  }

  document.getElementById("mxBody").innerHTML = rows.map(p => {
    const nv = noiVal(p), nvp = noiPct(p);
    const finFlag = nvp <= -10 || p.ar90 > 0;
    const finOk = nv > 0;
    const occFlag = p.occGap <= -1.0;
    const occOk = p.occGap >= 5.0;
    const lsFlag = (p.l2l < 8.0) || (p.resp >= 2.8) || (p.a2l < 70);
    const stFlag = (p.filled < p.auth) || (p.woTech >= 22.0);
    const repFlag = (p.maxAge > 7) || (p.urgWo > 0) || (p.repCpu1y >= 1150);
    const reFlag = (p.sentOut && p.sentChg < 0) || p.sent <= 3.15;
    const reOk = p.sentOut && p.sentChg > 0;
    const anyFlag = p.tier !== "ok";

    const statusTag = p.tier === "priority" ? `<span class="tag flag">Priority</span>`
      : p.tier === "watch" ? `<span class="tag note">Watch</span>`
      : `<span class="tag ok">OK</span>`;

    const renNote = !p.noPeer && p.renGap <= -2.0 ? ` · Ren ${fmtPts(p.renGap)}` : "";
    const repMain = p.maxAge > 7 ? `${p.openWo} (${p.maxAge}d)`
      : p.urgWo > 0 ? `${p.openWo} (${p.urgWo} urg)`
      : `${p.openWo}`;
    const stMain = p.filled < p.auth ? `<span class="unf">${p.filled}/${p.auth}</span>` : `${p.filled}/${p.auth}`;

    return `
      <tr class="${S.activeId === p.id ? "active" : ""}" data-id="${p.id}">
        <td>
          <div class="comm-cell">
            <div class="comm-meta">
              <span class="comm-name">${esc(p.name)}</span>
              <span class="sub">${esc(p.market)} · ${p.units}u</span>
            </div>
            <button type="button" class="plus-btn ${anyFlag ? "has-flag" : ""}" data-open="${p.id}" aria-label="Brief for ${esc(p.name)}">+</button>
          </div>
        </td>
        <td class="num ${finFlag ? "cell-flag" : finOk ? "cell-ok" : ""}">
          <span class="cell-main ${nv < 0 ? "unf" : "fav"}">${fmtK(nv)}</span>${p.ar90 > 0 ? `<span class="ar-pill">90+ ${fmtK0(p.ar90, false)}</span>` : ""}
          <span class="sub">${fmtPct(nvp)}</span>
        </td>
        <td class="num ${occFlag ? "cell-flag" : ""}">
          <span class="cell-main ${p.occGap < 0 ? "unf" : occOk ? "fav" : ""}">${fmtPts(p.occGap)}</span>
          <span class="sub">${p.occ.toFixed(1)}%${renNote}</span>
        </td>
        <td class="num ${lsFlag ? "cell-flag" : ""}">
          <span class="cell-main ${p.l2l < 8.0 ? "unf" : p.l2l >= 10.0 ? "fav" : ""}">${p.l2l.toFixed(1)}%</span>
          <span class="sub">${p.resp.toFixed(1)}h · ${p.unleased}u</span>
        </td>
        <td class="num ${stFlag ? "cell-flag" : ""}">
          <span class="cell-main">${stMain}</span>
          <span class="sub">${p.woTech.toFixed(1)}</span>
        </td>
        <td class="num ${repFlag ? "cell-flag" : ""}">
          <span class="cell-main ${p.maxAge > 7 || p.urgWo > 0 ? "unf" : ""}">${repMain}</span>
          <span class="sub">$${p.repCpu1y.toLocaleString()}</span>
        </td>
        <td class="num ${reFlag ? "cell-flag" : reOk ? "cell-ok" : ""}">
          <span class="cell-main ${reFlag ? "unf" : reOk ? "fav" : ""}">${p.sent.toFixed(2)}</span>
          <span class="sub">${fmtSgn(p.sentChg, 2)}${p.sentOut ? " ★" : ""}</span>
        </td>
        <td>${statusTag}</td>
      </tr>
    `;
  }).join("");
}

/* ---------- 5. SLIDE-OUT EXECUTIVE BRIEFING DRAWER ---------- */
function openDrawer(cid) {
  const p = (cid && Object.prototype.hasOwnProperty.call(BY_ID, cid)) ? BY_ID[cid] : null;
  if (!p) return;
  S.activeId = cid;
  renderAll();

  const statusLbl = p.tier === "priority" ? "Priority" : p.tier === "watch" ? "Watch" : "On track";
  document.getElementById("drTitle").textContent = p.name;
  document.getElementById("drSub").textContent = `${p.market} · ${p.units} units · ${p.type} · ${statusLbl}`;

  const signals = [];
  if (p.octNoiV < 0) {
    signals.push({ cls: p.octNoiVP <= -10 ? "" : "note", txt: `<b>Financials:</b> ${MON3} NOI ${fmtK(p.octNoiV)} (${fmtPct(p.octNoiVP)}); 12M ${fmtK(p.y1NoiV)} (${fmtPct(p.y1NoiVP)}). Revenue drove ${fmtK(p.octRevV)} of the ${MON3} variance (${p.flagsOctCount} flagged accounts in ${MON3}, ${p.flags1y} over 12 months).` });
  } else {
    signals.push({ cls: "fav", txt: `<b>Financials:</b> Beat budget by ${fmtK(p.octNoiV)} (${fmtPct(p.octNoiVP)}) in ${MON3} and ${fmtK(p.y1NoiV)} (${fmtPct(p.y1NoiVP)}) over 12M.` });
  }
  if (p.ar90 > 0) {
    signals.push({ cls: "", txt: `<b>Collections:</b> $${p.ar90.toLocaleString()} in 90+ day past-due rent ($${p.arTot.toLocaleString()} total past due).` });
  }
  if (p.occGap < 0 || (!p.noPeer && p.renGap <= -2.0)) {
    const renTxt = p.noPeer ? "no Kestrel peer" : `renewals ${p.ren.toFixed(1)}% (${fmtPts(p.renGap)} pts vs. peer)`;
    signals.push({ cls: p.occGap <= -1.0 ? "" : "note", txt: `<b>Market Position:</b> ${p.occ.toFixed(1)}% vs. ${p.mkt.toFixed(1)}% comps (${fmtPts(p.occGap)} pts); ${renTxt}.` });
  } else if (p.occGap >= 3.0) {
    signals.push({ cls: "fav", txt: `<b>Market Position:</b> ${p.occ.toFixed(1)}% occupancy (${fmtPts(p.occGap)} pts above local comps).` });
  }
  if (p.l2l < 8.5 || p.resp >= 2.6 || p.a2l < 70) {
    signals.push({ cls: p.resp >= 2.8 || p.a2l < 70 || p.l2l < 8.0 ? "" : "note", txt: `<b>Leasing:</b> ${p.l2l.toFixed(1)}% lead-to-lease (${p.a2l.toFixed(1)}% of applications) · ${p.resp.toFixed(1)} h response (${META.respAvg.toFixed(2)} h avg) · ${p.unleased} unleased (${p.vac} vac, ${p.ntc} notice).` });
  }
  if (p.filled < p.auth || p.woTech >= 20.5) {
    const seatTxt = p.filled < p.auth ? `<b>${esc(p.openRole)}</b> open ${p.monthsOpen}m (${p.filled}/${p.auth})` : `${p.filled}/${p.auth} filled`;
    signals.push({ cls: p.filled < p.auth || p.woTech >= 25 ? "" : "note", txt: `<b>Staffing:</b> ${seatTxt} · ${p.upf.toFixed(1)} units/staff · ${p.woTech.toFixed(1)} work orders per technician a month (${META.woMed.toFixed(1)} median).` });
  }
  if (p.maxAge > 7 || p.urgWo > 0 || p.repCpu1y >= 1000) {
    const bits = [];
    if (p.urgWo > 0) bits.push(`urgent ${esc(p.urgCat)} (${esc(p.urgId)})`);
    if (p.maxAge > 7) bits.push(`${p.maxAge}d aging ${esc(p.oldCat)} (${esc(p.oldId)})`);
    if (p.repCpu1y >= 1000) bits.push(`$${p.repCpu1y.toLocaleString()}/u 12M spend ($${META.repAvg.toLocaleString()} avg)`);
    signals.push({ cls: "", txt: `<b>Repairs:</b> ${p.openWo} open · ${bits.join(" · ")} · ${p.repAvg1y.toFixed(2)} d avg close.` });
  }
  if ((p.sentOut && p.sentChg < 0) || p.sent <= 3.15 || p.sentChg <= -0.25) {
    signals.push({ cls: p.sentOut || p.sent <= 3.15 ? "" : "note", txt: `<b>Resident Experience:</b> ${p.sent.toFixed(2)} / 5 (${fmtSgn(p.sentChg, 2)} YoY${p.sentOut ? ", beyond typical swings" : ""}) · ${p.negPct.toFixed(1)}% negative · #1 topic: ${esc(p.topTheme)}.` });
  } else if (p.sentOut && p.sentChg > 0) {
    signals.push({ cls: "fav", txt: `<b>Resident Experience:</b> Rebounded ${fmtSgn(p.sentChg, 2)} to ${p.sent.toFixed(2)} / 5 (beyond typical swings).` });
  }
  if (p.extra) {
    signals.push({ cls: "note", txt: `<b>Context:</b> ${esc(p.extra)}` });
  }

  document.getElementById("drBody").innerHTML = `
    <dl class="dl-grid">
      <div><dt>${MON3} / 12M NOI</dt><dd class="${p.octNoiV < 0 ? "unf" : "fav"}">${fmtK(p.octNoiV)}<span class="sub">12M ${fmtK(p.y1NoiV)}</span></dd></div>
      <div><dt>Occ vs. Mkt</dt><dd class="${p.occGap < 0 ? "unf" : "fav"}">${fmtPts(p.occGap)} pts<span class="sub">${p.occ.toFixed(1)}% vs ${p.mkt.toFixed(1)}%</span></dd></div>
      <div><dt>Leasing</dt><dd>${p.l2l.toFixed(1)}%<span class="sub">${p.resp.toFixed(1)}h · ${p.unleased} unls</span></dd></div>
      <div><dt>Staffing</dt><dd class="${p.filled < p.auth ? "unf" : ""}">${p.filled} / ${p.auth}<span class="sub">${p.woTech.toFixed(1)} WO/tech</span></dd></div>
      <div><dt>Repairs</dt><dd class="${p.maxAge > 7 || p.urgWo > 0 ? "unf" : ""}">${p.openWo} open<span class="sub">${p.maxAge}d max · $${p.repCpu1y.toLocaleString()}/u</span></dd></div>
      <div><dt>Rating</dt><dd class="${p.sent <= 3.15 || (p.sentOut && p.sentChg < 0) ? "unf" : p.sentOut && p.sentChg > 0 ? "fav" : ""}">${p.sent.toFixed(2)} / 5<span class="sub">${fmtSgn(p.sentChg, 2)} · ${esc(p.topTheme)}</span></dd></div>
    </dl>

    <div class="action-box ${p.tier === "priority" ? "alert" : ""}">
      <b>Next Step:</b> ${esc(p.agenda)}
    </div>

    <h3 class="dr-h3">Cross-Domain Signals</h3>
    ${signals.map(s => `<div class="note-card ${s.cls}">${s.txt}</div>`).join("")}

    <h3 class="dr-h3">Detail Pages</h3>
    <div class="dr-links">
      <a class="pill" href="financials.html?prop=${encodeURIComponent(p.id)}">Financials &rarr;</a>
      <a class="pill" href="market-position.html?prop=${encodeURIComponent(p.id)}">Market Position &rarr;</a>
      <a class="pill" href="leasing.html?prop=${encodeURIComponent(p.id)}">Leasing &rarr;</a>
      <a class="pill" href="team.html?prop=${encodeURIComponent(p.id)}">Staffing &rarr;</a>
      <a class="pill" href="service.html?prop=${encodeURIComponent(p.id)}">Repairs &amp; Service &rarr;</a>
      <a class="pill" href="residents.html?prop=${encodeURIComponent(p.id)}">Resident Experience &rarr;</a>
      <a class="pill" href="../property/${p.id}.html">${esc(p.name)} property page &rarr;</a>
    </div>
  `;

  document.getElementById("ovBackdrop").classList.add("open");
  const dr = document.getElementById("ovDrawer");
  dr.classList.add("open");
  dr.setAttribute("aria-hidden", "false");
  document.getElementById("drClose").focus();
}

function closeDrawer() {
  document.getElementById("ovBackdrop").classList.remove("open");
  const dr = document.getElementById("ovDrawer");
  dr.classList.remove("open");
  dr.setAttribute("aria-hidden", "true");
  S.activeId = null;
  renderAll();
}

function renderAll() {
  renderStrip();
  renderStage();
  renderMatrix();
}

/* ---------- 6. EVENTS ---------- */
(function fillMarkets() {
  const sel = document.getElementById("mktFilter");
  const mk = [...new Set(PROPS.map(p => p.market))].sort();
  sel.innerHTML = `<option value="ALL">All ${mk.length} Markets (${PROPS.length})</option>` +
    mk.map(m => `<option value="${esc(m)}">${esc(m)} (${PROPS.filter(p => p.market === m).length})</option>`).join("");
})();

const DOM_ORDER = Object.keys(DOMAINS);
document.getElementById("ovStrip").addEventListener("click", e => {
  const b = e.target.closest("button[data-dom]");
  if (!b || b.dataset.dom === S.dom) return;
  b.focus();
  S.dom = b.dataset.dom;
  renderAll();
});

document.getElementById("ovStrip").addEventListener("keydown", e => {
  const b = e.target.closest("button[data-dom]");
  if (!b) return;
  const i = DOM_ORDER.indexOf(b.dataset.dom);
  let next = -1;
  if (e.key === "ArrowRight") next = (i + 1) % DOM_ORDER.length;
  else if (e.key === "ArrowLeft") next = (i - 1 + DOM_ORDER.length) % DOM_ORDER.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = DOM_ORDER.length - 1;
  if (next < 0) return;
  e.preventDefault();
  S.dom = DOM_ORDER[next];
  renderAll();
});

document.getElementById("finWinPills").addEventListener("click", e => {
  const b = e.target.closest("button[data-win]");
  if (!b) return;
  S.win = b.dataset.win;
  document.querySelectorAll("#finWinPills .pill").forEach(x => {
    const on = x.dataset.win === S.win;
    x.classList.toggle("active", on);
    x.setAttribute("aria-pressed", String(on));
  });
  renderAll();
});

document.getElementById("mktFilter").addEventListener("change", e => {
  S.market = e.target.value;
  renderAll();
});

document.getElementById("mxFilterPills").addEventListener("click", e => {
  const b = e.target.closest("button[data-f]");
  if (!b) return;
  S.filter = b.dataset.f;
  document.querySelectorAll("#mxFilterPills .pill").forEach(x => {
    const on = x.dataset.f === S.filter;
    x.classList.toggle("active", on);
    x.setAttribute("aria-pressed", String(on));
  });
  renderMatrix();
});

document.getElementById("ovReset").addEventListener("click", () => {
  S.dom = "fin"; S.win = "oct"; S.market = "ALL"; S.filter = "all"; S.sortKey = "noi"; S.sortDir = "asc";
  document.getElementById("mktFilter").value = "ALL";
  document.querySelectorAll("#finWinPills .pill").forEach(x => {
    const on = x.dataset.win === "oct";
    x.classList.toggle("active", on); x.setAttribute("aria-pressed", String(on));
  });
  document.querySelectorAll("#mxFilterPills .pill").forEach(x => {
    const on = x.dataset.f === "all";
    x.classList.toggle("active", on); x.setAttribute("aria-pressed", String(on));
  });
  renderAll();
});

document.querySelectorAll("#mxTable thead th").forEach(th => {
  th.querySelector("button.sbtn").addEventListener("click", () => {
    const k = th.dataset.k;
    if (S.sortKey === k) S.sortDir = S.sortDir === "asc" ? "desc" : "asc";
    else { S.sortKey = k; S.sortDir = "asc"; }
    renderMatrix();
  });
});

document.body.addEventListener("click", e => {
  const openEl = e.target.closest("[data-open]");
  if (openEl) { openDrawer(openEl.dataset.open); return; }
  const row = e.target.closest("#mxBody tr[data-id]");
  if (row && !e.target.closest("a, button")) { openDrawer(row.dataset.id); }
});

document.body.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") {
    const openEl = e.target.closest("g[data-open]");
    if (openEl) { e.preventDefault(); openDrawer(openEl.dataset.open); }
  }
  if (e.key === "Escape" && document.getElementById("ovDrawer").classList.contains("open")) closeDrawer();
});

document.getElementById("drClose").addEventListener("click", closeDrawer);
document.getElementById("ovBackdrop").addEventListener("click", closeDrawer);

const dlg = document.getElementById("scopeDlg");
document.getElementById("openScope").addEventListener("click", () => dlg.showModal());
document.getElementById("closeScope").addEventListener("click", () => dlg.close());

renderAll();
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && Object.prototype.hasOwnProperty.call(BY_ID, initProp)) openDrawer(initProp);
