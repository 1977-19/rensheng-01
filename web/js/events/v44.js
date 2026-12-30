/* v44 — 修复“每年自动执行”被清空（训练/学习/工作/拍马屁等）、红二代从军高起点、军校功绩只来自泡图书馆、
   按财富倍数雇保镖暗杀、继承人考核（自愿报名/指定/限性别）、环球旅居·天涯旅人。 */
(function () {
  'use strict';
  var N = G.N, H = G.EH, O = H.O;
  var S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function unit() { return G.$(1) || 1; }
  function fxOf(c) { var x = G.C && G.C[c || (P() && P().country)]; return (x && x.fx) || 1; }
  function myNW() { try { return G.netWorth(); } catch (e) { return P().money || 0; } }
  function myUSD() { return myNW() / unit(); }
  function wUSD(n) { return Math.max(1, (n.wealth || 0) / (unit() * fxOf(n.c || P().country) / fxOf(P().country))); }
  function ratio(n) { return myUSD() / Math.max(wUSD(n), 1000); }
  function ageOf(n) { return N.age(n); }
  function note(s, prm) { try { G.log(s, prm); } catch (e) { } }
  function kids() { return N.rel('child').filter(function (k) { return k.alive; }); }
  var V = G.v44 = {};

  /* ================= 0. 每年自动执行：别再被误清 ================= */
  // want18.cleanAutos 只保留“活动分类”里的行动，于是训练、工作、拍马屁、学习这些行动每年都被清掉。
  function allActs() { var L = []; try { L = L.concat(G.lifeActs() || []); } catch (e) { } (G.ACT_CATS || []).forEach(function (c) { L = L.concat(c.items || []); }); return L; }
  var NOAUTO = /quit|resign|retire|discharge|sell|divorce|breakup|abdicate|emigrate|crime|steal|rob|kill|escape|marry|wed|propose|baby/;
  var mt0 = G.money.tick;
  G.money.tick = function () {
    var p0 = P(), keep = ((p0 && p0.autoActs) || []).slice();
    var r = mt0.apply(this, arguments), p = P();
    try {
      if (p && keep.length) {
        p.autoActs = p.autoActs || []; var L = allActs();
        keep.forEach(function (x) {
          if (p.autoActs.some(function (y) { return y.id === x.id; }) || NOAUTO.test(x.id)) return;
          var a = L.filter(function (z) { return z && z.id === x.id; })[0];
          if (a && a.e > 0 && ((G.isWorkAct && G.isWorkAct(a)) || (G.isRepeatAct && G.isRepeatAct(a)))) p.autoActs.push(x);
        });
      }
    } catch (e) { }
    return r;
  };

  /* ================= 1. 红二代从军：不再从少尉/中尉起步 ================= */
  function isRed(p) {
    if (!p) return false;
    try { if (G.isRedKid && G.isRedKid(p)) return true; } catch (e) { }
    if (p.origin === 'red' || (p.flags && (p.flags.redLine || p.flags.redPath || p.flags.govfam))) return true;
    return N.all(function (n) { return (n.rel === 'father' || n.rel === 'mother') && (n.tags || []).indexOf('red') >= 0; }).length > 0;
  }
  V.isRed = isRed;
  function redStart(rank) {
    var p = P(), m = p.mil; if (!m || !isRed(p) || m.red) return;
    p.flags.redLine = 1; m.red = 1; m.off = true; m.rank = Math.max(m.rank || 0, rank); m.merit = Math.max(m.merit || 0, 30 + m.rank * 8); m.acad = 1;
    note('家里早已打过招呼：你以{r}军衔起步，不必从最底层熬起。|The family had made a call: you start as a {r}, skipping the bottom rungs.', { r: G.MIL.off[m.rank] });
  }
  var ML = G.mil;
  var com0 = ML.commission, enl0 = ML.enlist, tick0 = ML.tick;
  ML.commission = function () { var r = com0.apply(this, arguments); try { redStart(3); } catch (e) { } return r; };      // 军校毕业：少校起步
  ML.enlist = function () { var r = enl0.apply(this, arguments); try { var p = P(); if (isRed(p) && p.mil && !p.mil.cons) redStart(2); } catch (e) { } return r; };  // 入伍：直接上尉
  ML.tick = function (Q) {
    var m = P() && P().mil;
    if (m && m.red && m.off && m.rank < G.MIL.off.length - 1) { m.yr = (m.yr || 0) + 1; m.merit = (m.merit || 0) + 3; }   // 红二代晋升更快
    return tick0.apply(this, arguments);
  };

  /* ================= 2. 军校功绩：只剩“泡图书馆” ================= */
  function lock(c) {
    if (!c) return;
    var d = Object.getOwnPropertyDescriptor(c, 'merit'); if (d && d.get) return;
    c._lib = c._lib != null ? c._lib : Math.max(0, Math.min(c.merit || 0, 10));
    Object.defineProperty(c, 'merit', { enumerable: true, configurable: true, get: function () { return this._lib; }, set: function () { } });
  }
  (function () {
    var cat = (G.ACT_CATS || []).filter(function (c) { return c.id === 'cadet'; })[0];
    if (cat) cat.items = cat.items.filter(function (a) { return ['cd_train', 'cd_exercise', 'cd_lead'].indexOf(a.id) < 0; });
    var lists = [G.ACT_UNI || []].concat((G.ACT_CATS || []).map(function (c) { return c.items || []; }));
    lists.forEach(function (items) {
      (items || []).forEach(function (a) {
        if (a.id !== 'ustudy' || a._v43) return; a._v43 = 1; var r0 = a.run;
        a.run = function () {
          var p = P(), cad = p.cadet && p.edu && p.edu.spec === 'mil';
          var r = r0.apply(this, arguments);
          if (cad) { lock(p.cadet); var g = G.ri(5, 9) + (((p.st && p.st.smarts || 50) > 70) ? 2 : 0); p.cadet._lib += g; note('泡图书馆研读战史与战术，学员功绩 +{g}。|Library study of military history and tactics: cadet merit +{g}.', { g: g }); }
          return r;
        };
      });
    });
  })();

  /* ================= 4. 环球旅居 · 天涯旅人（名誉头衔，每年烧钱旅行） ================= */
  var TIERS = [
    { n: '周游列国·长期旅居|Global Nomad', usd: 3e6, k: [3, 5], fame: 1 },
    { n: '私人飞机与游艇环游|Private Jet & Yacht Tour', usd: 12e6, k: [5, 8], fame: 2 },
    { n: '极限远征·深海与太空|Extreme Expeditions: Deep Sea & Space', usd: 40e6, k: [6, 10], fame: 3 }
  ];
  var DEST = '冰岛|Iceland,挪威峡湾|Norwegian Fjords,摩纳哥|Monaco,马尔代夫|Maldives,迪拜沙漠|Dubai Desert,摩洛哥撒哈拉|Moroccan Sahara,巴塔哥尼亚|Patagonia,复活节岛|Easter Island,南极半岛|Antarctic Peninsula,北极斯瓦尔巴|Svalbard,日本京都|Kyoto,不丹|Bhutan,新西兰峡湾|Fiordland,塞舌尔|Seychelles,大溪地|Tahiti,马丘比丘|Machu Picchu,开普敦|Cape Town,伊斯坦布尔|Istanbul,托斯卡纳|Tuscany,圣托里尼|Santorini,蒙特卡洛赛道|Monte Carlo Circuit,阿尔卑斯滑雪场|Alpine Resorts,澳洲大堡礁|Great Barrier Reef,肯尼亚草原|Kenyan Savanna,坦桑尼亚乞力马扎罗|Kilimanjaro,埃及金字塔|Pyramids,约旦佩特拉|Petra,印度喀拉拉|Kerala,斯里兰卡|Sri Lanka,巴厘岛|Bali,马达加斯加|Madagascar,加拉帕戈斯|Galápagos,亚马孙雨林|Amazon,阿拉斯加|Alaska,格陵兰|Greenland,巴哈马|Bahamas,蒙古草原|Mongolian Steppe,西藏|Tibet,贝加尔湖|Lake Baikal,爱琴海游艇|Aegean Yacht,威尼斯|Venice,巴黎时装周|Paris Fashion Week,拉斯维加斯|Las Vegas,吴哥窟|Angkor Wat,塔斯马尼亚|Tasmania,斐济|Fiji,瑞士日内瓦湖疗养院|Lake Geneva Clinic,马里亚纳海沟|Mariana Trench,近地轨道|Low Earth Orbit,拉普兰极光|Lapland Aurora,秘鲁彩虹山|Rainbow Mountain,乌尤尼盐湖|Salar de Uyuni,里约狂欢节|Rio Carnival,慕尼黑啤酒节|Oktoberfest'.split(',');
  var TITLES = [[15, '旅行家|Seasoned Traveller'], [30, '环球旅人|Globetrotter'], [50, '天涯旅人|Wanderer of the World']];
  function w() { var p = P(); p.v43 = p.v43 || { tier: -1, seen: {}, n: 0, yrs: 0, title: '' }; return p.v43; }
  V.title = function () { var t = w().title; return t || ''; };
  V.join = async function (a) {
    var p = P(), s = w(), items = TIERS.map(function (t) { return { t: G.L(t.n), icon: ['🧳', '🛩️', '🚀'][TIERS.indexOf(t)], sub: G.L('每年约 {m}|~{m} per year', { m: G.M(G.$(t.usd)) }), dis: myUSD() < t.usd * 2 }; });
    if (s.tier >= 0) items.push({ t: G.L('结束旅居，回归日常|Stop travelling'), icon: '🏠' });
    var i = await G.UI.pick({ title: G.L('环球旅居·天涯旅人|World Wanderer'), text: G.L('每年花一大笔钱周游世界：南极的蓝冰跑道、马尔代夫的水上别墅、深海与太空……去过的地方越多，越接近“天涯旅人”的名誉头衔。已去过 {n} 处{t}。|Spend a fortune each year roaming the globe: Antarctic blue-ice runways, Maldivian overwater villas, deep sea and orbit… The more places you visit, the closer you get to the honorary title “Wanderer of the World”. Visited: {n}{t}.', { n: s.n, t: s.title ? G.L('（现有头衔：{x}）|(title: {x})', { x: s.title.split('|')[0] }) : '' }), items: items });
    if (i < 0) return 'cancel';
    if (i >= TIERS.length) { s.tier = -1; return G.result(a.n, '你把行李箱放回了衣柜。这些年走过的地方，已经写进了你的人生。|You put the suitcase back in the wardrobe. The places you have been are already part of your life.', {}, [], '🏠'); }
    s.tier = i; return G.result(a.n, '你让助理订下了第一站的机票。从今年起，每年的旅居预算 {m} 会自动划出。|Your assistant books the first flight. From this year on, {m} a year is set aside for travel.', { m: G.M(G.$(TIERS[i].usd)) }, [], '🧳');
  };
  (function () {
    (G.ACT_CATS || []).forEach(function (cat) {
      if (cat.id !== 'luxtravel' || cat.items.some(function (x) { return x.id === 'v43_globe'; })) return;
      cat.items.push({ id: 'v43_globe', n: '环球旅居·天涯旅人|World Wanderer', i: '🌍', e: 5, a: [18, 120], if: function () { return myUSD() >= 6e6 || w().tier >= 0; }, run: V.join });
    });
  })();
  var STORIES = [
    ['私人飞机降落在南极的蓝冰跑道上，你在零下三十度的风里喝了一杯热巧克力。|Your jet touched down on an Antarctic blue-ice runway and you sipped hot chocolate in minus-thirty wind.', 3],
    ['摩洛哥沙漠里的“受控探险”：向导、追踪器和撤离预案，都在你看不到的地方运转。|A “controlled adventure” in the Moroccan desert: guides, trackers and evacuation plans humming unseen.', 2],
    ['日内瓦湖畔的疗养院里，你一边体检一边看雪山，医生说你的指标比去年好。|At a Lake Geneva clinic you got a check-up with a view of the Alps; the doctor said your numbers beat last year\'s.', 1],
    ['你包下了一座希腊小岛上的整家酒店，只为在日落时喝一杯酒。|You booked out a whole hotel on a Greek island just for one sunset drink.', 2],
    ['在蒙特卡洛，你站在赛道边的包厢里，引擎声震得香槟杯嗡嗡响。|At Monte Carlo you stood in a trackside box while engines made the champagne glasses hum.', 2],
    ['你在冰岛追了三个晚上的极光，最后一晚，整片天空都是绿的。|You chased the aurora for three nights in Iceland; on the last, the whole sky turned green.', 2],
    ['在肯尼亚的草原上，你坐着热气球看角马迁徙，吵吵闹闹的世界忽然安静了。|Over the Kenyan savanna in a balloon you watched the wildebeest migration; the noisy world went quiet.', 2],
    ['你在京都的小巷里迷了路，误打误撞走进一家只有八个座位的怀石料理店。|You got lost in Kyoto and stumbled into an eight-seat kaiseki restaurant.', 1]
  ];
  G.evs([{
    id: 'v43_trip', sys: 1, title: '旅途中的意外|On the Road', icon: '🧭',
    t: '{s}\n\n就在这时，一个机会摆在了你面前：当地向导神秘地说，有一条“不在地图上的路线”。|{s}\n\nThen an opportunity appears: a local guide whispers of a “route that isn\'t on the map”.',
    prep: function (c) { var s = w(); if (s.tier < 0) return false; c.prm.s = G.pick(STORIES)[0]; return true; },
    o: [
      O('冒险走一趟|Take the unmapped route', function (c) { if (G.ch(.7)) { c.add('happy', 9); c.add('fame', 3); return '那是你这辈子最难忘的一天。你拍下的照片，被一家杂志买走了封面。|It was the most memorable day of your life; a magazine bought your photo for its cover.'; } c.add('health', -12); c.pay(c.$(50000)); return '路线在半途塌方，你被直升机救了出来。账单不小，但故事很精彩。|A section collapsed halfway and a helicopter pulled you out. Hefty bill, great story.'; }),
      O('稳稳享受|Stay comfortable', function (c) { c.add('happy', 5); c.add('stress', -6); return '你在酒店露台上睡了一个漫长的午觉。有时候，什么都不做才是最奢侈的。|You napped long on the hotel terrace. Sometimes doing nothing is the real luxury.'; }),
      O('拍成vlog发出去|Turn it into a vlog', function (c) { c.add('fame', 4); if (G.ch(.4)) { c.money(c.$(300000)); return '视频火了，三个品牌方来谈合作。|The video blew up and three brands came knocking.'; } return '播放量一般，但评论区都在羡慕。|Modest views, but the comments are green with envy.'; })
    ]
  }]);
  var wt = G.world.tick;
  G.world.tick = function (Q) {
    var r = wt.apply(this, arguments), p = P();
    try {
      if (!p || p.jail) return r;
      var s = p.v43; if (s && s.tier >= 0) {
        var t = TIERS[s.tier], cost = G.$(t.usd * G.rf(.85, 1.2));
        if (!G.pay(cost)) { note('旅居的预算这一年没能凑齐，行程暂停。|You could not cover this year\'s travel budget; the trip is paused.'); s.tier = -1; }
        else {
          var k = G.ri(t.k[0], t.k[1]), got = [], tries = 0; while (got.length < k && tries++ < 40) { var d = G.pick(DEST); if (!s.seen[d]) { s.seen[d] = 1; s.n++; got.push(d.split('|')[0]); } }
          s.yrs++; G.addStat('happy', 6 + t.fame); G.addStat('stress', -6); G.addStat('fame', t.fame);
          note('这一年你的足迹遍布：{p}。旅居开销 {m}。（累计 {n} 处）|This year you wandered through: {p}. Travel cost {m}. ({n} places so far)', { p: got.length ? got.join('、') : '故地重游', m: G.M(cost), n: s.n });
          for (var i = TITLES.length - 1; i >= 0; i--) if (s.n >= TITLES[i][0]) { if (s.title !== TITLES[i][1]) { s.title = TITLES[i][1]; G.major('你获得了名誉头衔“{t}”（足迹 {n} 处）|You earned the honorary title “{t}” ({n} places)', { t: s.title.split('|')[0], n: s.n }); } break; }
          if (G.ch(.4)) Q.push({ id: 'v43_trip' });
        }
      }
      if (isRed(p)) p.flags.redLine = 1;
    } catch (e) { }
    return r;
  };

  /* ================= 5. 继承人考核 2.0：自愿报名 / 我来指定 / 按要求；可限男或女 ================= */
  function score(k, w) { return (k.smarts || 50) * w.smarts + (k.eq || 50) * w.eq + (k.looks || 50) * w.looks + (k.drive || 50) * w.drive + ((k.aff || 50) - 50) * w.loyal + (k.volunteer ? 8 : 0) - (k.spoil || 0) * 6 + G.ri(-14, 14); }
  async function heirTest(a) {
    var p = P(), cand = N.rel('child', 'grandchild').filter(function (k) { return k.alive && ageOf(k) >= 14; });
    if (!cand.length) return '你还没有年满14岁的子孙可以考核。|No descendant is old enough (14+).';
    var gi = await G.UI.pick({ title: G.L('继承人考核：资格|Heir Assessment: Eligibility'), text: G.L('是否限制参加者的性别？（只限本次考核，不影响遗嘱）|Restrict candidates by gender? (This exam only — your will is unaffected.)'), items: [{ t: G.L('不限|No restriction'), icon: '⚖️' }, { t: G.L('只限男性|Men only'), icon: '👦' }, { t: G.L('只限女性|Women only'), icon: '👧' }] });
    if (gi < 0) return 'cancel';
    if (gi === 1) cand = cand.filter(function (k) { return k.g === 'm'; }); if (gi === 2) cand = cand.filter(function (k) { return k.g === 'f'; });
    if (!cand.length) return '符合条件的人一个也没有。|Nobody meets that requirement.';
    var wi = await G.UI.pick({ title: G.L('参加者怎么定？|Who sits the exam?'), text: G.L('{n}人符合条件。|{n} eligible.', { n: cand.length }), items: [{ t: G.L('开放自愿报名|Open sign-up'), icon: '📝', sub: G.L('想争的人自己来，野心大的更积极|The ambitious volunteer') }, { t: G.L('我来指定名单|I choose the list'), icon: '👆' }, { t: G.L('符合条件者全部参加|All eligible'), icon: '👥' }] });
    if (wi < 0) return 'cancel';
    var chosen = [];
    if (wi === 0) { cand.forEach(function (k) { if (G.ch(.3 + ((k.drive || 50) - 50) / 160 + ((k.aff || 50) - 50) / 300)) { k.volunteer = 1; chosen.push(k); } }); if (!chosen.length) { var b = cand.slice().sort(function (x, y) { return (y.drive || 50) - (x.drive || 50); })[0]; b.volunteer = 1; chosen.push(b); } }
    else if (wi === 1) { var left = cand.slice(); while (left.length) { var j = await G.UI.pick({ title: G.L('点名参加者|Pick a participant'), text: G.L('已选{n}人。|{n} chosen.', { n: chosen.length }), items: left.map(function (k) { return { t: k.name + ' (' + ageOf(k) + ')', icon: k.g === 'm' ? '👦' : '👧' }; }).concat(chosen.length ? [{ t: G.L('选好了|Done'), icon: '✅' }] : []) }); if (j < 0) { if (chosen.length) break; return 'cancel'; } if (j >= left.length) break; chosen.push(left.splice(j, 1)[0]); } }
    else chosen = cand.slice();
    if (!chosen.length) return 'cancel';
    var qi = await G.UI.pick({ title: G.L('考核重点|Focus'), text: G.L('你最看重什么？|What matters most to you?'), items: [{ t: G.L('经营头脑|Business sense'), icon: '📈' }, { t: G.L('情商与人脉|People skills'), icon: '🤝' }, { t: G.L('忠诚与孝心|Loyalty'), icon: '❤️' }, { t: G.L('野心与魄力|Drive'), icon: '🔥' }] });
    if (qi < 0) return 'cancel';
    var w = [{ smarts: 1.2, eq: .5, looks: .1, drive: .5, loyal: .2 }, { smarts: .5, eq: 1.2, looks: .3, drive: .4, loyal: .3 }, { smarts: .4, eq: .6, looks: .1, drive: .2, loyal: 1.2 }, { smarts: .6, eq: .4, looks: .1, drive: 1.2, loyal: .2 }][qi];
    var rk = chosen.map(function (k) { return { k: k, s: score(k, w) }; }).sort(function (x, y) { return y.s - x.s; });
    G.dStart(); var win = rk[0].k;
    chosen.forEach(function (k) { k.volunteer = 0; if (k !== win) { N.addAff(k, k.g === win.g ? -4 : -8); k.spoil = Math.max(0, (k.spoil || 0)); } });
    N.rel('child', 'grandchild').forEach(function (k) { delete k.heir; }); win.heir = 1; win.heirExamWin = 1; N.addAff(win, 15); p.flags.heirTest = S().year;
    var lines = rk.map(function (x, i) { return (i + 1) + '. ' + x.k.name + '  ' + Math.round(x.s); }).join('\n');
    return G.result(G.L('继承人考核结果|Heir Assessment Results'), G.L('参加者{n}人。\n{l}\n\n{w}胜出，成为你的继承人。|{n} took part.\n{l}\n\n{w} won and is now your heir.', { n: chosen.length, l: lines, w: win.name }), {}, G.dEnd(), '🏆');
  }
  (function hookHeir() {
    (G.ACT_CATS || []).forEach(function (cat) { (cat.items || []).forEach(function (it) { if (it.id === 'w_heir') { it.n = '继承人考核|Heir Assessment'; it.if = function () { return myUSD() >= 2e7 && N.rel('child', 'grandchild').some(function (k) { return k.alive && ageOf(k) >= 14; }); }; it.run = function (a) { return heirTest(it); }; } }); });
  })();


})();
