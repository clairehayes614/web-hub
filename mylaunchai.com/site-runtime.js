(function(){
  'use strict';
  function fallbackSvg(label){
    var txt = String(label || 'Image').replace(/[<>&"]/g, '').slice(0, 28);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient></defs>' +
      '<rect width="480" height="280" fill="url(#g)"/>' +
      '<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#475569" font-family="system-ui,sans-serif" font-size="18">' + txt + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function fixImg(img){
    if (!img || img.getAttribute('data-fallback-applied') === '1') return;
    if (img.naturalWidth === 0) {
      img.setAttribute('data-fallback-applied', '1');
      img.removeAttribute('srcset');
      img.src = fallbackSvg(img.getAttribute('alt') || document.title);
    }
  }

  function revealHiddenContent(){
    var els = document.querySelectorAll('main *, section, article, h1, h2, h3, figure, img');
    var maxScan = Math.min(els.length, 450);
    for (var i = 0; i < maxScan; i++) {
      var el = els[i];
      if (!el || !el.style) continue;
      if (el.getAttribute('aria-hidden') === 'true') continue;
      var cls = (typeof el.className === 'string' ? el.className : '').toLowerCase();
      if (/(modal|menu|drawer|dialog|dropdown|popover|tooltip|cookie|consent|overlay)/.test(cls)) continue;
      if (el.style.opacity === '0') el.style.opacity = '1';
      if (el.style.visibility === 'hidden') el.style.visibility = 'visible';
    }
  }

  var toastEl = null, toastTimer = null;
  function showToast(msg){
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'site-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2800);
  }

  document.addEventListener('error', function(e){
    if (e.target && e.target.tagName === 'IMG') fixImg(e.target);
  }, true);

  document.addEventListener('DOMContentLoaded', function(){
    revealHiddenContent();
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].complete && imgs[i].naturalWidth === 0) fixImg(imgs[i]);
    }

    // Remove inert/disabled lock on search inputs so visitors can filter content
    var inputs = document.querySelectorAll('input[type="search"], input[placeholder*="earch" i], input[placeholder*="filter" i]');
    inputs.forEach(function(inp){
      inp.addEventListener('input', function(){
        var q = (inp.value || '').trim().toLowerCase();
        var targets = document.querySelectorAll('main article, main [class*="card"], main li, table tbody tr');
        if (targets.length < 3 || targets.length > 250) return;
        targets.forEach(function(t){
          if (!q) { t.style.display = ''; return; }
          var txt = (t.textContent || '').toLowerCase();
          t.style.display = txt.indexOf(q) !== -1 ? '' : 'none';
        });
      });
    });

    // Wire accordion / FAQ / dropdown buttons gently
    document.addEventListener('click', function(ev){
      var btn = ev.target.closest('button[aria-expanded]');
      if (btn) {
        var exp = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', exp ? 'false' : 'true');
        var cid = btn.getAttribute('aria-controls');
        if (cid) {
          var panel = document.getElementById(cid);
          if (panel) {
            if (exp) panel.setAttribute('hidden', '');
            else panel.removeAttribute('hidden');
          }
        }
        return;
      }

      var tab = ev.target.closest('[role="tab"]');
      if (tab) {
        var grp = tab.closest('[role="tablist"]') || tab.parentElement;
        if (grp) {
          grp.querySelectorAll('[role="tab"]').forEach(function(t){ t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); });
        }
        var pid = tab.getAttribute('aria-controls');
        if (pid) {
          var targetP = document.getElementById(pid);
          if (targetP && targetP.parentElement) {
            targetP.parentElement.querySelectorAll('[role="tabpanel"]').forEach(function(p){
              p.hidden = (p !== targetP);
            });
          }
        }
        return;
      }

      var a = ev.target.closest('a[data-site-link="1"]');
      if (a) {
        ev.preventDefault();
        var lbl = (a.getAttribute('data-label') || a.textContent || '').trim().toLowerCase();
        var words = lbl.split(/\s+/).filter(function(w){ return w.length >= 3; });
        var headings = document.querySelectorAll('h1, h2, h3, h4, section[id], div[id]');
        var best = null;
        if (words.length) {
          for (var j = 0; j < headings.length; j++) {
            var htxt = (headings[j].textContent || '').toLowerCase();
            if (htxt.indexOf(words[0]) !== -1) { best = headings[j]; break; }
          }
        }
        if (best) {
          best.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          showToast((a.textContent || 'Section').trim().slice(0, 48) + ' — Preview mode on this page.');
        }
      }
    });

    // Neutralize forms safely
    document.addEventListener('submit', function(ev){
      ev.preventDefault();
      showToast('Submitted locally for preview.');
    });
  });
})();
