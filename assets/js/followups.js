/* ==========================================================================
   Module 4 — Follow-ups & Task Productivity Workspace
   Views: Today, Overdue, Upcoming, Completed, All Activities.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var TASK_TYPES = [
    'Phone Call',
    'Email',
    'Meeting',
    'WhatsApp Follow-up',
    'Documentation Follow-up',
    'KYC Assistance',
    'Mandate Follow-up',
    'First Installment Follow-up'
  ];

  var activeView = 'today';

  function render(container, requestedView) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var today = S.todayISO();

    if (requestedView) activeView = requestedView;

    var scopedTasks = state.activeRole === 'sales_rep'
      ? state.tasks.filter(function (t) { return t.assignedTo === state.activeUserId; })
      : state.tasks;

    var overdue = scopedTasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate < today; });
    var dueToday = scopedTasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate === today; });
    var upcoming = scopedTasks.filter(function (t) { return t.status !== 'Completed' && t.dueDate > today; });
    var completed = scopedTasks.filter(function (t) { return t.status === 'Completed'; });

    var currentList = dueToday;
    if (activeView === 'overdue') currentList = overdue;
    else if (activeView === 'upcoming') currentList = upcoming;
    else if (activeView === 'completed') currentList = completed;

    var tabs = [
      { id: 'today', label: 'Today', count: dueToday.length },
      { id: 'overdue', label: 'Overdue', count: overdue.length },
      { id: 'upcoming', label: 'Upcoming', count: upcoming.length },
      { id: 'completed', label: 'Completed', count: completed.length },
      { id: 'all-activities', label: 'All Activities', count: state.activities.length }
    ];

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Follow-ups</h1>' +
      '    <p class="page-subtitle">Daily sales workload, overdue reminders, and consent-checked investor outreach tasks</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-primary" id="fu-new-task-btn">' + UI.icon('plus', 15) + ' Create Follow-up</button>' +
      '  </div>' +
      '</div>' +

      /* Daily Workload Summary */
      '<div class="kpi-grid-8" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px;">' +
      '  <div class="kpi-card is-alert" data-fu-switch="overdue"><div class="kpi-label">Overdue tasks</div><div class="kpi-value num text-danger">' + overdue.length + '</div><div class="kpi-foot"><span>Immediate attention</span></div></div>' +
      '  <div class="kpi-card" data-fu-switch="today"><div class="kpi-label">Due today</div><div class="kpi-value num">' + dueToday.length + '</div><div class="kpi-foot"><span>Scheduled for ' + S.formatDate(today) + '</span></div></div>' +
      '  <div class="kpi-card" data-fu-switch="upcoming"><div class="kpi-label">Upcoming</div><div class="kpi-value num">' + upcoming.length + '</div><div class="kpi-foot"><span>Next 30 days</span></div></div>' +
      '  <div class="kpi-card is-confirmed" data-fu-switch="completed"><div class="kpi-label">Completed</div><div class="kpi-value num text-accent">' + completed.length + '</div><div class="kpi-foot"><span>Logged with notes</span></div></div>' +
      '</div>' +

      '<div class="tabs-bar mb-5">' +
      tabs.map(function (t) {
        return '<button type="button" class="tab-btn ' + (activeView === t.id ? 'active' : '') + '" data-fu-tab="' + t.id + '">' + t.label + '<span class="tab-count">' + t.count + '</span></button>';
      }).join('') +
      '</div>' +

      '<div id="fu-body"></div>';

    var body = container.querySelector('#fu-body');
    if (activeView === 'all-activities') {
      renderAllActivitiesInline(body, state);
    } else {
      renderTaskList(body, currentList, state, container);
    }

    container.querySelector('#fu-new-task-btn').onclick = function () {
      openCreateTaskModal(null, function () { render(container, activeView); });
    };
    container.querySelectorAll('[data-fu-tab]').forEach(function (btn) {
      btn.onclick = function () {
        activeView = btn.getAttribute('data-fu-tab');
        render(container, activeView);
      };
    });
    container.querySelectorAll('[data-fu-switch]').forEach(function (card) {
      card.onclick = function () {
        activeView = card.getAttribute('data-fu-switch');
        render(container, activeView);
      };
    });
  }

  function renderTaskList(mount, tasks, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var today = S.todayISO();

    if (!tasks.length) {
      mount.innerHTML = '<div class="card">' + UI.emptyState(
        'No tasks in this view',
        'You are caught up here. Create a new follow-up or check another tab.',
        '<button type="button" class="btn btn-primary btn-sm" id="fu-empty-add">Create Follow-up</button>'
      ) + '</div>';
      var emptyBtn = mount.querySelector('#fu-empty-add');
      if (emptyBtn) emptyBtn.onclick = function () { openCreateTaskModal(null, function () { render(parentContainer, activeView); }); };
      return;
    }

    var rows = tasks.map(function (t) {
      var lead = state.leads.find(function (l) { return l.id === t.leadId; });
      var rep = S.getRepById(state, t.assignedTo);
      var isOverdue = t.status !== 'Completed' && t.dueDate < today;
      var prioCls = t.priority === 'Critical' ? 'badge-danger' : (t.priority === 'High' ? 'badge-warning' : 'badge-navy');
      var noConsent = lead && (!lead.consentToContact || lead.unsubscribed);

      return '<tr>' +
        '<td>' +
        '  <div class="fw-500 text-strong">' + S.escapeHtml(t.title) + '</div>' +
        '  <div class="text-xs text-secondary mt-1">' + S.escapeHtml(t.description) + '</div>' +
        (t.triggeredByRule ? '<div class="text-xs text-accent mt-1">Rule trigger: ' + S.escapeHtml(t.triggeredByRule) + '</div>' : '') +
        (t.completionNotes ? '<div class="text-xs text-success mt-1">Completion note: ' + S.escapeHtml(t.completionNotes) + '</div>' : '') +
        (noConsent ? '<div class="text-xs text-danger mt-1">Consent notice: Verify contact permission before outreach.</div>' : '') +
        '</td>' +
        '<td>' +
        (lead ? '<button type="button" class="lead-name-link" data-fu-lead="' + lead.id + '">' + S.escapeHtml(lead.name) + '</button><div class="text-xs text-muted">' + S.escapeHtml(lead.stage) + ' · ' + S.formatBDT(lead.monthlyIntent) + '/mo</div>' : '<span class="text-muted">—</span>') +
        '</td>' +
        '<td><span class="badge badge-neutral">' + S.escapeHtml(t.type) + '</span></td>' +
        '<td class="text-xs">' + S.escapeHtml(rep ? rep.code : 'Unassigned') + '</td>' +
        '<td class="mono text-xs ' + (isOverdue ? 'text-danger fw-600' : 'text-secondary') + '">' + S.formatDate(t.dueDate) + (isOverdue ? ' (Overdue)' : '') + '</td>' +
        '<td><span class="badge ' + prioCls + '">' + S.escapeHtml(t.priority) + '</span></td>' +
        '<td class="text-right">' +
        '  <div class="flex items-center justify-end gap-1 flex-wrap">' +
        (t.status !== 'Completed' ?
          '<button type="button" class="btn btn-accent btn-sm" data-fu-complete="' + t.id + '">Complete</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-fu-snooze="' + t.id + '" title="Snooze by 2 days">Snooze</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-fu-reschedule="' + t.id + '">Reschedule</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-fu-reassign="' + t.id + '">Reassign</button>'
          : '<span class="badge badge-success">Done</span>') +
        '  </div>' +
        '</td>' +
        '</tr>';
    }).join('');

    mount.innerHTML =
      '<div class="card"><div class="table-wrapper"><table class="data-table">' +
      '<thead><tr><th>Task &amp; Context</th><th>Investor</th><th>Type</th><th>Assigned To</th><th>Due Date</th><th>Priority</th><th class="text-right">Actions</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div></div>';

    mount.querySelectorAll('[data-fu-lead]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('lead-detail', btn.getAttribute('data-fu-lead')); };
    });

    mount.querySelectorAll('[data-fu-complete]').forEach(function (btn) {
      btn.onclick = function () {
        var tid = btn.getAttribute('data-fu-complete');
        openCompleteModal(tid, function () { render(parentContainer, activeView); });
      };
    });

    mount.querySelectorAll('[data-fu-snooze]').forEach(function (btn) {
      btn.onclick = function () {
        var tid = btn.getAttribute('data-fu-snooze');
        var st = S.getState();
        var task = st.tasks.find(function (x) { return x.id === tid; });
        if (task) {
          var d = new Date(task.dueDate + 'T00:00:00');
          d.setDate(d.getDate() + 2);
          task.dueDate = d.toISOString().slice(0, 10);
          S.saveState(st);
          UI.toast('Task snoozed by 2 days to ' + S.formatDate(task.dueDate) + '.', 'info');
          render(parentContainer, activeView);
        }
      };
    });

    mount.querySelectorAll('[data-fu-reschedule]').forEach(function (btn) {
      btn.onclick = function () {
        openRescheduleModal(btn.getAttribute('data-fu-reschedule'), function () { render(parentContainer, activeView); });
      };
    });

    mount.querySelectorAll('[data-fu-reassign]').forEach(function (btn) {
      btn.onclick = function () {
        openReassignTaskModal(btn.getAttribute('data-fu-reassign'), function () { render(parentContainer, activeView); });
      };
    });
  }

  function renderAllActivitiesInline(mount, state) {
    var S = window.SIPCRM.Store;
    var rows = state.activities.slice(0, 30).map(function (a) {
      var lead = state.leads.find(function (l) { return l.id === a.leadId; });
      return '<tr>' +
        '<td class="mono text-xs text-muted">' + S.formatDateTime(a.timestamp) + '</td>' +
        '<td>' + (lead ? '<button type="button" class="lead-name-link" data-act-lead="' + lead.id + '">' + S.escapeHtml(lead.name) + '</button>' : a.leadId) + '</td>' +
        '<td><span class="badge badge-neutral">' + S.escapeHtml(a.type) + '</span></td>' +
        '<td class="text-sm text-secondary">' + S.escapeHtml(a.summary) + '</td>' +
        '<td><span class="badge badge-navy">' + S.escapeHtml(a.outcome) + '</span></td>' +
        '</tr>';
    }).join('');
    mount.innerHTML = '<div class="card"><div class="table-wrapper"><table class="data-table"><thead><tr><th>Timestamp</th><th>Investor</th><th>Type</th><th>Summary</th><th>Outcome</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    mount.querySelectorAll('[data-act-lead]').forEach(function (b) {
      b.onclick = function () { window.SIPCRM.App.navigate('lead-detail', b.getAttribute('data-act-lead')); };
    });
  }

  function openCompleteModal(taskId, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    UI.openModal({
      title: 'Mark Follow-up Complete',
      size: 'sm',
      bodyHtml:
        '<div class="form-group"><label class="form-label" for="tc-notes">Completion Notes</label><textarea id="tc-notes" class="form-textarea" placeholder="Summarize outcome or next step agreed with the investor..."></textarea></div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="tc-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-accent" id="tc-ok">Mark Completed</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#tc-cancel').onclick = close;
        dialog.querySelector('#tc-ok').onclick = function () {
          var st = S.getState();
          var task = st.tasks.find(function (x) { return x.id === taskId; });
          if (task) {
            var notes = dialog.querySelector('#tc-notes').value.trim() || 'Completed by sales representative.';
            task.status = 'Completed';
            task.completionNotes = notes;
            S.saveState(st);
            S.addActivity(task.leadId, task.type, 'Completed task "' + task.title + '": ' + notes, 'Completed');
            UI.toast('Follow-up marked completed and logged.', 'success');
          }
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  function openRescheduleModal(taskId, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var st = S.getState();
    var task = st.tasks.find(function (x) { return x.id === taskId; });
    if (!task) return;
    UI.openModal({
      title: 'Reschedule Task',
      size: 'sm',
      bodyHtml: '<div class="form-group"><label class="form-label" for="tr-date">New Due Date</label><input type="date" id="tr-date" class="form-input" value="' + task.dueDate + '"></div>',
      footerHtml: '<button type="button" class="btn btn-secondary" id="tr-cancel">Cancel</button><button type="button" class="btn btn-primary" id="tr-save">Save Date</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#tr-cancel').onclick = close;
        dialog.querySelector('#tr-save').onclick = function () {
          var val = dialog.querySelector('#tr-date').value;
          if (val) {
            task.dueDate = val;
            S.saveState(st);
            UI.toast('Task rescheduled to ' + S.formatDate(val) + '.', 'success');
          }
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  function openReassignTaskModal(taskId, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var st = S.getState();
    var task = st.tasks.find(function (x) { return x.id === taskId; });
    if (!task) return;
    var reps = st.users.filter(function (u) { return u.role === 'sales_rep'; });
    UI.openModal({
      title: 'Reassign Task',
      size: 'sm',
      bodyHtml: '<div class="form-group"><label class="form-label" for="ta-rep">Assign To</label><select id="ta-rep" class="form-select">' +
        reps.map(function (r) { return '<option value="' + r.id + '" ' + (r.id === task.assignedTo ? 'selected' : '') + '>' + S.escapeHtml(r.displayName) + '</option>'; }).join('') +
        '</select></div>',
      footerHtml: '<button type="button" class="btn btn-secondary" id="ta-cancel">Cancel</button><button type="button" class="btn btn-primary" id="ta-save">Reassign</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#ta-cancel').onclick = close;
        dialog.querySelector('#ta-save').onclick = function () {
          task.assignedTo = dialog.querySelector('#ta-rep').value;
          S.saveState(st);
          UI.toast('Task reassigned.', 'success');
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  function openCreateTaskModal(preselectedLeadId, onDone, prefill) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var pf = prefill || {};
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });

    UI.openModal({
      title: 'Create Follow-up Task',
      subtitle: 'Links directly to investor record and updates daily workload',
      size: 'md',
      bodyHtml:
        '<div class="form-grid">' +
        '  <div class="form-group full"><label class="form-label" for="ct-lead">Investor Lead <span class="form-required">*</span></label><select id="ct-lead" class="form-select">' +
        state.leads.map(function (l) {
          return '<option value="' + l.id + '" ' + (l.id === preselectedLeadId ? 'selected' : '') + '>' + S.escapeHtml(l.name) + ' (' + l.id + ' · ' + S.escapeHtml(l.stage) + ')</option>';
        }).join('') +
        '  </select></div>' +
        '  <div class="form-group"><label class="form-label" for="ct-type">Task Type</label><select id="ct-type" class="form-select">' +
        TASK_TYPES.map(function (tt) { return '<option ' + (pf.type === tt ? 'selected' : '') + '>' + tt + '</option>'; }).join('') +
        '  </select></div>' +
        '  <div class="form-group"><label class="form-label" for="ct-rep">Assigned Rep</label><select id="ct-rep" class="form-select">' +
        reps.map(function (r) { return '<option value="' + r.id + '">' + S.escapeHtml(r.displayName) + '</option>'; }).join('') +
        '  </select></div>' +
        '  <div class="form-group"><label class="form-label" for="ct-date">Due Date</label><input type="date" id="ct-date" class="form-input" value="' + (pf.dueDate || S.todayISO()) + '"></div>' +
        '  <div class="form-group"><label class="form-label" for="ct-prio">Priority</label><select id="ct-prio" class="form-select"><option>Critical</option><option selected>High</option><option>Medium</option><option>Low</option></select></div>' +
        '  <div class="form-group full"><label class="form-label" for="ct-title">Task Title <span class="form-required">*</span></label><input id="ct-title" class="form-input" placeholder="e.g., Assist investor with NID document upload" value="' + S.escapeHtml(pf.title || '') + '"></div>' +
        '  <div class="form-group full"><label class="form-label" for="ct-desc">Description</label><textarea id="ct-desc" class="form-textarea" placeholder="Specific operational steps or questions to cover...">' + S.escapeHtml(pf.description || '') + '</textarea></div>' +
        '</div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="ct-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="ct-save">Save Follow-up</button>',
      onMount: function (dialog, close) {
        var leadSel = dialog.querySelector('#ct-lead');
        var repSel = dialog.querySelector('#ct-rep');
        function syncRep() {
          var l = state.leads.find(function (x) { return x.id === leadSel.value; });
          if (l && l.assignedTo) repSel.value = l.assignedTo;
        }
        leadSel.onchange = syncRep;
        syncRep();

        dialog.querySelector('#ct-cancel').onclick = close;
        dialog.querySelector('#ct-save').onclick = function () {
          var title = dialog.querySelector('#ct-title').value.trim();
          if (!title) {
            UI.toast('Please enter a task title.', 'warning');
            return;
          }
          S.createTask({
            leadId: leadSel.value,
            assignedTo: repSel.value,
            type: dialog.querySelector('#ct-type').value,
            title: title,
            description: dialog.querySelector('#ct-desc').value.trim(),
            dueDate: dialog.querySelector('#ct-date').value || S.todayISO(),
            priority: dialog.querySelector('#ct-prio').value,
            triggeredByRule: pf.triggeredByRule || ''
          });
          UI.toast('Follow-up task created.', 'success');
          close();
          if (onDone) onDone();
          else window.SIPCRM.App.rerenderCurrent();
        };
      }
    });
  }

  window.SIPCRM.Modules.Followups = {
    render: render,
    openCreateTaskModal: openCreateTaskModal
  };
})();
