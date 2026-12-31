/* gene2 (v3.0.85): looks ceiling like IQ, company grows with IQ ceiling, successor display after inheriting
   + more per-child stories, fewer repeated leader stories, family matchmaking for red/rich kids,
   richest-list families +80% wealth and much harder marriage, no darkest skin tones,
   and a permanent family history (grandfather stays grandfather across generations). */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ================= 1. 颜值上限：和智商上限同一套规则 ================= */
  function looksCapOf(p) {
    p = p || P(); if (!p) return 80;
    var g = G.gene ? G.gene(p) : (p.gene = p.gene || { iq: 100, eq: 75 });
    if (g.looks == null) {
      var boost = (G.has && G.has('beauty') ? 10 : 0) + (G.has && G.has('cute') ? 6 : 0);
      g.looks = clamp(Math.round(G.nrm(72, 14) + boost), 35, 100);
      g.looks = Math.max(g.looks, Math.round(p.st.looks || 0)); // old saves never below current
    }
    return g.looks;
  }
  G.looksCap = looksCapOf;
  function npcLooksCap(n) {
    if (n.looksCap == null) n.looksCap = clamp(Math.round((n.looks || 50) + G.ri(2, 18)), 35, 100);
    return n.looksCap;
  }
  G.npcLooksCap = npcLooksCap;
  function enforceLooks(p) { if (p && p.st.looks > looksCapOf(p)) p.st.looks = looksCapOf(p); }
  wrap(G, 'addStat', function (o, a) {
    var k = a[0], n = a[1], p = P();
    if (p && k === 'looks' && n > 0) n *= .45; // looks grows slowly toward its ceiling, like IQ
    var r = o.call(this, k, n, a[2]);
    if (p && k === 'looks') { try { enforceLooks(p); } catch (e) { } }
    return r;
  });
  wrap(G.life, 'create', function (o, a) {
    var r = o.apply(this, a), p = P();
    try { if (p) { if (p.gene) delete p.gene.looks; var c = looksCapOf(p); p.st.looks = Math.min(p.st.looks, Math.max(10, Math.round(c * (.72 + Math.random() * .22)))); } } catch (e) { }
    return r;
  });
  wrap(G.love, 'baby', async function (o, a) {
    var other = a[0], adopted = a[1], k = await o.apply(this, a);
    try {
      if (k) {
        if (adopted || !other) k.looksCap = clamp(Math.round(G.nrm(72, 14)), 35, 100);
        else k.looksCap = clamp(Math.round((looksCapOf() + npcLooksCap(other)) / 2 + G.ri(-6, 6)), 35, 100); // parents blend, like IQ
        if (k.looks > k.looksCap) k.looks = k.looksCap;
      }
    } catch (e) { }
    return k;
  });
  if (G.family && G.family.growKid) wrap(G.family, 'growKid', function (o, a) {
    var k = a[0], r = o.apply(this, a);
    try {
      var c = npcLooksCap(k);
      if ((k.stateHeir || k.companion) && k.alive && N.age(k) <= 45) { k.looksCap = clamp(c + G.ri(1, 2), 35, 100); c = k.looksCap; } // successor at your side gains ceiling
      if (k.looks > c) k.looks = c;
    } catch (e) { }
    return r;
  });

  /* ================= 7. 取消黑色肤色（最深两档不再生成，旧存档自动收敛） ================= */
  N.skinFor = function (cid) {
    var w = (G.C[cid] || G.C.cn).skin || [1, 4, 2, 1];
    return G.wpick([0, 1, 2, 3], function (i) { return (w[i] || 0) + .2; });
  };
  wrap(N, 'make', function (o, a) { var n = o.apply(this, a); if (n && n.skin > 3) n.skin = 3; return n; });
  function fixSkins() {
    var s = S(); if (!s) return;
    if (s.p && s.p.skin > 3) s.p.skin = 3;
    if (s.npcs) Object.keys(s.npcs).forEach(function (id) { var n = s.npcs[id]; if (n && n.skin > 3) n.skin = 3; });
  }

  /* ================= 8. 家族史：祖辈身份永久固定，继承切换不变 ================= */
  function ident(n) { return n ? String(n.name) + '|' + n.by : ''; }
  function recordFam(n, role) {
    var s = S(); if (!s || !n || !n.name) return;
    s.famHist = s.famHist || [];
    var key = ident(n), e = null;
    for (var i = 0; i < s.famHist.length; i++) if (s.famHist[i].key === key) { e = s.famHist[i]; break; }
    if (!e) { e = { key: key, name: n.name, sur: n.sur || '', giv: n.giv || '', by: n.by, g: n.g, skin: Math.min(3, n.skin == null ? 1 : n.skin), av: n.av || null, roles: [] }; s.famHist.push(e); }
    if (role && e.roles.indexOf(role) < 0) e.roles.push(role);
    if (n.died) e.died = n.died;
    if (n.alive === false && !e.died) e.died = s.year;
    return e;
  }
  G.famHistRecord = recordFam;
  function snapshotFamily() {
    var s = S(), p = P(); if (!s || !p) return;
    recordFam({ name: p.name, sur: p.sur, giv: p.giv, by: p.birthYear, g: p.g, skin: p.skin, av: p.avSeed, alive: !s.dead }, '本人|Self');
    N.all(function (n) { return ['father', 'mother', 'grand', 'sibling', 'spouse', 'child', 'grandchild', 'greatgrand', 'kin'].indexOf(n.rel) >= 0; })
      .forEach(function (n) { recordFam(n, n.rel); });
  }
  G.famHistSnapshot = snapshotFamily;
  function restoreElder(snap, rel, side) {
    /* snap: {name,sur,giv,by,g,alive,died,skin,av,job,wealth,aff,c,cul} — same person, never a stranger */
    if (!snap) return null;
    var s = S(), found = N.all(function (n) { return ident(n) === ident(snap); })[0];
    if (!found) {
      found = N.make({ rel: rel, g: snap.g, by: snap.by, name: snap.name, sur: snap.sur, giv: snap.giv, c: snap.c || P().country, cul: snap.cul, aff: snap.aff == null ? 60 : snap.aff, job: snap.job || '退休|Retired', wealth: snap.wealth || 0, looks: snap.looks, smarts: snap.smarts, eq: snap.eq, skin: Math.min(3, snap.skin == null ? 1 : snap.skin) });
      if (snap.av) found.av = snap.av;
      if (!snap.alive) { found.alive = false; found.died = snap.died || s.year; }
    }
    found.rel = rel; if (side) found.side = side; found.pin = 1;
    recordFam(found, rel);
    return found;
  }
  function snapOf(n) {
    return n ? { name: n.name, sur: n.sur, giv: n.giv, by: n.by, g: n.g, alive: n.alive, died: n.died, skin: n.skin, av: n.av, job: n.job, wealth: n.wealth, aff: n.aff, c: n.c, cul: n.cul, looks: n.looks, smarts: n.smarts, eq: n.eq, rel: n.rel, side: n.side, kids: (n.kids || []).slice(), spouseId: n.spouseId } : null;
  }

  /* ================= 3. 继承人：继承孩子时也显示 + 专属剧情 ================= */
  var CMP_N = { chosen: '天选继承人|born chosen heir', smart: '聪慧过人|brilliant', shy: '胆小怕生|shy', rebel: '叛逆不想接班|rebellious', sweet: '嘴甜讨喜|sweet-talking', steady: '沉稳踏实|steady' };
  function cmpSnap(kid) {
    if (!kid || !(kid.stateHeir || kid.companion || kid.cmpY)) return null;
    return { type: kid.cmpType || (G.cmpTypeOf ? G.cmpTypeOf(kid) : 'steady'), y: kid.cmpY || S().year, endY: kid.cmpEndY || null, country: kid.cmpCountry || P().country, stage: kid.cmpStage || 0 };
  }
  function applyCmpSelf(snap) {
    var p = P(); if (!p || !snap) return;
    p.flags.cmpSelf = snap;
    var title = snap.country === 'kp' ? '最高领导人|Supreme Leader' : '国家主席|State President';
    G.major('👑 你是跟在{t}身边培养的接班人|👑 You were groomed at the {t}\'s side', { t: title });
    G.log('你从{y}年起跟在{t}身边做接班人（{k}），这段经历写进了家族史。|Since {y} you were groomed as successor at the {t}\'s side ({k}); it is written into the family history.', { y: snap.y, t: title, k: CMP_N[snap.type] || snap.type });
  }
  var title0 = G.title;
  if (title0) G.title = function () {
    var t = title0.apply(this, arguments), p = P();
    if (p && p.flags && p.flags.cmpSelf && !/接班人培养|Successor-trained/.test(String(t))) return t + ' · 👑 接班人培养出身| · 👑 Successor-trained';
    return t;
  };
  /* child page: caps + successor status already there; add ceiling rows */
  wrap(G, 'npcInfo', function (o, a) {
    var rows = o.apply(this, a) || [], n = a[0];
    try {
      if (n && (n.rel === 'child' || n.rel === 'grandchild')) {
        if (G.kidGene) rows.push(['智商上限|IQ ceiling', String(G.kidGene(n).iq)]);
        rows.push(['颜值上限|Looks ceiling', String(npcLooksCap(n))]);
      }
      var s = S(), e = s && s.famHist && s.famHist.filter(function (x) { return x.key === ident(n); })[0];
      if (e && e.roles && e.roles.length > 1) rows.push(['家族史|Family history', G.L('身份固定不变（{r}）|Identity fixed ({r})', { r: e.roles.join('/') })]);
    } catch (err) { }
    return rows;
  });

  /* more per-child successor stories: stage 1-3 for each of the six types */
  var MORE = {
    chosen: [['天选者的日常', 'The Chosen One\'s Routine', '🌟', '{n}的作息表排到了分钟：晨读、旁听、体能、礼仪。ta却偷偷在表角画了一只小狗。|{n}\'s schedule is timed to the minute, yet a tiny dog is doodled in its corner.'],
      ['第一次替你签字', 'Signing in Your Name', '✍️', '一份不重要的文件送到{n}面前，秘书说：您签也一样。ta握笔的手停了很久。|A minor document lands before {n}: “Your signature will do.” The pen hovers a long time.'],
      ['天选者的疑问', 'The Chosen One\'s Question', '🌌', '深夜{n}问你：如果我不是天选的，你还会选我吗？|Late at night {n} asks: if I weren\'t chosen, would you still pick me?']],
    smart: [['小参谋的报告', 'The Little Adviser\'s Report', '🧠', '{n}自己写了一份十页报告，结论和智库的完全相反，数据却更扎实。|{n} wrote a ten-page report contradicting the think tank — with better data.'],
      ['被数据难住', 'Stumped by Data', '📊', '第一次，{n}盯着报表看了整晚也没想通，跑来敲你的门。|For once {n} stared at the figures all night, then knocked on your door.'],
      ['聪慧者的孤独', 'The Brilliant One\'s Loneliness', '🌙', '同龄人聊的{n}都觉得幼稚，成年人又只把ta当孩子。ta越来越沉默。|Peers bore {n}; adults treat them as a child. They grow quieter.']],
    shy: [['小声的演讲', 'A Quiet Speech', '🐣', '{n}在小范围座谈上第一次主动发言，声音不大，但每句都说到了点子上。|At a small seminar {n} speaks up for the first time — quiet, but every sentence lands.'],
      ['怕生的孩子交朋友', 'The Shy Child Makes a Friend', '🤲', '警卫的女儿和{n}成了朋友，两人在官邸花园里交换了秘密。|The guard\'s daughter befriends {n}; they trade secrets in the residence garden.'],
      ['站在灯光下', 'Standing in the Light', '💡', '直播镜头前，{n}深吸一口气，没有躲。|Before the live cameras, {n} breathes deep and does not hide.']],
    rebel: [['叛逆者的条件', 'The Rebel\'s Terms', '🔥', '{n}列了一张清单：接班可以，但要先去基层干三年、不许包办婚姻、周末归自己。|{n} lists terms: three years at the grassroots, no arranged marriage, weekends their own.'],
      ['街头的一天', 'A Day on the Street', '🚶', '{n}乔装去夜市摆了一天摊，回来兴奋地说：这才是人间。|Disguised, {n} ran a night-market stall for a day: “This is real life.”'],
      ['叛逆者的担当', 'The Rebel Steps Up', '🛡️', '危机时所有人慌了，偏偏{n}站出来稳住了场面，事后却说：别指望我次次这样。|In the crisis {n} steadied everyone, then muttered: don\'t expect this every time.']],
    sweet: [['嘴甜者的情报网', 'The Charmer\'s Network', '🍬', '官邸上下都愿意跟{n}说心里话，ta听到的消息比秘书处还快。|Everyone confides in {n}; they hear news faster than the secretariat.'],
      ['讨喜的代价', 'The Price of Charm', '🎭', '{n}对谁都笑，回到房间却累得一句话不想说。|{n} smiles at everyone, then comes home too tired to speak.'],
      ['一句话解围', 'One Sentence Saves the Day', '🥂', '谈判僵住了，{n}一句玩笑让两边都笑了，僵局松动了。|Talks deadlocked until {n}\'s joke made both sides laugh.']],
    steady: [['沉稳者的账本', 'The Steady One\'s Ledger', '🧱', '{n}把经手的事全记在账本上，三年了，一笔不差。|{n} logs everything handled; three years, not one entry off.'],
      ['不被看见的功劳', 'Unseen Credit', '🌾', '项目成了，功劳记在别人名下，{n}只是笑笑，继续干活。|The project succeeded, credit went elsewhere, {n} just smiled and worked on.'],
      ['定海神针的夜晚', 'The Anchor\'s Night', '⚓', '又是一个不眠夜，{n}把热茶放在你手边，自己守在门外。|Another sleepless night; {n} sets hot tea by your hand and keeps watch outside.']]
  };
  Object.keys(MORE).forEach(function (type) {
    MORE[type].forEach(function (m, i) {
      var stage = i + 1;
      G.evs([{ id: 'cmpM_' + type + stage, sys: 1, title: m[0] + '|' + m[1], icon: m[2], t: m[3], o: [
        { t: '陪ta聊聊|Talk it through', run: function (c) { var n = c.npc; if (n) { N.addAff(n, 6); n.eq = clamp((n.eq || 50) + 2, 1, 100); n.cmpMStage = Math.max(n.cmpMStage || 0, stage); if (G.kidLog) G.kidLog(n, m[0] + '|' + m[1]); } return '父子/母女之间，有些话说开了。|Some things were finally said between parent and child.'; } },
        { t: '让ta自己消化|Let them process it alone', run: function (c) { var n = c.npc; if (n) { n.smarts = clamp((n.smarts || 50) + 1, 1, 100); n.cmpMStage = Math.max(n.cmpMStage || 0, stage); if (G.kidLog) G.kidLog(n, m[0] + '|' + m[1]); } return '孩子把这件事记在了心里，慢慢长大。|The child kept it in their heart and grew.'; } }
      ] }]);
    });
  });
  /* successor memories after you inherit that child */
  Object.keys(CMP_N).forEach(function (type) {
    G.evs([{ id: 'cmpSelf_' + type, sys: 1, title: '接班人的记忆|Successor Memories', icon: '👑',
      t: '你想起小时候跟在父辈身边出席大场面的日子——' + String(CMP_N[type]).split('|')[0] + '的你，就是这样长大的。|You remember the great occasions at your parent\'s side — that is how a ' + String(CMP_N[type]).split('|')[1] + ' grew up.',
      o: [{ t: '把这段经历用在治国/做事上|Put it to use', run: function () { G.addStat('eq', 2); G.addStat('fame', 2); return '那些年的耳濡目染，成了你最稳的底气。|Those years beside power became your steadiest ground.'; } },
          { t: '只想做回普通人|Just be ordinary', run: function () { G.addStat('happy', 3); G.addStat('stress', -3); return '你笑了笑，把回忆收好，继续过日子。|You smile, put the memory away, and live on.'; } }] }]);
  });

  /* ================= 4. 主席剧情降频去重 ================= */
  function leaderStory(id) { return /^(cmp_|cmpM_|st_|nat_|gov_|cq_|sys_nat|leader_)/.test(id || ''); }
  function leaderSeen() { var s = S(); s.leaderEv85 = s.leaderEv85 || {}; return s.leaderEv85; }
  wrap(G, 'eligible', function (o, a) {
    var d = a[0], r = o.apply(this, a);
    try {
      if (r && d && G.isLeader && G.isLeader() && leaderStory(d.id)) {
        var seen = leaderSeen();
        if ((seen[d.id] || 0) >= 1) return false; // each leader story at most once per life
        if (seen._lastY === S().year && seen._lastId && seen._lastId !== d.id) return false; // at most one leader story a year
      }
    } catch (e) { }
    return r;
  });
  wrap(G, 'runEvent', async function (o, a) {
    var id = a[0];
    try {
      if (id && leaderStory(id) && id !== 'cmp_auto' && G.isLeader && G.isLeader()) {
        var seen = leaderSeen();
        if ((seen[id] || 0) >= 1) return; // queued duplicates are dropped too
        seen[id] = (seen[id] || 0) + 1; seen._lastY = S().year; seen._lastId = id;
      }
    } catch (e) { }
    return o.apply(this, a);
  });

  /* ================= 5. 家里给红二代/富二代推荐身价相配的 ================= */
  function isRedKid(p) { var f = p.flags || {}; return p.origin === 'red' || f.redfam || f.govfam || f.leaderKid || f.redBig || f.redLine; }
  function isRichKid(p) {
    var f = p.flags || {};
    if (['merchant', 'tycoon', 'richest', 'noble', 'celebrity'].indexOf(p.origin) >= 0 || f.rich || f.elite) return true;
    var parW = N.rel('father', 'mother').reduce(function (x, n) { return x + (n.wealth || 0); }, 0);
    return parW >= G.$(2e6) || (G.netWorth && G.netWorth() >= G.$(5e6));
  }
  G.evs([{ id: 'fam_match85', sys: 1, title: '家里介绍对象|Family Matchmaking', icon: '💌',
    prep: function (c) {
      var p = P(); if (!p || p.age < 20 || p.age > 45 || N.partner() || p.jail) return false;
      if (!(isRedKid(p) || isRichKid(p))) return false;
      if ((p.flags.match85Y || 0) > S().year - 2) return false;
      p.flags.match85Y = S().year;
      var famW = Math.max(G.netWorth ? G.netWorth() : 0, N.rel('father', 'mother').reduce(function (x, n) { return x + (n.wealth || 0); }, 0), G.$(1e6));
      var red = isRedKid(p);
      var cand = N.mkRomantic({ rel: 'contact', tags: [red ? 'red' : 'rich'], love: G.ri(25, 45), aff: G.ri(35, 55) });
      if (!cand) return false;
      cand.wealth = Math.round(famW * (.5 + Math.random() * 1.5)); // 身价相配: half to 1.5x the family
      cand.fw = cand.wealth; cand.looks = Math.max(cand.looks || 50, G.ri(65, 92)); cand.smarts = Math.max(cand.smarts || 50, G.ri(65, 92));
      cand.pin = 1; cand.famMatch = 1;
      c.npc = cand; c.prm.n = cand.name; c.prm.m = G.M(cand.wealth);
      c.prm.who = red ? '红二代圈子里|from the political-dynasty circle' : '富二代圈子里|from the rich-kid circle';
      return true;
    },
    t: '家里托人给你介绍了一个{who}的对象：{n}，身家约{m}，和你家门当户对。长辈说：先见见，合不合适你自己定。|Your family introduces {n}, {who}, worth about {m} — a match for your family. “Just meet them; you decide,” the elders say.',
    o: [
      { t: '见见，聊聊|Meet and talk', run: function (c) { var n = c.npc; if (G.ch(.65)) { n.rel = 'admirer'; N.addLove(n, 12); N.addAff(n, 10); return '聊得意外地投机，{n}说下次请你吃饭。|Surprisingly good conversation; {n} invites you to dinner.'.replace('{n}', n.name); } N.addAff(n, 2); return '礼貌地聊完，彼此都知道不太来电，但家里那边交代得过去。|Polite, no spark, but the family is satisfied you tried.'; } },
      { t: '直接拒绝家里安排|Refuse the arrangement', run: function () { G.addStat('happy', 2); G.addStat('stress', 3); return '长辈叹了口气：“行吧，你的婚事你做主。”|The elders sigh: “Fine, your marriage, your call.”'; } }
    ] }]);

  /* ================= 6. 首富榜家庭钱 +80%，结婚难度大幅增加 ================= */
  if (G.rankEnsure) wrap(G, 'rankEnsure', function (o, a) {
    var r = o.apply(this, a), s = S();
    try {
      (r.rich || []).forEach(function (id) {
        var h = s.npcs[id]; if (!h) return;
        [h].concat((h.kinIds || []).map(function (k) { return s.npcs[k]; }).filter(Boolean)).forEach(function (m) {
          if (!m.boost85) { m.boost85 = 1; m.wealth = Math.round((m.wealth || 0) * 1.8); if (m.fw) m.fw = Math.round(m.fw * 1.8); }
        });
        if (h.fw) h.fw = Math.max(h.fw, h.wealth);
      });
      r.rich.sort(function (x, y) { return s.npcs[y].wealth - s.npcs[x].wealth; });
    } catch (e) { }
    return r;
  });
  if (G.rankQualifies) wrap(G, 'rankQualifies', function (o, a) {
    var n = a[0], p = P(); if (!n || !p) return o.apply(this, a);
    var nw = G.netWorth ? G.netWorth() : p.money;
    if (n.rank === 'rich') return nw >= (n.fw || n.wealth) * .35 || (p.st.looks >= 85 && nw >= (n.fw || n.wealth) * .1) || p.st.fame >= 88;
    if (n.rank === 'beauty') { var fx = (G.C[n.c || p.country] || {}).fx || 1; return nw >= 5e7 * fx || (p.st.looks >= 92 && nw >= 1e7 * fx) || (p.st.fame >= 92 && nw >= 1.5e7 * fx); }
    return o.apply(this, a);
  });
  wrap(N, 'addAff', function (o, a) { var n = a[0], d = a[1]; if (n && n.rank && d > 0 && G.rankQualifies && !G.rankQualifies(n)) d *= .3; return o.call(this, n, d); });
  wrap(N, 'addLove', function (o, a) { var n = a[0], d = a[1]; if (n && n.rank && d > 0 && G.rankQualifies && !G.rankQualifies(n)) d *= .25; return o.call(this, n, d); });
  function marriageHard(n) {
    if (!n) return false;
    var p = P(), nw = G.netWorth ? G.netWorth() : p.money, fw = n.fw || n.wealth || 0;
    return !!(n.rank && G.rankQualifies && !G.rankQualifies(n)) || (fw > 0 && fw > Math.max(nw, G.$(1e6)) * 4);
  }
  G.marriageHard85 = marriageHard;
  wrap(G.love, 'propose', function (o, a) {
    var n = a[0];
    if (marriageHard(n) && (n.love || 0) < 96 && !G.ch(.15)) {
      N.addLove(n, -10); G.addStat('happy', -8);
      G.log('{n}的家里门槛太高，这次求婚被婉拒了：先把身家和名声提上来再说。|{n}\'s family bar is too high; the proposal was declined — raise your wealth and fame first.', { n: n.name });
      return false;
    }
    return o.apply(this, a);
  });
  wrap(G.love, 'marry', async function (o, a) {
    var n = a[0], p = P();
    if (n && n.rank && marriageHard(n)) {
      var okGate = (p.st.looks || 0) >= 75 && (p.st.eq || 0) >= 72 && (p.st.fame || 0) >= 70;
      if (!okGate) {
        await G.result('婚姻|Marriage', G.L('{n}的家族门槛大幅提高：身家相配之外，还要颜值≥75、情商≥72、名声≥70。你目前还差一些，婚事搁置。|{n}\'s family bar is far higher now: matched wealth plus looks 75+, EQ 72+, fame 70+. You fall short; the wedding is shelved.', { n: n.name }), null, [], '💍');
        n.engaged = 0; N.addLove(n, -12); return false;
      }
    }
    return o.apply(this, a);
  });

  /* ================= 2. 公司：智商上限越高，做得越好 ================= */
  if (G.biz && G.biz.tick) wrap(G.biz, 'tick', function (o, a) {
    var s = S(), co0 = s && s.assets && s.assets.company, val0 = co0 ? co0.val : 0;
    var r = o.apply(this, a);
    try {
      var co = s.assets.company, p = P(); if (!co || !p) return r;
      var cap = G.iqCap ? G.iqCap(p) : 100;
      var bonus = clamp((cap - 100) / 100, -.3, .8); // -30% .. +80% steering power
      co.iqCap85 = cap; co.iqBonus85 = Math.round(bonus * 100);
      var extra = Math.round(co.val * bonus * .1);
      co.val = Math.max(0, co.val + extra);
      if (co.lastDiv > 0 && bonus > 0) { var dv = Math.round(co.lastDiv * bonus * .6); p.money += dv; co.lastDiv += dv; }
      if (Math.abs(bonus) >= .25 && G.ch(.35)) G.log(bonus > 0
        ? '你的智商上限（{c}）让公司决策快人一步，今年多赚了一截。|Your IQ ceiling ({c}) put the company a step ahead this year.'
        : '智商上限（{c}）成了公司的天花板，好几个机会没抓住。|Your IQ ceiling ({c}) capped the company; several chances slipped by.', { c: cap });
      void val0;
    } catch (e) { }
    return r;
  });

  /* ================= yearly queue: successor stories, matchmaking, memories, skin/family upkeep ================= */
  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), s = S(), p = P(), Q = a[0];
    try {
      fixSkins(); snapshotFamily(); if (p) enforceLooks(p);
      if (!s || s.dead || !Q) return r;
      /* drop queued leader duplicates */
      var seen = leaderSeen();
      for (var i = Q.length - 1; i >= 0; i--) if (Q[i] && leaderStory(Q[i].id) && Q[i].id !== 'cmp_auto' && (seen[Q[i].id] || 0) >= 1) Q.splice(i, 1);
      /* successor at your side: next per-type story */
      var kid = N.rel('child').filter(function (x) { return x.alive && (x.stateHeir || x.companion); })[0];
      if (kid && G.isLeader && G.isLeader() && G.ch(.5)) {
        var type = kid.cmpType || (G.cmpTypeOf ? G.cmpTypeOf(kid) : 'steady');
        var stage = (kid.cmpMStage || 0) + 1;
        if (stage <= 3 && !Q.some(function (q) { return /^cmp/.test(q.id || ''); })) Q.push({ id: 'cmpM_' + type + stage, nid: kid.id });
      }
      /* family matchmaking */
      if (p && p.age >= 20 && p.age <= 45 && !N.partner() && (isRedKid(p) || isRichKid(p)) && G.ch(.45) && !Q.some(function (q) { return q.id === 'fam_match85'; })) Q.push({ id: 'fam_match85' });
      /* successor memories after inheriting */
      if (p && p.flags.cmpSelf && !p.flags.cmpSelfEv && p.age >= 18 && G.ch(.3)) { p.flags.cmpSelfEv = 1; Q.push({ id: 'cmpSelf_' + p.flags.cmpSelf.type }); }
    } catch (e) { }
    return r;
  });
  G.on('yearend', function () { try { fixSkins(); snapshotFamily(); var p = P(); if (p) enforceLooks(p); } catch (e) { } });

  /* ================= continueAs / continueAsGrand: identity never changes ================= */
  function wrapContinue(obj, key, grand) {
    wrap(obj, key, function (o, a) {
      var kid = a[0], s = S(), old = P();
      snapshotFamily();
      var cmp = cmpSnap(kid);
      var looks = kid ? npcLooksCap(kid) : null;
      var father = snapOf(N.all(function (n) { return n.rel === 'father'; })[0]), mother = snapOf(N.all(function (n) { return n.rel === 'mother'; })[0]);
      var spouse = snapOf(N.partner());
      var oldSnap = old ? { name: old.name, sur: old.sur, giv: old.giv, by: old.birthYear, g: old.g, alive: false, died: s.year, skin: old.skin, av: old.avSeed, job: G.title ? G.title() : '', wealth: 0, aff: kid ? kid.aff : 60, c: old.country, cul: old.cul, looks: old.st.looks, smarts: old.st.smarts, eq: old.st.eq } : null;
      var parent = null, inlaw = null;
      if (grand && kid) {
        parent = snapOf(N.all(function (n) { return n.rel === 'child' && (n.kids || []).indexOf(kid.id) >= 0; })[0]);
        var parNpc = parent && N.all(function (n) { return ident(n) === ident(parent); })[0];
        if (parNpc && parNpc.spouseId) inlaw = snapOf(s.npcs[parNpc.spouseId]);
      }
      var lineage0 = (s.lineage || []).slice();
      var r = o.apply(this, a);
      try {
        s = S(); var p = P();
        /* lineage history is append-only */
        if (lineage0.length && (s.lineage || []).length < lineage0.length) s.lineage = lineage0.concat(s.lineage || []);
        if (grand) {
          /* grandfather = the original player, grandmother = their spouse — forever */
          restoreElder(oldSnap, 'grand', 'p');
          if (spouse) restoreElder(spouse, 'grand', 'p');
          if (parent) restoreElder(parent, parent.g === 'm' ? 'father' : 'mother');
          if (inlaw) restoreElder(inlaw, inlaw.g === 'm' ? 'father' : 'mother');
          if (father) { var f1 = restoreElder(father, 'kin'); if (f1) f1.kin = 'elder'; }
          if (mother) { var m1 = restoreElder(mother, 'kin'); if (m1) m1.kin = 'elder'; }
        } else {
          /* your father/mother become grandfather/grandmother exactly as they were */
          if (father) restoreElder(father, 'grand', 'p');
          if (mother) restoreElder(mother, 'grand', 'm');
          if (oldSnap) restoreElder(oldSnap, oldSnap.g === 'm' ? 'father' : 'mother');
          if (spouse) restoreElder(spouse, spouse.g === 'm' ? 'father' : 'mother');
        }
        if (p) {
          if (looks != null) { var g = G.gene ? G.gene(p) : (p.gene = p.gene || {}); g.looks = looks; enforceLooks(p); }
          if (cmp) applyCmpSelf(cmp);
          if (p.skin > 3) p.skin = 3;
        }
        fixSkins(); snapshotFamily();
      } catch (e) { }
      return r;
    });
  }
  wrapContinue(G.life, 'continueAs', false);
  if (G.life.continueAsGrand) wrapContinue(G.life, 'continueAsGrand', true);
})();
