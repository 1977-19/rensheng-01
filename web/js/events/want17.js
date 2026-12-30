/* want17: revenge & hired muscle, assassination by wealth ratio, driving-licence shortcuts, Chinese-style name group,
   heir exam (self-sign-up / by requirements / appoint, with gender limit), rich kids' jobs, leader's child companion plots,
   palace intrigue between wives, exam failure, arranged matches between equals, new jobs */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function fx(p) { return (G.C[p.country] && G.C[p.country].fx) || 1; }
  function nwNow() { try { return G.netWorth(); } catch (e) { return 0; } }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function famRel(n) { return ['child', 'grandchild', 'greatgrand'].indexOf(n.rel) >= 0; }

  /* ================= 报复、保镖、刺杀 ================= */
  function tWealth(n, p) { return Math.max(n.wealth || 0, n.fw || 0, (n.tags && n.tags.length ? G.$(2e6) : 0), G.$(5000)) * (n.c && G.C[n.c] ? (G.C[n.c].fx || 1) / fx(p) : 1); }
  function kill(n, how) {
    var p = P(), s = S();
    n.alive = false; n.died = s.year; n.cause = how; n.pin = 1;
    p.flags.kills = (p.flags.kills || 0) + 1; p.killed = (p.killed || []).concat([{ name: n.name, y: s.year }]);
    G.addStat('karma', -35); G.addStat('stress', 15); G.addStat('happy', -8, true);
    N.all(function (x) { return x.alive && x !== n && ((x.kin && x.kin === n.id) || (n.kids && n.kids.indexOf(x.id) >= 0) || (n.spouseId === x.id)); }).forEach(function (x) { x.aff = clamp((x.aff || 0) - 40, 0, 100); });
    G.major('{n}死了，人们都怀疑是你|{n} died; everyone suspects you', { n: n.name });
  }
  function caught(p, base, ratio) {
    if (G.jailImmune && G.jailImmune(p)) return false;
    if (ratio >= 200) return false; // hundreds of times richer: nobody dares to investigate
    return G.ch(clamp(base - Math.min(.6, ratio / 70), .04, .95));
  }
  function revengeActs(n) {
    var p = P(), out = [];
    if (!n || !n.alive || famRel(n) || N.age(n) < 18 || p.age < 16 || p.jail) return out;
    out.push({ id: 'revEgg', n: '拿鸡蛋砸ta|Pelt Them With Eggs', i: '🥚', e: 5, $: 20, if: function () { return (n.aff || 0) < 50; }, run: async function (k, a) {
      if (!G.pay(G.$(20))) return 'cancel'; k.aff = clamp((k.aff || 0) - G.ri(12, 25), 0, 100); G.addStat('karma', -2); G.addStat('happy', 3); N.touch(k);
      var big = (k.fame || 0) >= 50 || (k.tags && k.tags.length);
      if (G.ch(big ? .4 : .15)) { var f = G.$(G.ri(200, 800)); G.pay(f); return G.result(a.n, '你把鸡蛋甩了出去，{n}满头蛋液。保安当场把你按住，你赔了{m}。|The eggs flew and {n} was dripping yolk. Security pinned you down; you paid {m}.', { n: k.name, m: G.M(f) }, [], a.i); }
      return G.result(a.n, '一盘鸡蛋整整齐齐地飞了出去，{n}站在原地愣了三秒。|A neat volley of eggs, and {n} stood frozen for three seconds.', { n: k.name }, [], a.i);
    } });
    out.push({ id: 'revGuard', n: '找保镖“伺候”ta|Send Bodyguards to Teach Them', i: '🕶️', e: 10, $: 30000, if: function () { return ((n.aff || 0) < 50 || nwNow() / tWealth(n, p) >= 100) && p.money >= G.$(30000); }, run: async function (k, a) {
      if (!(await G.UI.confirm(G.L(a.n), G.L('花{m}找一批保镖去给ta一个教训。下手没轻重，ta可能受重伤甚至死亡，你也可能被追究刑事责任。确定吗？|Pay {m} to have bodyguards teach them a lesson. Things can go too far: they may be badly hurt or die, and you may face criminal charges. Sure?', { m: G.M(G.$(30000)) })))) return 'cancel';
      if (!G.pay(G.$(30000))) return 'cancel'; N.touch(k);
      var tw = tWealth(k, p), ratio = nwNow() / tw, r = Math.random(), txt;
      if (r < .3) { txt = '保镖们在巷子里堵住了{n}，下手太重，{n}没能救回来。|The bodyguards cornered {n} in an alley. It went too far, and {n} did not survive.'; kill(k, '被打死|beaten to death'); if (caught(p, .7, ratio)) { var y = G.crime.jail(G.ri(10, 20), '故意杀人罪|Intentional homicide'); txt += G.L('警方很快查到了你头上，你被判{y}年。|Police traced it to you; you got {y} years.', { y: y }); } else txt += G.L('你的律师把事情摆平了。|Your lawyers made it go away.'); }
      else if (r < .85) { txt = '{n}被打成重伤，躺了好几个月。|{n} was badly beaten and spent months in hospital.'; k.aff = 0; k.health = clamp((k.health || 70) - 40, 5, 100); if (caught(p, .35, ratio)) { var y2 = G.crime.jail(G.ri(1, 4), '故意伤害罪|Assault'); txt += G.L('你因故意伤害被判{y}年。|You were sentenced to {y} years for assault.', { y: y2 }); } G.addStat('karma', -12); }
      else { txt = '保镖拿了钱却没办成事，只带回来一句“对方有人”。|The bodyguards took your money and came back with "he has people".'; G.addStat('karma', -3); }
      return G.result(a.n, txt, { n: k.name }, [], a.i);
    } });
    out.push({ id: 'revKill', n: '雇顶级杀手/保镖团队|Hire an Elite Team to Remove Them', i: '☠️', e: 20, $: 200000, if: function () { return p.money >= G.$(200000); }, run: async function (k, a) {
      var tw = tWealth(k, p), ratio = nwNow() / tw, cost = Math.round(Math.max(G.$(200000), Math.min(tw * .05, p.money * .4)));
      if (ratio < 3) return G.result(a.n, '{n}的身家和势力比你还大，没有一支专业团队肯接这单。|{n} is as rich and well protected as you; no professional team will take the job.', { n: k.name }, [], a.i);
      if (!(await G.UI.confirm(G.L(a.n), G.L('这是取人性命的事，费用{m}。你的身家是对方的{r}倍。成功率取决于身家差距，失败或败露会被判重刑。真的要做吗？|This takes a life. Cost {m}. Your wealth is {r}x theirs; the odds depend on that gap, and failure or exposure means a heavy sentence. Go on?', { m: G.M(cost), r: Math.round(ratio) })))) return 'cancel';
      if (!G.pay(cost)) return G.result(a.n, '你拿不出这笔钱。|You can\'t raise that much.', null, [], a.i);
      N.touch(k); var win = ratio >= 40 ? 1 : ratio >= 30 ? .97 : ratio >= 10 ? .45 + ratio / 80 : .2 + ratio / 40, txt;
      if (G.ch(win)) {
        kill(k, '被刺杀|assassinated'); txt = '一切干净利落，{n}再也没有出现。|It was clean and quiet; {n} was never seen again.';
        if (caught(p, ratio >= 30 ? .06 : .4, ratio)) { var y = G.crime.jail(G.ri(15, 30), '故意杀人罪|Intentional homicide'); txt += G.L('可你还是被查到了，判了{y}年。|But you were traced anyway: {y} years.', { y: y }); } else txt += G.L('没有任何线索指向你。|Nothing points to you.', {});
      } else {
        txt = '行动失败，{n}提前得到了消息，你的人被抓了。|The operation failed; {n} was tipped off and your people were arrested.'; G.addStat('karma', -15);
        if (caught(p, .7, ratio)) { var y3 = G.crime.jail(G.ri(6, 14), '谋杀未遂|Attempted murder'); txt += G.L('你被判{y}年。|You were sentenced to {y} years.', { y: y3 }); } k.aff = 0;
      }
      return G.result(a.n, txt, { n: k.name }, [], a.i);
    } });
    return out;
  }
  wrap(G, 'npcActs', function (o, args) { var out = o.apply(this, args) || []; try { return out.concat(revengeActs(args[0])); } catch (e) { return out; } });
  wrap(G, 'npcInfo', function (o, args) { var rows = o.apply(this, args), n = args[0]; if (n && n.cause && /杀|killed|beaten|assassin/.test(n.cause)) rows.push(['死因|Cause', G.T('被你所杀|Killed by you')]); return rows; });

  /* ================= 驾照 ================= */
  G.ACT_CATS.forEach(function (c) { (c.items || []).forEach(function (it) {
    if (it.id !== 'license') return; var run0 = it.run;
    it.run = async function (a) {
      var p = P();
      if (nwNow() >= 1e14 * fx(p)) { p.flags.license = 1; return G.result(a.n, '以你现在的身份，车管所的人亲自把驾照送到了你家。|With your standing, the licensing office delivered the licence to your door.', null, [], a.i); }
      var i = await G.UI.pick({ title: G.L(a.n), items: [{ t: G.L('老老实实去考|Take the test honestly') }, { t: G.L('给考官塞个“保过”红包|Slip the examiner a pass-guaranteed envelope'), sub: G.M(G.$(3000)) }, { t: G.L('找“枪手”和作弊设备|Use a stand-in and cheating gear'), sub: G.M(G.$(8000)) }] });
      if (i < 0) return 'cancel'; if (i === 0) return run0.call(this, a);
      var cost = G.$(i === 1 ? 3000 : 8000); if (!G.pay(cost)) return G.result(a.n, '钱不够。|Not enough money.', null, [], a.i);
      if (G.ch(i === 1 ? .8 : .65)) { p.flags.license = 1; p.flags.bribedLic = 1; G.addStat('karma', -4); return G.result(a.n, '考官收下信封，路考“顺利”通过。你拿到了驾照。|The examiner took the envelope and you "passed". You have your licence.', null, [], a.i); }
      var f = G.$(i === 1 ? 6000 : 15000); G.pay(f); G.addStat('karma', -6); if (i === 2 && G.ch(.4)) { var y = G.crime.jail(1, '组织作弊|Exam cheating'); return G.result(a.n, '设备被巡考发现，你被拘留，罚款{m}。|Proctors found the gear: detention and a {m} fine.', { m: G.M(f) }, [], a.i); }
      return G.result(a.n, '事情败露，驾照没拿到，还罚了{m}。|It came out. No licence, and a {m} fine.', { m: G.M(f) }, [], a.i);
    };
  }); });

  /* ================= 姓名：中式霸总/千金名（姓在前） ================= */
  var ng = G.nameGroups;
  G.nameGroups = function (cul, sur, g) {
    var out = ng.apply(this, arguments) || [];
    if (cul !== 'cn' && G.coolNames && G.genSur) {
      var names = G.coolNames('cn', g, 14).map(function (x) { return G.mkName('cn', G.genSur('cn'), x, g); });
      out = [{ label: G.L('中式姓名 · 姓在前 · 霸总千金风|Chinese-style, surname first', {}), names: names }].concat(out);
    }
    return out;
  };

  /* ================= 继承人考核：自愿报名 / 按要求 / 亲自指定，可限男或女 ================= */
  async function heirTest2(a) {
    var p = P(), all = N.rel('child').filter(function (k) { return k.alive && N.age(k) >= 14; });
    if (all.length < 1) return G.result(a.n, '还没有到年龄的孩子。|No child is old enough yet.', null, [], '👑');
    var mode = await G.UI.pick({ title: G.L('怎么选继承人？|How to choose?'), items: [{ t: G.L('按要求考核选拔|Test them against my requirements') }, { t: G.L('孩子们自愿报名|Let the children apply') }, { t: G.L('我亲自指定|I appoint one myself') }] });
    if (mode < 0) return 'cancel';
    var gi = await G.UI.pick({ title: G.L('性别要求|Gender requirement'), text: G.L('只在这次考核里生效，不影响遗嘱和传承页面。|Applies to this selection only, not the will or the succession page.'), items: [{ t: G.L('不限|No limit') }, { t: G.L('只限男孩|Sons only') }, { t: G.L('只限女孩|Daughters only') }] });
    if (gi < 0) return 'cancel';
    var pool = all.filter(function (k) { return gi === 0 || (gi === 1 ? k.g === 'm' : k.g === 'f'); });
    if (!pool.length) return G.result(a.n, '没有符合性别要求的孩子。|No child meets the gender requirement.', null, [], '👑');
    var cands = pool;
    if (mode === 1) {
      cands = pool.filter(function (k) { return G.ch(clamp(.3 + k.smarts / 200 + (k.drive || 0) * .08 + (k.chosen ? .3 : 0) - (k.spoil || 0) * .1, .1, .95)); });
      if (cands.length < Math.min(2, pool.length)) cands = pool.slice().sort(function (x, y) { return y.smarts - x.smarts; }).slice(0, Math.min(2, pool.length));
    }
    if (mode === 2) {
      var j = await G.UI.pick({ title: G.L('指定哪一位？|Appoint whom?'), items: cands.map(function (k) { return { t: k.name, sub: G.T('{a}岁|age {a}', { a: N.age(k) }) + ' · ' + G.T(k.g === 'm' ? '男|M' : '女|F') + ' · ' + G.T('智|Int') + Math.round(k.smarts) + ' ' + G.T('情|EQ') + Math.round(k.eq), npc: k }; }) });
      if (j < 0) return 'cancel'; return crown(cands[j], cands, false, a, '你亲自指定了继承人。|You appointed the heir yourself.');
    }
    var q = [
      { t: G.L('你希望继承人最看重什么？|What matters most in your heir?'), o: [['才智与判断|Brains & judgment', { smarts: 1.4 }], ['情商与人心|People skills', { eq: 1.4 }], ['魄力与胆识|Boldness', { smarts: .7, eq: .7, bold: 1 }], ['品行与操守|Character', { eq: .8, char: 1 }], ['风采与魅力|Charisma & looks', { looks: 1.2, eq: .5 }]] },
      { t: G.L('家业今后往哪走？|Where should the empire go?'), o: [['守成稳健|Preserve', { eq: .4 }], ['扩张进取|Expand', { smarts: .4, bold: .5 }], ['科技创新|Innovate', { smarts: .7 }], ['文化传承|Heritage', { eq: .3, looks: .3 }]] },
      { t: G.L('用什么方式考核？|How to test them?'), o: [['商战实战|Business war game', { smarts: .5 }], ['海外历练|Overseas test', { eq: .4, bold: .4 }], ['白手起家|Start from nothing', { drive: 1 }], ['慈善与管理|Charity & management', { char: .8 }]] }
    ], w = { smarts: 1, eq: 1, looks: .5, bold: 0, char: 0, drive: 0 };
    for (var i = 0; i < q.length; i++) {
      var jj = await G.UI.pick({ title: G.L('继承人考核 · 第{n}题|Heir Assessment · Q{n}', { n: i + 1 }), text: q[i].t, items: q[i].o.map(function (x) { return { t: G.L(x[0]) }; }) });
      if (jj < 0) return 'cancel'; var e = q[i].o[jj][1]; for (var k2 in e) w[k2] = (w[k2] || 0) + e[k2];
    }
    var big = (p.allowM || 0) >= G.$(30000);
    var res = cands.map(function (k) {
      var s = k.smarts * w.smarts + k.eq * w.eq + k.looks * w.looks + (k.chosen ? 25 : 0) + (k.talents || []).length * 6 + (k.drive || 0) * 5 - (k.spoil || 0) * 9 + (w.drive ? (k.drive || 0) * 6 : 0) + (w.char ? (k.aff - 50) * .2 : 0) + G.ri(-12, 12) + (big && !(k.chosen || k.smarts >= 85) ? -6 : 0);
      return { k: k, s: Math.round(s) };
    }).sort(function (x, y) { return y.s - x.s; });
    return crown(res[0].k, res.map(function (r) { return r.k; }), true, a, (mode === 1 ? '孩子们自愿报名参加了考核。' : '按你的要求完成了考核。') + '|' + (mode === 1 ? 'The children applied and sat the assessment.' : 'The assessment followed your requirements.'), res);
  }
  function crown(win, cands, boost, a, intro, res) {
    var p = P();
    N.all(function (x) { return x.rel === 'child'; }).forEach(function (x) { x.heir = 0; }); win.heir = 1; win.heirExamWin = 1; /* chosen is born-only, exam/appointment must not set it */ p.flags.heirY = S().year; p.heirPick = win.id;
    if (boost) { win.smarts = Math.min(100, win.smarts + 1); win.eq = Math.min(100, win.eq + 1); } // exam win = training, not born gift
    N.addAff(win, 15); cands.forEach(function (k) { if (k !== win) N.addAff(k, G.ri(-6, 0)); });
    G.major('{n}成为家业继承人|{n} became the heir', { n: win.name }); G.save('auto');
    var lines = res ? res.map(function (r, i) { return (i === 0 ? '✅ ' : '❌ ') + r.k.name + ' — ' + r.s + G.T('分|pts'); }).join('\n') : win.name;
    return G.result(a.n, '{i}\n{n}脱颖而出{b}。\n{l}|{i}\n{n} came out on top{b}.\n{l}', { i: G.T(intro), n: win.name, b: boost ? '，成为考核胜出的继承人（不是天选继承人）|, the exam-winning heir (not a born chosen heir)' : '，成为指定继承人（不是天选继承人）|, the appointed heir (not a born chosen heir)', l: lines }, [], '👑');
  }
  G.ACT_CATS.forEach(function (c) { (c.items || []).forEach(function (it) { if (it.id === 'w_heir') it.run = heirTest2; }); });

  /* ================= 豪门子女不做保洁 ================= */
  var ELITE = ['家族企业高管|Executive at the family firm', '投资基金合伙人|Fund partner', '艺术策展人|Art curator', '律所合伙人|Law partner', '大学教授|Professor', '影视制片人|Film producer', '设计师品牌创始人|Designer-brand founder', '外科主任医师|Chief surgeon'];
  function lowJob(j) { return /保洁|清洁|服务员|快递|外卖|保安|工人|小工|收银|店员|司机|学徒|兼职|Cleaner|Waiter|Courier|Rider|Guard|Worker|Laborer|Cashier|Clerk|Driver|Apprentice/i.test(j || ''); }
  G.eliteMatch = function (sp, k) {
    var p = P(); if (!p || !(nwNow() >= 1e7 * fx(p) || p.origin === 'red' || p.origin === 'noble' || p.origin === 'royal' || p.flags.redfam)) return;
    sp.job = G.pick(ELITE); sp.inc = G.$w(G.rf(150000, 900000), sp.c); sp.wealth = Math.max(sp.wealth || 0, G.$(G.rf(2e6, 6e7)));
    sp.looks = Math.max(sp.looks || 50, 68); sp.smarts = Math.max(sp.smarts || 50, 66); sp.tags = sp.tags || []; if (sp.tags.indexOf('rich') < 0) sp.tags.push('rich');
  };
  var mtA = G.money.tick;
  G.money.tick = function () {
    var r = mtA.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    var rich = nwNow() >= 2e7 * fx(p) || p.origin === 'red' || p.origin === 'noble' || p.origin === 'royal';
    N.all(function (n) { return n.alive && N.age(n) >= 20 && (n.fam || (rich && famRel(n))) && lowJob(n.job); }).forEach(function (n) { n.job = G.pick(ELITE); n.inc = G.$w(G.rf(150000, 900000), n.c); });
    return r;
  };

  /* ================= 领导人带孩子：接班人剧情（朝鲜/古巴/俄罗斯/中国式） ================= */
  var SOC = { cn: 1, kp: 1, cu: 1, ru: 1 };
  function leaderNow() { return G.isLeader && G.isLeader(); }
  function cmp() { var id = P() && P().flags.stateHeirId, k = id && S().npcs[id]; if (k && k.alive) return k; return N.rel('child').filter(function (x) { return x.alive && x.companion; })[0] || null; }
  function stateKids(exclude) { return N.rel('child').filter(function (x) { return x.alive && N.age(x) >= 6 && x !== exclude; }); }
  function setStateHeir(k, changed) {
    var p = P(), old = cmp();
    N.rel('child').forEach(function (x) { x.companion = 0; x.stateHeir = 0; });
    k.companion = 1; k.stateHeir = 1; k.cmpY = S().year; k.heir = 1;
    p.flags.stateHeirId = k.id; p.heirPick = k.id;
    if (!p.flags.publicHeirId) p.flags.publicHeirId = k.id;
    if (changed && old && old !== k) {
      var n = (p.flags.heirChangeN = (p.flags.heirChangeN || 0) + 1), pub = S().npcs[p.flags.publicHeirId];
      nat().pow = clamp(nat().pow - (10 + n * 5), 5, 98);
      if (S().conq) S().conq.support = clamp((S().conq.support == null ? 60 : S().conq.support) - (16 + n * 6), 0, 100);
      G.addStat('fame', -(8 + n * 4), true); G.addStat('stress', 14); G.addStat('happy', -8);
      N.addAff(old, -22); N.addAff(k, 4);
      p.flags.heirContested = 1;
      G.major('临阵换接班人，举国哗然|Successor changed; the nation is stunned');
      G.log('舆论炸了：民众认定的接班人一直是{old}，国力与支持率大跌。|Public opinion erupted: people had long recognised {old} as successor; national strength and support plunged.', { old: pub ? pub.name : old.name });
    } else N.addAff(k, 10);
    N.rel('child').forEach(function (x) { if (x !== k) N.addAff(x, -G.ri(3, 8)); });
  }
  G.ACT_CATS.forEach(function (c) { if (c.id !== 'nation') return;
    c.items.push({ id: 'cmp_pick', n: '40岁定继承人：挑一个子女带在身边|At 40: Choose a Child as Successor', i: '👑', e: 0, a: [40, 110], if: function () { return leaderNow() && P().age >= 40 && !cmp() && stateKids().length; }, run: async function (a) {
      var kids = stateKids();
      var i = await G.UI.pick({ title: G.L('选谁做继承人，带在身边？|Who is your successor, at your side?'), text: G.L('只能选一个。ta会出席阅兵、视察、会见外宾，民众会认定ta是接班人；以后再换，要耗国力、惹大舆论。结局页会是你们牵手的头像。|Choose only one. They will appear at parades, inspections and state meetings; the public will recognise them as successor. Changing later costs national strength and causes an uproar. The ending shows you holding hands.'), items: kids.map(function (x) { return { t: x.name, sub: G.T('{a}岁|age {a}', { a: N.age(x) }) + ' · ' + G.T('智|Int') + Math.round(x.smarts) + ' ' + G.T('情|EQ') + Math.round(x.eq) + (x.chosen ? ' · ' + G.T('天选继承人|born chosen heir') : ''), npc: x }; }) });
      if (i < 0) return 'cancel'; var x = kids[i]; setStateHeir(x, false);
      G.major('{n}被定为继承人，带在身边|{n} named successor and kept at your side', { n: x.name });
      return G.result(a.n, '{n}站在你身边，牵着你的手走过红毯。第二天全国头条都在说：接班人定了。|{n} stood beside you, holding your hand down the red carpet. Next day every headline said: the successor is chosen.', { n: x.name }, [], a.i);
    } });
    c.items.push({ id: 'cmp_change', n: '更换继承人（耗国力·舆论大）|Change Successor (costly, uproar)', i: '⚠️', e: 0, a: [40, 110], if: function () { return leaderNow() && P().age >= 40 && !!cmp() && stateKids(cmp()).length; }, run: async function (a) {
      var old = cmp(), pub = S().npcs[P().flags.publicHeirId] || old;
      if (!(await G.UI.confirm(G.L(a.n), G.L('民众认定的接班人是{old}。现在换人会大耗国力、支持率暴跌、舆论哗然，{old}也会恨你。确定换吗？|The public recognises {old} as successor. Changing now drains national strength, crashes support, causes an uproar, and {old} will resent you. Sure?', { old: pub.name })))) return 'cancel';
      var kids = stateKids(old);
      var i = await G.UI.pick({ title: G.L('换成谁？|Change to whom?'), items: kids.map(function (x) { return { t: x.name, sub: G.T('{a}岁|age {a}', { a: N.age(x) }), npc: x }; }) });
      if (i < 0) return 'cancel'; var x = kids[i]; setStateHeir(x, true);
      return G.result(a.n, '你宣布改立{n}。镜头扫过{old}的脸，全国都在议论：为什么换？国力与支持率应声大跌。|You announced {n} instead. Cameras caught {old}\'s face; the whole country asked why. Strength and support fell at once.', { n: x.name, old: old.name }, [], a.i);
    } });
  });
  function evK(id, zh, en, icon, t, o) { return { id: id, sys: 1, title: zh + '|' + en, icon: icon, t: t, o: o }; }
  function k(c) { return c.npc; }
  G.evs([
    evK('cmp_parade', '阅兵式上', 'At the Parade', '🎖️', '阅兵式上，{n}站在你身旁，向方阵敬礼。整个广场的目光都落在这个孩子身上。|At the parade {n} stands beside you and salutes the columns. Every eye in the square is on the child.', [
      { t: '让ta代你检阅|Let them take the salute', run: function (c) { var n = k(c); N.addAff(n, 6); n.eq = clamp(n.eq + 2, 1, 100); nat().pow = clamp(nat().pow + 1, 5, 98); return '全场欢呼，{n}挺直了小小的脊背。|The crowd roared and {n} stood a little straighter.'; } },
      { t: '只让ta站在一旁|Keep them at your side', run: function (c) { N.addAff(k(c), 3); return '你牵着{n}的手，镜头拍下了这一幕。|You held their hand and the cameras caught it.'; } }]),
    evK('cmp_launch', '重大科技成果', 'A Major Test', '🚀', '国家的一次重大科技/国防试验成功，你带着{n}到现场观礼，宣传部门把照片放在了头版。|A major scientific or defence test succeeds. You bring {n} to watch, and propaganda runs the photo on the front page.', [
      { t: '让ta按下按钮|Let them press the button', run: function (c) { var n = k(c); n.smarts = clamp(n.smarts + 1, 1, 100); nat().pow = clamp(nat().pow + 2, 5, 98); G.addStat('fame', 4); return '“领袖之子”的称呼传遍了全国。|The nickname “the leader\'s heir” spread across the country.'; } },
      { t: '低调处理，不上头版|Keep it quiet', run: function (c) { N.addAff(k(c), 2); nat().pow = clamp(nat().pow + 1, 5, 98); return '你让宣传口压住了照片。元老们暗暗点头。|You had propaganda hold back the photo. The elders nodded quietly.'; } }]),
    evK('cmp_foreign', '会见外国元首', 'A Foreign Leader Visits', '🤝', '外国元首访问，你把{n}也带进了会谈室。对方愣了一下，然后笑着和孩子握了手。|A foreign head of state visits and you bring {n} into the talks. They pause, then smile and shake the child\'s hand.', [
      { t: '让ta用外语说几句话|Let them say a few words in a foreign language', run: function (c) { var n = k(c); n.eq = clamp(n.eq + 3, 1, 100); nat().pow = clamp(nat().pow + 2, 5, 98); return '孩子的几句话让对方连连称赞，外交部长悄悄松了口气。|The child\'s few words drew praise, and the foreign minister quietly relaxed.'; } },
      { t: '只是握手合影|Just a handshake and photo', run: function (c) { N.addAff(k(c), 2); return '一张合影，成了当天最受关注的新闻。|One photo became the day\'s top story.'; } }]),
    evK('cmp_media', '外媒猜测', 'Foreign Media Speculate', '📰', '外国媒体连篇累牍地分析：{n}究竟是不是接班人？|Foreign media pile up analyses: is {n} really the successor?', [
      { t: '不予置评|No comment', run: function (c) { nat().pow = clamp(nat().pow + 1, 5, 98); return '你的沉默，让猜测更热闹了。|Your silence only fuelled the guessing.'; } },
      { t: '让官媒回应“只是普通孩子”|Have state media say “just an ordinary child”', run: function (c) { N.addAff(k(c), -2); return '风波暂时平息，但没有人真的相信。|The storm settled, though nobody quite believed it.'; } }]),
    evK('cmp_sibling', '兄弟姐妹的失落', 'The Siblings Feel Left Out', '😔', '{n}的兄弟姐妹私下里说：爸爸/妈妈只带ta一个人去。|{n}\'s siblings whisper: you only take that one with you.', [
      { t: '轮流带别的孩子出席一次|Take another child along once', run: function (c) { N.rel('child').forEach(function (x) { if (x !== k(c)) N.addAff(x, 5); }); return '家里的气氛缓和了一点。|The mood at home eased a little.'; } },
      { t: '告诉他们：国家比家重要|Tell them the country comes first', run: function (c) { N.rel('child').forEach(function (x) { if (x !== k(c)) N.addAff(x, -5); }); G.addStat('happy', -3); return '孩子们沉默地点了点头。|The children nodded in silence.'; } }]),
    evK('cmp_elders', '元老的疑虑', 'The Elders Have Doubts', '🧓', '几位元老私下找你：{n}还太年轻，是不是太早了？|Some elders approach you privately: {n} is very young; isn\'t this too early?', [
      { t: '安排元老们和{n}共进午餐|Arrange a lunch with the child', run: function (c) { var n = k(c); if (G.ch(.4 + n.eq / 250)) { nat().pow = clamp(nat().pow + 2, 5, 98); return '孩子应对得体，元老们态度缓和了。|The child handled it well and the elders softened.'; } nat().pow = clamp(nat().pow - 2, 5, 98); return '孩子有些紧张，元老们摇了摇头。|The child was nervous and the elders shook their heads.'; } },
      { t: '提拔支持者进核心圈|Promote your loyalists to the inner circle', run: function () { nat().pow = clamp(nat().pow + 1, 5, 98); G.addStat('karma', -2); return '反对的声音小了，私下的议论却多了。|The objections quieted but the private murmurs grew.'; } }]),
    evK('cmp_school', '特殊的童年', 'A Different Childhood', '🏫', '{n}的同学们见了ta都客客气气，没有人敢和ta吵架，ta有点孤单。|{n}\'s classmates are all polite and nobody dares argue with them; the child is a little lonely.', [
      { t: '让ta去普通学校待一阵|Let them attend an ordinary school for a while', run: function (c) { var n = k(c); n.eq = clamp(n.eq + 4, 1, 100); N.addAff(n, 4); return '孩子第一次交到了真正的朋友。|The child made real friends for the first time.'; } },
      { t: '请最好的老师到家里教|Bring the best tutors home', run: function (c) { var n = k(c); n.smarts = clamp(n.smarts + 3, 1, 100); n.eq = clamp(n.eq - 1, 1, 100); return '学业突飞猛进，只是话更少了。|Studies leapt ahead; the child spoke even less.'; } }]),
    evK('cmp_title', '授予称号', 'A Title Is Conferred', '🏅', '有人提议给{n}授予一个正式的头衔，让ta名正言顺地出席各种场合。|Someone proposes giving {n} a formal title so they can appear at every occasion legitimately.', [
      { t: '同意|Agree', run: function (c) { var n = k(c); n.titled = 1; nat().pow = clamp(nat().pow + 1, 5, 98); G.addStat('fame', 3); return '{n}有了正式的头衔，外界再无猜测。|The child now holds a formal title; speculation ended.'; } },
      { t: '再等等|Wait', run: function () { return '你说：“等ta长大再说。”|You said: "Let them grow up first."'; } }]),
    evK('cmp_health', '积劳成疾', 'Worn Out', '🩺', '连日的行程让{n}病倒了，医生说是累的。|After days of engagements {n} fell ill; the doctor says it is exhaustion.', [
      { t: '暂停所有出席，让ta休息|Cancel everything and let them rest', run: function (c) { var n = k(c); n.health = clamp((n.health || 80) + 6, 1, 100); N.addAff(n, 6); return '孩子睡了整整三天。|The child slept three days straight.'; } },
      { t: '带病出席，不能让外界起疑|Attend anyway; the world must not suspect', run: function (c) { var n = k(c); n.health = clamp((n.health || 80) - 8, 1, 100); N.addAff(n, -8); nat().pow = clamp(nat().pow + 1, 5, 98); return '孩子咬着牙撑过了全场，但回家后哭了。|The child gritted their teeth through it, then cried at home.'; } }])
  ]);
  function nat() { var p = P(); return p.nat || (p.nat = { pow: 50, eco: 0, mil: 0, edu: 0, wel: 0, dip: 0 }); }
  var CMP = ['cmp_parade', 'cmp_launch', 'cmp_foreign', 'cmp_media', 'cmp_sibling', 'cmp_elders', 'cmp_school', 'cmp_title', 'cmp_health'];
  var mtB = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtB.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    if (leaderNow()) {
      if (SOC[p.country]) { nat().pow = clamp(nat().pow + 1.6, 5, 98); if (Q) for (var i = Q.length - 1; i >= 0; i--) if (Q[i] && (Q[i].id === 'nat_riot' || Q[i].id === 'nat_debt')) Q.splice(i, 1); }
      var c = cmp();
      if (c && Q) { var a = N.age(c); if (a >= 18 && !c.heir) { c.heir = 1; c.titled = 1; G.major('{n}被正式确立为接班人|{n} was formally named successor', { n: c.name }); G.log('{n}已成年，被正式确立为接班人。|{n} came of age and was formally named successor.', { n: c.name }); } else if (G.ch(a < 18 ? .4 : .22)) Q.push({ id: G.pick(CMP), nid: c.id }); }
    }
    return r;
  };

  /* ================= 几房之间的宫斗 ================= */
  var CAUSE = { y: ['突发急病|a sudden illness', '一场意外|an accident'], o: ['车祸|a car accident', '突发急病|a sudden illness', '长期抑郁，没能挺过去|long depression it did not survive'] };
  function wives() { return N.all(function (n) { return n.alive && (n.rel === 'spouse' || n.rel === 'lover') && (n.wed2 || n.rel === 'spouse'); }); }
  function kidsOf(w) { return N.rel('child').filter(function (k) { return k.alive && (k.other === w.id || (w.kids && w.kids.indexOf(k.id) >= 0)); }); }
  G.evs([
    { id: 'pal_loss', sys: 1, title: '家里的变故|A Tragedy at Home', icon: '🕯️', t: '{k}（{m}的孩子）因{c}离世了。家里议论纷纷：有人暗示，这件事不简单。|{k}, a child of {m}, died of {c}. The house is full of whispers: someone hints it was no coincidence.', o: [
      { t: '请私家侦探调查（花钱）|Hire a private detective (costs money)', run: function (c) {
        var pr = c.prm || {}, sus = S().npcs[pr.sus]; if (!G.pay(G.$(30000))) return '你拿不出调查费。|You can\'t afford the investigation.';
        if (pr.truth) { if (G.ch(.7)) { P().flags.palEv = pr.sus; return '侦探交来一份报告：有证据指向{s}。你现在可以起诉了。|The detective\'s report points to {s}. You can now press charges.'.replace('{s}', sus ? sus.name : ''); } return '侦探查了很久，什么也没查出来。|The detective found nothing after a long search.'; }
        if (sus) N.addAff(sus, 4); return '侦探的结论：病历、事故鉴定都没有问题，和{s}无关。你冤枉她了。|Conclusion: medical and accident records are clean; {s} had nothing to do with it.'.replace('{s}', sus ? sus.name : ''); } },
      { t: '直接质问{s}|Confront {s}', run: function (c) { var pr = c.prm || {}, sus = S().npcs[pr.sus]; if (sus) { N.addAff(sus, -15); N.addLove(sus, -12); } if (pr.truth && G.ch(.35)) { P().flags.palEv = pr.sus; return '{s}脸色骤变，说漏了嘴。你听到了不该听到的话。|{s}\'s face changed and a slip of the tongue gave her away.'.replace('{s}', sus ? sus.name : ''); } return '{s}哭着说你不信任她。不知道是委屈，还是演技。|{s} wept that you did not trust her. Grievance, or acting?'.replace('{s}', sus ? sus.name : ''); } },
      { t: '不追究，保全家业|Let it go for the family\'s sake', run: function () { G.addStat('stress', 8); G.addStat('karma', -3); return '这件事被压了下去，但你再也没睡过安稳觉。|It was buried, but you never slept soundly again.'; } }] },
    { id: 'pal_court', sys: 1, title: '起诉|The Lawsuit', icon: '⚖️', t: '你手里有指向{s}的证据。律师说，私人调查取得的证据，法院不一定采信。|You hold evidence against {s}. Your lawyer warns that privately gathered evidence may not be accepted by the court.', o: [
      { t: '起诉|Press charges', run: function (c) {
        var pr = c.prm || {}, sus = S().npcs[pr.sus], p = P(); G.pay(G.$(20000)); p.flags.palEv = 0; if (!sus) return '案子不了了之。|The case faded away.';
        if (G.ch(.62)) { sus.rel = 'ex'; sus.aff = 0; sus.imprisoned = S().year; G.log('{s}被依法判刑。|{s} was convicted and sentenced.', { s: sus.name }); G.major('起诉{s}胜诉|Won the case against {s}', { s: sus.name }); return '法院采信了证据，{s}被判刑，婚姻也到此为止。|The court accepted the evidence; {s} was sentenced and the marriage ended.'.replace('{s}', sus.name); }
        N.addAff(sus, -20); return '法院认为证据取得方式不合法，不予采信，案子被驳回。|The court ruled the evidence improperly obtained and dismissed the case.'; } },
      { t: '私下了结，要一大笔补偿|Settle privately for a large sum', run: function (c) { var pr = c.prm || {}, sus = S().npcs[pr.sus]; G.addMoney(G.$(5e6)); G.addStat('karma', -8); if (sus) sus.aff = 10; return '你收下了补偿金，孩子的事成了一个没人再提的秘密。|You took the payment; the child\'s death became a secret no one mentions.'; } },
      { t: '放过ta|Let it go', run: function () { P().flags.palEv = 0; G.addStat('karma', 4); return '你选择不再追究。|You chose to stop pursuing it.'; } }] }
  ]);
  var mtC = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtC.apply(this, arguments), p = P(); if (!p || S().dead || !Q) return r;
    var ws = wives().filter(function (w) { return kidsOf(w).length; });
    if (ws.length >= 2 && G.ch(.012)) {
      var X = G.pick(ws), Y = G.pick(ws.filter(function (w) { return w !== X; })), ks = kidsOf(X).filter(function (k) { return N.age(k) >= 1 && N.age(k) <= 17; });
      if (ks.length) {
        var kid = G.pick(ks), a = N.age(kid), cause = G.pick(a < 12 ? CAUSE.y : CAUSE.o);
        kid.alive = false; kid.died = S().year; kid.cause = cause; kid.pin = 1; G.addStat('happy', -10); G.addStat('stress', 10);
        Q.push({ id: 'pal_loss', prm: { k: kid.name, m: X.name, c: cause, sus: Y.id, truth: G.ch(.5), s: Y.name } });
      }
    }
    if (p.flags.palEv && S().npcs[p.flags.palEv] && !p.flags.palCourtQ) { p.flags.palCourtQ = 1; Q.push({ id: 'pal_court', prm: { sus: p.flags.palEv, s: S().npcs[p.flags.palEv].name } }); }
    if (!p.flags.palEv) p.flags.palCourtQ = 0;
    return r;
  };

  /* ================= 孩子升学失败 ================= */
  G.evs([
    { id: 'kid_fail_mid', sys: 1, title: '中考失利|A Poor High-School Entrance Result', icon: '📉', t: '{n}的中考成绩出来了，离理想的高中差了一大截。|{n}\'s entrance results are in, far short of the school they wanted.', o: [
      { t: '复读一年|Repeat the year', run: function (c) { var n = c.npc; n.smarts = clamp(n.smarts + 2, 1, 100); N.addAff(n, -3); return '一年后，孩子考上了不错的高中。|A year later the child got into a decent school.'; } },
      { t: '送去国外读高中（花钱）|Send them abroad for high school', run: function (c) { var n = c.npc; if (G.sendAbroad && G.sendAbroad(n, G.pick(['us', 'gb', 'au', 'ca']), 'high')) return '{n}去国外读高中了。|{n} went abroad for high school.'; return '学费凑不出来，孩子只好读了职高。|The tuition couldn\'t be raised, so they went to vocational school.'; } },
      { t: '托关系塞进重点高中|Pull strings for a top school', run: function (c) { if (!G.pay(G.$(200000))) return '你拿不出这笔“赞助费”。|You can\'t afford the "donation".'; G.addStat('karma', -4); return '孩子进了重点高中，只是同学们都知道是怎么进来的。|They got into the top school, though everyone knew how.'; } },
      { t: '去读职业学校|Attend vocational school', run: function (c) { c.npc.eq = clamp(c.npc.eq + 2, 1, 100); return '孩子在职校里学了一门手艺，反而更自在。|The child learned a trade and felt freer for it.'; } }] },
    { id: 'kid_fail_uni', sys: 1, title: '高考落榜|Missed the University Entrance', icon: '📉', t: '{n}的高考成绩没能达到心仪大学的分数线。|{k} missed the cutoff for the university they wanted.', o: [
      { t: '复读|Retake the exam', run: function (c) { var n = c.npc; n.smarts = clamp(n.smarts + 3, 1, 100); N.addAff(n, -4); return '复读一年很辛苦，但孩子终于考上了。|The retake year was hard, but the child finally got in.'; } },
      { t: '出国读大学（花钱）|Study abroad', run: function (c) { var n = c.npc; if (G.sendAbroad && G.sendAbroad(n, G.pick(['us', 'gb', 'au', 'ca']), 'uni')) return '{n}去国外读大学了。|{n} went abroad for university.'; return '家里这次拿不出留学的钱。|The family couldn\'t fund study abroad.'; } },
      { t: '读专科/技校|A vocational college', run: function (c) { c.npc.eq = clamp(c.npc.eq + 2, 1, 100); return '孩子选了一门实用的专业。|The child picked a practical major.'; } },
      { t: '进家里的公司历练|Learn the ropes at the family firm', run: function (c) { var n = c.npc; n.job = G.pick(ELITE); n.smarts = clamp(n.smarts + 1, 1, 100); return '孩子从基层做起，反而比同龄人更早懂事。|Starting at the bottom, the child grew up faster than peers.'; } }] }
  ]);
  var mtD = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtD.apply(this, arguments), p = P(); if (!p || S().dead || !Q) return r;
    N.rel('child').forEach(function (k) {
      var a = N.age(k); if (!k.alive || k.abroadStudy) return;
      if (a === 15 && !k.f15 && k.smarts < 55) { k.f15 = 1; if (G.ch(.55)) Q.push({ id: 'kid_fail_mid', nid: k.id }); }
      if (a === 18 && !k.f18 && k.smarts < 62) { k.f18 = 1; if (G.ch(.55)) Q.push({ id: 'kid_fail_uni', nid: k.id }); }
    });
    return r;
  };

  /* ================= 更多职业 ================= */
  var J = function (id, n, r, pay, extra) { var o = { id: id, n: n, r: r.split(','), pay: pay, deg: 0, st: 2, cat: 'svc' }; for (var k in extra) o[k] = extra[k]; return o; };
  [J('j_pet', '宠物美容师|Pet Groomer', '学徒|Apprentice,美容师|Groomer,店长|Shop Manager', [24000, 36000, 60000], {}),
   J('j_drone', '无人机飞手|Drone Pilot', '飞手|Pilot,航拍师|Aerial Photographer,飞行教官|Instructor', [30000, 48000, 80000], { y0: 2015, cat: 'tech' }),
   J('j_esport', '电竞选手|Esports Player', '青训选手|Trainee,职业选手|Pro Player,战队队长|Team Captain', [20000, 90000, 200000], { y0: 2005, cat: 'art', age: 16 }),
   J('j_bnb', '民宿老板|B&B Owner', '民宿管家|B&B Host,民宿老板|B&B Owner,连锁民宿主理人|Chain Owner', [26000, 52000, 110000], { y0: 2012, cat: 'self' }),
   J('j_bar', '调酒师|Bartender', '酒保|Barback,调酒师|Bartender,酒吧主理人|Bar Owner', [24000, 42000, 90000], {}),
   J('j_interp', '同声传译|Simultaneous Interpreter', '译员|Interpreter,同声传译|Conference Interpreter,首席译员|Chief Interpreter', [40000, 90000, 160000], { deg: 3, cat: 'edu', req: { smarts: 70 } }),
   J('j_arch', '考古队员|Archaeologist', '队员|Field Member,领队|Team Lead,研究员|Research Fellow', [30000, 52000, 90000], { deg: 3, cat: 'edu' }),
   J('j_dive', '潜水教练|Dive Instructor', '助教|Divemaster,教练|Instructor,潜水中心老板|Dive Center Owner', [26000, 44000, 85000], { cat: 'self', req: { health: 60 } }),
   J('j_script', '剧本杀主持|Murder-Mystery Host', '主持|Host,金牌主持|Star Host,店长|Store Manager', [24000, 40000, 70000], { y0: 2016, cat: 'art' }),
   J('j_sommelier', '品酒师|Sommelier', '侍酒师|Sommelier,首席侍酒师|Head Sommelier,酒庄顾问|Estate Advisor', [30000, 70000, 140000], { cat: 'svc' }),
   J('j_astro', '天文台观测员|Observatory Technician', '观测员|Technician,研究员|Researcher,台长|Director', [32000, 60000, 120000], { deg: 4, cat: 'edu', req: { smarts: 75 } }),
   J('j_florist', '花艺师|Florist', '学徒|Apprentice,花艺师|Florist,花艺工作室主理人|Studio Owner', [22000, 38000, 80000], { cat: 'art' }),
   J('j_luthier', '制琴师|Luthier', '学徒|Apprentice,制琴师|Luthier,大师|Master Luthier', [24000, 48000, 120000], { cat: 'art' }),
   J('j_ranger', '森林护林员|Forest Ranger', '护林员|Ranger,巡护队长|Patrol Lead,保护区主任|Reserve Director', [28000, 44000, 76000], { cat: 'gov' })
  ].forEach(function (j) { if (!G.JOB[j.id]) { G.JOBS.push(j); G.JOB[j.id] = j; } });
})();
