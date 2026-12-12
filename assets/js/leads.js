/* ==========================================================================
   Module 2 — Lead Management Table & Shared Table/Pipeline View Switch
   - Fixed, left-anchored [ Table View ] [ Pipeline View ] toggle (0px shift).
   - Compact filter row + expandable "More Filters" keeps content above fold.
   - Live debounced search preserving focus & caret position.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var filterState = {
    search: '',
    stage: '',
    priority: '',
    source: '',
    rep: '',
    dateRange: '',
    followupStatus: '',
    intentRange: '',
    atRisk: '',
    campaign: ''
  };

  var showMoreFilters = false;
  var sortState = { key: 'createdAt', dir: 'desc' };
  var currentPage = 1;
  var pageSize = 10;
  var selectedIds = {};
  var searchDebounceTimer = null;
  var visibleColumns = {
    id: true,
    phone: true,
    email: false,
    source: true,
    monthlyIntent: true,
    horizon: true,
    stage: true,
    priority: true,
    assignedTo: true,
    lastContacted: true,
    nextFollowup: true,
    trustLensAlert: true
  };

  function countExtraActiveFilters() {
    var keys = ['dateRange', 'followupStatus', 'intentRange', 'atRisk', 'campaign'];
    return keys.filter(function (k) { return Boolean(filterState[k]); }).length;
  }

  function countAllActiveFilters() {
    return Object.keys(filterState).filter(function (k) { return Boolean(filterState[k]); }).length;
  }

  function getFilteredLeads(state, scope) {
    var S = window.SIPCRM.Store;
    var today = S.todayISO();
    var list = state.leads.slice();

    if (scope === 'mine' || state.activeRole === 'sales_rep') {
      list = list.filter(function (l) { return l.assignedTo === state.activeUserId; });
    }

    if (filterState.search) {
      var q = filterState.search.toLowerCase();
      list = list.filter(function (l) {
        return l.name.toLowerCase().indexOf(q) !== -1 ||
          (l.company && l.company.toLowerCase().indexOf(q) !== -1) ||
          l.id.toLowerCase().indexOf(q) !== -1 ||
          l.phone.toLowerCase().indexOf(q) !== -1 ||
          (l.email && l.email.toLowerCase().indexOf(q) !== -1) ||
          l.city.toLowerCase().indexOf(q) !== -1;
      });
    }

    if (filterState.stage) list = list.filter(function (l) { return l.stage === filterState.stage; });
    if (filterState.priority) list = list.filter(function (l) { return S.evaluatePriority(l, state).level === filterState.priority; });
    if (filterState.source) list = list.filter(function (l) { return l.source === filterState.source; });
    if (filterState.rep) list = list.filter(function (l) { return l.assignedTo === filterState.rep; });
    if (filterState.campaign) list = list.filter(function (l) { return l.campaignId === filterState.campaign; });

    if (filterState.atRisk === 'yes') list = list.filter(function (l) { return S.isLeadAtRisk(l, state); });
    else if (filterState.atRisk === 'no') list = list.filter(function (l) { return !S.isLeadAtRisk(l, state); });

    if (filterState.followupStatus === 'overdue') {
      list = list.filter(function (l) { return l.nextFollowup && l.nextFollowup < today && l.stage !== 'Active SIP'; });
    } else if (filterState.followupStatus === 'today') {
      list = list.filter(function (l) { return l.nextFollowup === today; });
    } else if (filterState.followupStatus === 'upcoming') {
      list = list.filter(function (l) { return l.nextFollowup && l.nextFollowup > today; });
    }

    if (filterState.intentRange === 'under5k') list = list.filter(function (l) { return l.monthlyIntent <= 5000; });
    else if (filterState.intentRange === '5k_15k') list = list.filter(function (l) { return l.monthlyIntent > 5000 && l.monthlyIntent <= 15000; });
    else if (filterState.intentRange === 'above15k') list = list.filter(function (l) { return l.monthlyIntent > 15000; });

    if (filterState.dateRange) {
      var days = Number(filterState.dateRange);
      var cutoff = Date.now() - days * 86400000;
      list = list.filter(function (l) { return new Date(l.createdAt).getTime() >= cutoff; });
    }

    list.sort(function (a, b) {
      var dir = sortState.dir === 'asc' ? 1 : -1;
      var k = sortState.key;
      if (k === 'monthlyIntent') return (a.monthlyIntent - b.monthlyIntent) * dir;
      if (k === 'priority') return (S.evaluatePriority(a, state).score - S.evaluatePriority(b, state).score) * dir;
      if (k === 'name' || k === 'id' || k === 'stage' || k === 'source') {
        return String(a[k] || '').localeCompare(String(b[k] || '')) * dir;
      }
      var da = a[k] ? new Date(a[k]).getTime() : 0;
      var db = b[k] ? new Date(b[k]).getTime() : 0;
      return (da - db) * dir;
    });

    return list;
  }

  function render(container, opts) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var options = opts || {};
    var scope = options.scope || 'all';
    var restoreSearchFocus = Boolean(options.restoreSearchFocus);
    var savedCaret = options.caretPos;

    var P = window.SIPCRM.Permissions;
    var isMarketingLimited = state.activeRole === 'marketing_manager';
    var canPipeline = P.canAccessRoute(state.activeRole, 'pipeline');
    var canEdit = P.canEditLeads(state.activeRole);
    var canReassign = P.canReassignLeads(state.activeRole);

    var viewMode = !canPipeline ? 'table' : (options.preferredView || state.leadsViewMode || 'table');
    if (options.preferredView && canPipeline) {
      state.leadsViewMode = options.preferredView;
      S.saveState(state, true);
    }

    var filtered = getFilteredLeads(state, scope);
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });
    var selectedCount = canEdit ? Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; }).length : 0;
    var extraActive = countExtraActiveFilters();
    var allActive = countAllActiveFilters();

    // Fixed consistent title/subtitle height across both Table and Pipeline views (zero vertical/horizontal jump!)
    var headingTitle = scope === 'mine' ? 'My Leads' : (viewMode === 'pipeline' ? (state.activeRole === 'sales_rep' ? 'My Pipeline' : 'Sales Pipeline') : 'All Leads');
    var headingSub = isMarketingLimited
      ? 'Read-only marketing view — filter leads by acquisition channel, company, and campaign'
      : 'View, filter, and update retail SIP investor leads in Table or Pipeline view';

    var html =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">' + headingTitle + '</h1>' +
      '    <p class="page-subtitle">' + headingSub + '</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      '    <button type="button" class="btn btn-secondary" id="leads-export-csv">' + UI.icon('download', 15) + ' Export CSV</button>' +
      (canEdit ? '    <button type="button" class="btn btn-primary" id="leads-add-btn">' + UI.icon('plus', 15) + ' Add Lead</button>' : '<span class="badge badge-neutral">Limited View</span>') +
      '  </div>' +
      '</div>' +

      /* Locked, Left-Anchored View Switcher Bar — 0.0px movement when toggling Table <-> Pipeline */
      '<div class="view-mode-bar">' +
      '  <div class="flex items-center gap-3 flex-wrap">' +
      (canPipeline ?
      '    <div class="segmented-control" role="group" aria-label="Lead view mode">' +
      '      <button type="button" class="segmented-btn ' + (viewMode === 'table' ? 'active' : '') + '" id="switch-table-view">' + UI.icon('table', 15) + ' Table View</button>' +
      '      <button type="button" class="segmented-btn ' + (viewMode === 'pipeline' ? 'active' : '') + '" id="switch-pipeline-view">' + UI.icon('kanban', 15) + ' Pipeline View</button>' +
      '    </div>' : '') +
      '    <span class="text-xs text-muted">Showing <strong class="num text-strong">' + filtered.length + '</strong> investor lead(s)</span>' +
      '  </div>' +
      '  <div class="flex items-center gap-2">' +
      (viewMode === 'table' ? '<div class="popover-anchor"><button type="button" class="btn btn-secondary btn-sm" id="col-picker-btn">' + UI.icon('columns', 14) + ' Columns</button><div id="col-picker-menu" class="column-picker-menu" hidden></div></div>' : '') +
      '    <button type="button" class="btn btn-secondary btn-sm" id="toggle-more-filters">' + UI.icon('filter', 14) + ' More Filters' + (extraActive > 0 ? ' (' + extraActive + ')' : '') + '</button>' +
      (allActive > 0 ? '<button type="button" class="btn btn-ghost btn-sm" id="flt-clear-btn">Clear (' + allActive + ')</button>' : '') +
      '  </div>' +
      '</div>' +

      /* Compact Shared Filters Bar (preserved seamlessly between Table and Pipeline views) */
      '<div class="filters-panel">' +
      '  <div class="filters-grid">' +
      '    <div class="form-group"><label class="form-label" for="flt-search">Search</label><input class="form-input" id="flt-search" placeholder="Name, company, ID, phone" value="' + S.escapeHtml(filterState.search) + '"></div>' +
      '    <div class="form-group"><label class="form-label" for="flt-stage">Lead Stage</label><select class="form-select" id="flt-stage"><option value="">All stages</option>' +
      window.SIPCRM.Constants.LEAD_STAGES.map(function (st) {
        return '<option value="' + S.escapeHtml(st) + '" ' + (filterState.stage === st ? 'selected' : '') + '>' + S.escapeHtml(st) + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="flt-priority">Priority</label><select class="form-select" id="flt-priority"><option value="">All priorities</option>' +
      ['Critical', 'High', 'Medium', 'Low'].map(function (pr) {
        return '<option value="' + pr + '" ' + (filterState.priority === pr ? 'selected' : '') + '>' + pr + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="flt-source">Lead Source</label><select class="form-select" id="flt-source"><option value="">All sources</option>' +
      window.SIPCRM.Constants.LEAD_SOURCES.map(function (src) {
        return '<option value="' + S.escapeHtml(src) + '" ' + (filterState.source === src ? 'selected' : '') + '>' + S.escapeHtml(src) + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="flt-rep">Assigned Rep</label><select class="form-select" id="flt-rep"><option value="">All reps</option>' +
      reps.map(function (r) {
        return '<option value="' + r.id + '" ' + (filterState.rep === r.id ? 'selected' : '') + '>' + S.escapeHtml(r.code) + '</option>';
      }).join('') +
      '    </select></div>' +
      '  </div>' +

      (showMoreFilters || extraActive > 0 ?
        '  <div class="filters-grid mt-3 pt-3" style="border-top:1px solid var(--color-border);">' +
        '    <div class="form-group"><label class="form-label" for="flt-date">Date Created</label><select class="form-select" id="flt-date"><option value="">Any time</option><option value="7" ' + (filterState.dateRange === '7' ? 'selected' : '') + '>Last 7 days</option><option value="14" ' + (filterState.dateRange === '14' ? 'selected' : '') + '>Last 14 days</option><option value="30" ' + (filterState.dateRange === '30' ? 'selected' : '') + '>Last 30 days</option></select></div>' +
        '    <div class="form-group"><label class="form-label" for="flt-fu">Follow-up Status</label><select class="form-select" id="flt-fu"><option value="">All</option><option value="overdue" ' + (filterState.followupStatus === 'overdue' ? 'selected' : '') + '>Overdue</option><option value="today" ' + (filterState.followupStatus === 'today' ? 'selected' : '') + '>Due Today</option><option value="upcoming" ' + (filterState.followupStatus === 'upcoming' ? 'selected' : '') + '>Upcoming</option></select></div>' +
        '    <div class="form-group"><label class="form-label" for="flt-intent">Monthly Intent</label><select class="form-select" id="flt-intent"><option value="">Any amount</option><option value="under5k" ' + (filterState.intentRange === 'under5k' ? 'selected' : '') + '>Up to ৳5,000</option><option value="5k_15k" ' + (filterState.intentRange === '5k_15k' ? 'selected' : '') + '>৳5,001 – ৳15,000</option><option value="above15k" ' + (filterState.intentRange === 'above15k' ? 'selected' : '') + '>Above ৳15,000</option></select></div>' +
        '    <div class="form-group"><label class="form-label" for="flt-risk">At-Risk Status</label><select class="form-select" id="flt-risk"><option value="">All</option><option value="yes" ' + (filterState.atRisk === 'yes' ? 'selected' : '') + '>At-Risk Only</option><option value="no" ' + (filterState.atRisk === 'no' ? 'selected' : '') + '>On Track</option></select></div>' +
        '    <div class="form-group"><label class="form-label" for="flt-campaign">Campaign</label><select class="form-select" id="flt-campaign"><option value="">All campaigns</option>' +
        state.campaigns.map(function (c) {
          return '<option value="' + c.id + '" ' + (filterState.campaign === c.id ? 'selected' : '') + '>' + S.escapeHtml(c.name) + '</option>';
        }).join('') +
        '    </select></div>' +
        '  </div>' : '') +
      '</div>';

    if (viewMode === 'pipeline') {
      html += '<div id="pipeline-mount"></div>';
    } else {
      if (selectedCount > 0) {
        html +=
          '<div class="bulk-action-bar">' +
          '  <span class="text-sm fw-500">' + selectedCount + ' lead(s) selected</span>' +
          '  <div class="flex items-center gap-2 flex-wrap">' +
          (canReassign ?
          '    <select id="bulk-assign-select" class="form-select" style="width:auto;height:30px;padding:0 10px;color:#111827;">' +
          '      <option value="">Bulk assign to...</option>' +
          reps.map(function (r) { return '<option value="' + r.id + '">' + S.escapeHtml(r.code) + '</option>'; }).join('') +
          '    </select>' : '') +
          '    <select id="bulk-stage-select" class="form-select" style="width:auto;height:30px;padding:0 10px;color:#111827;">' +
          '      <option value="">Bulk update stage...</option>' +
          window.SIPCRM.Constants.LEAD_STAGES.map(function (st) { return '<option value="' + S.escapeHtml(st) + '">' + S.escapeHtml(st) + '</option>'; }).join('') +
          '    </select>' +
          '    <button type="button" class="btn btn-secondary btn-sm" id="bulk-export-btn">Export Selected</button>' +
          '    <button type="button" class="btn btn-secondary btn-sm" id="bulk-clear-btn">Clear</button>' +
          '  </div>' +
          '</div>';
      }

      var totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;
      var pageSlice = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

      html += renderLeadTableCard(pageSlice, filtered.length, state, canEdit);
    }

    container.innerHTML = html;

    // Bind segmented switcher (0px jump!)
    var tblBtn = container.querySelector('#switch-table-view');
    var pipeBtn = container.querySelector('#switch-pipeline-view');
    if (tblBtn) {
      tblBtn.onclick = function () {
        if (viewMode === 'table') return;
        state.leadsViewMode = 'table';
        S.saveState(state, true);
        render(container, { scope: scope, preferredView: null });
      };
    }
    if (pipeBtn) {
      pipeBtn.onclick = function () {
        if (viewMode === 'pipeline') return;
        state.leadsViewMode = 'pipeline';
        S.saveState(state, true);
        render(container, { scope: scope, preferredView: null });
      };
    }

    container.querySelector('#toggle-more-filters').onclick = function () {
      showMoreFilters = !showMoreFilters;
      render(container, { scope: scope, preferredView: null });
    };

    var addBtn = container.querySelector('#leads-add-btn');
    if (addBtn) {
      addBtn.onclick = function () {
        window.SIPCRM.Modules.LeadCapture.openModal();
      };
    }
    container.querySelector('#leads-export-csv').onclick = function () {
      exportLeadsCsv(filtered, state);
    };

    // Live debounced search preserving focus & caret position
    var searchBox = container.querySelector('#flt-search');
    if (searchBox) {
      if (restoreSearchFocus) {
        searchBox.focus();
        var pos = typeof savedCaret === 'number' ? savedCaret : searchBox.value.length;
        try { searchBox.setSelectionRange(pos, pos); } catch (e) {}
      }
      searchBox.addEventListener('input', function () {
        var caret = searchBox.selectionStart;
        filterState.search = searchBox.value;
        currentPage = 1;
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
          render(container, { scope: scope, preferredView: null, restoreSearchFocus: true, caretPos: caret });
        }, 180);
      });
    }

    function bindSelectFilter(id, key) {
      var el = container.querySelector('#' + id);
      if (!el) return;
      el.addEventListener('change', function () {
        filterState[key] = el.value;
        currentPage = 1;
        render(container, { scope: scope, preferredView: null });
      });
    }
    bindSelectFilter('flt-stage', 'stage');
    bindSelectFilter('flt-priority', 'priority');
    bindSelectFilter('flt-source', 'source');
    bindSelectFilter('flt-rep', 'rep');
    bindSelectFilter('flt-date', 'dateRange');
    bindSelectFilter('flt-fu', 'followupStatus');
    bindSelectFilter('flt-intent', 'intentRange');
    bindSelectFilter('flt-risk', 'atRisk');
    bindSelectFilter('flt-campaign', 'campaign');

    var clearBtn = container.querySelector('#flt-clear-btn');
    if (clearBtn) {
      clearBtn.onclick = function () {
        Object.keys(filterState).forEach(function (k) { filterState[k] = ''; });
        currentPage = 1;
        render(container, { scope: scope, preferredView: null });
      };
    }

    if (viewMode === 'pipeline') {
      window.SIPCRM.Modules.Pipeline.renderBoard(
        container.querySelector('#pipeline-mount'),
        filtered,
        function () { render(container, { scope: scope, preferredView: null }); }
      );
      return;
    }

    // Column Visibility Picker with clean outside-click dismiss
    var colBtn = container.querySelector('#col-picker-btn');
    var colMenu = container.querySelector('#col-picker-menu');
    if (colBtn && colMenu) {
      var colLabels = {
        id: 'Lead ID', phone: 'Phone', email: 'Email', source: 'Source',
        monthlyIntent: 'Monthly Intent', horizon: 'Horizon', stage: 'Lead Stage',
        priority: 'Priority', assignedTo: 'Assigned Rep', lastContacted: 'Last Contacted',
        nextFollowup: 'Next Follow-up', trustLensAlert: 'TrustLens Alert'
      };
      colMenu.innerHTML = '<div class="text-xs fw-600 text-muted mb-1">Visible Columns</div>' +
        Object.keys(colLabels).map(function (k) {
          return '<label class="checkbox-row text-xs"><input type="checkbox" data-col-key="' + k + '" ' + (visibleColumns[k] ? 'checked' : '') + '> ' + colLabels[k] + '</label>';
        }).join('');
      colBtn.onclick = function (e) {
        e.stopPropagation();
        colMenu.hidden = !colMenu.hidden;
      };
      colMenu.onclick = function (e) { e.stopPropagation(); };
      document.addEventListener('click', function onOutsideClick() {
        if (colMenu && !colMenu.hidden) colMenu.hidden = true;
      }, { once: false });
      colMenu.querySelectorAll('[data-col-key]').forEach(function (cb) {
        cb.onchange = function () {
          visibleColumns[cb.getAttribute('data-col-key')] = cb.checked;
          render(container, { scope: scope, preferredView: null });
        };
      });
    }

    // Sorting
    container.querySelectorAll('th[data-sort]').forEach(function (th) {
      th.onclick = function () {
        var key = th.getAttribute('data-sort');
        if (sortState.key === key) sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc';
        else { sortState.key = key; sortState.dir = 'asc'; }
        render(container, { scope: scope, preferredView: null });
      };
    });

    // Selection & Bulk Actions
    var selectAll = container.querySelector('#lead-select-all');
    if (selectAll) {
      selectAll.onchange = function () {
        container.querySelectorAll('[data-lead-cb]').forEach(function (cb) {
          selectedIds[cb.getAttribute('data-lead-cb')] = selectAll.checked;
        });
        render(container, { scope: scope, preferredView: null });
      };
    }
    container.querySelectorAll('[data-lead-cb]').forEach(function (cb) {
      cb.onchange = function () {
        selectedIds[cb.getAttribute('data-lead-cb')] = cb.checked;
        render(container, { scope: scope, preferredView: null });
      };
    });

    var bulkAssign = container.querySelector('#bulk-assign-select');
    if (bulkAssign) {
      bulkAssign.onchange = function () {
        if (!bulkAssign.value) return;
        var ids = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; });
        ids.forEach(function (id) { S.reassignLead(id, bulkAssign.value, 'Bulk Assignment'); });
        selectedIds = {};
        UI.toast('Reassigned ' + ids.length + ' lead(s).', 'success');
        render(container, { scope: scope, preferredView: null });
      };
    }
    var bulkStage = container.querySelector('#bulk-stage-select');
    if (bulkStage) {
      bulkStage.onchange = function () {
        if (!bulkStage.value) return;
        var ids = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; });
        ids.forEach(function (id) { S.updateLeadStage(id, bulkStage.value, 'Bulk status update'); });
        selectedIds = {};
        UI.toast('Updated ' + ids.length + ' lead(s) to ' + bulkStage.value + '.', 'success');
        render(container, { scope: scope, preferredView: null });
      };
    }
    var bulkExport = container.querySelector('#bulk-export-btn');
    if (bulkExport) {
      bulkExport.onclick = function () {
        var ids = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; });
        var selLeads = state.leads.filter(function (l) { return ids.indexOf(l.id) !== -1; });
        exportLeadsCsv(selLeads, state);
      };
    }
    var bulkClear = container.querySelector('#bulk-clear-btn');
    if (bulkClear) {
      bulkClear.onclick = function () {
        selectedIds = {};
        render(container, { scope: scope, preferredView: null });
      };
    }

    // Entire row is clickable -> opens Lead Profile (ignoring clicks on checkbox, priority badge, or buttons)
    container.querySelectorAll('tr[data-row-lead]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('input, button, a, label')) return;
        window.SIPCRM.App.navigate('lead-detail', tr.getAttribute('data-row-lead'));
      });
    });

    container.querySelectorAll('[data-open-lead]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('lead-detail', btn.getAttribute('data-open-lead')); };
    });
    container.querySelectorAll('[data-quick-fu]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        window.SIPCRM.Modules.Followups.openCreateTaskModal(btn.getAttribute('data-quick-fu'));
      };
    });

    container.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.onclick = function () {
        currentPage = Number(btn.getAttribute('data-page'));
        render(container, { scope: scope, preferredView: null });
      };
    });
  }

  function renderLeadTableCard(rows, totalCount, state, canEdit) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var today = S.todayISO();

    if (!rows.length) {
      return '<div class="card">' + UI.emptyState(
        'No leads match these filters',
        'Try clearing one or more filters or capture a new retail SIP lead.',
        canEdit ? '<button type="button" class="btn btn-primary" onclick="window.SIPCRM.Modules.LeadCapture.openModal()">Add Lead</button>' : ''
      ) + '</div>';
    }

    function sortArrow(key) {
      if (sortState.key !== key) return '';
      return sortState.dir === 'asc' ? ' ↑' : ' ↓';
    }

    var thead =
      '<tr>' +
      (canEdit ? '<th style="width:36px;"><input type="checkbox" class="table-checkbox" id="lead-select-all" aria-label="Select all leads on page"></th>' : '') +
      (visibleColumns.id ? '<th class="sortable" data-sort="id">Lead ID' + sortArrow('id') + '</th>' : '') +
      '<th class="sortable" data-sort="name">Investor &amp; Company' + sortArrow('name') + '</th>' +
      (visibleColumns.phone ? '<th>Phone</th>' : '') +
      (visibleColumns.email ? '<th>Email</th>' : '') +
      (visibleColumns.source ? '<th class="sortable" data-sort="source">Source' + sortArrow('source') + '</th>' : '') +
      (visibleColumns.monthlyIntent ? '<th class="sortable" data-sort="monthlyIntent" data-numeric="true">Monthly Intent' + sortArrow('monthlyIntent') + '</th>' : '') +
      (visibleColumns.horizon ? '<th>Horizon</th>' : '') +
      (visibleColumns.stage ? '<th class="sortable" data-sort="stage">Lead Stage' + sortArrow('stage') + '</th>' : '') +
      (visibleColumns.priority ? '<th class="sortable" data-sort="priority">Priority' + sortArrow('priority') + '</th>' : '') +
      (visibleColumns.assignedTo ? '<th>Salesperson</th>' : '') +
      (visibleColumns.lastContacted ? '<th class="sortable" data-sort="lastContacted">Last Contacted' + sortArrow('lastContacted') + '</th>' : '') +
      (visibleColumns.nextFollowup ? '<th class="sortable" data-sort="nextFollowup">Next Follow-up' + sortArrow('nextFollowup') + '</th>' : '') +
      (visibleColumns.trustLensAlert ? '<th>TrustLens</th>' : '') +
      '<th class="text-right">Actions</th>' +
      '</tr>';

    var tbody = rows.map(function (l) {
      var rep = S.getRepById(state, l.assignedTo);
      var atRisk = S.isLeadAtRisk(l, state);
      var overdueFu = l.nextFollowup && l.nextFollowup < today && l.stage !== 'Active SIP';
      var checked = canEdit && Boolean(selectedIds[l.id]);
      return '<tr class="row-clickable ' + (checked ? 'is-selected' : '') + '" data-row-lead="' + l.id + '">' +
        (canEdit ? '<td><input type="checkbox" class="table-checkbox" data-lead-cb="' + l.id + '" ' + (checked ? 'checked' : '') + ' aria-label="Select ' + S.escapeHtml(l.name) + '"></td>' : '') +
        (visibleColumns.id ? '<td class="mono text-xs text-muted">' + l.id + '</td>' : '') +
        '<td>' +
        '  <div class="flex items-center gap-3">' +
        UI.companyLogoCircle(l.company, 32) +
        '    <div class="lead-name-cell">' +
        '      <button type="button" class="lead-name-link" data-open-lead="' + l.id + '">' + S.escapeHtml(l.name) + '</button>' +
        '      <span class="text-xs text-muted">' + S.escapeHtml(l.company || 'Independent') + ' · ' + S.escapeHtml(l.city) + (atRisk ? ' · <span class="text-danger fw-500">At-risk</span>' : '') + '</span>' +
        '    </div>' +
        '  </div>' +
        '</td>' +
        (visibleColumns.phone ? '<td class="mono text-xs">' + S.escapeHtml(l.phone) + '</td>' : '') +
        (visibleColumns.email ? '<td class="text-xs text-secondary">' + S.escapeHtml(l.email) + '</td>' : '') +
        (visibleColumns.source ? '<td class="text-xs">' + S.escapeHtml(l.source) + '</td>' : '') +
        (visibleColumns.monthlyIntent ? '<td class="mono fw-500 text-strong" data-numeric="true">' + S.formatBDT(l.monthlyIntent) + '</td>' : '') +
        (visibleColumns.horizon ? '<td class="text-xs text-secondary">' + S.escapeHtml(l.horizon) + '</td>' : '') +
        (visibleColumns.stage ? '<td>' + UI.stageBadge(l.stage) + '</td>' : '') +
        (visibleColumns.priority ? '<td>' + UI.priorityBadge(l, state, true) + '</td>' : '') +
        (visibleColumns.assignedTo ? '<td class="text-xs">' + S.escapeHtml(rep ? rep.code : 'Unassigned') + '</td>' : '') +
        (visibleColumns.lastContacted ? '<td class="text-xs text-muted">' + (l.lastContacted ? S.formatDate(l.lastContacted) : 'Not contacted') + '</td>' : '') +
        (visibleColumns.nextFollowup ? '<td class="text-xs ' + (overdueFu ? 'text-danger fw-500' : 'text-secondary') + '">' + (l.nextFollowup ? S.formatDate(l.nextFollowup) : '—') + '</td>' : '') +
        (visibleColumns.trustLensAlert ? '<td>' + UI.trustLensBadge(l.trustLensAlert) + '</td>' : '') +
        '<td class="text-right">' +
        '  <div class="flex items-center justify-end gap-1">' +
        '    <button type="button" class="btn btn-ghost btn-sm" data-open-lead="' + l.id + '" title="Open lead details">Open</button>' +
        (canEdit ? '    <button type="button" class="btn btn-ghost btn-icon sm" data-quick-fu="' + l.id + '" title="Schedule follow-up">' + UI.icon('calendar', 14) + '</button>' : '') +
        '  </div>' +
        '</td>' +
        '</tr>';
    }).join('');

    return '<div class="card">' +
      '<div class="table-wrapper">' +
      '  <table class="data-table"><thead>' + thead + '</thead><tbody>' + tbody + '</tbody></table>' +
      '</div>' +
      UI.renderPagination(currentPage, totalCount, pageSize) +
      '</div>';
  }

  function exportLeadsCsv(leads, state) {
    var S = window.SIPCRM.Store;
    var headers = ['Lead ID', 'Investor Name', 'Designation', 'Company', 'Phone', 'Email', 'City', 'Date Added', 'Source', 'Monthly Intent (BDT)', 'Activated Monthly SIP (BDT)', 'Horizon', 'Stage', 'Priority', 'Assigned Rep', 'Last Contacted', 'Next Follow-up', 'TrustLens Alert'];
    var rows = leads.map(function (l) {
      var rep = S.getRepById(state, l.assignedTo);
      return [
        l.id, l.name, l.designation || '', l.company || '', l.phone, l.email, l.city, S.formatDate(l.createdAt), l.source,
        l.monthlyIntent, l.activatedMonthlyAmount || 0, l.horizon, l.stage,
        S.evaluatePriority(l, state).level, rep ? rep.displayName : '',
        l.lastContacted || '', l.nextFollowup || '', l.trustLensAlert
      ];
    });
    S.exportCSV('idlc-sip-leads-' + S.todayISO() + '.csv', headers, rows);
    window.SIPCRM.UI.toast('Exported ' + leads.length + ' lead(s) to CSV.', 'success');
  }

  window.SIPCRM.Modules.Leads = {
    render: render
  };
})();
