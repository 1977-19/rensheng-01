/* 朝鲜与中国的独特事件、朝鲜公民不能出国、国王国事访问可以带家人（家人可能留在当地） */
(function () {
  'use strict';
  var N = G.N;
  function S() { return G.S; }
  function P() { return G.S.p; }
  function single() { return !(N.partner() && N.partner().alive); }

  /* ---------- North Korea: no one leaves ---------- */
  var em0 = G.money.emigrate;
  G.kpEscape = function (to) { return em0.call(G.money, to); };
  G.money.emigrate = function (to) {
    var s = S();
    if (s && s.p && s.p.country === 'kp' && !(G.kpMonarch && G.kpMonarch())) { G.log('朝鲜公民不能出国。|Citizens of North Korea cannot leave the country.'); return; }
    return em0.apply(this, arguments);
  };
  G.ACT_CATS.forEach(function (cat) {
    (cat.items || []).forEach(function (it) {
      if (it.id !== 'emigrate' && it.id !== 'hs_abroad') return;
      var f = it.if;
      it.if = function () { return !(S() && P().country === 'kp' && !((G.kpMonarch && G.kpMonarch()) || P().flags.crownHeir || (G.isLeader && G.isLeader()))) && (!f || f.apply(this, arguments)); };
    });
  });

  var kp = function (S2, p) { return p.country === 'kp'; };
  var cn = function (S2, p) { return p.country === 'cn'; };

  G.evs([
    /* ---------- 朝鲜 ---------- */
    { id: 'kp_loyalty', title: '生活总结会|The Weekly Review Session', icon: '📋', a: [14, 70], rep: 1, cd: 6, w: 3, if: kp,
      t: '每周的生活总结会上，大家轮流检讨自己，也检讨别人。轮到你了。|At the weekly review session everyone criticises themselves, then each other. Now it is your turn.',
      o: [
        { t: '认真检讨自己|Criticise yourself earnestly', run: function (c) { c.add('stress', 3); c.add('eq', 2); return '你把话说得滴水不漏，会议顺利过关。|You said everything by the book, and the session passed without trouble.'; } },
        { t: '顺势批评邻居|Turn it on your neighbour', run: function (c) { c.add('karma', -4); c.add('happy', -2); return '你躲过了一劫。但邻居再也不和你说话了。|You got off lightly. But your neighbour never spoke to you again.'; } },
        { t: '说得含糊其辞|Stay vague', run: function (c) { if (G.ch(.5)) { c.add('stress', 6); return '组长盯了你很久，最后说：“下次要说具体。”|The leader stared at you a long while and said, "Be specific next time."'; } c.add('stress', 2); return '组长看了你一眼，没有追问。|The leader gave you a look and let it go.'; } }
      ] },
    { id: 'kp_market', title: '集市里的买卖|Trading at the Market', icon: '🧺', a: [16, 65], rep: 1, cd: 5, w: 3, if: function (S2, p) { return p.country === 'kp' && S2.year >= 1995; },
      t: '配给不够吃，你想去集市上做点小买卖，换些粮食和日用品。|Rations are never enough. You think of trading at the market for food and daily goods.',
      o: [
        { t: '摆摊卖自家的蔬菜|Sell vegetables from your own plot', run: function (c) { c.money(c.$(40)); c.add('happy', 2); return '一天下来，换回了几天的口粮。|A day of selling bought several days of food.'; } },
        { t: '倒腾日用品|Resell daily goods', run: function (c) { if (G.ch(.6)) { c.money(c.$(120)); c.add('happy', 3); return '你赚到了一笔，足够全家好好吃几顿。|You made enough for the family to eat well for a few days.'; } c.money(-c.$(30)); c.add('stress', 5); return '货被没收了，你赔了本。|The goods were confiscated and you took a loss.'; } },
        { t: '老实待着，不冒险|Play safe and stay home', run: function (c) { c.add('stress', 1); return '日子还是紧巴巴的，但至少安稳。|Things stayed tight, but at least they stayed quiet.'; } }
      ] },
    { id: 'kp_mass', title: '集体表演排练|Rehearsal for the Mass Games', icon: '🎌', a: [10, 40], rep: 1, cd: 8, w: 2, if: kp,
      t: '学校和单位要排练大型团体表演，每天一练就是几个小时，一个动作不齐就要重来。|Your school or workplace rehearses a huge mass performance. Hours every day, and one wrong move means starting over.',
      o: [
        { t: '拼命练，做到最好|Practise until perfect', run: function (c) { c.add('fit', 3); c.add('stress', 4); c.add('fame', 1); return '表演那天，你站在队伍中间，几万人动作整齐得像一个人。|On the day you stood in the formation as thousands moved as one.'; } },
        { t: '偷偷省点力气|Quietly save your strength', run: function (c) { if (G.ch(.3)) { c.add('stress', 5); c.add('happy', -3); return '你被教官点名了，多罚练了一个月。|The instructor called you out; you drilled an extra month.'; } return '没人发现，你顺利混了过去。|Nobody noticed and you got through.'; } }
      ] },
    { id: 'kp_river', title: '界河对岸的灯火|Lights Across the River', icon: '🌃', a: [16, 60], rep: 1, cd: 10, w: 1.5, if: function (S2, p) { return p.country === 'kp' && p.tier >= 4; },
      t: '你在边境的村子里，夜里能看见对岸的灯火。但你知道，这里没有人能走出这个国家。|In your border village you can see lights on the far bank at night. But you know that nobody here is allowed to leave the country.',
      o: [
        { t: '把这个念头压在心底|Bury the thought', run: function (c) { c.add('stress', 4); c.add('happy', -2); return '你转过身，回家吃饭。有些事想想就够了。|You turned and went home to eat. Some things are enough just to think about.'; } },
        { t: '把精力放在眼前的日子|Put your energy into today', run: function (c) { c.add('happy', 2); c.add('eq', 1); return '你把力气用在了田里和家里，日子慢慢好了一点。|You spent your strength on the field and the home, and life slowly got a little better.'; } }
      ] },

    /* ---------- 中国 ---------- */
    { id: 'cn_chunyun', title: '春运抢票|The Spring Festival Rush', icon: '🚆', a: [18, 70], rep: 1, cd: 5, w: 3, if: function (S2, p) { return p.country === 'cn' && S2.year >= 1985 && !p.jail; },
      t: '春节快到了，回老家的票比什么都难抢。|The New Year is near and tickets home are harder to get than anything.',
      o: [
        { t: '半夜起来刷票|Get up at midnight to refresh', run: function (c) { if (G.ch(.5)) { c.add('happy', 4); c.add('stress', 2); return '刷到了！你在被窝里差点喊出声。|Got one! You nearly shouted in bed.'; } c.add('stress', 5); return '一张都没抢到，只能改天再试。|Not a single ticket. You will have to try again another day.'; } },
        { t: '花钱找黄牛|Pay a scalper', run: function (c) { if (c.p.money < c.$(300)) return '钱不够，只好作罢。|Not enough money, so you gave up.'; c.money(-c.$(300)); c.add('happy', 3); return '多花了点钱，但终于踏上了回家的路。|You paid extra, but you finally started the journey home.'; } },
        { t: '今年不回了|Stay put this year', run: function (c) { c.add('happy', -5); c.add('stress', 2); return '你给家里打了电话。电话那头，妈妈说：“没事，你忙。”|You phoned home. On the line your mother said, "It is fine, you are busy."'; } }
      ] },
    { id: 'cn_urge', title: '过年被催婚|Pressed to Marry at New Year', icon: '🏮', a: [24, 40], rep: 1, cd: 3, w: function (S2, p) { return single() ? 3 : 0; }, if: function (S2, p) { return p.country === 'cn' && single(); },
      t: '饭桌上，亲戚们一个接一个问你对象的事。|Around the table, relatives take turns asking about your love life.',
      o: [
        { t: '笑着打哈哈|Laugh it off', run: function (c) { c.add('stress', 2); return '你笑着把话题绕了过去，嘴角却有点酸。|You laughed and steered away, though it cost you.'; } },
        { t: '认真说出自己的想法|Explain how you really feel', run: function (c) { c.add('eq', 2); c.add('stress', 3); return '饭桌上安静了一会儿。妈妈低声说：“你开心就好。”|The table went quiet for a moment. Your mother murmured, "As long as you are happy."'; } },
        { t: '答应去相亲|Agree to a blind date', run: function (c) { var n = N.mkRomantic ? N.mkRomantic({ rel: 'contact', love: 15, aff: 15 }) : null; if (n) { n.pin = 1; c.prm.n = n.name; return '你去见了{n}。聊得不算热烈，但也不尴尬。|You met {n}. Not a spark, but not awkward either.'; } return '你去见了一个人。聊得不算热烈。|You met someone. Not a spark.'; } }
      ] },
    { id: 'cn_hukou', title: '落户难题|The Residence Permit Problem', icon: '🏙️', a: [22, 45], w: 2, if: function (S2, p) { return p.country === 'cn' && S2.year >= 1995 && !p.flags.hukouDone && p.tier >= 3; },
      t: '你在大城市工作了几年，孩子上学、买房都卡在一个户口上。|After years working in the big city, your child\'s schooling and a home purchase are stuck on the household registration.',
      o: [
        { t: '攒够积分，慢慢来|Build up points slowly', run: function (c) { c.p.flags.hukouDone = 1; c.add('stress', 3); c.add('smarts', 1); return '你一年一年地攒分，终于拿到了本地户口。|Year after year you collected points, and at last got the local registration.'; } },
        { t: '花钱买房落户|Buy a home to qualify', run: function (c) { if (c.p.money < c.$(300000)) return '钱不够，这条路走不通。|You cannot afford it; that road is closed.'; c.money(-c.$(300000)); c.p.flags.hukouDone = 1; c.add('stress', 6); return '一套小房子，换来了一个户口。|A small flat bought you the registration.'; } },
        { t: '干脆回老家发展|Go back to your hometown', run: function (c) { c.p.flags.hukouDone = 1; c.add('happy', 3); c.add('stress', -3); return '回到家乡，日子慢了下来，也踏实了。|Back home life slowed down, and felt more settled.'; } }
      ] },
    { id: 'cn_redpacket', title: '群里抢红包|The Red Envelope Group Chat', icon: '🧧', a: [16, 80], rep: 1, cd: 4, w: 2, if: function (S2, p) { return p.country === 'cn' && S2.year >= 2014; },
      t: '大年夜的家族群里，红包一个接一个，手速慢一点就没了。|On New Year\'s Eve the family chat fills with red envelopes, and the slow lose out.',
      o: [
        { t: '拼手速|Race for them', run: function (c) { c.money(c.$(15)); c.add('happy', 2); return '你抢到了好几个，笑得停不下来。|You grabbed several and could not stop laughing.'; } },
        { t: '自己也发一个大的|Send out a big one yourself', run: function (c) { var m = c.$(80); if (c.p.money < m) return '你没有足够的钱发红包。|You could not afford a big one.'; c.money(-m); c.add('happy', 3); c.add('karma', 1); return '家人们一个劲儿地夸你。|The family would not stop praising you.'; } }
      ] }
  ]);

  /* ---------- state visit: bring the family; some stay behind and fall in love there ---------- */
  var GOOD = ['ch', 'us', 'gb', 'ca', 'au', 'nz', 'de', 'fr', 'nl', 'se', 'no', 'dk', 'fi', 'at', 'sg', 'jp'];
  function visit(a) {
    var p = P(), s = S(), pool = G.CLIST.filter(function (x) { return x !== p.country && x !== 'kp' && G.C[x]; });
    var to = G.pick(pool), cn2 = G.C[to];
    var sp = N.spouse();
    return (async function () {
      // one menu for the whole family instead of a yes/no box per person
      var spouses = G.houses ? G.houses() : (sp && sp.alive ? [sp] : []), kids = N.rel('child').filter(function (k) { return k.alive && !k.abroadLife; });
      var brought = [], opts = [];
      if (spouses.length && kids.length) opts.push({ t: '全家一起去|The whole family', icon: '👨‍👩‍👧‍👦', who: spouses.concat(kids) });
      if (spouses.length) opts.push({ t: '只带配偶|Spouse only', icon: '💑', who: spouses });
      if (kids.length) opts.push({ t: '只带子女|Children only', icon: '🧒', who: kids });
      var everyone = spouses.concat(kids);
      if (everyone.length > 1) opts.push({ t: '只带一位家人|Just one of them', icon: '🙋', one: 1 });
      if (everyone.length) {
        opts.push({ t: '不带家人|Go alone', icon: '💼', who: [] });
        var oi = await G.UI.pick({ title: G.L('国事访问·{c}|State Visit · {c}', { c: cn2.n }), items: opts.map(function (o) { return { t: o.t, icon: o.icon }; }) });
        if (oi < 0) return 'cancel';
        if (opts[oi].one) {
          var ki = await G.UI.pick({ title: G.L('带谁去？|Who comes?'), items: everyone.map(function (k) { return { t: k.name, sub: N.relName(k) }; }) });
          if (ki < 0) return 'cancel';
          brought = [everyone[ki]];
        } else brought = opts[oi].who;
      }
      G.dStart();
      var lines = [], stay = [];
      brought.forEach(function (k) {
        var adult = N.age(k) >= 18, isChild = k.rel === 'child';
        if (G.ch(.45)) {
          N.addAff(k, 6); lines.push(k.name);
          // nobody settles abroad unless the place is somewhere people actually want to live
          if (isChild && adult && GOOD.indexOf(to) >= 0 && G.ch(.4)) {
            k.c = to; k.abroadLife = to; stay.push(k);
            if (!k.spouseId && G.ch(.65)) {
              var g = k.g === 'm' ? 'f' : 'm';
              var sp2 = N.make({ rel: 'contact', g: g, age: N.age(k) + G.ri(-3, 3), c: to, aff: 50 });
              sp2.pin = 1; sp2.inlaw = k.id; k.spouseId = sp2.id; k.stayLove = 1;
            }
          }
        } else { N.addAff(k, -2); }
      });
      G.addStat('fame', 3); G.addStat('eq', 1);
      var dl = G.dEnd();
      var parts = [G.L('你对{c}进行了国事访问，两国签署了一系列合作协议。|You made a state visit to {c}; the two nations signed a raft of agreements.', { c: cn2.n })];
      if (brought.length) parts.push(G.L('随行的家人一共{k}位。|{k} family members came along.', { k: brought.length }));
      if (lines.length) parts.push(G.L('{l}很喜欢这个国家。|{l} loved the country.', { l: lines.map(function (x) { return String(x).split('|')[0]; }).join('、') + '|' + lines.map(function (x) { return String(x).split('|')[1] || String(x).split('|')[0]; }).join(', ') }));
      stay.forEach(function (k) {
        parts.push(k.stayLove ? G.L('{n}决定留在{c}生活，并在那里遇到了爱的人。|{n} decided to stay in {c} and found love there.', { n: k.name, c: cn2.n }) : G.L('{n}决定留在{c}生活。|{n} decided to stay in {c}.', { n: k.name, c: cn2.n }));
        G.major('{n}留在了{c}|{n} stayed on in {c}', { n: k.name, c: cn2.n });
      });
      return G.result(a.n, G.join(parts, '', ' '), null, dl, '✈️');
    })();
  }
  G.ACT_CATS.forEach(function (cat) {
    (cat.items || []).forEach(function (it) { if (it.id === 'rg_visit') { it.n = '国事访问（可携家人）|State Visit (bring family)'; it.run = visit; } });
  });
})();
