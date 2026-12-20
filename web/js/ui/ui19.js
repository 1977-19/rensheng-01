/* v44 UI: the heir picker no longer asks for a gender first; the will only decides who inherits. */
(function () {
  'use strict';
  var UI = G.UI, T = G.T, S = function () { return G.S; };
  UI.pickHeir = async function (d) {
    var s = S(), L = d.heirs || [];
    if (!L.length) return -1;
    var items = L.map(function (k) {
      var n = s.npcs[k.id], bits = [T('{a}岁|age {a}', { a: k.age })];
      if (n) { if (n.job) bits.push(T(n.job)); bits.push(T('好感|Affection') + ' ' + Math.round(n.aff || 0)); if (n.wealth > 0) bits.push(G.fm(n.wealth, n.c)); }
      if (k.grand) bits.push(T('孙辈|Grandchild'));
      if (k.will) bits.push(T('📜 遗嘱指定|📜 Named in the will'));
      return { t: k.name, sub: bits.join(' · '), npc: n };
    });
    return UI.pick({ title: '选择继承人|Choose an Heir', text: G.L('遗嘱只决定财产归谁，不限男女。你可以作为任何一个子女或孙辈继续人生。|The will only decides the estate — no gender rules. You can live on as any child or grandchild.'), items: items });
  };
  // final pass: merge duplicate temper rows (incl. the upbringing row) and duplicate allowance rows
  var ni19 = G.npcInfo;
  if (ni19 && G.fixInfoRows) G.npcInfo = function (n) { return G.fixInfoRows(n, ni19.apply(this, arguments)); };
})();
