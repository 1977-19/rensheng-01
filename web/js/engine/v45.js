/* v3.0.77 大改版：人生挑战 / 轮回点与天赋继承 / 图鉴 / 因果链 / 多维结局评级
   设计原则：全部挂在 G.v45 与 G.meta.v45 上，旧存档靠 migrate 补默认值，不动原有字段语义。 */
(function () {
  'use strict';
  var V = G.v45 = {};

  /* ---------- meta（跨局） ---------- */
  V.meta = function () {
    G.meta = G.meta || { ach: {}, lives: [], stats: {} };
    var m = G.meta.v45 = G.meta.v45 || {};
    m.karma = m.karma || 0;                 // 轮回点
    m.inherit = m.inherit || null;          // 下一世继承的天赋 id
    m.boosts = m.boosts || [];              // 已购买、待下一世生效的加成
    m.nextChal = m.nextChal || null;        // 下一世要挑战的 id
    m.chal = m.chal || {};                  // id -> {done:次数, best:最佳进度%, at}
    m.dex = m.dex || { titles: {}, talents: {}, origins: {}, grades: {} };
    m.ends = m.ends || [];                  // 已结算的人生 key，防结局重复记账
    return m;
  };

  /* ---------- 挑战定义 ---------- */
  function nwUsd() { return G.netWorth() / Math.max(1e-9, G.$(1)); }
  function hapAvg() { var c = G.S.cnt; return c.hapN ? c.hapSum / c.hapN : G.S.p.st.happy; }
  function kids() { return G.N.all(function (n) { return n.rel === 'child'; }).length; }
  V.CHALLENGES = [
    { id: 'rags', i: '🏔️', n: '白手起家|Rags to Riches', d: '净资产达到100万美元等值|Reach $1M net worth (equivalent)', reward: 40,
      prog: function () { return [Math.max(0, Math.log10(Math.max(1, nwUsd()))), 6]; } },
    { id: 'century', i: '💯', n: '百岁人生|Century Life', d: '活到100岁|Live to 100', reward: 40,
      prog: function () { return [G.S.p.age, 100]; } },
    { id: 'happyplain', i: '🌻', n: '平凡但幸福|Ordinary but Happy', d: '60岁时一生平均快乐≥70|Average happiness ≥70 by age 60', reward: 30,
      prog: function () { return [G.S.p.age >= 60 ? hapAvg() : Math.min(hapAvg(), 69), 70]; } },
    { id: 'ironrice', i: '🍚', n: '铁饭碗之路|The Iron Rice Bowl', d: '考上公务员并晋升到第4级|Join the civil service and reach rank 4', reward: 35,
      prog: function () { var p = G.S.p; return [p.gov ? p.gov.rank + 1 : (G.S.cnt.gov ? 1 : 0), 5]; } },
    { id: 'scholar', i: '🎓', n: '学术人生|A Scholar\'s Life', d: '拿到博士学位并成为副教授以上|Earn a PhD and become an associate professor or above', reward: 35,
      prog: function () { var p = G.S.p; return [(p.edu.deg >= 6 ? 1 : 0) + (p.job && p.job.id === 'prof' && p.job.rank >= 1 ? 1 : 0), 2]; } },
    { id: 'globe', i: '🌍', n: '环游世界|Around the World', d: '累计旅行15次|Travel 15 times', reward: 30,
      prog: function () { return [G.S.cnt.travel || 0, 15]; } },
    { id: 'bigfam', i: '👨‍👩‍👧‍👦', n: '儿孙满堂|Full House', d: '拥有4个孩子和2个孙辈|Have 4 children and 2 grandchildren', reward: 30,
      prog: function () { return [Math.min(kids(), 4) + Math.min(G.S.cnt.grandkids || 0, 2), 6]; } },
    { id: 'clean', i: '🪷', n: '一生清廉|A Clean Life', d: '60岁时品德≥60且无犯罪记录|Karma ≥60 and no criminal record at 60', reward: 35,
      prog: function () { var p = G.S.p; return [p.age >= 60 && !p.crime.rec ? Math.max(0, p.h.karma) : Math.min(Math.max(0, p.h.karma), 59), 60]; } },
    { id: 'comeback', i: '🔥', n: '绝地翻盘|The Comeback', d: '净资产跌破0之后，再赚到50万美元等值|Go below zero, then climb back to $500K', reward: 45,
      prog: function () { return [G.S.flags.wasBroke ? Math.max(0, Math.log10(Math.max(1, nwUsd()))) : 0, Math.log10(5e5)]; } },
    { id: 'star', i: '🌟', n: '万众瞩目|In the Spotlight', d: '名气达到90|Reach 90 fame', reward: 35,
      prog: function () { return [G.S.p.st.fame, 90]; } },
    { id: 'dynasty', i: '🌳', n: '家族传承|The Dynasty', d: '把人生传承到第3代|Pass the life down to generation 3', reward: 40,
      prog: function () { return [G.S.gen || 1, 3]; } },
    { id: 'healthy80', i: '🏃', n: '老当益壮|Strong at Eighty', d: '80岁时健康≥60|Health ≥60 at age 80', reward: 30,
      prog: function () { var p = G.S.p; return [p.age >= 80 ? p.st.health : Math.min(p.st.health, 59), 60]; } }
  ];
  V.CHAL = {}; V.CHALLENGES.forEach(function (c) { V.CHAL[c.id] = c; });
  V.chalPct = function (id) {
    var c = V.CHAL[id]; if (!c || !G.S) return 0;
    try { var pr = c.prog(); return G.clamp(pr[1] ? pr[0] / pr[1] * 100 : 0, 0, 100); } catch (e) { return 0; }
  };
  V.chalDone = function (id) { return V.chalPct(id) >= 100; };

  /* 每年检查挑战进度（挂在 ach.check 上，ageUp 与结局都会调用） */
  V.tick = function () {
    var S = G.S; if (!S || !S.p) return;
    var id = S.chal; if (!id || S.chalDone) return;
    if (id === 'comeback' && G.netWorth() < 0) S.flags.wasBroke = 1;
    var pct = Math.round(V.chalPct(id)), m = V.meta();
    var rec = m.chal[id] = m.chal[id] || { done: 0, best: 0 };
    if (pct > rec.best) { rec.best = pct; G.saveMeta(); }
    if (pct >= 100) {
      S.chalDone = 1; rec.done++; rec.at = Date.now();
      m.karma += V.CHAL[id].reward;
      G.major('完成挑战「{n}」|Completed the challenge "{n}"', { n: V.CHAL[id].n });
      G.log('🎯 挑战完成：{n}！获得{k}轮回点。|🎯 Challenge complete: {n}! +{k} rebirth points.', { n: V.CHAL[id].n, k: V.CHAL[id].reward });
      if (G.UI && G.UI.toast) G.UI.toast(G.L('🎯 挑战完成：{n}（+{k}轮回点）|🎯 Challenge complete: {n} (+{k} rebirth points)', { n: V.CHAL[id].n, k: V.CHAL[id].reward }));
      G.saveMeta();
    }
  };

  /* ---------- 轮回商店 ---------- */
  V.BOOSTS = [
    { id: 'cash', i: '💵', n: '启动资金包|Seed Money', d: '下一世出生时获得2万美元等值存款|Start the next life with $20K (equivalent)', cost: 30 },
    { id: 'stats', i: '✨', n: '天赋异禀包|Gifted Child', d: '下一世全属性+4|All stats +4 next life', cost: 40 },
    { id: 'health', i: '🍀', n: '平安健康包|Safe & Sound', d: '下一世健康+10、快乐+5|Health +10, happiness +5 next life', cost: 25 },
    { id: 'luck', i: '🧧', n: '好运连连包|Lucky Streak', d: '下一世幸运+15，好事更容易发生|Luck +15 next life; good things happen more often', cost: 60 }
  ];
  V.BOOST = {}; V.BOOSTS.forEach(function (b) { V.BOOST[b.id] = b; });
  V.buyBoost = function (id) {
    var m = V.meta(), b = V.BOOST[id];
    if (!b || m.karma < b.cost) return false;
    m.karma -= b.cost; m.boosts.push(id); G.saveMeta(); return true;
  };
  V.GRADE_KARMA = { D: 5, C: 10, B: 20, A: 35, S: 60 };

  /* ---------- 因果链 ---------- */
  V.plant = function (id, delayYears, prm) {
    var S = G.S; if (!S) return;
    S.causeQ = S.causeQ || [];
    S.causeQ.push({ id: id, at: S.p.age + Math.max(1, delayYears || 5), prm: prm || {} });
  };
  V.runDueCauses = async function () {
    var S = G.S; if (!S || S.dead || !S.causeQ || !S.causeQ.length) return;
    var due = S.causeQ.filter(function (q) { return q.at <= S.p.age; });
    if (!due.length) return;
    S.causeQ = S.causeQ.filter(function (q) { return q.at > S.p.age; });
    for (var i = 0; i < due.length; i++) {
      if (S.dead) break;
      if (G.EV[due[i].id]) await G.runEvent(due[i].id, due[i].prm);
    }
    if (S.dead && !S.ending) await G.ending.run();
  };

  /* ---------- 多维评级 / 人生标题 / 稀有度 ---------- */
  V.dims = function (d) {
    var S = G.S, p = S.p, c = S.cnt;
    var friends = G.N.all(function (n) { return n.alive && n.rel === 'friend' && n.aff > 40; }).length;
    var fam = Math.min(100, kids() * 15 + (c.grandkids || 0) * 8 + (G.N.spouse() ? 25 : 0) + Math.min(friends, 10) * 3);
    var nw = nwUsd();
    return [
      { k: '财富|Wealth', v: Math.round(G.clamp(nw <= 0 ? 2 : (Math.log10(Math.max(1, nw)) - 3) / 6 * 100, 0, 100)) },
      { k: '名声|Fame', v: Math.round(G.clamp(p.st.fame, 0, 100)) },
      { k: '幸福|Happiness', v: Math.round(G.clamp(hapAvg(), 0, 100)) },
      { k: '家庭|Family', v: Math.round(fam) },
      { k: '长寿|Longevity', v: Math.round(G.clamp(p.age + p.st.health * .2, 0, 100)) },
      { k: '传奇度|Legend', v: Math.round(G.clamp(d.score / 2.6, 0, 100)) }
    ];
  };
  V.rarity = function (score) {
    if (score >= 240) return '👑 传说人生 · 前1%|👑 Legendary life · top 1%';
    if (score >= 185) return '💎 史诗人生 · 前5%|💎 Epic life · top 5%';
    if (score >= 130) return '🔮 稀有人生 · 前20%|🔮 Rare life · top 20%';
    if (score >= 80) return '🌿 充实人生|🌿 A full life';
    return '🕯️ 平凡人生|🕯️ An ordinary life';
  };
  V.lifeTitle = function (d) {
    var p = G.S.p, org = p.origin;
    var pre = { rural: '大山里走出的|From the mountains, ', leftbehind: '留守童年走出的|From a left-behind childhood, ', orphan: '福利院长大的|Raised in an orphanage, ',
      worker: '工人家庭的|From a worker family, ', farmer: '田埂上长大的|Raised by the fields, ', merchant: '商人世家的|From a merchant house, ',
      tycoon: '豪门出身的|Born to wealth, ', richest: '首富之家的|Born to the richest family, ', royal: '王宫里长大的|Raised in a palace, ',
      red: '大院里长大的|Raised inside the compound, ', scholar: '书香门第的|From a scholarly home, ', immigrant: '异乡漂泊的|A stranger in a strange land, ',
      debt: '背着债长大的|Raised under debt, ', celebrity: '星二代|A celebrity\'s child, ' }[org] || '小镇走出的|From a small town, ';
    var core = { leader: '一国之主|a head of state', rich: '亿万富翁|a tycoon', boss: '地下教父|a godfather', general: '将军|a general',
      cop: '警界传奇|a police legend', star: '一代巨星|a superstar', founder: '商业帝国缔造者|an empire builder',
      scholar: '学术泰斗|a great scholar', family: '儿孙满堂的家长|the heart of a big family', happy: '平凡而幸福的人|an ordinary, happy soul',
      old: '百岁人瑞|a centenarian', saint: '大善人|a kind soul', hero: '平民英雄|an everyday hero', champ: '冠军|a champion',
      traveler: '行万里路的人|a world traveler', free: '自由自在的人|a free spirit', hard: '咬牙坚持的人|one who never gave up',
      young: '英年早逝的人|one gone too soon', plain: '普通人|an ordinary person' }[d.titleKey] || '普通人|an ordinary person';
    var suf = hapAvg() >= 70 ? '（幸福版）| (the happy cut)' : hapAvg() < 40 ? '（意难平版）| (the bittersweet cut)' : '';
    var pz = pre.split('|'), cz = core.split('|'), sz = suf.split('|');
    return pz[0] + cz[0] + (sz[0] || '') + '|' + pz[1] + cz[1] + (sz[1] || '');
  };

  /* ---------- 挂钩：创建 / 逐年 / 成就检查 / 结局 ---------- */
  var create0 = G.life.create;
  G.life.create = function (o) {
    var S = create0.apply(this, arguments), p = S.p, m = V.meta();
    S.causeQ = []; S.chal = null; S.chalDone = 0; S.flags.wage45 = 1;
    // 挑战
    if (m.nextChal && V.CHAL[m.nextChal]) {
      S.chal = m.nextChal; m.nextChal = null;
      G.log('🎯 本世挑战：{n}——{d}|🎯 This life\'s challenge: {n} — {d}', { n: V.CHAL[S.chal].n, d: V.CHAL[S.chal].d });
      G.major('接下挑战「{n}」|Took on the challenge "{n}"', { n: V.CHAL[S.chal].n });
    }
    // 天赋继承（前世选定的天赋成为本世第4个天赋）
    if (m.inherit && G.TALENT[m.inherit] && p.talents.indexOf(m.inherit) < 0 && !G.talentClash(p.talents, m.inherit)) {
      p.talents.push(m.inherit);
      var st = G.TALENT[m.inherit].st || {};
      for (var k in st) if (p.st[k] != null) p.st[k] = G.clamp(p.st[k] + st[k], 1, 100);
      if (m.inherit === 'lucky') p.h.luck = Math.max(p.h.luck, 20);
      if (m.inherit === 'unlucky') p.h.luck = Math.min(p.h.luck, -20);
      G.log('🔮 前世的馈赠：你继承了天赋「{n}」。|🔮 A gift from your past life: you inherit the talent "{n}".', { n: G.TALENT[m.inherit].n });
      m.inherit = null;
    }
    // 轮回加成
    (m.boosts || []).forEach(function (id) {
      if (id === 'cash') { p.money += G.$(20000); G.log('🧧 轮回加成：出生时家里多了一笔存款。|🧧 Rebirth bonus: your family starts with extra savings.'); }
      if (id === 'stats') { ['looks', 'smarts', 'health', 'happy', 'eq'].forEach(function (k) { p.st[k] = G.clamp(p.st[k] + 4, 1, 100); }); G.log('🧧 轮回加成：你天生比同龄人机灵一点。|🧧 Rebirth bonus: you are a little brighter than other kids.'); }
      if (id === 'health') { p.st.health = G.clamp(p.st.health + 10, 1, 100); p.st.happy = G.clamp(p.st.happy + 5, 1, 100); }
      if (id === 'luck') { p.h.luck = G.clamp((p.h.luck || 0) + 15, -50, 50); G.log('🧧 轮回加成：冥冥之中，运气站在你这边。|🧧 Rebirth bonus: luck is quietly on your side.'); }
    });
    m.boosts = [];
    // 图鉴记录
    m.dex.origins[p.origin] = (m.dex.origins[p.origin] || 0) + 1;
    p.talents.forEach(function (t) { m.dex.talents[t] = (m.dex.talents[t] || 0) + 1; });
    G.saveMeta();
    return S;
  };

  var ageUp0 = G.ageUp;
  G.ageUp = async function () {
    await ageUp0.apply(this, arguments);
    if (G.S && !G.S.dead) { try { await V.runDueCauses(); } catch (e) { console.error(e); G.lastError = e; } }
    if (G.S && !G.S.dead) V.tick();
  };

  if (G.ach && G.ach.check) {
    var ach0 = G.ach.check;
    G.ach.check = function (end) { var r = ach0.apply(this, arguments); try { V.tick(); } catch (e) { } return r; };
  }

  var compute0 = G.ending.compute;
  G.ending.compute = function () {
    var d = compute0.apply(this, arguments);
    try {
      var t = G.ending.title(d.nw, d.hap, G.N.all(function (n) { return n.rel === 'child'; }).length);
      d.titleKey = t.k;
      d.dims = V.dims(d);
      d.rarity = V.rarity(d.score);
      d.lifeTitle = V.lifeTitle(d);
      d.chal = G.S.chal ? { id: G.S.chal, done: !!G.S.chalDone, pct: Math.round(V.chalPct(G.S.chal)) } : null;
    } catch (e) { console.error(e); }
    return d;
  };

  var run0 = G.ending.run;
  G.ending.run = async function () {
    var S = G.S, m = V.meta();
    var key = S.id + ':' + S.gen + ':' + (S.death ? S.death.y : S.year);
    if (m.ends.indexOf(key) >= 0) {
      // 已结算过（从首页/存档再次打开已故存档）：只展示，不重复记账
      var d0 = S.ending && S.ending.dims ? S.ending : G.ending.compute();
      S.ending = d0;
      if (G.UI && G.UI.ending) await G.UI.ending(d0);
      return;
    }
    await run0.apply(this, arguments);
    m = V.meta(); // 原结算会 loadMeta() 换掉 G.meta 对象，必须重新取
    var d = S.ending;
    m.ends.push(key); if (m.ends.length > 200) m.ends = m.ends.slice(-200);
    if (d) {
      var gain = V.GRADE_KARMA[d.grade] || 5;
      m.karma += gain; d.karmaGain = gain;
      m.dex.titles[d.title] = (m.dex.titles[d.title] || 0) + 1;
      m.dex.grades[d.grade] = (m.dex.grades[d.grade] || 0) + 1;
      G.save('auto');
    }
    G.saveMeta();
  };

  /* 旧存档迁移：补新字段；老工资一次性按新难度下调 */
  var migrate0 = G.migrate;
  G.migrate = function (s) {
    if (migrate0) migrate0(s);
    s.causeQ = s.causeQ || []; s.chal = s.chal || null; s.chalDone = s.chalDone || 0;
    if (s.p && s.p.job && s.flags && !s.flags.wage45) { s.p.job.sal = Math.round(s.p.job.sal * .8); }
    if (s.flags) s.flags.wage45 = 1;
  };
})();
