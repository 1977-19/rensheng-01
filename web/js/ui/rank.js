/* 榜单页（放在关系界面）、世界第几美人称号、存档确认与找回 */
(function () {
  'use strict';
  function bn(x) { return x === 1 ? '一' : x; }
  var UI = G.UI, N = G.N, h = G.h, tap = UI.tap, T = G.T;
  function S() { return G.S; }

  /* ---------- 榜单页 ---------- */
  function row(n, rec, sub, no) {
    return h('button', { class: 'row', onclick: tap(async function () { n.met = n.met || S().year; await UI.profile(n); rec.refresh(); }) },
      h('div', { class: 'avwrap' }, h('div', { class: 'avs', html: G.avatarOf(n) })),
      h('div', { class: 'tx' }, h('div', { class: 't' }, (no ? no + '. ' : '') + T(n.name), n.famRole ? h('span', { class: 'chip' }, T(n.famRole)) : null, n.mixed ? h('span', { class: 'chip' }, T('混血|Mixed')) : null), h('div', { class: 's' }, T(sub))),
      h('div', { class: 'rt' }, h('span', null, G.rankQualifies && G.rankQualifies(n) ? '🙂' : '🔒')));
  }
  function block(b, head, rows) { b.appendChild(h('div', { class: 'grp' }, T(head))); var box = h('div', { class: 'relcard' }); rows.forEach(function (r) { box.appendChild(r); }); b.appendChild(box); }
  UI.rankPage = function () {
    if (!S() || !G.rankEnsure) return;
    UI.sheet('榜单|Rankings', function (b, rec) {
      var r = G.rankEnsure(), s = S();
      b.appendChild(h('p', { style: { fontSize: '12.5px', color: 'var(--ink2)', margin: '0 2px 8px' } }, T('🔒 表示你目前高攀不起：他们可能不理你，好感也涨得很慢。最美榜的人都很年轻、很拜金，要的是真正的身家。|🔒 means out of your league for now: they may ignore you and affection grows slowly. The most beautiful are young and very mercenary: they want real wealth.')));
      block(b, '✨ 全国最美榜|✨ Most Beautiful', r.beauty.map(function (id, i) { var n = s.npcs[id]; return row(n, rec, G.join([T(n.job), (s.year - n.by) + T('岁|y'), T('颜值|Looks') + n.looks], ' · '), i + 1); }));
      r.rich.forEach(function (id, i) {
        var n = s.npcs[id], mem = [n].concat((n.kinIds || []).map(function (k) { return s.npcs[k]; }).filter(function (m) { return m && m.alive; }));
        block(b, '💰 首富榜第' + (i + 1) + '名：' + zh(n.sur) + '家|💰 Richest #' + (i + 1) + ': the ' + String(n.sur).split('|').pop() + ' family',
          mem.map(function (m) { return row(m, rec, G.join([T(m.job), (s.year - m.by) + T('岁|y'), m === n ? G.fm(n.wealth, n.c) : T(m.famRole)], ' · ')); }));
      });
    });
  };
  function zh(x) { return String(x || '').split('|')[0]; }
  var sheet0 = UI.sheet;
  UI.sheet = function (title, build) {
    var args = Array.prototype.slice.call(arguments);
    if (title === '关系|Relationships' && G.rankEnsure) args[1] = function (b) {
      var r = build.apply(this, arguments);
      if (S().p.age >= 14) b.appendChild(h('button', { class: 'row', onclick: tap(function () { UI.rankPage(); }) }, h('div', { class: 'ic' }, '🏆'), h('div', { class: 'tx' }, h('div', { class: 't' }, T('榜单：全国首富·最美|Rankings: Richest & Most Beautiful')), h('div', { class: 's' }, T('首富一家人、最美的人，都在这里。|The richest families and the most beautiful people.')))));
      return r;
    };
    return sheet0.apply(this, args);
  };
  G.ACT_CATS.forEach(function (c) { c.items = (c.items || []).filter(function (x) { return x.id !== 'ranklist'; }); });

  /* ---------- 世界第几美人 ---------- */
  var rn0 = N.relName;
  N.relName = function (n) {
    var r = rn0.apply(this, arguments), p = S() && S().p; if (!p || !n) return r;
    if (n.rel === 'spouse' && n.beautyNo) return r + (n.g === 'f' ? '｜全国第' + bn(n.beautyNo) + '美人' : '｜全国第' + bn(n.beautyNo) + '美男') + '|' + String(r).split('|').pop() + ' | World #' + n.beautyNo + ' most beautiful';
    if (n.rel === 'child' && p.flags.beautySp && n.by >= p.flags.beautyY - 1) return r + '｜全国第' + bn(p.flags.beautySp) + '美人之' + (n.g === 'm' ? '子' : '女') + '|' + String(r).split('|').pop() + ' | Child of the world #' + p.flags.beautySp + ' beauty';
    return r;
  };
  var ti0 = G.title;
  G.title = function () {
    var t = ti0.apply(this, arguments), p = S() && S().p;
    if (p && p.flags.beautySp) { var sp = N.rel('spouse')[0]; if (sp && sp.beautyNo) return t + ' · 全国第' + bn(sp.beautyNo) + '美人的' + (sp.g === 'f' ? '伴侣' : '伴侣') + '|' + String(t).split('|').pop() + ' · partner of the world #' + sp.beautyNo + ' beauty'; }
    return t;
  };

  /* ---------- 存档：先确认，覆盖别的人生要警告，并留一份可找回 ---------- */
  function sameLife(a, b) {
    if (!a || !b || !a.p || !b.p) return false;
    if (a.lid && b.lid) return a.lid === b.lid;
    return a.p.name === b.p.name && a.p.birthYear === b.p.birthYear;
  }
  function tag(s) { return G.L('{n}（{a}岁，{y}年）|{n} (age {a}, {y})', { n: s.p.name, a: s.p.age, y: s.year }); }
  var save0 = G.save;
  G.save = function (slot) {
    if (!G.S) return;
    slot = slot || 'auto'; if (!G.S.lid) G.S.lid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    try { var old = G.store.get('save_' + slot); if (old && old.p && !sameLife(old, G.S)) G.store.set('prev_' + slot, old); } catch (e) { }
    return save0.apply(this, arguments);
  };
  UI.saveTo = async function (k, rec) {
    var old = G.store.get('save_' + k), diff = old && old.p && !sameLife(old, G.S), nm = k === 'auto' ? G.L('自动存档|Autosave') : G.L('存档 {n}|Slot {n}', { n: k });
    var txt = diff ? G.L('{s}里现在是另一个人生：{o}。\n保存会把它替换成当前的：{c}。\n\n被替换的人生会暂存一份，可以在存档页点“找回上一个”。确定要保存吗？|{s} currently holds a different life: {o}.\nSaving will replace it with your current life: {c}.\n\nThe replaced life is kept as a backup you can bring back with "Restore previous". Save anyway?', { s: nm, o: tag(old), c: tag(S()) })
      : old ? G.L('把当前人生 {c} 保存到{s}，覆盖之前的进度？|Save {c} to {s}, replacing the earlier progress?', { c: tag(S()), s: nm }) : G.L('把当前人生 {c} 保存到{s}？|Save {c} to {s}?', { c: tag(S()), s: nm });
    if (!(await UI.confirm(G.L('是否存档？|Save?'), txt))) return;
    G.save(k); UI.toast(T('已保存|Saved')); if (rec) rec.refresh();
  };
  UI.restorePrev = async function (k, rec) {
    var prev = G.store.get('prev_' + k), cur = G.store.get('save_' + k); if (!prev || !prev.p) return;
    var txt = G.L('找回：{p}。\n{c}会被换成备份（不会丢失，可以再换回来）。|Restore: {p}.\n{c} will be swapped out for the backup (nothing is lost; you can swap back).', { p: tag(prev), c: cur && cur.p ? tag(cur) : G.L('当前存档|The current save') });
    if (!(await UI.confirm(G.L('找回上一个人生？|Restore the previous life?'), txt))) return;
    G.store.set('save_' + k, prev); if (cur && cur.p) G.store.set('prev_' + k, cur); else G.store.set('prev_' + k, null);
    UI.toast(T('已找回|Restored')); if (rec) rec.refresh();
  };
})();
