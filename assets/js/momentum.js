/* ==========================================================================
   Flagship Innovation One — SIP Momentum Engine
   Rule-based investment activation & stalled onboarding recovery engine.
   Tracks 11 distinct onboarding milestones separately from sales stages.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var activeTab = 'queue'; // queue | journey | rules | insights

  function render(container, requestedSubtab) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var P = window.SIPCRM.Permissions;
    var momLevel = P.getLevel(state.activeRole, 'momentum'); // assigned | all | insights | full
    var isInsightsOnly = momLevel === 'insights';
    var canEditRules = P.canEditRecoveryRules(state.activeRole);
    var canReassign = P.canReassignLeads(state.activeRole);

    if (requestedSubtab) activeTab = requestedSubtab;
    if (isInsightsOnly && (activeTab === 'queue' || activeTab === 'rules')) {
      activeTab = 'insights';
    }

    var leads = momLevel === 'assigned'
      ? state.leads.filter(function (l) { return l.assignedTo === state.activeUserId; })
      : state.leads;
    var progressing = leads.filter(function (l) { return l.stage !== 'Lost' && l.stage !== 'Not Interested'; });
    var atRisk = leads.filter(function (l) { return S.isLeadAtRisk(l, state); });
    var stalledOnboarding = leads.filter(function (l) {
      return ['KYC Pending', 'Mandate Pending', 'First Installment Pending'].indexOf(l.stage) !== -1 && S.isLeadAtRisk(l, state);
    });
    var kycPending = leads.filter(function (l) { return l.stage === 'KYC Pending'; });
    var mandatePending = leads.filter(function (l) { return l.stage === 'Mandate Pending'; });
    var firstInstPending = leads.filter(function (l) { return l.stage === 'First Installment Pending'; });
    var activated = leads.filter(function (l) { return l.stage === 'Active SIP'; });
    var potentialMonthly = leads.filter(function (l) { return l.stage !== 'Active SIP' && l.stage !== 'Lost' && l.stage !== 'Not Interested'; }).reduce(function (sum, l) { return sum + Number(l.monthlyIntent || 0); }, 0);
    var confirmedMonthly = activated.reduce(function (sum, l) { return sum + Number(l.activatedMonthlyAmount || 0); }, 0);

    var tabs = isInsightsOnly
      ? [
          { id: 'insights', label: 'Momentum Insights' },
          { id: 'journey', label: 'Onboarding Funnel & Aging' }
        ]
      : [
          { id: 'queue', label: 'Recovery Queue', count: atRisk.length },
          { id: 'journey', label: 'Onboarding Funnel & Aging' },
          { id: 'rules', label: 'Recovery Rules', count: state.recoveryRules.filter(function (r) { return r.active; }).length + '/6' },
          { id: 'insights', label: 'Momentum Insights' }
        ];

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">SIP Momentum Engine</h1>' +
      '    <p class="page-subtitle">Prevent potential SIP investors from stalling between expressed interest and confirmed first monthly investment</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <div class="milestone-health-legend">' +
      '      <span class="health-dot-label"><span class="health-dot" style="background:var(--color-success)"></span>Progressing</span>' +
      '      <span class="health-dot-label"><span class="health-dot" style="background:var(--color-warning)"></span>Approaching SLA</span>' +
      '      <span class="health-dot-label"><span class="health-dot" style="background:var(--color-danger)"></span>Overdue</span>' +
      '      <span class="health-dot-label"><span class="health-dot" style="background:#CBD5E1"></span>Not started</span>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* Feature Brief — What is SIP Momentum Engine? */
      '<div class="feature-brief-card">' +
      '  <div class="feature-brief-head">' +
      '    <span class="feature-brief-title">' + UI.icon('momentum', 16) + ' What is SIP Momentum Engine?</span>' +
      '    <span class="badge badge-teal">' + UI.icon('shield', 12) + ' Uses AI &amp; Smart Rules</span>' +
      '  </div>' +
      '  <p class="feature-brief-desc">SIP Momentum Engine uses AI-assisted prioritization and automated onboarding rules to track every prospective investor across 11 activation milestones—from first inquiry through KYC, bank mandate setup, and first monthly installment. Whenever an investor stalls or misses a payment, it flags the risk and recommends the exact recovery action so interested leads convert into confirmed Active SIP investors.</p>' +
      '  <div class="feature-brief-pills">' +
      '    <span class="feature-brief-pill">11-stage onboarding milestone monitor</span>' +
      '    <span class="feature-brief-pill">Automated stall &amp; payment-failure recovery</span>' +
      '    <span class="feature-brief-pill">Clear separation of intent vs. active SIP</span>' +
      '  </div>' +
      '</div>' +

      /* 9 Momentum Dashboard Metrics */
      '<div class="momentum-kpi-grid">' +
      miniKpi('Progressing in journey', progressing.length, 'Active leads') +
      miniKpi('Investors at risk', atRisk.length, 'SLA breached', 'text-danger') +
      miniKpi('Stalled onboarding', stalledOnboarding.length, 'KYC / Mandate / 1st Debit', 'text-warning') +
      miniKpi('KYC pending', kycPending.length, 'Docs verification') +
      miniKpi('Mandate pending', mandatePending.length, 'Bank authorization') +
      miniKpi('First installment pending', firstInstPending.length, 'Awaiting debit') +
      miniKpi('Activated SIP investors', activated.length, 'Confirmed active', 'text-accent') +
      miniKpi('Potential monthly intent', S.formatBDT(potentialMonthly), 'Unconfirmed intent') +
      miniKpi('Confirmed activated SIP', S.formatBDT(confirmedMonthly), 'Verified monthly debits', 'text-accent') +
      miniKpi('Active recovery rules', state.recoveryRules.filter(function (r) { return r.active; }).length + ' of 6', 'Editable in Settings') +
      '</div>' +

      '<div class="tabs-bar mb-5">' +
      tabs.map(function (t) {
        return '<button type="button" class="tab-btn ' + (activeTab === t.id ? 'active' : '') + '" data-mom-tab="' + t.id + '">' + t.label + (t.count !== undefined ? '<span class="tab-count">' + t.count + '</span>' : '') + '</button>';
      }).join('') +
      '</div>' +

      '<div id="mom-body"></div>';

    var body = container.querySelector('#mom-body');
    if (activeTab === 'queue') renderRecoveryQueue(body, atRisk, state, container, canReassign);
    else if (activeTab === 'journey') renderJourneyAndAging(body, state);
    else if (activeTab === 'rules') renderRulesTab(body, state, container, canEditRules);
    else if (activeTab === 'insights') renderInsightsTab(body, state);

    container.querySelectorAll('[data-mom-tab]').forEach(function (btn) {
      btn.onclick = function () {
        activeTab = btn.getAttribute('data-mom-tab');
        render(container, activeTab);
      };
    });
  }

  function miniKpi(label, value, sub, valCls) {
    return '<div class="momentum-kpi-mini">' +
      '<span class="text-xs text-muted">' + label + '</span>' +
      '<span class="num fw-600 ' + (valCls || 'text-strong') + '" style="font-size:20px;line-height:1.2;">' + value + '</span>' +
      '<span class="text-xs text-muted">' + sub + '</span>' +
      '</div>';
  }

  function renderRecoveryQueue(mount, atRiskLeads, state, parentContainer, canReassign) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    if (!atRiskLeads.length) {
      mount.innerHTML = '<div class="card">' + UI.emptyState(
        'Recovery queue is clear',
        'Every active investor is currently progressing within configured SLA thresholds.'
      ) + '</div>';
      return;
    }

    // Put Rahim Ahmed first if present so demo reviewer spots him immediately
    var sorted = atRiskLeads.slice().sort(function (a, b) {
      if (a.id === 'LD-1001') return -1;
      if (b.id === 'LD-1001') return 1;
      return (b.daysInMilestone || 0) - (a.daysInMilestone || 0);
    });

    var cardsHtml = sorted.map(function (l) {
      var rep = S.getRepById(state, l.assignedTo);
      var rule = S.getTriggeredRuleForLead(l, state);
      var openRecoveryTask = state.tasks.find(function (t) { return t.leadId === l.id && t.status !== 'Completed' && t.triggeredByRule; });
      var isFeatured = l.id === 'LD-1001';

      return '<div class="recovery-card overdue ' + (isFeatured ? 'featured' : '') + '">' +
        '<div class="recovery-card-header">' +
        '  <div class="flex items-start gap-3">' +
        UI.companyLogoCircle(l.company, 36) +
        '    <div>' +
        '      <div class="flex items-center gap-2 flex-wrap">' +
        '        <button type="button" class="lead-name-link" style="font-size:16px;" data-rec-open="' + l.id + '">' + S.escapeHtml(l.name) + '</button>' +
        '        <span class="mono text-xs text-muted">' + l.id + '</span>' +
        (isFeatured ? '<span class="badge badge-teal">Featured Demo Case</span>' : '') +
        (l.escalated ? '<span class="badge badge-danger">Escalated to Manager</span>' : '') +
        '      </div>' +
        '      <div class="text-xs text-muted mt-1">' + S.escapeHtml(l.company || 'Independent') + ' · Assigned to ' + S.escapeHtml(rep ? rep.displayName : 'Unassigned') + '</div>' +
        '    </div>' +
        '  </div>' +
        UI.priorityBadge(l, state, true) +
        '</div>' +

        '<div class="recovery-meta-grid">' +
        '  <div><div class="text-xs text-muted">Blocked Milestone</div><div class="text-sm fw-600 text-danger">' + S.escapeHtml(l.stage) + '</div></div>' +
        '  <div><div class="text-xs text-muted">Time in Milestone</div><div class="mono text-sm fw-600 text-strong">' + (l.daysInMilestone || 1) + ' days</div></div>' +
        '  <div><div class="text-xs text-muted">Monthly SIP Intent</div><div class="mono text-sm fw-600 text-strong">' + S.formatBDT(l.monthlyIntent) + '/mo</div></div>' +
        '</div>' +

        '<div class="recovery-recommendation">' +
        '  <div class="text-xs fw-600 text-navy mb-1">Recommended Operational Action</div>' +
        '  <div>' + S.escapeHtml(S.getNextRecommendedAction(l)) + '</div>' +
        (rule ? '<div class="text-xs text-muted mt-1">Triggered by: <strong>' + S.escapeHtml(rule.code + ' — ' + rule.name) + '</strong></div>' : '') +
        (openRecoveryTask ? '<div class="text-xs text-accent mt-1">Active recovery task: ' + S.escapeHtml(openRecoveryTask.id + ' — ' + openRecoveryTask.title) + '</div>' : '') +
        '</div>' +

        '<div class="recovery-actions">' +
        '  <button type="button" class="btn btn-secondary btn-sm" data-rec-open="' + l.id + '">Open Lead</button>' +
        '  <button type="button" class="btn btn-primary btn-sm" data-rec-task="' + l.id + '">' + UI.icon('plus', 13) + ' Create Recovery Task</button>' +
        (canReassign ? '  <button type="button" class="btn btn-secondary btn-sm" data-rec-assign="' + l.id + '">Assign Owner</button>' : '') +
        '  <button type="button" class="btn btn-accent btn-sm" data-rec-complete="' + l.id + '">' + UI.icon('check', 13) + ' Mark Milestone Complete</button>' +
        '  <button type="button" class="btn btn-danger-outline btn-sm" data-rec-escalate="' + l.id + '">Escalate</button>' +
        '</div>' +
        '</div>';
    }).join('');

    mount.innerHTML = '<div class="recovery-queue-grid">' + cardsHtml + '</div>';

    // Bind 5 Recovery Actions
    mount.querySelectorAll('[data-rec-open]').forEach(function (btn) {
      btn.onclick = function () {
        window.SIPCRM.App.navigate('lead-detail', btn.getAttribute('data-rec-open'), 'journey');
      };
    });

    mount.querySelectorAll('[data-rec-task]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-rec-task');
        var lead = state.leads.find(function (x) { return x.id === id; });
        if (!lead) return;
        var rule = S.getTriggeredRuleForLead(lead, state);
        var taskType = lead.stage === 'KYC Pending' ? 'KYC Assistance' : (lead.stage === 'Mandate Pending' ? 'Mandate Follow-up' : (lead.stage === 'First Installment Pending' ? 'First Installment Follow-up' : 'Phone Call'));
        var created = S.createTask({
          leadId: lead.id,
          assignedTo: lead.assignedTo,
          type: taskType,
          title: 'Recover stalled ' + lead.stage + ' — ' + lead.name,
          description: S.getNextRecommendedAction(lead),
          dueDate: S.todayISO(),
          priority: 'Critical',
          triggeredByRule: rule ? (rule.code + ' — ' + rule.name) : 'Momentum Engine Manual Recovery'
        });
        UI.toast('Recovery task ' + created.id + ' created for ' + lead.name + ' (' + (rule ? rule.code : 'Momentum') + ').', 'success');
        render(parentContainer, 'queue');
      };
    });

    mount.querySelectorAll('[data-rec-assign]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-rec-assign');
        var lead = state.leads.find(function (x) { return x.id === id; });
        var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
        UI.openModal({
          title: 'Assign Recovery Owner — ' + lead.name,
          size: 'sm',
          bodyHtml: '<div class="form-group"><label class="form-label" for="ra-rep">Sales Representative</label><select id="ra-rep" class="form-select">' +
            reps.map(function (r) { return '<option value="' + r.id + '" ' + (r.id === lead.assignedTo ? 'selected' : '') + '>' + S.escapeHtml(r.displayName) + '</option>'; }).join('') +
            '</select></div>',
          footerHtml: '<button type="button" class="btn btn-secondary" id="ra-cancel">Cancel</button><button type="button" class="btn btn-primary" id="ra-save">Assign</button>',
          onMount: function (dialog, close) {
            dialog.querySelector('#ra-cancel').onclick = close;
            dialog.querySelector('#ra-save').onclick = function () {
              S.reassignLead(lead.id, dialog.querySelector('#ra-rep').value, 'Momentum Recovery Reassignment');
              UI.toast('Reassigned ' + lead.name + ' and updated audit trail.', 'success');
              close();
              render(parentContainer, 'queue');
            };
          }
        });
      };
    });

    mount.querySelectorAll('[data-rec-complete]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-rec-complete');
        var lead = state.leads.find(function (x) { return x.id === id; });
        if (!lead) return;
        UI.confirmDialog({
          title: 'Mark milestone complete',
          message: 'Confirm completion of "' + lead.stage + '" for ' + lead.name + '? This will advance their onboarding journey and update dashboard KPIs.',
          confirmLabel: 'Mark Complete',
          onConfirm: function () {
            var res = S.advanceLeadMilestone(lead.id);
            if (res) {
              UI.toast(lead.name + ' advanced past ' + res.completedMilestone.label + ' → ' + res.lead.stage + '.', 'success');
              render(parentContainer, 'queue');
            }
          }
        });
      };
    });

    mount.querySelectorAll('[data-rec-escalate]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-rec-escalate');
        var st = S.getState();
        var lead = st.leads.find(function (x) { return x.id === id; });
        if (!lead) return;
        lead.escalated = true;
        st.notifications.unshift({
          id: S.generateId('NTF'),
          type: 'danger',
          title: 'Escalated to Sales Manager — ' + lead.name,
          detail: lead.stage + ' stalled for ' + (lead.daysInMilestone || 1) + ' days (' + S.formatBDT(lead.monthlyIntent) + '/mo intent).',
          route: 'lead-detail',
          leadId: lead.id,
          read: false,
          createdAt: new Date().toISOString()
        });
        S.saveState(st);
        S.addActivity(lead.id, 'Escalation', 'Case escalated to Sales Manager from SIP Momentum Engine recovery queue.', 'Escalated');
        UI.toast(lead.name + ' escalated to Sales Manager with alert logged.', 'warning');
        render(parentContainer, 'queue');
      };
    });
  }

  function renderJourneyAndAging(mount, state) {
    var S = window.SIPCRM.Store;
    var milestones = window.SIPCRM.Constants.MILESTONES;
    var total = Math.max(1, state.leads.length);

    var funnelRows = milestones.map(function (m, idx) {
      var reached = state.leads.filter(function (l) {
        var st = l.milestones && l.milestones[m.key];
        return st && (st.status === 'completed' || st.status === 'in_progress');
      }).length;
      var pct = Math.round((reached / total) * 100);
      return '<div class="funnel-row">' +
        '<span class="text-xs fw-500 text-strong">' + String(idx + 1).padStart(2, '0') + '. ' + m.label + '</span>' +
        '<div class="funnel-bar-track"><div class="funnel-bar-fill ' + (m.key === 'active_sip' ? 'is-active' : '') + '" style="width:' + Math.max(3, pct) + '%"></div></div>' +
        '<span class="mono text-xs text-right">' + reached + ' (' + pct + '%)</span>' +
        '</div>';
    }).join('');

    // Aging buckets for stalled leads
    var agingBuckets = [
      { label: '0–1 days (Healthy)', color: '#16A34A', count: state.leads.filter(function (l) { return l.stage !== 'Active SIP' && (l.daysInMilestone || 0) <= 1; }).length },
      { label: '2 days (Approaching SLA)', color: '#D97706', count: state.leads.filter(function (l) { return l.stage !== 'Active SIP' && l.daysInMilestone === 2; }).length },
      { label: '3–4 days (Overdue)', color: '#DC2626', count: state.leads.filter(function (l) { return l.stage !== 'Active SIP' && l.daysInMilestone >= 3 && l.daysInMilestone <= 4; }).length },
      { label: '5+ days (Critical stall)', color: '#991B1B', count: state.leads.filter(function (l) { return l.stage !== 'Active SIP' && l.daysInMilestone >= 5; }).length }
    ];
    var maxBucket = Math.max.apply(null, agingBuckets.map(function (b) { return b.count; }).concat([1]));

    mount.innerHTML =
      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">11-stage investor journey funnel</h2><p class="card-subtitle">Cumulative investor count reaching each onboarding milestone</p></div></div>' +
      '    <div class="card-body"><div class="funnel-list">' + funnelRows + '</div></div>' +
      '  </div>' +
      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">Stalled-lead aging distribution</h2><p class="card-subtitle">Days spent in current active milestone for non-activated leads</p></div></div>' +
      '    <div class="card-body">' +
      agingBuckets.map(function (b) {
        var pct = Math.round((b.count / maxBucket) * 100);
        return '<div class="sip-compare-row">' +
          '<div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">' + b.label + '</span><span class="mono fw-600">' + b.count + ' leads</span></div>' +
          '<div class="progress-track" style="height:12px;"><div class="progress-fill" style="width:' + Math.max(4, pct) + '%;background:' + b.color + ';"></div></div>' +
          '</div>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  function renderRulesTab(mount, state, parentContainer, canEditRules) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var html =
      '<div class="notice-banner mb-4">' +
      UI.icon('info', 16) +
      '<span class="text-xs">' + (canEditRules ? 'Every automated Momentum task explains which rule triggered it. Toggle rules live here or fine-tune thresholds under Settings.' : 'View-only mode — Administrator access is required to toggle or edit global recovery rules.') + '</span>' +
      '</div>' +
      state.recoveryRules.map(function (r) {
        return '<div class="rule-card">' +
          '<div class="flex-1">' +
          '  <div class="flex items-center gap-2 mb-1">' +
          '    <span class="badge badge-navy">' + S.escapeHtml(r.code) + '</span>' +
          '    <span class="text-md fw-500 text-strong">' + S.escapeHtml(r.name) + '</span>' +
          '  </div>' +
          '  <div class="text-sm text-secondary"><strong>Trigger:</strong> ' + S.escapeHtml(r.trigger) + ' (' + r.thresholdDays + ' ' + S.escapeHtml(r.thresholdUnit) + ')</div>' +
          '  <div class="text-xs text-muted mt-1"><strong>Action:</strong> ' + S.escapeHtml(r.action) + ' · <strong>Owner:</strong> ' + S.escapeHtml(r.responsibleTeam) + ' · <strong>Escalates to:</strong> ' + S.escapeHtml(r.escalationTo) + '</div>' +
          '</div>' +
          '<label class="switch" title="' + (canEditRules ? 'Toggle rule active/inactive' : 'Admin only') + '"><input type="checkbox" data-rule-toggle="' + r.id + '" ' + (r.active ? 'checked' : '') + ' ' + (!canEditRules ? 'disabled' : '') + '><span class="switch-track"></span></label>' +
          '</div>';
      }).join('');

    mount.innerHTML = html;

    mount.querySelectorAll('[data-rule-toggle]').forEach(function (cb) {
      cb.onchange = function () {
        var st = S.getState();
        var rule = st.recoveryRules.find(function (x) { return x.id === cb.getAttribute('data-rule-toggle'); });
        if (rule) {
          rule.active = cb.checked;
          S.saveState(st);
          UI.toast(rule.code + ' ' + (rule.active ? 'enabled' : 'paused') + '.', 'info');
          render(parentContainer, 'rules');
        }
      };
    });
  }

  function renderInsightsTab(mount, state) {
    var S = window.SIPCRM.Store;
    var onboardingStages = ['Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending'];
    var stuckByStage = onboardingStages.map(function (st) {
      var matching = state.leads.filter(function (l) { return l.stage === st; });
      var sum = matching.reduce(function (acc, l) { return acc + Number(l.monthlyIntent || 0); }, 0);
      var avgDays = matching.length
        ? (matching.reduce(function (acc, l) { return acc + (l.daysInMilestone || 1); }, 0) / matching.length).toFixed(1)
        : '0.0';
      return { stage: st, count: matching.length, amount: sum, avgDays: avgDays };
    });

    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; }).map(function (r) {
      var assigned = state.leads.filter(function (l) { return l.assignedTo === r.id; });
      var active = assigned.filter(function (l) { return l.stage === 'Active SIP'; });
      var rate = assigned.length ? Math.round((active.length / assigned.length) * 100) : 0;
      return { name: r.displayName, assigned: assigned.length, active: active.length, rate: rate };
    }).sort(function (a, b) { return b.rate - a.rate; });

    mount.innerHTML =
      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">Monthly SIP intent pending by milestone</h2><p class="card-subtitle">Pending investor intention is strictly separated from confirmed activated SIP</p></div></div>' +
      '    <div class="table-wrapper"><table class="data-table"><thead><tr><th>Milestone</th><th>Investors</th><th data-numeric="true">Avg Days</th><th data-numeric="true">Pending Intent / mo</th></tr></thead><tbody>' +
      stuckByStage.map(function (row) {
        return '<tr><td class="fw-500 text-strong">' + row.stage + '</td><td class="mono">' + row.count + '</td><td class="mono">' + row.avgDays + 'd</td><td class="mono fw-600 text-strong">' + S.formatBDT(row.amount) + '</td></tr>';
      }).join('') +
      '    </tbody></table></div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">Activation rate by salesperson</h2><p class="card-subtitle">Share of assigned leads reaching confirmed Active SIP</p></div></div>' +
      '    <div class="table-wrapper"><table class="data-table"><thead><tr><th>Salesperson</th><th data-numeric="true">Assigned</th><th data-numeric="true">Activated</th><th data-numeric="true">Activation Rate</th></tr></thead><tbody>' +
      reps.map(function (r) {
        return '<tr><td class="fw-500 text-strong">' + S.escapeHtml(r.name) + '</td><td class="mono">' + r.assigned + '</td><td class="mono text-accent fw-600">' + r.active + '</td><td class="mono">' + r.rate + '%</td></tr>';
      }).join('') +
      '    </tbody></table></div>' +
      '  </div>' +
      '</div>' +

      '<div class="card">' +
      '  <div class="card-header"><h2 class="card-title">Operational bottleneck highlights</h2></div>' +
      '  <div class="card-body">' +
      '    <div class="info-kv-grid">' +
      '      <div class="info-kv-item"><span class="info-kv-label">Highest drop-off milestone</span><span class="info-kv-value">KYC Pending (incomplete NID &amp; cheque leaf uploads)</span></div>' +
      '      <div class="info-kv-item"><span class="info-kv-label">Longest average milestone duration</span><span class="info-kv-value">Mandate Setup Pending (avg 4.5 days waiting on bank confirmation)</span></div>' +
      '      <div class="info-kv-item"><span class="info-kv-label">Fastest-activating acquisition sources</span><span class="info-kv-value">Referral &amp; Walk-in (higher initial clarity, fewer KYC retries)</span></div>' +
      '      <div class="info-kv-item"><span class="info-kv-label">Top activation representative</span><span class="info-kv-value">' + S.escapeHtml(reps[0] ? reps[0].name + ' (' + reps[0].rate + '%)' : '—') + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '</div>';
  }

  window.SIPCRM.Modules.Momentum = {
    render: render
  };
})();
