/* ==========================================================================
   Module 4B — Workspace Activity Log
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var typeFilter = '';
  var searchFilter = '';
  var actDebounce = null;

  function render(container, restoreFocus, caretPos) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var types = [];
    state.activities.forEach(function (a) {
      if (types.indexOf(a.type) === -1) types.push(a.type);
    });

    var filtered = state.activities.filter(function (a) {
      if (typeFilter && a.type !== typeFilter) return false;
      if (searchFilter) {
        var q = searchFilter.toLowerCase();
        var lead = state.leads.find(function (l) { return l.id === a.leadId; });
        var hay = (a.summary + ' ' + a.type + ' ' + a.outcome + ' ' + (lead ? lead.name : '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Activities</h1>' +
      '    <p class="page-subtitle">Complete chronological audit of calls, emails, WhatsApp outreach, stage changes, and recovery actions</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-primary" id="act-log-btn">' + UI.icon('plus', 15) + ' Log Activity</button>' +
      '  </div>' +
      '</div>' +

      '<div class="filters-panel">' +
      '  <div class="flex items-center gap-3 flex-wrap">' +
      '    <div class="form-group flex-1" style="min-width:220px;"><input id="act-search" class="form-input" placeholder="Search activity summary or investor name" value="' + S.escapeHtml(searchFilter) + '"></div>' +
      '    <div class="form-group" style="min-width:200px;"><select id="act-type" class="form-select"><option value="">All activity types</option>' +
      types.map(function (t) { return '<option value="' + S.escapeHtml(t) + '" ' + (typeFilter === t ? 'selected' : '') + '>' + S.escapeHtml(t) + '</option>'; }).join('') +
      '    </select></div>' +
      '    <button type="button" class="btn btn-ghost btn-sm" id="act-clear">Reset</button>' +
      '  </div>' +
      '</div>' +

      '<div class="card">' +
      '  <div class="table-wrapper">' +
      '    <table class="data-table">' +
      '      <thead><tr><th>Timestamp</th><th>Investor</th><th>Activity Type</th><th>Summary</th><th>Outcome</th></tr></thead>' +
      '      <tbody>' +
      (filtered.length ? filtered.map(function (a) {
        var lead = state.leads.find(function (l) { return l.id === a.leadId; });
        return '<tr>' +
          '<td class="mono text-xs text-muted" style="white-space:nowrap;">' + S.formatDateTime(a.timestamp) + '</td>' +
          '<td>' + (lead ? '<button type="button" class="lead-name-link" data-open-act-lead="' + lead.id + '">' + S.escapeHtml(lead.name) + '</button><div class="mono text-xs text-muted">' + lead.id + '</div>' : S.escapeHtml(a.leadId)) + '</td>' +
          '<td><span class="badge badge-neutral">' + S.escapeHtml(a.type) + '</span></td>' +
          '<td class="text-sm text-secondary">' + S.escapeHtml(a.summary) + '</td>' +
          '<td><span class="badge badge-navy">' + S.escapeHtml(a.outcome) + '</span></td>' +
          '</tr>';
      }).join('') : '<tr><td colspan="5">' + UI.emptyState('No activities found', 'Try adjusting your search or type filter.') + '</td></tr>') +
      '      </tbody>' +
      '    </table>' +
      '  </div>' +
      '</div>';

    container.querySelector('#act-type').onchange = function (e) { typeFilter = e.target.value; render(container); };
    var actSearchEl = container.querySelector('#act-search');
    if (actSearchEl) {
      if (restoreFocus) {
        actSearchEl.focus();
        var pos = typeof caretPos === 'number' ? caretPos : actSearchEl.value.length;
        try { actSearchEl.setSelectionRange(pos, pos); } catch (e) {}
      }
      actSearchEl.addEventListener('input', function () {
        var cPos = actSearchEl.selectionStart;
        searchFilter = actSearchEl.value;
        clearTimeout(actDebounce);
        actDebounce = setTimeout(function () {
          render(container, true, cPos);
        }, 180);
      });
    }
    container.querySelector('#act-clear').onclick = function () { typeFilter = ''; searchFilter = ''; render(container); };
    container.querySelectorAll('[data-open-act-lead]').forEach(function (b) {
      b.onclick = function () { window.SIPCRM.App.navigate('lead-detail', b.getAttribute('data-open-act-lead')); };
    });

    container.querySelector('#act-log-btn').onclick = function () {
      UI.openModal({
        title: 'Log Investor Activity',
        size: 'sm',
        bodyHtml:
          '<div class="form-group mb-3"><label class="form-label" for="la-lead">Investor</label><select id="la-lead" class="form-select">' +
          state.leads.map(function (l) { return '<option value="' + l.id + '">' + S.escapeHtml(l.name) + ' (' + l.id + ')</option>'; }).join('') +
          '</select></div>' +
          '<div class="form-group mb-3"><label class="form-label" for="la-type">Activity Type</label><select id="la-type" class="form-select"><option>Phone Call</option><option>Email</option><option>WhatsApp Follow-up</option><option>Meeting</option><option>KYC Assistance</option></select></div>' +
          '<div class="form-group mb-3"><label class="form-label" for="la-outcome">Outcome</label><input id="la-outcome" class="form-input" value="Completed"></div>' +
          '<div class="form-group"><label class="form-label" for="la-sum">Summary</label><textarea id="la-sum" class="form-textarea" placeholder="Key points discussed..."></textarea></div>',
        footerHtml: '<button type="button" class="btn btn-secondary" id="la-cancel">Cancel</button><button type="button" class="btn btn-primary" id="la-save">Save Activity</button>',
        onMount: function (dialog, close) {
          dialog.querySelector('#la-cancel').onclick = close;
          dialog.querySelector('#la-save').onclick = function () {
            var sum = dialog.querySelector('#la-sum').value.trim();
            if (!sum) { UI.toast('Please enter a brief summary.', 'warning'); return; }
            S.addActivity(dialog.querySelector('#la-lead').value, dialog.querySelector('#la-type').value, sum, dialog.querySelector('#la-outcome').value.trim() || 'Logged');
            UI.toast('Activity logged.', 'success');
            close();
            render(container);
          };
        }
      });
    };
  }

  window.SIPCRM.Modules.Activities = {
    render: render
  };
})();
