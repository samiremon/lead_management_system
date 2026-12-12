/* ==========================================================================
   IDLC SIP Workspace — Application Bootstrap, History Stack & Hash Router
   Supports in-app Back button on every screen + browser Back/Forward buttons.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  var currentRoute = 'overview';
  var currentParam = null;
  var currentSubtab = null;
  var historyStack = [{ route: 'overview', param: null, subtab: null }];
  var suppressHashSync = false;

  function buildHash(route, param, subtab) {
    var parts = [route || 'overview'];
    if (param) parts.push(encodeURIComponent(param));
    else if (subtab) parts.push('_');
    if (subtab) parts.push(encodeURIComponent(subtab));
    return '#' + parts.join('/');
  }

  function parseHash(hashStr) {
    var clean = String(hashStr || '').replace(/^#\/?/, '').trim();
    if (!clean) return { route: 'overview', param: null, subtab: null };
    var parts = clean.split('/').map(function (p) { return decodeURIComponent(p); });
    return {
      route: parts[0] || 'overview',
      param: parts[1] && parts[1] !== '_' ? parts[1] : null,
      subtab: parts[2] || null
    };
  }

  function renderCurrentView(shouldScrollTop) {
    var main = document.getElementById('main-content');
    if (!main) return;

    var state = window.SIPCRM.Store.getState();
    var P = window.SIPCRM.Permissions;

    // Enforce RBAC route guard whenever active role lacks access to current route
    if (!P.canAccessRoute(state.activeRole, currentRoute)) {
      currentRoute = 'overview';
      currentParam = null;
      currentSubtab = null;
    }

    window.SIPCRM.Nav.renderSidebar(currentRoute);
    window.SIPCRM.Nav.renderBreadcrumbs(currentRoute, currentParam);
    window.SIPCRM.Nav.renderTopbarMeta();
    window.SIPCRM.Nav.updateBackButton();

    main.innerHTML = '';
    main.classList.remove('page-enter');
    void main.offsetWidth;
    if (shouldScrollTop) {
      main.classList.add('page-enter');
    }

    try {
      switch (currentRoute) {
        case 'overview':
          window.SIPCRM.Modules.Dashboard.render(main);
          break;
        case 'my-leads':
          window.SIPCRM.Modules.Leads.render(main, { scope: 'mine', preferredView: null });
          break;
        case 'all-leads':
          window.SIPCRM.Modules.Leads.render(main, { scope: 'all', preferredView: null });
          break;
        case 'pipeline':
          window.SIPCRM.Modules.Leads.render(main, { scope: 'all', preferredView: 'pipeline' });
          break;
        case 'lead-detail':
          window.SIPCRM.Modules.LeadDetail.render(main, currentParam, currentSubtab);
          break;
        case 'followups':
          window.SIPCRM.Modules.Followups.render(main, currentSubtab);
          break;
        case 'activities':
          window.SIPCRM.Modules.Activities.render(main);
          break;
        case 'momentum':
          window.SIPCRM.Modules.Momentum.render(main, currentSubtab);
          break;
        case 'trustlens':
          window.SIPCRM.Modules.TrustLens.render(main, currentSubtab, currentParam);
          break;
        case 'campaign-intelligence':
          window.SIPCRM.Modules.Campaigns.renderIntelligence(main);
          break;
        case 'landing-pages':
          window.SIPCRM.Modules.LandingPage.render(main, currentParam);
          break;
        case 'email-campaigns':
          window.SIPCRM.Modules.Campaigns.render(main, currentSubtab);
          break;
        case 'poster-library':
          window.SIPCRM.Modules.PosterLibrary.render(main);
          break;
        case 'sales-team':
          window.SIPCRM.Modules.SalesTeam.render(main, currentParam);
          break;
        case 'reports':
          window.SIPCRM.Modules.Reports.render(main, currentSubtab);
          break;
        case 'settings':
          window.SIPCRM.Modules.Settings.render(main, currentSubtab);
          break;
        default:
          currentRoute = 'overview';
          window.SIPCRM.Modules.Dashboard.render(main);
      }
    } catch (err) {
      console.error('Error rendering route "' + currentRoute + '":', err);
      main.innerHTML = window.SIPCRM.UI.emptyState(
        'View encountered an error',
        'Something went wrong while rendering this screen. Return to Overview or go back.',
        '<button type="button" class="btn btn-primary" onclick="window.SIPCRM.App.navigate(\'overview\')">Return to Overview</button>'
      );
    }

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function navigate(route, param, subtab, opts) {
    var options = opts || {};
    var nextRoute = route || 'overview';
    var nextParam = param || null;
    var nextSubtab = subtab || null;

    var sameLocation = nextRoute === currentRoute && nextParam === currentParam && nextSubtab === currentSubtab;
    if (!sameLocation && !options.fromBack) {
      historyStack.push({ route: nextRoute, param: nextParam, subtab: nextSubtab });
      if (historyStack.length > 40) historyStack.shift();
    }

    currentRoute = nextRoute;
    currentParam = nextParam;
    currentSubtab = nextSubtab;

    if (!options.fromHash) {
      var targetHash = buildHash(currentRoute, currentParam, currentSubtab);
      if (window.location.hash !== targetHash) {
        suppressHashSync = true;
        try {
          window.location.hash = targetHash;
        } catch (e) {}
        setTimeout(function () { suppressHashSync = false; }, 20);
      }
    }

    renderCurrentView(!sameLocation);
  }

  function canGoBack() {
    return historyStack.length > 1 || currentRoute !== 'overview';
  }

  function getPreviousEntry() {
    if (historyStack.length > 1) {
      return historyStack[historyStack.length - 2];
    }
    if (currentRoute !== 'overview') {
      return { route: 'overview', param: null, subtab: null };
    }
    return null;
  }

  function goBack() {
    if (historyStack.length > 1) {
      historyStack.pop();
      var prev = historyStack[historyStack.length - 1];
      navigate(prev.route, prev.param, prev.subtab, { fromBack: true });
      return;
    }
    if (currentRoute !== 'overview') {
      historyStack = [{ route: 'overview', param: null, subtab: null }];
      navigate('overview', null, null, { fromBack: true });
    }
  }

  function init() {
    window.SIPCRM.Store.getState();
    window.SIPCRM.Nav.initShellEvents();

    window.SIPCRM.Store.subscribe(function () {
      window.SIPCRM.Nav.renderSidebar(currentRoute);
      window.SIPCRM.Nav.renderTopbarMeta();
    });

    // Respect initial hash if opened via deep link
    if (window.location.hash && window.location.hash.length > 1) {
      var parsed = parseHash(window.location.hash);
      currentRoute = parsed.route;
      currentParam = parsed.param;
      currentSubtab = parsed.subtab;
      if (currentRoute !== 'overview') {
        historyStack = [
          { route: 'overview', param: null, subtab: null },
          { route: currentRoute, param: currentParam, subtab: currentSubtab }
        ];
      }
    } else {
      suppressHashSync = true;
      try { window.location.hash = '#overview'; } catch (e) {}
      setTimeout(function () { suppressHashSync = false; }, 20);
    }

    // Sync browser native Back / Forward buttons
    window.addEventListener('hashchange', function () {
      if (suppressHashSync) return;
      var parsed = parseHash(window.location.hash);
      if (historyStack.length > 1) {
        var prev = historyStack[historyStack.length - 2];
        if (prev.route === parsed.route && prev.param === parsed.param && prev.subtab === parsed.subtab) {
          historyStack.pop();
          navigate(parsed.route, parsed.param, parsed.subtab, { fromBack: true, fromHash: true });
          return;
        }
      }
      navigate(parsed.route, parsed.param, parsed.subtab, { fromHash: true });
    });

    renderCurrentView(true);
  }

  window.SIPCRM.Modules = window.SIPCRM.Modules || {};
  window.SIPCRM.App = {
    navigate: navigate,
    goBack: goBack,
    canGoBack: canGoBack,
    getPreviousEntry: getPreviousEntry,
    rerenderCurrent: function () { renderCurrentView(false); },
    getCurrentRoute: function () { return { route: currentRoute, param: currentParam, subtab: currentSubtab }; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
