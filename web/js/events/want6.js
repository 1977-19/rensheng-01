/* 金额无上限且不会归零、霸总/千金风名字、治国性格测试、朝鲜擅自移民、军校功绩、买不起也能领证 */
(function () {
  'use strict';
  var N = G.N;
  function P() { return G.S.p; }
  function zh(s) { return String(s).split('|')[0]; }

  /* ---------- money: no practical ceiling, and a broken number never wipes the balance ---------- */
  var TOP = 1e300;
  function guard() {
    var p = G.S && G.S.p; if (!p) return;
    var d = Object.getOwnPropertyDescriptor(p, 'money');
    if (d && d.get) return;
    var v = typeof p.money === 'number' && !isNaN(p.money) ? p.money : (Number(String(p.money).replace(/[^0-9.\-]/g,'')) || 0);
    function clamp(x) { return Math.max(-TOP, Math.min(TOP, x)); }
    v = clamp(v);
    Object.defineProperty(p, 'money', { enumerable: true, configurable: true,
      get: function () { return v; },
      set: function (x) { var n = typeof x === 'number' ? x : Number(String(x).replace(/[^0-9.\-]/g,'')); if (!isNaN(n)) v = clamp(n); } });
  }
  G.on('change', guard); G.on('yearend', guard);
  var add0 = G.addMoney; G.addMoney = function (n) { guard(); return add0.apply(this, arguments); };
  var up0 = G.ageUp; if (up0) G.ageUp = function () { guard(); return up0.apply(this, arguments); };

  /* ---------- names ---------- */
  var M = ('辰夜 景琛 墨寒 时宴 司珩 砚舟 凛川 宴清 靳言 承泽 廷深 斯年 北宸 沉渊 聿怀 凌霄 君屹 翊宸 修远 云深 ' +
    '寒川 慕白 清晏 长风 景行 亦寒 子衿 怀瑾 瑾瑜 霆琛 煜城 泽言 南洲 西爵 知珩 书珩 临渊 望舒 子渊 逸尘').split(' ');
  var F = ('清欢 知意 南栀 晚宁 沐颜 若曦 书瑶 听澜 月初 星晚 云舒 念卿 明珠 锦书 初晓 微澜 黎初 晚棠 昭昭 令仪 ' +
    '舒窈 清婉 琼华 瑶光 绾绾 倾城 知鸢 疏影 语棠 时微 南笙 安歌 姝妤 玥然 映雪 婳祎 芷若 洛璃 九歌 扶摇').split(' ');
  var PY = {};
  ('辰chen 夜ye 景jing 琛chen 墨mo 寒han 时shi 宴yan 司si 珩heng 砚yan 舟zhou 凛lin 川chuan 清qing 靳jin 言yan 承cheng 泽ze 廷ting 深shen 斯si 年nian 北bei 宸chen 沉chen 渊yuan 聿yu 怀huai 凌ling 霄xiao 君jun 屹yi 翊yi 修xiu 远yuan 云yun 慕mu 白bai 晏yan 长chang 风feng 行xing 亦yi 子zi 衿jin 瑾jin 瑜yu 霆ting 煜yu 城cheng 南nan 洲zhou 西xi 爵jue 知zhi 书shu 临lin 望wang 舒shu 逸yi 尘chen ' +
    '欢huan 意yi 栀zhi 晚wan 宁ning 沐mu 颜yan 若ruo 曦xi 瑶yao 听ting 澜lan 月yue 初chu 星xing 念nian 卿qing 明ming 珠zhu 锦jin 晓xiao 微wei 黎li 棠tang 昭zhao 令ling 仪yi 窈yao 婉wan 琼qiong 华hua 光guang 绾wan 倾qing 鸢yuan 疏shu 影ying 语yu 笙sheng 安an 歌ge 姝shu 妤yu 玥yue 然ran 映ying 雪xue 婳hua 祎yi 芷zhi 洛luo 璃li 九jiu 扶fu 摇yao')
    .split(' ').forEach(function (x) { PY[x[0]] = x.slice(1); });
  function full(z) { var e = z.split('').map(function (c) { return PY[c] || ''; }).join(''); return z + '|' + e.charAt(0).toUpperCase() + e.slice(1); }
  G.fancyGiven = function (g, n) { return G.shuffle((g === 'f' ? F : M).slice()).slice(0, n).map(full); };
  var gg0 = G.genGiven;
  G.genGiven = function (cul, g, by) {
    if (cul === 'cn' && (!by || by >= 1985) && G.ch(.9)) return full(G.pick(g === 'f' ? F : M));
    return gg0.apply(this, arguments);
  };
  var ns0 = G.nameSeries;
  G.nameSeries = function (cul, sur, g) {
    if (cul !== 'cn') return ns0.apply(this, arguments);
    return G.fancyGiven(g, 9).map(function (x) { return G.mkName(cul, sur, x, g); });
  };

  /* ---------- 治国性格测试: replaces the armed uprising ---------- */
  function ruler() { var p = P(); return !!(p.usurper || p.flags.monarch || (G.isRuler && G.isRuler())); }
  // each answer: [text, democracy, militarism, welfare, sense of duty]
  var Q = [
    ['大臣们对一项新政吵成一团，你会？|Your ministers are split over a new policy. You…', [['让议会投票决定|Let an assembly vote', 2, 0, 0, 1], ['听完各方，自己拍板并负责|Hear everyone, decide, and own it', -1, 0, 0, 2], ['谁反对就换掉谁|Replace whoever objects', -2, 1, 0, 0]]],
    ['邻国在边境陈兵，你会？|A neighbour masses troops at the border. You…', [['扩军备战，先发制人|Arm up and strike first', -1, 2, -1, 1], ['加强防御，同时谈判|Fortify and negotiate', 0, 0, 1, 2], ['找借口躲开，让别人处理|Find a way to let others handle it', 0, -1, 0, -1]]],
    ['国库多出一大笔钱，先花在哪？|The treasury has a surplus. Spend it on…', [['军队和军工|The army and arms industry', 0, 2, -1, 0], ['学校和医院|Schools and hospitals', 1, -1, 2, 1], ['修一座气派的宫殿|A splendid new palace', -1, 0, -2, -1]]],
    ['报纸骂你决策失误，你会？|A newspaper attacks your decision. You…', [['公开回应，有错就改|Answer openly and fix mistakes', 2, 0, 1, 2], ['查封报社|Shut the paper down', -2, 1, -1, 0], ['假装没看见|Pretend not to see it', 0, 0, 0, -1]]],
    ['大灾之年，百姓缺粮，你会？|Disaster brings famine. You…', [['开仓放粮，亲自去灾区|Open the granaries and go there yourself', 0, 0, 2, 2], ['让地方自己想办法|Leave it to local officials', 1, 0, -1, -1], ['军管灾区，严防闹事|Put the region under martial law', -2, 2, 0, 0]]],
    ['你认为权力应该？|Power should be…', [['受法律和选举约束|Bound by law and elections', 2, -1, 0, 1], ['集中在贤明的人手里|Held by a wise ruler', -2, 0, 1, 1], ['靠实力说话|Decided by strength', -2, 2, -1, 0]]],
    ['功臣的儿子犯了重罪，你会？|A hero\'s son commits a grave crime. You…', [['依法处理，一视同仁|Apply the law equally', 1, 0, 1, 2], ['看在功臣份上从轻|Go easy for his father\'s sake', -1, 0, -1, -1], ['重罚立威|Make a harsh example', -1, 1, 0, 1]]],
    ['你最想在史书上留下什么？|What should history remember?', [['开疆拓土|Conquests', -1, 2, -1, 1], ['百姓安居乐业|A people living well', 1, -1, 2, 1], ['一生逍遥快活|A life of pleasure', 0, 0, -1, -2]]]
  ];
  async function test(a) {
    var p = P(), s = [0, 0, 0, 0];
    for (var i = 0; i < Q.length; i++) {
      var j = await G.UI.pick({ title: G.L('治国测试 {i}/{n}|Test of Rule {i}/{n}', { i: i + 1, n: Q.length }), text: G.L(Q[i][0]), items: Q[i][1].map(function (o) { return { t: o[0] }; }) });
      if (j < 0) return 'cancel';
      for (var k = 0; k < 4; k++) s[k] += Q[i][1][j][k + 1];
    }
    p.flags.kqY = G.S.year;
    var type = s[1] >= 5 ? '军国主义型|Militarist' : s[0] >= 4 ? '民主制度型|Democrat' : s[0] <= -3 && s[2] >= 3 ? '开明专制型|Enlightened autocrat' : s[0] <= -3 ? '威权强人型|Authoritarian' : s[2] >= 5 ? '民生福利型|Welfare-minded' : '稳健中间派|Moderate';
    var bar = '民主 ' + s[0] + ' · 军事 ' + s[1] + ' · 民生 ' + s[2] + ' · 担当 ' + s[3] + '|Democracy ' + s[0] + ' · Military ' + s[1] + ' · Welfare ' + s[2] + ' · Duty ' + s[3];
    var fit = s[3] >= 7 && s[2] >= 2;
    if (fit) {
      p.usurper = p.country; p.flags.monarch = 1; p.flags.crowned = 1; p.coup = null;
      G.addStat('fame', 30); G.addStat('happy', 15);
      G.major('通过治国测试，成为{t}|Passed the test of rule: {t}', { t: G.title() });
    }
    return G.result(a.n, G.join([G.L('你的类型：{t}。|Your type: {t}. ', { t: type }), bar, fit ? G.L('你有担当，也把百姓放在心上——从今天起，你就是这个国家的君主。|You shoulder duty and care for your people. From today you rule this country.') : G.L('你暂时还不适合坐这个位子（需要担当≥7、民生≥2），明年可以再测。|Not suited yet (needs Duty 7+ and Welfare 2+). Try again next year.')], '\n', '\n'), null, [], '👑');
  }
  var title0 = G.title;
  G.title = function () {
    var p = G.S && G.S.p;
    if (p && p.usurper && p.flags.crowned && p.usurper !== 'kp' && p.usurper !== 'jp') return p.g === 'f' ? '女王|Queen' : '国王|King';
    return title0.apply(this, arguments);
  };
  G.ACT_CATS.forEach(function (c) {
    if (c.id !== 'crown') return;
    c.items = c.items.filter(function (it) { return !/^(w_coup_|w_revolt)/.test(it.id); });
    c.items.unshift({ id: 'kq_test', n: '治国性格测试（适合即为君）|Test of Rule', i: '🧭', e: 5, a: [18, 90], if: function () { return !ruler() && !P().jail && P().flags.kqY !== G.S.year; }, run: test });
  });

  /* ---------- North Korea: only the monarch emigrates; anyone else can only try to slip out ---------- */
  G.kpMonarch = ruler;
  G.ACT_CATS.forEach(function (c) {
    var i = (c.items || []).map(function (x) { return x.id; }).indexOf('emigrate');
    if (i < 0) return;
    c.items.splice(i + 1, 0, { id: 'kp_flee', n: '擅自移民（九死一生）|Slip Out Illegally', i: '🌒', e: 30, a: [16, 70], if: function () { return P().country === 'kp' && !ruler() && !P().jail; }, run: async function (a) {
      var cs = G.CLIST.filter(function (x) { return x !== 'kp' && G.C[x]; });
      var j = await G.UI.pick({ title: G.L('逃往哪里|Where To'), text: G.L('成功的机会只有百分之五左右。失败会被处死或关进监狱。|The chance is about 5%. Failure means execution or prison.'), items: cs.map(function (x) { return { t: G.C[x].n, icon: G.C[x].flag }; }) });
      if (j < 0) return 'cancel';
      if (G.ch(.055)) {
        P().flags.kpFled = 1; G.kpEscape(cs[j]);
        G.major('逃出朝鲜|Escaped North Korea');
        return G.result(a.n, '你九死一生，终于到了{c}。|Against all odds you reached {c}.', { c: G.C[cs[j]].n }, [], '🌒');
      }
      if (G.ch(.5)) { G.die('越境被捕后遭处决|Executed for trying to leave'); return G.result(a.n, '你在边境被抓住，被处死了。|You were caught at the border and executed.', null, [], '🕯️'); }
      G.crime.jail(G.ri(5, 15), '非法越境|Illegal border crossing');
      return G.result(a.n, '你在边境被抓住，关进了监狱。|You were caught at the border and imprisoned.', null, [], '⛓️');
    } });
  });

  /* ---------- academy cadets always have a merit record ---------- */
  function cadetFix() {
    var p = G.S && G.S.p, e = p && p.edu;
    if (!e || e.stage !== 'uni' || p.mil) return;
    var school = zh(e.school || '');
    var isAcad = e.spec === 'mil' || e.major === 'mil' || (G.milAcademies ? G.milAcademies(p.country) : []).some(function (u) { return zh(u.n) === school; }) || /国防|军事学院|军官|陆军|海军|空军/.test(school);
    if (!isAcad) return;
    e.spec = 'mil';
    if (!p.cadet) p.cadet = { acad: e.school, merit: 0, br: null, y0: G.S.year, lead: 0 };
  }
  G.on('change', cadetFix); G.on('yearend', cadetFix);
  var admit0 = G.school.admit;
  G.school.admit = function () { var r = admit0.apply(this, arguments); cadetFix(); return r; };

  /* ---------- a wedding can always at least be registered ---------- */
  var pick0;
  var marry0 = G.love.marry;
  G.love.marry = async function (n) {
    guard();
    pick0 = G.UI.pick;
    var mine = G.UI.pick = function (o) {
      if (o.items && G.WEDDING && o.items.length === G.WEDDING.length && o.items[0].dis) o.items[0] = Object.assign({}, o.items[0], { dis: false });
      return pick0.apply(this, arguments);
    };
    try { return await marry0.apply(this, arguments); }
    finally { if (G.UI.pick === mine) G.UI.pick = pick0; }
  };
})();
