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

  /* 2. Admin Leak ROI Calculator (Homepage) */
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
      const hours = Number(hoursInput.value) || 5;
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

  /* 4. Interactive Tabs (Homepage Hero Inspector & /vault/ Manifest) */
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

  /* 5. Zapier-to-Make.com Annual Savings & Polling Waste Calculator */
  document.querySelectorAll('[data-z2m-calc]').forEach((root) => {
    const runsInput = root.querySelector('[data-z2m-runs]');
    const stepsInput = root.querySelector('[data-z2m-steps]');
    const pollsInput = root.querySelector('[data-z2m-polls]');
    const intervalSelect = root.querySelector('[data-z2m-interval]');
    const presetBtns = Array.from(root.querySelectorAll('[data-z2m-preset]'));
    const regionBtns = Array.from(root.querySelectorAll('[data-z2m-region]'));
    const fixPollingBtn = root.querySelector('[data-z2m-fix-polling]');
    const copyBtn = root.querySelector('[data-z2m-copy]');
    const copyStatus = root.querySelector('[data-z2m-copy-status]');

    if (!runsInput || !stepsInput || !pollsInput || !intervalSelect) return;

    const el = {
      runsLabel: root.querySelector('[data-z2m-runs-label]'),
      stepsLabel: root.querySelector('[data-z2m-steps-label]'),
      pollsLabel: root.querySelector('[data-z2m-polls-label]'),
      savingsLabel: root.querySelector('[data-z2m-savings-label]'),
      annualSavings: root.querySelector('[data-z2m-annual-savings]'),
      monthlyDelta: root.querySelector('[data-z2m-monthly-delta]'),
      vaultPayback: root.querySelector('[data-z2m-vault-payback]'),
      zapTier: root.querySelector('[data-z2m-zap-tier]'),
      zapCost: root.querySelector('[data-z2m-zap-cost]'),
      zapBar: root.querySelector('[data-z2m-zap-bar]'),
      makeTier: root.querySelector('[data-z2m-make-tier]'),
      makeCost: root.querySelector('[data-z2m-make-cost]'),
      makeBar: root.querySelector('[data-z2m-make-bar]'),
      zapTasks: root.querySelector('[data-z2m-zap-tasks]'),
      makeAction: root.querySelector('[data-z2m-make-action]'),
      pollWaste: root.querySelector('[data-z2m-poll-waste]'),
      makeTotal: root.querySelector('[data-z2m-make-total]'),
      wasteBox: root.querySelector('[data-z2m-waste-box]'),
      wasteTitle: root.querySelector('[data-z2m-waste-title]'),
      wasteText: root.querySelector('[data-z2m-waste-text]'),
      n8nAlert: root.querySelector('[data-z2m-n8n-alert]')
    };

    const PRESETS = {
      solo: { runs: 400, steps: 4, polls: 1, interval: '15' },
      freelance: { runs: 800, steps: 5, polls: 2, interval: '15' },
      high: { runs: 2000, steps: 6, polls: 3, interval: '5' }
    };

    const POLL_MAP = {
      '0': 0,
      '60': 720,
      '15': 2880,
      '5': 8640,
      '1': 43200
    };

    let region = 'us';
    let lastSummary = '';

    const fmtMoney = (val) => {
      const abs = Math.abs(val);
      return '$' + abs.toLocaleString('en-US', { minimumFractionDigits: abs % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
    };

    const getZapierTier = (tasks) => {
      if (tasks <= 100) return { cost: 0, label: 'Free (100 tasks)' };
      if (tasks <= 750) return { cost: 19.99, label: 'Pro (750 tasks)' };
      if (tasks <= 2000) return { cost: 49, label: 'Pro (2,000 tasks)' };
      if (tasks <= 5000) return { cost: 89, label: 'Pro (5,000 tasks)' };
      if (tasks <= 10000) return { cost: 129, label: 'Pro (10,000 tasks)' };
      if (tasks <= 20000) return { cost: 189, label: 'Pro (20,000 tasks)' };
      return { cost: 299, label: 'Pro (50,000 tasks)' };
    };

    const getMakeTier = (credits, baseCore) => {
      if (credits <= 1000) return { cost: 0, blocks: 0, label: 'Free (1,000 credits)' };
      if (credits <= 10000) return { cost: baseCore, blocks: 1, label: 'Core (10,000 credits)' };
      const blocks = Math.ceil(credits / 10000);
      return { cost: blocks * baseCore, blocks, label: 'Core (' + (blocks * 10000).toLocaleString('en-US') + ' credits)' };
    };

    const syncPresetHighlight = () => {
      const r = Number(runsInput.value);
      const s = Number(stepsInput.value);
      const p = Number(pollsInput.value);
      const iv = String(intervalSelect.value);
      presetBtns.forEach((b) => {
        const key = b.getAttribute('data-z2m-preset');
        const cfg = PRESETS[key];
        const match = cfg && cfg.runs === r && cfg.steps === s && cfg.polls === p && cfg.interval === iv;
        b.setAttribute('aria-pressed', String(Boolean(match)));
      });
    };

    const updateUrl = (r, s, p, iv) => {
      if (!window.history || !window.history.replaceState) return;
      const params = new URLSearchParams();
      params.set('runs', String(r));
      params.set('steps', String(s));
      params.set('polls', String(p));
      params.set('int', String(iv));
      params.set('region', region);
      const nextUrl = window.location.pathname + '?' + params.toString();
      window.history.replaceState(null, '', nextUrl);
    };

    const hydrateFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const r = Number(params.get('runs'));
      const s = Number(params.get('steps'));
      const p = Number(params.get('polls'));
      const iv = params.get('int');
      const reg = params.get('region');

      if (r >= 100 && r <= 5000) runsInput.value = String(r);
      if (s >= 2 && s <= 10) stepsInput.value = String(s);
      if (p >= 0 && p <= 5) pollsInput.value = String(p);
      if (iv && Object.prototype.hasOwnProperty.call(POLL_MAP, iv)) intervalSelect.value = iv;
      if (reg === 'eu' || reg === 'us') {
        region = reg;
        regionBtns.forEach((b) => {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-z2m-region') === region));
        });
      }
    };

    const calculate = (shouldUpdateUrl) => {
      const runs = Number(runsInput.value) || 800;
      const steps = Number(stepsInput.value) || 5;
      const polls = Number(pollsInput.value) || 0;
      const interval = String(intervalSelect.value);
      const baseCore = region === 'eu' ? 11 : 12;

      const zapTasks = runs * steps;
      const makeActionCredits = runs * (steps + 1);
      const pollingWasteCredits = polls * (POLL_MAP[interval] || 0);
      const totalMakeCredits = makeActionCredits + pollingWasteCredits;

      const zap = getZapierTier(zapTasks);
      const make = getMakeTier(totalMakeCredits, baseCore);
      const makeNoPoll = getMakeTier(makeActionCredits, baseCore);

      const monthlyDiff = zap.cost - make.cost;
      const annualDiff = monthlyDiff * 12;
      const maxCost = Math.max(zap.cost, make.cost, 1);
      const zapPct = zap.cost === 0 ? 3 : Math.max(6, Math.round((zap.cost / maxCost) * 100));
      const makePct = make.cost === 0 ? 3 : Math.max(6, Math.round((make.cost / maxCost) * 100));

      if (el.runsLabel) el.runsLabel.textContent = runs.toLocaleString('en-US') + ' runs / mo';
      if (el.stepsLabel) el.stepsLabel.textContent = steps + ' steps';
      if (el.pollsLabel) el.pollsLabel.textContent = polls + (polls === 1 ? ' scenario' : ' scenarios');

      if (monthlyDiff >= 0) {
        if (el.savingsLabel) el.savingsLabel.textContent = 'ESTIMATED ANNUAL SAVINGS';
        if (el.annualSavings) el.annualSavings.textContent = fmtMoney(Math.round(annualDiff)) + ' / year';
        if (el.monthlyDelta) el.monthlyDelta.textContent = fmtMoney(monthlyDiff) + ' / mo saved';
        if (el.vaultPayback) {
          if (monthlyDiff > 0) {
            const days = Math.max(1, Math.round((35 / monthlyDiff) * 30));
            el.vaultPayback.textContent = '$35 Vault pays back in ' + days + (days === 1 ? ' day' : ' days');
          } else {
            el.vaultPayback.textContent = 'Both stacks fit the $0 free tier';
          }
        }
      } else {
        if (el.savingsLabel) el.savingsLabel.textContent = 'POLLING MAKES MAKE.COM COST MORE';
        if (el.annualSavings) el.annualSavings.textContent = '+' + fmtMoney(Math.round(Math.abs(annualDiff))) + ' / year';
        if (el.monthlyDelta) el.monthlyDelta.textContent = fmtMoney(Math.abs(monthlyDiff)) + ' / mo higher on Make';
        if (el.vaultPayback) el.vaultPayback.textContent = 'Switch polling to webhooks to unlock savings';
      }

      if (el.zapTier) el.zapTier.textContent = ' (' + zap.label + ')';
      if (el.zapCost) el.zapCost.textContent = fmtMoney(zap.cost) + '/mo';
      if (el.zapBar) el.zapBar.style.width = zapPct + '%';

      if (el.makeTier) el.makeTier.textContent = ' (' + make.label + ')';
      if (el.makeCost) el.makeCost.textContent = fmtMoney(make.cost) + '/mo';
      if (el.makeBar) el.makeBar.style.width = makePct + '%';

      if (el.zapTasks) el.zapTasks.textContent = zapTasks.toLocaleString('en-US');
      if (el.makeAction) el.makeAction.textContent = makeActionCredits.toLocaleString('en-US');
      if (el.pollWaste) el.pollWaste.textContent = pollingWasteCredits.toLocaleString('en-US');
      if (el.makeTotal) el.makeTotal.textContent = totalMakeCredits.toLocaleString('en-US');

      const pollingAddsCost = make.cost > makeNoPoll.cost;
      if (el.wasteBox && el.wasteTitle && el.wasteText) {
        el.wasteBox.classList.toggle('waste-callout--warn', pollingAddsCost || pollingWasteCredits >= 8000);
        if (pollingWasteCredits === 0) {
          el.wasteTitle.textContent = 'ZERO POLLING WASTE';
          el.wasteText.textContent = 'Using instant webhooks or zero scheduled polling saves 100% of empty check credits.';
          if (fixPollingBtn) fixPollingBtn.hidden = true;
        } else if (pollingAddsCost) {
          const extraPerMo = make.cost - makeNoPoll.cost;
          el.wasteTitle.textContent = 'POLLING TIER OVERAGE DETECTED';
          el.wasteText.textContent = 'Empty polling checks burn ' + pollingWasteCredits.toLocaleString('en-US') + ' credits/mo and add ' + fmtMoney(extraPerMo) + '/mo to your Make.com bill. Switch to webhooks or 15-min intervals to reclaim those credits.';
          if (fixPollingBtn) fixPollingBtn.hidden = false;
        } else {
          el.wasteTitle.textContent = 'POLLING WASTE MONITOR';
          el.wasteText.textContent = 'Your scheduled polling consumes ' + pollingWasteCredits.toLocaleString('en-US') + ' empty credits/mo (still inside your current Make.com tier). Switch to webhooks to keep extra headroom.';
          if (fixPollingBtn) fixPollingBtn.hidden = false;
        }
      }

      if (el.n8nAlert) {
        el.n8nAlert.hidden = totalMakeCredits < 40000;
      }

      syncPresetHighlight();
      if (shouldUpdateUrl) updateUrl(runs, steps, polls, interval);

      lastSummary = [
        'EdgeVex Zapier-to-Make Cost Summary (2026)',
        'Volume: ' + runs.toLocaleString('en-US') + ' runs/mo x ' + steps + ' steps (' + zapTasks.toLocaleString('en-US') + ' Zapier tasks vs ' + totalMakeCredits.toLocaleString('en-US') + ' Make credits incl. ' + pollingWasteCredits.toLocaleString('en-US') + ' polling waste)',
        'Zapier: ' + fmtMoney(zap.cost) + '/mo (' + zap.label + ')',
        'Make.com (' + (region === 'eu' ? 'UK/EU' : 'US') + '): ' + fmtMoney(make.cost) + '/mo (' + make.label + ')',
        monthlyDiff >= 0
          ? 'Estimated Savings: ' + fmtMoney(monthlyDiff) + '/mo (' + fmtMoney(Math.round(annualDiff)) + '/year)'
          : 'Cost Difference: +' + fmtMoney(Math.abs(monthlyDiff)) + '/mo on Make due to polling waste',
        'Link: ' + window.location.href
      ].join('\n');
    };

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cfg = PRESETS[btn.getAttribute('data-z2m-preset')];
        if (!cfg) return;
        runsInput.value = String(cfg.runs);
        stepsInput.value = String(cfg.steps);
        pollsInput.value = String(cfg.polls);
        intervalSelect.value = cfg.interval;
        calculate(true);
      });
    });

    regionBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        region = btn.getAttribute('data-z2m-region') === 'eu' ? 'eu' : 'us';
        regionBtns.forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        calculate(true);
      });
    });

    if (fixPollingBtn) {
      fixPollingBtn.addEventListener('click', () => {
        intervalSelect.value = '0';
        calculate(true);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const done = (msg) => {
          if (!copyStatus) return;
          copyStatus.textContent = msg;
          window.setTimeout(() => { copyStatus.textContent = ''; }, 3000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastSummary)
            .then(() => done('Copied summary & shareable URL'))
            .catch(() => done('Copy failed; please copy the URL from your address bar'));
        } else {
          done('URL updated in your address bar');
        }
      });
    }

    [runsInput, stepsInput, pollsInput].forEach((input) => {
      input.addEventListener('input', () => calculate(true));
    });
    intervalSelect.addEventListener('change', () => calculate(true));

    hydrateFromUrl();
    calculate(false);
  });
})();
