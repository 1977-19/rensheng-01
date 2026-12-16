/* 动漫头像：来自 web/avatars 文件夹，自动按性别和颜值档位分配；NPC 可手动换。 */
(function () {
  'use strict';
  // 头像文件放在 web/avatars/{m,f}/{top,mid,low}/ 里（top=很好看，mid=普通，low=不太好看），打包时自动收录。
  var PHOTOS = (G.AVATAR_FILES || []).map(function (a, i) { return { id: a.id, g: a.g, tier: a.tier, src: a.src }; });
  G.PHOTOS = PHOTOS;
  function byId(id) { return PHOTOS.filter(function (x) { return x.id === id; })[0]; }
  function tierOf(looks) { return looks >= 80 ? 'top' : looks >= 45 ? 'mid' : 'low'; }
  function draw(ph) { return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><image href="' + ph.src + '" width="100" height="100" preserveAspectRatio="xMidYMid slice"/></svg>'; }
  // automatic portrait: adults in the prime of life whose gender and looks tier have pictures
  function auto(x, g, age, looks, seed) {
    if (age < 14 || age > 65 || looks == null) return null;
    var L = PHOTOS.filter(function (p) { return p.g === g && p.tier === tierOf(looks); });
    return L.length ? L[Math.abs(G.hash(String(seed))) % L.length] : null;
  }
  var of0 = G.avatarOf;
  G.avatarOf = function (x) {
    if (x && x.face !== 'svg') {
      var age = G.S && x !== G.S.p && x.by != null ? G.N.age(x) : x.age;
      var looks = x.st ? x.st.looks : x.looks;
      var ph = (x.face && age >= 18 && byId(x.face)) || auto(x, x.g, age, looks, x.avSeed || x.seed || x.id || x.name);
      if (ph) return draw(ph);
    }
    return of0.apply(this, arguments);
  };

  /* choose a portrait for anyone */
  async function choose(x, age) {
    var L = PHOTOS.filter(function (p) { return p.g === x.g; });
    var items = [{ t: G.L('自动（按颜值）|Automatic'), icon: '✨', v: null }, { t: G.L('卡通头像|Drawn avatar'), icon: '🎨', v: 'svg' }]
      .concat(L.map(function (p, i) { return { t: G.L('立绘{n}|Portrait {n}', { n: i + 1 }), ic: draw(p), v: p.id }; }));
    var md, done;
    return new Promise(function (res) {
      done = function (v) { if (v !== undefined) { if (v) x.face = v; else delete x.face; G.save('auto'); G.emit('change'); } md.close(); res(); };
      var h = G.h, body = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '10px' } }, items.map(function (it) {
        return h('button', { class: 'facepick', style: { border: '2px solid ' + ((x.face || null) === it.v ? '#b3362a' : '#d8c79a'), borderRadius: '14px', padding: '6px', background: '#fff8ea' }, onclick: G.UI.tap(function () { done(it.v); }) },
          it.ic ? h('div', { style: { width: '100%', aspectRatio: '1', borderRadius: '10px', overflow: 'hidden' }, html: it.ic }) : h('div', { style: { fontSize: '34px', padding: '18px 0' } }, it.icon), h('div', { style: { fontSize: '12px' } }, G.L(it.t)));
      }));
      md = G.UI.modal({ title: G.L('选头像|Choose a Portrait'), body: body, close: true, onClose: function () { res(); } });
    });
  }
  G.chooseFace = choose;
  var acts = G.npcActs;
  G.npcActs = function (n) {
    var out = acts.apply(this, arguments) || [];
    if (n && n.alive && G.N.age(n) >= 18 && PHOTOS.some(function (p) { return p.g === n.g; })) out.push({ id: 'face', n: '换ta的头像|Change Portrait', i: '🖼️', e: 0, run: async function (k) { await choose(k || n); return 'cancel'; } });
    return out;
  };
})();
