/* ==========================================================================
   IDLC SIP Workspace — Sidebar Navigation, Breadcrumbs, Global Search,
   Notifications, Role Switcher & Interactive 16-Step Demo Guide
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  var NAV_GROUPS = [
    {
      label: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview', icon: 'overview' },
        { id: 'my-leads', label: 'My Leads', icon: 'userCheck' },
        { id: 'all-leads', label: 'All Leads', icon: 'users' },
        { id: 'pipeline', label: 'Pipeline', icon: 'kanban' },
        { id: 'followups', label: 'Follow-ups', icon: 'calendar', counterKey: 'overdueTasks' },
        { id: 'activities', label: 'Activities', icon: 'activity' }
      ]
    },
    {
      label: 'Intelligence',
      items: [
        { id: 'momentum', label: 'SIP Momentum Engine', icon: 'momentum', counterKey: 'atRiskLeads' },
        { id: 'trustlens', label: 'SIP TrustLens', icon: 'trustlens', counterKey: 'trustLensAlerts' },
        { id: 'campaign-intelligence', label: 'Campaign Intelligence', icon: 'radar' }
      ]
    },
    {
      label: 'Marketing',
      items: [
        { id: 'landing-pages', label: 'Landing Page Builder', icon: 'layout' },
        { id: 'email-campaigns', label: 'Email Campaigns', icon: 'mail' },
        { id: 'poster-library', label: 'Poster Library', icon: 'image' }
      ]
    },
    {
      label: 'Management',
      items: [
        { id: 'sales-team', label: 'Sales Team', icon: 'briefcase', roles: ['sales_manager', 'admin'] },
        { id: 'reports', label: 'Reports & Analytics', icon: 'barChart' },
        { id: 'settings', label: 'Settings', icon: 'settings' }
      ]
    }
  ];

  var ROUTE_TITLES = {
    'overview': { group: 'Workspace', title: 'Overview' },
    'my-leads': { group: 'Workspace', title: 'My Leads' },
    'all-leads': { group: 'Workspace', title: 'All Leads' },
    'pipeline': { group: 'Workspace', title: 'Pipeline' },
    'followups': { group: 'Workspace', title: 'Follow-ups' },
    'activities': { group: 'Workspace', title: 'Activities' },
    'momentum': { group: 'Intelligence', title: 'SIP Momentum Engine' },
    'trustlens': { group: 'Intelligence', title: 'SIP TrustLens' },
    'campaign-intelligence': { group: 'Intelligence', title: 'Campaign Intelligence' },
    'landing-pages': { group: 'Marketing', title: 'Landing Page Builder' },
    'email-campaigns': { group: 'Marketing', title: 'Email Campaigns' },
    'poster-library': { group: 'Marketing', title: 'Poster Library' },
    'sales-team': { group: 'Management', title: 'Sales Team' },
    'reports': { group: 'Management', title: 'Reports & Analytics' },
    'settings': { group: 'Management', title: 'Settings' },
    'lead-detail': { group: 'Workspace', title: 'Investor Record' }
  };

  var DEMO_JOURNEY = [
    { step: 1, title: 'Review the Executive Dashboard', desc: 'Inspect KPIs, conversion funnel, and potential vs. activated monthly SIP contributions.', route: 'overview' },
    { step: 2, title: 'Switch between Table and Pipeline views', desc: 'Use the segmented toggle on All Leads to see the exact same filtered dataset in Table or Kanban format.', route: 'all-leads' },
    { step: 3, title: 'Open Rahim Ahmed\'s Investor Record', desc: 'Inspect his profile, explainable priority badge, and ৳5,000 monthly SIP intent.', route: 'lead-detail', param: 'LD-1001' },
    { step: 4, title: 'Inspect the 11-Stage Investor Journey', desc: 'Open the Investor Journey tab on Rahim Ahmed to see why his KYC milestone is overdue.', route: 'lead-detail', param: 'LD-1001', subtab: 'journey' },
    { step: 5, title: 'Analyze a conversation in SIP TrustLens', desc: 'Load Rahim Ahmed\'s English sample (or Bengali / Banglish) and run Demo AI analysis.', route: 'trustlens', subtab: 'analysis' },
    { step: 6, title: 'Inspect evidence-linked misunderstanding', desc: 'See the exact highlighted transcript quote ("guaranteed to grow"), KB reference, and human review actions.', route: 'trustlens', subtab: 'analysis' },
    { step: 7, title: 'Create a follow-up from the AI suggestion', desc: 'Click "Create Follow-up" on the finding and copy a compliance-safe WhatsApp response.', route: 'trustlens', subtab: 'analysis' },
    { step: 8, title: 'Open Campaign Confusion Radar', desc: 'Review aggregated campaign confusion signals (42% on Campaign A) with sample-size safeguards.', route: 'trustlens', subtab: 'radar' },
    { step: 9, title: 'Open SIP Momentum Engine', desc: 'Inspect stalled onboarding aging, recovery rules, and the Recovery Queue.', route: 'momentum' },
    { step: 10, title: 'Recover Rahim Ahmed\'s stalled KYC milestone', desc: 'Click "Create Recovery Task" on Rahim\'s card to trigger RULE 2 and log the task.', route: 'momentum' },
    { step: 11, title: 'Mark Rahim\'s KYC milestone complete', desc: 'Click "Mark Milestone Complete" and watch his journey advance toward Mandate Pending.', route: 'momentum' },
    { step: 12, title: 'Verify live updates on Overview', desc: 'Return to Overview to verify KPI counters, funnel counts, and recent activities updated.', route: 'overview' },
    { step: 13, title: 'Open Landing Page Builder', desc: 'Customize a template, preview Desktop vs. Mobile, and test the illustrative SIP calculator.', route: 'landing-pages' },
    { step: 14, title: 'Submit a new investor lead from preview', desc: 'Fill out the live capture form inside the landing page preview and submit.', route: 'landing-pages' },
    { step: 15, title: 'Confirm the new lead in All Leads', desc: 'Verify immediate visibility, automatic rule-based assignment, and activity logging.', route: 'all-leads' },
    { step: 16, title: 'Inspect Reports & Analytics', desc: 'Filter reports live and compare potential intent vs. confirmed activated monthly SIP.', route: 'reports' }
  ];

  function getCounters(state) {
    var today = window.SIPCRM.Store.todayISO();
    var overdueTasks = state.tasks.filter(function (t) {
      return t.status !== 'Completed' && t.dueDate && t.dueDate < today;
    }).length;
    var atRiskLeads = state.leads.filter(function (l) {
      return window.SIPCRM.Store.isLeadAtRisk(l, state);
    }).length;
    var trustLensAlerts = state.leads.filter(function (l) {
      return l.trustLensAlert === 'Needs Clarification';
    }).length;
    return {
      overdueTasks: overdueTasks,
      atRiskLeads: atRiskLeads,
      trustLensAlerts: trustLensAlerts
    };
  }

  function renderSidebar(currentRoute) {
    var state = window.SIPCRM.Store.getState();
    var nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    var counters = getCounters(state);
    var html = '';

    NAV_GROUPS.forEach(function (group) {
      var visibleItems = group.items.filter(function (item) {
        if (!item.roles) return true;
        return item.roles.indexOf(state.activeRole) !== -1;
      });
      if (!visibleItems.length) return;

      html += '<div class="nav-group">';
      html += '<div class="nav-group-label">' + group.label + '</div>';
      html += '<ul class="nav-list">';
      visibleItems.forEach(function (item) {
        var isActive = currentRoute === item.id || (currentRoute === 'lead-detail' && item.id === 'all-leads');
        var count = item.counterKey ? counters[item.counterKey] : 0;
        var counterClass = item.counterKey === 'overdueTasks' || item.counterKey === 'atRiskLeads' ? 'is-alert' : 'is-warn';
        html += '<li>' +
          '<button type="button" class="nav-item ' + (isActive ? 'active' : '') + '" data-route="' + item.id + '" title="' + item.label + '">' +
          '  <span class="nav-item-icon">' + window.SIPCRM.UI.icon(item.icon, 17) + '</span>' +
          '  <span class="nav-item-label">' + item.label + '</span>' +
          (count > 0 ? '<span class="nav-counter ' + counterClass + '">' + count + '</span>' : '') +
          '</button>' +
          '</li>';
      });
      html += '</ul></div>';
    });

    nav.innerHTML = html;

    // Bind clicks
    nav.querySelectorAll('[data-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var route = btn.getAttribute('data-route');
        closeMobileNav();
        window.SIPCRM.App.navigate(route);
      });
    });
  }

  function renderBreadcrumbs(currentRoute, param) {
    var el = document.getElementById('breadcrumbs');
    if (!el) return;
    var state = window.SIPCRM.Store.getState();
    var info = ROUTE_TITLES[currentRoute] || { group: 'Workspace', title: 'Overview' };
    var parts = [
      '<button type="button" class="breadcrumb-link" data-bc-route="overview">IDLC SIP</button>',
      '<span aria-hidden="true">' + window.SIPCRM.UI.icon('chevronRight', 13) + '</span>',
      '<span class="text-muted">' + info.group + '</span>',
      '<span aria-hidden="true">' + window.SIPCRM.UI.icon('chevronRight', 13) + '</span>'
    ];

    if (currentRoute === 'lead-detail' && param) {
      var lead = state.leads.find(function (l) { return l.id === param; });
      parts.push('<button type="button" class="breadcrumb-link" data-bc-route="all-leads">All Leads</button>');
      parts.push('<span aria-hidden="true">' + window.SIPCRM.UI.icon('chevronRight', 13) + '</span>');
      parts.push('<span class="breadcrumb-current">' + window.SIPCRM.Store.escapeHtml(lead ? lead.name + ' (' + lead.id + ')' : param) + '</span>');
    } else {
      parts.push('<span class="breadcrumb-current">' + info.title + '</span>');
    }

    el.innerHTML = parts.join('');
    el.querySelectorAll('[data-bc-route]').forEach(function (b) {
      b.onclick = function () {
        window.SIPCRM.App.navigate(b.getAttribute('data-bc-route'));
      };
    });
  }

  function renderTopbarMeta() {
    var state = window.SIPCRM.Store.getState();
    var roleSelect = document.getElementById('role-switcher');
    if (roleSelect && roleSelect.value !== state.activeRole) {
      roleSelect.value = state.activeRole;
    }

    var profile = state.roleProfiles[state.activeRole] || state.roleProfiles.sales_manager;
    var avatar = document.getElementById('profile-avatar');
    var nameEl = document.getElementById('profile-btn-name');
    if (avatar) avatar.textContent = profile.initials;
    if (nameEl) nameEl.textContent = profile.name;

    var unread = state.notifications.filter(function (n) { return !n.read; }).length;
    var badge = document.getElementById('notifications-count');
    if (badge) {
      badge.textContent = unread;
      badge.hidden = unread === 0;
    }
  }

  function renderNotificationsPopover() {
    var pop = document.getElementById('notifications-popover');
    if (!pop) return;
    var state = window.SIPCRM.Store.getState();

    var itemsHtml = state.notifications.length ? state.notifications.map(function (n) {
      var dotColor = n.type === 'danger' ? 'var(--color-danger)' : (n.type === 'warning' ? 'var(--color-warning)' : 'var(--color-accent)');
      return '<button type="button" class="popover-item ' + (n.read ? '' : 'unread') + '" data-ntf-id="' + n.id + '">' +
        '<span class="health-dot" style="background:' + dotColor + ';margin-top:6px;flex-shrink:0;"></span>' +
        '<div class="flex-1">' +
        '  <div class="text-sm fw-500 text-strong">' + window.SIPCRM.Store.escapeHtml(n.title) + '</div>' +
        '  <div class="text-xs text-secondary mt-1">' + window.SIPCRM.Store.escapeHtml(n.detail) + '</div>' +
        '  <div class="text-xs text-muted mono mt-1">' + window.SIPCRM.Store.formatDateTime(n.createdAt) + '</div>' +
        '</div>' +
        '</button>';
    }).join('') : '<div class="card-body text-center text-sm text-muted">No active notifications</div>';

    pop.innerHTML =
      '<div class="popover-header">' +
      '  <span class="text-sm fw-600 text-strong">Notifications</span>' +
      '  <button type="button" class="btn btn-ghost btn-sm" id="mark-all-read-btn">Mark all read</button>' +
      '</div>' +
      '<div class="popover-body">' + itemsHtml + '</div>';

    var markAll = pop.querySelector('#mark-all-read-btn');
    if (markAll) {
      markAll.onclick = function () {
        state.notifications.forEach(function (n) { n.read = true; });
        window.SIPCRM.Store.saveState(state);
        pop.hidden = true;
      };
    }

    pop.querySelectorAll('[data-ntf-id]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-ntf-id');
        var ntf = state.notifications.find(function (x) { return x.id === id; });
        if (ntf) {
          ntf.read = true;
          window.SIPCRM.Store.saveState(state);
          pop.hidden = true;
          if (ntf.route === 'lead-detail' && ntf.leadId) {
            window.SIPCRM.App.navigate('lead-detail', ntf.leadId);
          } else {
            window.SIPCRM.App.navigate(ntf.route || 'overview');
          }
        }
      };
    });
  }

  function renderProfilePopover() {
    var pop = document.getElementById('profile-popover');
    if (!pop) return;
    var state = window.SIPCRM.Store.getState();
    var profile = state.roleProfiles[state.activeRole] || state.roleProfiles.sales_manager;

    pop.innerHTML =
      '<div class="popover-header" style="flex-direction:column;align-items:flex-start;gap:2px;">' +
      '  <div class="text-sm fw-600 text-strong">' + window.SIPCRM.Store.escapeHtml(profile.name) + '</div>' +
      '  <div class="text-xs text-muted">' + window.SIPCRM.Store.escapeHtml(profile.title) + '</div>' +
      '</div>' +
      '<div style="padding:6px;">' +
      '  <button type="button" class="nav-item" style="color:var(--color-text-strong);" id="profile-go-settings">' + window.SIPCRM.UI.icon('settings', 15) + '<span>Workspace Settings</span></button>' +
      '  <button type="button" class="nav-item" style="color:var(--color-text-strong);" id="profile-open-guide">' + window.SIPCRM.UI.icon('book', 15) + '<span>Open Demo Guide</span></button>' +
      '  <button type="button" class="nav-item" style="color:var(--color-danger-ink);" id="profile-reset-demo">' + window.SIPCRM.UI.icon('refresh', 15) + '<span>Reset Demo Data</span></button>' +
      '</div>';

    pop.querySelector('#profile-go-settings').onclick = function () {
      pop.hidden = true;
      window.SIPCRM.App.navigate('settings');
    };
    pop.querySelector('#profile-open-guide').onclick = function () {
      pop.hidden = true;
      openDemoGuideModal();
    };
    pop.querySelector('#profile-reset-demo').onclick = function () {
      pop.hidden = true;
      window.SIPCRM.UI.confirmDialog({
        title: 'Reset demo data',
        message: 'This will restore all 34 demo leads (including Rahim Ahmed\'s stalled KYC scenario), tasks, campaigns, and settings to their original presentation state.',
        confirmLabel: 'Reset Demo Data',
        danger: true,
        onConfirm: function () {
          window.SIPCRM.Store.resetDemoData();
          window.SIPCRM.UI.toast('Demo workspace restored to original presentation state.', 'success');
          window.SIPCRM.App.navigate('overview');
        }
      });
    };
  }

  function handleGlobalSearch(query) {
    var resultsEl = document.getElementById('global-search-results');
    if (!resultsEl) return;
    var q = (query || '').trim().toLowerCase();
    if (!q) {
      resultsEl.hidden = true;
      return;
    }

    var state = window.SIPCRM.Store.getState();
    var matchedLeads = state.leads.filter(function (l) {
      return l.name.toLowerCase().indexOf(q) !== -1 ||
        l.id.toLowerCase().indexOf(q) !== -1 ||
        l.phone.toLowerCase().indexOf(q) !== -1 ||
        l.email.toLowerCase().indexOf(q) !== -1 ||
        l.stage.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 6);

    var matchedCampaigns = state.campaigns.filter(function (c) {
      return c.name.toLowerCase().indexOf(q) !== -1 || c.id.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 3);

    var matchedRoutes = Object.keys(ROUTE_TITLES).filter(function (k) {
      return k !== 'lead-detail' && ROUTE_TITLES[k].title.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 4);

    if (!matchedLeads.length && !matchedCampaigns.length && !matchedRoutes.length) {
      resultsEl.innerHTML = '<div class="card-body compact text-sm text-muted text-center">No matching leads, campaigns, or modules</div>';
      resultsEl.hidden = false;
      return;
    }

    var html = '';
    if (matchedLeads.length) {
      html += '<div class="search-result-group">Leads</div>';
      matchedLeads.forEach(function (l) {
        html += '<button type="button" class="search-result-item" data-gs-lead="' + l.id + '">' +
          '<div><div class="text-sm fw-500 text-strong">' + window.SIPCRM.Store.escapeHtml(l.name) + ' <span class="mono text-xs text-muted">' + l.id + '</span></div>' +
          '<div class="text-xs text-muted">' + window.SIPCRM.Store.escapeHtml(l.phone) + ' · ' + window.SIPCRM.Store.formatBDT(l.monthlyIntent) + '/mo</div></div>' +
          window.SIPCRM.UI.stageBadge(l.stage) +
          '</button>';
      });
    }
    if (matchedCampaigns.length) {
      html += '<div class="search-result-group">Campaigns</div>';
      matchedCampaigns.forEach(function (c) {
        html += '<button type="button" class="search-result-item" data-gs-route="email-campaigns">' +
          '<div class="text-sm fw-500 text-strong">' + window.SIPCRM.Store.escapeHtml(c.name) + '</div>' +
          '<span class="badge badge-neutral">' + window.SIPCRM.Store.escapeHtml(c.status) + '</span>' +
          '</button>';
      });
    }
    if (matchedRoutes.length) {
      html += '<div class="search-result-group">Modules</div>';
      matchedRoutes.forEach(function (r) {
        html += '<button type="button" class="search-result-item" data-gs-route="' + r + '">' +
          '<div class="text-sm text-strong">' + ROUTE_TITLES[r].title + '</div>' +
          '<span class="text-xs text-muted">' + ROUTE_TITLES[r].group + '</span>' +
          '</button>';
      });
    }

    resultsEl.innerHTML = html;
    resultsEl.hidden = false;

    resultsEl.querySelectorAll('[data-gs-lead]').forEach(function (btn) {
      btn.onclick = function () {
        resultsEl.hidden = true;
        document.getElementById('global-search-input').value = '';
        window.SIPCRM.App.navigate('lead-detail', btn.getAttribute('data-gs-lead'));
      };
    });
    resultsEl.querySelectorAll('[data-gs-route]').forEach(function (btn) {
      btn.onclick = function () {
        resultsEl.hidden = true;
        document.getElementById('global-search-input').value = '';
        window.SIPCRM.App.navigate(btn.getAttribute('data-gs-route'));
      };
    });
  }

  function openDemoGuideModal() {
    var listHtml = DEMO_JOURNEY.map(function (s) {
      return '<div class="demo-step-item">' +
        '<div class="flex items-start gap-3">' +
        '  <span class="demo-step-num">' + s.step + '</span>' +
        '  <div>' +
        '    <div class="text-sm fw-500 text-strong">' + s.title + '</div>' +
        '    <div class="text-xs text-secondary mt-1">' + s.desc + '</div>' +
        '  </div>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-demo-jump="' + s.step + '">Go</button>' +
        '</div>';
    }).join('');

    window.SIPCRM.UI.openModal({
      title: 'Live Presentation Demo Guide',
      subtitle: '16-step walkthrough highlighting SIP Momentum Engine, SIP TrustLens, and end-to-end lead activation',
      size: 'lg',
      bodyHtml:
        '<div class="notice-banner teal mb-4">' +
        window.SIPCRM.UI.icon('info', 16) +
        '<div class="text-xs">Featured live scenario: <strong>Rahim Ahmed (LD-1001)</strong> — ৳5,000 monthly SIP intent, stalled in KYC Pending for 4 days, with an unreviewed TrustLens guaranteed-return misconception.</div>' +
        '</div>' +
        '<div class="card">' + listHtml + '</div>',
      footerHtml:
        '<button type="button" class="btn btn-danger-outline" id="demo-reset-btn">' + window.SIPCRM.UI.icon('refresh', 14) + ' Reset Demo to Start</button>' +
        '<button type="button" class="btn btn-primary" id="demo-close-btn">Close Guide</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#demo-close-btn').onclick = close;
        dialog.querySelector('#demo-reset-btn').onclick = function () {
          close();
          window.SIPCRM.Store.resetDemoData();
          window.SIPCRM.UI.toast('Demo data reset to clean initial presentation state.', 'success');
          window.SIPCRM.App.navigate('overview');
        };
        dialog.querySelectorAll('[data-demo-jump]').forEach(function (btn) {
          btn.onclick = function () {
            var idx = Number(btn.getAttribute('data-demo-jump')) - 1;
            var item = DEMO_JOURNEY[idx];
            close();
            if (item) {
              window.SIPCRM.App.navigate(item.route, item.param, item.subtab);
            }
          };
        });
      }
    });
  }

  function closeMobileNav() {
    var shell = document.getElementById('app-shell');
    if (shell) shell.classList.remove('mobile-nav-open');
  }

  function getRouteLabel(route, param) {
    if (route === 'lead-detail' && param) {
      var st = window.SIPCRM.Store.getState();
      var lead = st.leads.find(function (l) { return l.id === param; });
      return lead ? lead.name : 'Investor Record';
    }
    return (ROUTE_TITLES[route] && ROUTE_TITLES[route].title) || 'Overview';
  }

  function updateBackButton() {
    var btn = document.getElementById('topbar-back-btn');
    if (!btn || !window.SIPCRM.App) return;
    var prev = window.SIPCRM.App.getPreviousEntry();
    if (prev) {
      var prevLabel = getRouteLabel(prev.route, prev.param);
      btn.disabled = false;
      btn.title = 'Back to ' + prevLabel;
      btn.setAttribute('aria-label', 'Back to ' + prevLabel);
    } else {
      btn.disabled = true;
      btn.title = 'Already on Overview';
      btn.setAttribute('aria-label', 'Go back');
    }
  }

  function initShellEvents() {
    var shell = document.getElementById('app-shell');
    var toggleBtn = document.getElementById('sidebar-toggle');
    var backBtn = document.getElementById('topbar-back-btn');
    var backdrop = document.getElementById('sidebar-backdrop');
    var roleSelect = document.getElementById('role-switcher');
    var ntfBtn = document.getElementById('notifications-btn');
    var ntfPop = document.getElementById('notifications-popover');
    var profBtn = document.getElementById('profile-btn');
    var profPop = document.getElementById('profile-popover');
    var searchInput = document.getElementById('global-search-input');
    var searchResults = document.getElementById('global-search-results');
    var demoBtn = document.getElementById('demo-guide-btn');

    if (backBtn) {
      backBtn.addEventListener('click', function () {
        window.SIPCRM.App.goBack();
      });
    }

    var state = window.SIPCRM.Store.getState();
    if (state.sidebarCollapsed && window.innerWidth > 960) {
      shell.classList.add('sidebar-collapsed');
    }

    toggleBtn.addEventListener('click', function () {
      if (window.innerWidth <= 960) {
        shell.classList.toggle('mobile-nav-open');
      } else {
        shell.classList.toggle('sidebar-collapsed');
        var s = window.SIPCRM.Store.getState();
        s.sidebarCollapsed = shell.classList.contains('sidebar-collapsed');
        window.SIPCRM.Store.saveState(s, true);
      }
    });

    backdrop.addEventListener('click', closeMobileNav);

    roleSelect.addEventListener('change', function () {
      var s = window.SIPCRM.Store.getState();
      s.activeRole = roleSelect.value;
      window.SIPCRM.Store.saveState(s);
      var roleLabel = roleSelect.options[roleSelect.selectedIndex].text;
      window.SIPCRM.UI.toast('Switched active view to ' + roleLabel + '.', 'info');
      window.SIPCRM.App.rerenderCurrent();
    });

    ntfBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      profPop.hidden = true;
      var willShow = ntfPop.hidden;
      if (willShow) renderNotificationsPopover();
      ntfPop.hidden = !willShow;
      ntfBtn.setAttribute('aria-expanded', String(willShow));
    });

    profBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      ntfPop.hidden = true;
      var willShow = profPop.hidden;
      if (willShow) renderProfilePopover();
      profPop.hidden = !willShow;
      profBtn.setAttribute('aria-expanded', String(willShow));
    });

    demoBtn.addEventListener('click', openDemoGuideModal);

    searchInput.addEventListener('input', function () {
      handleGlobalSearch(searchInput.value);
    });
    searchInput.addEventListener('focus', function () {
      if (searchInput.value.trim()) handleGlobalSearch(searchInput.value);
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#notifications-btn') && !e.target.closest('#notifications-popover')) {
        ntfPop.hidden = true;
      }
      if (!e.target.closest('#profile-btn') && !e.target.closest('#profile-popover')) {
        profPop.hidden = true;
      }
      if (!e.target.closest('.topbar-center')) {
        searchResults.hidden = true;
      }
    });

    // Keyboard shortcuts: '/' focuses global search, 'Escape' closes modals/popovers
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape') {
        ntfPop.hidden = true;
        profPop.hidden = true;
        searchResults.hidden = true;
        window.SIPCRM.UI.closeModal();
      }
    });
  }

  window.SIPCRM.Nav = {
    initShellEvents: initShellEvents,
    renderSidebar: renderSidebar,
    renderBreadcrumbs: renderBreadcrumbs,
    renderTopbarMeta: renderTopbarMeta,
    updateBackButton: updateBackButton,
    getRouteLabel: getRouteLabel,
    openDemoGuideModal: openDemoGuideModal
  };
})();
