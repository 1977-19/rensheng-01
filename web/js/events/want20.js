/* want20: Olympic bids are rare, parents who "follow" a lost partner, more tender stories about the ones we lose. */
(function () {
  'use strict';
  var N = G.N, H = G.EH, O = H.O;
  var S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ---------- the Olympic bid: at most twice a life, 30+ years apart ---------- */
  wrap(G, 'runEvent', function (o, a) {
    if (a[0] === 'nat_olympic') { var p = P(), f = p && p.flags; if (f) { if ((f.olyN || 0) >= 2 || (f.olyY && S().year - f.olyY < 30)) return; f.olyY = S().year; f.olyN = (f.olyN || 0) + 1; } }
    return o.apply(this, a);
  });

  /* ---------- helpers ---------- */
  function lost() { return N.all(function (n) { return !n.alive && n.died && (n.rel === 'father' || n.rel === 'mother' || n.rel === 'spouse' || n.rel === 'ex'); }); }
  function lostPar() { return N.all(function (n) { return !n.alive && n.died && (n.rel === 'father' || n.rel === 'mother'); }); }
  function ago(n) { return S().year - n.died; }
  function who(n) { return n.rel === 'father' ? G.L('爸爸|Dad') : n.rel === 'mother' ? G.L('妈妈|Mum') : G.T(n.name); }

  /* ---------- a surviving parent follows: "he did not make it through that winter" ---------- */
  var mt = G.money.tick;
  G.money.tick = function (Q) {
    var r = mt.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    try {
      var y = S().year, par = N.all(function (n) { return n.rel === 'father' || n.rel === 'mother'; });
      var gone = par.filter(function (x) { return !x.alive && x.died && y - x.died <= 2 && x.died <= y && !x.fol && !/暗杀|Assassin/.test(x.cause || ''); });
      var live = par.filter(function (x) { return x.alive; });
      if (gone.length && live.length) {
        var s = live[0], d = gone[0];
        if (N.age(s) >= 62 && !s.fl && G.ch(.3 + Math.min(.2, (N.age(s) - 62) / 80))) {
          s.alive = false; s.died = y; s.fl = 1; d.fol = 1;
          s.cause = G.L('思念成疾，随{x}而去|Died of a broken heart, following {x}', { x: G.T(d.name) });
          var t = G.pick([
            '{a}也没熬过那个冬天，随{b}去了。|{a} did not make it through that winter either, and followed {b}.',
            '{b}走后，{a}几乎不再说话，每天只是坐在{b}常坐的椅子上。第二年春天来之前，{a}也走了。|After {b} was gone, {a} hardly spoke, only sat in {b}\'s favourite chair. Before the next spring, {a} was gone too.',
            '{a}一直把{b}的茶杯放在桌上，倒满热水。那杯水凉了很久之后，{a}也跟着去了。|{a} kept pouring hot water into {b}\'s cup. Long after it went cold, {a} followed.'
          ]);
          G.log(t, { a: who(s), b: who(d) }); G.major('{a}随{b}而去|{a} followed {b}', { a: who(s), b: who(d) });
          G.addStat('happy', -10); G.addStat('stress', 6);
          if (Q) Q.push({ id: 'ts_followed', prm: { a: G.T(s.name), b: G.T(d.name) } });
        }
      }
      // one tender story at most per year
      if (Q && !p.jail && G.ch(.1)) Q.push({ id: G.pick(['ts_letter', 'ts_voice', 'ts_recipe', 'ts_sweater', 'ts_kid', 'ts_gold', 'ts_diary']) });
    } catch (e) { }
    return r;
  };

  /* ---------- the stories ---------- */
  function E(id, title, icon, text, prep, opts) { return { id: id, sys: 1, title: title, icon: icon, t: text, prep: prep, o: opts }; }
  function pickLost(c, rels) { var L = lost().filter(function (n) { return !rels || rels.indexOf(n.rel) >= 0; }); if (!L.length) return null; var n = G.pick(L); c.prm.n = G.T(n.name); c.prm.w = who(n); return n; }
  G.evs([
    E('ts_followed', '同一个冬天|The Same Winter', '🕯️', '{a}走得很安静。整理遗物时，你发现{a}把{b}的照片放在了枕头底下，边角都磨白了。|{a} left quietly. Sorting through their things, you found {b}\'s photo under the pillow, its corners worn white.', null, [
      O('让二老合葬|Lay them to rest together', function (c) { c.pay(c.$(8000)); c.add('happy', 4); c.add('karma', 4); return '两块墓碑并排立着，刻着同一句话：“一起回家。”|Two stones stand side by side, engraved with the same line: "Going home together."'; }),
      O('守灵一整夜|Keep vigil all night', function (c) { c.add('stress', -4); c.add('eq', 2); return '你坐在灵前，听风把窗帘吹起又落下，像有人轻轻走过。|You sat by the coffin while the wind lifted and dropped the curtain, as if someone were walking softly by.'; }),
      O('把照片留在身边|Keep the photo with you', function (c) { c.add('happy', 2); c.add('eq', 3); return '你把那张磨白了边角的照片夹进钱包。以后遇到难处，你会想起：有人这样爱过。|You tucked the worn photo into your wallet. When things get hard, you will remember that someone once loved like this.'; })
    ]),
    E('ts_letter', '抽屉里的信|A Letter in the Drawer', '✉️', '整理旧家具时，你在{w}留下的抽屉最里面，摸到了一个泛黄的信封，上面写着你的名字。|Clearing old furniture, you felt a yellowed envelope at the back of {w}\'s drawer, with your name on it.', function (c) { return !!pickLost(c, ['father', 'mother', 'spouse']) && P().age >= 25; }, [
      O('当场拆开|Open it now', function (c) { c.add('happy', -3); c.add('eq', 4); c.add('stress', -5); return '信很短：“别总是很忙。饭要按时吃，该哭的时候就哭。我为你骄傲。”你在地板上坐了很久。|The letter was short: "Don\'t always be so busy. Eat on time. Cry when you need to. I\'m proud of you." You sat on the floor for a long time.'; }),
      O('留到生日那天|Save it for your birthday', function (c) { c.add('happy', 3); c.add('eq', 2); return '你把信放回口袋。生日那天你打开它，里面夹着一张你小时候的照片，背后写着：“长大了也还是我的宝贝。”|You kept it for your birthday. Inside was a photo of you as a child, and on the back: "Grown up, still my treasure."'; })
    ]),
    E('ts_voice', '没有删掉的语音|The Voice Message', '🎙️', '手机提示存储空间不足。你在清理时，翻到了一条{w}留下的语音，一直没舍得删。|Your phone warns it is out of storage. Cleaning up, you find a voice message from {w} that you never had the heart to delete.', function (c) { return !!pickLost(c, ['father', 'mother', 'spouse']); }, [
      O('点开听|Play it', function (c) { c.add('happy', -2); c.add('stress', -6); c.add('eq', 3); return '“到家了吗？外面冷，记得加件衣服。”只有十秒。你把它听了十遍。|"Are you home? It\'s cold, put on a coat." Ten seconds. You listened ten times.'; }),
      O('买更大的存储，永远留着|Buy more storage, keep it forever', function (c) { c.pay(c.$(200)); c.add('happy', 2); return '你备份了三份。有些东西不是占地方，是占着心里的位置。|You made three backups. Some things don\'t take up space — they hold a place in the heart.'; })
    ]),
    E('ts_recipe', '妈妈的菜谱|Mum\'s Recipe', '🍲', '你突然特别想吃{w}做过的那道菜，可是{w}从来没写下过配方，只说过“盐少许，火候看心情”。|You suddenly crave the dish {w} used to make, but there was never a written recipe — only "a little salt, and the heat depends on your mood."', function (c) { return !!pickLost(c, ['mother', 'father']); }, [
      O('试着自己做|Try to cook it yourself', function (c) { if (G.ch(.5)) { c.add('happy', 8); c.add('eq', 3); return '第七次尝试，端上桌的那一口，和记忆里一模一样。你对着碗笑了，眼泪掉进汤里。|On the seventh try, one bite tasted exactly like memory. You smiled at the bowl, and a tear fell into the soup.'; } c.add('happy', 1); return '总差一点味道。你想，也许差的那一点，是被爱着的那种感觉。|Always something missing. Perhaps what is missing is the feeling of being loved.'; }),
      O('问问亲戚|Ask the relatives', function (c) { c.add('happy', 5); return '大姨说：“她放了一小勺糖。”原来最简单的秘密，藏在一个小小的习惯里。|Your aunt said: "She added a spoonful of sugar." The simplest secret was hiding in a small habit.'; })
    ]),
    E('ts_sweater', '衣柜里的毛衣|The Sweater in the Wardrobe', '🧶', '换季时，你在衣柜深处翻出一件手织毛衣，袖口还留着{w}的针线。|Changing seasons, you find a hand-knitted sweater deep in the wardrobe, its cuffs still carrying {w}\'s stitches.', function (c) { return !!pickLost(c, ['mother', 'father', 'spouse']); }, [
      O('穿上它|Put it on', function (c) { c.add('happy', 4); c.add('stress', -5); return '毛衣有点小了，但很暖。你站在镜子前，好像被人轻轻抱了一下。|It is a little small, but warm. In front of the mirror, it felt like being quietly hugged.'; }),
      O('洗干净收好|Wash it and keep it safe', function (c) { c.add('eq', 3); c.add('happy', 2); return '你用手洗了它，晾在阳台上。阳光落在毛线上，像一层很淡的金色。|You washed it by hand and hung it on the balcony. Sunlight lay on the wool like a thin layer of gold.'; })
    ]),
    E('ts_kid', '孩子的问题|A Child\'s Question', '🧒', '{k}指着墙上的老照片问：“这位爷爷奶奶，现在在哪里呀？”|{k} points at an old photo on the wall: "Where are Grandpa and Grandma now?"', function (c) { var k = N.rel('child').filter(function (x) { return x.alive && N.age(x) >= 4 && N.age(x) <= 14; })[0]; if (!k || !lostPar().length) return false; c.prm.k = G.T(k.name); c.prm.kid = k; return true; }, [
      O('告诉ta：他们变成了星星|"They became stars."', function (c) { c.add('happy', 3); if (c.prm.kid) N.addAff(c.prm.kid, 4); return '那天晚上，孩子趴在窗边数了很久的星星，说：“最亮的那颗，一定是奶奶。”|That night the child counted stars at the window for ages: "The brightest one must be Grandma."'; }),
      O('带ta去扫墓|Take them to the grave', function (c) { c.add('eq', 3); c.add('happy', 2); if (c.prm.kid) N.addAff(c.prm.kid, 6); return '孩子学着你的样子，把一朵小花放在碑前，小声说：“我是你们的孙子，我来看你们了。”|The child copied you, laid a small flower at the stone, and whispered: "I\'m your grandchild. I came to see you."'; })
    ]),
    E('ts_gold', '没等到的金婚|The Golden Anniversary', '💛', '你翻到了父母当年的结婚证，才发现今年本该是他们的金婚。|You find your parents\' marriage certificate and realise this year would have been their golden anniversary.', function (c) { var f = N.all(function (n) { return n.rel === 'father'; })[0], m = N.all(function (n) { return n.rel === 'mother'; })[0]; return !!(f && m && !f.alive && !m.alive); }, [
      O('给他们办一场“金婚”纪念|Hold a golden-anniversary memorial', function (c) { c.pay(c.$(3000)); c.add('happy', 5); c.add('karma', 3); return '你在墓前摆了两只一样的酒杯。风吹过，花瓣落在碑前，像是有人干杯。|You set two matching glasses at the graves. A breeze came and petals fell at the stones, as if someone had raised a toast.'; }),
      O('一个人安静地想想|Sit quietly alone', function (c) { c.add('eq', 3); c.add('stress', -4); return '你想起他们吵嘴，又和好，想起父亲永远先给母亲盛汤。原来这就是一辈子。|You remembered their quarrels and making up, and Dad always serving Mum the soup first. So this is what a lifetime looks like.'; })
    ]),
    E('ts_diary', '旧日记|The Old Diary', '📔', '老屋要拆了，你在床板下找到{w}的日记本，最后一页写着：“今天他又笑了。”|The old house is being torn down. Under a bed board you find {w}\'s diary; the last page reads: "He smiled again today."', function (c) { return !!pickLost(c, ['spouse', 'mother', 'father']); }, [
      O('读完它|Read all of it', function (c) { c.add('happy', -2); c.add('eq', 5); return '那些你从不知道的小事，原来都被人认真记着。你第一次明白，被爱的人，大多不自知。|All the small things you never knew had been carefully remembered. You understood, for the first time, that the loved rarely know it.'; }),
      O('原样合上，埋在墓旁|Close it and bury it by the grave', function (c) { c.add('karma', 3); c.add('stress', -5); return '有些心事，只属于写下它的人。你把它埋在了碑旁。|Some thoughts belong only to those who wrote them. You buried the diary beside the stone.'; })
    ])
  ]);
})();
