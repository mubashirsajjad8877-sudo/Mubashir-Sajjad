(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // highlight the section being read
  const links = new Map($$('#nav a[href^="#"]').map(a => [a.hash.slice(1), a]));
  if (links.size && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      const a = links.get(en.target.id); if (!a) return;
      en.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('section[id]').forEach(s => io.observe(s));
  }

  // trip route
  const tabs = $$('.route [role=tab]'), panel = document.getElementById('stage');
  const pick = i => {
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    panel.textContent = tabs[i].dataset.t; panel.setAttribute('aria-labelledby', tabs[i].id);
    tabs[0].closest('ol').style.setProperty('--p', i / (tabs.length - 1));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus();
    });
  });

  // table filters
  $$('.filters').forEach(bar => {
    const rows = $$('#' + bar.dataset.target + ' tbody tr');
    $$('[data-f]', bar).forEach(b => b.addEventListener('click', () => {
      $$('[data-f]', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
      rows.forEach(r => r.hidden = !!b.dataset.f && r.dataset.k !== b.dataset.f);
    }));
  });

  $$('[data-csv]').forEach(b => b.addEventListener('click', () => {
    const csv = $$('#' + b.dataset.csv + ' tr').filter(r => !r.hidden)
      .map(r => $$('th,td', r).map(c => '"' + c.textContent.trim().replace(/"/g, '""') + '"').join(','));
    csv.unshift('"SAMPLE DATA - invented for demonstration"');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv.join('\r\n')], { type: 'text/csv' }));
    a.download = 'sample-movement-report.csv'; a.click(); URL.revokeObjectURL(a.href);
  }));

  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select and copy the address'; }
  }));
})();
