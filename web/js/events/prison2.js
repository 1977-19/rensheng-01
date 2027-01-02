/* prison2: a real overhaul of prison life.
   - red second-generation: never jailed for murder / theft / corruption; only a family fall sends them away, and then it is a life sentence
   - several kinds of facility (ordinary, maximum, Qincheng-style special prison, US federal prison camp, open prison), transfer requests,
     facility-specific actions and stories
   - fixes the child "serving time for —" bug (sentence stored as a bare number) */
(function () {
  'use strict';
  var N = G.N, CM = G.crime, J = G.ACT_JAIL, q = G.quick;
  function S() { return G.S; }
  function P() { return G.S && G.S.p; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function red(p) { var f = p.flags || {}; return !!(p.origin === 'red' || f.redfam || f.govfam); }
  function nw() { try { return G.netWorth(); } catch (e) { return 0; } }
  function zh(s) { return String(s || '').split('|')[0]; }
  function en(s) { var a = String(s || '').split('|'); return a[a.length - 1]; }

  /* ---------- 1. red second generation ---------- */
  var SHIELD = /杀|盗|偷|窃|抢|贪|贿|挪用|murder|homicide|manslaught|theft|burglar|robb|steal|corrupt|embezzl|brib|larceny/i;
  function shielded(p, why) { return !!p && red(p) && !(p.flags && p.flags.famFallen) && SHIELD.test(String(why || '')); }
  var ar0 = CM.arrest;
  CM.arrest = function (c, why) {
    var p = c && c.p || P();
    if (shielded(p, why)) return Promise.resolve(G.L('家里出面打了招呼，这件事不了了之。|Your family stepped in, and the matter simply went away.'));
    return ar0.apply(this, arguments);
  };
  var jl0 = CM.jail;
  CM.jail = function (yrs, why, o) {
    var p = P();
    if (p && !(o && o.famFall) && shielded(p, why)) { G.log('家里出面，你没有被追究。|Your family stepped in; you were never charged.'); return 0; }
    var c0 = p ? clout(p) : false, r = jl0.apply(this, arguments), j = p && p.jail;
    if (j && !j.fac) assign(p, j, String(why || ''), r, c0);
    return r;
  };

  /* a family fall is the only thing that puts them away, and for life */
  function lifeize(j, why) { j.life = 1; j.left = 99; j.tot = 99; j.board = 1; if (why) j.why = why; }
  var mt0 = G.money.tick;
  G.money.tick = function () {
    var p = P(), before = !!(p && p.flags && p.flags.famFallen);
    var r = mt0.apply(this, arguments);
    try {
      p = P();
      if (p && p.flags.famFallen && !before && p.age >= 18 && !p.jail && !p.flags.monarch) {
        var y = CM.jail(25, '家族失势，受牵连|Caught up in the family\'s fall', { fixed: true, famFall: true });
        if (p.jail) { lifeize(p.jail, '家族失势·无期徒刑|Family fell from power — life sentence'); setFac(p.jail, best(p)); G.log('家族倒台，你被依法追究，判处无期徒刑。|With the family\'s fall you were prosecuted and sentenced to life.'); G.major('家族失势，被判无期徒刑|Family fell; sentenced to life'); }
      }
    } catch (e) { }
    return r;
  };
  var tk0 = CM.tick;
  CM.tick = function (Q) {
    var p = P(), j = p && p.jail, f = j && FAC[j.fac];
    var r = tk0.apply(this, arguments);
    try {
      if (j && p.jail === j) {
        if (j.life) { j.left = 99; j.tot = 99; j.board = 1; }
        if (f) {
          G.addStat('health', f.h, true); G.addStat('happy', f.s, true);
          p.h.stress = clamp((p.h.stress || 0) + f.t, 0, 100);
          if (f.beh) j.beh = clamp(j.beh + f.beh, 0, 100);
          if (f.ev && G.ch(.4)) Q.push({ id: G.pick(f.ev) });
        }
      }
    } catch (e) { }
    return r;
  };
  /* no ransom / appeal / parole for a life sentence caused by a family fall */
  J.forEach(function (a) {
    if (a.id !== 'jbail' && a.id !== 'jappeal') return;
    var r = a.run; a.run = function (x) {
      var j = P().jail; if (j && j.life) return q(x, '你的案子是政治上的，家族已经倒了，这条路走不通。|Your case is political and the family is gone; that road is closed.', { happy: -2 });
      return r.apply(this, arguments);
    };
  });

  /* ---------- 2. facilities ---------- */
  var FAC = {
    std: { n: '普通监狱|General Prison', h: 0, s: 0, t: 0, beh: 0 },
    max: { n: '高墙监狱·重刑监区|Maximum-Security Prison', h: -2, s: -2, t: 3, beh: -1, ev: ['pr2_max_riot', 'pr2_max_pen'] },
    qc: { n: '特殊关押监狱（类似秦城）|Special Detention Prison (Qincheng-style)', h: 2, s: 5, t: -6, beh: 2, ev: ['pr2_qc_books', 'pr2_qc_doctor', 'pr2_qc_walk', 'pr2_qc_old'] },
    camp: { n: '联邦监狱营（低度戒备·俱乐部式）|Federal Prison Camp (minimum security, "Club Fed")', h: 2, s: 4, t: -5, beh: 1, ev: ['pr2_camp_tennis', 'pr2_camp_garden', 'pr2_camp_class', 'pr2_open_family'] },
    open: { n: '开放式监狱|Open Prison', h: 1, s: 3, t: -3, beh: 1, ev: ['pr2_open_work', 'pr2_open_family', 'pr2_camp_garden'] }
  };
  G.PRISON_FAC = FAC;
  var STATE = { cn: 1, kp: 1, ru: 1, vn: 1, cu: 1, la: 1 };
  function best(p) { return STATE[p.country] ? 'qc' : p.country === 'us' ? 'camp' : 'open'; }
  function clout(p) {
    var f = p.flags || {};
    return red(p) || !!(p.gov && p.gov.rank >= 4) || !!(p.mil && p.mil.off && p.mil.rank >= 4) || nw() > G.$(5e7) || (p.st && p.st.fame >= 60) || !!f.monarch;
  }
  function assign(p, j, why, y, c0) {
    var violent = /杀|伤|抢|绑|暴|murder|assault|robb|kidnap|violen|manslaught/i.test(why) || y >= 15;
    var f = 'std';
    if (p.age < 18) f = 'std';
    else if (violent && !(c0 && y < 20)) f = 'max';
    else if (c0) f = best(p);
    else if (!violent && y <= 4 && !STATE[p.country]) f = 'open';
    setFac(j, f);
  }
  function setFac(j, f) { j.fac = f; if (!j.juv) j.pn = FAC[f].n; }
  /* old saves and anyone already inside */
  function ensure() { var p = P(); if (p && p.jail && !p.jail.fac) setFac(p.jail, 'std'); }
  G.on('change', ensure);

  /* options for a transfer */
  function avail(p, j) {
    var out = [], c = clout(p), b = j.beh || 0;
    out.push({ k: 'std', price: 0, ch: .8, req: '无|none' });
    out.push({ k: 'open', price: G.$(20000), ch: clamp(.15 + b / 200 + (c ? .3 : 0), .05, .9), ok: (j.tot <= 12 && !/杀|murder/i.test(String(j.why))), req: '刑期不超过12年、非杀人罪|Term ≤ 12 yrs, not murder' });
    if (p.country === 'us') out.push({ k: 'camp', price: G.$(60000), ch: clamp(.1 + b / 250 + (c ? .4 : 0), .05, .9), ok: (j.tot <= 15), req: '刑期不超过15年|Term ≤ 15 yrs' });
    if (STATE[p.country]) out.push({ k: 'qc', price: G.$(150000), ch: clamp(.05 + b / 400 + (c ? .55 : 0), .03, .92), ok: c, req: '需要很硬的关系或身份|Needs serious connections or standing' });
    return out.filter(function (x) { return x.k !== j.fac; });
  }
  J.push(
    { id: 'jtransfer', n: '申请转监|Request a Transfer', i: '🚌', e: 15, run: async function (a) {
      var p = P(), j = p.jail; if (j.juv) return q(a, '少管所不能转监。|Juvenile detainees cannot be transferred.', { happy: -1 });
      if (j.life) return q(a, '无期徒刑，上面不会放松。|A life sentence — nobody above will loosen the rules.', { happy: -2 });
      if (j.movedY === S().year) return q(a, '今年已经申请过一次了。|You already applied once this year.', { happy: -1 });
      var list = avail(p, j);
      var i = await G.UI.pick({ title: G.L('想转到哪里？|Where to?'), text: G.L('现在在：{c}|Now at: {c}', { c: FAC[j.fac || 'std'].n }),
        items: list.map(function (x) { return { t: FAC[x.k].n, sub: (x.ok === false ? G.L('不符合：|Not eligible: ') + G.T(x.req) : G.L('费用{m}，成功率约{c}%|Cost {m}, ~{c}% chance', { m: G.M(x.price), c: Math.round(x.ch * 100) })), dis: x.ok === false || p.money < x.price, icon: '🏛️' }; }) });
      if (i < 0) return 'cancel';
      var x = list[i]; if (!G.pay(x.price)) return 'cancel'; j.movedY = S().year;
      if (G.ch(x.ch)) { setFac(j, x.k); j.beh = clamp(j.beh + 3, 0, 100); return q(a, '批复下来了。你被转到了{f}。|Approved. You were moved to {f}.', { happy: 6, stress: -6 }, { f: FAC[x.k].n }); }
      return q(a, '申请被驳回了，钱也没有退。|The application was turned down, and the money was not returned.', { happy: -4 });
    } },
    { id: 'jexercise', n: '运动锻炼|Exercise', i: '🏋️', e: 8, if: function () { var j = P().jail; return j && j.fac && j.fac !== 'max'; }, run: function (a) {
      var j = P().jail; j.beh = clamp(j.beh + 1, 0, 100);
      var nice = j.fac === 'camp' || j.fac === 'qc' || j.fac === 'open';
      return q(a, nice ? '你在操场和健身房练了一个钟头，出了一身汗，心里轻快了不少。|An hour in the yard and the gym left you sweaty and lighter of heart.' : '你在放风的院子里跑了几圈。|You jogged a few laps in the yard.', nice ? { fit: 3, health: 2, happy: 3, stress: -4 } : { fit: 1, health: 1, happy: 1 });
    } },
    { id: 'jgarden', n: '种菜养花|Tend the Garden', i: '🌱', e: 8, if: function () { var j = P().jail; return j && (j.fac === 'qc' || j.fac === 'camp' || j.fac === 'open'); }, run: function (a) {
      P().jail.beh = clamp(P().jail.beh + 2, 0, 100);
      return q(a, G.pick(['你在菜地里种了一排番茄，等它们结果的日子让时间有了盼头。|You planted a row of tomatoes; waiting for them to fruit gave the days a shape.', '你养的几盆花开了，狱友都来看。|The flowers you tended bloomed and everyone came to look.']), { happy: 4, stress: -6, karma: 1 });
    } },
    { id: 'jmemoir', n: '写回忆录|Write a Memoir', i: '✍️', e: 15, if: function () { var j = P().jail; return j && (j.fac === 'qc' || j.fac === 'camp' || j.fac === 'open') && j.tot >= 2; }, run: function (a) {
      var p = P(), j = p.jail; p.flags.memoir = (p.flags.memoir || 0) + 1; j.beh = clamp(j.beh + 2, 0, 100);
      if (p.flags.memoir === 3) { p.flags.memoir = 0; G.major('在狱中写完了一本回忆录|Finished a memoir in prison'); return q(a, '你终于写完了书稿。出版社的人专程来探视，预付了一笔稿酬。|You finished the manuscript. A publisher visited in person and paid an advance.', { money: 40000, fame: 3, smarts: 1, happy: 6 }); }
      return q(a, '你又写了一章，想起很多已经忘了的人和事。|Another chapter done; you remembered people and things you had nearly forgotten.', { smarts: 1, eq: 1, happy: 2 });
    } },
    { id: 'jmedical', n: '申请保外就医|Apply for Medical Parole', i: '🏥', e: 15, if: function () { var p = P(), j = p.jail; return j && !j.life && !j.juv && (p.age >= 55 || p.h.health < 55) && j.fac !== 'max'; }, run: async function (a) {
      var p = P(), j = p.jail; if (j.medY === S().year) return q(a, '今年已经申请过了。|You already applied this year.', { happy: -1 });
      j.medY = S().year; var ch = clamp(.08 + (p.age >= 65 ? .2 : p.age >= 55 ? .1 : 0) + (clout(p) ? .35 : 0) + (p.h.health < 40 ? .15 : 0), .05, .8);
      if (G.ch(ch)) { j.left = 1; G.major('获准保外就医|Granted medical parole'); return q(a, '医院的诊断书起了作用。批准你保外就医，刑期只剩最后一年。|The medical report worked. You were granted medical parole with just a year left.', { happy: 8, stress: -6 }); }
      return q(a, '申请没有通过，医生建议继续在监狱医院观察。|The application failed; the doctors advise observation in the prison hospital.', { happy: -3 });
    } }
  );

  /* ---------- 3. stories behind different walls ---------- */
  function ev(o) { o.sys = 1; o.jail = 1; o.prep = function (c) { if (!c.p.jail) return false; }; return o; }
  function fxall(c, f) { Object.keys(f).forEach(function (k) { c.add(k, f[k]); }); }
  function opt(t, res, f, ch, res2, f2) {
    return { t: t, run: function (c) {
      var ok = ch == null || G.ch(ch); fxall(c, ok ? (f || {}) : (f2 || {}));
      return ok ? res : (res2 || res);
    } };
  }
  G.evs([
    ev({ id: 'pr2_qc_books', title: '单人房里的书架|Shelves in a Private Room', icon: '📚',
      t: '特殊关押区的房间不大，却有独立卫生间、一张书桌和一整面书架。管理员说，想看什么书可以列单子。|The room in the special wing is small, but it has its own bathroom, a desk and a whole shelf. The warden says you may list any books you want.',
      o: [opt('列一张很长的书单|Write a long reading list', '你把一直没时间读的大部头读了个遍，出去时觉得自己多活了几年。|You finally read every big book you never had time for, and felt you had lived several extra years.', { smarts: 2, happy: 3 }),
        opt('要几本棋谱和字帖|Ask for chess manuals and calligraphy books', '你每天练字下棋，脾气慢慢磨平了。|Daily calligraphy and chess slowly wore your temper smooth.', { eq: 2, stress: -4 }),
        opt('什么都不看，发呆|Read nothing and stare at the wall', '你一个月没说一句话。|For a month you hardly said a word.', { happy: -3 })] }),
    ev({ id: 'pr2_qc_doctor', title: '专属医生|Your Own Doctor', icon: '🩺',
      t: '这里有固定的医生每周来给你做检查，伙食也由专人搭配。连你自己都觉得，比外面吃得还规律。|A doctor examines you every week and a dietician plans your meals. You eat more regularly than you ever did outside.',
      o: [opt('认真配合调理|Follow the plan carefully', '一年下来，血压血糖都降下来了。|After a year your blood pressure and sugar had come down.', { health: 5, happy: 2 }),
        opt('要求多加几个菜|Ask for extra dishes', '管理员为难地说：“规定就是规定。”|The warden said awkwardly: "Rules are rules."', { happy: -1 })] }),
    ev({ id: 'pr2_qc_walk', title: '院子里的散步|A Walk in the Courtyard', icon: '🚶',
      t: '每天下午，你可以在种着海棠的小院里走一个钟头。今天院子里，有位看着眼熟的老人也在散步。|Every afternoon you may walk an hour in a small courtyard of crabapple trees. Today an old man who looks familiar is walking there too.',
      o: [opt('走过去打招呼|Go over and greet him', '他是一位多年前落马的老官员。你们聊了一下午，谁都没提过去。|He was an official who fell years ago. You talked all afternoon and neither mentioned the past.', { eq: 2, happy: 3 }),
        opt('保持距离，各走各的|Keep your distance', '你们隔着一棵树，默默走了一圈又一圈。|You circled on opposite sides of a tree, in silence.', { stress: -2 })] }),
    ev({ id: 'pr2_qc_old', title: '老狱友的棋局|The Old Inmate\'s Chess Game', icon: '♟️',
      t: '隔壁房间的老人邀请你下棋。他说，他已经在这里待了十几年，一局棋可以下三个月。|The old man next door invites you to play chess. He has been here over a decade and can stretch one game to three months.',
      o: [opt('陪他慢慢下|Play along slowly', '一局棋下了整整一个冬天。他输了以后，笑得像个孩子。|One game lasted the whole winter. When he lost, he laughed like a child.', { eq: 2, happy: 4, karma: 1 }),
        opt('赢了就走|Win and leave', '你赢得很快，他却沉默了好几天。|You won quickly, and he stayed silent for days.', { karma: -2 })] }),
    ev({ id: 'pr2_camp_tennis', title: '网球场的早晨|Morning at the Tennis Court', icon: '🎾',
      t: '联邦监狱营里有塑胶网球场，还有一个每天晨练的小队。狱友说，你站的位置可以当双打搭档。|The prison camp has a hard tennis court and a morning group. Another inmate says you could partner him in doubles.',
      o: [opt('加入，认真打|Join and play seriously', '一年下来，你的反手稳多了，也交到几个真心的朋友。|A year on, your backhand was steady and you had a few real friends.', { fit: 3, happy: 4, eq: 1 }),
        opt('只在旁边看|Just watch', '你看着球来球往，像在看外面的人生。|You watched the ball go back and forth like life outside.', { happy: 1 })] }),
    ev({ id: 'pr2_camp_garden', title: '菜园的丰收|The Garden Harvest', icon: '🥕',
      t: '你们几个人一起打理的菜园今年大丰收，吃不完的番茄和南瓜堆在厨房门口。|The garden you tend with a few others had a bumper year; tomatoes and pumpkins piled up at the kitchen door.',
      o: [opt('做成罐头分给大家|Can them and share', '整个监区都尝到了你们的果酱。|The whole block tasted your preserves.', { happy: 4, karma: 2 }),
        opt('请求送一些给外面的食物银行|Ask to send some to a food bank', '管理员批准了。几个月后，收到一封感谢信。|The warden approved. Months later a thank-you letter arrived.', { karma: 5, happy: 5 })] }),
    ev({ id: 'pr2_camp_class', title: '狱中的大学课程|A College Class Inside', icon: '🎓',
      t: '附近大学的老师每周进来上一次课。他说，这是监狱营里最受欢迎的课。|A professor from a nearby college teaches a weekly class; he says it is the most popular thing in the camp.',
      o: [opt('报名上课|Enrol', '你交了人生第一份得到表扬的作业。|You handed in the first assignment that ever earned real praise.', { smarts: 3, happy: 4 }),
        opt('旁听一下|Just audit', '老师在课后悄悄递给你一本书。|After class the professor quietly handed you a book.', { smarts: 1 })] }),
    ev({ id: 'pr2_open_work', title: '外出上班的一天|A Day on Work Release', icon: '🚲',
      t: '开放式监狱允许你白天到镇上的工厂上班，晚上回来。第一天骑车出门，你差点忘了怎么在街上走路。|The open prison lets you work at a factory in town by day and return at night. On the first day you nearly forgot how to walk down a street.',
      o: [opt('认真干活，攒点钱|Work hard and save', '你攒下一笔出狱后的生活费，老板还说“欢迎你以后来”。|You saved a little for after release, and the boss said "Come back when you are out."', { money: 6000, happy: 3 }),
        opt('偷偷绕道去见老朋友|Sneak a detour to see an old friend', '你被发现了，一个月不能外出。|You were spotted and lost work release for a month.', { happy: -4, karma: -2 }, .4, '你和老朋友吃了一顿饭，没人发现。|You shared a meal with an old friend and nobody noticed.', { happy: 6 })] }),
    ev({ id: 'pr2_open_family', title: '周末的家属日|Family Weekend', icon: '👨‍👩‍👧',
      t: '这周末是家属日，家人可以带孩子进来，在草地上野餐。|This weekend is family day: relatives may bring children in for a picnic on the lawn.',
      o: [opt('和家人待一整天|Spend the whole day with them', '孩子骑在你肩上看天上的云，你想哭，又忍住了。|Your child sat on your shoulders watching clouds; you wanted to cry and held it in.', { happy: 8, stress: -6, eq: 2 }),
        opt('让他们早点回去，不想让孩子看见|Send them home early', '你转身走回去的时候，腿有点软。|Your legs felt weak as you walked back.', { happy: -3 })] }),
    ev({ id: 'pr2_max_riot', title: '监区里的骚动|Unrest on the Block', icon: '🚨',
      t: '几个人在放风场上起了冲突，很快就变成一场大混战。警报响了。|A fight broke out in the yard and turned into a brawl. The alarm sounded.',
      o: [opt('躲到墙边不动|Hug the wall', '冲突平息后，你毫发无伤。|When it ended you were unharmed.', { stress: 4 }),
        opt('帮着拉开两个人|Help pull two men apart', '你挨了一拳，但狱警记下了你的表现。|You took a punch, but the guards noted your conduct.', { health: -3, karma: 3 }),
        opt('趁乱报旧仇|Settle an old score', '你被关了禁闭，刑期加了半年。|You were thrown in solitary and six months were added.', { happy: -8, karma: -5 })] }),
    ev({ id: 'pr2_max_pen', title: '一封陌生人的来信|A Letter from a Stranger', icon: '✉️',
      t: '一个你不认识的人来信，说他读到你的案子，想做你的笔友。信纸很干净，字迹很整齐。|A stranger writes that he read about your case and wants to be a pen friend. The paper is clean and the handwriting neat.',
      o: [opt('回信|Write back', '这段通信持续了很多年。他后来成了你出狱后第一个见到的人。|The correspondence lasted years. He became the first person you met after release.', { happy: 5, eq: 2 }),
        opt('不回|Ignore it', '你把信收进抽屉，偶尔拿出来看看。|You put it in a drawer and took it out now and then.', { happy: -1 })] })
  ]);

  /* ---------- 4. life sentences and broken saves ---------- */
  function repairKids() {
    var s = S(); if (!s || !s.npcs) return;
    Object.keys(s.npcs).forEach(function (id) {
      var n = s.npcs[id];
      if (n && typeof n.jail === 'number') n.jail = { y: s.year, yrs: 99, crime: '家族失势牵连|Family fell from power', life: 1 };
      else if (n && n.jail && n.jail.crime == null) n.jail.crime = '家族失势牵连|Family fell from power';
    });
  }
  G.on('yearend', repairKids);
  var ld0 = G.load;
  if (ld0) G.load = function () { var r = ld0.apply(this, arguments); try { if (r) repairKids(); } catch (e) { } return r; };
})();
