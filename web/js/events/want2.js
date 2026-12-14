/* v3.7: richer intelligence work, a higher ceiling in every trade, new jobs, talents that become careers,
   thrones with their local names, and a rebellion that almost always fails. */
(function () {
  'use strict';
  var N = G.N;
  function P() { return G.S.p; }
  function zh(t) { return String(t).split('|')[0]; }
  function en(t) { var a = String(t).split('|'); return a[1] || a[0]; }
  function card(a, text, prm, dl) { return G.result(a.n, text, prm || null, dl || [], a.i); }

  /* ---------- every ladder gets one more rung, and a few new trades appear ---------- */
  G.JOBS.forEach(function (j) {
    if (j.pt || !j.r || !j.pay || j.r.length < 2 || j.pay.length !== j.r.length) return;
    var top = j.r[j.r.length - 1];
    j.r.push((/首席/.test(zh(top)) ? '终身荣誉' + zh(top) : '首席' + zh(top)) + '|Chief ' + en(top));
    j.pay.push(Math.round(j.pay[j.pay.length - 1] * 1.8));
  });
  [['antique', '古董鉴定师|Antique Appraiser', '学徒|Apprentice,鉴定师|Appraiser,首席鉴定师|Chief Appraiser,鉴宝大师|Grand Master', [30000, 60000, 140000, 380000], 2],
    ['cipher', '密码分析师|Cryptanalyst', '分析员|Analyst,高级分析员|Senior Analyst,破译专家|Code Breaker,总工程师|Chief Engineer', [70000, 110000, 170000, 300000], 4],
    ['detective', '私家侦探|Private Investigator', '助理|Assistant,侦探|Investigator,事务所合伙人|Partner,神探|Master Detective', [32000, 58000, 120000, 260000], 0],
    ['craft', '非遗手艺人|Heritage Craftsman', '学徒|Apprentice,匠人|Artisan,大师|Master,国宝级传承人|Living Treasure', [18000, 36000, 90000, 320000], 0],
    ['security', '网络安全专家|Cybersecurity Expert', '工程师|Engineer,架构师|Architect,总监|Director,首席安全官|Chief Security Officer', [90000, 150000, 260000, 520000], 4]
  ].forEach(function (d) {
    if (G.JOB[d[0]]) return;
    var j = { id: d[0], n: d[1], r: d[2].split(','), pay: d[3], deg: d[4], st: 2, cat: d[4] >= 4 ? 'pro' : 'svc' };
    var like = G.JOBS.filter(function (x) { return !x.pt && x.deg === j.deg; })[0]; if (like) j.cat = like.cat;
    G.JOBS.push(j); G.JOB[j.id] = j;
  });

  /* ---------- intelligence: six operations, each with more than one way through ---------- */
  var OPS = [
    ['w_under', '长期潜伏|Deep Cover', '🎭', [['以商人身份接近|Pose as a merchant', 'eq'], ['以学者身份接近|Pose as a scholar', 'smarts'], ['混进安保队伍|Join the security detail', 'fit']]],
    ['w_turn', '策反目标|Turn a Target', '🤝', [['用钱打动|Offer money', 'money'], ['以情动人|Win their heart', 'looks'], ['晓以大义|Appeal to conscience', 'eq']]],
    ['w_code', '破译密电|Break a Cipher', '🔐', [['逐字频率分析|Frequency analysis', 'smarts'], ['设局诱对方发报|Bait them into sending', 'eq']]],
    ['w_tail', '跟踪与反跟踪|Tail and Counter-tail', '🕶️', [['步行贴身|On foot', 'fit'], ['多车接力|Relay of cars', 'smarts'], ['乔装换装|Disguises', 'looks']]],
    ['w_gala', '使馆晚宴取情报|Embassy Dinner', '🥂', [['在舞池里套话|Talk on the dance floor', 'looks'], ['陪大使下棋|Play chess with the ambassador', 'smarts'], ['趁乱进书房|Slip into the study', 'fit']]],
    ['w_exfil', '营救暴露的同事|Extract a Blown Colleague', '🚁', [['走水路|By water', 'fit'], ['伪造证件过关|Forged papers', 'smarts'], ['找当地关系|Local contacts', 'eq']]]
  ];
  var spyCat = G.ACT_CATS.filter(function (c) { return c.id === 'spy'; })[0];
  if (spyCat) OPS.forEach(function (op) {
    spyCat.items.push({ id: op[0], n: op[1], i: op[2], e: 20, a: [16, 70], if: function () { return !!P().spy && !P().jail; }, run: async function (a) {
      var p = P(), sp = p.spy;
      var i = await G.UI.pick({ title: G.L(a.n), text: G.L('选一个办法|Choose your approach'), items: op[3].map(function (w) { return { t: w[0], icon: op[2] }; }) });
      if (i < 0) return 'cancel';
      var k = op[3][i][1], cost = G.$(20000);
      var v = k === 'money' ? (p.money >= cost ? 80 : 20) : k === 'fit' ? p.h.fit : p.st[k];
      if (k === 'money' && !G.pay(cost)) return card(a, '经费不够。|Not enough funds.');
      var ch = G.clamp(.25 + v / 160 + Math.min(.15, (sp.ops || 0) * .01) - (sp.heat || 0) / 300, .08, .92);
      sp.ops = (sp.ops || 0) + 1;
      if (G.ch(ch)) {
        var m = G.ri(6, 16); sp.merit += m; sp.heat = Math.max(0, (sp.heat || 0) - 3); G.dStart(); G.addMoney(G.$(G.ri(3, 20) * 1000)); G.addStat('happy', 4); var dl = G.dEnd();
        return card(a, ['行动成功，情报连夜送回总部。功绩+{m}。|Success — the intelligence is home by dawn. Merit +{m}.', '干净利落，对方至今没察觉。功绩+{m}。|Clean work; they still don\'t know. Merit +{m}.'][G.ri(0, 1)], { m: m }, dl);
      }
      var h = G.ri(8, 24); sp.heat = Math.min(100, (sp.heat || 0) + h); G.dStart(); G.addStat('health', -G.ri(0, 8)); G.addStat('happy', -6); var dl2 = G.dEnd();
      return card(a, sp.heat >= 70 ? '行动失败，你的身份快要保不住了（暴露风险 {h}）。|The operation failed and your cover is close to blown (exposure {h}).' : '行动失败，对方起了疑心（暴露风险 {h}）。|The operation failed; they are suspicious (exposure {h}).', { h: sp.heat }, dl2);
    } });
  });

  /* ---------- a talent can become a career: contests, titles, prize money ---------- */
  var TAL = { fight: ['拳击格斗|Boxing', '🥊', 'fit'], music: ['音乐|Music', '🎤', 'eq'], game: ['电竞|Esports', '🎮', 'smarts'], art: ['书画|Art', '🖌️', 'smarts'], sport: ['体育|Sports', '🏅', 'fit'], dance: ['舞蹈|Dance', '💃', 'looks'], write: ['写作|Writing', '✍️', 'smarts'], cook: ['厨艺|Cooking', '🍳', 'eq'], chess: ['棋艺|Chess', '♟️', 'smarts'] };
  var TIER = [['市级赛|City meet', '市级冠军|City Champion', 3000, 45], ['省级赛|Provincial', '省冠军|Provincial Champion', 15000, 60], ['全国赛|National', '全国冠军|National Champion', 80000, 75], ['世界赛|World', '世界冠军|World Champion', 600000, 88]];
  function talents() { var sk = P().sk || {}; return Object.keys(sk).filter(function (k) { return sk[k] >= 40; }); }
  G.ACT_CATS.push({ id: 'pro', n: '特长职业赛场|Turn Pro', i: '🏆', items: [
    { id: 'w_compete', n: '报名比赛|Enter a Competition', i: '🏆', e: 25, a: [10, 45], if: function () { return talents().length > 0; }, run: async function (a) {
      var p = P(), L = talents(), rec = p.pro = p.pro || {};
      var i = await G.UI.pick({ title: G.L(a.n), items: L.map(function (k) { var t = TAL[k] || [k + '|' + k, '⭐']; return { t: t[0], icon: t[1], sub: G.L('水平{v} · 下一站：{n}|Skill {v} · next: {n}', { v: Math.round(p.sk[k]), n: G.L(TIER[Math.min(3, rec[k] || 0)][0]) }) }; }) });
      if (i < 0) return 'cancel';
      var k = L[i], t = TAL[k] || [k + '|' + k, '⭐', 'smarts'], lv = Math.min(3, rec[k] || 0), T = TIER[lv];
      var body = t[2] === 'fit' ? p.h.fit : p.st[t[2]], score = p.sk[k] * .75 + body * .25 + G.ri(-12, 12);
      G.dStart();
      if (score >= T[3]) {
        rec[k] = lv + 1; G.addMoney(G.$(T[2])); G.addStat('fame', 3 + lv * 7); G.addStat('happy', 10); p.sk[k] = G.clamp(p.sk[k] + 3, 0, 100);
        var dl = G.dEnd(), title = zh(t[0]) + zh(T[1]) + '|' + en(t[0]) + ' ' + en(T[1]);
        G.major('夺得{t}|Won: {t}', { t: title }); p.champion = title;
        return card(a, '你赢了！拿下{t}，奖金到手。|You won the {t} title and the prize money.', { t: title }, dl);
      }
      p.sk[k] = G.clamp(p.sk[k] + 4, 0, 100); if (k === 'fight') G.addStat('health', -G.ri(2, 8)); var dl2 = G.dEnd();
      return card(a, '这次输了，但你看清了差距。|You lost this time, but now you know the gap.', null, dl2);
    } }
  ] });
  var title = G.title;
  var LEAD = { kp: ['最高领导人|Supreme Leader'], cn: ['国家主席|State President'], th: ['国王|King', '女王|Queen'], gb: ['国王|King', '女王|Queen'], es: ['国王|King', '女王|Queen'], jp: ['天皇|Emperor', '女天皇|Empress'], ru: ['总统|President'], us: ['总统|President'], fr: ['总统|President'], de: ['总理|Chancellor'], kr: ['总统|President'], in: ['总理|Prime Minister'], sa: ['国王|King', '女王|Queen'], ae: ['酋长|Sheikh'], sg: ['总理|Prime Minister'] };
  function leader(c, g) { var t = LEAD[c] || (G.C[c] && G.C[c].mon ? ['国王|King', '女王|Queen'] : ['总统|President']); return t[g === 'f' && t[1] ? 1 : 0]; }
  G.leaderTitle = leader;
  G.title = function () { var p = G.S && G.S.p; if (p && p.usurper) return leader(p.usurper, p.g); return title.apply(this, arguments); };

  /* ---------- thrones: rebellion (very nearly impossible) and two crowns for two children ---------- */
  function power() {
    var p = P(), s = 0, nw = 0; try { nw = G.netWorth(); } catch (e) { }
    if (p.st.fame >= 90) s++; if (nw >= G.$(150e6)) s++;
    if ((p.mil && p.mil.off && p.mil.rank >= 9) || (p.gang && p.gang.rank >= 4) || (p.gov && p.gov.rank >= 5)) s++;
    if (p.st.smarts >= 85 && p.st.eq >= 75) s++;
    return s;
  }
  function notRuler() { var p = P(); return !p.usurper && !(G.isRuler && G.isRuler()) && !p.flags.monarch; }
  function coup() { var p = P(); return p.coup = p.coup || { ally: 0, fund: 0, public: 0 }; }
  var crownCat = { id: 'crown', n: '王权与江山|Crown & Realm', i: '👑', items: [
    /* rebellion is only for people who do NOT already rule: a king / president / supreme leader never sees it.
       It is now a campaign of concrete steps (allies, funds, public support) instead of one all-or-nothing roll. */
    { id: 'w_coup_ally', n: '拉拢军政要员|Win Over Officers & Officials', i: '🤝', e: 15, a: [25, 75], if: function () { return notRuler() && !P().jail && power() >= 2; }, run: async function (a) {
      var p = P(), c = coup(); if (c.ally >= 3) return card(a, '能争取的人你都已经争取了。|You have already won over everyone you can.');
      G.dStart();
      if (G.ch(.45 + Math.min(.25, p.st.eq / 400)) ) { c.ally++; G.addStat('fame', 2); var dl = G.dEnd(); return card(a, '有人愿意站到你这边。（盟友 {n}/3）|Someone agreed to stand with you. (Allies {n}/3)', { n: c.ally }, dl); }
      if (G.ch(.12)) { p.h.heat = Math.min(100, (p.h.heat || 0) + 15); G.addStat('happy', -3); var dl2 = G.dEnd(); return card(a, '风声走漏了一点，有人开始留意你。你收敛了一阵。|Word leaked a little and people began to watch you. You lay low for a while.', null, dl2); }
      G.addStat('happy', -2); var dl3 = G.dEnd(); return card(a, '对方客气地回绝了你，没有声张。|They politely turned you down and kept quiet.', null, dl3);
    } },
    { id: 'w_coup_fund', n: '筹措起事经费|Raise Funds', i: '💰', e: 10, a: [25, 75], if: function () { return notRuler() && !P().jail && power() >= 2; }, run: async function (a) {
      var p = P(), c = coup(), need = G.$(2e6); if (c.fund >= 3) return card(a, '经费已经足够了。|You have enough funds.');
      if (p.money < need) return card(a, '你手头至少要有{m}才能筹钱。|You need at least {m} on hand to raise funds.', { m: G.M(need) });
      G.dStart(); G.addMoney(-need); c.fund++; var dl = G.dEnd();
      return card(a, '经费到位。（经费 {n}/3）|Funds secured. (Funds {n}/3)', { n: c.fund }, dl);
    } },
    { id: 'w_coup_public', n: '争取民心|Win Public Support', i: '📣', e: 15, a: [25, 75], if: function () { return notRuler() && !P().jail && power() >= 2; }, run: async function (a) {
      var p = P(), c = coup(); if (c.public >= 3) return card(a, '民心已经站在你这边。|The people are already behind you.');
      G.dStart();
      if (G.ch(.4 + Math.min(.3, p.st.fame / 300))) { c.public++; G.addStat('fame', 3); var dl = G.dEnd(); return card(a, '越来越多的人支持你。（民心 {n}/3）|More and more people back you. (Support {n}/3)', { n: c.public }, dl); }
      G.addStat('fame', -2); var dl2 = G.dEnd(); return card(a, '这次演讲反响平平。|Your speech fell flat this time.', null, dl2);
    } },
    { id: 'w_revolt', n: '起兵造反|Raise a Rebellion', i: '⚔️', e: 30, a: [25, 75], if: function () { var c = coup(); return notRuler() && !P().jail && power() >= 3 && c.ally + c.fund + c.public >= 5; }, run: async function (a) {
      var p = P(), c = coup();
      if (!(await G.UI.confirm(G.L(a.n), G.L('你已经做好了准备。成败在此一举，失败会损失惨重。真的要干吗？|You are prepared. This is the decisive step and failure is costly. Go ahead?')))) return 'cancel';
      var chance = .08 + (c.ally + c.fund + c.public - 5) * .06 + (power() - 3) * .04;
      if (G.ch(chance)) { p.usurper = p.country; p.flags.monarch = 1; p.coup = null; G.dStart(); G.addStat('fame', 30); var dl = G.dEnd(); G.major('起兵成功，登上大位：{t}|The rebellion succeeded: {t}', { t: leader(p.country, p.g) }); return card(a, '你赢了。从今天起，你是{t}。|You won. From today you are the {t}.', { t: leader(p.country, p.g) }, dl); }
      // failure no longer means automatic prison: you lose part of your support and fortune and must lie low
      c.ally = Math.max(0, c.ally - 2); c.public = Math.max(0, c.public - 1); c.fund = 0;
      var lost = Math.round(Math.max(0, p.money) * .4); p.money -= lost; p.h.heat = Math.min(100, (p.h.heat || 0) + 40);
      if (G.ch(.12)) { G.die('起兵失败|Killed in a failed rebellion'); return card(a, '兵败如山倒，你没能活着回来。|The rising collapsed and you did not survive.'); }
      G.dStart(); G.addStat('happy', -25); G.addStat('health', -8); var dl2 = G.dEnd();
      if (G.ch(.3) && G.crime && G.crime.jail) { G.crime.jail(G.ri(3, 8), '叛乱罪|Rebellion'); return card(a, '你被抓住了，家产被抄没一部分，被关进大牢。|You were caught, part of your fortune was seized, and you were jailed.', null, dl2); }
      return card(a, '这次起事失败了，你逃了出来，损失了不少人手和钱财，以后还能再来。|The attempt failed. You escaped, but lost people and money. You can try again later.', null, dl2);
    } },
    { id: 'w_crowns', n: '安排王位继承|Name Heirs to the Crowns', i: '👑', e: 0, if: function () { var p = P(); return !!(p.usurper || p.flags.monarch || p.origin === 'royal') && N.rel('child').some(function (k) { return k.alive; }); }, run: async function (a) {
      var p = P(), sp = N.spouse(), crowns = [{ c: p.usurper || p.country, t: leader(p.usurper || p.country, 'm') }];
      if (sp && sp.c && sp.c !== crowns[0].c && G.C[sp.c] && (G.C[sp.c].mon || (sp.tags || []).indexOf('royal') >= 0)) crowns.push({ c: sp.c, t: leader(sp.c, 'm') });
      var kids = N.rel('child').filter(function (k) { return k.alive; }), said = [];
      for (var i = 0; i < crowns.length; i++) {
        var cn = G.C[crowns[i].c].n, j = await G.UI.pick({ title: G.L('{c}的王位传给谁？|Who inherits the throne of {c}?', { c: cn }), items: kids.map(function (k) { return { t: k.name, sub: G.T('{a}岁|age {a}').replace('{a}', N.age(k)) + (k.chosen ? ' 🌟' : ''), icon: '👑' }; }) });
        if (j < 0) return 'cancel';
        var heir = kids[j]; kids.forEach(function (k) { if (k.crown && k.crown.c === crowns[i].c) k.crown = null; });
        heir.crown = { c: crowns[i].c }; G.N.addAff(heir, 12); said.push(heir.name);
        if (kids.length > 1) kids = kids.filter(function (k) { return k !== heir; });
      }
      return card(a, '诏书已下：{h}为储君。|The decree is issued: {h} will succeed you.', { h: said.map(zh).join('、') + '|' + said.map(en).join(', ') });
    } }
  ] };
  G.ACT_CATS.push(crownCat);
  var info = G.npcInfo;
  G.npcInfo = function (n) { var r = info.apply(this, arguments); if (n.crown && G.C[n.crown.c]) { var c = G.C[n.crown.c].n, t = leader(n.crown.c, n.g); r.unshift(['储君|Heir', G.T(zh(c) + '·未来的' + zh(t) + '|Future ' + en(t) + ' of ' + en(c))]); } return r; };
})();
