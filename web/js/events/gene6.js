/* gene6 (v3.0.93): house-money root fix upkeep, family prestige, household
   politics, former-player memory, EQ trials, deep-family drama. */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function eq() { var p = P(); return p && p.st ? (p.st.eq || 0) : 0; }
  function eqTier() { var e = eq(); return e >= 95 ? '人情世故宗师|EQ Grandmaster' : e >= 85 ? '社交大师|Social Master' : e >= 75 ? '高情商|High EQ' : e >= 60 ? '八面玲珑|Smooth Operator' : e >= 40 ? '善于沟通|Good Communicator' : '不懂人情世故|Blunt'; }
  function prestige() {
    var s = S(), p = P(); if (!s || !p) return 0;
    var v = 0;
    if (p.mil && p.mil.off) v += (p.mil.rank || 0) * 4;
    if (p.pol) v += (p.pol.rank || 0) * 4;
    if (p.gov) v += (p.gov.rank || 0) * 5;
    v += Math.min(30, (p.st.fame || 0) / 3);
    var nw = 0; try { nw = G.netWorth(); } catch (e) { }
    if (nw > G.$(1e8)) v += 25; else if (nw > G.$(1e7)) v += 15; else if (nw > G.$(1e6)) v += 8;
    var deep = N.all(function (n) { return n.alive && n.gen92 >= 3; }).length;
    v += Math.min(20, deep * 2);
    if (N.all(function (n) { return n.formerPlayer92; }).length) v += 10;
    return Math.round(clamp(v, 0, 100));
  }
  G.familyPrestige93 = prestige;

  /* family prestige + EQ tier on own profile rows if npcInfo-like hook exists */
  if (G.ACT_CATS) {
    var cat = G.ACT_CATS.filter(function (c) { return c.id === 'life' || c.id === 'self'; })[0] || G.ACT_CATS[0];
    if (cat && !cat.items.some(function (x) { return x.id === 'clan93'; })) {
      cat.items.push({ id: 'clan93', n: '修族谱·看家族声望|Clan Book · Family Prestige', i: '📜', e: 8, a: [18, 110], run: async function (a) {
        var p = P(), pr = prestige();
        var deep = N.all(function (n) { return n.gen92 >= 3; });
        var former = N.all(function (n) { return n.formerPlayer92; });
        G.dStart(); G.addStat('happy', 4); if (pr >= 60) G.addStat('fame', 2); var dl = G.dEnd();
        return G.result(a.n, '家族声望 {v}/100。深代后代 {d} 人，前代的你 {f} 位，你的情商是「{t}」（{e}）。声望越高，豪门越主动，宴会请帖越多。|Family prestige {v}/100. Deep descendants: {d}. Former yous: {f}. Your EQ tier: {t} ({e}). Higher prestige brings richer suitors and more invitations.',
          { v: pr, d: deep.length, f: former.length, t: G.L(eqTier()), e: Math.round(eq()) }, dl, a.i);
      } });
    }
  }

  G.evs([
    { id: 'g93_banquet', sys: 1, title: '豪门宴会请帖|Invitation to a Grand Banquet', icon: '🥂', a: [22, 80], cd: 3,
      prep: function () { return prestige() >= 45; },
      t: '一张烫金请帖送到你手上。宴会上，几家豪门的长辈轮流来敬酒，话里话外都在打听你有没有对象。|A gilt invitation arrives. At the banquet, elders from several rich families toast you in turn, all asking whether you are taken.',
      o: [
        { t: '谈笑风生，谁都不得罪|Charm everyone, offend no one', run: function () { var ok = eq() >= 60 || G.ch(.6); G.addStat('eq', ok ? 3 : 1); G.addStat('fame', ok ? 4 : 1); if (!ok) G.addStat('stress', 4); return ok ? '你一圈酒敬下来，人人觉得你懂事。散场时三家都留了联系方式。|One round of toasts and everyone calls you sensible. Three families leave their numbers.' : '你说错了一句话，桌上静了两秒。好在有人打圆场。|You say the wrong thing; the table goes quiet for two seconds before someone smooths it over.'; } },
        { t: '只跟最有钱的那家聊|Talk only to the richest family', run: function () { G.addStat('fame', 2); G.addStat('stress', 3); return '那家很受用，其他几家脸色就不太好看了。|That family is flattered; the others are not.'; } },
        { t: '推掉，在家清净|Decline and stay home', run: function () { G.addStat('happy', 4); return '你把请帖压在书底下，睡了个好觉。|You tuck the invitation under a book and sleep well.'; } }
      ] },
    { id: 'g93_shura', sys: 1, title: '追求者修罗场|Suitors Collide', icon: '💎', a: [20, 70], cd: 4,
      prep: function () { return N.all(function (n) { return n.alive && n.rel === 'lover' || (n.alive && n.chase92); }).length >= 2 || prestige() >= 70; },
      t: '两个追求者在同一家餐厅撞上了，都说是来陪你吃饭的。服务员站在中间，不敢说话。|Two suitors collide in the same restaurant, both claiming dinner with you. The waiter stands between them, silent.',
      o: [
        { t: '情商拉满，两边都安抚|Soothe both sides', run: function () { if (eq() >= 75) { G.addStat('eq', 2); G.addStat('happy', 6); return '你三句话把火灭了，还让两人互相敬了杯酒。|Three sentences and the fire is out; they even toast each other.'; } G.addStat('stress', 8); return '你越解释越乱，最后三个人都没吃好。|The more you explain, the worse it gets. Nobody enjoys dinner.'; } },
        { t: '当场选一个|Choose one on the spot', run: function () { G.addStat('fame', 3); G.addStat('stress', 4); return '你牵起一个人的手，另一个人笑着说祝福，转身时眼睛红了。|You take one hand; the other smiles, blesses you, and turns away red-eyed.'; } },
        { t: '谁都不选，结账走人|Choose neither and leave', run: function () { G.addStat('happy', 3); return '你把账结了，留他们两个大眼瞪小眼。|You pay the bill and leave them staring at each other.'; } }
      ] },
    { id: 'g93_wives_alliance', sys: 1, title: '太太联盟|The Wives Alliance', icon: '🍵', a: [25, 90], cd: 4,
      prep: function () { var sp = N.partner(); return !!(sp && sp.wives92 && sp.wives92.length); },
      t: '几房太太私下约你，话说得很直：家里不能再乱下去了，要立规矩，你站哪边？|The wives meet you privately and speak plainly: the household needs rules. Whose side are you on?',
      o: [
        { t: '立规矩，按顺序来|Set fair rules for everyone', run: function () { if (eq() >= 70) { G.addStat('eq', 3); G.addStat('happy', 6); return '规矩立住了，几位太太反而都服你。|The rules hold, and every wife respects you for it.'; } G.addStat('stress', 6); return '规矩没立住，还把人都得罪了。|The rules collapse and everyone is offended.'; } },
        { t: '只护正房|Protect only the legal wife', run: function () { G.addStat('stress', 5); return '正房记你的好，其他几房记你的仇。|The legal wife remembers the kindness; the others remember the slight.'; } },
        { t: '装糊涂，和稀泥|Play dumb and muddle through', run: function () { G.addStat('eq', 1); G.addStat('stress', 2); return '你笑着把话题岔开，暂时没人翻脸。|You laugh the topic away; nobody flips the table, for now.'; } }
      ] },
    { id: 'g93_rich_fall', sys: 1, title: '富豪破产了|The Rich Partner Falls', icon: '📉', a: [25, 90], cd: 8,
      prep: function () { var sp = N.partner(); return !!(sp && ((sp.wealth || 0) > G.$(1e7) || sp.rank === 'rich')); },
      t: '你对象家的公司爆雷了。昨天还排队送礼的人，今天全不见了。ta看着你，等你一句话。|Your partner family company implodes. Yesterday gift-bearers queued; today they are gone. Your partner waits for your word.',
      o: [
        { t: '留下，一起扛|Stay and weather it together', run: function () { var sp = N.partner(); if (sp) { sp.wealth = Math.round((sp.wealth || 0) * .15); N.addLove(sp, 18); } G.addStat('karma', 6); G.addStat('happy', 4); return '你没走。ta哭了很久，说这辈子就认你了。|You stay. They cry for a long time and say you are the one, for life.'; } },
        { t: '拿一笔钱，体面分开|Take a settlement and part well', run: function () { var m = G.$(G.ri(50, 300) * 10000); G.addMoney(m); var sp = N.partner(); if (sp) { sp.rel = 'ex'; P().partner = null; } return G.L('你拿了{m}，体面地分开了。|You take {m} and part on decent terms.', { m: G.M(m) }); } },
        { t: '帮ta东山再起|Help them rebuild', run: function () { var sp = N.partner(); var cost = Math.min(Math.max(0, P().money) * .1, G.$(5000000)); G.addMoney(-Math.round(cost)); if (sp && G.ch(.6)) { sp.wealth = Math.round((sp.wealth || 0) * 1.8 + cost * 3); N.addLove(sp, 12); return '你押对了。三年后ta重新站起来，第一件事是把钱双倍还你。|You bet right. Three years later they are back, and repay you double first.'; } if (sp) N.addLove(sp, 8); return '钱没回来，但ta记你一辈子。|The money never returns, but they remember you for life.'; } }
      ] },
    { id: 'g93_former', sys: 1, title: '前代的遗物|Relics of the Former You', icon: '🕯️', a: [18, 100], cd: 6,
      prep: function () { return N.all(function (n) { return n.formerPlayer92; }).length > 0; },
      t: '你翻到前代留下的箱子：照片、日记、勋章，还有一封没寄出的信。字迹你越看越眼熟。|You find a box left by the former you: photos, a diary, medals, and an unsent letter. The handwriting looks strangely familiar.',
      o: [
        { t: '把信读完|Read the letter to the end', run: function () { G.addStat('eq', 3); G.addStat('happy', 6); G.addStat('fame', 2); return '信里写的是没说出口的遗憾。你替前代把这口气顺了。|The letter holds an unspoken regret. You lay it to rest for them.'; } },
        { t: '把勋章供进祠堂|Enshrine the medals', run: function () { G.addStat('fame', 4); G.addStat('happy', 4); return '族里人来看了，都说这一支没断。|The clan comes to see; this branch, they say, never broke.'; } },
        { t: '箱子原样放回去|Put the box back untouched', run: function () { G.addStat('stress', 2); return '你关上箱子，心里沉甸甸的。|You close the box, heavy-hearted.'; } }
      ] },
    { id: 'g93_deep_claim', sys: 1, title: '深代认祖归宗|A Descendant Returns', icon: '🌳', a: [50, 110], cd: 6,
      prep: function () { return N.all(function (n) { return n.alive && n.gen92 >= 3; }).length >= 2; },
      t: '一个深代后代带着族谱找上门，说要认祖归宗，还带了自己闯出的名头。家里人都在等你点头。|A deep descendant arrives with the clan book, asking to be recognised, bringing a name they made themselves. Everyone waits for your nod.',
      o: [
        { t: '开祠堂，认下|Open the hall and recognise them', run: function () { G.addStat('happy', 8); G.addStat('fame', 3); return '名字写进族谱那天，满院子人。|The day the name enters the clan book, the courtyard is full.'; } },
        { t: '先考考ta的本事|Test them first', run: function () { G.addStat('eq', 2); return 'ta答得不卑不亢，你越看越喜欢。|They answer with quiet pride; you like them more by the minute.'; } },
        { t: '给笔钱，不入谱|Give money, no entry in the book', run: function () { var m = Math.min(Math.max(0, P().money) * .02, G.$(200000)); G.addMoney(-Math.round(m)); G.addStat('karma', -3); return 'ta拿了钱，鞠了一躬，走了。背影很直。|They take the money, bow, and leave, back straight.'; } }
      ] },
    { id: 'g93_eq_trial', sys: 1, title: '一句话定乾坤|One Sentence Decides It', icon: '💬', a: [20, 85], cd: 3,
      t: '两家人因为遗产吵到要动手，所有人都看你。你只有一句话的机会。|Two families are about to fight over an inheritance. Everyone looks at you. You get one sentence.',
      o: [
        { t: '先讲情，再讲理|Heart first, then reason', run: function () { if (eq() >= 80) { G.addStat('eq', 2); G.addStat('fame', 5); G.addStat('happy', 6); return '你一句话，两边都哭了，架没打起来，遗产也分清了。|One sentence, both sides in tears, no fight, inheritance settled.'; } if (eq() >= 55) { G.addStat('eq', 2); return '话说得还行，架劝住了，账还得慢慢算。|Decent words; the fight stops, the accounting continues.'; } G.addStat('eq', -1); G.addStat('stress', 6); return '你一开口，两边一起冲你来了。|You open your mouth and both sides turn on you.'; } },
        { t: '直接报个数，谁都不偏|Name a number, favour no one', run: function () { G.addStat('stress', 3); return '数报出来了，服不服气另说，至少没动手。|The number is named; whether they accept it is another matter, but nobody swings.'; } },
        { t: '转身走，不掺和|Walk away', run: function () { G.addStat('karma', -2); return '身后吵成一团，你走得飞快。|Behind you, chaos. You walk fast.'; } }
      ] },
    { id: 'g93_century', sys: 1, title: '百年家族|Century Clan', icon: '🏯', a: [70, 115], cd: 10,
      prep: function () { return prestige() >= 60 && N.all(function (n) { return n.alive && n.gen92 >= 3; }).length >= 3; },
      t: '族谱已经写到深代了。本地报纸来采访，问你这一支是怎么延续下来的。|The clan book now reaches deep generations. A local paper asks how this branch endured.',
      o: [
        { t: '接受采访，讲家族故事|Give the interview', run: function () { G.addStat('fame', 8); G.addStat('happy', 8); return '报道出来那天，深代的孩子们把报纸裱了起来。|When the story runs, the deep descendants frame the newspaper.'; } },
        { t: '低调，关门过日子|Stay low-key', run: function () { G.addStat('happy', 6); G.addStat('eq', 2); return '你婉拒了。日子照常，院子里照样热闹。|You decline politely. Life goes on, the courtyard stays lively.'; } }
      ] }
  ]);

  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), s = S(), p = P(), Q = a[0];
    try {
      if (!s || s.dead || !p || !Q) return r;
      if (G.fixMoney) G.fixMoney();
      p.money = Number(p.money) || 0;
      if (p.st.eq != null) p.st.eq = clamp(p.st.eq, 0, 100);
      var ids = ['g93_banquet', 'g93_shura', 'g93_wives_alliance', 'g93_rich_fall', 'g93_former', 'g93_deep_claim', 'g93_eq_trial', 'g93_century'];
      var pick = ids[Math.floor(Math.random() * ids.length)];
      if (G.ch(.35) && !Q.some(function (q) { return q.id === pick; })) Q.push({ id: pick });
    } catch (e) { }
    return r;
  });
})();
