/* ==========================================================================
   Module 3 — Lead Capture, Deduplication, Assignment & CSV Bulk Import
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  function openModal(prefill) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;
    var p = prefill || {};
    var reps = state.users.filter(function (u) { return u.role === 'sales_rep'; });

    var repOptions = reps.map(function (r) {
      return '<option value="' + r.id + '">' + S.escapeHtml(r.displayName) + '</option>';
    }).join('');

    var sourceOptions = window.SIPCRM.Constants.LEAD_SOURCES.map(function (src) {
      return '<option value="' + S.escapeHtml(src) + '" ' + (p.source === src ? 'selected' : '') + '>' + S.escapeHtml(src) + '</option>';
    }).join('');

    var campaignOptions = '<option value="">None / Direct</option>' + state.campaigns.map(function (c) {
      return '<option value="' + c.id + '">' + S.escapeHtml(c.name) + '</option>';
    }).join('');

    var lpOptions = '<option value="">None</option>' + state.landingPages.map(function (lp) {
      return '<option value="' + lp.id + '">' + S.escapeHtml(lp.name) + '</option>';
    }).join('');

    var bodyHtml =
      '<div id="dup-warning-mount"></div>' +
      '<form id="manual-lead-form" novalidate>' +
      '  <div class="text-xs fw-600 text-muted mb-3">Personal Information</div>' +
      '  <div class="form-grid mb-4">' +
      '    <div class="form-group"><label class="form-label" for="lc-name">Full Name <span class="form-required">*</span></label><input class="form-input" id="lc-name" required placeholder="e.g., Kamrul Islam" value="' + S.escapeHtml(p.name || '') + '"><span class="form-error" id="err-lc-name"></span></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-company">Company / Employer</label><input class="form-input" id="lc-company" list="bd-companies-list" placeholder="e.g., Grameenphone, bKash, Square Pharma" value="' + S.escapeHtml(p.company || '') + '"><datalist id="bd-companies-list">' +
      (state.companies || []).map(function (c) { return '<option value="' + S.escapeHtml(c.name) + '"></option>'; }).join('') +
      '    </datalist></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-designation">Designation / Role</label><input class="form-input" id="lc-designation" placeholder="e.g., Senior Engineer, Manager" value="' + S.escapeHtml(p.designation || '') + '"></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-phone">Phone Number (BD) <span class="form-required">*</span></label><input class="form-input mono" id="lc-phone" required placeholder="+8801712345678 or 01712345678" value="' + S.escapeHtml(p.phone || '') + '"><span class="form-error" id="err-lc-phone"></span></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-email">Email Address <span class="form-required">*</span></label><input class="form-input" id="lc-email" type="email" required placeholder="investor@example.com" value="' + S.escapeHtml(p.email || '') + '"><span class="form-error" id="err-lc-email"></span></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-city">City</label><select class="form-select" id="lc-city"><option>Dhaka</option><option>Chattogram</option><option>Sylhet</option><option>Rajshahi</option><option>Khulna</option><option>Gazipur</option><option>Narayanganj</option><option>Cumilla</option><option>Bogura</option></select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-channel">Preferred Contact Channel</label><select class="form-select" id="lc-channel"><option>Phone Call</option><option>WhatsApp</option><option>Email</option></select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-time">Preferred Contact Time</label><select class="form-select" id="lc-time"><option>Morning (10:00 AM - 12:00 PM)</option><option>Afternoon (2:00 PM - 5:00 PM)</option><option>Evening (6:00 PM - 8:00 PM)</option></select></div>' +
      '  </div>' +

      '  <div class="text-xs fw-600 text-muted mb-3">Investment Interest</div>' +
      '  <div class="form-grid mb-4">' +
      '    <div class="form-group"><label class="form-label" for="lc-amount">Intended Monthly SIP (BDT) <span class="form-required">*</span></label><input class="form-input mono" id="lc-amount" type="number" min="1000" step="500" value="' + (p.monthlyIntent || 5000) + '"><span class="form-help">Illustrative stated monthly intention (not booked volume)</span></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-horizon">Investment Horizon</label><select class="form-select" id="lc-horizon"><option>3 Years</option><option selected>5 Years</option><option>7 Years</option><option>10 Years</option><option>15+ Years</option></select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-objective">Investment Objective</label><select class="form-select" id="lc-objective"><option>Wealth Creation</option><option>Child Education Fund</option><option>Retirement Planning</option><option>Home Down Payment</option><option>Monthly Savings Habit</option><option>Higher Studies Fund</option></select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-lang">Preferred Language</label><select class="form-select" id="lc-lang"><option>English</option><option>Bengali</option><option>Banglish</option><option>English / Bengali</option></select></div>' +
      '    <div class="form-group full"><label class="form-label" for="lc-product">Product Interest</label><select class="form-select" id="lc-product"><option>IDLC Balanced SIP (Illustrative)</option><option>IDLC Growth SIP (Illustrative)</option><option>IDLC Shariah SIP (Illustrative)</option></select></div>' +
      '  </div>' +

      '  <div class="text-xs fw-600 text-muted mb-3">Lead Metadata &amp; Assignment</div>' +
      '  <div class="form-grid mb-4">' +
      '    <div class="form-group"><label class="form-label" for="lc-source">Lead Source</label><select class="form-select" id="lc-source">' + sourceOptions + '</select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-campaign">Campaign</label><select class="form-select" id="lc-campaign">' + campaignOptions + '</select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-lp">Landing Page</label><select class="form-select" id="lc-lp">' + lpOptions + '</select></div>' +
      '    <div class="form-group"><label class="form-label" for="lc-assign-mode">Assignment Rule</label><select class="form-select" id="lc-assign-mode"><option value="round_robin" ' + (state.settings.assignment.mode === 'round_robin' ? 'selected' : '') + '>Round-robin (Auto)</option><option value="workload" ' + (state.settings.assignment.mode === 'workload' ? 'selected' : '') + '>Workload-based (Auto)</option><option value="manual">Manual Assignment</option></select></div>' +
      '    <div class="form-group full" id="lc-manual-rep-wrap" style="display:none;"><label class="form-label" for="lc-rep">Assign Salesperson</label><select class="form-select" id="lc-rep">' + repOptions + '</select></div>' +
      '    <div class="form-group full"><label class="checkbox-row"><input type="checkbox" id="lc-callback"> Investor explicitly requested a callback (increases operational priority)</label></div>' +
      '    <div class="form-group full"><label class="checkbox-row"><input type="checkbox" id="lc-consent" checked> Investor provided explicit consent to be contacted (timestamp recorded automatically)</label></div>' +
      '  </div>' +
      '</form>';

    UI.openModal({
      title: 'Add New Retail SIP Lead',
      subtitle: 'Validates Bangladeshi phone format, checks duplicates automatically, and applies assignment rules',
      size: 'lg',
      bodyHtml: bodyHtml,
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="lc-cancel-btn">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="lc-save-btn">Create Lead</button>',
      onMount: function (dialog, close) {
        var modeEl = dialog.querySelector('#lc-assign-mode');
        var manualWrap = dialog.querySelector('#lc-manual-rep-wrap');
        var phoneEl = dialog.querySelector('#lc-phone');
        var emailEl = dialog.querySelector('#lc-email');
        var dupMount = dialog.querySelector('#dup-warning-mount');

        function toggleManual() {
          manualWrap.style.display = modeEl.value === 'manual' ? 'flex' : 'none';
        }
        modeEl.onchange = toggleManual;
        toggleManual();

        function checkDup() {
          var dup = S.findDuplicateLead(phoneEl.value, emailEl.value);
          if (dup) {
            dupMount.innerHTML =
              '<div class="duplicate-alert-card">' +
              '  <div class="flex items-start justify-between gap-3 flex-wrap">' +
              '    <div>' +
              '      <div class="text-sm fw-600 text-strong">Duplicate investor record detected (' + dup.id + ')</div>' +
              '      <div class="text-xs text-secondary mt-1">' + S.escapeHtml(dup.name) + ' · ' + S.escapeHtml(dup.phone) + ' · ' + S.escapeHtml(dup.email) + ' · Stage: ' + S.escapeHtml(dup.stage) + '</div>' +
              '    </div>' +
              '    <div class="flex items-center gap-2">' +
              '      <button type="button" class="btn btn-secondary btn-sm" id="dup-open-btn">Open Existing</button>' +
              '      <button type="button" class="btn btn-primary btn-sm" id="dup-update-btn">Update Existing Lead</button>' +
              '    </div>' +
              '  </div>' +
              '</div>';

            dupMount.querySelector('#dup-open-btn').onclick = function () {
              close();
              window.SIPCRM.App.navigate('lead-detail', dup.id);
            };
            dupMount.querySelector('#dup-update-btn').onclick = function () {
              var st = S.getState();
              var existing = st.leads.find(function (l) { return l.id === dup.id; });
              if (existing) {
                var amt = Number(dialog.querySelector('#lc-amount').value);
                if (amt >= 1000) existing.monthlyIntent = amt;
                existing.horizon = dialog.querySelector('#lc-horizon').value;
                existing.objective = dialog.querySelector('#lc-objective').value;
                existing.callbackRequested = existing.callbackRequested || dialog.querySelector('#lc-callback').checked;
                S.saveState(st);
                S.addActivity(existing.id, 'Lead Updated', 'Duplicate lead submission merged into existing record with updated investment details.', 'Merged');
                UI.toast('Updated existing lead ' + existing.name + ' (' + existing.id + ') without creating a duplicate.', 'success');
                close();
                window.SIPCRM.App.navigate('lead-detail', existing.id);
              }
            };
          } else {
            dupMount.innerHTML = '';
          }
          return dup;
        }

        phoneEl.addEventListener('blur', checkDup);
        emailEl.addEventListener('blur', checkDup);

        dialog.querySelector('#lc-cancel-btn').onclick = close;
        dialog.querySelector('#lc-save-btn').onclick = function () {
          var nameVal = dialog.querySelector('#lc-name').value.trim();
          var phoneVal = phoneEl.value.trim();
          var emailVal = emailEl.value.trim();
          var valid = true;

          dialog.querySelector('#err-lc-name').textContent = '';
          dialog.querySelector('#err-lc-phone').textContent = '';
          dialog.querySelector('#err-lc-email').textContent = '';

          if (!nameVal) {
            dialog.querySelector('#err-lc-name').textContent = 'Full name is required.';
            valid = false;
          }
          if (!S.isValidBDPhone(phoneVal)) {
            dialog.querySelector('#err-lc-phone').textContent = 'Enter a valid Bangladeshi mobile number (e.g., +8801712345678 or 01712345678).';
            valid = false;
          }
          if (!emailVal || emailVal.indexOf('@') === -1) {
            dialog.querySelector('#err-lc-email').textContent = 'Enter a valid email address.';
            valid = false;
          }
          if (!valid) return;

          var dup = checkDup();
          if (dup) {
            UI.toast('Duplicate detected. Open or update the existing record instead.', 'warning');
            return;
          }

          var created = S.createLead({
            name: nameVal,
            company: dialog.querySelector('#lc-company').value.trim() || 'Independent / Self-Employed',
            designation: dialog.querySelector('#lc-designation').value.trim() || 'Retail Investor',
            phone: phoneVal,
            email: emailVal,
            city: dialog.querySelector('#lc-city').value,
            preferredChannel: dialog.querySelector('#lc-channel').value,
            preferredTime: dialog.querySelector('#lc-time').value,
            monthlyIntent: Number(dialog.querySelector('#lc-amount').value || 5000),
            horizon: dialog.querySelector('#lc-horizon').value,
            objective: dialog.querySelector('#lc-objective').value,
            language: dialog.querySelector('#lc-lang').value,
            productInterest: dialog.querySelector('#lc-product').value,
            source: dialog.querySelector('#lc-source').value,
            campaignId: dialog.querySelector('#lc-campaign').value || null,
            landingPageId: dialog.querySelector('#lc-lp').value || null,
            assignmentMode: modeEl.value,
            assignedTo: dialog.querySelector('#lc-rep').value,
            callbackRequested: dialog.querySelector('#lc-callback').checked,
            consentToContact: dialog.querySelector('#lc-consent').checked
          });

          UI.toast('Lead ' + created.name + ' (' + created.id + ') created and assigned.', 'success');
          close();
          window.SIPCRM.App.rerenderCurrent();
        };
      }
    });
  }

  function openImportModal() {
    var UI = window.SIPCRM.UI;
    var S = window.SIPCRM.Store;
    var sampleCsv =
      'Name,Phone,Email,City,MonthlyIntent,Source\n' +
      'Tahmidul Islam,+8801719112291,tahmidul.demo@example.com,Dhaka,8000,Facebook\n' +
      'Nusrat Chowdhury,+8801819112292,nusrat.c.demo@example.com,Chattogram,12000,Website Landing Page';

    UI.openModal({
      title: 'Import Leads from CSV',
      subtitle: 'Validates Bangladeshi phone numbers and skips duplicates automatically',
      size: 'md',
      bodyHtml:
        '<div class="form-group mb-3">' +
        '  <label class="form-label" for="csv-file-input">Upload CSV file (optional)</label>' +
        '  <input type="file" id="csv-file-input" accept=".csv,.txt" class="form-input">' +
        '</div>' +
        '<div class="form-group">' +
        '  <label class="form-label" for="csv-paste-area">Or paste CSV rows (Name,Phone,Email,City,MonthlyIntent,Source)</label>' +
        '  <textarea id="csv-paste-area" class="form-textarea mono" rows="6">' + sampleCsv + '</textarea>' +
        '</div>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" id="imp-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="imp-run">Import Leads</button>',
      onMount: function (dialog, close) {
        var area = dialog.querySelector('#csv-paste-area');
        dialog.querySelector('#csv-file-input').onchange = function (e) {
          var file = e.target.files && e.target.files[0];
          if (!file) return;
          var reader = new FileReader();
          reader.onload = function () { area.value = reader.result || ''; };
          reader.readAsText(file);
        };
        dialog.querySelector('#imp-cancel').onclick = close;
        dialog.querySelector('#imp-run').onclick = function () {
          var lines = area.value.trim().split(/\r?\n/).filter(Boolean);
          var imported = 0;
          var skipped = 0;
          lines.forEach(function (line, idx) {
            if (idx === 0 && line.toLowerCase().indexOf('name') !== -1) return;
            var cols = line.split(',').map(function (c) { return c.trim().replace(/^"|"$/g, ''); });
            if (cols.length < 3) { skipped++; return; }
            var name = cols[0], phone = cols[1], email = cols[2];
            if (!name || !S.isValidBDPhone(phone) || S.findDuplicateLead(phone, email)) {
              skipped++;
              return;
            }
            S.createLead({
              name: name,
              phone: phone,
              email: email,
              city: cols[3] || 'Dhaka',
              monthlyIntent: Number(cols[4] || 5000),
              source: cols[5] || 'Manual Entry',
              consentToContact: true
            });
            imported++;
          });
          UI.toast('Imported ' + imported + ' lead(s). Skipped ' + skipped + ' invalid or duplicate row(s).', imported > 0 ? 'success' : 'warning');
          close();
          window.SIPCRM.App.rerenderCurrent();
        };
      }
    });
  }

  window.SIPCRM.Modules.LeadCapture = {
    openModal: openModal,
    openImportModal: openImportModal
  };
})();
