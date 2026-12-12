/* ==========================================================================
   IDLC SIP Workspace — Role-Aware Sidebar Navigation, Breadcrumbs, Back Nav,
   Notifications, Demo View Switcher & Comprehensive Step-by-Step Demo Guide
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
        { id: 'sales-team', label: 'Sales Team', icon: 'briefcase' },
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
    'lead-detail': { group: 'Workspace', title: 'Investor Profile' }
  };

  /* Comprehensive, Point-by-Point Interactive Demo Walkthrough */
  var DEMO_CHAPTERS = [
    {
      num: '01',
      title: 'Role-Based Access Control (Demo View Switcher)',
      route: 'overview',
      summary: 'Starts in Administrator mode with full access. Switch roles in the top-right "Demo View" control to experience live permission changes.',
      actions: [
        '<strong>Why Demo View exists:</strong> In a live deployment, each employee\'s role is assigned automatically at login. For this interactive assessment, the top-right Demo View selector lets reviewers preview every role without logging in and out.',
        'Switch to <strong>Sales Representative</strong>: Sidebar hides All Leads, Marketing tools, Sales Team, and Settings; Overview, Pipeline, Follow-ups, Momentum, and TrustLens scope strictly to Sales Executive 01\'s assigned leads.',
        'Switch to <strong>Sales Manager</strong>: Sees Team Dashboard, All Leads, Pipeline, Sales Team management, View-only Marketing tools, and limited Settings.',
        'Switch to <strong>Marketing Manager</strong>: Sees Marketing Overview, Limited read-only All Leads, Momentum Insights only, TrustLens Campaign Confusion Radar, and full Marketing management.',
        'Switch back to <strong>Administrator</strong> for the complete end-to-end walkthrough below.'
      ]
    },
    {
      num: '02',
      title: 'Executive Overview Dashboard',
      route: 'overview',
      summary: 'Review acquisition volume, follow-up workload, stalled onboarding risk, and the strict separation between unconfirmed SIP intent and confirmed monthly activations.',
      actions: [
        'Inspect all <strong>8 KPI cards</strong> — hover the info icon on any card for metric definitions, and click any card to jump directly to its underlying screen.',
        'Notice <strong>Potential Monthly SIP</strong> (unconfirmed stated intent) vs. <strong>Activated Monthly SIP</strong> (confirmed recurring monthly debits only).',
        'Switch the <strong>Lead acquisition trend</strong> chart between <strong>7d / 30d / 90d</strong>, and review the Conversion Funnel, Source Distribution donut, Sales Rep performance, and Follow-up activity trends.',
        'Use top buttons to <strong>Add Lead</strong>, <strong>Import Leads (CSV)</strong>, or <strong>Create Follow-up</strong> directly from Overview.'
      ]
    },
    {
      num: '03',
      title: 'Lead Management, Table/Pipeline Switch & Company Context',
      route: 'all-leads',
      summary: 'Manage all 34 realistic Bangladeshi retail investor leads associated with local employers/companies in either Table View or drag-and-drop Pipeline View.',
      actions: [
        'Click <strong>Table View</strong> and <strong>Pipeline View</strong> in the fixed toggle bar — both operate on the exact same live filtered list with zero position shift.',
        'Type in the live <strong>Search</strong> box (name, company, ID, phone, email), combine dropdown filters, or click <strong>More Filters</strong> for date, intent range, follow-up status, at-risk, and campaign filters.',
        'Select multiple rows in Table View to run <strong>Bulk Assign</strong>, <strong>Bulk Stage Update</strong>, or <strong>Export CSV</strong>, or click <strong>Columns</strong> to customize visible table fields.',
        'In Pipeline View, drag any investor card across the <strong>12 stages</strong> (use <strong>Earlier Stages / Later Stages</strong> buttons to scroll smoothly). Moving straight to Active SIP or Lost prompts a safeguard confirmation.',
        'Click any <strong>Priority badge</strong> (Critical / High / Medium / Low) to inspect <strong>"Why this priority?"</strong> — transparent operational rules, never suitability scoring.',
        'Click <strong>anywhere on a table row or pipeline card</strong> to open that investor\'s full profile.'
      ]
    },
    {
      num: '04',
      title: 'Lead Capture & Duplicate Prevention',
      route: 'all-leads',
      summary: 'Capture a new retail SIP investor with employer company, Bangladeshi mobile validation, consent timestamp, and automatic duplicate checks.',
      actions: [
        'Click <strong>+ Add Lead</strong> and fill out Personal info, Company/Employer, Monthly SIP Intent (BDT), Horizon, Objective, and Assignment rule (Round-robin, Workload-based, or Manual).',
        'Test <strong>Duplicate Detection</strong> by entering Rahim Ahmed\'s phone (<code>+8801712345601</code>) — the form warns you immediately and lets you <strong>Open Existing</strong> or <strong>Update Existing Lead</strong> instead of creating duplicates.',
        'Submit a unique lead and verify immediate creation, assignment history audit, and appearance at the top of All Leads.'
      ]
    },
    {
      num: '05',
      title: 'Investor Profile & 11-Stage Onboarding Journey (Rahim Ahmed)',
      route: 'lead-detail',
      param: 'LD-1001',
      subtab: 'journey',
      summary: 'Open featured demo investor Rahim Ahmed (LD-1001 · Grameenphone · ৳5,000/mo intent · KYC Pending 4 days).',
      actions: [
        'Use the <strong>7 Quick Actions</strong> in the header: Call, Email, Add Note, Schedule Follow-up, Change Owner, Update Stage, and Open TrustLens.',
        'Explore all <strong>6 Profile Tabs</strong>: Overview (including company badge, consent timestamp, and assignment history), Activities, Investor Journey, SIP Momentum, TrustLens Intelligence, and Notes.',
        'Inspect the <strong>11-stage SIP Activation Rail</strong> on the Investor Journey tab showing exactly how sales stages stay separate from onboarding milestones.',
        'Use the top-left <strong>Back</strong> button anytime to return to the exact screen you came from.'
      ]
    },
    {
      num: '06',
      title: 'Follow-ups & Chronological Activity Log',
      route: 'followups',
      summary: 'Daily productivity hub for sales executives to stay on top of overdue, today, and upcoming investor outreach.',
      actions: [
        'Switch between <strong>Today</strong>, <strong>Overdue</strong>, <strong>Upcoming</strong>, <strong>Completed</strong>, and <strong>All Activities</strong>.',
        'On any task, click <strong>Complete</strong> (adds completion notes to the investor timeline), <strong>Snooze (+2 days)</strong>, <strong>Reschedule</strong>, or <strong>Reassign</strong>.',
        'Click <strong>+ Create Follow-up</strong> to schedule any of the 8 SIP task types (Phone Call, WhatsApp, KYC Assistance, Mandate Follow-up, First Installment Follow-up, etc.).'
      ]
    },
    {
      num: '07',
      title: 'Flagship Innovation 1 — SIP Momentum Engine',
      route: 'momentum',
      summary: 'Proactively detects stalled onboarding cases and drives them to confirmed first monthly SIP activation.',
      actions: [
        'Inspect the <strong>Recovery Queue</strong> highlighting Rahim Ahmed (KYC Pending 4d), Nusrat Jahan (Mandate Pending 5d), and Tanvir Hasan (First Installment payment failure).',
        'Click <strong>Create Recovery Task</strong> on Rahim Ahmed — RULE 2 logs a recovery task, assigns Sales Executive 01, updates the activity timeline, and persists automatically.',
        'Click <strong>Mark Milestone Complete</strong> on Rahim Ahmed and watch his onboarding advance to Mandate Pending while dashboard and queue counters update live.',
        'Test <strong>Assign Owner</strong> and <strong>Escalate</strong> (adds an unread manager alert to the topbar bell).',
        'Inspect the <strong>Onboarding Funnel & Aging</strong>, <strong>Recovery Rules (6 configurable rules)</strong>, and <strong>Momentum Insights</strong> tabs.'
      ]
    },
    {
      num: '08',
      title: 'Flagship Innovation 2 — TrustLens AI (Conversation Inbox First)',
      route: 'trustlens',
      subtab: 'analysis',
      summary: 'Starts directly in the CRM-connected Conversation Inbox (or Campaign Confusion Radar for Marketing Managers) so reps analyze existing investor interactions in one click.',
      actions: [
        'Start in the <strong>Conversation Inbox</strong> — only CRM leads with recorded interactions appear, with search, quick view pills (All / Unanalyzed / Analyzed / Needs Review), interaction-type, language, salesperson, date filters, sorting, and pagination.',
        'Click <strong>Rahim Ahmed (LD-1001 · English)</strong>, <strong>Nusrat Jahan (LD-1002 · Bengali)</strong>, or <strong>Tasnim Tabassum (LD-1009 · Banglish)</strong> to open their chronological Conversation Timeline.',
        'Select any individual interaction (e.g., Rahim\'s latest Unanalyzed Phone Call) and click <strong>Analyze Conversation with AI</strong> — only the selected conversation is analyzed while previous interactions remain separate and versioned.',
        'Inspect exact amber-highlighted transcript evidence, copy <strong>Simple / WhatsApp / Call Guide</strong> responses, and click <strong>Confirm</strong>, <strong>Dismiss</strong>, <strong>Needs Human Review</strong>, or <strong>Create Follow-up</strong>.',
        'Click <strong>+ Add Conversation</strong> anytime to log or upload a new TXT/CSV transcript, or explore <strong>Overview</strong>, <strong>Investor Understanding Map</strong>, <strong>Campaign Confusion Radar</strong>, <strong>Knowledge Base</strong>, and <strong>Review History</strong>.'
      ]
    },
    {
      num: '09',
      title: 'Marketing Suite — Landing Pages, Email Campaigns & Poster Library',
      route: 'landing-pages',
      summary: 'Create SIP lead-generation landing pages, consent-safe email campaigns, and promotional posters connected directly to the CRM.',
      actions: [
        '<strong>Landing Page Builder:</strong> Switch between 3 templates, edit headlines/theme/FAQs/fields, toggle <strong>Desktop / Mobile</strong> preview, and test the illustrative non-guaranteed SIP calculator.',
        '<strong>Live Lead Capture Test:</strong> Submit a new investor inside the Landing Page preview form — it validates BD mobile format, prevents duplicates, auto-assigns a rep, and immediately appears in <strong>All Leads</strong>.',
        '<strong>Email Campaigns:</strong> Run the <strong>5-step wizard</strong> (Details → Consent-checked Audience → 7 Templates → Live Visual Block Designer → Review & Simulate Send/Schedule/Test).',
        '<strong>Poster Library:</strong> Upload your own promotional poster image, preview full-size, rename, assign to a campaign, or click <strong>Use in Email</strong> / <strong>Use in Page</strong>.'
      ]
    },
    {
      num: '10',
      title: 'Sales Team, Reports & Settings',
      route: 'reports',
      summary: 'Monitor team execution, filter 10 management reports with CSV exports, configure rules, or reset demo data.',
      actions: [
        '<strong>Sales Team:</strong> Compare all 5 sales executives, open individual rep profiles, review overdue workload, and reassign leads.',
        '<strong>Reports & Analytics:</strong> Explore all 10 reports, filter live by Date Range, Source, Salesperson, Campaign, and Stage, compare Potential vs. Confirmed Activated SIP, and click <strong>Export Report CSV</strong>.',
        '<strong>Settings:</strong> Adjust Lead Priority weights, Assignment strategy, Follow-up timelines, and Recovery Rules (changes take effect live), or click <strong>Reset Demo Data</strong> anytime to restore the initial 34-lead presentation state.'
      ]
    }
  ];

  function getCounters(state) {
    var today = window.SIPCRM.Store.todayISO();
    var role = state.activeRole;
    var leads = role === 'sales_rep'
      ? state.leads.filter(function (l) { return l.assignedTo === state.activeUserId; })
      : state.leads;
    var tasks = role === 'sales_rep'
      ? state.tasks.filter(function (t) { return t.assignedTo === state.activeUserId; })
      : state.tasks;

    var overdueTasks = tasks.filter(function (t) {
      return t.status !== 'Completed' && t.dueDate && t.dueDate < today;
    }).length;
    var atRiskLeads = leads.filter(function (l) {
      return window.SIPCRM.Store.isLeadAtRisk(l, state);
    }).length;
    var trustLensAlerts = leads.filter(function (l) {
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
    var P = window.SIPCRM.Permissions;
    var nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    var counters = getCounters(state);
    var html = '';

    NAV_GROUPS.forEach(function (group) {
      var visibleItems = group.items.filter(function (item) {
        return P.canAccessRoute(state.activeRole, item.id);
      });
      if (!visibleItems.length) return;

      html += '<div class="nav-group">';
      html += '<div class="nav-group-label">' + group.label + '</div>';
      html += '<ul class="nav-list">';
      visibleItems.forEach(function (item) {
        var isActive = currentRoute === item.id || (currentRoute === 'lead-detail' && (item.id === 'all-leads' || (state.activeRole === 'sales_rep' && item.id === 'my-leads')));
        var count = item.counterKey ? counters[item.counterKey] : 0;
        var counterClass = item.counterKey === 'overdueTasks' || item.counterKey === 'atRiskLeads' ? 'is-alert' : 'is-warn';
        var showCounter = count > 0 && !(state.activeRole === 'marketing_manager' && item.id === 'momentum');
        html += '<li>' +
          '<button type="button" class="nav-item ' + (isActive ? 'active' : '') + '" data-route="' + item.id + '" title="' + item.label + '">' +
          '  <span class="nav-item-icon">' + window.SIPCRM.UI.icon(item.icon, 17) + '</span>' +
          '  <span class="nav-item-label">' + item.label + '</span>' +
          (showCounter ? '<span class="nav-counter ' + counterClass + '">' + count + '</span>' : '') +
          '</button>' +
          '</li>';
      });
      html += '</ul></div>';
    });

    nav.innerHTML = html;

    nav.querySelectorAll('[data-route]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var route = btn.getAttribute('data-route');
        closeMobileNav();
        if (route === 'trustlens') {
          window.SIPCRM.App.navigate('trustlens', null, 'default');
        } else {
          window.SIPCRM.App.navigate(route);
        }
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
      var listRoute = state.activeRole === 'sales_rep' ? 'my-leads' : 'all-leads';
      var listLabel = state.activeRole === 'sales_rep' ? 'My Leads' : 'All Leads';
      parts.push('<button type="button" class="breadcrumb-link" data-bc-route="' + listRoute + '">' + listLabel + '</button>');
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

    var profile = state.roleProfiles[state.activeRole] || state.roleProfiles.admin;
    var avatarMount = document.getElementById('profile-avatar-mount');
    var nameEl = document.getElementById('profile-btn-name');
    if (avatarMount) {
      avatarMount.innerHTML = window.SIPCRM.UI.userAvatarCircle(profile.name, profile.id, 26);
    }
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
      var dotColor = n.type === 'danger' ? 'var(--color-danger)' : (n.type === 'warning' ? 'var(--color-warning)' : 'var(--color-navy)');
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
    var P = window.SIPCRM.Permissions;
    var profile = state.roleProfiles[state.activeRole] || state.roleProfiles.admin;
    var canSettings = P.canAccessRoute(state.activeRole, 'settings');
    var canReset = state.activeRole === 'admin';

    pop.innerHTML =
      '<div class="popover-header" style="gap:10px;justify-content:flex-start;">' +
      window.SIPCRM.UI.userAvatarCircle(profile.name, profile.id, 36) +
      '  <div>' +
      '    <div class="text-sm fw-600 text-strong">' + window.SIPCRM.Store.escapeHtml(profile.name) + '</div>' +
      '    <div class="text-xs text-muted">' + window.SIPCRM.Store.escapeHtml(profile.title) + '</div>' +
      '  </div>' +
      '</div>' +
      '<div style="padding:6px;">' +
      (canSettings ? '  <button type="button" class="nav-item" style="color:var(--color-text-strong);" id="profile-go-settings">' + window.SIPCRM.UI.icon('settings', 15) + '<span>Workspace Settings</span></button>' : '') +
      '  <button type="button" class="nav-item" style="color:var(--color-text-strong);" id="profile-open-guide">' + window.SIPCRM.UI.icon('book', 15) + '<span>Open Demo Guide</span></button>' +
      (canReset ? '  <button type="button" class="nav-item" style="color:var(--color-danger-ink);" id="profile-reset-demo">' + window.SIPCRM.UI.icon('refresh', 15) + '<span>Reset Demo Data</span></button>' : '') +
      '</div>';

    var goSet = pop.querySelector('#profile-go-settings');
    if (goSet) {
      goSet.onclick = function () { pop.hidden = true; window.SIPCRM.App.navigate('settings'); };
    }
    pop.querySelector('#profile-open-guide').onclick = function () {
      pop.hidden = true;
      openDemoGuideModal();
    };
    var resetBtn = pop.querySelector('#profile-reset-demo');
    if (resetBtn) {
      resetBtn.onclick = function () {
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
  }

  function openDemoGuideModal() {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;

    var chaptersHtml = DEMO_CHAPTERS.map(function (ch) {
      return '<div class="guide-chapter">' +
        '<div class="guide-chapter-head">' +
        '  <div class="flex items-center gap-3">' +
        '    <span class="demo-step-num">' + ch.num + '</span>' +
        '    <div>' +
        '      <div class="text-sm fw-600 text-strong">' + S.escapeHtml(ch.title) + '</div>' +
        '      <div class="text-xs text-muted mt-1">' + S.escapeHtml(ch.summary) + '</div>' +
        '    </div>' +
        '  </div>' +
        '  <button type="button" class="btn btn-secondary btn-sm" data-guide-jump="' + ch.num + '">Open Screen ' + UI.icon('arrowRight', 13) + '</button>' +
        '</div>' +
        '<div class="guide-chapter-body">' +
        '  <ul class="guide-action-list">' +
        ch.actions.map(function (a) { return '<li>' + a + '</li>'; }).join('') +
        '  </ul>' +
        '</div>' +
        '</div>';
    }).join('');

    UI.openModal({
      title: 'Complete Interactive Demo Guide',
      subtitle: 'Step-by-step walkthrough of every role, screen, and action in IDLC SIP Workspace',
      size: 'xl',
      bodyHtml:
        '<div class="notice-banner teal mb-4">' +
        UI.icon('shield', 16) +
        '<div class="text-xs"><strong>About the Demo View Role Switcher:</strong> In a live IDLC deployment, users cannot switch their own roles — access permissions are enforced automatically by login identity. The top-right <strong>Demo View</strong> selector is provided solely for this assessment so reviewers can inspect Sales Representative, Sales Manager, Marketing Manager, and Administrator experiences side by side.</div>' +
        '</div>' +
        chaptersHtml,
      footerHtml:
        '<button type="button" class="btn btn-danger-outline" id="demo-reset-btn">' + UI.icon('refresh', 14) + ' Reset Demo to Start</button>' +
        '<button type="button" class="btn btn-primary" id="demo-close-btn">Close Guide</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#demo-close-btn').onclick = close;
        dialog.querySelector('#demo-reset-btn').onclick = function () {
          close();
          window.SIPCRM.Store.resetDemoData();
          window.SIPCRM.UI.toast('Demo data restored to original Administrator presentation state.', 'success');
          window.SIPCRM.App.navigate('overview');
        };
        dialog.querySelectorAll('[data-guide-jump]').forEach(function (btn) {
          btn.onclick = function () {
            var num = btn.getAttribute('data-guide-jump');
            var ch = DEMO_CHAPTERS.find(function (x) { return x.num === num; });
            close();
            if (ch) {
              var st = S.getState();
              if (!window.SIPCRM.Permissions.canAccessRoute(st.activeRole, ch.route)) {
                st.activeRole = 'admin';
                S.saveState(st);
                UI.toast('Switched Demo View to Administrator to open ' + ch.title + '.', 'info');
              }
              window.SIPCRM.App.navigate(ch.route, ch.param || null, ch.subtab || null);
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
      return lead ? lead.name : 'Investor Profile';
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
      var cur = window.SIPCRM.App.getCurrentRoute();
      if (!window.SIPCRM.Permissions.canAccessRoute(s.activeRole, cur.route)) {
        window.SIPCRM.UI.toast('Demo View switched to ' + roleLabel + '. Redirected to Overview based on role access.', 'info');
        window.SIPCRM.App.navigate('overview');
      } else {
        window.SIPCRM.UI.toast('Demo View switched to ' + roleLabel + '. Workspace permissions updated.', 'info');
        window.SIPCRM.App.rerenderCurrent();
      }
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

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#notifications-btn') && !e.target.closest('#notifications-popover')) {
        ntfPop.hidden = true;
      }
      if (!e.target.closest('#profile-btn') && !e.target.closest('#profile-popover')) {
        profPop.hidden = true;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        ntfPop.hidden = true;
        profPop.hidden = true;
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
