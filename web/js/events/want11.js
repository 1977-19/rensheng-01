/* 全国首富榜 / 最美榜；高攀对象冷淡、彩礼、首富的择偶条件、财力差距与生育压力 */
(function () {
  'use strict';
  var N = G.N, CH = G.chat;
  function S() { return G.S; }
  function P() { return G.S.p; }
  var JOBS_RICH = ['集团董事长|Group Chairman', '互联网巨头创始人|Tech Giant Founder', '地产大亨|Property Tycoon', '能源帝国继承人|Energy Empire Heir', '连锁零售大亨|Retail Tycoon', '制造业巨头|Manufacturing Magnate', '投资基金创始人|Hedge Fund Founder'];
  var JOBS_BEAUTY = ['顶流演员|Top Actor/Actress', '超模|Supermodel', '歌手|Singer', '主持人|TV Host', '舞蹈家|Dancer', '网红博主|Influencer'];

  function family(h) {
    var s = S(), cid = h.c, age = s.year - h.by; h.famDone = 1; h.fam = 'f' + h.id; h.famHead = 1; h.fw = h.wealth; h.famRole = '一家之主|Head of the family'; h.kinIds = [];
    function mem(o, role) { var m = N.make(Object.assign({ rel: 'contact', c: cid, aff: 0 }, o)); m.rank = 'rich'; m.fam = h.fam; m.fw = h.wealth; m.famRole = role; m.tags = (m.tags || []).concat(['rich']); h.kinIds.push(m.id); return m; }
    if (G.ch(.88)) { var sp = mem({ g: h.g === 'm' ? 'f' : 'm', age: Math.max(25, age + G.ri(-8, 6)), looks: G.ri(45, 92), job: G.pick(['集团副总|Group Vice President', '基金会理事长|Foundation Chair', '家族办公室负责人|Family Office Head', '全职太太/先生|Homemaker']), wealth: Math.round(h.wealth * G.rf(.05, .2)) }, '配偶|Spouse'); sp.married = true; sp.spouseOf = h.id; h.married = true; h.spouseId = sp.id; }
    if (age >= 42 && h.married) { var kn = G.pick([0, 1, 2, 2, 3]); for (var i = 0; i < kn; i++) { var ka = G.ri(18, Math.min(38, age - 22)), kg = G.ch(.5) ? 'm' : 'f'; var k = mem({ g: kg, age: ka, sur: h.sur, looks: G.ri(40, 95), job: G.pick(['集团继承人|Heir to the Group', '留学归来的新锐|Overseas-educated Executive', '艺术投资人|Art Investor', '创业者|Founder', '学生|Student']), wealth: Math.round(h.wealth * G.rf(.02, .1)) }, kg === 'm' ? '儿子|Son' : '女儿|Daughter'); k.childOf = h.id; } }
  }
  function ensure() {
    var s = S(), p = P(), cid = p.country; s.rank = s.rank || {};
    var r = s.rank[cid] = s.rank[cid] || { rich: [], beauty: [], y: 0 };
    var stale = s.year - r.y >= 8;
    function live(ids) { return ids.filter(function (id) { var n = s.npcs[id]; return n && n.alive && n.rel !== 'spouse' && n.rel !== 'ex' || (n && n.rel === 'spouse' && n.id === p.partner); }); }
    r.rich = live(r.rich); r.beauty = live(r.beauty);
    if (stale) { r.rich = r.rich.filter(function () { return G.ch(.6); }); r.beauty = r.beauty.filter(function (id) { return s.year - s.npcs[id].by <= 38; }); }
    while (r.rich.length < 10) {
      var m = G.ch(.72), n = N.make({ rel: 'contact', c: cid, g: m ? 'm' : 'f', age: G.ri(34, 74), looks: G.ri(30, 88), smarts: G.ri(65, 98), aff: 0, tags: ['rich'], job: G.pick(JOBS_RICH), inc: G.$w(G.ri(2e6, 6e7), cid), wealth: Math.round(G.rf(3e8, 6e10) * G.C[cid].fx) });
      n.rank = 'rich'; n.pin = 0; r.rich.push(n.id); family(n);
    }
    while (r.beauty.length < 10) {
      var f = G.ch(.65), mix = G.ch(.3), nn = N.make({ rel: 'contact', c: cid, g: f ? 'f' : 'm', age: G.ri(18, 33), looks: G.ri(94, 100), aff: 0, tags: ['star'], job: G.pick(JOBS_BEAUTY), inc: G.$w(G.ri(2e5, 3e6), cid), wealth: Math.round(G.rf(2e5, 4e7) * G.C[cid].fx), skin: G.pick([0, 1, 2]) });
      nn.rank = 'beauty'; nn.mixed = mix ? 1 : 0; if (mix) nn.tags.push('mixed'); r.beauty.push(nn.id);
    }
    r.rich.forEach(function (id) { if (!s.npcs[id].famDone) family(s.npcs[id]); });
    r.rich.sort(function (a, b) { return s.npcs[b].wealth - s.npcs[a].wealth; });
    r.beauty.sort(function (a, b) { return s.npcs[b].looks - s.npcs[a].looks || s.npcs[a].by - s.npcs[b].by; });
    r.y = stale ? s.year : (r.y || s.year); return r;
  }
  G.rankEnsure = ensure;

  /* ---- 能不能高攀：好看、有钱或有名 ---- */
  function qualifies(n) {
    var p = P(), nw = G.netWorth ? G.netWorth() : p.money, lk = p.st.looks || 0, fame = p.st.fame || 0;
    if (n.rank === 'rich') return nw >= (n.fw || n.wealth) * .15 || lk >= 78 || fame >= 75 || (p.st.smarts >= 90 && p.age >= 22);
    if (n.rank === 'beauty') return lk >= 75 || nw >= G.$(3e6) || fame >= 70;
    return true;
  }
  G.rankQualifies = qualifies;
  var add0 = N.addAff, love0 = N.addLove;
  N.addAff = function (n, d) { if (n && n.rank && d > 0 && !qualifies(n)) d *= .15; return add0.call(this, n, d); };
  N.addLove = function (n, d) { if (n && n.rank && d > 0 && !qualifies(n)) d *= .1; return love0.call(this, n, d); };
  var send0 = CH.send;
  CH.send = async function (n, text, hint) {
    if (n && n.alive && n.rank && n.rel !== 'spouse' && n.rel !== 'lover' && !qualifies(n) && G.ch(.65)) {
      var t = String(text || '').replace(/\|/g, '/').slice(0, 300); if (!t) return null;
      n.chat = n.chat || []; n.chat.push({ f: 'me', t: t + '|' + t, y: S().year }); N.touch && N.touch(n); G.inc('chats');
      var cold = n.rank === 'rich' ? ['（已读，没有回复）|(Seen. No reply.)', '“我很忙，请联系我的秘书。”|"I\'m busy. Please contact my assistant."', '（对方没有理你，也许你的条件还不够。）|(No answer. Maybe you aren\'t quite on their level yet.)']
        : ['（已读不回）|(Left on read)', '“谢谢，不过我们不太合适。”|"Thanks, but I don\'t think we\'re a match."', '（对方的私信太多，你的消息沉底了。）|(Their inbox is flooded. Your message sinks.)'];
      var rp = G.pick(cold); n.chat.push({ f: 'n', t: rp, y: S().year }); if (n.chat.length > 80) n.chat = n.chat.slice(-80); G.emit('change');
      return { reply: rp, eff: { aff: 0, love: 0, note: null } };
    }
    return send0.apply(this, arguments);
  };

  /* ---- 颜值很难提升 ---- */
  var as0 = G.addStat;
  G.addStat = function (k, n, silent) { if (k === 'looks' && n > 0) { n = n >= 2 ? Math.max(1, Math.round(n * .35)) : n * .35; } return as0.call(this, k, n, silent); };

  /* ---- 榜单入口：社交恋爱里 ---- */
  var soc = G.ACT_CATS.filter(function (c) { return c.id === 'social'; })[0];
  if (soc) soc.items.push({ id: 'ranklist', n: '榜单：全国首富·最美|National Rankings: Richest & Most Beautiful', i: '🏆', e: 5, a: [14, 130], run: async function () {
    var r = ensure(), s = S(), which = await G.UI.pick({ title: G.L('全国榜单|National Rankings'), text: G.L('可以主动联系榜上的人，但他们不一定理你。|You can reach out to anyone on the lists, but they may not bother with you.'), items: [{ t: G.L('💰 全国首富榜|National Richest List'), v: 'rich' }, { t: G.L('✨ 全国最美榜|Most Beautiful List'), v: 'beauty' }] });
    if (which == null || which < 0) return 'cancel'; var key = which === 0 ? 'rich' : 'beauty', ids = r[key];
    var items = ids.map(function (id, i) { var n = s.npcs[id], age = s.year - n.by, ok = qualifies(n); return { t: (i + 1) + '. ' + G.L(n.name) + (n.mixed ? G.L('（混血）|(mixed)') : ''), sub: G.join([G.L(n.job), age + G.L('岁|y'), key === 'rich' ? G.fmL(n.wealth, n.c) : G.L('颜值{l}|Looks {l}', { l: n.looks }), G.L(ok ? '有机会|A chance' : '高攀|Out of reach')], ' · '), icon: n.g === 'f' ? '👩' : '👨', v: n }; });
    var k = await G.UI.pick({ title: G.L(key === 'rich' ? '全国首富榜|Richest' : '全国最美榜|Most Beautiful'), items: items });
    if (k == null || k < 0) return 'cancel'; var n = items[k].v;
    if (key === 'rich' && n.kinIds && n.kinIds.length) {
      var mem = [n].concat(n.kinIds.map(function (id) { return s.npcs[id]; }).filter(function (m) { return m && m.alive; }));
      var fi = await G.UI.pick({ title: G.L('{s}家一家人|The {s} Family', { s: n.sur }), text: G.L('他们是同一个家庭。选一位查看。|They are one family. Pick someone.'), items: mem.map(function (m) { return { t: G.L(m.name) + '（' + G.L(m.famRole) + '）', sub: G.join([G.L(m.job), (s.year - m.by) + G.L('岁|y'), G.L(qualifies(m) ? '有机会|A chance' : '高攀|Out of reach')], ' · '), icon: m.g === 'f' ? '👩' : '👨', v: m }; }) });
      if (fi == null || fi < 0) return 'cancel'; n = mem[fi];
    }
    n.met = n.met || s.year;
    if (G.UI.profile) await G.UI.profile(n); return null;
  } });

  /* ---- 结婚：门当户对、彩礼、首富的条件 ---- */
  var marry0 = G.love.marry;
  G.love.marry = async function (n) {
    var p = P(), cid = p.country;
    if (n && n.rank) {
      if (n.rank === 'rich') {
        var virt = (p.st.eq || 0) >= 60 && !(p.crime && p.crime.rec), lk = p.st.looks || 0;
        if (lk < 60 || !virt) { await G.result('婚姻|Marriage', G.L('{n}的家族要求配偶相貌端正（颜值≥60）、品行贤良，并且愿意生儿育女。你目前还不符合。|{n}\'s family wants a spouse with good looks (60+), good character, and willingness to have children. You don\'t qualify yet.', { n: n.name }), null, [], '💍'); n.engaged = 0; N.addLove(n, -10); return false; }
        n.demandKids = 1; G.log('{n}的家族提出：结婚后必须生孩子。|{n}\'s family insists on children after the wedding.', { n: n.name });
      }
      var bp = 0;
      if (n.rank === 'beauty') bp = G.$(G.ri(300, 1500) * 1000);
      else if (n.rank === 'rich' && (G.netWorth ? G.netWorth() : p.money) < n.wealth * .05 && p.g === 'f') bp = 0;
      if (bp > 0 && !n.bpPaid) {
        var i = await G.UI.event({ title: G.L('天价彩礼|Sky-high Bride Price'), text: G.L('{n}家里开出{m}的彩礼。|{n}\'s family asks for a {m} bride price.', { n: n.name, m: G.M(bp) }), opts: [{ t: G.L('答应|Agree') }, { t: G.L('讨价还价|Negotiate') }, { t: G.L('算了|Walk away') }], icon: '🧧' });
        if (i === 2) { n.engaged = 0; N.addLove(n, -20); return false; }
        if (i === 1) { if (G.ch(.35 + (p.st.eq || 0) / 300)) bp = Math.round(bp * .6); else { N.addAff(n, -8); } }
        if (!G.pay(bp)) { await G.result('彩礼|Bride Price', G.L('你拿不出这笔彩礼，婚事搁置。|You can\'t afford it; the wedding is put on hold.'), null, [], '🧧'); n.engaged = 0; return false; }
        n.bpPaid = 1;
      }
    }
    return marry0.apply(this, arguments);
  };

  /* ---- 配偶比你有钱：催生孩子，并给更多零花钱 ---- */
  function yearly() {
    var p = P(), s = S(); if (!p || p.age < 18) return;
    var sp = N.rel('spouse')[0]; if (!sp || !sp.alive) return;
    var nw = G.netWorth ? G.netWorth() : p.money; if (!(sp.wealth > nw * 1.3)) return;
    var kids = N.rel('child').filter(function (k) { return k.alive; }).length, married = s.year - (sp.wedY || s.year);
    if (kids === 0 && married >= 1 && p.age < 48 && (s.year - sp.by) < 50) {
      sp.demandKids = 1; N.addAff(sp, -3); N.addLove(sp, -2); G.addStat('stress', 3);
      G.log('{n}比你有钱，催你们生个孩子：“家业总得有人继承。”|{n} is wealthier than you and presses you to have a child: "The family fortune needs an heir."', { n: sp.name });
    } else if (kids > 0) {
      var amt = Math.round(Math.min(sp.wealth * .02, Math.max(G.$(8000), (sp.wealth - nw) * .06))); if (amt > 0) { G.addMoney(amt); sp.wealth = Math.max(0, sp.wealth - Math.round(amt * .5)); G.log('有了孩子，{n}给你的零花钱涨到了{m}。|With a child in the picture, {n} raises your allowance to {m}.', { n: sp.name, m: G.M(amt) }); }
    }
  }
  var mt = G.money.tick;
  G.money.tick = function () { var r = mt.apply(this, arguments); if (S() && !S().dead) { try { ensure(); yearly(); } catch (e) { console.error(e); } } return r; };
})();
