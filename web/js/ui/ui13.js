/* Pages for the golden finger, the secret relationships and the town of 100 people */
(function () {
  'use strict';
  var h = G.h, UI = G.UI, T = UI.T, tap = UI.tap, N = G.N;
  function P() { return G.S.p; }
  function bigBtn(label, fn, solid) { return h('button', { class: 'big' + (solid ? ' solid' : ''), style: { width: '100%', marginTop: '8px' }, onclick: tap(fn) }, T(label)); }
  function row(icon, title, sub, fn, right) { return h('button', { class: 'row', onclick: tap(fn) }, typeof icon === 'string' ? h('div', { class: 'ic' }, icon) : icon, h('div', { class: 'tx' }, h('div', { class: 't' }, T(title)), sub ? h('div', { class: 's wrap' }, T(sub)) : null), right || null); }
  function face(n) { return h('div', { class: 'avs', html: G.avatarOf(n) }); }

  /* ---------- golden finger ---------- */
  UI.bossPage = function () {
    if (!G.boss.on() || !G.S) return;
    var kind = 'house';
    UI.sheet('金手指|Golden Finger', function (b, rec) {
      b.appendChild(h('div', { class: 'card', style: { textAlign: 'center' } }, h('div', { style: { fontSize: '13px', color: 'var(--ink2)' } }, T('现金|Cash')), h('div', { style: { fontSize: '26px', fontWeight: 700 } }, G.fm(P().money))));
      var amt = h('input', { class: 'inp', type: 'number', inputmode: 'numeric', placeholder: T('输入任意金额|Enter any amount') });
      function val(i) { var v = Math.round(+i.value || 0); if (!(v > 0)) { UI.toast('请输入大于0的金额|Enter an amount above zero'); return 0; } return v; }
      b.appendChild(h('div', { class: 'label' }, T('现金|Cash')));
      b.appendChild(amt);
      b.appendChild(h('div', { class: 'sugs' }, [1e6, 1e8, 1e10].map(function (v) { return h('button', { class: 'sug', onclick: tap(function () { G.boss.addCash(v); rec.refresh(); }) }, '+' + G.fm(v)); })));
      b.appendChild(bigBtn('增加这么多|Add this much', function () { var v = val(amt); if (v) { G.boss.addCash(v); UI.toast('到账！|Done!'); rec.refresh(); } }, true));
      b.appendChild(bigBtn('把现金改成这个数|Set cash to this', function () { if (amt.value === '') { UI.toast('请输入金额|Enter an amount'); return; } G.boss.setCash(+amt.value); UI.toast('已修改|Updated'); rec.refresh(); }));
      b.appendChild(h('div', { class: 'label' }, T('添加自定义资产|Add a custom asset')));
      b.appendChild(h('div', { class: 'sugs' }, [['house', '🏠 房产|🏠 Property'], ['car', '🚗 座驾|🚗 Vehicle'], ['item', '💎 藏品|💎 Treasure']].map(function (k) { return h('button', { class: 'sug', style: k[0] === kind ? { fontWeight: 700, outline: '2px solid var(--red)' } : null, onclick: tap(function () { kind = k[0]; rec.refresh(); }) }, T(k[1])); })));
      var name = h('input', { class: 'inp', maxlength: 30, placeholder: T('名字，比如“月球别墅”|Name, e.g. "Moon villa"') });
      var worth = h('input', { class: 'inp', type: 'number', inputmode: 'numeric', placeholder: T('价值|Value'), style: { marginTop: '8px' } });
      b.appendChild(name); b.appendChild(worth);
      b.appendChild(bigBtn('添加资产|Add asset', function () { var v = val(worth); if (v && G.boss.addAsset(kind, name.value, v)) { UI.toast('已添加到“财产”|Added to Assets'); rec.refresh(); } }, true));
      if (G.S.assets.debt.length) b.appendChild(bigBtn('一键清空债务|Clear all debts', function () { G.boss.clearDebt(); rec.refresh(); }));
    }).noAuto = true;
  };

  /* ---------- secrets ---------- */
  UI.secretsPage = function () {
    if (!G.S || P().age < 18) return;
    var all = G.boss.on(), D = G.drama;
    if (all) D.ensureAll();
    UI.sheet('秘密关系网|Secrets', function (b, rec) {
      function person(x, sub, onTap) { b.appendChild(row(face(x), x.name, sub, onTap)); }
      function info(x) { return G.L('{r} · {a}岁 · {j}|{r} · {a} · {j}', { r: N.relName(x), a: N.age(x), j: x.job }); }
      D.targets().forEach(function (t) {
        var L = D.thirds(t).filter(function (x) { return all || x.found; });
        b.appendChild(h('div', { class: 'grp' }, T(G.L('{r} {n}|{r} {n}', { r: N.relName(t), n: t.name }))));
        if (!L.length) b.appendChild(h('div', { class: 'empty' }, T(all ? '目前没有小三小四。|No side lovers right now.' : '暂时没发现什么。|Nothing discovered yet.')));
        L.forEach(function (x) { person(x, info(x), async function () { await D.handle(x); rec.refresh(); }); });
      });
      b.appendChild(h('div', { class: 'grp' }, T('我的小三小四|My side lovers')));
      var A = D.affairs();
      if (!A.length) b.appendChild(h('div', { class: 'empty' }, T('没有。有对象时可以去“活动 → 社交恋爱”认识。|None. With a partner, try Activities → Social & Romance.')));
      A.forEach(function (x) { person(x, info(x), async function () { await UI.profile(x); rec.refresh(); }); });
    });
  };

  /* ---------- the town ---------- */
  UI.folkPage = function () {
    if (!G.S) return;
    var F = G.folk, W = F.ensure(), tab = 'feed', filter = 'peer';
    UI.sheet('人间百态|The Town', function (b, rec) {
      function chips(list, cur, set) { return h('div', { class: 'sugs' }, list.map(function (x) { return h('button', { class: 'sug', style: x[0] === cur ? { fontWeight: 700, outline: '2px solid var(--red)' } : null, onclick: tap(function () { set(x[0]); rec.refresh(); }) }, T(x[1])); })); }
      b.appendChild(chips([['feed', '📰 动态|📰 News'], ['people', '👥 100位居民|👥 100 people']], tab, function (v) { tab = v; }));
      if (tab === 'feed') {
        if (!W.feed.length) b.appendChild(h('div', { class: 'empty' }, T('过一年再来看看，大家都会做出自己的决定。|Come back next year: everyone makes their own choices.')));
        W.feed.slice(-60).reverse().forEach(function (e) { var r = F.get(e.id); b.appendChild(row(r ? face(look(r)) : '🕯️', G.L('{y}年|{y}', { y: G.numEn(e.y) }), e.t, function () { if (r) card(r, rec); })); });
        return;
      }
      b.appendChild(chips([['peer', '同龄|My age'], ['single', '单身|Single'], ['known', '认识的|Known'], ['all', '全部|All']], filter, function (v) { filter = v; }));
      var L = W.list.filter(function (r) { var a = F.age(r); return filter === 'peer' ? Math.abs(a - P().age) <= 5 : filter === 'single' ? a >= 18 && P().age >= 18 && !r.mate && !r.wed : filter === 'known' ? !!F.npc(r) : true; });
      if (!L.length) b.appendChild(h('div', { class: 'empty' }, T('没有符合条件的人。|No one matches.')));
      L.forEach(function (r) { b.appendChild(row(face(look(r)), r.name, G.L('{a}岁 · {j} · {g}|{a} · {j} · {g}', { a: F.age(r), j: r.job, g: F.GOALS[r.goal] }), function () { card(r, rec); }, F.npc(r) ? h('div', { class: 'rt' }, h('span', { class: 'chip' }, T('认识|Known'))) : null)); });
    });
  };
  function look(r) { return G.folk.npc(r) || { id: 'f' + r.id, name: r.name, g: r.g, by: r.by, av: r.av, looks: r.looks, skin: G.N.skinFor(P().country), c: P().country, pers: r.pers, job: r.job, alive: true, tags: [] }; }
  function card(r, rec) {
    var F = G.folk, n = F.npc(r), mate = r.mate && F.get(r.mate);
    var body = h('div', null,
      h('div', { class: 'prof' }, face(look(r)), h('div', null, h('div', { class: 'nm' }, T(r.name)), h('div', { class: 'rl' }, (r.g === 'm' ? '♂ ' : '♀ ') + T('{a}岁|age {a}', { a: F.age(r) }) + ' · ' + T(r.job)))),
      h('div', { class: 'txt', style: { fontSize: '14px', margin: '8px 0' } }, T('性格：|Personality: ') + T(G.PERS[r.pers].n) + ' · ' + T(F.GOALS[r.goal])),
      F.age(r) >= 18 ? h('div', { class: 'txt', style: { fontSize: '14px' } }, T(mate ? G.L(r.wed ? '配偶：{m}|Married to {m}' : '恋人：{m}|Dating {m}', { m: mate.name }) : r.wed ? '已婚|Married' : '单身|Single') + (r.kids ? ' · ' + T('{k}个孩子|{k} children', { k: r.kids }) : '')) : null,
      h('div', { class: 'label' }, T('做过的决定|Recent decisions')),
      r.mem.length ? r.mem.slice().reverse().map(function (m) { return h('div', { class: 'txt', style: { fontSize: '13px', marginBottom: '4px' } }, m.y + ' · ' + T(m.t)); }) : h('div', { class: 'empty' }, T('还没有。|Nothing yet.')));
    var md = UI.modal({ title: r.name, body: body, close: true, foot: [h('button', { class: 'opt solid', onclick: tap(async function () {
      if (!n) {
        if (P().energy < 10) { UI.toast('体力不够了|Out of energy'); return; }
        P().energy -= 10; n = F.acquaint(r); UI.toast(G.L('你认识了{n}。|You got to know {n}.', { n: n.name })); G.save('auto');
      }
      md.close(); await UI.profile(n); rec.refresh();
    }) }, T(n ? '打开资料|Open profile' : '去认识 ⚡10|Get to know ⚡10'))] });
  }

  /* ---------- entry points ---------- */
  function redeemRow() {
    return row('🎁', '输入兑换码|Redeem a Code', '兑换成功后可自定义资产|Unlocks custom assets', async function () {
      var t = await UI.input({ title: G.L('输入兑换码|Enter a Code') }); if (!t) return;
      var r = G.vip.redeem(String(t).split('|')[0]);
      if (!r.ok) { UI.toast(r.msg); return; }
      UI.toast(G.L('兑换成功！在“财产”页使用|Redeemed! Use it on the Assets page')); if (r.boss && G.S && !G.S.dead) UI.bossPage();
    });
  }
  var sheet0 = UI.sheet;
  UI.sheet = function (title, build, opts) {
    var extra = title === '关系|Relationships' ? function () {
      var out = [];
      if (0) out.push(row('🕵️', '秘密关系网|Secrets', '父母、对象和自己的小三小四|Side lovers: parents, partner and you', function () { UI.secretsPage(); }));
      return out;
    } : title === '资产|Assets' ? function () {
      return G.boss.on() ? [row('💳', '金手指：自定义资产|Golden finger: custom assets', null, function () { UI.bossPage(); })]
        : [redeemRow()];
    } : title === '设置|Settings' ? function () {
      return G.boss.on() ? [] : [redeemRow()];
    } : null;
    if (extra) { var b0 = build; build = function (b, rec) { b0(b, rec); var first = b.firstChild; extra().forEach(function (el) { b.insertBefore(el, first); }); }; }
    return sheet0.call(this, title, build, opts);
  };
})();
