/* want14: ancestral home, jail immunity & bail, child limits, company rescue, one monthly allowance,
   study abroad for every child, great-grandchildren, heir assessment, repeatable actions */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function fx(p) { return (G.C[p.country] && G.C[p.country].fx) || 1; }
  function nwNow() { try { return G.netWorth(); } catch (e) { return 0; } }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  var _lg = function (t, p) { return G.L(t, p); };

  /* ---------- 祖籍：传承后沿用上一世的祖籍 ---------- */
  ['continueAs', 'continueAsGrand', 'rebirthAs'].forEach(function (k) {
    wrap(G.life, k, function (o, args) {
      var old = P(), anc = old && old.anc, cr = G.life.create;
      if (anc) G.life.create = function (x) { x = x || {}; x.anc = anc; return cr.apply(this, arguments); };
      try { return o.apply(this, args); } finally { G.life.create = cr; }
    });
  });
  var ld = G.load;
  G.load = function () {
    var r = ld.apply(this, arguments), p = P();
    if (r && p) {
      if (p.flags && p.flags.ances && p.flags.ances.c && !p.flags.ancFix && G.C[p.flags.ances.c]) { p.anc = { c: p.flags.ances.c, city: p.flags.ances.city }; p.flags.ancFix = 1; }
      try { if (G.prunePeople) G.prunePeople(); } catch (e) { }
    }
    return r;
  };

  /* ---------- 不能入狱的人 ---------- */
  function immune0(p) {
    if (!p) return false; var f = p.flags || {};
    if (f.monarch) return true;
    if (p.origin === 'royal' && !f.exRoyal) return true;
    if (f.govfam || f.redfam || p.origin === 'red') return true;
    try { if (G.gov && G.gov.isTop && p.gov && G.gov.isTop()) return true; } catch (e) { }
    if (p.mil && p.mil.off && G.MIL && p.mil.rank >= G.MIL.off.length - 1) return true;
    return false;
  }
  function immune(p) { return G.jailImmune ? G.jailImmune(p) : immune0(p); }
  wrap(G.crime, 'jail', function (o, args) {
    var p = P();
    if (immune(p)) { G.log('以你的身份，没有人敢把你关进去，案子被压了下来。|With your standing, nobody dares lock you up. The case was buried.'); G.addStat('karma', -3, true); return 0; }
    return o.apply(this, args);
  });
  wrap(G.crime, 'arrest', function (o, args) {
    var p = args[0] && args[0].p;
    if (immune(p)) { G.addStat('karma', -3); return G.L('你因涉嫌{w}被调查，但以你的身份，案子悄无声息地压了下来。|You were investigated for {w}, but with your standing the case quietly disappeared.', { w: args[1] }); }
    return o.apply(this, args);
  });
  /* 赎金：按身价出狱 */
  function bailCost(p) { var left = Math.max(1, p.jail.left); return G.$(200000) * left; } // fixed price per remaining year
  G.ACT_JAIL.push({ id: 'jbail', n: '缴纳赎金出狱|Pay Bail / Ransom', i: '💰', e: 0, run: async function (a) {
    var p = P(), j = p.jail; if (!j) return 'cancel';
    var cost = bailCost(p);
    if (!(await G.UI.confirm(G.L(a.n), G.L('每剩一年刑期收取固定赎金。缴纳{m}，立刻出狱（还剩{y}年刑期），但档案上会留下记录。|A fixed ransom per remaining year. Pay {m} to walk out now ({y} years left); it stays on your record.', { m: G.M(cost), y: j.left })))) return 'cancel';
    if (!G.pay(cost)) return G.result(a.n, '你拿不出这么多现金。|You can\'t raise that much cash.', null, [], '💰');
    p.jail = null; p.crime.rec = (p.crime.rec || 0) + 1; p.flags.bailY = S().year; G.addStat('karma', -5); G.addStat('happy', 12);
    G.major('缴纳赎金出狱|Bailed out');
    return G.result(a.n, '你交了{m}，走出了监狱的大门。|You paid {m} and walked out of prison.', { m: G.M(cost) }, [], '💰');
  } });

  /* ---------- 孩子数量上限：一生最多25个，每年最多5个 ---------- */
  wrap(G.love, 'baby', async function (o, args) {
    var p = P(), Sx = S(), kids = N.all(function (k) { return k.rel === 'child'; });
    var tot = Math.max(Sx.cnt.kids || 0, kids.length);
    if (tot >= 25) { G.UI.toast(G.L('一个人一生最多只能有25个孩子。|One person can have at most 25 children in a lifetime.')); return null; }
    var ky = Sx.kidY && Sx.kidY.y === Sx.year ? Sx.kidY : (Sx.kidY = { y: Sx.year, n: 0 });
    if (ky.n >= 5) { G.UI.toast(G.L('一年最多只能有5个孩子。|At most 5 children can be born in one year.')); return null; }
    var r = await o.apply(this, args);
    var after = Math.max(Sx.cnt.kids || 0, N.all(function (k) { return k.rel === 'child'; }).length);
    if (after > tot) ky.n += after - tot;
    return r;
  });

  /* ---------- 公司：账上有钱就不会断裂 ---------- */
  wrap(G.biz, 'tick', function (o, args) {
    var Q = args[0], r = o.apply(this, args), co = S().assets.company, p = P();
    if (!co) return r;
    var i = -1; Q.forEach(function (e, k) { if (e && e.id === 'sys_bankrupt') i = k; });
    if (i < 0) return r;
    var rescue = Math.max(G.$(10000), Math.round(co.base * .4 - co.val));
    if (p.money >= rescue * 1.2 && rescue <= p.money * .8) {
      Q.splice(i, 1); G.addMoney(-rescue); co.val += Math.round(rescue * 1.2);
      G.log('公司资金吃紧，你从个人账户注入了{m}，渡过了难关。|The company ran short of cash; you injected {m} from your own pocket and it survived.', { m: G.M(rescue) });
    }
    return r;
  });

  /* ---------- 统一的每月零花钱 ---------- */
  function kidsAll() { return N.rel('child', 'grandchild', 'greatgrand').filter(function (k) { return k.alive; }); }
  var ALLOW_YEAR_CAP = 3e15; // 每孩每年零花钱封顶3000万亿
  function amountsM() { var p = P(); return p.allowSets || [G.$(300), G.$(1000), G.$(3000), G.$(10000), G.$(30000), G.$(100000), G.$(1000000), G.$(100000000), G.$(1e10), G.$(1e12), Math.round(ALLOW_YEAR_CAP / 12)].map(Math.round); }
  function allowM() { var p = P(); if (p.allowM == null) { p.allowM = p.yasui ? Math.round(p.yasui / 12) : (p.money > G.$(20000) ? G.$(500) : 0); } p.allowM = Math.min(p.allowM || 0, Math.round(ALLOW_YEAR_CAP / 12)); return p.allowM; }
  wrap(G, 'npcActs', function (o, args) {
    var n = args[0], out = o.apply(this, args) || [];
    out = out.filter(function (a) { return !(a.id === 'yasui' || a.id === 'allow'); });
    if (n && (n.rel === 'child' || n.rel === 'grandchild' || n.rel === 'greatgrand') && n.alive) out.push({ id: 'allowset', n: '设置每月零花钱（所有孩子）|Monthly Allowance (all kids)', i: '🪙', e: 0, run: setAllow });
    if (n && n.rel === 'child' && n.alive && !n.heir && P().flags.heirOK) { /* placeholder */ }
    return out;
  });
  async function setAllow() {
    var p = P(), sets = amountsM(), cur = allowM();
    var items = sets.map(function (v) { return { t: G.M(v) + G.L('/月|/mo'), icon: '🪙', sub: cur === v ? G.T('当前|current') : '' }; });
    items.push({ t: G.L('自己输入金额|Type an amount'), icon: '✏️' }, { t: G.L('不给了|Stop'), icon: '✖️' });
    var i = await G.UI.pick({ title: G.L('每月给每个孩子多少零花钱？|Monthly allowance for each child', {}), text: G.L('统一设置，孩子和孙辈都按这个数。每孩每年最多3000万亿封顶。天赋出众的孩子钱越多越拼，普通孩子钱太多容易被惯坏。|One amount for everyone, capped at 3,000 trillion per child per year. Gifted kids work harder with more; ordinary kids get spoiled by too much.'), items: items });
    if (i < 0) return 'cancel';
    if (i === sets.length) {
      var t = await G.UI.input({ title: G.L('每月金额|Monthly amount'), text: String(cur), def: String(cur) });
      var v = Math.round(Number(String(t || '').replace(/[^\d.]/g, ''))); if (!(v >= 0)) return 'cancel'; p.allowM = Math.min(v, Math.round(ALLOW_YEAR_CAP / 12));
    } else p.allowM = i === sets.length + 1 ? 0 : sets[i];
    p.yasui = 0; G.save('auto');
    return G.result('零花钱|Allowance', p.allowM ? '以后每月给每个孩子{m}。|Every child gets {m} a month from now on.' : '零花钱停掉了。|Allowance stopped.', { m: G.M(p.allowM) }, [], '🪙');
  }
  function parentOf(k) { var a = N.all(function (x) { return x.kids && x.kids.indexOf(k.id) >= 0; }); return a[0] || null; }
  wrap(G.family, 'tick', function (o, args) {
    var p = P(), m = allowM(); p.yasui = 0;
    N.all(function (k) { return k.allow; }).forEach(function (k) { k.allow = 0; });
    var r = o.apply(this, args), big = m >= G.$(30000), paid = 0;
    kidsAll().forEach(function (k) {
      var a = N.age(k), gifted = k.chosen || k.heir || k.smarts >= 85 || (k.talents || []).length >= 2, yr = m * 12;
      if (yr > 0 && G.pay(yr)) { k.wealth = (k.wealth || 0) + yr; paid++; N.addAff(k, G.ri(0, 2)); }
      if (k.rel !== 'child') { // 孙辈、曾孙辈：父母另给
        var pa = parentOf(k), rich = pa ? Math.max(0, pa.wealth || 0) : 0, g = Math.round(Math.max(G.$(1500), Math.min(rich * .03, rich / 5)));
        k.wealth = (k.wealth || 0) + g; if (pa && rich >= g) pa.wealth -= g;
      }
      if (big && a >= 3 && a <= 30) {
        if (gifted) { k.drive = (k.drive || 0) + 1; k.smarts = G.clamp(k.smarts + G.ri(1, 2), 1, 100); k.eq = G.clamp(k.eq + G.ri(0, 1), 1, 100); k.wealth = (k.wealth || 0) + Math.round(yr * .3); if (k.drive === 1) G.log('{k}资质过人，钱越多越想做出点样子。|{k} is gifted; the more money, the harder they push.', { k: k.name }); }
        else { k.spoil = (k.spoil || 0) + 1; k.smarts = G.clamp(k.smarts - G.ri(0, 2), 1, 100); k.eq = G.clamp(k.eq - G.ri(0, 1), 1, 100); if (k.spoil === 2) G.log('{k}被零花钱惯坏了，开始挥霍。|{k} is getting spoiled by the allowance.', { k: k.name }); }
      }
    });
    return r;
  });
  wrap(G, 'npcInfo', function (o, args) {
    var n = args[0], rows = o.apply(this, args);
    if (n.heir) rows.unshift(['继承人|Heir', G.T('👑 家业继承人|👑 Chosen heir')]);
    if (n.spoil >= 2) rows.push(['性格|Temper', G.T('被惯坏了|Spoiled')]);
    if (n.drive >= 1) rows.push(['性格|Temper', G.T('越有钱越拼|Driven')]);
    if (n.abroadStudy) rows.push(['留学|Abroad', G.T(G.C[n.abroadStudy.c].n) + ' · ' + G.T({ mid: '初中|Middle', high: '高中|High', uni: '大学|University' }[n.abroadStudy.lvl])]);
    return rows;
  });

  /* ---------- 全部孩子一起去留学 ---------- */
  var LV = { mid: { a: [12, 14], c: 40000, n: '初中|Middle school' }, high: { a: [15, 17], c: 60000, n: '高中|High school' }, uni: { a: [18, 24], c: 90000, n: '大学|University' } };
  function sendAbroad(k, cid, lvl) {
    var L = LV[lvl], e = k.edu || (k.edu = { stage: 'none', grade: 0, perf: 50, deg: 0, study: 0, retake: 0 });
    if (!G.payKid(k, G.$(L.c))) return false;
    var sys = G.eduSys(cid), cn = G.T(G.C[cid].n);
    if (lvl === 'uni') { var u = G.pick(sys.u.filter(function (x) { return x.t >= 3; })) || G.pick(sys.u); e.stage = 'uni'; e.school = u.n; e.tier = u.t; e.deg = 3; e.major = e.major || G.pick(G.MAJOR_LIST); }
    else { e.stage = lvl === 'mid' ? 'middle' : 'high'; e.school = cn + (lvl === 'mid' ? '国际初中|' : '国际高中|') + ' ' + G.C[cid].n.split('|')[1] + (lvl === 'mid' ? ' Int\'l Middle School' : ' Int\'l High School'); }
    e.perf = Math.min(100, (e.perf || 50) + 6); k.smarts = G.clamp(k.smarts + 1, 1, 100); k.abroadStudy = { c: cid, lvl: lvl, y: S().year };
    N.addAff(k, G.ri(-2, 3)); return true;
  }
  G.sendAbroad = sendAbroad;
  G.ACT_CATS.push({ id: 'kidplan', n: '子女与家业|Children & Estate', i: '👨‍👩‍👧', items: [
    { id: 'w_abroad_all', n: '安排所有孩子留学|Send All Kids Abroad', i: '🎓', e: 0, a: [18, 110], if: function () { return kidsAll().some(function (k) { return k.rel === 'child'; }) || !!P().autoAbroad; }, run: async function (a) {
      var p = P(), top = [{ t: G.L('初中留学（12–14岁）|Middle school abroad'), v: 'mid' }, { t: G.L('高中留学（15–17岁）|High school abroad'), v: 'high' }, { t: G.L('大学留学（18岁起）|University abroad'), v: 'uni' }];
      if (p.autoAbroad) top.push({ t: G.L('取消自动留学|Cancel automatic study abroad'), v: 'off' });
      var i = await G.UI.pick({ title: G.L('孩子留学|Study Abroad'), text: G.L('选一个国家，所有到年龄的孩子都会去那里，之后每年新到年龄的孩子也自动安排。|Pick one country: every eligible child goes, and each year new ones reaching that age go automatically.'), items: top.map(function (x) { return { t: x.t }; }) });
      if (i < 0) return 'cancel';
      if (top[i].v === 'off') { p.autoAbroad = null; return G.result(a.n, '自动留学已取消。|Automatic study abroad cancelled.', null, [], '🎓'); }
      var cl = ['us', 'gb', 'au', 'ca', 'jp', 'de', 'fr', 'ch', 'sg', 'kr', 'ie', 'nz'].filter(function (c) { return G.C[c] && G.eduSys(c) && G.eduSys(c).u; });
      var j = await G.UI.pick({ title: G.L('去哪个国家？|Which country?'), items: cl.map(function (c) { return { t: G.T(G.C[c].n) }; }) });
      if (j < 0) return 'cancel';
      var lvl = top[i].v, cid = cl[j], L = LV[lvl], go = 0, names = [];
      N.rel('child').filter(function (k) { return k.alive && N.age(k) >= L.a[0] && N.age(k) <= L.a[1]; }).forEach(function (k) { if (sendAbroad(k, cid, lvl)) { go++; names.push(k.name); } });
      p.autoAbroad = { c: cid, lvl: lvl }; G.save('auto');
      return G.result(a.n, go ? '{n}去{c}留学了，以后每年到龄的孩子也会自动安排。|{n} went to study in {c}; children reaching that age later go automatically.' : '眼下没有到龄的孩子，之后到龄的孩子会自动去{c}。|No child is the right age yet; later ones will go to {c} automatically.', { n: names.join('、') + '|' + names.join(', '), c: G.C[cid].n }, [], '🎓');
    } },
    { id: 'w_allow', n: '设置孩子每月零花钱|Set Monthly Allowance', i: '🪙', e: 0, a: [18, 110], if: function () { return kidsAll().length > 0; }, run: function () { return setAllow(); } },
    { id: 'w_heir', n: '继承人考核|Heir Assessment', i: '👑', e: 0, a: [30, 110], if: function () { return nwNow() >= 3e14 * fx(P()) && N.rel('child').filter(function (k) { return k.alive && N.age(k) >= 14; }).length >= 2; }, lock: function () { return null; }, run: heirTest }
  ] });
  var mt = G.money.tick;
  G.money.tick = function () {
    var r = mt.apply(this, arguments), p = P(); if (!p || !p.autoAbroad) return r;
    var ab = p.autoAbroad, L = LV[ab.lvl]; if (!L || !G.C[ab.c]) return r;
    N.rel('child').filter(function (k) { return k.alive && !k.abroadStudy && N.age(k) >= L.a[0] && N.age(k) <= L.a[1]; }).forEach(function (k) {
      if (sendAbroad(k, ab.c, ab.lvl)) G.log('{k}按安排去{c}留学了。|{k} went to study in {c} as planned.', { k: k.name, c: G.C[ab.c].n });
    });
    return r;
  };

  /* ---------- 曾孙辈 ---------- */
  N.family.greatgrand = 1;
  wrap(N, 'relName', function (o, args) { var n = args[0]; if (n && n.rel === 'greatgrand') return n.g === 'm' ? '曾孙|Great-grandson' : '曾孙女|Great-granddaughter'; return o.apply(this, args); });
  wrap(G.family, 'tick', function (o, args) {
    var r = o.apply(this, args);
    N.rel('grandchild').forEach(function (g) {
      var a = N.age(g);
      if (g.alive && a >= 24 && a <= 42 && (g.kids || []).length < 3 && G.ch(.1)) {
        var gk = N.make({ rel: 'greatgrand', age: 0, sur: g.g === 'm' ? g.sur : null, c: g.c, aff: 55 }); gk.pin = 1; g.kids = (g.kids || []).concat([gk.id]);
        G.log('你当{x}了！{k}生了{g}。|You are a great-grandparent! {k} had {g}.', { x: S().p.g === 'm' ? '曾祖父|' : '曾祖母|', k: g.name, g: gk.name });
      }
    });
    return r;
  });

  /* ---------- 模特：高颜值的孩子 ---------- */
  var mt2 = G.money.tick;
  G.money.tick = function () {
    var r = mt2.apply(this, arguments);
    N.rel('child').forEach(function (k) {
      if (k.alive && N.age(k) >= 16 && N.age(k) <= 38 && k.looks >= 92 && !k.modelY && !k.jail) { k.modelY = S().year; k.job = '模特|Model'; k.inc = G.$w(G.rf(80000, 900000), k.c); G.log('{k}颜值出众，被星探发掘，成了模特。|{k} was scouted and became a model.', { k: k.name }); }
    });
    return r;
  };

  /* ---------- 继承人考核 ---------- */
  async function heirTest(a) {
    var p = P(), kids = N.rel('child').filter(function (k) { return k.alive && N.age(k) >= 14; });
    var q = [
      { t: G.L('你希望继承人最看重什么？|What matters most in your heir?'), o: [['才智与判断|Brains & judgment', { smarts: 1.4 }], ['情商与人心|People skills', { eq: 1.4 }], ['魄力与胆识|Boldness', { smarts: .7, eq: .7, bold: 1 }], ['品行与操守|Character', { eq: .8, char: 1 }], ['风采与魅力|Charisma & looks', { looks: 1.2, eq: .5 }]] },
      { t: G.L('家业今后往哪走？|Where should the empire go?'), o: [['守成稳健|Preserve', { eq: .4 }], ['扩张进取|Expand', { smarts: .4, bold: .5 }], ['科技创新|Innovate', { smarts: .7 }], ['文化传承|Heritage', { eq: .3, looks: .3 }]] },
      { t: G.L('用什么方式考核？|How to test them?'), o: [['商战实战|Business war game', { smarts: .5 }], ['海外历练|Overseas test', { eq: .4, bold: .4 }], ['白手起家|Start from nothing', { drive: 1 }], ['慈善与管理|Charity & management', { char: .8 }]] }
    ], w = { smarts: 1, eq: 1, looks: .5, bold: 0, char: 0, drive: 0 };
    for (var i = 0; i < q.length; i++) {
      var j = await G.UI.pick({ title: G.L('继承人考核 · 第{n}题|Heir Assessment · Q{n}', { n: i + 1 }), text: q[i].t, items: q[i].o.map(function (x) { return { t: G.L(x[0]) }; }) });
      if (j < 0) return 'cancel';
      var e = q[i].o[j][1]; for (var k2 in e) w[k2] = (w[k2] || 0) + e[k2];
    }
    var m = allowM(), big = m >= G.$(30000);
    var res = kids.map(function (k) {
      var s = k.smarts * w.smarts + k.eq * w.eq + k.looks * w.looks + (k.chosen ? 25 : 0) + (k.talents || []).length * 6 + (k.drive || 0) * 5 - (k.spoil || 0) * 9 + (w.drive ? (k.drive || 0) * 6 : 0) + (w.char ? (k.aff - 50) * .2 : 0) + G.ri(-12, 12) + (big && !(k.chosen || k.smarts >= 85) ? -6 : 0);
      return { k: k, s: Math.round(s) };
    }).sort(function (x, y) { return y.s - x.s; });
    var win = res[0].k;
    N.all(function (x) { return x.rel === 'child'; }).forEach(function (x) { x.heir = 0; }); win.heir = 1; win.heirExamWin = 1; p.flags.heirY = S().year;
    win.smarts = Math.min(100, win.smarts + 1); win.eq = Math.min(100, win.eq + 1);
    N.addAff(win, 15); res.slice(1).forEach(function (r) { N.addAff(r.k, G.ri(-6, 0)); });
    G.major('{n}通过了继承人考核|{n} passed the heir assessment', { n: win.name });
    var lines = res.map(function (r, i) { return (i === 0 ? '✅ ' : '❌ ') + r.k.name + ' — ' + r.s + G.T('分|pts'); });
    G.save('auto');
    return G.result(a.n, '{n}从{c}位候选人中脱颖而出：成为考核胜出的继承人（天选是天生的，考核不会改变）。其余人未通过考核。\n{l}|{n} stood out among {c} candidates — the exam-winning heir (born gifts do not change). The rest did not pass.\n{l}', { n: win.name, c: res.length, l: lines.join('\n') }, [], '👑');
  }
  wrap(G.life, 'heirs', function (o, args) { var r = o.apply(this, args) || []; return r.slice().sort(function (x, y) { return (y.heir ? 1 : 0) - (x.heir ? 1 : 0); }); });

  /* ---------- 所有行动都可以设为每年自动重复 ---------- */
  var DENY = /crime|steal|rob|kill|smuggle|escape|affair|wed|propose|confess|date|baby|bribe|^j[a-z]+$|sell|quit|resign|retire|loan|repay|marry|divorce|breakup|abdicate|emigrate|move|rename|w_(abroad|allow|heir|crowns)/;
  G.isRepeatAct = function (a) { return !!(a && a.id && a.e > 0 && !DENY.test(a.id)); };
  var ls = G.loadSettings;
  G.loadSettings = function () { var r = ls.apply(this, arguments), st = G.settings; if (st && st.autoRepeat === undefined) { st.autoRepeat = true; try { G.saveSettings(); } catch (e) { } } return r; };
})();
