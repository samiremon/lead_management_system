/* ==========================================================================
   Module 2B — Visual Sales Pipeline Kanban Board (Drag & Drop)
   Operates directly on the exact same shared filtered lead dataset as Table View.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  var draggedLeadId = null;

  function renderBoard(mountEl, leads, onUpdated) {
    if (!mountEl) return;
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var stages = window.SIPCRM.Constants.LEAD_STAGES;

    var colsHtml = stages.map(function (stage) {
      var colLeads = leads.filter(function (l) { return l.stage === stage; });
      var sumIntent = colLeads.reduce(function (s, l) { return s + Number(l.monthlyIntent || 0); }, 0);
      var isClosed = stage === 'Active SIP' || stage === 'Lost' || stage === 'Not Interested';
      var dotColor = stage === 'Active SIP'
        ? 'var(--color-success)'
        : (stage === 'Lost' ? 'var(--color-danger)' : (stage.indexOf('Pending') !== -1 ? 'var(--color-warning)' : 'var(--color-charcoal)'));

      var cardsHtml = colLeads.length ? colLeads.map(function (l) {
        var rep = S.getRepById(state, l.assignedTo);
        var atRisk = S.isLeadAtRisk(l, state);
        return '<div class="pipeline-card ' + (atRisk ? 'at-risk' : '') + '" draggable="true" data-card-lead="' + l.id + '" role="button" tabindex="0" aria-label="Open ' + S.escapeHtml(l.name) + ' profile">' +
          '<div class="flex items-start justify-between gap-2">' +
          '  <div class="flex items-center gap-2 min-w-0">' +
          UI.companyLogoCircle(l.company, 28) +
          '    <div style="min-width:0;">' +
          '      <div class="pipeline-card-name truncate">' + S.escapeHtml(l.name) + '</div>' +
          '      <div class="text-xs text-muted truncate">' + S.escapeHtml(l.company || 'Independent') + '</div>' +
          '    </div>' +
          '  </div>' +
          UI.priorityBadge(l, state, true) +
          '</div>' +
          '<div class="flex items-center justify-between">' +
          '  <span class="pipeline-card-amount">' + S.formatBDT(l.monthlyIntent) + '/mo</span>' +
          '  <span class="text-xs text-muted">' + S.escapeHtml(l.source) + '</span>' +
          '</div>' +
          '<div class="pipeline-card-meta">' +
          '  <span>' + S.escapeHtml(rep ? rep.code : 'Unassigned') + '</span>' +
          '  <span>' + (l.nextFollowup ? 'Next: ' + S.formatDate(l.nextFollowup) : 'No follow-up') + '</span>' +
          '</div>' +
          '<div class="pipeline-card-meta">' +
          '  <span>' + (l.lastContacted ? 'Last: ' + S.formatDate(l.lastContacted) : 'Uncontacted') + '</span>' +
          (atRisk ? '<span class="badge badge-danger" style="height:20px;font-size:11px;">At-Risk</span>' : (l.trustLensAlert === 'Needs Clarification' ? '<span class="badge badge-warning" style="height:20px;font-size:11px;">TrustLens</span>' : '')) +
          '</div>' +
          '</div>';
      }).join('') : '<div class="pipeline-empty-drop">Drop lead here</div>';

      return '<div class="pipeline-column" data-stage-col="' + S.escapeHtml(stage) + '">' +
        '<div class="pipeline-col-header">' +
        '  <div class="pipeline-col-top">' +
        '    <span class="pipeline-col-title"><span class="health-dot" style="background:' + dotColor + '"></span>' + S.escapeHtml(stage) + '</span>' +
        '    <span class="pipeline-col-count">' + colLeads.length + '</span>' +
        '  </div>' +
        '  <div class="pipeline-col-sum">' + (stage === 'Active SIP' ? 'Confirmed: ' : (isClosed ? 'Closed: ' : 'Intent: ')) + S.formatBDT(sumIntent) + '/mo</div>' +
        '</div>' +
        '<div class="pipeline-col-body">' + cardsHtml + '</div>' +
        '</div>';
    }).join('');

    mountEl.innerHTML =
      '<div class="pipeline-controls-bar">' +
      '  <span class="text-xs text-secondary">Drag cards between stages to update lead progress. Moving directly to Active SIP or Lost prompts for confirmation.</span>' +
      '  <div class="flex items-center gap-2">' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="pipe-scroll-left" aria-label="Scroll stages left">' + UI.icon('chevronLeft', 14) + ' Earlier Stages</button>' +
      '    <button type="button" class="btn btn-secondary btn-sm" id="pipe-scroll-right" aria-label="Scroll stages right">Later Stages ' + UI.icon('chevronRight', 14) + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="pipeline-board" id="pipeline-board-scroll">' + colsHtml + '</div>';

    var boardEl = mountEl.querySelector('#pipeline-board-scroll');
    mountEl.querySelector('#pipe-scroll-left').onclick = function () {
      if (boardEl) boardEl.scrollBy({ left: -560, behavior: 'smooth' });
    };
    mountEl.querySelector('#pipe-scroll-right').onclick = function () {
      if (boardEl) boardEl.scrollBy({ left: 560, behavior: 'smooth' });
    };

    // Entire pipeline card box is clickable -> opens Lead Profile (drag-safe!)
    var isDraggingCard = false;
    mountEl.querySelectorAll('.pipeline-card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (isDraggingCard) return;
        if (e.target.closest('[data-explain-priority], button, a')) return;
        window.SIPCRM.App.navigate('lead-detail', card.getAttribute('data-card-lead'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.SIPCRM.App.navigate('lead-detail', card.getAttribute('data-card-lead'));
        }
      });
      card.addEventListener('dragstart', function (e) {
        isDraggingCard = true;
        draggedLeadId = card.getAttribute('data-card-lead');
        card.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', draggedLeadId);
        }
      });
      card.addEventListener('dragend', function () {
        card.classList.remove('dragging');
        mountEl.querySelectorAll('.pipeline-column').forEach(function (c) { c.classList.remove('drag-over'); });
        setTimeout(function () { isDraggingCard = false; }, 60);
      });
    });

    mountEl.querySelectorAll('.pipeline-column').forEach(function (col) {
      col.addEventListener('dragover', function (e) {
        e.preventDefault();
        col.classList.add('drag-over');
      });
      col.addEventListener('dragleave', function () {
        col.classList.remove('drag-over');
      });
      col.addEventListener('drop', function (e) {
        e.preventDefault();
        col.classList.remove('drag-over');
        var leadId = draggedLeadId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
        var targetStage = col.getAttribute('data-stage-col');
        if (!leadId || !targetStage) return;
        handleStageDrop(leadId, targetStage, onUpdated);
      });
    });
  }

  function handleStageDrop(leadId, targetStage, onUpdated) {
    var state = window.SIPCRM.Store.getState();
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (!lead || lead.stage === targetStage) return;

    var stages = window.SIPCRM.Constants.LEAD_STAGES;
    var oldIdx = stages.indexOf(lead.stage);
    var newIdx = stages.indexOf(targetStage);

    // Business logic validation: prevent silent jumps into Active SIP or Lost without explicit confirmation
    var needsConfirm = false;
    var confirmMessage = '';

    if (targetStage === 'Active SIP' && lead.stage !== 'First Installment Pending') {
      needsConfirm = true;
      confirmMessage = 'A verbal agreement must never count as an Active SIP. Confirm that ' + lead.name + ' has completed KYC, bank mandate setup, and their first monthly installment of ' + window.SIPCRM.Store.formatBDT(lead.monthlyIntent) + '?';
    } else if (targetStage === 'Lost' || targetStage === 'Not Interested') {
      needsConfirm = true;
      confirmMessage = 'Mark ' + lead.name + ' as "' + targetStage + '"? Active onboarding follow-ups will pause.';
    } else if (newIdx - oldIdx >= 3 && newIdx <= 9) {
      needsConfirm = true;
      confirmMessage = 'You are moving ' + lead.name + ' ahead multiple stages from "' + lead.stage + '" to "' + targetStage + '". Confirm this transition?';
    }

    function commitMove() {
      window.SIPCRM.Store.updateLeadStage(leadId, targetStage, 'Moved via Pipeline Board');
      window.SIPCRM.UI.toast(lead.name + ' moved to ' + targetStage + '.', 'success');
      if (typeof onUpdated === 'function') onUpdated();
    }

    if (needsConfirm) {
      window.SIPCRM.UI.confirmDialog({
        title: 'Confirm stage transition',
        message: confirmMessage,
        confirmLabel: 'Confirm Move',
        danger: targetStage === 'Lost',
        onConfirm: commitMove
      });
    } else {
      commitMove();
    }
  }

  window.SIPCRM.Modules.Pipeline = {
    renderBoard: renderBoard
  };
})();
