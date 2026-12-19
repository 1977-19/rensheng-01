/* 关系页重新排版（伴侣、父母、子女在前，宠物最后，表白信收在这里）＋改名改姓 */
(function () {
  'use strict';
  var UI = G.UI, N = G.N, h = G.h, tap = UI.tap, T = G.T;
  function S() { return G.S; }
  function zh(x) { return String(x || '').split('|')[0]; }

  var KEEP = { father: 1, mother: 1, stepparent: 1, birthpar: 1, child: 1, grandchild: 1, grand: 1, sibling: 1, spouse: 1 };
  var GROUPS = [
    ['💞 伴侣|💞 Partners', ['spouse', 'lover', 'affair']], ['🏮 父母|🏮 Parents', ['father', 'mother', 'stepparent', 'birthpar']], ['🧒 子女|🧒 Children', ['child']],
    ['💍 子女的另一半|💍 Children\'s partners', ['kidsp']], ['🍼 孙辈|🍼 Grandchildren', ['grandchild', 'greatgrand']], ['👫 兄弟姐妹|👫 Siblings', ['sibling']], ['👵 长辈亲戚|👵 Relatives', ['grand', 'kin', 'inlaw']],
    ['🤝 朋友|🤝 Friends', ['bestie', 'friend', 'admirer', 'crush']], ['🎒 同学同事|🎒 School & work', ['classmate', 'colleague', 'boss', 'mentor']], ['👮 警察|👮 Police', ['cop']], ['🕴️ 雇主|🕴️ Employers', ['employer']], ['🎯 暗杀目标|🎯 Targets', ['target']], ['🗂 其他|🗂 Others', null]
  ];
  function group(n) {
    if (n.rel === 'contact' && n.inlaw && S().npcs[n.inlaw] && S().npcs[n.inlaw].rel === 'child') return 3;
    for (var i = 0; i < GROUPS.length - 1; i++) if (GROUPS[i][1].indexOf(n.rel) >= 0) return i;
    return GROUPS.length - 1;
  }
  function row(n, rec) {
    var rom = n.alive && (n.rel === 'spouse' || n.rel === 'lover' || n.rel === 'affair' || n.rel === 'admirer' || n.rel === 'crush'), v = rom ? n.love : n.aff;
    return h('button', { class: 'row' + (n.alive ? '' : ' gone'), onclick: tap(async function () { if (!n.alive) { if (UI.grave) await UI.grave(n); } else await UI.profile(n); rec.refresh(); }) },
      h('div', { class: 'avwrap' }, h('div', { class: 'avs', html: G.avatarOf(n) })),
      h('div', { class: 'tx' }, h('div', { class: 't' }, T(n.name), n.trueheart ? ' 💗' : '', n.tags.length ? h('span', { class: 'chip tag' }, T({ rich: '富豪|Rich', celeb: '明星|Star', red: '权贵|Elite', royal: '王室|Royal' }[n.tags[0]] || '')) : null),
        h('div', { class: 's' }, T(N.relName(n)) + ' · ' + (n.alive ? T('{a}岁|{a}', { a: N.age(n) }) : T('已故|Deceased')) + (n.job ? ' · ' + T(n.job) : ''))),
      n.alive ? h('div', { class: 'rt' }, h('span', null, rom ? '❤️' : '🙂'), h('div', { class: 'mini' }, h('i', { class: v < 0 ? 'neg' : '', style: { width: Math.abs(v) + '%' } }))) : h('div', { class: 'rt' }, h('span', { class: 'chip' }, T('扫墓|Visit'))));
  }
  function block(b, head, rows) { b.appendChild(h('div', { class: 'grp' }, T(head) + ' ' + rows.length)); var box = h('div', { class: 'relcard' }); rows.forEach(function (r) { box.appendChild(r); }); b.appendChild(box); }

  UI.tabRelations = function () {
    UI.sheet('关系|Relationships', function (b, rec) {
      var all = N.all(function (n) { return (n.alive || KEEP[n.rel]) && !n.cut && !(n.rank && !n.met && !n.top && !n.fam) && !(n.rel === 'contact' && !n.top && !n.pin && !n.met && !(n.chat && n.chat.length) && !(n.tags && n.tags.length === 0 && false)); }), lists = GROUPS.map(function () { return []; });
      all.forEach(function (n) { lists[group(n)].push(n); });
      lists.forEach(function (list, i) {
        if (!list.length) return;
        list.sort(function (a, c) {
          return ((a.alive ? 0 : 1) - (c.alive ? 0 : 1)) || (i === 0 ? (a.rel === 'spouse' ? 1 : a.wed2 ? a.fang || 9 : 50) - (c.rel === 'spouse' ? 1 : c.wed2 ? c.fang || 9 : 50) : 0) || (i === 2 || i === 4 || i === 5 ? a.by - c.by : 0) || c.aff - a.aff;
        });
        block(b, GROUPS[i][0], list.map(function (n) { return row(n, rec); }));
      });
      var s = S(), letters = (s.inbox || []).filter(function (x) { return s.npcs[x.nid] && s.npcs[x.nid].alive; });
      if (letters.length) block(b, '💌 来信|💌 Letters', letters.map(function (x) {
        var n = s.npcs[x.nid];
        return h('button', { class: 'row', onclick: tap(async function () { await G.openLetter(x); rec.refresh(); }) }, h('div', { class: 'avs', html: G.avatarOf(n) }), h('div', { class: 'tx' }, h('div', { class: 't' }, T(n.name)), h('div', { class: 's' }, T('向你表白了，点开回复|Confessed; tap to reply'))));
      }));
      if (s.p.age >= 18 && UI.secretsPage) b.appendChild(h('button', { class: 'row', onclick: tap(function () { UI.secretsPage(); }) }, h('div', { class: 'ic' }, '🕵️'), h('div', { class: 'tx' }, h('div', { class: 't' }, T('秘密关系网|Secrets')))));
      if (UI.petSection) UI.petSection(b, rec);
      if (!all.length) b.appendChild(h('div', { class: 'empty' }, T('你还不认识任何人。|You don\'t know anyone yet.')));
    });
  };

  UI.renameDialog = function (k) {
    return new Promise(function (res) {
      var p = S().p, west = /·/.test(zh(k.name)), cul = west ? 'us' : 'cn';
      var sur0 = zh(k.sur) || (west ? zh(k.name).split('·').pop() : zh(k.name).charAt(0));
      var giv0 = zh(G.N.givOf(k.name, k.sur || sur0 + '|' + sur0)).split('·')[0];
      var sur = h('input', { class: 'inp', value: sur0, maxlength: 12 }), giv = h('input', { class: 'inp', value: giv0, maxlength: 16 });
      var prev = h('div', { class: 'txt', style: { fontSize: '20px', textAlign: 'center', margin: '8px 0' } });
      function clean(el) { return el.value.replace(/[|<>]/g, '').trim(); }
      function full() {
        var s = clean(sur) || sur0, g = clean(giv) || giv0;
        var s2 = s === zh(k.sur) ? k.sur : s + '|' + s, g2 = g === zh(k.giv) ? k.giv : g + '|' + g;
        return { sur: s2, giv: g2, name: G.mkName(cul, s2, g2, k.g) };
      }
      function show() { prev.textContent = T(full().name); }
      sur.addEventListener('input', show); giv.addEventListener('input', show);
      function chip(label, fn) { return h('button', { class: 'sug', onclick: tap(function () { fn(); show(); }) }, label); }
      var sugs = h('div', { class: 'sugs' });
      function fill() {
        sugs.textContent = '';
        var nc = west ? p.cul || cul : 'cn';
        for (var i = 0; i < 6; i++) (function (x) { sugs.appendChild(chip(T(x), function () { giv.value = T(x); })); })(G.genGiven(nc, k.g, k.by));
        sugs.appendChild(chip(T('换一批|More'), fill));
      }
      fill(); show();
      var fam = h('div', { class: 'sugs' }), seen = {};
      [[p.sur, '随我姓|My surname']].concat(G.N.rel('spouse', 'affair', 'lover').map(function (x) { return [x.sur, '随{n}姓|{n}\'s surname', x]; })).forEach(function (x) {
        var z = zh(x[0]); if (!z || seen[z]) return; seen[z] = 1;
        fam.appendChild(chip(T(G.L(x[1], x[2] ? { n: x[2].name } : {})) + '（' + z + '）', function () { sur.value = z; }));
      });
      var md, done = false;
      function end(v) { if (done) return; done = true; md.close(); res(v); }
      md = UI.modal({ title: '改名改姓|Change Name', close: true, onClose: function () { done = true; res('cancel'); },
        body: h('div', null, h('div', { class: 'txt' }, T(k.name) + ' · ' + T(k.g === 'f' ? '女|female' : '男|male')), h('div', { class: 'grp' }, T('姓|Surname')), sur, fam, h('div', { class: 'grp' }, T('名|Given name')), giv, sugs, prev),
        foot: [h('button', { class: 'opt solid', onclick: tap(function () {
          var f = full(); k.sur = f.sur; k.giv = f.giv; k.name = f.name; k.renamed = 1; G.save('auto'); G.emit('change'); UI.toast(T('改好了：|Renamed: ') + T(k.name)); end('cancel');
        }) }, T('就叫这个|Use this name'))] });
    });
  };
})();
