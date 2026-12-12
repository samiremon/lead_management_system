/* ==========================================================================
   IDLC SIP Workspace — Shared State, localStorage Persistence & Business Engine
   Graceful fallback to in-memory store if localStorage is unavailable.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  var STORAGE_KEY = 'idlc_sip_workspace_state_v5';
  var memoryFallback = null;
  var storageAvailable = true;
  var listeners = [];

  function checkStorage() {
    try {
      var testKey = '__sip_storage_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  storageAvailable = checkStorage();

  function loadState() {
    var raw = null;
    if (storageAvailable) {
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        storageAvailable = false;
      }
    }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.leads && parsed.users) {
          memoryFallback = parsed;
          return parsed;
        }
      } catch (e) {
        // Fallback to fresh demo seed if corrupted
      }
    }
    if (!memoryFallback) {
      memoryFallback = window.SIPCRM.buildInitialData();
      saveState(memoryFallback, true);
    }
    return memoryFallback;
  }

  function saveState(state, silent) {
    memoryFallback = state;
    if (storageAvailable) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        // Quota exceeded or restricted storage — gracefully stay in memory
        if (!silent && window.SIPCRM.UI && window.SIPCRM.UI.toast) {
          window.SIPCRM.UI.toast('Browser storage is full. Your latest changes remain active during this session.', 'warning');
        }
      }
    }
    if (!silent) {
      notify();
    }
  }

  function resetDemoData() {
    var fresh = window.SIPCRM.buildInitialData();
    if (storageAvailable) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
    }
    saveState(fresh, false);
    return fresh;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i]();
      } catch (err) {
        console.error('State listener error:', err);
      }
    }
  }

  /* ---------- Formatting & Helpers ---------- */
  function formatBDT(amount) {
    var n = Number(amount || 0);
    return '৳' + Math.round(n).toLocaleString('en-IN');
  }

  function formatDate(isoOrDate) {
    if (!isoOrDate) return '—';
    var d = new Date(isoOrDate);
    if (isNaN(d.getTime())) return String(isoOrDate);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    var h = d.getHours();
    var min = String(d.getMinutes()).padStart(2, '0');
    var ampm = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 || 12;
    return formatDate(iso) + ', ' + h12 + ':' + min + ' ' + ampm;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function daysBetween(dateStrA, dateStrB) {
    var a = new Date(dateStrA);
    var b = new Date(dateStrB);
    return Math.floor((b.getTime() - a.getTime()) / 86400000);
  }

  function normalizePhone(phone) {
    if (!phone) return '';
    var digits = String(phone).replace(/[^0-9]/g, '');
    if (digits.indexOf('880') === 0) {
      digits = digits.slice(3);
    }
    if (digits.indexOf('0') === 0) {
      digits = digits.slice(1);
    }
    return '+880' + digits;
  }

  function isValidBDPhone(phone) {
    var norm = normalizePhone(phone);
    return /^\+8801[3-9][0-9]{8}$/.test(norm);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return prefix + '-' + Math.floor(1000 + Math.random() * 9000);
  }

  /* ---------- Explainable Rule-Based Lead Prioritization ----------
     Transparent operational urgency factors ONLY.
     Never scores financial suitability or predicts investment returns.
  ------------------------------------------------------------------ */
  function evaluatePriority(lead, state) {
    var rules = (state && state.settings && state.settings.priorityRules) || {
      callbackRequestedWeight: 35,
      overdueFollowupWeight: 30,
      blockedMilestoneWeight: 30,
      newLeadAgeHoursThreshold: 24,
      respondedBonusWeight: 10
    };

    if (lead.stage === 'Active SIP' || lead.stage === 'Lost' || lead.stage === 'Not Interested') {
      return {
        level: 'Low',
        score: 5,
        reasons: ['Lead is currently in a closed or active-investor state (' + lead.stage + ').']
      };
    }

    var score = 0;
    var reasons = [];
    var today = todayISO();

    if (lead.callbackRequested) {
      score += rules.callbackRequestedWeight;
      reasons.push('Investor explicitly requested a callback (+' + rules.callbackRequestedWeight + ' urgency).');
    }

    if (lead.nextFollowup && lead.nextFollowup < today) {
      score += rules.overdueFollowupWeight;
      reasons.push('Scheduled follow-up is overdue (due ' + formatDate(lead.nextFollowup) + ').');
    } else if (lead.nextFollowup && lead.nextFollowup === today) {
      score += 15;
      reasons.push('Follow-up is due today (' + formatDate(lead.nextFollowup) + ').');
    }

    if (lead.milestoneOverdue || lead.paymentFailureEvent) {
      score += rules.blockedMilestoneWeight;
      if (lead.paymentFailureEvent) {
        reasons.push('First SIP installment payment failure requires immediate recovery.');
      } else {
        reasons.push('Onboarding milestone (' + lead.stage + ') has exceeded timeline (' + lead.daysInMilestone + ' days).');
      }
    }

    var hoursSinceCreated = Math.max(0, (Date.now() - new Date(lead.createdAt).getTime()) / 3600000);
    if (lead.stage === 'New' && !lead.lastContacted) {
      if (hoursSinceCreated >= rules.newLeadAgeHoursThreshold) {
        score += 25;
        reasons.push('New lead has waited over ' + rules.newLeadAgeHoursThreshold + ' hours without first contact.');
      } else {
        score += 15;
        reasons.push('Fresh new lead awaiting initial welcome contact.');
      }
    }

    if (['Qualified', 'Application Started', 'KYC Pending', 'Mandate Pending', 'First Installment Pending'].indexOf(lead.stage) !== -1 && !lead.milestoneOverdue) {
      score += 15;
      reasons.push('Investor is actively progressing in ' + lead.stage + '.');
    }

    if (lead.responded && !lead.milestoneOverdue) {
      score += rules.respondedBonusWeight;
      reasons.push('Investor has actively responded and engaged in conversation.');
    }

    if (lead.trustLensAlert === 'Needs Clarification') {
      score += 15;
      reasons.push('TrustLens flagged an unresolved investor question or misconception.');
    }

    if ((lead.failedAttempts || 0) >= 3) {
      score += 20;
      reasons.push('Multiple unsuccessful contact attempts (' + lead.failedAttempts + ') need escalation.');
    }

    var level = 'Low';
    if (score >= 70) level = 'Critical';
    else if (score >= 40) level = 'High';
    else if (score >= 15) level = 'Medium';

    if (reasons.length === 0) {
      reasons.push('Standard operational follow-up cadence; no urgent callbacks or overdue actions.');
    }

    return { level: level, score: score, reasons: reasons };
  }

  /* ---------- At-Risk Evaluation (Momentum Engine) ---------- */
  function isLeadAtRisk(lead, state) {
    if (lead.stage === 'Active SIP' || lead.stage === 'Lost' || lead.stage === 'Not Interested') {
      return false;
    }
    var sla = (state && state.settings && state.settings.sla) || {
      firstResponseHours: 24,
      kycPendingDays: 3,
      mandatePendingDays: 3,
      firstInstallmentDays: 2,
      maxUnansweredAttempts: 3
    };
    if (lead.paymentFailureEvent) return true;
    if (lead.milestoneOverdue) return true;
    if (lead.stage === 'KYC Pending' && (lead.daysInMilestone || 0) >= sla.kycPendingDays) return true;
    if (lead.stage === 'Mandate Pending' && (lead.daysInMilestone || 0) >= sla.mandatePendingDays) return true;
    if (lead.stage === 'First Installment Pending' && (lead.daysInMilestone || 0) >= sla.firstInstallmentDays) return true;
    if ((lead.failedAttempts || 0) >= sla.maxUnansweredAttempts) return true;
    if (lead.stage === 'New' && !lead.lastContacted) {
      var hrs = (Date.now() - new Date(lead.createdAt).getTime()) / 3600000;
      if (hrs >= sla.firstResponseHours) return true;
    }
    return false;
  }

  function getTriggeredRuleForLead(lead, state) {
    var rules = (state && state.recoveryRules) || [];
    var sla = (state && state.settings && state.settings.sla) || { kycPendingDays: 3, mandatePendingDays: 3, firstInstallmentDays: 2, firstResponseHours: 24, maxUnansweredAttempts: 3 };
    function findRule(id) {
      return rules.find(function (r) { return r.id === id && r.active; });
    }
    if (lead.paymentFailureEvent) return findRule('RULE-6') || rules[5];
    if (lead.stage === 'KYC Pending' && (lead.daysInMilestone || 0) >= sla.kycPendingDays) return findRule('RULE-2') || rules[1];
    if (lead.stage === 'Mandate Pending' && (lead.daysInMilestone || 0) >= sla.mandatePendingDays) return findRule('RULE-3') || rules[2];
    if (lead.stage === 'First Installment Pending' && (lead.daysInMilestone || 0) >= sla.firstInstallmentDays) return findRule('RULE-4') || rules[3];
    if ((lead.failedAttempts || 0) >= sla.maxUnansweredAttempts) return findRule('RULE-5') || rules[4];
    if (lead.stage === 'New' && !lead.lastContacted) return findRule('RULE-1') || rules[0];
    return findRule('RULE-2') || rules[0];
  }

  function getNextRecommendedAction(lead) {
    if (lead.stage === 'Active SIP') return 'Active investor — schedule quarterly relationship check-in.';
    if (lead.stage === 'Lost' || lead.stage === 'Not Interested') return 'No active outreach; respect investor decision.';
    if (lead.paymentFailureEvent) return 'Call investor to confirm bank balance and reschedule first SIP debit.';
    if (lead.stage === 'KYC Pending') return 'This investor has been waiting for KYC completion for ' + (lead.daysInMilestone || 1) + ' days. Assist with NID and bank document upload.';
    if (lead.stage === 'Mandate Pending') return 'Follow up on bank standing instruction / mandate authorization.';
    if (lead.stage === 'First Installment Pending') return 'Confirm mandate readiness and guide investor through first monthly installment.';
    if (lead.trustLensAlert === 'Needs Clarification') return 'Open TrustLens to review and clarify detected investor question before next call.';
    if (lead.stage === 'New') return 'Make first contact call within SLA and confirm preferred channel.';
    if (lead.stage === 'Qualified') return 'Walk investor through starting their online SIP application.';
    return 'Follow up via ' + (lead.preferredChannel || 'Phone Call') + ' to move investor to the next step.';
  }

  /* ---------- Duplicate Detection ---------- */
  function findDuplicateLead(phone, email, excludeId) {
    var state = loadState();
    var normPhone = phone ? normalizePhone(phone) : '';
    var normEmail = email ? String(email).trim().toLowerCase() : '';
    return state.leads.find(function (l) {
      if (excludeId && l.id === excludeId) return false;
      var phoneMatch = normPhone && normalizePhone(l.phone) === normPhone;
      var emailMatch = normEmail && l.email && l.email.trim().toLowerCase() === normEmail;
      return phoneMatch || emailMatch;
    }) || null;
  }

  /* ---------- Lead Assignment Engine ---------- */
  function selectAssignee(mode, explicitUserId, state) {
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep' && u.active; });
    if (mode === 'manual' && explicitUserId) return explicitUserId;
    if (reps.length === 0) return 'USR-01';

    if (mode === 'workload') {
      var counts = {};
      reps.forEach(function (r) { counts[r.id] = 0; });
      state.leads.forEach(function (l) {
        if (l.stage !== 'Active SIP' && l.stage !== 'Lost' && l.stage !== 'Not Interested' && counts[l.assignedTo] !== undefined) {
          counts[l.assignedTo]++;
        }
      });
      reps.sort(function (a, b) { return counts[a.id] - counts[b.id]; });
      return reps[0].id;
    }

    // Default: round_robin
    var idx = (state.settings.assignment.lastRoundRobinIndex || 0) % reps.length;
    state.settings.assignment.lastRoundRobinIndex = (idx + 1) % reps.length;
    return reps[idx].id;
  }

  /* ---------- Core Data Mutations ---------- */
  function addAudit(state, actor, entity, action) {
    state.auditEvents.unshift({
      id: generateId('AUD'),
      timestamp: new Date().toISOString(),
      actor: actor,
      entity: entity,
      action: action
    });
  }

  function addActivity(leadId, type, summary, outcome) {
    var state = loadState();
    var profile = state.roleProfiles[state.activeRole] || { name: 'Workspace User' };
    var act = {
      id: generateId('ACT'),
      leadId: leadId,
      userId: state.activeUserId || 'USR-01',
      actorName: profile.name,
      type: type,
      summary: summary,
      outcome: outcome || 'Logged',
      timestamp: new Date().toISOString()
    };
    state.activities.unshift(act);
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (lead && (type === 'Phone Call' || type === 'Email' || type === 'WhatsApp Follow-up' || type === 'Meeting')) {
      lead.lastContacted = act.timestamp;
    }
    saveState(state);
    return act;
  }

  function createLead(payload) {
    var state = loadState();
    var assignMode = payload.assignmentMode || state.settings.assignment.mode || 'round_robin';
    var assignedId = selectAssignee(assignMode, payload.assignedTo, state);
    var rep = state.users.find(function (u) { return u.id === assignedId; });
    var nextIdNum = 1001 + state.leads.length;
    while (state.leads.some(function (l) { return l.id === 'LD-' + nextIdNum; })) {
      nextIdNum++;
    }
    var newId = 'LD-' + nextIdNum;
    var now = new Date().toISOString();

    var milestones = {};
    window.SIPCRM.Constants.MILESTONES.forEach(function (m, idx) {
      if (idx === 0) {
        milestones[m.key] = { status: 'completed', completedAt: now, daysInMilestone: 0, health: 'progressing' };
      } else if (idx === 1) {
        milestones[m.key] = { status: 'in_progress', startedAt: now, daysInMilestone: 0, health: 'progressing' };
      } else {
        milestones[m.key] = { status: 'not_started', daysInMilestone: 0, health: 'not_started' };
      }
    });

    var uMap = {};
    window.SIPCRM.Constants.UNDERSTANDING_TOPICS.forEach(function (t) {
      uMap[t.key] = { state: 'not_discussed', updatedAt: null, note: '' };
    });

    var lead = {
      id: newId,
      name: payload.name.trim(),
      company: (payload.company || 'Independent / Self-Employed').trim(),
      designation: (payload.designation || 'Retail Investor').trim(),
      phone: normalizePhone(payload.phone),
      email: (payload.email || '').trim().toLowerCase(),
      city: payload.city || 'Dhaka',
      preferredChannel: payload.preferredChannel || 'Phone Call',
      preferredTime: payload.preferredTime || 'Morning (10:00 AM - 12:00 PM)',
      language: payload.language || 'English',
      productInterest: payload.productInterest || 'IDLC Balanced SIP (Illustrative)',
      monthlyIntent: Number(payload.monthlyIntent || 5000),
      activatedMonthlyAmount: 0,
      horizon: payload.horizon || '5 Years',
      objective: payload.objective || 'Wealth Creation',
      source: payload.source || 'Manual Entry',
      campaignId: payload.campaignId || null,
      landingPageId: payload.landingPageId || null,
      stage: 'New',
      assignedTo: assignedId,
      consentToContact: payload.consentToContact !== false,
      consentTimestamp: payload.consentTimestamp || now,
      unsubscribed: false,
      callbackRequested: Boolean(payload.callbackRequested),
      responded: false,
      failedAttempts: 0,
      paymentFailureEvent: false,
      escalated: false,
      createdAt: now,
      lastContacted: null,
      nextFollowup: todayISO(),
      journeyCompleted: 1,
      daysInMilestone: 0,
      milestoneOverdue: false,
      trustLensAlert: 'Not Analyzed',
      understandingMap: uMap,
      milestones: milestones,
      notes: payload.initialNote ? [{
        id: generateId('NT'),
        author: (state.roleProfiles[state.activeRole] || {}).name || 'Sales Team',
        createdAt: now,
        text: payload.initialNote
      }] : [],
      assignmentHistory: [{
        at: now,
        from: 'Unassigned',
        to: rep ? rep.displayName : assignedId,
        mode: assignMode,
        by: (state.roleProfiles[state.activeRole] || {}).name || 'System'
      }]
    };

    state.leads.unshift(lead);
    state.activities.unshift({
      id: generateId('ACT'),
      leadId: newId,
      userId: assignedId,
      type: 'Lead Created',
      summary: 'New lead captured via ' + lead.source + ' (' + formatBDT(lead.monthlyIntent) + '/mo intent). Assigned to ' + (rep ? rep.code : assignedId) + '.',
      outcome: 'New',
      timestamp: now
    });

    if (lead.landingPageId) {
      var lp = state.landingPages.find(function (p) { return p.id === lead.landingPageId; });
      if (lp) lp.leadsCaptured = (lp.leadsCaptured || 0) + 1;
    }

    addAudit(state, (state.roleProfiles[state.activeRole] || {}).name || 'System', newId, 'Lead created from ' + lead.source + ' and assigned via ' + assignMode);
    saveState(state);
    return lead;
  }

  function updateLeadStage(leadId, newStage, reasonNote) {
    var state = loadState();
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (!lead) return null;
    var oldStage = lead.stage;
    if (oldStage === newStage) return lead;

    lead.stage = newStage;
    lead.daysInMilestone = 0;
    lead.milestoneOverdue = false;

    // Sync milestone progression cleanly without falsely counting verbal interest as active SIP
    var stageToCompleted = {
      'New': 1,
      'Contact Attempted': 1,
      'Contacted': 2,
      'Interested': 3,
      'Qualified': 3,
      'Application Started': 4,
      'KYC Pending': 4,
      'Mandate Pending': 6,
      'First Installment Pending': 8,
      'Active SIP': 11
    };

    if (stageToCompleted[newStage] !== undefined) {
      var target = stageToCompleted[newStage];
      if (newStage === 'Active SIP') {
        lead.activatedMonthlyAmount = lead.monthlyIntent;
        lead.paymentFailureEvent = false;
      } else if (oldStage === 'Active SIP') {
        lead.activatedMonthlyAmount = 0;
      }
      lead.journeyCompleted = Math.min(10, target);
      window.SIPCRM.Constants.MILESTONES.forEach(function (m, idx) {
        if (idx < target) {
          lead.milestones[m.key] = { status: 'completed', completedAt: new Date().toISOString(), daysInMilestone: 0, health: 'progressing' };
        } else if (idx === target) {
          lead.milestones[m.key] = { status: 'in_progress', startedAt: new Date().toISOString(), daysInMilestone: 0, health: 'progressing' };
        } else {
          lead.milestones[m.key] = { status: 'not_started', daysInMilestone: 0, health: 'not_started' };
        }
      });
    }

    var actor = (state.roleProfiles[state.activeRole] || {}).name || 'User';
    state.activities.unshift({
      id: generateId('ACT'),
      leadId: leadId,
      userId: state.activeUserId || lead.assignedTo,
      type: 'Stage Change',
      summary: 'Stage updated from ' + oldStage + ' to ' + newStage + (reasonNote ? ' — ' + reasonNote : ''),
      outcome: newStage,
      timestamp: new Date().toISOString()
    });
    addAudit(state, actor, leadId, 'Stage changed: ' + oldStage + ' -> ' + newStage);
    saveState(state);
    return lead;
  }

  function advanceLeadMilestone(leadId) {
    var state = loadState();
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (!lead) return null;

    var milestones = window.SIPCRM.Constants.MILESTONES;
    var nextIdx = 0;
    for (var i = 0; i < milestones.length; i++) {
      var st = lead.milestones[milestones[i].key];
      if (!st || st.status !== 'completed') {
        nextIdx = i;
        break;
      }
      nextIdx = i + 1;
    }

    if (nextIdx >= milestones.length) return lead;

    var completedMilestone = milestones[nextIdx];
    lead.milestones[completedMilestone.key] = {
      status: 'completed',
      completedAt: new Date().toISOString(),
      daysInMilestone: 0,
      health: 'progressing'
    };

    if (nextIdx + 1 < milestones.length) {
      var upcoming = milestones[nextIdx + 1];
      lead.milestones[upcoming.key] = {
        status: 'in_progress',
        startedAt: new Date().toISOString(),
        daysInMilestone: 0,
        health: 'progressing'
      };
    }

    lead.journeyCompleted = Math.min(10, nextIdx + 1);
    lead.daysInMilestone = 0;
    lead.milestoneOverdue = false;

    // Update CRM stage logically when major onboarding milestones complete
    if (completedMilestone.key === 'kyc_submitted' || completedMilestone.key === 'kyc_verified') {
      lead.stage = 'Mandate Pending';
    } else if (completedMilestone.key === 'mandate_pending' || completedMilestone.key === 'mandate_activated') {
      lead.stage = 'First Installment Pending';
    } else if (completedMilestone.key === 'first_installment_pending' || completedMilestone.key === 'first_installment_confirmed' || completedMilestone.key === 'active_sip') {
      lead.stage = 'Active SIP';
      lead.activatedMonthlyAmount = lead.monthlyIntent;
      lead.paymentFailureEvent = false;
      milestones.forEach(function (m) {
        lead.milestones[m.key] = { status: 'completed', completedAt: new Date().toISOString(), daysInMilestone: 0, health: 'progressing' };
      });
      lead.journeyCompleted = 10;
    }

    var actor = (state.roleProfiles[state.activeRole] || {}).name || 'User';
    state.activities.unshift({
      id: generateId('ACT'),
      leadId: leadId,
      userId: state.activeUserId || lead.assignedTo,
      type: 'Milestone Completed',
      summary: 'Completed milestone "' + completedMilestone.label + '". Investor advanced to ' + lead.stage + '.',
      outcome: lead.stage,
      timestamp: new Date().toISOString()
    });
    addAudit(state, actor, leadId, 'Completed milestone: ' + completedMilestone.label);
    saveState(state);
    return { lead: lead, completedMilestone: completedMilestone };
  }

  function reassignLead(leadId, newUserId, reason) {
    var state = loadState();
    var lead = state.leads.find(function (l) { return l.id === leadId; });
    if (!lead) return null;
    var oldRep = state.users.find(function (u) { return u.id === lead.assignedTo; });
    var newRep = state.users.find(function (u) { return u.id === newUserId; });
    if (!newRep) return null;

    var actor = (state.roleProfiles[state.activeRole] || {}).name || 'Manager';
    lead.assignedTo = newUserId;
    lead.assignmentHistory = lead.assignmentHistory || [];
    lead.assignmentHistory.unshift({
      at: new Date().toISOString(),
      from: oldRep ? oldRep.displayName : 'Unassigned',
      to: newRep.displayName,
      mode: reason || 'Manual Reassignment',
      by: actor
    });

    state.activities.unshift({
      id: generateId('ACT'),
      leadId: leadId,
      userId: newUserId,
      type: 'Assignment Change',
      summary: 'Reassigned from ' + (oldRep ? oldRep.code : 'Unassigned') + ' to ' + newRep.code + (reason ? ' (' + reason + ')' : '') + '.',
      outcome: 'Reassigned',
      timestamp: new Date().toISOString()
    });
    addAudit(state, actor, leadId, 'Reassigned owner to ' + newRep.displayName);
    saveState(state);
    return lead;
  }

  function createTask(payload) {
    var state = loadState();
    var task = {
      id: generateId('TSK'),
      leadId: payload.leadId,
      assignedTo: payload.assignedTo || 'USR-01',
      type: payload.type || 'Phone Call',
      title: payload.title,
      description: payload.description || '',
      dueDate: payload.dueDate || todayISO(),
      priority: payload.priority || 'High',
      status: 'Open',
      triggeredByRule: payload.triggeredByRule || '',
      completionNotes: '',
      createdAt: new Date().toISOString()
    };
    state.tasks.unshift(task);
    var lead = state.leads.find(function (l) { return l.id === payload.leadId; });
    if (lead) {
      if (!lead.nextFollowup || task.dueDate < lead.nextFollowup) {
        lead.nextFollowup = task.dueDate;
      }
      state.activities.unshift({
        id: generateId('ACT'),
        leadId: lead.id,
        userId: task.assignedTo,
        type: 'Task Created',
        summary: 'Scheduled ' + task.type + ': ' + task.title + (task.triggeredByRule ? ' [' + task.triggeredByRule + ']' : ''),
        outcome: 'Due ' + formatDate(task.dueDate),
        timestamp: new Date().toISOString()
      });
    }
    addAudit(state, (state.roleProfiles[state.activeRole] || {}).name || 'User', task.id, 'Created task for ' + payload.leadId + (task.triggeredByRule ? ' via ' + task.triggeredByRule : ''));
    saveState(state);
    return task;
  }

  function addConversation(payload) {
    var state = loadState();
    state.conversations = state.conversations || [];
    var now = new Date().toISOString();
    var conv = {
      id: generateId('CONV'),
      leadId: payload.leadId,
      type: payload.type || 'Phone Call',
      source: payload.source || payload.type || 'Manual Entry',
      language: payload.language || 'English',
      timestamp: payload.timestamp || now,
      duration: payload.duration || '',
      transcript: (payload.transcript || '').trim(),
      analysisStatus: 'Unanalyzed',
      analyses: []
    };
    state.conversations.unshift(conv);
    var lead = state.leads.find(function (l) { return l.id === payload.leadId; });
    if (lead) {
      lead.lastContacted = conv.timestamp;
    }
    state.activities.unshift({
      id: generateId('ACT'),
      leadId: payload.leadId,
      userId: state.activeUserId || (lead ? lead.assignedTo : 'USR-01'),
      type: conv.type,
      summary: 'Recorded ' + conv.type + ' conversation (' + conv.language + ') available in TrustLens Inbox.',
      outcome: 'Transcript Logged',
      timestamp: now
    });
    addAudit(state, (state.roleProfiles[state.activeRole] || {}).name || 'User', conv.id, 'Added conversation for ' + payload.leadId);
    saveState(state);
    return conv;
  }

  function saveConversationAnalysis(convId, result) {
    var state = loadState();
    var conv = (state.conversations || []).find(function (c) { return c.id === convId; });
    if (!conv) return null;

    var analysisRecord = {
      id: generateId('ANL'),
      analyzedAt: new Date().toISOString(),
      language: result.language || conv.language,
      findings: JSON.parse(JSON.stringify(result.findings || [])),
      topicStates: JSON.parse(JSON.stringify(result.topicStates || {}))
    };

    conv.analyses = conv.analyses || [];
    conv.analyses.unshift(analysisRecord);

    var hasNeedsReview = analysisRecord.findings.some(function (f) {
      return f.findingType === 'Misconception detected' || f.findingType === 'Question raised' || f.findingType === 'Knowledge gap';
    });
    conv.analysisStatus = hasNeedsReview ? 'Needs Human Review' : 'Analyzed';

    var lead = state.leads.find(function (l) { return l.id === conv.leadId; });
    if (lead) {
      if (hasNeedsReview) lead.trustLensAlert = 'Needs Clarification';
      Object.keys(analysisRecord.topicStates).forEach(function (topicKey) {
        var nextSt = analysisRecord.topicStates[topicKey];
        if (nextSt !== 'not_discussed' && lead.understandingMap && lead.understandingMap[topicKey]) {
          lead.understandingMap[topicKey] = {
            state: nextSt,
            updatedAt: todayISO(),
            note: 'Updated from TrustLens analysis of ' + conv.id
          };
        }
      });
    }

    var actor = (state.roleProfiles[state.activeRole] || {}).name || 'Sales Advisor';
    state.activities.unshift({
      id: generateId('ACT'),
      leadId: conv.leadId,
      userId: state.activeUserId || (lead ? lead.assignedTo : 'USR-01'),
      type: 'TrustLens Analysis',
      summary: 'Analyzed ' + conv.type + ' (' + conv.id + ') with TrustLens AI — ' + analysisRecord.findings.length + ' finding(s) generated.',
      outcome: conv.analysisStatus,
      timestamp: analysisRecord.analyzedAt
    });
    addAudit(state, actor, conv.id, 'Ran TrustLens AI analysis on conversation ' + conv.id + ' (' + conv.leadId + ')');
    saveState(state);
    return { conv: conv, analysis: analysisRecord };
  }

  function exportCSV(filename, headers, rows) {
    function csvCell(val) {
      var s = val === null || val === undefined ? '' : String(val);
      if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    }
    var lines = [headers.map(csvCell).join(',')];
    rows.forEach(function (r) {
      lines.push(r.map(csvCell).join(','));
    });
    var blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function getRepById(state, id) {
    return state.users.find(function (u) { return u.id === id; }) || null;
  }

  function getCampaignById(state, id) {
    return state.campaigns.find(function (c) { return c.id === id; }) || null;
  }

  /* ---------- Centralized Role-Based Access Control Matrix ---------- */
  var ROLE_MATRIX = {
    sales_rep: {
      label: 'Sales Representative',
      dashboard: 'personal',
      myLeads: 'full',
      allLeads: 'none',
      pipeline: 'personal',
      followups: 'personal',
      activities: 'personal',
      momentum: 'assigned',
      trustlens: 'assigned',
      campaignIntelligence: 'none',
      emailCampaigns: 'none',
      landingPages: 'none',
      posterLibrary: 'none',
      salesTeam: 'none',
      reports: 'personal',
      settings: 'none'
    },
    sales_manager: {
      label: 'Sales Manager',
      dashboard: 'team',
      myLeads: 'full',
      allLeads: 'full',
      pipeline: 'team',
      followups: 'team',
      activities: 'team',
      momentum: 'all',
      trustlens: 'team',
      campaignIntelligence: 'view',
      emailCampaigns: 'view',
      landingPages: 'view',
      posterLibrary: 'view',
      salesTeam: 'manage',
      reports: 'team',
      settings: 'limited'
    },
    marketing_manager: {
      label: 'Marketing Manager',
      dashboard: 'marketing',
      myLeads: 'none',
      allLeads: 'limited',
      pipeline: 'none',
      followups: 'none',
      activities: 'none',
      momentum: 'insights',
      trustlens: 'campaign',
      campaignIntelligence: 'manage',
      emailCampaigns: 'manage',
      landingPages: 'manage',
      posterLibrary: 'manage',
      salesTeam: 'none',
      reports: 'marketing',
      settings: 'limited'
    },
    admin: {
      label: 'Administrator',
      dashboard: 'team',
      myLeads: 'full',
      allLeads: 'full',
      pipeline: 'all',
      followups: 'all',
      activities: 'all',
      momentum: 'full',
      trustlens: 'full',
      campaignIntelligence: 'full',
      emailCampaigns: 'full',
      landingPages: 'full',
      posterLibrary: 'full',
      salesTeam: 'manage',
      reports: 'all',
      settings: 'full'
    }
  };

  var ROUTE_TO_FEATURE = {
    'overview': 'dashboard',
    'my-leads': 'myLeads',
    'all-leads': 'allLeads',
    'pipeline': 'pipeline',
    'followups': 'followups',
    'activities': 'activities',
    'momentum': 'momentum',
    'trustlens': 'trustlens',
    'campaign-intelligence': 'campaignIntelligence',
    'landing-pages': 'landingPages',
    'email-campaigns': 'emailCampaigns',
    'poster-library': 'posterLibrary',
    'sales-team': 'salesTeam',
    'reports': 'reports',
    'settings': 'settings'
  };

  var Permissions = {
    getMatrix: function (role) {
      return ROLE_MATRIX[role] || ROLE_MATRIX.admin;
    },
    getLevel: function (role, feature) {
      var m = ROLE_MATRIX[role] || ROLE_MATRIX.admin;
      return m[feature] || 'none';
    },
    canAccessRoute: function (role, route) {
      if (route === 'lead-detail') {
        return true;
      }
      var feat = ROUTE_TO_FEATURE[route];
      if (!feat) return true;
      return this.getLevel(role, feat) !== 'none';
    },
    canManageMarketing: function (role) {
      return role === 'marketing_manager' || role === 'admin';
    },
    canReassignLeads: function (role) {
      return role === 'sales_manager' || role === 'admin';
    },
    canEditLeads: function (role) {
      return role !== 'marketing_manager';
    },
    canEditRecoveryRules: function (role) {
      return role === 'admin';
    },
    canEditKnowledgeBase: function (role) {
      return role === 'admin';
    },
    getAllowedSettingsSections: function (role) {
      if (role === 'admin') {
        return ['profile', 'team', 'stages', 'priority', 'assignment', 'sla', 'momentum', 'communication', 'templates', 'landing', 'kb', 'demo'];
      }
      if (role === 'sales_manager') {
        return ['profile', 'team', 'stages', 'priority', 'assignment', 'sla'];
      }
      if (role === 'marketing_manager') {
        return ['profile', 'communication', 'templates', 'landing'];
      }
      return [];
    },
    getAllowedReports: function (role) {
      if (role === 'sales_rep') {
        return ['acquisition', 'conversion', 'followup', 'onboarding', 'activation', 'contribution'];
      }
      if (role === 'sales_manager') {
        return ['acquisition', 'conversion', 'sales_rep', 'source', 'followup', 'onboarding', 'activation', 'contribution', 'momentum'];
      }
      if (role === 'marketing_manager') {
        return ['acquisition', 'source', 'conversion', 'trustlens'];
      }
      return ['acquisition', 'conversion', 'sales_rep', 'source', 'followup', 'onboarding', 'activation', 'contribution', 'momentum', 'trustlens'];
    }
  };

  window.SIPCRM.Permissions = Permissions;
  window.SIPCRM.Store = {
    getState: loadState,
    saveState: saveState,
    resetDemoData: resetDemoData,
    subscribe: subscribe,
    notify: notify,
    isStorageAvailable: function () { return storageAvailable; },
    formatBDT: formatBDT,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    todayISO: todayISO,
    daysBetween: daysBetween,
    normalizePhone: normalizePhone,
    isValidBDPhone: isValidBDPhone,
    escapeHtml: escapeHtml,
    generateId: generateId,
    evaluatePriority: evaluatePriority,
    isLeadAtRisk: isLeadAtRisk,
    getTriggeredRuleForLead: getTriggeredRuleForLead,
    getNextRecommendedAction: getNextRecommendedAction,
    findDuplicateLead: findDuplicateLead,
    createLead: createLead,
    updateLeadStage: updateLeadStage,
    advanceLeadMilestone: advanceLeadMilestone,
    reassignLead: reassignLead,
    createTask: createTask,
    addConversation: addConversation,
    saveConversationAnalysis: saveConversationAnalysis,
    addActivity: addActivity,
    addAudit: addAudit,
    exportCSV: exportCSV,
    getRepById: getRepById,
    getCampaignById: getCampaignById
  };
})();
