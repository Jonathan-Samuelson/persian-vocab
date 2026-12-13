// Script of booklet.html. It sits in its own file (not inline) so that the page's
// Content-Security-Policy can forbid inline scripts.
(function () {
  'use strict';
  const D = window.VOCAB, S = D.sources;
  const GROUPS = [
    ['L', 'רשימות מילים', k => k[0] === 'L'],
    ['P', 'מצגות וחומרי שיעור', k => k[0] === 'P' || k === 'S' || k === 'F'],
    ['H', 'מטלות, בחנים ומבחנים לדוגמה', k => k[0] === 'H' || k[0] === 'Q'],
  ];
  const ITEMS = D.words.map(x => Object.assign({ kind: 'word' }, x)).concat(D.verbs.map(x => Object.assign({ kind: 'verb' }, x)));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Isolate Persian inside Hebrew text so parentheses and '=' keep their order.
  const FA_RUN = /[؀-ۿ‌]+(?:[\s‌/]+[؀-ۿ‌]+)*/g;
  const heHtml = s => esc(s).replace(FA_RUN, m => `<bdi lang="fa">${m}</bdi>`);
  const KEY = 'fa-booklet';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const opt = Object.assign({ groups: ['L', 'P', 'H'], tr: 'both' }, load());

  const gBox = document.getElementById('o-groups');
  gBox.insertAdjacentHTML('beforeend', GROUPS.map(([id, name]) =>
    `<label><input type="checkbox" value="${id}" ${opt.groups.includes(id) ? 'checked' : ''}> ${esc(name)}</label>`).join(''));
  document.querySelectorAll('#o-tr input').forEach(i => { i.checked = i.value === opt.tr; });

  function row(x) {
    const own = x.own ? '<span class="own" title="המורה לא תרגמה; התרגום שלנו">†</span>' : '';
    const st = x.kind === 'verb' ? `<span class="st">עבר <b lang="fa">${esc(x.stem)}</b> · הווה <b lang="fa">${esc(x.pres)}</b></span>` : '';
    return `<div class="r"><span class="fa" lang="fa">${esc(x.fa)}</span>` +
      `<span class="tx"><span class="hb">${esc(x.heb)}</span><span class="tr" dir="ltr" lang="fa-Latn">${esc(x.tr)}</span></span>` +
      `<span class="he">${heHtml(x.he)}${own}${st}</span></div>`;
  }

  function draw() {
    const sheet = document.getElementById('sheet');
    sheet.className = 'sheet' + (opt.tr === 'latin' ? ' hide-hb' : '') + (opt.tr === 'heb' ? ' hide-tr' : '');
    const toc = [], body = [];
    let nItems = new Set(), nRows = 0, nSrc = 0;
    for (const [id, name, test] of GROUPS) {
      if (!opt.groups.includes(id)) continue;
      const keys = Object.keys(S).filter(test);
      toc.push(`<div class="tg">${esc(name)}</div>`);
      body.push(`<h3 class="grp">${esc(name)}</h3>`);
      for (const k of keys) {
        const rows = ITEMS.filter(x => x.kind === 'word' && x.src.includes(k)).concat(ITEMS.filter(x => x.kind === 'verb' && x.src.includes(k)));
        if (!rows.length) continue;
        rows.forEach(x => nItems.add(x.id)); nRows += rows.length; nSrc++;
        toc.push(`<a class="te" href="#s-${esc(k)}"><span>${esc(S[k])}</span><span class="dots"></span><span class="n">${rows.length}</span></a>`);
        // Keep the heading together with its first rows, so it is never left alone at the bottom of a column.
        const head = `<h4 id="s-${esc(k)}">${esc(S[k])}<small>${rows.length}</small></h4>`;
        body.push(`<section><div class="keep">${head}${rows.slice(0, 3).map(row).join('')}</div>${rows.slice(3).map(row).join('')}</section>`);
      }
    }
    const trWord = { both: 'תעתיק עברי מנוקד (ומתחתיו לטיני)', heb: 'תעתיק עברי מנוקד', latin: 'תעתיק לטיני' }[opt.tr];
    sheet.innerHTML = nRows ? `
      <div class="cover">
        <h2>אוצר מילים פרסית 38126 – לפי מקור</h2>
        <p class="sub">פרסית למתחילים, חלק א׳ · ${nItems.size} פריטים, ${nRows} שורות מ־${nSrc} מקורות. מילה שמופיעה בכמה מקורות מופיעה תחת כל אחד מהם.</p>
        <div class="legend"><span>בכל שורה: <b>פרסית</b> · ${trWord} · תרגום</span><span>בפעלים: גזע עבר · גזע הווה</span>
          <span><span class="own">†</span> = המורה לא תרגמה; התרגום שלנו</span><span>המספר ליד כל כותרת = מספר הפריטים</span></div>
        <nav class="toc" aria-label="תוכן העניינים">${toc.join('')}</nav>
      </div>
      <div class="cols">${body.join('')}</div>` : '<p class="empty">בחרו לפחות קבוצה אחת להכניס לחוברת.</p>';
    document.getElementById('count').textContent = nRows ? `${nItems.size} פריטים, ${nRows} שורות` : '';
    document.getElementById('print').disabled = !nRows;
    try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) { /* private mode */ }
  }

  gBox.addEventListener('change', () => { opt.groups = [...gBox.querySelectorAll('input:checked')].map(i => i.value); draw(); });
  document.getElementById('o-tr').addEventListener('change', e => { opt.tr = e.target.value; draw(); });
  document.getElementById('print').addEventListener('click', () => window.print());
  draw();
})();
