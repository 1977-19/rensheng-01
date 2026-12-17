/* 朝鲜、学区与成绩、父母留债、子女走老路、儿媳/女婿、重名 */
(function () {
  'use strict';
  var N = G.N, FA = G.family, SC = G.school, CR = G.career;
  function P() { return G.S.p; }

  /* ---------- 朝鲜 ---------- */
  if (G.C.kr && !G.C.kp) {
    var kp = JSON.parse(JSON.stringify(G.C.kr));
    Object.assign(kp, { id: 'kp', n: '朝鲜|North Korea', flag: '🇰🇵', cur: { sym: '₩', code: 'KPW', n: '朝鲜元|won' }, fx: 900, pl: .22, wg: .04,
      idx: [[1950, .01], [1970, .08], [1990, .3], [2000, .4], [2024, 1]], g: .01, life: 72, tax: 0, itax: .1, retire: 60, gay: 0, gamble: false,
      consc: { g: 'm', age: 18, yrs: 8 }, mon: false, dem: false, top: '最高领导人|Supreme Leader', hsq: 600, imm: 5,
      cities: { 1: ['平壤|Pyongyang'], 2: ['咸兴|Hamhung', '清津|Chongjin'], 3: ['开城|Kaesong', '元山|Wonsan', '新义州|Sinuiju'], 4: ['惠山|Hyesan', '沙里院|Sariwon'], 5: ['两江道山村|a village in Ryanggang', '咸镜道农村|rural Hamgyong'] } });
    G.C.kp = kp;
    // share every per-country table with Korea (names, schools, academies ...)
    Object.keys(G).forEach(function (k) { var t = G[k]; if (t && typeof t === 'object' && !Array.isArray(t) && t !== G.C && t.kr !== undefined && t.kp === undefined) t.kp = t.kr; });
  }

  /* ---------- 学区、学校好坏、努力决定成绩 ---------- */
  var es = SC.examScore;
  SC.examScore = function () {
    var e = P().edu, r = es.apply(this, arguments);
    return G.clamp(Math.round(r + ((e.q || 3) - 3) * 5 + (Math.min(e.study || 0, 3) - 1.5) * 3), 0, 100);
  };
  var ac = SC.admitChance;
  SC.admitChance = function (t, sc) { var c = ac.apply(this, arguments); return sc < 30 ? c * .1 : sc < 45 ? c * .45 : c; };
  /* 招聘看学历和名校 */
  var qf = CR.qualify;
  CR.qualify = function (j) {
    var r = qf.apply(this, arguments), e = P().edu;
    if (r && r.ch > 0 && !j.pt) {
      var d = e.deg < j.deg ? -.2 : j.deg >= 4 ? [0, -.15, -.08, 0, .08, .15][e.tier || 3] : e.deg < 2 ? -.15 : 0;
      r.ch = G.clamp(r.ch + d, .02, .97);
    }
    return r;
  };

  /* ---------- 普通家庭可能留下一屁股债 ---------- */
  var inh = FA.inherit;
  FA.inherit = function (dead) {
    var par = dead && (dead.rel === 'father' || dead.rel === 'mother');
    var other = par && N.rel('father', 'mother').some(function (n) { return n !== dead; });
    if (par && !other && P().age >= 18) {
      var cls = G.famClass ? G.famClass() : 1;
      if (G.ch(cls < 1 ? .5 : cls < 2 ? .3 : .03)) {
        var amt = G.$(G.ri(5, 60) * 1000);
        G.S.assets.debt.push({ k: 'fam', n: '父母遗留债务|Family Debt', amt: amt, r: .05 });
        dead.wealth = 0; G.addStat('happy', -6, true);
        G.log('整理遗物时才发现，{n}还欠着{m}，这笔债落到了你头上。|Sorting through their things, you find {n} still owed {m}. It is yours now.', { n: dead.name, m: G.M(amt) });
        return 0;
      }
    }
    return inh.apply(this, arguments);
  };

  /* ---------- 有的孩子走你的老路，而且很出色 ---------- */
  var ft = FA.tick;
  FA.tick = function () {
    var p = P(), j = p.job && G.JOB[p.job.id];
    if (j && !j.pt) p.lastJob = { id: j.id, rank: p.job.rank };
    var r = ft.apply(this, arguments), lj = p.lastJob && G.JOB[p.lastJob.id];
    if (lj) N.rel('child').forEach(function (k) {
      if (k.followed != null || N.age(k) < 22 || !k.jobT) return;
      k.followed = 0;
      if (!G.ch(k.chosen ? .35 : .12)) return;
      var rank = Math.min(lj.r.length - 1, Math.max(1, p.lastJob.rank));
      k.followed = 1; k.job = k.jobT = lj.r[rank]; k.inc = Math.round(Math.max(k.inc || 0, CR.salary(lj, rank)) * 1.4); k.smarts = G.clamp(k.smarts + 8, 1, 100);
      G.log('{k}决定走你走过的路，做起了{j}，干得比你当年还出色。|{k} followed in your footsteps as a {j}, and is doing even better than you did.', { k: k.name, j: k.jobT });
      G.addStat('happy', 6, true);
    });
    // 不和父母、配偶、兄弟姐妹、子女重名
    dedupe();
    return r;
  };
  function dedupe() {
    var seen = {}; seen[P().name] = 1;
    N.rel('father', 'mother', 'sibling', 'spouse', 'child', 'grandchild').forEach(function (n) {
      if (seen[n.name] && !n.renamed && n.sur) {
        var cul = n.cul || (/·/.test(n.name) ? 'us' : 'cn');
        for (var i = 0; i < 6; i++) {
          var giv = G.genGiven(cul, n.g, n.by), nm = G.mkName(cul, n.sur, giv, n.g);
          if (!seen[nm]) { n.name = nm; n.giv = giv; break; }
        }
      }
      seen[n.name] = 1;
    });
  }

  /* ---------- 和儿媳 / 女婿（成年人、无血缘）---------- */
  function childOf(n) { var k = n && n.inlaw && G.S.npcs[n.inlaw]; return k && k.rel === 'child' && k.spouseId === n.id ? k : null; }
  G.childSpouseOf = childOf;
  var na = G.npcActs;
  G.npcActs = function (n) {
    var out = na.apply(this, arguments) || [], k = childOf(n);
    if (k && n.alive && P().age >= 18 && N.age(n) >= 20 && N.compatible(n)) out.push({ id: 'w_inlaw', n: '追求子女的配偶|Pursue your child\'s spouse', i: '🥀', e: 5, run: function () { return pursue(n); } });
    return out;
  };
  function say(t, o) { G.save('auto'); G.emit('change'); return G.result('越界|Crossing a line', t, o, [], '🥀'); }
  async function pursue(n) {
    var k = childOf(n), p = P(); if (!k) return;
    if (!(await G.UI.confirm(G.L('越界|Crossing a line'), G.L('{n}是{k}的另一半。走到这一步，这个家很难再回到从前。确定吗？|{n} is married to {k}. There is no going back from this. Are you sure?', { n: n.name, k: k.name })))) return;
    var nw = 0; try { nw = G.netWorth(); } catch (e) { }
    G.addStat('karma', -12);
    if (G.ch(G.clamp(.1 + n.aff / 250 + (p.st.looks - 50) / 300 + (nw >= G.$(1e7) ? .3 : 0), .03, .75) * (N.mutual && !N.mutual(n) ? .35 : 1))) {
      k.spouseId = null; n.inlaw = null; n.exOf = k.id; n.rel = 'affair'; n.aff = G.clamp(n.aff + 20, 0, 100);
      N.addAff(k, -80); G.addStat('fame', p.st.fame >= 40 ? -8 : 0); G.addStat('happy', 5);
      return say('{n}离开了{k}，和你走到了一起。{k}再也不肯叫你一声了。|{n} left {k} for you. {k} will not speak to you.', { n: n.name, k: k.name });
    }
    N.addAff(n, -30); N.addAff(k, -30); G.addStat('happy', -8);
    return say('{n}当场拒绝了你，还告诉了{k}。家里闹翻了天。|{n} turned you down and told {k}. The family blew up.', { n: n.name, k: k.name });
  }

  /* ---------- 年龄和身份对得上 ---------- */
  function fixJobs() {
    G.N.all(function (n) { return n.alive; }).forEach(function (n) {
      var a = N.age(n), j = String(n.job || '');
      if (a < 6 && /学生/.test(j)) n.job = '学龄前|Preschooler';
      else if (a > ((G.C[n.c] || G.C.cn).retire || 60) + 8 && !/退休/.test(j) && n.inc && !(n.tags || []).length && n.rel !== 'spouse') { n.job = '退休|Retired'; n.inc = Math.round(n.inc * .45); }
    });
  }
  G.on('yearend', fixJobs);
  var up = G.ageUp;
  if (up) G.ageUp = async function () { var r = await up.apply(this, arguments); if (G.S && !G.S.dead) fixJobs(); return r; };
})();
