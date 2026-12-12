/* ==========================================================================
   Module 14 — Sales Team Performance & Individual Salesperson Detail View
   Computed live from the shared lead & task dataset.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  function computeRepStats(rep, state) {
    var today = window.SIPCRM.Store.todayISO();
    var assigned = state.leads.filter(function (l) { return l.assignedTo === rep.id; });
    var pending = assigned.filter(function (l) { return l.stage !== 'Active SIP' && l.stage !== 'Lost' && l.stage !== 'Not Interested'; });
    var contacted = assigned.filter(function (l) { return Boolean(l.lastContacted); });
    var qualified = assigned.filter(function (l) {
      return ['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending', 'Active SIP'].indexOf(l.stage) !== -1;
    });
    var active = assigned.filter(function (l) { return l.stage === 'Active SIP'; });
    var overdue = state.tasks.filter(function (t) { return t.assignedTo === rep.id && t.status !== 'Completed' && t.dueDate < today; });
    var activatedMonthly = active.reduce(function (s, l) { return s + Number(l.activatedMonthlyAmount || 0); }, 0);
    var contactRate = assigned.length ? Math.round((contacted.length / assigned.length) * 100) : 0;

    return {
      assigned: assigned,
      pending: pending,
      contactRate: contactRate,
      qualifiedCount: qualified.length,
      overdueTasks: overdue,
      activeCount: active.length,
      activatedMonthly: activatedMonthly
    };
  }

  function render(container, selectedRepId) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });

    if (selectedRepId) {
      var rep = reps.find(function (r) { return r.id === selectedRepId; });
      if (rep) {
        renderRepDetail(container, rep, state);
        return;
      }
    }

    var repRows = reps.map(function (r) { return { rep: r, st: computeRepStats(r, state) }; });
    var maxAct = Math.max.apply(null, repRows.map(function (x) { return x.st.activatedMonthly; }).concat([10000]));

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Sales Team</h1>' +
      '    <p class="page-subtitle">Workload balancing, contact rate, overdue follow-ups, and confirmed monthly SIP activations across representatives</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-primary" id="st-assign-modal-btn">' + UI.icon('users', 15) + ' Reassign Lead</button>' +
      '  </div>' +
      '</div>' +

      '<div class="team-grid">' +
      repRows.map(function (item) {
        var r = item.rep;
        var st = item.st;
        var initials = r.name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2);
        return '<div class="rep-card">' +
          '<div class="flex items-center justify-between gap-3">' +
          '  <div class="flex items-center gap-3">' +
          UI.userAvatarCircle(r.name, r.id, 44) +
          '    <div><div class="text-sm fw-600 text-strong">' + S.escapeHtml(r.code) + '</div><div class="text-xs text-secondary">' + S.escapeHtml(r.name) + ' · ' + S.escapeHtml(r.territory) + '</div></div>' +
          '  </div>' +
          (st.overdueTasks.length ? '<span class="badge badge-danger">' + st.overdueTasks.length + ' overdue</span>' : '<span class="badge badge-success">On SLA</span>') +
          '</div>' +

          '<div class="rep-stats-grid">' +
          '  <div><div class="text-xs text-muted">Assigned</div><div class="mono fw-600 text-strong">' + st.assigned.length + '</div></div>' +
          '  <div><div class="text-xs text-muted">Pending</div><div class="mono fw-600 text-strong">' + st.pending.length + '</div></div>' +
          '  <div><div class="text-xs text-muted">Contact %</div><div class="mono fw-600 text-strong">' + st.contactRate + '%</div></div>' +
          '  <div><div class="text-xs text-muted">Qualified</div><div class="mono fw-600 text-strong">' + st.qualifiedCount + '</div></div>' +
          '  <div><div class="text-xs text-muted">Active SIP</div><div class="mono fw-600 text-accent">' + st.activeCount + '</div></div>' +
          '  <div><div class="text-xs text-muted">Activated</div><div class="mono fw-600 text-accent">' + S.formatBDT(st.activatedMonthly) + '</div></div>' +
          '</div>' +

          '<div>' +
          '  <div class="flex justify-between text-xs text-muted mb-1"><span>Activated SIP vs. illustrative monthly target (' + S.formatBDT(r.monthlyTargetSip) + ')</span><span class="mono">' + Math.min(100, Math.round((st.activatedMonthly / r.monthlyTargetSip) * 100)) + '%</span></div>' +
          '  <div class="progress-track"><div class="progress-fill" style="width:' + Math.min(100, Math.round((st.activatedMonthly / r.monthlyTargetSip) * 100)) + '%"></div></div>' +
          '</div>' +

          '<div class="flex items-center justify-between pt-2" style="border-top:1px solid var(--color-border);">' +
          '  <span class="text-xs text-muted">' + S.escapeHtml(r.email) + '</span>' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-open-rep="' + r.id + '">View Profile</button>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>' +

      /* Comparison Chart Card */
      '<div class="card">' +
      '  <div class="card-header"><div><h2 class="card-title">Activated monthly SIP comparison by representative</h2><p class="card-subtitle">Confirmed monthly SIP contributions from active investors (BDT)</p></div></div>' +
      '  <div class="card-body">' +
      repRows.map(function (item) {
        var pct = Math.round((item.st.activatedMonthly / maxAct) * 100);
        return '<div class="sip-compare-row">' +
          '<div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">' + S.escapeHtml(item.rep.displayName) + '</span><span class="mono fw-600 text-accent">' + S.formatBDT(item.st.activatedMonthly) + '/mo (' + item.st.activeCount + ' active)</span></div>' +
          '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + Math.max(4, pct) + '%"></div></div>' +
          '</div>';
      }).join('') +
      '  </div>' +
      '</div>';

    container.querySelectorAll('[data-open-rep]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('sales-team', btn.getAttribute('data-open-rep')); };
    });

    container.querySelector('#st-assign-modal-btn').onclick = function () {
      openQuickReassignModal(state, function () { render(container); });
    };
  }

  function renderRepDetail(container, rep, state) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var st = computeRepStats(rep, state);
    var repActs = state.activities.filter(function (a) { return a.userId === rep.id; }).slice(0, 12);

    var prevEntry = window.SIPCRM.App.getPreviousEntry();
    var backLabel = prevEntry ? 'Back to ' + window.SIPCRM.Nav.getRouteLabel(prevEntry.route, prevEntry.param) : 'Back to Sales Team';

    container.innerHTML =
      '<div class="mb-3"><button type="button" class="btn btn-secondary btn-sm" id="rep-back">' + UI.icon('chevronLeft', 14) + ' ' + S.escapeHtml(backLabel) + '</button></div>' +
      '<div class="page-header">' +
      '  <div class="flex items-center gap-3">' +
      UI.userAvatarCircle(rep.name, rep.id, 46) +
      '    <div class="page-header-copy">' +
      '      <h1 class="page-title">' + S.escapeHtml(rep.displayName) + '</h1>' +
      '      <p class="page-subtitle">' + S.escapeHtml(rep.territory + ' · ' + rep.email + ' · ' + rep.phone) + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="page-actions"><button type="button" class="btn btn-primary" id="rep-reassign-btn">Reassign Lead</button></div>' +
      '</div>' +

      '<div class="kpi-grid-8" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px;">' +
      '  <div class="kpi-card" style="cursor:default;"><div class="kpi-label">Assigned Leads</div><div class="kpi-value num">' + st.assigned.length + '</div><div class="text-xs text-muted">' + st.pending.length + ' open</div></div>' +
      '  <div class="kpi-card" style="cursor:default;"><div class="kpi-label">Contact Rate</div><div class="kpi-value num">' + st.contactRate + '%</div><div class="text-xs text-muted">' + st.qualifiedCount + ' qualified</div></div>' +
      '  <div class="kpi-card is-alert" style="cursor:default;"><div class="kpi-label">Overdue Tasks</div><div class="kpi-value num text-danger">' + st.overdueTasks.length + '</div><div class="text-xs text-muted">Requires follow-up</div></div>' +
      '  <div class="kpi-card is-confirmed" style="cursor:default;"><div class="kpi-label">Activated Monthly SIP</div><div class="kpi-value num text-accent">' + S.formatBDT(st.activatedMonthly) + '</div><div class="text-xs text-muted">' + st.activeCount + ' active SIP</div></div>' +
      '</div>' +

      '<div class="detail-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header"><h2 class="card-title">Assigned investor portfolio (' + st.assigned.length + ')</h2></div>' +
      '    <div class="table-wrapper"><table class="data-table"><thead><tr><th>Investor</th><th>Stage</th><th data-numeric="true">Monthly Intent</th><th>Priority</th></tr></thead><tbody>' +
      st.assigned.map(function (l) {
        return '<tr>' +
          '<td><button type="button" class="lead-name-link" data-rep-lead="' + l.id + '">' + S.escapeHtml(l.name) + '</button><div class="mono text-xs text-muted">' + l.id + '</div></td>' +
          '<td>' + UI.stageBadge(l.stage) + '</td>' +
          '<td class="mono">' + S.formatBDT(l.monthlyIntent) + '</td>' +
          '<td>' + UI.priorityBadge(l, state, true) + '</td>' +
          '</tr>';
      }).join('') +
      '    </tbody></table></div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header"><h2 class="card-title">Recent activity history</h2></div>' +
      '    <div class="card-body">' +
      (repActs.length ? repActs.map(function (a) {
        return '<div class="action-row" style="cursor:default;"><div><div class="text-sm fw-500 text-strong">' + S.escapeHtml(a.type) + '</div><div class="text-xs text-secondary mt-1">' + S.escapeHtml(a.summary) + '</div></div><span class="mono text-xs text-muted">' + S.formatDate(a.timestamp) + '</span></div>';
      }).join('') : '<p class="text-sm text-muted">No logged activities yet.</p>') +
      '    </div>' +
      '  </div>' +
      '</div>';

    container.querySelector('#rep-back').onclick = function () { window.SIPCRM.App.goBack(); };
    container.querySelector('#rep-reassign-btn').onclick = function () { openQuickReassignModal(state, function () { render(container, rep.id); }); };
    container.querySelectorAll('[data-rep-lead]').forEach(function (b) {
      b.onclick = function () { window.SIPCRM.App.navigate('lead-detail', b.getAttribute('data-rep-lead')); };
    });
  }

  function openQuickReassignModal(state, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
    UI.openModal({
      title: 'Assign / Reassign Investor Lead',
      size: 'sm',
      bodyHtml:
        '<div class="form-group mb-3"><label class="form-label" for="qr-lead">Select Lead</label><select id="qr-lead" class="form-select">' +
        state.leads.map(function (l) { return '<option value="' + l.id + '">' + S.escapeHtml(l.name) + ' (' + l.id + ' · ' + S.escapeHtml(l.stage) + ')</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label" for="qr-rep">Assign To Representative</label><select id="qr-rep" class="form-select">' +
        reps.map(function (r) { return '<option value="' + r.id + '">' + S.escapeHtml(r.displayName) + '</option>'; }).join('') +
        '</select></div>',
      footerHtml: '<button type="button" class="btn btn-secondary" id="qr-c">Cancel</button><button type="button" class="btn btn-primary" id="qr-s">Assign Lead</button>',
      onMount: function (d, c) {
        d.querySelector('#qr-c').onclick = c;
        d.querySelector('#qr-s').onclick = function () {
          S.reassignLead(d.querySelector('#qr-lead').value, d.querySelector('#qr-rep').value, 'Sales Manager Reassignment');
          UI.toast('Lead reassigned and audit trail updated.', 'success');
          c();
          if (onDone) onDone();
        };
      }
    });
  }

  window.SIPCRM.Modules.SalesTeam = {
    render: render
  };
})();
