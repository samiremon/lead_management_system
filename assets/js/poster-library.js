/* ==========================================================================
   Module 13 — Marketing Poster Library
   Local self-contained SVG posters + upload custom promotional images,
   preview, rename, delete, assign to campaign, insert into email or landing page.
   ========================================================================== */

(function () {
  window.SIPCRM = window.SIPCRM || {};
  window.SIPCRM.Modules = window.SIPCRM.Modules || {};

  function render(container) {
    var state = window.SIPCRM.Store.getState();
    var S = window.SIPCRM.Store;
    var UI = window.SIPCRM.UI;

    var canManage = window.SIPCRM.Permissions.canManageMarketing(state.activeRole);

    container.innerHTML =
      '<div class="page-header">' +
      '  <div class="page-header-copy">' +
      '    <h1 class="page-title">Poster Library</h1>' +
      '    <p class="page-subtitle">' + (canManage ? 'Manage promotional SIP visuals, upload custom posters, and deploy them across campaigns and landing pages' : 'View-only promotional SIP poster catalog (Marketing Manager or Admin can upload and edit)') + '</p>' +
      '  </div>' +
      '  <div class="page-actions">' +
      (canManage ? '    <label class="btn btn-primary" style="cursor:pointer;">' + UI.icon('upload', 15) + ' Upload Poster<input type="file" id="poster-upload-input" accept="image/png,image/jpeg,image/webp,image/svg+xml" style="display:none;"></label>' : '<span class="badge badge-neutral">View-only</span>') +
      '  </div>' +
      '</div>' +

      '<div class="poster-grid">' +
      state.posters.map(function (p) {
        var camp = S.getCampaignById(state, p.campaignId);
        var stCls = p.status === 'Approved' ? 'badge-success' : (p.status === 'In Review' ? 'badge-warning' : 'badge-neutral');
        return '<div class="poster-card">' +
          '<div class="poster-thumb" data-pst-preview="' + p.id + '" title="Click to preview full poster">' +
          '  <img src="' + p.dataUrl + '" alt="' + S.escapeHtml(p.name) + '">' +
          '</div>' +
          '<div class="poster-card-body">' +
          '  <div class="flex items-start justify-between gap-2">' +
          '    <div><div class="text-sm fw-600 text-strong">' + S.escapeHtml(p.name) + '</div><div class="text-xs text-muted">' + S.escapeHtml(p.category) + ' · ' + S.escapeHtml(p.dimensions) + '</div></div>' +
          '    <span class="badge ' + stCls + '">' + S.escapeHtml(p.status) + '</span>' +
          '  </div>' +
          '  <div class="text-xs text-secondary">Campaign: <strong>' + S.escapeHtml(camp ? camp.name : 'Unassigned') + '</strong></div>' +
          '  <div class="flex items-center justify-between text-xs text-muted mono"><span>Uploaded ' + S.formatDate(p.uploadedAt) + '</span><span>Used ' + (p.usageCount || 0) + '×</span></div>' +
          '  <div class="flex items-center gap-1 flex-wrap mt-2 pt-2" style="border-top:1px solid var(--color-border);">' +
          '    <button type="button" class="btn btn-secondary btn-sm" data-pst-preview="' + p.id + '">Preview</button>' +
          (canManage ?
          '    <button type="button" class="btn btn-secondary btn-sm" data-pst-email="' + p.id + '">Use in Email</button>' +
          '    <button type="button" class="btn btn-secondary btn-sm" data-pst-lp="' + p.id + '">Use in Page</button>' +
          '    <button type="button" class="btn btn-ghost btn-sm" data-pst-rename="' + p.id + '">Rename</button>' +
          '    <button type="button" class="btn btn-ghost btn-sm" data-pst-assign="' + p.id + '">Campaign</button>' +
          '    <button type="button" class="btn btn-ghost btn-sm text-danger" data-pst-del="' + p.id + '">Delete</button>' : '') +
          '  </div>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>';

    var upInput = container.querySelector('#poster-upload-input');
    if (upInput) upInput.onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var objectUrl = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var dims = img.naturalWidth + ' × ' + img.naturalHeight + ' px';
        var addPoster = function (src) {
          var st = S.getState();
          st.posters.unshift({
            id: S.generateId('PST'),
            name: file.name.replace(/\.[^.]+$/, ''),
            category: 'Uploaded Campaign Asset',
            campaignId: st.campaigns[0] ? st.campaigns[0].id : null,
            uploadedAt: S.todayISO(),
            dimensions: dims,
            usageCount: 0,
            status: 'In Review',
            dataUrl: src
          });
          S.saveState(st);
          UI.toast('Uploaded "' + file.name + '" to Poster Library.', 'success');
          render(container);
        };

        if (file.size < 350000) {
          var reader = new FileReader();
          reader.onload = function () { addPoster(reader.result); };
          reader.onerror = function () { addPoster(objectUrl); };
          reader.readAsDataURL(file);
        } else {
          addPoster(objectUrl);
          UI.toast('Large image loaded for preview in this session.', 'info');
        }
      };
      img.src = objectUrl;
    };

    container.querySelectorAll('[data-pst-preview]').forEach(function (el) {
      el.onclick = function () {
        var p = state.posters.find(function (x) { return x.id === el.getAttribute('data-pst-preview'); });
        if (!p) return;
        UI.openModal({
          title: p.name,
          subtitle: p.category + ' · ' + p.dimensions + ' · ' + p.status,
          size: 'lg',
          bodyHtml: '<img src="' + p.dataUrl + '" alt="' + S.escapeHtml(p.name) + '" style="width:100%;border-radius:10px;border:1px solid var(--color-border);">',
          footerHtml: '<button type="button" class="btn btn-primary" id="pst-close">Close</button>',
          onMount: function (d, c) { d.querySelector('#pst-close').onclick = c; }
        });
      };
    });

    container.querySelectorAll('[data-pst-email]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pst-email');
        var st = S.getState();
        var p = st.posters.find(function (x) { return x.id === id; });
        if (p) { p.usageCount = (p.usageCount || 0) + 1; S.saveState(st); }
        window.SIPCRM.Modules.Campaigns.openWithPoster(id);
      };
    });

    container.querySelectorAll('[data-pst-lp]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pst-lp');
        var st = S.getState();
        var p = st.posters.find(function (x) { return x.id === id; });
        if (p) { p.usageCount = (p.usageCount || 0) + 1; S.saveState(st); }
        window.SIPCRM.Modules.LandingPage.openWithPoster(id);
        UI.toast('Applied poster to Landing Page Builder.', 'success');
      };
    });

    container.querySelectorAll('[data-pst-rename]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pst-rename');
        var st = S.getState();
        var p = st.posters.find(function (x) { return x.id === id; });
        if (!p) return;
        UI.openModal({
          title: 'Rename Poster',
          size: 'sm',
          bodyHtml: '<div class="form-group"><label class="form-label" for="pr-name">Poster Name</label><input id="pr-name" class="form-input" value="' + S.escapeHtml(p.name) + '"></div>',
          footerHtml: '<button type="button" class="btn btn-secondary" id="pr-c">Cancel</button><button type="button" class="btn btn-primary" id="pr-s">Save</button>',
          onMount: function (d, c) {
            d.querySelector('#pr-c').onclick = c;
            d.querySelector('#pr-s').onclick = function () {
              var nv = d.querySelector('#pr-name').value.trim();
              if (nv) { p.name = nv; S.saveState(st); UI.toast('Poster renamed.', 'success'); }
              c();
              render(container);
            };
          }
        });
      };
    });

    container.querySelectorAll('[data-pst-assign]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pst-assign');
        var st = S.getState();
        var p = st.posters.find(function (x) { return x.id === id; });
        if (!p) return;
        UI.openModal({
          title: 'Assign Poster to Campaign',
          size: 'sm',
          bodyHtml: '<div class="form-group"><label class="form-label" for="pa-camp">Campaign</label><select id="pa-camp" class="form-select">' +
            st.campaigns.map(function (c) { return '<option value="' + c.id + '" ' + (p.campaignId === c.id ? 'selected' : '') + '>' + S.escapeHtml(c.name) + '</option>'; }).join('') +
            '</select></div>',
          footerHtml: '<button type="button" class="btn btn-secondary" id="pa-c">Cancel</button><button type="button" class="btn btn-primary" id="pa-s">Assign</button>',
          onMount: function (d, c) {
            d.querySelector('#pa-c').onclick = c;
            d.querySelector('#pa-s').onclick = function () {
              p.campaignId = d.querySelector('#pa-camp').value;
              S.saveState(st);
              UI.toast('Poster associated with campaign.', 'success');
              c();
              render(container);
            };
          }
        });
      };
    });

    container.querySelectorAll('[data-pst-del]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-pst-del');
        UI.confirmDialog({
          title: 'Delete poster',
          message: 'Remove this poster from the demo Poster Library?',
          confirmLabel: 'Delete',
          danger: true,
          onConfirm: function () {
            var st = S.getState();
            st.posters = st.posters.filter(function (x) { return x.id !== id; });
            S.saveState(st);
            UI.toast('Poster deleted.', 'info');
            render(container);
          }
        });
      };
    });
  }

  window.SIPCRM.Modules.PosterLibrary = {
    render: render
  };
})();
