/* want19: grandchildren keep the family surname, everyday NPC names, repeatable-action fixes for school/work actions, story repeat cap,
   dynasty children: admission without exams / emigration with a gate plot, real grade skipping, child page rows (allowance, one temper row),
   several family types at once, many honorary titles, luxury travel, more careers */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fx(p) { return (G.C[p.country] && G.C[p.country].fx) || 1; }
  function nwNow() { try { return G.netWorth(); } catch (e) { return 0; } }
  function redKid(p) { var f = p.flags; return p.origin === 'red' || f.redfam || f.govfam; }
  var SOC5 = { cn: 1, kp: 1, cu: 1, vn: 1, la: 1 };
  function big(p) { return !!(p.flags.leaderKid || p.flags.govfam || p.flags.redBig || (redKid(p) && nwNow() >= 2e10 * fx(p))); }
  function evK(id, zh, en, icon, t, o) { return { id: id, sys: 1, title: zh + '|' + en, icon: icon, t: t, o: o }; }

  /* ---------- a story appears at most twice per life ---------- */
  var EXEMPT = /^(sys_|ny|nyx_|rec_offer|rec_lab|rec_sue|rec_home|rec_lure|hm_|nat_|cmp_|exam|baby|birth|death|marry|wed|grad|funeral|heir|will|crown|reign|k_|n_|es_|tax|j_|crime|maj_)/;
  wrap(G, 'runEvent', function (o, a) {
    var id = a[0], s = S();
    if (id && s && s.done && !EXEMPT.test(id) && (s.done[id] || 0) >= 2) return;
    return o.apply(this, a);
  });

  /* ---------- repeat: school and work actions can repeat ---------- */
  var LIFE_REP = /^(study|friend|monitor|work|overtime|colleague|flatter|perform|hype|variety|ad|fanmeet|train|patrol|investigate|gwork|survey|network|speech|ustudy|club|dance|chess|jgym|jread|jwork|jfriend|draw|play|walk|tutor)$/;
  wrap(G, 'isRepeatAct', function (o, a) {
    var x = a[0]; if (x && x.id && LIFE_REP.test(x.id) && x.e > 0) return true;
    return o.apply(this, a);
  });

  /* ---------- family surname & plain names for grandchildren ---------- */
  function fixSur() {
    var p = P(); if (!p || !p.sur || !/[\u4e00-\u9fff]/.test(String(p.sur).split('|')[0])) return;
    N.all(function (n) { return n.rel === 'grandchild' || n.rel === 'greatgrand'; }).forEach(function (n) {
      if (n.sur === p.sur || !n.giv || n.famSur) return; n.famSur = 1; n.sur = p.sur; n.name = G.mkName('cn', p.sur, n.giv, n.g);
    });
  }

  /* ---------- dynasty children: no exams, top universities at home or abroad ---------- */
  var SC = G.school;
  function topUnis(cid, minT) { var sys = G.eduSys(cid); return sys ? sys.u.filter(function (u) { return u.t >= minT; }).map(function (u) { return { n: u.n, t: u.t, cid: cid }; }) : []; }
  async function pickUni(c, list, title) {
    var i = await G.UI.pick({ title: G.L(title), text: G.L('不用考试，家里已经打好招呼，学费也不用你操心。|No exams needed — your family has made the call and the tuition is covered.'), items: list.map(function (u) { return { t: G.L(u.n), sub: (u.spec === 'mil' ? G.L('军校 · 免费入学|Military academy · free') : G.T(G.C[u.cid].n)), icon: u.spec === 'mil' ? '🎖️' : u.cid === c.p.country ? '🏛️' : '✈️' }; }) });
    return i < 0 ? list[0] : list[i];
  }
  async function admitRed(c, abroadOnly) {
    var p = c.p, list = [], cn = G.EDU && G.EDU[p.country];
    if (!abroadOnly) { topUnis(p.country, 5).slice(0, 4).forEach(function (u) { list.push(u); }); if (cn && cn.mil) list.push({ n: cn.mil, t: 5, cid: p.country, spec: 'mil' }); }
    ['us', 'gb', 'fr', 'de', 'jp'].forEach(function (cid) { if (cid !== p.country && G.eduSys(cid)) topUnis(cid, 5).slice(0, 2).forEach(function (u) { list.push(u); }); });
    if (!list.length) return null;
    var u = await pickUni(c, list, abroadOnly ? '出国留学：选择学校|Studying Abroad: Choose a School' : '直接入学：选择学校|Direct Admission: Choose a School');
    var m = await SC.pickMajor(c, u.spec); SC.admit(u, m); p.edu.perf = Math.max(p.edu.perf || 0, 60);
    return u;
  }
  wrap(SC, 'hsResult', function (o, a) { var c = a[0]; if (c && c.p && redKid(c.p)) return o.call(this, c, 98); return o.apply(this, a); });
  wrap(SC, 'uniFlow', function (o, a) {
    var c = a[0], self = this; if (!(c && c.p && redKid(c.p))) return o.apply(this, a);
    return admitRed(c, false).then(function (u) { return u ? G.L('凭着家里的关系，你不用参加高考，直接进入{u}。|With your family\'s standing you skipped the entrance exam and went straight into {u}.', { u: u.n }) : o.apply(self, a); });
  });
  (function () {
    var d = G.EV.rd_abroad; if (!d || !d.o || !d.o[0]) return;
    d.o[0].run = async function (c) {
      var e = c.p.edu; if (!e || ['high', 'middle', 'uni', 'voc'].indexOf(e.stage) < 0) return '你已经毕业了，这次的机会错过了。|You had already graduated; the chance passed.';
      var u = await admitRed(c, true); if (!u) return '没有合适的学校。|No suitable school.';
      c.add('smarts', 5); c.add('eq', 2); return G.L('你去了{u}，真正在国外读书，信息页上可以看到。|You went to {u} for real; it shows on your info page.', { u: u.n });
    };
  })();

  /* ---------- dynasty children and emigration: a gate plot ---------- */
  G.evs([evK('red_emi_gate', '出境的审批', 'The Exit Gate', '🛂', '你想移居国外。作为这个家族的孩子，这件事不是你一个人说了算的，办事的人客气地问你：“家里知道吗？”|You want to settle abroad. As a child of this family it is not only your decision; the clerk asks politely: "Does your family know?"', [
    { t: '走正规程序，等批复|Go through the proper channels', run: function (c) { if (G.ch(.6)) { c.p.flags.redEmiOK = 1; return '一个月后批复下来了，没有人为难你。|Approval came a month later; nobody made it hard.'; } c.add('stress', 5); return '你被“劝说”再考虑一下，这件事暂时搁下了。|You were "advised" to reconsider and the matter was shelved.'; } },
    { t: '请家里长辈打个招呼|Ask an elder to put in a word', run: function (c) { c.p.flags.redEmiOK = 1; c.p.flags.owedFavor = (c.p.flags.owedFavor || 0) + 1; c.add('karma', -2); return '一个电话就办妥了，但你欠了一份人情。|One phone call settled it, but you now owe a favour.'; } },
    { t: '算了，不走了|Never mind', run: function () { return '你把申请收了回来。|You withdrew the application.'; } }]),
  evK('red_emi_after', '出国之后', 'After Leaving', '🛫', '你在国外安顿下来后，老家有人来看你，也有人在背后议论：“那家的孩子走了。”|After you settle abroad, relatives visit and others whisper: "That family\'s child left."', [
    { t: '低调生活，不谈家事|Live quietly and say nothing of the family', run: function (c) { c.add('happy', 3); return '你没有接受任何采访，也没有联系过去的圈子。|You gave no interviews and cut off the old circle.'; } },
    { t: '接受海外媒体采访|Accept a foreign media interview', run: function (c) { c.add('fame', 8); c.add('karma', -3); c.p.flags.redBig = 0; return '采访在网上传开，家里长辈很不高兴，之后很少有人再联系你。|The interview spread; the elders were furious and few contacted you after.'; } },
    { t: '托人带回一笔钱孝敬老人|Send money home for the elders', run: function (c) { G.pay(Math.min(c.p.money, G.$(2e5))); c.add('karma', 3); return '长辈收下了，什么也没说，只让人带了一箱茶叶回来。|The elders accepted without a word, sending back a case of tea.'; } }])]);
  (function () {
    G.ACT_CATS.forEach(function (cat) { (cat.items || []).forEach(function (it) {
      if (it.id !== 'emigrate' || it.w19) return; it.w19 = 1; var r = it.run;
      it.run = async function (a) {
        var p = P(), gate = redKid(p) && SOC5[p.country] && big(p) && !p.flags.monarch && nwNow() < 1e9 * fx(p);
        if (gate) { p.flags.redEmiOK = 0; await G.runEvent('red_emi_gate', {}, null); if (!p.flags.redEmiOK) return 'cancel'; }
        var oc = p.country;
        try { var res = await r.apply(this, arguments); } finally { if (gate) { if (p.country !== oc) p.flags.redEmiDone = S().year; p.flags.redEmiOK = 0; } }
        return res;
      };
    }); });
  })();

  /* ---------- children's real grade skipping ---------- */
  (function () {
    var d = G.EV && Object.keys(G.EV).map(function (k) { return G.EV[k]; }).filter(function (e) { return e && e.o && e.o.some(function (x) { return /让ta跳级/.test(String(x.t)); }); });
    (d || []).forEach(function (ev) { ev.o.forEach(function (x) { if (/让ta跳级/.test(String(x.t))) { var r = x.run; x.run = function (c) {
      var k = c.npc, res = r.apply(this, arguments); if (k && k.edu) { k.skip = (k.skip || 0) + 2; var e = k.edu, as = N.age(k) + k.skip;
        if (as >= 15 && (e.stage === 'primary' || e.stage === 'middle')) { e.stage = 'high'; e.deg = 2; e.grade = 0; } else if (as >= 12 && e.stage === 'primary') { e.stage = 'middle'; e.deg = 1; e.grade = 0; } }
      return res; }; } }); });
  })();

  /* ---------- child page rows ---------- */
  G.fixInfoRows = function (n, rows) {
    var p = P(), t = [], rest = [], seen = {}, kid = (n.rel === 'child' || n.rel === 'grandchild') && n.alive && N.age(n) < 30 && p.allowM, at = -1, hasAllow = false;
    function addT(v) { String(v == null ? '' : v).split(/[、,，]\s*/).forEach(function (x) { x = x.trim(); if (x && !seen[x]) { seen[x] = 1; t.push(x); } }); }
    (rows || []).forEach(function (r) {
      if (!r) return; var k = String(r[0]);
      if (k.indexOf('性格|Temper') === 0 || k.indexOf('性格（家境）') === 0) { if (at < 0) at = rest.length; addT(G.T(String(r[1]))); }
      else if (kid && k.indexOf('每月零花钱') === 0) return;
      else if (k.indexOf('零花钱|Allowance') === 0) { if (hasAllow) return; hasAllow = true; rest.push(r); }
      else rest.push(r);
    });
    if (t.length) rest.splice(at < 0 ? rest.length : at, 0, ['性格|Temper', t.join(G.T('、|, '))]);
    if (kid && !hasAllow) rest.push(['零花钱|Allowance', G.L('每月{m}（每年{y}）|{m} a month ({y} a year)', { m: G.M(p.allowM), y: G.M(p.allowM * 12) })]);
    return rest;
  };
  wrap(G, 'npcInfo', function (o, a) {
    var n = a[0], rest = G.fixInfoRows(n, o.apply(this, a) || []);
    if ((n.rel === 'child' || n.rel === 'grandchild') && G.famLabel && !rest.some(function (r) { return String(r[0]).indexOf('家庭|Family') === 0; })) rest.push(['家庭|Family', G.famLabel(P())]);
    return rest;
  });

  /* ---------- several family types at once ---------- */
  G.isRedKid = redKid;
  G.famTags = function (p) {
    var t = [], nw = nwNow(), f = p.flags, k = fx(p);
    if (redKid(p)) t.push(['红二代|Political Dynasty']);
    if ((f.monarch && !(G.repubLeader && G.repubLeader(p))) || f.royal || p.origin === 'royal') t.push(['王室|Royal House']); else if (p.origin === 'noble') t.push(['贵族世家|Noble House']);
    if (nw >= 1e12 * k) t.push(['世界首富之家|World\'s Richest Family']); else if (nw >= 1e8 * k || p.origin === 'rich') t.push(['富商世家|Merchant Dynasty']);
    if ((p.mil && p.mil.off && p.mil.rank >= 3) || f.redPath === 'mil') t.push(['将门之后|Military Family']);
    if (p.gov || f.govfam) t.push(['官宦之家|Official Family']);
    if ((p.edu && p.edu.deg >= 5) || p.origin === 'scholar') t.push(['书香门第|Scholar Family']);
    return t;
  };
  G.famLabel = function (p) {
    var base = G.ORIGIN && G.ORIGIN[p.origin] ? G.T(G.ORIGIN[p.origin].n) : '', out = [], seen = {};
    G.famTags(p).forEach(function (x) { var s = G.T(x[0]); if (!seen[s]) { seen[s] = 1; out.push(s); } });
    if (base && !out.length) return G.ORIGIN[p.origin].n;
    return out.length ? out.join(' · ') : (base || '—');
  };

  /* ---------- honorary titles: collect many, work for them ---------- */
  var HON = [['学术荣誉博士|Honorary Doctorate', '🎓', 5e5], ['荣誉市民|Honorary Citizen', '🏙️', 3e5], ['国家勋章|National Order of Merit', '🏅', 1e6], ['奥委会荣誉委员|Honorary Olympic Committee Member', '🏟️', 2e6], ['联合国亲善大使|UN Goodwill Ambassador', '🕊️', 3e6], ['著名俱乐部荣誉主席|Honorary Chair of a Famous Club', '🥂', 1e6], ['国家博物馆终身赞助人|Lifetime Patron of a National Museum', '🏛️', 4e6], ['皇家学会荣誉院士|Honorary Fellow of a Royal Society', '🔬', 6e6]];
  G.ACT_CATS.push({ id: 'honor2', n: '荣誉殿堂|Hall of Honours', i: '🏆', items: [
    { id: 'hon_more', n: '再获一项荣誉头衔|Receive Another Honour', i: '🏅', e: 5, if: function () { var p = P(); return p.age >= 30 && (p.honors || []).length < 8 && p.st.fame >= 25; }, run: async function (a) {
      var p = P(), have = (p.honors || []).map(function (h) { return h.n; }), list = HON.filter(function (h) { return have.indexOf(h[0]) < 0; });
      var i = await G.UI.pick({ title: G.L(a.n), text: G.L('每项头衔要一次性捐助。头衔会带来名声、人脉和年度活动。|Each title needs a one-off donation. It brings fame, contacts and yearly events.'), items: list.map(function (h) { return { t: G.L(h[0]), sub: G.M(G.$(h[2])), icon: h[1], dis: p.money < G.$(h[2]) }; }) });
      if (i < 0 || !G.pay(G.$(list[i][2]))) return 'cancel';
      (p.honors = p.honors || []).push({ n: list[i][0], y: S().year, ic: list[i][1] }); if (!p.honor) p.honor = { id: 'x', n: list[i][0], y: S().year, paidY: S().year };
      G.addStat('fame', 8); G.addStat('happy', 4); G.major('获得荣誉：{x}|Honoured as {x}', { x: list[i][0] });
      return G.result(a.n, G.L('颁奖典礼上，你获得了「{x}」。|At the ceremony you received "{x}".', { x: list[i][0] }), null, [], a.i); } },
    { id: 'hon_work', n: '履行荣誉职责：出席活动|Honour Duties: Attend an Event', i: '🎤', e: 10, if: function () { return (P().honors || []).length > 0 || !!P().honor; }, run: async function (a) {
      var p = P(), h = (p.honors && p.honors.length ? G.pick(p.honors).n : p.honor.n), r = Math.random();
      G.addStat('fame', G.ri(2, 4)); G.addStat('karma', 2);
      if (r < .25) { var c = N.make({ rel: 'contact', age: G.ri(35, 70), tags: ['rich'], aff: 45 }); return G.result(a.n, G.L('在以「{h}」名义出席的晚宴上，你结识了{n}。|At a dinner held under your title "{h}" you met {n}.', { h: G.L(h), n: c.name }), null, [], a.i); }
      if (r < .5) { var g = G.$(G.ri(5, 40) * 1e4); G.addMoney(g); return G.result(a.n, G.L('活动上有人为你的善举捐款，你转交了基金会，也得到了{m}的演讲费。|A donor was moved by your work and you received a {m} speaking fee.', { m: G.M(g) }), null, [], a.i); }
      return G.result(a.n, G.L('你以「{h}」身份致辞，媒体做了报道。|You spoke as "{h}" and the press covered it.', { h: G.L(h) }), null, [], a.i); } }
  ] });

  /* ---------- luxury travel ---------- */
  var TRIPS = [['lt_cruise', '环球邮轮航行|World Cruise', '🛳️', 3e6, '你在邮轮上走过四十个港口，每个港口都有一个新故事。|Forty ports, each with a new story.'], ['lt_polar', '南北极探险之旅|Polar Expedition', '🧊', 5e6, '你在冰原上看到了极光和成群的企鹅。|You saw auroras and colonies of penguins on the ice.'],
    ['lt_jet', '包机环游世界|Private Jet Around the World', '🛩️', 3e7, '你用九天飞完了七大洲，在每个城市只吃当地最好的一顿饭。|Seven continents in nine days, one great meal in each city.'], ['lt_island', '包下私人海岛度假一个月|A Month on a Private Island', '🏝️', 6e7, '整座岛只有你和你想见的人。|The whole island is yours and whoever you invite.'], ['lt_yacht', '超级游艇环游世界|Superyacht Voyage', '⛵', 8e7, '船在地中海、加勒比和南太平洋之间慢慢漂过一整年。|The yacht drifts for a year between the Mediterranean, the Caribbean and the South Pacific.']];
  G.ACT_CATS.push({ id: 'luxtravel', n: '环游天下|Globetrotting', i: '🧭', items: TRIPS.map(function (t) { return { id: t[0], n: t[1], i: t[2], e: 25, $: t[3], if: function () { var p = P(); return p.age >= 18 && !p.jail && p.money >= G.$(t[3]) * 1.5 && S().year !== p.flags.ltY; }, run: async function (a) {
    var p = P(); if (!(await G.UI.confirm(G.L(a.n), G.L('这趟旅行要花{m}，一年只能去一次。|This trip costs {m}; once a year at most.', { m: G.M(G.$(t[3])) })))) return 'cancel';
    if (!G.pay(G.$(t[3]))) return 'cancel'; p.flags.ltY = S().year; p.flags.trips = (p.flags.trips || 0) + 1;
    G.addStat('happy', 12); G.addStat('stress', -10); G.addStat('health', 2); G.addStat('fame', 1);
    var x = '', r = Math.random();
    if (r < .3) { var c = N.make({ rel: 'contact', age: G.ri(30, 70), tags: ['rich'], aff: 55 }); x = G.L('旅途中你结识了{n}。|On the way you befriended {n}.', { n: c.name }); }
    else if (r < .4) { var g = G.$(G.ri(5, 30) * 1e4); G.addMoney(g); x = G.L('你在旅途中谈成了一笔小生意，赚了{m}。|You closed a small deal along the way and made {m}.', { m: G.M(g) }); }
    if (p.flags.trips === 5) { G.major('旅行天涯人|A citizen of the world'); x += G.L('你已经去过很多地方，人们开始叫你“旅行天涯人”。|You have been so many places that people call you a world traveller.'); }
    return G.result(a.n, G.L(t[4]) + ' ' + x, null, [], a.i); } }; }) });

  /* ---------- more careers ---------- */
  var J = function (id, n, r, pay, extra) { var o = { id: id, n: n, r: r.split(','), pay: pay, deg: 0, st: 3, cat: 'svc' }; for (var k in extra) o[k] = extra[k]; return o; };
  [J('j_travelblog', '旅行博主|Travel Blogger', '素人博主|New Blogger,签约博主|Signed Blogger,百万粉旅行达人|Million-Follower Traveller', [20000, 60000, 240000], { cat: 'media' }),
   J('j_captain', '游艇船长|Yacht Captain', '大副|First Mate,船长|Captain,超级游艇船长|Superyacht Captain', [38000, 90000, 200000], { cat: 'svc' }),
   J('j_sommelier', '品酒师|Sommelier', '助理侍酒师|Junior Sommelier,首席侍酒师|Head Sommelier,酒庄顾问|Estate Adviser', [30000, 62000, 150000], { cat: 'svc' }),
   J('j_esports', '职业电竞选手|Pro Esports Player', '青训队员|Academy Player,主力选手|Starter,联盟明星|League Star', [24000, 150000, 900000], { cat: 'media', maxAge: 32 }),
   J('j_director', '导演|Film Director', '场记|Script Supervisor,副导演|Assistant Director,知名导演|Renowned Director', [26000, 80000, 600000], { cat: 'media' }),
   J('j_chef', '主厨|Chef', '帮厨|Commis,厨师长|Head Chef,米其林主厨|Michelin Chef', [28000, 70000, 220000], { cat: 'svc' }),
   J('j_guide', '登山向导|Mountain Guide', '助理向导|Assistant Guide,高级向导|Senior Guide,珠峰向导队长|Everest Team Leader', [26000, 60000, 140000], { cat: 'svc' }),
   J('j_diver', '潜水教练|Diving Instructor', '助理教练|Assistant Instructor,潜水教练|Instructor,潜水学校创始人|Dive School Owner', [22000, 46000, 110000], { cat: 'svc' }),
   J('j_attendant', '空乘|Flight Attendant', '实习乘务员|Trainee,乘务员|Attendant,乘务长|Cabin Chief', [32000, 52000, 90000], { cat: 'svc', maxAge: 45 }),
   J('j_photog', '旅行摄影师|Travel Photographer', '助理摄影师|Assistant,签约摄影师|Staff Photographer,国家地理摄影师|Magazine Photographer', [24000, 56000, 150000], { cat: 'media' })
  ].forEach(function (j) { if (!G.JOB[j.id]) { G.JOBS.push(j); G.JOB[j.id] = j; } });

  /* ---------- yearly hook ---------- */
  var mt = G.money.tick;
  G.money.tick = function (Q) {
    var r = mt.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    fixSur();
    var f = p.flags;
    if (f.redEmiDone && S().year - f.redEmiDone === 1 && !f.redEmiAfter && Q) { f.redEmiAfter = 1; Q.push({ id: 'red_emi_after' }); }
    (p.honors || []).forEach(function (h) { G.addStat('fame', 1); });
    if (p.honors && p.honors.length && Q && G.ch(.1 * p.honors.length)) { G.addMoney(G.$(G.ri(1, 8) * 1e4)); G.log('你的荣誉头衔带来了一场受邀演讲，酬金可观。|Your honours brought an invited lecture with a handsome fee.'); }
    return r;
  };
})();
