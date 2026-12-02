/* Kestrel Valley 4-Seat Explorer (WAI-ARIA tablist) + accessible Slide-Over Side-Panels.
   Without JS all four seat panels remain visible; when JS loads, only the active seat panel is shown. */
(function () {
  "use strict";
  const explorer = document.querySelector("[data-kv-explorer]");
  if (explorer) {
    const tabs = Array.from(explorer.querySelectorAll('[role="tab"]'));
    const panels = Array.from(explorer.querySelectorAll('[role="tabpanel"]'));
    if (tabs.length && tabs.length === panels.length) {
      explorer.classList.add("kv-explorer--js");
      const activate = (index, moveFocus) => {
        const idx = ((index % tabs.length) + tabs.length) % tabs.length;
        tabs.forEach((tab, i) => {
          const active = i === idx;
          tab.setAttribute("aria-selected", active ? "true" : "false");
          tab.setAttribute("tabindex", active ? "0" : "-1");
          panels[i].hidden = !active;
        });
        if (moveFocus) tabs[idx].focus();
      };
      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => activate(i, false));
        tab.addEventListener("keydown", (ev) => {
          if (ev.key === "ArrowRight") { ev.preventDefault(); activate(i + 1, true); }
          else if (ev.key === "ArrowLeft") { ev.preventDefault(); activate(i - 1, true); }
          else if (ev.key === "Home") { ev.preventDefault(); activate(0, true); }
          else if (ev.key === "End") { ev.preventDefault(); activate(tabs.length - 1, true); }
        });
      });
      const hash = (window.location.hash || "").replace("#seat-", "");
      const initial = Math.max(0, tabs.findIndex((t) => t.dataset.seat === hash));
      activate(initial, false);
    }
  }

  /* Slide-over side-panels (Scenarios & Limits) */
  const backdrop = document.getElementById("kvBackdrop");
  const panels = Object.create(null);
  panels.scenarios = document.getElementById("kv-drawer-scenarios");
  panels.limits = document.getElementById("kv-drawer-limits");
  let activePanel = null;
  let lastTrigger = null;

  function closePanel() {
    if (!activePanel) return;
    activePanel.classList.remove("is-open");
    activePanel.hidden = true;
    if (backdrop) { backdrop.classList.remove("is-open"); backdrop.hidden = true; }
    document.body.style.overflow = "";
    activePanel = null;
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    lastTrigger = null;
  }

  function openPanel(key, trigger) {
    if (!Object.prototype.hasOwnProperty.call(panels, key) || !panels[key]) return;
    if (activePanel) closePanel();
    activePanel = panels[key];
    lastTrigger = trigger || document.activeElement;
    activePanel.hidden = false;
    if (backdrop) { backdrop.hidden = false; }
    requestAnimationFrame(() => {
      if (activePanel) activePanel.classList.add("is-open");
      if (backdrop) backdrop.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
    const closeBtn = activePanel.querySelector("[data-kv-close]");
    if (closeBtn) closeBtn.focus();
  }

  document.querySelectorAll("[data-kv-open]").forEach((btn) => {
    btn.addEventListener("click", () => openPanel(btn.dataset.kvOpen, btn));
  });
  document.querySelectorAll("[data-kv-close]").forEach((btn) => {
    btn.addEventListener("click", closePanel);
  });
  if (backdrop) backdrop.addEventListener("click", closePanel);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && activePanel) closePanel();
  });
})();
