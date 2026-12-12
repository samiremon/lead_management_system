/* ==========================================================================
   Module 16 — Workspace Settings (All 12 Configurable Sections)
   Changes persist to localStorage and actively control priority rules, SLA
   thresholds, assignment logic, recovery rules, and Demo Data reset.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var SECTIONS = [
    { id: 'profile', label: 'Profile & Workspace' },
    { id: 'team', label: 'Team & Roles' },
    { id: 'stages', label: 'Lead Stages' },
    { id: 'priority', label: 'Lead Priority Rules' },
    { id: 'assignment', label: 'Assignment Rules' },
    { id: 'sla', label: 'Follow-up SLA' },
    { id: 'momentum', label: 'Momentum Recovery Rules' },
    { id: 'communication', label: 'Communication Preferences' },
    { id: 'templates', label: 'Email Templates' },
    { id: 'landing', label: 'Landing Page Defaults' },
    { id: 'kb', label: 'TrustLens Knowledge Base' },
    { id: 'demo', label: 'Demo Data Management' }
  ];

  var activeSection = 'assignment';

  function render(container, requestedSection) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var allowedIds = window.SIPCRM.Permissions.getAllowedSettingsSections(state.activeRole);
    var visibleSections = SECTIONS.filter(function (s) { return allowedIds.indexOf(s.id) !== -1; });
    if (requestedSection && allowedIds.indexOf(requestedSection) !== -1) activeSection = requestedSection;
    if (allowedIds.indexOf(activeSection) === -1 && visibleSections.length) activeSection = visibleSections[0].id;

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Settings</h1>' +
      '    <p class="page-subtitle">Configure operational rules, follow-up timelines, assignment policies, and demo data</p>' +
      '  </div>' +
      '</div>' +

      '<div class="settings-layout">' +
      '  <div class="card">' +
      '    <div class="report-nav-list">' +
      visibleSections.map(function (sec) {
        return '<button type="button" class="report-nav-item ' + (activeSection === sec.id ? 'active' : '') + '" data-set-sec="' + sec.id + '">' + sec.label + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '  <div id="settings-body"></div>' +
      '</div>';

    renderSectionBody(container.querySelector('#settings-body'), state, container);

    container.querySelectorAll('[data-set-sec]').forEach(function (btn) {
      btn.onclick = function () {
        activeSection = btn.getAttribute('data-set-sec');
        render(container, activeSection);
      };
    });
  }

  function renderSectionBody(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var cfg = state.settings;

    if (activeSection === 'profile') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">Profile &amp; Workspace Identity</h2></div>' +
        '<div class="card-body"><div class="form-grid">' +
        '  <div class="form-group"><label class="form-label">Organization Name</label><input id="sp-org" class="form-input" value="' + S.escapeHtml(cfg.profile.organization) + '"></div>' +
        '  <div class="form-group"><label class="form-label">Currency</label><input class="form-input mono" value="' + S.escapeHtml(cfg.profile.currency) + '" disabled></div>' +
        '  <div class="form-group"><label class="form-label">Timezone</label><input id="sp-tz" class="form-input" value="' + S.escapeHtml(cfg.profile.timezone) + '"></div>' +
        '  <div class="form-group"><label class="form-label">Date Format</label><input class="form-input" value="' + S.escapeHtml(cfg.profile.dateFormat) + '" disabled></div>' +
        '</div><div class="mt-4"><button type="button" class="btn btn-primary" id="sp-save">Save Profile</button></div></div></div>';
      mount.querySelector('#sp-save').onclick = function () {
        cfg.profile.organization = mount.querySelector('#sp-org').value.trim();
        cfg.profile.timezone = mount.querySelector('#sp-tz').value.trim();
        S.saveState(state);
        UI.toast('Workspace profile saved.', 'success');
      };
      return;
    }

    if (activeSection === 'team') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">Team &amp; Simulated Roles</h2></div>' +
        '<div class="table-wrapper"><table class="data-table"><thead><tr><th>Code</th><th>Name</th><th>Territory</th><th>Email</th><th>Status</th></tr></thead><tbody>' +
        state.users.map(function (u) {
          return '<tr><td class="mono text-xs">' + u.code + '</td><td class="fw-500 text-strong">' + S.escapeHtml(u.name) + '</td><td>' + S.escapeHtml(u.territory) + '</td><td class="text-xs text-muted">' + S.escapeHtml(u.email) + '</td><td><span class="badge badge-success">Active</span></td></tr>';
        }).join('') +
        '</tbody></table></div></div>';
      return;
    }

    if (activeSection === 'stages') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><div><h2 class="card-title">Lead Stages (12 Stages)</h2><p class="card-subtitle">Sales stages are tracked separately from the 11 onboarding milestones</p></div></div>' +
        '<div class="card-body"><div class="flex flex-wrap gap-2">' +
        window.SIPCRM.Constants.LEAD_STAGES.map(function (st, i) {
          return '<div class="timeline-content" style="min-width:190px;"><span class="mono text-xs text-muted">' + String(i + 1).padStart(2, '0') + '</span> <strong class="text-sm text-strong">' + st + '</strong></div>';
        }).join('') +
        '</div></div></div>';
      return;
    }

    if (activeSection === 'priority') {
      var pr = cfg.priorityRules;
      mount.innerHTML =
        '<div class="card"><div class="card-header"><div><h2 class="card-title">Explainable Lead Priority Rules</h2><p class="card-subtitle">Adjust weights below — changes immediately recalculate priority badges across the CRM</p></div></div>' +
        '<div class="card-body"><div class="form-grid">' +
        '  <div class="form-group"><label class="form-label">Callback Requested Weight</label><input type="number" id="pr-cb" class="form-input mono" value="' + pr.callbackRequestedWeight + '"></div>' +
        '  <div class="form-group"><label class="form-label">Overdue Follow-up Weight</label><input type="number" id="pr-ov" class="form-input mono" value="' + pr.overdueFollowupWeight + '"></div>' +
        '  <div class="form-group"><label class="form-label">Blocked Onboarding Milestone Weight</label><input type="number" id="pr-ms" class="form-input mono" value="' + pr.blockedMilestoneWeight + '"></div>' +
        '  <div class="form-group"><label class="form-label">New Lead Uncontacted Threshold (Hours)</label><input type="number" id="pr-hr" class="form-input mono" value="' + pr.newLeadAgeHoursThreshold + '"></div>' +
        '</div><div class="mt-4"><button type="button" class="btn btn-primary" id="pr-save">Save Priority Rules</button></div></div></div>';
      mount.querySelector('#pr-save').onclick = function () {
        pr.callbackRequestedWeight = Number(mount.querySelector('#pr-cb').value);
        pr.overdueFollowupWeight = Number(mount.querySelector('#pr-ov').value);
        pr.blockedMilestoneWeight = Number(mount.querySelector('#pr-ms').value);
        pr.newLeadAgeHoursThreshold = Number(mount.querySelector('#pr-hr').value);
        S.saveState(state);
        UI.toast('Priority weights updated and applied immediately.', 'success');
      };
      return;
    }

    if (activeSection === 'assignment') {
      var asg = cfg.assignment;
      mount.innerHTML =
        '<div class="card"><div class="card-header"><div><h2 class="card-title">Lead Assignment Rules</h2><p class="card-subtitle">Controls how new manual, imported, and landing-page leads are distributed</p></div></div>' +
        '<div class="card-body flex-col gap-4">' +
        '  <div class="form-group"><label class="form-label" for="as-mode">Default Distribution Strategy</label><select id="as-mode" class="form-select" style="max-width:340px;">' +
        '    <option value="round_robin" ' + (asg.mode === 'round_robin' ? 'selected' : '') + '>Round-robin across active representatives</option>' +
        '    <option value="workload" ' + (asg.mode === 'workload' ? 'selected' : '') + '>Workload-based (fewest open leads first)</option>' +
        '    <option value="manual" ' + (asg.mode === 'manual' ? 'selected' : '') + '>Manual assignment</option>' +
        '  </select></div>' +
        '  <label class="checkbox-row"><input type="checkbox" id="as-mgr" ' + (asg.requireManagerApprovalForReassign ? 'checked' : '') + '> Require manager approval audit flag on reassignments</label>' +
        '  <div><button type="button" class="btn btn-primary" id="as-save">Save Assignment Policy</button></div>' +
        '</div></div>';
      mount.querySelector('#as-save').onclick = function () {
        asg.mode = mount.querySelector('#as-mode').value;
        asg.requireManagerApprovalForReassign = mount.querySelector('#as-mgr').checked;
        S.saveState(state);
        UI.toast('Assignment policy updated.', 'success');
      };
      return;
    }

    if (activeSection === 'sla') {
      var sla = cfg.sla;
      mount.innerHTML =
        '<div class="card"><div class="card-header"><div><h2 class="card-title">Follow-up &amp; Onboarding SLA Thresholds</h2><p class="card-subtitle">Controls when leads are flagged At-Risk in SIP Momentum Engine</p></div></div>' +
        '<div class="card-body"><div class="form-grid">' +
        '  <div class="form-group"><label class="form-label">First Contact Response SLA (Hours)</label><input type="number" id="sla-fr" class="form-input mono" value="' + sla.firstResponseHours + '"></div>' +
        '  <div class="form-group"><label class="form-label">KYC Pending Escalation (Days)</label><input type="number" id="sla-kyc" class="form-input mono" value="' + sla.kycPendingDays + '"></div>' +
        '  <div class="form-group"><label class="form-label">Mandate Pending Escalation (Days)</label><input type="number" id="sla-mnd" class="form-input mono" value="' + sla.mandatePendingDays + '"></div>' +
        '  <div class="form-group"><label class="form-label">First Installment Pending (Days)</label><input type="number" id="sla-fi" class="form-input mono" value="' + sla.firstInstallmentDays + '"></div>' +
        '</div><div class="mt-4"><button type="button" class="btn btn-primary" id="sla-save">Save SLA Thresholds</button></div></div></div>';
      mount.querySelector('#sla-save').onclick = function () {
        sla.firstResponseHours = Number(mount.querySelector('#sla-fr').value);
        sla.kycPendingDays = Number(mount.querySelector('#sla-kyc').value);
        sla.mandatePendingDays = Number(mount.querySelector('#sla-mnd').value);
        sla.firstInstallmentDays = Number(mount.querySelector('#sla-fi').value);
        S.saveState(state);
        UI.toast('SLA thresholds updated across Momentum Engine.', 'success');
      };
      return;
    }

    if (activeSection === 'momentum') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><div><h2 class="card-title">Momentum Recovery Rules (Editable)</h2><p class="card-subtitle">Edit thresholds or toggle each recovery rule</p></div></div>' +
        '<div class="card-body flex-col gap-3">' +
        state.recoveryRules.map(function (r) {
          return '<div class="rule-card">' +
            '<div class="flex-1"><div class="fw-600 text-strong">' + r.code + ' — ' + S.escapeHtml(r.name) + '</div><div class="text-xs text-secondary mt-1">' + S.escapeHtml(r.trigger) + ' → ' + S.escapeHtml(r.action) + '</div></div>' +
            '<div class="flex items-center gap-3"><input type="number" min="1" class="form-input mono" style="width:70px;" data-mr-days="' + r.id + '" value="' + r.thresholdDays + '"><label class="switch"><input type="checkbox" data-mr-act="' + r.id + '" ' + (r.active ? 'checked' : '') + '><span class="switch-track"></span></label></div>' +
            '</div>';
        }).join('') +
        '<div><button type="button" class="btn btn-primary" id="mr-save">Save Recovery Rules</button></div>' +
        '</div></div>';
      mount.querySelector('#mr-save').onclick = function () {
        state.recoveryRules.forEach(function (r) {
          var dEl = mount.querySelector('[data-mr-days="' + r.id + '"]');
          var aEl = mount.querySelector('[data-mr-act="' + r.id + '"]');
          if (dEl) r.thresholdDays = Number(dEl.value || 1);
          if (aEl) r.active = aEl.checked;
        });
        S.saveState(state);
        UI.toast('Momentum recovery rules saved.', 'success');
      };
      return;
    }

    if (activeSection === 'communication') {
      var com = cfg.communication;
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">Communication &amp; Consent Safeguards</h2></div>' +
        '<div class="card-body flex-col gap-3">' +
        '  <label class="checkbox-row"><input type="checkbox" id="cm-consent" ' + (com.requireExplicitConsent ? 'checked' : '') + '> Require explicit investor consent before outreach</label>' +
        '  <label class="checkbox-row"><input type="checkbox" id="cm-unsub" ' + (com.respectUnsubscribed ? 'checked' : '') + '> Automatically exclude unsubscribed contacts from email campaigns</label>' +
        '  <div class="form-group" style="max-width:300px;"><label class="form-label">Quiet Hours</label><input id="cm-qh" class="form-input" value="' + S.escapeHtml(com.quietHours) + '"></div>' +
        '  <div><button type="button" class="btn btn-primary" id="cm-save">Save Preferences</button></div>' +
        '</div></div>';
      mount.querySelector('#cm-save').onclick = function () {
        com.requireExplicitConsent = mount.querySelector('#cm-consent').checked;
        com.respectUnsubscribed = mount.querySelector('#cm-unsub').checked;
        com.quietHours = mount.querySelector('#cm-qh').value;
        S.saveState(state);
        UI.toast('Communication preferences saved.', 'success');
      };
      return;
    }

    if (activeSection === 'templates') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">Email Templates (' + state.emailTemplates.length + ')</h2></div>' +
        '<div class="table-wrapper"><table class="data-table"><thead><tr><th>ID</th><th>Template Name</th><th>Default Subject</th></tr></thead><tbody>' +
        state.emailTemplates.map(function (t) {
          return '<tr><td class="mono text-xs">' + t.id + '</td><td class="fw-500 text-strong">' + S.escapeHtml(t.name) + '</td><td class="text-xs text-secondary">' + S.escapeHtml(t.subject) + '</td></tr>';
        }).join('') +
        '</tbody></table></div></div>';
      return;
    }

    if (activeSection === 'landing') {
      var lpd = cfg.landingPageDefaults;
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">Landing Page Defaults</h2></div>' +
        '<div class="card-body flex-col gap-3">' +
        '  <label class="checkbox-row"><input type="checkbox" id="lpd-risk" ' + (lpd.mandatoryRiskDisclosure ? 'checked' : '') + '> Enforce market-risk &amp; non-guaranteed return disclosure on all landing pages</label>' +
        '  <label class="checkbox-row"><input type="checkbox" id="lpd-cons" ' + (lpd.requireConsentCheckbox ? 'checked' : '') + '> Require contact consent checkbox on all capture forms</label>' +
        '  <div><button type="button" class="btn btn-primary" id="lpd-save">Save Defaults</button></div>' +
        '</div></div>';
      mount.querySelector('#lpd-save').onclick = function () {
        lpd.mandatoryRiskDisclosure = mount.querySelector('#lpd-risk').checked;
        lpd.requireConsentCheckbox = mount.querySelector('#lpd-cons').checked;
        S.saveState(state);
        UI.toast('Landing page compliance defaults saved.', 'success');
      };
      return;
    }

    if (activeSection === 'kb') {
      mount.innerHTML =
        '<div class="card"><div class="card-header"><h2 class="card-title">TrustLens Knowledge Base (' + state.knowledgeBase.length + ' articles)</h2><button type="button" class="btn btn-primary btn-sm" id="set-open-kb">Manage in TrustLens</button></div>' +
        '<div class="card-body"><p class="text-sm text-secondary">TrustLens educational references and compliance talking points are centrally managed inside SIP TrustLens → Knowledge Base.</p></div></div>';
      mount.querySelector('#set-open-kb').onclick = function () { window.SIPCRM.App.navigate('trustlens', null, 'kb'); };
      return;
    }

    // Demo Data Management
    mount.innerHTML =
      '<div class="card">' +
      '  <div class="card-header"><div><h2 class="card-title">Demo Data Management &amp; Audit Log</h2><p class="card-subtitle">' + (S.isStorageAvailable() ? 'Your changes are saved automatically in this browser' : 'Temporary session mode') + '</p></div></div>' +
      '  <div class="card-body flex-col gap-4">' +
      '    <div class="notice-banner warning">' + UI.icon('refresh', 16) +
      '      <div><div class="text-sm fw-600">Reset Workspace to Presentation State</div><div class="text-xs mt-1">Restores all 34 realistic leads (including Rahim Ahmed\'s stalled KYC scenario), follow-ups, TrustLens samples, campaigns, and default settings.</div></div>' +
      '    </div>' +
      '    <div><button type="button" class="btn btn-danger" id="set-reset-demo">' + UI.icon('refresh', 15) + ' Reset Demo Data</button></div>' +
      '    <div><h3 class="text-sm fw-600 text-strong mb-2">Recent Audit Events (' + state.auditEvents.length + ')</h3>' +
      '      <div class="table-wrapper"><table class="data-table"><thead><tr><th>Timestamp</th><th>Actor</th><th>Entity</th><th>Action</th></tr></thead><tbody>' +
      state.auditEvents.slice(0, 12).map(function (a) {
        return '<tr><td class="mono text-xs text-muted">' + S.formatDateTime(a.timestamp) + '</td><td class="text-xs fw-500">' + S.escapeHtml(a.actor) + '</td><td class="mono text-xs">' + S.escapeHtml(a.entity) + '</td><td class="text-xs text-secondary">' + S.escapeHtml(a.action) + '</td></tr>';
      }).join('') +
      '      </tbody></table></div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    mount.querySelector('#set-reset-demo').onclick = function () {
      UI.confirmDialog({
        title: 'Reset all demo data',
        message: 'All custom edits will be replaced with the fresh 34-lead IDLC SIP demo data. Continue?',
        confirmLabel: 'Reset Demo Data',
        danger: true,
        onConfirm: function () {
          S.resetDemoData();
          UI.toast('Demo data reset successfully.', 'success');
          window.SIPCRM.App.navigate('overview');
        }
      });
    };
  }

  window.SIPCRM.Modules.Settings = {
    render: render
  };
})();
