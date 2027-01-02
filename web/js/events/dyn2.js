/* dyn2: the family falls because of how the children run the family business (data leaks, bankruptcies, scandals),
   an enemy appears who climbs over the ruins, and people you killed stay in your relations list for ever. */
(function () {
  'use strict';
  var N = G.N;
  function S() { return G.S; }
  function P() { return G.S && G.S.p; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function redFam(p) { var f = p.flags || {}; return p.origin === 'red' || f.redfam || f.govfam; }
  function sibs() { return N.rel('sibling').filter(function (k) { return k.alive && N.age(k) >= 22; }); }

  /* ---------- 1. the siblings' business keeps a risk meter ---------- */
  var EVS = [
    ['data', .014, 30, '{k}把公司掌握的用户数据偷偷卖给了第三方，被人实名举报。|{k} secretly sold the company\'s user data to a third party and was reported by name.'],
    ['bankrupt', .022, 26, '{k}的公司资金链断裂，宣告破产，留下一大笔债务。|{k}\'s company ran out of cash and went bankrupt, leaving a huge debt.'],
    ['scandal', .012, 20, '{k}在酒局上闹出丑闻，视频在网上传开了。|{k} caused a scandal at a banquet and the video spread online.'],
    ['fx', .007, 34, '{k}涉嫌违规套取外汇，被有关部门约谈。|{k} is suspected of illegal foreign-exchange dealing and was summoned by regulators.'],
    ['gamble', .008, 18, '{k}在海外赌场输掉了一大笔公款。|{k} lost a large sum of company money in a foreign casino.']
  ];
  var GOOD = '{k}把公司整顿得规规矩矩，还拿了合规奖。|{k} ran the company strictly by the book and even won a compliance award.';
  function style(k) {
    if (!k.ops) k.ops = (k.smarts || 50) < 38 ? 2.2 : (k.eq || 50) < 40 || (k.pers && /impuls|bold|冲动|冒险/i.test(String(k.pers))) ? 1.5 : (k.smarts || 50) > 66 ? .55 : 1;
    return k.ops;
  }
  function riskTick() {
    var p = P(), s = S(); if (!p || !redFam(p) || (p.flags.famFallen) || p.flags.monarch || p.age < 16) return;
    var r = (s.famRisk || 0) * .93;
    sibs().forEach(function (k) {
      var m = style(k), hit = false;
      EVS.forEach(function (e) {
        if (hit || !G.ch(e[1] * m)) return; hit = true;
        r += e[2]; k.flaw = e[0]; k.aff = clamp((k.aff || 0) - 6, -100, 100);
        if (e[0] === 'bankrupt') k.wealth = 0;
        G.log(e[3], { k: k.name });
      });
      if (!hit && m <= .6 && G.ch(.05)) { r = Math.max(0, r - 8); G.log(GOOD, { k: k.name }); }
    });
    if (p.jail && !p.flags.famJailed) { p.flags.famJailed = 1; r += 25; }
    if (p.h && p.h.karma < -30) r += 3;
    if (s.assets && s.assets.debt && s.assets.debt.length > 3) r += 2;
    s.famRisk = Math.round(r * 10) / 10;
    if (r >= 55 && (s.famWarnY == null || s.year - s.famWarnY >= 4) && r < 100) { s.famWarnY = s.year; G.log('家里的生意风声很紧，有人在暗中调查。|Rumours about the family business are growing; someone is quietly investigating.'); G.addStat('stress', 5); }
    if (r >= 100) {
      var bad = sibs().filter(function (k) { return k.flaw; }).map(function (k) { return k.name; });
      s.famRisk = 0;
      G.famFall(G.L('兄弟姐妹们的窟窿越捅越大{w}，终于压垮了家族，靠山也保不住你们了。|The holes your siblings dug grew too deep{w}. It brought the family down and no patron could shield you.', { w: bad.length ? G.L('（' + bad.join('、') + '）|(' + bad.join(', ') + ')') : '' }));
    }
  }
  var mt0 = G.money.tick;
  G.money.tick = function () {
    var f0 = P() && P().flags.famFallen, r = mt0.apply(this, arguments);
    try { riskTick(); victims(); } catch (e) { }
    return r;
  };

  /* a way to lower the risk */
  var hu = G.ACT_CATS.filter(function (c) { return c.id === 'hustle'; })[0];
  if (hu) hu.items.push({ id: 'dy_audit', n: '整顿家族生意|Audit the Family Business', i: '🧾', e: 20, a: [20, 90],
    if: function () { var p = P(); return redFam(p) && !p.flags.famFallen && !p.flags.monarch && sibs().length > 0; },
    run: async function (a) {
      var p = P(), s = S(), risk = Math.round(s.famRisk || 0);
      var i = await G.UI.pick({ title: G.L('整顿家族生意|Audit the Family Business'), text: G.L('当前风险：{r}/100，超过100家族就会出事。|Current risk: {r}/100. Past 100 the family falls.', { r: risk }),
        items: [{ t: G.L('召开家族会议，敲打兄弟姐妹|Hold a family meeting and warn your siblings'), sub: G.L('免费，风险约 -12|Free, about -12 risk') },
          { t: G.L('请律所做合规审查|Hire a law firm for a compliance review'), sub: G.L('花 {m}，风险约 -28|Costs {m}, about -28 risk', { m: G.M(G.$(250000)) }), dis: p.money < G.$(250000) },
          { t: G.L('强行接管他们的公司|Take over their companies by force'), sub: G.L('风险约 -40，但亲情受损|About -40 risk, but the family bond suffers') }] });
      if (i < 0) return 'cancel';
      if (i === 0) { s.famRisk = Math.max(0, (s.famRisk || 0) - 12); return G.quick(a, '你把兄弟姐妹叫到一起，把话说得很重。几个人低着头，没人反驳。|You gathered your siblings and spoke bluntly. Heads bowed; nobody argued.', { eq: 1, stress: 2 }); }
      if (i === 1) { if (!G.pay(G.$(250000))) return 'cancel'; s.famRisk = Math.max(0, (s.famRisk || 0) - 28); return G.quick(a, '律所查出了几处隐患，都在出事之前补上了。|The law firm found several weak spots and they were patched before trouble came.', { smarts: 1, stress: -2 }); }
      s.famRisk = Math.max(0, (s.famRisk || 0) - 40); sibs().forEach(function (k) { k.aff = clamp((k.aff || 0) - 15, -100, 100); });
      return G.quick(a, '你一纸文件收走了他们的公司。会议室里静得可怕，有人摔门而去。|One document took their companies. The boardroom went deathly quiet and someone slammed the door.', { stress: 4, karma: -1 });
    } });

  /* ---------- 2. the enemy who climbs over your family ---------- */
  var JOBS = ['地产集团董事长|Property Group Chairman', '资本大鳄|Financial Titan', '跨国集团总裁|Multinational President', '互联网巨头创始人|Tech Giant Founder'];
  function spawnEnemy() {
    var p = P(); if (!p || N.rel('enemy').some(function (n) { return n.alive && n.why === 'fall'; })) return;
    var n = N.make({ rel: 'enemy', age: G.ri(40, 62), c: p.country });
    n.enemy = 1; n.pin = 1; n.aff = -95; n.why = 'fall'; n.tags = (n.tags || []).concat(['rich']);
    n.wealth = G.$(G.rf(2e9, 8e10)); n.job = G.pick(JOBS);
    n.story = (n.story || []).concat([[S().year, '趁你家族失势，把你家的产业一口口吞了下去，爬上了高位。|He swallowed your family\'s businesses piece by piece and climbed to the top as you fell.']]);
    G.log('{n}趁你家失势，吞掉了你们家的产业，成了新的风云人物。他是你的仇人。|{n} seized your family\'s businesses in the fall and became the new power. He is your enemy.', { n: n.name });
    G.major('仇人出现：{n}|An enemy emerges: {n}', { n: n.name });
  }
  var ff0 = G.famFall;
  G.famFall = function () { var r = ff0.apply(this, arguments); if (r) { try { spawnEnemy(); } catch (e) { } } return r; };
  function foe() { return N.rel('enemy').filter(function (n) { return n.alive && !n.fallen && n.why === 'fall'; })[0]; }
  function ratio(c) { var f = foe(); return f ? clamp(c.p.money / Math.max(1, f.wealth), 0, 1) : 0; }

  G.evs([
    { id: 'dy_foe_news', title: '仇人风光无限|Your Enemy Is Everywhere', icon: '📰', a: [20, 90], rep: 1, cd: 5, w: 1.6,
      if: function () { return !!foe(); },
      t: '财经杂志的封面上，是你最恨的那张脸。他正在接受采访，谈“如何从困境中崛起”。|On the cover of a business magazine is the face you hate most. He is telling them how to "rise from adversity".',
      o: [{ t: '咬牙忍下来|Bite your tongue', run: function (c) { c.add('stress', 3); c.add('eq', 2); return '你合上杂志，在心里记下了这个日子。|You closed the magazine and marked the day in your mind.'; } },
        { t: '花钱做局，拖垮他的生意|Pay to wreck his business', run: function (c) {
          var f = foe(), cost = G.$(3e6); if (!f) return '什么也没发生。|Nothing happened.'; if (c.p.money < cost) return '你的钱不够做这个局。|You do not have the money for this scheme.';
          G.pay(cost); var ch = clamp(.12 + ratio(c) * .5, .1, .55);
          if (G.ch(ch)) { f.wealth = Math.round(f.wealth * .25); f.fallen = 1; f.job = '破产的前富豪|Bankrupt former tycoon'; c.add('happy', 12); c.add('karma', -2); G.major('扳倒了仇人|Brought your enemy down'); return '几个月后，他的公司一夜暴雷。你在电视上看着他被带走，没笑，也没哭。|Months later his company collapsed overnight. You watched him led away on television; you neither laughed nor cried.'; }
          c.add('stress', 5); return '局被他看穿了，反咬你一口，你赔进去一笔钱。|He saw through the scheme and struck back; you lost the money.'; } },
        { t: '搜集证据，实名举报|Gather evidence and report him', run: function (c) {
          var f = foe(); if (!f) return '什么也没发生。|Nothing happened.';
          if (G.ch(clamp(.18 + c.p.st.smarts / 400, .1, .4))) { f.fallen = 1; f.wealth = Math.round(f.wealth * .1); f.job = '被查处的前富豪|Disgraced former tycoon'; f.jail = { y: S().year, yrs: G.ri(8, 18), crime: '经济犯罪|Economic crimes' }; c.add('happy', 10); c.add('karma', 2); G.major('仇人被依法查处|Your enemy was prosecuted'); return '你的材料被采信，他因经济问题入狱。那天晚上，你终于睡了个好觉。|Your evidence held up and he went to prison for financial crimes. That night you finally slept well.'; }
          c.add('stress', 4); return '材料被压了下来，你还被人警告了一下。|The file was buried and you were given a warning.'; } }] },
    { id: 'dy_foe_offer', title: '仇人的“善意”|The Enemy\'s "Kindness"', icon: '🤝', a: [22, 90], rep: 1, cd: 8, w: 1.2,
      if: function () { return !!foe(); },
      t: '仇人派人送来一份合同，想用很低的价格买下你手里最后一点家业，并说“都是过去的事了”。|Your enemy sends a contract offering a very low price for the last of your family holdings, adding that "the past is the past".',
      o: [{ t: '撕了合同|Tear it up', run: function (c) { c.add('karma', 1); c.add('stress', 2); return '你把碎纸片装进信封，原样寄了回去。|You sent the scraps back in an envelope.'; } },
        { t: '表面答应，暗中布局|Pretend to agree and prepare a counter', run: function (c) { var f = foe(); c.add('eq', 2); c.add('smarts', 1); if (f && G.ch(.3)) { f.wealth = Math.round(f.wealth * .7); return '你在合同里埋了一个条款。几年后，它让他吃了大亏。|You buried a clause in the contract. Years later it cost him dearly.'; } return '他的律师识破了你的小动作，不过也没追究。|His lawyers saw through your trick but let it go.'; } },
        { t: '签字，换一笔现金去别的地方重新来过|Sign, and start over elsewhere with the cash', run: function (c) { c.money(c.$(800000)); c.add('happy', -4); c.add('stress', -4); return '你拿着钱，换了个城市。他赢了，但你终于不必再活在他的阴影里。|You took the money and moved cities. He had won, but you no longer lived in his shadow.'; } }] }
  ]);

  /* ---------- 3. people you killed never leave the relations list ---------- */
  function victims() {
    var p = P(), list = p && p.killed; if (!list || !list.length) return;
    var names = {}; list.forEach(function (k) { names[k.name] = 1; });
    N.all(function (n) { return !n.alive && names[n.name]; }).forEach(function (n) {
      n.victim = 1; n.pin = 1; n.cut = 0;
      if (['father', 'mother', 'child', 'grandchild', 'grand', 'sibling', 'spouse', 'stepparent', 'birthpar', 'enemy'].indexOf(n.rel) < 0 && n.rel !== 'victim') { n.rel0 = n.rel; n.rel = 'victim'; }
    });
  }
  var rn = N.relName;
  N.relName = function (n) { if (n && n.rel === 'victim') return '被你害死的人|Someone You Killed'; return rn.apply(this, arguments); };
  G.on('change', function () { try { victims(); } catch (e) { } });
})();
