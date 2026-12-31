/* gene5 (v3.0.92): high rank = rich kids throw themselves at you, deep
   descendants visible, grandfather stays the former player, house-buying
   cash fix, richest list +80% again, rich partners never demand a house,
   their other wives are visible, rich partners demand looks+EQ, EQ is a
   trainable stat with its own action, plus fresh story beats. */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ================= high status ================= */
  function highStatus(p) {
    p = p || P(); if (!p) return false;
    if (p.mil && p.mil.off && p.mil.rank >= 6) return true;          // 少将+
    if (p.pol && p.pol.rank >= 6) return true;                        // 总警司+
    if (p.gov && p.gov.track === 'poli' && p.gov.rank >= 5) return true; // 省长/市委书记级+
    if (p.gov && p.gov.track !== 'poli' && p.gov.rank >= 5) return true; // 副局长+
    if (G.isLeader && G.isLeader()) return true;
    return false;
  }
  G.highStatus92 = highStatus;
  function nw() { var p = P(); return G.netWorth ? G.netWorth() : (p ? p.money : 0); }
  function famW(n) { return Math.max(n.fw || 0, n.wealth || 0); }
  function richPartner(n) {
    if (!n) return false;
    if (n.rank === 'rich' || (n.tags && n.tags.indexOf('rich') >= 0)) return true;
    var fw = famW(n);
    return fw >= G.$(1e6) && fw > Math.max(nw(), G.$(2e5)) * 2;
  }
  G.richPartner92 = richPartner;

  /* gates: high status waives everything; rich partners demand looks+EQ
     (very high) but never a house */
  function richGate(n) {
    var p = P(); if (!p || !richPartner(n) || highStatus(p)) return null;
    if (nw() >= famW(n)) return null;
    var bad = [];
    if ((p.st.looks || 0) < 80) bad.push('颜值≥80（富豪要颜值很高）|looks 80+ (the rich demand great looks)');
    if ((p.st.eq || 0) < 75) bad.push('情商≥75（富豪要情商很高）|EQ 75+ (the rich demand high EQ)');
    return bad.length ? bad : null;
  }
  G.richGate92 = richGate;
  function gateText(n, bad) {
    return G.L('{n}把话说清楚了：他们不图你的房子，但颜值和情商得够——需要{bad}。这次不算成功，先把这些提上来。|{n} is clear: no house demanded, but looks and EQ must measure up — need {bad}. Not a success this time; raise those first.',
      { n: n.name, bad: bad.map(function (b) { return G.L(b); }).join('、') });
  }
  /* run inner propose/marry with gates satisfied when waived, and with a
     phantom house so no inner rule can demand a real one from a rich
     partner; everything restored afterwards */
  async function withWaiver(n, fn) {
    var p = P(), waive = highStatus(p), rich = richPartner(n);
    if (!waive && !rich) return fn();
    var st = { looks: p.st.looks, eq: p.st.eq, fame: p.st.fame }, karma = p.h && p.h.karma;
    var love = n && n.love, dummy = null;
    if (waive) { p.st.looks = 100; p.st.eq = 100; p.st.fame = 100; if (p.h) p.h.karma = Math.max(p.h.karma || 0, 50); if (n) n.love = 100; }
    if (rich && S().assets && !S().assets.houses.length) { dummy = { id: 'waiver92', k: 'waiver', n: '—', val: 0, mort: 0, live: false }; S().assets.houses.push(dummy); }
    try { return await fn(); }
    finally {
      if (waive) { p.st.looks = Math.max(st.looks, Math.min(p.st.looks, st.looks + 2)); p.st.eq = Math.max(st.eq, Math.min(p.st.eq, st.eq + 2)); p.st.fame = Math.max(st.fame, Math.min(p.st.fame, st.fame + 2)); if (p.h && karma != null) p.h.karma = karma; if (n && love != null && n.rel !== 'spouse') n.love = Math.max(love, Math.min(n.love, love + 5)); }
      if (dummy) S().assets.houses = S().assets.houses.filter(function (h) { return h !== dummy; });
    }
  }
  wrap(G.love, 'propose', function (o, a) {
    var n = a[0], bad = richGate(n);
    if (bad) { n.engaged = 0; n._marryBlock92 = gateText(n, bad); N.addLove(n, -8); G.addStat('happy', -6); G.log(n._marryBlock92 + '|' + n._marryBlock92); return false; }
    var self = this;
    return withWaiver(n, function () { return o.apply(self, a); });
  });
  wrap(G.love, 'marry', async function (o, a) {
    var n = a[0], bad = richGate(n);
    if (bad) { n.engaged = 0; n._marryBlock92 = gateText(n, bad); await G.result('婚姻|Marriage', n._marryBlock92, null, [], '💍'); N.addLove(n, -10); return false; }
    var self = this;
    return withWaiver(n, function () { return o.apply(self, a); });
  });
  if (G.rankQualifies) wrap(G, 'rankQualifies', function (o, a) {
    if (highStatus()) return true;
    return o.apply(this, a);
  });

  /* rich kids throw themselves at high rank: yearly admirers, no terms */
  G.evs([{ id: 'rank_chase92', sys: 1, title: '富二代排队倒贴|Rich Kids Queue Up', icon: '💎',
    prep: function (c) {
      var p = P(); if (!p || !highStatus(p) || N.partner() || p.jail || p.age < 20 || p.age > 70) return false;
      if ((p.flags.chase92Y || 0) > S().year - 1) return false;
      p.flags.chase92Y = S().year;
      var list = [];
      for (var i = 0; i < 3; i++) {
        var cand = N.mkRomantic({ rel: 'admirer', tags: ['rich'], love: G.ri(70, 95), aff: G.ri(60, 90) });
        if (!cand) continue;
        cand.wealth = Math.round(G.$(G.ri(3, 30) * 1e6)); cand.fw = cand.wealth;
        cand.looks = Math.max(cand.looks || 50, G.ri(75, 97)); cand.pin = 1; cand.chase92 = 1;
        list.push(cand);
      }
      if (!list.length) return false;
      c.prm.names = list.map(function (x) { return x.name; }).join('、');
      c._list = list;
      return true;
    },
    t: '你的职位摆在那里，富二代们排着队来倒贴：{names}。家里没人敢提条件——人品、房子、身家，一样都不查，只求你点头。|At your rank, rich kids queue up to throw themselves at you: {names}. No family dares set terms — no character, house or wealth checks, they only beg for your nod.',
    o: [
      { t: '挑一个顺眼的，先处着|Pick the one you like', run: function (c) { var list = c._list || [], best = list.sort(function (x, y) { return y.looks - x.looks; })[0]; if (!best) return '人太多，你摆摆手都散了。|Too many; you wave them off.'; best.rel = 'lover'; P().partner = best.id; N.addLove(best, 10); return G.L('你点了{n}，对方家里连夜备好了嫁妆/聘礼，条件一个没提。|You picked {n}; their family prepared the dowry overnight and named no terms at all.', { n: best.name }); } },
      { t: '都先留着当追求者|Keep them all as admirers', run: function () { G.addStat('fame', 2); return '你不置可否，他们更殷勤了。关系页里随时能挑。|You neither accept nor refuse; they only try harder. Pick anytime from Relationships.'; } },
      { t: '全部拒绝，清净|Refuse them all', run: function (c) { (c._list || []).forEach(function (x) { x.rel = 'ex'; }); G.addStat('happy', 3); return '你把人全打发了，耳根清净。|You send them all away. Peace and quiet.'; } }
    ] }]);

  /* ================= richest list +80% again ================= */
  if (G.rankEnsure) wrap(G, 'rankEnsure', function (o, a) {
    var r = o.apply(this, a), s = S();
    try {
      (r.rich || []).forEach(function (id) {
        var h = s.npcs[id]; if (!h) return;
        [h].concat((h.kinIds || []).map(function (k) { return s.npcs[k]; }).filter(Boolean)).forEach(function (m) {
          if (!m.boost92) { m.boost92 = 1; m.wealth = Math.round((m.wealth || 0) * 1.8); if (m.fw) m.fw = Math.round(m.fw * 1.8); }
        });
        if (h.fw) h.fw = Math.max(h.fw, h.wealth);
      });
      r.rich.sort(function (x, y) { return s.npcs[y].wealth - s.npcs[x].wealth; });
    } catch (e) { }
    return r;
  });

  /* ================= other wives visible ================= */
  function wivesOf(n) {
    if (!n || !richPartner(n)) return null;
    if (!n.wives92) {
      var count = n.others != null ? n.others : (N.age(n) >= 35 ? G.ri(0, 3) : 0);
      n.others = count; n.wives92 = [];
      var cn = ['二', '三', '四', '五'];
      for (var i = 0; i < count; i++) {
        var w = N.make({ rel: 'contact', g: n.g === 'm' ? 'f' : 'm', age: Math.max(20, N.age(n) - G.ri(2, 15)), c: n.c, aff: 40 });
        w.pin = 1; w.wifeOf92 = n.id; w.wifeNo92 = i + 2;
        n.wives92.push({ id: w.id, name: w.name, role: (n.g === 'm' ? cn[i] + '房太太|Wife No.' + (i + 2) : cn[i] + '房先生|Husband No.' + (i + 2)) });
      }
    }
    return n.wives92;
  }
  G.wives92 = wivesOf;
  wrap(G, 'npcInfo', function (o, a) {
    var rows = o.apply(this, a) || [], n = a[0];
    try {
      var w = wivesOf(n);
      if (w && w.length) rows.push(['家里几房|Households', G.L('正房之外还有：{w}|Besides the legal spouse: {w}', { w: w.map(function (x) { return G.L(x.role) + ' ' + x.name; }).join('、') })]);
      else if (w) rows.push(['家里几房|Households', G.L('只有正房，没有二房三房|Legal spouse only, no other households')]);
      if (n && n.wifeOf92 && S().npcs[n.wifeOf92]) rows.push(['身份|Status', G.L('{r}（{n}家里）|{r} (of {n}\'s household)', { r: (n.wifeNo92 === 2 ? '二房' : n.wifeNo92 === 3 ? '三房' : n.wifeNo92 + '房'), n: S().npcs[n.wifeOf92].name })]);
      var bad = richGate(n);
      if (richPartner(n)) rows.push(['在一起的条件|Terms', highStatus() ? G.L('你的职位够高：没有条件，对方倒贴|Your rank waives all terms; they pursue you') : bad ? G.L('不要求房子；还差：{b}|No house demanded; still need: {b}', { b: bad.map(function (b) { return G.L(b); }).join('、') }) : G.L('不要求房子，颜值情商已达标|No house demanded; looks and EQ pass')]);
    } catch (e) { }
    return rows;
  });

  /* ================= EQ: trainable, own action ================= */
  if (G.ACT_CATS) {
    var cat = G.ACT_CATS.filter(function (c) { return c.id === 'self' || c.id === 'life' || c.id === 'learn'; })[0] || G.ACT_CATS[0];
    if (cat && !cat.items.some(function (x) { return x.id === 'eqtrain92'; })) {
      cat.items.push({ id: 'eqtrain92', n: '练情商·人情世故|Train EQ · People Skills', i: '💬', e: 12, a: [10, 100], run: async function (a) {
        var p = P(), before = Math.round(p.st.eq || 0);
        G.dStart(); G.addStat('eq', G.ri(2, 4)); G.addStat('happy', 2); var dl = G.dEnd();
        var after = Math.round(p.st.eq || 0);
        return G.result(a.n, after > before
          ? '你陪人吃饭、听人诉苦、把话说圆了。情商 {b} → {a}。富豪看的就是这个。|You hosted, listened and smoothed things over. EQ {b} → {a} — exactly what the rich look for.'
          : '你练了一圈人情世故，情商已经到上限附近（{a}），再涨就慢了。|You practised people skills; EQ is near its ceiling ({a}) and grows slowly now.',
          { b: before, a: after }, dl, a.i);
      } });
    }
  }

  /* ================= deep descendants ================= */
  var REL92 = { 3: ['曾孙子|Great-grandson', '曾孙女|Great-granddaughter'], 4: ['玄孙子|Great-great-grandson', '玄孙女|Great-great-granddaughter'], 5: ['来孙|Descendant (5th gen)', '来孙女|Descendant (5th gen)'], 6: ['晜孙|Descendant (6th gen)', '晜孙女|Descendant (6th gen)'] };
  function deepRelName(n) {
    if (!n || !n.gen92) return null;
    var r = REL92[Math.min(6, n.gen92)];
    return n.g === 'm' ? r[0] : r[1];
  }
  wrap(N, 'relName', function (o, a) {
    var n = a[0], deep = deepRelName(n);
    if (deep && (n.rel === 'greatgrand' || n.rel === 'kin')) return deep;
    return o.apply(this, a);
  });
  function spawnDescendants(Q) {
    var s = S(), p = P(); if (!s || !p) return;
    /* grandchildren have kids -> great-grandchildren, and so on, recursively */
    var parents = N.all(function (n) {
      return n.alive && (n.rel === 'grandchild' || n.rel === 'greatgrand' || n.gen92) && N.age(n) >= 23 && N.age(n) <= 45;
    });
    parents.forEach(function (par) {
      var gen = par.rel === 'grandchild' ? 3 : (par.gen92 || 3) + 1;
      if (gen > 6) return;
      if (!par.spouseId && G.ch(.15)) {
        var sp = N.make({ rel: 'contact', g: par.g === 'm' ? 'f' : 'm', age: N.age(par) + G.ri(-3, 3), c: par.c });
        sp.pin = 1; sp.inlaw = par.id; par.spouseId = sp.id;
      }
      if (par.spouseId && G.ch(.14) && (par.kids || []).length < 3) {
        var kid = N.make({ rel: 'greatgrand', age: 0, sur: p.sur || par.sur, c: par.c, aff: 55 });
        kid.pin = 1; kid.gen92 = gen; kid.parent92 = par.id;
        par.kids = (par.kids || []).concat([kid.id]);
        var rn = deepRelName(kid);
        G.log('你有{rn}了！{par}生了{k}。|A new descendant! {par} had {k}.', { rn: rn ? rn.split('|')[0] : '后代', par: par.name, k: kid.name });
        G.addStat('happy', 6, true);
      }
    });
  }
  G.spawnDescendants92 = spawnDescendants;

  /* ================= grandfather = former player ================= */
  function fixGrand() {
    var s = S(); if (!s || !s.lineage || !s.lineage.length) return;
    var last = s.lineage[s.lineage.length - 1];
    N.rel('grand').forEach(function (n) {
      if (n.name === last.name || n.by === last.by) {
        n.formerPlayer92 = 1;
        if (!n.job || /普通人|Ordinary|退休|Retired/.test(String(n.job))) n.job = last.title || '前代家主|Former head of the family';
      }
    });
  }
  wrap(N, 'relName', function (o, a) {
    var n = a[0], r = o.apply(this, a);
    if (n && n.formerPlayer92 && n.rel === 'grand') return String(r).split('|')[0] + '（前代的你）|' + String(r).split('|').pop() + ' (the former you)';
    return r;
  });
  ['continueAs', 'continueAsGrand'].forEach(function (k) {
    if (G.life && G.life[k]) wrap(G.life, k, function (o, a) {
      var old = P(), oldName = old && old.name, oldBy = old && old.birthYear, oldTitle = G.title ? G.title() : '';
      var r = o.apply(this, a);
      try {
        N.all(function (n) { return n.name === oldName && n.by === oldBy; }).forEach(function (n) {
          n.formerPlayer92 = 1;
          if (n.rel === 'grand' || n.rel === 'father' || n.rel === 'mother') {
            if (!n.job || /普通人|Ordinary|退休|Retired|无业|Unemployed/.test(String(n.job))) n.job = oldTitle || '前代家主|Former head of the family';
          }
        });
        fixGrand();
      } catch (e) { }
      return r;
    });
  });

  /* ================= house cash fix ================= */
  if (G.money && G.money.buyHouse) wrap(G.money, 'buyHouse', function (o, a) {
    var p = P();
    if (p) p.money = Number(p.money) || 0;   // cash sometimes saved as text
    return o.apply(this, a);
  });
  if (G.money && G.money.buyCar) wrap(G.money, 'buyCar', function (o, a) { var p = P(); if (p) p.money = Number(p.money) || 0; return o.apply(this, a); });
  if (G.money && G.money.buyItem) wrap(G.money, 'buyItem', function (o, a) { var p = P(); if (p) p.money = Number(p.money) || 0; return o.apply(this, a); });

  /* ================= fresh story beats + yearly upkeep ================= */
  G.evs([
    { id: 'story92_eq', sys: 1, title: '一句话的功夫|One Well-Chosen Sentence', icon: '💬', a: [18, 80], cd: 4,
      t: '饭局上两边吵起来了，所有人都看着你。|At dinner two sides start arguing and everyone looks at you.',
      o: [
        { t: '一句玩笑把火灭了|Defuse it with a joke', run: function () { G.addStat('eq', 3); G.addStat('fame', 1); return '笑声一起，酒杯又碰上了。散场时好几个人来加你联系方式。|Laughter, glasses clink again, and several people ask for your contact.'; } },
        { t: '装没听见，低头吃菜|Pretend not to hear', run: function () { G.addStat('stress', 3); return '这顿饭吃得所有人都别扭。|An awkward meal for everyone.'; } }
      ] },
    { id: 'story92_wives', sys: 1, title: '几房太太的下午茶|Tea With the Households', icon: '🍵', a: [25, 90], cd: 5,
      prep: function (c) { var sp = N.partner(); if (!sp || !richPartner(sp)) return false; var w = wivesOf(sp); if (!w || !w.length) return false; c.prm.w = w.map(function (x) { return G.L(x.role); }).join('、'); return true; },
      t: '你被请去喝下午茶，{w}都在，笑吟吟地打量你。|You are invited to tea; {w} are all there, smiling and sizing you up.',
      o: [
        { t: '礼数周全，谁都不落下|Perfect manners, nobody slighted', run: function () { G.addStat('eq', 3); G.addStat('happy', 4); return '一圈茶喝下来，几位太太都说你懂事。|By the end, every wife calls you sensible.'; } },
        { t: '只跟正房说话|Talk only to the legal spouse', run: function () { G.addStat('stress', 5); return '茶桌上的温度肉眼可见地降了。|The temperature at the table visibly drops.'; } }
      ] },
    { id: 'story92_deep', sys: 1, title: '五世同堂|Five Generations', icon: '👨‍👩‍👧‍👦', a: [60, 110], cd: 6,
      prep: function () { return N.all(function (n) { return n.alive && n.gen92 >= 3; }).length > 0; },
      t: '曾孙辈的孩子爬到你膝盖上，喊你老祖宗。满屋子人，辈分都乱了。|A great-grandchild climbs onto your knee and calls you ancestor. The room is full; generations blur.',
      o: [
        { t: '给每个小辈发红包|Red packets for every junior', run: function (c) { var m = Math.min(Math.max(0, P().money) * .01, G.$(50000)); G.addMoney(-Math.round(m)); G.addStat('happy', 10); return '红包发了一圈，笑声能掀屋顶。|Packets all round; laughter lifts the roof.'; } },
        { t: '讲讲你年轻时候的事|Tell stories of your youth', run: function () { G.addStat('eq', 2); G.addStat('happy', 8); return '孩子们听得眼睛发亮，你的故事又活了一遍。|Bright eyes all round; your story lives again.'; } }
      ] }
  ]);
  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), s = S(), p = P(), Q = a[0];
    try {
      if (!s || s.dead || !p) return r;
      p.money = Number(p.money) || 0;
      if (p.st.eq == null) p.st.eq = 45;
      fixGrand();
      spawnDescendants(Q);
      if (Q && highStatus(p) && !N.partner() && p.age >= 20 && p.age <= 70 && G.ch(.6) && !Q.some(function (q) { return q.id === 'rank_chase92'; })) Q.push({ id: 'rank_chase92' });
      if (Q && p.age >= 18 && p.age <= 80 && G.ch(.18) && !Q.some(function (q) { return q.id === 'story92_eq'; })) Q.push({ id: 'story92_eq' });
      if (Q && G.ch(.3) && !Q.some(function (q) { return q.id === 'story92_wives'; })) Q.push({ id: 'story92_wives' });
      if (Q && p.age >= 60 && G.ch(.3) && !Q.some(function (q) { return q.id === 'story92_deep'; })) Q.push({ id: 'story92_deep' });
    } catch (e) { }
    return r;
  });
  G.on('yearend', function () { try { fixGrand(); } catch (e) { } });
})();
