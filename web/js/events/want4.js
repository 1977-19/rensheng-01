/* 多房（大房/二房…）、争产、拜金十年一谈、真心人、攀附门槛、AI 成名、菜单去重、子女上学不重复弹窗 */
(function () {
  'use strict';
  var N = G.N, LO = G.love;
  function S() { return G.S; }
  function P() { return G.S.p; }
  function nw() { try { return G.netWorth(); } catch (e) { return P().money || 0; } }
  function cnNum(i) { return ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][i] || String(i); }

  /* ---------- households ---------- */
  function sides() { return N.all(function (n) { return n.alive && n.wed2 && n.rel === 'affair'; }); }
  function fang(n) {
    if (n.rel === 'spouse') return 1;
    if (!n.fang) { var used = {}; sides().forEach(function (x) { if (x.fang) used[x.fang] = 1; }); var i = 2; while (used[i]) i++; n.fang = i; }
    return n.fang;
  }
  function houses() { var sp = N.spouse(); return (sp ? [sp] : []).concat(sides().sort(function (a, b) { return fang(a) - fang(b); })); }
  G.houses = houses; G.fangOf = fang;
  function title(g, i) {
    if (g === 'f') return (i === 1 ? '大' : cnNum(i)) + '房太太|' + (i === 1 ? 'First Wife' : 'Wife No.' + i);
    return (i === 1 ? '正房夫君|First Husband' : cnNum(i) + '房侧夫|Husband No.' + i);
  }
  var rn = N.relName;
  N.relName = function (n) {
    if (n && n.alive && n.wed2 && n.rel === 'affair') return title(n.g, fang(n));
    if (n && n.alive && n.rel === 'spouse' && sides().length) return title(n.g, 1);
    return rn.apply(this, arguments);
  };

  // households know about each other: no "caught / clash / demand" scenes, and nobody lectures you to break them up
  var run = G.runEvent;
  G.runEvent = async function (id, prm, nid) {
    if (id === 'w_object' || id === 'sys_vain') return;
    var s = S(), n = s && nid != null ? s.npcs[nid] : null, o = s && prm && prm.other != null ? s.npcs[prm.other] : null;
    if (/affair|side_|caught|clash/.test(id) && ((n && n.wed2) || (o && o.wed2))) return;
    if (/^k_(pick_school|pick_uni)$/.test(id) && n) {
      if (s.kidPickY === s.year) return autoStudy(n, id);
      s.kidPickY = s.year;
    }
    return run.apply(this, arguments);
  };
  // other children make up their own minds, each in their own way
  function autoStudy(k, id) {
    if (id === 'k_pick_school') k.sch = k.smarts >= 75 ? 'key' : nw() > G.$(3e6) && G.ch(.4) ? G.pick(['priv', 'intl']) : 'pub';
    else if (k.edu && k.edu.stage === 'uni' && nw() > G.$(1e6) && k.smarts >= 70 && G.ch(.25)) k.edu.abroad = G.pick(G.CLIST.filter(function (x) { return x !== P().country && x !== 'kp'; }));
  }
  var baby = LO.baby;
  LO.baby = async function (other) {
    if (!(other && other.wed2 && other.rel === 'affair')) return baby.apply(this, arguments);
    other.rel = 'lover';
    try { var k = await baby.apply(this, arguments); if (k) k.house = fang(Object.assign(other, { rel: 'affair' })); return k; } finally { other.rel = 'affair'; }
  };

  /* ---------- money menu, one rename, no duplicates ---------- */
  var acts = G.npcActs;
  G.npcActs = function (n) {
    var out = acts.apply(this, arguments) || [], p = P(), money = {};
    out = out.filter(function (a) {
      if (/^(givemoney|allow|kallow|yasui)$/.test(a.id)) { money[a.id] = a; return false; }
      return !/^(kidphone|krename|ptspa|rename)$/.test(a.id) && !(n.wed2 && a.id === 'promote');
    });
    var opts = [['givemoney', '一次性给钱|One-off cash', '💵'], ['allow', '给零花钱|Pocket money', '🪙'], ['kallow', '每月零花钱（自动给）|Monthly allowance (automatic)', '📆'], ['yasui', '每年压岁钱|New Year money', '🧧']]
      .filter(function (x) { return money[x[0]] && !(x[0] === 'allow' && money.kallow); });
    if (opts.length) out.splice(2, 0, { id: 'money4', n: '给钱·零花钱|Money & Allowance', i: '🪙', e: 0, run: async function (k) {
      var i = await G.UI.pick({ title: G.L('给{n}钱|Money for {n}', { n: k.name }), items: opts.map(function (x) { return { t: G.L(x[1]), icon: x[2] }; }) });
      if (i < 0) return 'cancel';
      var a = money[opts[i][0]]; return a.run(k, a);
    } });
    if (n.alive && (n.rel === 'child' || n.rel === 'grandchild') && G.UI && G.UI.renameDialog) out.push({ id: 'rename', n: '改名改姓|Change Name', i: '✒️', e: 0, run: function (k) { return G.UI.renameDialog(k); } });
    var w = out.filter(function (a) { return a.id === 'wed2'; })[0];
    if (w) {
      var next = 2; while (sides().some(function (x) { return fang(x) === next; })) next++;
      var t = title(n.g, next).split('|')[0];
      w.n = '迎进门做' + t + '|Welcome home as ' + title(n.g, next).split('|')[1];
      w.run = async function (k) {
        var cost = G.$(30000);
        if (!(await G.UI.confirm(G.L(w.n), G.L('摆酒置房，花费约{m}。|A banquet and a home of their own: about {m}.', { m: G.M(cost) })))) return 'cancel';
        if (!G.pay(cost)) return G.result(w.n, '钱不够。|Not enough money.', null, [], '🏮');
        k.wed2 = 1; k.rel = 'affair'; k.fang = next; k.pin = 1; k.sis = G.ri(45, 90); N.addLove(k, 15);
        G.major('迎{n}进门，做了{t}|Welcomed {n} into the household', { n: k.name, t: title(k.g, next) });
        return G.result(w.n, '{n}进了门。几房人见了面，坐下来喝了杯茶。|{n} joined the family. The households met and shared tea.', { n: k.name }, [], '🏮');
      };
    }
    // when the legal spouse has died (or, for an employer, their wife has), the one who stayed in the shadows can be married properly
    if (n.alive && n.rel === 'affair' && N.age(n) >= 20 && p.age >= 20 && canLegal(n)) {
      out.push({ id: 'legal', n: '正式结婚（扶正）|Marry for Real (Make Official)', i: '💍', e: 10, run: async function (k) {
        var cost = G.$(30000);
        if (!(await G.UI.confirm(G.L('正式结婚|Marry for Real'), G.L('不再让{n}一直没有名分。办婚礼约{m}。|No more living without a name. The wedding costs about {m}.', { n: k.name, m: G.M(cost) })))) return 'cancel';
        if (!G.pay(cost)) return G.result('正式结婚|Marry for Real', '钱不够。|Not enough money.', null, [], '💍');
        k.rel = 'spouse'; k.wed2 = 0; k.fang = 0; k.ofNanny = 0; k.married = 0; k.engaged = 0; k.wedY = S().year; k.pin = 1;
        k.love = Math.min(100, (k.love || 50) + 15); P().partner = k.id; G.inc('marriages');
        G.major('和{n}正式结婚了|Married {n} at last', { n: k.name });
        return G.result('正式结婚|Marry for Real', '{n}终于有了名分。|{n} finally has a name and a place by your side.', { n: k.name }, [], '💍');
      } });
    }
    return out;
  };
  function canLegal(n) {
    var sp = N.spouse();
    if (n.ofNanny) { var w = n.wifeId != null ? S().npcs[n.wifeId] : null; return !n.married || (w && !w.alive); }
    return !(sp && sp.alive);
  }

  /* ---------- you are the other woman/man: the employer's legal spouse is a real person you can see ---------- */
  G.nannyWife = function (boss) {
    if (!boss || !boss.married || boss.wifeId != null && S().npcs[boss.wifeId]) return;
    var g = boss.orient === 'gay' ? boss.g : (boss.g === 'm' ? 'f' : 'm');
    var w = N.make({ rel: 'contact', g: g, age: G.clamp(N.age(boss) + G.ri(-6, 4), 24, 85), c: boss.c || P().country, aff: G.ri(-15, 15) });
    w.pin = 1; w.bossWife = boss.id; w.tags = ['rich']; w.wealth = Math.round((boss.wealth || 0) * G.rf(.1, .4)); w.job = G.L('{n}的正房|Legal spouse of {n}', { n: boss.name });
    boss.wifeId = w.id;
  };
  G.on('change', function () {
    var s = S(); if (!s || !s.p || s.dead) return;
    N.all(function (n) { return n.alive && n.ofNanny && n.rel === 'affair' && n.married && n.wifeId == null; }).forEach(G.nannyWife);
  });

  /* ---------- the rich households support you every month (women only) ---------- */
  function supporters() {
    return N.all(function (n) { return n.alive && (n.rel === 'spouse' || (n.rel === 'affair' && (n.wed2 || n.ofNanny))) && N.age(n) >= 20 && typeof n.wealth === 'number' && isFinite(n.wealth); });
  }
  var wt2 = G.world.tick;
  G.world.tick = function (Q) {
    var r = wt2.apply(this, arguments), s = S(), p = s.p;
    if (p.g !== 'f' || p.age < 18) return r;
    var mine = Math.max(0, nw()), total = 0;
    supporters().forEach(function (n) {
      if (!(n.wealth > mine) || (n.love || 0) < 40) return;
      var monthly = Math.round(Math.min(n.wealth * .003, G.$(100000)));
      if (!isFinite(monthly) || monthly < G.$(1000)) return;
      var year = monthly * 12; if (year > n.wealth) return;
      n.wealth -= year; G.addMoney(year); total += year;
      G.log('{n}比你更有钱，每月给你{m}。|{n} is richer than you and gives you {m} every month.', { n: n.name, m: G.M(monthly) });
    });
    if (total) G.log('💰 今年各房一共给了你{m}。|💰 This year the households gave you {m} in total.', { m: G.M(total) });
    return r;
  };

  /* ---------- names: you are the side lover, not them ---------- */
  var rn2 = N.relName;
  N.relName = function (n) {
    if (n && n.alive && n.ofNanny && n.rel === 'affair') return G.pr && n.g === 'm' ? '雇主·情人（你是ta的小三）|Employer & lover (you are the other woman/man)' : '雇主·情人（你是ta的小三）|Employer & lover (you are the other woman/man)';
    if (n && n.bossWife) { var b = S().npcs[n.bossWife], bz = b ? String(b.name).split('|') : ['', '']; return bz[0] + '的' + (n.g === 'f' ? '正房太太' : '正房先生') + '|' + (bz[1] || bz[0]) + '\'s legal ' + (n.g === 'f' ? 'wife' : 'husband'); }
    return rn2.apply(this, arguments);
  };

  /* ---------- the rich are hard to win ---------- */
  function lofty(n) {
    if (!n || N.age(n) < 20 || !(n.tags || []).some(function (t) { return /rich|royal|celeb/.test(t); })) return false;
    if (n.rel === 'spouse' || n.rel === 'lover' || nw() > Math.max(G.$(5e7), (n.wealth || 0) * .5)) return false;
    if (n.needH == null) { n.needH = G.ri(1, 3); n.others = N.age(n) >= 35 ? G.ri(0, 3) : 0; }
    return true;
  }
  function meets(n) { return S().assets.houses.length >= n.needH && n.aff >= 85; }
  ['confess', 'propose'].forEach(function (f) {
    var f0 = LO[f];
    LO[f] = function (n) {
      if (lofty(n) && !meets(n)) {
        N.addAff(n, -G.ri(8, 18));
        G.log('{n}脸一沉：“名下{h}套房、真让我放心了，再来开这个口。”|{n}\'s face hardened: "Come back with {h} homes to your name and my full trust."', { n: n.name, h: n.needH });
        if (G.UI && G.UI.toast) G.UI.toast(G.L('条件不够：房产{h}套、好感85以上|Needs {h} homes and 85+ affection', { h: n.needH }));
        return false;
      }
      return f0.apply(this, arguments);
    };
  });

  var info = G.npcInfo;
  G.npcInfo = function (n) {
    var rows = info.apply(this, arguments);
    if (n.trueheart) rows.unshift(['真心|Heart', G.T('💗 爱的是你这个人，不图别的|💗 Loves you, not what you have')]);
    if (n.stipend) rows.push(['每年零花钱|Yearly allowance', G.fm(n.stipend)]);
    if (n.wed2 && n.rel === 'affair') rows.push(['和其他几房|With the others', G.T((n.sis || 60) >= 75 ? '亲如姐妹兄弟|Very close' : (n.sis || 60) >= 45 ? '客客气气|Cordial' : '面和心不和|Cool behind smiles')]);
    if (n.alive && lofty(n)) {
      rows.push(['开口的条件|Terms', G.T(G.L('房产{h}套（现有{x}）、好感85以上（现在{y}）|{h} homes (you have {x}), affection 85+ (now {y})', { h: n.needH, x: S().assets.houses.length, y: Math.round(n.aff) }))]);
      rows.push(['脾气|Temper', G.T('很大，开错口会翻脸|Fierce; a wrong move angers them')]);
      if (n.others) rows.push(['家里|Household', G.T(G.L('已经有{k}房了|Already has {k} households', { k: n.others }))]);
    }
    return rows;
  };

  /* ---------- gold-diggers: terms once every ten years, then devoted ---------- */
  function gold(n) { return n.vain || n.pers === 'gold'; }
  function romantic() { return N.all(function (n) { return n.alive && (n.rel === 'spouse' || n.rel === 'lover' || n.rel === 'affair') && N.age(n) >= 20; }); }
  function accept(c, yearly, once) {
    var n = c.npc; if (!G.pay(once)) return '钱不够，{n}冷笑了一声。|Not enough money. {n} gave a cold laugh.';
    n.wealth += once; n.stipend = yearly; n.devoted = 1; n.love = Math.max(n.love, 95);
    return '{n}挽住你的胳膊：“以后你有几房我都不管，我跟定你了。”|{n} takes your arm: "Have as many households as you like. I\'m yours."';
  }
  G.evs([
    { id: 'w4_terms', sys: 1, title: '开个价|Terms', icon: '💎',
      prep: function (c) { if (!c.npc || !c.npc.alive || P().age < 20) return false; c.prm.a = G.M(G.$(500000)); c.prm.b = G.M(G.$(80000)); c.prm.c = G.M(G.$(3000000)); c.prm.d = G.M(G.$(300000)); },
      t: '{n}把话挑明了：“跟着你，总得有个保障。给我一个说法，往后十年我不再提。”|{n} lays it out: "I need security. Settle it now and I won\'t ask again for ten years."',
      o: [
        { t: '安家费{a}，每年{b}|{a} now, {b} a year', dis: function (c) { return c.p.money < G.$(500000); }, run: function (c) { return accept(c, G.$(80000), G.$(500000)); } },
        { t: '豪宅名车{c}，每年{d}|A mansion and cars ({c}), {d} a year', dis: function (c) { return c.p.money < G.$(3000000); }, run: function (c) { N.addAff(c.npc, 15); return accept(c, G.$(300000), G.$(3000000)); } },
        { t: '不给|No', run: function (c) { var n = c.npc; n.stipend = 0; n.devoted = 0; N.addLove(n, -35); if (n.rel !== 'spouse' && n.love < 40) { if (N.partner() === n) P().partner = null; n.rel = 'ex'; n.wed2 = 0; return '{n}收拾东西走了。|{n} packed and left.'; } return '{n}脸色很难看。|{n} looks furious.'; } }
      ] },
    { id: 'w4_heart', sys: 1, title: '真心话|From the Heart', icon: '💗',
      prep: function (c) { return !!(c.npc && c.npc.alive); },
      t: '{n}红着眼看你：“我跟你的时候，可没想过图你什么。房子、钱我都不要，你心里还有没有我？”|{n}, eyes red: "I never wanted anything from you. Not homes, not money. Am I still in your heart?"',
      o: [
        { t: '放下手上的事，陪TA几天|Drop everything and stay a few days', run: function (c) { N.addLove(c.npc, 18); N.addAff(c.npc, 10); c.add('happy', 4); return '{n}靠着你，很久没说话。|{n} leaned on you and said nothing for a long while.'; } },
        { t: '送一套房子补偿|Make it up with a house', run: function (c) { N.addLove(c.npc, -5); return '{n}把钥匙推了回来：“我要的不是这个。”|{n} pushed the keys back: "That is not what I want."'; } },
        { t: '敷衍两句|Brush it off', run: function (c) { var n = c.npc; N.addLove(n, -20); if (n.love < 35) { if (N.partner() === n) P().partner = null; n.rel = 'ex'; n.wed2 = 0; c.add('happy', -10); return '{n}走了，什么都没带。|{n} left and took nothing.'; } return '{n}笑了笑，眼里的光淡了。|{n} smiled, but something went out of their eyes.'; } }
      ] },
    { id: 'w4_estate', sys: 1, title: '几房争产|The Fight Over the Fortune', icon: '⚖️',
      prep: function (c) { var h = houses(); if (h.length < 2) return false; c.prm.b = h[h.length - 1].name; c.prm.a = h[0].name; c.prm.t = G.M(Math.round(Math.max(G.$(50000), P().money * .05))); },
      t: '小报登了头条：{b}那一房请了律师，问公司股份为什么向{a}那一房倾斜。几房子女都在等你一句话。|Tabloid headline: {b}\'s household has hired lawyers over the shares going to {a}\'s. Every child is waiting for your word.',
      o: [
        { t: '按房头平分股份|Split the shares equally by household', run: function (c) { houses().forEach(function (n, i) { N.addLove(n, i ? 8 : -10); }); return '各房暂时消停了，大房心里不痛快。|The households calm down; the first one is sore.'; } },
        { t: '大房为主，其他分现金|First household keeps control; others get cash', run: function (c) { houses().forEach(function (n, i) { N.addLove(n, i ? -10 : 10); }); G.pay(Math.round(Math.max(0, P().money) * .08)); return '钱分出去了，股份还在大房手里。|Cash went out; control stays with the first household.'; } },
        { t: '交给最能干的子女|Hand it to the most capable child', run: function (c) { var ks = N.rel('child').sort(function (a, b) { return b.smarts - a.smarts; }); if (!ks.length) return '你还没有可以托付的子女。|No child to hand it to.'; ks.forEach(function (k, i) { N.addAff(k, i ? -12 : 20); }); ks[0].heirMark = 1; return G.L('你在董事会上宣布由{k}接班。|You named {k} successor at the board.', { k: ks[0].name }); } },
        { t: '设家族信托（{t}），一劳永逸|Set up a family trust ({t}) once and for all', run: function (c) { var f = Math.round(Math.max(G.$(50000), P().money * .05)); if (!G.pay(f)) return '钱不够。|Not enough money.'; P().flags.trust = 1; return '条款写得清清楚楚：按月领钱，谁闹扣谁的。|The terms are clear: monthly payouts, and troublemakers lose theirs.'; } },
        { t: '让他们自己争|Let them fight it out', run: function (c) { var co = S().assets.company; if (co) co.val = Math.round(co.val * .9); G.pay(Math.round(Math.max(0, P().money) * .04)); c.add('stress', 8); N.rel('child').forEach(function (k) { N.addAff(k, -5); }); return '官司打了一年，律师赚得最多。|A year in court; the lawyers did best.'; } }
      ] }
  ]);

  /* ---------- sincerity is noticed when a relationship starts ---------- */
  G.on('change', function () {
    var s = S(); if (!s || !s.p || s.dead) return;
    romantic().forEach(function (n) {
      if (n.thRolled) return; n.thRolled = 1;
      if (!gold(n) && G.ch(nw() < G.$(1e6) ? .7 : .2)) { n.trueheart = 1; n.sawHouses = sides().length; }
    });
  });

  /* ---------- yearly ---------- */
  var wt = G.world.tick;
  G.world.tick = function (Q) {
    var r = wt.apply(this, arguments), s = S(), p = s.p, paid = 0, asked = false;
    for (var i = Q.length - 1; i >= 0; i--) if (Q[i].id === 'w_object' || Q[i].id === 'sys_vain') Q.splice(i, 1);
    romantic().forEach(function (n) {
      if (n.stipend) {
        if (G.pay(n.stipend)) { paid += n.stipend; n.wealth += n.stipend; n.love = Math.max(n.love, 85); n.devoted = 1; }
        else { n.stipend = 0; n.devoted = 0; N.addLove(n, -30); G.log('零花钱断了，{n}的态度一下冷了下来。|The allowance stopped and {n} turned cold.', { n: n.name }); }
      }
      if (!asked && gold(n) && p.age >= 20 && (n.termsY == null || s.year - n.termsY >= 10)) { asked = true; n.termsY = s.year; Q.push({ id: 'w4_terms', nid: n.id }); }
      var c = sides().length;
      if (n.trueheart && c > (n.sawHouses || 0) && !(n.wed2 && n.fang === c + 1)) { n.sawHouses = c; N.addLove(n, -10); Q.push({ id: 'w4_heart', nid: n.id }); }
    });
    if (paid) G.log('💎 今年给身边人的零花钱一共{m}。|💎 Allowances paid this year: {m}.', { m: G.M(paid) });
    var h = houses();
    if (h.length >= 2) {
      sides().forEach(function (n) { n.sis = G.clamp((n.sis || 60) + G.ri(-4, 7), 5, 100); });
      if (G.ch(.12)) { var a = h[h.length - 1], b = h[h.length - 2]; G.log('{a}和{b}约着喝茶打牌，聊得很投缘。|{a} and {b} had tea and played cards together.', { a: a.name, b: b.name }); }
      if (p.age >= 55 && !p.flags.trust && nw() > G.$(1e6) && s.year - (s.estateY || 0) >= 4 && G.ch(.35)) { s.estateY = s.year; Q.push({ id: 'w4_estate' }); }
    }
    // the townsfolk run their lives to win: some of the able ones become stars and tycoons
    N.all(function (n) { return n.alive && (n.rel === 'friend' || n.rel === 'contact' || n.rel === 'classmate' || n.rel === 'colleague'); }).forEach(function (n) {
      var a = N.age(n);
      if (n.tycoon) { n.wealth = Math.round(n.wealth * G.rf(1.05, 1.25)); return; }
      if (a < 25 || a > 55 || (n.tags || []).length || !(n.smarts >= 75 || n.looks >= 88) || !G.ch(.012)) return;
      var star = n.looks >= 88 && G.ch(.6);
      n.tycoon = 1; n.tags = [star ? 'celeb' : 'rich']; n.job = star ? '当红明星|Star' : '企业家|Tycoon'; n.inc = G.$w(star ? 3e6 : 5e6);
      n.wealth = Math.round(G.$(G.ri(10, 80) * 1e5) + (G.ch(.3) ? Math.max(0, nw()) * G.rf(1.1, 2) : 0));
      G.log(n.wealth > nw() ? '{n}成了{j}，身家{m}，已经超过你了。|{n} became a {j} worth {m} — more than you.' : '{n}成了{j}。|{n} became a {j}.', { n: n.name, j: n.job, m: G.M(n.wealth) });
    });
    return r;
  };
})();
