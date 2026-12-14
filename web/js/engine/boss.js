/* Golden finger (redeem code): set your own cash and add your own assets */
(function () {
  'use strict';
  var B = G.boss = {};
  var MAX = 1e300;
  function num(x) { x = Math.round(Number(x)); return isFinite(x) ? x : 0; }
  B.on = function () { return !!(G.vip && G.vip.boss()); };
  /* cheated money is not "earned", so it goes straight into the wallet */
  B.addCash = function (x) { if (!B.on() || !G.S) return false; var p = G.S.p; p.money = G.clamp(p.money + num(x), -MAX, MAX); G.save('auto'); G.emit('change'); return true; };
  B.setCash = function (x) { if (!B.on() || !G.S) return false; G.S.p.money = G.clamp(num(x), 0, MAX); G.save('auto'); G.emit('change'); return true; };
  B.addAsset = function (kind, name, val) {
    if (!B.on() || !G.S) return false;
    val = G.clamp(num(val), 0, MAX); if (val <= 0) return false;
    name = String(name || '').replace(/\|/g, '').trim().slice(0, 30);
    var S = G.S, p = S.p, A = S.assets;
    var def = { house: '自定义房产|Custom property', car: '自定义座驾|Custom vehicle', item: '自定义藏品|Custom treasure' }[kind]; if (!def) return false;
    var n = name ? name + '|' + name : def;
    if (kind === 'house') {
      var live = !A.houses.some(function (x) { return x.live; });
      var rec = { id: G.uid(), k: 'custom', n: n, val: val, cost: val, mort: 0, y: S.year, city: p.city, c: p.country, school: false, live: live, rent: false };
      A.houses.push(rec); if (live) p.home = rec.id;
    } else (kind === 'car' ? A.cars : A.items).push({ id: G.uid(), k: 'custom', n: n, val: val, i: kind === 'car' ? '🚗' : '💎' });
    G.save('auto'); G.emit('change');
    return true;
  };
  B.clearDebt = function () { if (!B.on() || !G.S) return false; G.S.assets.debt = []; G.save('auto'); G.emit('change'); return true; };
})();
