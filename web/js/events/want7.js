/* 多国领导人分别传位、社会主义国家执政剧情、年度要礼物、富二代公益、奢侈品有用、天赋对应出路、几房子女与争宠 */
(function () {
  'use strict';
  var N = G.N;
  function P() { return G.S.p; }
  function zh(s) { return String(s || '').split('|')[0]; }
  function alive() { return N.rel('child').filter(function (k) { return k.alive; }); }
  function countryName(c) { return G.C[c] ? G.C[c].n : c + '|' + c; }
  function seatTitle(c, g) { return zh(countryName(c)) + zh(G.leaderTitle(c, g)) + '|' + String(countryName(c)).split('|').pop() + ' ' + String(G.leaderTitle(c, g)).split('|').pop(); }

  /* ---------- 领导人位置：可以同时坐几个，分别传给不同的孩子 ---------- */
  function seats() {
    var p = P(); p.seats = p.seats || []; p.gave = p.gave || {};
    function add(c, force) { if (!c || p.seats.indexOf(c) >= 0 || (p.gave[c] && !force)) return; delete p.gave[c]; p.seats.push(c); }
    if (p.usurper) add(p.usurper, true);
    if (p.flags.monarch || (G.isRuler && G.isRuler())) add(p.usurper || p.country);
    return p.seats;
  }
  function parentSeats(n) {
    if (n.seats && n.seats.length) return n.seats;
    var j = zh(n.job);
    return /国王|女王|天皇|总统|国家主席|最高领导人|领导人|总理|首相|君主/.test(j) && !/副|前|退|秘书|助理/.test(j) ? [n.c || P().country] : [];
  }
  function leaderParents() { return N.rel('father', 'mother').filter(function (n) { return n.alive && parentSeats(n).length; }); }
  async function handDown(a) {
    var p = P(), L = seats(), kids = alive();
    if (!L.length || !kids.length) { await G.result(a.n, !L.length ? '你现在没有可以传的位置。|You hold no seat to pass on.' : '你还没有孩子，没有人可以接班。|You have no child to succeed you.', null, [], '👑'); return 'cancel'; }
    var i = L.length === 1 ? 0 : await G.UI.pick({ title: G.L('传哪个位置？|Which seat?'), items: L.map(function (c) { return { t: seatTitle(c, p.g), icon: (G.C[c] || {}).flag || '👑' }; }) });
    if (i < 0) return 'cancel';
    var c = L[i], j = await G.UI.pick({ title: G.L('传给谁？|To whom?'), items: kids.map(function (k) { return { t: k.name, sub: G.L('{a}岁 {s}|age {a} {s}', { a: N.age(k), s: (k.seats || []).map(function (x) { return zh(seatTitle(x, k.g)); }).join('、') }) }; }) });
    if (j < 0) return 'cancel';
    var k = kids[j];
    k.seats = (k.seats || []).filter(function (x) { return x !== c; }).concat([c]); k.crown = { c: c }; k.job = seatTitle(c, k.g); k.king = 1; k.reign = 1; N.addAff(k, 15);
    L.splice(i, 1); p.gave[c] = 1;
    if (p.usurper === c || !p.usurper) p.usurper = L[0] || null;
    if (!L.length) { p.flags.monarch = null; p.flags.crowned = 0; p.usurper = null; p.flags.abdicated = G.S.year; }
    G.major('把{t}传给了{n}|Passed {t} to {n}', { t: seatTitle(c, p.g), n: k.name });
    return G.result(a.n, '{n}接过了{t}的位置。|{n} is now {t}.', { n: k.name, t: seatTitle(c, k.g) }, [], '👑');
  }
  async function takeOver(a) {
    var p = P(), list = [];
    leaderParents().forEach(function (n) { parentSeats(n).forEach(function (c) { list.push({ n: n, c: c }); }); });
    var i = await G.UI.pick({ title: G.L('接谁的班？|Succeed whom?'), items: list.map(function (x) { return { t: seatTitle(x.c, p.g), sub: N.relName(x.n) + ' · ' + x.n.name, icon: (G.C[x.c] || {}).flag || '👑' }; }) });
    if (i < 0) return 'cancel';
    var x = list[i];
    if ((x.n.aff || 0) < 40) return G.result(a.n, '{n}还不放心把位置交给你，先把关系处好。|{n} does not trust you enough yet.', { n: x.n.name }, [], '👑');
    seats(); delete p.gave[x.c]; if (p.seats.indexOf(x.c) < 0) p.seats.push(x.c);
    p.usurper = p.usurper || x.c; p.flags.monarch = 1;
    x.n.seats = parentSeats(x.n).filter(function (c) { return c !== x.c; }); if (!x.n.seats.length) x.n.job = '退位的前领导人|Retired leader';
    G.major('接任{t}|Took office: {t}', { t: seatTitle(x.c, p.g) });
    return G.result(a.n, '{n}把{t}的位置传给了你。|{n} passed {t} to you.', { n: x.n.name, t: seatTitle(x.c, p.g) }, [], '👑');
  }
  G.ACT_CATS.forEach(function (c) {
    if (c.id === 'crown') c.items.unshift(
      { id: 'w7_take', n: '请父母把位置传给你|Ask a Parent to Hand Over', i: '🤲', e: 5, a: [14, 110], if: function () { return leaderParents().length > 0; }, run: takeOver },
      { id: 'w7_give', n: '把位置传给孩子|Pass a Seat to a Child', i: '👑', e: 0, a: [16, 130], if: function () { return seats().length > 0 && alive().length > 0; }, run: handDown });
    c.items.forEach(function (it) { if (it.id === 'rg_abdicate') { it.confirm = null; it.run = handDown; } if (it.id === 'w7_give' || it.id === 'w7_take') return; });
  });
  var title0 = G.title;
  G.title = function () {
    var p = G.S && G.S.p;
    if (p && p.seats && p.seats.length > 1) return p.seats.map(function (c) { return zh(seatTitle(c, p.g)); }).join('·') + '|' + p.seats.map(function (c) { return seatTitle(c, p.g).split('|')[1]; }).join(' & ');
    return title0.apply(this, arguments);
  };
  var cont0 = G.life.continueAs;
  G.life.continueAs = function (kid) {
    var s = kid && kid.seats && kid.seats.slice(), r = cont0.apply(this, arguments);
    if (s && s.length) { var p = P(); p.seats = s; p.usurper = s[0]; p.flags.monarch = 1; }
    return r;
  };

  /* ---------- 社会主义国家执政剧情 ---------- */
  var SOC = ['cn', 'kp', 'vn', 'cu', 'la'];
  var RE = [];
  // [countries ('' = all), title, text, [option, happy, fame, money(万美元), result] x2-3]
  function E(cs, t, x, o) {
    var id = 'w7_r' + RE.length; RE.push({ id: id, cs: cs });
    G.evs([{ id: id, sys: 1, title: t, icon: '🏛️', t: x, o: o.map(function (v) {
      return { t: v[0], run: function () { G.addStat('happy', v[1]); G.addStat('fame', v[2]); if (v[3]) G.addMoney(G.$(v[3] * 10000)); return v[4]; } };
    }) }]);
  }
  E('', '五年规划', '新的五年规划草案摆在你桌上，各部门都想多要预算。', [['优先民生', 5, 6, 0, '学校和医院多了起来，老百姓记住了你。'], ['优先重工业和国防', 0, 3, 0, '工厂日夜开工，日子紧了一些。'], ['优先科技', 2, 5, 50, '几个实验室传来好消息。']]);
  E('', '党代会', '代表大会召开，有人私下议论接班问题。', [['做一场长报告稳住人心', 1, 6, 0, '掌声持续了很久。'], ['提拔年轻干部', 3, 3, 0, '队伍换了新面孔，老同志有些不快。']]);
  E('', '盛大阅兵', '周年庆典，要不要办一场阅兵？', [['办，越隆重越好', 6, 10, -200, '受阅方队走过广场，全国都在看直播。'], ['从简，省下钱发补贴', 3, 4, 0, '家家户户多领到一份过节物资。']]);
  E('', '反腐风暴', '一位老部下被查出贪了很多钱。', [['一查到底', -2, 10, 100, '赃款追回国库，官员们收敛了许多。'], ['内部处理', 1, -6, 0, '事情压下去了，但传言没停。']]);
  E('', '特大洪水', '连日暴雨，几个省告急。', [['亲自去一线', -3, 12, -100, '你踩在泥水里的照片传遍全国。'], ['坐镇首都指挥', 0, 2, -100, '救援按部就班地完成了。']]);
  E('', '卫星发射', '火箭就要点火，你去不去现场？', [['到场观礼', 8, 6, -50, '火箭升空，现场一片欢呼。'], ['看电视转播', 2, 1, 0, '发射成功，你打电话慰问了团队。']]);
  E('', '外汇紧张', '进口粮油和药品的外汇快不够了。', [['放开部分外贸和旅游', 2, 4, 150, '游客来了，账面好看多了。'], ['号召节约', -4, -2, 0, '商店门口排起了队。'], ['向友好国家求援', 0, 1, 50, '援助船到港了。']]);
  E('', '住房难题', '年轻人抱怨结婚没有房子。', [['大建保障房', 3, 8, -150, '第一批钥匙发到了新婚夫妇手里。'], ['交给各地自己想办法', 0, -3, 0, '进展很慢。']]);
  E('', '培养接班人', '幕僚提醒你：该让子女熟悉政务了。', [['带孩子一起视察', 7, 2, 0, '孩子看得很认真，回来问了你很多问题。'], ['让孩子过自己的生活', 5, 0, 0, '孩子松了一口气。']]);
  E('', '体育代表团凯旋', '国家队带着金牌回来了。', [['设宴接见并重奖', 7, 5, -30, '冠军们和你合了影。'], ['发一封贺电', 1, 1, 0, '贺电上了头版。']]);
  E('', '邻国国事访问', '邻国领导人来访，晚宴上提出经济合作。', [['签下大单', 3, 5, 200, '港口和公路项目开工了。'], ['只谈友谊不谈钱', 2, 2, 0, '气氛很好，合影很多。']]);
  E('', '网络舆论', '一条批评地方官员的帖子传疯了。', [['公开调查回应', 2, 9, 0, '官员被撤换，评论区一片叫好。'], ['删帖降温', -1, -8, 0, '帖子没了，议论转到了私下。']]);
  E('kp', '大型团体操', '纪念日要办十万人团体操，孩子们已经排练了几个月。', [['亲临观看', 6, 8, -80, '背景板翻出你的名字，全场起立。'], ['缩短排练，让学生回去上课', 2, 4, 0, '家长们悄悄松了口气。']]);
  E('kp', '集市摊贩', '民间集市越办越大，保守派要求关掉。', [['默许并收税', 3, 6, 80, '集市热闹起来，餐桌上多了肉。'], ['全部取缔', -2, -8, 0, '黑市价格飞涨。']]);
  E('kp', '春耕缺化肥', '农业部报告：今年化肥只够一半。', [['拿军费换化肥', 1, 9, -120, '秋收比往年好。'], ['动员城里人下乡', -2, -3, 0, '大家背着工具下了田。']]);
  E('kp', '边境会谈', '南边提议在边境村会谈，讨论离散家庭团聚。', [['亲自出席', 6, 14, 0, '两位白发老人抱在一起，镜头对着你。'], ['派代表去', 0, 2, 0, '谈了三天，没有结果。']]);
  E('kp', '首都新城', '你想在首都盖一片新高楼区。', [['百日突击建成', 4, 5, -200, '高楼亮灯了，电梯还要再调试。'], ['按规范慢慢盖', 2, 3, -150, '房子盖得很结实。']]);
  E('kp', '女子乐团', '新组建的乐团请你审看首演。', [['支持流行风格', 8, 4, 0, '年轻人偷偷哼起了新歌。'], ['只许传统曲目', 0, -2, 0, '演出很整齐。']]);
  E('cn', '春节团拜', '除夕前，你要发表新年贺词。', [['讲老百姓的柴米油盐', 5, 8, 0, '很多人说这次听进去了。'], ['讲宏伟蓝图', 2, 4, 0, '掌声如仪。']]);
  E('cn', '芯片攻关', '关键芯片被卡脖子，科研团队申请长期经费。', [['十年投入，不催成果', 2, 7, -300, '多年后流片成功的消息传来。'], ['要求三年出成果', -1, 1, -100, '报告很漂亮，产品还差一口气。']]);
  E('cn', '空间站来电', '航天员从空间站向你问好。', [['和他们多聊几句', 9, 5, 0, '他们给你看了窗外的地球。'], ['按稿子念完', 3, 3, 0, '通话顺利结束。']]);
  E('cn', '跨境大通道', '一条通往邻国的铁路方案等你拍板。', [['开工', 3, 6, 250, '第一趟货运列车发车了。'], ['再论证几年', 0, 0, 0, '方案躺进了档案柜。']]);
  E('cn', '高考改革', '教育部提出减少考试压力的新方案。', [['先试点', 3, 7, 0, '试点省份的孩子睡得多了些。'], ['保持现状', 0, 1, 0, '大家继续刷题。']]);
  E('vn', '革新开放', '外资企业想在河内和胡志明市设厂。', [['给优惠政策', 4, 6, 200, '工业区灯火通明。'], ['严格审查', 0, 1, 0, '投资去了别处。']]);
  E('cu', '制裁与雪茄', '对外封锁收紧，但雪茄和医生很受欢迎。', [['派医疗队换物资', 3, 8, 80, '药品和粮食运进了港口。'], ['发展海滨旅游', 6, 4, 150, '老爷车载着游客穿过哈瓦那。']]);
  E('la', '高山铁路', '隧道打通，第一列火车要进站了。', [['亲自剪彩', 7, 8, 100, '山里的水果当天就能运出去。'], ['低调通车', 2, 2, 100, '车票很快卖光。']]);

  /* ---------- 年度要礼物：身价比你低的对象，每年 30% ---------- */
  function lovers() {
    var nw = 0; try { nw = G.netWorth(); } catch (e) { nw = P().money; }
    return N.all(function (n) { return n.alive && (n.rel === 'spouse' || n.rel === 'lover' || n.rel === 'affair') && N.age(n) >= 18 && (n.wealth || 0) < nw; });
  }
  var WANT = { f: [['限量款名牌包|a limited handbag', 8000], ['一条钻石项链|a diamond necklace', 20000], ['一套高定礼服|a couture gown', 15000]], m: [['最新款游戏机和全套游戏|the newest console', 1500], ['限量球鞋|limited sneakers', 3000], ['一块名表|a luxury watch', 12000]] };
  G.evs([{ id: 'w7_gift', sys: 1, title: '想要个礼物|A Wish', icon: '🎁',
    prep: function (c) { if (!c.npc || !c.npc.alive) return false; var w = G.pick(WANT[c.npc.g] || WANT.f); c.prm.w = w[0]; c.price = G.$(w[1]); c.prm.p = G.M(c.price); return true; },
    t: '{n}凑过来说：“今年我想要{w}（{p}），给我买嘛。”|{n}: "This year I want {w} ({p})."',
    o: [
      { t: '买！|Buy it', dis: function (c) { return c.p.money < c.price; }, run: function (c) { G.pay(c.price); N.addAff(c.npc, 10); N.addLove(c.npc, 6); G.addStat('happy', 4); return '{n}开心得抱着你不撒手。|{n} is thrilled.'; } },
      { t: '送个便宜点的|Something cheaper', run: function (c) { G.pay(Math.min(c.p.money, Math.round(c.price * .15))); N.addAff(c.npc, -2); return '{n}嘴上说喜欢，脸上有点失望。|{n} hides some disappointment.'; } },
      { t: '不买|No', run: function (c) { N.addAff(c.npc, -8); N.addLove(c.npc, -4); return '{n}闷闷不乐了好几天。|{n} sulks for days.'; } }
    ] }]);

  /* ---------- 几房争宠 ---------- */
  function houses() { return (G.houses ? G.houses() : []).filter(function (n) { return n.alive; }); }
  function hName(n) { var i = G.fangOf(n); return (i === 1 ? '大' : ['', '', '二', '三', '四', '五', '六', '七', '八', '九', '十'][i] || i) + '房'; }
  function kidsOf(n) { return alive().filter(function (k) { return k.other === n.id; }).sort(function (a, b) { return a.by - b.by; }); }
  var rel0 = N.relName;
  N.relName = function (k) {
    if (k && k.alive && k.rel === 'child' && k.other != null) {
      var h = houses();
      if (h.length >= 2) for (var i = 0; i < h.length; i++) {
        if (h[i].id !== k.other) continue;
        var same = kidsOf(h[i]).filter(function (x) { return x.g === k.g; }), o = same.indexOf(k);
        return hName(h[i]) + (['长', '次', '三', '四', '五', '六'][o] || '') + (k.g === 'm' ? '子' : '女') + '|House ' + G.fangOf(h[i]) + (k.g === 'm' ? ' son' : ' daughter');
      }
    }
    return rel0.apply(this, arguments);
  };
  function favour(a, b) { N.addAff(a, 8); N.addLove(a, 5); kidsOf(a).forEach(function (k) { N.addAff(k, 5); }); N.addAff(b, -7); N.addLove(b, -3); kidsOf(b).forEach(function (k) { N.addAff(k, -4); }); }
  var RIVAL = ['{a}和{b}都想让你今晚去自己那边吃饭。', '{a}说{b}的孩子分到的零花钱更多，要你评理。', '过年了，{a}和{b}都想坐在你右手边。', '{a}和{b}都想让自己的孩子进家族公司。', '{a}发现你给{b}买了首饰，脸色很难看。'];
  G.evs([{ id: 'w7_rival', sys: 1, title: '几房争宠|Rival Households', icon: '🏮',
    prep: function (c) { var h = G.shuffle(houses()); if (h.length < 2) return false; c.a = h[0]; c.b = h[1]; c.prm.x = G.pick(RIVAL).replace(/\{a\}/g, hName(c.a) + c.a.name).replace(/\{b\}/g, hName(c.b) + c.b.name); c.prm.a = hName(c.a); c.prm.b = hName(c.b); return true; },
    t: '{x}|{x}',
    o: [
      { t: '偏向{a}|Side with {a}', run: function (c) { favour(c.a, c.b); return '{a}得意了好一阵，{b}那边冷着脸。|{a} gloats; {b} sulks.'; } },
      { t: '偏向{b}|Side with {b}', run: function (c) { favour(c.b, c.a); return '{b}得意了好一阵，{a}那边冷着脸。|{b} gloats; {a} sulks.'; } },
      { t: '一碗水端平|Treat both equally', run: function (c) { if (G.ch(.6)) { N.addAff(c.a, 3); N.addAff(c.b, 3); G.addStat('happy', 2); return '两边都服气了，难得一起吃了顿饭。|Both accept it.'; } G.addStat('happy', -3); return '两边都嫌你和稀泥。|Neither is pleased.'; } }
    ] }]);
  G.evs([{ id: 'w7_heir', sys: 1, title: '大房的心事|The First House', icon: '🍼',
    prep: function (c) { var s = N.spouse(), p = P(); return !!(s && s.g !== p.g && (p.g === 'f' ? p.age : N.age(s)) < 45 && !kidsOf(s).length && houses().length >= 2) && !!(c.a = s) && !!(c.prm.a = s.name); },
    t: '{a}红着眼说：“别的房都热热闹闹的，大房也该有个孩子了。”|{a}: "The first house should have a child too."',
    o: [
      { t: '好，要一个|Yes', run: async function (c) { await G.love.baby(c.a, false); N.addAff(c.a, 12); return '大房有后了，{a}终于笑了。|The first house has a child.'; } },
      { t: '顺其自然|Let it be', run: function (c) { N.addAff(c.a, -5); return '{a}没再说什么。|{a} says no more.'; } }
    ] }]);

  var tick0 = G.world.tick;
  G.world.tick = function (Q) {
    var r = tick0.apply(this, arguments), p = P();
    if (p.jail) return r;
    var L = seats().filter(function (c) { return SOC.indexOf(c) >= 0; });
    if (L.length && G.ch(.85)) {
      p.socSeen = p.socSeen || {};
      var pool = RE.filter(function (e) { return (!e.cs || L.indexOf(e.cs) >= 0) && !p.socSeen[e.id]; });
      if (!pool.length) p.socSeen = {}; else { var e = G.pick(pool); p.socSeen[e.id] = 1; Q.push({ id: e.id }); }
    }
    var lv = lovers();
    if (p.age >= 18 && lv.length && p.giftY !== G.S.year && G.ch(.3)) { p.giftY = G.S.year; Q.push({ id: 'w7_gift', nid: G.pick(lv).id }); }
    var h = houses();
    if (h.length >= 2 && G.ch(.45)) Q.push({ id: h[0].rel === 'spouse' && !kidsOf(h[0]).length && G.ch(.5) ? 'w7_heir' : 'w7_rival' });
    return r;
  };

  /* ---------- 富二代做公益、奢侈品有实际好处 ---------- */
  var IDLE = ['慈善基金会理事|Foundation trustee', '公益协会会长|Charity chair', '艺术基金会顾问|Arts patron', '动物保护协会理事|Animal society director', '青年公益大使|Youth goodwill envoy'];
  G.on('yearend', function () {
    var p = G.S && G.S.p; if (!p) return;
    var nw = 0; try { nw = G.netWorth(); } catch (e) { return; }
    alive().forEach(function (k) {
      if (k.seats && k.seats.length) { k.job = k.seats.map(function (c) { return zh(seatTitle(c, k.g)); }).join('·') + '|' + k.seats.map(function (c) { return seatTitle(c, k.g).split('|')[1]; }).join(' & '); return; }
      if (N.age(k) < 22) return;
      if (k.rich2 === undefined && nw >= G.$(5e6)) { k.rich2 = G.ch(.45) ? G.pick(IDLE) : 0; if (k.rich2) G.log('{n}选择去做{j}，清闲又体面。|{n} became a {j}.', { n: k.name, j: k.rich2 }); }
      if (k.rich2) k.job = k.rich2;
    });
    var sum = 0; (G.S.assets.items || []).forEach(function (it) { var x = G.LUX.filter(function (l) { return l.id === it.k; })[0]; if (x) sum += x.h; });
    if (sum) { G.addStat('happy', Math.min(12, Math.ceil(sum / 4)), true); G.addStat('fame', Math.min(8, Math.floor(sum / 8)), true); }
  });
  // a child who already holds a seat keeps that title (other systems would relabel them heir apparent)
  var up0 = G.ageUp;
  G.ageUp = async function () {
    var r = await up0.apply(this, arguments);
    alive().forEach(function (k) { if (k.seats && k.seats.length) k.job = k.seats.map(function (c) { return zh(seatTitle(c, k.g)); }).join('·') + '|' + k.seats.map(function (c) { return seatTitle(c, k.g).split('|')[1]; }).join(' & '); });
    return r;
  };
  var buy0 = G.money.buyItem;
  G.money.buyItem = function (it) {
    var ok = buy0.apply(this, arguments);
    if (ok) { G.addStat('happy', it.h * 2); G.addStat('fame', Math.floor(it.h / 2)); var s = N.partner && N.partner(); if (s) N.addAff(s, Math.ceil(it.h / 3)); }
    return ok;
  };

  /* ---------- 每个天赋都有对应的出路 ---------- */
  var WAY = { gamer: ['打职业电竞', '🎮', 'esports'], music: ['出道当歌手', '🎤', 'singer'], actor: ['进组演戏', '🎬', 'actor'], athletic: ['职业体育出道', '🏅', 'athlete'], art: ['当画家出道', '🎨', 'painter'], beauty: ['签约当模特', '📸', 'model'], cute: ['拍平面广告', '📷', 'model'], charm: ['开直播当网红', '📱', 'streamer'], social: ['开直播当网红', '📱', 'streamer'], peach: ['参加恋爱综艺', '💞', 'idol'],
    genius: ['学术与发明大赛', '🔬'], smart: ['智力竞赛', '🧠'], prodigy: ['少年班挑战赛', '🎓'], biz: ['天才创业赛', '💼'], leader: ['组织与竞选', '🎙️'], hacker: ['黑客攻防赛', '💻'], polyglot: ['国际翻译大赛', '🌐'], gambler: ['牌王争霸赛', '🃏'], lucky: ['幸运大奖赛', '🍀'], iron: ['铁人三项', '🚴'] };
  var LV = [['市级', 3000], ['省级', 15000], ['全国', 80000], ['世界', 500000]];
  var pro = G.ACT_CATS.filter(function (c) { return c.id === 'pro'; })[0];
  (G.TALENTS || []).filter(function (t) { return !t.neg; }).forEach(function (t) {
    var w = WAY[t.id] || ['天赋大展身手', '🌟'];
    pro.items.unshift({ id: 'tal_' + t.id, n: w[0] + '（' + zh(t.n) + '）|' + String(t.n).split('|').pop(), i: w[1], e: 20, a: [5, 70], if: function () { return G.has(t.id); }, run: async function (a) {
      var p = P(), f = w[2] && G.FAME[w[2]] ? w[2] : null;
      p.tal = p.tal || {};
      if (p.age < 13) { G.addStat('happy', 4); G.addStat('smarts', 2); p.tal[t.id + '_x'] = (p.tal[t.id + '_x'] || 0) + 1; return G.result(a.n, '你认真练了一年，老师说你是这块料。长大后出路会更顺。|You trained hard; your teacher says you have it.', null, [], w[1]); }
      if (f && p.fc && p.fc.id === f) { p.fc.perf = G.clamp(p.fc.perf + 15, 0, 100); p.fc.fans = Math.round(p.fc.fans * 1.25) + 500; G.addStat('fame', 3); return G.result(a.n, '状态火热，粉丝又涨了一截。|You are on fire; your fans grew.', null, [], w[1]); }
      var good = G.ch(Math.min(.95, .85 + .03 * (p.tal[t.id + '_x'] || 0)));
      if (!good) { G.addStat('happy', -3); return G.result(a.n, '这次差一点点，下次一定行。|So close. Next time.', null, [], w[1]); }
      if (f && !p.fc && p.age >= 14) { G.fame.start(f); G.addStat('happy', 10); G.addStat('fame', 8); return G.result(a.n, '你凭天赋一次就过了，正式入行！|Your gift carried you straight in. You turned pro!', null, [], w[1]); }
      var lv = Math.min(3, p.tal[t.id] || 0); p.tal[t.id] = lv + 1; G.addMoney(G.$(LV[lv][1])); G.addStat('fame', 4 + lv * 6); G.addStat('happy', 8);
      return G.result(a.n, '你拿下了{l}冠军，奖金{m}。|You won. Prize: {m}.', { l: LV[lv][0], m: G.M(G.$(LV[lv][1])) }, [], w[1]);
    } });
  });

  /* ---------- 领养：成年后年龄不设上限 ---------- */
  G.ACT_CATS.forEach(function (c) { (c.items || []).forEach(function (it) { if (it.id === 'adopt') it.a = [18, 130]; }); });
})();
