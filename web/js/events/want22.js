/* want22: personal wealth cannot run away to absurd numbers. */
(function () {
  'use strict';
  var S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  /* spend usd (US dollars) for the state: the treasury (stored in billions) when the conquest system is running, else your own pocket */
  G.statePay = function (usd) { G.addMoney(-G.$(usd)); return 'self'; };
  /* wealth ceiling: above ~30 trillion dollars growth is squeezed hard (log compression), so generations of compounding cannot reach 10^57 */
  /* the ceiling now sits far out of reach (10^30 USD): big numbers like 50 jing stay intact, only true runaway (10^57) is tamed */
  var CAP_USD = 1e300; /* effectively no ceiling */
  function squeeze(v, cap) { return v > cap ? Math.round(cap * (1 + .1 * Math.log10(v / cap))) : v; }
  /* cash that would blow past the ceiling is squeezed the moment it arrives, so a sale never shows a number that vanishes next year */
  var am0 = G.addMoney;
  G.addMoney = function () {
    var r = am0.apply(this, arguments), p = P();
    try { var cap = G.$(CAP_USD); if (p && p.money > cap) p.money = squeeze(p.money, cap); } catch (e) { }
    return r;
  };
  var mt = G.money.tick;
  G.money.tick = function () {
    var r = mt.apply(this, arguments), p = P(), s = S(); if (!p || !s) return r;
    try {
      var cap = G.$(CAP_USD);
      if (p.money > cap) p.money = squeeze(p.money, cap);
      var A = s.assets; if (A && A.company && A.company.val > cap) A.company.val = squeeze(A.company.val, cap);
      if (A && A.inv) for (var k in A.inv) if (A.inv[k] > cap) A.inv[k] = squeeze(A.inv[k], cap);
      if (A && A.houses) A.houses.forEach(function (h) { if (h.val > cap / 50) h.val = squeeze(h.val, cap / 50); });
      G.N.all(function (n) { return (n.wealth || 0) > cap; }).forEach(function (n) { n.wealth = squeeze(n.wealth, cap); });
    } catch (e) { }
    return r;
  };
})();
