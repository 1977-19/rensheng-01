/* want15: running a country — your record lifts or sinks it (strong / ordinary / weak) and brings new story events */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function leader(p) {
    if (!p) return false;
    try { if (p.flags && p.flags.monarch && !p.jail) return true; if (p.usurper) return true; if (G.gov && G.gov.isTop && p.gov && G.gov.isTop()) return true; } catch (e) { }
    return false;
  }
  G.isLeader = function () { return leader(P()); };
  function nat() { var p = P(); if (!p.nat) p.nat = { pow: 50, eco: 0, mil: 0, edu: 0, wel: 0, dip: 0 }; return p.nat; }
  function tier(v) { return v >= 78 ? ['超级强国|Superpower', 3] : v >= 58 ? ['强国|Strong nation', 2] : v >= 35 ? ['中等国家|Middling nation', 1] : ['弱国|Weak nation', 0]; }
  G.natTier = function () { return tier(nat().pow); };

  var PROJ = [
    ['eco', '发展经济|Grow the Economy', '📈', 'G', '你推出了一轮产业与贸易新政，工厂和港口都忙了起来。|You launched a new round of industry and trade policy; factories and ports are busy.'],
    ['mil', '整军经武|Strengthen the Military', '🛡️', 'M', '军队完成了换装与演训，边境上更有底气了。|The army re-equipped and drilled; the borders feel safer.'],
    ['edu', '兴办教育科技|Invest in Education & Science', '🎓', 'E', '新大学和研究所陆续开工，人才不再外流。|New universities and institutes opened; talent stopped leaving.'],
    ['wel', '改善民生|Improve Livelihoods', '🏘️', 'W', '医保与住房补贴发到了百姓手里，街头多了笑脸。|Health and housing aid reached households; there are more smiles in the streets.'],
    ['dip', '外交斡旋|Diplomacy', '🕊️', 'D', '你在几个大国之间走动，国家的话语权高了一截。|You worked the great powers; your country\'s voice carries further.']
  ];
  var cat = { id: 'nation', n: '治国理政|Running the Country', i: '🏛️', items: PROJ.map(function (x) {
    return { id: 'nat_' + x[0], n: x[1], i: x[2], e: 15, a: [25, 110], if: leader, run: function (a) {
      var q = nat(), p = P(), g = Math.round((100 - q.pow) * .08 + G.ri(1, 3) + p.st.smarts / 60);
      q[x[0]]++; q.pow = G.clamp(q.pow + g, 5, 98); G.addStat('fame', 2, true); G.addStat('karma', x[0] === 'wel' ? 2 : 0);
      var t = tier(q.pow);
      return G.result(a.n, G.join([x[4], G.L('国力：{v}（{t}）。|National strength: {v} ({t}).', { v: Math.round(q.pow), t: t[0] })], ' ', ' '), null, [], x[2]);
    } };
  }) };
  G.ACT_CATS.push(cat);

  var ev = [
    { id: 'nat_summit', t: '你的国家被推选为世界峰会的东道主，各国元首都要来。|Your country is chosen to host a world summit; every head of state is coming.', icon: '🌐', o: [
      { t: '办得盛大辉煌（花一大笔钱）|Spare no expense', run: function (c) { G.addMoney(-G.$(2e6)); nat().pow = G.clamp(nat().pow + 4, 5, 98); c.add('fame', 10); return '峰会圆满落幕，国家的形象大涨。|The summit was a triumph; the national image soared.'; } },
      { t: '简朴务实|Keep it modest', run: function (c) { nat().pow = G.clamp(nat().pow + 1, 5, 98); c.add('karma', 3); return '节俭办会，百姓称赞。|The frugal summit won public praise.'; } }] },
    { id: 'nat_aid', t: '邻国遭遇大地震，向你的国家求援。|A neighbour is hit by a huge earthquake and asks for help.', icon: '🆘', o: [
      { t: '全力救援|Send full aid', run: function (c) { G.addMoney(-G.$(8e5)); nat().pow = G.clamp(nat().pow + 3, 5, 98); c.add('karma', 8); c.add('fame', 6); return '救援队冲在最前面，两国从此亲如兄弟。|Your rescuers led the way; the two nations became close.'; } },
      { t: '趁机提条件|Name your price', run: function (c) { G.addMoney(G.$(1.5e6)); c.add('karma', -8); nat().pow = G.clamp(nat().pow - 1, 5, 98); return '你拿到了好处，国际舆论却一片批评。|You got concessions, and the world criticised you.'; } }] },
    { id: 'nat_olympic', t: '国家有机会申办奥运会。|Your country can bid for the Olympic Games.', icon: '🏟️', o: [
      { t: '申办！|Bid!', run: function (c) { if (G.ch(.55)) { G.addMoney(-G.$(1.2e6)); nat().pow = G.clamp(nat().pow + 5, 5, 98); c.add('fame', 12); return '申办成功，全国沸腾。|The bid won; the whole nation erupted.'; } c.add('happy', -4); return '申办失败，但国际形象没有受损。|The bid failed, but your image was unharmed.'; } },
      { t: '不申办|Skip it', run: function () { return '你把钱留给了民生。|You kept the money for public needs.'; } }] },
    { id: 'nat_tech', t: '国内实验室取得重大科技突破。|A domestic lab makes a major technological breakthrough.', icon: '🔬', o: [
      { t: '全力扶持产业化|Back it fully', run: function (c) { G.addMoney(-G.$(1e6)); nat().pow = G.clamp(nat().pow + 4, 5, 98); nat().edu++; return '新产业拔地而起，国家走在了世界前面。|A new industry took off; the country pulled ahead.'; } },
      { t: '放手交给市场|Leave it to the market', run: function () { nat().pow = G.clamp(nat().pow + 1, 5, 98); return '市场自己长出了几家明星企业。|The market grew a few star companies.'; } }] },
    { id: 'nat_reform', t: '国会/内阁争论一项重大改革。|A major reform splits parliament and cabinet.', icon: '📜', o: [
      { t: '强力推进|Push it through', run: function (c) { if (G.ch(.6)) { nat().pow = G.clamp(nat().pow + 4, 5, 98); return '改革落地，效果在几年后显现。|The reform passed and paid off in a few years.'; } nat().pow = G.clamp(nat().pow - 3, 5, 98); c.add('happy', -6); return '改革引发了强烈反弹。|The reform triggered a fierce backlash.'; } },
      { t: '搁置|Shelve it', run: function () { return '风波平息了，问题还在。|The storm passed; the problem remains.'; } }] },
    { id: 'nat_border', t: '边境发生摩擦，邻国陈兵边境。|Border incident: a neighbour masses troops.', icon: '⚔️', o: [
      { t: '强硬回应|Respond firmly', run: function (c) { var m = nat().mil; if (G.ch(.4 + Math.min(m, 6) * .08 + nat().pow / 300)) { nat().pow = G.clamp(nat().pow + 3, 5, 98); c.add('fame', 6); return '对方退了。你赢得了国内的喝彩。|They backed down; you won applause at home.'; } nat().pow = G.clamp(nat().pow - 4, 5, 98); c.add('stress', 10); return '局势升级，国家付出了代价。|Tension escalated and the country paid for it.'; } },
      { t: '谈判降温|Negotiate', run: function (c) { nat().pow = G.clamp(nat().pow + 1, 5, 98); nat().dip++; return '谈判桌上化解了危机。|The crisis was settled at the table.'; } }] },
    { id: 'nat_famine', t: '连年灾荒，粮价飞涨，城里出现了抢粮风潮。|Years of bad harvest send grain prices soaring; there is looting.', icon: '🌾', o: [
      { t: '开仓放粮、紧急进口|Open the granaries and import', run: function (c) { G.addMoney(-G.$(1.5e6)); nat().pow = G.clamp(nat().pow + 2, 5, 98); c.add('karma', 6); return '粮价稳住了，民心也稳住了。|Prices and morale held.'; } },
      { t: '镇压|Crack down', run: function (c) { nat().pow = G.clamp(nat().pow - 5, 5, 98); c.add('karma', -12); c.add('happy', -6); return '街头安静了，但仇恨埋下了。|The streets fell quiet, but the hatred was planted.'; } }] },
    { id: 'nat_debt', t: '国家债务到期，国际债主上门催收。|The national debt is due and the creditors are at the door.', icon: '💸', o: [
      { t: '向大国借款，让出一些权益|Borrow from a great power', run: function (c) { nat().pow = G.clamp(nat().pow - 2, 5, 98); c.add('fame', -3); return '危机度过，但你欠下了人情。|The crisis passed, but you now owe a favour.'; } },
      { t: '紧缩开支，自己扛|Tighten the belt', run: function (c) { nat().pow = G.clamp(nat().pow + 2, 5, 98); c.add('happy', -5); return '勒紧裤腰带几年，财政终于缓过来。|A few lean years and the books recovered.'; } }] },
    { id: 'nat_riot', t: '首都爆发大规模游行，要求改善生活。|Mass marches in the capital demand better lives.', icon: '📢', o: [
      { t: '出来对话，答应改善|Meet them and promise change', run: function (c) { nat().pow = G.clamp(nat().pow + 3, 5, 98); nat().wel++; c.add('fame', 4); return '你亲自走到人群里，风潮平息。|You walked into the crowd in person and the unrest eased.'; } },
      { t: '置之不理|Ignore it', run: function (c) { nat().pow = G.clamp(nat().pow - 6, 5, 98); c.add('stress', 12); return '风潮越闹越大，国家元气大伤。|The unrest grew and sapped the country.'; } }] }
  ];
  ev.forEach(function (e) { e.sys = 1; e.title = e.title || ({ nat_summit: '世界峰会', nat_aid: '邻国求援', nat_olympic: '申办奥运', nat_tech: '科技突破', nat_reform: '改革之争', nat_border: '边境危机', nat_famine: '灾荒', nat_debt: '债务危机', nat_riot: '街头游行' }[e.id]) + '|' + ({ nat_summit: 'World Summit', nat_aid: 'A Neighbour Calls', nat_olympic: 'Olympic Bid', nat_tech: 'Breakthrough', nat_reform: 'Reform Fight', nat_border: 'Border Crisis', nat_famine: 'Famine', nat_debt: 'Debt Crisis', nat_riot: 'Marches' }[e.id]); });
  G.evs(ev);
  var GOOD = ['nat_summit', 'nat_aid', 'nat_olympic', 'nat_tech'], MID = ['nat_reform', 'nat_border', 'nat_olympic', 'nat_tech', 'nat_aid'], BAD = ['nat_famine', 'nat_debt', 'nat_riot', 'nat_border', 'nat_reform'];

  var mt = G.money.tick;
  G.money.tick = function (Q) {
    var r = mt.apply(this, arguments), p = P(); if (!p || !leader(p) || S().dead) return r;
    var q = nat(), before = tier(q.pow)[1];
    q.pow = G.clamp(q.pow + G.rf(-3.5, 2.2) - (q.pow > 80 ? 1.5 : 0) + p.st.smarts / 90 + (p.flags.monarch && q.pow < 40 ? 0 : 0), 5, 98);
    var t = tier(q.pow);
    if (t[1] !== before) G.log('国家整体国力变化：现在是{t}。|Your country is now a {t}.', { t: t[0] });
    if (t[1] >= 2) { G.addStat('fame', 1, true); G.addStat('happy', 1, true); } else if (t[1] === 0) { G.addStat('happy', -2, true); G.addStat('stress', 3, true); }
    if (Q && G.ch(.28)) { var pool = t[1] >= 2 ? GOOD : t[1] === 1 ? MID : BAD; Q.push({ id: G.pick(pool) }); }
    return r;
  };
  var info = G.npcInfo; void info;
})();
