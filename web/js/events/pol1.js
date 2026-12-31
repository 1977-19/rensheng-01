/* pol1 — heads of state rise step by step: the one-shot "test of rule" is gone, graduates in political science
   can enter the political ladder directly in one-party / non-democratic countries (starting at the bottom rung),
   and anyone who holds supreme office draws a large yearly state allowance (so rulers are never in debt). */
(function () {
  'use strict';
  var P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ---------- no more instant crowns ---------- */
  G.ACT_CATS.forEach(function (c) { if (c.items) c.items = c.items.filter(function (it) { return it.id !== 'kq_test'; }); });

  /* ---------- political science graduates: enter the ladder from the bottom ---------- */
  function openLand(p) { var C = G.C[p.country] || {}; return !C.dem && !C.mon; }
  G.ACT_CATS.forEach(function (c) {
    var items = c.items || [], i = items.map(function (x) { return x.id; }).indexOf('civil');
    if (i < 0) return;
    items.splice(i + 1, 0, {
      id: 'pol_enter', n: '参加政治（干部选拔考试）|Enter Politics (Cadre Selection Exam)', i: '🏛️', e: 25,
      if: function () { var p = P(); return !p.gov && openLand(p) && p.edu.major === 'pol'; },
      lock: function () { var p = P(); return p.age >= 20 && p.age <= 42 && p.edu.deg >= 4 && !p.crime.rec && !p.jail ? null : G.L('需20-42岁、本科以上学历、无犯罪记录|Requires age 20-42, a degree, and a clean record'); },
      run: async function (a) {
        var p = P(), r = await G.UI.game('exam', { name: G.L(a.n) });
        var sc = r.score * .6 + p.st.smarts / 250 + p.st.eq / 400 + (p.flags.govfam ? .06 : 0) + (p.flags.redfam ? .15 : 0) + (p.st.fame >= 40 ? .04 : 0);
        if (sc > .6) {
          if (p.job) G.career.leave(); if (p.fc) p.fc = null;
          p.gov = { track: 'poli', rank: 0, yrs: 0, yr: 0, perf: 55, appr: 55, term: 0 };
          var ladder = G.poliLadder(p.country);
          G.major('通过干部选拔，出任{r}|Selected as a cadre: {r}', { r: ladder.r[0] }); G.inc('gov');
          return G.result(a.n, '你通过了层层选拔，被派到基层，从{r}做起。往后每一步都要靠政绩和民意往上走。|You passed round after round of selection and were posted to the grassroots as {r}. Every further step must be earned by results and public approval.', { r: ladder.r[0] }, [], a.i);
        }
        return G.result(a.n, '竞争太激烈，这次没被选上。明年可以再考。|The competition was fierce and you were not selected. You may try again next year.', null, [], a.i);
      }
    });
  });

  /* ---------- a ruler is never poor ---------- */
  function nationGdp(p) {
    try { var n = (G.conq.NATIONS || []).filter(function (x) { return x.id === p.country; })[0]; if (n) return n.gdp; } catch (e) { }
    return 300;
  }
  function ruler() { try { return !!(G.conq && G.conq.isRuler && G.conq.isRuler()); } catch (e) { return false; } }
  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), p = P();
    try {
      if (p && !G.S.dead && ruler()) {
        var usd = Math.max(5e6, nationGdp(p) * 1e9 * 6e-5);
        var amt = G.$(Math.round(usd * G.rf(.8, 1.3)));
        G.addMoney(amt); G.S.cnt.earned = (G.S.cnt.earned || 0) + amt;
        G.log('国家元首的专项经费与各方馈赠进了你的账户：{m}。|The head-of-state allowance and gifts from all quarters reach your accounts: {m}.', { m: G.M(amt) });
        if (p.money < 0) { p.money = G.$(2e5); G.log('国家财政替你还清了全部私债。|The state quietly settled all your private debts.'); }
        if (G.S.assets && G.S.assets.debt && G.S.assets.debt.length) G.S.assets.debt = [];
      }
    } catch (e) { }
    return r;
  });
})();
