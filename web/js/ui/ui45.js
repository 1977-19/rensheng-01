/* v3.0.77 大改版 UI：挑战 / 图鉴 / 轮回商店 / 结局多维卡 / 名场面分享卡 */
(function () {
  'use strict';
  var h = G.h, UI = G.UI, T = UI.T, tap = UI.tap, V = G.v45;
  function bar(pct, color) {
    return h('div', { class: 'pbar', style: { flex: 1 } }, h('i', { style: { width: Math.max(0, Math.min(100, pct)) + '%', background: color || 'var(--red)' } }));
  }
  function row(ic, title, sub, right, onclick) {
    return h('button', { class: 'row', style: { width: '100%', textAlign: 'left' }, onclick: onclick ? tap(onclick) : null },
      h('div', { class: 'ic' }, ic),
      h('div', { class: 'tx' }, h('div', { class: 't' }, title), sub ? h('div', { class: 's wrap' }, sub) : null),
      right ? h('div', { class: 'rt' }, right) : null);
  }

  /* ===================== 人生挑战 ===================== */
  UI.challengePage = function () {
    UI.sheet('🎯 人生挑战|🎯 Life Challenges', function (b, rec) {
      var m = V.meta(), inLife = !!(G.S && !G.S.dead);
      b.appendChild(h('p', { style: { fontSize: '13.5px', color: 'var(--ink2)', margin: '2px 2px 10px' } },
        T('选一个挑战开始新的人生，达成目标奖励轮回点。挑战进度会在人生中实时显示。|Pick a challenge and start a new life; completing it earns rebirth points. Progress is tracked live.')));
      if (inLife && G.S.chal) {
        var cur = V.CHAL[G.S.chal];
        b.appendChild(h('div', { class: 'card' }, h('h5', null, T('本世挑战|Current challenge')),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } }, h('span', { style: { fontSize: '22px' } }, cur.i),
            h('div', { style: { flex: 1 } }, h('b', null, T(cur.n)), h('div', { style: { fontSize: '12.5px', color: 'var(--ink2)' } }, T(cur.d))),
            h('b', { class: 'redpen' }, G.S.chalDone ? T('已完成 ✓|Done ✓') : Math.round(V.chalPct(cur.id)) + '%')),
          h('div', { style: { display: 'flex', marginTop: '8px' } }, bar(V.chalPct(cur.id)))));
      }
      V.CHALLENGES.forEach(function (c) {
        var r = m.chal[c.id] || { done: 0, best: 0 };
        var sub = T(c.d) + ' · ' + T('奖励{k}轮回点|Reward {k} pts', { k: c.reward }) +
          (r.done ? ' · ' + T('已完成{n}次|Completed {n}×', { n: r.done }) : r.best ? ' · ' + T('最佳进度{p}%|Best {p}%', { p: r.best }) : '');
        b.appendChild(row(c.i, T(c.n) + (r.done ? ' ✓' : ''), sub,
          inLife ? null : h('span', { class: 'chip e' }, T('开始|Start')),
          inLife ? null : function () {
            var go = function () { m.nextChal = c.id; G.saveMeta(); UI.closeAllSheets(); UI.wizard(); };
            var auto = G.slotInfo('auto');
            if (auto && !auto.dead) UI.confirm('开始挑战|Start Challenge', '当前的自动存档会被覆盖，确定吗？（可以先手动存档）|Your autosave will be overwritten. Continue? (You can save manually first.)').then(function (ok) { if (ok) go(); });
            else go();
          }));
      });
    });
  };

  /* ===================== 图鉴 ===================== */
  function dexSection(b, title, got, total, chips) {
    b.appendChild(h('div', { class: 'grp' }, T(title) + '  ' + got + ' / ' + total));
    b.appendChild(h('div', { class: 'card' },
      h('div', { style: { display: 'flex', marginBottom: '8px' } }, bar(total ? got / total * 100 : 0)),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }, chips)));
  }
  function chip(text, on) {
    return h('span', { class: 'chip' + (on ? ' e' : ''), style: on ? null : { opacity: .45 } }, on ? text : '？？？');
  }
  UI.dexPage = function () {
    UI.sheet('📖 人生图鉴|📖 Life Collection', function (b) {
      var m = V.meta(), dex = m.dex;
      var achGot = G.ACH.filter(function (a) { return G.meta.ach[a.id]; }).length;
      b.appendChild(row('🏆', T('成就|Achievements') + '  ' + achGot + ' / ' + G.ACH.length, T('点开看全部成就|Tap to see all achievements'), '›', function () { UI.achievements(); }));
      var chalGot = V.CHALLENGES.filter(function (c) { return m.chal[c.id] && m.chal[c.id].done; }).length;
      dexSection(b, '🎯 挑战|🎯 Challenges', chalGot, V.CHALLENGES.length,
        V.CHALLENGES.map(function (c) { return chip(c.i + ' ' + T(c.n), !!(m.chal[c.id] && m.chal[c.id].done)); }));
      var titleKeys = Object.keys(dex.titles);
      b.appendChild(h('div', { class: 'grp' }, T('🪦 结局称号|🪦 Ending Titles') + '  ' + T('已收集{n}种|{n} collected', { n: titleKeys.length })));
      b.appendChild(h('div', { class: 'card' },
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } },
          titleKeys.length ? titleKeys.map(function (t) { return chip(T(t) + (dex.titles[t] > 1 ? ' ×' + dex.titles[t] : ''), true); })
                           : [h('span', { style: { color: 'var(--ink2)', fontSize: '13px' } }, T('还没有结局称号，去活完一段人生吧。|No ending titles yet — go finish a life.'))]),
        h('div', { style: { fontSize: '12px', color: 'var(--ink2)', marginTop: '8px' } }, T('还有很多隐藏称号等你解锁……|Many hidden titles still await…'))));
      var talGot = G.TALENTS.filter(function (t) { return dex.talents[t.id]; }).length;
      dexSection(b, '✨ 天赋|✨ Talents', talGot, G.TALENTS.length,
        G.TALENTS.map(function (t) { return chip(T(t.n), !!dex.talents[t.id]); }));
      var orgGot = G.ORIGINS.filter(function (o) { return dex.origins[o.id]; }).length;
      dexSection(b, '👶 出身|👶 Backgrounds', orgGot, G.ORIGINS.length,
        G.ORIGINS.map(function (o) { return chip(T(o.n), !!dex.origins[o.id]); }));
      var grades = ['S', 'A', 'B', 'C', 'D'].map(function (g) { return g + ' × ' + (dex.grades[g] || 0); }).join(' · ');
      b.appendChild(h('div', { class: 'grp' }, T('🎓 评级分布|🎓 Grade History')));
      b.appendChild(h('div', { class: 'card', style: { textAlign: 'center', fontFamily: 'var(--serif)', fontSize: '16px' } }, grades));
    });
  };

  /* ===================== 轮回商店 ===================== */
  UI.karmaPage = function () {
    UI.sheet('🔮 轮回|🔮 Rebirth', function (b, rec) {
      var m = V.meta();
      b.appendChild(h('div', { class: 'card', style: { textAlign: 'center' } },
        h('div', { style: { fontSize: '34px' } }, '🔮'),
        h('div', { style: { fontFamily: 'var(--serif)', fontSize: '24px', fontWeight: 700 } }, T('{n} 轮回点|{n} rebirth points', { n: m.karma })),
        h('div', { style: { fontSize: '12.5px', color: 'var(--ink2)' } }, T('每段人生结束按评级获得（D5/C10/B20/A35/S60），完成挑战另有奖励。|Earned at each life\'s end by grade (D5/C10/B20/A35/S60), plus challenge rewards.'))));
      b.appendChild(h('div', { class: 'grp' }, T('🧬 天赋继承|🧬 Talent Inheritance')));
      b.appendChild(h('div', { class: 'card' }, h('div', { style: { fontSize: '14px' } },
        m.inherit && G.TALENT[m.inherit]
          ? T('下一世将继承天赋「{n}」（成为第4个天赋）。在结局页可以重新选择。|Next life inherits "{n}" as a 4th talent. You can re-pick on the ending screen.', { n: G.TALENT[m.inherit].n })
          : T('还没有选定继承的天赋。人生结束时，在结局页从本世天赋里挑一个带到下一世。|No talent chosen yet. At a life\'s end, pick one of its talents on the ending screen to carry over.'))));
      b.appendChild(h('div', { class: 'grp' }, T('🧧 轮回加成（下一世生效）|🧧 Rebirth Boosts (next life)')));
      if (m.boosts.length) b.appendChild(h('p', { style: { fontSize: '13px', color: 'var(--ink2)', margin: '2px 2px 8px' } },
        T('已购买待生效：{x}|Purchased, pending: {x}', { x: m.boosts.map(function (id) { return T(V.BOOST[id].n); }).join('、') })));
      V.BOOSTS.forEach(function (bst) {
        var can = m.karma >= bst.cost;
        b.appendChild(row(bst.i, T(bst.n), T(bst.d),
          h('span', { class: 'chip' + (can ? ' e' : ''), style: can ? null : { opacity: .5 } }, bst.cost + T('点| pts')),
          function () {
            if (!can) { UI.toast('轮回点不够哦|Not enough rebirth points'); return; }
            if (V.buyBoost(bst.id)) { UI.toast(G.L('已购买：{n}，下一世生效|Purchased: {n}, applies next life', { n: bst.n })); rec.refresh(); }
          }));
      });
    });
  };

  /* ===================== 名场面分享卡 ===================== */
  UI.shareCard = function (d) {
    var lines = [
      '《我的一生》' + T(d.lifeTitle || d.title),
      T(d.name) + ' ' + d.by + '–' + d.dy + ' · ' + T('享年{a}岁|aged {a}', { a: d.age }),
      T('评级|Grade') + ' ' + d.grade + ' · ' + d.score + T('分| pts') + ' · ' + T(d.rarity || ''),
      '“' + T(d.epitaph) + '”'
    ];
    if (d.timeline && d.timeline.length) {
      lines.push(T('— 人生转折点 —|— Turning points —'));
      d.timeline.slice(-5).forEach(function (x) { lines.push(T('{a}岁|Age {a}', { a: x.a }) + ' ' + T(x.t)); });
    }
    var text = lines.join('\n');
    var card = h('div', { style: { background: 'linear-gradient(160deg,#1b2850,#3a2b5c 60%,#7a2e4d)', color: '#f6f0e1', borderRadius: '16px', padding: '22px 18px', textAlign: 'center' } },
      h('div', { style: { fontSize: '12px', letterSpacing: '.3em', opacity: .8 } }, T('我 的 一 生|MY LIFE')),
      h('div', { style: { fontFamily: 'var(--serif)', fontSize: '22px', fontWeight: 700, margin: '10px 0 4px', lineHeight: 1.4 } }, T(d.lifeTitle || d.title)),
      h('div', { style: { fontSize: '13px', opacity: .9 } }, T(d.name) + ' ' + d.by + '–' + d.dy),
      h('div', { style: { fontSize: '44px', fontFamily: 'var(--serif)', fontWeight: 700, color: '#ffd98a', margin: '8px 0 0' } }, d.grade),
      h('div', { style: { fontSize: '13px' } }, d.score + T('分| pts') + ' · ' + T(d.rarity || '')),
      h('div', { style: { fontSize: '14px', marginTop: '12px', fontStyle: 'italic' } }, '“' + T(d.epitaph) + '”'),
      h('div', { style: { fontSize: '11px', opacity: .65, marginTop: '16px' } }, T('截图分享你的这一生 📸|Screenshot to share this life 📸')));
    var md = UI.modal({ title: T('📸 人生名场面|📸 Life Highlight'), icon: '📸', kind: 'v3', body: card, close: true,
      foot: [h('button', { class: 'opt solid', onclick: tap(function () {
        var done = function () { UI.toast('已复制，去分享吧|Copied — go share it'); };
        if (navigator.share) { navigator.share({ text: text }).catch(function () { }); }
        else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
        else done();
      }) }, T('复制分享文案|Copy share text'))] });
    return md;
  };

  /* ===================== 首页（v3.0.77 重做） ===================== */
  var CSS45 = [
    '.start.v45start{padding-top:max(18px,env(safe-area-inset-top))}',
    '.start.v45start .title{position:relative}',
    '.start.v45start .title::after{content:"人生";position:absolute;right:2px;top:-4px;background:var(--red,#b3402f);color:#fff7e8;font-family:var(--serif);font-size:12px;font-weight:700;letter-spacing:.18em;padding:5px 4px 5px 7px;border-radius:4px;transform:rotate(5deg);box-shadow:0 2px 5px rgba(0,0,0,.22)}',
    '.start.v45start .hero{height:212px;border-radius:24px;border-width:2px;box-shadow:0 10px 26px rgba(60,35,15,.20),0 3px 0 rgba(0,0,0,.12)}',
    '.start.v45start .hero .hav{width:58px;height:58px;border-radius:18px}',
    '.v45tag{text-align:center;font-family:var(--serif);font-size:15.5px;letter-spacing:.14em;color:var(--ink);margin:2px 0 4px}',
    '.v45tag small{display:block;font-size:12px;letter-spacing:.06em;color:var(--ink2);margin-top:3px;font-family:inherit}',
    '.v45chips{display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin:8px auto 14px;max-width:370px}',
    '.v45chips span{font-size:12px;font-weight:700;color:var(--ink);background:var(--paper,#fff8ea);border:1.5px solid var(--brown,#8a6a4a);border-radius:999px;padding:4px 11px;box-shadow:0 2px 0 rgba(0,0,0,.10)}',
    '.v45chips b{color:var(--red,#b3402f)}',
    '.start.v45start .btns{gap:10px}',
    '.start.v45start .btns .big{border-radius:16px}',
    '.start.v45start .btns .big.solid{font-size:18px;padding-top:15px;padding-bottom:15px;letter-spacing:.05em}',
    '#v45row .big{font-size:14.5px;padding-top:11px;padding-bottom:11px}',
    '.start.v45start .foot-note{opacity:.75}'
  ].join('\n');
  function injectCss45() {
    if (document.getElementById('v45css')) return;
    var st = document.createElement('style'); st.id = 'v45css'; st.textContent = CSS45;
    document.head.appendChild(st);
  }
  var start0 = UI.start;
  UI.start = function () {
    var r = start0.apply(this, arguments);
    try {
      injectCss45();
      var root = document.querySelector('.start');
      if (root) root.classList.add('v45start');
      var btns = document.querySelector('.start .btns');
      var m = V.meta();
      if (btns && !document.getElementById('v45tag')) {
        var lives = (G.meta.stats && G.meta.stats.lives) || 0;
        var achN = Object.keys(G.meta.ach || {}).length;
        var chalN = Object.keys(m.chal || {}).filter(function (k) { return m.chal[k].done; }).length;
        var head = h('div', { id: 'v45tag' },
          h('div', { class: 'v45tag' }, T('从出生到白头，把这一生过成自己的故事|From first breath to grey hair — live a life that is yours'),
            h('small', null, T('抽天赋 · 选出身 · 每一年都由你决定|Draw talents, choose your origins, decide every year'))),
          h('div', { class: 'v45chips' },
            h('span', null, '🌱 ', T('已度过|'), h('b', null, ' ' + lives + ' '), T('段人生|lives lived')),
            h('span', null, '🏅 ', T('成就|Achievements'), h('b', null, ' ' + achN)),
            h('span', null, '🎯 ', T('挑战|Challenges'), h('b', null, ' ' + chalN + '/' + V.CHALLENGES.length)),
            h('span', null, '🔮 ', T('轮回点|Rebirth'), h('b', null, ' ' + (m.karma || 0)))));
        btns.parentNode.insertBefore(head, btns);
      }
      if (btns && !document.getElementById('v45row')) {
        var rowEl = h('div', { class: 'small-row', id: 'v45row' },
          h('button', { class: 'big', onclick: tap(function () { UI.challengePage(); }) }, T('🎯 挑战|🎯 Challenges')),
          h('button', { class: 'big', onclick: tap(function () { UI.dexPage(); }) }, T('📖 图鉴|📖 Collection')),
          h('button', { class: 'big', onclick: tap(function () { UI.karmaPage(); }) }, T('🔮 轮回|🔮 Rebirth') + (m.karma ? ' · ' + m.karma : '')));
        btns.appendChild(rowEl);
      }
    } catch (e) { }
    return r;
  };

  /* ===================== 人生中入口（挑战进度） ===================== */
  function injectPill() {
    try {
      if (!G.S || G.S.dead) return;
      var pills = document.querySelector('.deskbar .pills');
      if (!pills || document.getElementById('v45pill')) return;
      var label = G.S.chal ? '🎯 ' + (G.S.chalDone ? '✓' : Math.round(V.chalPct(G.S.chal)) + '%') : '📖';
      var btn = h('button', { class: 'pill', id: 'v45pill', style: { width: 'auto', padding: '0 10px', fontSize: '13px', fontWeight: 700 },
        onclick: tap(function () { if (G.S && G.S.chal) UI.challengePage(); else UI.dexPage(); }) }, label);
      pills.insertBefore(btn, pills.firstChild);
    } catch (e) { }
  }
  var main0 = UI.main;
  UI.main = function () { var r = main0.apply(this, arguments); setTimeout(injectPill, 0); return r; };
  G.on('change', function () { setTimeout(injectPill, 0); });

  /* ===================== 结局页：多维评级 + 挑战结果 + 天赋继承 + 分享 ===================== */
  var ending0 = UI.ending;
  UI.ending = function (d) {
    var r = ending0.apply(this, arguments);
    try {
      var sb = document.querySelector('.sb');
      if (!sb || !d.dims) return r;
      var card = h('div', { class: 'card' }, h('h5', null, T('人生多维评级|Life in Six Dimensions')));
      card.appendChild(h('div', { style: { textAlign: 'center', marginBottom: '8px' } },
        h('div', { style: { fontFamily: 'var(--serif)', fontSize: '18px', fontWeight: 700 } }, '《' + T(d.lifeTitle || d.title) + '》'),
        h('div', { style: { fontSize: '13px', color: 'var(--ink2)' } }, T(d.rarity || '') +
          (d.karmaGain ? ' · ' + T('获得{k}轮回点|+{k} rebirth points', { k: d.karmaGain }) : ''))));
      d.dims.forEach(function (x) {
        card.appendChild(h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', margin: '5px 0', fontSize: '13px' } },
          h('span', { style: { width: '64px', textAlign: 'right', color: 'var(--ink2)' } }, T(x.k)), bar(x.v), h('b', { class: 'num', style: { width: '30px' } }, x.v)));
      });
      if (d.chal && V.CHAL[d.chal.id]) {
        card.appendChild(h('div', { style: { marginTop: '10px', fontSize: '14px', textAlign: 'center' } },
          (d.chal.done ? '🎯 ' + T('挑战「{n}」完成！|Challenge "{n}" complete!', { n: V.CHAL[d.chal.id].n })
                       : '🎯 ' + T('挑战「{n}」进度{p}%，差一点点。|Challenge "{n}": {p}% — so close.', { n: V.CHAL[d.chal.id].n, p: d.chal.pct }))));
      }
      // 天赋继承选择
      var talents = (G.S.p.talents || []).filter(function (t) { return G.TALENT[t]; });
      if (talents.length) {
        var m = V.meta();
        var pickWrap = h('div', { style: { marginTop: '12px' } },
          h('div', { style: { fontSize: '13.5px', fontWeight: 700, marginBottom: '6px' } }, T('🧬 选一个天赋带到下一世|🧬 Carry one talent into the next life')));
        var chips = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } });
        talents.forEach(function (t) {
          var on = m.inherit === t;
          chips.appendChild(h('button', { class: 'chip' + (on ? ' e' : ''), style: { padding: '7px 12px', fontSize: '13.5px' },
            onclick: tap(function () {
              m.inherit = on ? null : t; G.saveMeta();
              UI.toast(on ? '已取消继承|Inheritance cleared' : G.L('下一世将继承「{n}」|Next life inherits "{n}"', { n: G.TALENT[t].n }));
              UI.ending(d);
            }) }, (on ? '✓ ' : '') + T(G.TALENT[t].n)));
        });
        pickWrap.appendChild(chips);
        card.appendChild(pickWrap);
      }
      card.appendChild(h('button', { class: 'big', style: { width: '100%', marginTop: '12px' },
        onclick: tap(function () { UI.shareCard(d); }) }, T('📸 生成人生名场面卡|📸 Make a highlight card')));
      // 插到按钮组之前
      var last = sb.lastElementChild;
      if (last) sb.insertBefore(card, last); else sb.appendChild(card);
    } catch (e) { }
    return r;
  };
})();
