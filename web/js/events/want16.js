/* want16: pins survive succession, divorced parents show up, red-family origin stays, immunity follows the family's fortunes,
   and what the family dinner decided (study abroad, politics / army / business) really happens */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function fx(p) { return (G.C[p.country] && G.C[p.country].fx) || 1; }
  function nwNow() { try { return G.netWorth(); } catch (e) { return 0; } }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ---------- 置顶的人、红二代出身：传承后保留 ---------- */
  ['continueAs', 'continueAsGrand'].forEach(function (k) {
    wrap(G.life, k, function (o, args) {
      var old = P(), tops = N.all(function (n) { return n.top; }), ori = old.origin, red = old.origin === 'red' || (old.flags && (old.flags.redfam || old.flags.govfam));
      var r = o.apply(this, args), p = P(), s = S();
      tops.forEach(function (t) { if (!s.npcs[t.id] && t.id !== (args[0] && args[0].id)) { if (t.rel === 'lover' || t.rel === 'affair' || t.rel === 'crush' || t.rel === 'admirer') t.rel = 'contact'; s.npcs[t.id] = t; } });
      if (red) { p.origin = 'red'; p.flags.redfam = 1; p.flags.govfam = 1; p.flags.rich = 1; p.flags.elite = 1; }
      else if (ori) p.origin = ori;
      return r;
    });
  });

  /* ---------- 父母离婚：关系里同步 ---------- */
  function syncParents() {
    var p = P(); if (!p) return;
    var f = N.rel('father')[0], m = N.rel('mother')[0]; if (!f || !m) return;
    if (p.flags.parDivorced || f.sep || m.sep) {
      p.flags.parDivorced = 1; f.divorced = m.divorced = 1;
      if (!f.sep && !m.sep) { (f.aff < m.aff ? f : m).sep = 1; }
    }
  }
  wrap(N, 'relName', function (o, args) {
    var r = o.apply(this, args), n = args[0];
    if (n && (n.rel === 'father' || n.rel === 'mother') && n.divorced && /\|/.test(r)) { var a = r.split('|'); return a[0] + '（已离婚）|' + a[1] + ' (divorced)'; }
    return r;
  });
  wrap(G, 'npcInfo', function (o, args) {
    var rows = o.apply(this, args), n = args[0];
    if (n && n.divorced && (n.rel === 'father' || n.rel === 'mother')) rows.push(['婚姻|Marriage', G.T(n.sep ? '已离婚，分开住|Divorced, lives apart' : '已离婚|Divorced')]);
    return rows;
  });
  var mt = G.money.tick;
  G.money.tick = function () { var r = mt.apply(this, arguments); try { syncParents(); } catch (e) { } return r; };
  var ld = G.load;
  G.load = function () { var r = ld.apply(this, arguments); try { if (r) syncParents(); } catch (e) { } return r; };
  G.on && G.on('change', function () { try { syncParents(); } catch (e) { } });

  /* ---------- 免疫：随家族兴衰 ---------- */
  var kidsFall = function (p) {
    N.rel('child').forEach(function (k) { if (k.alive && N.age(k) >= 18 && G.ch(.35)) { k.jail = { y: S().year, yrs: 99, crime: '家族失势牵连|Family fell from power', life: 1 }; k.jobT = null; k.job = '服刑中|In prison'; k.inc = 0; G.log('{k}受家族牵连，被依法追究，入狱了。|{k} was caught up in the family\'s fall and sent to prison.', { k: k.name }); } });
  };
  G.jailImmune = function (p) {
    p = p || P(); if (!p) return false; var f = p.flags || {};
    if (f.famFallen) return false;
    if (f.monarch && !f.exRoyal) return true;
    if (p.origin === 'royal' && !f.exRoyal) return true;
    if (p.origin === 'noble') return true;
    if ((p.origin === 'red' || f.redfam || f.govfam) && (f.govfam || nwNow() >= 5e7 * fx(p))) return true;
    try { if (G.gov && G.gov.isTop && p.gov && G.gov.isTop()) return true; } catch (e) { }
    if (p.mil && p.mil.off && G.MIL && p.mil.rank >= G.MIL.off.length - 1) return true;
    return false;
  };
  var mt2 = G.money.tick;
  G.money.tick = function () {
    var r = mt2.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    var f = p.flags;
    return r;
  };
  /* the family now falls only through G.famFall(), driven by how the siblings run the family business (events/dyn2.js) */
  G.famFall = function (why) {
    var p = P(), f = p.flags; if (!p || f.famFallen || f.monarch) return false;
    f.famFallen = 1; f.govfam = 0; G.major('家族失势，失去了庇护|The family fell from power'); G.log(why || '家族的靠山倒了，调查组上了门，再也没有人替你们说话。|The family\'s patron fell; investigators came knocking and nobody speaks for you any more.');
    G.addStat('happy', -10); G.addStat('fame', -10); kidsFall(p); return true;
  };

  /* ---------- 家宴上选的路，要真的发生 ---------- */
  var ABROAD = ['us', 'gb', 'au', 'ca', 'de', 'fr', 'jp', 'ch', 'sg'];
  function realAbroad(p) {
    var e = p.edu; if (!e || e.abroad) return;
    var cid = G.pick(ABROAD.filter(function (c) { return c !== p.country && G.C[c] && G.eduSys(c); })) || 'us';
    e.abroad = cid; p.flags.abroad = cid;
    var sys = G.eduSys(cid);
    if (e.stage === 'uni' || p.age >= 18) { var u = G.pick(sys.u.filter(function (x) { return x.t >= 3; })) || G.pick(sys.u); e.stage = 'uni'; e.school = u.n; e.tier = u.t; }
    else { e.school = G.T(G.C[cid].n) + '国际学校|' + G.C[cid].n.split('|')[1] + ' International School'; }
    G.log('你真的去{c}读书了。|You really went to study in {c}.', { c: G.C[cid].n });
    G.major('出国留学|Studied abroad');
  }
  var mt3 = G.money.tick;
  G.money.tick = function () {
    var r = mt3.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    var f = p.flags;
    if (!f.redPath) { if (f.dynGov) f.redPath = 'gov'; else if (f.dynBiz) f.redPath = 'biz'; }
    if (f.abroadDream && !f.abroadDone && p.age >= 15 && p.age <= 24 && p.edu && p.edu.stage !== 'none') { f.abroadDone = 1; realAbroad(p); }
    if (f.redPath && !f.redPathDone && p.age >= 21 && !p.jail) {
      f.redPathDone = 1;
      if (f.redPath === 'gov' && !p.gov) { if (p.job) G.career.leave(); p.gov = { track: 'civil', rank: 2, yrs: 0, yr: 0, perf: 70, appr: 60 }; G.major('家里安排你进了体制|Entered the civil service'); G.log('你按家里的期望从基层干起，进了体制。|You started at the bottom of the civil service, as the family wished.'); }
      else if (f.redPath === 'mil' && !p.mil) { try { G.mil.enlist('army', true); } catch (e) { } }
      else if (f.redPath === 'biz' && !S().assets.company) { try { G.biz.start('tech', 3e6); G.log('你接过家里给的启动资金，下海创业了。|With family seed money you went into business.'); } catch (e) { } }
    }
    return r;
  };
})();
