/* want22: public spending of a head of state comes out of the national treasury, and personal wealth cannot run away to absurd numbers. */
(function () {
  'use strict';
  var S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  /* spend usd (US dollars) for the state: the treasury (stored in billions) when the conquest system is running, else your own pocket */
  G.statePay = function (usd) {
    try { var c = G.conq && G.conq.state && G.conq.state(); if (c && G.conq.isRuler && G.conq.isRuler()) { c.treasury = Math.max(-2000, Math.round((c.treasury - usd / 1e9) * 100) / 100); return 'state'; } } catch (e) { }
    G.addMoney(-G.$(usd)); return 'self';
  };
  /* wealth ceiling: above ~30 trillion dollars growth is squeezed hard (log compression), so generations of compounding cannot reach 10^57 */
  function squeeze(v, cap) { return v > cap ? Math.round(cap * (1 + .1 * Math.log10(v / cap))) : v; }
  var mt = G.money.tick;
  G.money.tick = function () {
    var r = mt.apply(this, arguments), p = P(), s = S(); if (!p || !s) return r;
    try {
      var cap = G.$(3e13);
      if (p.money > cap) p.money = squeeze(p.money, cap);
      var A = s.assets; if (A && A.inv) for (var k in A.inv) if (A.inv[k] > cap) A.inv[k] = squeeze(A.inv[k], cap);
      if (A && A.houses) A.houses.forEach(function (h) { if (h.val > cap / 50) h.val = squeeze(h.val, cap / 50); });
      G.N.all(function (n) { return (n.wealth || 0) > cap; }).forEach(function (n) { n.wealth = squeeze(n.wealth, cap); });
    } catch (e) { }
    return r;
  };
})();
