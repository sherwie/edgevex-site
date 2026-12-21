/* EdgeVex Workflows - Lightweight Interactive Proof Widgets */
(() => {
  'use strict';

  const fmtCurrency = (n) =>
    '$' + Math.round(n).toLocaleString('en-US');

  /* Widget 1: Admin Leak ROI Calculator */
  document.querySelectorAll('[data-roi-calc]').forEach((root) => {
    const hoursInput = root.querySelector('[data-roi-hours]');
    const rateInput = root.querySelector('[data-roi-rate]');
    const hoursLabel = root.querySelector('[data-roi-hours-label]');
    const rateLabel = root.querySelector('[data-roi-rate-label]');
    const annualHoursEl = root.querySelector('[data-roi-annual-hours]');
    const annualCostEl = root.querySelector('[data-roi-annual-cost]');
    const paybackEl = root.querySelector('[data-roi-payback]');

    if (!hoursInput || !rateInput) return;

    const update = () => {
      const hours = Number(hoursInput.value) || 8;
      const rate = Number(rateInput.value) || 75;
      const annualHours = hours * 50;
      const annualCost = annualHours * rate;
      const paybackMins = Math.max(5, Math.round((35 / rate) * 60));

      if (hoursLabel) hoursLabel.textContent = hours + ' hrs / wk';
      if (rateLabel) rateLabel.textContent = '$' + rate + ' / hr';
      if (annualHoursEl) annualHoursEl.textContent = annualHours.toLocaleString('en-US') + ' hrs';
      if (annualCostEl) annualCostEl.textContent = fmtCurrency(annualCost);
      if (paybackEl) paybackEl.textContent = paybackMins + ' minutes';
    };

    hoursInput.addEventListener('input', update);
    rateInput.addEventListener('input', update);
    update();
  });

  /* Widget 2: Interactive 3-Tab Blueprint Inspector */
  document.querySelectorAll('[data-inspector]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    const activate = (tab) => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(tab);
        if (e.key === 'ArrowRight') {
          const next = tabs[(i + 1) % tabs.length];
          activate(next);
          next.focus();
        } else if (e.key === 'ArrowLeft') {
          const prev = tabs[(i - 1 + tabs.length) % tabs.length];
          activate(prev);
          prev.focus();
        }
      });
    });
  });

  /* Widget 3: One-Click Copy Sample Prompt */
  document.querySelectorAll('[data-copy-btn]').forEach((btn) => {
    const sourceId = btn.getAttribute('data-copy-btn');
    const source = document.getElementById(sourceId);
    if (!source) return;

    const originalLabel = btn.textContent;
    let timer = null;

    btn.addEventListener('click', async () => {
      const text = source.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }

      btn.textContent = 'Copied to clipboard';
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.textContent = originalLabel;
      }, 2000);
    });
  });
})();
