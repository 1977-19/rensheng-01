/* want18: homeland talent recruitment (offer, nationality, post, arranged spouse, yearly stipend), major-matched job offers,
   hitman career (employers & targets in the relationship list, contracts, methods, heat), odd ventures and fun real-case stories */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function fx(p) { return (G.C[p.country] && G.C[p.country].fx) || 1; }
  function nwNow() { try { return G.netWorth(); } catch (e) { return 0; } }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function evK(id, zh, en, icon, t, o) { return { id: id, sys: 1, title: zh + '|' + en, icon: icon, t: t, o: o }; }
  function wgOf(c) { return G.C[c] ? G.C[c].wg : .5; }
  function leader() { return G.isLeader && G.isLeader(); }

  /* ---------- jobs ---------- */
  var J = function (id, n, r, pay, extra) { var o = { id: id, n: n, r: r.split(','), pay: pay, deg: 4, st: 3, cat: 'svc' }; for (var k in extra) o[k] = extra[k]; return o; };
  [J('rec_tech', '国家实验室|National Laboratory', '课题组长|Group Leader,实验室主任|Lab Director,首席科学家|Chief Scientist', [160000, 260000, 420000], { cat: 'edu', hid: 1 }),
   J('rec_fin', '国家金融研究院|National Finance Institute', '高级研究员|Senior Fellow,副院长|Deputy Dean,院长|Dean', [170000, 280000, 450000], { cat: 'biz', hid: 1 }),
   J('rec_med', '国家医学中心|National Medical Center', '学科带头人|Discipline Lead,副院长|Deputy Director,院长|Director', [150000, 250000, 400000], { cat: 'med', hid: 1 }),
   J('rec_edu', '名校讲席教授|Endowed Chair Professor', '讲席教授|Chair Professor,学院院长|Dean,副校长|Vice President', [140000, 220000, 360000], { cat: 'edu', hid: 1 }),
   J('rec_biz', '国家龙头企业|National Champion Corp', '副总裁|Vice President,总裁|President,董事长|Chairman', [190000, 320000, 520000], { cat: 'biz', hid: 1 }),
   J('rec_dip', '外交与战略智库|Diplomacy & Strategy Institute', '高级顾问|Senior Adviser,特使|Special Envoy,大使衔顾问|Ambassador-at-Large', [150000, 240000, 380000], { cat: 'gov', hid: 1 }),
   J('j_fund', '基金经理|Fund Manager', '研究员|Research Analyst,基金经理|Fund Manager,投资总监|Chief Investment Officer', [70000, 160000, 420000], { maj: ['fin', 'econ'], req: { smarts: 66 }, cat: 'biz' }),
   J('j_think', '智库研究员|Think-tank Researcher', '助理研究员|Assistant Fellow,研究员|Fellow,首席专家|Chief Expert', [46000, 85000, 150000], { maj: ['econ', 'pol', 'hist'], cat: 'edu' }),
   J('j_forex', '外贸业务经理|Foreign Trade Manager', '业务员|Trade Rep,业务经理|Trade Manager,外贸总监|Trade Director', [40000, 78000, 150000], { maj: ['lang', 'biz'], cat: 'biz' }),
   J('j_langtch', '外语教师|Language Teacher', '外语教师|Teacher,教研组长|Head Teacher,外语学院教授|Professor', [36000, 58000, 98000], { maj: ['lang', 'edu'], cat: 'edu' }),
   J('j_museum', '博物馆研究员|Museum Curator', '助理馆员|Assistant,馆员|Curator,馆长|Museum Director', [34000, 56000, 110000], { maj: ['hist', 'art'], cat: 'edu' }),
   J('j_pharmrd', '药企研发|Pharma R&D', '研发员|R&D Associate,项目负责人|Project Lead,研发总监|R&D Director', [58000, 110000, 220000], { maj: ['bio', 'med'], cat: 'tech', req: { smarts: 62 } }),
   J('j_agrotech', '农业技术推广员|Agri-tech Advisor', '技术员|Technician,高级农艺师|Senior Agronomist,农业公司总监|Agri Director', [32000, 54000, 98000], { maj: ['agri', 'bio'], cat: 'gov' }),
   J('j_policy', '政策研究员|Policy Analyst', '科员|Officer,政策分析师|Analyst,政策顾问|Policy Adviser', [42000, 80000, 140000], { maj: ['pol', 'law', 'econ'], cat: 'gov' })
  ].forEach(function (j) { if (!G.JOB[j.id]) { G.JOBS.push(j); G.JOB[j.id] = j; } });
  wrap(G, 'jobOk', function (o, a) { if (a[0] && a[0].hid) return false; return o.apply(this, a); });

  /* ---------- relationship list: employers & targets ---------- */
  wrap(N, 'relName', function (o, a) {
    var n = a[0];
    if (n.rel === 'employer') return '雇主|Employer';
    if (n.rel === 'target') return '暗杀目标|Hit Target';
    return o.apply(this, a);
  });

  /* ================= 一、祖国人才招揽 ================= */
  var KIND = {
    tech: { j: 'rec_tech', zh: '国家实验室首席科学家', en: 'Chief Scientist of a national laboratory', who: '科技部门|the science ministry' },
    fin: { j: 'rec_fin', zh: '国家金融研究院院长', en: 'Dean of the national finance institute', who: '金融监管与央行系统|the financial authorities' },
    med: { j: 'rec_med', zh: '国家医学中心主任', en: 'Director of the national medical center', who: '卫生与科研部门|the health and research authorities' },
    edu: { j: 'rec_edu', zh: '名校讲席教授兼学院院长', en: 'Chair Professor and Dean at a top university', who: '教育与人才部门|the education and talent offices' },
    biz: { j: 'rec_biz', zh: '国家龙头企业总裁', en: 'President of a national champion company', who: '产业与投资部门|the industry and investment bureaus' },
    dip: { j: 'rec_dip', zh: '外交战略智库的高级顾问', en: 'Senior adviser at a diplomacy and strategy institute', who: '外交与战略部门|the foreign-policy establishment' }
  };
  function kindOf(p) {
    var m = p.edu && p.edu.major, j = p.job && p.job.id;
    if (/^(cs|eng|bio|agri|arch)$/.test(m) || /^(coder|ai|sci|engr|quant|j_pharmrd)$/.test(j)) return 'tech';
    if (m === 'med' || /^(doctor|pharm)$/.test(j)) return 'med';
    if (/^(fin|econ)$/.test(m) || /^(banker|acct|j_fund)$/.test(j)) return 'fin';
    if (/^(lang|pol|law)$/.test(m) || /^(diplomat|transl|lawyer)$/.test(j)) return 'dip';
    if (/^(edu|psy|hist)$/.test(m)) return 'edu';
    return 'biz';
  }
  function recEligible(p) {
    if (!p.anc || !p.anc.c || p.anc.c === p.country || !G.C[p.anc.c]) return false;
    if (wgOf(p.anc.c) > .3 || wgOf(p.country) < .7) return false;
    if (p.age < 26 || p.age > 64 || p.jail || leader() || p.flags.monarch) return false;
    if (p.flags.rec && p.flags.rec.full) return false;
    if (S().year - (p.flags.recY || 0) < 6) return false;
    var k = kindOf(p), nw = nwNow(), cap = p.st.smarts >= 72 || p.st.fame >= 60;
    var rich = nw >= 2e7 * fx(p), tt = (k === 'tech' || k === 'med') && p.st.smarts >= 70 && p.edu.deg >= 4 && nw >= 2e5 * fx(p);
    return cap && (rich || tt);
  }
  function spouseFor(p, cid, lv) {
    var g = p.orient === 'gay' ? p.g : (p.g === 'm' ? 'f' : 'm'), age = clamp(p.age + G.ri(-8, 3), 24, 60), nm = N.partner && N.partner();
    var JOBS_F = ['高校教授|University Professor', '国家重点实验室研究员|Key-Lab Researcher', '三甲医院主任医师|Chief Physician', '部委司局级干部|Bureau Chief at a Ministry', '知名律师|Renowned Lawyer', '名校校长之女·文化学者|Scholar, a University President\'s Child'];
    var n = N.make({ rel: 'spouse', g: g, age: age, c: cid, looks: G.ri(72, 94), smarts: G.ri(74, 92), eq: G.ri(82, 96), loyal: 97, sincere: 92, pers: G.pick(['gentle', 'honest']), aff: 78, love: 72, tags: ['red'],
      job: G.pick(JOBS_F), inc: G.$w(G.rf(90000, 260000), cid), wealth: G.$(G.rf(1e6, 2e7)), married: true, extra: { arr: 'recruit', homebody: 1, pin: 1, wedY: S().year } });
    p.partner = n.id; G.inc('marriages');
    var fa = N.make({ rel: 'inlaw', g: g === 'f' ? 'm' : 'f', age: age + G.ri(24, 32), c: cid, tags: ['red'], job: '原副部级干部|Retired Vice-Minister', aff: 55, wealth: G.$(G.rf(2e6, 3e7)) });
    return n;
  }
  async function acceptRec(c, full, mult) {
    var p = c.p, r = c.prm, cid = r.cid, kd = KIND[r.kind], sal = Math.round(r.salN * mult), txt = [], oldC = p.country;
    p.flags.recY = S().year;
    if (full) {
      G.money.emigrate0(cid, false);
      var jb = G.JOB[kd.j]; G.career.hire(jb); p.job.rank = 1; p.job.sal = G.career.salary(jb, 1); p.job.co = G.C[cid].n;
      G.addMoney(G.$(sal * 2)); txt.push(G.L('你入籍{c}，成为{r}，安家费{m}。|You took {c} nationality as {r}; settling-in grant {m}.', { c: G.C[cid].n, r: G.L(kd.zh + '|' + kd.en), m: G.M(G.$(sal * 2)) }));
      var cur = N.spouse && N.spouse();
      if (!cur) { var w = spouseFor(p, cid); txt.push(G.L('组织为你牵线了{n}（{j}），温柔顾家，家世显赫，你们很快登记结婚。|They introduced you to {n} ({j}), a devoted, well-connected partner; you married soon after.', { n: w.name, j: w.job })); }
      else { cur.job = G.pick(['高校教授|University Professor', '科研院所研究员|Institute Researcher', '重点医院主任医师|Chief Physician']); cur.aff = clamp((cur.aff || 50) + 10, 0, 100); N.all(function (k) { return k.rel === 'child' && k.alive && N.age(k) < 18; }).forEach(function (k) { k.inv = (k.inv || 0) + 2; }); txt.push(G.L('你已有家庭，所以他们给你的{n}安排了工作，孩子们进了最好的学校。|You already have a family, so they found {n} a post and put the kids into the best schools.', { n: cur.name })); }
      G.major('回到{c}，入籍并出任{r}|Returned to {c} and took its citizenship as {r}', { c: G.C[cid].n, r: G.L(kd.zh + '|' + kd.en) });
      p.flags.rec = { c: cid, full: 1, sal: sal, y0: S().year, kind: r.kind, ex: oldC };
    } else {
      G.addMoney(G.$(sal * .5)); txt.push(G.L('你成为{c}的“特聘专家”，保留现有国籍，首笔津贴{m}。|You became a "distinguished expert" of {c} and kept your passport; first stipend {m}.', { c: G.C[cid].n, m: G.M(G.$(sal * .5)) }));
      p.flags.rec = { c: cid, full: 0, sal: Math.round(sal * .45), y0: S().year, kind: r.kind };
      G.major('成为{c}的特聘专家|Became a distinguished expert of {c}', { c: G.C[cid].n });
    }
    return txt.join(' ');
  }
  var recOpts = [
    { t: '全盘接受：回国、入籍、职位、年薪和家庭安排|Accept everything: return, citizenship, post, stipend, family', run: function (c) { return acceptRec(c, true, 1); } },
    { t: '只当特聘专家：每年拿津贴，国籍不变|Only be a distinguished expert: annual stipend, keep nationality', run: function (c) { return acceptRec(c, false, 1); } },
    { t: '还价，要更高待遇|Negotiate for better terms', run: function (c) {
      var r = Math.random(); if (r < .5) { return acceptRec(c, true, 1.6); } if (r < .75) { return acceptRec(c, true, 1.25); }
      c.p.flags.recY = S().year; return '对方的态度冷了下来：“我们再研究研究。”之后再没有消息。|They cooled: “We will study it.” You never heard back.'; } },
    { t: '婉拒|Decline politely', run: function (c) { c.p.flags.recY = S().year; return '你客气地回绝了。对方说大门永远敞开。|You declined politely. They said the door stays open.'; } }
  ];
  G.evs([evK('rec_offer', '祖国来的邀请', 'An Invitation from the Homeland', '🛬', '{who}的代表专程飞来找你，说{cn}正在大力招揽海外人才，希望你回来：年度津贴{sal}，职位是{role}，并为你的个人生活做周到安排，还可以重新加入{cn}国籍。|Representatives of {who} fly in to meet you: {cn} is recruiting talent abroad. They offer an annual stipend of {sal}, the post of {role}, thoughtful arrangements for your private life, and re-admission to {cn} citizenship.', recOpts),
    evK('rec_lab', '实验室的突破', 'A Breakthrough', '🔬', '你主持的项目取得重要突破，上级要求把你的名字写在最前面。|Your project achieves a major breakthrough; superiors want your name first on the credits.', [
      { t: '署名，接受表彰|Take the credit', run: function (c) { c.add('fame', 8); G.addMoney(G.$(c.p.flags.rec ? c.p.flags.rec.sal * .3 : 1e5)); if (c.p.flags.rec) c.p.flags.rec.sal = Math.round(c.p.flags.rec.sal * 1.15); return '你获得了国家级奖励，津贴提高了。|You received a national prize and your stipend went up.'; } },
      { t: '把功劳让给团队|Give the credit to the team', run: function (c) { c.add('karma', 6); c.add('fame', 4); return '团队全体记了你一个大人情，实验室士气高涨。|The whole team owes you one; morale soared.'; } }]),
    evK('rec_sue', '旧雇主的诉讼', 'The Old Employer Sues', '⚖️', '你原来的公司在海外起诉你，声称你带走了商业秘密，要求巨额赔偿。|Your former company sues you abroad, claiming you took trade secrets and demanding huge damages.', [
      { t: '请顶级律师应战（花钱）|Hire top lawyers', run: function (c) { var f = G.$(G.ri(2, 8) * 1e5); G.pay(f); if (G.ch(.7)) { c.add('fame', 3); return '诉讼拖了两年，最终和解，你花了{m}。|The suit dragged on and settled; it cost you {m}.'.replace('{m}', G.M(f)); } c.add('stress', 12); return '你败诉了，赔了一笔钱，但职位没丢。|You lost and paid damages, but kept your post.'; } },
      { t: '不予理会|Ignore it', run: function (c) { c.add('stress', 8); G.addMoney(-Math.round(c.p.money * .08)); return '缺席判决下来，你的海外资产被冻结了一部分。|A default judgment froze part of your overseas assets.'; } }]),
    evK('rec_home', '家宴', 'Family Banquet', '🏮', '配偶的家人请你吃饭。老人家一边夹菜一边说：“回来就好，好好过日子。”|Your spouse\'s family invites you to dinner. The elders keep adding food to your bowl: “Good that you came home. Live well.”', [
      { t: '陪老人聊到深夜|Stay up talking with them', run: function (c) { var sp = N.spouse && N.spouse(); if (sp) { N.addAff(sp, 8); N.addLove(sp, 8); } c.add('happy', 6); return '那晚你第一次觉得，这里真是家。|That night you felt for the first time that this was home.'; } },
      { t: '借机请岳家引荐人脉|Ask for introductions', run: function (c) { c.add('fame', 3); G.addMoney(G.$(G.ri(2, 20) * 1e4)); return '岳父打了几个电话，你的下一个项目顺利了。|Your father-in-law made some calls and your next project went smoothly.'; } }]),
    evK('rec_lure', '前雇主来挖你', 'Lured Back', '🛫', '你从前所在国的一家巨头开出了翻倍的薪水，希望你回去。|A giant in your former country offers double the pay to bring you back.', [
      { t: '回去（放弃这里的待遇和津贴）|Go back (give up posts and stipend here)', run: function (c) { var r = c.p.flags.rec, to = (r && r.ex) || 'us'; c.p.flags.rec = null; G.money.emigrate0(to, false); c.p.flags.recY = S().year; return '你收拾行李回到了原来的城市。这边的朋友为你饯行。|You packed up and flew back; your friends here saw you off.'; } },
      { t: '留下，我已经在这里扎根了|Stay; I have roots here now', run: function (c) { c.add('happy', 3); return '你婉拒了对方，几天后，单位给你加了一笔补贴。|You declined; a few days later your unit added a bonus.'; } }])
  ]);

  /* ================= 二、专业对口邀约 ================= */
  var MAJ_MSG = { fin: '一家投行的猎头看中了你的金融功底。|A headhunter from an investment bank values your finance training.', econ: '一家智库和基金同时盯上了你的经济学背景。|A think-tank and a fund both want your economics background.', lang: '一家涉外企业需要精通外语的人，你的专业正好对口。|A firm with overseas business needs someone fluent; your major fits perfectly.', cs: '一家科技公司的技术总监专门来挖你。|A tech company\'s CTO is recruiting you in person.', med: '一家大医院的人事处主动联系了你。|A large hospital\'s HR office reaches out.', law: '一家律所的合伙人向你伸出橄榄枝。|A law-firm partner extends an offer.', bio: '一家药企的研发部门想要你。|A pharma R&D lab wants you.', eng: '一家工程企业希望你加入核心团队。|An engineering firm wants you in its core team.', edu: '一所学校的校长亲自来请你任教。|A school principal comes to invite you to teach.', hist: '一家博物馆正好缺一位像你这样的研究人员。|A museum happens to need a researcher like you.', agri: '一家农业公司想请你做技术顾问。|An agribusiness wants you as technical adviser.', pol: '一个研究机构邀请你加入政策团队。|A policy institute invites you to join.' };
  function majJob(p) {
    var m = p.edu && p.edu.major, CR = G.career; if (!m || p.edu.deg < 4) return null;
    var L = G.JOBS.filter(function (j) { return !j.pt && !j.hid && j.maj && j.maj.indexOf(m) >= 0 && j.deg <= p.edu.deg && G.jobOk(j) && CR.qualify(j).ch >= .3; });
    L.sort(function (a, b) { return b.pay[0] - a.pay[0]; });
    return L.length ? L[Math.min(L.length - 1, G.ri(0, 1))] : null;
  }
  function offerFlow(c, boost) {
    var j = G.JOB[c.prm.jid]; if (!j) return '|';
    c.p.job && G.career.leave(true); G.career.hire(j);
    var rk = clamp(Math.floor((c.p.age - 22) / 6) + (c.p.edu.tier >= 4 ? 1 : 0), 0, j.r.length - 1); if (rk > 0) { c.p.job.rank = rk; }
    c.p.job.sal = Math.round(G.career.salary(j, c.p.job.rank) * boost);
    return G.L('你入职{c}，担任{r}，年薪{m}。|You joined {c} as {r}, paying {m} a year.', { c: c.p.job.co, r: j.r[c.p.job.rank], m: G.M(c.p.job.sal) });
  }
  G.evs([evK('maj_offer', '专业对口的邀约', 'A Job in Your Field', '💼', '{msg}岗位是{j}，起薪{m}。|{msg} The role is {j}, starting at {m}.', [
    { t: '接受|Accept', run: function (c) { return offerFlow(c, 1); } },
    { t: '谈谈薪水|Negotiate the pay', run: function (c) { if (G.ch(.5 + c.p.st.eq / 300)) return offerFlow(c, 1.25); if (G.ch(.3)) return '对方收回了邀约。|They withdrew the offer.'; return offerFlow(c, 1); } },
    { t: '婉拒|Decline', run: function () { return '你婉拒了。|You declined.'; } }])]);

  /* ================= 三、杀手 ================= */
  var METHODS = [
    { n: '近身刺杀|Up Close', sub: '成功率稍高，但最容易留下痕迹|Slightly better odds, but leaves traces', i: '🗡️', min: 0, cost: 0, mod: .05, heat: 16, cb: .22 },
    { n: '远程狙击|Long-range Shot', sub: '需要器材，花费{m}，技艺≥45|Needs gear costing {m}, skill ≥45', i: '🎯', min: 45, cost: 20000, mod: .12, heat: 10, cb: .12 },
    { n: '下毒|Poison', sub: '花费{m}，死因看起来像急病，技艺≥35|Costs {m}; death looks natural, skill ≥35', i: '🧪', min: 35, cost: 5000, mod: 0, heat: 6, cb: .08 },
    { n: '制造意外|Stage an Accident', sub: '花费{m}，几乎不留痕迹，技艺≥55|Costs {m}; almost no trace, skill ≥55', i: '🚗', min: 55, cost: 15000, mod: -.05, heat: 2, cb: .04 }
  ];
  var EMP = [['商业对手要置对方于死地|A business rival wants the other side gone', '合伙人反目的董事|A director whose partner turned on him'], ['被背叛的富商|A betrayed tycoon', '继承纠纷中的长子|The eldest son in an inheritance feud'], ['黑帮清算|A syndicate settling accounts', '想灭口证人的包工头|A contractor silencing a witness'], ['政坛对手|A political rival', '想除掉告密者的官员|An official eliminating an informant']];
  function hm() { return P().hm; }
  function prom(n) { var t = n.tags || []; return (t.indexOf('royal') >= 0 ? 40 : 0) + (t.indexOf('red') >= 0 ? 26 : 0) + (t.indexOf('rich') >= 0 ? 18 : 0) + (t.indexOf('celeb') >= 0 ? 10 : 0) + ((n.top || n.rank) ? 16 : 0); }
  function diff(n) {
    var p = P(), d = 22 + prom(n) + (n.hmDiff || 0) - (n.scout || 0) * 12 - (N.age(n) > 70 ? 8 : 0);
    d += clamp(Math.log10(Math.max(1, (n.wealth || 0) / G.$(1e5))) * 5, 0, 25); return clamp(Math.round(d), 8, 96);
  }
  function contractOf(n) { var h = P().hm; if (!h) return null; for (var i = 0; i < h.jobs.length; i++) if (h.jobs[i].tgt === n.id) return h.jobs[i]; return null; }
  function dropContract(c, why) {
    var h = hm(), s = S(); h.jobs = h.jobs.filter(function (x) { return x !== c; });
    var t = s.npcs[c.tgt], e = s.npcs[c.emp];
    if (t && t.rel === 'target' && t.alive) delete s.npcs[t.id];
    if (e && !h.jobs.some(function (x) { return x.emp === c.emp; }) && !(e.deals > 0)) delete s.npcs[e.id];
  }
  function hitKill(n) {
    var p = P(), h = hm(), s = S(), c = contractOf(n);
    n.alive = false; n.died = s.year; n.cause = '遭人暗杀|Assassinated'; h.kills++; p.flags.kills = (p.flags.kills || 0) + 1; p.killed = (p.killed || []).concat([{ name: n.name, y: s.year }]);
    h.skill = clamp(h.skill + G.ri(2, 4), 0, 100); h.rep += 1 + Math.floor(prom(n) / 20);
    G.addStat('karma', -12); G.addStat('stress', 8); G.addStat('happy', -3, true);
    N.all(function (x) { return x.alive && x !== n && ((n.kids && n.kids.indexOf(x.id) >= 0) || n.spouseId === x.id); }).forEach(function (x) { x.aff = clamp((x.aff || 0) - 30, 0, 100); });
    var fee = 0;
    if (c) { fee = c.fee; G.addMoney(fee); h.earn += fee; var e = s.npcs[c.emp]; if (e) { e.deals = (e.deals || 0) + 1; e.aff = clamp(e.aff + 15, 0, 100); } h.jobs = h.jobs.filter(function (x) { return x !== c; }); }
    return fee;
  }
  async function exec(k, a) {
    var p = P(), h = hm(), d = diff(k), con = contractOf(k);
    var i = await G.UI.pick({ title: G.L(a.n), text: G.L('目标：{n}（{r}）。难度约{d}，你的技艺{s}。选择方式：|Target: {n} ({r}). Difficulty about {d}; your skill {s}. Choose a method:', { n: k.name, r: N.relName(k), d: d, s: Math.round(h.skill) }),
      items: METHODS.map(function (m) { return { t: m.n, sub: G.L(m.sub, { m: G.M(G.$(m.cost)) }), icon: m.i, dis: h.skill < m.min || p.money < G.$(m.cost) }; }) });
    if (i < 0) return 'cancel';
    var m = METHODS[i]; if (!G.pay(G.$(m.cost))) return 'cancel'; N.touch(k);
    var ch = clamp(.18 + (h.skill - d) / 70 + m.mod, .03, .97), pr = prom(k), txt;
    if (G.ch(ch)) {
      var fee = hitKill(k, m); h.heat = clamp(h.heat + m.heat + pr / 6, 0, 100);
      txt = G.L('{n}再也没能醒来。|{n} never woke up again.', { n: k.name }) + (fee ? G.L('雇主付了{m}。|The employer paid {m}.', { m: G.M(fee) }) : '') + G.L('你的技艺提升了。|Your craft improved.');
      var cb = G.jailImmune && G.jailImmune(p) ? 0 : clamp(m.cb + h.heat / 250 + pr / 400 - h.skill / 300, .02, .8);
      if (G.ch(cb)) { var y = G.crime.jail(G.ri(14, 25), '受雇杀人罪|Murder for hire'); txt += G.L('三个月后警方顺藤摸瓜抓到了你，判了{y}年。|Three months later police traced it back to you: {y} years.', { y: y }); }
    } else {
      k.aff = 0; k.hmDiff = (k.hmDiff || 0) + 8; h.skill = clamp(h.skill + 1, 0, 100); h.heat = clamp(h.heat + m.heat / 2, 0, 100);
      txt = G.L('这次没得手，{n}躲过一劫，防备更严了。|It failed. {n} escaped and is now better guarded.', { n: k.name });
      if (G.ch(.35)) { G.addStat('health', -G.ri(8, 25)); txt += G.L('你在撤离时受了伤。|You were hurt getting out.'); }
      if (!(G.jailImmune && G.jailImmune(p)) && G.ch(clamp(.18 + h.heat / 200, .1, .6))) { var y2 = G.crime.jail(G.ri(6, 12), '谋杀未遂|Attempted murder'); txt += G.L('警方当场抓到了你，判{y}年。|You were caught on the spot: {y} years.', { y: y2 }); }
    }
    return G.result(a.n, txt, null, [], m.i);
  }
  function mkContract() {
    var p = P(), h = hm(), s = S(), sk = h.skill, tier = sk >= 80 && G.ch(.45) ? 3 : sk >= 60 && G.ch(.5) ? 2 : sk >= 35 && G.ch(.55) ? 1 : 0;
    var tags = [[], ['rich'], [G.pick(['red', 'celeb'])], [G.pick(['royal', 'red'])]][tier], fee = G.$([G.ri(60, 200), G.ri(300, 1200), G.ri(1500, 6000), G.ri(8000, 30000)][tier] * 1000 * (1 + h.rep / 60));
    var t = N.make({ rel: 'target', age: G.ri(26, 68), tags: tags, aff: 0, extra: { hmDiff: G.ri(-4, 10) } });
    var why = G.pick(EMP[Math.min(tier, 3)]), e = N.make({ rel: 'employer', age: G.ri(32, 66), tags: tier ? ['rich'] : [], aff: 50, job: G.L(why), extra: { deals: 0 } });
    h.jobs.push({ emp: e.id, tgt: t.id, fee: fee, y: s.year, due: s.year + 3 });
    return { t: t, e: e, fee: fee, why: why };
  }
  var shadow = { id: 'shadow', n: '暗卫·杀手行当|Hidden Guard · Hitman Trade', i: '🕶️', items: [
    { id: 'hm_join', n: '联系地下中介，入行当杀手/暗卫|Contact the Broker: Hitman / Hidden Guard', i: '🕶️', e: 20, $: 5000, if: function () { var p = P(); return !p.hm && p.age >= 18 && p.age <= 75 && !p.jail; }, run: async function (a) {
      var p = P(); if (!(await G.UI.confirm(G.L(a.n), G.L('入行之后你将替人杀人，报酬极高，但你可能被警方追捕，良心也会受折磨。确定吗？|Once in, you kill for money — the pay is huge, but police may hunt you and it will weigh on you. Sure?')))) return 'cancel';
      if (!G.pay(G.$(5000))) return 'cancel';
      var sk = clamp(12 + p.st.health / 6 + p.st.smarts / 12 + (p.mil ? 15 : 0) + (p.crime.rec ? 5 : 0) + (p.job && /police|guard|soldier/.test(p.job.id) ? 12 : 0), 10, 60);
      if (G.ch(.55 + (sk - 20) / 150)) { p.hm = { skill: sk, heat: 0, kills: 0, earn: 0, rep: 0, jobs: [] }; p.flags.hitman = 1; G.major('你走上了杀手之路|You became a hitman'); return G.result(a.n, '中介打量了你很久，递来一个加密号码：“有活儿我联系你。”|The broker studied you for a long time and slid over an encrypted number: “I\'ll call when there\'s work.”', null, [], a.i); }
      if (G.ch(.3) && !(G.jailImmune && G.jailImmune(p))) { var y = G.crime.jail(G.ri(1, 3), '涉黑犯罪|Organised crime'); return G.result(a.n, G.L('这是警方设的局，你被判{y}年。|It was a police sting: {y} years.', { y: y }), null, [], a.i); }
      return G.result(a.n, '对方收了钱就消失了，你被骗了。|They took the money and vanished — a scam.', null, [], a.i);
    } },
    { id: 'hm_hunt', n: '接单|Take a Contract', i: '📨', e: 15, if: function () { var h = hm(); return h && h.jobs.length < 3 && !P().jail; }, run: async function (a) {
      var r = mkContract(); return G.result(a.n, G.L('{w}。委托人{e}开价{m}，目标是{t}。你可以在关系列表里看到他们。|{w}. Client {e} offers {m} for {t}. You can see both in your relationship list.', { w: G.L(r.why), e: r.e.name, m: G.M(r.fee), t: r.t.name }), null, [], a.i);
    } },
    { id: 'hm_train', n: '射击与格斗特训|Firearms & Combat Training', i: '🥊', e: 15, $: 3000, if: function () { return !!hm(); }, run: async function (a) {
      var h = hm(); if (!G.pay(G.$(3000))) return 'cancel'; var g = G.ri(2, 4); h.skill = clamp(h.skill + g, 0, 100); G.addStat('health', 1);
      return G.result(a.n, G.L('枪法和身手进步了，技艺{s}。|Your aim and reflexes improve. Skill {s}.', { s: Math.round(h.skill) }), null, [], a.i);
    } },
    { id: 'hm_low', n: '隐匿行踪，避风头|Lie Low', i: '🌫️', e: 20, $: 8000, if: function () { var h = hm(); return h && h.heat > 0; }, run: async function (a) {
      var h = hm(); if (!G.pay(G.$(8000))) return 'cancel'; h.heat = clamp(h.heat - G.ri(18, 32), 0, 100); G.addStat('stress', -4);
      return G.result(a.n, G.L('你换了身份和住处，警方的关注度降低了。风险度：{h}。|You changed identity and address; police attention fades. Heat: {h}.', { h: Math.round(h.heat) }), null, [], a.i);
    } },
    { id: 'hm_stat', n: '查看杀手档案|Hitman Record', i: '📋', e: 0, if: function () { return !!hm(); }, run: async function (a) {
      var h = hm(); return G.result(a.n, G.L('技艺{s}，声望{r}，累计{k}人，累计报酬{m}，风险度{h}，在手合同{j}份。|Skill {s}, reputation {r}, {k} kills, earned {m}, heat {h}, {j} open contracts.', { s: Math.round(h.skill), r: h.rep, k: h.kills, m: G.M(h.earn), h: Math.round(h.heat), j: h.jobs.length }), null, [], a.i);
    } },
    { id: 'hm_guard', n: '统领暗卫：护卫与清道|Command the Hidden Guard', i: '🛡️', e: 10, $: 20000, if: function () { var p = P(); return p.age >= 18 && !p.jail && (leader() || p.origin === 'red' || p.flags.redfam || p.flags.leaderKid || !!p.hm); }, run: async function (a) {
      var p = P(); if (!G.pay(G.$(20000))) return 'cancel';
      if (!p.hm) { p.hm = { skill: 45, heat: 0, kills: 0, earn: 0, rep: 5, jobs: [] }; p.flags.hitman = 1; p.flags.darkGuard = 1; }
      p.flags.darkGuard = 1; p.hm.skill = clamp(p.hm.skill + 3, 0, 100); p.hm.heat = clamp(p.hm.heat - 5, 0, 100);
      G.addStat('stress', -3); if (leader()) { var q = p.nat || (p.nat = { pow: 50 }); q.pow = clamp((q.pow || 50) + 1, 5, 98); }
      G.major('暗卫在你身边布下了网|Your hidden guard spread its net');
      return G.result(a.n, '暗卫换上了便装，分散在你出行路线的每一个路口。明面上风平浪静，暗地里没人能靠近你。|Your hidden guard in plain clothes covered every junction on your route. Calm on the surface; nobody could get close.', null, [], a.i);
    } },
    { id: 'hm_info', n: '暗卫/杀手行当说明|About This Trade', i: '📖', e: 0, if: function () { return P().age >= 18; }, run: async function (a) {
      return G.result(a.n, '暗卫·杀手行当一直都在：18岁后在活动里入行，接单、训练、避风头；当上领导人或红二代可直接统领暗卫。之前看不见，是因为入行项只对20–62岁、非领导人显示。|The trade was always here: join from 18, take contracts, train, lie low; leaders and dynasty children can command the hidden guard directly. It seemed gone because joining only showed at 20–62 and not to leaders.', null, [], a.i);
    } },
    { id: 'hm_quit', n: '金盆洗手|Retire from the Trade', i: '🕊️', e: 0, if: function () { return !!hm(); }, run: async function (a) {
      var p = P(), h = hm(); if (!(await G.UI.confirm(G.L(a.n), G.L('退出后手上的合同都会作废，雇主未必高兴。确定吗？|All open contracts are void and employers may be unhappy. Sure?')))) return 'cancel';
      h.jobs.slice().forEach(function (c) { dropContract(c); }); p.hm = null; p.flags.hitman = 0; p.flags.hmOut = S().year; G.addStat('karma', 4);
      return G.result(a.n, G.ch(.3) ? '你收了手，但总觉得身后有人。|You hung up your gun, but you always feel someone behind you.' : '你平静地退了出来。|You walked away quietly.', null, [], a.i);
    } }] };
  G.ACT_CATS.push(shadow);

  wrap(G, 'npcActs', function (o, a) {
    var n = a[0], out = o.apply(this, a) || [], p = P(), h = p && p.hm;
    if (!h || !n || !n.alive || p.jail || N.age(n) < 18 || ['child', 'grandchild', 'greatgrand', 'spouse', 'lover', 'affair'].indexOf(n.rel) >= 0) return out;
    if (n.rel === 'employer') {
      out.push({ id: 'hm_bargain', n: '要求加价|Ask for More', i: '💰', e: 5, if: function () { return h.jobs.some(function (c) { return c.emp === n.id && !c.hag; }); }, run: async function (k, ac) {
        var cs = h.jobs.filter(function (c) { return c.emp === n.id && !c.hag; })[0]; cs.hag = 1;
        if (G.ch(.5)) { cs.fee = Math.round(cs.fee * 1.3); return G.result(ac.n, G.L('雇主咬了咬牙：“行，加三成。”新报酬{m}。|The employer gritted his teeth: “Thirty percent more.” New fee {m}.', { m: G.M(cs.fee) }), null, [], ac.i); }
        if (G.ch(.4)) { dropContract(cs); return G.result(ac.n, '雇主冷笑一声，把单子给了别人。|The employer sneered and gave the job to someone else.', null, [], ac.i); }
        return G.result(ac.n, '雇主不为所动：“就这个价。”|The employer wouldn\'t budge: “That\'s the price.”', null, [], ac.i); } });
      out.push({ id: 'hm_drop', n: '退掉这单|Drop the Contract', i: '🚫', e: 0, if: function () { return h.jobs.some(function (c) { return c.emp === n.id; }); }, run: async function (k, ac) {
        h.jobs.filter(function (c) { return c.emp === n.id; }).forEach(function (c) { dropContract(c); }); h.rep = Math.max(0, h.rep - 2); return G.result(ac.n, '你退了单，声望受了点影响。|You dropped the job; your reputation took a small hit.', null, [], ac.i); } });
    }
    if (n.rel === 'target') out.push({ id: 'hm_scout', n: '踩点跟踪|Scout the Target', i: '🔭', e: 10, $: 2000, if: function () { return (n.scout || 0) < 2; }, run: async function (k, ac) {
      if (!G.pay(G.$(2000))) return 'cancel'; k.scout = (k.scout || 0) + 1; h.heat = clamp(h.heat + 2, 0, 100);
      return G.result(ac.n, G.L('你摸清了{n}的作息和保镖换班时间，难度降到了{d}。|You mapped {n}\'s routine and guard rotation; difficulty now {d}.', { n: k.name, d: diff(k) }), null, [], ac.i); } });
    out.push({ id: 'hm_exec', n: n.rel === 'target' ? '执行暗杀|Carry Out the Hit' : '暗杀ta（私人动手）|Assassinate (Private)', i: '🔫', e: 20, run: exec });
    return out;
  });
  wrap(G, 'npcInfo', function (o, a) {
    var n = a[0], r = o.apply(this, a) || [], p = P();
    if (n.rel === 'target' && p.hm) { var c = contractOf(n), d = diff(n), s = p.hm.skill; r.push(['委托|Contract', c ? G.L('报酬{m}，{y}年前完成|Fee {m}, due by {y}', { m: G.M(c.fee), y: c.due }) : '—']); r.push(['难度|Difficulty', G.L(d + '（' + (s - d >= 25 ? '轻松' : s - d >= 5 ? '有把握' : s - d >= -15 ? '棘手' : '九死一生') + '）|' + d + ' (' + (s - d >= 25 ? 'easy' : s - d >= 5 ? 'doable' : s - d >= -15 ? 'tricky' : 'near-suicidal') + ')')]); }
    if (n.rel === 'employer') r.push(['合作|Deals', G.L('已完成{d}单|{d} completed', { d: n.deals || 0 })]);
    if (n.arr === 'recruit') r.push(['来历|Origin', '祖国人才计划牵线，顾家持家|Introduced through the homeland talent plan; devoted to home']);
    return r;
  });

  /* ---- hitman events ---- */
  G.evs([
    evK('hm_net', '警方收网', 'Police Close In', '🚨', '一名老刑警盯上了你。几起案子的线索指向同一个人，你收到风声：他们在申请搜查令。|A veteran detective is onto you. Several cases point to one person and word comes that a warrant is being sought.', [
      { t: '连夜出国避风头|Flee abroad tonight', run: function (c) { var to = G.pick(G.CLIST.filter(function (x) { return x !== c.p.country && G.C[x].wg < .4; })); G.money.emigrate0(to, true); c.p.hm.heat = 10; return '你坐上了离境的航班。|You boarded a flight out.'; } },
      { t: '花钱打点，销毁线索|Pay to bury the leads', run: function (c) { var f = Math.min(c.p.money, G.$(G.ri(2, 6) * 1e5)); G.pay(f); if (G.ch(.6)) { c.p.hm.heat = Math.max(0, c.p.hm.heat - 40); return '线索断了，老刑警不甘心地放下了案卷。|The leads went cold and the detective reluctantly closed the file.'; } var y = G.crime.jail(G.ri(8, 15), '受雇杀人罪|Murder for hire'); return G.L('钱收了，人还是被抓了，判{y}年。|They took the money, but you were still arrested: {y} years.', { y: y }); } },
      { t: '投案，争取从宽|Turn yourself in', run: function (c) { var y = G.crime.jail(G.ri(5, 10), '受雇杀人罪（自首）|Murder for hire (surrendered)'); c.p.hm = null; return G.L('你自首并供出了部分情况，判{y}年。|You surrendered and gave partial testimony: {y} years.', { y: y }); } }]),
    evK('hm_betray', '雇主想灭口', 'The Employer Wants You Silenced', '🕳️', '一位老雇主突然被警方盯上，你得知他在联系别人，想把你这个“知情人”处理掉。|An old employer is suddenly under police scrutiny and you learn he is contacting others to silence you, the one who knows too much.', [
      { t: '先下手为强|Strike first', run: function (c) { var e = N.all(function (x) { return x.alive && x.rel === 'employer'; })[0]; if (e && G.ch(clamp(.3 + (c.p.hm.skill - 40) / 80, .2, .9))) { e.alive = false; e.died = S().year; e.cause = '遭人暗杀|Assassinated'; c.p.hm.kills++; c.add('karma', -8); return '他死得很干净，威胁消失了。|He died cleanly and the threat was gone.'; } c.add('health', -20); return '你没得手，还挨了一枪，只能带伤逃走。|You failed and took a bullet, escaping wounded.'; } },
      { t: '给他一笔封口费|Pay him off', run: function (c) { G.pay(Math.min(c.p.money, G.$(G.ri(3, 10) * 1e5))); return '他收了钱，暂时放过你。|He took the money and let it go for now.'; } },
      { t: '销声匿迹|Vanish', run: function (c) { c.p.hm.heat = clamp(c.p.hm.heat - 20, 0, 100); c.add('stress', 10); return '你换掉了所有联系方式，躲了半年。|You dropped every contact and hid for six months.'; } }]),
    evK('hm_rival', '同行来谈合作', 'A Rival Hitman Calls', '🤝', '一个同行约你在天桥下见面，想联手接大单，分成五五开。|A fellow hitman meets you under a bridge, wanting to team up on a big job, fifty-fifty.', [
      { t: '合作|Team up', run: function (c) { var f = G.$(G.ri(5, 20) * 1e5); G.addMoney(f); c.p.hm.earn += f; c.p.hm.skill = clamp(c.p.hm.skill + 3, 0, 100); c.p.hm.heat = clamp(c.p.hm.heat + 8, 0, 100); return G.L('任务顺利，你分到{m}，也学到了几招。|It went smoothly; you took {m} and learned a few tricks.', { m: G.M(f) }); } },
      { t: '单干|Work alone', run: function (c) { c.add('stress', -2); return '你谢绝了。对方耸耸肩消失在人群里。|You declined. He shrugged and melted into the crowd.'; } }]),
    evK('hm_kid', '死者的孩子', 'The Victim\'s Grown Child', '🕯️', '一位陌生的成年人在你经过时认出了你的背影，他是你以前某个目标的孩子，一直在找真相。|A grown stranger recognises you from behind. He is the child of a past target and has been looking for the truth for years.', [
      { t: '无视，快步走开|Ignore and walk away', run: function (c) { c.add('stress', 8); c.add('happy', -4); return '你没有回头，但那天晚上你失眠了。|You did not look back, but you couldn\'t sleep that night.'; } },
      { t: '金盆洗手，匿名捐钱给他家|Quit and donate anonymously to their family', run: function (c) { G.pay(Math.min(c.p.money, G.$(5e5))); c.add('karma', 12); c.add('happy', 4); return '你在那个孩子的账户上留下一笔钱。你没有再接单。|You left money in the child\'s account and took no more jobs.'; } }])
  ]);

  /* ================= 四、有趣的玩法 ================= */
  G.ACT_CATS.push({ id: 'odd', n: '奇思妙想|Odd Ventures', i: '🎲', items: [
    { id: 'od_busk', n: '街头卖艺|Busk on the Street', i: '🎸', e: 10, if: function () { return P().age >= 12 && !P().jail; }, run: async function (a) {
      var p = P(), g = Math.round(G.ri(10, 120) * (1 + (p.st.looks + p.st.eq) / 150)); G.addMoney(G.$(g)); G.addStat('happy', 2);
      if (G.ch(.03)) { G.addStat('fame', 6); return G.result(a.n, G.L('有人把你的演出拍了下来，视频火了。收入{m}。|Someone filmed your set and it went viral. You made {m}.', { m: G.M(G.$(g)) }), null, [], a.i); }
      return G.result(a.n, G.L('一个下午的收入：{m}。|An afternoon\'s take: {m}.', { m: G.M(G.$(g)) }), null, [], a.i); } },
    { id: 'od_stall', n: '夜市摆摊|Run a Night-market Stall', i: '🍢', e: 10, $: 300, if: function () { return P().age >= 16 && !P().jail; }, run: async function (a) {
      var p = P(); if (!G.pay(G.$(300))) return 'cancel'; var r = Math.random(), g;
      if (r < .1) { g = -G.$(200); G.addMoney(g); return G.result(a.n, '城管来了，摊子被收走，还罚了点钱。|Inspectors confiscated the stall and fined you.', null, [], a.i); }
      g = G.$(G.ri(150, 900) * (1 + p.st.eq / 100)); G.addMoney(g); G.addStat('happy', 2); return G.result(a.n, G.L('生意不错，赚了{m}。|Good night, you made {m}.', { m: G.M(g) }), null, [], a.i); } },
    { id: 'od_antique', n: '古玩市场捡漏|Hunt for Bargains at the Antique Market', i: '🏺', e: 10, $: 2000, if: function () { return P().age >= 18 && !P().jail; }, run: async function (a) {
      var p = P(); if (!G.pay(G.$(2000))) return 'cancel'; var r = Math.random() - p.st.smarts / 2000;
      if (r < .04) { var g = G.$(G.ri(5, 40) * 1e4); G.addMoney(g); G.addStat('fame', 3); return G.result(a.n, G.L('地摊上一只不起眼的罐子竟是老货，拍卖行给了{m}。|An unremarkable jar from a stall proved genuine; an auction house paid {m}.', { m: G.M(g) }), null, [], a.i); }
      if (r < .3) return G.result(a.n, '买回来才发现是新仿的“做旧”货，打了水漂。|It was a fresh fake made to look old. The money is gone.', null, [], a.i);
      return G.result(a.n, '转了一下午，淘到几件喜欢的小玩意，也算开心。|You wandered all afternoon and found a few trinkets you like.', null, [], a.i); } },
    { id: 'od_lottery', n: '买一注彩票|Buy a Lottery Ticket', i: '🎟️', e: 2, $: 20, if: function () { return P().age >= 18; }, run: async function (a) {
      var p = P(); if (!G.pay(G.$(20))) return 'cancel'; var r = Math.random();
      if (r < .00015) { var g = G.$(5e6); G.addMoney(g); G.addStat('fame', 5); G.addStat('happy', 15); p.flags.jackpot = S().year; return G.result(a.n, G.L('头奖！奖金{m}！亲戚朋友的电话立刻打爆了你的手机。|Jackpot! {m}! Relatives and friends flooded your phone at once.', { m: G.M(g) }), null, [], a.i); }
      if (r < .02) { var s = G.$(G.ri(500, 5000)); G.addMoney(s); return G.result(a.n, G.L('小奖，得了{m}。|A small prize: {m}.', { m: G.M(s) }), null, [], a.i); }
      return G.result(a.n, '没中。|No luck.', null, [], a.i); } }
  ] });

  var FUN = [
    [function (p) { return p.age >= 20; }, evK('fun_scam', '“投资导师”', 'The “Investment Mentor”', '📱', '一个陌生人把你拉进微信群，群里每天有人晒收益，“导师”说有内部渠道，稳赚不赔。|A stranger adds you to a chat group where people post daily profits; the “mentor” claims inside channels and guaranteed returns.', [
      { t: '拉黑并举报|Block and report', run: function (c) { c.add('karma', 2); return '你向警方举报了这个群。几个月后，团伙被端了。|You reported the group; months later the ring was busted.'; } },
      { t: '小额试试水|Try a small amount', run: function (c) { G.pay(Math.min(c.p.money, G.$(3000))); if (G.ch(.5)) return '提现时被要求交“保证金”，你反应过来，止损了。|When withdrawing you were asked for a “deposit”, so you stopped the loss.'; G.pay(Math.min(c.p.money, G.$(20000))); c.add('stress', 8); return '一步步被引导着追加投入，等你醒悟，对方早已消失。|Step by step you were led to put in more; by the time you woke up they were gone.'; } },
      { t: '假意配合，帮警方取证|Play along and help police', if: function (c) { return c.p.st.smarts >= 65; }, run: function (c) { c.add('fame', 3); c.add('karma', 5); G.addMoney(G.$(5000)); return '你配合警方放长线，团伙被一网打尽，你还得到了奖励。|You played along as police reeled them in; the ring was caught and you received a reward.'; } }])],
    [function (p) { return nwNow() >= 5e6 * fx(p) || (p.fc && p.fc.co); }, evK('fun_deepfake', 'AI视频会议', 'The AI Video Call', '🎭', '你的“财务总监”在视频会议里让你紧急转一笔大额款项，画面和声音都和本人一模一样。|Your “finance chief” asks in a video call for an urgent large transfer; face and voice are exactly his.', [
      { t: '先线下打电话确认|Confirm by phone first', run: function (c) { c.add('karma', 1); return '真人说他根本没开过这个会。你躲过一劫。|The real person says he never joined any such meeting. You dodged it.'; } },
      { t: '直接转账|Transfer immediately', run: function (c) { var f = Math.min(Math.round(c.p.money * .2), G.$(2.5e6)); G.pay(f); c.add('stress', 12); return G.L('这是一次深度伪造诈骗，损失{m}。|It was a deepfake scam. You lost {m}.', { m: G.M(f) }); } },
      { t: '转账后立刻报警|Transfer, then report at once', run: function (c) { var f = Math.min(Math.round(c.p.money * .2), G.$(2.5e6)); G.pay(f); if (G.ch(.5)) { G.addMoney(Math.round(f * .6)); return '银行冻结了款项，追回大半。|The bank froze the funds and most was recovered.'; } return '钱追不回来了。|The money was not recovered.'; } }])],
    [function (p) { return p.age >= 30; }, evK('fun_old', '老宅里的旧物', 'Treasure in the Old House', '🏚️', '老房子要拆迁，你在阁楼里翻出一箱旧物，里面有一批银元和一张泛黄的字画。|The old house is being demolished and in the attic you find a box of silver coins and a yellowed scroll.', [
      { t: '送拍卖行|Sell at auction', run: function (c) { var g = G.$(G.ri(2, 80) * 1e4); G.addMoney(g); return G.L('成交价{m}。|Sold for {m}.', { m: G.M(g) }); } },
      { t: '捐给博物馆|Donate to a museum', run: function (c) { c.add('karma', 10); c.add('fame', 8); G.addMoney(G.$(5000)); return '博物馆为你办了捐赠仪式，你的名字刻在了展牌上。|The museum held a ceremony and your name went on the display plaque.'; } },
      { t: '留作纪念|Keep it', run: function (c) { c.add('happy', 4); return '你把它们摆在了客厅里。|You display them in the living room.'; } }])],
    [function (p) { return p.age >= 16; }, evK('fun_viral', '路人拍下的一幕', 'Caught on Camera', '🎥', '你随手扶起一位摔倒的老人，被路人拍下，视频一夜之间传遍网络。|You casually help an elderly person who fell; a passer-by films it and the clip spreads overnight.', [
      { t: '低调回应|Respond modestly', run: function (c) { c.add('fame', 5); c.add('karma', 4); return '网友们称你为“最美路人”。|Netizens call you “the kindest passer-by”.'; } },
      { t: '借势开账号|Start an account on the wave', run: function (c) { c.add('fame', 10); G.addMoney(G.$(G.ri(5, 60) * 1000)); return '你的账号几天内涨了几十万粉丝。|Your account gains hundreds of thousands of followers in days.'; } },
      { t: '躲开镜头|Avoid the cameras', run: function (c) { c.add('happy', 2); return '你删了所有账号的私信，过了几天热度就散了。|You muted every DM and the buzz faded within days.'; } }])],
    [function (p) { return p.job && !G.JOB[p.job.id].pt && p.age >= 22; }, evK('fun_whistle', '公司账目有问题', 'The Books Don\'t Add Up', '📒', '你发现公司在财务数据上造假，数额巨大。领导暗示你“不要多问”。|You discover the company is falsifying its accounts, on a huge scale. Your boss hints you shouldn\'t ask questions.', [
      { t: '向监管部门举报|Report to regulators', run: function (c) { c.add('karma', 12); c.add('fame', 6); if (G.ch(.4)) { G.career.leave(); return '案子查实，你获得奖励，但在行业里很难再找工作了。|The case was proven and you were rewarded, but the industry was hard to re-enter.'; } G.addMoney(G.$(G.ri(2, 20) * 1e4)); return '案子查实，你获得举报奖励，并被保护了下来。|The case was proven; you received a reward and protection.'; } },
      { t: '装作不知道|Pretend not to know', run: function (c) { c.add('karma', -4); return '你保住了饭碗，但每晚都有点睡不好。|You kept your job, but sleep got a little worse.'; } }])],
    [function (p) { return p.age >= 22; }, evK('fun_crypto', '老友的“币”', 'A Friend\'s Coin', '🪙', '多年没联系的老同学突然找你，说有个新币要暴涨，拉你一起入场。|An old classmate you haven\'t heard from in years says a new coin is about to soar and wants you in.', [
      { t: '投一小笔|Put in a little', run: function (c) { var f = Math.min(c.p.money, G.$(10000)); G.pay(f); if (G.ch(.3)) { G.addMoney(f * 4); return '运气不错，翻了四倍。|You got lucky: fourfold.'; } return '币归零了，老同学也拉黑了你。|The coin went to zero and the classmate blocked you.'; } },
      { t: '不碰|Stay out', run: function (c) { return '你没动心。过了半年，那个币果然没了。|You weren\'t tempted. Half a year later the coin was gone.'; } }])],
    [function (p) { return p.edu && p.edu.major === 'med' || (p.job && p.job.id === 'doctor'); }, evK('fun_plane', '“有没有医生？”', '“Is There a Doctor?”', '✈️', '飞机上广播响起：有乘客突发疾病，机上有没有医生？|An announcement on the flight: a passenger has collapsed — is there a doctor aboard?', [
      { t: '站起来救人|Step forward', run: function (c) { c.add('fame', 5); c.add('karma', 8); G.addMoney(G.$(3000)); return '你抢救了二十分钟，乘客转危为安。航空公司送了你一张免费机票。|After twenty minutes the passenger stabilised. The airline gave you a free ticket.'; } },
      { t: '犹豫，等别人|Hesitate', run: function (c) { c.add('karma', -2); return '最后另一位乘客站了出来。你有点羞愧。|Someone else stepped up. You felt a little ashamed.'; } }])],
    [function (p) { return nwNow() >= 1e6 * fx(p); }, evK('fun_kin', '远房亲戚的请求', 'A Distant Relative Asks', '👨‍👩‍👧', '一位远房亲戚找上门来，说要做生意，想借一笔钱，还说“你这么有钱”。|A distant relative asks to borrow money for a business and adds “you are so rich”.', [
      { t: '借，当送了|Lend it, as a gift', run: function (c) { G.pay(Math.min(c.p.money, G.$(5e4))); c.add('karma', 2); return '亲戚千恩万谢，但钱再也没回来。|The relative thanked you profusely; the money never came back.'; } },
      { t: '入股，派人监督|Invest with oversight', run: function (c) { var f = Math.min(c.p.money, G.$(1e5)); G.pay(f); if (G.ch(.5)) { G.addMoney(f * 3); return '生意居然做成了，你分到三倍回报。|The business actually worked and returned three times.'; } return '生意黄了，血本无归。|The business failed and the money was lost.'; } },
      { t: '婉拒|Decline', run: function (c) { return '亲戚脸色不好看地走了。|The relative left with a sour face.'; } }])],
    [function (p) { return p.age >= 8; }, evK('fun_stray', '流浪猫', 'The Stray Cat', '🐈', '雨夜里，一只浑身湿透的流浪猫跟了你一路，蹲在你家门口。|On a rainy night a drenched stray follows you all the way home and sits by your door.', [
      { t: '收养|Adopt it', run: function (c) { c.add('happy', 6); G.pay(Math.min(c.p.money, G.$(300))); if (G.ch(.1)) { c.add('fame', 4); return '它居然是一只走失的名猫，主人送来了谢礼和一场采访。|It turned out to be a lost show cat; the owner brought a gift and an interview.'; } return '从此家里多了一个会踩你键盘的伙伴。|From then on you had a companion who walks on your keyboard.'; } },
      { t: '送去救助站|Take it to a shelter', run: function (c) { c.add('karma', 3); return '救助站的志愿者很感谢你。|The shelter volunteers thanked you.'; } }])]
  ];
  FUN.forEach(function (x) { G.evs([x[1]]); });


  // the uploaded v40 pack has its own single "revenge" menu; the separate egg / bodyguard / assassination actions (want17) replace it
  wrap(G, 'npcActs', function (o, a) { return (o.apply(this, a) || []).filter(function (x) { return x.id !== 'revenge'; }); });

  /* ================= 红二代：国家领导人的子女、不得轻易出国、社会主义国家不被抓 ================= */
  var SOC5 = { cn: 1, kp: 1, cu: 1, vn: 1, la: 1 };
  function redKid(p) { var f = p.flags; return p.origin === 'red' || f.redfam || f.govfam; }
  wrap(N, 'relName', function (o, a) { if (a[0].rel === 'cop') return '不识相的警察|Overzealous Cop'; return o.apply(this, a); });
  wrap(G.money, 'emigrate', function (o, a) {
    var p = P();
    if (p && redKid(p) && SOC5[p.country] && !p.flags.monarch && !G.__force && !p.flags.redEmiOK && G.ch(.85)) { p.flags.emiBlockY = S().year; G.log('家族和组织都不允许你轻易出国定居，手续被压下来了。|Your family and the organisation will not let you settle abroad so easily; the paperwork was shelved.'); return; }
    return o.apply(this, a);
  });
  G.ACT_CATS.forEach(function (cat) { (cat.items || []).forEach(function (it) { if (it.id !== 'emigrate' || it.w18) return; it.w18 = 1; var f0 = it.if; it.if = function () { var p = P(); return (!f0 || f0.apply(this, arguments)) && !(redKid(p) && SOC5[p.country] && !p.flags.monarch && !(p.flags.leaderKid || p.flags.govfam || p.flags.redBig)); }; }); });
  if (G.crime && G.crime.arrest) {
    var ar1 = G.crime.arrest;
    G.crime.arrest = async function (c, why, base) {
      var p = c && c.p;
      if (p && SOC5[p.country] && redKid(p) && G.jailImmune && G.jailImmune(p)) {
        if (G.ch(.07) && N.all(function (x) { return x.rel === 'cop' && x.alive; }).length < 3) {
          var cop = N.make({ rel: 'cop', g: G.ch(.85) ? 'm' : 'f', age: G.ri(26, 50), job: '派出所民警|Police Officer', aff: 5, extra: { stubborn: 1 } });
          return G.L('一位不识相的民警{n}坚持要按规定办你，被领导找去“谈话”后，调到了偏远的派出所。你可以在关系列表里找到ta。|An overzealous officer, {n}, insisted on going by the book; after a "talk" with superiors he was posted to a remote station. You can find him in your relationship list.', { n: cop.name });
        }
        return G.L('相关部门打了个招呼，这件事就不了了之了。|A word from the right office and the matter simply disappeared.');
      }
      return ar1.apply(this, arguments);
    };
  }
  wrap(G, 'npcActs', function (o, a) {
    var n = a[0], out = o.apply(this, a) || [], p = P();
    if (n && n.rel === 'cop' && n.alive) {
      out.push({ id: 'cop_move', n: '托人把ta调到更偏远的地方|Have Him Posted Further Away', i: '📮', e: 5, $: 20000, if: function () { return !n.moved && p.money >= G.$(20000); }, run: async function (k, ac) {
        if (!G.pay(G.$(20000))) return 'cancel'; k.moved = 1; k.job = '边远派出所民警|Officer at a Remote Station'; k.aff = clamp((k.aff || 0) - 10, 0, 100); G.addStat('karma', -3);
        return G.result(ac.n, '一个电话的事，ta被调去了更远的山区派出所。|One phone call and he was sent to a station deep in the mountains.', null, [], ac.i); } });
      out.push({ id: 'cop_praise', n: '让他得到提拔，笼络人心|Get Him Promoted to Win Him Over', i: '🏅', e: 5, $: 50000, if: function () { return p.money >= G.$(50000) && !n.praised; }, run: async function (k, ac) {
        if (!G.pay(G.$(50000))) return 'cancel'; k.praised = 1; k.aff = clamp((k.aff || 0) + 35, 0, 100); k.job = '派出所副所长|Deputy Station Chief';
        return G.result(ac.n, '你反手送了个顺水人情，这位警官的态度软了下来。|You returned the favour with a promotion; the officer\'s attitude softened.', null, [], ac.i); } });
    }
    return out;
  });
  var mtR = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtR.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    if (leader() && !p.flags.monarch) {
      p.flags.redfam = 1; p.flags.govfam = 1;
      N.all(function (n) { return ['child', 'grandchild', 'greatgrand'].indexOf(n.rel) >= 0; }).forEach(function (n) { n.tags = n.tags || []; if (n.tags.indexOf('red') < 0) n.tags.push('red'); });
    }
    return r;
  };

  /* ================= 更多有趣的故事 ================= */
  [[function (p) { return p.age >= 24 && p.age <= 42 && !(N.partner && N.partner()); }, evK('fun_blind', '相亲角', 'The Matchmaking Corner', '💌', '周末公园的相亲角，你的名字、年龄和收入被父母写在了一张纸上，挂了出去。|At the weekend matchmaking corner in the park, your parents hang a sheet listing your age, job and income.', [
      { t: '硬着头皮去见一面|Go and meet someone', run: function (c) { c.add('happy', G.ch(.5) ? 4 : -2); c.add('eq', 1); return '对方聊了二十分钟房子和彩礼，你默默喝完了一杯奶茶。|They talked about housing and bride price for twenty minutes; you quietly finished your milk tea.'; } },
      { t: '请他们把纸撕了|Ask them to take it down', run: function (c) { c.add('stress', 3); return '妈妈叹了口气，爸爸装作没听见。|Mom sighed and Dad pretended not to hear.'; } }])],
   [function (p) { return p.age >= 20 && p.age <= 40; }, evK('fun_mlm', '老同学的“好项目”', 'The Classmate\'s “Great Opportunity”', '🧴', '多年没联系的同学请你喝咖啡，聊着聊着就拿出了一套“健康产品”，说拉人头就能月入十万。|An old classmate treats you to coffee and pulls out a line of “wellness products”: recruit people and make a fortune.', [
      { t: '听完就走|Listen and leave', run: function (c) { return '你礼貌地说了再见，之后他把你拉黑了。|You said a polite goodbye; later he blocked you.'; } },
      { t: '买一套给面子|Buy a set to be nice', run: function (c) { G.pay(Math.min(c.p.money, G.$(2000))); c.add('stress', 2); return '那一箱东西现在还在床底下。|The box is still under your bed.'; } },
      { t: '劝他回头，并向有关部门反映|Warn him and tip off the authorities', run: function (c) { c.add('karma', 5); return '他的“团队”后来被查了，他请你吃了顿饭道歉。|His “team” was later raided; he took you to dinner to apologise.'; } }])],
   [function (p) { return p.age >= 14; }, evK('fun_wallet', '捡到的钱包', 'A Wallet Full of Cash', '👛', '你在路边捡到一个鼓鼓的钱包，里面有一叠现金和身份证。|You find a bulging wallet by the road with a wad of cash and an ID card.', [
      { t: '联系失主归还|Return it to the owner', run: function (c) { c.add('karma', 8); if (G.ch(.5)) { G.addMoney(G.$(2000)); return '失主千恩万谢，硬塞给你一个红包。|The owner thanked you endlessly and pressed a red envelope on you.'; } return '失主很感激，还给你送了一面锦旗。|The owner was grateful and sent a silk banner.'; } },
      { t: '交给警察|Hand it to the police', run: function (c) { c.add('karma', 5); return '民警给你登记了好人好事。|The officer logged it as a good deed.'; } },
      { t: '据为己有|Keep it', run: function (c) { c.add('karma', -8); G.addMoney(G.$(1500)); return '你心里不太踏实了好几天。|You felt uneasy for days.'; } }])],
   [function (p) { return p.age >= 20 && !p.jail; }, evK('fun_face', '被认成通缉犯', 'Mistaken for a Fugitive', '📷', '高铁站的人脸识别系统把你认成了通缉犯，两名民警走了过来。|The face-recognition gate at the station flags you as a wanted suspect and two officers walk over.', [
      { t: '配合核查|Cooperate with the check', run: function (c) { c.add('stress', 4); return '半小时后误会解除，民警向你道了歉，你误了一班车。|The mix-up was cleared in half an hour; the officers apologised and you missed your train.'; } },
      { t: '请律师发函，要求系统改进|Have a lawyer demand a fix', run: function (c) { G.pay(Math.min(c.p.money, G.$(3000))); c.add('fame', 2); return '你的案子被媒体报道，有关部门承诺完善系统。|Media covered your case and the authority promised to improve the system.'; } }])],
   [function (p) { return nwNow() >= 1e6 * fx(p); }, evK('fun_audit', '税务稽查上门', 'The Tax Audit', '🧾', '税务部门通知你，要核查你过去几年的收入，明星偷税的案例刚被通报过。|The tax bureau informs you it will review your past years\' income, right after a celebrity tax-evasion case was announced.', [
      { t: '主动补税|Pay what\'s owed voluntarily', run: function (c) { G.pay(Math.min(Math.round(c.p.money * .03), G.$(5e6))); c.add('karma', 3); return '你补缴了税款和滞纳金，事情平稳过去。|You paid the back taxes and late fees and it ended calmly.'; } },
      { t: '聘请顶级会计师应对|Hire top accountants', run: function (c) { G.pay(Math.min(Math.round(c.p.money * .01), G.$(1e6))); return G.ch(.8) ? '会计师逐条解释，税务部门没有发现问题。|The accountants answered line by line and nothing was found.' : '会计师没能全部摆平，你还是补了一笔款。|They could not clear everything, so you paid a sum anyway.'; } },
      { t: '想办法拖|Stall', run: function (c) { c.add('stress', 8); if (G.ch(.4)) { G.pay(Math.min(Math.round(c.p.money * .08), G.$(2e7))); return '稽查发现了问题，你被罚了一大笔。|The audit found problems and you were fined heavily.'; } return '风头过去了。|It blew over.'; } }])],
   [function (p) { return p.age >= 16; }, evK('fun_ghost', '深夜凶宅直播', 'Haunted-House Livestream', '👻', '朋友激你去一座传闻闹鬼的老宅直播过夜，赌注是一顿大餐。|A friend dares you to livestream a night in a house rumoured to be haunted. The bet: a big dinner.', [
      { t: '去！|Do it', run: function (c) { c.add('fame', G.ch(.5) ? 6 : 2); c.add('stress', 4); return G.ch(.5) ? '半夜一扇门自己开了，弹幕刷爆，你的直播间涨了十万人。|A door swung open at midnight; the chat exploded and viewers jumped by a hundred thousand.' : '什么也没发生，是老鼠。你输了半夜的觉。|Nothing happened except rats. You lost a night\'s sleep.'; } },
      { t: '认怂请客|Concede and treat them', run: function (c) { G.pay(Math.min(c.p.money, G.$(300))); return '你认怂买单，被笑了一个月。|You paid up and were teased for a month.'; } }])],
   [function (p) { return p.age >= 18; }, evK('fun_flight', '登机口的邻座', 'Next to You at the Gate', '🛄', '航班延误，你在候机厅和邻座聊了三个小时，才发现对方是行业里的大人物。|Your flight is delayed and you chat for three hours with your seatmate, then realise they are a big name in your field.', [
      { t: '交换名片，保持联系|Swap contacts', run: function (c) { var n = N.make({ rel: 'contact', age: G.ri(40, 62), tags: ['rich'], aff: 40 }); c.add('fame', 1); return G.L('{n}后来成了你的人脉，你们偶尔通通电话。|{n} later became part of your network and you call now and then.', { n: n.name }); } },
      { t: '聊完就算了|Just enjoy the chat', run: function (c) { c.add('happy', 3); return '这是一次愉快的偶遇。|A pleasant chance meeting.'; } }])]
  ].forEach(function (x) { FUN.push(x); G.evs([x[1]]); });


  /* ================= 第十九批：小三可见、不能杀伴侣和孩子、统一的复仇、可重复执行审查、中式姓名、红二代从军 ================= */
  var NOKILL = ['child', 'grandchild', 'greatgrand', 'spouse', 'lover', 'affair', 'engaged', 'kidsp'];
  function killable(n) { return n && n.alive && N.age(n) >= 18 && NOKILL.indexOf(n.rel) < 0 && !(n.wed2) && P().age >= 16 && !P().jail; }
  // every wife's side lovers can be found, not only the first wife's
  if (G.drama) G.drama.targets = function () {
    var D = G.drama, ad = function (n) { return n && n.alive && N.age(n) >= 18 && P().age >= 18; }, out = N.rel('father', 'mother').filter(function (n) { return ad(n) && !n.cut; });
    N.all(function (n) { return n.alive && (n.rel === 'spouse' || (n.rel === 'affair' && n.wed2)) && ad(n) && !n.cut; }).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
    var pt = N.partner(); if (ad(pt) && out.indexOf(pt) < 0) out.push(pt);
    return out;
  };
  // one egg, one bodyguard team — nothing else
  var TEAMS = [['街头打手保镖队|Street Muscle Crew', 3e7, 25, .35, '🧢'], ['专业安保公司|Private Security Firm', 3e8, 50, .2, '🛡️'], ['退役特种兵团队|Ex-Special-Forces Team', 3e9, 75, .1, '🎖️'], ['皇家保镖·专职暗杀|Royal Guard, Assassination Detail', 5e10, 98, .03, '👑']];
  wrap(G, 'npcActs', function (o, a) {
    var n = a[0], out = (o.apply(this, a) || []).filter(function (x) { return !/^(revEgg|revGuard|revKill|revenge)$/.test(x.id); }), p = P();
    if (!n || !n.alive || !p || N.age(n) < 18 || ['child', 'grandchild', 'greatgrand'].indexOf(n.rel) >= 0 || p.age < 16 || p.jail) return out;
    out.push({ id: 'revEgg2', n: '拿鸡蛋砸ta（小小报复）|Pelt Them With Eggs (Petty Revenge)', i: '🥚', e: 5, $: 20, if: function () { return (n.aff || 0) < 60 && n.rel !== 'spouse' && n.rel !== 'lover'; }, run: async function (k, ac) {
      if (!G.pay(G.$(20))) return 'cancel'; k.aff = clamp((k.aff || 0) - G.ri(10, 22), 0, 100); G.addStat('happy', 3); N.touch(k);
      return G.result(ac.n, G.pick(['鸡蛋整整齐齐地飞了出去，{n}愣在原地三秒。这不构成犯罪，你只是出了口气。|The eggs flew out in a tidy volley and {n} stood frozen for three seconds. No crime; you just felt better.', '{n}满头蛋液，周围的人都笑了。没有人报警。|{n} was dripping with egg and onlookers laughed. Nobody called the police.']), { n: k.name }, [], ac.i); } });
    if (killable(n)) out.push({ id: 'bgHire', n: '雇保镖团队暗杀ta|Hire a Bodyguard Team to Assassinate', i: '🕶️', e: 15, $: 3e7, if: function () { return p.money >= G.$(TEAMS[0][1]); }, run: async function (k, ac) {
      var i = await G.UI.pick({ title: G.L(ac.n), text: G.L('目标：{n}。价格越高，团队越强，事后越难被查到。你不会亲自动手。|Target: {n}. The higher the price, the stronger the team and the harder to trace. You will not do it yourself.', { n: k.name }), items: TEAMS.map(function (t) { return { t: t[0], sub: G.M(G.$(t[1])), icon: t[4], dis: p.money < G.$(t[1]) }; }) });
      if (i < 0) return 'cancel'; var T = TEAMS[i]; if (!G.pay(G.$(T[1]))) return 'cancel'; N.touch(k);
      var d = diff(k), ratio = nwNow() / Math.max(1, Math.max(k.wealth || 0, G.$(5000))), txt;
      if (G.ch(clamp(.12 + (T[2] - d) / 80, .02, .99))) {
        k.alive = false; k.died = S().year; k.cause = '遭人暗杀|Assassinated'; p.flags.kills = (p.flags.kills || 0) + 1; p.killed = (p.killed || []).concat([{ name: k.name, y: S().year }]);
        G.addStat('karma', -25); G.addStat('stress', 10); txt = G.L('{n}死了，没有人能证明和你有关。|{n} is dead and nobody can link it to you.', { n: k.name });
        var cb = (G.jailImmune && G.jailImmune(p)) || ratio >= 200 ? 0 : clamp(T[3] - Math.min(.3, ratio / 400), .01, .6);
        if (G.ch(cb)) { var y = G.crime.jail(G.ri(12, 25), '雇凶杀人罪|Murder for hire'); txt += G.L('但团队里有人被抓后供出了你，判{y}年。|But someone on the team talked after an arrest; you got {y} years.', { y: y }); }
      } else { k.aff = 0; k.hmDiff = (k.hmDiff || 0) + 8; txt = G.L('{n}身边的防卫太严，团队没能得手，只留下一场虚惊。|{n} was too well guarded; the team failed and left only a scare.', { n: k.name }); G.addStat('stress', 6); }
      return G.result(ac.n, txt, null, [], ac.i); } });
    return out;
  });
  wrap(G, 'npcActs', function (o, a) {
    var out = o.apply(this, a) || [], n = a[0];
    if (n && NOKILL.indexOf(n.rel) >= 0) out = out.filter(function (x) { return !/^(hm_exec|bgHire)$/.test(x.id); });
    return out;
  });

  // repeat-run options only for things that can really be done many times a year
  var REP_CATS = { health: 1, fun: 1, learn: 1, life: 1, petcare: 1, nation: 1, odd: 1, hustle: 1, cadet: 1, spy: 1, kidstar: 1 };
  var REP_NO = /^(evergreen|smoke|drink|tip|scroll|license|cert|hs_abroad|adultedu|dna_test|wreath|od_lottery|temple|volunteer)$/;
  var catOf = null;
  function catMap() { catOf = {}; G.ACT_CATS.forEach(function (c) { (c.items || []).forEach(function (it) { if (!catOf[it.id]) catOf[it.id] = c.id; }); }); return catOf; }
  var rep0 = G.isRepeatAct;
  G.isRepeatAct = function (a) { if (!a || !a.id || !(a.e > 0)) return false; var c = (catOf && catOf[a.id]) || catMap()[a.id]; return !!(REP_CATS[c] && !REP_NO.test(a.id) && (!rep0 || rep0(a))); };
  function cleanAutos() {
    var p = P(); if (!p || !p.autoActs || !p.autoActs.length) return; catMap();
    var by = {}; try { (G.lifeActs() || []).forEach(function (it) { by[it.id] = it; }); } catch (e) { }
    G.ACT_CATS.forEach(function (c) { (c.items || []).forEach(function (it) { by[it.id] = it; }); });
    p.autoActs = p.autoActs.filter(function (x) { var a = by[x.id]; return !a || (a.e > 0 && ((G.isWorkAct && G.isWorkAct(a)) || G.isRepeatAct(a))); });
  }

  // names: Chinese order (surname first, two-character given names) everywhere except Korea
  var CJK = /[\u4e00-\u9fff]/;
  wrap(G, 'genName', function (o, a) { var cul = a[0], sur = a[3]; if (cul !== 'kr') { cul = 'cn'; if (sur && !CJK.test(String(sur).split('|')[0])) sur = undefined; } return o.call(this, cul, a[1], a[2], sur); });
  wrap(G, 'genSur', function (o, a) { return o.call(this, a[0] === 'kr' ? 'kr' : 'cn'); });
  wrap(G, 'genGiven', function (o, a) { var cul = a[0] === 'kr' ? 'kr' : 'cn', by = a[2]; if (cul === 'cn' && !(G._nameTier && G.ch(.35))) by = Math.min(by || 1980, 1984); /* plain everyday names unless the person is well-to-do */ return o.call(this, cul, a[1], by); });
  wrap(N, 'make', function (o, a) { var t = a[0] && a[0].tags || [], fine = t.indexOf('rich') >= 0 || t.indexOf('red') >= 0 || t.indexOf('royal') >= 0 || t.indexOf('celeb') >= 0; G._nameTier = fine; try { return o.apply(this, a); } finally { G._nameTier = false; } });
  wrap(G, 'mkName', function (o, a) { var cul = a[0], sur = a[1]; if (cul !== 'kr' && sur && CJK.test(String(sur).split('|')[0])) cul = 'cn'; return o.call(this, cul, sur, a[2], a[3]); });

  // dynasty children who pick the army: an officer's commission straight away, a general for famous families
  var mtQ = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtQ.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    cleanAutos();
    var f = p.flags;
    if (f.redPath === 'mil' && p.mil && !f.redMilRank && p.age >= 21) {
      f.redMilRank = 1; var gen = f.govfam || p.origin === 'red' && nwNow() >= 1e9 * fx(p), rk = f.leaderKid ? 7 : gen && p.age >= 30 ? 6 : p.age >= 30 ? 4 : 3;
      p.mil.off = true; p.mil.rank = rk; p.mil.merit = Math.max(p.mil.merit || 0, 30 + rk * 10); p.mil.term = 0; p.mil.cons = false;
      G.major('凭家世直接授衔：{r}|Commissioned straight to {r} thanks to your family', { r: G.MIL.off[rk] });
    }
    if (leader()) f.leaderKid = 1;
    return r;
  };

  /* ================= 年度钩子 ================= */
  var mtZ = G.money.tick;
  G.money.tick = function (Q) {
    var r = mtZ.apply(this, arguments), p = P(), s = S(); if (!p || s.dead) return r; Q = Q || arguments[0];
    // homeland stipend
    var rc = p.flags.rec;
    if (rc) {
      if (rc.full && p.country !== rc.c) { p.flags.rec = null; G.log('你离开了{c}，人才待遇终止。|You left {c}; the talent package ended.', { c: G.C[rc.c].n }); }
      else {
        var pay = G.$(rc.sal); G.addMoney(pay); G.log('{c}人才计划发放年度津贴{m}。|{c}\'s talent plan paid the annual stipend: {m}.', { c: G.C[rc.c].n, m: G.M(pay) });
        if (Q && G.ch(.15)) Q.push({ id: G.pick(['rec_lab', 'rec_sue', 'rec_home', 'rec_lure'].filter(function (id) { return id !== 'rec_home' || (rc.full && N.spouse && N.spouse()); })) });
      }
    } else if (Q && recEligible(p) && G.ch(.1)) {
      var kind = kindOf(p), kd = KIND[kind], nw = nwNow() / fx(p), sal = clamp(Math.round(nw * .015), 3e5, 1.5e7);
      Q.push({ id: 'rec_offer', prm: { cid: p.anc.c, kind: kind, cn: G.L(G.C[p.anc.c].n), salN: sal, sal: G.M(G.$(sal)), role: G.L(kd.zh + '|' + kd.en), who: G.L(kd.who) } });
    }
    // major-matched offers
    if (Q && p.edu && p.edu.deg >= 4 && p.age >= 21 && p.age <= 55 && !p.jail && !G.school.isStudent()) {
      var fresh = (p.flags.lastDeg || 0) < p.edu.deg; p.flags.lastDeg = p.edu.deg;
      var j = majJob(p), mismatch = !p.job || !(G.JOB[p.job.id].maj && G.JOB[p.job.id].maj.indexOf(p.edu.major) >= 0);
      if (j && mismatch && (fresh || (s.year - (p.flags.majY || 0) >= 3 && G.ch(.3)))) {
        p.flags.majY = s.year; var co = G.career.coName(j.cat);
        Q.push({ id: 'maj_offer', prm: { jid: j.id, msg: G.L(MAJ_MSG[p.edu.major] || '一家公司看中了你的专业背景。|A company values your major.'), j: G.L(j.n), m: G.M(G.career.salary(j, clamp(Math.floor((p.age - 22) / 6), 0, j.r.length - 1))), co: co } });
      }
    }
    // hitman upkeep
    var h = p.hm;
    if (h) {
      h.heat = Math.max(0, h.heat - 6);
      h.jobs.slice().forEach(function (c) { if (c.due < s.year) { dropContract(c); h.rep = Math.max(0, h.rep - 2); G.log('一份合同到期作废，雇主不太高兴。|A contract expired; the employer is unhappy.'); } });
      if (Q && h.heat >= 35 && G.ch(h.heat / 250) && !p.jail) Q.push({ id: 'hm_net' });
      else if (Q && h.kills >= 3 && G.ch(.05)) Q.push({ id: 'hm_betray' });
      else if (Q && G.ch(.05)) Q.push({ id: G.pick(['hm_rival', 'hm_kid']) });
    }
    // fun stories
    if (Q && p.age >= 8 && G.ch(.35)) {
      var pool = FUN.filter(function (x) { try { return x[0](p); } catch (e) { return false; } });
      if (pool.length) Q.push({ id: G.pick(pool)[1].id });
    }
    return r;
  };
})();
