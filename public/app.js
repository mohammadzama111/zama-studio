/* Zama Studio - master control panel.
 *
 * Every row comes from the registry through /api/panel. Nothing here is a list of
 * works: if the registry has no row, the panel has no card. Health, version stamps
 * and drift come from the same response, so a card never claims more than the last
 * check saw.
 */
(function () {
  'use strict';

  var EN = {
    'brand.sub': 'Control panel',
    'nav.home': 'Home',
    'nav.dash': 'Dashboard',
    'nav.analytics': 'Analytics',
    'nav.settings': 'Settings',
    'page.home': 'Home',
    'page.dash': 'Dashboard',
    'page.analytics': 'Analytics',
    'page.settings': 'Settings',
    'page.work': 'Work',
    'home.sub': 'Saare works ek jagah - registry se',
    'search.ph': 'Naam, version ya URL se dhoondo',
    'tab.all': 'Sab',
    'tab.site': 'Sites',
    'tab.app': 'Apps',
    'tab.api': 'APIs',
    'tab.game': 'Games',
    'tab.code': 'Code',
    'tab.off': 'Band',
    'state.live': 'Chal raha hai',
    'state.building': 'Ban raha hai',
    'state.paused': 'Ruka hua',
    'state.broken': 'Toota hua',
    'state.closed': 'Band',
    'state.unknown': 'Pata nahi',
    'kind.site': 'Site',
    'kind.app': 'App',
    'kind.api': 'API',
    'kind.game': 'Game',
    'kind.code': 'Code',
    'card.check': 'Check',
    'card.updated': 'Registry me likha',
    'home.empty': 'Is filter par koi work nahi',
    'home.emptySub': 'Registry me is naam ka koi row nahi hai.',
    'work.back': 'Home',
    'work.what': 'Kya hai',
    'work.links': 'Links',
    'work.open': 'Site kholo',
    'work.admin': 'Admin kholo',
    'work.adminNone': 'Admin link registry me nahi hai',
    'work.source': 'Source kholo',
    'work.sourceNone': 'Source link registry me nahi hai',
    'work.actions': 'Actions',
    'work.deploy': 'Deploy',
    'work.deployNo': 'Yahan se deploy nahi hota',
    'work.deployGo': 'Vercel dashboard par karo',
    'work.deployGh': 'GitHub par commit karke',
    'work.deployAs': 'Apps Script editor me',
    'work.facts': 'Tafseel',
    'work.version': 'Version',
    'work.state': 'State',
    'work.kind': 'Type',
    'work.owner': 'Owner agent',
    'work.ownerUnknown': 'unknown',
    'work.url': 'URL',
    'work.updated': 'Registry me aakhri likha',
    'work.check': 'Aakhri check',
    'work.status': 'HTTP',
    'work.stamp': 'Site ka build stamp',
    'work.stampNone': 'Site version.txt nahi deta',
    'work.recent': 'Recent',
    'work.recentNone': 'Registry me is work ka sirf ek row hai - purana record nahi hai.',
    'work.copy': 'Version copy',
    'dash.counts': 'Abhi ka haal',
    'dash.today': 'Aaj ke updates',
    'dash.todayNone': 'Aaj registry me kuch nahi likha gaya.',
    'dash.drift': 'Drift alerts',
    'dash.driftNone': 'Koi drift nahi - har site ka build stamp registry se match karta hai.',
    'dash.driftOne': 'Site registry se aage hai',
    'dash.now': 'Kya chal raha hai abhi',
    'dash.nowNone': 'Abhi koi live feed nahi hai',
    'dash.nowNote': 'Ye snapshot hai, live feed nahi - jo aakhri baar panel refresh hua tab ka.',
    'dash.blocked': 'Jo ruka ya toota hai',
    'dash.blockedNone': 'Kuch ruka ya toota hua nahi.',
    'dash.registry': 'Registry',
    'dash.registryOk': 'Registry jawab de rahi hai',
    'dash.registryBad': 'Registry jawab nahi de rahi',
    'dash.rows': 'rows',
    'dash.agents': 'Agents',
    'dash.onWhat': 'Kis kaam par',
    'dash.queue': 'Aage ki queue',
    'ana.title': 'Analytics',
    'ana.none': 'Abhi koi data nahi',
    'ana.noneSub': 'Kisi site par beacon nahi laga, isliye yahan koi number nahi hai. Jab beacon lagega tab visits, unique visitors, top pages, devices aur sources yahan aayenge - us se pehle kuch nahi.',
    'ana.privacy': 'Design jo tay hua: aggregate only, koi naam/email/IP/exact location nahi, daily hash se unique count, 90 din ka data, koi third-party tracker nahi.',
    'set.title': 'Settings',
    'set.look': 'Dikhawa',
    'set.theme': 'Theme',
    'set.themeSub': 'Soft white default, dark on demand - choice yaad rehti hai.',
    'set.light': 'Soft white',
    'set.dark': 'Dark',
    'set.lang': 'Language',
    'set.langSub': 'Panel ki bhasha. Works ke naam aur registry ka text jaisa hai waisa rehta hai.',
    'set.access': 'Admin access',
    'set.accessSub': 'Password Vercel ke env var STUDIO_PW_HASH me hai - panel se badla nahi ja sakta.',
    'set.accessNo': 'Yahan se nahi hota',
    'set.registry': 'Registry',
    'set.registrySub': 'Works ki ek hi list - registry. Panel usi ko padhta hai.',
    'set.about': 'About',
    'set.aboutSub': 'Zama Studio - Mohd Zama. Koi tracking nahi, koi ads nahi.',
    'common.loading': 'Khul raha hai...',
    'common.error': 'Data nahi aaya',
    'common.retry': 'Phir koshish karo',
    'common.never': 'kabhi nahi',
    'common.locked': 'Password galat hai',
    'common.lockedMany': 'Bahut zyada koshish - ek minute ruko',
    'common.cached': 'cache se',
    'common.live': 'abhi'
  };

  var LANGS = [
    { code: 'en', label: 'English' },
    { code: 'hi-Latn', label: 'Roman Hindi' },
    { code: 'hi', label: '\u0939\u093f\u0928\u094d\u0926\u0940' },
    { code: 'ur', label: '\u0627\u0631\u062f\u0648' },
    { code: 'fa', label: '\u0641\u0627\u0631\u0633\u06cc' }
  ];
  var RTL = { ur: 1, fa: 1 };
  var LANG_KEY = 'zamaLang';

  var state = {
    data: null,
    dict: EN,
    lang: 'en',
    view: 'home',
    id: null,
    q: '',
    tab: 'all',
    error: null,
    fetchedAt: null
  };

  function t(k) {
    return (state.dict && state.dict[k] != null) ? state.dict[k] : (EN[k] != null ? EN[k] : k);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- language ---------- */
  function paintLang(code) {
    document.documentElement.lang = code;
    document.documentElement.dir = RTL[code] ? 'rtl' : 'ltr';
  }

  function setLang(code) {
    var known = LANGS.some(function (l) { return l.code === code; });
    if (!known) code = 'en';
    state.lang = code;
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
    paintLang(code);
    if (code === 'en') { state.dict = EN; applyDict(); render(); return Promise.resolve(); }
    return fetch('/locales/' + code + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('locale ' + code + ' ' + r.status); return r.json(); })
      .then(function (d) { state.dict = Object.assign({}, EN, d); applyDict(); render(); })
      .catch(function () { state.dict = EN; applyDict(); render(); });
  }

  function applyDict() {
    $$('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    var brand = $('#brandSub'); if (brand) brand.textContent = t('brand.sub');
  }

  /* ---------- data ---------- */
  function api(method, body) {
    var opt = { method: method, headers: { 'content-type': 'application/json' }, credentials: 'same-origin' };
    if (body) opt.body = JSON.stringify(body);
    return fetch('/api/panel', opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    });
  }

  function load() {
    return api('GET').then(function (r) {
      if (r.status === 401) { showLock(); return; }
      if (!r.body || !r.body.ok) { state.error = (r.body && r.body.error) || 'bad_response'; showShell(); render(); return; }
      state.data = r.body.data;
      state.error = null;
      state.fetchedAt = new Date();
      showShell();
      render();
    }).catch(function (e) {
      state.error = String(e.message || e);
      showShell();
      render();
    });
  }

  function unlock(pw) {
    var err = $('#lockErr');
    err.textContent = '';
    var go = $('#lockGo');
    go.disabled = true; go.textContent = t('common.loading');
    api('POST', { password: pw }).then(function (r) {
      go.disabled = false; go.textContent = t('home.open') || 'Kholo';
      if (r.status === 429) { err.textContent = t('common.lockedMany'); return; }
      if (!r.body || !r.body.ok) { err.textContent = t('common.locked'); return; }
      $('#pw').value = '';
      state.data = r.body.data;
      state.error = null;
      state.fetchedAt = new Date();
      showShell();
      render();
    }).catch(function () {
      go.disabled = false;
      err.textContent = t('common.error');
    });
  }

  /* ---------- shell ---------- */
  function showLock() {
    $('#lock').classList.remove('hide');
    $('#shell').classList.add('hide');
    setTimeout(function () { var p = $('#pw'); if (p) p.focus(); }, 40);
  }

  function showShell() {
    $('#lock').classList.add('hide');
    $('#shell').classList.remove('hide');
    var rail = $('#railStamp');
    if (rail && state.data) {
      rail.textContent = t('dash.rows') + ': ' + (state.data.tools || []).length + ' \u00b7 ' + stampText(state.data.fetched_at);
    }
  }

  /* ---------- helpers ---------- */
  function stampText(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return String(iso);
    var now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    if (sameDay) return hh + ':' + mm;
    var dd = String(d.getDate()).padStart(2, '0');
    var mo = d.toLocaleString('en', { month: 'short' });
    return dd + ' ' + mo + ', ' + hh + ':' + mm;
  }

  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  }

  var KIND_OVERRIDE = {
    'street-empire': 'game', 'street-empire-game': 'game', 'badmaash-games': 'game', 'zama-city': 'game',
    'card-maker': 'app', 'zama-tools-app': 'app', 'zamaos': 'app', 'rishta-biodata': 'app',
    'hisaab': 'app', 'zama-share': 'app', 'jarvis': 'app', 'zama-studio': 'app', 'zama-assistant': 'app',
    'yaad-memory-api': 'api', 'zama-registry': 'api', 'yaad-workbook': 'api', 'idea-engine': 'api'
  };

  function kindOf(tool) {
    if (KIND_OVERRIDE[tool.tool_id]) return KIND_OVERRIDE[tool.tool_id];
    var u = tool.url || '';
    if (/script\.google\.com/.test(u)) return 'api';
    if (/^https:\/\/github\.com\//i.test(u)) return 'code';
    return 'site';
  }

  function glyph(kind) {
    return { site: '\u25c9', app: '\u25a3', api: '\u21bb', game: '\u25b2', code: '\u2318' }[kind] || '\u25c9';
  }

  // Admin link, derived from the URL shape only when the shape really exists.
  function adminUrl(tool) {
    var u = tool.url || '';
    var m = u.match(/^https:\/\/([a-z0-9-]+)\.vercel\.app/i);
    if (m) return 'https://vercel.com/mohammadzama000-7959s-projects/' + m[1];
    m = u.match(/^https:\/\/([a-z0-9-]+)\.github\.io\/?([^?#]*)/i);
    if (m) {
      var seg = (m[2] || '').split('/').filter(Boolean)[0];
      return 'https://github.com/' + m[1] + '/' + (seg || (m[1] + '.github.io'));
    }
    m = u.match(/^https:\/\/github\.com\/([^/]+)\/([^/?#]+)/i);
    if (m) return 'https://github.com/' + m[1] + '/' + m[2];
    return null;
  }

  function sourceUrl(tool) {
    var u = tool.url || '';
    var m = u.match(/^https:\/\/([a-z0-9-]+)\.github\.io\/?([^?#]*)/i);
    if (m) {
      var seg = (m[2] || '').split('/').filter(Boolean)[0];
      return 'https://github.com/' + m[1] + '/' + (seg || (m[1] + '.github.io'));
    }
    if (/^https:\/\/github\.com\//i.test(u)) return u;
    return null;
  }

  function deployWhere(tool) {
    var u = tool.url || '';
    if (/\.vercel\.app/i.test(u)) return { can: false, label: t('work.deployGo'), href: adminUrl(tool) };
    if (/\.github\.io/i.test(u)) return { can: false, label: t('work.deployGh'), href: sourceUrl(tool) };
    if (/script\.google\.com/i.test(u)) return { can: false, label: t('work.deployAs'), href: 'https://script.google.com/home' };
    return { can: false, label: t('work.deployNo'), href: null };
  }

  function statePill(s) {
    var k = ['live', 'building', 'paused', 'broken', 'closed'].indexOf(s) >= 0 ? s : 'unknown';
    return '<span class="pill s-' + k + '">' + esc(t('state.' + k)) + '</span>';
  }

  function healthDot(h) {
    if (!h) return '<span class="pill s-unknown">' + esc(t('state.unknown')) + '</span>';
    if (h.ok) return '<span class="pill s-live">' + esc(String(h.status)) + '</span>';
    return '<span class="pill s-broken">' + esc(h.status == null ? 'no answer' : String(h.status)) + '</span>';
  }

  /* ---------- views ---------- */
  function render() {
    if (!state.data) { renderError(); return; }
    var v = state.view;
    if (v === 'work') return renderWork();
    if (v === 'dash') return renderDash();
    if (v === 'analytics') return renderAnalytics();
    if (v === 'settings') return renderSettings();
    return renderHome();
  }

  function renderError() {
    var view = $('#view');
    var msg = state.error ? esc(state.error) : '';
    view.innerHTML = '<div class="panel"><div class="empty"><b>' + esc(t('common.error')) + '</b>' +
      (msg ? '<div class="mono">' + msg + '</div>' : '') +
      '<div style="margin-top:14px"><button class="btn" id="retry">' + esc(t('common.retry')) + '</button></div></div></div>';
    var b = $('#retry'); if (b) b.onclick = function () { load(); };
  }

  function setTitle(title, sub) {
    $('#pageTitle').textContent = title;
    $('#pageSub').textContent = sub || '';
  }

  function markNav(view) {
    $$('[data-go]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-go') === view);
    });
  }

  function renderHome() {
    markNav('home');
    setTitle(t('page.home'), t('home.sub'));
    var tools = works().slice().sort(function (a, b) {
      var rank = { live: 0, building: 1, paused: 2, broken: 3, closed: 4 };
      var ra = rank[a.state] == null ? 5 : rank[a.state];
      var rb = rank[b.state] == null ? 5 : rank[b.state];
      if (ra !== rb) return ra - rb;
      return String(b.updated_at).localeCompare(String(a.updated_at));
    });

    var counts = { all: tools.length, site: 0, app: 0, api: 0, game: 0, code: 0, off: 0 };
    tools.forEach(function (x) {
      counts[kindOf(x)] = (counts[kindOf(x)] || 0) + 1;
      if (x.state === 'closed' || x.state === 'paused') counts.off += 1;
    });

    var tabs = ['all', 'site', 'app', 'api', 'game', 'code', 'off'].map(function (k) {
      return '<button class="tab' + (state.tab === k ? ' on' : '') + '" data-tab="' + k + '">' + esc(t('tab.' + k)) +
        '<b>' + counts[k] + '</b></button>';
    }).join('');

    var q = state.q.trim().toLowerCase();
    var list = tools.filter(function (x) {
      if (state.tab === 'off') { if (!(x.state === 'closed' || x.state === 'paused')) return false; }
      else if (state.tab !== 'all' && kindOf(x) !== state.tab) return false;
      if (!q) return true;
      return (x.name + ' ' + x.tool_id + ' ' + x.version + ' ' + x.url + ' ' + x.one_line).toLowerCase().indexOf(q) >= 0;
    });

    var cards = list.map(function (x, i) {
      var k = kindOf(x);
      return '<button class="tile" style="--n:' + i + '" data-work="' + esc(x.tool_id) + '">' +
        '<div class="head"><span class="glyph">' + glyph(k) + '</span>' +
        '<div><h3>' + esc(x.name) + '</h3><div class="meta"><span class="kind">' + esc(t('kind.' + k)) +
        '</span><span class="ver mono num">' + esc(shortVersion(x.version)) + '</span></div></div></div>' +
        '<p>' + esc(x.one_line || '') + '</p>' +
        '<div class="foot">' + statePill(x.state) +
        '<span class="when num">' + esc(stampText(x.updated_at)) + '</span></div>' +
        '</button>';
    }).join('');

    $('#view').innerHTML =
      '<div class="searchbar"><span>\u2315</span><input id="q" type="search" placeholder="' + esc(t('search.ph')) + '" value="' + esc(state.q) + '"></div>' +
      '<div class="tabs">' + tabs + '</div>' +
      (list.length ? '<div class="grid">' + cards + '</div>'
        : '<div class="panel"><div class="empty"><b>' + esc(t('home.empty')) + '</b>' + esc(t('home.emptySub')) + '</div></div>');

    var qi = $('#q');
    qi.oninput = function (e) { state.q = e.target.value; renderHome(); var n = $('#q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } };
    $$('[data-tab]').forEach(function (b) { b.onclick = function () { state.tab = b.getAttribute('data-tab'); renderHome(); }; });
    $$('[data-work]').forEach(function (b) { b.onclick = function () { go('work', b.getAttribute('data-work')); }; });
  }

  // A row the registry itself marks as a duplicate is not a work. It is kept out of the
  // grid and the counts, and named in Settings, because the registry has no delete action.
  function isDuplicate(x) {
    return /duplicate row/i.test(String(x.name || '')) || /duplicate row/i.test(String(x.one_line || ''));
  }

  function works() {
    return (state.data.tools || []).filter(function (x) { return !isDuplicate(x); });
  }

  function duplicates() {
    return (state.data.tools || []).filter(isDuplicate);
  }

  function hasVersion(v) {
    var s = String(v || '').trim();
    return !!s && !/^unversioned/i.test(s);
  }

  function shortVersion(v) {
    var s = String(v || '').trim();
    if (!hasVersion(s)) return '\u2014';
    return s.length > 26 ? s.slice(0, 25) + '\u2026' : s;
  }

  function renderWork() {
    markNav('home');
    var tool = (state.data.tools || []).filter(function (x) { return x.tool_id === state.id; })[0];
    if (!tool) { setTitle(t('page.work'), ''); $('#view').innerHTML = '<div class="panel"><div class="empty"><b>' + esc(t('home.empty')) + '</b>Registry me is id ka koi row nahi hai: <span class="mono">' + esc(state.id) + '</span></div></div>'; return; }
    var k = kindOf(tool);
    var h = tool.health || null;
    var adm = adminUrl(tool);
    var src = sourceUrl(tool);
    var dep = deployWhere(tool);

    setTitle(tool.name, t('kind.' + k) + ' \u00b7 ' + hostOf(tool.url));

    var facts =
      row('work.version', hasVersion(tool.version)
        ? '<span class="mono">' + esc(tool.version) + '</span>'
        : '<span class="muted">\u2014</span> <span class="muted" style="font-size:12px">registry me version nahi likha</span>') +
      row('work.state', statePill(tool.state)) +
      row('work.kind', esc(t('kind.' + k))) +
      row('work.owner', '<span class="muted">' + esc(t('work.ownerUnknown')) + '</span>') +
      row('work.url', '<a href="' + esc(tool.url) + '" target="_blank" rel="noopener" class="mono">' + esc(tool.url) + '</a>') +
      row('work.updated', '<span class="num">' + esc(stampText(tool.updated_at)) + '</span>') +
      row('work.check', h ? '<span class="num">' + esc(stampText(h.checked_at)) + '</span>' : esc(t('common.never'))) +
      row('work.status', h ? healthDot(h) : healthDot(null)) +
      row('work.stamp', h && h.stamp ? '<span class="mono num">' + esc(h.stamp) + '</span>' : '<span class="muted">' + esc(t('work.stampNone')) + '</span>');

    var actions =
      '<a class="btn primary" href="' + esc(tool.url) + '" target="_blank" rel="noopener">\u2197 ' + esc(t('work.open')) + '</a>' +
      (adm ? '<a class="btn" href="' + esc(adm) + '" target="_blank" rel="noopener">\u2699 ' + esc(t('work.admin')) + '</a>'
           : '<span class="btn off" title="' + esc(t('work.adminNone')) + '">\u2699 ' + esc(t('work.adminNone')) + '</span>') +
      (src ? '<a class="btn" href="' + esc(src) + '" target="_blank" rel="noopener">\u2318 ' + esc(t('work.source')) + '</a>'
           : '<span class="btn off">\u2318 ' + esc(t('work.sourceNone')) + '</span>') +
      (dep.href ? '<a class="btn" href="' + esc(dep.href) + '" target="_blank" rel="noopener">\u21e7 ' + esc(dep.label) + '</a>'
                : '<span class="btn off">\u21e7 ' + esc(dep.label) + '</span>') +
      '<button class="btn" id="copyVer">\u29c9 ' + esc(t('work.copy')) + '</button>';

    $('#view').innerHTML =
      '<div class="crumb"><button data-go="home">\u2190 ' + esc(t('work.back')) + '</button><span>/</span><span class="mono">' + esc(tool.tool_id) + '</span></div>' +
      '<div class="hero"><div class="glyph">' + glyph(k) + '</div><div><h2>' + esc(tool.name) + '</h2><p>' + esc(tool.one_line || '') + '</p></div></div>' +
      '<div class="section"><h2>' + esc(t('work.actions')) + '</h2><div class="actions">' + actions + '</div>' +
      (dep.href ? '' : '<div class="note">' + esc(t('work.deployNo')) + '</div>') + '</div>' +
      '<div class="section"><h2>' + esc(t('work.facts')) + '</h2><div class="panel"><div class="kv">' + facts + '</div></div></div>' +
      '<div class="section"><h2>' + esc(t('work.recent')) + '</h2><div class="panel"><div class="empty" style="text-align:start">' + esc(t('work.recentNone')) + '</div></div></div>';

    $$('[data-go]').forEach(function (b) {
      if (b.getAttribute('data-go') === 'home') b.onclick = function () { go('home'); };
    });
    var cv = $('#copyVer');
    if (cv) cv.onclick = function () {
      var text = tool.version || '';
      var done = function () { cv.textContent = '\u2713 ' + shortVersion(tool.version); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else { done(); }
    };
  }

  function row(labelKey, valueHtml) {
    return '<div class="k">' + esc(t(labelKey)) + '</div><div class="v">' + valueHtml + '</div>';
  }

  function renderDash() {
    markNav('dash');
    setTitle(t('page.dash'), stampText(state.data.fetched_at));
    // Counted from the same visible set the lists below use, so a hidden duplicate can
    // never make the numbers and the list disagree.
    var c = { live: 0, building: 0, paused: 0, broken: 0, closed: 0, unknown: 0 };
    works().forEach(function (x) { c[c[x.state] === undefined ? 'unknown' : x.state] += 1; });
    var reg = state.data.registry || {};
    var live = state.data.live;

    var stats =
      stat(c.live || 0, t('state.live'), 'ok') +
      stat(c.building || 0, t('state.building'), '') +
      stat(c.paused || 0, t('state.paused'), 'warn') +
      stat(c.broken || 0, t('state.broken'), (c.broken ? 'bad' : '')) +
      stat(c.closed || 0, t('state.closed'), '') +
      stat(works().length, t('dash.rows'), '');

    var today = (state.data.today || []).slice(0, 8).map(function (x) {
      return '<button class="row" data-work="' + esc(x.tool_id) + '"><b>' + esc(x.name) + '</b>' +
        '<span class="mono" style="color:var(--faint);font-size:12px">' + esc(shortVersion(x.version)) + '</span>' +
        '<span class="when num">' + esc(stampText(x.updated_at)) + '</span></button>';
    }).join('');

    var drift = (state.data.drift || []).map(function (d) {
      return '<div class="row"><b>' + esc(d.name) + '</b><span class="mono" style="font-size:12px;color:var(--faint)">' + esc(d.tool_id) + '</span>' +
        '<span class="when">' + esc(t('dash.driftOne')) + ': ' + esc(d.live_built) + '</span></div>';
    }).join('');

    var blocked = works().filter(function (x) { return x.state === 'broken' || x.state === 'paused' || x.state === 'closed'; })
      .map(function (x) {
        return '<button class="row" data-work="' + esc(x.tool_id) + '">' + statePill(x.state) + '<b>' + esc(x.name) + '</b>' +
          '<span class="when num">' + esc(stampText(x.updated_at)) + '</span></button>';
      }).join('');

    var nowHtml;
    if (!live) {
      nowHtml = '<div class="panel"><div class="empty"><b>' + esc(t('dash.nowNone')) + '</b>' + esc(t('dash.nowNote')) + '</div></div>';
    } else {
      var agents = (live.agents || []).map(function (a) {
        return '<div class="row"><b>' + esc(a.name) + '</b><span style="color:var(--dim)">' + esc(a.on_what || '') + '</span>' +
          '<span class="when num">' + esc(stampText(a.since || live.generated_at)) + '</span></div>';
      }).join('');
      var queue = (live.queue || []).map(function (q) {
        return '<div class="row"><span style="color:var(--faint)">\u00b7</span><span>' + esc(q.what) + '</span><span class="when num">' + esc(q.at || '') + '</span></div>';
      }).join('');
      nowHtml = '<div class="panel">' +
        '<div class="row"><b>' + esc(t('dash.agents')) + ': ' + (live.agents || []).length + '</b>' +
        '<span class="when num">' + esc(stampText(live.generated_at)) + '</span></div>' +
        (agents || '<div class="empty">' + esc(t('dash.nowNone')) + '</div>') +
        (queue ? '<div class="row" style="background:var(--surface2)"><b>' + esc(t('dash.queue')) + '</b></div>' + queue : '') +
        '<div class="empty" style="font-size:12px">' + esc(t('dash.nowNote')) + '</div></div>';
    }

    $('#view').innerHTML =
      '<div class="section"><h2>' + esc(t('dash.counts')) + '</h2><div class="stats">' + stats + '</div></div>' +
      '<div class="section"><h2>' + esc(t('dash.now')) + '</h2>' + nowHtml + '</div>' +
      '<div class="section"><h2>' + esc(t('dash.today')) + '</h2><div class="panel">' +
        (today || '<div class="empty">' + esc(t('dash.todayNone')) + '</div>') + '</div></div>' +
      '<div class="section"><h2>' + esc(t('dash.drift')) + '</h2><div class="panel">' +
        (drift || '<div class="empty">' + esc(t('dash.driftNone')) + '</div>') + '</div></div>' +
      '<div class="section"><h2>' + esc(t('dash.blocked')) + '</h2><div class="panel">' +
        (blocked || '<div class="empty">' + esc(t('dash.blockedNone')) + '</div>') + '</div></div>' +
      '<div class="section"><h2>' + esc(t('dash.registry')) + '</h2><div class="panel"><div class="row">' +
        '<b>' + esc(reg.ok ? t('dash.registryOk') : t('dash.registryBad')) + '</b>' +
        '<span class="mono" style="font-size:12px;color:var(--faint)">HTTP ' + esc(String(reg.status)) + ' \u00b7 ' + esc(String(reg.rows)) + ' ' + esc(t('dash.rows')) + ' \u00b7 ' + esc(String(reg.ms)) + 'ms</span>' +
        '<span class="when num">' + esc(stampText(state.data.fetched_at)) + '</span></div></div></div>';

    $$('[data-work]').forEach(function (b) { b.onclick = function () { go('work', b.getAttribute('data-work')); }; });
  }

  function stat(n, label, cls) {
    return '<div class="stat ' + (cls || '') + '"><b class="num">' + esc(String(n)) + '</b><span>' + esc(label) + '</span></div>';
  }

  function renderAnalytics() {
    markNav('analytics');
    setTitle(t('page.analytics'), '');
    var a = state.data.analytics || null;
    var body = a
      ? '<div class="stats">' + stat(a.visits || 0, 'Visits', '') + stat(a.visitors || 0, 'Visitors', '') + '</div>'
      : '<div class="empty"><b>' + esc(t('ana.none')) + '</b>' + esc(t('ana.noneSub')) + '</div>';
    $('#view').innerHTML =
      '<div class="section"><div class="panel">' + body + '</div></div>' +
      '<div class="section"><h2>Privacy</h2><div class="panel"><div class="empty" style="text-align:start">' + esc(t('ana.privacy')) + '</div></div></div>';
  }

  function renderSettings() {
    markNav('settings');
    setTitle(t('page.settings'), '');
    var theme = document.documentElement.getAttribute('data-theme') || 'light';
    var langOpts = LANGS.map(function (l) {
      return '<option value="' + l.code + '"' + (state.lang === l.code ? ' selected' : '') + '>' + esc(l.label) + '</option>';
    }).join('');
    var reg = state.data.registry || {};

    $('#view').innerHTML =
      '<div class="section"><h2>' + esc(t('set.look')) + '</h2><div class="panel">' +
        '<div class="setrow"><div class="lbl"><b>' + esc(t('set.theme')) + '</b><span>' + esc(t('set.themeSub')) + '</span></div>' +
        '<div class="seg"><button data-theme-set="light"' + (theme === 'light' ? ' class="on"' : '') + '>' + esc(t('set.light')) + '</button>' +
        '<button data-theme-set="dark"' + (theme === 'dark' ? ' class="on"' : '') + '>' + esc(t('set.dark')) + '</button></div></div>' +
        '<div class="setrow"><div class="lbl"><b>' + esc(t('set.lang')) + '</b><span>' + esc(t('set.langSub')) + '</span></div>' +
        '<select class="sel" id="langSel">' + langOpts + '</select></div>' +
      '</div></div>' +
      '<div class="section"><h2>' + esc(t('set.access')) + '</h2><div class="panel">' +
        '<div class="setrow"><div class="lbl"><b>Password</b><span>' + esc(t('set.accessSub')) + '</span></div>' +
        '<span class="btn off">' + esc(t('set.accessNo')) + '</span></div>' +
      '</div></div>' +
      '<div class="section"><h2>' + esc(t('set.registry')) + '</h2><div class="panel">' +
        '<div class="setrow"><div class="lbl"><b>read.tools</b><span class="mono" style="font-size:11.5px">HTTP ' + esc(String(reg.status)) + ' \u00b7 ' + esc(String(reg.rows)) + ' ' + esc(t('dash.rows')) + '</span></div>' +
        '<span class="num" style="color:var(--faint);font-size:12.5px">' + esc(stampText(state.data.fetched_at)) + '</span></div>' +
        '<div class="setrow"><div class="lbl"><b>' + esc(t('set.about')) + '</b><span>' + esc(t('set.aboutSub')) + '</span></div>' +
        '<span class="mono" style="color:var(--faint);font-size:12px">v1 panel</span></div>' +
        (duplicates().length
          ? '<div class="setrow"><div class="lbl"><b>Duplicate rows hidden: ' + duplicates().length + '</b><span>' +
            duplicates().map(function (d) { return esc(d.tool_id); }).join(', ') +
            ' - registry me delete action nahi hai, isliye panel inhe chhupa raha hai.</span></div></div>'
          : '') +
      '</div></div>';

    $$('[data-theme-set]').forEach(function (b) {
      b.onclick = function () {
        if (window.ZamaTheme) window.ZamaTheme.set(b.getAttribute('data-theme-set'));
        renderSettings();
      };
    });
    var sel = $('#langSel');
    if (sel) sel.onchange = function (e) { setLang(e.target.value); };
  }

  /* ---------- router ---------- */
  function go(view, id) {
    state.view = view;
    state.id = id || null;
    var h = '#/' + view + (id ? '/' + encodeURIComponent(id) : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    render();
    window.scrollTo(0, 0);
  }

  function fromHash() {
    var m = (location.hash || '').replace(/^#\/?/, '').split('/');
    var v = m[0] || 'home';
    if (['home', 'dash', 'analytics', 'settings', 'work'].indexOf(v) < 0) v = 'home';
    state.view = v;
    state.id = m[1] ? decodeURIComponent(m[1]) : null;
  }

  /* ---------- boot ---------- */
  function boot() {
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    state.lang = LANGS.some(function (l) { return l.code === saved; }) ? saved : 'en';
    paintLang(state.lang);
    applyDict();

    $$('[data-go]').forEach(function (b) {
      b.onclick = function () { go(b.getAttribute('data-go')); };
    });
    var lf = $('#lockForm');
    if (lf) lf.addEventListener('submit', function (e) { e.preventDefault(); unlock($('#pw').value); });
    var rf = $('#refresh');
    if (rf) rf.onclick = function () { rf.disabled = true; load().then(function () { rf.disabled = false; }); };
    var lo = $('#logout');
    if (lo) lo.onclick = function () {
      document.cookie = 'studio_panel=; Path=/; Max-Age=0';
      state.data = null;
      showLock();
    };
    window.addEventListener('hashchange', function () { fromHash(); render(); });

    fromHash();
    if (state.lang !== 'en') {
      fetch('/locales/' + state.lang + '.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { if (d) { state.dict = Object.assign({}, EN, d); applyDict(); } }).catch(function () {});
    }
    load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
