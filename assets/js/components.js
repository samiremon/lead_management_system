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

  /* ---------- Circular Company Vector Emblem Logos & User Profile Avatars ---------- */
  var COMPANY_LOGO_SVGS = {
    // Grameenphone — iconic 4-petal blue knot emblem
    'Grameenphone':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1"/>' +
      '<circle cx="18" cy="18" r="12.5" fill="#0078CF"/>' +
      '<path d="M18 9.5 C21.5 12, 21.5 16, 18 18 C14.5 16, 14.5 12, 18 9.5 Z" fill="#FFFFFF"/>' +
      '<path d="M18 26.5 C21.5 24, 21.5 20, 18 18 C14.5 20, 14.5 24, 18 26.5 Z" fill="#FFFFFF"/>' +
      '<path d="M9.5 18 C12 14.5, 16 14.5, 18 18 C16 21.5, 12 21.5, 9.5 18 Z" fill="#E0F2FE"/>' +
      '<path d="M26.5 18 C24 14.5, 20 14.5, 18 18 C20 21.5, 24 21.5, 26.5 18 Z" fill="#E0F2FE"/>',

    // bKash — iconic magenta geometric origami bird
    'bKash Limited':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#F3C4D3" stroke-width="1"/>' +
      '<polygon points="9,14 19,10 17,19" fill="#E2136E"/>' +
      '<polygon points="17,19 27,13 21,23" fill="#B50E56"/>' +
      '<polygon points="11,24 17,19 21,23" fill="#F0488E"/>' +
      '<polygon points="24,11 28,12.5 25,14.5" fill="#E2136E"/>',

    // Square Pharma — iconic emerald concentric square emblem
    'Square Pharma':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BBF7D0" stroke-width="1"/>' +
      '<rect x="9.5" y="9.5" width="17" height="17" rx="2" fill="none" stroke="#0F5132" stroke-width="2.5"/>' +
      '<rect x="14" y="14" width="8" height="8" rx="1" fill="#16A34A"/>',

    // BRAC — iconic magenta ribbon & diamond mark
    'BRAC':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#F5C2E0" stroke-width="1"/>' +
      '<rect x="9" y="11" width="18" height="14" rx="3" fill="#EC008C"/>' +
      '<polygon points="18,13.5 22.5,18 18,22.5 13.5,18" fill="#FFFFFF"/>' +
      '<circle cx="18" cy="18" r="2" fill="#EC008C"/>',

    // Unilever — iconic royal blue ornate U emblem
    'Unilever Bangladesh':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1"/>' +
      '<path d="M12 10 V19.5 C12 23.2 14.7 25.5 18 25.5 C21.3 25.5 24 23.2 24 19.5 V10" fill="none" stroke="#1F36C7" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="12" cy="13" r="1.3" fill="#60A5FA"/><circle cx="24" cy="13" r="1.3" fill="#60A5FA"/><circle cx="18" cy="25" r="1.4" fill="#60A5FA"/>',

    // City Bank — crimson institutional pillar shield
    'City Bank':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FECACA" stroke-width="1"/>' +
      '<path d="M18 8.5 L26 12 V19 C26 23.5 22.2 26.5 18 27.5 C13.8 26.5 10 23.5 10 19 V12 Z" fill="#C82027"/>' +
      '<rect x="13.5" y="14" width="2.2" height="8" fill="#FFFFFF"/><rect x="16.9" y="12.5" width="2.2" height="9.5" fill="#FFFFFF"/><rect x="20.3" y="15.5" width="2.2" height="6.5" fill="#FFFFFF"/>',

    // Robi Axiata — folded red multi-facet prism
    'Robi Axiata':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FECACA" stroke-width="1"/>' +
      '<polygon points="18,8 26.5,18 18,28 9.5,18" fill="#DC2626"/>' +
      '<polygon points="18,8 26.5,18 18,18" fill="#EF4444"/>' +
      '<polygon points="18,18 26.5,18 18,28" fill="#991B1B"/>' +
      '<polygon points="18,13 21.5,18 18,23 14.5,18" fill="#FFFFFF"/>',

    // PRAN-RFL — vibrant green twin leaf emblem
    'PRAN-RFL Group':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BBF7D0" stroke-width="1"/>' +
      '<path d="M10 23 C10 14, 17 10, 26 11 C25 19, 20 25, 11 25 Z" fill="#15803D"/>' +
      '<path d="M11 24 C15 20, 19 16, 24 12.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>',

    // Walton Hi-Tech — blue dynamic wing emblem
    'Walton Hi-Tech':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="1"/>' +
      '<path d="M8.5 13 L13 24 L18 15 L23 24 L27.5 13" fill="none" stroke="#0369A1" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="18" cy="10.5" r="2" fill="#0284C7"/>',

    // ACI Limited — blue triangular prism emblem
    'ACI Limited':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1"/>' +
      '<polygon points="18,9 27,25 9,25" fill="#1D4ED8"/>' +
      '<polygon points="18,15 22.5,23 13.5,23" fill="#FFFFFF"/>',

    // Eastern Bank — cyan/gold horizon wave
    'Eastern Bank':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#A5F3FC" stroke-width="1"/>' +
      '<circle cx="18" cy="15.5" r="5" fill="#F59E0B"/>' +
      '<path d="M8.5 21 C12 18.5, 15 23.5, 18.5 21 C22 18.5, 25 23.5, 27.5 21 V26 C24.5 28.5 11.5 28.5 8.5 26 Z" fill="#0E7490"/>',

    // Beximco Group — geometric slate hexagon cube
    'Beximco Group':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>' +
      '<polygon points="18,8.5 26,13 26,23 18,27.5 10,23 10,13" fill="#1E293B"/>' +
      '<path d="M18 8.5 V18 M18 18 L26 13 M18 18 L10 13" stroke="#FFFFFF" stroke-width="1.6"/>',

    // Pathao — crimson speed arrow emblem
    'Pathao Limited':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FECDD3" stroke-width="1"/>' +
      '<circle cx="18" cy="18" r="11.5" fill="#E11D48"/>' +
      '<path d="M13 21 L22 14 M16.5 13.5 L22.5 13.5 L21 19.5" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',

    // ShopUp — orange commerce bag + growth arrow
    'ShopUp':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FED7AA" stroke-width="1"/>' +
      '<rect x="11" y="14" width="14" height="12" rx="2.5" fill="#EA580C"/>' +
      '<path d="M14.5 14 V12 C14.5 10 21.5 10 21.5 12 V14" fill="none" stroke="#EA580C" stroke-width="2"/>' +
      '<path d="M18 22 V17 M15.5 19.5 L18 17 L20.5 19.5" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',

    // Renata — emerald healthcare cross hexagon
    'Renata Limited':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#A7F3D0" stroke-width="1"/>' +
      '<polygon points="18,9 25.5,13.5 25.5,22.5 18,27 10.5,22.5 10.5,13.5" fill="#047857"/>' +
      '<path d="M18 13.5 V22.5 M13.5 18 H22.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>',

    // Berger Paints — vibrant multi-color paint drop ribbon
    'Berger Paints BD':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BFDBFE" stroke-width="1"/>' +
      '<path d="M18 9 C18 9 25 16.5 25 21 C25 24.8 21.8 27 18 27 C14.2 27 11 24.8 11 21 C11 16.5 18 9 18 9 Z" fill="#2563EB"/>' +
      '<path d="M14 21.5 C14.5 23.5 16.2 24.5 18 24.5" stroke="#FACC15" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="20.5" cy="18.5" r="1.8" fill="#EF4444"/>',

    // BSRM Steels — crimson structural steel beam
    'BSRM Steels':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FECACA" stroke-width="1"/>' +
      '<rect x="10" y="10.5" width="16" height="3.2" rx="1" fill="#991B1B"/>' +
      '<rect x="16" y="13.5" width="4" height="9" fill="#DC2626"/>' +
      '<rect x="10" y="22.3" width="16" height="3.2" rx="1" fill="#991B1B"/>',

    // Apex Footwear — charcoal twin mountain peak mark
    'Apex Footwear':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#D4D4D8" stroke-width="1"/>' +
      '<path d="M9.5 24 L16 11 L21 20 L23.5 16 L27 24 Z" fill="#18181B"/>' +
      '<polygon points="16,11 18.4,15.8 13.6,15.8" fill="#C82027"/>',

    // Meghna Group — teal twin river wave crest
    'Meghna Group':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#99F6E4" stroke-width="1"/>' +
      '<circle cx="18" cy="18" r="11.5" fill="#0F766E"/>' +
      '<path d="M10 17 C13 13.5, 16 20.5, 19 17 C21.5 14, 24 18.5, 26 16.5" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M10.5 21.5 C13.5 18.5, 16.5 24.5, 19.5 21.5 C22 19, 24 22.5, 25.5 21" fill="none" stroke="#CCFBF1" stroke-width="1.8" stroke-linecap="round"/>',

    // Marico — sky-blue radiant sun & arc
    'Marico Bangladesh':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="1"/>' +
      '<circle cx="18" cy="16" r="5" fill="#0284C7"/>' +
      '<path d="M10 23.5 C13.5 19.5, 22.5 19.5, 26 23.5" fill="none" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round"/>',

    // Chaldal — golden amber fresh leaf & basket
    'Chaldal Limited':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FDE68A" stroke-width="1"/>' +
      '<path d="M11 16 H25 L23 25 H13 Z" fill="#D97706"/>' +
      '<path d="M15 16 C15 12, 18 10, 21 11.5 C20 14, 18 15.5, 15 16 Z" fill="#16A34A"/>',

    // Nestle — warm charcoal branch & nest arc
    'Nestle Bangladesh':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#D4D4D8" stroke-width="1"/>' +
      '<path d="M10 21 C12 25.5, 24 25.5, 26 21 Z" fill="#374151"/>' +
      '<circle cx="15" cy="16.5" r="2.6" fill="#6B7280"/><circle cx="21" cy="16.5" r="2.6" fill="#9CA3AF"/>' +
      '<line x1="9" y1="21" x2="27" y2="21" stroke="#18181B" stroke-width="1.8" stroke-linecap="round"/>',

    // Standard Chartered — iconic green & blue intertwined S-ribbon
    'Standard Chartered BD':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#BBF7D0" stroke-width="1"/>' +
      '<path d="M13 13 C17 9.5, 23 11, 22 15.5 C21 19, 14 17.5, 13.5 21.5" fill="none" stroke="#0072AA" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M23 22.5 C19 26.5, 13 24.5, 14 20 C15 16.5, 22 18, 22.5 14" fill="none" stroke="#21AA47" stroke-width="3.2" stroke-linecap="round"/>',

    // Olympic Industries — interlocking twin rings emblem
    'Olympic Industries':
      '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#FED7AA" stroke-width="1"/>' +
      '<circle cx="14.5" cy="18" r="5.5" fill="none" stroke="#C82027" stroke-width="2.4"/>' +
      '<circle cx="21.5" cy="18" r="5.5" fill="none" stroke="#B45309" stroke-width="2.4"/>'
  };

  function companyLogoCircle(companyName, size) {
    var s = size || 32;
    var name = companyName || 'Independent';
    var inner = COMPANY_LOGO_SVGS[name];
    if (!inner) {
      // Crisp corporate building emblem for any custom-entered company
      inner =
        '<circle cx="18" cy="18" r="17" fill="#FFFFFF" stroke="#D1D5DB" stroke-width="1"/>' +
        '<rect x="11" y="10" width="9" height="16" rx="1.5" fill="#27272A"/>' +
        '<rect x="20" y="15" width="5" height="11" rx="1" fill="#C82027"/>' +
        '<rect x="13" y="12.5" width="2" height="2" fill="#FFFFFF"/><rect x="16" y="12.5" width="2" height="2" fill="#FFFFFF"/>' +
        '<rect x="13" y="16.5" width="2" height="2" fill="#FFFFFF"/><rect x="16" y="16.5" width="2" height="2" fill="#FFFFFF"/>' +
        '<rect x="13" y="20.5" width="2" height="2" fill="#FFFFFF"/><rect x="16" y="20.5" width="2" height="2" fill="#FFFFFF"/>';
    }
    return '<span class="entity-circle-avatar" style="width:' + s + 'px;height:' + s + 'px;" title="' + window.SIPCRM.Store.escapeHtml(name) + '">' +
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 36 36" aria-hidden="true">' + inner + '</svg>' +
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
