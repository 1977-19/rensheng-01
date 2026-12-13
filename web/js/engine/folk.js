/* A town of 100 AI people. Each has a personality, a goal, a job, money, a love life and a memory,
   and makes one decision of their own every year. Friends you make are part of it. Runs offline. */
(function () {
  'use strict';
  var N = G.N, F = G.folk = {};
  F.SIZE = 100;
  F.GOALS = { money: '想赚大钱|Wants to get rich', love: '想要真爱|Looking for true love', career: '想出人头地|Wants to make it big', family: '想要安稳的家|Wants a settled home', fun: '只想开心|Just wants to have fun', fame: '想出名|Wants to be famous' };
  function P() { return G.S.p; }
  function S() { return G.S; }
  F.age = function (r) { return S().year - r.by; };
  F.get = function (id) { var L = S().folk ? S().folk.list : []; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; };
  F.npc = function (r) { var n = r && r.nid && S().npcs[r.nid]; return n && n.folk === r.id ? n : null; };
  var ROM = { lover: 1, spouse: 1, affair: 1 };
  function mine(r) { var n = F.npc(r); return !!(n && ROM[n.rel]); }
  function trait(r) { var x = G.PERS[r.pers] || G.PERS.cheer; return { loyal: x.lo / 100, greed: x.mo / 100, temper: x.tp / 100 }; }

  function pickGoal(pers) {
    var x = G.PERS[pers] || G.PERS.cheer, keys = Object.keys(F.GOALS);
    return G.wpick(keys, function (k) { return k === 'money' ? x.mo / 50 : k === 'love' ? x.lk / 60 + .3 : k === 'family' ? x.lo / 60 : k === 'fun' ? .7 : k === 'fame' ? .4 : .9; });
  }
  function give(r) {
    var a = F.age(r);
    if (a < 18) { r.job = a < 6 ? '学龄前|Preschooler' : '学生|Student'; r.inc = 0; r.cash = 0; return; }
    if (a >= 62) { r.job = '退休|Retired'; r.inc = G.$w(G.ri(12000, 30000)); }
    else { var j = G.pick(G.NPC_JOBS); r.job = j.n; r.inc = G.$w(j.u * G.rf(.7, 1.3)); }
    r.cash = Math.round(r.inc * G.rf(.2, 3) * Math.min(1, (a - 17) / 12));
  }
  F.newPerson = function (age) {
    var W = S().folk, p = P(), g = G.ch(.5) ? 'm' : 'f', by = S().year - age, cc = G.C[p.country];
    var nm = G.genName(cc.names, g, by), pers = G.pick(G.PERS_LIST);
    var r = { id: ++W.seq, name: nm.name, sur: nm.sur, giv: nm.giv, g: g, by: by, pers: pers, goal: pickGoal(pers), looks: G.clamp(Math.round(G.nrm(52, 16)), 5, 100), smarts: G.clamp(Math.round(G.nrm(52, 16)), 5, 100), mood: G.ri(45, 85), risk: Math.round(G.R() * 100) / 100, amb: Math.round(G.R() * 100) / 100, av: G.ri(1, 1e9), mate: 0, wed: 0, third: 0, kids: 0, house: 0, car: 0, mem: [] };
    give(r);
    return r;
  };
  F.ensure = function () {
    var s = S(); if (!s || !s.p) return null;
    if (!s.folk) {
      s.folk = { list: [], feed: [], seq: 0 };
      for (var i = 0; i < F.SIZE; i++) s.folk.list.push(F.newPerson(i < 60 ? Math.max(3, s.p.age + G.ri(-4, 6)) : G.ri(18, 58)));
    }
    return s.folk;
  };

  /* friends, classmates and coworkers you already have join the town and start deciding for themselves */
  F.adopt = function (n) {
    var W = F.ensure(); if (n.folk && F.get(n.folk)) return F.get(n.folk);
    var free = W.list.filter(function (r) { return !F.npc(r); });
    if (!free.length) return null;
    var a = N.age(n), old = free.sort(function (x, y) { return Math.abs(F.age(x) - a) - Math.abs(F.age(y) - a); })[0];
    var r = { id: ++W.seq, name: n.name, sur: n.sur, giv: n.giv, g: n.g, by: n.by, pers: n.pers, goal: pickGoal(n.pers), looks: n.looks, smarts: n.smarts, mood: G.ri(45, 85), risk: Math.round(G.R() * 100) / 100, amb: Math.round(G.R() * 100) / 100, av: n.av, mate: 0, wed: n.married ? 1 : 0, third: 0, kids: 0, house: 0, car: 0, mem: [], job: n.job, sj: n.job, inc: n.inc || 0, cash: n.wealth || 0, nid: n.id };
    detach(old); W.list[W.list.indexOf(old)] = r; n.folk = r.id;
    return r;
  };
  F.acquaint = function (r) {
    var n = F.npc(r); if (n) return n;
    n = N.make({ rel: 'friend', name: r.name, sur: r.sur, giv: r.giv, g: r.g, by: r.by, pers: r.pers, job: r.job, inc: r.inc, wealth: r.cash, looks: r.looks, smarts: r.smarts, aff: G.ri(25, 40), married: !!r.wed });
    n.folk = r.id; n.pin = 1; n.av = r.av; r.nid = n.id; r.sj = n.job; N.touch(n);
    return n;
  };

  /* ---------- relationships between townspeople ---------- */
  function detach(r) {
    var m = r.mate && F.get(r.mate); if (m && m.mate === r.id) { m.mate = 0; m.wed = 0; sync(m); }
    S().folk.list.forEach(function (x) { if (x.third === r.id) x.third = 0; });
    r.mate = 0; r.third = 0;
  }
  function single(x, r) { return x !== r && !x.mate && !x.wed && !mine(x) && F.age(x) >= 18 && x.g !== r.g && Math.abs(F.age(x) - F.age(r)) <= 10; }
  function someone(r, fn) { var L = S().folk.list.filter(fn); return L.length ? G.pick(L) : null; }
  function buddy(r) { return someone(r, function (x) { return x !== r && Math.abs(F.age(x) - F.age(r)) <= (F.age(r) < 18 ? 2 : 12) && (F.age(x) < 18) === (F.age(r) < 18); }); }

  /* ---------- decisions: c = who can, w = how much this person wants to, run = what happens (text) ---------- */
  function money(usd) { return Math.round(G.$(usd)); }
  function fill(s, o) { return G.L(s, o); }
  function adultW(r) { return F.age(r) >= 18; }
  function working(r) { return adultW(r) && F.age(r) < 62 && r.inc > 0; }
  function free(r) { return adultW(r) && !mine(r); }
  function newJob(r, up) { var j = G.pick(G.NPC_JOBS.filter(function (x) { return x.u > 0; })); r.job = j.n; r.inc = G.$w(j.u * G.rf(.8, up)); }
  function D(id, c, w, run, big) { return { id: id, c: c, w: w, run: run, big: big }; }
  F.DECISIONS = [
    D('hop', working, function (r) { return .5 + r.amb + (r.mood < 45 ? 1 : 0); }, function (r) { var why = r.mood < 45 ? '受够了现在的日子|Fed up with things' : r.goal === 'money' ? '为了多赚钱|Chasing more money' : '想换个活法|Wanting a change'; newJob(r, 1.4); r.mood += 8; return fill('{w}，{n}跳槽去当了{j}。|{w}, {n} switched jobs to become a {j}.', { w: why, n: r.name, j: r.job }); }, 1),
    D('promo', working, function (r) { return r.amb + (r.goal === 'career' ? 1.2 : 0); }, function (r) { r.inc = Math.round(r.inc * G.rf(1.1, 1.3)); r.mood += 10; return fill('{n}加班拼了一整年，升职加薪了。|{n} ground it out all year and got promoted.', { n: r.name }); }, 1),
    D('laid', working, function () { return .2; }, function (r) { r.job = '无业|Unemployed'; r.inc = 0; r.mood -= 25; return fill('{n}被裁员了，正在到处投简历。|{n} was laid off and is sending out résumés.', { n: r.name }); }, 1),
    D('hired', function (r) { return adultW(r) && F.age(r) < 62 && !r.inc && !/大学生|Student/.test(r.job); }, function () { return 8; }, function (r) { newJob(r, 1.1); r.mood += 15; return fill('{n}找到新工作了：{j}。|{n} found a new job: {j}.', { n: r.name, j: r.job }); }, 1),
    D('biz', function (r) { return working(r) && r.cash > money(15000); }, function (r) { return r.risk * r.amb * 2; }, function (r) { var put = Math.round(r.cash * .6); r.cash -= put; if (G.ch(.3 + r.smarts / 400)) { r.cash += Math.round(put * G.rf(2, 5)); r.job = '小老板|Small Business Owner'; r.inc = G.$w(G.ri(80000, 260000)); r.mood += 20; return fill('{n}赌上积蓄创业，居然成了！|{n} bet their savings on a startup, and it worked!', { n: r.name }); } r.job = '无业|Unemployed'; r.inc = 0; r.mood -= 25; return fill('{n}创业失败，赔掉了{m}。|{n}\'s startup failed, losing {m}.', { n: r.name, m: G.M(put) }); }, 1),
    D('stock', function (r) { return adultW(r) && r.cash > money(3000); }, function (r) { return r.risk + (r.goal === 'money' ? .8 : 0); }, function (r) { var put = Math.round(r.cash * .4), k = G.rf(-.6, .7), d = Math.round(put * k); r.cash += d; r.mood += k > 0 ? 8 : -10; return fill(k > 0 ? '{n}炒股赚了{m}，走路都带风。|{n} made {m} on the market and is walking tall.' : '{n}炒股亏了{m}，发誓再也不碰了。|{n} lost {m} on stocks and swears off them.', { n: r.name, m: G.M(Math.abs(d)) }); }, 1),
    D('house', function (r) { return adultW(r) && !r.house && r.cash > money(60000); }, function (r) { return 1 + (r.goal === 'family' ? 2 : 0); }, function (r) { r.cash -= money(50000); r.house = 1; r.mood += 15; return fill('{n}付了首付，终于有了自己的房子。|{n} put down a deposit and finally owns a home.', { n: r.name }); }, 1),
    D('car', function (r) { return adultW(r) && !r.car && r.cash > money(20000); }, function (r) { return .4 + trait(r).greed; }, function (r) { r.cash -= money(18000); r.car = 1; r.mood += 8; return fill('{n}提了一辆新车，朋友圈连发九张图。|{n} got a new car and posted nine photos of it.', { n: r.name }); }, 1),
    D('study', function (r) { return adultW(r) && F.age(r) < 40; }, function (r) { return .3 + r.amb; }, function (r) { r.smarts = G.clamp(r.smarts + 3, 0, 100); return fill('{n}决定每晚看书考证，为以后铺路。|{n} decided to study every night for a new certificate.', { n: r.name }); }),
    D('gym', adultW, function (r) { return .4 + trait(r).greed * .3 + (r.mood < 50 ? .4 : 0); }, function (r) { r.looks = G.clamp(r.looks + 2, 0, 100); r.mood += 6; return fill('{n}办了健身卡，这次居然坚持下来了。|{n} got a gym card and, this time, actually stuck with it.', { n: r.name }); }),
    D('trip', function (r) { return adultW(r) && r.cash > money(3000); }, function (r) { return r.goal === 'fun' ? 2 : .5; }, function (r) { r.cash -= money(2500); r.mood += 14; return fill('{n}请了年假，一个人跑去{x}散心。|{n} took leave and went off to {x} alone.', { n: r.name, x: G.pick(['大理|Dali', '西藏|Tibet', '京都|Kyoto', '冰岛|Iceland', '清迈|Chiang Mai', '巴黎|Paris']) }); }),
    D('hobby', function (r) { return F.age(r) >= 6; }, function () { return .7; }, function (r) { r.mood += 5; return fill('{n}迷上了{x}。|{n} got hooked on {x}.', { n: r.name, x: G.pick(['摄影|photography', '弹吉他|guitar', '钓鱼|fishing', '做饭|cooking', '剧本杀|murder-mystery games', '骑行|cycling', '追剧|binge-watching', '养花|gardening']) }); }),
    D('pet', function (r) { return F.age(r) >= 20; }, function (r) { return r.mood < 50 ? .8 : .25; }, function (r) { r.mood += 8; return fill('{n}领养了一只{x}。|{n} adopted a {x}.', { n: r.name, x: G.pick(['橘猫|ginger cat', '柯基|corgi', '金毛|golden retriever', '兔子|rabbit']) }); }),
    D('date', function (r) { return free(r) && !r.mate && !r.wed; }, function (r) { return .8 + (r.goal === 'love' ? 2.5 : 0) + (r.goal === 'family' ? 1 : 0); }, function (r) { var m = someone(r, function (x) { return single(x, r); }); if (!m || !G.ch(.35 + r.looks / 250)) { r.mood -= 8; return fill('{n}鼓起勇气表白，被拒绝了。|{n} worked up the nerve to confess and was turned down.', { n: r.name }); } r.mate = m.id; m.mate = r.id; r.mood += 18; m.mood += 14; return fill('{n}和{m}在一起了。|{n} and {m} are now a couple.', { n: r.name, m: m.name }); }, 1),
    D('wed', function (r) { var m = r.mate && F.get(r.mate); return !!m && !r.wed && F.age(r) >= 22 && F.age(m) >= 22; }, function (r) { return r.goal === 'family' || r.goal === 'love' ? 2.5 : 1; }, function (r) { var m = F.get(r.mate); r.wed = m.wed = 1; r.mood += 20; m.mood += 20; sync(m); return fill('{n}和{m}领证结婚了！|{n} and {m} got married!', { n: r.name, m: m.name }); }, 1),
    D('split', function (r) { return !!r.mate && !r.wed; }, function (r) { return trait(r).temper * .6 + (r.mood < 40 ? .8 : 0); }, function (r) { var m = F.get(r.mate); detach(r); r.mood -= 15; return fill('{n}和{m}分手了。|{n} and {m} broke up.', { n: r.name, m: m ? m.name : '' }); }, 1),
    D('divorce', function (r) { return !!r.wed && !!r.mate; }, function (r) { return .05 + (r.third ? .6 : 0) + trait(r).temper * .15; }, function (r) { var m = F.get(r.mate); detach(r); r.wed = 0; r.mood -= 18; return fill('{n}和{m}离婚了。|{n} and {m} divorced.', { n: r.name, m: m ? m.name : '' }); }, 1),
    D('cheat', function (r) { return !!r.mate && !r.third && adultW(r); }, function (r) { return (1 - trait(r).loyal) * r.risk * 1.6; }, function (r) { var x = someone(r, function (o) { return o.id !== r.mate && o !== r && o.g !== r.g && F.age(o) >= 18 && !mine(o) && Math.abs(F.age(o) - F.age(r)) <= 15; }); if (x) r.third = x.id; return x ? fill('{n}背着另一半，和{m}走得很近……|Behind their partner\'s back, {n} is getting close to {m}...', { n: r.name, m: x.name }) : fill('{n}差点走错路，最后忍住了。|{n} almost strayed, but stopped in time.', { n: r.name }); }, 1),
    D('caught', function (r) { return !!r.third && !!r.mate; }, function () { return 1.2; }, function (r) { var m = F.get(r.mate), x = F.get(r.third); r.third = 0; if (m && G.ch(.5)) { detach(r); r.wed = 0; r.mood -= 22; return fill('{n}出轨被{m}抓到，两人彻底分开了。|{m} caught {n} cheating, and they split for good.', { n: r.name, m: m.name }); } r.mood -= 10; return fill('{n}和{x}断了，回家认了错。|{n} ended it with {x} and came clean at home.', { n: r.name, x: x ? x.name : '' }); }, 1),
    D('baby', function (r) { return !!r.wed && F.age(r) >= 22 && F.age(r) <= 42 && r.kids < 3; }, function (r) { return r.goal === 'family' ? 1.8 : .6; }, function (r) { r.kids++; var m = F.get(r.mate); if (m) { m.kids++; sync(m); } r.mood += 15; return fill('{n}家添了个宝宝。|{n} welcomed a baby.', { n: r.name }); }, 1),
    D('viral', function (r) { return F.age(r) >= 18 && F.age(r) < 60; }, function (r) { return r.goal === 'fame' ? .6 : .04; }, function (r) { if (G.ch(.25)) { r.job = '主播|Streamer'; r.inc = G.$w(G.ri(80000, 400000)); r.mood += 20; return fill('{n}的一条视频爆了，干脆做起了全职主播。|One of {n}\'s videos blew up, so they went full-time streaming.', { n: r.name }); } r.mood -= 3; return fill('{n}认真拍了一年短视频，粉丝只有八十个。|{n} made videos all year and has eighty followers.', { n: r.name }); }, 1),
    D('sick', function (r) { return F.age(r) >= 25; }, function (r) { return .1 + Math.max(0, F.age(r) - 45) / 60; }, function (r) { r.cash = Math.max(0, r.cash - money(5000)); r.mood -= 14; return fill('{n}住了一次院，出来后说健康最重要。|{n} was hospitalised and now says health comes first.', { n: r.name }); }, 1),
    D('lotto', adultW, function () { return .015; }, function (r) { var m = money(G.ri(100, 900) * 1000); r.cash += m; r.mood = 100; return fill('{n}彩票中了{m}！|{n} won {m} in the lottery!', { n: r.name, m: G.M(m) }); }, 1),
    D('scam', function (r) { return adultW(r) && r.cash > money(4000); }, function (r) { return .25 * (1 - r.smarts / 130); }, function (r) { var m = Math.round(r.cash * .5); r.cash -= m; r.mood -= 20; return fill('{n}被“内部理财项目”骗走了{m}。|{n} lost {m} to an "insider investment" scam.', { n: r.name, m: G.M(m) }); }, 1),
    D('lieflat', working, function (r) { return (1 - r.amb) * .7; }, function (r) { r.inc = Math.round(r.inc * .9); r.mood += 12; return fill('{n}决定躺平，到点就下班。|{n} decided to coast and leave on the dot.', { n: r.name }); }),
    D('help', function (r) { return adultW(r) && r.cash > money(5000); }, function (r) { return trait(r).loyal * .4; }, function (r) { var b = buddy(r); if (!b) return null; var m = money(2000); r.cash -= m; b.cash += m; b.mood += 8; sync(b); return fill('{m}手头紧，{n}二话没说借了钱。|{m} was short, and {n} lent money without a second thought.', { n: r.name, m: b.name }); }),
    D('fight', function (r) { return F.age(r) >= 6; }, function (r) { return trait(r).temper * .6; }, function (r) { var b = buddy(r); if (!b) return null; r.mood -= 8; return fill('{n}和{m}为一点小事闹翻了。|{n} and {m} fell out over something small.', { n: r.name, m: b.name }); }),
    D('therapy', function (r) { return F.age(r) >= 16 && r.mood < 40; }, function () { return 2; }, function (r) { r.mood += 25; return fill('{n}状态不太好，主动去看了心理咨询。|{n} was struggling and chose to see a counsellor.', { n: r.name }); }),
    D('charity', adultW, function (r) { return trait(r).loyal * .25; }, function (r) { r.mood += 8; return fill('{n}周末去流浪动物救助站做义工。|{n} volunteers at an animal shelter on weekends.', { n: r.name }); }),
    D('school', function (r) { return F.age(r) >= 6 && F.age(r) < 18; }, function () { return 4; }, function (r) { var good = G.ch(.3 + r.smarts / 200); r.smarts = G.clamp(r.smarts + (good ? 3 : 0), 0, 100); return fill(good ? G.pick(['{n}这次考了年级前十。|{n} made the top ten in their year.', '{n}参加比赛拿了奖。|{n} won a prize at a competition.']) : G.pick(['{n}上课看漫画被老师抓了。|{n} got caught reading comics in class.', '{n}因为打游戏和爸妈大吵一架。|{n} had a big row with their parents over video games.']), { n: r.name }); }),
    D('play', function (r) { return F.age(r) < 6; }, function () { return 5; }, function (r) { return fill('{n}在幼儿园交到了第一个好朋友。|{n} made a first best friend at preschool.', { n: r.name }); })
  ];

  function sync(r) { var n = F.npc(r); if (n) { n.job = r.sj = r.job; n.inc = r.inc; n.wealth = Math.max(0, r.cash); n.married = !!r.wed; } }
  F.sync = sync;
  F.remember = function (r, text, big) {
    var W = S().folk, y = S().year;
    r.mem.push({ y: y, t: text }); if (r.mem.length > 6) r.mem.shift();
    if (big) { W.feed.push({ y: y, id: r.id, t: text }); if (W.feed.length > 150) W.feed = W.feed.slice(-150); }
  };
  F.decide = function (r) {
    var L = F.DECISIONS.filter(function (d) { return d.c(r); }); if (!L.length) return null;
    var d = G.wpick(L, function (x) { return x.w(r); }); if (!d) return null;
    var text = d.run(r); r.mood = G.clamp(r.mood, 0, 100);
    if (text) F.remember(r, text, d.big);
    return d.id;
  };
  F.step = function () {
    var W = F.ensure(), y = S().year; if (!W || W.y === y) return; W.y = y;
    var joined = W.list.filter(function (r) { return F.npc(r); }).length;
    N.rel('friend', 'classmate', 'colleague').forEach(function (n) { if (joined < 30 && !(n.folk && F.get(n.folk))) { if (F.adopt(n)) joined++; } });
    W.list.forEach(function (r, i) {
      var n = F.npc(r), a = F.age(r);
      var gone = n ? !n.alive : (a > 50 && G.ch(Math.pow((a - 50) / 45, 4) * .35));
      if (gone) {
        if (!n) F.remember(r, G.L('{n}去世了，享年{a}岁。|{n} passed away at {a}.', { n: r.name, a: a }), 1);
        detach(r); W.list[i] = F.newPerson(G.ri(18, 26)); return;
      }
      // what the game did to a friend this year (gifts, loans) carries over
      if (n) { r.cash = n.wealth; r.name = n.name; if (n.job !== r.sj) { r.job = r.sj = n.job; r.inc = n.inc || 0; } } // school, graduation, a job you got them
      if (mine(r)) detach(r);
      if (!n && a === 6) r.job = '学生|Student';
      if (!n && a === 18 && !r.inc) { var c = r.cash; give(r); r.cash += c; }
      if (a >= 62 && r.inc && !/退休|Retired/.test(r.job)) { r.job = '退休|Retired'; r.inc = Math.round(r.inc * .45); }
      r.cash = Math.max(0, Math.round(r.cash + (r.inc ? r.inc * G.rf(.05, .25) : adultW(r) ? -money(4000) : 0)));
      r.mood = G.clamp(r.mood + G.ri(-5, 5), 0, 100);
      F.decide(r);
      sync(r);
    });
  };

  /* ---------- friends come to you with their decisions ---------- */
  F.friends = function () { return (S().folk ? S().folk.list : []).filter(function (r) { var n = F.npc(r); return n && n.alive && !n.cut && ['friend', 'classmate', 'colleague'].indexOf(n.rel) >= 0 && n.aff >= 25; }); };
  function who(c) { var r = c.npc && F.get(c.npc.folk); if (!r) return null; return r; }
  function prepA(more) { return function (c) { var r = who(c); if (!r || F.age(r) < 18 || c.p.age < 18 || (more && !more(r, c))) return false; return true; }; }
  function note(c, text) { var r = who(c); F.remember(r, G.L(text, { n: r.name }), 1); sync(r); }
  function aff(c, v) { G.dPush('aff', N.addAff(c.npc, v)); N.touch(c.npc); }
  function O(t, run) { return { t: t, run: run }; }
  F.ASKS = ['sys_f_biz', 'sys_f_love', 'sys_f_job', 'sys_f_down', 'sys_f_wed', 'sys_f_borrow', 'sys_f_play'];
  function E(id, title, icon, t, prep, o) { return { id: id, sys: 1, title: title, icon: icon, t: t, prep: prep, o: o }; }
  G.evs([
    E('sys_f_biz', '朋友想创业|A Friend\'s Big Idea', '🚀', '{n}兴奋地找到你：“我想辞职创业，你觉得呢？”|{n} is buzzing: "I want to quit and start a business. What do you think?"', prepA(function (r) { return r.inc > 0 && F.age(r) < 55 && !/退休|Retired/.test(r.job); }), [
      O('入股支持|Invest in it', function (c) { var r = who(c), m = c.$(20000); if (!c.pay(m)) return '你掏不出钱，只能口头支持。|You can\'t afford it and offer only kind words.'; aff(c, 15); if (G.ch(.4 + r.smarts / 400)) { var back = Math.round(m * G.rf(1.8, 4)); c.money(back); r.job = '小老板|Small Business Owner'; r.inc = G.$w(G.ri(90000, 260000)); note(c, '{n}在朋友的支持下创业成功了。|With a friend\'s backing, {n}\'s startup took off.'); c.prm.m = G.M(back); return '项目成了！{n}连本带利分给你{m}。|It worked! {n} paid you back {m}.'; } r.cash = Math.round(r.cash * .4); note(c, '{n}创业失败了。|{n}\'s startup failed.'); return '钱打了水漂，{n}一直跟你道歉。|The money is gone, and {n} keeps apologising.'; }),
      O('劝{him}稳一点|Talk {him} out of it', function (c) { aff(c, -2); who(c).mood -= 6; note(c, '{n}听了朋友的劝，决定先不创业。|{n} took a friend\'s advice and held off.'); return '{n}想了想：“你说得对，再等等。”|{n} thinks it over: "You\'re right. I\'ll wait."'; }),
      O('鼓励{him}去闯|Tell {him} to go for it', function (c) { var r = who(c); aff(c, 8); if (G.ch(.3)) { r.job = '小老板|Small Business Owner'; r.inc = G.$w(G.ri(70000, 200000)); note(c, '{n}创业成功了。|{n}\'s startup took off.'); return '一年后{n}请你吃饭：“多亏你那句话！”|A year on, {n} treats you to dinner: "I owe it to you!"'; } r.job = '无业|Unemployed'; r.inc = 0; r.cash = Math.round(r.cash * .4); note(c, '{n}创业失败了。|{n}\'s startup failed.'); return '{n}赔了不少，但说不后悔。|{n} lost a lot but says there are no regrets.'; })
    ]),
    E('sys_f_love', '感情难题|Love Trouble', '💬', '{n}深夜打来电话：“我和另一半过不下去了，该分吗？”|{n} calls late at night: "It isn\'t working with my partner. Should I leave?"', prepA(function (r) { return !!r.mate && !mine(r); }), [
      O('劝分|Tell them to leave', function (c) { var r = who(c), m = F.get(r.mate); detach(r); r.wed = 0; aff(c, 6); r.mood += G.ch(.5) ? 12 : -12; note(c, '{n}听了朋友的话，结束了这段感情。|On a friend\'s advice, {n} ended the relationship.'); c.prm.m = m ? m.name : ''; return '{n}和{m}分开了。|{n} and {m} parted ways.'; }),
      O('劝和|Tell them to work it out', function (c) { var r = who(c); r.third = 0; r.mood += 10; aff(c, 5); note(c, '{n}决定再给感情一次机会。|{n} is giving the relationship another chance.'); return '{n}说会回去好好谈谈。|{n} says they\'ll go home and talk.'; }),
      O('只听不评价|Just listen', function (c) { who(c).mood += 6; aff(c, 8); return '你陪{him}聊到天亮。|You talked with {him} until dawn.'; })
    ]),
    E('sys_f_job', '要不要去|To Go or Not', '🧳', '{n}拿到一个外地的高薪机会，问你的意见。|{n} has a well-paid offer in another city and asks what you think.', prepA(function (r) { return r.inc > 0 && F.age(r) < 55 && !/退休|Retired/.test(r.job); }), [
      O('去吧，机会难得|Take it', function (c) { var r = who(c); r.inc = Math.round(r.inc * 1.5); aff(c, -4); note(c, '{n}去外地发展了，收入涨了一大截。|{n} moved away for a big raise.'); return '{n}走之前和你喝了顿大酒。|You had one big night out before {n} left.'; }),
      O('别走，我会想你的|Stay, I\'d miss you', function (c) { aff(c, 10); note(c, '{n}为了朋友和家人留了下来。|{n} stayed for friends and family.'); return '{n}笑了：“行吧，为了你。”|{n} smiles: "Fine. For you."'; })
    ]),
    E('sys_f_down', '朋友低谷|A Friend Is Down', '🌧️', '{n}最近很消沉，朋友圈发了一句“撑不住了”。|{n} has been low lately and posted that it\'s all too much.', prepA(function (r) { return r.mood < 45; }), [
      O('马上过去陪{him}|Go over right away', function (c) { var r = who(c); r.mood += 35; aff(c, 18); c.add('karma', 4); note(c, '有朋友陪着，{n}慢慢走出来了。|With a friend beside them, {n} slowly recovered.'); return '你陪{him}吃了顿热饭，还约好下周一起去看心理医生。|You shared a hot meal and booked a counsellor together for next week.'; }),
      O('发消息问候|Send a message', function (c) { who(c).mood += 8; aff(c, 3); return '{n}回了一个“谢谢”。|{n} replied "thanks".'; }),
      O('太忙了，没管|Too busy to respond', function (c) { aff(c, -12); c.add('karma', -3); return '后来{n}对你淡了很多。|{n} grew distant after that.'; })
    ]),
    E('sys_f_wed', '喜帖|Wedding Invitation', '💌', '{n}给你发来喜帖，请你当伴郎/伴娘。|{n} sends you an invitation and asks you to be in the wedding party.', prepA(function (r) { return !!r.wed && r.mem.some(function (m) { return m.y === G.S.year && /结婚|married/.test(m.t); }); }), [
      O('包个大红包出席|Attend with a generous gift', function (c) { var m = c.$(1500); if (!c.pay(m)) return '你囊中羞涩，只能空手道喜。|You could only offer congratulations.'; aff(c, 14); c.add('happy', 6); return '婚礼上{n}拉着你拍了好多照片。|{n} pulled you into dozens of wedding photos.'; }),
      O('人到场就好|Just show up', function (c) { aff(c, 5); c.add('happy', 4); return '你见证了{n}的幸福时刻。|You watched {n}\'s happy day.'; }),
      O('找借口不去|Make an excuse', function (c) { aff(c, -15); return '{n}没说什么，但记在心里了。|{n} said nothing, but remembered.'; })
    ]),
    E('sys_f_borrow', '借钱|A Loan', '💸', '{n}吞吞吐吐地开口：“能借我点钱周转吗？”|{n} hesitates: "Could you lend me some money to get by?"', prepA(function (r) { return r.cash < G.$(5000); }), [
      O('借给{him}|Lend it', function (c) { var r = who(c), m = c.$(5000); if (!c.pay(m)) return '你自己也紧巴巴的。|You\'re short yourself.'; aff(c, 16); if (G.ch(.3 + (G.PERS[r.pers].lo / 200))) { c.money(Math.round(m * 1.1)); return '年底{n}连本带利还清了。|{n} repaid you with interest by year end.'; } r.cash += m; return '{n}说一定还，之后再没提过。|{n} promised to repay and never mentioned it again.'; }),
      O('婉拒|Politely decline', function (c) { aff(c, -8); return '{n}勉强笑了笑。|{n} forced a smile.'; })
    ]),
    E('sys_f_play', '出来玩|Come Out', '🎈', '{n}约你周末一起出去玩。|{n} wants to hang out this weekend.', function (c) { return !!who(c); }, [
      O('走起|Let\'s go', function (c) { aff(c, 8); c.add('happy', 6); who(c).mood += 8; return G.pick(['你们玩到天黑才回家。|You stayed out until dark.', '你们发现彼此又多了一个共同爱好。|You found one more thing you both love.']); }),
      O('下次吧|Next time', function (c) { aff(c, -3); return '{n}说好吧。|{n} says okay.'; })
    ])
  ]);
  var wt = G.world.tick;
  G.world.tick = function (Q) {
    var res = wt.apply(this, arguments);
    if (P().age >= 5) {
      F.step();
      // at most one friend a year, and the same kind of story only every few years
      if (G.ch(.35)) {
        var seen = G.S.folk.asked || (G.S.folk.asked = {}), L = G.shuffle(F.friends());
        for (var i = 0; i < L.length; i++) {
          var npc = F.npc(L[i]);
          var ids = F.ASKS.filter(function (id) { return !(P().age - seen[id] >= 0 && P().age - seen[id] < 7) && G.EV[id].prep({ npc: npc, p: P() }) !== false; });
          if (!ids.length) continue;
          // ordinary invitations are the least interesting, so anything else usually wins
          var real = ids.filter(function (id) { return id !== 'sys_f_play'; }), id = real.length && G.ch(.8) ? G.pick(real) : G.pick(ids);
          seen[id] = P().age; Q.push({ id: id, nid: npc.id }); break;
        }
      }
    }
    return res;
  };

  /* ---------- what you can do with a friend from the town ---------- */
  var acts = G.npcActs;
  G.npcActs = function (n) {
    var out = acts.apply(this, arguments) || [];
    var r = n && n.alive && n.folk && G.S.folk ? F.get(n.folk) : null;
    if (!r) return out;
    var add = [{ id: 'news', n: '聊聊近况|What Have They Been Up To', i: '📰', e: 0, run: function (k, a) {
      var lines = r.mem.slice(-4).map(function (m) { return G.L('{y}年：{t}|{y}: {t}', { y: G.numEn(m.y), t: m.t }); });
      return G.result(a.n, lines.length ? G.join(lines, '\n', '\n') : '{n}说最近没什么特别的。|{n} says nothing much is new.', { n: k.name }, [], '📰');
    } }];
    if (F.age(r) >= 18 && P().age >= 18) add.push({ id: 'advise', n: '给人生建议|Give Life Advice', i: '🧭', e: 10, if: function () { return r.advY !== G.S.year; }, run: async function (k, a) {
      var o = [['拼事业|Focus on your career', 'career'], ['好好赚钱|Make money', 'money'], ['找个真心人|Find someone real', 'love'], ['顾好家庭|Look after your family', 'family'], ['开心最重要|Enjoy life', 'fun']];
      var i = await G.UI.pick({ title: G.L(a.n), text: G.L('{n}现在的目标：{g}|{n}\'s current goal: {g}', { n: k.name, g: F.GOALS[r.goal] }), items: o.map(function (x) { return { t: x[0], icon: '🧭' }; }) });
      if (i < 0) return 'cancel';
      r.advY = G.S.year; N.touch(k);
      if (!G.ch(.35 + Math.max(0, k.aff) / 160)) { G.dStart(); G.dPush('aff', N.addAff(k, -2)); var d1 = G.dEnd(); return G.result(a.n, '{n}笑笑说：“我有自己的打算。”|{n} smiles: "I have my own plans."', { n: k.name }, d1, '🧭'); }
      r.goal = o[i][1]; G.dStart(); G.dPush('aff', N.addAff(k, 6)); var dl = G.dEnd();
      return G.result(a.n, '{n}认真地听进去了，以后的选择会跟着改变。|{n} really took it in; their choices will change from here.', { n: k.name }, dl, '🧭');
    } });
    var bi = out.map(function (x) { return x.id; }).indexOf('block'); if (bi < 0) bi = out.length;
    return out.slice(0, bi).concat(add, out.slice(bi));
  };

  /* chat: friends bring up what they actually did, online AI chat included */
  var offline = G.chat.offline;
  G.chat.offline = function (n, intent) {
    var line = offline.apply(this, arguments), r = n.folk && G.S.folk ? F.get(n.folk) : null;
    var last = r && r.mem[r.mem.length - 1];
    if (last && n.aff > 0 && (intent === 'care' || intent === 'work' || intent === 'gossip')) line = G.join([line, G.L('跟你说个事：{t}|By the way: {t}', { t: last.t })], ' ', ' ');
    return line;
  };
  var persona = G.chat.persona;
  G.chat.persona = function (n) {
    var s = persona.apply(this, arguments), r = n.folk && G.S.folk ? F.get(n.folk) : null;
    if (r && r.mem.length) s += '\n【你的人生目标】' + G.T(F.GOALS[r.goal]) + '\n【你最近做过的决定】' + r.mem.slice(-4).map(function (m) { return m.y + '：' + G.T(m.t); }).join('；');
    return s;
  };
})();
