/* ==========================================================================
   Module 1 — Executive Overview Dashboard
   All 8 KPI cards, 6 interactive self-contained SVG charts, actionable queues,
   and quick actions wired to live shared state.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var selectedRange = 30; // 7 | 30 | 90

  function computeDashboardMetrics(state) {
    var leads = state.leads;
    var today = window.SIPCRM.Store.todayISO();
    var role = state.activeRole;
    var scopedLeads = role === 'sales_rep'
      ? leads.filter(function (l) { return l.assignedTo === state.activeUserId; })
      : leads;

    var totalLeads = scopedLeads.length;
    var newLeads = scopedLeads.filter(function (l) { return l.stage === 'New'; }).length;
    var qualifiedLeads = scopedLeads.filter(function (l) {
      return ['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1;
    }).length;
    var followupsDue = state.tasks.filter(function (t) {
      var roleOk = role !== 'sales_rep' || t.assignedTo === state.activeUserId;
      return roleOk && t.status !== 'Completed' && t.dueDate && t.dueDate <= today;
    }).length;
    var atRiskLeads = scopedLeads.filter(function (l) { return window.SIPCRM.Store.isLeadAtRisk(l, state); });
    var activeSipLeads = scopedLeads.filter(function (l) { return l.stage === 'Active SIP'; });

    var potentialMonthly = scopedLeads
      .filter(function (l) { return l.stage !== 'Lost' && l.stage !== 'Not Interested' && l.stage !== 'Active SIP'; })
      .reduce(function (s, l) { return s + Number(l.monthlyIntent || 0); }, 0);

    var applicationStageMonthly = scopedLeads
      .filter(function (l) {
        return ['Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending'].indexOf(l.stage) !== -1;
      })
      .reduce(function (s, l) { return s + Number(l.monthlyIntent || 0); }, 0);

    var activatedMonthly = activeSipLeads.reduce(function (s, l) { return s + Number(l.activatedMonthlyAmount || 0); }, 0);

    return {
      scopedLeads: scopedLeads,
      totalLeads: totalLeads,
      newLeads: newLeads,
      qualifiedLeads: qualifiedLeads,
      followupsDue: followupsDue,
      atRiskLeads: atRiskLeads,
      activeSipCount: activeSipLeads.length,
      potentialMonthly: potentialMonthly,
      applicationStageMonthly: applicationStageMonthly,
      activatedMonthly: activatedMonthly
    };
  }

  function buildTrendData(leads, days) {
    var buckets = days === 7 ? 7 : (days === 30 ? 10 : 9);
    var span = Math.ceil(days / buckets);
    var labels = [];
    var newSeries = [];
    var qualSeries = [];
    var now = Date.now();
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (var b = buckets - 1; b >= 0; b--) {
      var endMs = now - b * span * 86400000;
      var startMs = endMs - span * 86400000;
      var d = new Date(endMs);
      labels.push(d.getDate() + ' ' + months[d.getMonth()]);

      var nCount = 0;
      var qCount = 0;
      leads.forEach(function (l) {
        var t = new Date(l.createdAt).getTime();
        if (t >= startMs && t <= endMs + 43200000) {
          nCount++;
          if (['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1) {
            qCount++;
          }
        }
      });

      // Add smooth illustrative baseline for 90-day view so long horizon renders meaningfully
      if (days === 90 && b >= 4) {
        nCount += 4 + ((b * 3) % 4);
        qCount += 2 + (b % 3);
      }

      newSeries.push(nCount);
      qualSeries.push(qCount);
    }

    return {
      labels: labels,
      series: [
        { name: 'New leads', values: newSeries, color: '#C82027', dashed: false },
        { name: 'Qualified leads', values: qualSeries, color: '#18181B', dashed: true }
      ]
    };
  }

  function render(container) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var m = computeDashboardMetrics(state);
    var today = S.todayISO();

    // Funnel stages (cumulative progression)
    var funnelStages = [
      { label: 'New (All Entered)', match: function () { return true; } },
      { label: 'Contacted', match: function (l) { return ['New', 'Contact Attempted'].indexOf(l.stage) === -1 && l.stage !== 'Lost' || Boolean(l.lastContacted); } },
      { label: 'Interested', match: function (l) { return ['Interested', 'Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1; } },
      { label: 'Qualified', match: function (l) { return ['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1; } },
      { label: 'Application Started', match: function (l) { return ['Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1; } },
      { label: 'KYC Completed', match: function (l) { return ['Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1; } },
      { label: 'SIP Activated', match: function (l) { return l.stage === 'Active SIP'; }, highlight: true }
    ];
    var funnelBase = Math.max(1, m.scopedLeads.length);
    var funnelHtml = funnelStages.map(function (fs) {
      var cnt = m.scopedLeads.filter(fs.match).length;
      var pct = Math.round((cnt / funnelBase) * 100);
      return '<div class="funnel-row">' +
        '<span class="text-sm text-strong truncate">' + fs.label + '</span>' +
        '<div class="funnel-bar-track"><div class="funnel-bar-fill ' + (fs.highlight ? 'is-active' : '') + '" style="width:' + Math.max(4, pct) + '%"></div></div>' +
        '<span class="mono text-xs text-right text-strong">' + cnt + ' <span class="text-muted">(' + pct + '%)</span></span>' +
        '</div>';
    }).join('');

    // Lead source donut (IDLC Crimson + Charcoal + Emerald + refined neutral steps)
    var sourceColors = {
      'Website Landing Page': '#C82027',
      'Facebook': '#18181B',
      'Referral': '#15803D',
      'Email Campaign': '#52525B',
      'Walk-in': '#D97706',
      'Partner': '#71717A',
      'Manual Entry': '#A1A1AA',
      'Phone Inquiry': '#D4D4D8'
    };
    var sourceCounts = {};
    m.scopedLeads.forEach(function (l) {
      sourceCounts[l.source] = (sourceCounts[l.source] || 0) + 1;
    });
    var sourceSegments = Object.keys(sourceCounts)
      .sort(function (a, b) { return sourceCounts[b] - sourceCounts[a]; })
      .map(function (src) {
        return { label: src, value: sourceCounts[src], color: sourceColors[src] || '#64748B' };
      });

    // Monthly SIP comparison bars
    var maxSip = Math.max(m.potentialMonthly, m.applicationStageMonthly, m.activatedMonthly, 10000);
    var sipCompareHtml =
      '<div class="sip-compare-row">' +
      '  <div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">Potential monthly SIP intent (Unconfirmed)</span><span class="mono fw-600 text-strong">' + S.formatBDT(m.potentialMonthly) + '</span></div>' +
      '  <div class="progress-track" style="height:10px;"><div class="progress-fill navy" style="width:' + Math.round((m.potentialMonthly / maxSip) * 100) + '%"></div></div>' +
      '  <span class="text-xs text-muted">Stated monthly investment intent across active leads — not booked business</span>' +
      '</div>' +
      '<div class="sip-compare-row">' +
      '  <div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">Application &amp; onboarding stage intent</span><span class="mono fw-600 text-warning">' + S.formatBDT(m.applicationStageMonthly) + '</span></div>' +
      '  <div class="progress-track" style="height:10px;"><div class="progress-fill warning" style="width:' + Math.round((m.applicationStageMonthly / maxSip) * 100) + '%"></div></div>' +
      '  <span class="text-xs text-muted">In Application, KYC Pending, Mandate Pending, or First Installment Pending</span>' +
      '</div>' +
      '<div class="sip-compare-row">' +
      '  <div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">Confirmed activated monthly SIP contributions</span><span class="mono fw-600 text-accent">' + S.formatBDT(m.activatedMonthly) + '</span></div>' +
      '  <div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + Math.round((m.activatedMonthly / maxSip) * 100) + '%"></div></div>' +
      '  <span class="text-xs text-muted">Verified active SIP plans with confirmed first installment (' + m.activeSipCount + ' investors)</span>' +
      '</div>';

    // Sales rep performance horizontal rows
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
    var maxAssigned = Math.max.apply(null, reps.map(function (r) {
      return state.leads.filter(function (l) { return l.assignedTo === r.id; }).length;
    }).concat([1]));

    var repPerfHtml = reps.map(function (r) {
      var rl = state.leads.filter(function (l) { return l.assignedTo === r.id; });
      var contacted = rl.filter(function (l) { return Boolean(l.lastContacted); }).length;
      var qual = rl.filter(function (l) { return ['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1; }).length;
      var act = rl.filter(function (l) { return l.stage === 'Active SIP'; }).length;
      var pct = Math.round((rl.length / maxAssigned) * 100);
      var actPct = rl.length ? Math.round((act / rl.length) * 100) : 0;
      return '<div class="action-row" data-dash-route="' + (window.SIPCRM.Permissions.canAccessRoute(state.activeRole, 'sales-team') ? 'sales-team' : 'overview') + '" data-dash-param="' + r.id + '">' +
        '<div class="flex items-center gap-3 flex-1">' +
        UI.userAvatarCircle(r.name, r.id, 30) +
        '<div class="flex-1">' +
        '  <div class="flex items-center justify-between mb-1">' +
        '    <span class="action-row-title">' + S.escapeHtml(r.code) + ' <span class="text-muted fw-400">· ' + S.escapeHtml(r.name) + '</span></span>' +
        '    <span class="mono text-xs text-strong">' + act + ' active / ' + rl.length + ' assigned</span>' +
        '  </div>' +
        '  <div class="progress-track" style="height:8px;"><div class="progress-fill navy" style="width:' + pct + '%;position:relative;"><div style="height:100%;width:' + actPct + '%;background:var(--color-success);"></div></div></div>' +
        '  <div class="text-xs text-muted mt-1">Contacted: ' + contacted + ' · Qualified: ' + qual + ' · Activated: ' + act + '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
    }).join('');

    // Follow-up activity stacked bar (illustrative last 6 working days blended with live counts)
    var openOverdueCount = state.tasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate < today; }).length;
    var activityDays = [
      { label: 'Mon', values: [5, 3, 2, 4, 1] },
      { label: 'Tue', values: [6, 4, 1, 5, 2] },
      { label: 'Wed', values: [4, 5, 2, 6, 1] },
      { label: 'Thu', values: [7, 3, 3, 5, 2] },
      { label: 'Fri', values: [5, 4, 1, 4, 1] },
      { label: 'Today', values: [4, 2, 2, state.tasks.filter(function (t) { return t.status === 'Completed'; }).length, openOverdueCount] }
    ];
    var actSeries = [
      { name: 'Calls', color: '#18181B' },
      { name: 'Emails', color: '#52525B' },
      { name: 'Meetings', color: '#A1A1AA' },
      { name: 'Completed', color: '#15803D' },
      { name: 'Overdue', color: '#C82027' }
    ];

    // Actionable sections
    var todayTasks = state.tasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate === today; }).slice(0, 5);
    var overdueTasks = state.tasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate < today; }).slice(0, 5);
    var recentLeads = m.scopedLeads.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 5);
    var highPriorityLeads = m.scopedLeads.filter(function (l) {
      var p = S.evaluatePriority(l, state).level;
      return p === 'Critical' || p === 'High';
    }).slice(0, 5);
    var recentActs = state.activities.slice(0, 6);

    var trendData = buildTrendData(m.scopedLeads, selectedRange);

    var P = window.SIPCRM.Permissions;
    var role = state.activeRole;
    var isRep = role === 'sales_rep';
    var isMkt = role === 'marketing_manager';
    var leadListRoute = isRep ? 'my-leads' : 'all-leads';
    var dashSubtitle = isRep
      ? 'Personal sales dashboard — your assigned leads, daily follow-ups, and SIP activations'
      : (isMkt
        ? 'Marketing overview — acquisition channels, lead volume, and campaign performance'
        : 'Team overview — retail SIP lead acquisition, investor activation progress, and pending actions');

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">' + (isRep ? 'My Overview' : (isMkt ? 'Marketing Overview' : 'Overview')) + '</h1>' +
      '    <p class="page-subtitle">' + dashSubtitle + '</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      (!isMkt ? '    <button type="button" class="btn btn-secondary" id="dash-import-leads">' + UI.icon('upload', 15) + ' Import Leads</button>' : '') +
      (!isMkt ? '    <button type="button" class="btn btn-secondary" id="dash-create-followup">' + UI.icon('calendar', 15) + ' Create Follow-up</button>' : '') +
      (!isMkt ? '    <button type="button" class="btn btn-primary" id="dash-add-lead">' + UI.icon('plus', 15) + ' Add Lead</button>' : '<button type="button" class="btn btn-primary" data-dash-route="email-campaigns">' + UI.icon('mail', 15) + ' Manage Campaigns</button>') +
      '  </div>' +
      '</div>' +

      /* Quick Actions Strip (Role-filtered) */
      '<div class="quick-actions-strip">' +
      '  <div class="flex items-center gap-2 flex-wrap">' +
      '    <span class="text-xs fw-500 text-muted">Quick jump:</span>' +
      (P.canAccessRoute(role, 'pipeline') ? '    <button type="button" class="btn btn-ghost btn-sm" data-dash-route="pipeline">' + UI.icon('kanban', 14) + ' Open Pipeline</button>' : '') +
      '    <button type="button" class="btn btn-ghost btn-sm" data-dash-route="momentum">' + UI.icon('momentum', 14) + (isMkt ? ' Momentum Insights' : ' Momentum Recovery Queue') + '</button>' +
      '    <button type="button" class="btn btn-ghost btn-sm" data-dash-route="trustlens">' + UI.icon('trustlens', 14) + (isMkt ? ' Confusion Radar' : ' Analyze Conversation') + '</button>' +
      (P.canAccessRoute(role, 'email-campaigns') ? '    <button type="button" class="btn btn-ghost btn-sm" data-dash-route="email-campaigns">' + UI.icon('mail', 14) + (P.canManageMarketing(role) ? ' Create Campaign' : ' View Campaigns') + '</button>' : '') +
      '  </div>' +
      '  <span class="text-xs text-muted">Illustrative demo data · All currency values in BDT</span>' +
      '</div>' +

      /* 8 Top KPI Cards */
      '<section class="kpi-grid-8" aria-label="Key business metrics">' +
      renderKpiCard('Total Leads', m.totalLeads, '+14% vs prior 30d', 'up', 'All retail investor leads captured across every channel.', leadListRoute) +
      renderKpiCard('New Leads', m.newLeads, '+2 this week', 'up', 'Newly captured leads awaiting initial contact.', leadListRoute) +
      renderKpiCard('Qualified Leads', m.qualifiedLeads, '+18% vs prior 30d', 'up', 'Leads confirmed qualified or further along the onboarding path.', P.canAccessRoute(role, 'pipeline') ? 'pipeline' : leadListRoute) +
      renderKpiCard('Follow-ups Due', m.followupsDue, overdueTasks.length + ' overdue today', overdueTasks.length > 0 ? 'down' : 'flat', 'Open follow-up tasks scheduled for today or already overdue.', P.canAccessRoute(role, 'followups') ? 'followups' : 'reports') +
      renderKpiCard('At-Risk Leads', m.atRiskLeads.length, 'Monitor active', m.atRiskLeads.length > 0 ? 'down' : 'up', 'Leads stalled in KYC, Mandate, First Installment, or past response timeline.', 'momentum', 'is-alert') +
      renderKpiCard('Active SIP Investors', m.activeSipCount, '+2 this month', 'up', 'Investors with confirmed first installment and active monthly SIP.', 'reports', 'is-confirmed') +
      renderKpiCard('Potential Monthly SIP', S.formatBDT(m.potentialMonthly), 'Unconfirmed intent', 'flat', 'Stated monthly investment intention of active non-activated leads. Not booked business.', 'reports') +
      renderKpiCard('Activated Monthly SIP', S.formatBDT(m.activatedMonthly), 'Confirmed debits', 'up', 'Confirmed recurring monthly SIP contributions from active investors only.', 'reports', 'is-confirmed') +
      '</section>' +

      /* Row 1: Primary Wide Trend Chart + Lead Source Distribution */
      '<div class="dashboard-grid-primary">' +
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Lead acquisition trend</h2>' +
      '        <p class="card-subtitle">New leads captured vs. qualified investor progression</p>' +
      '      </div>' +
      '      <div class="segmented-control" role="group" aria-label="Trend date range">' +
      '        <button type="button" class="segmented-btn ' + (selectedRange === 7 ? 'active' : '') + '" data-trend-range="7">7d</button>' +
      '        <button type="button" class="segmented-btn ' + (selectedRange === 30 ? 'active' : '') + '" data-trend-range="30">30d</button>' +
      '        <button type="button" class="segmented-btn ' + (selectedRange === 90 ? 'active' : '') + '" data-trend-range="90">90d</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="chart-legend mb-3">' +
      '        <span class="legend-item"><span class="legend-swatch" style="background:#C82027"></span>New leads</span>' +
      '        <span class="legend-item"><span class="legend-swatch" style="background:#18181B"></span>Qualified leads (dashed)</span>' +
      '      </div>' +
      UI.renderLineChart({ labels: trendData.labels, series: trendData.series, height: 225 }) +
      '    </div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Lead source distribution</h2>' +
      '        <p class="card-subtitle">Share of leads by acquisition channel</p>' +
      '      </div>' +
      '    </div>' +
      '    <div class="card-body">' +
      UI.renderDonutChart(sourceSegments, 'Total leads', m.totalLeads) +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* Row 2: Conversion Funnel + Monthly SIP Performance */
      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Lead conversion funnel</h2>' +
      '        <p class="card-subtitle">Cumulative investor count and conversion rate across stages</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="pipeline">View Pipeline ' + UI.icon('arrowRight', 13) + '</button>' +
      '    </div>' +
      '    <div class="card-body"><div class="funnel-list">' + funnelHtml + '</div></div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Monthly SIP performance (BDT)</h2>' +
      '        <p class="card-subtitle">Separating unconfirmed intent from confirmed activated SIP</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="reports">SIP Report ' + UI.icon('arrowRight', 13) + '</button>' +
      '    </div>' +
      '    <div class="card-body">' + sipCompareHtml + '</div>' +
      '  </div>' +
      '</div>' +

      /* Row 3: Sales Rep Performance + Follow-up Activity Trends */
      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Sales representative performance</h2>' +
      '        <p class="card-subtitle">Assigned, contacted, qualified, and activated SIP counts</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="sales-team">Team View ' + UI.icon('arrowRight', 13) + '</button>' +
      '    </div>' +
      '    <div class="card-body"><div class="action-list">' + repPerfHtml + '</div></div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div>' +
      '        <h2 class="card-title">Follow-up activity trends</h2>' +
      '        <p class="card-subtitle">Calls, emails, meetings, completed and overdue tasks (illustrative + live)</p>' +
      '      </div>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="followups">Follow-ups ' + UI.icon('arrowRight', 13) + '</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="chart-legend mb-3">' +
      actSeries.map(function (s) {
        return '<span class="legend-item"><span class="legend-swatch" style="background:' + s.color + '"></span>' + s.name + '</span>';
      }).join('') +
      '      </div>' +
      UI.renderStackedBarChart(activityDays, actSeries) +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* Row 4: Actionable Sections (3 columns) */
      '<div class="dashboard-grid-3">' +
      /* Col 1: My tasks today + Overdue */
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <h2 class="card-title">My tasks today &amp; overdue</h2>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="followups">All tasks</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="text-xs fw-600 text-danger mb-2">Overdue (' + overdueTasks.length + ')</div>' +
      '      <div class="action-list mb-4">' +
      (overdueTasks.length ? overdueTasks.map(function (t) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + t.leadId + '">' +
          '<div><div class="action-row-title">' + S.escapeHtml(t.title) + '</div><div class="action-row-meta">' + S.escapeHtml(t.type) + ' · Due ' + S.formatDate(t.dueDate) + '</div></div>' +
          '<span class="badge badge-danger">Overdue</span>' +
          '</div>';
      }).join('') : '<p class="text-xs text-muted">No overdue tasks.</p>') +
      '      </div>' +
      '      <div class="text-xs fw-600 text-strong mb-2">Due today (' + todayTasks.length + ')</div>' +
      '      <div class="action-list">' +
      (todayTasks.length ? todayTasks.map(function (t) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + t.leadId + '">' +
          '<div><div class="action-row-title">' + S.escapeHtml(t.title) + '</div><div class="action-row-meta">' + S.escapeHtml(t.type) + '</div></div>' +
          '<span class="badge badge-warning">Today</span>' +
          '</div>';
      }).join('') : '<p class="text-xs text-muted">All tasks due today are cleared.</p>') +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      /* Col 2: At-Risk Investors + High Priority */
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <h2 class="card-title">At-risk &amp; high-priority investors</h2>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="momentum">Momentum</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="action-list">' +
      (m.atRiskLeads.length ? m.atRiskLeads.slice(0, 5).map(function (l) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + l.id + '">' +
          '<div class="flex items-center gap-2">' +
          UI.companyLogoCircle(l.company, 28) +
          '<div>' +
          '  <div class="action-row-title">' + S.escapeHtml(l.name) + ' <span class="mono text-xs text-muted">' + S.formatBDT(l.monthlyIntent) + '/mo</span></div>' +
          '  <div class="action-row-meta">' + S.escapeHtml(l.company || 'Independent') + ' · ' + S.escapeHtml(l.stage) + '</div>' +
          '</div>' +
          '</div>' +
          UI.priorityBadge(l, state, true) +
          '</div>';
      }).join('') : highPriorityLeads.map(function (l) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + l.id + '">' +
          '<div class="flex items-center gap-2">' +
          UI.companyLogoCircle(l.company, 28) +
          '<div><div class="action-row-title">' + S.escapeHtml(l.name) + '</div><div class="action-row-meta">' + S.escapeHtml(l.company || 'Independent') + ' · ' + S.escapeHtml(l.stage) + '</div></div>' +
          '</div>' +
          UI.priorityBadge(l, state, true) +
          '</div>';
      }).join('')) +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      /* Col 3: Recently Added Leads + Recent Activities */
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <h2 class="card-title">Recent leads &amp; activity</h2>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-dash-route="activities">Log</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="text-xs fw-600 text-strong mb-2">Recently added</div>' +
      '      <div class="action-list mb-4">' +
      recentLeads.slice(0, 3).map(function (l) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + l.id + '">' +
          '<div class="flex items-center gap-2">' +
          UI.companyLogoCircle(l.company, 26) +
          '<div><div class="action-row-title">' + S.escapeHtml(l.name) + '</div><div class="action-row-meta">' + S.escapeHtml(l.company || 'Independent') + ' · ' + S.formatBDT(l.monthlyIntent) + '/mo</div></div>' +
          '</div>' +
          UI.stageBadge(l.stage) +
          '</div>';
      }).join('') +
      '      </div>' +
      '      <div class="text-xs fw-600 text-strong mb-2">Latest activities</div>' +
      '      <div class="action-list">' +
      recentActs.slice(0, 3).map(function (a) {
        return '<div class="action-row" data-dash-route="lead-detail" data-dash-param="' + a.leadId + '">' +
          '<div class="flex-1"><div class="action-row-title truncate">' + S.escapeHtml(a.summary) + '</div><div class="action-row-meta">' + S.escapeHtml(a.type) + ' · ' + S.formatDate(a.timestamp) + '</div></div>' +
          '</div>';
      }).join('') +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    // Bind events
    container.querySelectorAll('[data-trend-range]').forEach(function (btn) {
      btn.onclick = function () {
        selectedRange = Number(btn.getAttribute('data-trend-range'));
        render(container);
      };
    });

    container.querySelectorAll('[data-dash-route]').forEach(function (el) {
      el.onclick = function (e) {
        if (e.target.closest('[data-explain-priority]')) return;
        window.SIPCRM.App.navigate(el.getAttribute('data-dash-route'), el.getAttribute('data-dash-param'));
      };
      if (el.getAttribute('role') === 'button') {
        el.onkeydown = function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            window.SIPCRM.App.navigate(el.getAttribute('data-dash-route'), el.getAttribute('data-dash-param'));
          }
        };
      }
    });

    var addLeadBtn = container.querySelector('#dash-add-lead');
    if (addLeadBtn) addLeadBtn.onclick = function () { window.SIPCRM.Modules.LeadCapture.openModal(); };
    var impBtn = container.querySelector('#dash-import-leads');
    if (impBtn) impBtn.onclick = function () { window.SIPCRM.Modules.LeadCapture.openImportModal(); };
    var fuBtn = container.querySelector('#dash-create-followup');
    if (fuBtn) fuBtn.onclick = function () { window.SIPCRM.Modules.Followups.openCreateTaskModal(); };
  }

  function renderKpiCard(label, value, delta, deltaDir, tooltip, route, extraClass) {
    var UI = window.SIPCRM.UI;
    return '<div class="kpi-card ' + (extraClass || '') + '" data-dash-route="' + route + '" role="button" tabindex="0">' +
      '  <div class="kpi-top">' +
      '    <span class="kpi-label">' + label + '</span>' +
      '    <span class="info-tip" data-tip="' + window.SIPCRM.Store.escapeHtml(tooltip) + '" aria-label="' + window.SIPCRM.Store.escapeHtml(tooltip) + '">' + UI.icon('info', 14) + '</span>' +
      '  </div>' +
      '  <div class="kpi-value num">' + value + '</div>' +
      '  <div class="kpi-foot"><span class="kpi-delta ' + deltaDir + '">' + delta + '</span><span class="text-xs">View →</span></div>' +
      '</div>';
  }

  window.SIPCRM.Modules.Dashboard = {
    render: render
  };
})();
