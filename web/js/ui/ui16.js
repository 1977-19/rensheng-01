/* v40 UI: choose the heir by gender (any / sons / daughters), clearly labelled. */
(function () {
  'use strict';
  var UI = G.UI, T = G.T;
  var ph = UI.pickHeir;
  if (!ph) return;
  UI.pickHeir = async function (d) {
    var L = d.heirs || [];
    var hasM = L.some(function (k) { return k.g === 'm'; }), hasF = L.some(function (k) { return k.g === 'f'; });
    if (L.length < 3 || !(hasM && hasF)) return ph.call(this, d);
    var i = await UI.pick({
      title: G.L('继承人的性别|Heir\'s Gender'),
      text: G.L('先选性别，再从名单里挑人。|Pick a gender first, then choose from the list.'),
      items: [
        { t: G.L('不限性别|Any gender'), icon: '👥', sub: G.L('{n}位候选人|{n} candidates', { n: L.length }) },
        { t: G.L('儿子 / 孙子|Sons & grandsons'), icon: '👦', sub: G.L('{n}位|{n}', { n: L.filter(function (k) { return k.g === 'm'; }).length }) },
        { t: G.L('女儿 / 孙女|Daughters & granddaughters'), icon: '👧', sub: G.L('{n}位|{n}', { n: L.filter(function (k) { return k.g === 'f'; }).length }) }
      ]
    });
    if (i < 0) return -1;
    if (i === 0) return ph.call(this, d);
    var g = i === 1 ? 'm' : 'f', sub = L.filter(function (k) { return k.g === g; });
    var j = await ph.call(this, Object.assign({}, d, { heirs: sub }));
    if (j < 0) return -1;
    return L.indexOf(sub[j]);
  };
})();
