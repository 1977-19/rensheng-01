/* conq2 — unifier titles: unify the whole world or a whole region and earn a title that is shown on the home screen,
   passed on to the heir, and unlocks its own stories. */
(function () {
  'use strict';
  if (!G || !G.conq || !G.UI) return;
  var h = G.h, UI = G.UI, T = UI.T, tap = UI.tap, N = G.N;
  var S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  var REG = [
    { id: 'eastasia', i: '🏯', n: '统一东亚|Unifier of East Asia', ids: ['cn', 'jp', 'kr', 'kp', 'mn'] },
    { id: 'seasia', i: '🌴', n: '统一东南亚|Unifier of Southeast Asia', ids: ['vn', 'th', 'mm', 'id', 'ph', 'my', 'sg'] },
    { id: 'southasia', i: '🕌', n: '统一南亚与中亚|Unifier of South & Central Asia', ids: ['in', 'pk', 'kz'] },
    { id: 'mideast', i: '🐪', n: '统一中东|Unifier of the Middle East', ids: ['ir', 'iq', 'sa', 'tr'] },
    { id: 'europe', i: '🏰', n: '统一欧洲|Unifier of Europe', ids: ['gb', 'fr', 'de', 'it', 'es', 'pt', 'nl', 'se', 'no', 'pl', 'ua', 'gr', 'ro'] },
    { id: 'africa', i: '🦁', n: '统一非洲|Unifier of Africa', ids: ['eg', 'ng', 'za', 'ke', 'et', 'ma'] },
    { id: 'namerica', i: '🗽', n: '统一北美|Unifier of North America', ids: ['us', 'ca', 'mx', 'cu'] },
    { id: 'samerica', i: '🌎', n: '统一南美|Unifier of South America', ids: ['br', 'ar', 'cl', 'pe', 'co'] },
    { id: 'oceania', i: '🦘', n: '统一大洋洲|Unifier of Oceania', ids: ['au', 'nz'] }
  ];
  var WORLD = { id: 'world', i: '🌍', n: '世界统一者|World Unifier' };
  var ALL = {}; REG.concat([WORLD]).forEach(function (r) { ALL[r.id] = r; });
  G.CQ_TITLES = ALL;

  function meta() { G.meta = G.meta || {}; var m = G.meta.cq2 = G.meta.cq2 || { got: {}, heir: [], line: 0 }; return m; }
  function owned(c, id) { var e = c.n[id]; return id === c.home || (e && (e.owner === c.home || (e.vassal && !e.dead))); }
  G.cqProgress = function (r) { var c = G.conq.state && G.conq.state(); if (!c) return [0, r.ids.length]; var k = 0; r.ids.forEach(function (id) { if (owned(c, id)) k++; }); return [k, r.ids.length]; };
  function mine() { var p = P(); return (p && p.flags && p.flags.cq) || {}; }
  function inh() { var p = P(); return (p && p.flags && p.flags.cqInh) || []; }

  function award(r, Q) {
    var p = P(); p.flags.cq = p.flags.cq || {}; if (p.flags.cq[r.id]) return;
    p.flags.cq[r.id] = S().year;
    var m = meta(); m.got[r.id] = (m.got[r.id] || 0) + 1; if (m.heir.indexOf(r.id) < 0) m.heir.push(r.id);
    try { G.saveMeta(); } catch (e) { }
    G.major('称号「{n}」：你的名字将写进史书，并传给后代。|Title "{n}": your name enters the history books and passes to your heirs.', { n: r.n });
    G.addStat('fame', r.id === 'world' ? 25 : 10); G.addStat('karma', -1);
    try { UI.toast(G.L('🏅 获得称号「{n}」|🏅 Title earned: {n}', { n: r.n })); } catch (e) { }
    if (Q) Q.push({ id: 'cq_win', prm: { n: G.T(r.n), i: r.i } });
  }

  var mt = G.money.tick;
  G.money.tick = function (Q) {
    var r = mt.apply(this, arguments), p = P(), s = S(); if (!p || !s || s.dead) return r;
    try {
      var m = meta(), f = p.flags;
      if (!f.cqApplied) { // first yearly tick of a life: inherit the line's titles, or start a fresh line
        f.cqApplied = 1;
        if (f.heir && m.heir.length) {
          f.cqInh = m.heir.slice(); m.line = (m.line || 0) + 1; f.cqGen = m.line;
          G.addStat('fame', Math.min(30, 6 * f.cqInh.length));
          G.log('🏅 你继承了先辈的称号：{t}。人们对你的期待，和敌人的目光，一起落在你肩上。|🏅 You inherit your forebears\' titles: {t}. The world\'s expectations — and its enemies — land on your shoulders.', { t: f.cqInh.map(function (id) { return G.T(ALL[id].n); }).join('、') });
        } else if (!f.heir) { m.heir = []; m.line = 0; }
        try { G.saveMeta(); } catch (e) { }
      }
      var c = G.conq.state && G.conq.state();
      if (c && G.conq.isRuler()) {
        if (c.flags && c.flags.unifier) award(WORLD, Q);
        REG.forEach(function (rg) { if (!f.cq || !f.cq[rg.id]) { var pr = G.cqProgress(rg); if (pr[0] === pr[1]) award(rg, Q); } });
      }
      // stories: the earner and the heirs
      var has = Object.keys(mine()).length, ih = inh().length;
      if (Q && (has || ih) && G.ch(.28)) {
        f.cqSeen = f.cqSeen || {};
        var pool = [];
        if (has) ['cq_e1', 'cq_e2'].forEach(function (id) { pool.push(id); });
        if (ih) ['cq_i1', 'cq_i2', 'cq_i3', 'cq_i4', 'cq_i5'].forEach(function (id) { pool.push(id); });
        pool = pool.filter(function (id) { return !f.cqSeen[id] && ok(id, p); });
        if (pool.length) { var id = G.pick(pool); f.cqSeen[id] = 1; Q.push({ id: id }); }
      }
    } catch (e) { }
    return r;
  };
  function ok(id, p) {
    var a = p.age, k = N.rel('child').some(function (x) { return x.alive && N.age(x) >= 10; });
    return { cq_e1: a >= 25, cq_e2: a >= 35 && k, cq_i1: a >= 14, cq_i2: a >= 24, cq_i3: a >= 30, cq_i4: a >= 38, cq_i5: a >= 50 }[id];
  }

  /* ---- family label ---- */
  wrap(G, 'famTags', function (o, a) {
    var t = o.apply(this, a) || [], p = a[0] || P();
    try { if (p && p.flags) { if (p.flags.cq && Object.keys(p.flags.cq).length) t = [['统一者世家|House of the Unifier']].concat(t); else if (p.flags.cqInh && p.flags.cqInh.length) t = [['统一者之后|Heir of the Unifier']].concat(t); } } catch (e) { }
    return t;
  });
  wrap(G, 'title', function (o, a) {
    var t = o.apply(this, a), p = P();
    try {
      if (p && !S().dead && p.flags && G.join) {
        var q = p.flags.cq || {}, add = null;
        if (q.world) add = '🌍世界统一者|🌍World Unifier';
        else {
          var rs = REG.filter(function (r) { return q[r.id]; });
          if (rs.length) add = '🏅' + rs.slice(0, 2).map(function (r) { return r.n.split('|')[0].replace('统一', ''); }).join('、') + '统一者' + (rs.length > 2 ? '等' : '') + '|🏅' + rs.slice(0, 2).map(function (r) { return r.n.split('|')[1].replace('Unifier of ', ''); }).join(' & ') + ' Unifier';
          else if (p.flags.cqInh && p.flags.cqInh.length) add = (p.flags.cqInh.indexOf('world') >= 0 ? '🌍' : '🏅') + '统一者之后|' + (p.flags.cqInh.indexOf('world') >= 0 ? '🌍' : '🏅') + 'Heir of the Unifier';
        }
        if (add) t = G.join([t, add], ' · ', ' · ');
      }
    } catch (e) { }
    return t;
  });

  /* ---- stories ---- */
  var O = G.EH.O;
  G.evs([
    { id: 'cq_win', sys: 1, title: '史书上的一页|A Page of History', icon: '🏅', t: '史官们连夜赶来，请你为这一刻定下基调：“{n}”——这个名字，会被千年后的孩子背诵。|Chroniclers rush in to ask how this moment should be remembered: "{n}" — a name children will memorise in a thousand years.', o: [
      O('昭告天下，举行盛大庆典|Proclaim it with a grand festival', function (c) { c.pay(c.$(500000)); c.add('fame', 8); c.add('happy', 5); return '庆典持续了七天七夜。万民欢呼，也有人在暗处沉默。|The festival lasted seven days and nights. The crowds roared; some watched in silence from the dark.'; }),
      O('大赦天下，宽恕旧敌|Pardon the old enemies', function (c) { c.add('karma', 8); c.add('fame', 4); c.add('eq', 3); return '你释放了战俘，归还了战利品。史官在“仁”字上，写了很久。|You freed prisoners and returned spoils. The chronicler lingered long over the word "mercy".'; }),
      O('低调处理，继续赶路|Keep it quiet and move on', function (c) { c.add('stress', -3); c.add('eq', 2); return '你对史官说：“让后人去评说吧。”那晚，你一个人在地图前站了很久。|You told the chronicler: "Let posterity judge." That night you stood alone before the map for a long time.'; })
    ] },
    { id: 'cq_e1', sys: 1, title: '史官的来访|The Historian Calls', icon: '📜', t: '一位白发史官求见，他想为你写传。他说：“真实的历史，从不止一面。”|A grey-haired historian asks to write your biography. "True history," he says, "never has only one side."', o: [
      O('开放全部档案|Open every archive', function (c) { c.add('karma', 4); c.add('fame', 5); c.add('stress', 3); return '传记出版后，有人骂你，有人哭了。你读到那句“他不完美，但他做到了”，沉默良久。|When the book came out, some cursed you, some wept. You read the line "He was not perfect, but he did it," and sat in silence.'; }),
      O('只给他看辉煌的部分|Show only the glory', function (c) { c.add('fame', 8); c.add('karma', -4); return '书里全是荣光。可你知道，那些被删去的名字，会在夜里来找你。|The book is all glory. But you know the names cut from it will find you at night.'; }),
      O('让他三年后再来|Tell him to return in three years', function (c) { c.add('eq', 3); return '史官笑着鞠躬。有些故事，确实还没到该写完的时候。|The historian bowed, smiling. Some stories truly are not ready to be finished.'; })
    ] },
    { id: 'cq_e2', sys: 1, title: '王冠的重量|The Weight of the Crown', icon: '👑', t: '孩子站在巨大的世界地图前，仰头问你：“爸爸/妈妈，这一整张图，都是我们家的吗？”|Your child stands before the giant world map and asks: "Is this whole map ours?"', o: [
      O('告诉ta：那是责任，不是财产|"It is a duty, not a possession."', function (c) { c.add('eq', 4); c.add('karma', 3); c.add('happy', 3); return '孩子点点头，把小手按在地图的一小块上：“那我要先照顾好这里。”|The child nodded and pressed a small hand on one corner: "Then I\'ll look after this part first."'; }),
      O('带ta走遍边境，亲眼看看|Take them to every frontier', function (c) { c.pay(c.$(80000)); c.add('eq', 3); c.add('smarts', 3); return '你们坐着马车走了三个月。孩子回来后，第一次主动问起“我们的邻居过得怎么样”。|You travelled for three months. Back home, the child asked for the first time how the neighbours were faring.'; }),
      O('说：对，全都是|"Yes — all of it."', function (c) { c.add('happy', 1); c.add('karma', -3); return '孩子笑了。你却忽然觉得，自己亲手把一个沉重的东西递给了他。|The child grinned. You suddenly felt you had handed over something terribly heavy.'; })
    ] },
    { id: 'cq_i1', sys: 1, title: '祖辈的旗帜|The Ancestor\'s Banner', icon: '🚩', t: '祠堂深处，挂着一面褪色的旗帜。家里人说，那是你的祖辈统一天下时用过的。|Deep in the ancestral hall hangs a faded banner — the one your forebear carried when they united the realm.', o: [
      O('把它擦拭干净，挂回大厅|Clean it and hang it in the hall', function (c) { c.add('fame', 3); c.add('eq', 3); c.add('happy', 3); return '旗帜重新展开的一刻，仆人们都不由自主地站直了身体。|As the banner unfurled again, even the servants straightened up without meaning to.'; }),
      O('问长辈那段历史的真相|Ask the elders for the truth', function (c) { c.add('smarts', 3); c.add('eq', 4); return '长辈沉默很久，说：“荣耀是真的，血也是真的。”|The elder was silent for a long while: "The glory was real. So was the blood."'; }),
      O('不感兴趣，转身走开|Turn away, uninterested', function (c) { c.add('happy', 1); c.add('eq', -1); return '你走出祠堂，阳光很亮。有些东西，不是每个后人都想背。|You walked out into bright sunlight. Not every heir wants to carry such things.'; })
    ] },
    { id: 'cq_i2', sys: 1, title: '旧敌的后人|The Enemy\'s Heir', icon: '🕊️', t: '一位陌生的年轻人求见。他自称是被你祖辈征服的国家的末代王族后裔，眼神里有恨，也有好奇。|A young stranger asks to see you — a descendant of the royal house your forebear conquered. His eyes hold hatred, and curiosity.', o: [
      O('以礼相待，邀他同席|Receive him as a guest', function (c) { c.add('karma', 5); c.add('eq', 4); c.add('fame', 3); return '你们谈了整晚。他最后说：“我恨的是历史，不是你。”这是你听过最重的一句宽恕。|You talked all night. At last he said: "I hate history, not you." It was the heaviest forgiveness you ever heard.'; }),
      O('加强警卫，婉拒会面|Double the guard and refuse', function (c) { c.pay(c.$(20000)); c.add('stress', 3); return '你什么也没发生，可很多个夜里，你都听见走廊里有脚步声。|Nothing happened. Yet many nights you heard footsteps in the corridor.'; }),
      O('归还他家族的旧物|Return his family\'s heirlooms', function (c) { c.add('karma', 6); c.add('fame', 4); return '他捧着那只旧匣子，肩膀轻轻发抖。你们没有成为朋友，却也不再是敌人。|He held the old casket, shoulders trembling. You did not become friends — but you stopped being enemies.'; })
    ] },
    { id: 'cq_i3', sys: 1, title: '“统一者之后”|"Heir of the Unifier"', icon: '🏛️', t: '所到之处，人们都会低声议论：“看，那是统一者的后人。”你不知该骄傲，还是该逃开。|Wherever you go, people murmur: "Look — the Unifier\'s heir." You cannot tell whether to feel proud or to run.', o: [
      O('配得上这个名字，努力做事|Live up to the name', function (c) { c.add('smarts', 3); c.add('stress', 4); c.add('fame', 4); return '你每天比别人早起一个时辰。几年后，人们不再说“某某的后人”，而是直接叫你的名字。|You rose an hour before everyone else. Years later, people stopped saying "so-and-so\'s heir" and simply said your name.'; }),
      O('隐姓埋名，过自己的生活|Live quietly under another name', function (c) { c.add('happy', 5); c.add('stress', -5); c.add('fame', -3); return '你在一个陌生的小镇住了一年。那一年，没人知道你是谁，你第一次睡了一个整觉。|You spent a year in a small unknown town. Nobody knew who you were, and for the first time you slept right through.'; }),
      O('利用名声广交盟友|Use the name to make allies', function (c) { c.add('fame', 5); c.add('eq', 2); G.addMoney(G.$(40000)); return '名字真是一把钥匙。你打开了很多扇门，也有几扇，你后来后悔推开了。|A name is a key. It opened many doors — and a few you later regretted pushing.'; })
    ] },
    { id: 'cq_i4', sys: 1, title: '族谱添页|A New Page in the Genealogy', icon: '📖', t: '家族的族谱要续写新的一页。长辈问你：“你想让后人怎样记住你这一代？”|The family genealogy needs a new page. An elder asks: "How do you want future generations to remember yours?"', o: [
      O('写下“守成，而不是扩张”|"We kept, and did not expand."', function (c) { c.add('karma', 4); c.add('eq', 4); c.add('stress', -3); return '你写下了这句话。很多年后，它被刻在了族谱的封面上。|You wrote it down. Many years later it was carved on the cover of the genealogy.'; }),
      O('写下“我们还没有完成”|"We are not finished."', function (c) { c.add('fame', 4); c.add('stress', 3); c.add('smarts', 2); return '这句话传了下去，成了你们家的一句口号，也成了一道枷锁。|The line was passed down, becoming both a family motto and a shackle.'; }),
      O('留一页空白|Leave the page blank', function (c) { c.add('eq', 5); c.add('happy', 3); return '长辈看着空白，笑了：“好，让后人自己写。”|The elder looked at the blank page and smiled: "Good. Let them write their own."'; })
    ] },
    { id: 'cq_i5', sys: 1, title: '纪念碑揭幕|The Monument Unveiled', icon: '🗿', t: '首都广场上，为统一天下的先祖建造的纪念碑竣工了。他们请你，为它揭幕。|In the capital square, the monument to your forebear\'s unification is complete. You are asked to unveil it.', o: [
      O('在碑前致辞，纪念无名的士兵|Speak, and honour the nameless soldiers', function (c) { c.add('karma', 5); c.add('fame', 6); c.add('eq', 3); return '你说到最后，广场上有人哭了。纪念碑背面，后来多了一行小字：“无名者之碑”。|By the end of your speech people in the square were weeping. A small line was later added on the back: "To the Unnamed."'; }),
      O('出席，但不多说|Attend, but say little', function (c) { c.add('fame', 3); return '红绸落下，碑身在阳光里闪着光。你看着它，心里很安静。|The red silk fell and the stone shone in the sun. You looked at it, quite calm.'; }),
      O('拒绝出席，派代表去|Send a representative instead', function (c) { c.add('stress', -2); c.add('fame', -2); return '有人说你傲慢，也有人说你清醒。你自己也不确定。|Some called you arrogant, others called you wise. You were not sure yourself.'; })
    ] }
  ]);

  /* ---- home screen: the title wall ---- */
  var start0 = UI.start;
  UI.start = function () {
    var r = start0.apply(this, arguments);
    try {
      var tag = document.getElementById('v45tag'), m = meta();
      if (tag && !document.getElementById('cq2strip')) {
        var ids = Object.keys(m.got).filter(function (k) { return ALL[k]; });
        var strip = h('div', { id: 'cq2strip', style: { textAlign: 'center', margin: '0 auto 10px', maxWidth: '370px' } });
        if (ids.length) {
          var chips = h('div', { class: 'v45chips' });
          ids.forEach(function (id) { chips.appendChild(h('span', { style: { borderColor: 'var(--gold)' } }, ALL[id].i + ' ', T(ALL[id].n), m.got[id] > 1 ? h('b', null, ' ×' + m.got[id]) : null)); });
          strip.appendChild(h('div', { style: { fontSize: '12.5px', color: '#f3e6c4', marginBottom: '2px' } }, T('🏅 我的称号|🏅 My titles')));
          strip.appendChild(chips);
          if (m.heir && m.heir.length) strip.appendChild(h('div', { style: { fontSize: '12px', color: '#d9cba6' } }, T('称号会传给继承人，并开启专属剧情|Titles pass to your heir and unlock special stories')));
        } else {
          strip.appendChild(h('div', { style: { fontSize: '12px', color: '#d9cba6' } }, T('🏅 统一世界或一个地区，可获得称号，并传给子女|🏅 Unify the world or a region to earn a title your heirs inherit')));
        }
        tag.parentNode.insertBefore(strip, tag.nextSibling);
      }
    } catch (e) { }
    return r;
  };

  /* ---- conquest page: region progress ---- */
  wrap(UI, 'conquestPage', function (o, a) {
    var r = o.apply(this, a);
    setTimeout(function () {
      try {
        var top = document.querySelector('.conq-top'); if (!top || document.getElementById('cq2card')) return;
        var card = h('div', { id: 'cq2card', class: 'card', style: { marginTop: '10px' } }, h('h5', null, T('🏅 统一称号|🏅 Unifier titles')));
        var have = mine();
        [WORLD].concat(REG).forEach(function (rg) {
          var done = !!have[rg.id], pr = rg.id === 'world' ? [Math.round(G.conq.share ? G.conq.share() : 0), 90] : G.cqProgress(rg);
          card.appendChild(h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '3px 0' } },
            h('span', null, (done ? '✅ ' : rg.i + ' ') + T(rg.n)), h('b', { class: 'num' }, done ? T('已获得|Earned') : pr[0] + '/' + pr[1] + (rg.id === 'world' ? '%' : ''))));
        });
        card.appendChild(h('div', { style: { fontSize: '12px', color: 'var(--ink2)', marginTop: '6px' } }, T('占领或使其成为附庸，都算统一。称号会遗传给继承人。|Annexing or making a vassal both count. Titles pass to your heir.')));
        top.parentNode.appendChild(card);
      } catch (e) { }
    }, 60);
    return r;
  });
})();
