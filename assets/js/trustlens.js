/* ==========================================================================
   Flagship Innovation Two — SIP TrustLens (Conversation Inbox-First Workflow)
   Workflow:
     Conversation Inbox -> Select Investor -> View Conversation History ->
     Select Conversation -> Analyze with AI -> Review Evidence-Linked Findings
   Relationships:
     Investor -> Multiple Conversations -> Multiple Analysis Records ->
     Findings -> Follow-up Tasks (all persisted in shared localStorage state).
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  /* ---------- AI Analysis Provider ---------- */
  window.SIPCRM.AIProvider = {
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

      // Check curated sample transcripts first for rich multi-language demonstrations
      var matchedSample = (state.trustLensSamples || []).find(function (s) {
        return text.indexOf(s.transcript.slice(0, 48)) !== -1;
      });
      if (matchedSample) {
        return {
          language: matchedSample.language,
          findings: JSON.parse(JSON.stringify(matchedSample.findings)).map(function (f) {
            f.id = window.SIPCRM.Store.generateId('FND');
            f.reviewStatus = 'Pending Review';
            return f;
          }),
          topicStates: JSON.parse(JSON.stringify(matchedSample.topicStates))
        };
      }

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
        return text.slice(0, 150);
      }

      if (/guarant|fixed\s*\d|fixed profit|sure return|10%|12%|নিশ্চিত/i.test(text)) {
        topicStates.return_expectations = 'needs_clarification';
        topicStates.investment_risk = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Misconception detected',
          topicKey: 'return_expectations',
          title: 'Potential belief that SIP returns are guaranteed or fixed',
          evidence: findSentence(/guarant|fixed|profit|return|10%|12%|নিশ্চিত/i),
          confidence: 93,
          explanation: 'The conversation excerpt suggests an expectation of fixed or guaranteed returns rather than market-linked performance.',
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

      if (/withdraw|lock|fdr|abroad|emergency|তুলতে|তোলা|আটকে/i.test(text)) {
        topicStates.withdrawal_conditions = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Question raised',
          topicKey: 'withdrawal_conditions',
          title: 'Investor asked about withdrawal flexibility or lock-in terms',
          evidence: findSentence(/withdraw|lock|fdr|abroad|emergency|তোলা|আটকে/i),
          confidence: 89,
          explanation: 'Investor requested clarity on liquidity and withdrawal rules before signing or proceeding.',
          kbId: 'KB-05',
          suggestedAction: 'Share verified approved IDLC product documentation outlining exact withdrawal timelines and conditions.',
          responses: {
            simple: 'Product information requires verification. Please consult the approved product documentation for exact withdrawal conditions and processing timelines.',
            whatsapp: 'Regarding withdrawal rules: exact timelines and unit surrender terms are outlined in the approved IDLC product documentation. I will share the official document with you right away.',
            guide: '1. Never guess lock-in periods.\n2. Share official IDLC withdrawal documentation (KB-05).'
          },
          reviewStatus: 'Pending Review'
        });
      }

      if (/fee|charge|penalty|hidden|cost|চার্জ|ফি/i.test(text)) {
        topicStates.fees_and_charges = 'needs_clarification';
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Knowledge gap',
          topicKey: 'fees_and_charges',
          title: 'Investor asked about applicable fees, penalties, or charges',
          evidence: findSentence(/fee|charge|penalty|hidden|cost|চার্জ|ফি/i),
          confidence: 88,
          explanation: 'Investor wants transparent confirmation of fees or debit charges before continuing.',
          kbId: 'KB-06',
          suggestedAction: 'Provide the approved official fee schedule without quoting unverified figures.',
          responses: {
            simple: 'Product information requires verification. Please consult the approved product documentation for the complete, transparent fee schedule.',
            whatsapp: 'All applicable charges are listed clearly in the official IDLC product documentation. I am sharing the verified fee sheet for your review.',
            guide: '1. Reassure full fee transparency.\n2. Refer strictly to KB-06 / official fee schedule.'
          },
          reviewStatus: 'Pending Review'
        });
      }

      if (/market|down|loss|drop|risk|ঝুঁকি/i.test(text)) {
        topicStates.market_fluctuations = 'needs_clarification';
        if (!findings.some(function (f) { return f.topicKey === 'market_fluctuations'; })) {
          findings.push({
            id: window.SIPCRM.Store.generateId('FND'),
            findingType: 'Question raised',
            topicKey: 'market_fluctuations',
            title: 'Investor raised concern about market downturns or capital loss',
            evidence: findSentence(/market|down|loss|drop|risk|ঝুঁকি/i),
            confidence: 87,
            explanation: 'Investor wants to understand how market downturns impact their monthly SIP holdings.',
            kbId: 'KB-02',
            suggestedAction: 'Explain unit averaging neutrally while noting that market-linked value can fluctuate.',
            responses: {
              simple: 'During market dips, unit prices fall temporarily and your fixed monthly SIP buys more units. Final outcomes remain linked to market performance.',
              whatsapp: 'When markets dip, your fixed monthly amount purchases more units at lower NAV—though unit values can still fluctuate with the market. Happy to walk through this clearly.',
              guide: '1. Validate investor caution.\n2. Explain unit averaging neutrally (KB-02).\n3. Never promise recovery timelines.'
            },
            reviewStatus: 'Pending Review'
          });
        }
      }

      if (/monthly|taka|5,000|8,000|10,000|15,000|installment|মাসে|কাটবে/i.test(text)) {
        topicStates.monthly_contributions = 'verified';
      }
      if (/year|horizon|education|retirement|বছর|bochor/i.test(text)) {
        topicStates.investment_horizon = 'verified';
      }

      if (!findings.length) {
        findings.push({
          id: window.SIPCRM.Store.generateId('FND'),
          findingType: 'Insufficient evidence',
          topicKey: 'how_sip_works',
          title: 'No clear misconception detected in this conversation',
          evidence: text.slice(0, 150) || 'Short conversation excerpt.',
          confidence: 70,
          explanation: 'No explicit misconception indicators appeared in this transcript. Topics not mentioned remain marked "Not discussed".',
          kbId: 'KB-01',
          suggestedAction: 'Confirm clarity on market-linked returns and approved documentation before next milestone.',
          responses: {
            simple: 'Before your next step, let us briefly review how SIP works, market-linked return expectations, and the approved product documentation so every detail is clear.',
            whatsapp: 'Thanks for speaking with us. Let me know if you would like a quick summary of how SIP works and the official IDLC product guide.',
            guide: '1. Cover undiscussed topics proactively.\n2. Never assume silence equals understanding or misunderstanding.'
          },
          reviewStatus: 'Pending Review'
        });
      }

      return { language: lang, findings: findings, topicStates: topicStates };
    }
  };

  /* ---------- Module State ---------- */
  var activeTab = null; // overview | analysis | map | radar | kb | history
  var lastRenderedRole = null;

  // Conversation Inbox & Investor Conversation Detail State
  var inboxView = 'inbox'; // inbox | detail
  var inboxLeadId = null;
  var selectedConvId = null;
  var selectedAnalysisIdx = 0;
  var selectedResponseFmt = {};
  var inboxSearchDebounce = null;
  var inboxPage = 1;
  var inboxPageSize = 8;
  var inboxFilters = {
    quickView: 'all', // all | unanalyzed | analyzed | needs_review
    search: '',
    type: '',
    rep: '',
    language: '',
    status: '',
    dateRange: ''
  };
  var inboxSort = { key: 'latestTimestamp', dir: 'desc' };

  // Understanding Map & History State
  var mapLeadId = 'LD-1001';
  var historyFilter = 'All';

  function getDefaultTabForRole(role) {
    if (role === 'marketing_manager') return 'radar';
    // Conversation Inbox (analysis) is default for Admin, Sales Manager, and Sales Rep
    return 'analysis';
  }

  function getScopedConversations(state) {
    var list = (state.conversations || []).slice();
    if (state.activeRole === 'sales_rep') {
      var myLeadIds = state.leads
        .filter(function (l) { return l.assignedTo === state.activeUserId; })
        .map(function (l) { return l.id; });
      list = list.filter(function (c) { return myLeadIds.indexOf(c.leadId) !== -1; });
    }
    return list;
  }

  function statusBadgeHtml(status) {
    if (status === 'Unanalyzed') return '<span class="badge badge-info"><span class="badge-dot"></span>Unanalyzed</span>';
    if (status === 'Analyzed') return '<span class="badge badge-success"><span class="badge-dot"></span>Analyzed</span>';
    if (status === 'Needs Human Review') return '<span class="badge badge-warning"><span class="badge-dot"></span>Needs Human Review</span>';
    if (status === 'Analysis Failed') return '<span class="badge badge-danger"><span class="badge-dot"></span>Analysis Failed</span>';
    return '<span class="badge badge-neutral">' + window.SIPCRM.Store.escapeHtml(status || 'Unknown') + '</span>';
  }

  function render(container, requestedSubtab, requestedLeadId) {
    var state = window.SIPCRM.Store.getState();
    var UI = window.SIPCRM.UI;
    var P = window.SIPCRM.Permissions;
    var tlLevel = P.getLevel(state.activeRole, 'trustlens'); // assigned | team | campaign | full
    var canEditKb = P.canEditKnowledgeBase(state.activeRole);

    if (requestedSubtab === 'default') {
      activeTab = getDefaultTabForRole(state.activeRole);
      inboxView = 'inbox';
      inboxLeadId = null;
      selectedConvId = null;
    } else if (requestedSubtab) {
      activeTab = requestedSubtab;
    } else if (!activeTab || lastRenderedRole !== state.activeRole) {
      activeTab = getDefaultTabForRole(state.activeRole);
      inboxView = 'inbox';
    }
    lastRenderedRole = state.activeRole;

    if (tlLevel === 'campaign' && ['radar', 'kb'].indexOf(activeTab) === -1) {
      activeTab = 'radar';
    }
    if (tlLevel === 'assigned' && activeTab === 'radar') {
      activeTab = 'analysis';
    }

    // Deep link from Lead Detail ("Open TrustLens") opens that investor's conversation detail directly
    if (requestedLeadId && activeTab === 'analysis') {
      var leadConvs = getScopedConversations(state).filter(function (c) { return c.leadId === requestedLeadId; });
      if (leadConvs.length) {
        leadConvs.sort(function (a, b) { return new Date(b.timestamp) - new Date(a.timestamp); });
        inboxView = 'detail';
        inboxLeadId = requestedLeadId;
        selectedConvId = leadConvs[0].id;
        selectedAnalysisIdx = 0;
      } else {
        inboxView = 'inbox';
        inboxLeadId = null;
      }
      mapLeadId = requestedLeadId;
    }

    var scopedConvs = getScopedConversations(state);
    var unanalyzedCount = scopedConvs.filter(function (c) { return c.analysisStatus === 'Unanalyzed'; }).length;

    var tabs = tlLevel === 'campaign'
      ? [
          { id: 'radar', label: 'Campaign Confusion Radar' },
          { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length }
        ]
      : (tlLevel === 'assigned'
        ? [
            { id: 'analysis', label: 'Conversation Analysis', count: unanalyzedCount > 0 ? unanalyzedCount + ' new' : scopedConvs.length },
            { id: 'overview', label: 'Overview' },
            { id: 'map', label: 'Investor Understanding Map' },
            { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length },
            { id: 'history', label: 'Review History', count: state.trustLensHistory.length }
          ]
        : [
            { id: 'analysis', label: 'Conversation Analysis', count: unanalyzedCount > 0 ? unanalyzedCount + ' new' : scopedConvs.length },
            { id: 'overview', label: 'Overview' },
            { id: 'map', label: 'Investor Understanding Map' },
            { id: 'radar', label: 'Campaign Confusion Radar' },
            { id: 'kb', label: 'Knowledge Base', count: state.knowledgeBase.length },
            { id: 'history', label: 'Review History', count: state.trustLensHistory.length }
          ]);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">TrustLens AI</h1>' +
      '    <p class="page-subtitle">Investor Conversation Intelligence — review recorded conversations, detect misunderstandings, and guide clear replies</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      (tlLevel !== 'campaign' ? '<button type="button" class="btn btn-primary" id="tl-add-conv-top">' + UI.icon('plus', 15) + ' Add Conversation</button>' : '') +
      '  </div>' +
      '</div>' +

      '<div class="feature-brief-card">' +
      '  <div class="feature-brief-head">' +
      '    <span class="feature-brief-title">' + UI.icon('trustlens', 16) + ' What is SIP TrustLens?</span>' +
      '    <span class="badge badge-teal">' + UI.icon('shield', 12) + ' AI Intelligence · Human-Reviewed</span>' +
      '  </div>' +
      '  <p class="feature-brief-desc">SIP TrustLens connects directly to recorded investor calls, WhatsApp chats, emails, and meeting notes inside your CRM. With one click, AI highlights potential misunderstandings in English, Bengali, or Banglish with exact supporting quotes, drafts IDLC-approved explanations, and flags recurring campaign confusion.</p>' +
      '  <div class="feature-brief-pills">' +
      '    <span class="feature-brief-pill">CRM-connected Conversation Inbox</span>' +
      '    <span class="feature-brief-pill">One-click evidence-linked AI analysis</span>' +
      '    <span class="feature-brief-pill">8-topic Investor Understanding Map</span>' +
      '    <span class="feature-brief-pill">Campaign Confusion Radar</span>' +
      '  </div>' +
      '</div>' +

      '<div class="tabs-bar mb-5">' +
      tabs.map(function (t) {
        return '<button type="button" class="tab-btn ' + (activeTab === t.id ? 'active' : '') + '" data-tl-tab="' + t.id + '">' + t.label + (t.count !== undefined ? '<span class="tab-count">' + t.count + '</span>' : '') + '</button>';
      }).join('') +
      '</div>' +

      '<div id="tl-body"></div>';

    var addTop = container.querySelector('#tl-add-conv-top');
    if (addTop) {
      addTop.onclick = function () { openAddConversationModal(container); };
    }

    var body = container.querySelector('#tl-body');
    if (activeTab === 'overview') renderOverviewDashboard(body, state, container, tlLevel);
    else if (activeTab === 'analysis') {
      if (inboxView === 'detail' && inboxLeadId) renderInvestorConversationDetail(body, state, container);
      else renderConversationInbox(body, state, container);
    }
    else if (activeTab === 'map') renderUnderstandingMapScreen(body, state, container);
    else if (activeTab === 'radar') renderConfusionRadarScreen(body, state);
    else if (activeTab === 'kb') renderKnowledgeBaseScreen(body, state, container, canEditKb);
    else if (activeTab === 'history') renderReviewHistoryScreen(body, state, container);

    container.querySelectorAll('[data-tl-tab]').forEach(function (btn) {
      btn.onclick = function () {
        activeTab = btn.getAttribute('data-tl-tab');
        if (activeTab === 'analysis') {
          inboxView = 'inbox';
          inboxLeadId = null;
        }
        render(container, activeTab);
      };
    });
  }

  /* ==========================================================================
     1. CONVERSATION INBOX (Default Screen of TrustLens -> Conversation Analysis)
     ========================================================================== */
  function buildInboxRows(state) {
    var convs = getScopedConversations(state);
    var byLead = {};
    convs.forEach(function (c) {
      if (!byLead[c.leadId]) byLead[c.leadId] = [];
      byLead[c.leadId].push(c);
    });

    var rows = [];
    Object.keys(byLead).forEach(function (leadId) {
      var lead = state.leads.find(function (l) { return l.id === leadId; });
      if (!lead) return;
      var list = byLead[leadId].slice().sort(function (a, b) {
        return new Date(b.timestamp) - new Date(a.timestamp);
      });
      var latest = list[0];
      rows.push({
        lead: lead,
        conversations: list,
        count: list.length,
        latest: latest,
        latestTimestamp: new Date(latest.timestamp).getTime(),
        latestType: latest.type,
        latestLanguage: latest.language,
        latestStatus: latest.analysisStatus
      });
    });

    return rows;
  }

  function renderConversationInbox(mount, state, parentContainer, restoreSearchFocus, savedCaret) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var allConvs = getScopedConversations(state);
    var totalConvs = allConvs.length;
    var unanalyzedConvs = allConvs.filter(function (c) { return c.analysisStatus === 'Unanalyzed'; }).length;
    var analyzedConvs = allConvs.filter(function (c) { return c.analysisStatus === 'Analyzed'; }).length;
    var needsReviewConvs = allConvs.filter(function (c) { return c.analysisStatus === 'Needs Human Review'; }).length;

    var allRows = buildInboxRows(state);
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });

    // Apply Quick View + Search + All Filters
    var filtered = allRows.filter(function (r) {
      if (inboxFilters.quickView === 'unanalyzed' && !r.conversations.some(function (c) { return c.analysisStatus === 'Unanalyzed'; })) return false;
      if (inboxFilters.quickView === 'analyzed' && !r.conversations.some(function (c) { return c.analysisStatus === 'Analyzed'; })) return false;
      if (inboxFilters.quickView === 'needs_review' && !r.conversations.some(function (c) { return c.analysisStatus === 'Needs Human Review'; })) return false;

      if (inboxFilters.search) {
        var q = inboxFilters.search.toLowerCase();
        var hit = r.lead.name.toLowerCase().indexOf(q) !== -1 ||
          r.lead.id.toLowerCase().indexOf(q) !== -1 ||
          (r.lead.company && r.lead.company.toLowerCase().indexOf(q) !== -1);
        if (!hit) return false;
      }
      if (inboxFilters.type && !r.conversations.some(function (c) { return c.type === inboxFilters.type; })) return false;
      if (inboxFilters.rep && r.lead.assignedTo !== inboxFilters.rep) return false;
      if (inboxFilters.language && !r.conversations.some(function (c) { return c.language === inboxFilters.language; })) return false;
      if (inboxFilters.status && r.latestStatus !== inboxFilters.status) return false;
      if (inboxFilters.dateRange) {
        var cutoff = Date.now() - Number(inboxFilters.dateRange) * 86400000;
        if (r.latestTimestamp < cutoff) return false;
      }
      return true;
    });

    // Sort
    filtered.sort(function (a, b) {
      var dir = inboxSort.dir === 'asc' ? 1 : -1;
      var k = inboxSort.key;
      if (k === 'name') return a.lead.name.localeCompare(b.lead.name) * dir;
      if (k === 'id') return a.lead.id.localeCompare(b.lead.id) * dir;
      if (k === 'count') return (a.count - b.count) * dir;
      if (k === 'type') return a.latestType.localeCompare(b.latestType) * dir;
      if (k === 'language') return a.latestLanguage.localeCompare(b.latestLanguage) * dir;
      if (k === 'status') return a.latestStatus.localeCompare(b.latestStatus) * dir;
      return (a.latestTimestamp - b.latestTimestamp) * dir;
    });

    var totalPages = Math.max(1, Math.ceil(filtered.length / inboxPageSize));
    if (inboxPage > totalPages) inboxPage = totalPages;
    var pageRows = filtered.slice((inboxPage - 1) * inboxPageSize, inboxPage * inboxPageSize);

    function sortInd(key) {
      if (inboxSort.key !== key) return '';
      return inboxSort.dir === 'asc' ? ' ↑' : ' ↓';
    }

    var hasActiveFilters = Boolean(inboxFilters.search || inboxFilters.type || inboxFilters.rep || inboxFilters.language || inboxFilters.status || inboxFilters.dateRange || inboxFilters.quickView !== 'all');

    mount.innerHTML =
      /* 4 Conversation Inbox KPI Cards */
      '<div class="kpi-grid-8" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px;">' +
      '  <div class="kpi-card" data-inbox-qv="all" role="button" tabindex="0"><div class="kpi-label">Total Conversations</div><div class="kpi-value num">' + totalConvs + '</div><div class="kpi-foot"><span class="text-xs text-muted">Across ' + allRows.length + ' investors</span></div></div>' +
      '  <div class="kpi-card" data-inbox-qv="unanalyzed" role="button" tabindex="0"><div class="kpi-label">Unanalyzed Conversations</div><div class="kpi-value num text-strong">' + unanalyzedConvs + '</div><div class="kpi-foot"><span class="text-xs text-info">Ready for one-click AI</span></div></div>' +
      '  <div class="kpi-card is-confirmed" data-inbox-qv="analyzed" role="button" tabindex="0"><div class="kpi-label">Analyzed Conversations</div><div class="kpi-value num text-success">' + analyzedConvs + '</div><div class="kpi-foot"><span class="text-xs text-success">Evidence saved</span></div></div>' +
      '  <div class="kpi-card is-alert" data-inbox-qv="needs_review" role="button" tabindex="0"><div class="kpi-label">Needs Human Review</div><div class="kpi-value num text-danger">' + needsReviewConvs + '</div><div class="kpi-foot"><span class="text-xs text-danger">Advisor decision pending</span></div></div>' +
      '</div>' +

      /* View Filter Pills + Secondary Add Conversation Button */
      '<div class="view-mode-bar">' +
      '  <div class="inbox-view-pills">' +
      '    <button type="button" class="btn btn-sm ' + (inboxFilters.quickView === 'all' ? 'btn-primary' : 'btn-secondary') + '" data-inbox-qv="all">All Conversations</button>' +
      '    <button type="button" class="btn btn-sm ' + (inboxFilters.quickView === 'unanalyzed' ? 'btn-primary' : 'btn-secondary') + '" data-inbox-qv="unanalyzed">Unanalyzed (' + unanalyzedConvs + ')</button>' +
      '    <button type="button" class="btn btn-sm ' + (inboxFilters.quickView === 'analyzed' ? 'btn-primary' : 'btn-secondary') + '" data-inbox-qv="analyzed">Analyzed (' + analyzedConvs + ')</button>' +
      '    <button type="button" class="btn btn-sm ' + (inboxFilters.quickView === 'needs_review' ? 'btn-primary' : 'btn-secondary') + '" data-inbox-qv="needs_review">Needs Review (' + needsReviewConvs + ')</button>' +
      '  </div>' +
      '  <div class="flex items-center gap-2">' +
      (hasActiveFilters ? '<button type="button" class="btn btn-ghost btn-sm" id="inbox-clear-flt">Clear Filters</button>' : '') +
      '  </div>' +
      '</div>' +

      /* Search & Filters Bar */
      '<div class="filters-panel">' +
      '  <div class="filters-grid" style="grid-template-columns:repeat(6,minmax(0,1fr));">' +
      '    <div class="form-group"><label class="form-label" for="inb-search">Search Investor</label><input id="inb-search" class="form-input" placeholder="Name, company, or ID" value="' + S.escapeHtml(inboxFilters.search) + '"></div>' +
      '    <div class="form-group"><label class="form-label" for="inb-type">Interaction Type</label><select id="inb-type" class="form-select"><option value="">All types</option>' +
      ['Phone Call', 'WhatsApp', 'Email', 'Meeting Notes', 'Manual Entry'].map(function (t) {
        return '<option value="' + t + '" ' + (inboxFilters.type === t ? 'selected' : '') + '>' + t + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="inb-rep">Salesperson</label><select id="inb-rep" class="form-select"><option value="">All reps</option>' +
      reps.map(function (r) {
        return '<option value="' + r.id + '" ' + (inboxFilters.rep === r.id ? 'selected' : '') + '>' + S.escapeHtml(r.code) + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="inb-lang">Language</label><select id="inb-lang" class="form-select"><option value="">All languages</option>' +
      ['English', 'Bengali', 'Banglish'].map(function (lg) {
        return '<option value="' + lg + '" ' + (inboxFilters.language === lg ? 'selected' : '') + '>' + lg + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="inb-status">AI Status</label><select id="inb-status" class="form-select"><option value="">All statuses</option>' +
      ['Unanalyzed', 'Analyzed', 'Needs Human Review', 'Analysis Failed'].map(function (st) {
        return '<option value="' + st + '" ' + (inboxFilters.status === st ? 'selected' : '') + '>' + st + '</option>';
      }).join('') +
      '    </select></div>' +
      '    <div class="form-group"><label class="form-label" for="inb-date">Date Range</label><select id="inb-date" class="form-select"><option value="">Any time</option><option value="2" ' + (inboxFilters.dateRange === '2' ? 'selected' : '') + '>Last 48 hours</option><option value="7" ' + (inboxFilters.dateRange === '7' ? 'selected' : '') + '>Last 7 days</option><option value="30" ' + (inboxFilters.dateRange === '30' ? 'selected' : '') + '>Last 30 days</option></select></div>' +
      '  </div>' +
      '</div>' +

      /* Conversation Inbox Table */
      '<div class="card">' +
      '  <div class="card-header">' +
      '    <div><h2 class="card-title">Conversation Inbox</h2><p class="card-subtitle">Only CRM leads with at least one recorded conversation appear here. Click any row to view conversation history and run AI analysis.</p></div>' +
      '    <span class="text-xs text-muted">Illustrative demo conversation records</span>' +
      '  </div>' +
      (pageRows.length ?
        '<div class="table-wrapper"><table class="data-table inbox-table">' +
        '  <thead><tr>' +
        '    <th class="sortable" data-inb-sort="name">Investor' + sortInd('name') + '</th>' +
        '    <th class="sortable nowrap" data-inb-sort="id">Lead ID' + sortInd('id') + '</th>' +
        '    <th class="sortable nowrap" data-inb-sort="count" data-numeric="true">Count' + sortInd('count') + '</th>' +
        '    <th class="sortable nowrap" data-inb-sort="type">Latest' + sortInd('type') + '</th>' +
        '    <th class="sortable nowrap" data-inb-sort="latestTimestamp">Date &amp; Time' + sortInd('latestTimestamp') + '</th>' +
        '    <th class="nowrap">Salesperson</th>' +
        '    <th class="sortable nowrap" data-inb-sort="language">Language' + sortInd('language') + '</th>' +
        '    <th class="sortable nowrap" data-inb-sort="status">AI Status' + sortInd('status') + '</th>' +
        '    <th class="text-right nowrap">Action</th>' +
        '  </tr></thead>' +
        '  <tbody>' +
        pageRows.map(function (r) {
          var rep = S.getRepById(state, r.lead.assignedTo);
          return '<tr class="row-clickable" data-inb-open="' + r.lead.id + '">' +
            '<td><div class="flex items-center gap-2">' + UI.companyLogoCircle(r.lead.company, 30) +
            '  <div><div class="fw-500 text-strong nowrap">' + S.escapeHtml(r.lead.name) + '</div><div class="text-xs text-muted nowrap">' + S.escapeHtml(r.lead.company || 'Independent') + '</div></div>' +
            '</div></td>' +
            '<td class="mono text-xs text-muted nowrap">' + r.lead.id + '</td>' +
            '<td class="mono text-xs fw-600 text-strong nowrap" data-numeric="true">' + r.count + (r.count > 1 ? ' records' : ' record') + '</td>' +
            '<td class="nowrap"><span class="badge badge-neutral">' + S.escapeHtml(r.latestType) + '</span></td>' +
            '<td class="mono text-xs text-secondary nowrap">' + S.formatDateTime(r.latest.timestamp) + '</td>' +
            '<td class="text-xs nowrap">' + S.escapeHtml(rep ? rep.code : 'Unassigned') + '</td>' +
            '<td class="text-xs text-strong nowrap">' + S.escapeHtml(r.latestLanguage) + '</td>' +
            '<td class="nowrap">' + statusBadgeHtml(r.latestStatus) + '</td>' +
            '<td class="text-right nowrap"><button type="button" class="btn btn-secondary btn-sm" data-inb-btn="' + r.lead.id + '">View</button></td>' +
            '</tr>';
        }).join('') +
        '  </tbody></table></div>' +
        UI.renderPagination(inboxPage, filtered.length, inboxPageSize)
        : UI.emptyState(
            'No matching conversations found',
            'Adjust your filters or add a new recorded conversation for any CRM lead.',
            '<button type="button" class="btn btn-primary btn-sm" id="inb-empty-add">Add Conversation</button>'
          )) +
      '</div>';

    // Bind Quick View Pills & KPI Cards
    mount.querySelectorAll('[data-inbox-qv]').forEach(function (el) {
      el.onclick = function () {
        inboxFilters.quickView = el.getAttribute('data-inbox-qv');
        inboxPage = 1;
        renderConversationInbox(mount, state, parentContainer);
      };
    });

    // Live Debounced Search preserving focus & caret
    var searchEl = mount.querySelector('#inb-search');
    if (searchEl) {
      if (restoreSearchFocus) {
        searchEl.focus();
        var pos = typeof savedCaret === 'number' ? savedCaret : searchEl.value.length;
        try { searchEl.setSelectionRange(pos, pos); } catch (e) {}
      }
      searchEl.addEventListener('input', function () {
        var caret = searchEl.selectionStart;
        inboxFilters.search = searchEl.value;
        inboxPage = 1;
        clearTimeout(inboxSearchDebounce);
        inboxSearchDebounce = setTimeout(function () {
          renderConversationInbox(mount, state, parentContainer, true, caret);
        }, 160);
      });
    }

    function bindSel(id, key) {
      var el = mount.querySelector('#' + id);
      if (el) el.onchange = function () {
        inboxFilters[key] = el.value;
        inboxPage = 1;
        renderConversationInbox(mount, state, parentContainer);
      };
    }
    bindSel('inb-type', 'type');
    bindSel('inb-rep', 'rep');
    bindSel('inb-lang', 'language');
    bindSel('inb-status', 'status');
    bindSel('inb-date', 'dateRange');

    var clearBtn = mount.querySelector('#inbox-clear-flt');
    if (clearBtn) {
      clearBtn.onclick = function () {
        inboxFilters = { quickView: 'all', search: '', type: '', rep: '', language: '', status: '', dateRange: '' };
        inboxPage = 1;
        renderConversationInbox(mount, state, parentContainer);
      };
    }

    var addBtn = mount.querySelector('#inbox-add-conv');
    if (addBtn) addBtn.onclick = function () { openAddConversationModal(parentContainer); };
    var emptyAdd = mount.querySelector('#inb-empty-add');
    if (emptyAdd) emptyAdd.onclick = function () { openAddConversationModal(parentContainer); };

    // Sort headers
    mount.querySelectorAll('[data-inb-sort]').forEach(function (th) {
      th.onclick = function () {
        var k = th.getAttribute('data-inb-sort');
        if (inboxSort.key === k) inboxSort.dir = inboxSort.dir === 'asc' ? 'desc' : 'asc';
        else { inboxSort.key = k; inboxSort.dir = 'desc'; }
        renderConversationInbox(mount, state, parentContainer);
      };
    });

    // Pagination
    mount.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.onclick = function () {
        inboxPage = Number(btn.getAttribute('data-page'));
        renderConversationInbox(mount, state, parentContainer);
      };
    });

    // Click entire row or View Conversation button -> Open Investor Conversation Detail
    function openLeadConversations(leadId) {
      var convs = getScopedConversations(state)
        .filter(function (c) { return c.leadId === leadId; })
        .sort(function (a, b) { return new Date(b.timestamp) - new Date(a.timestamp); });
      inboxView = 'detail';
      inboxLeadId = leadId;
      selectedConvId = convs[0] ? convs[0].id : null;
      selectedAnalysisIdx = 0;
      render(parentContainer, 'analysis');
    }

    mount.querySelectorAll('tr[data-inb-open]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('button')) return;
        openLeadConversations(tr.getAttribute('data-inb-open'));
      });
    });
    mount.querySelectorAll('[data-inb-btn]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        openLeadConversations(btn.getAttribute('data-inb-btn'));
      };
    });
  }

  /* ==========================================================================
     2. INVESTOR CONVERSATION DETAIL & ONE-CLICK AI ANALYSIS
     ========================================================================== */
  function renderInvestorConversationDetail(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var lead = state.leads.find(function (l) { return l.id === inboxLeadId; });
    if (!lead) {
      inboxView = 'inbox';
      renderConversationInbox(mount, state, parentContainer);
      return;
    }

    var rep = S.getRepById(state, lead.assignedTo);
    var convs = getScopedConversations(state)
      .filter(function (c) { return c.leadId === lead.id; })
      .sort(function (a, b) { return new Date(b.timestamp) - new Date(a.timestamp); });

    if (!convs.length) {
      inboxView = 'inbox';
      renderConversationInbox(mount, state, parentContainer);
      return;
    }

    var currentConv = convs.find(function (c) { return c.id === selectedConvId; }) || convs[0];
    selectedConvId = currentConv.id;
    var convIndex = convs.findIndex(function (c) { return c.id === currentConv.id; });

    var analyses = currentConv.analyses || [];
    if (selectedAnalysisIdx >= analyses.length) selectedAnalysisIdx = 0;
    var activeAnalysis = analyses.length ? analyses[selectedAnalysisIdx] : null;

    // Highlight supporting transcript excerpts when an analysis exists
    var renderedTranscript = S.escapeHtml(currentConv.transcript);
    if (activeAnalysis && activeAnalysis.findings) {
      activeAnalysis.findings.forEach(function (f) {
        if (f.evidence && f.evidence.length > 8) {
          var escEv = S.escapeHtml(f.evidence);
          renderedTranscript = renderedTranscript.replace(escEv, '<mark class="transcript-highlight">' + escEv + '</mark>');
        }
      });
    }

    var timelineHtml = convs.map(function (c, i) {
      var isSel = c.id === currentConv.id;
      var runCount = (c.analyses || []).length;
      return '<button type="button" class="conv-timeline-card ' + (isSel ? 'active' : '') + '" data-pick-conv="' + c.id + '">' +
        '<div class="flex items-center justify-between gap-2">' +
        '  <span class="text-sm fw-600 text-strong">' + S.escapeHtml(c.type) + '</span>' +
        statusBadgeHtml(c.analysisStatus) +
        '</div>' +
        '<div class="mono text-xs text-muted">' + S.formatDateTime(c.timestamp) + (c.duration ? ' · ' + S.escapeHtml(c.duration) : '') + '</div>' +
        '<div class="flex items-center justify-between text-xs text-secondary">' +
        '  <span>' + S.escapeHtml(c.language) + ' · ' + S.escapeHtml(c.source) + '</span>' +
        '  <span class="mono">' + (runCount > 0 ? runCount + ' analysis' : 'Transcript ready') + '</span>' +
        '</div>' +
        '<div class="text-xs text-muted truncate">' + S.escapeHtml(c.transcript.replace(/\n/g, ' ').slice(0, 75)) + '...</div>' +
        '</button>';
    }).join('');

    // Build Analysis Results Section (if analyzed)
    var analysisSectionHtml = '';
    if (activeAnalysis) {
      var topicsHtml = window.SIPCRM.Constants.UNDERSTANDING_TOPICS.map(function (t) {
        var st = (activeAnalysis.topicStates && activeAnalysis.topicStates[t.key]) || 'not_discussed';
        var b = st === 'verified'
          ? '<span class="badge badge-success">Verified</span>'
          : (st === 'needs_clarification'
            ? '<span class="badge badge-warning">Needs clarification</span>'
            : (st === 'uncertain' ? '<span class="badge badge-info">Uncertain</span>' : '<span class="badge badge-neutral">Not discussed</span>'));
        return '<div class="flex items-center justify-between" style="padding:7px 0;border-bottom:1px solid var(--color-border);">' +
          '<span class="text-xs fw-500 text-strong">' + t.label + '</span>' + b +
          '</div>';
      }).join('');

      var versionPicker = analyses.length > 1
        ? '<select id="anl-version-sel" class="form-select" style="width:auto;height:30px;padding:0 10px;font-size:12px;">' +
          analyses.map(function (a, idx) {
            return '<option value="' + idx + '" ' + (idx === selectedAnalysisIdx ? 'selected' : '') + '>Analysis #' + (analyses.length - idx) + (idx === 0 ? ' (Latest)' : ' (Previous)') + ' — ' + S.formatDateTime(a.analyzedAt) + '</option>';
          }).join('') +
          '</select>'
        : '<span class="mono text-xs text-muted">Analyzed ' + S.formatDateTime(activeAnalysis.analyzedAt) + '</span>';

      var findingsHtml = activeAnalysis.findings.map(function (f) {
        var kb = state.knowledgeBase.find(function (k) { return k.id === f.kbId; });
        var fmt = selectedResponseFmt[f.id] || 'simple';
        var respText = (f.responses && f.responses[fmt]) || 'Product information requires verification. Please consult the approved product documentation.';
        var typeCls = f.findingType === 'Misconception detected'
          ? 'badge-danger'
          : (f.findingType === 'Question raised' ? 'badge-warning' : (f.findingType === 'Knowledge gap' ? 'badge-info' : 'badge-neutral'));

        return '<div class="finding-card">' +
          '<div class="flex items-center justify-between gap-2 flex-wrap">' +
          '  <span class="badge ' + typeCls + '"><span class="badge-dot"></span>' + S.escapeHtml(f.findingType) + '</span>' +
          '  <span class="mono text-xs text-muted">Confidence: <strong class="text-strong">' + f.confidence + '%</strong> · ' + S.escapeHtml(f.reviewStatus || 'Pending Review') + '</span>' +
          '</div>' +
          '<div class="text-sm fw-600 text-strong">' + S.escapeHtml(f.title) + '</div>' +
          '<div><div class="text-xs text-muted mb-1">Supporting transcript evidence</div><div class="finding-evidence-quote">"' + S.escapeHtml(f.evidence) + '"</div></div>' +
          '<div class="text-xs text-secondary">' + S.escapeHtml(f.explanation) + '</div>' +
          '<div class="text-xs text-muted">Approved reference: <strong class="text-strong">' + (kb ? S.escapeHtml(kb.id + ' — ' + kb.title) : 'Verify against official documentation') + '</strong></div>' +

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

          '<div class="flex items-center gap-1 flex-wrap pt-1">' +
          '  <button type="button" class="btn btn-accent btn-sm" data-fnd-action="' + f.id + '|Confirmed">Confirm Finding</button>' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-fnd-action="' + f.id + '|Dismissed">Dismiss</button>' +
          '  <button type="button" class="btn btn-secondary btn-sm" data-fnd-action="' + f.id + '|Needs Review">Needs Human Review</button>' +
          '  <button type="button" class="btn btn-primary btn-sm" data-fnd-followup="' + f.id + '">Create Follow-up</button>' +
          '  <button type="button" class="btn btn-danger-outline btn-sm" data-fnd-escalate="' + f.id + '">Escalate</button>' +
          '</div>' +
          '</div>';
      }).join('');

      analysisSectionHtml =
        '<div class="card mt-4" id="conv-analysis-results">' +
        '  <div class="card-header">' +
        '    <div><h3 class="card-title">AI Analysis Results — ' + S.escapeHtml(currentConv.type) + ' (' + currentConv.id + ')</h3><p class="card-subtitle">Linked to this specific conversation and investor profile · Illustrative AI demo findings</p></div>' +
        '    ' + versionPicker +
        '  </div>' +
        '  <div class="card-body">' +
        '    <div class="conv-results-grid">' +
        '      <div>' + findingsHtml + '</div>' +
        '      <div class="card card-body compact">' +
        '        <h4 class="text-sm fw-600 text-strong mb-1">Investor Understanding Map</h4>' +
        '        <p class="text-xs text-muted mb-3">Topics not mentioned remain "Not discussed" rather than misunderstood.</p>' +
        topicsHtml +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    } else {
      analysisSectionHtml =
        '<div class="card mt-4 card-body text-center" style="padding:24px 20px;">' +
        '  <div class="text-md fw-500 text-strong mb-1">' + (currentConv.analysisStatus === 'Analysis Failed' ? 'Previous analysis could not complete' : 'Ready for AI Conversation Analysis') + '</div>' +
        '  <p class="text-sm text-secondary">Click <strong>Analyze Conversation with AI</strong> above to examine only this ' + S.escapeHtml(currentConv.type) + ' (' + currentConv.id + ') — other conversations for ' + S.escapeHtml(lead.name) + ' remain unchanged.</p>' +
        '</div>';
    }

    mount.innerHTML =
      /* Top Bar: Back to Inbox + Open Investor Profile */
      '<div class="flex items-center justify-between gap-3 mb-4 flex-wrap">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="back-to-inbox-btn">' + UI.icon('chevronLeft', 14) + ' Back to Conversation Inbox</button>' +
      '  <div class="flex items-center gap-2">' +
      '    <button type="button" class="btn btn-ghost btn-sm" id="open-lead-profile-btn">Open Full Investor Profile ' + UI.icon('arrowRight', 13) + '</button>' +
      '  </div>' +
      '</div>' +

      /* Compact Investor Context Strip */
      '<div class="card mb-5">' +
      '  <div class="card-body compact">' +
      '    <div class="flex items-center justify-between gap-4 flex-wrap">' +
      '      <div class="flex items-center gap-3">' +
      UI.companyLogoCircle(lead.company, 44) +
      '        <div>' +
      '          <div class="flex items-center gap-2 flex-wrap">' +
      '            <h2 class="text-lg fw-600 text-strong">' + S.escapeHtml(lead.name) + '</h2>' +
      '            <span class="mono text-xs text-muted">' + lead.id + '</span>' +
      UI.stageBadge(lead.stage) +
      '          </div>' +
      '          <div class="text-xs text-secondary mt-1">' + S.escapeHtml(lead.designation || 'Retail Investor') + ' at <strong>' + S.escapeHtml(lead.company || 'Independent') + '</strong> · Assigned to ' + S.escapeHtml(rep ? rep.displayName : 'Unassigned') + '</div>' +
      '        </div>' +
      '      </div>' +
      '      <div class="flex items-center gap-6 flex-wrap">' +
      '        <div><div class="text-xs text-muted">Monthly SIP Intent</div><div class="mono text-sm fw-600 text-strong">' + S.formatBDT(lead.monthlyIntent) + '/mo</div></div>' +
      '        <div><div class="text-xs text-muted">Horizon</div><div class="text-sm fw-500 text-strong">' + S.escapeHtml(lead.horizon) + '</div></div>' +
      '        <div><div class="text-xs text-muted">Conversations</div><div class="mono text-sm fw-600 text-strong">' + convs.length + '</div></div>' +
      '        <div><div class="text-xs text-muted">Latest Interaction</div><div class="text-xs text-strong">' + S.escapeHtml(convs[0].type) + ' · ' + S.formatDate(convs[0].timestamp) + '</div></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      /* 2-Column Investor Conversation Detail Layout */
      '<div class="conv-detail-layout">' +
      '  <div>' +
      '    <div class="flex items-center justify-between mb-3">' +
      '      <h3 class="text-sm fw-600 text-strong">Conversation History (' + convs.length + ')</h3>' +
      '      <div class="flex items-center gap-1">' +
      '        <button type="button" class="btn btn-secondary btn-icon sm" id="conv-prev-btn" ' + (convIndex <= 0 ? 'disabled' : '') + ' title="Newer conversation">' + UI.icon('chevronLeft', 14) + '</button>' +
      '        <button type="button" class="btn btn-secondary btn-icon sm" id="conv-next-btn" ' + (convIndex >= convs.length - 1 ? 'disabled' : '') + ' title="Older conversation">' + UI.icon('chevronRight', 14) + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="conv-timeline-list">' + timelineHtml + '</div>' +
      '  </div>' +

      '  <div>' +
      '    <div class="card">' +
      '      <div class="card-header">' +
      '        <div>' +
      '          <div class="flex items-center gap-2 flex-wrap">' +
      '            <h3 class="card-title">' + S.escapeHtml(currentConv.type) + ' — ' + S.escapeHtml(currentConv.source) + '</h3>' +
      statusBadgeHtml(currentConv.analysisStatus) +
      '            <span class="badge badge-neutral">' + S.escapeHtml(currentConv.language) + '</span>' +
      '          </div>' +
      '          <p class="card-subtitle">' + S.formatDateTime(currentConv.timestamp) + (currentConv.duration ? ' · Duration: ' + S.escapeHtml(currentConv.duration) : '') + ' · Record ID: ' + currentConv.id + '</p>' +
      '        </div>' +
      '        <div class="flex items-center gap-2 flex-wrap">' +
      (analyses.length
        ? '<button type="button" class="btn btn-secondary btn-sm" id="view-prev-ai-btn">' + UI.icon('eye', 14) + ' View Previous Analysis</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="run-ai-btn">' + UI.icon('refresh', 14) + ' Reanalyze Conversation</button>'
        : '<button type="button" class="btn btn-primary" id="run-ai-btn">' + UI.icon('trustlens', 15) + ' Analyze Conversation with AI</button>') +
      '        </div>' +
      '      </div>' +
      '      <div class="card-body">' +
      '        <div class="conv-transcript-panel">' + renderedTranscript + '</div>' +
      '      </div>' +
      '    </div>' +
      analysisSectionHtml +
      '  </div>' +
      '</div>';

    // Navigation & Switchers
    mount.querySelector('#back-to-inbox-btn').onclick = function () {
      inboxView = 'inbox';
      inboxLeadId = null;
      render(parentContainer, 'analysis');
    };
    mount.querySelector('#open-lead-profile-btn').onclick = function () {
      window.SIPCRM.App.navigate('lead-detail', lead.id);
    };
    var addLeadConvBtn = mount.querySelector('#add-conv-this-lead');
    if (addLeadConvBtn) {
      addLeadConvBtn.onclick = function () {
        openAddConversationModal(parentContainer, lead.id);
      };
    }
    mount.querySelector('#conv-prev-btn').onclick = function () {
      if (convIndex > 0) {
        selectedConvId = convs[convIndex - 1].id;
        selectedAnalysisIdx = 0;
        renderInvestorConversationDetail(mount, S.getState(), parentContainer);
      }
    };
    mount.querySelector('#conv-next-btn').onclick = function () {
      if (convIndex < convs.length - 1) {
        selectedConvId = convs[convIndex + 1].id;
        selectedAnalysisIdx = 0;
        renderInvestorConversationDetail(mount, S.getState(), parentContainer);
      }
    };
    mount.querySelectorAll('[data-pick-conv]').forEach(function (card) {
      card.onclick = function () {
        selectedConvId = card.getAttribute('data-pick-conv');
        selectedAnalysisIdx = 0;
        renderInvestorConversationDetail(mount, S.getState(), parentContainer);
      };
    });

    // One-click AI Analysis (analyzes ONLY selectedConvId, preserves prior history!)
    function executeOneClickAnalysis() {
      var st = S.getState();
      var res = window.SIPCRM.AIProvider.analyzeTranscript(currentConv.transcript, lead.id, currentConv.type, st);
      var saved = S.saveConversationAnalysis(currentConv.id, res);
      if (saved) {
        selectedAnalysisIdx = 0;
        UI.toast('Analyzed ' + currentConv.type + ' (' + currentConv.id + ') — ' + saved.analysis.findings.length + ' finding(s) linked to ' + lead.name + '.', 'success');
        render(parentContainer, 'analysis');
      }
    }

    var runBtn = mount.querySelector('#run-ai-btn');
    if (runBtn) runBtn.onclick = executeOneClickAnalysis;
    var runEmptyBtn = mount.querySelector('#run-ai-empty-btn');
    if (runEmptyBtn) runEmptyBtn.onclick = executeOneClickAnalysis;

    var viewPrevBtn = mount.querySelector('#view-prev-ai-btn');
    if (viewPrevBtn) {
      viewPrevBtn.onclick = function () {
        if (analyses.length > 1) {
          selectedAnalysisIdx = (selectedAnalysisIdx + 1) % analyses.length;
          renderInvestorConversationDetail(mount, S.getState(), parentContainer);
        }
        var target = mount.querySelector('#conv-analysis-results');
        if (target && target.scrollIntoView) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    }

    var verSel = mount.querySelector('#anl-version-sel');
    if (verSel) {
      verSel.onchange = function () {
        selectedAnalysisIdx = Number(verSel.value);
        renderInvestorConversationDetail(mount, S.getState(), parentContainer);
      };
    }

    // Response Format Switch & Copy
    mount.querySelectorAll('[data-resp-fmt]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-resp-fmt').split('|');
        selectedResponseFmt[parts[0]] = parts[1];
        renderInvestorConversationDetail(mount, S.getState(), parentContainer);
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
            UI.toast('Response ready to copy.', 'info');
          });
        } else {
          UI.toast('Response copied.', 'success');
        }
      };
    });

    // Human-in-the-loop Finding Decisions saved onto BOTH the specific conversation AND investor history!
    function applyFindingDecision(findingId, decision, actionNote) {
      var st = S.getState();
      var convObj = (st.conversations || []).find(function (c) { return c.id === currentConv.id; });
      if (!convObj || !convObj.analyses || !convObj.analyses[selectedAnalysisIdx]) return;
      var anlObj = convObj.analyses[selectedAnalysisIdx];
      var fObj = anlObj.findings.find(function (x) { return x.id === findingId; });
      if (!fObj) return;

      fObj.reviewStatus = decision;
      var anyPending = anlObj.findings.some(function (x) { return x.reviewStatus === 'Pending Review' || x.reviewStatus === 'Needs Review'; });
      convObj.analysisStatus = anyPending ? 'Needs Human Review' : 'Analyzed';

      var leadObj = st.leads.find(function (l) { return l.id === lead.id; });
      var actor = (st.roleProfiles[st.activeRole] || {}).name || 'Sales Advisor';
      if (leadObj) {
        if (decision === 'Confirmed' || decision === 'Follow-up Created') {
          leadObj.trustLensAlert = 'Needs Clarification';
          if (leadObj.understandingMap && leadObj.understandingMap[fObj.topicKey]) {
            leadObj.understandingMap[fObj.topicKey] = { state: 'needs_clarification', updatedAt: S.todayISO(), note: fObj.title };
          }
        } else if (decision === 'Dismissed') {
          leadObj.trustLensAlert = 'Clear';
        }
      }

      st.trustLensHistory.unshift({
        id: S.generateId('TL-HIST'),
        leadId: lead.id,
        leadName: lead.name,
        conversationId: convObj.id,
        campaignId: lead.campaignId,
        source: convObj.type,
        language: convObj.language,
        analyzedAt: new Date().toISOString(),
        transcriptSnippet: convObj.transcript.slice(0, 140),
        findingType: fObj.findingType,
        topicKey: fObj.topicKey,
        findingTitle: fObj.title,
        evidence: fObj.evidence,
        confidence: fObj.confidence,
        reviewStatus: decision,
        reviewedBy: actor,
        followupAction: actionNote || decision,
        kbId: fObj.kbId
      });
      S.addAudit(st, actor, convObj.id, 'TrustLens finding "' + fObj.title + '" marked ' + decision);
      S.saveState(st);
    }

    mount.querySelectorAll('[data-fnd-action]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-fnd-action').split('|');
        applyFindingDecision(parts[0], parts[1], '');
        UI.toast('Finding marked as ' + parts[1] + ' and saved to conversation history.', 'success');
        render(parentContainer, 'analysis');
      };
    });

    mount.querySelectorAll('[data-fnd-followup]').forEach(function (btn) {
      btn.onclick = function () {
        var fid = btn.getAttribute('data-fnd-followup');
        var f = activeAnalysis.findings.find(function (x) { return x.id === fid; });
        if (!f) return;
        var created = S.createTask({
          leadId: lead.id,
          assignedTo: lead.assignedTo,
          type: currentConv.type === 'WhatsApp' ? 'WhatsApp Follow-up' : 'Phone Call',
          title: 'Clarify: ' + f.title,
          description: f.suggestedAction + ' (Conversation ' + currentConv.id + ', Ref: ' + f.kbId + ')',
          dueDate: S.todayISO(),
          priority: 'High',
          triggeredByRule: 'TrustLens AI (' + currentConv.id + ')'
        });
        applyFindingDecision(fid, 'Follow-up Created', 'Created follow-up task ' + created.id);
        UI.toast('Follow-up task ' + created.id + ' created and linked to ' + lead.name + '.', 'success');
        render(parentContainer, 'analysis');
      };
    });

    mount.querySelectorAll('[data-fnd-escalate]').forEach(function (btn) {
      btn.onclick = function () {
        var fid = btn.getAttribute('data-fnd-escalate');
        var f = activeAnalysis.findings.find(function (x) { return x.id === fid; });
        var st = S.getState();
        st.notifications.unshift({
          id: S.generateId('NTF'),
          type: 'warning',
          title: 'TrustLens Escalation — ' + lead.name,
          detail: (f ? f.title : 'Manager review requested') + ' (' + currentConv.id + ')',
          route: 'trustlens',
          leadId: lead.id,
          read: false,
          createdAt: new Date().toISOString()
        });
        S.saveState(st);
        applyFindingDecision(fid, 'Needs Review', 'Escalated to Sales Manager');
        UI.toast('Conversation finding escalated to Sales Manager.', 'warning');
        render(parentContainer, 'analysis');
      };
    });
  }

  /* ---------- Secondary Modal: Add Conversation ---------- */
  function openAddConversationModal(parentContainer, preselectedLeadId) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var availableLeads = state.activeRole === 'sales_rep'
      ? state.leads.filter(function (l) { return l.assignedTo === state.activeUserId; })
      : state.leads;

    UI.openModal({
      title: 'Add Recorded Conversation',
      subtitle: 'Links a new call, WhatsApp, email, or meeting transcript directly to an existing CRM investor',
      size: 'md',
      bodyHtml:
        '<div class="form-grid">' +
        '  <div class="form-group full"><label class="form-label" for="ac-lead">Existing Investor <span class="form-required">*</span></label><select id="ac-lead" class="form-select">' +
        availableLeads.map(function (l) {
          return '<option value="' + l.id + '" ' + (l.id === preselectedLeadId ? 'selected' : '') + '>' + S.escapeHtml(l.name) + ' (' + l.id + ' · ' + S.escapeHtml(l.company || 'Independent') + ')</option>';
        }).join('') +
        '  </select></div>' +
        '  <div class="form-group"><label class="form-label" for="ac-type">Interaction Source</label><select id="ac-type" class="form-select"><option>Phone Call</option><option>WhatsApp</option><option>Email</option><option>Meeting Notes</option><option>Manual Entry</option></select></div>' +
        '  <div class="form-group"><label class="form-label" for="ac-lang">Language</label><select id="ac-lang" class="form-select"><option>English</option><option>Bengali</option><option>Banglish</option></select></div>' +
        '  <div class="form-group"><label class="form-label" for="ac-dur">Duration (Optional)</label><input id="ac-dur" class="form-input mono" placeholder="e.g., 05m 10s"></div>' +
        '  <div class="form-group"><label class="form-label" for="ac-file">Upload TXT / CSV Transcript</label><input type="file" id="ac-file" accept=".txt,.csv" class="form-input"></div>' +
        '  <div class="form-group full"><label class="form-label" for="ac-txt">Conversation Transcript <span class="form-required">*</span></label><textarea id="ac-txt" class="form-textarea" rows="6" placeholder="Paste conversation transcript with speaker labels..."></textarea></div>' +
        '</div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="ac-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="ac-save">Save Conversation</button>',
      onMount: function (dialog, close) {
        var txtEl = dialog.querySelector('#ac-txt');
        dialog.querySelector('#ac-file').onchange = function (e) {
          var file = e.target.files && e.target.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () { txtEl.value = String(reader.result || ''); };
          reader.readAsText(file);
        };
        dialog.querySelector('#ac-cancel').onclick = close;
        dialog.querySelector('#ac-save').onclick = function () {
          var transcript = txtEl.value.trim();
          if (!transcript) {
            UI.toast('Please paste or upload a conversation transcript.', 'warning');
            return;
          }
          var leadId = dialog.querySelector('#ac-lead').value;
          var created = S.addConversation({
            leadId: leadId,
            type: dialog.querySelector('#ac-type').value,
            source: dialog.querySelector('#ac-type').value,
            language: dialog.querySelector('#ac-lang').value,
            duration: dialog.querySelector('#ac-dur').value.trim(),
            transcript: transcript
          });
          UI.toast('Conversation ' + created.id + ' saved and ready for AI analysis.', 'success');
          close();
          activeTab = 'analysis';
          inboxView = 'detail';
          inboxLeadId = leadId;
          selectedConvId = created.id;
          selectedAnalysisIdx = 0;
          render(parentContainer, 'analysis');
        };
      }
    });
  }

  /* ==========================================================================
     0. TRUSTLENS AI OVERVIEW DASHBOARD
     ========================================================================== */
  function renderOverviewDashboard(mount, state, parentContainer, tlLevel) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var convs = getScopedConversations(state);

    var analyzedCount = 128 + convs.filter(function (c) { return c.analysisStatus === 'Analyzed'; }).length;
    var gapsCount = 34 + convs.filter(function (c) { return c.analysisStatus === 'Needs Human Review'; }).length;
    var reviewCount = 12 + convs.filter(function (c) { return c.analysisStatus === 'Needs Human Review'; }).length;
    var followupsCount = 27 + state.trustLensHistory.filter(function (h) { return h.reviewStatus === 'Follow-up Created'; }).length;

    var concerns = [
      { label: 'Return expectations', pct: 42, color: '#C82027', note: 'Questions assuming guaranteed or fixed annual SIP returns' },
      { label: 'Withdrawal conditions', pct: 28, color: '#D97706', note: 'Comparing SIP liquidity to fixed-term bank deposits (FDR)' },
      { label: 'Market fluctuations', pct: 19, color: '#18181B', note: 'Uncertainty about unit values during short-term market dips' }
    ];

    var recentFindings = [
      { leadId: 'LD-1001', name: 'Rahim Ahmed', status: 'Misconception detected', badgeCls: 'badge-danger', topic: 'Return expectations · English call' },
      { leadId: 'LD-1002', name: 'Nusrat Jahan', status: 'Needs clarification', badgeCls: 'badge-warning', topic: 'Withdrawal conditions · Bengali WhatsApp' },
      { leadId: 'LD-1003', name: 'Tanvir Hasan', status: 'Not discussed', badgeCls: 'badge-neutral', topic: 'Fees & charges · Onboarding email' }
    ];

    var canRadar = tlLevel !== 'assigned';

    mount.innerHTML =
      '<div class="kpi-grid-8" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:20px;">' +
      '  <div class="kpi-card" data-tl-jump="analysis" role="button" tabindex="0"><div class="kpi-label">Conversations Analyzed</div><div class="kpi-value num">' + analyzedCount + '</div><div class="kpi-foot"><span class="text-xs text-muted">EN · BN · Banglish</span><span class="text-xs">Inbox →</span></div></div>' +
      '  <div class="kpi-card" data-tl-jump="map" role="button" tabindex="0"><div class="kpi-label">Knowledge Gaps Detected</div><div class="kpi-value num text-strong">' + gapsCount + '</div><div class="kpi-foot"><span class="text-xs text-muted">Across 8 SIP topics</span><span class="text-xs">View Map →</span></div></div>' +
      '  <div class="kpi-card is-alert" data-tl-jump="history|Needs Review" role="button" tabindex="0"><div class="kpi-label">Needs Human Review</div><div class="kpi-value num text-danger">' + reviewCount + '</div><div class="kpi-foot"><span class="text-xs text-danger">Awaiting advisor check</span><span class="text-xs">Review →</span></div></div>' +
      '  <div class="kpi-card is-confirmed" data-tl-jump="history|Follow-up Created" role="button" tabindex="0"><div class="kpi-label">Follow-ups Created</div><div class="kpi-value num text-success">' + followupsCount + '</div><div class="kpi-foot"><span class="text-xs text-success">Actioned by advisors</span><span class="text-xs">History →</span></div></div>' +
      '</div>' +

      '<div class="dashboard-grid-2">' +
      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">Most observed investor concerns</h2><p class="card-subtitle">Share of analyzed conversations raising each SIP topic</p></div>' +
      (canRadar ? '<button type="button" class="btn btn-ghost btn-sm" data-tl-jump="radar">Confusion Radar ' + UI.icon('arrowRight', 13) + '</button>' : '') +
      '    </div>' +
      '    <div class="card-body">' +
      concerns.map(function (c) {
        return '<div class="sip-compare-row"><div class="flex items-center justify-between"><span class="text-sm fw-500 text-strong">' + c.label + '</span><span class="mono fw-600 text-strong">' + c.pct + '%</span></div><div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:' + c.pct + '%;background:' + c.color + ';"></div></div><span class="text-xs text-muted">' + c.note + '</span></div>';
      }).join('') +
      '    </div>' +
      '  </div>' +

      '  <div class="card">' +
      '    <div class="card-header"><div><h2 class="card-title">Recent AI findings</h2><p class="card-subtitle">Click any investor to open their conversation history</p></div><button type="button" class="btn btn-ghost btn-sm" data-tl-jump="history">Review History ' + UI.icon('arrowRight', 13) + '</button></div>' +
      '    <div class="card-body">' +
      '      <div class="action-list">' +
      recentFindings.map(function (rf) {
        var lead = state.leads.find(function (l) { return l.id === rf.leadId; });
        return '<div class="action-row" data-tl-open-lead="' + rf.leadId + '">' +
          '<div class="flex items-center gap-3">' + UI.companyLogoCircle(lead ? lead.company : 'Grameenphone', 32) +
          '  <div><div class="action-row-title">' + S.escapeHtml(rf.name) + ' <span class="mono text-xs text-muted">' + rf.leadId + '</span></div><div class="action-row-meta">' + S.escapeHtml(rf.topic) + '</div></div>' +
          '</div>' +
          '<span class="badge ' + rf.badgeCls + '"><span class="badge-dot"></span>' + S.escapeHtml(rf.status) + '</span>' +
          '</div>';
      }).join('') +
      '      </div>' +
      '      <div class="text-xs text-muted mt-4 pt-3" style="border-top:1px solid var(--color-border);">Illustrative dashboard data. Every AI finding requires salesperson verification.</div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    mount.querySelectorAll('[data-tl-jump]').forEach(function (el) {
      el.onclick = function () {
        var parts = el.getAttribute('data-tl-jump').split('|');
        activeTab = parts[0];
        if (parts[0] === 'analysis') inboxView = 'inbox';
        if (parts[1]) historyFilter = parts[1];
        render(parentContainer, activeTab);
      };
    });
    mount.querySelectorAll('[data-tl-open-lead]').forEach(function (row) {
      row.onclick = function () {
        var lid = row.getAttribute('data-tl-open-lead');
        activeTab = 'analysis';
        render(parentContainer, 'analysis', lid);
      };
    });
  }

  /* ==========================================================================
     3. INVESTOR UNDERSTANDING MAP
     ========================================================================== */
  function renderUnderstandingMapScreen(mount, state, parentContainer) {
    var S = window.SIPCRM.Store;
    var scopedLeads = state.activeRole === 'sales_rep'
      ? state.leads.filter(function (l) { return l.assignedTo === state.activeUserId; })
      : state.leads;
    var lead = scopedLeads.find(function (l) { return l.id === mapLeadId; }) || scopedLeads[0];
    mapLeadId = lead.id;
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
      scopedLeads.map(function (l) {
        return '<option value="' + l.id + '" ' + (l.id === lead.id ? 'selected' : '') + '>' + S.escapeHtml(l.name) + ' (' + l.id + ')</option>';
      }).join('') +
      '    </select>' +
      '  </div>' +
      '  <div class="card-body compact">' +
      '    <div class="notice-banner teal mb-4">' + window.SIPCRM.UI.icon('info', 16) +
      '      <span class="text-xs"><strong>Recommended next topic for ' + S.escapeHtml(lead.name) + ':</strong> ' + (nextTopic ? nextTopic.label : 'All core SIP topics verified') + '</span>' +
      '    </div>' +
      '    <div class="table-wrapper"><table class="data-table"><thead><tr><th>SIP Topic</th><th>Understanding Status</th><th>Evidence / Previous Explanation</th><th>Last Discussed</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '  </div>' +
      '</div>';

    mount.querySelector('#umap-lead-sel').onchange = function (e) { mapLeadId = e.target.value; render(parentContainer, 'map'); };
    mount.querySelectorAll('[data-umap-topic]').forEach(function (sel) {
      sel.onchange = function () {
        var st = S.getState();
        var target = st.leads.find(function (l) { return l.id === lead.id; });
        var key = sel.getAttribute('data-umap-topic');
        if (target) {
          target.understandingMap[key] = { state: sel.value, updatedAt: S.todayISO(), note: 'Updated manually by sales advisor' };
          var anyNeeds = Object.keys(target.understandingMap).some(function (k) { return target.understandingMap[k].state === 'needs_clarification'; });
          target.trustLensAlert = anyNeeds ? 'Needs Clarification' : 'Clear';
          S.saveState(st);
          window.SIPCRM.UI.toast('Updated topic status for ' + target.name + '.', 'success');
        }
      };
    });
  }

  /* ==========================================================================
     4. CAMPAIGN CONFUSION RADAR
     ========================================================================== */
  function renderConfusionRadarScreen(mount, state) {
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var radarCampaigns = state.campaigns.filter(function (c) { return Boolean(c.confusionSnapshot); });

    mount.innerHTML =
      '<div class="notice-banner warning mb-5">' + UI.icon('shield', 16) +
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
          '<div class="flex items-baseline justify-between"><span class="radar-stat-big">' + snap.percent + '%</span><span class="mono text-xs text-muted">' + snap.delta + '</span></div>' +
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

  /* ==========================================================================
     5. KNOWLEDGE BASE MANAGEMENT
     ========================================================================== */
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
          '<div class="card-header"><div><span class="mono text-xs text-muted">' + kb.id + '</span><h3 class="card-title">' + S.escapeHtml(kb.title) + '</h3></div><span class="badge badge-navy">' + S.escapeHtml(kb.category) + '</span></div>' +
          '<div class="card-body flex-col gap-3">' +
          '  <p class="text-sm text-secondary">' + S.escapeHtml(kb.summary) + '</p>' +
          '  <div class="finding-evidence-quote text-xs"><strong>Approved talking point:</strong> ' + S.escapeHtml(kb.approvedTalkingPoint) + '</div>' +
          '  <div class="flex items-center justify-between gap-2 pt-2" style="border-top:1px solid var(--color-border);">' +
          '    <span class="text-xs text-warning">' + S.escapeHtml(kb.verificationStatus) + '</span>' +
          (canEditKb ? '<div class="flex items-center gap-1"><button type="button" class="btn btn-ghost btn-sm" data-kb-edit="' + kb.id + '">Edit</button><button type="button" class="btn btn-ghost btn-sm text-danger" data-kb-del="' + kb.id + '">Delete</button></div>' : '') +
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
          message: 'Remove article ' + id + ' from Knowledge Base?',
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

  /* ==========================================================================
     6. REVIEW HISTORY
     ========================================================================== */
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
          '<td><button type="button" class="lead-name-link" data-hist-lead="' + h.leadId + '">' + S.escapeHtml(h.leadName) + '</button><div class="text-xs text-muted">' + S.escapeHtml(h.source + ' · ' + h.language) + (h.conversationId ? ' · ' + h.conversationId : '') + '</div></td>' +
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
