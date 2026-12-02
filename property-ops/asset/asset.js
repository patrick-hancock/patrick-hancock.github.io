/* Asset Manager View v2 — Zero-Dependency Interactive Controller
   Supports: Period Switcher (YTD/12M/Oct), Asset-Type Filters, Sortable Tables,
   Single Prototype-Safe Slide-Over Briefing Drawer, WAI-ARIA Tabs, GL Matrix Mode Toggle,
   71-Project CapEx Filter/Expand, and Scope & Notes <dialog>. */
(function () {
  "use strict";

  var hasOwn = Object.prototype.hasOwnProperty;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtUsdk(v, signed) {
    if (v == null || isNaN(v)) return "n/a";
    var n = Number(v);
    if (Math.abs(n) < 500) n = 0;
    var sign = n < 0 ? "-" : (signed && n > 0 ? "+" : "");
    var a = Math.abs(n);
    var body = a >= 1e6 ? "$" + (a / 1e6).toFixed(2) + "M" : "$" + Math.round(a / 1e3) + "K";
    return sign + body;
  }

  function fmtPct(v, signed) {
    if (v == null || isNaN(v)) return "n/a";
    var n = Number(v);
    if (Math.abs(n) < 0.05) n = 0;
    var sign = signed && n > 0 ? "+" : "";
    return sign + n.toFixed(1) + "%";
  }

  function fmtPts(v, signed) {
    if (v == null || isNaN(v)) return "n/a";
    var n = Number(v);
    if (Math.abs(n) < 0.05) n = 0;
    var sign = signed && n > 0 ? "+" : "";
    return sign + n.toFixed(1) + " pts";
  }

  function parsePayload() {
    var el = document.getElementById("am-data");
    if (!el) return null;
    try {
      return JSON.parse(el.textContent || "{}");
    } catch (_e) {
      return null;
    }
  }

  var DATA = parsePayload() || {};
  var propMap = Object.create(null);
  var cardMap = Object.create(null);
  var groupMap = Object.create(null);

  if (Array.isArray(DATA.props)) {
    for (var i = 0; i < DATA.props.length; i++) {
      var p = DATA.props[i];
      if (p && typeof p.cid === "string") propMap[p.cid] = p;
    }
  }
  if (Array.isArray(DATA.cards)) {
    for (var j = 0; j < DATA.cards.length; j++) {
      var c = DATA.cards[j];
      if (c && typeof c.key === "string") cardMap[c.key] = c;
    }
  }
  if (DATA.groups && typeof DATA.groups === "object") {
    var gkeys = Object.keys(DATA.groups);
    for (var g = 0; g < gkeys.length; g++) {
      groupMap[gkeys[g]] = DATA.groups[gkeys[g]];
    }
  }

  /* ---------------------------------------------------------------- Single Accessible Slide-Over Drawer */
  var drawer = document.getElementById("amDrawer");
  var backdrop = document.getElementById("amBackdrop");
  var drTitle = document.getElementById("amDrawerTitle");
  var drSub = document.getElementById("amDrawerSub");
  var drBody = document.getElementById("amDrawerBody");
  var drClose = document.getElementById("amDrawerClose");
  var lastTrigger = null;

  function openDrawer(title, sub, htmlBody, triggerEl) {
    if (!drawer || !backdrop || !drTitle || !drSub || !drBody) return;
    lastTrigger = triggerEl || document.activeElement;
    drTitle.textContent = title;
    drSub.textContent = sub || "";
    drBody.innerHTML = htmlBody;
    backdrop.hidden = false;
    backdrop.classList.add("open");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    if (drClose) drClose.focus();
  }

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("open");
    backdrop.hidden = true;
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  if (drClose) drClose.addEventListener("click", closeDrawer);
  if (backdrop) backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && drawer && drawer.classList.contains("open")) {
      ev.preventDefault();
      closeDrawer();
    }
  });

  function renderCardHtml(c, includeLinks) {
    var badgeCls = c.verdict === "cause" ? "flag" : (c.verdict === "not_a_cause" ? "ok" : "note");
    var html = [];
    html.push('<p style="margin:0 0 8px"><span class="ed-tag ' + badgeCls + '">' + esc(c.verdictLbl) + '</span> <span class="ed-muted">' + esc(c.ctype) + " &middot; " + esc(c.win) + "</span></p>");
    html.push('<p style="margin:0 0 12px;font-size:13.5px;line-height:1.48">' + esc(c.claim) + "</p>");

    if (Array.isArray(c.gaps) && c.gaps.length) {
      html.push('<div class="am-dr-sec"><h3>What moved</h3><ul>');
      for (var i = 0; i < c.gaps.length; i++) {
        html.push("<li>" + esc(c.gaps[i]) + "</li>");
      }
      html.push("</ul></div>");
    }
    if (Array.isArray(c.ev) && c.ev.length) {
      html.push('<div class="am-dr-sec"><h3>Evidence checked</h3><ul>');
      for (var k = 0; k < c.ev.length; k++) {
        html.push("<li>" + esc(c.ev[k]) + "</li>");
      }
      html.push("</ul></div>");
    }
    if (Array.isArray(c.alts) && c.alts.length) {
      html.push('<div class="am-dr-sec"><h3>Other explanations checked</h3><ul>');
      for (var a = 0; a < c.alts.length; a++) {
        html.push("<li>" + esc(c.alts[a].q) + " <b>" + esc(c.alts[a].r) + "</b></li>");
      }
      html.push("</ul></div>");
    }
    if (Array.isArray(c.acts) && c.acts.length) {
      html.push('<div class="am-dr-sec"><h3>Next step by role</h3><dl>');
      for (var r = 0; r < c.acts.length; r++) {
        html.push("<dt>" + esc(c.acts[r].role) + "</dt><dd>" + esc(c.acts[r].text) + "</dd>");
      }
      html.push("</dl></div>");
    }
    if (includeLinks && c.cid && hasOwn.call(propMap, c.cid)) {
      html.push('<div class="am-dr-links">');
      html.push('<a class="ed-btn-quiet" href="../property/' + esc(c.cid) + '.html">Open Property Workspace &rarr;</a>');
      html.push('<a class="ed-btn-quiet" href="../regional/financials.html?prop=' + esc(c.cid) + '">Inspect GL in Regional Financials &rarr;</a>');
      html.push("</div>");
    }
    return html.join("");
  }

  function openCardByKey(rawKey, triggerEl) {
    if (typeof rawKey !== "string") return false;
    var norm = rawKey.replace(/^#?card-(?:CC-)?/i, "").replace(/^CC-/i, "").trim();
    if (!norm || !hasOwn.call(cardMap, norm)) return false;
    var c = cardMap[norm];
    openDrawer(c.cname || c.mkt || "Evidence record", (c.mkt || "") + " · " + (c.win || ""), renderCardHtml(c, true), triggerEl);
    return true;
  }

  function openPropByCid(cid, triggerEl) {
    if (typeof cid !== "string" || !hasOwn.call(propMap, cid)) return false;
    var p = propMap[cid];
    var html = [];
    html.push('<dl class="ed-dl-grid">');
    html.push("<div><dt>YTD NOI vs Plan</dt><dd class=\"" + (p.noiVarPct < 0 ? "ed-unf" : "ed-fav") + "\">" + esc(fmtUsdk(p.noiVar, true)) + " (" + esc(fmtPct(p.noiVarPct, true)) + ")</dd></div>");
    html.push("<div><dt>Physical / Econ Occ</dt><dd>" + esc(fmtPct(p.physOcc, false)) + " / " + esc(fmtPct(p.econOcc, false)) + "</dd></div>");
    html.push("<div><dt>OpEx vs Plan</dt><dd class=\"" + (p.opxGap > 0 ? "ed-unf" : "ed-fav") + "\">" + esc(fmtPct(p.opxRatio, false)) + " (" + esc(fmtPts(p.opxGap, true)) + ")</dd></div>");
    html.push("<div><dt>T12 DSCR</dt><dd class=\"" + (p.dscr < 1.25 ? "ed-unf" : "ed-fav") + "\">" + esc(p.dscr != null ? p.dscr.toFixed(2) + "x" : "n/a") + "</dd></div>");
    html.push("<div><dt>Loan Bal / DY</dt><dd>" + esc(fmtUsdk(p.loanBal, false)) + " · " + esc(fmtPct(p.dy, false)) + "</dd></div>");
    html.push("<div><dt>Maturity</dt><dd>" + esc(p.matShort) + "</dd></div>");
    html.push("</dl>");

    if (p.note) {
      html.push('<div class="ed-note-card note"><b>Asset profile:</b> ' + esc(p.note) + "</div>");
    }

    if (Array.isArray(p.cardKeys) && p.cardKeys.length) {
      html.push('<div class="am-dr-sec"><h3>Associated findings (' + p.cardKeys.length + ")</h3>");
      for (var i = 0; i < p.cardKeys.length; i++) {
        var ck = p.cardKeys[i];
        if (hasOwn.call(cardMap, ck)) {
          var card = cardMap[ck];
          html.push('<div style="border-top:1px solid var(--ed-rule);padding-top:10px;margin-top:10px">' + renderCardHtml(card, false) + "</div>");
        }
      }
      html.push("</div>");
    }

    html.push('<div class="am-dr-links">');
    html.push('<a class="ed-btn-quiet" href="../property/' + esc(p.cid) + '.html">Open Property Workspace &rarr;</a>');
    html.push('<a class="ed-btn-quiet" href="../regional/financials.html?prop=' + esc(p.cid) + '">Regional Financials (GL) &rarr;</a>');
    html.push('<a class="ed-btn-quiet" href="../regional/leasing.html?prop=' + esc(p.cid) + '">Regional Leasing &rarr;</a>');
    html.push("</div>");

    openDrawer(p.name, p.mkt + " · " + p.ptypeLbl + " · " + p.units + " units", html.join(""), triggerEl);
    return true;
  }

  function openGroup(gkey, triggerEl) {
    if (typeof gkey !== "string" || !hasOwn.call(groupMap, gkey)) return false;
    var grp = groupMap[gkey];
    var html = [];
    if (grp.intro) {
      html.push('<p style="margin:0 0 12px;font-size:13px;line-height:1.45">' + esc(grp.intro) + "</p>");
    }
    var keys = grp.keys || [];
    for (var i = 0; i < keys.length; i++) {
      if (hasOwn.call(cardMap, keys[i])) {
        var c = cardMap[keys[i]];
        html.push('<div style="border-top:1px solid var(--ed-rule);padding-top:10px;margin-top:10px">');
        html.push('<h4 style="margin:0 0 4px;font:600 15px/1.25 var(--ed-serif)">' + esc(c.cname) + ' <span class="ed-muted" style="font:400 12px var(--ed-font)">' + esc(c.mkt) + "</span></h4>");
        html.push(renderCardHtml(c, false));
        html.push("</div>");
      }
    }
    openDrawer(grp.title || "Grouped findings", keys.length + " evidence records", html.join(""), triggerEl);
    return true;
  }

  document.addEventListener("click", function (ev) {
    var cardBtn = ev.target.closest("[data-open-card]");
    if (cardBtn) {
      ev.preventDefault();
      openCardByKey(cardBtn.getAttribute("data-open-card") || "", cardBtn);
      return;
    }
    var propBtn = ev.target.closest("[data-open-prop]");
    if (propBtn) {
      ev.preventDefault();
      openPropByCid(propBtn.getAttribute("data-open-prop") || "", propBtn);
      return;
    }
    var grpBtn = ev.target.closest("[data-open-group]");
    if (grpBtn) {
      ev.preventDefault();
      openGroup(grpBtn.getAttribute("data-open-group") || "", grpBtn);
      return;
    }
  });

  function checkHash() {
    var h = window.location.hash || "";
    if (/^#card-/i.test(h)) {
      openCardByKey(h, null);
    }
  }
  window.addEventListener("hashchange", checkHash);
  checkHash();

  /* ---------------------------------------------------------------- Scope & Notes <dialog> */
  var scopeDialog = document.getElementById("amScopeDialog");
  var dialogTrigger = null;
  document.addEventListener("click", function (ev) {
    var openBtn = ev.target.closest("[data-open-dialog]");
    if (openBtn) {
      var id = openBtn.getAttribute("data-open-dialog");
      var dlg = id ? document.getElementById(id) : null;
      if (dlg && typeof dlg.showModal === "function") {
        dialogTrigger = openBtn;
        dlg.showModal();
      }
      return;
    }
    var closeBtn = ev.target.closest("[data-close-dialog]");
    if (closeBtn) {
      var parentDlg = closeBtn.closest("dialog");
      if (parentDlg) parentDlg.close();
    }
  });
  if (scopeDialog) {
    scopeDialog.addEventListener("click", function (ev) {
      if (ev.target === scopeDialog) scopeDialog.close();
    });
    scopeDialog.addEventListener("close", function () {
      if (dialogTrigger && typeof dialogTrigger.focus === "function") {
        dialogTrigger.focus();
      }
      dialogTrigger = null;
    });
  }

  /* ---------------------------------------------------------------- Period Switcher & Asset-Type Filter (index.html, plan.html) */
  var activePeriod = "ytd";
  var activeType = "all";
  var periodBtns = document.querySelectorAll("[data-period]");
  var typeBtns = document.querySelectorAll("[data-atype-filter]");

  function applyPeriodAndType() {
    if (!DATA.periods || !hasOwn.call(DATA.periods, activePeriod)) return;
    var pObj = DATA.periods[activePeriod];
    var pLabel = pObj.label || activePeriod;

    var mainTable = document.querySelector("[data-am-filterable]");
    var visibleProps = [];
    var rows = mainTable ? mainTable.querySelectorAll("tbody tr[data-cid]") : [];

    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      var cid = tr.getAttribute("data-cid");
      var atype = tr.getAttribute("data-atype");
      var show = activeType === "all" || atype === activeType;
      tr.hidden = !show;

      var perRow = pObj.rows && hasOwn.call(pObj.rows, cid) ? pObj.rows[cid] : null;
      if (perRow) {
        if (show) visibleProps.push({ cid: cid, r: perRow, p: hasOwn.call(propMap, cid) ? propMap[cid] : null });
        var noiCell = tr.querySelector("[data-cell-noi]");
        if (noiCell) {
          var isNeg = perRow.noiVar < 0;
          noiCell.innerHTML =
            '<span class="' + (isNeg ? "flag" : "good") + '">' + esc(fmtUsdk(perRow.noiVar, true)) + "</span>" +
            '<span class="ed-sub">' + esc(fmtPct(perRow.noiVarPct, true)) + " vs plan</span>";
          noiCell.setAttribute("data-sort", String(perRow.noiVarPct));
        }
        var noiActPlanCell = tr.querySelector("[data-cell-noi-ap]");
        if (noiActPlanCell) {
          noiActPlanCell.innerHTML = esc(fmtUsdk(perRow.noiAct, false)) + '<span class="ed-sub">plan ' + esc(fmtUsdk(perRow.noiBud, false)) + "</span>";
          noiActPlanCell.setAttribute("data-sort", String(perRow.noiAct));
        }
        var noiPctCell = tr.querySelector("[data-cell-noi-pct]");
        if (noiPctCell) {
          noiPctCell.innerHTML = '<span class="' + (perRow.noiVarPct < 0 ? "flag" : "good") + '">' + esc(fmtPct(perRow.noiVarPct, true)) + "</span>" +
            '<span class="ed-sub">' + esc(fmtUsdk(perRow.noiVar, true)) + "</span>";
          noiPctCell.setAttribute("data-sort", String(perRow.noiVarPct));
        }
        var opxCell = tr.querySelector("[data-cell-opx]");
        if (opxCell && perRow.opxRatio != null) {
          opxCell.innerHTML =
            esc(fmtPct(perRow.opxRatio, false)) +
            '<span class="ed-sub ' + (perRow.opxGap > 0 ? "ed-unf" : "ed-fav") + '">' + esc(fmtPts(perRow.opxGap, true)) + "</span>";
          opxCell.setAttribute("data-sort", String(perRow.opxGap));
        }
      }
    }

    // Aggregate visible slice for KPI strip & Total row
    var sumNoiAct = 0, sumNoiBud = 0, sumRevAct = 0, sumOpxAct = 0, sumOpxBud = 0, sumRevBud = 0;
    var belowPlan = 0, opxOver = 0, dscrLow = 0, dscrOne = 0;
    var sumT12Noi = 0, sumT12Ds = 0, sumMat12 = 0;
    for (var k = 0; k < visibleProps.length; k++) {
      var vr = visibleProps[k].r;
      var vp = visibleProps[k].p;
      sumNoiAct += vr.noiAct || 0;
      sumNoiBud += vr.noiBud || 0;
      sumRevAct += vr.revAct || 0;
      sumRevBud += vr.revBud || 0;
      sumOpxAct += vr.opxAct || 0;
      sumOpxBud += vr.opxBud || 0;
      if (vr.noiVar < 0) belowPlan++;
      if (vr.opxGap > 0) opxOver++;
      if (vp) {
        if (vp.dscr != null && vp.dscr < 1.25) dscrLow++;
        if (vp.dscr != null && vp.dscr < 1.0) dscrOne++;
        sumT12Noi += vp.t12Noi || 0;
        sumT12Ds += vp.t12Ds || 0;
        if (vp.mtm != null && vp.mtm >= 0 && vp.mtm <= 12) sumMat12 += vp.loanBal || 0;
      }
    }
    var noiVar = sumNoiAct - sumNoiBud;
    var noiVarPct = sumNoiBud ? (100.0 * noiVar / Math.abs(sumNoiBud)) : 0;
    var opxRatio = sumRevAct ? (100.0 * sumOpxAct / sumRevAct) : 0;
    var opxBudRatio = sumRevBud ? (100.0 * sumOpxBud / sumRevBud) : 0;
    var opxGap = opxRatio - opxBudRatio;
    var nVis = visibleProps.length;

    var kpiNoiVal = document.getElementById("kpiNoiVal");
    var kpiNoiSub = document.getElementById("kpiNoiSub");
    var kpiNoiLbl = document.getElementById("kpiNoiLbl");
    if (kpiNoiVal) kpiNoiVal.textContent = fmtUsdk(noiVar, true);
    if (kpiNoiLbl) kpiNoiLbl.textContent = "NOI vs. Plan (" + pObj.short + ")";
    if (kpiNoiSub) kpiNoiSub.textContent = fmtPct(noiVarPct, true) + " · " + belowPlan + " of " + nVis + " below plan";

    var kpiBelowVal = document.getElementById("kpiBelowVal");
    if (kpiBelowVal) kpiBelowVal.textContent = belowPlan + " of " + nVis;

    var kpiOpxVal = document.getElementById("kpiOpxVal");
    var kpiOpxSub = document.getElementById("kpiOpxSub");
    if (kpiOpxVal) kpiOpxVal.textContent = fmtPct(opxRatio, false);
    if (kpiOpxSub) kpiOpxSub.textContent = fmtPts(opxGap, true) + " vs plan · " + opxOver + " of " + nVis + " over";

    var kpiDebtVal = document.getElementById("kpiDebtVal");
    var kpiDebtSub = document.getElementById("kpiDebtSub");
    if (kpiDebtVal && sumT12Ds > 0) {
      kpiDebtVal.textContent = (sumT12Noi / sumT12Ds).toFixed(2) + "x";
    }
    if (kpiDebtSub) {
      kpiDebtSub.textContent = dscrOne + " < 1.00x · " + fmtUsdk(sumMat12, false) + " ≤12m";
    }

    var totLabel = document.getElementById("amTotLabel");
    var totNoi = document.getElementById("amTotNoi");
    var totNoiAp = document.getElementById("amTotNoiAp");
    if (totLabel) totLabel.textContent = nVis + " communities (" + pObj.short + ")";
    if (totNoi) totNoi.textContent = fmtUsdk(noiVar, true) + " (" + fmtPct(noiVarPct, true) + ")";
    if (totNoiAp) totNoiAp.textContent = fmtUsdk(sumNoiAct, false) + " / " + fmtUsdk(sumNoiBud, false);

    var statusEl = document.getElementById("amToolbarStatus");
    if (statusEl) {
      statusEl.textContent = "Showing " + nVis + " of " + (DATA.props ? DATA.props.length : 14) + " communities · " + pLabel;
    }

    // Update NOI ranking chart header if present
    var noiChartSub = document.getElementById("amNoiChartSub");
    if (noiChartSub) {
      noiChartSub.textContent = pLabel + " · Portfolio " + fmtUsdk(noiVar, true) + " (" + fmtPct(noiVarPct, true) + ")";
    }
  }

  for (var pb = 0; pb < periodBtns.length; pb++) {
    periodBtns[pb].addEventListener("click", function () {
      activePeriod = this.getAttribute("data-period") || "ytd";
      for (var x = 0; x < periodBtns.length; x++) {
        periodBtns[x].setAttribute("aria-pressed", periodBtns[x] === this ? "true" : "false");
      }
      applyPeriodAndType();
    });
  }

  for (var tb = 0; tb < typeBtns.length; tb++) {
    typeBtns[tb].addEventListener("click", function () {
      activeType = this.getAttribute("data-atype-filter") || "all";
      for (var x = 0; x < typeBtns.length; x++) {
        typeBtns[x].setAttribute("aria-pressed", typeBtns[x] === this ? "true" : "false");
      }
      applyPeriodAndType();
    });
  }

  /* ---------------------------------------------------------------- Sortable Tables (.ed-sort-btn) */
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("button.ed-sort-btn");
    if (!btn) return;
    var th = btn.closest("th");
    var table = btn.closest("table");
    if (!th || !table) return;
    var tbody = table.querySelector("tbody");
    if (!tbody) return;

    var col = parseInt(btn.getAttribute("data-col") || "0", 10);
    var dtype = btn.getAttribute("data-type") || "str";
    var cur = th.getAttribute("aria-sort");
    var asc = cur !== "ascending";

    var allTh = table.querySelectorAll("thead th");
    for (var i = 0; i < allTh.length; i++) {
      allTh[i].removeAttribute("aria-sort");
    }
    th.setAttribute("aria-sort", asc ? "ascending" : "descending");

    var totRow = tbody.querySelector("tr.tot");
    var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr")).filter(function (r) {
      return !r.classList.contains("tot");
    });

    rows.sort(function (a, b) {
      var ca = a.children[col];
      var cb = b.children[col];
      var va = ca ? (ca.getAttribute("data-sort") != null ? ca.getAttribute("data-sort") : ca.textContent.trim()) : "";
      var vb = cb ? (cb.getAttribute("data-sort") != null ? cb.getAttribute("data-sort") : cb.textContent.trim()) : "";
      if (dtype === "num") {
        var na = parseFloat(va);
        var nb = parseFloat(vb);
        if (isNaN(na)) na = -1e12;
        if (isNaN(nb)) nb = -1e12;
        return asc ? na - nb : nb - na;
      }
      return asc ? va.localeCompare(vb) : vb.localeCompare(va);
    });

    for (var r = 0; r < rows.length; r++) {
      tbody.appendChild(rows[r]);
    }
    if (totRow) tbody.appendChild(totRow);
  });

  /* ---------------------------------------------------------------- WAI-ARIA Tabs (costs.html) */
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    function activateTab(tab, moveFocus) {
      for (var i = 0; i < tabs.length; i++) {
        var t = tabs[i];
        var sel = t === tab;
        t.setAttribute("aria-selected", sel ? "true" : "false");
        t.setAttribute("tabindex", sel ? "0" : "-1");
        var pid = t.getAttribute("aria-controls");
        var panel = pid ? document.getElementById(pid) : null;
        if (panel) panel.hidden = !sel;
      }
      if (moveFocus) tab.focus();
    }
    for (var ti = 0; ti < tabs.length; ti++) {
      tabs[ti].addEventListener("click", function () {
        activateTab(this, false);
      });
      tabs[ti].addEventListener("keydown", function (ev) {
        var idx = tabs.indexOf(this);
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          activateTab(tabs[(idx + 1) % tabs.length], true);
        } else if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        } else if (ev.key === "Home") {
          ev.preventDefault();
          activateTab(tabs[0], true);
        } else if (ev.key === "End") {
          ev.preventDefault();
          activateTab(tabs[tabs.length - 1], true);
        }
      });
    }
  }

  /* ---------------------------------------------------------------- GL Matrix Mode Toggle (costs.html) */
  var glModeBtns = document.querySelectorAll("[data-gl-mode]");
  var glMatrix = document.getElementById("amGlMatrix");
  if (glModeBtns.length && glMatrix) {
    var glSub = document.getElementById("amGlMatrixSub");
    for (var gm = 0; gm < glModeBtns.length; gm++) {
      glModeBtns[gm].addEventListener("click", function () {
        var mode = this.getAttribute("data-gl-mode") || "yoy";
        for (var x = 0; x < glModeBtns.length; x++) {
          glModeBtns[x].setAttribute("aria-pressed", glModeBtns[x] === this ? "true" : "false");
        }
        var cells = glMatrix.querySelectorAll("td.mx-cell");
        for (var ci = 0; ci < cells.length; ci++) {
          var td = cells[ci];
          var txt = td.getAttribute(mode === "bud" ? "data-bud-txt" : "data-yoy-txt");
          var cls = td.getAttribute(mode === "bud" ? "data-bud-cls" : "data-yoy-cls");
          if (txt != null) td.textContent = txt;
          if (cls != null) td.className = "mx-cell num " + cls;
        }
        if (glSub) {
          glSub.textContent = mode === "bud"
            ? "YTD Jan–Oct 2026 actual minus budget ($K) from general ledger; red = over budget, teal = under budget"
            : "Oct 2026 vs. Oct 2025 expense share of income (percentage points); red = share rose, teal = share fell";
        }
      });
    }
  }

  /* ---------------------------------------------------------------- 71-Project Capital Ledger Filter & Expand (capital.html) */
  var capCatBtns = document.querySelectorAll("[data-cap-cat]");
  var capOverBtn = document.querySelector("[data-cap-over]");
  var capExpandBtn = document.getElementById("capExpandBtn");
  var capTable = document.getElementById("amCapProjects");
  var capStatus = document.getElementById("amCapStatus");

  if (capTable) {
    var capCat = "all";
    var capOverOnly = false;
    var capExpanded = false;

    function updateCapTable() {
      var rows = capTable.querySelectorAll("tbody tr[data-cat]");
      var matched = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var okCat = capCat === "all" || r.getAttribute("data-cat") === capCat;
        var okOver = !capOverOnly || r.getAttribute("data-over") === "1";
        if (okCat && okOver) {
          matched.push(r);
        } else {
          r.hidden = true;
        }
      }
      var limit = (capExpanded || capCat !== "all" || capOverOnly) ? matched.length : 10;
      for (var m = 0; m < matched.length; m++) {
        matched[m].hidden = m >= limit;
      }
      var shown = Math.min(limit, matched.length);
      if (capStatus) {
        capStatus.textContent = "Showing " + shown + " of " + matched.length + " matching projects (71 total)";
      }
      if (capExpandBtn) {
        if (capCat !== "all" || capOverOnly || matched.length <= 10) {
          capExpandBtn.hidden = true;
        } else {
          capExpandBtn.hidden = false;
          capExpandBtn.textContent = capExpanded ? "Show top 10 overruns" : "Show all " + matched.length + " projects";
          capExpandBtn.setAttribute("aria-expanded", capExpanded ? "true" : "false");
        }
      }
    }

    for (var cc = 0; cc < capCatBtns.length; cc++) {
      capCatBtns[cc].addEventListener("click", function () {
        capCat = this.getAttribute("data-cap-cat") || "all";
        for (var x = 0; x < capCatBtns.length; x++) {
          capCatBtns[x].setAttribute("aria-pressed", capCatBtns[x] === this ? "true" : "false");
        }
        updateCapTable();
      });
    }
    if (capOverBtn) {
      capOverBtn.addEventListener("click", function () {
        capOverOnly = !capOverOnly;
        this.setAttribute("aria-pressed", capOverOnly ? "true" : "false");
        updateCapTable();
      });
    }
    if (capExpandBtn) {
      capExpandBtn.addEventListener("click", function () {
        capExpanded = !capExpanded;
        updateCapTable();
      });
    }
    updateCapTable();
  }
})();
