/* Version 2.0 interface: graves you can keep visiting, move to a finer cemetery, and the small stories that happen there. */
(function () {
  'use strict';
  var h = G.h, UI = G.UI, T = UI.T, tap = UI.tap, N = G.N;
  var GRAVE_TALES = [
    '你到的时候，碑前已经放着一束新鲜的白菊。不知道是谁来过。|When you arrived there were already fresh white chrysanthemums at the stone. Someone had been before you.',
    '隔壁墓前的老人和你聊了起来。原来，他认识{n}——几十年前，他们是邻居。|The old man at the next grave started talking. He had known {n} — they were neighbours decades ago.',
    '下起了小雨。你没有带伞，就在碑前站着，任雨把头发打湿。|A light rain began. You had no umbrella and simply stood at the stone, letting your hair get wet.',
    '你在碑前摆上了{n}生前最爱吃的东西，坐下来，像从前一样陪ta吃了一顿饭。|You laid out {n}\'s favourite food, sat down, and shared a meal with them as you used to.',
    '守墓的大爷说，每年这个时候都有一个陌生人来这里坐一会儿，什么也不说。|The caretaker says every year at this time a stranger comes, sits here a while, and says nothing.',
    '你用手指描着碑上的字。那是你第一次发现，名字刻得那么深。|You traced the letters with your finger, and noticed for the first time how deeply the name was carved.'
  ];
  var HAUNT = [
    ['碑前的香灰自己落了一层，你没有点香。你转身时，身后的树影动了一下。|A layer of incense ash lay on the stone, though you had lit none. As you turned, a shadow moved behind the tree.', { stress: 7, happy: -3 }],
    ['墓碑上的照片，眼睛好像在跟着你的脚步转。你连退三步，照片还是正对着你。|The photo on the headstone seems to follow you. You back away three steps and it still faces you.', { stress: 8, happy: -4 }],
    ['你放下的白菊，转眼间全部枯黑，像被烧过。守墓人远远喊：“别在那站太久！”|The white chrysanthemums you laid turned black and brittle at once, as if scorched. The caretaker shouts from afar: "Don\'t stand there long!"', { stress: 8, karma: -2 }],
    ['风停了，整个墓园安静得能听见心跳。接着，你清楚地听见身后有人叫你的名字。|The wind dies and the cemetery is so quiet you hear your own heartbeat. Then, clearly, someone behind you says your name.', { stress: 10, happy: -5 }],
    ['你擦净碑上的字，却在石面上摸到几道新的划痕——像是指甲抓出来的。|You wipe the lettering and feel fresh grooves in the stone, as if scratched by fingernails.', { stress: 9, happy: -3 }],
    ['你带来的酒洒在地上，竟然冒起一缕白烟，一直飘向你的车。|The wine you pour out lets off a wisp of white smoke that drifts all the way to your car.', { stress: 6, happy: -2 }],
    ['夜里你梦见{n}站在床尾，一句话也不说，只是一直看着你。你醒来时，枕边是湿的。|That night you dream of {n} standing at the foot of the bed, silent, just looking at you. You wake with the pillow damp.', { stress: 9, health: -2 }],
    ['你离开墓园时，手机里多了一张刚拍的照片：你站在碑前，身后却多了一个模糊的人影。|Leaving the cemetery you find a new photo on your phone: you at the stone, and behind you a blurred figure.', { stress: 8, happy: -4 }],
    ['你对着墓碑说“对不起”。四下无风，碑前的蜡烛却“噗”地一声，灭了。|You whisper "I\'m sorry" at the stone. There is no wind, yet the candle goes out with a soft puff.', { stress: 7, karma: -1 }],
    ['守墓人低声说：“这座坟，没有人敢在天黑后来。”他看着你，欲言又止。|The caretaker murmurs: "Nobody dares come to this grave after dark." He looks at you and stops himself.', { stress: 6, happy: -3 }]
  ];
  function haunted(n) { return /暗杀|Assassinat|雇凶/.test(n.cause || '') || !!(G.S.p.killed || []).some(function (k) { return k.name === n.name; }); }
  var gv9 = UI.grave;
  UI.grave = function (n, done) {
    var r = gv9.apply(this, arguments);
    try {
      var sheets = document.querySelectorAll('.sheet'), sh = sheets[sheets.length - 1], box = sh && sh.querySelector('.gacts'), stone = sh && sh.querySelector('.stone');
      var plot = G.PLOTS[n.plot || 0];
      if (stone) stone.appendChild(h('div', { class: 'plot' }, plot.i + ' ' + T(plot.n)));
      if (box) {
        box.appendChild(h('button', { class: 'gact', onclick: tap(async function () {
          var s = G.S;
          if (n.visitY === s.year && n.visits >= 3) { UI.toast(G.L('今年已经来过好几次了。|You\'ve already been several times this year.')); return; }
          n.visits = n.visitY === s.year ? (n.visits || 0) + 1 : 1; n.visitY = s.year;
          if (haunted(n)) {
            var ht = G.pick(HAUNT); G.dStart(); for (var hk in ht[1]) G.addStat(hk, ht[1][hk]); var hl = G.dEnd();
            await G.result(G.L('扫墓|At the Grave'), G.L(ht[0], { n: n.name }), null, hl, '👻'); return;
          }
          G.dStart(); G.addStat('happy', 2); G.addStat('eq', 1, true); G.addStat('stress', -4); var dl = G.dEnd();
          await G.result(G.L('扫墓|At the Grave'), G.L(G.pick(GRAVE_TALES), { n: n.name }), null, dl, '🕯️');
        }) }, T('🕯️ 祭扫|🕯️ Pay your respects')));
        if ((n.plot || 0) < G.PLOTS.length - 1) box.appendChild(h('button', { class: 'gact', onclick: tap(async function () {
          var items = G.PLOTS.map(function (pl, i) { return { t: pl.n, icon: pl.i, sub: i <= (n.plot || 0) ? G.L('现在的位置|Where they rest now') : G.M(G.$(pl.usd)), dis: i <= (n.plot || 0) || !G.canPay(G.$(pl.usd)) }; });
          var i = await UI.pick({ title: G.L('迁到更好的陵园|Move to a Finer Resting Place'), text: G.L('让{n}睡在一个更安静、更好看的地方。|Let {n} rest somewhere quieter and more beautiful.', { n: n.name }), items: items });
          if (i < 0 || i <= (n.plot || 0)) return;
          if (!G.pay(G.$(G.PLOTS[i].usd))) return;
          n.plot = i; G.addStat('happy', 4); G.addStat('karma', 2, true);
          G.log('你把{n}迁到了{p}。|You moved {n} to {p}.', { n: n.name, p: G.PLOTS[i].n });
          UI.toast(G.L('迁葬完成。|The move is done.'));
          var pd = stone && stone.querySelector('.plot'); if (pd) pd.textContent = G.PLOTS[i].i + ' ' + T(G.PLOTS[i].n);
        }) }, T('🏛️ 迁到更好的陵园|🏛️ Move to a finer cemetery')));
      }
    } catch (e) { console.error(e); }
    return r;
  };
})();
