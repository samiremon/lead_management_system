/* ==========================================================================
   Module 2C — Lead Detail View (6 Tabs + 7 Working Quick Actions)
   Overview, Activities, Investor Journey (11-stage rail), SIP Momentum,
   TrustLens Intelligence, and Notes.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var activeTab = 'overview';

  function render(container, leadId, requestedSubtab) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    if (requestedSubtab) activeTab = requestedSubtab;

    var lead = state.leads.find(function (l) { return l.id === leadId; }) || state.leads[0];
    if (!lead) {
      container.innerHTML = UI.emptyState('Investor record not found', 'Return to All Leads to choose a valid investor.');
      return;
    }

    var rep = S.getRepById(state, lead.assignedTo);
    var camp = S.getCampaignById(state, lead.campaignId);
    var atRisk = S.isLeadAtRisk(lead, state);
    var leadActivities = state.activities.filter(function (a) { return a.leadId === lead.id; });
    var leadTasks = state.tasks.filter(function (t) { return t.leadId === lead.id; });
    var leadFindings = state.trustLensHistory.filter(function (h) { return h.leadId === lead.id; });

    var tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'activities', label: 'Activities', count: leadActivities.length },
      { id: 'journey', label: 'Investor Journey', count: (lead.journeyCompleted || 0) + '/11' },
      { id: 'momentum', label: 'SIP Momentum', count: atRisk ? 'At-Risk' : 'OK' },
      { id: 'trustlens', label: 'TrustLens Intelligence', count: leadFindings.length },
      { id: 'notes', label: 'Notes', count: (lead.notes || []).length }
    ];

    var P = window.SIPCRM.Permissions;
    var canEdit = P.canEditLeads(state.activeRole);
    var canReassign = P.canReassignLeads(state.activeRole);
    var prevEntry = window.SIPCRM.App.getPreviousEntry();
    var backLabel = prevEntry ? 'Back to ' + window.SIPCRM.Nav.getRouteLabel(prevEntry.route, prevEntry.param) : 'Back to All Leads';

    var html =
      '<div class="mb-3">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="ld-back-btn">' + UI.icon('chevronLeft', 14) + ' ' + S.escapeHtml(backLabel) + '</button>' +
      '</div>' +

      /* Spacious, Executive Lead Profile Header Card */
      '<div class="lead-detail-header">' +
      '  <div class="lead-detail-top">' +
      '    <div class="lead-identity-block">' +
      UI.companyLogoCircle(lead.company, 56) +
      '      <div class="lead-identity-copy">' +
      '        <div class="flex items-center gap-2 flex-wrap">' +
      '          <h1 class="page-title" style="margin-right:4px;">' + S.escapeHtml(lead.name) + '</h1>' +
      '          <span class="mono text-xs text-muted" style="padding:3px 8px;background:var(--color-surface-raised);border-radius:5px;border:1px solid var(--color-border);">' + lead.id + '</span>' +
      UI.stageBadge(lead.stage) +
      UI.priorityBadge(lead, state, true) +
      (atRisk ? '<span class="badge badge-danger"><span class="badge-dot"></span>At-Risk</span>' : '') +
      '        </div>' +
      '        <div class="text-sm text-strong fw-500">' + S.escapeHtml(lead.designation || 'Retail Investor') + ' <span class="text-muted fw-400">at</span> ' + S.escapeHtml(lead.company || 'Independent') + ' <span class="text-muted fw-400">· ' + S.escapeHtml(lead.city) + '</span></div>' +
      '        <div class="lead-contact-row">' +
      '          <span class="lead-contact-chip">' + UI.icon('mail', 14) + ' <span>' + S.escapeHtml(lead.email || '—') + '</span></span>' +
      '          <span class="lead-contact-chip mono">' + UI.icon('phone', 14) + ' <span>' + S.escapeHtml(lead.phone || '—') + '</span></span>' +
      '          <span class="lead-contact-chip">' + UI.icon('calendar', 14) + ' <span>Added as lead: <strong class="text-strong">' + S.formatDate(lead.createdAt) + '</strong></span></span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +

      '    <div class="lead-actions-row">' +
      (canEdit ?
      '      <button type="button" class="btn btn-secondary btn-sm" id="qa-call">' + UI.icon('phone', 14) + ' Call</button>' +
      '      <button type="button" class="btn btn-secondary btn-sm" id="qa-email">' + UI.icon('mail', 14) + ' Email</button>' +
      '      <button type="button" class="btn btn-secondary btn-sm" id="qa-followup">' + UI.icon('calendar', 14) + ' Follow-up</button>' : '<span class="badge badge-neutral">Read-only profile</span>') +
      '      <button type="button" class="btn btn-accent btn-sm" id="qa-trustlens">' + UI.icon('trustlens', 14) + ' Open TrustLens</button>' +
      '    </div>' +
      '  </div>' +

      /* Dedicated Next Recommended Action & Quick Record Controls Bar */
      '  <div class="lead-next-action-bar">' +
      '    <div class="flex items-center gap-2 text-sm text-strong">' +
      '      <span class="text-accent" style="display:flex;">' + UI.icon('info', 16) + '</span>' +
      '      <span><strong>Next step:</strong> ' + S.escapeHtml(S.getNextRecommendedAction(lead)) + '</span>' +
      '    </div>' +
      (canEdit ?
      '    <div class="flex items-center gap-2 flex-wrap">' +
      '      <button type="button" class="btn btn-ghost btn-sm" id="qa-note">' + UI.icon('edit', 14) + ' Add Note</button>' +
      (canReassign ? '      <button type="button" class="btn btn-ghost btn-sm" id="qa-owner">' + UI.icon('users', 14) + ' Change Owner</button>' : '') +
      '      <button type="button" class="btn btn-ghost btn-sm" id="qa-stage">' + UI.icon('kanban', 14) + ' Update Stage</button>' +
      '    </div>' : '') +
      '  </div>' +

      '  <div class="lead-detail-meta-strip">' +
      '    <div class="meta-stat"><span class="meta-stat-label">Date Added as Lead</span><span class="meta-stat-val">' + S.formatDate(lead.createdAt) + '</span></div>' +
      '    <div class="meta-stat"><span class="meta-stat-label">Monthly SIP Intent</span><span class="meta-stat-val mono">' + S.formatBDT(lead.monthlyIntent) + '/mo</span></div>' +
      '    <div class="meta-stat"><span class="meta-stat-label">Confirmed Activated SIP</span><span class="meta-stat-val mono ' + (lead.activatedMonthlyAmount ? 'text-success' : 'text-muted') + '">' + (lead.activatedMonthlyAmount ? S.formatBDT(lead.activatedMonthlyAmount) + '/mo' : 'Not yet active') + '</span></div>' +
      '    <div class="meta-stat"><span class="meta-stat-label">Assigned Representative</span><span class="meta-stat-val flex items-center gap-2">' + (rep ? UI.userAvatarCircle(rep.name, rep.id, 22) + ' <span class="truncate">' + S.escapeHtml(rep.code) + '</span>' : 'Unassigned') + '</span></div>' +
      '    <div class="meta-stat"><span class="meta-stat-label">Last Contacted</span><span class="meta-stat-val">' + (lead.lastContacted ? S.formatDate(lead.lastContacted) : 'Not contacted yet') + '</span></div>' +
      '    <div class="meta-stat"><span class="meta-stat-label">Next Follow-up</span><span class="meta-stat-val">' + (lead.nextFollowup ? S.formatDate(lead.nextFollowup) : 'None scheduled') + '</span></div>' +
      '  </div>' +
      '</div>' +

      /* Tabs */
      '<div class="tabs-bar mb-5" role="tablist">' +
      tabs.map(function (t) {
        return '<button type="button" class="tab-btn ' + (activeTab === t.id ? 'active' : '') + '" data-ld-tab="' + t.id + '" role="tab">' +
          t.label + (t.count !== undefined ? '<span class="tab-count">' + t.count + '</span>' : '') +
          '</button>';
      }).join('') +
      '</div>' +

      '<div id="ld-tab-body"></div>';

    container.innerHTML = html;

    var tabMount = container.querySelector('#ld-tab-body');
    if (activeTab === 'overview') renderOverviewTab(tabMount, lead, rep, camp, leadActivities, leadTasks);
    else if (activeTab === 'activities') renderActivitiesTab(tabMount, lead, leadActivities);
    else if (activeTab === 'journey') renderJourneyTab(tabMount, lead, container);
    else if (activeTab === 'momentum') renderMomentumTab(tabMount, lead, state, container);
    else if (activeTab === 'trustlens') renderTrustLensTab(tabMount, lead, leadFindings);
    else if (activeTab === 'notes') renderNotesTab(tabMount, lead, container);

    // Back & Tab Switching
    container.querySelector('#ld-back-btn').onclick = function () {
      window.SIPCRM.App.goBack();
    };
    container.querySelectorAll('[data-ld-tab]').forEach(function (btn) {
      btn.onclick = function () {
        activeTab = btn.getAttribute('data-ld-tab');
        render(container, lead.id, activeTab);
      };
    });

    // Quick Actions (guarded cleanly by role visibility)
    var qaCall = container.querySelector('#qa-call');
    if (qaCall) qaCall.onclick = function () {
      if (!lead.consentToContact) {
        UI.toast('Contact consent is not enabled for this investor. Verify consent before calling.', 'warning');
        return;
      }
      openLogInteractionModal(lead, 'Phone Call', function () { render(container, lead.id, activeTab); });
    };

    var qaEmail = container.querySelector('#qa-email');
    if (qaEmail) qaEmail.onclick = function () {
      if (!lead.consentToContact || lead.unsubscribed) {
        UI.toast('Investor has unsubscribed or not granted email consent.', 'warning');
        return;
      }
      openLogInteractionModal(lead, 'Email', function () { render(container, lead.id, activeTab); });
    };

    var qaNote = container.querySelector('#qa-note');
    if (qaNote) qaNote.onclick = function () {
      activeTab = 'notes';
      render(container, lead.id, 'notes');
      var ta = container.querySelector('#new-note-input');
      if (ta) ta.focus();
    };

    var qaFu = container.querySelector('#qa-followup');
    if (qaFu) qaFu.onclick = function () {
      window.SIPCRM.Modules.Followups.openCreateTaskModal(lead.id, function () {
        render(container, lead.id, activeTab);
      });
    };

    var qaOwner = container.querySelector('#qa-owner');
    if (qaOwner) qaOwner.onclick = function () {
      openChangeOwnerModal(lead, state, function () { render(container, lead.id, activeTab); });
    };

    var qaStage = container.querySelector('#qa-stage');
    if (qaStage) qaStage.onclick = function () {
      openUpdateStageModal(lead, function () { render(container, lead.id, activeTab); });
    };

    var qaTl = container.querySelector('#qa-trustlens');
    if (qaTl) qaTl.onclick = function () {
      var targetTab = state.activeRole === 'marketing_manager' ? 'radar' : 'analysis';
      window.SIPCRM.App.navigate('trustlens', lead.id, targetTab);
    };
  }

  function renderOverviewTab(mount, lead, rep, camp, activities, tasks) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    mount.innerHTML =
      '<div class="detail-grid-2">' +
      '  <div class="flex-col gap-5">' +
      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Investor profile &amp; SIP interest</h2></div>' +
      '      <div class="card-body">' +
      '        <div class="info-kv-grid">' +
      '          <div class="info-kv-item"><span class="info-kv-label">Designation</span><span class="info-kv-value">' + S.escapeHtml(lead.designation || 'Retail Investor') + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Company / Employer</span><span class="info-kv-value flex items-center gap-2">' + UI.companyLogoCircle(lead.company, 22) + ' ' + S.escapeHtml(lead.company || 'Independent') + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Phone Number</span><span class="info-kv-value mono">' + S.escapeHtml(lead.phone) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Email Address</span><span class="info-kv-value">' + S.escapeHtml(lead.email) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Date Added as Lead</span><span class="info-kv-value">' + S.formatDateTime(lead.createdAt) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">City</span><span class="info-kv-value">' + S.escapeHtml(lead.city) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Preferred Language</span><span class="info-kv-value">' + S.escapeHtml(lead.language) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Intended Monthly SIP</span><span class="info-kv-value mono">' + S.formatBDT(lead.monthlyIntent) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Investment Horizon</span><span class="info-kv-value">' + S.escapeHtml(lead.horizon) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Investment Objective</span><span class="info-kv-value">' + S.escapeHtml(lead.objective) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Product Interest</span><span class="info-kv-value">' + S.escapeHtml(lead.productInterest) + '</span></div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +

      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Source, preferences &amp; consent</h2></div>' +
      '      <div class="card-body">' +
      '        <div class="info-kv-grid">' +
      '          <div class="info-kv-item"><span class="info-kv-label">Lead Source</span><span class="info-kv-value">' + S.escapeHtml(lead.source) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Campaign</span><span class="info-kv-value">' + S.escapeHtml(camp ? camp.name : 'Direct / None') + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Preferred Channel</span><span class="info-kv-value">' + S.escapeHtml(lead.preferredChannel) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Preferred Time</span><span class="info-kv-value">' + S.escapeHtml(lead.preferredTime) + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Contact Consent</span><span class="info-kv-value">' + (lead.consentToContact ? '<span class="badge badge-success">Consent Granted</span>' : '<span class="badge badge-danger">No Consent</span>') + '</span></div>' +
      '          <div class="info-kv-item"><span class="info-kv-label">Consent Timestamp</span><span class="info-kv-value mono text-xs">' + S.formatDateTime(lead.consentTimestamp) + '</span></div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +

      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Assignment history</h2></div>' +
      '      <div class="card-body">' +
      (lead.assignmentHistory && lead.assignmentHistory.length ? lead.assignmentHistory.map(function (h) {
        return '<div class="action-row" style="cursor:default;">' +
          '<div><div class="text-sm fw-500 text-strong">' + S.escapeHtml(h.from) + ' → ' + S.escapeHtml(h.to) + '</div><div class="text-xs text-muted">Mode: ' + S.escapeHtml(h.mode) + ' · By ' + S.escapeHtml(h.by) + '</div></div>' +
          '<span class="mono text-xs text-muted">' + S.formatDate(h.at) + '</span>' +
          '</div>';
      }).join('') : '<p class="text-sm text-muted">No assignment history recorded.</p>') +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      /* Right column: Open tasks + Timeline */
      '  <div class="flex-col gap-5">' +
      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Scheduled follow-ups (' + tasks.filter(function (t) { return t.status !== 'Completed'; }).length + ' open)</h2></div>' +
      '      <div class="card-body">' +
      (tasks.length ? tasks.slice(0, 4).map(function (t) {
        return '<div class="action-row" style="cursor:default;">' +
          '<div><div class="text-sm fw-500 text-strong">' + S.escapeHtml(t.title) + '</div><div class="text-xs text-muted">' + S.escapeHtml(t.type) + ' · Due ' + S.formatDate(t.dueDate) + (t.triggeredByRule ? ' · ' + S.escapeHtml(t.triggeredByRule) : '') + '</div></div>' +
          '<span class="badge ' + (t.status === 'Completed' ? 'badge-success' : 'badge-warning') + '">' + S.escapeHtml(t.status) + '</span>' +
          '</div>';
      }).join('') : '<p class="text-sm text-muted">No scheduled tasks for this investor.</p>') +
      '      </div>' +
      '    </div>' +

      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Chronological activity timeline</h2></div>' +
      '      <div class="card-body">' + renderTimelineHtml(activities.slice(0, 6)) + '</div>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  function renderTimelineHtml(activities) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    if (!activities.length) {
      return '<p class="text-sm text-muted">No activities logged yet.</p>';
    }
    return '<div class="timeline">' + activities.map(function (a) {
      var iconName = a.type === 'Phone Call' ? 'phone' : (a.type === 'Email' ? 'mail' : (a.type === 'SIP Activated' ? 'checkCircle' : 'activity'));
      var nodeCls = a.type === 'SIP Activated' || a.type === 'Milestone Completed' ? 'accent' : (a.type === 'System Alert' ? 'warn' : '');
      return '<div class="timeline-item">' +
        '<div class="timeline-node ' + nodeCls + '">' + UI.icon(iconName, 14) + '</div>' +
        '<div class="timeline-content">' +
        '  <div class="flex items-center justify-between gap-2 mb-1">' +
        '    <span class="text-xs fw-600 text-strong">' + S.escapeHtml(a.type) + '</span>' +
        '    <span class="mono text-xs text-muted">' + S.formatDateTime(a.timestamp) + '</span>' +
        '  </div>' +
        '  <div class="text-sm text-secondary">' + S.escapeHtml(a.summary) + '</div>' +
        '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderActivitiesTab(mount, lead, activities) {
    mount.innerHTML =
      '<div class="card">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">Full activity history</h2><p class="card-subtitle">Calls, emails, WhatsApp interactions, stage changes, and system alerts</p></div>' +
      '    <button type="button" class="btn btn-primary btn-sm" id="ld-log-act-btn">' + window.SIPCRM.UI.icon('plus', 14) + ' Log Activity</button>' +
      '  </div>' +
      '  <div class="card-body">' + renderTimelineHtml(activities) + '</div>' +
      '</div>';

    mount.querySelector('#ld-log-act-btn').onclick = function () {
      openLogInteractionModal(lead, 'Phone Call', function () {
        window.SIPCRM.App.rerenderCurrent();
      });
    };
  }

  function renderJourneyTab(mount, lead, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var milestones = window.SIPCRM.Constants.MILESTONES;

    var rowsHtml = milestones.map(function (m, idx) {
      var st = (lead.milestones && lead.milestones[m.key]) || { status: 'not_started', daysInMilestone: 0, health: 'not_started' };
      var badge = '<span class="badge badge-neutral">Not started</span>';
      if (st.status === 'completed') badge = '<span class="badge badge-success">Completed</span>';
      else if (st.status === 'in_progress') {
        badge = (st.health === 'overdue' || lead.milestoneOverdue)
          ? '<span class="badge badge-danger">Overdue (' + (st.daysInMilestone || lead.daysInMilestone || 1) + 'd)</span>'
          : '<span class="badge badge-warning">In progress</span>';
      }
      return '<tr>' +
        '<td class="mono text-xs text-muted">' + String(idx + 1).padStart(2, '0') + '</td>' +
        '<td class="fw-500 text-strong">' + m.label + '</td>' +
        '<td>' + badge + '</td>' +
        '<td class="mono text-xs">' + (m.slaHours ? m.slaHours + 'h SLA' : 'Final state') + '</td>' +
        '<td class="text-xs text-muted">' + (st.completedAt ? S.formatDate(st.completedAt) : (st.startedAt ? 'Started ' + S.formatDate(st.startedAt) : '—')) + '</td>' +
        '</tr>';
    }).join('');

    mount.innerHTML =
      '<div class="card mb-5">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">11-stage investor onboarding rail</h2><p class="card-subtitle">Sales stages remain separate from onboarding milestones — verbal agreement never counts as Active SIP</p></div>' +
      (lead.stage !== 'Active SIP' ? '<button type="button" class="btn btn-accent btn-sm" id="ld-advance-ms">' + UI.icon('check', 14) + ' Mark Current Milestone Complete</button>' : '<span class="badge badge-success">SIP Activated</span>') +
      '  </div>' +
      '  <div class="card-body">' + UI.renderActivationRail(lead) + '</div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h2 class="card-title">Milestone audit checklist</h2></div>' +
      '  <div class="table-wrapper"><table class="data-table"><thead><tr><th>#</th><th>Milestone</th><th>Health</th><th>Target SLA</th><th>Timestamp</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
      '</div>';

    var advBtn = mount.querySelector('#ld-advance-ms');
    if (advBtn) {
      advBtn.onclick = function () {
        var res = S.advanceLeadMilestone(lead.id);
        if (res) {
          UI.toast('Completed "' + res.completedMilestone.label + '". ' + lead.name + ' is now at ' + res.lead.stage + '.', 'success');
          render(parentContainer, lead.id, 'journey');
        }
      };
    }
  }

  function renderMomentumTab(mount, lead, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var atRisk = S.isLeadAtRisk(lead, state);
    var rule = S.getTriggeredRuleForLead(lead, state);

    mount.innerHTML =
      '<div class="card">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">SIP Momentum Engine status</h2><p class="card-subtitle">Proactive follow-up monitoring and onboarding recovery actions</p></div>' +
      (atRisk ? '<span class="badge badge-danger">Recovery action recommended</span>' : '<span class="badge badge-success">On track</span>') +
      '  </div>' +
      '  <div class="card-body">' +
      '    <div class="notice-banner ' + (atRisk ? 'danger' : 'teal') + ' mb-4">' +
      UI.icon(atRisk ? 'alertTriangle' : 'checkCircle', 16) +
      '      <div>' +
      '        <div class="text-sm fw-600">' + (atRisk ? 'Stalled onboarding detected' : 'Investor onboarding is progressing within SLA') + '</div>' +
      '        <div class="text-xs mt-1">' + S.escapeHtml(S.getNextRecommendedAction(lead)) + '</div>' +
      '      </div>' +
      '    </div>' +
      (rule ? '<div class="text-xs text-muted mb-4">Applicable rule: <strong class="text-strong">' + S.escapeHtml(rule.code + ' — ' + rule.name) + '</strong> (' + S.escapeHtml(rule.trigger) + ')</div>' : '') +
      '    <div class="flex items-center gap-2 flex-wrap">' +
      '      <button type="button" class="btn btn-primary btn-sm" id="ld-mom-task">Create Recovery Task</button>' +
      (lead.stage !== 'Active SIP' ? '<button type="button" class="btn btn-accent btn-sm" id="ld-mom-complete">Mark Milestone Complete</button>' : '') +
      '      <button type="button" class="btn btn-secondary btn-sm" id="ld-mom-open">Open Momentum Queue</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    mount.querySelector('#ld-mom-task').onclick = function () {
      S.createTask({
        leadId: lead.id,
        assignedTo: lead.assignedTo,
        type: lead.stage === 'KYC Pending' ? 'KYC Assistance' : (lead.stage === 'Mandate Pending' ? 'Mandate Follow-up' : 'First Installment Follow-up'),
        title: 'Recovery follow-up for ' + lead.name + ' (' + lead.stage + ')',
        description: S.getNextRecommendedAction(lead),
        dueDate: S.todayISO(),
        priority: 'Critical',
        triggeredByRule: rule ? (rule.code + ' — ' + rule.name) : 'Manual Momentum Recovery'
      });
      UI.toast('Recovery task created and assigned with rule trigger logged.', 'success');
      render(parentContainer, lead.id, 'momentum');
    };

    var compBtn = mount.querySelector('#ld-mom-complete');
    if (compBtn) {
      compBtn.onclick = function () {
        var res = S.advanceLeadMilestone(lead.id);
        if (res) {
          UI.toast('Milestone completed. ' + lead.name + ' advanced to ' + res.lead.stage + '.', 'success');
          render(parentContainer, lead.id, 'momentum');
        }
      };
    }
    mount.querySelector('#ld-mom-open').onclick = function () {
      window.SIPCRM.App.navigate('momentum');
    };
  }

  function renderTrustLensTab(mount, lead, findings) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var topics = window.SIPCRM.Constants.UNDERSTANDING_TOPICS;

    var stateBadge = function (st) {
      if (st === 'verified') return '<span class="badge badge-success">Verified understanding</span>';
      if (st === 'needs_clarification') return '<span class="badge badge-warning">Needs clarification</span>';
      if (st === 'uncertain') return '<span class="badge badge-info">Uncertain</span>';
      return '<span class="badge badge-neutral">Not discussed</span>';
    };

    var topicCards = topics.map(function (t) {
      var info = (lead.understandingMap && lead.understandingMap[t.key]) || { state: 'not_discussed', updatedAt: null, note: '' };
      return '<div class="topic-row-card">' +
        '<div class="topic-row-top"><span class="text-sm fw-500 text-strong">' + t.label + '</span>' + stateBadge(info.state) + '</div>' +
        '<div class="text-xs text-muted">' + (info.note ? S.escapeHtml(info.note) : 'No conversation evidence logged for this topic yet.') + '</div>' +
        '</div>';
    }).join('');

    mount.innerHTML =
      '<div class="card mb-5">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">Investor Understanding Map</h2><p class="card-subtitle">Operational clarity tracker — never used as a financial literacy or suitability score</p></div>' +
      '    <button type="button" class="btn btn-accent btn-sm" id="ld-open-tl">' + UI.icon('trustlens', 14) + ' Analyze New Conversation</button>' +
      '  </div>' +
      '  <div class="card-body"><div class="topic-map-grid">' + topicCards + '</div></div>' +
      '</div>' +
      '<div class="card">' +
      '  <div class="card-header"><h2 class="card-title">TrustLens evidence history (' + findings.length + ')</h2></div>' +
      '  <div class="card-body">' +
      (findings.length ? findings.map(function (f) {
        return '<div class="finding-card">' +
          '<div class="flex items-center justify-between gap-2 flex-wrap">' +
          '  <span class="text-sm fw-600 text-strong">' + S.escapeHtml(f.findingTitle) + '</span>' +
          '  <span class="badge badge-navy">' + S.escapeHtml(f.reviewStatus) + ' · ' + f.confidence + '%</span>' +
          '</div>' +
          '<div class="finding-evidence-quote">"' + S.escapeHtml(f.evidence) + '"</div>' +
          '<div class="text-xs text-muted">' + S.escapeHtml(f.source) + ' (' + S.escapeHtml(f.language) + ') · ' + S.formatDate(f.analyzedAt) + ' · KB Ref: ' + S.escapeHtml(f.kbId) + '</div>' +
          '</div>';
      }).join('') : '<p class="text-sm text-muted">No conversations analyzed for this investor yet. Click "Analyze New Conversation" to run TrustLens.</p>') +
      '  </div>' +
      '</div>';

    mount.querySelector('#ld-open-tl').onclick = function () {
      window.SIPCRM.App.navigate('trustlens', lead.id, 'analysis');
    };
  }

  function renderNotesTab(mount, lead, parentContainer) {
    var S = window.SIPCRM.Store;
    var notes = lead.notes || [];

    mount.innerHTML =
      '<div class="card">' +
      '  <div class="card-header"><h2 class="card-title">Internal sales notes</h2></div>' +
      '  <div class="card-body">' +
      '    <div class="form-group mb-4">' +
      '      <label class="form-label" for="new-note-input">Add a note</label>' +
      '      <textarea id="new-note-input" class="form-textarea" placeholder="Record investor preferences, callback context, or onboarding details..."></textarea>' +
      '      <div class="flex justify-end mt-2"><button type="button" class="btn btn-primary btn-sm" id="save-note-btn">Save Note</button></div>' +
      '    </div>' +
      (notes.length ? notes.map(function (n) {
        return '<div class="timeline-content mb-3">' +
          '<div class="flex items-center justify-between mb-1"><span class="text-xs fw-600 text-strong">' + S.escapeHtml(n.author) + '</span><span class="mono text-xs text-muted">' + S.formatDateTime(n.createdAt) + '</span></div>' +
          '<div class="text-sm text-secondary">' + S.escapeHtml(n.text) + '</div>' +
          '</div>';
      }).join('') : '<p class="text-sm text-muted">No notes added yet.</p>') +
      '  </div>' +
      '</div>';

    mount.querySelector('#save-note-btn').onclick = function () {
      var ta = mount.querySelector('#new-note-input');
      var txt = ta.value.trim();
      if (!txt) return;
      var st = S.getState();
      var target = st.leads.find(function (l) { return l.id === lead.id; });
      if (target) {
        target.notes = target.notes || [];
        target.notes.unshift({
          id: S.generateId('NT'),
          author: (st.roleProfiles[st.activeRole] || {}).name || 'Sales User',
          createdAt: new Date().toISOString(),
          text: txt
        });
        S.saveState(st);
        S.addActivity(lead.id, 'Note Added', txt, 'Note');
        window.SIPCRM.UI.toast('Note saved to investor record.', 'success');
        render(parentContainer, lead.id, 'notes');
      }
    };
  }

  function openLogInteractionModal(lead, defaultType, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    UI.openModal({
      title: 'Log ' + defaultType + ' — ' + lead.name,
      subtitle: 'Consent verified · Records immediately in chronological activity timeline',
      size: 'sm',
      bodyHtml:
        '<div class="form-group mb-3"><label class="form-label" for="li-type">Channel</label><select class="form-select" id="li-type"><option ' + (defaultType === 'Phone Call' ? 'selected' : '') + '>Phone Call</option><option ' + (defaultType === 'Email' ? 'selected' : '') + '>Email</option><option>WhatsApp Follow-up</option><option>Meeting</option></select></div>' +
        '<div class="form-group mb-3"><label class="form-label" for="li-outcome">Outcome</label><select class="form-select" id="li-outcome"><option>Connected — Positive</option><option>Needs Clarification</option><option>Documents Requested</option><option>No Answer</option><option>Callback Requested</option></select></div>' +
        '<div class="form-group"><label class="form-label" for="li-summary">Summary</label><textarea class="form-textarea" id="li-summary" placeholder="What was discussed with the investor?"></textarea></div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="li-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="li-save">Log Activity</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#li-cancel').onclick = close;
        dialog.querySelector('#li-save').onclick = function () {
          var summary = dialog.querySelector('#li-summary').value.trim() || (dialog.querySelector('#li-type').value + ' logged with ' + lead.name);
          var outcome = dialog.querySelector('#li-outcome').value;
          S.addActivity(lead.id, dialog.querySelector('#li-type').value, summary, outcome);
          if (outcome === 'No Answer') {
            var st = S.getState();
            var l = st.leads.find(function (x) { return x.id === lead.id; });
            if (l) { l.failedAttempts = (l.failedAttempts || 0) + 1; S.saveState(st); }
          }
          UI.toast('Activity logged on ' + lead.name + '.', 'success');
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  function openChangeOwnerModal(lead, state, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
    UI.openModal({
      title: 'Change Lead Owner — ' + lead.name,
      subtitle: state.settings.assignment.requireManagerApprovalForReassign ? 'Manager approval note will be logged in audit trail' : 'Records assignment history and audit event',
      size: 'sm',
      bodyHtml:
        '<div class="form-group mb-3"><label class="form-label" for="co-rep">New Salesperson</label><select class="form-select" id="co-rep">' +
        reps.map(function (r) { return '<option value="' + r.id + '" ' + (r.id === lead.assignedTo ? 'selected' : '') + '>' + S.escapeHtml(r.displayName) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="co-reason">Reason</label><input class="form-input" id="co-reason" placeholder="e.g., Workload balancing or territory match"></div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="co-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="co-save">Reassign Lead</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#co-cancel').onclick = close;
        dialog.querySelector('#co-save').onclick = function () {
          S.reassignLead(lead.id, dialog.querySelector('#co-rep').value, dialog.querySelector('#co-reason').value.trim() || 'Manual Reassignment');
          UI.toast('Lead reassigned and audit entry logged.', 'success');
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  function openUpdateStageModal(lead, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    UI.openModal({
      title: 'Update Lead Stage — ' + lead.name,
      size: 'sm',
      bodyHtml:
        '<div class="form-group mb-3"><label class="form-label" for="us-stage">New Stage</label><select class="form-select" id="us-stage">' +
        window.SIPCRM.Constants.LEAD_STAGES.map(function (st) { return '<option value="' + S.escapeHtml(st) + '" ' + (st === lead.stage ? 'selected' : '') + '>' + S.escapeHtml(st) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="us-note">Reason / Context</label><input class="form-input" id="us-note" placeholder="Optional note for timeline"></div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="us-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="us-save">Update Stage</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#us-cancel').onclick = close;
        dialog.querySelector('#us-save').onclick = function () {
          var newStage = dialog.querySelector('#us-stage').value;
          S.updateLeadStage(lead.id, newStage, dialog.querySelector('#us-note').value.trim());
          UI.toast(lead.name + ' stage updated to ' + newStage + '.', 'success');
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  window.SIPCRM.Modules.LeadDetail = {
    render: render
  };
})();
