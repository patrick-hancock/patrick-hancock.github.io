document.getElementById("openScope").addEventListener("click", () => document.getElementById("scopeDlg").showModal());

// Every figure comes from the page's data block (service-data), built from the view data by views/regional/wire_service.py.
const RS_DATA = JSON.parse(document.getElementById("service-data").textContent);
const RS_META = RS_DATA.meta;
const RS_PROPS = RS_DATA.props;
const RS_OPEN = RS_DATA.open;
const RS_FLOWS = RS_DATA.flows;
const RS_SPEND = RS_DATA.spend;
const RS_PROP_SPEND = RS_DATA.propSpend;
const RS_VOL = RS_DATA.vol;
const RS_COMP = RS_DATA.comp;
// The five spend series keep their approved names and colours; the build stops if the five largest spend categories in the data change.
const RS_CATS6 = ["Heating and cooling", "Plumbing", "Appliance", "Flooring and paint", "Roof leak", `Other ${RS_META.otherN} categories`];
const CAT_COL6 = ["#3E5C6E", "#4F8A7B", "#C28B37", "#8E6E53", "#B5532F", "#B0A48E"];
const OPEN_PAL = ["#3E5C6E", "#4F8A7B", "#C28B37", "#8E6E53", "#7A5C75", "#B5532F", "#6D837B", "#B0A48E"];

let curTab = "open";
let curProp = "ALL";
let curTf = "1y";
let curOpenCat = null;
let curSkCat = null;
let curSpendCat = null;
let expProps = new Set();

const fmtK = v => v >= 1000 ? "$" + (v >= 10000 ? Math.round(v/1000).toLocaleString() : (v/1000).toFixed(1)) + "K" : "$" + Math.round(v).toLocaleString();
const fmtUsd = v => "$" + Math.round(v).toLocaleString();
const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

const propSel = document.getElementById("rsProp");
propSel.innerHTML = `<option value="ALL">All ${RS_PROPS.length} communities</option>` + RS_PROPS.map(p => `<option value="${p.id}">${esc(p.name)} (${p.market})</option>`).join("");
propSel.addEventListener("change", () => { curProp = propSel.value; curOpenCat = null; renderAll(); });
document.getElementById("rsReset").addEventListener("click", () => { curProp = "ALL"; propSel.value = "ALL"; curOpenCat = null; curSkCat = null; curSpendCat = null; renderAll(); });
document.getElementById("rsClearCat").addEventListener("click", () => { curOpenCat = null; renderOpen(); });

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    curTab = btn.dataset.tab;
    document.querySelectorAll(".tab-btn").forEach(b => b.setAttribute("aria-selected", b === btn ? "true" : "false"));
    document.querySelectorAll(".tab-panel").forEach(p => p.hidden = p.dataset.panel !== curTab);
    document.getElementById("rsTfWrap").style.display = curTab === "perf" ? "flex" : "none";
    renderAll();
  });
});
document.getElementById("rsTfWrap").style.display = "none";

document.querySelectorAll("#rsTfPills .pill").forEach(btn => {
  btn.addEventListener("click", () => {
    curTf = btn.dataset.tf;
    document.querySelectorAll("#rsTfPills .pill").forEach(b => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderAll();
  });
});

function renderStrip() {
  const openRows = curProp === "ALL" ? RS_OPEN : RS_OPEN.filter(r => r.cid === curProp);
  const urgent = openRows.filter(r => r.prio === "urgent").length;
  const awaiting = openRows.filter(r => r.status === "awaiting_parts" || r.status === "on_hold").length;
  const compRows = RS_COMP[curTf][curProp] || [];
  const totComp = compRows.reduce((s, r) => s + r.n, 0);
  const wDays = compRows.reduce((s, r) => s + r.n * r.avg, 0);
  const avgDays = totComp ? (wDays / totComp).toFixed(2) : "—";
  const spObj = RS_SPEND[curTf][curProp];
  const totSpend = spObj.tot.reduce((s, v) => s + v, 0);
  const units = curProp === "ALL" ? RS_META.units : RS_PROPS.find(p => p.id === curProp).units;
  const tfLbl = {"7d":"7 Days","1m":"1 Month","1q":"1 Quarter","1y":"1 Year"}[curTf];

  document.getElementById("rsStrip").innerHTML = `
    <div class="ed-k">
      <span class="ed-k-lbl">Open Work Orders</span>
      <span class="ed-k-val">${openRows.length}</span>
      <span class="ed-k-sub">${urgent} urgent · ${awaiting} awaiting parts or on hold</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">Completed (${tfLbl})</span>
      <span class="ed-k-val">${totComp.toLocaleString()}</span>
      <span class="ed-k-sub">${spObj.span}</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">Avg Days to Close (${tfLbl})</span>
      <span class="ed-k-val">${avgDays} d</span>
      <span class="ed-k-sub">mean opened-to-closed time</span>
    </div>
    <div class="ed-k">
      <span class="ed-k-lbl">Repair Spend (${tfLbl})</span>
      <span class="ed-k-val">${fmtK(totSpend)}</span>
      <span class="ed-k-sub">${fmtUsd(totSpend / units)} per unit · Account 5200</span>
    </div>
  `;
}

function renderOpen() {
  const rows = curProp === "ALL" ? RS_OPEN : RS_OPEN.filter(r => r.cid === curProp);
  const b0 = rows.filter(r => r.days <= 2).length;
  const b1 = rows.filter(r => r.days >= 3 && r.days <= 7).length;
  const b2 = rows.filter(r => r.days > 7).length;
  const tot = rows.length || 1;
  document.getElementById("rsAging").innerHTML = `
    <div class="age-bar">
      ${b0 ? `<div class="age-seg" style="flex:${b0};background:#0F6E56;color:#FAF7F0" title="${b0} at 0–2 days">${b0}</div>` : ""}
      ${b1 ? `<div class="age-seg" style="flex:${b1};background:#C28B37;color:#FAF7F0" title="${b1} at 3–7 days">${b1}</div>` : ""}
      ${b2 ? `<div class="age-seg" style="flex:${b2};background:#B5532F;color:#FAF7F0" title="${b2} over 7 days">${b2}</div>` : ""}
    </div>
    <ul class="legend-row" style="margin:0 0 12px">
      <li><span class="sw" style="background:#0F6E56"></span>0–2 days: <b>${b0}</b></li>
      <li><span class="sw" style="background:#C28B37"></span>3–7 days: <b>${b1}</b></li>
      <li><span class="sw" style="background:#B5532F"></span>Over 7 days: <b style="color:var(--flag-text)">${b2}</b></li>
    </ul>
  `;

  const counts = {};
  rows.forEach(r => counts[r.cat] = (counts[r.cat] || 0) + 1);
  const cats = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  let ang = -Math.PI / 2;
  const cx = 98, cy = 98, R1 = 86, R2 = 52;
  let paths = "";
  cats.forEach(([cat, n], i) => {
    const frac = n / (rows.length || 1);
    const a2 = ang + frac * Math.PI * 2;
    const x1 = cx + R1 * Math.cos(ang), y1 = cy + R1 * Math.sin(ang);
    const x2 = cx + R1 * Math.cos(a2), y2 = cy + R1 * Math.sin(a2);
    const ix1 = cx + R2 * Math.cos(a2), iy1 = cy + R2 * Math.sin(a2);
    const ix2 = cx + R2 * Math.cos(ang), iy2 = cy + R2 * Math.sin(ang);
    const large = frac > 0.5 ? 1 : 0;
    const col = OPEN_PAL[i % OPEN_PAL.length];
    const op = curOpenCat && curOpenCat !== cat ? 0.25 : 1;
    paths += `<path class="donut-seg" data-cat="${esc(cat)}" d="M${x1.toFixed(1)},${y1.toFixed(1)} A${R1},${R1} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} L${ix1.toFixed(1)},${iy1.toFixed(1)} A${R2},${R2} 0 ${large} 0 ${ix2.toFixed(1)},${iy2.toFixed(1)} Z" fill="${col}" opacity="${op}"><title>${esc(cat)}: ${n}</title></path>`;
    ang = a2;
  });
  document.getElementById("rsDonut").innerHTML = `
    <svg class="donut-svg" viewBox="0 0 196 196" role="img" aria-label="Open orders by category">
      ${paths}
      <text x="98" y="95" text-anchor="middle" style="font:600 24px var(--serif);fill:var(--ink)">${rows.length}</text>
      <text x="98" y="113" text-anchor="middle" style="font:500 11px var(--font);fill:var(--ink-2)">open orders</text>
    </svg>
  `;
  document.getElementById("rsTiles").innerHTML = cats.map(([cat, n], i) => `
    <button type="button" class="cat-tile ${curOpenCat === cat ? "active" : ""}" data-cat="${esc(cat)}">
      <span><span class="sw" style="background:${OPEN_PAL[i % OPEN_PAL.length]};margin-right:5px"></span>${esc(cat)}</span>
      <b class="num">${n}</b>
    </button>
  `).join("");

  document.querySelectorAll("#rsDonut .donut-seg, #rsTiles .cat-tile").forEach(el => {
    el.addEventListener("click", () => {
      curOpenCat = curOpenCat === el.dataset.cat ? null : el.dataset.cat;
      renderOpen();
    });
  });

  const filt = curOpenCat ? rows.filter(r => r.cat === curOpenCat) : rows;
  document.getElementById("rsClearCat").hidden = !curOpenCat;
  document.getElementById("rsSideTitle").textContent = curOpenCat ? `Open Orders · ${curOpenCat}` : "Actionable Open Work Orders";
  document.getElementById("rsQueueMeta").textContent = `Showing ${filt.length} open work order${filt.length === 1 ? "" : "s"} as of ${RS_META.snapShort}`;
  const stLbl = {open: "Open", in_progress: "In Progress", awaiting_parts: "Awaiting Parts", on_hold: "On Hold"};
  const shortCat = c => c === "Doors, locks and windows" ? "Doors & locks" : (c === "Heating and cooling" ? "Heating & cooling" : (c === "Flooring and paint" ? "Flooring & paint" : c));
  document.getElementById("rsQueue").innerHTML = filt.length ? filt.map(r => `
    <tr>
      <td class="num nw"><b>${esc(r.id)}</b></td>
      <td class="nw">${esc(r.name)}</td>
      <td class="nw">${esc(shortCat(r.cat))}</td>
      <td class="nw"><span class="tag ${r.prio === "urgent" ? "flag" : "note"}">${esc(r.prio)}</span></td>
      <td class="num nw">${r.days} d</td>
      <td class="nw">${stLbl[r.status] || r.status}</td>
    </tr>
  `).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--ink-2);padding:16px">No open orders match this filter.</td></tr>`;
}

function renderSankey() {
  // Clean 3-column full-width flow with dedicated label gutters & solid paper pills so words ALWAYS sit cleanly in front of lines
  const rows = RS_FLOWS[curProp] || [];
  const W = 1140, H = 370;
  const x0 = 150, x1 = 490, x2 = 910, barW = 14;
  const topY = 36, botY = H - 18, availH = botY - topY;
  const total = rows.reduce((s, r) => s + r.tot, 0) || 1;

  // Outcome nodes on right: Complete, Active Open (in progress / open / awaiting parts / on hold), Cancelled
  const totComp = rows.reduce((s, r) => s + r.complete, 0);
  const totAct = rows.reduce((s, r) => s + r.open + r.in_progress + r.awaiting_parts + r.on_hold, 0);
  const totCanc = rows.reduce((s, r) => s + r.cancel, 0);
  const outs = [
    {key: "complete", label: "Completed", val: totComp, col: "#0F6E56"},
    {key: "active", label: "Still Open / Active", val: totAct, col: "#C28B37"},
    {key: "cancel", label: "Cancelled", val: totCanc, col: "#B5532F"},
  ].filter(o => o.val > 0);

  const gapC = 6;
  const scaleC = (availH - gapC * (rows.length - 1)) / total;
  let cy = topY;
  const catNodes = rows.map((r, i) => {
    const h = Math.max(10, r.tot * scaleC);
    const node = {...r, y: cy, h, col: OPEN_PAL[i % OPEN_PAL.length]};
    cy += h + gapC;
    return node;
  });
  const actualBottom = cy - gapC;
  const leftH = actualBottom - topY;

  const gapO = 18;
  const minH = 22;
  const rawOutH = outs.map(o => Math.max(minH, o.val / total * (leftH - gapO * (outs.length - 1))));
  const sumOutH = rawOutH.reduce((s, v) => s + v, 0) + gapO * (outs.length - 1);
  const outScale = (leftH - gapO * (outs.length - 1)) / rawOutH.reduce((s, v) => s + v, 0);
  let oy = topY;
  const outNodes = outs.map((o, i) => {
    const h = Math.max(16, rawOutH[i] * outScale);
    const node = {...o, y: oy, h, curY: oy};
    oy += h + gapO;
    return node;
  });

  let ribbons = "";
  let nodesSvg = "";
  let labelsSvg = "";

  // Column headers
  labelsSvg += `<text x="${x0}" y="18" style="font:600 11px var(--font);letter-spacing:.06em;text-transform:uppercase;fill:var(--ink-2)">1. RECEIVED</text>`;
  labelsSvg += `<text x="${x1 + barW/2}" y="18" text-anchor="middle" style="font:600 11px var(--font);letter-spacing:.06em;text-transform:uppercase;fill:var(--ink-2)">2. REPAIR CATEGORY</text>`;
  labelsSvg += `<text x="${x2 + barW}" y="18" text-anchor="end" style="font:600 11px var(--font);letter-spacing:.06em;text-transform:uppercase;fill:var(--ink-2)">3. OUTCOME (${RS_META.snapMd.toUpperCase()})</text>`;

  // Left node
  nodesSvg += `<rect x="${x0}" y="${topY}" width="${barW}" height="${leftH}" fill="#2B2A27" rx="1"/>`;
  labelsSvg += pillLabel(x0 - 10, topY + leftH/2, `All Received`, `${total.toLocaleString()}`, "end");

  let leftCur = topY;
  catNodes.forEach(c => {
    const lh = (c.tot / total) * leftH;
    const dim = curSkCat && curSkCat !== c.cat;
    const op = dim ? 0.08 : 0.34;
    // Ribbon Left -> Cat
    const mx1 = (x0 + barW + x1) / 2;
    ribbons += `<path class="sk-ribbon" d="M${x0+barW},${leftCur.toFixed(1)} C${mx1},${leftCur.toFixed(1)} ${mx1},${c.y.toFixed(1)} ${x1},${c.y.toFixed(1)} L${x1},${(c.y+c.h).toFixed(1)} C${mx1},${(c.y+c.h).toFixed(1)} ${mx1},${(leftCur+lh).toFixed(1)} ${x0+barW},${(leftCur+lh).toFixed(1)} Z" fill="${c.col}" opacity="${op}"/>`;
    leftCur += lh;

    // Cat node
    nodesSvg += `<rect class="sk-node" data-cat="${esc(c.cat)}" x="${x1}" y="${c.y.toFixed(1)}" width="${barW}" height="${c.h.toFixed(1)}" fill="${c.col}" opacity="${dim ? 0.35 : 1}" rx="1"><title>${esc(c.cat)}: ${c.tot.toLocaleString()}</title></rect>`;

    // Ribbons Cat -> Outcomes
    const parts = [
      {key: "complete", v: c.complete},
      {key: "active", v: c.open + c.in_progress + c.awaiting_parts + c.on_hold},
      {key: "cancel", v: c.cancel},
    ];
    let cCur = c.y;
    const mx2 = (x1 + barW + x2) / 2;
    parts.forEach(pt => {
      if (!pt.v) return;
      const oNode = outNodes.find(o => o.key === pt.key);
      if (!oNode) return;
      const ch = (pt.v / c.tot) * c.h;
      const oh = Math.max(1.5, (pt.v / oNode.val) * oNode.h);
      ribbons += `<path class="sk-ribbon" d="M${x1+barW},${cCur.toFixed(1)} C${mx2},${cCur.toFixed(1)} ${mx2},${oNode.curY.toFixed(1)} ${x2},${oNode.curY.toFixed(1)} L${x2},${(oNode.curY+oh).toFixed(1)} C${mx2},${(oNode.curY+oh).toFixed(1)} ${mx2},${(cCur+ch).toFixed(1)} ${x1+barW},${(cCur+ch).toFixed(1)} Z" fill="${oNode.col}" opacity="${dim ? 0.06 : 0.28}"/>`;
      cCur += ch;
      oNode.curY += oh;
    });

    // Crisp pill badge placed cleanly IN FRONT of ribbons (center-right of category bar)
    const activeTxt = (c.open + c.in_progress + c.awaiting_parts + c.on_hold);
    labelsSvg += pillLabel(x1 + barW + 10, c.y + c.h/2, c.cat, `${c.tot.toLocaleString()}` + (activeTxt ? ` (${activeTxt} open)` : ""), "start", dim);
  });

  outNodes.forEach(o => {
    nodesSvg += `<rect x="${x2}" y="${o.y.toFixed(1)}" width="${barW}" height="${o.h.toFixed(1)}" fill="${o.col}" rx="1"/>`;
    const pct = (o.val / total * 100).toFixed(1) + "%";
    labelsSvg += pillLabel(x2 + barW + 10, o.y + o.h/2, o.label, `${o.val.toLocaleString()} (${pct})`, "start", false);
  });

  document.getElementById("rsSankey").innerHTML = `
    <svg class="ch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Work order flow from received to category and outcome">
      <g>${ribbons}</g>
      <g>${nodesSvg}</g>
      <g>${labelsSvg}</g>
    </svg>
  `;
  document.querySelectorAll("#rsSankey .sk-node").forEach(n => {
    n.addEventListener("click", () => {
      curSkCat = curSkCat === n.dataset.cat ? null : n.dataset.cat;
      renderSankey();
    });
  });
}

function pillLabel(x, y, title, val, anchor, dim) {
  const text = `${title} · ${val}`;
  const approxW = text.length * 6.5 + 14;
  const rx = anchor === "end" ? x - approxW : x;
  const tx = anchor === "end" ? x - 7 : x + 7;
  const op = dim ? 0.45 : 1;
  return `<g opacity="${op}">
    <rect x="${rx.toFixed(1)}" y="${(y - 10).toFixed(1)}" width="${approxW.toFixed(1)}" height="20" rx="2" fill="#FAF7F0" fill-opacity="0.95" stroke="#DDD6C5" stroke-width="1"/>
    <text x="${tx.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" style="font:600 11.5px var(--font);fill:#2B2A27">${esc(title)} <tspan style="font-weight:400;fill:#5E5A51">${esc(val)}</tspan></text>
  </g>`;
}

function renderPerf() {
  const sp = RS_SPEND[curTf][curProp];
  const totAll = sp.tot.reduce((s, v) => s + v, 0) || 1;
  document.getElementById("rsSpendMeta").textContent = `${sp.span} · Total ${fmtUsd(totAll)}`;

  // Category filter pills
  document.getElementById("rsCatLeg").innerHTML = RS_CATS6.map((c, i) => `
    <button type="button" class="cat-pill-btn ${curSpendCat === i ? "active" : ""}" data-ci="${i}">
      <span class="sw" style="background:${CAT_COL6[i]}"></span>${esc(c)}
    </button>
  `).join("");
  document.querySelectorAll("#rsCatLeg .cat-pill-btn").forEach(b => {
    b.addEventListener("click", () => {
      const idx = +b.dataset.ci;
      curSpendCat = curSpendCat === idx ? null : idx;
      renderPerf();
    });
  });

  // Spend chart: stacked columns (or horizontal category bars for 1m since 1m is a single month total)
  if (curTf === "1m") {
    const maxV = Math.max(...sp.tot, 1);
    document.getElementById("rsSpendSvg").innerHTML = `<p class="status-txt" style="margin-bottom:8px">One-month ledger totals by repair category (${RS_META.month}):</p>`;
  } else {
    const pts = sp.pts;
    const W = 540, H = 220, L = 52, R = 10, T = 14, B = 28;
    const tots = pts.map(p => curSpendCat !== null ? p.v[curSpendCat] : p.v.reduce((s, v) => s + v, 0));
    const mx = Math.max(...tots, 1) * 1.12;
    const Y = v => T + (H - T - B) * (1 - v / mx);
    const bw = (W - L - R) / pts.length;
    let svg = "";
    for (let t = 0; t <= 4; t++) {
      const v = mx * t / 4;
      svg += `<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#DDD6C5"/>`;
      svg += `<text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" style="font:11px var(--font);fill:#5E5A51">${fmtK(v)}</text>`;
    }
    pts.forEach((p, i) => {
      const x = L + i * bw + Math.max(2, bw * 0.14);
      const w = Math.max(6, bw * 0.72);
      let acc = 0;
      p.v.forEach((val, ci) => {
        if (curSpendCat !== null && curSpendCat !== ci) return;
        const y0 = Y(acc + val), y1 = Y(acc);
        svg += `<rect x="${x.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0, y1 - y0).toFixed(1)}" fill="${CAT_COL6[ci]}"><title>${p.l} · ${RS_CATS6[ci]}: ${fmtUsd(val)}</title></rect>`;
        acc += val;
      });
      if (pts.length <= 12 || i % 2 === 0 || i === pts.length - 1) {
        svg += `<text x="${(x + w/2).toFixed(1)}" y="${H - 8}" text-anchor="middle" style="font:10.5px var(--font);fill:#5E5A51">${esc(p.l)}</text>`;
      }
    });
    document.getElementById("rsSpendSvg").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Repair spend by category">${svg}</svg>`;
  }

  // Category spend breakdown showing WHICH categories and WHERE (top property) it is happening
  const maxCat = Math.max(...sp.tot, 1);
  const rowsHtml = RS_CATS6.map((c, i) => {
    const amt = sp.tot[i];
    const pct = (amt / totAll * 100).toFixed(0) + "%";
    let topWhere = "";
    if (curProp === "ALL") {
      let bestP = null, bestV = -1;
      for (const p of RS_PROPS) {
        const v = RS_PROP_SPEND[curTf][p.id][i];
        if (v > bestV) { bestV = v; bestP = p.name; }
      }
      topWhere = `Top: ${bestP} (${fmtK(bestV)})`;
    } else {
      topWhere = `${pct} of property spend`;
    }
    return `<div class="cat-bar-row ${curSpendCat === i ? "active" : ""}" data-ci="${i}">
      <span><span class="sw" style="background:${CAT_COL6[i]};margin-right:6px"></span>${esc(c)}</span>
      <div class="cat-trk"><div class="cat-fill" style="width:${(amt/maxCat*100).toFixed(1)}%;background:${CAT_COL6[i]}"></div></div>
      <span class="num" style="text-align:right;font-weight:600">${fmtK(amt)} <span style="font-weight:400;color:var(--ink-2)">(${pct})</span></span>
      <span style="font-size:11.5px;color:var(--ink-2);text-align:right">${esc(topWhere)}</span>
    </div>`;
  }).join("");
  document.getElementById("rsSpendBreakdown").innerHTML = `<div class="cat-bar-list">${rowsHtml}</div>`;
  document.querySelectorAll("#rsSpendBreakdown .cat-bar-row").forEach(r => {
    r.addEventListener("click", () => {
      const idx = +r.dataset.ci;
      curSpendCat = curSpendCat === idx ? null : idx;
      renderPerf();
    });
  });

  // Volume vs Prior Year: BAR (current) + LINE (prior year)
  const vol = RS_VOL[curTf][curProp];
  const vpts = vol.pts;
  const curSum = vpts.reduce((s, p) => s + p.c, 0);
  const priSum = vpts.reduce((s, p) => s + p.p, 0);
  const diffPct = priSum ? ((curSum - priSum) / priSum * 100) : 0;
  const sign = diffPct >= 0 ? "+" : "−";
  document.getElementById("rsVolLeg").innerHTML = `
    <li><span class="sw" style="background:#3E5C6E"></span>Current (${vol.span}): <b>${curSum.toLocaleString()}</b></li>
    <li><span class="sw" style="background:#B5532F;height:3px"></span>Same dates last year: <b>${priSum.toLocaleString()}</b></li>
  `;
  const W = 540, H = 220, L = 42, R = 12, T = 14, B = 28;
  const mxV = Math.max(...vpts.flatMap(p => [p.c, p.p]), 1) * 1.15;
  const Yv = v => T + (H - T - B) * (1 - v / mxV);
  const bw = (W - L - R) / vpts.length;
  let vsvg = "";
  for (let t = 0; t <= 4; t++) {
    const v = mxV * t / 4;
    vsvg += `<line x1="${L}" x2="${W-R}" y1="${Yv(v).toFixed(1)}" y2="${Yv(v).toFixed(1)}" stroke="#DDD6C5"/>`;
    vsvg += `<text x="${L-6}" y="${(Yv(v)+4).toFixed(1)}" text-anchor="end" style="font:11px var(--font);fill:#5E5A51">${Math.round(v)}</text>`;
  }
  const linePts = [];
  vpts.forEach((p, i) => {
    const x = L + i * bw + Math.max(1, bw * 0.16);
    const w = Math.max(4, bw * 0.68);
    const cx = L + i * bw + bw / 2;
    vsvg += `<rect x="${x.toFixed(1)}" y="${Yv(p.c).toFixed(1)}" width="${w.toFixed(1)}" height="${(H - B - Yv(p.c)).toFixed(1)}" fill="#3E5C6E" opacity="0.82"><title>${p.l}: ${p.c} orders (last year: ${p.p})</title></rect>`;
    linePts.push(`${cx.toFixed(1)},${Yv(p.p).toFixed(1)}`);
    const showLbl = vpts.length <= 12 || i % 5 === 0 || i === vpts.length - 1;
    if (showLbl) {
      vsvg += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" style="font:10.5px var(--font);fill:#5E5A51">${esc(p.l)}</text>`;
    }
  });
  vsvg += `<polyline fill="none" stroke="#B5532F" stroke-width="2.2" points="${linePts.join(" ")}"/>`;
  if (vpts.length <= 12) {
    vpts.forEach((p, i) => {
      const cx = L + i * bw + bw / 2;
      vsvg += `<circle cx="${cx.toFixed(1)}" cy="${Yv(p.p).toFixed(1)}" r="3.5" fill="#FAF7F0" stroke="#B5532F" stroke-width="2"><title>Last year ${p.l}: ${p.p}</title></circle>`;
    });
  }
  document.getElementById("rsVolSvg").innerHTML = `<svg class="ch-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Work order volume vs prior year">${vsvg}</svg>`;
  document.getElementById("rsVolNote").textContent = `${vol.grain === "day" ? "Daily" : "Monthly"} work orders received: ${sign}${Math.abs(diffPct).toFixed(1)}% vs. the same dates last year.`;

  // Completed orders & technicians table
  const comps = RS_COMP[curTf][curProp] || [];
  document.getElementById("rsTechMeta").textContent = `${sp.span} · Click any community row to expand technician breakdown`;
  let tbody = "";
  comps.forEach(p => {
    const openNow = RS_OPEN.filter(r => r.cid === p.id).length;
    const isExp = expProps.has(p.id) || curProp !== "ALL";
    tbody += `<tr class="prop-row" data-pid="${p.id}" style="cursor:pointer">
      <td><button type="button" class="exp-btn" aria-expanded="${isExp}">${isExp ? "−" : "+"}</button><b>${esc(p.name)}</b> <span class="sub" style="display:inline;margin-left:4px">${esc(p.market)}</span></td>
      <td class="num"><b>${p.n.toLocaleString()}</b></td>
      <td class="num">${p.avg.toFixed(2)} d</td>
      <td class="num">${fmtUsd(p.spend)}</td>
      <td class="num">${fmtUsd(p.spend / p.units)}</td>
      <td class="num">${openNow}</td>
    </tr>`;
    if (isExp) {
      p.techs.forEach(t => {
        tbody += `<tr class="tech-row">
          <td>Technician ${esc(t.id)}</td>
          <td class="num">${t.n.toLocaleString()}</td>
          <td class="num">${t.avg.toFixed(2)} d</td>
          <td class="num">—</td><td class="num">—</td><td class="num">—</td>
        </tr>`;
      });
    }
  });
  document.getElementById("rsTechBody").innerHTML = tbody || `<tr><td colspan="6" style="text-align:center;color:var(--ink-2);padding:16px">No completed orders in this timeframe.</td></tr>`;
  document.querySelectorAll("#rsTechBody .prop-row").forEach(tr => {
    tr.addEventListener("click", () => {
      const id = tr.dataset.pid;
      if (expProps.has(id)) expProps.delete(id); else expProps.add(id);
      renderPerf();
    });
  });
}

function renderAll() {
  renderStrip();
  if (curTab === "open") { renderOpen(); renderSankey(); }
  else { renderPerf(); }
}
const initProp = (typeof window !== "undefined" && window.location && typeof URLSearchParams !== "undefined")
  ? new URLSearchParams(window.location.search).get("prop")
  : null;
if (initProp && RS_PROPS.some(p => p.id === initProp)) {
  curProp = initProp;
  propSel.value = initProp;
}
renderAll();
