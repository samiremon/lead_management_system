/* ==========================================================================
   IDLC SIP Workspace — Reusable UI Components, Lucide SVG Icons & SVG Charts
   One icon style (16px/18px, stroke 1.6), zero emojis, tabular numbers.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  /* ---------- Consistent Lucide-Inspired Inline SVG Icon Set ---------- */
  var ICONS = {
    overview: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    kanban: '<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="5" height="15" rx="1"/>',
    table: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    momentum: '<path d="M12 2v4"/><path d="M12 18v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="m16.24 16.24 2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><circle cx="12" cy="12" r="4"/>',
    trustlens: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 2.5"/><path d="M8 12h1"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><line x1="12" y1="12" x2="18.5" y2="5.5"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    barChart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    chevronRight: '<polyline points="9 18 15 12 9 6"/>',
    chevronLeft: '<polyline points="15 18 9 12 15 6"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    columns: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="12" y1="3" x2="12" y2="21"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
    smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    externalLink: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>'
  };

  function icon(name, size) {
    var s = size || 16;
    var path = ICONS[name] || ICONS.info;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  /* ---------- Toast Notifications ---------- */
  function toast(message, type) {
    var root = document.getElementById('toast-stack');
    if (!root) return;
    while (root.children.length >= 2) {
      root.removeChild(root.firstChild);
    }
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<span>' + window.SIPCRM.Store.escapeHtml(message) + '</span>' +
      '<button type="button" class="toast-close" aria-label="Dismiss notification">' + icon('x', 14) + '</button>';
    el.querySelector('.toast-close').onclick = function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    };
    root.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  /* ---------- Reusable Modal & Confirm Dialog ---------- */
  function openModal(options) {
    var root = document.getElementById('modal-root');
    if (!root) return;
    var sizeClass = options.size ? ' ' + options.size : '';
    root.innerHTML =
      '<div class="modal-overlay" id="active-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title-heading">' +
      '  <div class="modal-dialog' + sizeClass + '">' +
      '    <div class="modal-header">' +
      '      <div>' +
      '        <h3 class="modal-title" id="modal-title-heading">' + window.SIPCRM.Store.escapeHtml(options.title || '') + '</h3>' +
      (options.subtitle ? '<p class="text-xs text-muted mt-1">' + window.SIPCRM.Store.escapeHtml(options.subtitle) + '</p>' : '') +
      '      </div>' +
      '      <button type="button" class="btn btn-ghost btn-icon" id="modal-close-btn" aria-label="Close dialog">' + icon('x', 18) + '</button>' +
      '    </div>' +
      '    <div class="modal-body" id="modal-body-content">' + (options.bodyHtml || '') + '</div>' +
      (options.footerHtml ? '<div class="modal-footer" id="modal-footer-content">' + options.footerHtml + '</div>' : '') +
      '  </div>' +
      '</div>';

    var overlay = document.getElementById('active-modal-overlay');
    var closeBtn = document.getElementById('modal-close-btn');

    function close() {
      root.innerHTML = '';
      if (typeof options.onClose === 'function') options.onClose();
    }

    closeBtn.onclick = close;
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && options.closeOnBackdrop !== false) {
        close();
      }
    });

    if (typeof options.onMount === 'function') {
      options.onMount(root.querySelector('.modal-dialog'), close);
    }

    return { close: close };
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function confirmDialog(opts) {
    openModal({
      title: opts.title || 'Confirm action',
      size: 'sm',
      bodyHtml: '<p class="text-sm text-secondary">' + window.SIPCRM.Store.escapeHtml(opts.message || 'Are you sure you want to continue?') + '</p>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="confirm-cancel-btn">' + window.SIPCRM.Store.escapeHtml(opts.cancelLabel || 'Cancel') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="confirm-ok-btn">' + window.SIPCRM.Store.escapeHtml(opts.confirmLabel || 'Confirm') + '</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#confirm-cancel-btn').onclick = close;
        dialog.querySelector('#confirm-ok-btn').onclick = function () {
          close();
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
        };
      }
    });
  }

  /* ---------- Status & Priority Badges ---------- */
  function stageBadge(stage) {
    var map = {
      'New': 'badge-info',
      'Contact Attempted': 'badge-neutral',
      'Contacted': 'badge-navy',
      'Interested': 'badge-navy',
      'Qualified': 'badge-teal',
      'Application Started': 'badge-teal',
      'KYC Pending': 'badge-warning',
      'Mandate Pending': 'badge-warning',
      'First Installment Pending': 'badge-warning',
      'Active SIP': 'badge-success',
      'Not Interested': 'badge-neutral',
      'Lost': 'badge-danger'
    };
    var cls = map[stage] || 'badge-neutral';
    return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + window.SIPCRM.Store.escapeHtml(stage) + '</span>';
  }

  function priorityBadge(lead, state, clickable) {
    var info = window.SIPCRM.Store.evaluatePriority(lead, state);
    var map = {
      'Critical': 'badge-danger',
      'High': 'badge-warning',
      'Medium': 'badge-info',
      'Low': 'badge-neutral'
    };
    var cls = map[info.level] || 'badge-neutral';
    if (clickable !== false) {
      return '<button type="button" class="badge ' + cls + ' badge-clickable" data-explain-priority="' + lead.id + '" title="Click to see why this lead has ' + info.level + ' priority"><span class="badge-dot"></span>' + info.level + '</button>';
    }
    return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + info.level + '</span>';
  }

  function openPriorityExplanation(leadId) {
    var state = window.SIPCRM.Store.getState();
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (!lead) return;
    var evalRes = window.SIPCRM.Store.evaluatePriority(lead, state);

    var listHtml = evalRes.reasons.map(function (r) {
      return '<li class="flex items-start gap-2" style="padding:8px 0;border-bottom:1px solid var(--color-border);">' +
        '<span class="text-accent" style="margin-top:2px;">' + icon('checkCircle', 15) + '</span>' +
        '<span class="text-sm text-strong">' + window.SIPCRM.Store.escapeHtml(r) + '</span>' +
        '</li>';
    }).join('');

    openModal({
      title: 'Why this priority? — ' + lead.name,
      subtitle: 'Explainable rule-based operational priority (never scores financial suitability)',
      size: 'sm',
      bodyHtml:
        '<div class="flex items-center justify-between mb-4">' +
        '  <span class="text-sm text-secondary">Calculated Priority</span>' +
        '  ' + priorityBadge(lead, state, false) +
        '</div>' +
        '<ul style="margin-bottom:14px;">' + listHtml + '</ul>' +
        '<div class="notice-banner">' +
        icon('info', 16) +
        '<span class="text-xs">Priority weights are transparent and editable under Settings → Lead Priority Rules.</span>' +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-primary" id="close-prio-btn">Done</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#close-prio-btn').onclick = close;
      }
    });
  }

  function trustLensBadge(status) {
    if (status === 'Needs Clarification') {
      return '<span class="badge badge-warning"><span class="badge-dot"></span>Clarification needed</span>';
    }
    if (status === 'Clear') {
      return '<span class="badge badge-success"><span class="badge-dot"></span>Clear</span>';
    }
    return '<span class="badge badge-neutral">Not analyzed</span>';
  }

  /* ---------- Product Signature: 11-Stage SIP Activation Rail ---------- */
  function renderActivationRail(lead) {
    var milestones = window.SIPCRM.Constants.MILESTONES;
    var items = milestones.map(function (m, idx) {
      var st = (lead.milestones && lead.milestones[m.key]) || { status: 'not_started', daysInMilestone: 0, health: 'not_started' };
      var cls = 'rail-step';
      var meta = 'Pending';
      if (st.status === 'completed') {
        cls += ' completed';
        meta = 'Done';
      } else if (st.status === 'in_progress') {
        if (st.health === 'overdue' || lead.milestoneOverdue) {
          cls += ' current-overdue';
          meta = (st.daysInMilestone || lead.daysInMilestone || 1) + 'd overdue';
        } else if (st.health === 'approaching') {
          cls += ' current-warn';
          meta = (st.daysInMilestone || 1) + 'd in step';
        } else {
          cls += ' current-ok';
          meta = 'Active';
        }
      }
      return '<div class="' + cls + '" title="' + window.SIPCRM.Store.escapeHtml(m.label + ' — ' + meta) + '">' +
        '<div class="rail-step-top">' +
        '  <span class="rail-index">' + String(idx + 1).padStart(2, '0') + '</span>' +
        '  <span class="rail-health-dot" aria-hidden="true"></span>' +
        '</div>' +
        '<span class="rail-label">' + window.SIPCRM.Store.escapeHtml(m.short) + '</span>' +
        '<span class="rail-meta">' + window.SIPCRM.Store.escapeHtml(meta) + '</span>' +
        '</div>';
    }).join('');
    return '<div class="activation-rail" role="list" aria-label="11-stage investor onboarding milestones">' + items + '</div>';
  }

  /* ---------- Self-Contained Responsive SVG Chart Builders ---------- */
  function renderLineChart(config) {
    // config: { labels, series: [{ name, values, color, dashed }], height }
    var w = 640;
    var h = config.height || 230;
    var pad = { top: 18, right: 20, bottom: 32, left: 38 };
    var plotW = w - pad.left - pad.right;
    var plotH = h - pad.top - pad.bottom;

    var maxVal = 4;
    config.series.forEach(function (s) {
      s.values.forEach(function (v) { if (v > maxVal) maxVal = v; });
    });
    maxVal = Math.ceil(maxVal / 4) * 4;

    var gridHtml = '';
    for (var g = 0; g <= 4; g++) {
      var val = Math.round((maxVal / 4) * g);
      var y = pad.top + plotH - (plotH * g / 4);
      gridHtml += '<line x1="' + pad.left + '" y1="' + y + '" x2="' + (w - pad.right) + '" y2="' + y + '" stroke="#E5EAF0" stroke-width="1"/>';
      gridHtml += '<text x="' + (pad.left - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#64748B" font-size="11" font-family="IBM Plex Mono, monospace">' + val + '</text>';
    }

    var n = config.labels.length;
    var xStep = n > 1 ? plotW / (n - 1) : plotW;
    var labelsHtml = '';
    var stepSkip = n > 10 ? Math.ceil(n / 7) : 1;
    for (var i = 0; i < n; i++) {
      if (i % stepSkip === 0 || i === n - 1) {
        var lx = pad.left + i * xStep;
        labelsHtml += '<text x="' + lx + '" y="' + (h - 8) + '" text-anchor="middle" fill="#64748B" font-size="11" font-family="IBM Plex Mono, monospace">' + config.labels[i] + '</text>';
      }
    }

    var pathsHtml = '';
    config.series.forEach(function (s) {
      var pts = s.values.map(function (v, idx) {
        var px = pad.left + idx * xStep;
        var py = pad.top + plotH - (v / maxVal) * plotH;
        return { x: px, y: py, v: v, label: config.labels[idx] };
      });
      var d = pts.map(function (p, idx) { return (idx === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
      if (!s.dashed) {
        var areaD = d + ' L' + pts[pts.length - 1].x.toFixed(1) + ',' + (pad.top + plotH) + ' L' + pts[0].x.toFixed(1) + ',' + (pad.top + plotH) + ' Z';
        pathsHtml += '<path d="' + areaD + '" fill="' + s.color + '" fill-opacity="0.08"/>';
      }
      pathsHtml += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.2" ' + (s.dashed ? 'stroke-dasharray="5 4"' : '') + ' stroke-linecap="round" stroke-linejoin="round"/>';
      pts.forEach(function (p) {
        pathsHtml += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.5" fill="#FFFFFF" stroke="' + s.color + '" stroke-width="2"><title>' + s.name + ' (' + p.label + '): ' + p.v + '</title></circle>';
      });
    });

    return '<div class="svg-chart-wrap"><svg class="svg-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Lead acquisition trend chart">' + gridHtml + labelsHtml + pathsHtml + '</svg></div>';
  }

  function renderDonutChart(segments, centerLabel, centerValue) {
    // segments: [{ label, value, color }]
    var total = segments.reduce(function (acc, s) { return acc + s.value; }, 0) || 1;
    var r = 58;
    var cx = 78;
    var cy = 78;
    var circ = 2 * Math.PI * r;
    var offset = 0;

    var arcs = segments.map(function (s) {
      var frac = s.value / total;
      var dash = frac * circ;
      var el = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="18" stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"><title>' + window.SIPCRM.Store.escapeHtml(s.label) + ': ' + s.value + ' (' + Math.round(frac * 100) + '%)</title></circle>';
      offset += dash;
      return el;
    }).join('');

    var svg =
      '<svg width="156" height="156" viewBox="0 0 156 156" role="img" aria-label="Distribution donut chart">' +
      '  <circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#F1F4F8" stroke-width="18"/>' +
      arcs +
      '  <text x="' + cx + '" y="' + (cy - 3) + '" text-anchor="middle" fill="#111827" font-size="20" font-weight="600" font-family="IBM Plex Mono, monospace">' + centerValue + '</text>' +
      '  <text x="' + cx + '" y="' + (cy + 15) + '" text-anchor="middle" fill="#64748B" font-size="11">' + window.SIPCRM.Store.escapeHtml(centerLabel) + '</text>' +
      '</svg>';

    var legend = segments.map(function (s) {
      var pct = Math.round((s.value / total) * 100);
      return '<div class="donut-legend-row">' +
        '<span class="legend-item"><span class="legend-swatch" style="background:' + s.color + '"></span>' + window.SIPCRM.Store.escapeHtml(s.label) + '</span>' +
        '<span class="mono text-strong">' + s.value + ' <span class="text-muted">(' + pct + '%)</span></span>' +
        '</div>';
    }).join('');

    return '<div class="donut-layout">' + svg + '<div class="donut-legend-list">' + legend + '</div></div>';
  }

  function renderStackedBarChart(days, seriesConfig) {
    // days: [{ label, values: [v1, v2, ...] }], seriesConfig: [{ name, color }]
    var w = 520;
    var h = 210;
    var pad = { top: 14, right: 12, bottom: 28, left: 32 };
    var plotW = w - pad.left - pad.right;
    var plotH = h - pad.top - pad.bottom;

    var maxSum = 4;
    days.forEach(function (d) {
      var sum = d.values.reduce(function (a, b) { return a + b; }, 0);
      if (sum > maxSum) maxSum = sum;
    });
    maxSum = Math.ceil(maxSum / 4) * 4;

    var grid = '';
    for (var g = 0; g <= 4; g++) {
      var y = pad.top + plotH - (plotH * g / 4);
      var val = Math.round((maxSum / 4) * g);
      grid += '<line x1="' + pad.left + '" y1="' + y + '" x2="' + (w - pad.right) + '" y2="' + y + '" stroke="#E5EAF0" stroke-width="1"/>';
      grid += '<text x="' + (pad.left - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#64748B" font-size="11" font-family="IBM Plex Mono, monospace">' + val + '</text>';
    }

    var colW = plotW / days.length;
    var barW = Math.min(34, colW * 0.56);
    var bars = '';

    days.forEach(function (d, di) {
      var x = pad.left + di * colW + (colW - barW) / 2;
      var currentBottom = pad.top + plotH;
      d.values.forEach(function (v, si) {
        if (!v) return;
        var bh = (v / maxSum) * plotH;
        currentBottom -= bh;
        bars += '<rect x="' + x.toFixed(1) + '" y="' + currentBottom.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(2, bh).toFixed(1) + '" rx="2" fill="' + seriesConfig[si].color + '"><title>' + d.label + ' — ' + seriesConfig[si].name + ': ' + v + '</title></rect>';
      });
      bars += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" fill="#64748B" font-size="11" font-family="IBM Plex Mono, monospace">' + d.label + '</text>';
    });

    return '<div class="svg-chart-wrap"><svg class="svg-chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Stacked activity bar chart">' + grid + bars + '</svg></div>';
  }

  function renderPagination(currentPage, totalItems, pageSize) {
    var totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    var start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    var end = Math.min(totalItems, currentPage * pageSize);

    var buttons = '';
    buttons += '<button type="button" class="page-btn" data-page="' + Math.max(1, currentPage - 1) + '" ' + (currentPage <= 1 ? 'disabled' : '') + ' aria-label="Previous page">' + icon('chevronLeft', 14) + '</button>';
    for (var p = 1; p <= totalPages; p++) {
      buttons += '<button type="button" class="page-btn ' + (p === currentPage ? 'active' : '') + '" data-page="' + p + '">' + p + '</button>';
    }
    buttons += '<button type="button" class="page-btn" data-page="' + Math.min(totalPages, currentPage + 1) + '" ' + (currentPage >= totalPages ? 'disabled' : '') + ' aria-label="Next page">' + icon('chevronRight', 14) + '</button>';

    return '<div class="pagination-bar">' +
      '<span>Showing <strong class="num text-strong">' + start + '–' + end + '</strong> of <strong class="num text-strong">' + totalItems + '</strong></span>' +
      '<div class="pagination-controls">' + buttons + '</div>' +
      '</div>';
  }

  function emptyState(title, desc, actionHtml) {
    return '<div class="empty-state">' +
      '<div class="empty-state-icon">' + icon('info', 20) + '</div>' +
      '<div class="empty-state-title">' + window.SIPCRM.Store.escapeHtml(title) + '</div>' +
      '<div class="empty-state-desc">' + window.SIPCRM.Store.escapeHtml(desc) + '</div>' +
      (actionHtml ? '<div class="mt-2">' + actionHtml + '</div>' : '') +
      '</div>';
  }

  // Global delegated handler for priority explanation badges
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-explain-priority]');
    if (btn) {
      e.stopPropagation();
      openPriorityExplanation(btn.getAttribute('data-explain-priority'));
    }
  });

  /* ---------- Circular Company Logo Badge & Circular User Profile Avatar ---------- */
  var COMPANY_COLOR_MAP = {
    'Grameenphone': { code: 'GP', bg: '#0078CF', fg: '#FFFFFF' },
    'bKash Limited': { code: 'bK', bg: '#D12053', fg: '#FFFFFF' },
    'Square Pharma': { code: 'SQ', bg: '#0F5132', fg: '#FFFFFF' },
    'BRAC': { code: 'BR', bg: '#EC008C', fg: '#FFFFFF' },
    'Unilever Bangladesh': { code: 'UL', bg: '#1F36C7', fg: '#FFFFFF' },
    'City Bank': { code: 'CB', bg: '#B91C1C', fg: '#FFFFFF' },
    'Robi Axiata': { code: 'RB', bg: '#DC2626', fg: '#FFFFFF' },
    'PRAN-RFL Group': { code: 'PR', bg: '#15803D', fg: '#FFFFFF' },
    'Walton Hi-Tech': { code: 'WL', bg: '#0369A1', fg: '#FFFFFF' },
    'ACI Limited': { code: 'AC', bg: '#1D4ED8', fg: '#FFFFFF' },
    'Eastern Bank': { code: 'EB', bg: '#0E7490', fg: '#FFFFFF' },
    'Beximco Group': { code: 'BX', bg: '#334155', fg: '#FFFFFF' },
    'Pathao Limited': { code: 'PT', bg: '#E11D48', fg: '#FFFFFF' },
    'ShopUp': { code: 'SU', bg: '#EA580C', fg: '#FFFFFF' },
    'Renata Limited': { code: 'RN', bg: '#047857', fg: '#FFFFFF' },
    'Berger Paints BD': { code: 'BP', bg: '#2563EB', fg: '#FFFFFF' },
    'BSRM Steels': { code: 'BS', bg: '#991B1B', fg: '#FFFFFF' },
    'Apex Footwear': { code: 'AP', bg: '#18181B', fg: '#FFFFFF' },
    'Meghna Group': { code: 'MG', bg: '#0F766E', fg: '#FFFFFF' },
    'Marico Bangladesh': { code: 'MR', bg: '#0284C7', fg: '#FFFFFF' },
    'Chaldal Limited': { code: 'CD', bg: '#CA8A04', fg: '#FFFFFF' },
    'Nestle Bangladesh': { code: 'NS', bg: '#374151', fg: '#FFFFFF' },
    'Standard Chartered BD': { code: 'SC', bg: '#166534', fg: '#FFFFFF' },
    'Olympic Industries': { code: 'OL', bg: '#7C2D12', fg: '#FFFFFF' }
  };

  function companyLogoCircle(companyName, size) {
    var s = size || 32;
    var name = companyName || 'Independent';
    var info = COMPANY_COLOR_MAP[name];
    if (!info) {
      var words = name.trim().split(/\s+/);
      var code = words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : name.slice(0, 2).toUpperCase();
      info = { code: code || 'CO', bg: '#3F3F46', fg: '#FFFFFF' };
    }
    var fontSize = Math.round(s * 0.36);
    return '<span class="entity-circle-avatar" style="width:' + s + 'px;height:' + s + 'px;" title="' + window.SIPCRM.Store.escapeHtml(name) + '">' +
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36" aria-hidden="true">' +
      '  <circle cx="18" cy="18" r="17" fill="' + info.bg + '" stroke="rgba(0,0,0,0.08)" stroke-width="1"/>' +
      '  <circle cx="18" cy="18" r="14.5" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9"/>' +
      '  <text x="18" y="22" text-anchor="middle" fill="' + info.fg + '" font-family="IBM Plex Sans, Arial, sans-serif" font-size="12" font-weight="600" letter-spacing="0.02em">' + window.SIPCRM.Store.escapeHtml(info.code) + '</text>' +
      '</svg>' +
      '</span>';
  }

  function userAvatarCircle(name, seed, size) {
    var s = size || 32;
    var palettes = [
      { bg: '#27272A', coat: '#C82027', skin: '#F3D2B8' },
      { bg: '#1E293B', coat: '#0F766E', skin: '#E9C2A6' },
      { bg: '#3F3F46', coat: '#B45309', skin: '#F1CFB3' },
      { bg: '#18181B', coat: '#1D4ED8', skin: '#E6BD9E' },
      { bg: '#2E2A2B', coat: '#15803D', skin: '#F4D5BC' }
    ];
    var hash = 0;
    var str = String(seed || name || 'U');
    for (var i = 0; i < str.length; i++) hash = ((hash << 5) - hash) + str.charCodeAt(i);
    var p = palettes[Math.abs(hash) % palettes.length];
    return '<span class="entity-circle-avatar" style="width:' + s + 'px;height:' + s + 'px;" title="' + window.SIPCRM.Store.escapeHtml(name || 'User') + '">' +
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36" aria-hidden="true">' +
      '  <defs><clipPath id="avc-' + Math.abs(hash) + '-' + s + '"><circle cx="18" cy="18" r="17"/></clipPath></defs>' +
      '  <circle cx="18" cy="18" r="17" fill="' + p.bg + '"/>' +
      '  <g clip-path="url(#avc-' + Math.abs(hash) + '-' + s + ')">' +
      '    <path d="M5 36 C6 26, 30 26, 31 36 Z" fill="' + p.coat + '"/>' +
      '    <circle cx="18" cy="14" r="6.2" fill="' + p.skin + '"/>' +
      '    <path d="M12 13 C12 8.2, 24 8.2, 24 13 C22.5 10.6, 13.5 10.6, 12 13 Z" fill="#18181B"/>' +
      '  </g>' +
      '  <circle cx="18" cy="18" r="17" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>' +
      '</svg>' +
      '</span>';
  }

  window.SIPCRM.UI = {
    icon: icon,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    stageBadge: stageBadge,
    priorityBadge: priorityBadge,
    openPriorityExplanation: openPriorityExplanation,
    trustLensBadge: trustLensBadge,
    companyLogoCircle: companyLogoCircle,
    userAvatarCircle: userAvatarCircle,
    renderActivationRail: renderActivationRail,
    renderLineChart: renderLineChart,
    renderDonutChart: renderDonutChart,
    renderStackedBarChart: renderStackedBarChart,
    renderPagination: renderPagination,
    emptyState: emptyState
  };
})();
