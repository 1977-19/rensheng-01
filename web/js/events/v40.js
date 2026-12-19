/* v40 — 状态一致性、置顶不丢、报复系统、新剧情。
   1. 剧情里说“离婚/去世”，关系页里也要真的变（父母离婚、家人去世）。
   2. 子女继承后，置顶的人不再消失。
   3. 对好感低的人可以“报复”：砸鸡蛋、整蛊、造谣、举报、找保镖“伺候”（可能出人命，可能坐牢）。
      国王/王室/贵族、权贵子弟、身家极高的人免疫。
   4. 一批新剧情，选项会真的改变关系状态。 */
(function () {
  'use strict';
  var N = G.N, H = G.EH, O = H.O, E = H.E, R = H.R, RC = H.RC;
  function S() { return G.S; }
  function P() { return G.S.p; }
  function zh(s) { return String(s || '').split('|')[0]; }

  /* ================= 1. 父母离婚：状态要真的变 ================= */
  G.life.divorceParents = function () {
    var f = N.rel('father')[0], m = N.rel('mother')[0];
    if (!f || !m) return false;
    var y = S().year;
    f.sep = 1; m.sep = 1; f.divY = m.divY = y; f.spouseId = null; m.spouseId = null;
    P().flags.parDivorced = 1; P().flags.parentsDivorced = y;
    return true;
  };

  /* ================= 2. 家人去世：剧情里写了，名单里也要去世 ================= */
  var DEATH = /(爸爸|父亲|妈妈|母亲|爷爷|外公|姥爷|奶奶|外婆|姥姥)(?:\/(?:爷爷|外公|奶奶|外婆))?[^。，！？]{0,3}(?:去世|过世|离世|病逝)/;
  function relOf(word) {
    if (/爸爸|父亲/.test(word)) return { r: 'father' };
    if (/妈妈|母亲/.test(word)) return { r: 'mother' };
    if (/爷爷|外公|姥爷/.test(word)) return { r: 'grand', g: 'm' };
    return { r: 'grand', g: 'f' };
  }
  function pool(t, aliveOnly) {
    return N.all(function (n) { return n.rel === t.r && (!t.g || n.g === t.g) && (!aliveOnly || n.alive); });
  }
  function kill(n, why) {
    if (!n || !n.alive) return;
    n.alive = false; n.died = S().year; n.dieY = S().year; n.cause = why || '病逝|Passed away';
    G.major('{n}去世了|{n} passed away', { n: n.name });
  }
  var patched = {};
  Object.keys(G.EV).forEach(function (id) {
    var d = G.EV[id], m = d && d.t && DEATH.exec(zh(d.t));
    if (!m || !d.o || patched[id]) return;
    patched[id] = 1;
    var t = relOf(m[1]);
    // 这个亲人必须存在过（活着或已故），否则不会出场
    var if0 = d.if;
    d.if = function () { return pool(t, false).length > 0 && (!if0 || if0.apply(this, arguments)); };
    d.o.forEach(function (o) {
      var r0 = o.run; if (typeof r0 !== 'function') return;
      o.run = function (c) {
        var who = pool(t, true)[0];
        var r = r0.apply(this, arguments);
        if (r && typeof r.then === 'function') return r.then(function (v) { kill(who); return v; });
        kill(who); return r;
      };
    });
  });

  /* ================= 3. 继承之后，置顶不再消失 ================= */
  function keepPins(obj, k) {
    var f = obj && obj[k]; if (typeof f !== 'function') return;
    obj[k] = function () {
      var saved = {};
      N.all(function (n) { return n.top; }).forEach(function (n) { try { saved[n.id] = JSON.parse(JSON.stringify(n)); } catch (e) { } });
      var self = this, args = arguments, r = f.apply(self, args);
      function restore() {
        try {
          var s = S();
          Object.keys(saved).forEach(function (id) {
            var cur = s.npcs[id];
            if (cur) { cur.top = 1; cur.pin = 1; return; }
            var o = saved[id]; o.top = 1; o.pin = 1;
            if (o.rel === 'sibling') { o.rel = 'kin'; o.kin = 'aunt'; }
            else if (o.rel === 'grandchild') { o.rel = 'kin'; o.kin = 'nibling'; }
            else if (['friend', 'classmate', 'colleague', 'boss', 'mentor'].indexOf(o.rel) < 0) o.rel = 'contact';
            s.npcs[id] = o;
          });
        } catch (e) { }
      }
      if (r && typeof r.then === 'function') return r.then(function (v) { restore(); return v; });
      restore(); return r;
    };
  }
  keepPins(G.life, 'continueAs');
  keepPins(G.life, 'continueAsGrand');

  /* ================= 4. 报复 ================= */
  // 免疫：国王/王室/贵族、权贵子弟、身家极高的人
  function immune(n) {
    var j = String(n.job || ''), tg = n.tags || [];
    if (tg.indexOf('royal') >= 0 || tg.indexOf('noble') >= 0 || /国王|王后|女王|国君|王储|王子|公主|王室|公爵|伯爵|King|Queen|Prince|Princess|Royal|Duke|Count|总统|总理|首相|President|Prime Minister/.test(j)) return 'royal';
    if (tg.indexOf('red') >= 0 || /权贵子弟|高官之后|Political Scion|Senior Official/.test(j)) return 'power';
    if ((n.wealth || 0) >= G.$(1e8)) return 'rich';
    return null;
  }
  function res(a, text, prm, dl, icon) { return G.result(a.n, text, prm, dl || [], icon || '😈'); }
  function ctxFor() { return G.ctx(); }
  function dropPartner(n) { var p = P(); if (p.partner === n.id) p.partner = null; }

  async function revenge(n, a) {
    var p = P(), prm = { n: n.name };
    var items = [
      { t: G.L('拿鸡蛋砸他|Pelt them with eggs'), icon: '🥚', sub: G.M(G.$(15)) },
      { t: G.L('恶作剧整蛊|Pull a prank'), icon: '🌶️', sub: G.M(G.$(30)) },
      { t: G.L('散布谣言|Spread a rumor'), icon: '🗣️', sub: G.L('免费|Free') },
      { t: G.L('匿名举报|Report them anonymously'), icon: '📢', sub: G.L('免费|Free') },
      { t: G.L('找保镖“伺候”他|Hire bodyguards to "take care of" them'), icon: '🕶️', sub: G.M(G.$(10000)) + G.L('（违法，可能出人命）| (illegal, could turn deadly)') }
    ];
    var i = await G.UI.pick({ title: G.L('报复{n}|Revenge on {n}', prm), text: G.L('{n}对你的好感只有{a}。你想怎么出这口气？|{n} feels only {a} toward you. How do you want to settle it?', { n: n.name, a: Math.round(n.aff || 0) }), items: items });
    if (i < 0) return 'cancel';
    var cost = [G.$(15), G.$(30), 0, 0, G.$(10000)][i];
    if (cost && p.money < cost) { G.UI.toast(G.L('钱不够|Not enough money')); return 'cancel'; }
    var why = immune(n);
    if (cost) G.pay(cost);
    N.touch(n);

    // 免疫的人：连边都碰不到
    if (why) {
      G.dStart();
      G.addStat('heat', 8); G.addStat('happy', -5); G.addStat('stress', 8);
      if (i === 4) G.addStat('karma', -4);
      var dl0 = G.dEnd();
      var t = why === 'royal' ? '{n}身边护卫如林，你的人连门都没摸到就被拦下，带头的人只是冷冷看了你一眼。|{n} is ringed by guards. Your people were stopped before reaching the gate; the captain just gave you a cold look.'
        : why === 'power' ? '{n}的家里打了个电话，你托的人当天就把钱退了回来，还劝你“别给自己找麻烦”。|{n}\'s family made one phone call. The people you hired returned your money the same day and told you not to look for trouble.'
        : '{n}身家太高，门口安保严得像银行金库。你这口气，只能自己咽下去。|{n} is so rich the security is like a bank vault. You\'ll have to swallow this one yourself.';
      return res(a, t, prm, dl0);
    }

    G.dStart();
    var text, i2 = i;
    if (i2 === 0) { // 鸡蛋
      if (G.ch(.78)) {
        N.addAff(n, -14); G.addStat('happy', 7); G.addStat('karma', -2); G.addStat('stress', -5);
        text = G.pick(['一个鸡蛋正中{n}的脑门，蛋黄顺着脸往下淌。围观的人笑成一片。|An egg lands dead-center on {n}\'s forehead, yolk running down. The crowd cracks up.', '你把一整盒鸡蛋都砸在了{n}的车上。你从来没觉得这么痛快过。|You empty a whole carton on {n}\'s car. You have never felt so good.']);
      } else {
        N.addAff(n, -22); G.addStat('happy', -2); G.addStat('rep', -2);
        var fine = Math.round(G.$(150)); G.addMoney(-fine);
        text = '你被{n}当场抓住，对方报了警。你赔了医药费和清洗费' + G.M(fine) + '，还被通报批评。|{n} caught you red-handed and called the police. You paid ' + G.M(fine) + ' for cleaning and a warning went on record.';
      }
    } else if (i2 === 1) { // 整蛊
      N.addAff(n, -10); G.addStat('happy', 5); G.addStat('karma', -2);
      text = G.pick(['你往{n}的保温杯里加了一勺辣椒面。{n}喝了一口，当场跳了起来，到现在还不知道是谁干的。|You put a spoon of chili powder in {n}\'s thermos. {n} jumped out of the chair and still doesn\'t know who did it.', '你把{n}的手机壁纸悄悄换成了一只穿西装的鹅。他三天后才发现。|You quietly swapped {n}\'s wallpaper for a goose in a suit. It took three days for {n} to notice.']);
    } else if (i2 === 2) { // 谣言
      if (G.ch(.45 + p.st.smarts / 400)) {
        N.addAff(n, -16); n.love = Math.max(0, (n.love || 0) - 10); G.addStat('karma', -5); G.addStat('happy', 3);
        text = '你的谣言传得比你想的快。现在{n}走到哪都有人在窃窃私语。|Your rumor spreads faster than expected. Everywhere {n} goes, people whisper.';
      } else {
        N.addAff(n, -20); G.addStat('karma', -5); G.addStat('rep', -4); G.addStat('happy', -4);
        text = '谣言被人查到了源头，是你。{n}拿着聊天记录找上门，你当众出了丑。|The rumor was traced back to you. {n} showed up with the chat logs and you were exposed in public.';
      }
    } else if (i2 === 3) { // 举报
      if (n.job && !/学生|Student|退休|Retired|学龄前|Preschooler/.test(String(n.job)) && G.ch(.5)) {
        N.addAff(n, -12); n.inc = Math.round((n.inc || 0) * .7); n.wealth = Math.round((n.wealth || 0) * .9); G.addStat('karma', -3);
        text = '你的举报起了作用，{n}被单位约谈，奖金扣了一大截。|Your report worked: {n} was called in by their employer and a big chunk of bonus vanished.';
      } else {
        N.addAff(n, -6); G.addStat('karma', -1);
        text = '举报信石沉大海。不过{n}听说有人举报了ta，整天疑神疑鬼。|The report went nowhere, but {n} heard someone reported them and is paranoid now.';
      }
    } else { // 保镖
      if (G.ch(.12)) {
        G.addStat('happy', -6); G.addStat('stress', 5);
        text = '“保镖”收了钱就消失了，电话再也打不通。你被骗了。|The "bodyguards" took your money and vanished. Phone off. You were scammed.';
      } else {
        G.addStat('karma', -12); G.addStat('stress', 10); G.addStat('heat', 15);
        var dead = G.ch(.55), hurt = !dead && G.ch(.85);
        if (dead) {
          n.alive = false; n.died = S().year; n.dieY = S().year; n.cause = '被人殴打致死|Beaten to death'; dropPartner(n);
          G.major('{n}被人打死', { n: n.name }); G.addStat('karma', -12);
          text = '保镖下手太重，{n}没能撑到救护车来。|The bodyguards went too far. {n} did not survive until the ambulance arrived.';
          var dlNow = G.dEnd();
          if (G.ch(.75)) {
            var tr = await G.crime.arrest(ctxFor(), '故意杀人罪|Intentional Homicide', G.ri(12, 20));
            return res(a, G.join([text, tr], '\n', '\n'), prm, dlNow, '⚖️');
          }
          G.addStat('stress', 15); G.addStat('happy', -10); p.flags.gotAwayWithIt = 1;
          return res(a, G.join([text, '案子最后成了悬案，但你每天夜里都睡不着。|The case went cold, but you haven\'t slept properly since.'], '\n', '\n'), prm, dlNow);
        }
        if (hurt) {
          N.addAff(n, -30); n.health = Math.max(5, (n.health || 60) - G.ri(25, 50));
          text = '{n}被打进了医院，躺了三个月。|{n} ended up in the hospital for three months.';
          var dlH = G.dEnd();
          if (G.ch(.4)) {
            var tr2 = await G.crime.arrest(ctxFor(), '故意伤害罪|Intentional Assault', G.ri(2, 6));
            return res(a, G.join([text, tr2], '\n', '\n'), prm, dlH, '⚖️');
          }
          return res(a, text, prm, dlH);
        }
        N.addAff(n, -20);
        text = '{n}拼命反抗，还认出了其中一个人。你吓得一身冷汗。|{n} fought back and recognised one of them. You break out in a cold sweat.';
      }
    }
    var dl = G.dEnd();
    return res(a, text, prm, dl);
  }

  var acts0 = G.npcActs;
  G.npcActs = function (n) {
    var out = acts0.apply(this, arguments) || [];
    try {
      var p = P();
      if (n && n.alive && p && p.age >= 12 && !p.jail && (n.aff || 0) <= 35 && ['child', 'grandchild'].indexOf(n.rel) < 0 && !out.some(function (x) { return x.id === 'revenge'; })) {
        out.push({ id: 'revenge', n: '报复|Take Revenge', i: '😈', e: 10, run: revenge });
      }
    } catch (e) { }
    return out;
  };

  /* ================= 3b. 陌生人不进关系页 =================
     顶富榜、顶美榜里的人只属于榜单：你没聊过、没送过礼，就不会出现在“关系”里；
     掉出榜单的人、多年没联系的泛泛之交，每年自动清理。 */
  G.isStranger = function (n) {
    return !!n && n.rel === 'contact' && !!n.rank && !n.pin && !n.top && !(n.chat && n.chat.length) && !n.known && !n.aff;
  };
  function purgeStrangers() {
    var s = S(), y = s.year, keep = {};
    Object.keys(s.rank || {}).forEach(function (c) {
      var r = s.rank[c] || {};
      (r.rich || []).concat(r.beauty || []).forEach(function (id) {
        keep[id] = 1; var h = s.npcs[id]; if (h && h.kinIds) h.kinIds.forEach(function (k) { keep[k] = 1; });
      });
    });
    N.all(function (n) { return n.rel === 'contact'; }).forEach(function (n) {
      if (n.pin || n.top || n.known || n.inlaw || n.of || n.kid || n.folk || (n.chat && n.chat.length)) return;
      if (n.rank) { if (!keep[n.id]) delete s.npcs[n.id]; return; }
      if (y - (n.lt || n.met || y) >= 6 && (n.aff || 0) < 60) delete s.npcs[n.id];
    });
  }
  G.purgeStrangers = purgeStrangers;
  var tick40 = N.tick;
  N.tick = function () { var r = tick40.apply(this, arguments); try { purgeStrangers(); } catch (e) { } return r; };

  /* ================= 4b. 其他“剧情说了、状态没变”的补丁 ================= */
  // 追踪是否已经走过逮捕/入狱流程，避免重复判刑
  var arrestCalls = 0;
  ['arrest', 'jail'].forEach(function (k) { var f = G.crime && G.crime[k]; if (typeof f !== 'function') return; G.crime[k] = function () { arrestCalls++; return f.apply(this, arguments); }; });
  function patchOption(d, o) {
    var r0 = o.run; if (typeof r0 !== 'function' || o._v40) return; o._v40 = 1;
    o.run = async function (c) {
      var before = arrestCalls, pt = N.partner(), pars = N.rel('father', 'mother');
      var r = await r0.apply(this, arguments);
      try {
        var zt = zh(typeof r === 'string' ? r : ''), p = P();
        // (a) 文字说“你们分手了”，对象就真的变成前任
        if (pt && pt.alive && pt.rel === 'lover' && /你们分手了|分手了。/.test(zt) && N.partner() === pt) G.love.breakup(pt);
        // (b) 选项叫“和家里断绝关系”，父母就真的断绝来往
        if (/(和|与)(家里|父母|爸妈|家人)断绝关系/.test(zh(o.t || ''))) pars.forEach(function (n) { n.cut = S().year; n.aff = -100; n.pin = 0; n.top = 0; });
        // (c) 文字说“你因……被捕”，就真的走逮捕审判
        var m = /(?:你因([^。，]{1,12})被捕|你被捕了|你被逮捕)/.exec(zt);
        if (m && arrestCalls === before && !p.jail) {
          var en = /arrested for ([^.]{1,40})/i.exec(String(r)), why = (m[1] || '犯罪') + '|' + (en ? en[1] : (m[1] || 'a crime'));
          var tr = await G.crime.arrest(G.ctx(), why, G.ri(2, 5));
          if (typeof r === 'string' && typeof tr === 'string') return G.join([r, tr], '\n', '\n');
        }
      } catch (e) { }
      return r;
    };
  }
  Object.keys(G.EV).forEach(function (id) { var d = G.EV[id]; if (d && d.o) d.o.forEach(function (o) { patchOption(d, o); }); });

  /* ================= 5. 新剧情（选项会真的改变状态） ================= */
  function aliveRel() { return N.rel.apply(N, arguments).length > 0; }
  var NEW = [
    E('v40_dad_phone', [11, 17], '爸爸手机里的陌生号码|The Strange Number on Dad\'s Phone', '📱', '爸爸去洗澡，手机亮了：一个没有备注的号码发来“今晚老地方？”。|Dad is in the shower. His phone lights up: an unsaved number texts, "Usual place tonight?"', [
      O('把手机放回原处，当作没看见|Put it back and pretend you saw nothing', R('你一晚上都没敢直视爸爸的眼睛。|You couldn\'t look Dad in the eye all night.', { stress: 6, eq: 2 })),
      O('截图，直接问爸爸|Screenshot it and ask Dad', function (c) { var f = N.rel('father')[0]; if (f) { if (G.ch(.5)) { N.addAff(f, -6); return '爸爸脸色一变，说那是同事，让你别瞎想。但那之后他回家早了。|Dad\'s face changed. "A coworker," he said. But he started coming home earlier.'; } N.addAff(f, -15); H.fx(c, { happy: -6 }); return '爸爸气得拍了桌子：“谁让你翻我手机的！”|Dad slammed the table: "Who told you to go through my phone?"'; } return '你把截图存了起来。|You saved the screenshot.'; }),
      O('把截图发给妈妈|Send the screenshot to Mom', function (c) {
        var f = N.rel('father')[0], m = N.rel('mother')[0];
        if (f) N.addAff(f, -20); if (m) N.addAff(m, 6); H.fx(c, { happy: -10, stress: 8 });
        if (f && m && G.ch(.5)) { G.life.divorceParents(); G.major('父母离婚了|Your parents divorced'); return '家里吵了三天，最后爸爸搬了出去。关系页里，他们不再是夫妻了。|Three days of shouting; then Dad moved out. In the relationships page they are no longer a couple.'; }
        return '妈妈哭了一夜，第二天把截图删了，说她想再试试。|Mom cried all night, then deleted the screenshot: she wants to try once more.';
      }),
      O('删掉那条消息，假装没发生过|Delete the message so it never happened', function (c) { var f = N.rel('father')[0]; if (f) N.addAff(f, 4); H.fx(c, { karma: -3, stress: 4 }); return '爸爸什么也没发现。你却成了这个家里唯一知道秘密的人。|Dad noticed nothing. You\'re now the only one in the family who knows.'; })
    ], { w: .5, if: function (S, p) { var f = N.rel('father')[0], m = N.rel('mother')[0]; return f && m && !f.sep && !m.sep; } }),

    E('v40_wrong_group', [20, 60], '发错群了|Wrong Group Chat', '🙈', '你本想在小群里吐槽老板，结果手一滑，发到了公司大群。|You meant to vent about the boss in a private chat. Your thumb slipped and it went to the whole company group.', [
      O('秒撤回，装作什么都没发生|Recall it instantly and act innocent', RC(.45, '没人截图。你逃过一劫，心跳还没平复。|Nobody screenshotted it. You survived, heart still pounding.', { stress: 4 }, '撤回得太晚，已经有三个人截图了。|Too late: three people already have screenshots.', { rep: -4, stress: 8 })),
      O('立刻道歉，主动认错|Apologize immediately', R('老板沉默了很久，回了个“下不为例”。|The boss was silent for a long time, then replied: "Won\'t happen again."', { eq: 3, rep: -1, happy: -3 })),
      O('回一句“这是AI写的，我号被盗了”|"My account was hacked"', RC(.35, '大家半信半疑，但没人拆穿你。|Everyone half-believed it and nobody called you out.', { karma: -2 }, '同事回：“被盗号的人会说‘老板太抠门’吗？”|A colleague replied: "Would a hacker say the boss is stingy?"', { rep: -6, happy: -4 })),
      O('干脆辞职|Just quit on the spot', function (c) { if (c.p.job) { c.p.job = null; H.fx(c, { happy: -2, stress: -8 }); return '你收拾东西走人，背后全是目光。|You packed up and left, eyes on your back.'; } return '你已经没有工作可辞了，但气势还在。|You had no job to quit, but the swagger remained.'; })
    ], { w: .4, if: function (S, p) { return !!p.job; } }),

    E('v40_neighbor_drill', [22, 70], '凌晨装修的邻居|The Neighbor with the 6 A.M. Drill', '🔨', '楼上从早上六点起开始电钻装修，已经持续了半个月。|Upstairs has been drilling from 6 A.M. for two weeks.', [
      O('上楼敲门，客客气气地说|Knock politely', RC(.5, '邻居道歉，把时间改到了九点以后。|The neighbor apologized and moved work to after 9.', { happy: 3 }, '邻居不耐烦：“装修哪有不吵的？”|The neighbor snapped: "Renovation is always noisy."', { stress: 5 })),
      O('用扫帚柄敲天花板|Bang the ceiling with a broom', function (c) { var n = N.make({ rel: 'contact', age: c.p.age + G.ri(-8, 8), aff: G.ri(-10, 10), c: c.p.country }); n.job = '邻居|Neighbor'; n.aff = 5; n.pin = 1; c.prm.n = n.name; H.fx(c, { stress: -3, karma: -1 }); return '{n}隔着地板吼了回来，一场持续三个月的“楼层战争”开始了。以后你可以在ta的资料页里“报复”。|{n} yelled back through the floor. A three-month "floor war" begins. You can now take revenge from their profile.'; }),
      O('报警 / 找物业|Call the police or building management', R('物业来了，邻居被罚了款，但从此见面不打招呼。|Management came, the neighbor was fined, and now you don\'t greet each other.', { stress: -4, karma: 1 })),
      O('戴上耳塞，等它结束|Earplugs and wait it out', R('你熬过了装修，学会了和噪音和平共处。|You outlasted the renovation and learned to live with noise.', { eq: 2, happy: -2 }))
    ], { w: .5 }),

    E('v40_delivery', [16, 60], '外卖送错了|Wrong Delivery', '🍜', '门口放着一份你没点的外卖，还热乎着，是你最爱的那家。|A hot takeaway you didn\'t order sits at your door — from your favorite place.', [
      O('吃掉，反正是缘分|Eat it, it\'s fate', R('味道特别好。一小时后你收到骑手的道歉电话，你装作什么都没发生。|It was delicious. An hour later the rider called to apologize; you played dumb.', { happy: 6, karma: -3 })),
      O('联系骑手，让他来取|Call the rider to collect it', R('骑手千恩万谢，还给你送了一杯奶茶。|The rider thanked you endlessly and brought a milk tea.', { karma: 4, happy: 3 })),
      O('拍照发社交平台：“谁订的？”|Post a photo: "Whose is this?"', function (c) { if (G.ch(.4)) { var n = N.make({ rel: 'contact', age: c.p.age + G.ri(-6, 6), aff: 30, c: c.p.country }); n.pin = 1; c.prm.n = n.name; return '楼下的{n}留言说是ta订的。你们聊了半小时，成了点赞之交。|{n} from downstairs said it was theirs. You chatted for half an hour and became like-friends.'; } H.fx(c, { fame: 1 }); return '没人认领，你的动态意外火了。|Nobody claimed it, but your post went mildly viral.'; })
    ], { w: .6 }),

    E('v40_hide_seek', [5, 11], '捉迷藏|The Hide-and-Seek Champion', '🫣', '和小朋友们玩捉迷藏，你找到了一个绝佳的地方。|Playing hide-and-seek with the kids, you find the perfect spot.', [
      O('躲进衣柜|Hide in the wardrobe', RC(.5, '你躲到最后一个，赢了！还在里面睡着了。|You hid to the very end, won — and fell asleep in there.', { happy: 6 }, '衣柜门卡住了，你被困了半小时，吓出一身汗。|The door jammed. Thirty sweaty, frightened minutes later you were let out.', { happy: -4, stress: 5 })),
      O('躲到大人的车后备箱|Hide in an adult\'s car trunk', R('大人开车出门了才发现你。你被罚站，但全小区都听说了这件事。|The adult drove off before finding you. You stood in the corner — but the whole block heard about it.', { happy: -2, fame: 1 })),
      O('爬树|Climb a tree', RC(.6, '你爬得比谁都高，没人找得到你。|Higher than anyone could look, you won.', { health: 1, happy: 5 }, '树枝断了，你摔了个屁股墩儿。|The branch snapped and you landed on your bottom.', { health: -3, happy: -3 }))
    ], { w: .6 }),

    E('v40_old_phone', [60, 95], '陌生来电|The Scam Call', '☎️', '电话里自称“公安局”的人说你涉嫌洗钱，要你把钱转到“安全账户”。|A caller claiming to be the "police" says you are involved in money laundering and must transfer funds to a "safe account".', [
      O('立刻挂断，告诉子女|Hang up and tell the kids', function (c) { H.fx(c, { smarts: 1, happy: 2 }); H.fx(c, { kids: 3 }); return '你把这件事告诉了子女，一家人还一起研究了防诈骗。|You told your children, and the family studied scam prevention together.'; }),
      O('慌了，转了一笔钱|Panic and transfer money', function (c) { var m = Math.round(Math.max(0, c.p.money) * .15); c.money(-m); H.fx(c, { happy: -10, stress: 10 }); return '钱追不回来了。' + G.M(m) + '没了，你好几天没吃好饭。|The money is gone: ' + G.M(m) + ' lost. You barely ate for days.'; }),
      O('陪他们聊，聊了一个小时|Chat with them for an hour', R('你一点钱没转，还白听了一个小时年轻人讲故事，挺开心的。|You transferred nothing and enjoyed an hour of a young person\'s storytelling.', { happy: 4, karma: -1 }))
    ], { w: .5 }),

    E('v40_mom_sets_up', [22, 38], '妈妈的“相亲战术”|Mom\'s Matchmaking Offensive', '💌', '妈妈把你的照片发到了小区相亲群。三小时内，你收到了七个陌生人的好友申请。|Mom posted your photo in the neighborhood matchmaking group. Within three hours you have seven friend requests.', [
      O('一个个回复，认真挑|Reply to each, choose carefully', function (c) { var n = N.mkRomantic ? N.mkRomantic({ rel: 'contact', love: 10, aff: 25, minGap: -5, maxGap: 6 }) : null; if (n) { n.pin = 1; c.prm.n = n.name; H.fx(c, { happy: 3 }); return '你加了其中几位。有一个叫{n}的，话不多，但每句都在点子上。|You added a few. One named {n} said little, but every line landed.'; } return '你和其中几位聊了聊。|You chatted with a few.'; }),
      O('生气，让妈妈删掉|Furious: make Mom delete it', function (c) { H.fx(c, { par: -8, stress: 4 }); return '妈妈哭着说“我也是为你好”，家里冷战了一周。|Mom cried, "It\'s for your own good". A week of cold war.'; }),
      O('干脆回妈妈：“好，下周开始你带我去见”|Reply: "Fine — you take me to meet them next week"', R('妈妈愣住了，第二天默默撤了帖子。|Mom froze, then quietly took the post down the next day.', { eq: 3, par: 2, happy: 2 }))
    ], { w: .5, if: function (S, p) { return !p.partner && aliveRel('mother'); } }),

    E('v40_neighbor_lottery', [25, 75], '邻居中奖了|The Neighbor Won the Lottery', '🎟️', '住对门的邻居中了彩票，请全楼吃饭。席间有人开始说怪话。|The neighbor across the hall won the lottery and invited the whole building to dinner. Some start saying snide things.', [
      O('真心祝贺，不多说|Congratulate sincerely', R('饭局很愉快。邻居偷偷多给了你一个红包。|The dinner was warm. The neighbor slipped you an extra red envelope.', { happy: 5, karma: 2, money: 100 })),
      O('借钱|Ask for a loan', RC(.35, '邻居居然答应了，说“邻里之间，不用还太急”。|The neighbor agreed: "Between neighbors, no rush."', { money: 2000, karma: -2 }, '邻居笑着说“先吃饭”，从此见到你就绕路。|The neighbor smiled "let\'s eat first" and started avoiding you.', { karma: -3, rep: -2 })),
      O('说怪话，酸他|Make a sour remark', R('你说得很响，全桌都听见了。邻居脸色变了。|You said it loud enough for the whole table. The neighbor\'s face changed.', { karma: -4, happy: -2, rep: -2 }))
    ], { w: .4 })
  ];
  NEW.forEach(function (d) { if (!G.EV[d.id]) { G.ev(d); if (d.o) d.o.forEach(function (o) { patchOption(d, o); }); } });

  /* 让这批新事件也走与其他事件相同的包装（效果统计等）——它们是用同一个 G.ev 注册的，已自动处理。 */
})();
