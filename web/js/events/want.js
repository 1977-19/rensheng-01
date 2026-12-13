/* v3.7 wishes: young suitors, love & pregnancy (adults only), bride price with house and car, pinned
   contacts, allowances and New Year money, child talent, family objections, gifted officers, sharper AI
   residents, leaner wages and richer crime. Every romance rule here requires both people to be adults. */
(function () {
  'use strict';
  var N = G.N, LO = G.love;
  function S() { return G.S; }
  function P() { return G.S.p; }
  function rich() { var p = P(); try { return G.netWorth() >= (p.country === 'cn' ? 1e8 : G.$(14e6)); } catch (e) { return false; } }
  function highborn() { var p = P(); return !!(p.flags.monarch || p.origin === 'royal' || p.st.fame >= 70 || rich()); }
  function youngPref() { var p = P(); return p.age >= 30 && p.agePref !== 'peer'; }
  function partners() { return N.all(function (n) { return n.alive && ['spouse', 'lover', 'affair'].indexOf(n.rel) >= 0; }); }
  function round(v) { var m = Math.pow(10, Math.max(0, String(Math.round(Math.abs(v))).length - 2)); return Math.round(v / m) * m; }

  /* ---------- who comes knocking ---------- */
  var mk = N.mkRomantic;
  N.mkRomantic = function (o) {
    o = Object.assign({}, o || {});
    var p = P(), high = p.age >= 20 && highborn();
    // royals, stars and the very rich are courted by good-looking people, not by whoever happens by
    if (high && o.looks == null) o.looks = G.ri(80, 99);
    var n = mk.call(this, o);
    if (!n) return n;
    if (youngPref()) { n.by = S().year - G.ri(20, Math.min(28, p.age)); }
    if (high && !(n.tags || []).length && N.age(n) >= 20) { n.vain = 1; if (G.ch(.6)) n.pers = 'gold'; }
    return n;
  };
  // an older suitor is not turned away for age alone when both are adults
  var attract = N.attract;
  N.attract = function (n) {
    var p = P(), na = N.age(n);
    if (!(youngPref() && na >= 20 && p.age - na > 8)) return attract.apply(this, arguments);
    var by = n.by; n.by = S().year - (p.age - 8);
    try { return attract.apply(this, arguments); } finally { n.by = by; }
  };
  var tick = LO.tick;
  LO.tick = function (Q) {
    tick.apply(this, arguments);
    var p = P();
    if (p.jail || p.age < 20 || p.noSuitors) return;
    // at least one adult comes forward every year
    if (!Q.some(function (q) { return q.id === 'sys_admirer'; })) {
      var a = N.mkRomantic({ love: G.ri(45, 80), aff: G.ri(15, 40) });
      if (a && N.age(a) >= 18) Q.push({ id: 'sys_admirer', nid: a.id });
    }
    N.all(function (n) { return n.alive && n.vain && (n.rel === 'lover' || n.rel === 'affair' || n.rel === 'spouse'); }).slice(0, 1).forEach(function (n) { Q.push({ id: 'sys_vain', nid: n.id }); });
  };

  /* ---------- a new relationship between adults can bring a child at once ---------- */
  function rollNew() {
    var s = S(); if (!s || !s.p || s.dead) return;
    var first = !s.rollInit; s.rollInit = 1;
    partners().forEach(function (n) {
      if (n.rolled) return;
      n.rolled = 1;
      var p = s.p;
      if (first || n.rel === 'spouse' || p.age < 18 || N.age(n) < 18 || !LO.canConceive(n)) return;
      var wa = p.g === 'f' ? p.age : N.age(n), ch = wa < 30 ? .25 : wa < 38 ? .18 : wa < 45 ? .08 : 0;
      if (!G.ch(ch)) return;
      if (p.g === 'f') p.preg = { with: n.id, due: s.year + 1 }; else n.preg = { due: s.year + 1, by: 'p' };
      var t = p.g === 'f' ? G.L('刚在一起不久，你就发现自己怀了{n}的孩子。|Soon after getting together, you find you\'re pregnant with {n}\'s child.', { n: n.name }) : G.L('刚在一起不久，{n}告诉你：她怀孕了。|Soon after getting together, {n} tells you she\'s pregnant.', { n: n.name });
      G.log(t); if (G.UI && G.UI.toast) G.UI.toast(t);
    });
  }
  G.on('change', rollNew);

  /* ---------- pinned contacts ---------- */
  var acts = G.npcActs;
  G.npcActs = function (n) {
    var out = acts.apply(this, arguments) || [], p = P();
    if (!n || !n.alive) return out;
    var a = N.age(n), kid = n.rel === 'child' || n.rel === 'grandchild';
    out.push({ id: 'top', n: n.top ? '取消置顶|Unpin' : '置顶|Pin to Top', i: '📌', e: 0, run: function (k) { k.top = k.top ? 0 : 1; if (k.top) k.pin = 1; G.save('auto'); G.emit('change'); G.UI.toast(G.L(k.top ? '已置顶{n}|Pinned {n}' : '已取消置顶{n}|Unpinned {n}', { n: k.name })); return 'cancel'; } });
    if (kid) {
      out.push({ id: 'rename', n: '改名改姓|Change Name', i: '✒️', e: 0, run: async function (k) {
        var sur = await G.UI.input({ title: G.L('改姓（留空不改）|New surname (blank keeps it)'), text: G.T(k.name) });
        var giv = await G.UI.input({ title: G.L('改名（留空不改）|New given name (blank keeps it)'), text: G.T(k.name) });
        if (!sur && !giv) return 'cancel';
        var clean = function (x) { x = String(x || '').replace(/[|<>]/g, '').trim().slice(0, 16); return x ? x + '|' + x : null; };
        var s2 = clean(sur) || k.sur, g2 = clean(giv) || k.giv || N.givOf(k.name, k.sur);
        k.sur = s2; k.giv = g2; k.name = G.mkName(k.cul || p.cul || G.C[p.country].names, s2, g2, k.g);
        G.save('auto'); G.emit('change');
        return G.result('改名改姓|Change Name', '从今天起，TA叫{n}。|From today the name is {n}.', { n: k.name }, [], '✒️');
      } });
      if (a < 18) out.push({ id: 'yasui', n: '设置每年压岁钱|Set Yearly New Year Money', i: '🧧', e: 0, run: async function (k) {
        var sets = yasuiSets();
        var items = sets.map(function (v) { return { t: G.M(v), icon: '🧧', sub: p.yasui === v ? G.T('当前|current') : '' }; });
        items.push({ t: G.L('改这四个档位|Edit the four amounts'), icon: '✏️' }, { t: G.L('不给了|Stop'), icon: '✖️' });
        var i = await G.UI.pick({ title: G.L('每年过年给每个孩子、孙辈多少？|New Year money for each child and grandchild?'), items: items });
        if (i < 0) return 'cancel';
        if (i === 4) {
          var txt = await G.UI.input({ title: G.L('四个金额，用逗号隔开|Four amounts, comma separated'), text: sets.join(',') });
          var v = String(txt || '').split(/[,，\s]+/).map(Number).filter(function (x) { return x > 0 && isFinite(x); }).slice(0, 4);
          if (v.length) p.yasuiSets = v.map(Math.round);
          return 'cancel';
        }
        p.yasui = i === 5 ? 0 : sets[i]; G.save('auto');
        return G.result('压岁钱|New Year Money', p.yasui ? '以后每年过年，每个未成年的孩子和孙辈都会收到{m}。|From now on every minor child and grandchild gets {m} each New Year.' : '压岁钱停掉了。|New Year money stopped.', { m: G.M(p.yasui) }, [], '🧧');
      } });
    }
    // taking another wife or husband: adults only, never anyone you are related to or raised
    var bond = n.rel === 'affair' || n.rel === 'lover';
    if (N.spouse() && N.spouse() !== n && bond && !n.wed2 && p.age >= 20 && a >= 20 && N.canRomance(n)) out.push({ id: 'wed2', n: '娶进门（另一房）|Take as Another Spouse', i: '🏮', e: 10, run: async function (k) {
      var cost = G.$(30000);
      if (!(await G.UI.confirm('另立一房|Another Household', G.L('要办酒席、置房添物，花费约{m}。家里人多半会反对。|It will cost about {m}, and your family will likely object.', { m: G.M(cost) })))) return 'cancel';
      if (!G.pay(cost)) return G.result('另立一房|Another Household', '钱不够。|Not enough money.', null, [], '🏮');
      k.wed2 = 1; k.rel = 'affair'; k.pin = 1; N.addLove(k, 15);
      var sp = N.spouse(); G.dStart(); G.dPush('love', N.addLove(sp, -30));
      N.rel('father', 'mother', 'child').forEach(function (x) { N.addAff(x, -10); }); var dl = G.dEnd();
      G.major('把{n}娶进了门|Took {n} into the household', { n: k.name });
      return G.result('另立一房|Another Household', '{n}进了门。{s}三天没跟你说话。|{n} joined the household. {s} didn\'t speak to you for three days.', { n: k.name, s: sp.name }, dl, '🏮');
    } });
    return out;
  };
  var relName = N.relName;
  N.relName = function (n) { return n.wed2 && n.rel === 'affair' ? (n.g === 'f' ? '二房太太|Second Wife' : '二房先生|Second Husband') : relName.apply(this, arguments); };
  var sheet = G.UI && G.UI.sheet;
  if (sheet) G.UI.sheet = function (title, build) {
    var args = Array.prototype.slice.call(arguments);
    if (title === '关系|Relationships') args[1] = function (b) {
      var r = build.apply(this, arguments);
      var tops = N.all(function (n) { return n.top; });
      var box = document.createDocumentFragment();
      if (tops.length) box.appendChild(G.h('div', { class: 'grp' }, G.T('📌 置顶|📌 Pinned')));
      tops.forEach(function (n) {
        box.appendChild(G.h('button', { class: 'row', onclick: G.UI.tap(function () { G.UI.profile(n); }) },
          G.h('div', { class: 'avs', html: G.avatarOf(n) }), G.h('div', { class: 'tx' }, G.h('div', { class: 't' }, G.T(n.name)), G.h('div', { class: 's' }, G.T(N.relName(n)) + ' · ' + G.T('{a}岁|age {a}').replace('{a}', N.age(n))))));
      });
      b.insertBefore(box, b.firstChild);
      return r;
    };
    return sheet.apply(this, args);
  };

  /* ---------- allowances reach grandchildren too, and New Year money arrives every year ---------- */
  function yasuiSets() { return P().yasuiSets || [G.$(140), G.$(280), G.$(420), G.$(700)].map(round); }
  var famTick = G.family.tick;
  G.family.tick = function (Q) {
    var grand = N.rel('grandchild').filter(function (k) { return k.alive && k.allow; }), w0 = grand.map(function (k) { return k.wealth || 0; });
    var r = famTick.apply(this, arguments), p = P();
    grand.forEach(function (k, i) {
      if ((k.wealth || 0) - w0[i] >= k.allow) return;
      if (G.pay(k.allow)) { k.wealth = (k.wealth || 0) + k.allow; N.addAff(k, G.ri(1, 3)); } else { k.allow = 0; N.addAff(k, -5); }
    });
    if (p.yasui) {
      var kids = N.rel('child', 'grandchild').filter(function (k) { return k.alive && N.age(k) < 18; }), got = 0;
      kids.forEach(function (k) { if (G.pay(p.yasui)) { k.wealth = (k.wealth || 0) + p.yasui; N.addAff(k, 2); got++; } });
      if (got) G.log('🧧 过年了，你给{c}个孩子每人发了{m}压岁钱。|🧧 New Year: you gave {m} to each of {c} children.', { c: got, m: G.M(p.yasui) });
    }
    return r;
  };
  var info = G.npcInfo;
  G.npcInfo = function (n) {
    var rows = info.apply(this, arguments);
    if (n.rel === 'child' || n.rel === 'grandchild') {
      if (n.chosen) rows.unshift(['天赋|Gift', G.T('🌟 天选继承人|🌟 Born heir')]);
      if (n.allow && (n.rel === 'grandchild' || N.age(n) >= 22)) rows.push(['每月零花钱|Monthly allowance', G.fm(Math.round(n.allow / 12))]);
      rows.push(['存款|Savings', G.fm(Math.round(n.wealth || 0))]);
    }
    return rows;
  };

  /* ---------- children: a few are extraordinary, most are not, and nothing is guaranteed ---------- */
  var baby = LO.baby;
  LO.baby = async function () {
    var k = await baby.apply(this, arguments);
    if (!k) return k;
    if (G.ch(.07)) { k.chosen = 1; k.looks = G.ri(90, 100); k.smarts = G.ri(90, 100); k.eq = G.ri(80, 98); G.major('{n}天生不凡，像是天选的继承人。|{n} seems born to inherit it all.', { n: k.name }); }
    else { k.smarts = Math.round((k.smarts || 50) * .86); if (G.ch(.04)) k.smarts = G.ri(88, 99); }
    return k;
  };

  /* ---------- bride price, house and car ---------- */
  var marry = LO.marry;
  LO.marry = async function (n) {
    var p = P(), A = S().assets;
    if (p.g === 'm' && n.g === 'f' && !rich()) {
      var needH = !A.houses.length && (n.vain || n.pers === 'gold' || G.ch(.5)), needC = !A.cars.length && (n.vain || n.pers === 'gold' || G.ch(.35));
      if (needH || needC) {
        var want = needH && needC ? '房子和车|a house and a car' : needH ? '一套房子|a house' : '一辆车|a car';
        var soft = !n.vain && n.pers !== 'gold' && n.love >= 80;
        var i = await G.UI.event({ title: G.L('谈婚论嫁|Talking Terms'), text: G.L('{n}家里说：结婚可以，先要有{w}。|{n}\'s family says: marriage is fine, but first there must be {w}.', { n: n.name, w: G.L(want) }), opts: [{ t: G.L('好，我先去置办|All right, I\'ll get them first') }, { t: G.L(soft ? '让她去劝劝家里|Ask her to talk them round' : '能不能先结婚后买|Can we marry first and buy later?') }] });
        if (i === 0 || !(soft ? G.ch(.8) : G.ch(.12))) { n.engaged = 0; N.addLove(n, i === 0 ? -3 : -15); return false; }
      }
    }
    return marry.apply(this, arguments);
  };

  /* ---------- events ---------- */
  G.evs([
    { id: 'sys_vain', sys: 1, title: '想要的礼物|A Wish List', icon: '👜',
      prep: function (c) { if (!c.npc || !c.npc.alive) return false; c.prm.a = G.M(G.$(20000)); c.prm.b = G.M(G.$(3000)); },
      t: '{n}翻着杂志说，闺蜜们今年都换了新包、新车，她每个月的零花钱也不够用了。|{n} flips through a magazine: her friends all have new bags and cars, and her allowance never lasts.',
      o: [
        { t: '买奢侈品，再给零花钱（{a}）|Luxury gifts and spending money ({a})', dis: function (c) { return c.p.money < G.$(20000); }, run: function (c) { G.pay(G.$(20000)); c.npc.wealth += G.$(20000); N.addLove(c.npc, 12); return '{n}笑得眼睛都弯了。|{n} beams.'; } },
        { t: '只给零花钱（{b}）|Just spending money ({b})', dis: function (c) { return c.p.money < G.$(3000); }, run: function (c) { G.pay(G.$(3000)); c.npc.wealth += G.$(3000); N.addLove(c.npc, -2); return '{n}嘟了嘟嘴，还是收下了。|{n} pouts but takes it.'; } },
        { t: '不给|No', run: function (c) { N.addLove(c.npc, -20); if (c.npc.rel !== 'spouse' && c.npc.love < 30) { if (N.partner() === c.npc) c.p.partner = null; c.npc.rel = 'ex'; return '{n}拉黑了你，听说很快有了新的“赞助人”。|{n} blocked you and soon found a new patron.'; } return '{n}好几天没给你好脸色。|{n} gives you the cold shoulder for days.'; } }
      ] },
    { id: 'w_match', title: '门当户对|A Suitable Match', icon: '🏮', a: [22, 36], rep: 1, cd: 3, sys: 1,
      prep: function () { if (N.partner() || !N.rel('father', 'mother').some(function (x) { return x.alive; })) return false; },
      t: '爸妈托人打听了一圈，说有位门当户对的人选：“家世、学历都配得上咱们家，见一面吧。”|Your parents have found someone of matching station: "Good family, good schooling. Just meet once."',
      o: [
        { t: '去见见|Meet them', run: function (c) { var t = G.love.eliteTags(); var n = N.mkRomantic({ tags: t.length ? [G.pick(t)] : [], rel: 'contact', love: G.ri(30, 55), aff: G.ri(20, 40) }); if (!n) return '对方临时有事，没见成。|They had to cancel.'; n.pin = 1; return G.L('你认识了{n}（{a}岁），聊得还不错。可以在关系里继续约会。|You met {m} ({a}). You can keep dating from your contacts.', { n: n.name, m: n.name, a: N.age(n) }); } },
        { t: '我的婚事自己做主|I choose for myself', run: function () { N.rel('father', 'mother').forEach(function (x) { N.addAff(x, -6); }); return '爸妈叹了口气。|Your parents sigh.'; } }
      ] },
    { id: 'w_object', sys: 1, title: '有人劝你|A Word of Warning', icon: '🍵',
      prep: function (c) {
        var w = N.all(function (n) { return n.alive && (n.rel === 'father' || n.rel === 'mother' || n.rel === 'friend' || n.rel === 'bestie' || (n.rel === 'child' && N.age(n) >= 18)); });
        if (!w.length) return false; c.prm.w = G.pick(w).name;
      },
      t: '{w}把你叫出来喝茶：“外面那些人的事，大家都知道了。收手吧，别把这个家毁了。”|{w} takes you out for tea: "Everyone knows about your other relationship. Stop before you wreck this family."',
      o: [
        { t: '听劝，断干净|Listen and end it', run: function (c) { N.rel('affair').forEach(function (a) { a.rel = 'ex'; a.love = 0; a.wed2 = 0; }); c.p.objected = 0; c.add('karma', 6); return '你把那边断了。|You ended it.'; } },
        { t: '我的事不用别人管|It\'s my life', run: function (c) {
          c.p.objected = (c.p.objected || 0) + 1; N.rel('father', 'mother', 'friend').forEach(function (x) { N.addAff(x, -8); });
          if (c.p.objected >= 3 && !c.p.flags.disinherited && N.rel('father', 'mother').some(function (x) { return x.alive; })) { c.p.flags.disinherited = 1; G.major('被取消了继承资格|Disinherited by the family'); return '家里开了会：从今往后，家产没有你的份。|The family met: you are cut out of the inheritance.'; }
          return '{w}摇着头走了。|{w} walked away shaking their head.';
        } }
      ] },
    { id: 'w_kidmate', sys: 1, title: '孩子带了对象回家|Your Child Brings Someone Home', icon: '👫',
      prep: function (c) { if (!c.npc || !c.npc.alive) return false; c.prm.m = c.prm.match ? '家世相当|from a family much like yours' : '家境差得很远|from a very different background'; },
      t: '{n}带了个对象回家。打听下来，对方{m}。|{n} brought a partner home. It turns out they are {m}.',
      o: [
        { t: '支持|Give your blessing', run: function (c) { N.addAff(c.npc, 10); c.add('happy', 3); return '{n}松了一口气。|{n} is relieved.'; } },
        { t: '不同意|Object', run: function (c) { if (G.ch(.5)) { N.addAff(c.npc, -10); return '{n}难过了很久，还是分了。|{n} took it hard but broke it off.'; } N.addAff(c.npc, -25); return '{n}摔门而出：“这辈子是我自己过！”|{n} slammed the door: "It\'s my life!"'; } }
      ] },
    { id: 'w_crush', title: '情窦初开|First Crush', icon: '🌸', a: [14, 17],
      t: '你和班里的一个同学走得很近，每天放学一起回家。老师好像看出来了。|You\'ve grown close to a classmate and walk home together every day. The teacher seems to have noticed.',
      o: [
        { t: '约好一起考个好大学|Promise to study for a good university together', run: function (c) { c.add('smarts', 3); c.add('happy', 5); if (c.p.edu) c.p.edu.perf = G.clamp((c.p.edu.perf || 50) + 6, 0, 100); return '你们成了彼此学习的动力。|You push each other to study.'; } },
        { t: '整天想着TA|Daydream all day', run: function (c) { c.add('happy', 8); if (c.p.edu) c.p.edu.perf = G.clamp((c.p.edu.perf || 50) - 12, 0, 100); return '成绩掉了一大截，家长被请到了学校。|Your grades slid and your parents were called in.'; } },
        { t: '保持距离|Keep your distance', run: function (c) { c.add('smarts', 1); c.add('happy', -3); return '你把心思藏了起来。|You keep the feeling to yourself.'; } }
      ] }
  ]);

  /* ---------- yearly: gossip, children's partners, officers, AI and everyone's careers ---------- */
  var wt = G.world.tick;
  G.world.tick = function (Q) {
    var r = wt.apply(this, arguments), s = S(), p = s.p;
    if (N.spouse() && N.rel('affair').length && G.ch(.3)) Q.push({ id: 'w_object' });
    if (!N.partner() && p.age >= 22 && p.age <= 36 && G.famClass && G.famClass() >= 2 && G.ch(.25)) Q.push({ id: 'w_match' });
    N.rel('child').some(function (k) {
      var a = N.age(k);
      if (!k.alive || a < 22 || a > 35 || k.matched || k.spouseId || !G.ch(.12)) return false;
      k.matched = 1; Q.push({ id: 'w_kidmate', nid: k.id, prm: { match: G.ch(.5) ? 1 : 0 } }); return true;
    });
    // family money: ordinary parents leave little, sometimes nothing
    var cls = G.famClass ? G.famClass() : 1;
    N.rel('father', 'mother').forEach(function (x) {
      if (p.flags.disinherited) x.wealth = 0;
      else if (cls < 2) x.wealth = Math.min(x.wealth || 0, G.$(cls < 1 ? 6000 : 30000));
    });
    // gifted children build companies of their own
    N.rel('child', 'grandchild').forEach(function (k) {
      if (!k.alive || !k.chosen) return; var a = N.age(k);
      if (a >= 25 && !k.founder && G.ch(.2)) { k.founder = 1; k.job = '公司创始人|Company Founder'; k.jobT = k.jobBase = k.job; k.inc = G.$w(400000); G.major('{n}创办了自己的公司。|{n} founded a company.', { n: k.name }); }
      if (k.founder) { k.wealth = Math.round(Math.max(k.wealth || 0, G.$(1e6)) * G.rf(1.08, 1.4)); }
    });
    // every adult keeps making the sensible move: work pays a little more each year and savings earn
    N.all(function (n) { return n.alive && !n.folk && n.inc > 0 && N.age(n) >= 22 && N.age(n) < 60; }).forEach(function (n) { n.inc = Math.round(n.inc * 1.03); n.wealth = Math.round((n.wealth || 0) * 1.03 + n.inc * .25); });
    return r;
  };

  /* officers with a real gift are promoted on merit, not on years served */
  var mil = G.mil.tick;
  G.mil.tick = function (Q) {
    var p = P(), m = p.mil;
    if (m && m.off && !p.jail && (p.st.smarts >= 85 || (m.merit >= 40 && p.st.smarts >= 75 && p.h.fit >= 70))) {
      m.yr = Math.max(m.yr, 9); m.merit += 4;
      if (!m.genius) { m.genius = 1; G.log('首长看中了你的天赋：以后立功够了就破格提拔，不用熬年限。|Your commander sees rare talent: merit alone will now earn promotion, with no time-in-rank.'); }
    }
    return mil.apply(this, arguments);
  };

  /* the town's residents choose what benefits them most */
  var F = G.folk;
  if (F && F.DECISIONS) {
    var MISHAP = { laid: 1, sick: 1, scam: 1, divorce: 1, cheat: 1, caught: 1, fight: 1, lotto: 1, viral: 1, help: 1, baby: 1 };
    var VALUE = { promo: 5, hop: 3, study: 3, stock: 3, house: 3, biz: 3, hired: 8, gym: 2, wed: 3, therapy: 2, charity: 1, lieflat: 0, pet: 1, trip: 1, car: 1, hobby: 1.5, date: 2, split: .3, school: 4, play: .5 };
    F.DECISIONS.forEach(function (d) {
      var w = d.w, run = d.run;
      if (MISHAP[d.id]) { d.w = function (r) { return w(r) * .5; }; return; }
      d.w = function (r) { var x = w(r); return x * Math.pow(VALUE[d.id] == null ? 1 : VALUE[d.id] + .05, 2); };
      if (d.id === 'biz' || d.id === 'stock') d.run = function (r) { var i = r.inc, m = r.wealth, t = run(r); if (r.inc < i) r.inc = i; if (r.wealth < m) r.wealth = Math.round(m * .97); return t; };
    });
  }

  /* ---------- money is harder to earn honestly; the underworld pays more ---------- */
  var wage = G.$w;
  G.$w = function () { return Math.round(wage.apply(this, arguments) * .7); };
  var qa = G.career.qualifyAt;
  if (qa) G.career.qualifyAt = function () {
    var r = qa.apply(this, arguments), cc = G.C[P().country] || {};
    if (r && cc.wg != null) r.ch = G.clamp(r.ch * (cc.wg < .2 ? .45 : cc.wg < .4 ? .7 : 1), .02, .95);
    return r;
  };
  [G.crime, G.gang].forEach(function (m) {
    if (!m || !m.tick) return; var t = m.tick;
    m.tick = function () { var p = P(), before = p.money, r = t.apply(this, arguments); if (p.money > before) p.money += Math.round((p.money - before) * .8); return r; };
  });
  (G.ACT_CATS || []).forEach(function (c) {
    if (c.id !== 'crime' && c.id !== 'gray') return;
    c.items.forEach(function (a) { var run = a.run; a.run = async function () { var p = P(), before = p.money, r = await run.apply(this, arguments); if (p.money > before) { p.money += Math.round((p.money - before) * .8); G.emit('change'); } return r; }; });
  });
})();
