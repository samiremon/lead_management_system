/* ==========================================================================
   Module 11 — Landing Page Builder & Live Lead Capture Preview
   3 templates, live editor, Desktop/Mobile toggle, illustrative SIP calculator,
   and live form submission connected directly to the shared CRM lead dataset.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var selectedLpId = 'LP-01';
  var deviceMode = 'desktop'; // desktop | mobile
  var calcMonthly = 5000;
  var calcYears = 5;
  var calcRate = 10;

  function render(container, requestedLpId) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    if (requestedLpId) selectedLpId = requestedLpId;
    var lp = state.landingPages.find(function (p) { return p.id === selectedLpId; }) || state.landingPages[0];
    selectedLpId = lp.id;
    var poster = state.posters.find(function (p) { return p.id === lp.posterId; });

    var canManage = window.SIPCRM.Permissions.canManageMarketing(state.activeRole);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Landing Page Builder</h1>' +
      '    <p class="page-subtitle">' + (canManage ? 'Configure SIP lead-generation landing pages and test live investor capture directly into All Leads' : 'View-only preview of active SIP campaign landing pages (Marketing Manager or Admin can edit)') + '</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <div class="segmented-control">' +
      '      <button type="button" class="segmented-btn ' + (deviceMode === 'desktop' ? 'active' : '') + '" id="lp-dev-desktop">' + UI.icon('monitor', 14) + ' Desktop</button>' +
      '      <button type="button" class="segmented-btn ' + (deviceMode === 'mobile' ? 'active' : '') + '" id="lp-dev-mobile">' + UI.icon('smartphone', 14) + ' Mobile</button>' +
      '    </div>' +
      '    <button type="button" class="btn btn-secondary" id="lp-preview-modal">' + UI.icon('externalLink', 14) + ' Preview Page</button>' +
      (canManage ?
      '    <button type="button" class="btn btn-secondary" id="lp-save-draft">Save Draft</button>' +
      '    <button type="button" class="btn btn-accent" id="lp-publish-sim">Publish Simulation</button>' : '<span class="badge badge-neutral">View-only</span>') +
      '  </div>' +
      '</div>' +

      /* Template selector pills */
      '<div class="flex items-center gap-2 mb-4 flex-wrap">' +
      state.landingPages.map(function (page) {
        return '<button type="button" class="btn btn-sm ' + (page.id === lp.id ? 'btn-primary' : 'btn-secondary') + '" data-lp-pick="' + page.id + '">' +
          S.escapeHtml(page.name) + ' <span class="mono text-xs" style="opacity:0.8;">(' + page.status + ')</span>' +
          '</button>';
      }).join('') +
      '</div>' +

      '<div class="builder-layout">' +
      /* Left Editor Controls */
      '  <div class="builder-sidebar">' +
      '    <div class="text-sm fw-600 text-strong">Page Configuration</div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-title">Page Title</label><input id="lpe-title" class="form-input" value="' + S.escapeHtml(lp.title) + '"></div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-hero">Hero Heading</label><textarea id="lpe-hero" class="form-textarea" rows="2">' + S.escapeHtml(lp.heroHeading) + '</textarea></div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-sub">Subheading</label><textarea id="lpe-sub" class="form-textarea" rows="3">' + S.escapeHtml(lp.subheading) + '</textarea></div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-cta">CTA Button Text</label><input id="lpe-cta" class="form-input" value="' + S.escapeHtml(lp.ctaText) + '"></div>' +
      '    <div class="form-grid">' +
      '      <div class="form-group"><label class="form-label" for="lpe-color">Theme Color</label><input type="color" id="lpe-color" class="form-input" style="padding:3px;height:36px;" value="' + S.escapeHtml(lp.themeColor) + '"></div>' +
      '      <div class="form-group"><label class="form-label" for="lpe-camp">Campaign Source</label><select id="lpe-camp" class="form-select">' +
      state.campaigns.map(function (c) { return '<option value="' + c.id + '" ' + (lp.campaignId === c.id ? 'selected' : '') + '>' + S.escapeHtml(c.name) + '</option>'; }).join('') +
      '      </select></div>' +
      '    </div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-poster">Hero Visual (Poster Library)</label><select id="lpe-poster" class="form-select"><option value="">None</option>' +
      state.posters.map(function (p) { return '<option value="' + p.id + '" ' + (lp.posterId === p.id ? 'selected' : '') + '>' + S.escapeHtml(p.name) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="lpe-upload">Or Upload Custom Hero Image</label><input type="file" id="lpe-upload" accept="image/*" class="form-input"></div>' +

      '    <div>' +
      '      <div class="text-xs fw-600 text-muted mb-2">Form Fields Included</div>' +
      '      <div class="flex-col gap-2">' +
      '        <label class="checkbox-row text-xs"><input type="checkbox" checked disabled> Full Name &amp; Phone (Required)</label>' +
      '        <label class="checkbox-row text-xs"><input type="checkbox" data-lp-field="email" ' + (lp.fields.email ? 'checked' : '') + '> Email Address</label>' +
      '        <label class="checkbox-row text-xs"><input type="checkbox" data-lp-field="city" ' + (lp.fields.city ? 'checked' : '') + '> City</label>' +
      '        <label class="checkbox-row text-xs"><input type="checkbox" data-lp-field="monthlyAmount" ' + (lp.fields.monthlyAmount ? 'checked' : '') + '> Intended Monthly SIP (BDT)</label>' +
      '        <label class="checkbox-row text-xs"><input type="checkbox" data-lp-field="horizon" ' + (lp.fields.horizon ? 'checked' : '') + '> Investment Horizon</label>' +
      '      </div>' +
      '    </div>' +

      '    <div>' +
      '      <div class="flex items-center justify-between mb-2"><span class="text-xs fw-600 text-muted">FAQ Items (' + lp.faqs.length + ')</span><button type="button" class="btn btn-ghost btn-sm" id="lpe-add-faq">+ Add FAQ</button></div>' +
      lp.faqs.map(function (f, idx) {
        return '<div class="timeline-content mb-2 text-xs"><div class="fw-500 text-strong">' + S.escapeHtml(f.q) + '</div><div class="text-muted mt-1">' + S.escapeHtml(f.a) + '</div></div>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      /* Right Live Interactive Preview Stage */
      '  <div class="preview-stage">' +
      '    <div class="flex items-center justify-between w-full mb-3" style="width:100%;">' +
      '      <span class="text-xs fw-500 text-muted">Interactive Live Preview · Submitting the form below creates a real lead in All Leads</span>' +
      '      <span class="badge badge-teal">Captured: ' + (lp.leadsCaptured || 0) + ' leads</span>' +
      '    </div>' +
      '    <div class="lp-device-frame ' + (deviceMode === 'mobile' ? 'mobile' : '') + '" id="lp-live-frame">' +
      renderLandingPageHtml(lp, poster) +
      '    </div>' +
      '  </div>' +
      '</div>';

    // Bind Template Switcher & Device Toggle
    container.querySelectorAll('[data-lp-pick]').forEach(function (btn) {
      btn.onclick = function () { selectedLpId = btn.getAttribute('data-lp-pick'); render(container); };
    });
    container.querySelector('#lp-dev-desktop').onclick = function () { deviceMode = 'desktop'; render(container); };
    container.querySelector('#lp-dev-mobile').onclick = function () { deviceMode = 'mobile'; render(container); };

    function updateLpField(mutator) {
      var st = S.getState();
      var target = st.landingPages.find(function (p) { return p.id === lp.id; });
      if (target) {
        mutator(target);
        S.saveState(st, true);
        var frame = container.querySelector('#lp-live-frame');
        var pObj = st.posters.find(function (x) { return x.id === target.posterId; });
        if (frame) {
          frame.innerHTML = renderLandingPageHtml(target, pObj);
          bindPreviewInteractions(frame, target, container);
        }
      }
    }

    container.querySelector('#lpe-title').oninput = function (e) { updateLpField(function (t) { t.title = e.target.value; }); };
    container.querySelector('#lpe-hero').oninput = function (e) { updateLpField(function (t) { t.heroHeading = e.target.value; }); };
    container.querySelector('#lpe-sub').oninput = function (e) { updateLpField(function (t) { t.subheading = e.target.value; }); };
    container.querySelector('#lpe-cta').oninput = function (e) { updateLpField(function (t) { t.ctaText = e.target.value; }); };
    container.querySelector('#lpe-color').oninput = function (e) { updateLpField(function (t) { t.themeColor = e.target.value; }); };
    container.querySelector('#lpe-camp').onchange = function (e) { updateLpField(function (t) { t.campaignId = e.target.value; }); };
    container.querySelector('#lpe-poster').onchange = function (e) { updateLpField(function (t) { t.posterId = e.target.value; t.customHeroImage = ''; }); };

    container.querySelector('#lpe-upload').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var url = URL.createObjectURL(file);
      updateLpField(function (t) { t.customHeroImage = url; });
      UI.toast('Uploaded custom hero image for preview.', 'success');
    };

    container.querySelectorAll('[data-lp-field]').forEach(function (cb) {
      cb.onchange = function () {
        var key = cb.getAttribute('data-lp-field');
        updateLpField(function (t) { t.fields[key] = cb.checked; });
      };
    });

    container.querySelector('#lpe-add-faq').onclick = function () {
      UI.openModal({
        title: 'Add FAQ Item',
        size: 'sm',
        bodyHtml:
          '<div class="form-group mb-3"><label class="form-label" for="faq-q">Question</label><input id="faq-q" class="form-input" placeholder="e.g., What documents are required for KYC?"></div>' +
          '<div class="form-group"><label class="form-label" for="faq-a">Approved Answer</label><textarea id="faq-a" class="form-textarea" placeholder="Plain-language answer referencing official docs..."></textarea></div>',
        footerHtml: '<button type="button" class="btn btn-secondary" id="faq-c">Cancel</button><button type="button" class="btn btn-primary" id="faq-s">Add FAQ</button>',
        onMount: function (dialog, close) {
          dialog.querySelector('#faq-c').onclick = close;
          dialog.querySelector('#faq-s').onclick = function () {
            var q = dialog.querySelector('#faq-q').value.trim();
            var a = dialog.querySelector('#faq-a').value.trim();
            if (!q || !a) return;
            var st = S.getState();
            var target = st.landingPages.find(function (p) { return p.id === lp.id; });
            if (target) { target.faqs.push({ q: q, a: a }); S.saveState(st); }
            close();
            render(container);
          };
        }
      });
    };

    var saveDraftBtn = container.querySelector('#lp-save-draft');
    if (saveDraftBtn) {
      saveDraftBtn.onclick = function () {
        var st = S.getState();
        var target = st.landingPages.find(function (p) { return p.id === lp.id; });
        if (target) { target.status = 'Draft'; S.saveState(st); }
        UI.toast('Landing page draft saved.', 'success');
        render(container);
      };
    }

    var pubBtn = container.querySelector('#lp-publish-sim');
    if (pubBtn) {
      pubBtn.onclick = function () {
        var st = S.getState();
        var target = st.landingPages.find(function (p) { return p.id === lp.id; });
        if (target) { target.status = 'Published (Demo)'; S.saveState(st); }
        UI.toast('Landing page published in Demo Simulation mode.', 'success');
        render(container);
      };
    }

    if (!canManage) {
      container.querySelectorAll('.builder-sidebar input, .builder-sidebar textarea, .builder-sidebar select, .builder-sidebar button').forEach(function (el) {
        el.disabled = true;
      });
    }

    container.querySelector('#lp-preview-modal').onclick = function () {
      var st = S.getState();
      var target = st.landingPages.find(function (p) { return p.id === lp.id; });
      var pObj = st.posters.find(function (x) { return x.id === target.posterId; });
      UI.openModal({
        title: target.title,
        subtitle: 'Full standalone landing page preview — form submission creates a live CRM lead',
        size: 'xl',
        bodyHtml: '<div id="lp-modal-frame">' + renderLandingPageHtml(target, pObj) + '</div>',
        onMount: function (dialog) {
          bindPreviewInteractions(dialog.querySelector('#lp-modal-frame'), target, container);
        }
      });
    };

    bindPreviewInteractions(container.querySelector('#lp-live-frame'), lp, container);
  }

  function computeIllustrativeSip(monthly, years, annualPct) {
    var months = years * 12;
    var r = (annualPct / 100) / 12;
    var totalInvested = monthly * months;
    var fv = r > 0 ? monthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r) : totalInvested;
    return { invested: Math.round(totalInvested), projected: Math.round(fv) };
  }

  function renderLandingPageHtml(lp, poster) {
    var S = window.SIPCRM.Store;
    var calc = computeIllustrativeSip(calcMonthly, calcYears, calcRate);
    var heroImgSrc = lp.customHeroImage || (poster ? poster.dataUrl : '');

    return '' +
      /* Top Bar */
      '<div style="padding:14px 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #E5EAF0;background:#FFFFFF;">' +
      '  <div class="flex items-center gap-2"><img src="assets/images/logo/idlc-sip-mark.svg" alt="" width="24" height="24"><span class="fw-600 text-strong">IDLC SIP</span></div>' +
      '  <span class="text-xs text-muted">Retail Investment Desk · Bangladesh</span>' +
      '</div>' +

      /* Hero + Live Lead Capture Form */
      '<div class="lp-hero-band" style="background:' + S.escapeHtml(lp.themeColor) + ';">' +
      '  <div class="lp-grid-2">' +
      '    <div>' +
      '      <h2 style="color:#FFFFFF;font-size:26px;font-weight:500;line-height:1.2;margin-bottom:12px;">' + S.escapeHtml(lp.heroHeading) + '</h2>' +
      '      <p style="color:#CBD5E1;font-size:14px;line-height:1.6;margin-bottom:16px;">' + S.escapeHtml(lp.subheading) + '</p>' +
      (heroImgSrc ? '<img src="' + heroImgSrc + '" alt="Campaign visual" style="width:100%;border-radius:10px;border:1px solid rgba(255,255,255,0.16);margin-top:8px;">' : '') +
      '    </div>' +

      /* Embedded Live Lead Capture Card */
      '    <div style="background:#FFFFFF;color:#1F2937;border-radius:12px;padding:20px;box-shadow:0 12px 30px rgba(0,0,0,0.2);">' +
      '      <h3 style="font-size:16px;font-weight:600;color:#111827;margin-bottom:4px;">Request a free SIP consultation</h3>' +
      '      <p style="font-size:12px;color:#64748B;margin-bottom:14px;">Submit to test instant lead creation in All Leads</p>' +
      '      <div id="lp-form-status"></div>' +
      '      <form class="lp-capture-form flex-col gap-3" novalidate>' +
      '        <div class="form-group"><label class="form-label" style="font-size:12px;">Full Name *</label><input name="name" class="form-input" placeholder="e.g., Nafis Chowdhury" required></div>' +
      '        <div class="form-group"><label class="form-label" style="font-size:12px;">Mobile Number (BD) *</label><input name="phone" class="form-input mono" placeholder="01712345678" required></div>' +
      (lp.fields.email ? '<div class="form-group"><label class="form-label" style="font-size:12px;">Email Address *</label><input name="email" type="email" class="form-input" placeholder="name@example.com" required></div>' : '') +
      '        <div class="form-grid">' +
      (lp.fields.city ? '<div class="form-group"><label class="form-label" style="font-size:12px;">City</label><select name="city" class="form-select"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Rajshahi</option><option>Khulna</option></select></div>' : '') +
      (lp.fields.monthlyAmount ? '<div class="form-group"><label class="form-label" style="font-size:12px;">Monthly SIP (BDT)</label><input name="amount" type="number" min="1000" step="500" class="form-input mono" value="5000"></div>' : '') +
      '        </div>' +
      (lp.fields.horizon ? '<div class="form-group"><label class="form-label" style="font-size:12px;">Investment Horizon</label><select name="horizon" class="form-select"><option>3 Years</option><option selected>5 Years</option><option>7 Years</option><option>10 Years</option></select></div>' : '') +
      '        <label class="checkbox-row text-xs"><input type="checkbox" name="consent" checked> I consent to IDLC SIP advisors contacting me via phone/email.</label>' +
      '        <button type="submit" class="btn btn-accent" style="width:100%;">' + S.escapeHtml(lp.ctaText) + '</button>' +
      '      </form>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* Benefits & How SIP Works */
      '<div class="lp-section">' +
      '  <h3 style="font-size:17px;margin-bottom:14px;">How Systematic Investment Plans work</h3>' +
      '  <div class="dashboard-grid-3" style="margin-bottom:0;">' +
      '    <div class="lp-calc-card"><div class="mono text-xs text-accent mb-1">01</div><div class="text-sm fw-600 text-strong">Choose monthly amount</div><p class="text-xs text-secondary mt-1">Select a comfortable monthly contribution aligned with your personal goal.</p></div>' +
      '    <div class="lp-calc-card"><div class="mono text-xs text-accent mb-1">02</div><div class="text-sm fw-600 text-strong">Complete KYC &amp; Mandate</div><p class="text-xs text-secondary mt-1">Submit NID and bank details with guided advisor support for automated monthly debit.</p></div>' +
      '    <div class="lp-calc-card"><div class="mono text-xs text-accent mb-1">03</div><div class="text-sm fw-600 text-strong">Invest steadily over time</div><p class="text-xs text-secondary mt-1">Buy units consistently across market cycles without attempting to time prices.</p></div>' +
      '  </div>' +
      '</div>' +

      /* Illustrative SIP Calculator */
      '<div class="lp-section">' +
      '  <div class="lp-calc-card">' +
      '    <div class="flex items-center justify-between flex-wrap gap-2 mb-3">' +
      '      <h3 style="font-size:16px;">Illustrative SIP Goal Calculator</h3>' +
      '      <span class="badge badge-warning">Illustrative Only — Returns Not Guaranteed</span>' +
      '    </div>' +
      '    <div class="form-grid cols-3 mb-4">' +
      '      <div class="form-group"><label class="form-label text-xs">Monthly Amount: <strong class="mono lp-calc-m-val">' + S.formatBDT(calcMonthly) + '</strong></label><input type="range" class="lp-calc-m" min="1000" max="50000" step="1000" value="' + calcMonthly + '"></div>' +
      '      <div class="form-group"><label class="form-label text-xs">Horizon: <strong class="mono lp-calc-y-val">' + calcYears + ' years</strong></label><input type="range" class="lp-calc-y" min="1" max="20" step="1" value="' + calcYears + '"></div>' +
      '      <div class="form-group"><label class="form-label text-xs">Hypothetical Rate: <strong class="mono lp-calc-r-val">' + calcRate + '% p.a.</strong></label><input type="range" class="lp-calc-r" min="4" max="15" step="1" value="' + calcRate + '"></div>' +
      '    </div>' +
      '    <div class="flex items-center justify-between flex-wrap gap-4" style="padding-top:12px;border-top:1px solid #E5EAF0;">' +
      '      <div><div class="text-xs text-muted">Total Illustrative Contribution</div><div class="mono text-lg fw-600 text-strong lp-calc-inv">' + S.formatBDT(calc.invested) + '</div></div>' +
      '      <div><div class="text-xs text-muted">Hypothetical Projected Value (Non-Guaranteed)</div><div class="mono text-lg fw-600 text-accent lp-calc-fv">' + S.formatBDT(calc.projected) + '</div></div>' +
      '    </div>' +
      '    <p class="text-xs text-muted mt-3">This calculator uses a mathematical compounding assumption purely for educational illustration. Actual SIP returns depend on market performance and are never guaranteed.</p>' +
      '  </div>' +
      '</div>' +

      /* FAQs */
      '<div class="lp-section">' +
      '  <h3 style="font-size:17px;margin-bottom:12px;">Frequently asked questions</h3>' +
      lp.faqs.map(function (f) {
        return '<div style="padding:10px 0;border-bottom:1px solid #E5EAF0;"><div class="text-sm fw-600 text-strong">' + S.escapeHtml(f.q) + '</div><div class="text-xs text-secondary mt-1">' + S.escapeHtml(f.a) + '</div></div>';
      }).join('') +
      '</div>' +

      /* Risk Disclosure Footer */
      '<div style="padding:16px 24px;background:#F8FAFC;border-top:1px solid #E5EAF0;font-size:12px;color:#64748B;">' +
      '  <strong>Risk Disclosure:</strong> Mutual fund and SIP investments are subject to capital market risks. Returns are not guaranteed. Please consult official approved IDLC product documentation for verified fees, minimum contributions, and withdrawal terms before investing.' +
      '</div>';
  }

  function bindPreviewInteractions(scopeEl, lp, parentContainer) {
    if (!scopeEl) return;
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    // Live Illustrative Calculator Sliders
    function refreshCalc() {
      var m = Number(scopeEl.querySelector('.lp-calc-m').value);
      var y = Number(scopeEl.querySelector('.lp-calc-y').value);
      var r = Number(scopeEl.querySelector('.lp-calc-r').value);
      calcMonthly = m; calcYears = y; calcRate = r;
      var res = computeIllustrativeSip(m, y, r);
      scopeEl.querySelector('.lp-calc-m-val').textContent = S.formatBDT(m);
      scopeEl.querySelector('.lp-calc-y-val').textContent = y + ' years';
      scopeEl.querySelector('.lp-calc-r-val').textContent = r + '% p.a.';
      scopeEl.querySelector('.lp-calc-inv').textContent = S.formatBDT(res.invested);
      scopeEl.querySelector('.lp-calc-fv').textContent = S.formatBDT(res.projected);
    }
    ['.lp-calc-m', '.lp-calc-y', '.lp-calc-r'].forEach(function (sel) {
      var input = scopeEl.querySelector(sel);
      if (input) input.addEventListener('input', refreshCalc);
    });

    // Live Lead Capture Form Submission
    var form = scopeEl.querySelector('.lp-capture-form');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var statusEl = scopeEl.querySelector('#lp-form-status');
        var name = (form.querySelector('[name="name"]') || {}).value || '';
        var phone = (form.querySelector('[name="phone"]') || {}).value || '';
        var email = (form.querySelector('[name="email"]') || {}).value || (name.toLowerCase().replace(/\s+/g, '.') + '@demo-investor.com');
        var city = (form.querySelector('[name="city"]') || {}).value || 'Dhaka';
        var amount = Number((form.querySelector('[name="amount"]') || {}).value || 5000);
        var horizon = (form.querySelector('[name="horizon"]') || {}).value || '5 Years';
        var consent = form.querySelector('[name="consent"]') ? form.querySelector('[name="consent"]').checked : true;

        if (!name.trim() || !S.isValidBDPhone(phone)) {
          statusEl.innerHTML = '<div class="notice-banner danger mb-3 text-xs">Please enter your full name and a valid Bangladeshi mobile number (e.g., 01712345678).</div>';
          return;
        }
        if (!consent) {
          statusEl.innerHTML = '<div class="notice-banner warning mb-3 text-xs">Please tick the contact consent box before submitting.</div>';
          return;
        }

        var dup = S.findDuplicateLead(phone, email);
        if (dup) {
          statusEl.innerHTML = '<div class="notice-banner warning mb-3 text-xs">An investor record with this phone/email already exists (' + dup.id + ' — ' + S.escapeHtml(dup.name) + '). Duplicate prevented.</div>';
          UI.toast('Duplicate prevented for ' + dup.name + ' (' + dup.id + ').', 'warning');
          return;
        }

        var created = S.createLead({
          name: name.trim(),
          phone: phone,
          email: email,
          city: city,
          monthlyIntent: amount,
          horizon: horizon,
          source: 'Website Landing Page',
          campaignId: lp.campaignId,
          landingPageId: lp.id,
          consentToContact: true,
          callbackRequested: true
        });

        form.reset();
        statusEl.innerHTML =
          '<div class="notice-banner teal mb-3 text-xs">' +
          '  <div><strong>Thank you, ' + S.escapeHtml(created.name) + '.</strong> Lead <span class="mono">' + created.id + '</span> has been captured and assigned automatically. <button type="button" class="btn btn-primary btn-sm" style="margin-top:6px;" id="lp-jump-new-lead">View in All Leads</button></div>' +
          '</div>';
        UI.toast('Landing page lead "' + created.name + '" (' + created.id + ') is now live in All Leads.', 'success');

        var jumpBtn = statusEl.querySelector('#lp-jump-new-lead');
        if (jumpBtn) {
          jumpBtn.onclick = function () {
            UI.closeModal();
            window.SIPCRM.App.navigate('lead-detail', created.id);
          };
        }
      });
    }
  }

  function openWithPoster(posterId) {
    var st = window.SIPCRM.Store.getState();
    var target = st.landingPages.find(function (p) { return p.id === selectedLpId; }) || st.landingPages[0];
    if (target) {
      target.posterId = posterId;
      target.customHeroImage = '';
      window.SIPCRM.Store.saveState(st);
    }
    window.SIPCRM.App.navigate('landing-pages', target.id);
  }

  window.SIPCRM.Modules.LandingPage = {
    render: render,
    openWithPoster: openWithPoster
  };
})();
