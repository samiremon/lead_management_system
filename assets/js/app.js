/* ==========================================================================
   IDLC SIP Workspace — Application Bootstrap & Client-Side Router
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  var currentRoute = 'overview';
  var currentParam = null;
  var currentSubtab = null;

  function renderCurrentView() {
    var main = document.getElementById('main-content');
    if (!main) return;

    window.SIPCRM.Nav.renderSidebar(currentRoute);
    window.SIPCRM.Nav.renderBreadcrumbs(currentRoute, currentParam);
    window.SIPCRM.Nav.renderTopbarMeta();

    main.innerHTML = '';
    main.classList.remove('page-enter');
    void main.offsetWidth;
    main.classList.add('page-enter');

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
        'Something went wrong while rendering this screen. Check console details or return to Overview.',
        '<button type="button" class="btn btn-primary" onclick="window.SIPCRM.App.navigate(\'overview\')">Return to Overview</button>'
      );
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function navigate(route, param, subtab) {
    currentRoute = route || 'overview';
    currentParam = param || null;
    currentSubtab = subtab || null;
    renderCurrentView();
  }

  function init() {
    window.SIPCRM.Store.getState();
    window.SIPCRM.Nav.initShellEvents();

    window.SIPCRM.Store.subscribe(function () {
      window.SIPCRM.Nav.renderSidebar(currentRoute);
      window.SIPCRM.Nav.renderTopbarMeta();
    });

    renderCurrentView();
  }

  window.SIPCRM.Modules = window.SIPCRM.Modules || {};
  window.SIPCRM.App = {
    navigate: navigate,
    rerenderCurrent: renderCurrentView,
    getCurrentRoute: function () { return { route: currentRoute, param: currentParam, subtab: currentSubtab }; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
