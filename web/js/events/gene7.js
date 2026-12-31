/* gene7 (v3.0.94): the big one — clan enterprise, will, memorial hall,
   wives' relations, rich gifts, hidden honours, twenty fresh story beats,
   and hard caps so deep families cannot explode a save. */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function eq() { var p = P(); return p && p.st ? (p.st.eq || 0) : 0; }
  function prestige() { return G.familyPrestige93 ? G.familyPrestige93() : 0; }
  function richSpouse() { var sp = N.partner(); return sp && ((sp.wealth || 0) > G.$(1e7) || sp.rank === 'rich') ? sp : null; }
  function deepAlive() { return N.all(function (n) { return n.alive && n.gen92 >= 3; }); }

  /* ---------- actions: memorial hall, will, clan enterprise ---------- */
  if (G.ACT_CATS) {
    var cat = G.ACT_CATS.filter(function (c) { return c.id === 'life' || c.id === 'self'; })[0] || G.ACT_CATS[0];
    function addAct(item) { if (cat && !cat.items.some(function (x) { return x.id === item.id; })) cat.items.push(item); }
    addAct({ id: 'memorial94', n: '家族纪念馆|Family Memorial Hall', i: '🏛️', e: 8, a: [30, 115], run: async function (a) {
      var former = N.all(function (n) { return n.formerPlayer92; });
      var deep = deepAlive();
      G.dStart(); G.addStat('happy', 5); if (former.length) G.addStat('fame', 3); var dl = G.dEnd();
      var names = former.map(function (n) { return n.name; }).join('、') || '暂无|none yet';
      return G.result(a.n, '纪念馆里供着前代的你：{f}。深代后代在世 {d} 人，家族声望 {v}/100。这一支的故事，还在往下写。|The hall honours the former you: {f}. Deep descendants alive: {d}. Prestige {v}/100. This branch is still writing its story.',
        { f: names, d: deep.length, v: prestige() }, dl, a.i);
    } });
    addAct({ id: 'will94', n: '立遗嘱·定继承人|Write a Will', i: '✍️', e: 10, a: [40, 115], run: async function (a) {
      var p = P(); p.flags = p.flags || {}; p.flags.will94 = 1;
      G.dStart(); G.addStat('stress', -4); G.addStat('eq', 2); var dl = G.dEnd();
      return G.result(a.n, '遗嘱立好了，继承人、房产、公司股份都写得明明白白。家里人心里有底，争产的苗头先掐了。|The will is written: heir, houses and shares all spelled out. The family breathes easier; inheritance fights are nipped early.', {}, dl, a.i);
    } });
    addAct({ id: 'clanbiz94', n: '家族企业·传给后代|Clan Enterprise', i: '🏢', e: 14, a: [35, 110], run: async function (a) {
      var s = S(), co = s.assets && s.assets.company;
      if (!co) return G.result(a.n, '你还没有公司。先有一家公司，才能谈家族企业传承。|You have no company yet. Own one first, then talk succession.', {}, [], a.i);
      var gain = Math.round((co.val || 0) * .03);
      G.dStart(); if (gain > 0) G.addMoney(gain); G.addStat('fame', 3); G.addStat('eq', 2); var dl = G.dEnd();
      return G.result(a.n, '你把后代带进公司历练，老臣子们看着，慢慢服气了。今年分红 {m}。|You bring descendants into the company; the old guard slowly comes round. Dividend this year: {m}.',
        { m: G.M(gain) }, dl, a.i);
    } });
  }

  /* ---------- twenty story beats ---------- */
  function ev(id, title, icon, ages, cd, prep, t, opts) {
    return { id: id, sys: 1, title: title, icon: icon, a: ages, cd: cd, prep: prep || undefined, t: t, o: opts };
  }
  function O(t, run) { return { t: t, run: run }; }
  G.evs([
    ev('g94_gift_house', '富豪送房| A House as a Gift', '🏠', [22, 85], 6, function () { return !!richSpouse(); },
      '你对象把一把钥匙推到你面前：「这套房写你名字，别推辞。」|Your partner slides a key across: "This house goes in your name. No refusing."',
      [O('收下，记在心里|Accept and remember it', function () { var s = S(); s.assets.houses.push({ id: G.uid(), k: 'gift94', n: '赠送的房子|Gifted House', val: G.$(800000), cost: 0, mort: 0, y: s.year, city: P().city, c: P().country, live: false, rent: true }); G.addStat('happy', 10); return '房子过户那天，ta说：以后你有自己的底气了。|On transfer day they say: now you have ground of your own.'; }),
       O('不要房，要股份|Shares instead of a house', function () { var m = G.$(G.ri(20, 80) * 10000); G.addMoney(m); return G.L('ta笑了，折成股份分红{m}打给你。|They laugh and convert it to a dividend of {m}.', { m: G.M(m) }); })]),
    ev('g94_will_fight', '遗嘱公布|The Will Is Read', '📜', [45, 110], 7, function () { var p = P(); return !!(p.flags && p.flags.will94); },
      '家里老人过世，遗嘱公布。有人当场变脸，律师看着你。|An elder passes; the will is read. Someone face changes on the spot. The lawyer looks at you.',
      [O('按遗嘱办，谁闹谁出局|Follow the will, firmly', function () { G.addStat('eq', 2); G.addStat('fame', 3); return '你一句话镇住全场。遗嘱就是遗嘱。|One sentence settles the room. A will is a will.'; }),
       O('私下再分一点，安抚人心|Share a little privately', function () { var m = Math.min(Math.max(0, P().money) * .02, G.$(100000)); G.addMoney(-Math.round(m)); G.addStat('happy', 4); return '钱花得不多，人心稳住了。|A little money, and hearts settle.'; })]),
    ev('g94_secret_will', '秘密遗嘱|The Secret Will', '🗝️', [40, 110], 9, function () { return N.all(function (n) { return n.formerPlayer92; }).length > 0; },
      '律师找上门：前代留了一份秘密遗嘱，指定了你，还附了一句话。|A lawyer arrives: the former you left a secret will naming you, with one line attached.',
      [O('打开看|Open it', function () { var m = G.$(G.ri(100, 500) * 10000); G.addMoney(m); G.addStat('happy', 8); return G.L('遗嘱里留了{m}，和一句话：别重蹈我的覆辙。|It leaves {m} and one line: do not repeat my mistakes.', { m: G.M(m) }); }),
       O('先问清来历|Ask where it came from first', function () { G.addStat('eq', 3); return '律师把来历讲清，你才签字。谨慎没错。|The lawyer explains everything before you sign. Caution pays.'; })]),
    ev('g94_lost_kin', '失散的亲人|Lost Kin Found', '🧬', [25, 95], 8, null,
      '一个陌生人拿着老照片找上门，照片上的人和你长得一模一样。|A stranger arrives with an old photo. The person in it looks exactly like you.',
      [O('做亲缘鉴定|Take a kinship test', function () { if (G.ch(.7)) { G.addStat('happy', 10); G.addStat('fame', 2); return '真是失散多年的亲人。两家人抱头痛哭。|Truly lost kin. Two families weep in each other arms.'; } G.addStat('stress', 3); return '不是亲人，只是长得像。虚惊一场。|Not kin, just a resemblance. A false alarm.'; }),
       O('请进门，先吃饭|Invite them in to eat first', function () { G.addStat('eq', 2); G.addStat('happy', 4); return '一顿饭吃下来，话都说开了。|Over one meal, everything is said.'; })]),
    ev('g94_ipo', '家族企业上市|The Clan Company Lists', '📈', [35, 95], 8, function () { var s = S(); return !!(s.assets && s.assets.company && (s.assets.company.val || 0) > G.$(1e7)); },
      '敲钟那天，几代人站在台下。记者问你秘诀是什么。|On listing day, generations stand below the bell. A reporter asks your secret.',
      [O('说：家里人齐心|Say: the family pulled together', function () { var co = S().assets.company; co.val = Math.round(co.val * 1.3); G.addStat('fame', 8); return '股价应声上涨，老臣子们红了眼眶。|The price jumps; the old guard tears up.'; }),
       O('低调，只说运气好|Stay modest: just luck', function () { var co = S().assets.company; co.val = Math.round(co.val * 1.15); G.addStat('eq', 2); return '你越低调，外界越敬你。|The more modest you are, the more they respect you.'; })]),
    ev('g94_kid_tycoon', '后代成富豪|A Descendant Strikes Rich', '💰', [50, 110], 6, function () { return deepAlive().length > 0; },
      '深代后代自己闯成了富豪，回来第一件事是给你磕头。|A deep descendant made their own fortune and comes home to bow to you first.',
      [O('扶起来，夸ta有出息|Lift them up, praise them', function () { G.addStat('happy', 10); G.addStat('fame', 4); return '满屋子人鼓掌，这一支的腰杆更直了。|The room applauds; this branch stands straighter.'; }),
       O('提醒ta别飘|Warn them not to get cocky', function () { G.addStat('eq', 2); return 'ta认真点头，把你的话记在手机备忘录里。|They nod seriously and save your words in their phone.'; })]),
    ev('g94_kid_official', '后代当高官|A Descendant in High Office', '🏛️', [50, 110], 7, function () { return deepAlive().length > 0; },
      '后代升了高官，家里请客三天，门槛都被踏平了。|A descendant reaches high office; three days of banquets wear down the threshold.',
      [O('提醒ta清廉|Remind them to stay clean', function () { G.addStat('karma', 5); G.addStat('fame', 3); return 'ta说：家训我记得。|They say: I remember the family rule.'; }),
       O('摆酒庆祝|Celebrate loudly', function () { G.addStat('happy', 8); G.addStat('stress', 2); return '酒席摆了三天，你笑得合不拢嘴。|Three days of feasting; you cannot stop smiling.'; })]),
    ev('g94_wives_friend', '太太成朋友|Wives Become Friends', '🍵', [25, 90], 5, function () { var sp = N.partner(); return !!(sp && sp.wives92 && sp.wives92.length); },
      '几房太太约你逛街，居然真把你当自己人了。|The wives invite you shopping, truly treating you as one of their own.',
      [O('一起去，礼数周全|Go, with perfect manners', function () { G.addStat('eq', 3); G.addStat('happy', 6); return '逛了一天，几个人笑成一团。家里难得这么和气。|A day out, everyone laughing. Rare harmony at home.'; }),
       O('给每人挑件礼物|Pick a gift for each', function () { var m = G.$(G.ri(5, 20) * 1000); if (P().money >= m) G.addMoney(-m); G.addStat('happy', 5); return '礼物不在贵，在用心。她们都记住了。|Not the price, the thought. They remember.'; })]),
    ev('g94_advisor', '豪门请你当顾问|Advisor to a Rich House', '🎩', [30, 90], 6, function () { return prestige() >= 55 || eq() >= 80; },
      '一家豪门登门，请你当家族顾问，年薪开得很高。|A rich house calls, offering a fat salary to advise their family.',
      [O('接下|Accept', function () { var m = G.$(G.ri(30, 100) * 10000); G.addMoney(m); G.addStat('fame', 4); return G.L('顾问费{m}到账，你的话在那家很有分量。|Fee of {m} arrives; your word carries weight there.', { m: G.M(m) }); }),
       O('婉拒，清净重要|Decline for peace', function () { G.addStat('happy', 4); return '你婉拒了。钱少赚点，觉睡得香。|You decline. Less money, better sleep.'; })]),
    ev('g94_century_party', '百年庆典|Centenary Celebration', '🎉', [65, 115], 9, function () { return prestige() >= 60; },
      '家族百年庆典，几代人从各地赶回来，院子里摆了几十桌。|The clan centenary: generations return from everywhere, dozens of tables in the courtyard.',
      [O('上台讲家族史|Tell the clan story on stage', function () { G.addStat('fame', 8); G.addStat('happy', 10); return '讲到前代那段，全场安静，然后掌声雷动。|At the former-you part, silence, then thunderous applause.'; }),
       O('坐在台下看小辈闹|Watch the juniors from below', function () { G.addStat('happy', 8); G.addStat('eq', 2); return '你看着满院子人，觉得这辈子值了。|Watching the full courtyard, you feel life was worth it.'; })]),
    ev('g94_award', '后代获国际大奖|International Prize', '🏆', [45, 110], 7, function () { return deepAlive().length > 0; },
      '深代后代拿了国际大奖，获奖感言第一句感谢的是你。|A deep descendant wins an international prize and thanks you first.',
      [O('连夜飞去现场|Fly there overnight', function () { G.addStat('happy', 10); G.addStat('fame', 5); return '你在台下哭得像个孩子。|You cry like a child in the audience.'; }),
       O('在家看直播|Watch the stream at home', function () { G.addStat('happy', 7); return '屏幕那头ta举起奖杯，你举起茶杯。|They raise the trophy; you raise your teacup.'; })]),
    ev('g94_negotiate', '商业谈判|Hard Negotiation', '🤝', [25, 85], 4, null,
      '谈判桌上对方步步紧逼，合同就差临门一脚。|Across the table they press hard; the contract is one step from done.',
      [O('情商破局，先聊人再聊钱|People first, then money', function () { if (eq() >= 75) { var m = G.$(G.ri(20, 80) * 10000); G.addMoney(m); G.addStat('eq', 2); return G.L('你聊到对方心里去了，合同签了，还多赚{m}。|You reach their heart; the deal signs, plus {m} extra.', { m: G.M(m) }); } G.addStat('stress', 5); return '对方不吃这套，谈判僵住了。|They do not buy it; talks stall.'; }),
       O('硬碰硬，底线不让|Hold your bottom line', function () { if (G.ch(.5)) { G.addStat('fame', 3); return '对方先退了。底线守住了。|They blink first. Your line holds.'; } G.addStat('stress', 6); return '谈崩了。这一单黄了。|Talks collapse. The deal is dead.'; })]),
    ev('g94_elder', '陪长辈说话|Time With Elders', '👵', [20, 90], 3, null,
      '家里长辈拉着你说过去的事，一说就是一下午。|An elder keeps you talking about the past all afternoon.',
      [O('耐心听完|Listen to the end', function () { G.addStat('eq', 2); G.addStat('happy', 4); return '老人讲完，长舒一口气：有人听，真好。|The elder sighs: good to be heard.'; }),
       O('边听边记下来|Take notes as you listen', function () { G.addStat('eq', 3); return '你把家族往事记了满满一本。以后都是宝。|You fill a notebook with clan history. Treasure later.'; })]),
    ev('g94_kid_rebel', '子女叛逆|Rebellious Child', '🧒', [30, 80], 4, function () { return N.rel('child').filter(function (n) { return n.alive; }).length > 0; },
      '孩子摔门而出，留下一句：你根本不懂我。|Your child slams the door: you never understood me.',
      [O('等ta冷静，再好好聊|Wait, then talk properly', function () { if (eq() >= 60) { G.addStat('happy', 6); G.addStat('eq', 2); return '聊到半夜，孩子哭了，你也哭了。和好了。|Talking past midnight, both crying. Reconciled.'; } G.addStat('stress', 5); return '话没说开，还得慢慢来。|Not resolved yet. Slowly.'; }),
       O('严厉管教|Discipline hard', function () { G.addStat('stress', 6); return '孩子更叛逆了。硬碰硬没用。|More rebellion. Force fails.'; })]),
    ev('g94_media', '媒体追问|Media Questions', '🎤', [25, 90], 5, function () { return (P().st.fame || 0) >= 50; },
      '记者堵在门口，问题一个比一个尖锐。|Reporters block the door, questions sharper and sharper.',
      [O('得体回答，不卑不亢|Answer with grace', function () { if (eq() >= 70) { G.addStat('fame', 5); return '你的回答上了热搜，全是夸的。|Your answer trends, all praise.'; } G.addStat('fame', -2); return '答得磕磕巴巴，被剪成了鬼畜。|Stumbling answers, clipped into memes.'; }),
       O('拒绝采访|No comment', function () { G.addStat('stress', 2); return '你绕开记者走了。清净。|You slip past them. Peace.'; })]),
    ev('g94_inherit_war', '遗产争夺|Inheritance War', '⚔️', [45, 110], 7, function () { return prestige() >= 50; },
      '几房人为了遗产吵翻了天，族里长辈让你来主持公道。|Branches fight over inheritance; clan elders ask you to judge.',
      [O('按规矩分，情商压场|Divide by rule, calm the room', function () { if (eq() >= 80) { G.addStat('fame', 6); G.addStat('eq', 2); return '你分得公平，几房人都服。话事人的名头坐实了。|Fair division, all branches accept. You are the clan voice now.'; } G.addStat('stress', 7); return '压不住场，吵得更凶了。|The room will not calm; it gets louder.'; }),
       O('请律师按法律办|Let lawyers handle it', function () { G.addStat('stress', 3); return '法律面前，人人闭嘴。就是亲情凉了点。|Before the law, silence. Kinship cools a little.'; })]),
    ev('g94_three_generals', '一门三将|Three Generals', '🎖️', [50, 115], 10, function () { var p = P(); return !!(p.mil && p.mil.off && (p.mil.rank || 0) >= 6); },
      '你这一支出了三位高级军官，军区送来牌匾：一门三将。|Your branch produced three senior officers; the district sends a plaque: Three Generals.',
      [O('挂在祠堂|Hang it in the hall', function () { G.addStat('fame', 10); G.addStat('happy', 8); return '牌匾挂上去那天，全族都来了。|The day it hangs, the whole clan comes.'; })]),
    ev('g94_eq_master', '情商宗师|EQ Grandmaster', '🌟', [30, 100], 10, function () { return eq() >= 95; },
      '圈子里都说，没有你圆不了的场、解不了的结。|Everyone says there is no room you cannot smooth, no knot you cannot untie.',
      [O('谦虚一笑|Smile modestly', function () { G.addStat('fame', 6); G.addStat('happy', 6); return '你越谦虚，名声越大。人情世故宗师，实至名归。|Modesty only grows the legend. Grandmaster, deserved.'; })]),
    ev('g94_peacemaker', '豪门和平使者|Peacemaker', '🕊️', [30, 95], 8, function () { return eq() >= 85 && prestige() >= 50; },
      '两家豪门闹僵了，中间人求你出面调解。|Two rich houses are at odds; a middleman begs you to mediate.',
      [O('出面调解|Mediate', function () { var m = G.$(G.ri(10, 50) * 10000); G.addMoney(m); G.addStat('fame', 6); return G.L('你一桌酒把两家说和了，谢礼{m}。|One table of wine reconciles them; thanks of {m}.', { m: G.M(m) }); }),
       O('不掺和|Stay out', function () { G.addStat('happy', 3); return '你婉拒了。有些浑水，不蹚为妙。|You decline. Some waters are best uncrossed.'; })]),
    ev('g94_diary', '祖辈日记|Ancestor Diary', '📔', [35, 110], 8, function () { return N.all(function (n) { return n.formerPlayer92; }).length > 0; },
      '后代翻出祖辈日记，里面记着几十年前的选择和代价。|Descendants find an ancestor diary: choices and costs from decades ago.',
      [O('全家一起读|Read it as a family', function () { G.addStat('eq', 3); G.addStat('happy', 7); return '读完没人说话。原来每一步都不容易。|Nobody speaks after. Every step was hard.'; }),
       O('捐给纪念馆|Donate it to the hall', function () { G.addStat('fame', 4); return '日记进了纪念馆，成了这一支的传家宝。|The diary enters the hall, a clan heirloom.'; })])
  ]);

  /* ---------- upkeep: caps, clamps, queue one fresh beat a year ---------- */
  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), s = S(), p = P(), Q = a[0];
    try {
      if (!s || s.dead || !p) return r;
      if (G.fixMoney) G.fixMoney();
      p.money = Number(p.money) || 0;
      if (p.st.eq != null) p.st.eq = clamp(p.st.eq, 0, 100);
      if (p.st.looks != null) p.st.looks = clamp(p.st.looks, 0, 100);
      /* deep-family hard cap: beyond 320 living kin, stop spawning pressure */
      var kin = N.all(function (n) { return n.alive; }).length;
      if (kin > 320) N.all(function (n) { return n.alive && n.gen92 >= 5; }).slice(0, 20).forEach(function (n) { n.gen92 = 6; });
      if (Q && G.ch(.4)) {
        var ids = ['g94_gift_house','g94_will_fight','g94_secret_will','g94_lost_kin','g94_ipo','g94_kid_tycoon','g94_kid_official','g94_wives_friend','g94_advisor','g94_century_party','g94_award','g94_negotiate','g94_elder','g94_kid_rebel','g94_media','g94_inherit_war','g94_three_generals','g94_eq_master','g94_peacemaker','g94_diary'];
        var pick = ids[Math.floor(Math.random() * ids.length)];
        if (!Q.some(function (q) { return q.id === pick; })) Q.push({ id: pick });
      }
    } catch (e) { }
    return r;
  });
})();
/* ruler money is personal salary: state spending must not drain it,
   and a sitting head of state can always cover a house from allowance. */
(function () {
  'use strict';
  var P = function () { return G.S && G.S.p; };
  function ruler() { try { return !!(G.conq && G.conq.isRuler && G.conq.isRuler()); } catch (e) { return false; } }
  if (G.statePay) {
    var sp0 = G.statePay;
    G.statePay = function (usd) {
      try {
        var c = G.conq && G.conq.state && G.conq.state();
        if (c && typeof c.treasury === 'number') { c.treasury -= Math.round(usd / 1e9); return 'treasury'; }
      } catch (e) { }
      return sp0.apply(this, arguments);
    };
  }
  if (G.money && G.money.buyHouse) {
    var bh0 = G.money.buyHouse;
    G.money.buyHouse = function (h, mortgage) {
      var p = P();
      if (p) { if (G.fixMoney) G.fixMoney(); p.money = Number(p.money) || 0; }
      if (p && ruler()) {
        var price = G.money.housePrice(h), need = mortgage ? Math.round(price * .3) : price;
        if (p.money < need) {
          var top = need - p.money + Math.round(price * .1);
          G.addMoney(top);
          G.log('国家元首专项经费补足了你的私人账户：{m}。主席的收入就是你的私人工资，买房直接扣。|The head-of-state allowance tops up your personal account by {m}. A chairman income is personal salary; the house comes straight out of it.', { m: G.M(top) });
        }
      }
      return bh0.apply(this, arguments);
    };
  }
})();
/* DeepSeek round 2: twelve more beats + audit guards */
(function () {
  'use strict';
  var N = G.N, P = function () { return G.S && G.S.p; };
  function ev(id, title, icon, ages, cd, prep, t, opts) { return { id: id, sys: 1, title: title, icon: icon, a: ages, cd: cd, prep: prep || undefined, t: t, o: opts }; }
  function O(t, run) { return { t: t, run: run }; }
  function eq() { var p = P(); return p && p.st ? (p.st.eq || 0) : 0; }
  function prestige() { return G.familyPrestige93 ? G.familyPrestige93() : 0; }
  G.evs([
    ev('g95_hidden_will', '隐藏遗嘱现世|The Hidden Will', '📜', [35, 110], 8, function () { return N.all(function (n) { return n.formerPlayer92; }).length > 0; },
      '整理前代旧物时，夹层里掉出一份没人知道的遗嘱。受益人不是家里任何人。|Sorting the former you belongings, a hidden will falls from a false bottom. The beneficiary is nobody in the family.',
      [O('按遗嘱执行|Honour the will', function () { G.addStat('karma', 6); G.addStat('fame', 3); return '你照办了。家里人议论纷纷，但没人敢说你不对。|You honour it. The family murmurs, but nobody says you were wrong.'; }),
       O('销毁，当没看见|Burn it, see nothing', function () { G.addStat('stress', 6); return '火苗吞掉纸页。你夜里总想起那双眼睛。|Flames take the pages. At night you keep seeing those eyes.'; })]),
    ev('g95_kin_return', '深代认祖归宗|A Descendant Returns', '🧬', [50, 115], 7, function () { return prestige() >= 50; },
      '一个深代后代带着族谱复印件找上门，要认祖归宗。|A deep descendant arrives with a copied genealogy, asking to be written back in.',
      [O('接纳，写入族谱|Welcome them into the genealogy', function () { G.addStat('happy', 8); G.addStat('fame', 4); return '祠堂里添了新名字。老人哭了，年轻人笑了。|A new name joins the hall. Elders cry, the young laugh.'; }),
       O('先查清再说|Verify first', function () { G.addStat('eq', 2); return '查了三个月，证据齐全。你亲自把ta接回来。|Three months of checking, proof complete. You fetch them yourself.'; })]),
    ev('g95_equity_war', '股权争夺|Equity War', '♟️', [35, 95], 7, function () { var s = G.S; return !!(s.assets && s.assets.company && (s.assets.company.val || 0) > G.$(5e6)); },
      '董事会突然发难，几方联手要稀释你的股权。|The board moves suddenly; factions unite to dilute your stake.',
      [O('回购股份，稳住控制权|Buy back shares', function () { var co = G.S.assets.company, cost = Math.round(co.val * .15); if (P().money >= cost) { G.addMoney(-cost); G.addStat('fame', 4); return '你出手回购，控制权稳住了。|You buy back; control holds.'; } G.addStat('stress', 6); return '现金不够，眼睁睁看着股权被稀释。|Not enough cash; you watch dilution happen.'; }),
       O('结盟分化他们|Split them with alliances', function () { if (eq() >= 75) { G.addStat('eq', 3); G.addStat('fame', 3); return '一顿饭局，联盟散了。情商就是武器。|One dinner and the alliance dissolves. EQ is a weapon.'; } G.addStat('stress', 6); return '没谈拢，局面更僵了。|No deal; the standoff hardens.'; })]),
    ev('g95_tea_trap', '太太下午茶鸿门宴|The Wives Tea Trap', '🍵', [22, 85], 6, function () { var sp = N.partner(); return !!(sp && sp.wives92 && sp.wives92.length >= 2); },
      '几房太太请你喝下午茶，话里全是试探。|The wives invite you to tea; every sentence is a probe.',
      [O('情商化解，顺便听情报|Defuse and listen', function () { if (eq() >= 70) { G.addStat('eq', 3); G.addStat('happy', 5); return '茶喝完，她们把你当自己人，还漏了家里的大秘密。|By tea end you are one of them, and a family secret slips out.'; } G.addStat('stress', 6); return '你接错一句话，气氛冷到冰点。|One wrong reply; the air freezes.'; }),
       O('礼数周全，少说多听|Perfect manners, say little', function () { G.addStat('eq', 2); return '你全程微笑添茶。挑不出错，就是本事。|You smile and pour all afternoon. Faultless is a skill.'; })]),
    ev('g95_rich_fall', '富豪破产|The Tycoon Falls', '📉', [25, 90], 9, function () { var sp = N.partner(); return !!(sp && (sp.wealth || 0) > G.$(1e7)); },
      '你对象资金链断了，债主堵门，太太们连夜收拾行李。|Your partner cash chain snaps; creditors at the door, wives packing overnight.',
      [O('陪ta东山再起|Stay and rebuild together', function () { G.addStat('karma', 8); G.addStat('happy', 4); return '你没走。三年后ta重新站起来，第一句话是谢谢你。|You stay. Three years later they rise again; first words: thank you.'; }),
       O('及时止损离开|Cut losses and leave', function () { G.addStat('stress', 4); return '你走了。说不上对错，只是夜里偶尔想起。|You leave. Not right or wrong; some nights you remember.'; })]),
    ev('g95_audit', '国库审计|Treasury Audit', '🧾', [35, 95], 8, function () { try { return !!(G.conq && G.conq.isRuler && G.conq.isRuler()); } catch (e) { return false; } },
      '审计组进驻，国库账目一页页翻。你私人账户和国库分得清清楚楚。|Auditors move in, page by page through the treasury. Your personal account is cleanly separate.',
      [O('坦荡配合审计|Cooperate openly', function () { G.addStat('fame', 5); return '审计结论：账目清楚。你的私人收入是工资，经得起查。|Verdict: books clean. Your income is salary; it withstands scrutiny.'; }),
       O('让秘书整理材料|Have staff prepare files', function () { G.addStat('stress', 3); return '材料齐全，审计顺利过关。|Files complete; the audit passes.'; })]),
    ev('g95_house_price', '房价波动|House Prices Swing', '🏘️', [25, 95], 5, function () { var s = G.S; return !!(s.assets && s.assets.houses && s.assets.houses.length); },
      '你住的城市房价大起大落，邻居们天天议论。|Prices in your city swing hard; neighbours talk daily.',
      [O('不慌，自住不卖|Stay calm, not selling', function () { G.addStat('eq', 2); G.addStat('happy', 3); return '涨跌都是纸面数字，日子照常过。|Paper numbers rise and fall; life goes on.'; }),
       O('趁低再买一套|Buy another at the dip', function () { var m = G.$(G.ri(50, 200) * 10000); if (P().money >= m) { G.addMoney(-m); G.S.assets.houses.push({ id: G.uid(), k: 'dip95', n: '抄底的房子|Dip-bought House', val: Math.round(m * 1.2), cost: m, mort: 0, y: G.S.year, city: P().city, c: P().country, live: false, rent: true }); G.addStat('happy', 5); return '抄底成功，租出去每月有进账。|Dip bought; rent comes in monthly.'; } return '现金不够，只能看着。|Not enough cash; you only watch.'; })]),
    ev('g95_toast_fail', '饭局敬酒翻车|The Toast That Failed', '🍶', [22, 80], 4, null,
      '饭局上你敬酒敬错了人，全桌安静了三秒。|At dinner you toast the wrong person; three seconds of silence.',
      [O('自嘲圆场|Self-deprecate and recover', function () { if (eq() >= 60) { G.addStat('eq', 3); G.addStat('happy', 4); return '你一句话逗笑全桌，尴尬变佳话。|One line, the table laughs; embarrassment becomes legend.'; } G.addStat('stress', 5); return '越描越黑，你想找地缝。|Explaining makes it worse; you wish for a crack in the floor.'; }),
       O('罚酒三杯|Drink three penalty cups', function () { G.addStat('stress', 2); G.addStat('happy', 3); return '三杯下肚，气氛回来了。江湖规矩。|Three cups down, warmth returns. The old rules.'; })]),
    ev('g95_seat_war', '五世同堂座次之争|Seating War', '🪑', [55, 115], 6, function () { return prestige() >= 55; },
      '家宴排座次，辈分婆媳妯娌全吵起来了。|Banquet seating: generations, in-laws, everyone argues.',
      [O('你来定座次，一碗水端平|You set the seats, fairly', function () { if (eq() >= 75) { G.addStat('fame', 5); G.addStat('eq', 2); return '座次定了，没人不服。家有一老，如有一宝。|Seats set, all accept. An elder at home is treasure.'; } G.addStat('stress', 6); return '怎么排都有人不满，饭吃得没滋味。|Every arrangement offends someone; dinner tastes flat.'; }),
       O('改自助餐，不排座|Switch to buffet, no seats', function () { G.addStat('happy', 6); return '自助餐一开，吵架的理由没了。聪明。|Buffet opens; the reason to fight vanishes. Clever.'; })]),
    ev('g95_name_abuse', '冒用前代名号|Borrowed Glory', '🎭', [45, 110], 7, function () { return prestige() >= 50; },
      '深代后代打着前代的名号在外招摇，被人告到你面前。|A deep descendant trades on the former you name; complaints reach you.',
      [O('清理门户|Clean house', function () { G.addStat('fame', 5); G.addStat('stress', 4); return '你公开切割，家族名声保住了。|You cut ties publicly; the name is saved.'; }),
       O('私下警告，给ta机会|Warn privately, one chance', function () { G.addStat('eq', 2); return 'ta跪下认错，发誓改过。你留了余地。|They kneel, swear to change. You leave room.'; })]),
    ev('g95_chronicle', '编年史被篡改|Chronicle Tampered', '📖', [45, 115], 8, function () { return N.all(function (n) { return n.formerPlayer92; }).length > 0; },
      '你发现家族编年史里，前代那段被人改得面目全非。|In the clan chronicle, the former-you chapter has been rewritten beyond recognition.',
      [O('恢复真相|Restore the truth', function () { G.addStat('karma', 5); G.addStat('fame', 4); return '你一字字改回来。历史不该任人打扮。|You restore it word by word. History is not a doll.'; }),
       O('另起一册，写你这一代|Start a new volume: your era', function () { G.addStat('happy', 5); return '旧账翻篇，新册从你写起。|Old pages turn; the new volume starts with you.'; })]),
    ev('g95_rich_watch', '树大招风|Tall Tree, Strong Wind', '🌳', [25, 95], 6, function () { var sp = N.partner(); return !!(sp && (sp.wealth || 0) > G.$(5e7)); },
      '你对象上了富豪榜前十，税务媒体全盯上来了。|Your partner hits the rich-list top ten; tax office and media circle.',
      [O('低调处理，合规纳税|Stay low, pay every tax', function () { G.addStat('eq', 3); G.addStat('fame', 2); return '账目干净，风波平息。低调是护身符。|Clean books, storm passes. Low profile is armour.'; }),
       O('高调慈善，扭转舆论|Big charity, turn opinion', function () { var m = G.$(G.ri(100, 500) * 10000); if (P().money >= m) G.addMoney(-m); G.addStat('fame', 6); G.addStat('karma', 4); return '捐款上了头条，舆论反转。|Donation headlines; opinion flips.'; })])
  ]);
})();
