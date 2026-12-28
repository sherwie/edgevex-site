/* EdgeVex Workflows - Lightweight Multi-Page Interactive JS */
(() => {
  'use strict';

  /* 1. Mobile Navigation Drawer */
  document.querySelectorAll('[data-nav-toggle]').forEach((btn) => {
    const drawer = document.getElementById(btn.getAttribute('aria-controls'));
    if (!drawer) return;
    btn.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Close' : 'Menu';
    });
  });

  /* 2. Admin Leak ROI Calculator */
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
      if (annualCostEl) annualCostEl.textContent = '$' + Math.round(annualCost).toLocaleString('en-US');
      if (paybackEl) paybackEl.textContent = paybackMins + ' minutes';
    };

    hoursInput.addEventListener('input', update);
    rateInput.addEventListener('input', update);
    update();
  });

  /* 3. Category Filter Tabs (/workflows/) */
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const buttons = Array.from(group.querySelectorAll('[data-filter]'));
    const cards = Array.from(group.querySelectorAll('[data-category]'));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-filter');
        buttons.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-selected', String(active));
          b.classList.toggle('is-active', active);
        });
        cards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          card.hidden = target !== 'all' && cat !== target;
        });
      });
    });
  });

  /* 4. Interactive Manifest Tabs (/vault/) */
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const id = tab.getAttribute('aria-controls');
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        panels.forEach((p) => { p.hidden = p.id !== id; });
      });
    });
  });
})();
