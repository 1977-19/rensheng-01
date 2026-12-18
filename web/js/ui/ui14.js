/* Pinned contacts, restarting as a child who has passed away, and the new activity categories. */
(function () {
  'use strict';
  var UI = G.UI, N = G.N, h = G.h;

  var sheet = UI.sheet;
  UI.sheet = function (title, build) {
    var args = Array.prototype.slice.call(arguments);
    if (title === '关系|Relationships') args[1] = function (b) {
      var r = build.apply(this, arguments);
      var tops = N.all(function (n) { return n.top; });
      if (tops.length) {
        var box = document.createDocumentFragment();
        box.appendChild(h('div', { class: 'grp' }, G.T('📌 置顶|📌 Pinned')));
        tops.forEach(function (n) {
          var rowB = h('button', { class: 'row', style: 'flex:1', onclick: UI.tap(function () { UI.profile(n); }) },
            h('div', { class: 'avs', html: G.avatarOf(n) }), h('div', { class: 'tx' }, h('div', { class: 't' }, G.T(n.name)), h('div', { class: 's' }, G.T(N.relName(n)) + ' · ' + G.T('{a}岁|age {a}').replace('{a}', N.age(n)))));
          box.appendChild(h('div', { style: 'display:flex;align-items:center;gap:6px' }, rowB, h('button', { class: 'btn', style: 'white-space:nowrap;padding:6px 10px', onclick: UI.tap(function () { n.top = 0; G.save('auto'); G.emit('change'); UI.toast(G.L('已取消置顶|Unpinned')); }) }, G.T('📌✖'))));
        });
        b.insertBefore(box, b.firstChild);
      }
      return r;
    };
    return sheet.apply(this, args);
  };

  // the estate may also go to a son or daughter who died: that life starts again from age one
  var compute = G.ending.compute;
  G.ending.compute = function () {
    var d = compute.apply(this, arguments);
    d.heirs = d.heirs || [];
    N.all(function (n) { return n.rel === 'child'; }).forEach(function (k) {
      if (k.alive || d.heirs.some(function (x) { return x.id === k.id; })) return;
      var nm = String(k.name).split('|');
      d.heirs.push({ id: k.id, name: nm[0] + '（已故·从头再来）|' + (nm[1] || nm[0]) + ' (restart from birth)', age: N.age(k), g: k.g, dead: 1 });
    });
    return d;
  };
  var choose = UI.chooseContinue;
  UI.chooseContinue = async function (kid) {
    if (kid.alive) return choose ? choose.apply(this, arguments) : (G.life.continueAs(kid), true);
    var ok = await UI.confirm('从头再来|Start Again', '回到TA出生那一年，带着遗产重新活一次。确定吗？|Go back to the year they were born and live their life again. Continue?');
    if (!ok) return false;
    kid.alive = true; kid.died = null; kid.health = 100; kid.dieY = null;
    G.life.rebirthAs(kid);
    return true;
  };

})();
