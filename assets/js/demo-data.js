/* ==========================================================================
   IDLC SIP Workspace — Interconnected Realistic Demo Dataset
   34 realistic Bangladeshi retail investor leads, 5 sales reps, 3+ campaigns,
   6 local SVG posters, 3 landing pages, 11-stage milestones, 6 recovery rules,
   5 TrustLens sample conversations (EN/BN/Banglish), 8 KB articles.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};

  var TODAY = new Date();
  function isoDaysOffset(daysOffset, hourOffset) {
    var d = new Date(TODAY.getTime() + daysOffset * 86400000 + (hourOffset || 0) * 3600000);
    return d.toISOString();
  }

  function dateOnlyOffset(daysOffset) {
    var d = new Date(TODAY.getTime() + daysOffset * 86400000);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  var LEAD_STAGES = [
    'New',
    'Contact Attempted',
    'Contacted',
    'Interested',
    'Qualified',
    'Application Started',
    'KYC Pending',
    'Mandate Pending',
    'First Installment Pending',
    'Active SIP',
    'Not Interested',
    'Lost'
  ];

  var LEAD_SOURCES = [
    'Website Landing Page',
    'Facebook',
    'Referral',
    'Email Campaign',
    'Walk-in',
    'Partner',
    'Manual Entry',
    'Phone Inquiry'
  ];

  var MILESTONES = [
    { key: 'lead_captured', label: 'Lead Captured', short: 'Captured', slaHours: 4 },
    { key: 'contact_established', label: 'Contact Established', short: 'Contacted', slaHours: 24 },
    { key: 'interest_confirmed', label: 'Interest Confirmed', short: 'Interest', slaHours: 48 },
    { key: 'application_started', label: 'Application Started', short: 'App Started', slaHours: 72 },
    { key: 'kyc_submitted', label: 'KYC Submitted', short: 'KYC Sent', slaHours: 48 },
    { key: 'kyc_verified', label: 'KYC Verified', short: 'KYC OK', slaHours: 48 },
    { key: 'mandate_pending', label: 'Mandate Setup Pending', short: 'Mandate', slaHours: 72 },
    { key: 'mandate_activated', label: 'Mandate Activated', short: 'Mandate OK', slaHours: 48 },
    { key: 'first_installment_pending', label: 'First Installment Pending', short: '1st Debit', slaHours: 72 },
    { key: 'first_installment_confirmed', label: 'First Installment Confirmed', short: 'Debit OK', slaHours: 48 },
    { key: 'active_sip', label: 'Active SIP', short: 'Active SIP', slaHours: 0 }
  ];

  var UNDERSTANDING_TOPICS = [
    { key: 'how_sip_works', label: 'How SIP works' },
    { key: 'return_expectations', label: 'Return expectations' },
    { key: 'investment_risk', label: 'Investment risk' },
    { key: 'market_fluctuations', label: 'Market fluctuations' },
    { key: 'withdrawal_conditions', label: 'Withdrawal conditions' },
    { key: 'monthly_contributions', label: 'Monthly contributions' },
    { key: 'fees_and_charges', label: 'Fees and charges' },
    { key: 'investment_horizon', label: 'Investment horizon' }
  ];

  function buildSvgPosterDataUri(title, subtitle, metric, tag, bgHex, accentHex) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">' +
      '<rect width="800" height="500" fill="' + bgHex + '"/>' +
      '<rect x="40" y="40" width="720" height="420" rx="16" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>' +
      '<rect x="64" y="68" width="12" height="36" rx="3" fill="' + accentHex + '"/>' +
      '<text x="90" y="84" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="14" font-weight="600">IDLC SIP · ILLUSTRATIVE CAMPAIGN VISUAL</text>' +
      '<text x="90" y="103" fill="#94A3B8" font-family="Arial, sans-serif" font-size="12">' + tag + '</text>' +
      '<text x="64" y="196" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="38" font-weight="600">' + title + '</text>' +
      '<text x="64" y="242" fill="#CBD5E1" font-family="Arial, sans-serif" font-size="20">' + subtitle + '</text>' +
      '<rect x="64" y="290" width="320" height="84" rx="10" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.15)"/>' +
      '<text x="84" y="324" fill="#94A3B8" font-family="Arial, sans-serif" font-size="13">Systematic Monthly Discipline</text>' +
      '<text x="84" y="356" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="24" font-weight="600">' + metric + '</text>' +
      '<rect x="480" y="290" width="56" height="84" rx="6" fill="rgba(255,255,255,0.14)"/>' +
      '<rect x="556" y="250" width="56" height="124" rx="6" fill="rgba(255,255,255,0.22)"/>' +
      '<rect x="632" y="200" width="56" height="174" rx="6" fill="' + accentHex + '"/>' +
      '<text x="64" y="424" fill="#94A3B8" font-family="Arial, sans-serif" font-size="12">Market-linked investment. Returns are not guaranteed. Refer to approved product documentation.</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function makeJourney(completedCount, currentDaysInStage, isOverdue) {
    var steps = {};
    for (var i = 0; i < MILESTONES.length; i++) {
      var m = MILESTONES[i];
      if (i < completedCount) {
        steps[m.key] = {
          status: 'completed',
          completedAt: isoDaysOffset(-(completedCount - i + (currentDaysInStage || 1))),
          daysInMilestone: 1
        };
      } else if (i === completedCount) {
        steps[m.key] = {
          status: completedCount === MILESTONES.length - 1 ? 'completed' : 'in_progress',
          startedAt: isoDaysOffset(-(currentDaysInStage || 1)),
          daysInMilestone: currentDaysInStage || 1,
          health: isOverdue ? 'overdue' : ((currentDaysInStage || 1) >= 2 ? 'approaching' : 'progressing')
        };
      } else {
        steps[m.key] = {
          status: 'not_started',
          daysInMilestone: 0,
          health: 'not_started'
        };
      }
    }
    return steps;
  }

  function buildInitialData() {
    var users = [
      {
        id: 'USR-01',
        code: 'Sales Executive 01',
        name: 'Tariqul Islam',
        displayName: 'Sales Executive 01 (Tariqul Islam)',
        email: 'tariqul.se01@idlc-sip-demo.com',
        phone: '+8801711000101',
        role: 'sales_rep',
        territory: 'Dhaka North',
        monthlyTargetSip: 65000,
        active: true
      },
      {
        id: 'USR-02',
        code: 'Sales Executive 02',
        name: 'Nadia Sultana',
        displayName: 'Sales Executive 02 (Nadia Sultana)',
        email: 'nadia.se02@idlc-sip-demo.com',
        phone: '+8801711000102',
        role: 'sales_rep',
        territory: 'Dhaka South',
        monthlyTargetSip: 65000,
        active: true
      },
      {
        id: 'USR-03',
        code: 'Sales Executive 03',
        name: 'Ashraful Alam',
        displayName: 'Sales Executive 03 (Ashraful Alam)',
        email: 'ashraful.se03@idlc-sip-demo.com',
        phone: '+8801711000103',
        role: 'sales_rep',
        territory: 'Chattogram',
        monthlyTargetSip: 55000,
        active: true
      },
      {
        id: 'USR-04',
        code: 'Sales Executive 04',
        name: 'Maliha Chowdhury',
        displayName: 'Sales Executive 04 (Maliha Chowdhury)',
        email: 'maliha.se04@idlc-sip-demo.com',
        phone: '+8801711000104',
        role: 'sales_rep',
        territory: 'Sylhet & Online',
        monthlyTargetSip: 55000,
        active: true
      },
      {
        id: 'USR-05',
        code: 'Sales Executive 05',
        name: 'Sajjad Hossain',
        displayName: 'Sales Executive 05 (Sajjad Hossain)',
        email: 'sajjad.se05@idlc-sip-demo.com',
        phone: '+8801711000105',
        role: 'sales_rep',
        territory: 'Dhaka Corporate',
        monthlyTargetSip: 60000,
        active: true
      }
    ];

    var roleProfiles = {
      sales_rep: { id: 'USR-01', name: 'Tariqul Islam', title: 'Sales Executive 01', initials: 'TI' },
      sales_manager: { id: 'MGR-01', name: 'Kamrul Hasan', title: 'Sales Manager', initials: 'KH' },
      marketing_manager: { id: 'MKT-01', name: 'Raisa Rahman', title: 'Marketing Manager', initials: 'RR' },
      admin: { id: 'ADM-01', name: 'Fahim Kabir', title: 'Workspace Administrator', initials: 'FK' }
    };

    var campaigns = [
      {
        id: 'CMP-01',
        name: 'Campaign A: Wealth Creation',
        subject: 'Build long-term wealth systematically with monthly SIP',
        description: 'Targeting salaried professionals looking for disciplined 5-10 year wealth building.',
        objective: 'Lead Generation',
        channel: 'Facebook & Landing Page',
        status: 'Sent (Simulated)',
        landingPageId: 'LP-01',
        posterId: 'PST-01',
        createdAt: isoDaysOffset(-26),
        stats: { sent: 1450, delivered: 1392, opened: 618, clicked: 214, unsubscribed: 14, bounced: 58 },
        confusionSnapshot: {
          analyzedConversations: 19,
          topTopic: 'Return expectations',
          percent: 42,
          delta: '+9% vs prior 14d',
          reviewNote: 'Headline emphasizing long-term compounding may lead some prospects to assume guaranteed returns. Review ad copy and add market-risk clarification near the CTA.'
        }
      },
      {
        id: 'CMP-02',
        name: 'Campaign B: Monthly Investment',
        subject: 'Turn monthly savings into a structured investment habit',
        description: 'Focuses on automated monthly bank debit convenience and steady contribution discipline.',
        objective: 'Onboarding & Activation',
        channel: 'Email Campaign',
        status: 'Sent (Simulated)',
        landingPageId: 'LP-02',
        posterId: 'PST-02',
        createdAt: isoDaysOffset(-18),
        stats: { sent: 1120, delivered: 1086, opened: 492, clicked: 168, unsubscribed: 9, bounced: 34 },
        confusionSnapshot: {
          analyzedConversations: 14,
          topTopic: 'Withdrawal conditions',
          percent: 36,
          delta: '+4% vs prior 14d',
          reviewNote: 'Several prospects asked whether monthly SIP locks funds like an FDR. Add a plain-language FAQ explaining withdrawal verification requirements.'
        }
      },
      {
        id: 'CMP-03',
        name: 'Campaign C: Start Small',
        subject: 'Start your investment journey at your own monthly pace',
        description: 'Introductory education campaign for first-time retail investors across Bangladesh.',
        objective: 'First-Time Investor Education',
        channel: 'Website Landing Page',
        status: 'Scheduled (Simulated)',
        landingPageId: 'LP-03',
        posterId: 'PST-03',
        createdAt: isoDaysOffset(-9),
        stats: { sent: 820, delivered: 795, opened: 348, clicked: 121, unsubscribed: 6, bounced: 25 },
        confusionSnapshot: {
          analyzedConversations: 9,
          topTopic: 'Market fluctuations',
          percent: 22,
          delta: '-6% vs prior 14d',
          reviewNote: 'Small sample size (n=9). Early questions center on what happens if NAV drops mid-year. Monitor as volume grows.'
        }
      },
      {
        id: 'CMP-04',
        name: 'KYC Completion Reminder Drive',
        subject: 'Complete your KYC documents to move closer to SIP activation',
        description: 'Targeted reminder for investors with incomplete NID or bank documentation.',
        objective: 'Onboarding Recovery',
        channel: 'Email Campaign',
        status: 'Draft',
        landingPageId: 'LP-02',
        posterId: 'PST-04',
        createdAt: isoDaysOffset(-3),
        stats: { sent: 0, delivered: 0, opened: 0, clicked: 0, unsubscribed: 0, bounced: 0 },
        confusionSnapshot: null
      }
    ];

    var posters = [
      {
        id: 'PST-01',
        name: 'Wealth Creation Hero Visual',
        category: 'Wealth Creation',
        campaignId: 'CMP-01',
        uploadedAt: dateOnlyOffset(-25),
        dimensions: '800 × 500 px',
        usageCount: 3,
        status: 'Approved',
        dataUrl: buildSvgPosterDataUri('Grow Wealth Consistently', 'Monthly SIP built for long-term financial goals', 'Illustrative · Systematic SIP', 'Campaign A · Wealth Creation', '#18181B', '#C82027')
      },
      {
        id: 'PST-02',
        name: 'Monthly Investment Habit Card',
        category: 'Monthly Habit',
        campaignId: 'CMP-02',
        uploadedAt: dateOnlyOffset(-18),
        dimensions: '800 × 500 px',
        usageCount: 2,
        status: 'Approved',
        dataUrl: buildSvgPosterDataUri('Build a Monthly Habit', 'Automate your savings into disciplined investing', 'Scheduled Auto-Debit', 'Campaign B · Monthly Investment', '#8F1419', '#FFFFFF')
      },
      {
        id: 'PST-03',
        name: 'Start Small Investor Banner',
        category: 'Beginner Education',
        campaignId: 'CMP-03',
        uploadedAt: dateOnlyOffset(-10),
        dimensions: '800 × 500 px',
        usageCount: 2,
        status: 'In Review',
        dataUrl: buildSvgPosterDataUri('Start Your SIP Journey', 'Simple steps for first-time retail investors', 'Step-by-step Onboarding', 'Campaign C · Start Small', '#27272A', '#C82027')
      },
      {
        id: 'PST-04',
        name: 'KYC Checklist Quick Guide',
        category: 'Onboarding Support',
        campaignId: 'CMP-04',
        uploadedAt: dateOnlyOffset(-5),
        dimensions: '800 × 500 px',
        usageCount: 1,
        status: 'Approved',
        dataUrl: buildSvgPosterDataUri('Complete KYC in 3 Steps', 'NID, photo, and bank details ready for verification', 'Guided Document Checklist', 'Onboarding Support Visual', '#1F2937', '#D97706')
      },
      {
        id: 'PST-05',
        name: 'Understanding Market Cycles',
        category: 'Investor Education',
        campaignId: 'CMP-01',
        uploadedAt: dateOnlyOffset(-12),
        dimensions: '800 × 500 px',
        usageCount: 1,
        status: 'Approved',
        dataUrl: buildSvgPosterDataUri('How Unit Averaging Works', 'Investing steadily across market ups and downs', 'Educational Guide · Non-Guaranteed', 'TrustLens Education Series', '#18181B', '#16A34A')
      },
      {
        id: 'PST-06',
        name: 'Auto-Debit Mandate Explainer',
        category: 'Onboarding Support',
        campaignId: 'CMP-02',
        uploadedAt: dateOnlyOffset(-7),
        dimensions: '800 × 500 px',
        usageCount: 1,
        status: 'Draft',
        dataUrl: buildSvgPosterDataUri('Set Up Your Bank Mandate', 'Seamless monthly debit after KYC verification', 'BEFTN / Standing Instruction', 'Activation Support Visual', '#27272A', '#C82027')
      }
    ];

    var landingPages = [
      {
        id: 'LP-01',
        templateKey: 'wealth_creation',
        name: 'Wealth Creation SIP Landing Page',
        title: 'IDLC SIP — Build Long-Term Wealth Systematically',
        heroHeading: 'Build long-term wealth through disciplined monthly investing',
        subheading: 'Start a structured Systematic Investment Plan tailored to your monthly budget and long-term horizon.',
        ctaText: 'Request SIP Consultation',
        themeColor: '#C82027',
        accentColor: '#18181B',
        campaignId: 'CMP-01',
        source: 'Website Landing Page',
        posterId: 'PST-01',
        status: 'Published (Demo)',
        leadsCaptured: 11,
        fields: { phone: true, email: true, city: true, monthlyAmount: true, horizon: true, objective: true },
        faqs: [
          { q: 'Are SIP returns guaranteed?', a: 'No. SIP is a systematic investment method in market-linked instruments. Returns depend on underlying market performance and are not guaranteed.' },
          { q: 'How do I activate my monthly SIP?', a: 'After speaking with an advisor, you submit KYC documentation, configure your bank mandate, and complete your first installment.' },
          { q: 'Can I verify product fees and terms before starting?', a: 'Yes. All product fees, withdrawal conditions, and minimum contributions are provided in the approved IDLC product documentation.' }
        ]
      },
      {
        id: 'LP-02',
        templateKey: 'monthly_habit',
        name: 'Monthly Investment Habit Page',
        title: 'IDLC SIP — Turn Monthly Savings into an Investment Habit',
        heroHeading: 'Make monthly investing an effortless financial habit',
        subheading: 'Contribute a fixed amount each month instead of trying to time the market.',
        ctaText: 'Speak With an SIP Advisor',
        themeColor: '#18181B',
        accentColor: '#C82027',
        campaignId: 'CMP-02',
        source: 'Website Landing Page',
        posterId: 'PST-02',
        status: 'Published (Demo)',
        leadsCaptured: 8,
        fields: { phone: true, email: true, city: true, monthlyAmount: true, horizon: true, objective: false },
        faqs: [
          { q: 'What happens if I miss a monthly installment?', a: 'Please review the approved product terms with your sales advisor regarding missed installment rules and bank mandate retries.' },
          { q: 'How long does onboarding take?', a: 'Onboarding timing depends on KYC document completeness and bank mandate verification.' }
        ]
      },
      {
        id: 'LP-03',
        templateKey: 'start_journey',
        name: 'Start Your Investment Journey Page',
        title: 'IDLC SIP — First-Time Investor Guide & Consultation',
        heroHeading: 'Start your investment journey with clear, transparent guidance',
        subheading: 'Designed for first-time retail investors who want plain-language answers before investing.',
        ctaText: 'Book a Free Guidance Call',
        themeColor: '#A9191F',
        accentColor: '#18181B',
        campaignId: 'CMP-03',
        source: 'Website Landing Page',
        posterId: 'PST-03',
        status: 'Draft',
        leadsCaptured: 4,
        fields: { phone: true, email: true, city: true, monthlyAmount: true, horizon: true, objective: true },
        faqs: [
          { q: 'Do I need prior capital market experience?', a: 'No prior experience is required. Our advisors walk you through how SIP works, market risks, and required documentation.' },
          { q: 'Can I withdraw my investment later?', a: 'Withdrawal procedures and applicable terms are defined in the approved product prospectus and will be shared before application.' }
        ]
      }
    ];

    // 34 Realistic Interconnected Bangladeshi Leads
    // Lead #1 is Rahim Ahmed — exact flagship demo scenario from prompt!
    var rawLeads = [
      {
        id: 'LD-1001',
        name: 'Rahim Ahmed',
        phone: '+8801712345601',
        email: 'rahim.ahmed@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English / Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Child Education Fund',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'KYC Pending',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-9),
        unsubscribed: false,
        callbackRequested: true,
        responded: true,
        createdAt: isoDaysOffset(-9),
        lastContacted: isoDaysOffset(-4),
        nextFollowup: dateOnlyOffset(-1),
        journeyCompleted: 4,
        daysInMilestone: 4,
        milestoneOverdue: true,
        trustLensAlert: 'Needs Clarification',
        understandingMap: {
          how_sip_works: { state: 'verified', updatedAt: dateOnlyOffset(-5), note: 'Confirmed understanding of monthly systematic purchasing.' },
          return_expectations: { state: 'needs_clarification', updatedAt: dateOnlyOffset(-4), note: 'Asked if returns are guaranteed every year.' },
          investment_risk: { state: 'needs_clarification', updatedAt: dateOnlyOffset(-4), note: 'Unsure how market downturns affect unit value.' },
          market_fluctuations: { state: 'uncertain', updatedAt: dateOnlyOffset(-4), note: 'Mentioned concern about stock market drops.' },
          withdrawal_conditions: { state: 'not_discussed', updatedAt: null, note: '' },
          monthly_contributions: { state: 'verified', updatedAt: dateOnlyOffset(-6), note: 'Comfortable with BDT 5,000 monthly contribution.' },
          fees_and_charges: { state: 'not_discussed', updatedAt: null, note: '' },
          investment_horizon: { state: 'verified', updatedAt: dateOnlyOffset(-6), note: 'Targeting 5-year horizon for daughter schooling.' }
        },
        notes: [
          { id: 'NT-1', author: 'Sales Executive 01 (Tariqul Islam)', createdAt: isoDaysOffset(-4), text: 'Rahim submitted application form online, but NID back-side scan was blurry. Requested re-upload via WhatsApp.' }
        ],
        assignmentHistory: [
          { at: isoDaysOffset(-9), from: 'Unassigned', to: 'Sales Executive 01 (Tariqul Islam)', mode: 'Round-robin', by: 'System Rule' }
        ]
      },
      {
        id: 'LD-1002',
        name: 'Nusrat Jahan',
        phone: '+8801819223302',
        email: 'nusrat.jahan@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 0,
        horizon: '7 Years',
        objective: 'Long-Term Wealth Building',
        source: 'Website Landing Page',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Mandate Pending',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-12),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-12),
        lastContacted: isoDaysOffset(-3),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 6,
        daysInMilestone: 5,
        milestoneOverdue: true,
        trustLensAlert: 'Needs Clarification',
        understandingMap: {
          how_sip_works: { state: 'verified', updatedAt: dateOnlyOffset(-8), note: 'Understands monthly unit allocation.' },
          return_expectations: { state: 'verified', updatedAt: dateOnlyOffset(-7), note: 'Acknowledged returns are market-linked.' },
          investment_risk: { state: 'verified', updatedAt: dateOnlyOffset(-7), note: 'Discussed market risk tolerance.' },
          market_fluctuations: { state: 'verified', updatedAt: dateOnlyOffset(-7), note: 'Clear on NAV fluctuation.' },
          withdrawal_conditions: { state: 'needs_clarification', updatedAt: dateOnlyOffset(-3), note: 'Asked if funds are locked like a 5-year FDR.' },
          monthly_contributions: { state: 'verified', updatedAt: dateOnlyOffset(-9), note: 'Confirmed BDT 10,000 monthly debit.' },
          fees_and_charges: { state: 'not_discussed', updatedAt: null, note: '' },
          investment_horizon: { state: 'verified', updatedAt: dateOnlyOffset(-9), note: '7-year horizon.' }
        },
        notes: [
          { id: 'NT-2', author: 'Sales Executive 02 (Nadia Sultana)', createdAt: isoDaysOffset(-3), text: 'KYC verified. Waiting for bank standing instruction / mandate form signature.' }
        ],
        assignmentHistory: [
          { at: isoDaysOffset(-12), from: 'Unassigned', to: 'Sales Executive 02 (Nadia Sultana)', mode: 'Workload-based', by: 'System Rule' }
        ]
      },
      {
        id: 'LD-1003',
        name: 'Tanvir Hasan',
        phone: '+8801911445503',
        email: 'tanvir.hasan@example.com',
        city: 'Chattogram',
        preferredChannel: 'Phone Call',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 15000,
        activatedMonthlyAmount: 0,
        horizon: '10 Years',
        objective: 'Retirement Planning',
        source: 'Email Campaign',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'First Installment Pending',
        assignedTo: 'USR-03',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-16),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-16),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(-1),
        journeyCompleted: 8,
        daysInMilestone: 4,
        milestoneOverdue: true,
        trustLensAlert: 'Clear',
        understandingMap: {
          how_sip_works: { state: 'verified', updatedAt: dateOnlyOffset(-11), note: 'Fully clear.' },
          return_expectations: { state: 'verified', updatedAt: dateOnlyOffset(-11), note: 'Understands market-linked nature.' },
          investment_risk: { state: 'verified', updatedAt: dateOnlyOffset(-10), note: 'Reviewed risk disclosure.' },
          market_fluctuations: { state: 'verified', updatedAt: dateOnlyOffset(-10), note: 'Understands averaging.' },
          withdrawal_conditions: { state: 'verified', updatedAt: dateOnlyOffset(-9), note: 'Reviewed approved docs.' },
          monthly_contributions: { state: 'verified', updatedAt: dateOnlyOffset(-11), note: 'BDT 15,000 monthly.' },
          fees_and_charges: { state: 'verified', updatedAt: dateOnlyOffset(-9), note: 'Reviewed fee sheet.' },
          investment_horizon: { state: 'verified', updatedAt: dateOnlyOffset(-11), note: '10-year retirement goal.' }
        },
        notes: [
          { id: 'NT-3', author: 'Sales Executive 03 (Ashraful Alam)', createdAt: isoDaysOffset(-2), text: 'Mandate activated, first installment failed due to temporary insufficient balance. Needs retry call.' }
        ],
        paymentFailureEvent: true,
        assignmentHistory: [
          { at: isoDaysOffset(-16), from: 'Unassigned', to: 'Sales Executive 03 (Ashraful Alam)', mode: 'Manual', by: 'Kamrul Hasan' }
        ]
      },
      {
        id: 'LD-1004',
        name: 'Sadia Islam',
        phone: '+8801675889904',
        email: 'sadia.islam@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 25000,
        activatedMonthlyAmount: 25000,
        horizon: '10 Years',
        objective: 'Home Down Payment',
        source: 'Referral',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Active SIP',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-28),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-28),
        lastContacted: isoDaysOffset(-3),
        nextFollowup: dateOnlyOffset(18),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear',
        notes: [
          { id: 'NT-4', author: 'Sales Executive 01 (Tariqul Islam)', createdAt: isoDaysOffset(-5), text: 'First monthly debit of BDT 25,000 confirmed. Investor onboarded cleanly.' }
        ]
      },
      {
        id: 'LD-1005',
        name: 'Mahmud Rahman',
        phone: '+8801715334405',
        email: 'mahmud.rahman@example.com',
        city: 'Sylhet',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 10000,
        horizon: '5 Years',
        objective: 'Wealth Creation',
        source: 'Website Landing Page',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Active SIP',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-25),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-25),
        lastContacted: isoDaysOffset(-4),
        nextFollowup: dateOnlyOffset(21),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1006',
        name: 'Farhana Akter',
        phone: '+8801811667706',
        email: 'farhana.akter@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '3 Years',
        objective: 'Emergency Reserve',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'KYC Pending',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-8),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-8),
        lastContacted: isoDaysOffset(-3),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 4,
        daysInMilestone: 3,
        milestoneOverdue: true,
        trustLensAlert: 'Needs Clarification'
      },
      {
        id: 'LD-1007',
        name: 'Arif Hossain',
        phone: '+8801755221107',
        email: 'arif.hossain@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 20000,
        activatedMonthlyAmount: 20000,
        horizon: '7 Years',
        objective: 'Long-Term Wealth Building',
        source: 'Partner',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Active SIP',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-24),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-24),
        lastContacted: isoDaysOffset(-6),
        nextFollowup: dateOnlyOffset(14),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1008',
        name: 'Mehedi Hasan',
        phone: '+8801918990008',
        email: 'mehedi.hasan@example.com',
        city: 'Rajshahi',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 7500,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Child Education Fund',
        source: 'Website Landing Page',
        campaignId: 'CMP-03',
        landingPageId: 'LP-03',
        stage: 'New',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-2),
        unsubscribed: false,
        callbackRequested: true,
        responded: false,
        createdAt: isoDaysOffset(-2),
        lastContacted: null,
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 0,
        daysInMilestone: 2,
        milestoneOverdue: true,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1009',
        name: 'Tasnim Tabassum',
        phone: '+8801716778809',
        email: 'tasnim.tabassum@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 12000,
        activatedMonthlyAmount: 0,
        horizon: '10 Years',
        objective: 'Wealth Creation',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Interested',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-5),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-5),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 2,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Needs Clarification'
      },
      {
        id: 'LD-1010',
        name: 'Imran Chowdhury',
        phone: '+8801814556610',
        email: 'imran.chowdhury@example.com',
        city: 'Chattogram',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 30000,
        activatedMonthlyAmount: 30000,
        horizon: '10 Years',
        objective: 'Retirement Planning',
        source: 'Walk-in',
        campaignId: null,
        landingPageId: null,
        stage: 'Active SIP',
        assignedTo: 'USR-03',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-30),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-30),
        lastContacted: isoDaysOffset(-7),
        nextFollowup: dateOnlyOffset(20),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1011',
        name: 'Shabnam Yasmin',
        phone: '+8801713442211',
        email: 'shabnam.yasmin@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 8000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Travel & Personal Goals',
        source: 'Email Campaign',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Mandate Pending',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-11),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-11),
        lastContacted: isoDaysOffset(-3),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 6,
        daysInMilestone: 4,
        milestoneOverdue: true,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1012',
        name: 'Rafiqul Islam',
        phone: '+8801912331112',
        email: 'rafiqul.islam@example.com',
        city: 'Khulna',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Child Education Fund',
        source: 'Phone Inquiry',
        campaignId: null,
        landingPageId: null,
        stage: 'Application Started',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-7),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-7),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 3,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1013',
        name: 'Samira Karim',
        phone: '+8801671998813',
        email: 'samira.karim@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 15000,
        activatedMonthlyAmount: 15000,
        horizon: '7 Years',
        objective: 'Wealth Creation',
        source: 'Referral',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Active SIP',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-21),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-21),
        lastContacted: isoDaysOffset(-5),
        nextFollowup: dateOnlyOffset(25),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1014',
        name: 'Zahirul Haque',
        phone: '+8801718009914',
        email: 'zahirul.haque@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Home Down Payment',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Qualified',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-6),
        unsubscribed: false,
        callbackRequested: true,
        responded: true,
        createdAt: isoDaysOffset(-6),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 3,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1015',
        name: 'Laboni Akhter',
        phone: '+8801817665515',
        email: 'laboni.akhter@example.com',
        city: 'Gazipur',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 3000,
        activatedMonthlyAmount: 0,
        horizon: '3 Years',
        objective: 'Monthly Savings Habit',
        source: 'Website Landing Page',
        campaignId: 'CMP-03',
        landingPageId: 'LP-03',
        stage: 'Contacted',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-4),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-4),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(2),
        journeyCompleted: 1,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1016',
        name: 'Kamruzzaman Mia',
        phone: '+8801711887716',
        email: 'kamruzzaman.mia@example.com',
        city: 'Narayanganj',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 0,
        horizon: '7 Years',
        objective: 'Retirement Planning',
        source: 'Partner',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'First Installment Pending',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-14),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-14),
        lastContacted: isoDaysOffset(-3),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 8,
        daysInMilestone: 3,
        milestoneOverdue: true,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1017',
        name: 'Humayra Kabir',
        phone: '+8801914552217',
        email: 'humayra.kabir@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 20000,
        activatedMonthlyAmount: 0,
        horizon: '10 Years',
        objective: 'Wealth Creation',
        source: 'Website Landing Page',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Qualified',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-5),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-5),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 3,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Needs Clarification'
      },
      {
        id: 'LD-1018',
        name: 'Shahriar Nafees',
        phone: '+8801719336618',
        email: 'shahriar.nafees@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 8000,
        activatedMonthlyAmount: 8000,
        horizon: '5 Years',
        objective: 'Monthly Savings Habit',
        source: 'Email Campaign',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Active SIP',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-22),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-22),
        lastContacted: isoDaysOffset(-4),
        nextFollowup: dateOnlyOffset(22),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1019',
        name: 'Anika Rahman',
        phone: '+8801678224419',
        email: 'anika.rahman@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 6000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Higher Studies Fund',
        source: 'Facebook',
        campaignId: 'CMP-03',
        landingPageId: 'LP-03',
        stage: 'New',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-1),
        unsubscribed: false,
        callbackRequested: true,
        responded: false,
        createdAt: isoDaysOffset(-1),
        lastContacted: null,
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 0,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1020',
        name: 'Mizanur Rahman',
        phone: '+8801714112220',
        email: 'mizanur.rahman@example.com',
        city: 'Cumilla',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Child Education Fund',
        source: 'Walk-in',
        campaignId: null,
        landingPageId: null,
        stage: 'Contact Attempted',
        assignedTo: 'USR-03',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-6),
        unsubscribed: false,
        callbackRequested: false,
        responded: false,
        failedAttempts: 3,
        createdAt: isoDaysOffset(-6),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(-1),
        journeyCompleted: 0,
        daysInMilestone: 4,
        milestoneOverdue: true,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1021',
        name: 'Fariha Nawar',
        phone: '+8801812773321',
        email: 'fariha.nawar@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 15000,
        activatedMonthlyAmount: 0,
        horizon: '10 Years',
        objective: 'Long-Term Wealth Building',
        source: 'Website Landing Page',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Application Started',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-8),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-8),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 3,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1022',
        name: 'Rezaul Karim',
        phone: '+8801717554422',
        email: 'rezaul.karim@example.com',
        city: 'Chattogram',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 12000,
        activatedMonthlyAmount: 12000,
        horizon: '7 Years',
        objective: 'Retirement Planning',
        source: 'Referral',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Active SIP',
        assignedTo: 'USR-03',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-27),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-27),
        lastContacted: isoDaysOffset(-5),
        nextFollowup: dateOnlyOffset(19),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1023',
        name: 'Nafisa Anjum',
        phone: '+8801916881123',
        email: 'nafisa.anjum@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '3 Years',
        objective: 'Monthly Savings Habit',
        source: 'Facebook',
        campaignId: 'CMP-03',
        landingPageId: 'LP-03',
        stage: 'Interested',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-4),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-4),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(2),
        journeyCompleted: 2,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1024',
        name: 'Ashikur Rahman',
        phone: '+8801715992224',
        email: 'ashikur.rahman@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 25000,
        activatedMonthlyAmount: 0,
        horizon: '10 Years',
        objective: 'Wealth Creation',
        source: 'Partner',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'KYC Pending',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-10),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-10),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 4,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1025',
        name: 'Tanjina Akter',
        phone: '+8801815443325',
        email: 'tanjina.akter@example.com',
        city: 'Sylhet',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 4000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Emergency Reserve',
        source: 'Manual Entry',
        campaignId: null,
        landingPageId: null,
        stage: 'Contacted',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-5),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-5),
        lastContacted: isoDaysOffset(-2),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 1,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1026',
        name: 'Sohel Rana',
        phone: '+8801712883326',
        email: 'sohel.rana@example.com',
        city: 'Bogura',
        preferredChannel: 'Phone Call',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 5000,
        activatedMonthlyAmount: 0,
        horizon: '3 Years',
        objective: 'Monthly Savings Habit',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Not Interested',
        assignedTo: 'USR-03',
        consentToContact: false,
        consentTimestamp: isoDaysOffset(-15),
        unsubscribed: true,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-15),
        lastContacted: isoDaysOffset(-10),
        nextFollowup: null,
        journeyCompleted: 1,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1027',
        name: 'Mahfuza Begum',
        phone: '+8801913667727',
        email: 'mahfuza.begum@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Bengali',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 10000,
        horizon: '5 Years',
        objective: 'Child Education Fund',
        source: 'Website Landing Page',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Active SIP',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-20),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-20),
        lastContacted: isoDaysOffset(-4),
        nextFollowup: dateOnlyOffset(24),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1028',
        name: 'Sabbir Ahmed',
        phone: '+8801674115528',
        email: 'sabbir.ahmed@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 15000,
        activatedMonthlyAmount: 0,
        horizon: '7 Years',
        objective: 'Home Down Payment',
        source: 'Email Campaign',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Qualified',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-7),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-7),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 3,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1029',
        name: 'Roksana Parvin',
        phone: '+8801716228829',
        email: 'roksana.parvin@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 7000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Wealth Creation',
        source: 'Website Landing Page',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'New',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(0),
        unsubscribed: false,
        callbackRequested: false,
        responded: false,
        createdAt: isoDaysOffset(0),
        lastContacted: null,
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 0,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1030',
        name: 'Nayeemul Islam',
        phone: '+8801818993330',
        email: 'nayeemul.islam@example.com',
        city: 'Chattogram',
        preferredChannel: 'Phone Call',
        preferredTime: 'Evening (6:00 PM - 8:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Wealth Creation',
        source: 'Facebook',
        campaignId: 'CMP-01',
        landingPageId: 'LP-01',
        stage: 'Lost',
        assignedTo: 'USR-03',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-19),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-19),
        lastContacted: isoDaysOffset(-12),
        nextFollowup: null,
        journeyCompleted: 2,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Needs Clarification'
      },
      {
        id: 'LD-1031',
        name: 'Shafiqul Alam',
        phone: '+8801711339931',
        email: 'shafiqul.alam@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'English',
        productInterest: 'IDLC Growth SIP (Illustrative)',
        monthlyIntent: 20000,
        activatedMonthlyAmount: 20000,
        horizon: '10 Years',
        objective: 'Retirement Planning',
        source: 'Walk-in',
        campaignId: null,
        landingPageId: null,
        stage: 'Active SIP',
        assignedTo: 'USR-05',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-29),
        unsubscribed: false,
        callbackRequested: false,
        responded: true,
        createdAt: isoDaysOffset(-29),
        lastContacted: isoDaysOffset(-6),
        nextFollowup: dateOnlyOffset(16),
        journeyCompleted: 10,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1032',
        name: 'Sumaiya Afrin',
        phone: '+8801915226632',
        email: 'sumaiya.afrin@example.com',
        city: 'Dhaka',
        preferredChannel: 'WhatsApp',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 6000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Higher Studies Fund',
        source: 'Website Landing Page',
        campaignId: 'CMP-03',
        landingPageId: 'LP-03',
        stage: 'Contact Attempted',
        assignedTo: 'USR-04',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-3),
        unsubscribed: false,
        callbackRequested: false,
        responded: false,
        createdAt: isoDaysOffset(-3),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 0,
        daysInMilestone: 2,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      },
      {
        id: 'LD-1033',
        name: 'Hasibul Hasan',
        phone: '+8801713771133',
        email: 'hasibul.hasan@example.com',
        city: 'Dhaka',
        preferredChannel: 'Phone Call',
        preferredTime: 'Morning (10:00 AM - 12:00 PM)',
        language: 'Banglish',
        productInterest: 'IDLC Balanced SIP (Illustrative)',
        monthlyIntent: 8000,
        activatedMonthlyAmount: 0,
        horizon: '5 Years',
        objective: 'Home Down Payment',
        source: 'Referral',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'Interested',
        assignedTo: 'USR-02',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(-4),
        unsubscribed: false,
        callbackRequested: true,
        responded: true,
        createdAt: isoDaysOffset(-4),
        lastContacted: isoDaysOffset(-1),
        nextFollowup: dateOnlyOffset(0),
        journeyCompleted: 2,
        daysInMilestone: 1,
        milestoneOverdue: false,
        trustLensAlert: 'Clear'
      },
      {
        id: 'LD-1034',
        name: 'Dilruba Sultana',
        phone: '+8801816448834',
        email: 'dilruba.sultana@example.com',
        city: 'Dhaka',
        preferredChannel: 'Email',
        preferredTime: 'Afternoon (2:00 PM - 5:00 PM)',
        language: 'English',
        productInterest: 'IDLC Shariah SIP (Illustrative)',
        monthlyIntent: 10000,
        activatedMonthlyAmount: 0,
        horizon: '7 Years',
        objective: 'Child Education Fund',
        source: 'Email Campaign',
        campaignId: 'CMP-02',
        landingPageId: 'LP-02',
        stage: 'New',
        assignedTo: 'USR-01',
        consentToContact: true,
        consentTimestamp: isoDaysOffset(0),
        unsubscribed: false,
        callbackRequested: false,
        responded: false,
        createdAt: isoDaysOffset(0),
        lastContacted: null,
        nextFollowup: dateOnlyOffset(1),
        journeyCompleted: 0,
        daysInMilestone: 0,
        milestoneOverdue: false,
        trustLensAlert: 'Not Analyzed'
      }
    ];

    // Realistic Bangladeshi Company Registry (illustrative investor employers)
    var COMPANIES = [
      { name: 'Grameenphone', code: 'GP', bg: '#0078CF', fg: '#FFFFFF' },
      { name: 'bKash Limited', code: 'bK', bg: '#D12053', fg: '#FFFFFF' },
      { name: 'Square Pharma', code: 'SQ', bg: '#0F5132', fg: '#FFFFFF' },
      { name: 'BRAC', code: 'BR', bg: '#EC008C', fg: '#FFFFFF' },
      { name: 'Unilever Bangladesh', code: 'UL', bg: '#1F36C7', fg: '#FFFFFF' },
      { name: 'City Bank', code: 'CB', bg: '#B91C1C', fg: '#FFFFFF' },
      { name: 'Robi Axiata', code: 'RB', bg: '#DC2626', fg: '#FFFFFF' },
      { name: 'PRAN-RFL Group', code: 'PR', bg: '#15803D', fg: '#FFFFFF' },
      { name: 'Walton Hi-Tech', code: 'WL', bg: '#0369A1', fg: '#FFFFFF' },
      { name: 'ACI Limited', code: 'AC', bg: '#1D4ED8', fg: '#FFFFFF' },
      { name: 'Eastern Bank', code: 'EB', bg: '#0E7490', fg: '#FFFFFF' },
      { name: 'Beximco Group', code: 'BX', bg: '#334155', fg: '#FFFFFF' },
      { name: 'Pathao Limited', code: 'PT', bg: '#E11D48', fg: '#FFFFFF' },
      { name: 'ShopUp', code: 'SU', bg: '#EA580C', fg: '#FFFFFF' },
      { name: 'Renata Limited', code: 'RN', bg: '#047857', fg: '#FFFFFF' },
      { name: 'Berger Paints BD', code: 'BP', bg: '#2563EB', fg: '#FFFFFF' },
      { name: 'BSRM Steels', code: 'BS', bg: '#991B1B', fg: '#FFFFFF' },
      { name: 'Apex Footwear', code: 'AP', bg: '#18181B', fg: '#FFFFFF' },
      { name: 'Meghna Group', code: 'MG', bg: '#0F766E', fg: '#FFFFFF' },
      { name: 'Marico Bangladesh', code: 'MR', bg: '#0284C7', fg: '#FFFFFF' },
      { name: 'Chaldal Limited', code: 'CD', bg: '#CA8A04', fg: '#FFFFFF' },
      { name: 'Nestle Bangladesh', code: 'NS', bg: '#374151', fg: '#FFFFFF' },
      { name: 'Standard Chartered BD', code: 'SC', bg: '#166534', fg: '#FFFFFF' },
      { name: 'Olympic Industries', code: 'OL', bg: '#7C2D12', fg: '#FFFFFF' }
    ];

    var DESIGNATIONS = [
      'Senior Systems Engineer',
      'Product Manager',
      'Quality Assurance Lead',
      'Program Coordinator',
      'Brand Manager',
      'Assistant Vice President',
      'Network Operations Lead',
      'Supply Chain Manager',
      'Industrial Engineer',
      'Territory Business Manager',
      'Relationship Manager',
      'Finance Controller',
      'Operations Lead',
      'Growth Marketing Specialist',
      'Senior Pharmacist',
      'Regional Sales Manager',
      'Structural Project Engineer',
      'Merchandising Manager',
      'Commercial Executive',
      'Trade Marketing Manager',
      'Category Operations Lead',
      'HR Business Partner',
      'Credit Risk Analyst',
      'Production Supervisor'
    ];

    // Hydrate defaults, company associations, designations & journeys onto all 34 leads
    var leads = rawLeads.map(function (l, idx) {
      var uMap = l.understandingMap || {
        how_sip_works: { state: l.journeyCompleted >= 3 ? 'verified' : 'not_discussed', updatedAt: l.lastContacted ? l.lastContacted.slice(0, 10) : null, note: '' },
        return_expectations: { state: l.trustLensAlert === 'Needs Clarification' ? 'needs_clarification' : (l.journeyCompleted >= 4 ? 'verified' : 'not_discussed'), updatedAt: null, note: '' },
        investment_risk: { state: l.journeyCompleted >= 6 ? 'verified' : 'not_discussed', updatedAt: null, note: '' },
        market_fluctuations: { state: l.journeyCompleted >= 6 ? 'verified' : 'not_discussed', updatedAt: null, note: '' },
        withdrawal_conditions: { state: l.journeyCompleted >= 8 ? 'verified' : 'not_discussed', updatedAt: null, note: '' },
        monthly_contributions: { state: l.journeyCompleted >= 2 ? 'verified' : 'not_discussed', updatedAt: null, note: '' },
        fees_and_charges: { state: l.journeyCompleted >= 8 ? 'verified' : 'not_discussed', updatedAt: null, note: '' },
        investment_horizon: { state: l.journeyCompleted >= 2 ? 'verified' : 'not_discussed', updatedAt: null, note: '' }
      };

      var rep = users.find(function (u) { return u.id === l.assignedTo; });
      var comp = COMPANIES[idx % COMPANIES.length];
      var desig = DESIGNATIONS[idx % DESIGNATIONS.length];
      return Object.assign({
        company: comp.name,
        designation: desig,
        failedAttempts: 0,
        paymentFailureEvent: false,
        escalated: false,
        notes: [],
        assignmentHistory: [
          { at: l.createdAt, from: 'Unassigned', to: rep ? rep.displayName : 'Unassigned', mode: 'Round-robin', by: 'System Rule' }
        ]
      }, l, {
        understandingMap: uMap,
        milestones: makeJourney(l.journeyCompleted, l.daysInMilestone, l.milestoneOverdue)
      });
    });

    var tasks = [
      {
        id: 'TSK-201',
        leadId: 'LD-1001',
        assignedTo: 'USR-01',
        type: 'KYC Assistance',
        title: 'Assist Rahim Ahmed with NID scan & KYC upload',
        description: 'Investor has been waiting on KYC completion for 4 days. Help upload clear NID scan and verify bank cheque leaf.',
        dueDate: dateOnlyOffset(-1),
        priority: 'Critical',
        status: 'Open',
        triggeredByRule: 'RULE 2 — KYC pending > 3 days',
        completionNotes: '',
        createdAt: isoDaysOffset(-2)
      },
      {
        id: 'TSK-202',
        leadId: 'LD-1002',
        assignedTo: 'USR-02',
        type: 'Mandate Follow-up',
        title: 'Confirm bank mandate form with Nusrat Jahan',
        description: 'KYC verified 5 days ago; standing instruction mandate still pending bank confirmation.',
        dueDate: dateOnlyOffset(0),
        priority: 'High',
        status: 'Open',
        triggeredByRule: 'RULE 3 — Mandate pending > 3 days',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-203',
        leadId: 'LD-1003',
        assignedTo: 'USR-03',
        type: 'First Installment Follow-up',
        title: 'Resolve failed first installment debit with Tanvir Hasan',
        description: 'Mandate active, initial debit failed. Confirm account balance and reschedule debit date.',
        dueDate: dateOnlyOffset(-1),
        priority: 'Critical',
        status: 'Open',
        triggeredByRule: 'RULE 6 — Payment failure event recorded',
        completionNotes: '',
        createdAt: isoDaysOffset(-2)
      },
      {
        id: 'TSK-204',
        leadId: 'LD-1008',
        assignedTo: 'USR-01',
        type: 'Phone Call',
        title: 'Callback requested by Mehedi Hasan',
        description: 'Lead submitted callback request on Start Small landing page 48h ago; first response SLA breached.',
        dueDate: dateOnlyOffset(0),
        priority: 'Critical',
        status: 'Open',
        triggeredByRule: 'RULE 1 — New lead uncontacted past response SLA',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-205',
        leadId: 'LD-1006',
        assignedTo: 'USR-02',
        type: 'Documentation Follow-up',
        title: 'Collect proof of address for Farhana Akter',
        description: 'Utility bill attachment missing from KYC package.',
        dueDate: dateOnlyOffset(0),
        priority: 'High',
        status: 'Open',
        triggeredByRule: 'RULE 2 — KYC pending > 3 days',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-206',
        leadId: 'LD-1014',
        assignedTo: 'USR-01',
        type: 'Meeting',
        title: 'Walk Zahirul Haque through SIP application form',
        description: 'Investor requested a brief screen-share session before starting application.',
        dueDate: dateOnlyOffset(0),
        priority: 'High',
        status: 'Open',
        triggeredByRule: '',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-207',
        leadId: 'LD-1011',
        assignedTo: 'USR-05',
        type: 'Mandate Follow-up',
        title: 'Send mandate checklist to Shabnam Yasmin',
        description: 'Follow up on signed BEFTN authorization form.',
        dueDate: dateOnlyOffset(0),
        priority: 'High',
        status: 'Open',
        triggeredByRule: 'RULE 3 — Mandate pending > 3 days',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-208',
        leadId: 'LD-1016',
        assignedTo: 'USR-05',
        type: 'First Installment Follow-up',
        title: 'Confirm first installment schedule with Kamruzzaman Mia',
        description: 'Account and mandate ready; verify first debit window.',
        dueDate: dateOnlyOffset(1),
        priority: 'High',
        status: 'Open',
        triggeredByRule: 'RULE 4 — First installment pending > 2 days',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-209',
        leadId: 'LD-1009',
        assignedTo: 'USR-02',
        type: 'WhatsApp Follow-up',
        title: 'Share market-risk educational note with Tasnim Tabassum',
        description: 'Clarify that SIP returns follow market performance, not fixed interest.',
        dueDate: dateOnlyOffset(1),
        priority: 'Medium',
        status: 'Open',
        triggeredByRule: '',
        completionNotes: '',
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'TSK-210',
        leadId: 'LD-1020',
        assignedTo: 'USR-03',
        type: 'Phone Call',
        title: 'Escalate Mizanur Rahman after 3 unanswered calls',
        description: 'Three call attempts unanswered. Review with Sales Manager for alternate channel.',
        dueDate: dateOnlyOffset(-1),
        priority: 'High',
        status: 'Open',
        triggeredByRule: 'RULE 5 — Multiple unsuccessful follow-ups',
        completionNotes: '',
        createdAt: isoDaysOffset(-2)
      },
      {
        id: 'TSK-211',
        leadId: 'LD-1004',
        assignedTo: 'USR-01',
        type: 'Email',
        title: 'Send SIP activation confirmation to Sadia Islam',
        description: 'Confirm first BDT 25,000 installment receipt and investor portal credentials.',
        dueDate: dateOnlyOffset(-5),
        priority: 'Medium',
        status: 'Completed',
        triggeredByRule: '',
        completionNotes: 'Welcome email sent and acknowledged by investor.',
        createdAt: isoDaysOffset(-6)
      },
      {
        id: 'TSK-212',
        leadId: 'LD-1005',
        assignedTo: 'USR-04',
        type: 'Phone Call',
        title: 'Onboarding check-in with Mahmud Rahman',
        description: 'Verify first debit experience and answer post-activation questions.',
        dueDate: dateOnlyOffset(-4),
        priority: 'Low',
        status: 'Completed',
        triggeredByRule: '',
        completionNotes: 'Investor satisfied with auto-debit setup.',
        createdAt: isoDaysOffset(-5)
      }
    ];

    var activities = [
      { id: 'ACT-301', leadId: 'LD-1001', userId: 'USR-01', type: 'Phone Call', summary: 'Discussed SIP structure with Rahim Ahmed; investor asked whether returns are guaranteed.', outcome: 'Needs Clarification', timestamp: isoDaysOffset(-4) },
      { id: 'ACT-302', leadId: 'LD-1001', userId: 'USR-01', type: 'Milestone Update', summary: 'Application submitted online; KYC documentation requested (NID scan unclear).', outcome: 'KYC Pending', timestamp: isoDaysOffset(-4, 2) },
      { id: 'ACT-303', leadId: 'LD-1002', userId: 'USR-02', type: 'WhatsApp Follow-up', summary: 'Shared bank mandate form with Nusrat Jahan; investor asked about withdrawal flexibility.', outcome: 'Follow-up Scheduled', timestamp: isoDaysOffset(-3) },
      { id: 'ACT-304', leadId: 'LD-1003', userId: 'USR-03', type: 'System Alert', summary: 'Payment failure event logged on first BDT 15,000 SIP installment attempt.', outcome: 'Recovery Needed', timestamp: isoDaysOffset(-2) },
      { id: 'ACT-305', leadId: 'LD-1004', userId: 'USR-01', type: 'SIP Activated', summary: 'First monthly SIP installment of BDT 25,000 confirmed for Sadia Islam.', outcome: 'Active SIP', timestamp: isoDaysOffset(-5) },
      { id: 'ACT-306', leadId: 'LD-1005', userId: 'USR-04', type: 'SIP Activated', summary: 'First monthly SIP installment of BDT 10,000 confirmed for Mahmud Rahman.', outcome: 'Active SIP', timestamp: isoDaysOffset(-4) },
      { id: 'ACT-307', leadId: 'LD-1006', userId: 'USR-02', type: 'Email', summary: 'Sent KYC document checklist to Farhana Akter.', outcome: 'Pending Reply', timestamp: isoDaysOffset(-3) },
      { id: 'ACT-308', leadId: 'LD-1009', userId: 'USR-02', type: 'Phone Call', summary: 'Explained monthly investment horizon and NAV movement to Tasnim Tabassum.', outcome: 'Interested', timestamp: isoDaysOffset(-1) },
      { id: 'ACT-309', leadId: 'LD-1014', userId: 'USR-01', type: 'Meeting', summary: 'Qualification call completed with Zahirul Haque; ready for application walkthrough.', outcome: 'Qualified', timestamp: isoDaysOffset(-1) },
      { id: 'ACT-310', leadId: 'LD-1017', userId: 'USR-05', type: 'Email', summary: 'Sent approved SIP overview brochure to Humayra Kabir.', outcome: 'Qualified', timestamp: isoDaysOffset(-1) },
      { id: 'ACT-311', leadId: 'LD-1020', userId: 'USR-03', type: 'Phone Call', summary: '3rd call attempt to Mizanur Rahman went unanswered.', outcome: 'No Answer', timestamp: isoDaysOffset(-2) },
      { id: 'ACT-312', leadId: 'LD-1007', userId: 'USR-05', type: 'SIP Activated', summary: 'First monthly SIP installment of BDT 20,000 confirmed for Arif Hossain.', outcome: 'Active SIP', timestamp: isoDaysOffset(-6) },
      { id: 'ACT-313', leadId: 'LD-1011', userId: 'USR-05', type: 'Phone Call', summary: 'Reminded Shabnam Yasmin about bank mandate submission.', outcome: 'Mandate Pending', timestamp: isoDaysOffset(-3) },
      { id: 'ACT-314', leadId: 'LD-1016', userId: 'USR-05', type: 'WhatsApp Follow-up', summary: 'Verified bank mandate activation with Kamruzzaman Mia; waiting for first debit.', outcome: 'First Installment Pending', timestamp: isoDaysOffset(-3) }
    ];

    var recoveryRules = [
      {
        id: 'RULE-1',
        code: 'RULE 1',
        name: 'New lead response SLA alert',
        trigger: 'New lead uncontacted beyond threshold',
        milestoneKey: 'lead_captured',
        thresholdDays: 1,
        thresholdUnit: 'days',
        responsibleTeam: 'Assigned Sales Executive',
        action: 'Create escalation alert and callback task',
        escalationTo: 'Sales Manager',
        active: true
      },
      {
        id: 'RULE-2',
        code: 'RULE 2',
        name: 'Stalled KYC documentation recovery',
        trigger: 'KYC remains pending beyond threshold',
        milestoneKey: 'kyc_submitted',
        thresholdDays: 3,
        thresholdUnit: 'days',
        responsibleTeam: 'Sales & Onboarding Support',
        action: 'Create KYC documentation follow-up task',
        escalationTo: 'Sales Manager',
        active: true
      },
      {
        id: 'RULE-3',
        code: 'RULE 3',
        name: 'Pending bank mandate assistance',
        trigger: 'Mandate setup remains pending beyond threshold',
        milestoneKey: 'mandate_pending',
        thresholdDays: 3,
        thresholdUnit: 'days',
        responsibleTeam: 'Sales Executive',
        action: 'Create mandate-assistance task',
        escalationTo: 'Operations Desk',
        active: true
      },
      {
        id: 'RULE-4',
        code: 'RULE 4',
        name: 'Pending first installment activation nudge',
        trigger: 'First installment pending after mandate ready',
        milestoneKey: 'first_installment_pending',
        thresholdDays: 2,
        thresholdUnit: 'days',
        responsibleTeam: 'Sales Executive',
        action: 'Create activation follow-up task',
        escalationTo: 'Sales Manager',
        active: true
      },
      {
        id: 'RULE-5',
        code: 'RULE 5',
        name: 'Repeated unsuccessful follow-up escalation',
        trigger: '3 or more follow-up attempts unanswered',
        milestoneKey: 'contact_established',
        thresholdDays: 3,
        thresholdUnit: 'attempts',
        responsibleTeam: 'Sales Manager',
        action: 'Escalate lead for manager review',
        escalationTo: 'Sales Manager',
        active: true
      },
      {
        id: 'RULE-6',
        code: 'RULE 6',
        name: 'First installment payment failure recovery',
        trigger: 'Payment failure event recorded on debit',
        milestoneKey: 'first_installment_pending',
        thresholdDays: 1,
        thresholdUnit: 'event',
        responsibleTeam: 'Sales & Payment Recovery',
        action: 'Create urgent payment-recovery case',
        escalationTo: 'Sales Manager',
        active: true
      }
    ];

    var knowledgeBase = [
      {
        id: 'KB-01',
        title: 'What is SIP?',
        category: 'Fundamentals',
        verificationStatus: 'Illustrative — Verify against approved IDLC documentation',
        summary: 'A Systematic Investment Plan (SIP) allows an investor to contribute a fixed amount at regular intervals (typically monthly) into a mutual fund or investment plan rather than investing a lump sum all at once.',
        approvedTalkingPoint: 'SIP is a disciplined method of investing a fixed amount every month so you build your portfolio gradually without needing to time the market.'
      },
      {
        id: 'KB-02',
        title: 'How systematic investing works',
        category: 'Mechanics',
        verificationStatus: 'Illustrative — Verify against approved IDLC documentation',
        summary: 'Each monthly contribution purchases units at the prevailing Net Asset Value (NAV). Over time, buying across different market prices averages out purchase cost.',
        approvedTalkingPoint: 'When unit prices are lower, your fixed monthly amount buys more units; when prices are higher, it buys fewer units. This helps average your cost over time.'
      },
      {
        id: 'KB-03',
        title: 'Investment returns and market risk',
        category: 'Risk & Compliance',
        verificationStatus: 'Mandatory Compliance Reference — Verify against approved IDLC prospectus',
        summary: 'SIP investments are linked to underlying capital market instruments. Returns fluctuate with market performance and are NOT guaranteed like fixed deposits.',
        approvedTalkingPoint: 'SIP is a systematic investment method, not a guaranteed-return deposit. Returns depend on the underlying fund and market performance, and can go up or down.'
      },
      {
        id: 'KB-04',
        title: 'Investment horizon',
        category: 'Planning',
        verificationStatus: 'Illustrative — Verify against approved IDLC documentation',
        summary: 'Systematic investing is typically aligned with medium-to-long-term personal goals so investors can ride through short-term market volatility.',
        approvedTalkingPoint: 'SIP works best when matched to a clear time horizon—such as 5 to 10 years—so short-term market fluctuations have time to smooth out.'
      },
      {
        id: 'KB-05',
        title: 'Withdrawal-related questions',
        category: 'Product Terms',
        verificationStatus: 'Requires verification against actual IDLC-approved product terms',
        summary: 'Withdrawal eligibility, processing timelines, and any exit conditions depend on the specific approved fund documentation.',
        approvedTalkingPoint: 'Product information requires verification. Please consult the approved product documentation for exact withdrawal timelines, unit surrender procedures, and any applicable exit terms.'
      },
      {
        id: 'KB-06',
        title: 'Fees and charges',
        category: 'Product Terms',
        verificationStatus: 'Requires verification against actual IDLC-approved fee schedule',
        summary: 'Management fees, trustee fees, or transaction charges vary by specific scheme and must only be quoted from the official approved fee schedule.',
        approvedTalkingPoint: 'Product information requires verification. Please consult the approved product documentation for the official fee and expense schedule.'
      },
      {
        id: 'KB-07',
        title: 'Payment process',
        category: 'Onboarding',
        verificationStatus: 'Illustrative — Verify against approved IDLC operations SOP',
        summary: 'After KYC verification, investors authorize a recurring bank mandate (standing instruction / BEFTN) to automate monthly SIP debits.',
        approvedTalkingPoint: 'Once your KYC is verified, we help you set up an automated monthly bank mandate so installments are processed smoothly on your chosen schedule.'
      },
      {
        id: 'KB-08',
        title: 'Required documentation',
        category: 'Onboarding',
        verificationStatus: 'Illustrative — Verify against approved IDLC KYC checklist',
        summary: 'Standard onboarding typically requires clear NID/passport verification, passport photo, nominee details, and valid bank account proof (cheque leaf or statement).',
        approvedTalkingPoint: 'To complete KYC smoothly, please keep a clear copy of both sides of your NID, a recent photo, nominee information, and a bank cheque leaf ready.'
      }
    ];

    var trustLensSamples = [
      {
        id: 'SAMPLE-EN',
        label: 'English — Guaranteed return misconception (Rahim Ahmed)',
        language: 'English',
        leadId: 'LD-1001',
        source: 'Phone Call',
        transcript:
          'Sales Rep: Good morning Rahim bhai, thank you for submitting your SIP interest for BDT 5,000 per month.\n' +
          'Investor (Rahim): Morning! I saw the Wealth Creation ad on Facebook. I thought SIP means my money is guaranteed to grow every year. What happens if the market goes down?\n' +
          'Sales Rep: Great question—let me explain how market-linked SIP units work.\n' +
          'Investor (Rahim): Also, I am busy this week so I have not re-uploaded my NID yet. Can we keep the contribution at 5,000 taka for 5 years for my daughter\'s education?',
        findings: [
          {
            id: 'FND-EN-1',
            findingType: 'Misconception detected',
            topicKey: 'return_expectations',
            title: 'Customer may believe SIP guarantees investment returns',
            evidence: 'I thought SIP means my money is guaranteed to grow every year.',
            confidence: 94,
            explanation: 'The investor explicitly expresses an expectation of guaranteed annual growth, which conflicts with the market-linked nature of SIP.',
            kbId: 'KB-03',
            suggestedAction: 'Clarify transparently that SIP returns depend on underlying market performance and are not guaranteed.',
            responses: {
              simple: 'SIP is a disciplined way to invest a fixed amount each month, not a guaranteed-return deposit. Your returns depend on the underlying fund and market performance, which can move up or down over time.',
              whatsapp: 'Hi Rahim bhai, quick clarification from our call: SIP is a monthly market-linked investment method, so returns are not guaranteed and vary with market performance. Over a 5-year horizon, investing steadily helps average out unit costs. Happy to share the official IDLC product document anytime.',
              guide: '1. Acknowledge the question warmly.\n2. State clearly: "SIP does not guarantee fixed returns because it invests in market-linked assets."\n3. Explain rupee-cost averaging simply over his 5-year education goal.\n4. Share approved KB-03 / official prospectus before proceeding with KYC.'
            },
            reviewStatus: 'Pending Review'
          },
          {
            id: 'FND-EN-2',
            findingType: 'Question raised',
            topicKey: 'market_fluctuations',
            title: 'Investor asked about impact of market downturns',
            evidence: 'What happens if the market goes down?',
            confidence: 91,
            explanation: 'The investor directly asks how negative market movement affects their SIP investment.',
            kbId: 'KB-02',
            suggestedAction: 'Explain how fixed monthly contributions buy more units when NAV dips, while noting principal value can still fluctuate.',
            responses: {
              simple: 'When the market dips, the value of existing units can temporarily fall, and your same BDT 5,000 monthly contribution buys more units at the lower price. Long-term outcomes still depend on future market performance.',
              whatsapp: 'When markets dip, unit prices go down temporarily, meaning your BDT 5,000 monthly SIP purchases more units during that month. While returns are never guaranteed, staying consistent across market cycles is the core principle of SIP.',
              guide: '1. Validate that market drops can feel concerning.\n2. Avoid promising recovery timelines.\n3. Illustrate unit-averaging neutrally using KB-02.\n4. Confirm his comfort with a 5-year horizon.'
            },
            reviewStatus: 'Pending Review'
          }
        ],
        topicStates: {
          how_sip_works: 'verified',
          return_expectations: 'needs_clarification',
          investment_risk: 'needs_clarification',
          market_fluctuations: 'needs_clarification',
          withdrawal_conditions: 'not_discussed',
          monthly_contributions: 'verified',
          fees_and_charges: 'not_discussed',
          investment_horizon: 'verified'
        }
      },
      {
        id: 'SAMPLE-BN',
        label: 'Bengali — Withdrawal lock-in & FDR comparison (Nusrat Jahan)',
        language: 'Bengali',
        leadId: 'LD-1002',
        source: 'WhatsApp',
        transcript:
          'Investor (Nusrat): আমি প্রতি মাসে ১০,০০০ টাকা করে SIP করতে চাই। কিন্তু এটা কি ব্যাংকের FDR এর মতো ৫ বছরের জন্য টাকা আটকে থাকে? জরুরি প্রয়োজনে কি টাকা তোলা যাবে?\n' +
          'Sales Rep: ধন্যবাদ নুসরাত আপু। আপনার KYC ভেরিফাই হয়ে গেছে। আমি এখনই অনুমোদিত ডকুমেন্ট অনুযায়ী উত্তোলনের নিয়ম জানিয়ে দিচ্ছি।\n' +
          'Investor (Nusrat): আর এখানে কি কোনো হিডেন চার্জ বা ফি আছে?',
        findings: [
          {
            id: 'FND-BN-1',
            findingType: 'Misconception detected',
            topicKey: 'withdrawal_conditions',
            title: 'Investor compares SIP lock-in to a fixed-term bank FDR',
            evidence: 'এটা কি ব্যাংকের FDR এর মতো ৫ বছরের জন্য টাকা আটকে থাকে? জরুরি প্রয়োজনে কি টাকা তোলা যাবে?',
            confidence: 89,
            explanation: 'Investor assumes SIP functions with a fixed 5-year deposit lock-in and seeks clarity on emergency liquidity.',
            kbId: 'KB-05',
            suggestedAction: 'Clarify that SIP is distinct from a bank FDR and share the verified product documentation for exact withdrawal terms.',
            responses: {
              simple: 'SIP is different from a bank FDR. Product information requires verification. Please consult the approved product documentation for exact withdrawal eligibility, processing days, and any applicable conditions.',
              whatsapp: 'নুসরাত আপু, SIP ব্যাংকের FDR থেকে আলাদা। উত্তোলনের সঠিক নিয়ম ও সময়সীমা অনুমোদিত প্রোডাক্ট ডকুমেন্টেশন অনুযায়ী নির্ধারিত হয়—আমি এখনই অনুমোদিত ডকুমেন্টটি পাঠিয়ে দিচ্ছি যাতে আপনি নিশ্চিত হয়ে ম্যান্ডেট সম্পন্ন করতে পারেন।',
              guide: '1. Differentiate SIP (market-linked investment) from fixed bank deposits.\n2. Do NOT invent lock-in periods or penalty percentages.\n3. Provide the official IDLC product terms document (KB-05).'
            },
            reviewStatus: 'Pending Review'
          },
          {
            id: 'FND-BN-2',
            findingType: 'Knowledge gap',
            topicKey: 'fees_and_charges',
            title: 'Investor asked about fees and hidden charges',
            evidence: 'আর এখানে কি কোনো হিডেন চার্জ বা ফি আছে?',
            confidence: 92,
            explanation: 'Investor wants full fee transparency before finalizing bank mandate.',
            kbId: 'KB-06',
            suggestedAction: 'Provide the approved official fee schedule without quoting unverified percentages.',
            responses: {
              simple: 'Product information requires verification. Please consult the approved product documentation for the complete, transparent fee schedule—there are no undisclosed charges outside official documents.',
              whatsapp: 'নুসরাত আপু, কোনো গোপন চার্জ নেই। প্রযোজ্য সকল ফি অনুমোদিত প্রোডাক্ট ডকুমেন্টেশনে স্পষ্টভাবে উল্লেখ আছে—আমি যাচাইকৃত ফি তালিকাটি আপনার ইমেইলে পাঠিয়ে দিচ্ছি।',
              guide: '1. Reassure transparency.\n2. Never quote fee numbers from memory.\n3. Attach official approved fee schedule (KB-06).'
            },
            reviewStatus: 'Pending Review'
          }
        ],
        topicStates: {
          how_sip_works: 'verified',
          return_expectations: 'not_discussed',
          investment_risk: 'not_discussed',
          market_fluctuations: 'not_discussed',
          withdrawal_conditions: 'needs_clarification',
          monthly_contributions: 'verified',
          fees_and_charges: 'needs_clarification',
          investment_horizon: 'verified'
        }
      },
      {
        id: 'SAMPLE-BANGLISH',
        label: 'Banglish — Fixed profit & missed month concern (Tasnim Tabassum)',
        language: 'Banglish',
        leadId: 'LD-1009',
        source: 'WhatsApp',
        transcript:
          'Investor (Tasnim): Vaiya ami Wealth Creation campaign ta dekhechi. Ami jodi protimashe 12,000 taka dei, tahole ki fixed 12% profit pabo?\n' +
          'Sales Rep: Thanks for asking Tasnim apu, SIP e return fixed thake na.\n' +
          'Investor (Tasnim): Oh achha, ar kono mashe jodi amar salary late hoye jay, tahole ki amar account bondho hoye jabe?',
        findings: [
          {
            id: 'FND-BG-1',
            findingType: 'Misconception detected',
            topicKey: 'return_expectations',
            title: 'Investor expects a fixed 12% return from Wealth Creation campaign',
            evidence: 'Ami jodi protimashe 12,000 taka dei, tahole ki fixed 12% profit pabo?',
            confidence: 96,
            explanation: 'Customer explicitly asks for a guaranteed 12% profit rate after viewing Campaign A.',
            kbId: 'KB-03',
            suggestedAction: 'Reinforce clearly that SIP returns are market-linked and never fixed; flag insight to Campaign A Confusion Radar.',
            responses: {
              simple: 'No, SIP does not provide a fixed 12% profit. Because it invests in market-linked instruments, actual returns vary with market performance and cannot be guaranteed.',
              whatsapp: 'Tasnim apu, thank you for checking! SIP e kono fixed 12% profit guarantee thake na—eti market-linked investment, tai return market performance er upor depend kore. Ami apnake approved product guide pathiye dichi.',
              guide: '1. Firmly and politely correct the 12% fixed-return assumption.\n2. Cite KB-03 (Investment returns and market risk).\n3. Never promise or project a fixed percentage return.'
            },
            reviewStatus: 'Pending Review'
          },
          {
            id: 'FND-BG-2',
            findingType: 'Question raised',
            topicKey: 'monthly_contributions',
            title: 'Investor concerned about account closure if one monthly debit is delayed',
            evidence: 'ar kono mashe jodi amar salary late hoye jay, tahole ki amar account bondho hoye jabe?',
            confidence: 87,
            explanation: 'Investor wants to know the operational impact of a delayed salary or missed monthly installment.',
            kbId: 'KB-07',
            suggestedAction: 'Check approved product terms for missed installment handling and reassure investor about flexible debit date scheduling.',
            responses: {
              simple: 'Product information requires verification. Please consult the approved product documentation regarding missed installment rules. We can also help choose a monthly debit date safely after your salary credit date.',
              whatsapp: 'Tasnim apu, salary date er pore debit date set kora jay jate delay na hoy. Missed installment er exact rule ami approved product document theke verify kore apnake janachhi.',
              guide: '1. Suggest aligning monthly debit date after salary credit.\n2. Verify exact missed-installment policy in official IDLC documentation before stating rules.'
            },
            reviewStatus: 'Pending Review'
          }
        ],
        topicStates: {
          how_sip_works: 'verified',
          return_expectations: 'needs_clarification',
          investment_risk: 'needs_clarification',
          market_fluctuations: 'not_discussed',
          withdrawal_conditions: 'not_discussed',
          monthly_contributions: 'needs_clarification',
          fees_and_charges: 'not_discussed',
          investment_horizon: 'not_discussed'
        }
      }
    ];

    var trustLensHistory = [
      {
        id: 'TL-HIST-1',
        leadId: 'LD-1001',
        leadName: 'Rahim Ahmed',
        campaignId: 'CMP-01',
        source: 'Phone Call',
        language: 'English',
        analyzedAt: isoDaysOffset(-4),
        transcriptSnippet: 'I thought SIP means my money is guaranteed to grow every year. What happens if the market goes down?',
        findingType: 'Misconception detected',
        topicKey: 'return_expectations',
        findingTitle: 'Customer may believe SIP guarantees investment returns',
        evidence: 'I thought SIP means my money is guaranteed to grow every year.',
        confidence: 94,
        reviewStatus: 'Needs Review',
        reviewedBy: 'Sales Executive 01 (Tariqul Islam)',
        followupAction: 'Pending clarification call',
        kbId: 'KB-03'
      },
      {
        id: 'TL-HIST-2',
        leadId: 'LD-1002',
        leadName: 'Nusrat Jahan',
        campaignId: 'CMP-02',
        source: 'WhatsApp',
        language: 'Bengali',
        analyzedAt: isoDaysOffset(-3),
        transcriptSnippet: 'এটা কি ব্যাংকের FDR এর মতো ৫ বছরের জন্য টাকা আটকে থাকে? জরুরি প্রয়োজনে কি টাকা তোলা যাবে?',
        findingType: 'Misconception detected',
        topicKey: 'withdrawal_conditions',
        findingTitle: 'Investor compares SIP lock-in to a fixed-term bank FDR',
        evidence: 'এটা কি ব্যাংকের FDR এর মতো ৫ বছরের জন্য টাকা আটকে থাকে?',
        confidence: 89,
        reviewStatus: 'Confirmed',
        reviewedBy: 'Sales Executive 02 (Nadia Sultana)',
        followupAction: 'Follow-up Created',
        kbId: 'KB-05'
      },
      {
        id: 'TL-HIST-3',
        leadId: 'LD-1009',
        leadName: 'Tasnim Tabassum',
        campaignId: 'CMP-01',
        source: 'WhatsApp',
        language: 'Banglish',
        analyzedAt: isoDaysOffset(-1),
        transcriptSnippet: 'Ami jodi protimashe 12,000 taka dei, tahole ki fixed 12% profit pabo?',
        findingType: 'Misconception detected',
        topicKey: 'return_expectations',
        findingTitle: 'Investor expects a fixed 12% return from Wealth Creation campaign',
        evidence: 'tahole ki fixed 12% profit pabo?',
        confidence: 96,
        reviewStatus: 'Follow-up Created',
        reviewedBy: 'Sales Executive 02 (Nadia Sultana)',
        followupAction: 'WhatsApp clarification task TSK-209 created',
        kbId: 'KB-03'
      },
      {
        id: 'TL-HIST-4',
        leadId: 'LD-1017',
        leadName: 'Humayra Kabir',
        campaignId: 'CMP-01',
        source: 'Email',
        language: 'English',
        analyzedAt: isoDaysOffset(-2),
        transcriptSnippet: 'Could you confirm whether management fees are deducted separately from my bank account?',
        findingType: 'Question raised',
        topicKey: 'fees_and_charges',
        findingTitle: 'Investor asked how management fees are billed',
        evidence: 'whether management fees are deducted separately from my bank account',
        confidence: 88,
        reviewStatus: 'Confirmed',
        reviewedBy: 'Sales Executive 05 (Sajjad Hossain)',
        followupAction: 'Sent approved brochure',
        kbId: 'KB-06'
      },
      {
        id: 'TL-HIST-5',
        leadId: 'LD-1014',
        leadName: 'Zahirul Haque',
        campaignId: 'CMP-01',
        source: 'Phone Call',
        language: 'Banglish',
        analyzedAt: isoDaysOffset(-3),
        transcriptSnippet: 'Just checking if I can start next month instead of this week.',
        findingType: 'Insufficient evidence',
        topicKey: 'investment_horizon',
        findingTitle: 'Possible timing concern flagged by keyword match',
        evidence: 'start next month instead of this week',
        confidence: 61,
        reviewStatus: 'Dismissed',
        reviewedBy: 'Sales Executive 01 (Tariqul Islam)',
        followupAction: 'Dismissed — investor simply waiting for salary date',
        kbId: 'KB-01'
      }
    ];

    var notifications = [
      {
        id: 'NTF-1',
        type: 'danger',
        title: 'Rahim Ahmed waiting on KYC for 4 days',
        detail: 'BDT 5,000 monthly SIP intent — RULE 2 triggered recovery queue entry.',
        route: 'momentum',
        leadId: 'LD-1001',
        read: false,
        createdAt: isoDaysOffset(0, -2)
      },
      {
        id: 'NTF-2',
        type: 'danger',
        title: 'First installment payment failed — Tanvir Hasan',
        detail: 'BDT 15,000 monthly SIP intent — RULE 6 created payment recovery task.',
        route: 'lead-detail',
        leadId: 'LD-1003',
        read: false,
        createdAt: isoDaysOffset(0, -4)
      },
      {
        id: 'NTF-3',
        type: 'warning',
        title: 'TrustLens: Campaign A confusion spike (42%)',
        detail: '19 analyzed conversations show recurring guaranteed-return questions.',
        route: 'trustlens',
        leadId: null,
        read: false,
        createdAt: isoDaysOffset(-1)
      },
      {
        id: 'NTF-4',
        type: 'warning',
        title: 'Overdue response SLA — Mehedi Hasan',
        detail: 'Callback requested 48 hours ago; no logged contact yet.',
        route: 'lead-detail',
        leadId: 'LD-1008',
        read: false,
        createdAt: isoDaysOffset(-1, 3)
      }
    ];

    var auditEvents = [
      { id: 'AUD-1', timestamp: isoDaysOffset(-4), actor: 'Sales Executive 01 (Tariqul Islam)', entity: 'LD-1001', action: 'Milestone KYC Pending SLA alert generated by RULE 2' },
      { id: 'AUD-2', timestamp: isoDaysOffset(-3), actor: 'Sales Executive 02 (Nadia Sultana)', entity: 'TL-HIST-2', action: 'Confirmed TrustLens finding on withdrawal conditions for Nusrat Jahan' },
      { id: 'AUD-3', timestamp: isoDaysOffset(-2), actor: 'System Engine', entity: 'LD-1003', action: 'Payment failure recovery task TSK-203 generated by RULE 6' },
      { id: 'AUD-4', timestamp: isoDaysOffset(-1), actor: 'Kamrul Hasan', entity: 'Settings', action: 'Verified default Round-robin lead assignment policy' }
    ];

    var emailTemplates = [
      {
        id: 'ET-01',
        name: 'SIP Introduction',
        subject: 'Welcome to IDLC SIP — Start investing systematically',
        heading: 'A structured way to build long-term financial discipline',
        body: 'Thank you for expressing interest in Systematic Investment Plans. With a monthly SIP, you invest a fixed amount consistently across market cycles instead of worrying about market timing.\n\nOur advisor will guide you through product options, market risk disclosures, and required documentation.',
        ctaText: 'Schedule Your Guidance Call',
        disclaimer: 'SIP investments are subject to market risk. Returns are not guaranteed. Please review approved IDLC product documentation before investing.'
      },
      {
        id: 'ET-02',
        name: 'Start Your Monthly Investment Journey',
        subject: 'Turn monthly savings into a structured investment plan',
        heading: 'Make monthly investing part of your financial routine',
        body: 'Setting aside a fixed monthly amount helps build consistency toward education, retirement, or wealth goals. Once your KYC and bank mandate are verified, contributions happen automatically.',
        ctaText: 'Explore SIP Options',
        disclaimer: 'Illustrative communication only. Consult approved IDLC product terms for fees, minimum amounts, and withdrawal rules.'
      },
      {
        id: 'ET-03',
        name: 'How SIP Works',
        subject: 'How Systematic Investment Plans work in plain language',
        heading: 'Understand unit averaging and monthly contributions',
        body: 'Each monthly installment purchases units at the prevailing Net Asset Value (NAV). Over time, investing across higher and lower prices averages out unit purchase cost.',
        ctaText: 'Read the Investor Guide',
        disclaimer: 'Unit averaging does not guarantee profit or protect against market loss. Verify all terms with approved documentation.'
      },
      {
        id: 'ET-04',
        name: 'Understanding Investment Risks',
        subject: 'Important facts about SIP returns and market fluctuations',
        heading: 'Clear expectations before you invest',
        body: 'Unlike fixed deposits, SIP investments are linked to capital market performance. Unit values can rise or fall depending on market conditions, so matching your investment horizon to your personal goal matters.',
        ctaText: 'Ask an Advisor',
        disclaimer: 'Past performance is not indicative of future results. No guaranteed returns are implied.'
      },
      {
        id: 'ET-05',
        name: 'Follow-up After Initial Interest',
        subject: 'Following up on your recent SIP inquiry',
        heading: 'Ready to answer any remaining questions',
        body: 'We noticed you recently inquired about starting a monthly SIP. If you have questions about documentation, monthly debit setup, or product terms, reply to this email or choose a convenient callback time.',
        ctaText: 'Request Callback',
        disclaimer: 'You received this message because you opted in to SIP consultation communications. You may opt out anytime.'
      },
      {
        id: 'ET-06',
        name: 'KYC Documentation Reminder',
        subject: 'One quick step left to complete your SIP KYC',
        heading: 'Complete your KYC verification smoothly',
        body: 'Your SIP application is underway. To proceed to bank mandate setup, please share clear copies of your NID (front and back), passport photograph, and bank cheque leaf with your assigned advisor.',
        ctaText: 'Complete KYC Checklist',
        disclaimer: 'All investor documentation is handled confidentially in line with verification requirements.'
      },
      {
        id: 'ET-07',
        name: 'Campaign Announcement',
        subject: 'Introducing our Retail Investor SIP Learning Series',
        heading: 'Clear answers for retail investors across Bangladesh',
        body: 'Join our upcoming investor briefing covering how monthly SIP works, what documents are needed, and how to evaluate your investment horizon transparently.',
        ctaText: 'Reserve Your Spot',
        disclaimer: 'Educational campaign communication. Investments are market-linked and returns are not guaranteed.'
      }
    ];

    var settings = {
      profile: {
        organization: 'IDLC SIP Workspace (Demo)',
        currency: 'BDT (৳)',
        timezone: 'Asia/Dhaka (UTC+6)',
        dateFormat: 'DD MMM YYYY'
      },
      assignment: {
        mode: 'round_robin', // manual | round_robin | workload
        requireManagerApprovalForReassign: false,
        lastRoundRobinIndex: 0
      },
      sla: {
        firstResponseHours: 24,
        kycPendingDays: 3,
        mandatePendingDays: 3,
        firstInstallmentDays: 2,
        maxUnansweredAttempts: 3
      },
      priorityRules: {
        callbackRequestedWeight: 35,
        overdueFollowupWeight: 30,
        blockedMilestoneWeight: 30,
        newLeadAgeHoursThreshold: 24,
        respondedBonusWeight: 10
      },
      communication: {
        requireExplicitConsent: true,
        respectUnsubscribed: true,
        defaultChannels: ['Phone Call', 'WhatsApp', 'Email'],
        quietHours: '9:00 PM - 9:00 AM BST'
      },
      landingPageDefaults: {
        defaultThemeColor: '#C82027',
        defaultAccentColor: '#18181B',
        mandatoryRiskDisclosure: true,
        requireConsentCheckbox: true
      }
    };

    var conversations = [
      // Rahim Ahmed (LD-1001) — 2 conversations (Latest Phone Call Unanalyzed + Prior WhatsApp Analyzed)
      {
        id: 'CONV-1001',
        leadId: 'LD-1001',
        type: 'Phone Call',
        source: 'Outbound Consultation Call',
        language: 'English',
        timestamp: isoDaysOffset(0, -2),
        duration: '04m 18s',
        transcript: trustLensSamples[0].transcript,
        analysisStatus: 'Unanalyzed',
        analyses: []
      },
      {
        id: 'CONV-1002',
        leadId: 'LD-1001',
        type: 'WhatsApp',
        source: 'WhatsApp Investor Support',
        language: 'Banglish',
        timestamp: isoDaysOffset(-1, -4),
        duration: '',
        transcript:
          'Sales Rep: Assalamu alaikum Rahim bhai, apnar 5,000 taka monthly SIP form ta peyechi. NID back side er photo ta ektu clear kore pathaben?\n' +
          'Investor (Rahim): Walaikum assalam vaiya. Ami office e busy achi, kal sokale NID r bank cheque leaf pathiye dibo. Monthly 5,000 taka 5 bochorer jonno thik ache.',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1001',
            analyzedAt: isoDaysOffset(-1, -3),
            language: 'Banglish',
            findings: [
              {
                id: 'FND-PREV-1002',
                findingType: 'Question raised',
                topicKey: 'monthly_contributions',
                title: 'Investor confirmed BDT 5,000 monthly SIP intent and KYC document pending',
                evidence: 'Monthly 5,000 taka 5 bochorer jonno thik ache.',
                confidence: 90,
                explanation: 'Investor confirmed monthly contribution amount and 5-year horizon; NID document re-upload still pending.',
                kbId: 'KB-08',
                suggestedAction: 'Follow up tomorrow morning to verify clear NID and cheque leaf upload.',
                responses: {
                  simple: 'Thank you for confirming BDT 5,000 per month for 5 years. Whenever you are ready tomorrow morning, send clear photos of both sides of your NID and bank cheque leaf so we can complete KYC.',
                  whatsapp: 'Thanks Rahim bhai! 5,000 taka monthly for 5 years noted. Kal sokale clear NID ar bank cheque leaf pathalei amra KYC complete kore dibo.',
                  guide: '1. Confirm BDT 5,000 / 5-year plan.\n2. Guide clear NID scan upload (KB-08).'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'not_discussed',
              investment_risk: 'not_discussed',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'not_discussed',
              monthly_contributions: 'verified',
              fees_and_charges: 'not_discussed',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Nusrat Jahan (LD-1002) — 2 conversations (Latest Bengali WhatsApp Analyzed + Prior Phone Call Analyzed)
      {
        id: 'CONV-1003',
        leadId: 'LD-1002',
        type: 'WhatsApp',
        source: 'WhatsApp Advisory Desk',
        language: 'Bengali',
        timestamp: isoDaysOffset(0, -1),
        duration: '',
        transcript: trustLensSamples[1].transcript,
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1002',
            analyzedAt: isoDaysOffset(0, -1),
            language: 'Bengali',
            findings: JSON.parse(JSON.stringify(trustLensSamples[1].findings)).map(function (f, i) {
              f.reviewStatus = i === 0 ? 'Confirmed' : 'Pending Review';
              return f;
            }),
            topicStates: JSON.parse(JSON.stringify(trustLensSamples[1].topicStates))
          }
        ]
      },
      {
        id: 'CONV-1004',
        leadId: 'LD-1002',
        type: 'Phone Call',
        source: 'Onboarding Check-in Call',
        language: 'Bengali',
        timestamp: isoDaysOffset(-3, -2),
        duration: '05m 40s',
        transcript:
          'Sales Rep: নমস্কার নুসরাত আপু, আপনার KYC ডকুমেন্ট সফলভাবে যাচাই হয়েছে।\n' +
          'Investor (Nusrat): ধন্যবাদ! এখন প্রতি মাসে ১০,০০০ টাকা অটো-ডেবিট চালু করতে হলে আমাকে কী করতে হবে?\n' +
          'Sales Rep: আপনাকে শুধু একটি ব্যাংক ম্যান্ডেট ফর্মে সই করে দিতে হবে।',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1003',
            analyzedAt: isoDaysOffset(-3, -1),
            language: 'Bengali',
            findings: [
              {
                id: 'FND-PREV-1004',
                findingType: 'Question raised',
                topicKey: 'monthly_contributions',
                title: 'Investor asked about bank mandate setup steps for monthly auto-debit',
                evidence: 'এখন প্রতি মাসে ১০,০০০ টাকা অটো-ডেবিট চালু করতে হলে আমাকে কী করতে হবে?',
                confidence: 91,
                explanation: 'Investor is ready to proceed with monthly BDT 10,000 auto-debit and requested onboarding steps.',
                kbId: 'KB-07',
                suggestedAction: 'Send the bank mandate authorization checklist and confirm signature timeline.',
                responses: {
                  simple: 'Once KYC is verified, signing the recurring bank mandate authorizes your bank to debit BDT 10,000 automatically each month.',
                  whatsapp: 'নুসরাত আপু, ব্যাংক ম্যান্ডেট ফর্মটি সই করে পাঠালেই আপনার মাসিক ১০,০০০ টাকা অটো-ডেবিট চালু হয়ে যাবে।',
                  guide: '1. Confirm KYC completion.\n2. Walk through bank mandate checklist (KB-07).'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'verified',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'not_discussed',
              monthly_contributions: 'verified',
              fees_and_charges: 'not_discussed',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Tasnim Tabassum (LD-1009) — 2 conversations (Latest Banglish Phone Call Unanalyzed + Prior WhatsApp Analyzed)
      {
        id: 'CONV-1005',
        leadId: 'LD-1009',
        type: 'Phone Call',
        source: 'Facebook Campaign Callback',
        language: 'Banglish',
        timestamp: isoDaysOffset(-1, -1),
        duration: '06m 12s',
        transcript: trustLensSamples[2].transcript,
        analysisStatus: 'Unanalyzed',
        analyses: []
      },
      {
        id: 'CONV-1006',
        leadId: 'LD-1009',
        type: 'WhatsApp',
        source: 'Initial Inquiry Message',
        language: 'English',
        timestamp: isoDaysOffset(-4, -2),
        duration: '',
        transcript:
          'Investor (Tasnim): Hi, I saw the IDLC SIP Wealth Creation post on Facebook. Could someone call me in the evening to explain how monthly investing works?\n' +
          'Sales Rep: Certainly Tasnim apu, we have scheduled a call for tomorrow evening.',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1004',
            analyzedAt: isoDaysOffset(-4, -1),
            language: 'English',
            findings: [
              {
                id: 'FND-PREV-1006',
                findingType: 'Knowledge gap',
                topicKey: 'how_sip_works',
                title: 'First-time inquiry requesting overview of how monthly SIP works',
                evidence: 'Could someone call me in the evening to explain how monthly investing works?',
                confidence: 88,
                explanation: 'Investor requested an introductory explanation during evening hours.',
                kbId: 'KB-01',
                suggestedAction: 'Cover SIP basics, market-linked return expectations, and horizon during evening call.',
                responses: {
                  simple: 'SIP lets you invest a fixed amount every month systematically into market-linked instruments rather than investing a lump sum all at once.',
                  whatsapp: 'Hi Tasnim apu, looking forward to our evening call to walk you through how monthly SIP works and answer all your questions clearly.',
                  guide: '1. Explain SIP basics (KB-01).\n2. Clarify market-linked returns early (KB-03).'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'needs_clarification',
              return_expectations: 'not_discussed',
              investment_risk: 'not_discussed',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'not_discussed',
              monthly_contributions: 'not_discussed',
              fees_and_charges: 'not_discussed',
              investment_horizon: 'not_discussed'
            }
          }
        ]
      },
      // Tanvir Hasan (LD-1003) — 2 conversations (Latest Email Needs Human Review + Prior Phone Call Analyzed)
      {
        id: 'CONV-1007',
        leadId: 'LD-1003',
        type: 'Email',
        source: 'Payment Recovery Email',
        language: 'English',
        timestamp: isoDaysOffset(-1, -3),
        duration: '',
        transcript:
          'Investor (Tanvir): Hello Ashraful, I received an SMS that my first BDT 15,000 SIP debit could not be processed because my salary arrived a day late. Will there be any hidden penalty fee or will my account be cancelled?\n' +
          'Sales Rep: Hi Tanvir, thank you for letting us know promptly. Let me verify the retry schedule and share the approved product guidelines.',
        analysisStatus: 'Needs Human Review',
        analyses: [
          {
            id: 'ANL-1005',
            analyzedAt: isoDaysOffset(-1, -2),
            language: 'English',
            findings: [
              {
                id: 'FND-PREV-1007',
                findingType: 'Question raised',
                topicKey: 'fees_and_charges',
                title: 'Investor asked whether a delayed first debit incurs hidden penalty fees',
                evidence: 'Will there be any hidden penalty fee or will my account be cancelled?',
                confidence: 92,
                explanation: 'Investor wants assurance regarding penalty charges and account continuity after a failed first installment debit.',
                kbId: 'KB-06',
                suggestedAction: 'Confirm retry window and share official approved fee documentation without inventing penalty rules.',
                responses: {
                  simple: 'Product information requires verification. Please consult the approved product documentation regarding missed debit terms. We can help reschedule your first BDT 15,000 debit cleanly.',
                  whatsapp: 'Hi Tanvir bhai, no need to worry—let us align your debit date after your salary credit and share the official product terms so everything is transparent.',
                  guide: '1. Reassure investor about debit retry.\n2. Refer strictly to official fee documentation (KB-06).'
                },
                reviewStatus: 'Needs Review'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'verified',
              market_fluctuations: 'verified',
              withdrawal_conditions: 'verified',
              monthly_contributions: 'needs_clarification',
              fees_and_charges: 'needs_clarification',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      {
        id: 'CONV-1008',
        leadId: 'LD-1003',
        type: 'Phone Call',
        source: 'Mandate Confirmation Call',
        language: 'Banglish',
        timestamp: isoDaysOffset(-5, -2),
        duration: '03m 55s',
        transcript:
          'Sales Rep: Tanvir bhai, apnar bank mandate approve hoye geche. First installment next week e debit hobe.\n' +
          'Investor (Tanvir): Great news vaiya! 15,000 taka 10 bochorer retirement plan hishebe shuru korte chai.',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1006',
            analyzedAt: isoDaysOffset(-5, -1),
            language: 'Banglish',
            findings: [
              {
                id: 'FND-PREV-1008',
                findingType: 'Insufficient evidence',
                topicKey: 'investment_horizon',
                title: 'Routine mandate confirmation with no misconception detected',
                evidence: '15,000 taka 10 bochorer retirement plan hishebe shuru korte chai.',
                confidence: 84,
                explanation: 'Investor confirmed 10-year retirement horizon and BDT 15,000 monthly contribution.',
                kbId: 'KB-04',
                suggestedAction: 'Confirm first installment debit date after salary credit.',
                responses: {
                  simple: 'Your bank mandate is ready for your 10-year BDT 15,000 monthly SIP plan. We will notify you once your first installment is confirmed.',
                  whatsapp: 'Great Tanvir bhai! Mandate ready for your 10-year BDT 15,000 monthly SIP. Will confirm once first debit completes.',
                  guide: '1. Confirm debit date.\n2. Track first installment activation.'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'verified',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'not_discussed',
              monthly_contributions: 'verified',
              fees_and_charges: 'not_discussed',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Sadia Islam (LD-1004)
      {
        id: 'CONV-1009',
        leadId: 'LD-1004',
        type: 'Meeting Notes',
        source: 'Advisory Review Meeting',
        language: 'English',
        timestamp: isoDaysOffset(-2, -1),
        duration: '18m 00s',
        transcript:
          'Sales Rep: Met with Sadia Islam to confirm her first BDT 25,000 monthly SIP installment cleared cleanly.\n' +
          'Investor (Sadia): Everything went smoothly. I understand the returns fluctuate with market NAV and I am planning to hold for 10 years toward a home down payment.',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1007',
            analyzedAt: isoDaysOffset(-2, 0),
            language: 'English',
            findings: [
              {
                id: 'FND-PREV-1009',
                findingType: 'Insufficient evidence',
                topicKey: 'investment_risk',
                title: 'Investor demonstrates clear understanding of market-linked NAV and 10-year horizon',
                evidence: 'I understand the returns fluctuate with market NAV and I am planning to hold for 10 years',
                confidence: 95,
                explanation: 'No misunderstandings detected; investor clearly articulated market fluctuation awareness.',
                kbId: 'KB-03',
                suggestedAction: 'Schedule standard quarterly portfolio check-in.',
                responses: {
                  simple: 'Thank you for confirming everything went smoothly. We are here whenever you need product updates or quarterly reviews.',
                  whatsapp: 'Glad to hear your first BDT 25,000 SIP installment went smoothly, Sadia apu! Reach out anytime.',
                  guide: '1. Maintain quarterly check-in cadence.'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'verified',
              market_fluctuations: 'verified',
              withdrawal_conditions: 'verified',
              monthly_contributions: 'verified',
              fees_and_charges: 'verified',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Farhana Akter (LD-1006) — Unanalyzed
      {
        id: 'CONV-1010',
        leadId: 'LD-1006',
        type: 'WhatsApp',
        source: 'WhatsApp KYC Follow-up',
        language: 'Banglish',
        timestamp: isoDaysOffset(0, -3),
        duration: '',
        transcript:
          'Investor (Farhana): Apu ami utility bill ta ajke rat e pathabo. Ekta proshno chilo—market jodi down hoye jay tahole ki amar puro taka loss hoye jabe?\n' +
          'Sales Rep: Khub bhalo proshno Farhana apu, ami apnake detail e bujhiye dichi.',
        analysisStatus: 'Unanalyzed',
        analyses: []
      },
      // Humayra Kabir (LD-1017) — Needs Human Review
      {
        id: 'CONV-1011',
        leadId: 'LD-1017',
        type: 'Email',
        source: 'Investor Email Inquiry',
        language: 'English',
        timestamp: isoDaysOffset(-1, -5),
        duration: '',
        transcript:
          'Investor (Humayra): Thank you for the brochure. Could you confirm whether management fees are deducted separately from my bank account or reflected within fund NAV? Also, what happens if I need to withdraw after 2 years?',
        analysisStatus: 'Needs Human Review',
        analyses: [
          {
            id: 'ANL-1008',
            analyzedAt: isoDaysOffset(-1, -4),
            language: 'English',
            findings: [
              {
                id: 'FND-PREV-1011',
                findingType: 'Knowledge gap',
                topicKey: 'fees_and_charges',
                title: 'Investor asked how management fees are billed and about 2-year withdrawal terms',
                evidence: 'Could you confirm whether management fees are deducted separately from my bank account or reflected within fund NAV?',
                confidence: 90,
                explanation: 'Investor seeks fee and withdrawal verification prior to starting application.',
                kbId: 'KB-06',
                suggestedAction: 'Send official IDLC fee schedule and withdrawal terms document.',
                responses: {
                  simple: 'Product information requires verification. Please consult the approved product documentation for how fees are accounted for and exact withdrawal terms.',
                  whatsapp: 'Hi Humayra, great questions on fees and withdrawal timing—I am emailing you the official IDLC product documentation so you have verified details before applying.',
                  guide: '1. Share KB-05 and KB-06 official documents.\n2. Confirm readiness to start online application.'
                },
                reviewStatus: 'Needs Review'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'not_discussed',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'needs_clarification',
              monthly_contributions: 'verified',
              fees_and_charges: 'needs_clarification',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Zahirul Haque (LD-1014) — Analyzed
      {
        id: 'CONV-1012',
        leadId: 'LD-1014',
        type: 'Phone Call',
        source: 'Qualification Call',
        language: 'Banglish',
        timestamp: isoDaysOffset(-2, -3),
        duration: '04m 45s',
        transcript:
          'Investor (Zahirul): Vaiya ami 10,000 taka monthly SIP korte chai 5 bochorer jonno. Application form fill up korte apni ektu screen-share e help korben?\n' +
          'Sales Rep: Oboshshoi Zahirul bhai, ami ajke bikale ekta short walkthrough schedule kore dichi.',
        analysisStatus: 'Analyzed',
        analyses: [
          {
            id: 'ANL-1009',
            analyzedAt: isoDaysOffset(-2, -2),
            language: 'Banglish',
            findings: [
              {
                id: 'FND-PREV-1012',
                findingType: 'Insufficient evidence',
                topicKey: 'how_sip_works',
                title: 'Qualified investor requesting assisted application walkthrough',
                evidence: 'Application form fill up korte apni ektu screen-share e help korben?',
                confidence: 86,
                explanation: 'No misconception detected; investor requested hands-on application guidance.',
                kbId: 'KB-08',
                suggestedAction: 'Conduct screen-share walkthrough and verify NID/bank documents.',
                responses: {
                  simple: 'We have scheduled your guided walkthrough. Please keep your NID and bank cheque leaf ready so we can submit smoothly.',
                  whatsapp: 'Zahirul bhai, walkthrough scheduled! NID ar bank cheque leaf ready rakhle 10 minute ei form fill up hoye jabe.',
                  guide: '1. Walk through online form.\n2. Review KB-08 KYC documents.'
                },
                reviewStatus: 'Confirmed'
              }
            ],
            topicStates: {
              how_sip_works: 'verified',
              return_expectations: 'verified',
              investment_risk: 'not_discussed',
              market_fluctuations: 'not_discussed',
              withdrawal_conditions: 'not_discussed',
              monthly_contributions: 'verified',
              fees_and_charges: 'not_discussed',
              investment_horizon: 'verified'
            }
          }
        ]
      },
      // Shabnam Yasmin (LD-1011) — Unanalyzed
      {
        id: 'CONV-1013',
        leadId: 'LD-1011',
        type: 'Phone Call',
        source: 'Mandate Follow-up Call',
        language: 'English',
        timestamp: isoDaysOffset(-3, -2),
        duration: '03m 20s',
        transcript:
          'Investor (Shabnam): I downloaded the bank mandate form for BDT 8,000 per month. Before I sign it, is my return guaranteed at 10% every year, and can I withdraw if I travel abroad next year?',
        analysisStatus: 'Unanalyzed',
        analyses: []
      },
      // Kamruzzaman Mia (LD-1016) — Unanalyzed
      {
        id: 'CONV-1014',
        leadId: 'LD-1016',
        type: 'WhatsApp',
        source: 'Activation Reminder',
        language: 'Bengali',
        timestamp: isoDaysOffset(-3, -4),
        duration: '',
        transcript:
          'Investor (Kamruzzaman): ভাই, আমার ব্যাংক ম্যান্ডেট তো হয়ে গেছে। প্রথম ১০,০০০ টাকা কবে কাটবে আর কোনো আলাদা চার্জ আছে কি?',
        analysisStatus: 'Unanalyzed',
        analyses: []
      },
      // Nayeemul Islam (LD-1030) — Analysis Failed (to demonstrate retry & full 4-status handling)
      {
        id: 'CONV-1015',
        leadId: 'LD-1030',
        type: 'Phone Call',
        source: 'Call Recording Transcript',
        language: 'Banglish',
        timestamp: isoDaysOffset(-5, -3),
        duration: '02m 50s',
        transcript:
          'Investor (Nayeemul): Vaiya amar kache mone hoy SIP e guaranteed profit thaka uchit, market risk nite chai na ekhon. Pore chinta korbo.',
        analysisStatus: 'Analysis Failed',
        analyses: []
      }
    ];

    return {
      version: 5,
      activeRole: 'admin',
      activeUserId: 'USR-01',
      leadsViewMode: 'table',
      sidebarCollapsed: false,
      companies: COMPANIES,
      users: users,
      roleProfiles: roleProfiles,
      leads: leads,
      conversations: conversations,
      tasks: tasks,
      activities: activities,
      campaigns: campaigns,
      posters: posters,
      landingPages: landingPages,
      recoveryRules: recoveryRules,
      knowledgeBase: knowledgeBase,
      trustLensSamples: trustLensSamples,
      trustLensHistory: trustLensHistory,
      emailTemplates: emailTemplates,
      notifications: notifications,
      auditEvents: auditEvents,
      settings: settings
    };
  }

  window.SIPCRM.Constants = {
    LEAD_STAGES: LEAD_STAGES,
    LEAD_SOURCES: LEAD_SOURCES,
    MILESTONES: MILESTONES,
    UNDERSTANDING_TOPICS: UNDERSTANDING_TOPICS
  };
  window.SIPCRM.buildInitialData = buildInitialData;
  window.SIPCRM.buildSvgPosterDataUri = buildSvgPosterDataUri;
})();
