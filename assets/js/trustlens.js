/* ==========================================================================
   Flagship Innovation Two — SIP TrustLens
   AI-powered investor conversation intelligence, evidence-linked findings,
   Understanding Map, Campaign Confusion Radar, Knowledge Base & Review History.
   Runs in clearly labelled DEMO AI MODE behind an extensible AIProvider interface.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  /* ---------- Extensible AI Provider Abstraction (DEMO AI MODE) ---------- */
  window.SIPCRM.AIProvider = {
    mode: 'DEMO_AI_MODE',
    providerLabel: 'Demo AI Mode (Simulated Analysis)',

    detectLanguage: function (text) {
      if (!text) return 'English';
      if (/[\u0980-\u09FF]/.test(text)) return 'Bengali';
      var matches = text.match(/\b(vaiya|apu|ami|protimashe|tahole|kono|jodi|hoy|thake|korte|pabo|hobe|amar|apnake|korbo)\b/gi);
      if (matches && matches.length >= 2) return 'Banglish';
      return 'English';
    },

    analyzeTranscript: function (transcript, leadId, source, state) {
      var text = (transcript || '').trim();
      var lang = this.detectLanguage(text);

      // 1. Check if transcript matches one of the rich curated sample scenarios
      var matchedSample = state.trustLensSamples.find(function (s) {
        return text.indexOf(s.transcript.slice(0, 48)) !== -1;
      });

      if (matchedSample) {
        return {
          simulated: true,
          language: matchedSample.language,
          findings: JSON.parse(JSON.stringify(matchedSample.findings)),
          topicStates: JSON.parse(JSON.stringify(matchedSample.topicStates))
        };
      }

      // 2. Deterministic local pattern extractor for custom pasted/uploaded transcripts
      var findings = [];
      var topicStates = {
        how_sip_works: 'not_discussed',
        return_expectations: 'not_discussed',
        investment_risk: 'not_discussed',
        market_fluctuations: 'not_discussed',
        withdrawal_conditions: 'not_discussed',
        monthly_contributions: 'not_discussed',
        fees_and_charges: 'not_discussed',
        investment_horizon: 'not_discussed'
      };

      var sentences = text.split(/(?<=[.!?।\n])\s+/).filter(Boolean);
      function findSentence(regex) {
        for (var i = 0; i < sentences.length; i++) {
          if (regex.test(sentences[i])) return sentences[i].trim();
        }
        return text.slice(0, 140);
      }

      if (/guarant|fixed\s*\d|fixed profit|sure return|निश्चित|নিশ্চিত/i.test(text)) {
        var ev1 = findSentence(/guarant|fixed|profit|return|নিশ্চিত/i);
        topicStates.return_expectations = 'needs_clarification';
        topicStates.investment_risk = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Misconception detected',
          topicKey: 'return_expectations',
          title: 'Potential belief that SIP returns are guaranteed or fixed',
          evidence: ev1,
          confidence: 92,
          explanation: 'Transcript language indicates the investor may expect fixed or guaranteed returns rather than market-linked performance.',
          kbId: 'KB-03',
          suggestedAction: 'Clarify plainly that SIP returns depend on underlying market performance and are never guaranteed.',
          responses: {
            simple: 'SIP is a systematic investment method in market-linked instruments. Returns depend on underlying market performance and are not guaranteed.',
            whatsapp: 'Quick clarification on your SIP question: SIP is not a fixed-return deposit—returns depend on market performance and can fluctuate. Happy to share the approved IDLC product document.',
            guide: '1. Address the guaranteed-return expectation directly.\n2. Reference approved KB-03.\n3. Avoid promising any percentage return.'
          },
          reviewStatus: 'Pending Review'
        });
      }

      if (/withdraw|lock|fdr|emergency|তুলতে|তোলা|আটকে/i.test(text)) {
        var ev2 = findSentence(/withdraw|lock|fdr|emergency|তোলা|আটকে/i);
        topicStates.withdrawal_conditions = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Question raised',
          topicKey: 'withdrawal_conditions',
          title: 'Investor asked about withdrawal terms or lock-in conditions',
          evidence: ev2,
          confidence: 88,
          explanation: 'Investor wants clarity on liquidity and withdrawal rules before committing.',
          kbId: 'KB-05',
          suggestedAction: 'Direct the investor to verified approved product documentation for exact withdrawal procedures.',
          responses: {
            simple: 'Product information requires verification. Please consult the approved product documentation for exact withdrawal conditions and timelines.',
            whatsapp: 'Regarding withdrawal rules: exact unit surrender timelines and terms are set out in the approved IDLC product documentation. I will share the official document with you right away.',
            guide: '1. Never guess lock-in periods.\n2. Share official IDLC withdrawal documentation (KB-05).'
          },
          reviewStatus: 'Pending Review'
        });
      }

      if (/fee|charge|hidden|cost|চার্জ|ফি/i.test(text)) {
        var ev3 = findSentence(/fee|charge|hidden|cost|চার্জ|ফি/i);
        topicStates.fees_and_charges = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Knowledge gap',
          topicKey: 'fees_and_charges',
          title: 'Investor asked about applicable fees or charges',
          evidence: ev3,
          confidence: 86,
          explanation: 'Investor requested fee transparency before completing onboarding.',
          kbId: 'KB-06',
          suggestedAction: 'Share official approved fee schedule without quoting unverified figures.',
          responses: {
            simple: 'Product information requires verification. Please consult the approved product documentation for the official fee and charge schedule.',
            whatsapp: 'All applicable charges are listed transparently in the official IDLC product documentation. I am sharing the verified fee sheet for your review.',
            guide: '1. Reassure full fee transparency.\n2. Refer strictly to KB-06 / official fee schedule.'
          },
          reviewStatus: 'Pending Review'
        });
      }

      if (/market|down|loss|drop|risk|ঝুঁকি/i.test(text)) {
        var ev4 = findSentence(/market|down|loss|drop|risk|ঝুঁকি/i);
        topicStates.market_fluctuations = 'needs_clarification';
        if (!findings.some(function (f) { return f.topicKey === 'market_fluctuations'; })) {
          findings.push({
            id: window.SIPCRM.Store.generateId('FND'),
            findingType: 'Question raised',
            topicKey: 'market_fluctuations',
            title: 'Investor raised concern about market downturns or risk',
            evidence: ev4,
            confidence: 85,
            explanation: 'Investor wants to understand how market drops affect monthly SIP holdings.',
            kbId: 'KB-02',
            suggestedAction: 'Explain unit averaging neutrally while reminding that market-linked value can fluctuate.',
            responses: {
              simple: 'During market dips, unit prices fall temporarily and your fixed monthly SIP buys more units. Final outcomes remain linked to market performance.',
              whatsapp: 'When markets dip, your fixed monthly amount purchases more units at lower NAV—though unit values can still fluctuate with the market. Happy to walk through this in detail.',
              guide: '1. Validate investor caution.\n2. Explain unit averaging neutrally (KB-02).\n3. Do not guarantee recovery timelines.'
            },
            reviewStatus: 'Pending Review'
          });
        }
      }

      if (/monthly|taka|5,000|10,000|installment|মাসে/i.test(text)) {
        topicStates.monthly_contributions = 'verified';
      }
      if (/year|horizon|education|retirement|বছর/i.test(text)) {
        topicStates.investment_horizon = 'verified';
      }

      if (!findings.length) {
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Insufficient evidence',
          topicKey: 'how_sip_works',
          title: 'No clear misconception detected in this transcript excerpt',
          evidence: text.slice(0, 150) || 'Short transcript provided.',
          confidence: 62,
          explanation: 'Demo AI did not find explicit misconception signals in this excerpt. Topics not mentioned remain marked "Not discussed" rather than misunderstood.',
          kbId: 'KB-01',
          suggestedAction: 'Confirm investor clarity on return expectations, market risk, and documentation before application.',
          responses: {
            simple: 'Before we proceed, let us briefly review how SIP works, market-linked return expectations, and the approved product documentation so every detail is clear.',
            whatsapp: 'Thanks for speaking with us! Before your next step, let me know if you would like a quick summary of how SIP works and the official product guide.',
            guide: '1. Cover undiscussed topics proactively.\n2. Never assume silence equals understanding or misunderstanding.'
          },
          reviewStatus: 'Pending Review'
        });
      }

      return {
        simulated: true,
        language: lang,
        findings: findings,
        topicStates: topicStates
      };
    }
  };

  /* ---------- Module State ---------- */
  var activeTab = null; // overview | analysis | map | radar | kb | history
  var lastRenderedRole = null;
  var selectedLeadId = 'LD-1001';
  var selectedSource = 'Phone Call';
  var selectedSampleId = 'SAMPLE-EN';
  var draftTranscript = '';
  var currentAnalysis = null;
  var selectedResponseFmt = {}; // findingId -> simple|whatsapp|guide
  var historyFilter = 'All';

  function getDefaultTabForRole(role) {
    if (role === 'sales_rep') return 'analysis';
    if (role === 'marketing_manager') return 'radar';
    return 'overview'; // admin & sales_manager
  }

  function render(container, requestedSubtab, requestedLeadId) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var P = window.SIPCRM.Permissions;
    var tlLevel = P.getLevel(state.activeRole, 'trustlens'); // assigned | team | campaign | full
    var canEditKb = P.canEditKnowledgeBase(state.activeRole);

    if (requestedSubtab === 'default') {
      activeTab = getDefaultTabForRole(state.activeRole);
    } else if (requestedSubtab) {
      activeTab = requestedSubtab;
    } else if (!activeTab || lastRenderedRole !== state.activeRole) {
      activeTab = getDefaultTabForRole(state.activeRole);
    }
    lastRenderedRole = state.activeRole;

    if (tlLevel === 'campaign' && ['radar', 'kb'].indexOf(activeTab) === -1) {
      activeTab = 'radar';
    }
    if (tlLevel === 'assigned' && activeTab === 'radar') {
      activeTab = 'analysis';
    }

    if (requestedLeadId) {
      selectedLeadId = requestedLeadId;
      var matchedSample = state.trustLensSamples.find(function (s) { return s.leadId === requestedLeadId; });
      if (matchedSample) {
        selectedSampleId = matchedSample.id;
        draftTranscript = matchedSample.transcript;
        selectedSource = matchedSample.source;
      }
    }

    if (!draftTranscript) {
      var defSample = state.trustLensSamples[0];
      draftTranscript = defSample.transcript;
      selectedLeadId = defSample.leadId;
      selectedSource = defSample.source;
      currentAnalysis = window.SIPCRM.AIProvider.analyzeTranscript(draftTranscript, selectedLeadId, selectedSource, state);
    }

    var tabs = tlLevel === 'campaign'
      ? [
          { id: 'radar', label: 'Campaign Confusion Radar' },
          { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length }
        ]
      : (tlLevel === 'assigned'
        ? [
            { id: 'overview', label: 'Overview' },
            { id: 'analysis', label: 'Conversation Analysis' },
            { id: 'map', label: 'Investor Understanding Map' },
            { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length },
            { id: 'history', label: 'Review History', count: state.trustLensHistory.length }
          ]
        : [
            { id: 'overview', label: 'Overview' },
            { id: 'analysis', label: 'Conversation Analysis' },
            { id: 'map', label: 'Investor Understanding Map' },
            { id: 'radar', label: 'Campaign Confusion Radar' },
            { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length },
            { id: 'history', label: 'Review History', count: state.trustLensHistory.length }
          ]);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">TrustLens AI</h1>' +
      '    <p class="page-subtitle">Investor Conversation Intelligence — detect misunderstandings, map clarity, and spot campaign confusion</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      (tlLevel !== 'campaign' ? '<button type="button" class="btn btn-primary" id="tl-quick-analyze">' + UI.icon('trustlens', 15) + ' Analyze Conversation</button>' : '') +
      '  </div>' +
      '</div>' +

      /* Feature Brief — What is SIP TrustLens? */
      '<div class="feature-brief-card">' +
      '  <div class="feature-brief-head">' +
      '    <span class="feature-brief-title">' + UI.icon('trustlens', 16) + ' What is SIP TrustLens?</span>' +
      '    <span class="badge badge-teal">' + UI.icon('shield', 12) + ' AI Intelligence · Human-Reviewed</span>' +
      '  </div>' +
      '  <p class="feature-brief-desc">SIP TrustLens uses AI to review retail investor conversations in English, Bengali, and Banglish—highlighting potential misunderstandings about SIP returns, market risks, withdrawals, or fees with exact supporting transcript quotes. It equips sales advisors with IDLC-approved explanations and surfaces recurring customer confusion across marketing campaigns.</p>' +
      '  <div class="feature-brief-pills">' +
      '    <span class="feature-brief-pill">Evidence-linked misconception detection</span>' +
      '    <span class="feature-brief-pill">8-topic Investor Understanding Map</span>' +
      '    <span class="feature-brief-pill">Compliance-safe response drafts</span>' +
      '    <span class="feature-brief-pill">Aggregated Campaign Confusion Radar</span>' +
      '  </div>' +
      '</div>' +

      '<div class="tabs-bar mb-5">' +
      tabs.map(function (t) {
        return '<button type="button" class="tab-btn ' + (activeTab === t.id ? 'active' : '') + '" data-tl-tab="' + t.id + '">' + t.label + (t.count !== undefined ? '<span class="tab-count">' + t.count + '</span>' : '') + '</button>';
      }).join('') +
      '</div>' +

      '<div id="tl-body"></div>';

    var quickBtn = container.querySelector('#tl-quick-analyze');
    if (quickBtn) {
      quickBtn.onclick = function () {
        activeTab = 'analysis';
        render(container, 'analysis');
      };
    }

    var body = container.querySelector('#tl-body');
    if (activeTab === 'overview') renderOverviewDashboard(body, state, container, tlLevel);
    else if (activeTab === 'analysis') renderAnalysisScreen(body, state, container);
    else if (activeTab === 'map') renderUnderstandingMapScreen(body, state, container);
    else if (activeTab === 'radar') renderConfusionRadarScreen(body, state);
    else if (activeTab === 'kb') renderKnowledgeBaseScreen(body, state, container, canEditKb);
    else if (activeTab === 'history') renderReviewHistoryScreen(body, state, container);

    container.querySelectorAll('[data-tl-tab]').forEach(function (btn) {
      btn.onclick = function () {
        activeTab = btn.getAttribute('data-tl-tab');
        render(container, activeTab);
      };
    });
  }

  /* ---------- 0. TrustLens AI — Main Overview Dashboard ---------- */
  function renderOverviewDashboard(mount, state, parentContainer, tlLevel) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var extraHistory = Math.max(0, state.trustLensHistory.length - 5);
    var extraFollowups = Math.max(0, state.trustLensHistory.filter(function (h) { return h.reviewStatus === 'Follow-up Created'; }).length - 1);
    var extraPending = Math.max(0, state.trustLensHistory.filter(function (h) { return h.reviewStatus === 'Needs Review'; }).length - 1);

    var conversationsAnalyzed = 128 + extraHistory;
    var knowledgeGapsDetected = 34 + extraHistory;
    var needsHumanReview = 12 + extraPending;
    var followupsCreated = 27 + extraFollowups;

    var concerns = [
      { label: 'Return expectations', pct: 42, color: '#C82027', note: 'Questions assuming guaranteed or fixed annual SIP returns' },
      { label: 'Withdrawal conditions', pct: 28, color: '#D97706', note: 'Comparing SIP liquidity to fixed-term bank deposits (FDR)' },
      { label: 'Market fluctuations', pct: 19, color: '#18181B', note: 'Uncertainty about unit values during short-term market dips' }
    ];

    var recentFindings = [
      { leadId: 'LD-1001', name: 'Rahim Ahmed', status: 'Misconception detected', badgeCls: 'badge-danger', topic: 'Return expectations · English call' },
      { leadId: 'LD-1002', name: 'Nusrat Jahan', status: 'Needs clarification', badgeCls: 'badge-warning', topic: 'Withdrawal conditions · Bengali WhatsApp' },
      { leadId: 'LD-1003', name: 'Tanvir Hasan', status: 'Not discussed', badgeCls: 'badge-neutral', topic: 'Fees & charges · Onboarding check-in' }
    ];

    var canRadar = tlLevel !== 'assigned';

    mount.innerHTML =
      '<div class="kpi-grid-8" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px;">' +
      '  <div class="kpi-card" data-tl-jump="analysis" role="button" tabindex="0">' +
      '    <div class="kpi-label">Conversations Analyzed</div>' +
      '    <div class="kpi-value num">' + conversationsAnalyzed + '</div>' +
      '    <div class="kpi-foot"><span class="text-xs text-muted">EN · BN · Banglish</span><span class="text-xs">Analyze →</span></div>' +
      '  </div>' +
      '  <div class="kpi-card" data-tl-jump="map" role="button" tabindex="0">' +
      '    <div class="kpi-label">Knowledge Gaps Detected</div>' +
      '    <div class="kpi-value num text-strong">' + knowledgeGapsDetected + '</div>' +
      '    <div class="kpi-foot"><span class="text-xs text-muted">Across 8 SIP topics</span><span class="text-xs">View Map →</span></div>' +
      '  </div>' +
      '  <div class="kpi-card is-alert" data-tl-jump="history|Needs Review" role="button" tabindex="0">' +
      '    <div class="kpi-label">Needs Human Review</div>' +
      '    <div class="kpi-value num text-danger">' + needsHumanReview + '</div>' +
      '    <div class="kpi-foot"><span class="text-xs text-danger">Awaiting advisor check</span><span class="text-xs">Review →</span></div>' +
      '  </div>' +
      '  <div class="kpi-card is-confirmed" data-tl-jump="history|Follow-up Created" role="button" tabindex="0">' +
      '    <div class="kpi-label">Follow-ups Created</div>' +
      '    <div class="kpi-value num text-success">' + followupsCreated + '</div>' +
      '    <div class="kpi-foot"><span class="text-xs text-success">Actioned by advisors</span><span class="text-xs">History →</span></div>' +
      '  </div>' +
      '</div>' +

      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div><h2 class="card-title">Most observed investor concerns</h2><p class="card-subtitle">Share of analyzed conversations raising each SIP topic</p></div>' +
      (canRadar ? '<button type="button" class="btn btn-ghost btn-sm" data-tl-jump="radar">Confusion Radar ' + UI.icon('arrowRight', 13) + '</button>' : '') +
      '    </div>' +
      '    <div class="card-body">' +
      concerns.map(function (c) {
        return '<div class="sip-compare-row">' +
          '<div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">' + c.label + '</span><span class="mono fw-600 text-strong">' + c.pct + '%</span></div>' +
          '<div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + c.pct + '%;background:' + c.color + ';"></div></div>' +
          '<span class="text-xs text-muted">' + c.note + '</span>' +
          '</div>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header">' +
      '      <div><h2 class="card-title">Recent AI findings</h2><p class="card-subtitle">Click any investor to inspect transcript evidence and respond</p></div>' +
      '      <button type="button" class="btn btn-ghost btn-sm" data-tl-jump="history">Review History ' + UI.icon('arrowRight', 13) + '</button>' +
      '    </div>' +
      '    <div class="card-body">' +
      '      <div class="action-list">' +
      recentFindings.map(function (rf) {
        var lead = state.leads.find(function (l) { return l.id === rf.leadId; });
        return '<div class="action-row" data-tl-open-lead="' + rf.leadId + '">' +
          '<div class="flex items-center gap-3">' +
          UI.companyLogoCircle(lead ? lead.company : 'Grameenphone', 32) +
          '  <div>' +
          '    <div class="action-row-title">' + S.escapeHtml(rf.name) + ' <span class="mono text-xs text-muted">' + rf.leadId + '</span></div>' +
          '    <div class="action-row-meta">' + S.escapeHtml(rf.topic) + '</div>' +
          '  </div>' +
          '</div>' +
          '<span class="badge ' + rf.badgeCls + '"><span class="badge-dot"></span>' + S.escapeHtml(rf.status) + '</span>' +
          '</div>';
      }).join('') +
      '      </div>' +
      '      <div class="text-xs text-muted mt-4 pt-3" style="border-top:1px solid var(--color-border);">Illustrative dashboard data. Every AI finding requires salesperson verification before closing.</div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      '<div class="dashboard-grid-3">' +
      '  <div class="card card-body flex-col gap-2" style="cursor:pointer;" data-tl-jump="analysis">' +
      '    <div class="flex items-center justify-between"><span class="fw-600 text-strong">Conversation Analysis</span><span class="text-accent">' + UI.icon('arrowRight', 15) + '</span></div>' +
      '    <p class="text-xs text-secondary">Select an investor, paste or upload a call/WhatsApp transcript, highlight misconceptions with evidence, and copy approved replies.</p>' +
      '  </div>' +
      '  <div class="card card-body flex-col gap-2" style="cursor:pointer;" data-tl-jump="map">' +
      '    <div class="flex items-center justify-between"><span class="fw-600 text-strong">Investor Understanding Map</span><span class="text-accent">' + UI.icon('arrowRight', 15) + '</span></div>' +
      '    <p class="text-xs text-secondary">Review each investor\'s verified SIP topics, unresolved questions, and next recommended topic to clarify.</p>' +
      '  </div>' +
      '  <div class="card card-body flex-col gap-2" style="cursor:pointer;" data-tl-jump="' + (canRadar ? 'radar' : 'kb') + '">' +
      '    <div class="flex items-center justify-between"><span class="fw-600 text-strong">' + (canRadar ? 'Campaign Confusion Radar' : 'Approved Knowledge Base') + '</span><span class="text-accent">' + UI.icon('arrowRight', 15) + '</span></div>' +
      '    <p class="text-xs text-secondary">' + (canRadar ? 'Identify recurring investor confusion patterns across marketing campaigns and jump straight to posters or landing pages.' : 'Browse IDLC-approved SIP educational articles and compliance talking points.') + '</p>' +
      '  </div>' +
      '</div>';

    mount.querySelectorAll('[data-tl-jump]').forEach(function (el) {
      el.onclick = function () {
        var val = el.getAttribute('data-tl-jump');
        var parts = val.split('|');
        activeTab = parts[0];
        if (parts[1]) historyFilter = parts[1];
        render(parentContainer, activeTab);
      };
    });

    mount.querySelectorAll('[data-tl-open-lead]').forEach(function (row) {
      row.onclick = function () {
        var lid = row.getAttribute('data-tl-open-lead');
        selectedLeadId = lid;
        var samp = state.trustLensSamples.find(function (s) { return s.leadId === lid; });
        if (samp) {
          selectedSampleId = samp.id;
          draftTranscript = samp.transcript;
          selectedSource = samp.source;
          currentAnalysis = window.SIPCRM.AIProvider.analyzeTranscript(draftTranscript, lid, samp.source, state);
          activeTab = 'analysis';
          render(parentContainer, 'analysis', lid);
        } else {
          window.SIPCRM.App.navigate('lead-detail', lid, 'trustlens');
        }
      };
    });
  }

  /* ---------- A. Three-Column Conversation Analysis Screen ---------- */
  function renderAnalysisScreen(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var detectedLang = window.SIPCRM.AIProvider.detectLanguage(draftTranscript);

    // Highlight evidence snippets inside rendered transcript
    var highlightedTranscript = S.escapeHtml(draftTranscript);
    if (currentAnalysis && currentAnalysis.findings) {
      currentAnalysis.findings.forEach(function (f) {
        if (f.evidence && f.evidence.length > 8) {
          var escEv = S.escapeHtml(f.evidence);
          highlightedTranscript = highlightedTranscript.replace(escEv, '<mark class="transcript-highlight">' + escEv + '</mark>');
        }
      });
    }

    var topicsHtml = window.SIPCRM.Constants.UNDERSTANDING_TOPICS.map(function (t) {
      var st = (currentAnalysis && currentAnalysis.topicStates && currentAnalysis.topicStates[t.key]) || 'not_discussed';
      var badge = st === 'verified'
        ? '<span class="badge badge-success">Verified</span>'
        : (st === 'needs_clarification'
          ? '<span class="badge badge-warning">Needs clarification</span>'
          : (st === 'uncertain' ? '<span class="badge badge-info">Uncertain</span>' : '<span class="badge badge-neutral">Not discussed</span>'));
      return '<div class="flex items-center justify-between py-2" style="padding:7px 0;border-bottom:1px solid var(--color-border);">' +
        '<span class="text-xs fw-500 text-strong">' + t.label + '</span>' + badge +
        '</div>';
    }).join('');

    var findingsHtml = (currentAnalysis && currentAnalysis.findings && currentAnalysis.findings.length)
      ? currentAnalysis.findings.map(function (f) {
          var kb = state.knowledgeBase.find(function (k) { return k.id === f.kbId; });
          var fmt = selectedResponseFmt[f.id] || 'simple';
          var respText = (f.responses && f.responses[fmt]) || 'Product information requires verification. Please consult the approved product documentation.';
          var typeCls = f.findingType === 'Misconception detected'
            ? 'badge-danger'
            : (f.findingType === 'Question raised' ? 'badge-warning' : (f.findingType === 'Knowledge gap' ? 'badge-info' : 'badge-neutral'));

          return '<div class="finding-card">' +
            '<div class="flex items-center justify-between gap-2 flex-wrap">' +
            '  <span class="badge ' + typeCls + '"><span class="badge-dot"></span>' + S.escapeHtml(f.findingType) + '</span>' +
            '  <span class="mono text-xs text-muted">Confidence: <strong class="text-strong">' + f.confidence + '%</strong> · ' + S.escapeHtml(f.reviewStatus) + '</span>' +
            '</div>' +
            '<div class="text-sm fw-600 text-strong">' + S.escapeHtml(f.title) + '</div>' +
            '<div>' +
            '  <div class="text-xs text-muted mb-1">Supporting transcript evidence</div>' +
            '  <div class="finding-evidence-quote">"' + S.escapeHtml(f.evidence) + '"</div>' +
            '</div>' +
            '<div class="text-xs text-secondary">' + S.escapeHtml(f.explanation) + '</div>' +
            '<div class="text-xs text-muted">Approved reference: <strong class="text-strong">' + (kb ? S.escapeHtml(kb.id + ' — ' + kb.title) : 'Verify against official documentation') + '</strong></div>' +

            /* Suggested Response Generator (3 Formats + Copy) */
            '<div class="response-format-box">' +
            '  <div class="flex items-center justify-between gap-2 flex-wrap">' +
            '    <div class="segmented-control">' +
            '      <button type="button" class="segmented-btn ' + (fmt === 'simple' ? 'active' : '') + '" data-resp-fmt="' + f.id + '|simple">Simple</button>' +
            '      <button type="button" class="segmented-btn ' + (fmt === 'whatsapp' ? 'active' : '') + '" data-resp-fmt="' + f.id + '|whatsapp">WhatsApp</button>' +
            '      <button type="button" class="segmented-btn ' + (fmt === 'guide' ? 'active' : '') + '" data-resp-fmt="' + f.id + '|guide">Call Guide</button>' +
            '    </div>' +
            '    <button type="button" class="btn btn-secondary btn-sm" data-copy-resp="' + f.id + '">' + UI.icon('copy', 13) + ' Copy</button>' +
            '  </div>' +
            '  <div class="response-text-body" id="resp-body-' + f.id + '">' + S.escapeHtml(respText) + '</div>' +
            '</div>' +

            /* Human-in-the-loop Review Buttons */
            '<div class="flex items-center gap-1 flex-wrap pt-1">' +
            '  <button type="button" class="btn btn-accent btn-sm" data-fnd-action="' + f.id + '|Confirmed">Confirm Finding</button>' +
            '  <button type="button" class="btn btn-secondary btn-sm" data-fnd-action="' + f.id + '|Dismissed">Dismiss</button>' +
            '  <button type="button" class="btn btn-secondary btn-sm" data-fnd-action="' + f.id + '|Needs Review">Needs Human Review</button>' +
            '  <button type="button" class="btn btn-primary btn-sm" data-fnd-followup="' + f.id + '">Create Follow-up</button>' +
            '  <button type="button" class="btn btn-danger-outline btn-sm" data-fnd-escalate="' + f.id + '">Escalate</button>' +
            '</div>' +
            '</div>';
        }).join('')
      : '<div class="card card-body text-sm text-muted">Click "Analyze Conversation" to generate evidence-linked findings.</div>';

    mount.innerHTML =
      '<div class="trustlens-workbench">' +
      /* Column 1: Conversation Input */
      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">1. Conversation Input</h2><p class="card-subtitle">Select a sample or paste/upload a transcript</p></div></div>' +
      '    <div class="card-body flex-col gap-3">' +
      '      <div class="form-group"><label class="form-label" for="tl-sample">Sample Scenario (EN / BN / Banglish)</label><select id="tl-sample" class="form-select">' +
      state.trustLensSamples.map(function (s) {
        return '<option value="' + s.id + '" ' + (selectedSampleId === s.id ? 'selected' : '') + '>' + S.escapeHtml(s.label) + '</option>';
      }).join('') +
      '      </select></div>' +
      '      <div class="form-grid">' +
      '        <div class="form-group"><label class="form-label" for="tl-lead">Investor</label><select id="tl-lead" class="form-select">' +
      state.leads.map(function (l) {
        return '<option value="' + l.id + '" ' + (selectedLeadId === l.id ? 'selected' : '') + '>' + S.escapeHtml(l.name) + ' (' + l.id + ')</option>';
      }).join('') +
      '        </select></div>' +
      '        <div class="form-group"><label class="form-label" for="tl-source">Source</label><select id="tl-source" class="form-select">' +
      ['Phone Call', 'WhatsApp', 'Email', 'Meeting Notes', 'Manual Entry'].map(function (src) {
        return '<option ' + (selectedSource === src ? 'selected' : '') + '>' + src + '</option>';
      }).join('') +
      '        </select></div>' +
      '      </div>' +
      '      <div class="flex items-center justify-between">' +
      '        <label class="form-label" for="tl-transcript">Transcript</label>' +
      '        <span class="badge badge-teal">Language: ' + detectedLang + '</span>' +
      '      </div>' +
      '      <textarea id="tl-transcript" class="form-textarea" rows="8" placeholder="Paste investor conversation transcript...">' + S.escapeHtml(draftTranscript) + '</textarea>' +
      '      <div class="flex items-center justify-between gap-2 flex-wrap">' +
      '        <label class="btn btn-secondary btn-sm" style="cursor:pointer;">' + UI.icon('upload', 13) + ' Upload .txt<input type="file" id="tl-upload" accept=".txt,.csv" style="display:none;"></label>' +
      '        <button type="button" class="btn btn-primary" id="tl-analyze-btn">' + UI.icon('trustlens', 15) + ' Analyze Conversation</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      /* Column 2: Evidence Highlight & Understanding Map */
      '  <div class="flex-col gap-4">' +
      '    <div class="card">' +
      '      <div class="card-header"><div><h2 class="card-title">2. Evidence-Highlighted Transcript</h2><p class="card-subtitle">Exact investor excerpts supporting each finding</p></div></div>' +
      '      <div class="card-body"><div class="transcript-box">' + highlightedTranscript + '</div></div>' +
      '    </div>' +
      '    <div class="card">' +
      '      <div class="card-header"><div><h2 class="card-title">Topic Understanding Snapshot</h2><p class="card-subtitle">Undiscussed topics are never treated as misconceptions</p></div></div>' +
      '      <div class="card-body compact">' + topicsHtml + '</div>' +
      '    </div>' +
      '  </div>' +

      /* Column 3: AI Findings & Response Generator */
      '  <div>' +
      '    <div class="flex items-center justify-between mb-3">' +
      '      <h2 class="card-title">3. AI Findings &amp; Suggested Responses</h2>' +
      '      <span class="text-xs text-muted">Advisor Review Required</span>' +
      '    </div>' +
      findingsHtml +
      '  </div>' +
      '</div>';

    // Bind input controls
    mount.querySelector('#tl-sample').onchange = function (e) {
      selectedSampleId = e.target.value;
      var samp = state.trustLensSamples.find(function (s) { return s.id === selectedSampleId; });
      if (samp) {
        draftTranscript = samp.transcript;
        selectedLeadId = samp.leadId;
        selectedSource = samp.source;
        currentAnalysis = window.SIPCRM.AIProvider.analyzeTranscript(draftTranscript, selectedLeadId, selectedSource, state);
        render(parentContainer, 'analysis');
      }
    };
    mount.querySelector('#tl-lead').onchange = function (e) { selectedLeadId = e.target.value; };
    mount.querySelector('#tl-source').onchange = function (e) { selectedSource = e.target.value; };
    mount.querySelector('#tl-transcript').oninput = function (e) { draftTranscript = e.target.value; };
    mount.querySelector('#tl-upload').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        draftTranscript = String(reader.result || '');
        UI.toast('Loaded transcript file "' + file.name + '". Click Analyze Conversation.', 'info');
        render(parentContainer, 'analysis');
      };
      reader.readAsText(file);
    };

    mount.querySelector('#tl-analyze-btn').onclick = function () {
      draftTranscript = mount.querySelector('#tl-transcript').value.trim();
      if (!draftTranscript) {
        UI.toast('Paste or select a transcript before analyzing.', 'warning');
        return;
      }
      currentAnalysis = window.SIPCRM.AIProvider.analyzeTranscript(draftTranscript, selectedLeadId, selectedSource, state);
      UI.toast('Demo AI analysis complete (' + currentAnalysis.findings.length + ' finding(s) awaiting human review).', 'success');
      render(parentContainer, 'analysis');
    };

    // Response format switch & copy
    mount.querySelectorAll('[data-resp-fmt]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-resp-fmt').split('|');
        selectedResponseFmt[parts[0]] = parts[1];
        render(parentContainer, 'analysis');
      };
    });
    mount.querySelectorAll('[data-copy-resp]').forEach(function (btn) {
      btn.onclick = function () {
        var fid = btn.getAttribute('data-copy-resp');
        var textEl = mount.querySelector('#resp-body-' + fid);
        var txt = textEl ? textEl.textContent : '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () {
            UI.toast('Suggested response copied to clipboard.', 'success');
          }).catch(function () {
            UI.toast('Response ready to copy from box.', 'info');
          });
        } else {
          UI.toast('Response copied.', 'success');
        }
      };
    });

    // Human-in-the-loop review actions
    mount.querySelectorAll('[data-fnd-action]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-fnd-action').split('|');
        recordFindingDecision(parts[0], parts[1], '');
        render(parentContainer, 'analysis');
      };
    });

    mount.querySelectorAll('[data-fnd-followup]').forEach(function (btn) {
      btn.onclick = function () {
        var fid = btn.getAttribute('data-fnd-followup');
        var f = currentAnalysis.findings.find(function (x) { return x.id === fid; });
        if (!f) return;
        var st = S.getState();
        var lead = st.leads.find(function (l) { return l.id === selectedLeadId; });
        var created = S.createTask({
          leadId: selectedLeadId,
          assignedTo: lead ? lead.assignedTo : 'USR-01',
          type: selectedSource === 'WhatsApp' ? 'WhatsApp Follow-up' : 'Phone Call',
          title: 'Clarify: ' + f.title,
          description: f.suggestedAction + ' (KB Ref: ' + f.kbId + ')',
          dueDate: S.todayISO(),
          priority: 'High',
          triggeredByRule: 'TrustLens AI Review (' + f.findingType + ')'
        });
        recordFindingDecision(fid, 'Follow-up Created', 'Created task ' + created.id);
        UI.toast('Follow-up task ' + created.id + ' created from TrustLens finding.', 'success');
        render(parentContainer, 'analysis');
      };
    });

    mount.querySelectorAll('[data-fnd-escalate]').forEach(function (btn) {
      btn.onclick = function () {
        var fid = btn.getAttribute('data-fnd-escalate');
        var f = currentAnalysis.findings.find(function (x) { return x.id === fid; });
        var st = S.getState();
        var lead = st.leads.find(function (l) { return l.id === selectedLeadId; });
        st.notifications.unshift({
          id: S.generateId('NTF'),
          type: 'warning',
          title: 'TrustLens Escalation — ' + (lead ? lead.name : selectedLeadId),
          detail: f ? f.title : 'Manager review requested on investor conversation.',
          route: 'trustlens',
          leadId: selectedLeadId,
          read: false,
          createdAt: new Date().toISOString()
        });
        S.saveState(st);
        recordFindingDecision(fid, 'Needs Review', 'Escalated to Sales Manager');
        UI.toast('Finding escalated to Sales Manager.', 'warning');
        render(parentContainer, 'analysis');
      };
    });
  }

  function recordFindingDecision(findingId, decision, actionNote) {
    if (!currentAnalysis) return;
    var f = currentAnalysis.findings.find(function (x) { return x.id === findingId; });
    if (!f) return;
    f.reviewStatus = decision;

    var S = window.SIPCRM.Store;
    var st = S.getState();
    var lead = st.leads.find(function (l) { return l.id === selectedLeadId; });
    var actor = (st.roleProfiles[st.activeRole] || {}).name || 'Sales Executive';

    if (lead) {
      if (decision === 'Confirmed' || decision === 'Follow-up Created') {
        lead.trustLensAlert = 'Needs Clarification';
        if (lead.understandingMap && lead.understandingMap[f.topicKey]) {
          lead.understandingMap[f.topicKey] = {
            state: 'needs_clarification',
            updatedAt: S.todayISO(),
            note: f.title
          };
        }
      } else if (decision === 'Dismissed') {
        lead.trustLensAlert = 'Clear';
      }
    }

    st.trustLensHistory.unshift({
      id: S.generateId('TL-HIST'),
      leadId: selectedLeadId,
      leadName: lead ? lead.name : selectedLeadId,
      campaignId: lead ? lead.campaignId : null,
      source: selectedSource,
      language: currentAnalysis.language,
      analyzedAt: new Date().toISOString(),
      transcriptSnippet: draftTranscript.slice(0, 140),
      findingType: f.findingType,
      topicKey: f.topicKey,
      findingTitle: f.title,
      evidence: f.evidence,
      confidence: f.confidence,
      reviewStatus: decision,
      reviewedBy: actor,
      followupAction: actionNote || decision,
      kbId: f.kbId
    });

    S.addAudit(st, actor, selectedLeadId, 'TrustLens finding "' + f.title + '" marked ' + decision);
    S.saveState(st);
    window.SIPCRM.UI.toast('Finding marked as ' + decision + ' and logged in Review History.', 'success');
  }

  /* ---------- B. Investor Understanding Map ---------- */
  function renderUnderstandingMapScreen(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var lead = state.leads.find(function (l) { return l.id === selectedLeadId; }) || state.leads[0];
    var topics = window.SIPCRM.Constants.UNDERSTANDING_TOPICS;

    var nextTopic = topics.find(function (t) {
      var st = lead.understandingMap && lead.understandingMap[t.key];
      return !st || st.state === 'needs_clarification' || st.state === 'not_discussed';
    });

    var rows = topics.map(function (t) {
      var info = (lead.understandingMap && lead.understandingMap[t.key]) || { state: 'not_discussed', updatedAt: null, note: '' };
      return '<tr>' +
        '<td class="fw-500 text-strong">' + t.label + '</td>' +
        '<td><select class="form-select" style="height:30px;padding:0 8px;width:auto;" data-umap-topic="' + t.key + '">' +
        '<option value="verified" ' + (info.state === 'verified' ? 'selected' : '') + '>Verified understanding</option>' +
        '<option value="needs_clarification" ' + (info.state === 'needs_clarification' ? 'selected' : '') + '>Needs clarification</option>' +
        '<option value="uncertain" ' + (info.state === 'uncertain' ? 'selected' : '') + '>Uncertain</option>' +
        '<option value="not_discussed" ' + (info.state === 'not_discussed' ? 'selected' : '') + '>Not discussed</option>' +
        '</select></td>' +
        '<td class="text-xs text-secondary">' + (info.note ? S.escapeHtml(info.note) : 'No conversation note logged') + '</td>' +
        '<td class="mono text-xs text-muted">' + (info.updatedAt ? S.formatDate(info.updatedAt) : '—') + '</td>' +
        '</tr>';
    }).join('');

    mount.innerHTML =
      '<div class="card mb-4">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">Investor Understanding Profile</h2><p class="card-subtitle">Tracks which SIP topics are verified vs. still need explanation — never a suitability or literacy score</p></div>' +
      '    <select id="umap-lead-sel" class="form-select" style="width:260px;">' +
      state.leads.map(function (l) {
        return '<option value="' + l.id + '" ' + (l.id === lead.id ? 'selected' : '') + '>' + S.escapeHtml(l.name) + ' (' + l.id + ')</option>';
      }).join('') +
      '    </select>' +
      '  </div>' +
      '  <div class="card-body compact">' +
      '    <div class="notice-banner teal mb-4">' +
      window.SIPCRM.UI.icon('info', 16) +
      '      <span class="text-xs"><strong>Recommended next topic for ' + S.escapeHtml(lead.name) + ':</strong> ' + (nextTopic ? nextTopic.label : 'All core SIP topics verified') + '</span>' +
      '    </div>' +
      '    <div class="table-wrapper"><table class="data-table"><thead><tr><th>SIP Topic</th><th>Understanding Status</th><th>Evidence / Previous Explanation</th><th>Last Discussed</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '  </div>' +
      '</div>';

    mount.querySelector('#umap-lead-sel').onchange = function (e) {
      selectedLeadId = e.target.value;
      render(parentContainer, 'map');
    };
    mount.querySelectorAll('[data-umap-topic]').forEach(function (sel) {
      sel.onchange = function () {
        var st = S.getState();
        var target = st.leads.find(function (l) { return l.id === lead.id; });
        var key = sel.getAttribute('data-umap-topic');
        if (target) {
          target.understandingMap[key] = {
            state: sel.value,
            updatedAt: S.todayISO(),
            note: 'Updated manually by sales advisor'
          };
          var anyNeeds = Object.keys(target.understandingMap).some(function (k) { return target.understandingMap[k].state === 'needs_clarification'; });
          target.trustLensAlert = anyNeeds ? 'Needs Clarification' : 'Clear';
          S.saveState(st);
          window.SIPCRM.UI.toast('Updated topic status for ' + target.name + '.', 'success');
        }
      };
    });
  }

  /* ---------- C. Campaign Confusion Radar ---------- */
  function renderConfusionRadarScreen(mount, state) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var radarCampaigns = state.campaigns.filter(function (c) { return Boolean(c.confusionSnapshot); });

    mount.innerHTML =
      '<div class="notice-banner warning mb-5">' +
      UI.icon('shield', 16) +
      '<div class="text-xs"><strong>Statistical &amp; Privacy Safeguards:</strong> Aggregated topic signals only (zero personal customer data). All figures are illustrative demo statistics. Campaigns with small sample sizes (n &lt; 15) are flagged as preliminary and never trigger automatic poster changes without human marketing review.</div>' +
      '</div>' +

      '<div class="radar-campaign-grid">' +
      radarCampaigns.map(function (c) {
        var snap = c.confusionSnapshot;
        var smallSample = snap.analyzedConversations < 15;
        return '<div class="radar-card">' +
          '<div class="flex items-start justify-between gap-2">' +
          '  <div><div class="text-md fw-600 text-strong">' + S.escapeHtml(c.name) + '</div><div class="text-xs text-muted mt-1">' + S.escapeHtml(c.channel) + '</div></div>' +
          (smallSample ? '<span class="badge badge-neutral">Small sample (n=' + snap.analyzedConversations + ')</span>' : '<span class="badge badge-warning">Review Suggested</span>') +
          '</div>' +
          '<div class="flex items-baseline justify-between">' +
          '  <span class="radar-stat-big">' + snap.percent + '%</span>' +
          '  <span class="mono text-xs text-muted">' + snap.delta + '</span>' +
          '</div>' +
          '<div class="progress-track" style="height:8px;"><div class="progress-fill ' + (snap.percent >= 40 ? 'danger' : (snap.percent >= 30 ? 'warning' : 'navy')) + '" style="width:' + snap.percent + '%"></div></div>' +
          '<div class="text-xs text-strong"><strong>Most observed confusion topic:</strong> ' + S.escapeHtml(snap.topTopic) + '</div>' +
          '<div class="text-xs text-muted">Analyzed conversations: <strong class="mono">' + snap.analyzedConversations + '</strong> (illustrative)</div>' +
          '<div class="timeline-content text-xs text-secondary">' + S.escapeHtml(snap.reviewNote) + '</div>' +
          '<div class="flex items-center gap-2 mt-auto pt-2">' +
          '  <button type="button" class="btn btn-secondary btn-sm flex-1" data-radar-poster="' + c.posterId + '">' + UI.icon('image', 13) + ' Open Poster</button>' +
          '  <button type="button" class="btn btn-primary btn-sm flex-1" data-radar-lp="' + c.landingPageId + '">' + UI.icon('layout', 13) + ' Open Landing Page</button>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>';

    mount.querySelectorAll('[data-radar-poster]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('poster-library'); };
    });
    mount.querySelectorAll('[data-radar-lp]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('landing-pages', btn.getAttribute('data-radar-lp')); };
    });
  }

  /* ---------- D. Knowledge Base Management ---------- */
  function renderKnowledgeBaseScreen(mount, state, parentContainer, canEditKb) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    mount.innerHTML =
      '<div class="flex items-center justify-between mb-4 flex-wrap gap-3">' +
      '  <p class="text-sm text-secondary">Approved illustrative educational articles referenced by TrustLens suggestions. Product terms require verification against official IDLC documents.</p>' +
      (canEditKb ? '  <button type="button" class="btn btn-primary btn-sm" id="kb-add-btn">' + UI.icon('plus', 14) + ' Add Article</button>' : '<span class="badge badge-neutral">Read-only (Admin can edit)</span>') +
      '</div>' +
      '<div class="dashboard-grid-2">' +
      state.knowledgeBase.map(function (kb) {
        return '<div class="card">' +
          '<div class="card-header">' +
          '  <div><span class="mono text-xs text-muted">' + kb.id + '</span><h3 class="card-title">' + S.escapeHtml(kb.title) + '</h3></div>' +
          '  <span class="badge badge-navy">' + S.escapeHtml(kb.category) + '</span>' +
          '</div>' +
          '<div class="card-body flex-col gap-3">' +
          '  <p class="text-sm text-secondary">' + S.escapeHtml(kb.summary) + '</p>' +
          '  <div class="finding-evidence-quote text-xs"><strong>Approved talking point:</strong> ' + S.escapeHtml(kb.approvedTalkingPoint) + '</div>' +
          '  <div class="flex items-center justify-between gap-2 pt-2" style="border-top:1px solid var(--color-border);">' +
          '    <span class="text-xs text-warning">' + S.escapeHtml(kb.verificationStatus) + '</span>' +
          (canEditKb ?
          '    <div class="flex items-center gap-1">' +
          '      <button type="button" class="btn btn-ghost btn-sm" data-kb-edit="' + kb.id + '">Edit</button>' +
          '      <button type="button" class="btn btn-ghost btn-sm text-danger" data-kb-del="' + kb.id + '">Delete</button>' +
          '    </div>' : '') +
          '  </div>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>';

    var kbAdd = mount.querySelector('#kb-add-btn');
    if (kbAdd) kbAdd.onclick = function () { openKbModal(null, function () { render(parentContainer, 'kb'); }); };
    mount.querySelectorAll('[data-kb-edit]').forEach(function (btn) {
      btn.onclick = function () {
        var kb = state.knowledgeBase.find(function (x) { return x.id === btn.getAttribute('data-kb-edit'); });
        openKbModal(kb, function () { render(parentContainer, 'kb'); });
      };
    });
    mount.querySelectorAll('[data-kb-del]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-kb-del');
        UI.confirmDialog({
          title: 'Delete knowledge article',
          message: 'Remove article ' + id + ' from demo Knowledge Base?',
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: function () {
            var st = S.getState();
            st.knowledgeBase = st.knowledgeBase.filter(function (x) { return x.id !== id; });
            S.saveState(st);
            UI.toast('Knowledge article removed.', 'info');
            render(parentContainer, 'kb');
          }
        });
      };
    });
  }

  function openKbModal(existing, onDone) {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var k = existing || { title: '', category: 'Fundamentals', summary: '', approvedTalkingPoint: '', verificationStatus: 'Illustrative — Verify against approved IDLC documentation' };
    UI.openModal({
      title: existing ? 'Edit Knowledge Article (' + existing.id + ')' : 'Add Knowledge Article',
      size: 'md',
      bodyHtml:
        '<div class="form-grid">' +
        '  <div class="form-group"><label class="form-label" for="kb-title">Title</label><input id="kb-title" class="form-input" value="' + S.escapeHtml(k.title) + '"></div>' +
        '  <div class="form-group"><label class="form-label" for="kb-cat">Category</label><input id="kb-cat" class="form-input" value="' + S.escapeHtml(k.category) + '"></div>' +
        '  <div class="form-group full"><label class="form-label" for="kb-sum">Summary</label><textarea id="kb-sum" class="form-textarea">' + S.escapeHtml(k.summary) + '</textarea></div>' +
        '  <div class="form-group full"><label class="form-label" for="kb-tp">Approved Talking Point</label><textarea id="kb-tp" class="form-textarea">' + S.escapeHtml(k.approvedTalkingPoint) + '</textarea></div>' +
        '</div>',
      footerHtml: '<button type="button" class="btn btn-secondary" id="kb-cancel">Cancel</button><button type="button" class="btn btn-primary" id="kb-save">Save Article</button>',
      onMount: function (dialog, close) {
        dialog.querySelector('#kb-cancel').onclick = close;
        dialog.querySelector('#kb-save').onclick = function () {
          var title = dialog.querySelector('#kb-title').value.trim();
          if (!title) { UI.toast('Enter an article title.', 'warning'); return; }
          var st = S.getState();
          if (existing) {
            var target = st.knowledgeBase.find(function (x) { return x.id === existing.id; });
            if (target) {
              target.title = title;
              target.category = dialog.querySelector('#kb-cat').value.trim() || 'General';
              target.summary = dialog.querySelector('#kb-sum').value.trim();
              target.approvedTalkingPoint = dialog.querySelector('#kb-tp').value.trim();
            }
          } else {
            st.knowledgeBase.push({
              id: 'KB-' + String(st.knowledgeBase.length + 1).padStart(2, '0'),
              title: title,
              category: dialog.querySelector('#kb-cat').value.trim() || 'General',
              summary: dialog.querySelector('#kb-sum').value.trim(),
              approvedTalkingPoint: dialog.querySelector('#kb-tp').value.trim(),
              verificationStatus: 'Illustrative — Verify against approved IDLC documentation'
            });
          }
          S.saveState(st);
          UI.toast('Knowledge article saved.', 'success');
          close();
          if (onDone) onDone();
        };
      }
    });
  }

  /* ---------- E. Review History ---------- */
  function renderReviewHistoryScreen(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var statuses = ['All', 'Confirmed', 'Dismissed', 'Needs Review', 'Follow-up Created'];
    var list = historyFilter === 'All'
      ? state.trustLensHistory
      : state.trustLensHistory.filter(function (h) { return h.reviewStatus === historyFilter; });

    mount.innerHTML =
      '<div class="flex items-center gap-2 mb-4 flex-wrap">' +
      statuses.map(function (st) {
        return '<button type="button" class="btn btn-sm ' + (historyFilter === st ? 'btn-primary' : 'btn-secondary') + '" data-hist-flt="' + st + '">' + st + '</button>';
      }).join('') +
      '</div>' +
      '<div class="card"><div class="table-wrapper"><table class="data-table">' +
      '<thead><tr><th>Date</th><th>Investor</th><th>Finding &amp; Evidence</th><th>Confidence</th><th>Review Decision</th><th>Action Taken</th></tr></thead>' +
      '<tbody>' +
      (list.length ? list.map(function (h) {
        var cls = h.reviewStatus === 'Confirmed' || h.reviewStatus === 'Follow-up Created' ? 'badge-success' : (h.reviewStatus === 'Dismissed' ? 'badge-neutral' : 'badge-warning');
        return '<tr>' +
          '<td class="mono text-xs text-muted" style="white-space:nowrap;">' + S.formatDate(h.analyzedAt) + '</td>' +
          '<td><button type="button" class="lead-name-link" data-hist-lead="' + h.leadId + '">' + S.escapeHtml(h.leadName) + '</button><div class="text-xs text-muted">' + S.escapeHtml(h.source + ' · ' + h.language) + '</div></td>' +
          '<td><div class="text-sm fw-500 text-strong">' + S.escapeHtml(h.findingTitle) + '</div><div class="text-xs text-muted mt-1">"' + S.escapeHtml(h.evidence) + '"</div></td>' +
          '<td class="mono text-xs">' + h.confidence + '%</td>' +
          '<td><span class="badge ' + cls + '">' + S.escapeHtml(h.reviewStatus) + '</span></td>' +
          '<td class="text-xs text-secondary">' + S.escapeHtml(h.followupAction) + '</td>' +
          '</tr>';
      }).join('') : '<tr><td colspan="6" class="text-center text-sm text-muted">No review records match this filter.</td></tr>') +
      '</tbody></table></div></div>';

    mount.querySelectorAll('[data-hist-flt]').forEach(function (btn) {
      btn.onclick = function () { historyFilter = btn.getAttribute('data-hist-flt'); render(parentContainer, 'history'); };
    });
    mount.querySelectorAll('[data-hist-lead]').forEach(function (btn) {
      btn.onclick = function () { window.SIPCRM.App.navigate('lead-detail', btn.getAttribute('data-hist-lead')); };
    });
  }

  window.SIPCRM.Modules.TrustLens = {
    render: render,
    renderConfusionRadarScreen: renderConfusionRadarScreen
  };
})();
