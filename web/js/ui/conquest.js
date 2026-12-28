/* 国家征服地图 UI 层（引擎 G.conq 由另一模块实现，本文件只做 UI + 防御性调用）
   入口：G.UI.conquestPage()，并往 .deskbar .pills 注入 🌍 按钮，结局页插入征服回顾卡。 */
(function () {
  'use strict';
  if (typeof G === 'undefined' || !G.UI || !G.h) return;
  var h = G.h, UI = G.UI;
  var T = (typeof UI.T === 'function') ? UI.T : function (s) { return String(s == null ? '' : s).split('|')[0]; };
  var tap = (typeof UI.tap === 'function') ? UI.tap : function (fn) { return fn; };
  var SVGNS = 'http://www.w3.org/2000/svg';

  /* ================= 防御性引擎访问 ================= */
  function C() { return (G && G.conq && typeof G.conq === 'object') ? G.conq : null; }
  function call(name, fallback) {
    var c = C(); if (!c || typeof c[name] !== 'function') return fallback;
    try { var r = c[name].apply(c, Array.prototype.slice.call(arguments, 2)); return r == null ? fallback : r; }
    catch (e) { return fallback; }
  }
  function nations() { var c = C(); return (c && Array.isArray(c.NATIONS)) ? c.NATIONS : []; }
  function byId(id) {
    var c = C();
    if (c && c.BYID && c.BYID[id]) return c.BYID[id];
    var ns = nations(); for (var i = 0; i < ns.length; i++) if (ns[i].id === id) return ns[i];
    return null;
  }
  function state() { return (G.S && G.S.conq && typeof G.S.conq === 'object') ? G.S.conq : null; }
  function nst(id) { var s = state(); return (s && s.n && s.n[id]) ? s.n[id] : {}; }
  function homeId() { var s = state(); return call('homeId', (s && s.home) || null); }
  function isRuler() { return !!call('isRuler', false); }
  function sharePct() { var v = Number(call('share', 0)); return isFinite(v) ? Math.max(0, Math.min(100, v)) : 0; }
  function posOf(n) {
    var p = call('pos', null, n);
    if (Array.isArray(p) && isFinite(p[0]) && isFinite(p[1])) return [Number(p[0]), Number(p[1])];
    var lon = isFinite(n.lon) ? Number(n.lon) : 0, lat = isFinite(n.lat) ? Number(n.lat) : 0;
    return [(lon + 180) / 360 * 1000, (90 - lat) / 180 * 500];
  }
  function txt(v, dflt) { return (v == null || v === '') ? (dflt || '—') : T(String(v)); }
  function num(v, dflt) { var x = Number(v); return isFinite(x) ? x : (dflt || 0); }
  function fmtBig(v) {
    if (v == null || !isFinite(Number(v))) return '—';
    var x = Number(v), a = Math.abs(x), s = x < 0 ? '-' : '';
    if (a >= 1e8) return s + (a / 1e8).toFixed(a >= 1e10 ? 0 : 1) + T('亿|00M');
    if (a >= 1e4) return s + (a / 1e4).toFixed(a >= 1e6 ? 0 : 1) + T('万|0k');
    return s + Math.round(a).toLocaleString();
  }
  function fmtB(x) { /* billions of US dollars -> 亿 / 万亿 */
    x = Number(x) || 0; var a = Math.abs(x), sg = x < 0 ? '-' : '';
    return a >= 1000 ? T(sg + (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '') + '万亿美元|' + sg + '$' + (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'T')
      : T(sg + Math.round(a * 10) + '亿美元|' + sg + '$' + Math.round(a) + 'B');
  }
  function fmtVal(v) { /* 军力/科技等小数值：原样取整，大数值走 fmtBig */
    if (v == null || !isFinite(Number(v))) return '—';
    return Math.abs(Number(v)) >= 10000 ? fmtBig(v) : String(Math.round(Number(v) * 10) / 10);
  }
  function flagOf(n) { return (n && (n.flag || n.emoji)) || '🌍'; }
  function nameOf(n) { return n ? txt(n.n, String(n.id)) : '—'; }

  /* ================= 样式（注入一次） ================= */
  var CSS = [
    '.conq-top{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 10px}',
    '.conq-top .conq-home{font-family:var(--serif);font-size:17px;font-weight:700;color:var(--ink);margin-right:2px}',
    '.conq-stat{font-size:12.5px;font-weight:700;color:var(--ink);background:var(--paper);border:1.5px solid var(--brown);border-radius:999px;padding:4px 10px;box-shadow:0 2px 0 rgba(0,0,0,.08)}',
    '.conq-stat b{color:var(--red)}',
    '.conq-mapwrap{position:relative;border:2px solid var(--brown);border-radius:16px;overflow:hidden;background:#b9d6e2;box-shadow:0 6px 18px rgba(60,35,15,.18)}',
    '.conq-map{display:block;width:100%;aspect-ratio:2/1;max-height:54vh;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}',
    '.conq-map:active{cursor:grabbing}',
    '.conq-poly{stroke:rgba(255,250,238,.9);stroke-linejoin:round;cursor:pointer;transition:fill .4s ease}',
    '.conq-poly.conq-sel{stroke:var(--ink);stroke-dasharray:none}',
    '.conq-poly.conq-war{stroke:#7a0d0d;stroke-dasharray:5 3;animation:conqPulse 1.1s ease-in-out infinite}',
    '@keyframes conqPulse{0%,100%{stroke-opacity:.45}50%{stroke-opacity:1}}',
    '.conq-label{font-family:var(--serif);font-weight:700;fill:#3a2a18;paint-order:stroke;stroke:rgba(255,248,232,.85);stroke-width:2.5px;pointer-events:none;text-anchor:middle}',
    '.conq-cap{fill:#8a5a00;paint-order:stroke;stroke:rgba(255,248,232,.9);stroke-width:2px;pointer-events:none;text-anchor:middle}',
    '.conq-occ{fill:none;stroke:var(--red);stroke-linecap:round;pointer-events:none}',
    '.conq-occt{font-weight:800;fill:#7a0d0d;paint-order:stroke;stroke:rgba(255,248,232,.9);stroke-width:2.5px;pointer-events:none;text-anchor:middle}',
    '.conq-zoom{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:6px}',
    '.conq-zoom button{width:42px;height:42px;border-radius:12px;border:1.5px solid var(--brown);background:var(--paper);color:var(--ink);font-size:18px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.18);cursor:pointer}',
    '.conq-legend{display:flex;flex-wrap:wrap;gap:5px 12px;margin:8px 2px 0;font-size:12px;color:var(--ink2)}',
    '.conq-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid rgba(0,0,0,.25);vertical-align:-1px;margin-right:4px}',
    '.conq-note{font-size:11.5px;color:var(--ink2);margin:5px 2px 0}',
    '.conq-pickrow{display:flex;gap:8px;align-items:center;margin:12px 0 0}',
    '.conq-pickrow select{flex:1;min-height:44px;font-size:15px;border:1.5px solid var(--brown);border-radius:12px;background:var(--paper);color:var(--ink);padding:0 10px}',
    '.conq-panel{margin-top:12px}',
    '.conq-panel h4{font-family:var(--serif);font-size:19px;margin:0;color:var(--ink)}',
    '.conq-badges{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0 2px}',
    '.conq-badge{font-size:11.5px;font-weight:700;border-radius:999px;padding:3px 9px;border:1.5px solid var(--brown);color:var(--ink);background:var(--paper)}',
    '.conq-badge.ally{border-color:#3d7a3d;color:#2c5c2c}.conq-badge.vassal{border-color:#c46a12;color:#9a5208}',
    '.conq-badge.war{border-color:#7a0d0d;color:#fff;background:#a31616}.conq-badge.trade{border-color:#2c6e8f;color:#1f546e}',
    '.conq-badge.sanction{border-color:#666;color:#555}.conq-badge.nap{border-color:#7a6a2c;color:#5f521f}',
    '.conq-badge.dead{border-color:#999;color:#888}',
    '.conq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:7px;margin:10px 0 2px}',
    '.conq-cell{background:var(--paper);border:1px solid var(--brown);border-radius:11px;padding:7px 9px}',
    '.conq-cell .k{font-size:11px;color:var(--ink2)}.conq-cell .v{font-size:15px;font-weight:800;color:var(--ink);margin-top:1px}',
    '.conq-bar{height:7px;border-radius:99px;background:rgba(0,0,0,.12);overflow:hidden;margin-top:5px}',
    '.conq-bar i{display:block;height:100%;border-radius:99px;background:var(--red);transition:width .4s ease}',
    '.conq-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.conq-btn{min-height:44px;padding:9px 15px;border-radius:13px;border:1.5px solid var(--brown);background:var(--paper);color:var(--ink);font-size:14.5px;font-weight:700;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.10)}',
    '.conq-btn:active{transform:translateY(1px)}',
    '.conq-btn.solid{background:var(--red);border-color:var(--red);color:#fff7e8}',
    '.conq-btn.danger{background:#7a0d0d;border-color:#7a0d0d;color:#ffe9e9}',
    '.conq-btn.good{border-color:#3d7a3d;color:#2c5c2c}',
    '.conq-btn[disabled]{opacity:.45;cursor:not-allowed;box-shadow:none}',
    '.conq-why{font-size:12px;color:var(--red);margin-top:7px}',
    '.conq-nb{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;align-items:center;font-size:12.5px;color:var(--ink2)}',
    '.conq-nb button{min-height:36px;padding:5px 11px;border-radius:999px;border:1.5px solid var(--brown);background:var(--paper);color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}',
    '.conq-log{margin-top:14px;max-height:220px;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.conq-log div{font-size:13px;color:var(--ink);padding:6px 2px;border-bottom:1px dashed rgba(0,0,0,.12);line-height:1.5}',
    '.conq-log div:last-child{border-bottom:none}',
    '.conq-opt{display:block;width:100%;min-height:48px;text-align:left;margin:0 0 8px;padding:10px 14px;border-radius:13px;border:1.5px solid var(--brown);background:var(--paper);color:var(--ink);font-size:15px;font-weight:700;cursor:pointer}',
    '.conq-opt small{display:block;font-size:12px;font-weight:400;color:var(--ink2);margin-top:2px;line-height:1.45}',
    '.conq-endgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px;text-align:center}',
    '.conq-endgrid .v{font-size:19px;font-weight:800;color:var(--red);font-family:var(--serif)}',
    '.conq-endgrid .k{font-size:11.5px;color:var(--ink2);margin-top:1px}',
    '@media (prefers-reduced-motion:reduce){.conq-poly{transition:none;animation:none}.conq-bar i{transition:none}}'
  ].join('\n');
  function injectCss() {
    if (document.getElementById('conqcss')) return;
    var st = document.createElement('style'); st.id = 'conqcss'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ================= 地图几何 / 配色 ================= */
  function hashStr(s) { var x = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shapePoints(n) {
    var c = posOf(n), r = Math.max(7, num(n.r, 18)), rand = rng(hashStr(n.id));
    var verts = 9 + Math.floor(rand() * 5), pts = [], stretch = 0.72 + rand() * 0.5, rot = rand() * Math.PI * 2;
    for (var i = 0; i < verts; i++) {
      var ang = rot + i / verts * Math.PI * 2 + (rand() - 0.5) * 0.35;
      var rr = r * (0.60 + rand() * 0.48);
      pts.push((c[0] + Math.cos(ang) * rr).toFixed(1) + ',' + (c[1] + Math.sin(ang) * rr * stretch).toFixed(1));
    }
    return pts.join(' ');
  }
  function ownerColor(ownerId) {
    var hue = hashStr(ownerId) % 360;
    return 'hsl(' + hue + ',36%,' + (64 + hashStr(ownerId + 'l') % 12) + '%)';
  }
  function fillOf(n, home) {
    var s = nst(n.id), owner = s.owner || n.id;
    if (s.dead) return '#9a958c';
    if (owner === home) return n.id === home ? '#c0392b' : '#d35450'; /* 本国 / 吞并领土：红色系 */
    if (s.vassal) return '#e8912d';                                    /* 附庸：橙 */
    if (s.war) return '#8f1414';                                       /* 交战：深红 */
    if (s.ally) return '#5da75d';                                      /* 盟友：绿 */
    return ownerColor(owner);                                          /* 其他：按 owner 哈希柔和色 */
  }
  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    return el;
  }

  /* ================= 页面状态（跨 sheet refresh 保留缩放/选中） ================= */
  var view = { k: 1, x: 0, y: 0 };
  var selectedId = null;

  /* ================= 行动执行：toast + 刷新 ================= */
  var repaint = null; /* 当前地图页的 paint()，行动后调用 */
  var lastToast = { m: '', t: 0 };
  function toastOnce(m) { var now = Date.now(); if (m === lastToast.m && now - lastToast.t < 2500) return; lastToast = { m: m, t: now }; UI.toast(m); }
  function afterAction(res) {
    Promise.resolve(res).then(function (r) {
      if (r && r.msg) toastOnce(r.msg);
      else if (r && r.ok) UI.toast('已执行|Done');
      else if (r && r.ok === false) UI.toast('无法执行|Cannot do that');
      if (repaint) repaint();
      injectPill();
    }).catch(function () { UI.toast('出错了，再试一次吧|Something went wrong'); if (repaint) repaint(); });
  }
  function act(name) {
    var c = C();
    if (!c || typeof c[name] !== 'function') { UI.toast('征服系统还没准备好|Conquest system is not ready yet'); return; }
    var args = Array.prototype.slice.call(arguments, 1), r;
    try { r = c[name].apply(c, args); } catch (e) { UI.toast('出错了，再试一次吧|Something went wrong'); return; }
    afterAction(r);
  }
  function pickModal(title, icon, opts, onPick) {
    if (typeof UI.modal !== 'function') return;
    var body = h('div', null, opts.map(function (o) {
      return h('button', { class: 'conq-opt', onclick: tap(function () { md.close(); onPick(o.v); }) },
        T(o.t), o.sub ? h('small', null, T(o.sub)) : null);
    }));
    var md = UI.modal({ title: title, icon: icon, body: body, close: true });
  }
  function declareWarFlow(n) {
    pickModal('⚔️ 宣战理由|⚔️ Casus Belli', '⚔️', [
      { v: 'border', t: '🗺️ 边境争端|🗺️ Border dispute', sub: '宣称边境领土，国际观感较好|Claim border lands; looks better internationally' },
      { v: 'protect', t: '🛡️ 保护侨民|🛡️ Protect our people', sub: '以保护本国侨民与利益为名|In the name of protecting our citizens and interests' },
      { v: 'claim', t: '👑 历史宣称|👑 Historical claim', sub: '自古以来……宣称整片领土|An ancient claim to the whole territory' },
      { v: 'none', t: '🔥 无理由入侵|🔥 No justification', sub: '简单粗暴，但会招致谴责与制裁|Brutal and simple — expect condemnation and sanctions' }
    ], function (casus) { act('declareWar', n.id, casus); });
  }
  function peaceFlow(n) {
    var occ = Math.round(num(nst(n.id).occ));
    pickModal('🕊️ 议和条款|🕊️ Peace Terms', '🕊️', [
      { v: 'annex', t: '🏴 完全吞并|🏴 Annexation', sub: '条件：占领进度很高或敌方已崩溃（当前占领 ' + occ + '%）|Requires very high occupation or enemy collapse (now ' + occ + '%)' },
      { v: 'vassal', t: '🧎 降为附庸|🧎 Vassalize', sub: '条件：战场占明显优势，对方保留名义政权|Requires a clear battlefield advantage; they keep a nominal regime' },
      { v: 'reparations', t: '💰 战争赔款|💰 Reparations', sub: '条件：占上风即可，拿钱走人|Requires the upper hand; take the money and leave' },
      { v: 'white', t: '🏳️ 白和停战|🏳️ White peace', sub: '随时可谈，恢复战前状态|Always available; restores the status quo' }
    ], function (terms) { act('peace', n.id, terms); });
  }
  function nukeFlow(n) {
    var doIt = function () { act('nuke', n.id); };
    if (typeof UI.confirm === 'function') {
      UI.confirm('☢️ 核打击确认|☢️ Confirm Nuclear Strike',
        '真的要对「' + nameOf(n) + '」使用核武器吗？这将造成毁灭性伤亡，引发全球谴责、制裁与支持率暴跌，且不可挽回。|Really use a nuclear weapon on ' + nameOf(n) + '? It will cause catastrophic casualties, global condemnation, sanctions and a collapse in support. This cannot be undone.')
        .then(function (ok) { if (ok) doIt(); });
    } else doIt();
  }


  /* ================= 有钱能使鬼推磨 / 一键统一 / 核武 ================= */
  function usdZ(x) { return x && x.zh != null ? T(x.zh + '|' + x.en) : String(x == null ? '' : x); }
  function nukeStock() { var i = call('nukeInfo', null); return i ? num(i.stock) : 0; }
  var UNI_GROUPS = null;
  function uniGroups() {
    var t = G.CQ_TITLES || {}, out = [], asia = [];
    ['eastasia', 'seasia', 'southasia', 'mideast'].forEach(function (k) { if (t[k] && t[k].ids) asia = asia.concat(t[k].ids); });
    var order = ['eastasia', 'seasia', 'southasia', 'mideast', 'europe', 'africa', 'namerica', 'samerica', 'oceania'];
    if (asia.length) out.push({ id: 'asia', i: '🌏', n: '统一亚洲|Unify Asia', ids: asia });
    order.forEach(function (k) { if (t[k] && t[k].ids) out.push({ id: k, i: t[k].i, n: t[k].n.replace('统一', '统一').replace('Unifier of', 'Unify'), ids: t[k].ids }); });
    var all = nations().map(function (n) { return n.id; });
    out.push({ id: 'world', i: '🌍', n: '统一世界|Unify the World', ids: all });
    return out;
  }
  function buyFlow(g) {
    var qa = call('quote', null, g.ids, 'annex'), qv = call('quote', null, g.ids, 'vassal');
    if (!qa || !qa.n) { UI.toast('这一片都已经是你的了|You already hold all of it'); return; }
    var opts = [
      { v: 'annex', t: '🏴 全部吞并 · ' + usdZ(qa.txt) + '|🏴 Annex all · ' + usdZ(qa.txt), sub: qa.n + ' 个国家，价格逐个累加；吞并后版图完全归你。|' + qa.n + ' nations, prices summed; they become part of your realm.' },
      { v: 'vassal', t: '🧎 全部收为附庸 · ' + usdZ(qv.txt) + '|🧎 Vassalize all · ' + usdZ(qv.txt), sub: '便宜得多，对方保留名义政权，算半个版图。（统一世界需要吞并）|Much cheaper; they keep a nominal regime and count half. (World unification needs annexation.)' },
      { v: 'affA', t: '💸 手里有多少买多少（吞并）|💸 Annex as many as I can afford', sub: '从最便宜的买起，目前买得起 ' + qa.affordable + ' 个。|Cheapest first; you can afford ' + qa.affordable + ' now.' },
      { v: 'affV', t: '💸 手里有多少买多少（附庸）|💸 Vassalize as many as I can afford', sub: '目前买得起 ' + (qv.affordable || 0) + ' 个。|You can afford ' + (qv.affordable || 0) + ' now.' }
    ];
    pickModal(g.i + ' ' + g.n, g.i, opts, function (v) {
      if (v === 'annex') act('buyOut', g.ids, 'annex');
      else if (v === 'vassal') act('buyOut', g.ids, 'vassal');
      else if (v === 'affA') act('buyOut', g.ids, 'annex', { affordable: 1 });
      else act('buyOut', g.ids, 'vassal', { affordable: 1 });
    });
  }
  function unifyCard() {
    var card = h('div', { class: 'card' }, h('h5', null, T('🌍 一键统一·花钱买天下|🌍 One-click unification · buy the world')),
      h('div', { style: { fontSize: '12.5px', color: 'var(--ink2)', marginBottom: '6px', lineHeight: 1.6 } },
        T('不用挨个打：下面每一项的价格，是这片区域里尚未归你的每个国家的报价累加，全部从你的私人存款里出。|No need to fight one by one: each price below is the sum of every nation in the region you do not yet hold, paid from your own money.')));
    uniGroups().forEach(function (g) {
      var qa = call('quote', null, g.ids, 'annex') || { n: 0 };
      var done = !qa.n;
      card.appendChild(h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '7px 0', borderTop: '1px solid var(--line, rgba(0,0,0,.08))' } },
        h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { style: { fontWeight: 700, fontSize: '14px' } }, g.i + ' ' + T(g.n)),
          h('div', { style: { fontSize: '12px', color: 'var(--ink2)' } }, done ? T('✅ 已全部掌控|✅ All yours') : T('尚余 |Remaining ') + qa.n + T(' 国 · 总价 |  nations · total ') + usdZ(qa.txt))),
        done ? null : actBtn('💰 统一|💰 Buy', 'solid', function () { buyFlow(g); })));
    });
    return card;
  }
  function moneyCard() {
    var list = call('moneyList', []) || [], info = call('nukeInfo', null) || {};
    var card = h('div', { class: 'card' }, h('h5', null, T('💰 有钱能使鬼推磨|💰 Money moves mountains')),
      h('div', { style: { fontSize: '12.5px', color: 'var(--ink2)', marginBottom: '6px', lineHeight: 1.6 } },
        T('以下全部花你自己的钱，不动国库。每项的效果和价格都写在旁边。|All paid from your own pocket, never the treasury. Effects and prices are shown beside each.')));
    var groups = [['army', '🪖 招兵买马|🪖 Raise an army'], ['people', '🕊️ 安抚民心与稳住朝堂|🕊️ Calm the people and the court']];
    groups.forEach(function (gr) {
      card.appendChild(h('div', { style: { fontWeight: 700, fontSize: '13.5px', margin: '8px 0 2px' } }, T(gr[1])));
      list.filter(function (o) { return o.g === gr[0]; }).forEach(function (o) {
        card.appendChild(h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0', borderTop: '1px solid var(--line, rgba(0,0,0,.08))' } },
          h('div', { style: { flex: 1, minWidth: 0 } }, h('div', { style: { fontWeight: 700, fontSize: '14px' } }, o.i + ' ' + T(o.n)),
            h('div', { style: { fontSize: '12px', color: 'var(--ink2)', lineHeight: 1.5 } }, T(o.d))),
          actBtn('💰 ' + usdZ(o.txt) + '|💰 ' + usdZ(o.txt), o.can ? 'good' : '', function () { act('moneyBuy', o.id); }, !o.can, o.can ? null : T('存款不足|Not enough money'))));
      });
    });
    card.appendChild(h('div', { style: { fontWeight: 700, fontSize: '13.5px', margin: '10px 0 2px' } }, T('☢️ 核力量|☢️ Nuclear power')));
    card.appendChild(h('div', { style: { fontSize: '12px', color: 'var(--ink2)', lineHeight: 1.6 } },
      T('库存 |Stock ') + num(info.stock) + T(' 枚 · 科技不足80会走黑市（加价×' + (info.mult || 1) + '）。核弹头可用于：①核打击（不宣而战也行，对方常会递降书）②核讹诈（选中一国，不开战逼它称臣进贡）③核威慑（五年内少有人敢向你宣战）。|' +
        ' warheads · tech below 80 means the black market (price ×' + (info.mult || 1) + '). Uses: ① strike (even without a declaration; the victim often sues for terms) ② blackmail (pick a nation: submit and pay tribute, or fight) ③ deterrence (few dare declare war for 5 years).')));
    var row = h('div', { class: 'conq-acts' });
    var p1 = call('nukePrice', null, 1), p3 = call('nukePrice', null, 3);
    row.appendChild(actBtn('☢️ 造1枚 ' + (p1 ? usdZ(p1) : '') + '|☢️ Build 1 · ' + (p1 ? usdZ(p1) : ''), 'danger', function () { act('buildNuke', 1); }));
    row.appendChild(actBtn('☢️ 造3枚 ' + (p3 ? usdZ(p3) : '') + '|☢️ Build 3 · ' + (p3 ? usdZ(p3) : ''), 'danger', function () { act('buildNuke', 3); }));
    row.appendChild(actBtn('🛡️ 核威慑' + (num(info.shield) > 0 ? '（余' + info.shield + '年）' : '') + '|🛡️ Deterrence' + (num(info.shield) > 0 ? ' (' + info.shield + 'y left)' : ''), '', function () { act('nukeDeter'); }, num(info.stock) < 1 || num(info.shield) >= 5, num(info.stock) < 1 ? T('没有核弹头|No warheads') : null));
    card.appendChild(row);
    return card;
  }
  function natMoneyRow(n, s) {
    var q = call('natQuote', null, n.id);
    if (!q || !q.eligible) return null;
    var wrap = h('div', { style: { marginTop: '8px' } }, h('div', { style: { fontSize: '12.5px', fontWeight: 700, color: 'var(--ink2)', marginBottom: '4px' } }, T('💰 用钱解决|💰 Solve it with money')));
    var row = h('div', { class: 'conq-acts' });
    var mk = function (lab, usd, kind, dis) { var pr = usdZ(usdTxtOf(usd)), ab = lab.split('|'); row.appendChild(actBtn(ab[0] + ' ' + pr + '|' + ab[1] + ' ' + pr, '', function () { act('natMoney', n.id, kind); }, dis)); };
    mk('🏴 买下整国|🏴 Buy outright', q.annex, 'annex');
    if (!s.vassal) mk('🧎 收为附庸|🧎 Buy vassalage', q.vassal, 'vassal');
    if (!s.ally && !s.vassal && !s.war) mk('🤝 买盟约|🤝 Buy alliance', q.friend, 'friend');
    if (s.war || s.sanction) mk('🕊️ 买和平|🕊️ Buy peace', q.peace, 'peace');
    if (!s.ally && !s.vassal) {
      mk('🎖️ 收买敌军|🎖️ Bribe officers', q.bribe, 'bribe');
      mk('🔥 资助反对派|🔥 Fund opposition', q.oppose, 'oppose');
      if (nukeStock() > 0) row.appendChild(actBtn('☢️ 核讹诈|☢️ Nuclear blackmail', 'danger', function () {
        if (typeof UI.confirm === 'function') UI.confirm('☢️ 核讹诈|☢️ Nuclear blackmail', '用核弹头威胁「' + nameOf(n) + '」称臣进贡。失败的话对方会向你宣战。确定吗？|Threaten ' + nameOf(n) + ' with your warheads to submit and pay tribute. If it fails they declare war. Sure?').then(function (ok) { if (ok) act('nukeBlackmail', n.id); });
        else act('nukeBlackmail', n.id);
      }));
    }
    wrap.appendChild(row);
    return wrap;
  }
  function usdTxtOf(usd) { try { var t = G.M(G.$(usd)); return { zh: t, en: t }; } catch (e) { return { zh: String(usd), en: String(usd) }; } }

  /* ================= 详情面板 ================= */
  function badge(text, cls) { return h('span', { class: 'conq-badge ' + (cls || '') }, T(text)); }
  function cell(k, v, pct) {
    return h('div', { class: 'conq-cell' }, h('div', { class: 'k' }, T(k)), h('div', { class: 'v' }, v),
      pct == null ? null : h('div', { class: 'conq-bar' }, h('i', { style: { width: Math.max(0, Math.min(100, pct)) + '%' } })));
  }
  function actBtn(label, cls, fn, disabled, title) {
    return h('button', { class: 'conq-btn ' + (cls || ''), disabled: disabled || null, title: title || null,
      onclick: disabled ? null : tap(fn) }, T(label));
  }
  function detailPanel(n, home) {
    var s = nst(n.id), st = state() || {};
    var isHome = n.id === home, owner = s.owner || n.id, annexed = !isHome && owner === home;
    var rel = Math.round(num(s.rel)), stab = Math.round(num(s.stab != null ? s.stab : n.stab));
    var occ = Math.round(num(s.occ));
    var panel = h('div', { class: 'card conq-panel' });
    panel.appendChild(h('h4', null, flagOf(n) + ' ' + nameOf(n) +
      (isHome ? ' ' + T('（本国）|(Home)') : annexed ? ' ' + T('（已吞并）|(Annexed)') : '')));
    panel.appendChild(h('div', { style: { fontSize: '13px', color: 'var(--ink2)', marginTop: '3px' } },
      '★ ' + T('首都|Capital') + ' ' + txt(n.cap) + ' · ' + txt(n.gov) + ' · ' + txt(n.terrain) +
      (n.coastal ? ' · ' + T('沿海|Coastal') : ' · ' + T('内陆|Landlocked'))));
    var badges = h('div', { class: 'conq-badges' });
    if (s.dead) badges.appendChild(badge('💀 已灭国|💀 Destroyed', 'dead'));
    if (s.war) badges.appendChild(badge('⚔️ 交战中|⚔️ At war', 'war'));
    if (s.vassal) badges.appendChild(badge('🧎 附庸|🧎 Vassal', 'vassal'));
    if (s.ally) badges.appendChild(badge('🤝 盟友|🤝 Ally', 'ally'));
    if (s.nap) badges.appendChild(badge('🕊️ 互不侵犯|🕊️ Non-aggression', 'nap'));
    if (s.trade) badges.appendChild(badge('🚢 贸易伙伴|🚢 Trade partner', 'trade'));
    if (s.sanction) badges.appendChild(badge('🚫 制裁中|🚫 Sanctioned', 'sanction'));
    if (n.nuke) badges.appendChild(badge('☢️ 拥核国家|☢️ Nuclear state', 'war'));
    if (owner !== n.id && !annexed) { var on = byId(owner); badges.appendChild(badge('🏴 被占领|🏴 Occupied', 'dead')); if (on) badges.appendChild(h('span', { class: 'conq-badge' }, T('控制方|Controlled by') + ' ' + flagOf(on) + ' ' + nameOf(on))); }
    if (badges.childNodes.length) panel.appendChild(badges);

    var power = call('power', null, n.id);
    var grid = h('div', { class: 'conq-grid' },
      cell('👥 人口|👥 Population', fmtBig(n.pop)),
      cell('💹 经济|💹 Economy', fmtB(n.gdp)),
      cell('🪖 军力|🪖 Military', fmtVal(n.mil)),
      cell('🔬 科技|🔬 Tech', fmtVal(n.tech)),
      cell('🏛️ 稳定|🏛️ Stability', stab + '%', stab));
    if (s.troops != null) grid.appendChild(cell('🎖️ 驻军|🎖️ Troops', fmtBig(s.troops)));
    if (power != null && isFinite(Number(power))) grid.appendChild(cell('⚡ 综合战力|⚡ Power', fmtVal(power)));
    if (!isHome) grid.appendChild(cell('💛 关系|💛 Relations', (rel > 0 ? '+' : '') + rel +
      ' ' + (rel >= 40 ? T('友好|Friendly') : rel <= -40 ? T('敌对|Hostile') : T('中立|Neutral')), (rel + 100) / 2));
    if (occ > 0) grid.appendChild(cell('🏴 占领进度|🏴 Occupation', occ + '%', occ));
    panel.appendChild(grid);

    /* ---- 行动按钮（按状态动态显示） ---- */
    var acts = h('div', { class: 'conq-acts' }), why = null;
    if (isHome) {
      acts.appendChild(h('span', { class: 'conq-badge' }, '☢️ ' + T('核武库|Nuclear arsenal') + ' × ' + Math.round(nukeStock())));
      acts.appendChild(actBtn('☢️ 建造核武|☢️ Build nuclear weapon', 'danger', function () { act('buildNuke', 1); }));
    } else if (!s.dead && !annexed) {
      var ca = call('canAttack', { ok: false, why: '尚未宣战|Not at war' }, n.id) || {};
      if (!s.war && !s.ally && !s.vassal)
        acts.appendChild(actBtn('⚔️ 宣战|⚔️ Declare war', 'solid', function () { declareWarFlow(n); }));
      if (!s.ally && !s.vassal) {
        acts.appendChild(actBtn('💥 进攻|💥 Attack', 'solid', function () { act('attack', n.id); }, !ca.ok, ca.why ? txt(ca.why) : null));
        if (!ca.ok && ca.why) why = ca.why;
      }
      if (s.war) acts.appendChild(actBtn('🕊️ 议和|🕊️ Negotiate peace', '', function () { peaceFlow(n); }));
      if (!s.war) {
        if (!s.ally && !s.vassal) acts.appendChild(actBtn('🤝 结盟|🤝 Alliance', 'good', function () { act('diplomacy', n.id, 'ally'); }));
        if (!s.nap && !s.ally && !s.vassal) acts.appendChild(actBtn('🕊️ 互不侵犯|🕊️ Non-aggression', '', function () { act('diplomacy', n.id, 'nap'); }));
        if (!s.trade && !s.sanction) acts.appendChild(actBtn('🚢 贸易协定|🚢 Trade deal', '', function () { act('diplomacy', n.id, 'trade'); }));
        if (!s.sanction && !s.ally && !s.vassal) acts.appendChild(actBtn('🚫 制裁|🚫 Sanction', '', function () { act('diplomacy', n.id, 'sanction'); }));
        acts.appendChild(actBtn('🎁 经济援助|🎁 Foreign aid', '', function () { act('diplomacy', n.id, 'aid'); }));
        if (s.ally || s.nap || s.trade || s.sanction)
          acts.appendChild(actBtn('✂️ 解除协定|✂️ Break ties', '', function () { act('diplomacy', n.id, 'break'); }));
      }
      if (nukeStock() > 0)
        acts.appendChild(actBtn('☢️ 核打击|☢️ Nuclear strike', 'danger', function () { nukeFlow(n); }));
    } else {
      acts.appendChild(h('span', { style: { fontSize: '13px', color: 'var(--ink2)' } },
        s.dead ? T('这个国家已经从地图上消失了。|This nation has vanished from the map.')
               : T('这片领土已并入我国版图。|This territory is now part of our nation.')));
    }
    panel.appendChild(acts);
    if (!isHome && !s.dead && !annexed) { var mr = natMoneyRow(n, s); if (mr) panel.appendChild(mr); }
    if (why) panel.appendChild(h('div', { class: 'conq-why' }, '⚠️ ' + T('暂不能进攻：|Cannot attack yet: ') + txt(why)));

    /* ---- 邻国快捷跳转 ---- */
    var nbs = Array.isArray(n.nb) ? n.nb.map(byId).filter(Boolean) : [];
    if (nbs.length) {
      var nbRow = h('div', { class: 'conq-nb' }, h('span', null, T('邻国|Neighbors') + '：'));
      nbs.forEach(function (m) {
        nbRow.appendChild(h('button', { onclick: tap(function () { selectNation(m.id, true); }) }, flagOf(m) + ' ' + nameOf(m)));
      });
      panel.appendChild(nbRow);
    }
    return panel;
  }
  function logText(e) {
    if (e == null) return '';
    if (typeof e === 'string') return T(e);
    var t = e.t || e.msg || e.text || '';
    var y = e.year || e.y;
    return (y ? y + T('年|') + ' · ' : '') + T(String(t));
  }

  /* ================= 地图页 ================= */
  var applyViewFn = null;
  function clampView() {
    view.k = Math.max(0.85, Math.min(6, view.k));
    view.x = Math.max(1000 - 1000 * view.k - 160, Math.min(160, view.x));
    view.y = Math.max(500 - 500 * view.k - 110, Math.min(110, view.y));
  }
  function selectNation(id, center) {
    selectedId = id;
    if (center) {
      var n = byId(id);
      if (n) { var p = posOf(n); view.k = Math.max(view.k, 1.7); view.x = 500 - p[0] * view.k; view.y = 250 - p[1] * view.k; clampView(); }
    }
    if (applyViewFn) applyViewFn();
    if (repaint) repaint();
  }

  function buildMap(body) {
    injectCss();
    var home = homeId();
    if (!selectedId || !byId(selectedId)) selectedId = home || (nations()[0] && nations()[0].id);

    var top = h('div', { class: 'conq-top' });
    var wrap = h('div', { class: 'conq-mapwrap' });
    var svg = svgEl('svg', { 'class': 'conq-map', viewBox: '0 0 1000 500', preserveAspectRatio: 'xMidYMid meet', role: 'img', 'aria-label': T('世界征服地图|World conquest map') });
    var defs = svgEl('defs');
    var grad = svgEl('linearGradient', { id: 'conqOcean', x1: '0', y1: '0', x2: '0', y2: '1' });
    [['0%', '#cfe6ef'], ['55%', '#a9cddd'], ['100%', '#8fb8cf']].forEach(function (s) {
      grad.appendChild(svgEl('stop', { offset: s[0], 'stop-color': s[1] }));
    });
    defs.appendChild(grad); svg.appendChild(defs);
    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 1000, height: 500, fill: 'url(#conqOcean)' }));
    var world = svgEl('g'); svg.appendChild(world);
    if (G.WORLD && G.WORLD.land) world.appendChild(svgEl('path', { d: G.WORLD.land, fill: '#e3dcc6', stroke: '#b9ae8f', 'stroke-width': 0.35, 'vector-effect': 'non-scaling-stroke', 'pointer-events': 'none' }));
    /* 经纬网格（随地图一起缩放平移） */
    var grid = svgEl('g', { stroke: 'rgba(255,255,255,.35)', 'stroke-width': 0.7 });
    for (var gx = 0; gx <= 1000; gx += 100) grid.appendChild(svgEl('line', { x1: gx, y1: 0, x2: gx, y2: 500 }));
    for (var gy = 0; gy <= 500; gy += 100) grid.appendChild(svgEl('line', { x1: 0, y1: gy, x2: 1000, y2: gy }));
    world.appendChild(grid);

    var polys = {}, labels = {}, caps = {}, occRings = {}, occTexts = {};
    var suppressClickUntil = 0;
    nations().slice().sort(function (a, b) { return num(b.r) - num(a.r); }).forEach(function (n) {
      var p = posOf(n), r = Math.max(7, num(n.r, 18));
      var poly = (G.WORLD && G.WORLD.n[n.id]) ? svgEl('path', { 'class': 'conq-poly', d: G.WORLD.n[n.id], 'data-id': n.id, 'fill-rule': 'evenodd' }) : svgEl('polygon', { 'class': 'conq-poly', points: shapePoints(n), 'data-id': n.id });
      poly.addEventListener('click', function () {
        if (Date.now() < suppressClickUntil) return;
        selectNation(n.id, false);
      });
      var title = svgEl('title'); title.textContent = nameOf(n); poly.appendChild(title);
      world.appendChild(poly); polys[n.id] = poly;
      var ringR = Math.max(9, r * 0.58), circ = 2 * Math.PI * ringR;
      var ring = svgEl('circle', { 'class': 'conq-occ', cx: p[0], cy: p[1], r: ringR, 'stroke-width': 3.5,
        'stroke-dasharray': '0 ' + circ.toFixed(1), transform: 'rotate(-90 ' + p[0] + ' ' + p[1] + ')' });
      ring.dataset.circ = circ; world.appendChild(ring); occRings[n.id] = ring;
      var cap = svgEl('text', { 'class': 'conq-cap', x: p[0], y: p[1] + 3 }); cap.textContent = '★';
      world.appendChild(cap); caps[n.id] = cap;
      var lab = svgEl('text', { 'class': 'conq-label', x: p[0], y: p[1] - r * 0.18 }); lab.textContent = nameOf(n);
      world.appendChild(lab); labels[n.id] = lab;
      var ot = svgEl('text', { 'class': 'conq-occt', x: p[0], y: p[1] + ringR + 11 });
      world.appendChild(ot); occTexts[n.id] = ot;
    });

    function applyView() {
      clampView();
      world.setAttribute('transform', 'translate(' + view.x.toFixed(1) + ' ' + view.y.toFixed(1) + ') scale(' + view.k.toFixed(3) + ')');
      var shrink = Math.pow(view.k, 0.65), sw = 1 / Math.sqrt(view.k);
      nations().forEach(function (n) {
        var r = Math.max(7, num(n.r, 18)), s = nst(n.id);
        var lab = labels[n.id];
        if (lab) {
          var show = n.id === selectedId || r >= 24 || (view.k >= 1.5 && r >= 13) || view.k >= 2.4;
          lab.style.display = show ? '' : 'none';
          lab.setAttribute('font-size', (Math.max(8, Math.min(16, r * 0.45)) / shrink).toFixed(1));
        }
        if (caps[n.id]) {
          caps[n.id].style.display = (r >= 15 || view.k >= 1.8 || n.id === selectedId) ? '' : 'none';
          caps[n.id].setAttribute('font-size', (11 / shrink).toFixed(1));
        }
        if (occTexts[n.id]) occTexts[n.id].setAttribute('font-size', (11 / shrink).toFixed(1));
        if (polys[n.id]) polys[n.id].setAttribute('stroke-width',
          ((n.id === selectedId ? 2.7 : s.war ? 2.3 : 1.1) * sw).toFixed(2));
      });
    }
    applyViewFn = applyView;
    function zoomAt(cx, cy, factor) {
      var k2 = Math.max(0.85, Math.min(6, view.k * factor)), ratio = k2 / view.k;
      view.x = cx - (cx - view.x) * ratio; view.y = cy - (cy - view.y) * ratio; view.k = k2;
      applyView();
    }
    function toSvg(e) {
      var rect = svg.getBoundingClientRect();
      return [(e.clientX - rect.left) / Math.max(1, rect.width) * 1000,
              (e.clientY - rect.top) / Math.max(1, rect.height) * 500, rect];
    }
    /* 拖拽平移 + 双指捏合（pointer events） */
    var pointers = {}, pinchDist = 0, pinchMid = null, movedPx = 0;
    svg.addEventListener('pointerdown', function (e) {
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      movedPx = 0;
      try { svg.setPointerCapture(e.pointerId); } catch (err) { }
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y); pinchMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      }
    });
    svg.addEventListener('pointermove', function (e) {
      var prev = pointers[e.pointerId]; if (!prev) return;
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      movedPx += Math.abs(dx) + Math.abs(dy);
      var ids = Object.keys(pointers), rect = svg.getBoundingClientRect();
      var sx = 1000 / Math.max(1, rect.width), sy = 500 / Math.max(1, rect.height);
      if (ids.length === 1) { view.x += dx * sx; view.y += dy * sy; applyView(); }
      else if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = Math.hypot(a.x - b.x, a.y - b.y), mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (pinchDist > 0 && d > 0) {
          var c = toSvg({ clientX: mid.x, clientY: mid.y });
          zoomAt(c[0], c[1], d / pinchDist);
          if (pinchMid) { view.x += (mid.x - pinchMid.x) * sx; view.y += (mid.y - pinchMid.y) * sy; applyView(); }
        }
        pinchDist = d; pinchMid = mid;
      }
    });
    function endPointer(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) { pinchDist = 0; pinchMid = null; }
      if (movedPx > 7) suppressClickUntil = Date.now() + 350;
    }
    svg.addEventListener('pointerup', endPointer);
    svg.addEventListener('pointercancel', endPointer);
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      var c = toSvg(e);
      zoomAt(c[0], c[1], Math.exp(-e.deltaY * 0.0015));
    }, { passive: false });

    var zoomBox = h('div', { class: 'conq-zoom' },
      h('button', { 'aria-label': T('放大|Zoom in'), onclick: tap(function () { zoomAt(500, 250, 1.35); }) }, '＋'),
      h('button', { 'aria-label': T('缩小|Zoom out'), onclick: tap(function () { zoomAt(500, 250, 1 / 1.35); }) }, '－'),
      h('button', { 'aria-label': T('重置视角|Reset view'), onclick: tap(function () { view = { k: 1, x: 0, y: 0 }; applyView(); }) }, '⌂'));
    wrap.appendChild(svg); wrap.appendChild(zoomBox);

    var legend = h('div', { class: 'conq-legend' },
      [['#c0392b', '本国/吞并|Home / annexed'], ['#e8912d', '附庸|Vassal'], ['#5da75d', '盟友|Ally'],
       ['#8f1414', '交战|At war'], ['#9a958c', '灭国|Destroyed']].map(function (x) {
        return h('span', null, h('i', { style: { background: x[0] } }), T(x[1]));
      }));
    var note = h('div', { class: 'conq-note' },
      T('🖐️ 拖拽平移 · 双指/滚轮缩放 · 点国家查看详情。地图采用真实国界轮廓（简化），仅作游戏演绎。|🖐️ Drag to pan · pinch/scroll to zoom · tap a nation for details. Real country outlines (simplified), used for gameplay only.'));

    var sel = h('select', { 'aria-label': T('选择国家|Select nation') });
    nations().slice().sort(function (a, b) { return nameOf(a).localeCompare(nameOf(b)); }).forEach(function (n) {
      sel.appendChild(h('option', { value: n.id }, flagOf(n) + ' ' + nameOf(n)));
    });
    sel.addEventListener('change', function () { selectNation(sel.value, true); });
    var pickRow = h('div', { class: 'conq-pickrow' }, h('span', null, '🔍'), sel);

    var detailBox = h('div', null);
    var logBox = h('div', null), unifyBox = h('div', null), moneyBox = h('div', null);

    body.appendChild(top); body.appendChild(wrap); body.appendChild(legend);
    body.appendChild(note); body.appendChild(pickRow); body.appendChild(detailBox); body.appendChild(unifyBox); body.appendChild(moneyBox); body.appendChild(logBox);

    function paint() {
      if (!body.isConnected) { if (repaint === paint) repaint = null; return; }
      home = homeId();
      var st = state() || {}, hn = byId(home);
      top.innerHTML = '';
      top.appendChild(h('span', { class: 'conq-home' }, hn ? flagOf(hn) + ' ' + nameOf(hn) : '🌍'));
      [['💰 国库|💰 Treasury', fmtB(st.treasury)],
       ['📣 支持率|📣 Support', Math.round(num(st.support)) + '%'],
       ['🥱 战争疲劳|🥱 War fatigue', Math.round(num(st.fatigue)) + '%'],
       ['🌍 控制占比|🌍 World control', Math.round(sharePct()) + '%'],
       ['📅 年份|📅 Year', (G.S && G.S.year) ? String(G.S.year) : '—']
      ].forEach(function (x) { top.appendChild(h('span', { class: 'conq-stat' }, T(x[0]) + ' ', h('b', null, x[1]))); });
      if (nukeStock() > 0) top.appendChild(h('span', { class: 'conq-stat' }, '☢️ ', h('b', null, '× ' + Math.round(nukeStock()))));

      nations().forEach(function (n) {
        var s = nst(n.id), poly = polys[n.id]; if (!poly) return;
        poly.setAttribute('fill', fillOf(n, home));
        poly.setAttribute('class', 'conq-poly' + (s.war && !s.dead ? ' conq-war' : '') + (n.id === selectedId ? ' conq-sel' : ''));
        var occ = Math.max(0, Math.min(100, num(s.occ))), ring = occRings[n.id];
        if (ring) {
          var circ = Number(ring.dataset.circ) || 0;
          ring.style.display = occ > 0 ? '' : 'none';
          ring.setAttribute('stroke-dasharray', (circ * occ / 100).toFixed(1) + ' ' + circ.toFixed(1));
        }
        if (occTexts[n.id]) {
          occTexts[n.id].style.display = occ > 0 ? '' : 'none';
          occTexts[n.id].textContent = Math.round(occ) + '%';
        }
      });
      applyView();
      if (sel.value !== selectedId) sel.value = selectedId;
      detailBox.innerHTML = '';
      var sn = byId(selectedId);
      if (sn) detailBox.appendChild(detailPanel(sn, home));
      unifyBox.innerHTML = ''; moneyBox.innerHTML = '';
      try { unifyBox.appendChild(unifyCard()); moneyBox.appendChild(moneyCard()); } catch (e) { }
      logBox.innerHTML = '';
      var logs = Array.isArray(st.log) ? st.log.slice(-12).reverse() : [];
      var logCard = h('div', { class: 'card conq-log' }, h('h5', null, T('📜 战报|📜 War reports')));
      if (logs.length) logs.forEach(function (e) { logCard.appendChild(h('div', null, logText(e))); });
      else logCard.appendChild(h('div', null, T('暂无战报。宣战、进攻、外交的记录会出现在这里。|No reports yet. Wars, attacks and diplomacy will be logged here.')));
      logBox.appendChild(logCard);
    }
    repaint = paint;
    paint();
  }

  /* ================= 入口页 ================= */
  function currentTitle() {
    try { return (typeof G.title === 'function') ? txt(G.title(), '') : ''; } catch (e) { return ''; }
  }
  function lockedSheet(reason) {
    UI.sheet('🌍 国家征服|🌍 World Conquest', function (b) {
      injectCss();
      var title = currentTitle();
      b.appendChild(h('div', { class: 'card', style: { textAlign: 'center', padding: '22px 16px' } },
        h('div', { style: { fontSize: '44px' } }, '🌍'),
        h('div', { style: { fontFamily: 'var(--serif)', fontSize: '19px', fontWeight: 700, margin: '8px 0 6px' } },
          T('征服世界，先坐上最高的位置|To conquer the world, first reach the very top')),
        h('p', { style: { fontSize: '14px', color: 'var(--ink2)', lineHeight: 1.7, margin: 0 } },
          reason || T('国家征服地图只对国家元首开放：成为国家主席、总统、国王等最高领导人后，即可调兵遣将、结盟宣战，把版图一格格涂成你的颜色。|The conquest map is open only to heads of state: become a chairman, president, monarch or other supreme leader to command armies, forge alliances and paint the map your color.'))));
      b.appendChild(h('div', { class: 'card' },
        h('h5', null, T('🔓 解锁条件|🔓 How to unlock')),
        h('p', { style: { fontSize: '14px', lineHeight: 1.8, margin: 0 } },
          T('成为本国的最高领导人（国家主席 / 总统 / 国王 / 最高领袖等）。|Become your nation\'s supreme leader (chairman / president / monarch / supreme leader).')),
        title ? h('p', { style: { fontSize: '14px', margin: '8px 0 0' } },
          T('你现在的身份：|Your current title: '), h('b', { class: 'redpen' }, title)) : null));
      b.appendChild(h('div', { class: 'card' },
        h('h5', null, T('🧭 目标提示|🧭 Tips to get there')),
        h('p', { style: { fontSize: '14px', lineHeight: 1.85, margin: 0 } },
          T('① 走从政路线，学历与资历是敲门砖；② 一路晋升、攒人望与支持率；③ 登顶之后回到这里，地图为你展开。野心大一点——统一全球也不是梦。|① Take the politics path — education and seniority open doors; ② climb the ranks and build prestige and support; ③ once at the top, come back and the map is yours. Dream big — world unification is on the table.'))));
    });
  }
  UI.conquestPage = function () {
    injectCss();
    if (!C()) {
      lockedSheet(T('征服系统还在加载中，稍后再来看看吧。|The conquest system is still loading — check back soon.'));
      return;
    }
    if (!isRuler()) { lockedSheet(); return; }
    var st = call('ensure', null) || state();
    if (!st) { lockedSheet(); return; }
    if (!selectedId) selectedId = homeId();
    UI.sheet('🌍 国家征服|🌍 World Conquest', function (b) { buildMap(b); },
      { onClose: function () { repaint = null; applyViewFn = null; } });
  };

  /* ================= deskbar 入口按钮 ================= */
  function injectPill() {
    try {
      if (!G.S || G.S.dead) return;
      var pills = document.querySelector('.deskbar .pills');
      if (!pills) return;
      var label = '🌍' + (isRuler() ? ' ' + Math.round(sharePct()) + '%' : '');
      var btn = document.getElementById('conqBtn');
      if (btn) { if (btn.textContent !== label) btn.textContent = label; return; }
      btn = h('button', { class: 'pill', id: 'conqBtn',
        style: { width: 'auto', padding: '0 10px', fontSize: '13px', fontWeight: 700 },
        'aria-label': T('国家征服|World Conquest'),
        onclick: tap(function () { UI.conquestPage(); }) }, label);
      pills.insertBefore(btn, pills.firstChild);
    } catch (e) { }
  }
  if (typeof UI.main === 'function' && !UI.main._conqWrapped) {
    var main0 = UI.main;
    UI.main = function () { var r = main0.apply(this, arguments); setTimeout(injectPill, 0); return r; };
    UI.main._conqWrapped = true;
  }
  if (typeof G.on === 'function') G.on('change', function () { setTimeout(injectPill, 0); });
  setTimeout(injectPill, 0);

  /* ================= 结局联动：征服回顾卡 ================= */
  if (typeof UI.ending === 'function' && !UI.ending._conqWrapped) {
    var ending0 = UI.ending;
    UI.ending = function (d) {
      var r = ending0.apply(this, arguments);
      try {
        injectCss();
        if (!state() || document.getElementById('conqEndingCard')) return r;
        var sum = call('summary', null);
        if (!sum || typeof sum !== 'object') return r;
        var share = num(sum.share), annexed = num(sum.annexed), vassals = num(sum.vassals),
          allies = num(sum.allies), wars = num(sum.wars), nukes = num(sum.nukes);
        if (!(share > 0 || annexed || vassals || allies || wars || nukes || sum.title)) return r;
        var sb = document.querySelector('.sb');
        if (!sb) return r;
        var cells = [
          [Math.round(share) + '%', '🌍 控制占比|🌍 World control'],
          [String(Math.round(annexed)), '🏴 吞并国家|🏴 Annexed'],
          [String(Math.round(vassals)), '🧎 附庸|🧎 Vassals'],
          [String(Math.round(allies)), '🤝 盟友|🤝 Allies'],
          [String(Math.round(wars)), '⚔️ 战争|⚔️ Wars'],
          [String(Math.round(nukes)), '☢️ 核武|☢️ Nukes']
        ];
        var card = h('div', { class: 'card', id: 'conqEndingCard' },
          h('h5', null, T('🌍 征服回顾|🌍 Conquest Retrospective')),
          sum.title ? h('div', { style: { textAlign: 'center', fontFamily: 'var(--serif)', fontSize: '20px', fontWeight: 700, color: 'var(--red)', margin: '4px 0 2px' } },
            '《' + txt(sum.title) + '》') : null,
          h('div', { class: 'conq-endgrid' }, cells.map(function (x) {
            return h('div', null, h('div', { class: 'v' }, x[0]), h('div', { class: 'k' }, T(x[1])));
          })));
        var last = sb.lastElementChild;
        if (last) sb.insertBefore(card, last); else sb.appendChild(card);
      } catch (e) { }
      return r;
    };
    UI.ending._conqWrapped = true;
  }
})();
