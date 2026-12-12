/* ==========================================================================
   Module 12 & Campaign Intelligence — Email Campaigns (5-Step Wizard)
   + Unified Campaign Intelligence Dashboard connected to TrustLens Radar.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var wizardOpen = false;
  var wizardStep = 1;
  var draft = null;

  function resetDraft(state) {
    var tpl = state.emailTemplates[0];
    draft = {
      name: '',
      subject: tpl.subject,
      description: '',
      objective: 'Lead Generation',
      segment: 'All Consented Leads',
      templateId: tpl.id,
      heading: tpl.heading,
      body: tpl.body,
      posterId: state.posters[0] ? state.posters[0].id : '',
      ctaText: tpl.ctaText,
      disclaimer: tpl.disclaimer,
      extraBlocks: []
    };
    wizardStep = 1;
  }

  function getSegmentRecipients(state, segment) {
    // Strictly respect contact preferences, consent, and unsubscribe status
    var eligible = state.leads.filter(function (l) {
      return l.consentToContact && !l.unsubscribed && l.email;
    });
    if (segment === 'New Leads') return eligible.filter(function (l) { return l.stage === 'New'; });
    if (segment === 'Interested Leads') return eligible.filter(function (l) { return l.stage === 'Interested'; });
    if (segment === 'Qualified Leads') return eligible.filter(function (l) { return l.stage === 'Qualified'; });
    if (segment === 'KYC Pending') return eligible.filter(function (l) { return l.stage === 'KYC Pending'; });
    if (segment === 'Application Started') return eligible.filter(function (l) { return l.stage === 'Application Started'; });
    if (segment === 'Inactive Leads') return eligible.filter(function (l) { return !l.lastContacted || l.daysInMilestone >= 3; });
    if (segment === 'Facebook Leads') return eligible.filter(function (l) { return l.source === 'Facebook'; });
    if (segment === 'Website Landing Page') return eligible.filter(function (l) { return l.source === 'Website Landing Page'; });
    return eligible;
  }

  function render(container, requestedSubtab) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var canManage = window.SIPCRM.Permissions.canManageMarketing(state.activeRole);
    if (!canManage) wizardOpen = false;

    if (requestedSubtab === 'wizard' && canManage) {
      if (!draft) resetDraft(state);
      wizardOpen = true;
    }

    if (wizardOpen) {
      renderWizard(container, state);
      return;
    }

    var campaigns = state.campaigns;
    var totalSent = campaigns.reduce(function (s, c) { return s + (c.stats.sent || 0); }, 0);
    var totalDelivered = campaigns.reduce(function (s, c) { return s + (c.stats.delivered || 0); }, 0);
    var totalOpened = campaigns.reduce(function (s, c) { return s + (c.stats.opened || 0); }, 0);
    var totalClicked = campaigns.reduce(function (s, c) { return s + (c.stats.clicked || 0); }, 0);
    var deliveryRate = totalSent ? ((totalDelivered / totalSent) * 100).toFixed(1) + '%' : '—';
    var openRate = totalDelivered ? ((totalOpened / totalDelivered) * 100).toFixed(1) + '%' : '—';
    var clickRate = totalOpened ? ((totalClicked / totalOpened) * 100).toFixed(1) + '%' : '—';
    var campLeads = state.leads.filter(function (l) { return Boolean(l.campaignId); }).length;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Email Campaigns</h1>' +
      '    <p class="page-subtitle">Consent-compliant investor communication campaigns (all delivery and engagement metrics are simulated)</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-secondary" id="ec-open-radar">' + UI.icon('radar', 15) + ' Confusion Radar</button>' +
      (canManage ? '    <button type="button" class="btn btn-primary" id="ec-create-btn">' + UI.icon('plus', 15) + ' Create Campaign</button>' : '<span class="badge badge-neutral">View-only</span>') +
      '  </div>' +
      '</div>' +

      '<div class="kpi-grid-8">' +
      kpiMini('Total Campaigns', campaigns.length, 'Active & drafts') +
      kpiMini('Drafts', campaigns.filter(function (c) { return c.status === 'Draft'; }).length, 'Editable') +
      kpiMini('Scheduled', campaigns.filter(function (c) { return c.status.indexOf('Scheduled') !== -1; }).length, 'Simulated queue') +
      kpiMini('Simulated Sends', totalSent.toLocaleString(), 'No real delivery') +
      kpiMini('Delivery Rate', deliveryRate, 'Simulated') +
      kpiMini('Open Rate', openRate, 'Simulated') +
      kpiMini('Click Rate', clickRate, 'Simulated') +
      kpiMini('Campaign Leads', campLeads, 'Attributed in CRM') +
      '</div>' +

      '<div class="card">' +
      '  <div class="card-header"><div><h2 class="card-title">Campaign performance ledger</h2><p class="card-subtitle">Simulated delivery metrics paired with actual CRM-attributed leads</p></div></div>' +
      '  <div class="table-wrapper"><table class="data-table">' +
      '    <thead><tr><th>Campaign</th><th>Objective</th><th>Status</th><th data-numeric="true">Sent (Sim)</th><th data-numeric="true">Opened</th><th data-numeric="true">Clicked</th><th data-numeric="true">CRM Leads</th><th>TrustLens Signal</th></tr></thead>' +
      '    <tbody>' +
      campaigns.map(function (c) {
        var leadsCnt = state.leads.filter(function (l) { return l.campaignId === c.id; }).length;
        var openPct = c.stats.delivered ? Math.round((c.stats.opened / c.stats.delivered) * 100) + '%' : '—';
        var clickPct = c.stats.opened ? Math.round((c.stats.clicked / c.stats.opened) * 100) + '%' : '—';
        return '<tr>' +
          '<td><div class="fw-500 text-strong">' + S.escapeHtml(c.name) + '</div><div class="text-xs text-muted">' + S.escapeHtml(c.subject) + '</div></td>' +
          '<td class="text-xs">' + S.escapeHtml(c.objective) + '</td>' +
          '<td><span class="badge ' + (c.status === 'Draft' ? 'badge-neutral' : 'badge-teal') + '">' + S.escapeHtml(c.status) + '</span></td>' +
          '<td class="mono text-xs">' + c.stats.sent.toLocaleString() + '</td>' +
          '<td class="mono text-xs">' + c.stats.opened + ' (' + openPct + ')</td>' +
          '<td class="mono text-xs">' + c.stats.clicked + ' (' + clickPct + ')</td>' +
          '<td class="mono fw-600 text-strong">' + leadsCnt + '</td>' +
          '<td>' + (c.confusionSnapshot ? '<span class="badge badge-warning">' + c.confusionSnapshot.percent + '% ' + S.escapeHtml(c.confusionSnapshot.topTopic) + '</span>' : '<span class="text-xs text-muted">No alerts</span>') + '</td>' +
          '</tr>';
      }).join('') +
      '    </tbody></table></div>' +
      '</div>';

    var createBtn = container.querySelector('#ec-create-btn');
    if (createBtn) {
      createBtn.onclick = function () {
        resetDraft(state);
        wizardOpen = true;
        render(container);
      };
    }
    container.querySelector('#ec-open-radar').onclick = function () {
      window.SIPCRM.App.navigate('trustlens', null, 'radar');
    };
  }

  function kpiMini(label, val, sub) {
    return '<div class="kpi-card" style="cursor:default;"><div class="kpi-label">' + label + '</div><div class="kpi-value num">' + val + '</div><div class="text-xs text-muted">' + sub + '</div></div>';
  }

  function renderWizard(container, state) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var steps = ['1. Details', '2. Audience', '3. Template', '4. Email Designer', '5. Review & Simulate'];
    var recipients = getSegmentRecipients(state, draft.segment);
    var excludedCount = state.leads.filter(function (l) { return !l.consentToContact || l.unsubscribed; }).length;
    var poster = state.posters.find(function (p) { return p.id === draft.posterId; });

    var stepContent = '';
    if (wizardStep === 1) {
      stepContent =
        '<div class="form-grid">' +
        '  <div class="form-group full"><label class="form-label" for="cw-name">Campaign Name <span class="form-required">*</span></label><input id="cw-name" class="form-input" placeholder="e.g., Q4 Retail SIP Awareness Drive" value="' + S.escapeHtml(draft.name) + '"></div>' +
        '  <div class="form-group full"><label class="form-label" for="cw-subj">Email Subject Line <span class="form-required">*</span></label><input id="cw-subj" class="form-input" value="' + S.escapeHtml(draft.subject) + '"></div>' +
        '  <div class="form-group"><label class="form-label" for="cw-obj">Campaign Objective</label><select id="cw-obj" class="form-select">' +
        ['Lead Generation', 'Onboarding & Activation', 'KYC Recovery', 'Investor Education'].map(function (o) {
          return '<option ' + (draft.objective === o ? 'selected' : '') + '>' + o + '</option>';
        }).join('') +
        '  </select></div>' +
        '  <div class="form-group full"><label class="form-label" for="cw-desc">Campaign Description</label><textarea id="cw-desc" class="form-textarea">' + S.escapeHtml(draft.description) + '</textarea></div>' +
        '</div>';
    } else if (wizardStep === 2) {
      var segments = ['All Consented Leads', 'New Leads', 'Interested Leads', 'Qualified Leads', 'KYC Pending', 'Application Started', 'Inactive Leads', 'Facebook Leads', 'Website Landing Page'];
      stepContent =
        '<div class="notice-banner teal mb-4">' + UI.icon('shield', 16) +
        '<span class="text-xs"><strong>Consent safeguard active:</strong> ' + excludedCount + ' unsubscribed or non-consented lead(s) are automatically excluded from audience selection.</span></div>' +
        '<div class="form-group mb-4"><label class="form-label" for="cw-seg">Target Audience Segment</label><select id="cw-seg" class="form-select">' +
        segments.map(function (seg) {
          return '<option ' + (draft.segment === seg ? 'selected' : '') + '>' + seg + '</option>';
        }).join('') +
        '</select></div>' +
        '<div class="card card-body compact"><div class="text-sm fw-600 text-strong">Eligible consented recipients: <span class="mono text-accent">' + recipients.length + '</span></div>' +
        '<div class="text-xs text-muted mt-1">Preview: ' + recipients.slice(0, 6).map(function (r) { return S.escapeHtml(r.name); }).join(', ') + (recipients.length > 6 ? ' + ' + (recipients.length - 6) + ' more' : '') + '</div></div>';
    } else if (wizardStep === 3) {
      stepContent =
        '<div class="dashboard-grid-2">' +
        state.emailTemplates.map(function (t) {
          var sel = draft.templateId === t.id;
          return '<div class="card card-body" style="' + (sel ? 'border-color:var(--color-accent);background:var(--color-accent-soft);' : '') + '">' +
            '<div class="flex items-center justify-between mb-2"><span class="fw-600 text-strong">' + S.escapeHtml(t.name) + '</span>' + (sel ? '<span class="badge badge-teal">Selected</span>' : '') + '</div>' +
            '<div class="text-xs text-muted mb-2">Subject: ' + S.escapeHtml(t.subject) + '</div>' +
            '<p class="text-xs text-secondary mb-3">' + S.escapeHtml(t.body.slice(0, 120)) + '...</p>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-pick-tpl="' + t.id + '">' + (sel ? 'Using Template' : 'Select Template') + '</button>' +
            '</div>';
        }).join('') +
        '</div>';
    } else if (wizardStep === 4) {
      stepContent =
        '<div class="detail-grid-2">' +
        '  <div class="flex-col gap-3">' +
        '    <div class="form-group"><label class="form-label" for="ed-heading">Main Heading</label><input id="ed-heading" class="form-input" value="' + S.escapeHtml(draft.heading) + '"></div>' +
        '    <div class="form-group"><label class="form-label" for="ed-poster">Promotional Poster (from Poster Library)</label><select id="ed-poster" class="form-select"><option value="">No poster image</option>' +
        state.posters.map(function (p) { return '<option value="' + p.id + '" ' + (draft.posterId === p.id ? 'selected' : '') + '>' + S.escapeHtml(p.name) + '</option>'; }).join('') +
        '    </select></div>' +
        '    <div class="form-group"><label class="form-label" for="ed-body">Email Body Copy</label><textarea id="ed-body" class="form-textarea" rows="5">' + S.escapeHtml(draft.body) + '</textarea></div>' +
        '    <div class="form-group"><label class="form-label" for="ed-cta">CTA Button Text</label><input id="ed-cta" class="form-input" value="' + S.escapeHtml(draft.ctaText) + '"></div>' +
        '    <div class="form-group"><label class="form-label" for="ed-disc">Mandatory Risk Disclaimer</label><textarea id="ed-disc" class="form-textarea" rows="2">' + S.escapeHtml(draft.disclaimer) + '</textarea></div>' +
        '    <div class="flex items-center gap-2"><button type="button" class="btn btn-secondary btn-sm" id="ed-add-block">+ Add FAQ / Tip Block</button></div>' +
        '  </div>' +
        '  <div>' +
        '    <div class="text-xs fw-600 text-muted mb-2">Live Email Preview</div>' +
        '    <div id="live-email-preview-mount">' + renderEmailPreview(draft, poster) + '</div>' +
        '  </div>' +
        '</div>';
    } else {
      stepContent =
        '<div class="detail-grid-2">' +
        '  <div class="flex-col gap-3">' +
        '    <div class="notice-banner info">' + UI.icon('info', 16) + '<span class="text-xs"><strong>Simulation Mode:</strong> No real emails are sent. Simulating a send records illustrative campaign performance inside the workspace.</span></div>' +
        '    <div class="card card-body flex-col gap-2">' +
        '      <div class="flex justify-between text-sm"><span class="text-muted">Campaign Name</span><span class="fw-500 text-strong">' + S.escapeHtml(draft.name || 'Untitled SIP Campaign') + '</span></div>' +
        '      <div class="flex justify-between text-sm"><span class="text-muted">Subject</span><span class="fw-500 text-strong">' + S.escapeHtml(draft.subject) + '</span></div>' +
        '      <div class="flex justify-between text-sm"><span class="text-muted">Segment</span><span class="fw-500 text-strong">' + S.escapeHtml(draft.segment) + '</span></div>' +
        '      <div class="flex justify-between text-sm"><span class="text-muted">Consented Recipients</span><span class="mono fw-600 text-accent">' + recipients.length + '</span></div>' +
        '    </div>' +
        '    <div class="flex items-center gap-2 flex-wrap">' +
        '      <button type="button" class="btn btn-secondary" id="cw-test-sim">Simulate Test Email</button>' +
        '      <button type="button" class="btn btn-secondary" id="cw-sched-sim">Schedule Simulation</button>' +
        '      <button type="button" class="btn btn-accent" id="cw-send-sim">Send Simulation</button>' +
        '    </div>' +
        '  </div>' +
        '  <div>' + renderEmailPreview(draft, poster) + '</div>' +
        '</div>';
    }

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy"><h1 class="page-title">Create Email Campaign</h1><p class="page-subtitle">5-step guided campaign workflow with consent safeguards and simulated delivery</p></div>' +
      '  <div class="page-actions"><button type="button" class="btn btn-secondary" id="cw-exit">Back to Campaigns</button></div>' +
      '</div>' +
      '<div class="wizard-steps">' +
      steps.map(function (st, idx) {
        var n = idx + 1;
        var cls = n === wizardStep ? 'active' : (n < wizardStep ? 'done' : '');
        return '<button type="button" class="wizard-step ' + cls + '" data-wiz-step="' + n + '"><span class="wizard-step-num">' + n + '</span><span>' + st.slice(3) + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-body">' + stepContent + '</div>' +
      '  <div class="card-footer flex items-center justify-between">' +
      '    <button type="button" class="btn btn-secondary" id="cw-prev" ' + (wizardStep === 1 ? 'disabled' : '') + '>Previous</button>' +
      '    <div class="flex items-center gap-2">' +
      '      <button type="button" class="btn btn-ghost" id="cw-save-draft">Save Draft</button>' +
      (wizardStep < 5 ? '<button type="button" class="btn btn-primary" id="cw-next">Next Step</button>' : '') +
      '    </div>' +
      '  </div>' +
      '</div>';

    function captureStepInputs() {
      if (wizardStep === 1) {
        draft.name = container.querySelector('#cw-name').value.trim();
        draft.subject = container.querySelector('#cw-subj').value.trim();
        draft.objective = container.querySelector('#cw-obj').value;
        draft.description = container.querySelector('#cw-desc').value.trim();
      } else if (wizardStep === 2) {
        draft.segment = container.querySelector('#cw-seg').value;
      } else if (wizardStep === 4) {
        draft.heading = container.querySelector('#ed-heading').value;
        draft.posterId = container.querySelector('#ed-poster').value;
        draft.body = container.querySelector('#ed-body').value;
        draft.ctaText = container.querySelector('#ed-cta').value;
        draft.disclaimer = container.querySelector('#ed-disc').value;
      }
    }

    container.querySelector('#cw-exit').onclick = function () { wizardOpen = false; render(container); };
    container.querySelector('#cw-prev').onclick = function () { captureStepInputs(); wizardStep = Math.max(1, wizardStep - 1); render(container); };
    var nextBtn = container.querySelector('#cw-next');
    if (nextBtn) {
      nextBtn.onclick = function () {
        captureStepInputs();
        if (wizardStep === 1 && !draft.name) {
          draft.name = 'SIP Campaign — ' + S.formatDate(S.todayISO());
        }
        wizardStep = Math.min(5, wizardStep + 1);
        render(container);
      };
    }

    container.querySelectorAll('[data-wiz-step]').forEach(function (btn) {
      btn.onclick = function () {
        captureStepInputs();
        wizardStep = Number(btn.getAttribute('data-wiz-step'));
        render(container);
      };
    });

    if (wizardStep === 2) {
      container.querySelector('#cw-seg').onchange = function (e) { draft.segment = e.target.value; render(container); };
    }
    if (wizardStep === 3) {
      container.querySelectorAll('[data-pick-tpl]').forEach(function (btn) {
        btn.onclick = function () {
          var tpl = state.emailTemplates.find(function (t) { return t.id === btn.getAttribute('data-pick-tpl'); });
          if (tpl) {
            draft.templateId = tpl.id;
            draft.subject = tpl.subject;
            draft.heading = tpl.heading;
            draft.body = tpl.body;
            draft.ctaText = tpl.ctaText;
            draft.disclaimer = tpl.disclaimer;
            render(container);
          }
        };
      });
    }
    if (wizardStep === 4) {
      var refreshLiveEmail = function () {
        captureStepInputs();
        var prevMount = container.querySelector('#live-email-preview-mount');
        var pObj = state.posters.find(function (x) { return x.id === draft.posterId; });
        if (prevMount) prevMount.innerHTML = renderEmailPreview(draft, pObj);
      };
      ['#ed-heading', '#ed-body', '#ed-cta', '#ed-disc'].forEach(function (sel) {
        var el = container.querySelector(sel);
        if (el) el.addEventListener('input', refreshLiveEmail);
      });
      container.querySelector('#ed-poster').onchange = refreshLiveEmail;
      container.querySelector('#ed-add-block').onclick = function () {
        captureStepInputs();
        draft.extraBlocks.push('Reminder: You can schedule a 10-minute guidance call with your assigned IDLC advisor to verify KYC documents and bank mandate steps.');
        render(container);
      };
    }

    function persistCampaign(statusLabel, simulateStats) {
      captureStepInputs();
      var st = S.getState();
      var recCount = Math.max(12, getSegmentRecipients(st, draft.segment).length * 20);
      var stats = simulateStats
        ? { sent: recCount, delivered: Math.round(recCount * 0.96), opened: Math.round(recCount * 0.44), clicked: Math.round(recCount * 0.16), unsubscribed: 1, bounced: Math.max(1, Math.round(recCount * 0.04)) }
        : { sent: 0, delivered: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0 };

      st.campaigns.unshift({
        id: 'CMP-' + String(st.campaigns.length + 1).padStart(2, '0'),
        name: draft.name || 'New SIP Email Campaign',
        subject: draft.subject,
        description: draft.description,
        objective: draft.objective,
        channel: 'Email Campaign',
        status: statusLabel,
        landingPageId: 'LP-01',
        posterId: draft.posterId || 'PST-01',
        createdAt: new Date().toISOString(),
        stats: stats,
        confusionSnapshot: null
      });
      S.saveState(st);
      wizardOpen = false;
      UI.toast('Campaign "' + (draft.name || 'New SIP Email Campaign') + '" saved as ' + statusLabel + '.', 'success');
      render(container);
    }

    container.querySelector('#cw-save-draft').onclick = function () { persistCampaign('Draft', false); };
    if (wizardStep === 5) {
      container.querySelector('#cw-test-sim').onclick = function () {
        UI.toast('Simulated test email preview delivered to your workspace inbox (no real email sent).', 'info');
      };
      container.querySelector('#cw-sched-sim').onclick = function () { persistCampaign('Scheduled (Simulated)', false); };
      container.querySelector('#cw-send-sim').onclick = function () { persistCampaign('Sent (Simulated)', true); };
    }
  }

  function renderEmailPreview(d, poster) {
    var S = window.SIPCRM.Store;
    return '<div class="email-canvas-shell">' +
      '<div style="background:#C82027;color:#FFFFFF;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;">' +
      '  <span style="font-weight:600;font-size:15px;">IDLC SIP Workspace</span>' +
      '  <span style="font-size:11px;color:#FDECEC;">Retail Investor Communication</span>' +
      '</div>' +
      (poster ? '<img src="' + poster.dataUrl + '" alt="' + S.escapeHtml(poster.name) + '" style="width:100%;height:auto;display:block;">' : '') +
      '<div style="padding:22px 20px;">' +
      '  <h3 style="font-size:18px;color:#111827;margin-bottom:10px;">' + S.escapeHtml(d.heading) + '</h3>' +
      '  <p style="font-size:14px;color:#52525B;white-space:pre-line;line-height:1.6;">' + S.escapeHtml(d.body) + '</p>' +
      (d.extraBlocks || []).map(function (b) {
        return '<div style="margin-top:12px;padding:10px 12px;background:#FDF2F2;border-left:3px solid #C82027;font-size:13px;color:#1F2937;">' + S.escapeHtml(b) + '</div>';
      }).join('') +
      '  <div style="margin-top:18px;"><span style="display:inline-block;padding:10px 18px;background:#C82027;color:#FFFFFF;border-radius:8px;font-size:13px;font-weight:500;">' + S.escapeHtml(d.ctaText) + '</span></div>' +
      '</div>' +
      '<div style="padding:14px 20px;background:#F8FAFC;border-top:1px solid #E5EAF0;font-size:11px;color:#64748B;line-height:1.5;">' +
      S.escapeHtml(d.disclaimer) +
      '<div style="margin-top:6px;">Manage communication preferences · Unsubscribe</div>' +
      '</div>' +
      '</div>';
  }

  /* ---------- Module 9: Campaign Intelligence View ---------- */
  function renderIntelligence(container) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var sourceStats = window.SIPCRM.Constants.LEAD_SOURCES.map(function (src) {
      var list = state.leads.filter(function (l) { return l.source === src; });
      var active = list.filter(function (l) { return l.stage === 'Active SIP'; });
      var potential = list.filter(function (l) { return l.stage !== 'Active SIP' && l.stage !== 'Lost' && l.stage !== 'Not Interested'; }).reduce(function (s, l) { return s + l.monthlyIntent; }, 0);
      var activated = active.reduce(function (s, l) { return s + (l.activatedMonthlyAmount || 0); }, 0);
      return { source: src, total: list.length, active: active.length, conv: list.length ? Math.round((active.length / list.length) * 100) : 0, potential: potential, activated: activated };
    }).filter(function (x) { return x.total > 0; }).sort(function (a, b) { return b.total - a.total; });

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Campaign Intelligence</h1>' +
      '    <p class="page-subtitle">Connecting acquisition channel performance with TrustLens Campaign Confusion Radar</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-secondary" id="ci-open-lp">' + UI.icon('layout', 15) + ' Landing Pages</button>' +
      '    <button type="button" class="btn btn-primary" id="ci-open-ec">' + UI.icon('mail', 15) + ' Email Campaigns</button>' +
      '  </div>' +
      '</div>' +
      /* Feature Brief — What is Campaign Intelligence? */
      '<div class="feature-brief-card">' +
      '  <div class="feature-brief-head">' +
      '    <span class="feature-brief-title">' + UI.icon('radar', 16) + ' What is Campaign Intelligence?</span>' +
      '    <span class="badge badge-teal">' + UI.icon('shield', 12) + ' Uses AI Insights</span>' +
      '  </div>' +
      '  <p class="feature-brief-desc">Campaign Intelligence combines AI-powered conversation insights from SIP TrustLens with real CRM acquisition tracking. It shows marketing and leadership which campaigns generate confirmed monthly SIP activations—and warns when a poster, ad headline, or landing page is causing recurring investor misunderstandings so messaging can be improved quickly.</p>' +
      '  <div class="feature-brief-pills">' +
      '    <span class="feature-brief-pill">AI Campaign Confusion Radar</span>' +
      '    <span class="feature-brief-pill">Channel-to-SIP activation comparison</span>' +
      '    <span class="feature-brief-pill">Direct links to posters &amp; landing pages</span>' +
      '  </div>' +
      '</div>' +

      '<div id="ci-radar-mount" class="mb-6"></div>' +
      '<div class="card">' +
      '  <div class="card-header"><div><h2 class="card-title">Acquisition channel activation comparison</h2><p class="card-subtitle">Comparing lead volume, activation rate, unconfirmed intent, and confirmed activated monthly SIP</p></div></div>' +
      '  <div class="table-wrapper"><table class="data-table">' +
      '    <thead><tr><th>Channel Source</th><th data-numeric="true">Leads</th><th data-numeric="true">Active SIP</th><th data-numeric="true">Activation Rate</th><th data-numeric="true">Pending Intent / mo</th><th data-numeric="true">Activated SIP / mo</th></tr></thead>' +
      '    <tbody>' +
      sourceStats.map(function (r) {
        return '<tr><td class="fw-500 text-strong">' + S.escapeHtml(r.source) + '</td><td class="mono">' + r.total + '</td><td class="mono text-accent fw-600">' + r.active + '</td><td class="mono">' + r.conv + '%</td><td class="mono">' + S.formatBDT(r.potential) + '</td><td class="mono fw-600 text-accent">' + S.formatBDT(r.activated) + '</td></tr>';
      }).join('') +
      '    </tbody></table></div>' +
      '</div>';

    window.SIPCRM.Modules.TrustLens.renderConfusionRadarScreen(container.querySelector('#ci-radar-mount'), state);
    container.querySelector('#ci-open-lp').onclick = function () { window.SIPCRM.App.navigate('landing-pages'); };
    container.querySelector('#ci-open-ec').onclick = function () { window.SIPCRM.App.navigate('email-campaigns'); };
  }

  function openWithPoster(posterId) {
    var st = window.SIPCRM.Store.getState();
    resetDraft(st);
    draft.posterId = posterId;
    wizardStep = 4;
    wizardOpen = true;
    window.SIPCRM.App.navigate('email-campaigns');
  }

  window.SIPCRM.Modules.Campaigns = {
    render: render,
    renderIntelligence: renderIntelligence,
    openWithPoster: openWithPoster
  };
})();
