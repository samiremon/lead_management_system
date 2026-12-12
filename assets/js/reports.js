/* ==========================================================================
   Module 15 — Reports & Analytics (10 Dedicated Filterable Reports + CSV Export)
   Strictly separates Potential Intent, Application-Stage Intent, and Confirmed
   Activated Monthly SIP Contributions.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var REPORTS = [
    { id: 'acquisition', label: '1. Lead Acquisition Report' },
    { id: 'conversion', label: '2. Lead Conversion Report' },
    { id: 'sales_rep', label: '3. Sales Rep Performance' },
    { id: 'source', label: '4. Lead Source Performance' },
    { id: 'followup', label: '5. Follow-up Efficiency' },
    { id: 'onboarding', label: '6. Investor Onboarding Funnel' },
    { id: 'activation', label: '7. SIP Activation Report' },
    { id: 'contribution', label: '8. Monthly SIP Contribution Report' },
    { id: 'momentum', label: '9. Momentum Recovery Report' },
    { id: 'trustlens', label: '10. TrustLens Confusion Insights' }
  ];

  var activeReport = 'contribution';
  var rFilters = { days: '90', source: '', rep: '', campaign: '', stage: '' };

  function filterLeads(state) {
    var cutoff = Date.now() - Number(rFilters.days || 90) * 86400000;
    return state.leads.filter(function (l) {
      if (state.activeRole === 'sales_rep' && l.assignedTo !== state.activeUserId) return false;
      if (new Date(l.createdAt).getTime() < cutoff) return false;
      if (rFilters.source && l.source !== rFilters.source) return false;
      if (rFilters.rep && l.assignedTo !== rFilters.rep) return false;
      if (rFilters.campaign && l.campaignId !== rFilters.campaign) return false;
      if (rFilters.stage && l.stage !== rFilters.stage) return false;
      return true;
    });
  }

  function render(container, requestedReport) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var allowedIds = window.SIPCRM.Permissions.getAllowedReports(state.activeRole);
    var visibleReports = REPORTS.filter(function (r) { return allowedIds.indexOf(r.id) !== -1; });
    if (requestedReport && allowedIds.indexOf(requestedReport) !== -1) activeReport = requestedReport;
    if (allowedIds.indexOf(activeReport) === -1 && visibleReports.length) activeReport = visibleReports[0].id;

    var leads = filterLeads(state);
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });

    var built = buildReportPayload(activeReport, leads, state);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Reports &amp; Analytics</h1>' +
      '    <p class="page-subtitle">Filterable management reports separating unconfirmed SIP intent from verified monthly activations (illustrative demo data)</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-primary" id="rep-export-csv">' + UI.icon('download', 15) + ' Export Report CSV</button>' +
      '  </div>' +
      '</div>' +

      /* Shared Live Filter Strip */
      '<div class="filters-panel">' +
      '  <div class="filters-grid">' +
      '    <div class="form-group"><label class="form-label" for="rf-days">Date Range</label><select id="rf-days" class="form-select"><option value="7" ' + (rFilters.days === '7' ? 'selected' : '') + '>Last 7 days</option><option value="14" ' + (rFilters.days === '14' ? 'selected' : '') + '>Last 14 days</option><option value="30" ' + (rFilters.days === '30' ? 'selected' : '') + '>Last 30 days</option><option value="90" ' + (rFilters.days === '90' ? 'selected' : '') + '>Last 90 days</option></select></div>' +
      '    <div class="form-group"><label class="form-label" for="rf-src">Source</label><select id="rf-src" class="form-select"><option value="">All sources</option>' +
      window.SIPCRM.Constants.LEAD_SOURCES.map(function (src) { return '<option value="' + S.escapeHtml(src) + '" ' + (rFilters.source === src ? 'selected' : '') + '>' + S.escapeHtml(src) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="rf-rep">Salesperson</label><select id="rf-rep" class="form-select"><option value="">All reps</option>' +
      reps.map(function (r) { return '<option value="' + r.id + '" ' + (rFilters.rep === r.id ? 'selected' : '') + '>' + S.escapeHtml(r.code) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="rf-camp">Campaign</label><select id="rf-camp" class="form-select"><option value="">All campaigns</option>' +
      state.campaigns.map(function (c) { return '<option value="' + c.id + '" ' + (rFilters.campaign === c.id ? 'selected' : '') + '>' + S.escapeHtml(c.name) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="rf-stage">Lead Status</label><select id="rf-stage" class="form-select"><option value="">All stages</option>' +
      window.SIPCRM.Constants.LEAD_STAGES.map(function (st) { return '<option value="' + S.escapeHtml(st) + '" ' + (rFilters.stage === st ? 'selected' : '') + '>' + S.escapeHtml(st) + '</option>'; }).join('') +
      '    </select></div>' +
      '  </div>' +
      '</div>' +

      '<div class="reports-layout">' +
      '  <div class="card">' +
      '    <div class="card-header"><h2 class="card-title">Report Library</h2></div>' +
      '    <div class="report-nav-list">' +
      visibleReports.map(function (r) {
        return '<button type="button" class="report-nav-item ' + (activeReport === r.id ? 'active' : '') + '" data-rep-pick="' + r.id + '">' + r.label + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="flex-col gap-5">' +
      '    <div class="card">' +
      '      <div class="card-header"><div><h2 class="card-title">' + S.escapeHtml(built.title) + '</h2><p class="card-subtitle">' + S.escapeHtml(built.subtitle) + ' · Matching leads: ' + leads.length + '</p></div></div>' +
      '      <div class="card-body">' + built.visualHtml + '</div>' +
      '    </div>' +
      '    <div class="card">' +
      '      <div class="card-header"><h2 class="card-title">Report data table</h2></div>' +
      '      <div class="table-wrapper"><table class="data-table"><thead><tr>' +
      built.headers.map(function (h) { return '<th>' + S.escapeHtml(h) + '</th>'; }).join('') +
      '      </tr></thead><tbody>' +
      (built.rows.length ? built.rows.map(function (row) {
        return '<tr>' + row.map(function (cell, idx) {
          return '<td class="' + (idx === 0 ? 'fw-500 text-strong' : 'mono text-xs') + '">' + S.escapeHtml(cell) + '</td>';
        }).join('') + '</tr>';
      }).join('') : '<tr><td colspan="' + built.headers.length + '" class="text-center text-sm text-muted">No matching records for selected filters.</td></tr>') +
      '      </tbody></table></div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    // Bind filters & report nav
    container.querySelector('#rf-days').onchange = function (e) { rFilters.days = e.target.value; render(container); };
    container.querySelector('#rf-src').onchange = function (e) { rFilters.source = e.target.value; render(container); };
    container.querySelector('#rf-rep').onchange = function (e) { rFilters.rep = e.target.value; render(container); };
    container.querySelector('#rf-camp').onchange = function (e) { rFilters.campaign = e.target.value; render(container); };
    container.querySelector('#rf-stage').onchange = function (e) { rFilters.stage = e.target.value; render(container); };

    container.querySelectorAll('[data-rep-pick]').forEach(function (btn) {
      btn.onclick = function () { activeReport = btn.getAttribute('data-rep-pick'); render(container); };
    });

    container.querySelector('#rep-export-csv').onclick = function () {
      S.exportCSV('idlc-sip-report-' + activeReport + '-' + S.todayISO() + '.csv', built.headers, built.rows);
      UI.toast('Exported "' + built.title + '" to CSV.', 'success');
    };
  }

  function buildReportPayload(id, leads, state) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var potential = leads.filter(function (l) { return l.stage !== 'Active SIP' && l.stage !== 'Lost' && l.stage !== 'Not Interested'; }).reduce(function (s, l) { return s + l.monthlyIntent; }, 0);
    var appStage = leads.filter(function (l) { return ['Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending'].indexOf(l.stage) !== -1; }).reduce(function (s, l) { return s + l.monthlyIntent; }, 0);
    var activated = leads.filter(function (l) { return l.stage === 'Active SIP'; }).reduce(function (s, l) { return s + (l.activatedMonthlyAmount || 0); }, 0);

    if (id === 'contribution' || id === 'activation') {
      var maxV = Math.max(potential, appStage, activated, 10000);
      var visual =
        '<div class="notice-banner teal mb-4 text-xs">Reporting discipline: Potential monthly investment intention is never merged with confirmed activated monthly SIP contributions. No profits, returns, or AUM figures are fabricated.</div>' +
        '<div class="sip-compare-row"><div class="flex justify-between"><span class="text-sm fw-500">Potential Monthly Investment Intent (Unconfirmed)</span><span class="mono fw-600">' + S.formatBDT(potential) + '</span></div><div class="progress-track" style="height:12px;"><div class="progress-fill navy" style="width:' + Math.round((potential / maxV) * 100) + '%"></div></div></div>' +
        '<div class="sip-compare-row"><div class="flex justify-between"><span class="text-sm fw-500">Application &amp; Onboarding Stage Intent</span><span class="mono fw-600 text-warning">' + S.formatBDT(appStage) + '</span></div><div class="progress-track" style="height:12px;"><div class="progress-fill warning" style="width:' + Math.round((appStage / maxV) * 100) + '%"></div></div></div>' +
        '<div class="sip-compare-row"><div class="flex justify-between"><span class="text-sm fw-500">Confirmed Activated Monthly SIP Contributions</span><span class="mono fw-600 text-accent">' + S.formatBDT(activated) + '</span></div><div class="progress-track" style="height:12px;"><div class="progress-fill" style="width:' + Math.round((activated / maxV) * 100) + '%"></div></div></div>';

      var filteredForTable = id === 'activation' ? leads.filter(function (l) { return l.stage === 'Active SIP'; }) : leads;
      return {
        title: id === 'activation' ? 'SIP Activation Report' : 'Monthly SIP Contribution Report',
        subtitle: id === 'activation' ? 'Confirmed activated retail SIP investors' : 'Comparing potential intent, application-stage intent, and activated monthly SIP',
        visualHtml: visual,
        headers: ['Lead ID', 'Investor Name', 'Stage', 'Source', 'Potential Intent (BDT)', 'Activated Monthly SIP (BDT)'],
        rows: filteredForTable.map(function (l) {
          return [l.id, l.name, l.stage, l.source, S.formatBDT(l.monthlyIntent), l.activatedMonthlyAmount ? S.formatBDT(l.activatedMonthlyAmount) : '৳0'];
        })
      };
    }

    if (id === 'sales_rep') {
      var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
      var rows = reps.map(function (r) {
        var rl = leads.filter(function (l) { return l.assignedTo === r.id; });
        var act = rl.filter(function (l) { return l.stage === 'Active SIP'; });
        var actSum = act.reduce(function (s, l) { return s + (l.activatedMonthlyAmount || 0); }, 0);
        var rate = rl.length ? Math.round((act.length / rl.length) * 100) + '%' : '0%';
        return [r.displayName, rl.length, rl.filter(function (l) { return Boolean(l.lastContacted); }).length, act.length, rate, S.formatBDT(actSum)];
      });
      return {
        title: 'Sales Representative Performance',
        subtitle: 'Assigned leads, contact coverage, and confirmed SIP activations',
        visualHtml: '<div class="text-sm text-secondary">Filtered across <strong>' + leads.length + '</strong> leads. Confirmed monthly SIP across team: <strong class="mono text-accent">' + S.formatBDT(activated) + '</strong>.</div>',
        headers: ['Salesperson', 'Assigned', 'Contacted', 'Active SIP', 'Activation Rate', 'Activated Monthly SIP'],
        rows: rows
      };
    }

    if (id === 'source' || id === 'acquisition') {
      var counts = {};
      leads.forEach(function (l) { counts[l.source] = (counts[l.source] || 0) + 1; });
      var palette = ['#C82027', '#18181B', '#15803D', '#52525B', '#D97706', '#71717A', '#A1A1AA'];
      var segs = Object.keys(counts).map(function (src, i) { return { label: src, value: counts[src], color: palette[i % palette.length] }; });
      var rows = Object.keys(counts).map(function (src) {
        var sl = leads.filter(function (l) { return l.source === src; });
        var act = sl.filter(function (l) { return l.stage === 'Active SIP'; });
        return [src, sl.length, act.length, sl.length ? Math.round((act.length / sl.length) * 100) + '%' : '0%', S.formatBDT(act.reduce(function (s, l) { return s + (l.activatedMonthlyAmount || 0); }, 0))];
      });
      return {
        title: id === 'acquisition' ? 'Lead Acquisition Report' : 'Lead Source Performance',
        subtitle: 'Acquisition channel volume and activation efficiency',
        visualHtml: UI.renderDonutChart(segs, 'Filtered leads', leads.length),
        headers: ['Acquisition Source', 'Leads Captured', 'Active SIP', 'Activation Rate', 'Activated Monthly SIP'],
        rows: rows
      };
    }

    if (id === 'conversion' || id === 'onboarding') {
      var stages = window.SIPCRM.Constants.LEAD_STAGES;
      var total = Math.max(1, leads.length);
      var visual = '<div class="funnel-list">' + stages.slice(0, 10).map(function (st) {
        var cnt = leads.filter(function (l) { return l.stage === st; }).length;
        var pct = Math.round((cnt / total) * 100);
        return '<div class="funnel-row"><span class="text-xs fw-500 text-strong">' + st + '</span><div class="funnel-bar-track"><div class="funnel-bar-fill ' + (st === 'Active SIP' ? 'is-active' : '') + '" style="width:' + Math.max(3, pct) + '%"></div></div><span class="mono text-xs text-right">' + cnt + ' (' + pct + '%)</span></div>';
      }).join('') + '</div>';
      return {
        title: id === 'conversion' ? 'Lead Conversion Report' : 'Investor Onboarding Funnel',
        subtitle: 'Stage distribution and pending monthly intent at each milestone',
        visualHtml: visual,
        headers: ['Stage', 'Lead Count', 'Share of Filtered Leads', 'Monthly Intent / Activated (BDT)'],
        rows: stages.map(function (st) {
          var sl = leads.filter(function (l) { return l.stage === st; });
          var sum = sl.reduce(function (s, l) { return s + (st === 'Active SIP' ? (l.activatedMonthlyAmount || 0) : l.monthlyIntent); }, 0);
          return [st, sl.length, Math.round((sl.length / total) * 100) + '%', S.formatBDT(sum)];
        })
      };
    }

    if (id === 'followup') {
      var today = S.todayISO();
      var leadIds = leads.map(function (l) { return l.id; });
      var scopedTasks = state.tasks.filter(function (t) { return leadIds.indexOf(t.leadId) !== -1; });
      var comp = scopedTasks.filter(function (t) { return t.status === 'Completed'; }).length;
      var over = scopedTasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate < today; }).length;
      return {
        title: 'Follow-up Efficiency',
        subtitle: 'Task completion rate and overdue follow-up audit',
        visualHtml: '<div class="flex items-center gap-6 flex-wrap"><div><div class="text-xs text-muted">Scoped Tasks</div><div class="mono text-xl fw-600">' + scopedTasks.length + '</div></div><div><div class="text-xs text-muted">Completed</div><div class="mono text-xl fw-600 text-accent">' + comp + '</div></div><div><div class="text-xs text-muted">Overdue</div><div class="mono text-xl fw-600 text-danger">' + over + '</div></div></div>',
        headers: ['Task ID', 'Type', 'Title', 'Due Date', 'Status', 'Rule Trigger'],
        rows: scopedTasks.map(function (t) { return [t.id, t.type, t.title, t.dueDate, t.status, t.triggeredByRule || 'Manual']; })
      };
    }

    if (id === 'momentum') {
      var atRisk = leads.filter(function (l) { return S.isLeadAtRisk(l, state); });
      return {
        title: 'Momentum Recovery Report',
        subtitle: 'Investors currently flagged as stalled or at-risk by Momentum Engine SLA rules',
        visualHtml: '<div class="text-sm text-secondary">Found <strong class="mono text-danger">' + atRisk.length + '</strong> at-risk investor(s) representing <strong class="mono">' + S.formatBDT(atRisk.reduce(function (s, l) { return s + l.monthlyIntent; }, 0)) + '/mo</strong> in pending unconfirmed SIP intent.</div>',
        headers: ['Lead ID', 'Investor Name', 'Blocked Milestone', 'Days in Milestone', 'Monthly Intent', 'Triggered Rule'],
        rows: atRisk.map(function (l) {
          var rule = S.getTriggeredRuleForLead(l, state);
          return [l.id, l.name, l.stage, (l.daysInMilestone || 1) + ' days', S.formatBDT(l.monthlyIntent), rule ? rule.code : 'SLA Monitor'];
        })
      };
    }

    // TrustLens Confusion Insights
    var camps = state.campaigns.filter(function (c) { return Boolean(c.confusionSnapshot); });
    return {
      title: 'TrustLens Confusion Insights',
      subtitle: 'Aggregated campaign confusion patterns with customer details hidden (illustrative)',
      visualHtml: '<div class="notice-banner warning text-xs">Aggregated campaign-level statistics only. No personal investor data exposed. Small samples flagged for human marketing review.</div>',
      headers: ['Campaign', 'Analyzed Conversations (n)', 'Top Confusion Topic', 'Observed Share', 'Trend', 'Suggested Action'],
      rows: camps.map(function (c) {
        var s = c.confusionSnapshot;
        return [c.name, s.analyzedConversations, s.topTopic, s.percent + '%', s.delta, s.reviewNote];
      })
    };
  }

  window.SIPCRM.Modules.Reports = {
    render: render
  };
})();
