================================================================================
IDLC SIP WORKSPACE — RETAIL INVESTMENT LEAD & ACTIVATION MANAGEMENT SYSTEM
================================================================================

1. PROJECT OVERVIEW
--------------------------------------------------------------------------------
IDLC SIP Workspace is a complete, interactive, enterprise-grade single-page Lead
Management System (LMS) designed for a retail Systematic Investment Plan (SIP)
sales and digital transformation assessment.

It unites lead acquisition, explainable prioritization, sales pipeline execution,
follow-up productivity, marketing tools, and management analytics with two
flagship innovations deeply integrated into the shared CRM state:

  A. SIP Momentum Engine
     Tracks an 11-stage investor onboarding journey separately from CRM sales
     stages, monitors configurable SLA thresholds, flags stalled onboarding cases
     (KYC Pending, Mandate Pending, First Installment Pending, payment failures),
     and orchestrates rule-based recovery tasks until confirmed SIP activation.

  B. SIP TrustLens (Demo AI Mode)
     Analyzes investor conversations in English, Bengali, and Banglish to detect
     potential misconceptions with exact highlighted transcript evidence, maps
     investor clarity across 8 core SIP topics, generates compliance-safe
     responses grounded in an editable Knowledge Base, enforces human-in-the-loop
     review, and surfaces aggregated marketing confusion via Campaign Confusion
     Radar.


2. HOW TO RUN
--------------------------------------------------------------------------------
No backend, no database server, no npm install, and no API keys are required.

  1. Extract the project ZIP archive (or clone the repository).
  2. Double-click `index.html` at the project root to open directly in Google
     Chrome, Microsoft Edge, Firefox, or Safari.
  3. Everything works directly over the `file://` protocol as well as over any
     static web server.


3. BROWSER REQUIREMENTS
--------------------------------------------------------------------------------
- Modern Chromium-based browser (Google Chrome 100+, Microsoft Edge 100+),
  Mozilla Firefox 100+, or Safari 15+.
- JavaScript enabled.
- localStorage enabled for persistence (automatically falls back to in-memory
  state if browser storage is restricted).
- Optimized for 1366x768 and 1440x900 desktops, with full tablet and mobile
  responsiveness.


4. LIVE PRESENTATION DEMO INSTRUCTIONS
--------------------------------------------------------------------------------
Click "Demo Guide" in the top navigation bar for a clickable 16-step live
walkthrough:

  1.  Open Overview to review KPIs and Potential vs. Confirmed Activated SIP.
  2.  Open All Leads and switch between [ Table View ] and [ Pipeline View ] on
      the exact same filtered dataset.
  3.  Open Rahim Ahmed (LD-1001) — BDT 5,000/mo intent, KYC Pending for 4 days.
  4.  Inspect Rahim's 11-stage Investor Journey rail.
  5.  Open SIP TrustLens — the Conversation Inbox opens directly with all CRM
      leads that have recorded conversations. Search or click Rahim Ahmed
      (LD-1001), select his latest Phone Call, and click "Analyze Conversation
      with AI" (or open Nusrat Jahan in Bengali / Tasnim Tabassum in Banglish).
  6.  Inspect the evidence-linked "guaranteed returns" finding & transcript quote.
  7.  Click "Create Follow-up" on the finding and copy a compliance-safe response.
  8.  Open Campaign Confusion Radar to inspect aggregated campaign signals.
  9.  Open SIP Momentum Engine and inspect the Recovery Queue.
  10. Click "Create Recovery Task" on Rahim Ahmed to trigger RULE 2.
  11. Click "Mark Milestone Complete" on Rahim to advance his onboarding journey.
  12. Return to Overview to see live KPI and activity updates.
  13. Open Landing Page Builder and test Desktop/Mobile preview + SIP calculator.
  14. Submit a new retail investor lead from the live preview form.
  15. Verify the new lead immediately appears in All Leads with auto-assignment.
  16. Open Reports & Analytics, apply live filters, and export CSV.

To reset the demo to its clean initial state at any time:
  - Click Profile Menu -> Reset Demo Data, OR
  - Navigate to Settings -> Demo Data Management -> Reset Demo Data.


5. COMPLETE MODULE LIST
--------------------------------------------------------------------------------
WORKSPACE:
  - Overview (8 KPIs, 6 self-contained SVG charts, actionable queues, quick actions)
  - My Leads & All Leads (15-column sortable table, 9 filters, bulk actions, CSV)
  - Pipeline (12-stage drag-and-drop Kanban sharing live state with Table View)
  - Lead Detail (6 tabs, 7 working quick actions, 11-node SIP Activation Rail)
  - Follow-ups (Today, Overdue, Upcoming, Completed, All Activities, 8 task types)
  - Activities (Chronological audit of all interactions and stage transitions)

INTELLIGENCE:
  - SIP Momentum Engine (Recovery Queue, Funnel & Aging, 6 Rules, Insights)
  - SIP TrustLens (Conversation Inbox & Detail Analysis, Overview, Understanding Map, Confusion Radar, KB, History)
  - Campaign Intelligence (Channel activation ROI + Confusion Radar)

MARKETING:
  - Landing Page Builder (3 templates, live editor, calculator, live CRM capture)
  - Email Campaigns (5-step wizard, consent filter, 7 templates, block designer)
  - Poster Library (6 local SVG posters + custom image upload + campaign deployment)

MANAGEMENT:
  - Sales Team (5 reps, live metrics, comparison chart, individual rep profiles)
  - Reports & Analytics (10 filterable reports with live chart updates & CSV export)
  - Settings (12 configurable sections affecting live rules, SLAs & persistence)


6. DATA PERSISTENCE EXPLANATION
--------------------------------------------------------------------------------
All leads, stage updates, assignments, activities, follow-up tasks, onboarding
milestone progress, TrustLens review decisions, recovery tasks, campaigns,
landing pages, posters, and settings are persisted in browser `localStorage`
under key `idlc_sip_workspace_state_v5`. If `localStorage` is unavailable or
full, the storage layer falls back gracefully to in-memory state with a user
warning toast.


7. DEMO AI MODE EXPLANATION
--------------------------------------------------------------------------------
SIP TrustLens runs in clearly labelled DEMO AI MODE. No Gemini API key or secret
credential is stored in browser JavaScript. Analysis runs behind an extensible
`window.SIPCRM.AIProvider` abstraction using curated EN/BN/Banglish scenarios
and deterministic local transcript matching. All findings require explicit human
salesperson review (Confirm, Dismiss, Needs Human Review, Create Follow-up, or
Escalate). See `docs/technical-architecture.html` for the production Gemini +
RAG backend integration blueprint.


8. SUPPORTING DOCUMENTATION (docs/)
--------------------------------------------------------------------------------
  - docs/scope-and-assumptions.html
  - docs/lead-lifecycle.html
  - docs/user-journeys.html
  - docs/technical-architecture.html
  - docs/database-design.html
  - docs/lead-field-list.xlsx


9. KNOWN LIMITATIONS (PROTOTYPE SCOPE)
--------------------------------------------------------------------------------
- Client-side persistence only (browser localStorage; no multi-user sync server).
- Simulated role switching (no real SSO/RBAC authentication backend).
- Simulated email campaign sends and delivery metrics (no SMTP/ESP integration).
- Simulated Demo AI analysis (no live LLM inference in browser).
- All investor records, phone numbers, financial figures, and educational KB
  articles are illustrative and do not represent official IDLC product terms or
  regulatory disclosures.
