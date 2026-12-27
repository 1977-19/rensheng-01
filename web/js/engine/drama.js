/* Secret relationships: your parents', your partner's and your own side lovers; surrogacy; new romance options.
   Everyone involved in anything romantic here is an adult. */
(function () {
  'use strict';
  var N = G.N, LO = G.love, D = G.drama = {};
  var RANK = ['小三|Side lover #1', '小四|Side lover #2', '小五|Side lover #3', '小六|Side lover #4', '小七|Side lover #5'];
  function P() { return G.S.p; }
  function rank(i) { return RANK[Math.min(i, RANK.length - 1)]; }
  function num(n) { return +String(n.id).slice(1) || 0; }
  function adult(n) { return !!(n && n.alive && N.age(n) >= 18 && P().age >= 18); }
  function res(a, text, prm, dl) { return G.result(a.n, text, prm, dl || [], a.i); }

  D.thirds = function (t) { return N.all(function (n) { return n.alive && n.rel === 'third' && n.of === t.id; }).sort(function (a, b) { return num(a) - num(b); }); };
  D.affairs = function () { return N.all(function (n) { return n.alive && n.rel === 'affair'; }).sort(function (a, b) { return num(a) - num(b); }); };
  D.targets = function () {
    var out = N.rel('father', 'mother').filter(function (n) { return adult(n) && !n.cut; }), pt = N.partner();
    if (adult(pt)) out.push(pt);
    return out;
  };
  D.addThird = function (t) {
    var age = G.clamp(N.age(t) + G.ri(-16, 3), 20, 75);
    var n = N.make({ rel: 'third', g: t.orient === 'gay' ? t.g : (t.g === 'm' ? 'f' : 'm'), age: age, c: t.c || P().country, aff: G.ri(-10, 10) });
    n.of = t.id; n.pin = 1; n.since = G.S.year - G.ri(0, Math.min(5, age - 20));
    return n;
  };
  // decided once per person, the first time anyone could find out
  D.ensure = function (t) {
    if (!adult(t) || t.secDone) return D.thirds(t);
    t.secDone = 1;
    var p1 = .25 + (100 - (t.loyal == null ? 60 : t.loyal)) / 160;
    if (t.cheat || G.ch(p1)) { D.addThird(t); if (G.ch(p1 * .45)) D.addThird(t); }
    return D.thirds(t);
  };
  D.ensureAll = function () { if (G.S && P().age >= 18) D.targets().forEach(D.ensure); };
  D.ownerName = function (t) {
    if (!t) return '别人|Someone';
    return t.rel === 'father' ? '爸爸|Dad' : t.rel === 'mother' ? '妈妈|Mom' : t.g === 'f' ? '她|her' : '他|him';
  };
  function end(third) { delete G.S.npcs[third.id]; }
  D.end = end;

  var rn = N.relName;
  N.relName = function (n) {
    if (n && n.rel === 'third') {
      var t = G.S.npcs[n.of], i = t ? D.thirds(t).indexOf(n) : 0;
      var who = !t ? '别人的|Someone\'s ' : t.rel === 'father' ? '爸爸的|Dad\'s ' : t.rel === 'mother' ? '妈妈的|Mom\'s ' : '对象的|Partner\'s ';
      var r = rank(Math.max(0, i)).split('|'), w = who.split('|');
      return w[0] + r[0] + '|' + w[1] + r[1].toLowerCase();
    }
    var s = rn.apply(this, arguments);
    if (n && n.rel === 'affair' && n.alive && !n.ofNanny) {
      var k = D.affairs().indexOf(n);
      if (k >= 0) { var x = rank(k).split('|'); s = String(s).replace('情人|Secret Lover', '情人·' + x[0] + '|Secret Lover (' + x[1] + ')'); }
    }
    return s;
  };
  var cr = N.canRomance;
  N.canRomance = function (n) { return n && n.rel === 'third' ? false : cr.apply(this, arguments); };

  /* ---------- dealing with someone's side lover ---------- */
  function otherParent(t) { var r = t.rel === 'father' ? 'mother' : 'father'; return N.rel(r)[0] || null; }
  D.options = function (third) {
    var t = G.S.npcs[third.of]; if (!t || !adult(t)) return [];
    var par = t.rel === 'father' || t.rel === 'mother', o = [];
    var prm = function () { return { n: t.name, x: third.name }; };
    if (par) {
      o.push({ t: '当面问{n}|Ask {n} directly', i: '🗣️', run: function () { third.found = 1; if (G.ch(.45)) { end(third); N.addAff(t, -4); return ['{n}沉默了很久，答应和{x}断了。|After a long silence, {n} agreed to end it with {x}.', prm()]; } N.addAff(t, -12); G.addStat('happy', -6); return ['{n}让你别管大人的事。|{n} told you to stay out of grown-up business.', prm()]; } });
      var op = otherParent(t);
      if (op && op.alive) o.push({ t: '告诉{m}|Tell {m}', i: '📣', p: { m: op.name }, run: function () {
        third.found = 1; G.addStat('happy', -12); N.addAff(t, -20); N.addAff(op, 8);
        if (G.ch(.5)) { if (G.life.divorceParents) G.life.divorceParents(t, op); else P().flags.parDivorced = 1; G.major('父母离婚了|Your parents divorced'); D.thirds(t).forEach(end); return ['家里吵翻了天，{n}和{m}最后离了婚。|The house exploded, and {n} and {m} divorced.', { n: t.name, m: op.name }]; }
        D.thirds(t).forEach(end); return ['{n}跪着认了错，{m}选择了原谅。|{n} begged on both knees, and {m} chose to forgive.', { n: t.name, m: op.name }]; } });
      o.push({ t: '帮{n}保密（收封口费）|Keep the secret (for hush money)', i: '🤫', run: function () { third.found = 1; var m = Math.round(G.clamp((t.wealth || 0) * .02, 0, G.$(20000))) || Math.round(G.$(500)); t.wealth = Math.max(0, (t.wealth || 0) - m); G.addMoney(m); N.addAff(t, 8); G.addStat('karma', -5); return ['{n}塞给你{m}：“这事别说出去。”|{n} slipped you {m}: "Not a word."', { n: t.name, m: G.M(m) }]; } });
    } else {
      o.push({ t: '查清证据（请私家侦探）|Hire a private investigator', i: '🕵️', cost: 3000, run: function () { third.found = 1; t.prenup = 1; return ['侦探交给你一叠照片。有了证据，以后分开时{n}分不走你的钱。|The investigator hands you a stack of photos. With proof, {n} can\'t take your money if you split.', prm()]; } });
      o.push({ t: '和{n}摊牌，分手/离婚|Confront {n} and leave', i: '💔', run: function () { third.found = 1; D.thirds(t).forEach(end); if (t.rel === 'spouse') LO.divorce(t, false); else LO.breakup(t); return ['你把话说开，头也不回地走了。|You said your piece and walked away.', prm()]; } });
      o.push({ t: '和{n}谈谈，原谅一次|Talk it out and forgive', i: '🕊️', run: function () { third.found = 1; if (G.ch(.4 + P().st.eq / 250)) { D.thirds(t).forEach(end); t.cheat = 0; t.loyal = G.clamp((t.loyal || 50) + 15, 0, 100); N.addLove(t, 6); return ['{n}哭着删掉了所有联系方式。|{n} cried and deleted every contact.', prm()]; } N.addLove(t, -10); G.addStat('happy', -8); return ['{n}嘴上答应了，背地里还在联系{x}。|{n} said yes, but kept seeing {x}.', prm()]; } });
    }
    o.push({ t: '给{x}钱让ta离开|Pay {x} to disappear', i: '💼', cost: 20000, run: function () { third.wealth = (third.wealth || 0) + G.$(20000); if (G.ch(.8)) { end(third); if (!D.thirds(t).length) t.cheat = 0; return ['{x}收下钱，从此消失了。|{x} took the money and vanished.', prm()]; } third.found = 1; return ['{x}收了钱，却还是没走。|{x} took the money and stayed.', prm()]; } });
    o.forEach(function (q) { q.p = q.p || prm(); q.p.n = q.p.n || t.name; q.p.x = third.name; });
    return o;
  };
  D.handle = async function (third) {
    var t = G.S.npcs[third.of]; if (!t || P().age < 18) return false;
    if (P().energy < 5) { G.UI.toast(G.L('体力不够了|Out of energy')); return false; }
    var o = D.options(third);
    var i = await G.UI.pick({ title: G.L('{x}（{r}）|{x} ({r})', { x: third.name, r: N.relName(third) }), text: G.L('{a}岁 · {j}，和{n}从{y}年开始。|{a} · {j}, with {n} since {y}.', { a: N.age(third), j: third.job, n: t.name, y: G.numEn(third.since) }), items: o.map(function (q) { return { t: G.L(q.t, q.p), icon: q.i, sub: q.cost ? G.M(G.$(q.cost)) : '', dis: !!q.cost && P().money < G.$(q.cost) }; }) });
    if (i < 0) return false;
    var q = o[i]; if (q.cost && !G.pay(G.$(q.cost))) return false;
    P().energy -= 5;
    G.dStart(); var r = q.run(); var dl = G.dEnd();
    await G.result('秘密关系|Secrets', r[0], r[1], dl, '🕵️');
    G.save('auto'); G.emit('change');
    return true;
  };

  /* ---------- surrogacy with a girlfriend/boyfriend, spouse or side lover ---------- */
  D.canSurrogate = function (n) {
    var p = P();
    if (!n || !n.alive || ['lover', 'spouse', 'affair'].indexOf(n.rel) < 0 || p.age < 22 || N.age(n) < 20) return false;
    if (p.surro || p.preg || n.preg) return false;
    var eggAge = p.g === 'f' ? p.age : n.g === 'f' ? N.age(n) : 0; // the egg provider
    return eggAge <= 50;
  };
  D.PLANS = [
    { id: 'abroad', n: '去合法的国家代孕|Surrogacy where it is legal', cost: 150000, ok: .85 },
    { id: 'under', n: '找地下中介（违法，有风险）|Underground broker (illegal and risky)', cost: 50000, ok: .6 }
  ];
  async function surrogacy(n, a) {
    var p = P();
    var i = await G.UI.pick({ title: G.L(a.n), text: G.L('用你和{n}的胚胎找人代孕，明年出结果。在中国大陆代孕是不合法的。|A surrogate carries your embryo with {n}; results next year. Surrogacy is not legal in mainland China.', { n: n.name }), items: D.PLANS.map(function (q) { return { t: q.n, sub: G.M(G.$(q.cost)), icon: q.id === 'under' ? '🚨' : '✈️', dis: p.money < G.$(q.cost) }; }) });
    if (i < 0) return 'cancel';
    if (n.love < 50 && !G.ch(.4)) { N.addLove(n, -6); return res(a, '{n}摇了摇头：“我还没想好和你要孩子。”|{n} shook their head: "I\'m not ready to have a child with you."', { n: n.name }); }
    var q = D.PLANS[i]; if (!G.pay(G.$(q.cost))) return 'cancel';
    p.surro = { with: n.id, due: G.S.year + 1, plan: q.id };
    G.dStart(); G.dPush('love', N.addLove(n, 8)); var dl = G.dEnd();
    return res(a, '手续办好了，接下来就是等待。|The paperwork is done. Now you wait.', null, dl);
  }

  /* ---------- profile actions ---------- */
  function romantic(n) { return ['lover', 'spouse', 'affair'].indexOf(n.rel) >= 0; }
  var acts = G.npcActs;
  G.npcActs = function (n) {
    var out = acts.apply(this, arguments) || [], p = P();
    if (!n || !n.alive) return out;
    if (n.rel === 'third') {
      var keep = out.filter(function (x) { return x.id === 'chat'; });
      if (p.age >= 18) keep.push({ id: 'deal', n: '处理这段关系|Deal With It', i: '🕵️', e: 0, run: function (k) { return D.handle(k); } });
      return keep;
    }
    if (!romantic(n) || p.age < 18 || N.age(n) < 18) return out;
    var add = [];
    if (D.canSurrogate(n) && !out.some(function (x) { return x.id === 'surro'; })) add.push({ id: 'surro', n: '和{n}代孕生子|Have a Child by Surrogacy', i: '🧬', e: 20, run: surrogacy });
    add.push({ id: 'trip2', n: '带ta去旅行|Take Them on a Trip', i: '🏝️', e: 15, $: 5000, run: async function (k, a) { if (!G.pay(G.$(5000))) return 'cancel'; N.touch(k); G.dStart(); G.dPush('love', N.addLove(k, G.ri(6, 14))); G.addStat('happy', 8); var dl = G.dEnd(); return res(a, G.pick(['你和{n}在海边看了一场日落。|You and {n} watched the sun set over the sea.', '你和{n}在雪山脚下泡了温泉。|You and {n} soaked in hot springs below snowy peaks.', '旅行途中你们吵了一架，又很快和好了。|You argued on the road and made up almost at once.']), { n: k.name }, dl); } });
    add.push({ id: 'gcar', n: '送ta一辆豪车|Buy Them a Luxury Car', i: '🏎️', e: 5, $: 80000, run: async function (k, a) { var m = G.$(80000); if (!G.pay(m)) return 'cancel'; k.wealth += m; N.touch(k); G.dStart(); G.dPush('love', N.addLove(k, k.pers === 'gold' ? 22 : 12)); var dl = G.dEnd(); return res(a, '{n}抱着你不撒手。|{n} hugged you and wouldn\'t let go.', { n: k.name }, dl); } });
    add.push({ id: 'ghouse', n: '给ta买套房|Buy Them a Home', i: '🏠', e: 10, $: 600000, if: function () { return !n.home; }, run: async function (k, a) { var m = G.$(600000); if (!G.pay(m)) return 'cancel'; k.wealth += m; k.home = 1; N.touch(k); G.dStart(); G.dPush('love', N.addLove(k, 25)); k.loyal = G.clamp(k.loyal + 12, 0, 100); var dl = G.dEnd(); return res(a, '房产证上写着{n}的名字。|The deed has {n}\'s name on it.', { n: k.name }, dl); } });
    add.push({ id: 'snoop', n: '偷看ta的手机|Check Their Phone', i: '📱', e: 10, run: async function (k, a) {
      var L = D.ensure(k); N.touch(k);
      if (!G.ch(.55 + p.st.smarts / 300)) { G.dStart(); G.dPush('love', N.addLove(k, -12)); var d1 = G.dEnd(); return res(a, '你刚拿起手机就被{n}发现了。|{n} caught you the moment you picked up the phone.', { n: k.name }, d1); }
      if (!L.length) return res(a, '翻了半天，全是外卖和工作群。{n}很清白。|Nothing but food orders and work chats. {n} is clean.', { n: k.name });
      L.forEach(function (x) { x.found = 1; });
      return res(a, '你发现{n}还有别人：{x}。去“秘密关系网”里处理吧。|You found out {n} is also seeing {x}. Deal with it under Secrets.', { n: k.name, x: G.join(L.map(function (x) { return x.name; }), '、', ', ') });
    } });
    if (n.rel === 'affair') add.push({ id: 'promote', n: '让ta转正|Make It Official', i: '👑', e: 10, run: async function (k, a) {
      var old = N.partner();
      if (old && !(await G.UI.confirm(G.L(a.n), G.L('这会和{n}分开。确定吗？|This ends things with {n}. Are you sure?', { n: old.name })))) return 'cancel';
      D.promote(k); return res(a, '{n}终于不用躲躲藏藏了。|{n} no longer has to hide.', { n: k.name });
    } });
    var bi = out.map(function (x) { return x.id; }).indexOf('block'); if (bi < 0) bi = out.length;
    return out.slice(0, bi).concat(add, out.slice(bi));
  };
  D.promote = function (n) {
    var old = N.partner();
    if (old && old !== n) { if (old.rel === 'spouse') LO.divorce(old, false); else LO.breakup(old); }
    n.kept = 0; n.rel = 'contact'; LO.becomeLovers(n);
  };

  /* ---------- meet one more side lover ---------- */
  G.ACT_CATS.forEach(function (c) {
    if (c.id !== 'social') return;
    c.items.push({ id: 'side', n: '认识小三/小四|Find a Side Lover', i: '🌶️', e: 15, a: [18, 70], if: function () { return !!N.partner() && D.affairs().length < 5; }, run: async function (a) {
      var list = []; for (var i = 0; i < 3; i++) list.push(N.mkRomantic({ rel: 'contact', love: G.ri(10, 40), aff: G.ri(5, 20) }));
      var who = await G.pickPerson(G.L(a.n), G.L('你背着对象，偷偷认识了几个人……|Behind your partner\'s back, you meet a few people...'), list);
      if (!who) return 'cancel';
      G.addStat('karma', -5);
      if (!G.ch(.25 + N.attract(who) * .75)) return res(a, '{n}对你没兴趣。|{n} wasn\'t interested.', { n: who.name });
      who.rel = 'affair'; who.love = 55; who.pin = 1; G.inc('affairs');
      return res(a, '{n}成了你的{r}。|{n} is now your {r}.', { n: who.name, r: rank(D.affairs().indexOf(who)) });
    } });
  });

  /* ---------- the yearly drama ---------- */
  D.tick = function (Q) {
    var p = P(), y = G.S.year;
    if (p.surro && p.surro.due <= y) Q.push({ id: 'sys_surro', prm: { plan: p.surro.plan, mate: p.surro.with } }), p.surro = null;
    // side lovers whose partner in crime is gone disappear with them
    N.all(function (n) { return n.rel === 'third'; }).forEach(function (n) {
      var t = G.S.npcs[n.of];
      if (!n.alive || !t || !t.alive || (t.rel !== 'father' && t.rel !== 'mother' && t.id !== p.partner)) end(n);
    });
    if (p.age < 18 || p.jail) return;
    D.ensureAll();
    var cur = N.partner(); if (cur && cur.cheat && adult(cur) && !D.thirds(cur).length) D.addThird(cur);
    var found = false;
    D.targets().forEach(function (t) {
      var L = D.thirds(t);
      if (L.length < 2 && G.ch((100 - t.loyal) / 100 * .06)) L.push(D.addThird(t));
      else if (L.length && G.ch(.05)) { end(L.pop()); }
      var hidden = L.filter(function (x) { return !x.found; });
      if (found || !hidden.length) return;
      var isPar = t.rel === 'father' || t.rel === 'mother';
      if (!G.ch(isPar ? .05 : .06)) return;
      found = true; hidden[0].found = 1;
      if (isPar) Q.push({ id: 'sys_parent_found', nid: hidden[0].id });
      else { t.cheat = 1; Q.push({ id: 'sys_partner_cheat', nid: t.id }); }
    });
    var A = D.affairs(), pt = N.partner();
    if (A.length >= 2 && G.ch(.2)) Q.push({ id: 'sys_side_clash', nid: A[0].id, prm: { other: A[1].id } });
    else if (A.length && pt && pt.rel === 'lover' && G.ch(.12)) Q.push({ id: 'sys_side_caught', nid: A[0].id });
    else { var want = A.filter(function (x) { return x.love >= 70; })[0]; if (want && G.ch(.12)) Q.push({ id: 'sys_side_demand', nid: want.id }); }
  };

  function still(c) { return !!(c.npc && c.npc.alive && c.npc.rel === 'affair'); }
  G.evs([
    { id: 'sys_surro', sys: 1, title: '代孕结果|Surrogacy', icon: '👶',
      t: '一年过去了，中介打来了电话。|A year has passed. The agency is on the phone.',
      run: async function (c) {
        var q = D.PLANS.filter(function (x) { return x.id === c.prm.plan; })[0] || D.PLANS[0];
        if (q.id === 'under' && G.ch(.25)) { var fine = Math.min(Math.max(0, c.p.money), Math.round(c.$(30000))); c.money(-fine); G.addStat('heat', 15); c.add('happy', -12); return G.L('地下中介被查了，你被罚了{m}，什么也没得到。|The broker was raided. You were fined {m} and got nothing.', { m: G.M(fine) }); }
        if (!G.ch(q.ok)) { c.add('happy', -8); return q.id === 'under' ? '中介卷钱跑路了。|The broker ran off with your money.' : '很遗憾，这次没有成功。|Sadly, it didn\'t work this time.'; }
        var mate = c.S.npcs[c.prm.mate] || null;
        var k = await LO.baby(mate); if (!k) { c.add('happy', -8); return '很遗憾，这次没有成功。|Sadly, it didn\'t work this time.'; } var names = [k.name];
        if (G.ch(.12)) { LO._twin = true; try { var k2 = await LO.baby(mate); if (k2) names.push(k2.name); } finally { LO._twin = false; } }
        return G.L(names.length > 1 ? '是双胞胎！{k}来到了你们身边。|Twins! {k} have arrived.' : '{k}来到了你们身边。|{k} has arrived.', { k: G.join(names, '和', ' and ') });
      } },
    { id: 'sys_parent_found', sys: 1, title: '撞见了秘密|You Saw Something', icon: '🫢', bad: 1,
      t: function (c) { var t = c.S.npcs[c.npc.of]; c.prm.par = t.name; c.prm.who = D.ownerName(t); return '你撞见{who}{par}和{n}手挽着手。原来{who}在外面有人了。|You saw {who}, {par}, arm in arm with {n}. There is someone else.'; },
      prep: function (c) { if (!c.npc || c.npc.rel !== 'third' || !c.S.npcs[c.npc.of]) return false; },
      o: [
        { t: '装作没看见|Pretend you saw nothing', run: function (c) { c.add('happy', -6); G.addStat('stress', 8); return '你把这件事压在了心底。之后可以在“秘密关系网”里处理。|You bury it. You can deal with it later under Secrets.'; } },
        { t: '现在就去处理|Deal with it now', run: async function (c) { await D.handle(c.npc); return null; } }
      ] },
    { id: 'sys_side_clash', sys: 1, title: '撞车了|Worlds Collide', icon: '💥', bad: 1,
      t: function (c) { var o = c.S.npcs[c.prm.other]; c.prm.m = o ? o.name : ''; return '{n}和{m}在你常去的餐厅撞见了，两个人都在等你解释。|{n} and {m} ran into each other at your usual restaurant. Both want answers.'; },
      prep: function (c) { var o = c.S.npcs[c.prm.other]; return still(c) && !!o && o.alive && o.rel === 'affair'; },
      o: [
        { t: '花钱两边哄好|Spend money to calm them both', run: function (c) { var m = c.$(20000); if (!c.pay(m)) { N.addLove(c.npc, -15); N.addLove(c.S.npcs[c.prm.other], -15); return '你掏不出钱，两个人一起骂了你一顿。|You couldn\'t pay, and they both tore into you.'; } N.addLove(c.npc, 4); N.addLove(c.S.npcs[c.prm.other], 4); return '两份礼物，两套说辞，暂时过关。|Two gifts, two stories. You survive for now.'; } },
        { t: '只留下{n}|Keep only {n}', run: function (c) { var o = c.S.npcs[c.prm.other]; o.rel = 'ex'; o.love = 0; o.kept = 0; return '{m}哭着走了。|{m} left in tears.'; } },
        { t: '让他们自己解决|Let them sort it out', run: function (c) { var o = c.S.npcs[c.prm.other]; N.addLove(o, -25); N.addLove(c.npc, -25); c.add('happy', -8); c.add('karma', -5); return '场面一度失控，整条街都知道了。|It spiralled, and the whole street heard about it.'; } }
      ] },
    { id: 'sys_side_caught', sys: 1, title: '被发现了|Found Out', icon: '🔥', bad: 1,
      t: function (c) { var pt = N.partner(); c.prm.s = pt ? pt.name : ''; return '{s}发现了你和{n}的事。|{s} found out about you and {n}.'; },
      prep: function (c) { var pt = N.partner(); return still(c) && !!pt && pt.rel === 'lover'; },
      o: [
        { t: '道歉，和{n}断了|Apologize and end it with {n}', run: function (c) { var pt = N.partner(); c.npc.rel = 'ex'; c.npc.love = 0; if (G.ch(.6)) { N.addLove(pt, -25); return '{s}红着眼眶原谅了你。|{s} forgave you, red-eyed.'; } LO.breakup(pt); return '{s}还是和你分手了。|{s} left you anyway.'; } },
        { t: '和{s}分手，选{n}|Leave {s} for {n}', run: function (c) { D.promote(c.npc); return '你和{n}正式在一起了。|You and {n} are official.'; } },
        { t: '死不承认|Deny everything', run: function (c) { var pt = N.partner(); if (G.ch(.2 + c.p.st.eq / 300)) { N.addLove(pt, -8); return '{s}半信半疑地放过了你。|{s} half believed you and let it go.'; } LO.breakup(pt); return '证据摆在面前，{s}转身就走。|Faced with the proof, {s} walked out.'; } }
      ] },
    { id: 'sys_side_demand', sys: 1, title: '要个名分|I Want More', icon: '💢',
      t: '{n}说：“我不想再躲下去了。你到底选谁？”|{n} says, "I\'m done hiding. Who do you choose?"',
      prep: function (c) { return still(c); },
      o: [
        { t: '选{n}|Choose {n}', run: function (c) { D.promote(c.npc); return '你做出了选择。|You made your choice.'; } },
        { t: '再等等我|Ask for more time', run: function (c) { if (G.ch(.5)) { N.addLove(c.npc, -10); return '{n}叹了口气，又一次相信了你。|{n} sighed and believed you once more.'; } c.npc.rel = 'ex'; c.npc.love = 0; return '{n}等够了，离开了你。|{n} has waited long enough and leaves.'; } },
        { t: '给一笔钱结束|End it with a payment', run: function (c) { var m = c.$(50000); if (!c.pay(m)) { N.addLove(c.npc, -20); return '你拿不出钱，{n}更生气了。|You couldn\'t pay, and {n} got angrier.'; } c.npc.wealth += m; c.npc.rel = 'ex'; c.npc.love = 0; c.npc.kept = 0; return '{n}收下钱，头也没回。|{n} took the money and never looked back.'; } }
      ] }
  ]);
  // the built-in betrayal popup now names real people: show them, and drop them once it is settled
  var pc = G.EV.sys_partner_cheat;
  if (pc) {
    var prep0 = pc.prep;
    pc.prep = function (c) { if (prep0.apply(this, arguments) === false) return false; D.ensure(c.npc); if (!D.thirds(c.npc).length) D.addThird(c.npc); D.thirds(c.npc).forEach(function (x) { x.found = 1; }); };
    pc.o.forEach(function (o) { var run0 = o.run; o.run = function (c) { var r = run0.apply(this, arguments); D.thirds(c.npc).forEach(end); return r; }; });
  }
  var wt = G.world.tick;
  G.world.tick = function (Q) { var r = wt.apply(this, arguments); D.tick(Q); return r; };
})();
