/* gene3 (v3.0.86): emigration changes citizenship; a leader mother passes the throne to her child;
   a spouse's nationality never overwrites your own (mother stays North Korean, father stays Japanese). */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function ident(n) { return n ? String(n.name) + '|' + n.by : ''; }
  function citOf(n) { return n && ((n.cits && n.cits[0]) || n.natC || n.homeC || n.c) || null; }
  function playerCit(p) { p = p || P(); return p && ((p.cits && p.cits[0]) || p.natC || p.birthC || p.country) || null; }
  function setCit(x, c) { if (!x || !c || !G.C[c]) return; x.cits = [c]; x.natC = c; x.homeC = x.homeC || c; }
  function ensureNpc(n) {
    if (!n) return n;
    var c = citOf(n) || (P() && P().country) || 'cn';
    if (!n.cits || !n.cits.length) n.cits = [c];
    n.natC = n.cits[0]; n.homeC = n.homeC || n.cits[0];
    if (!n.cul && G.C[n.homeC]) n.cul = G.C[n.homeC].names;
    return n;
  }
  function ensurePlayer() {
    var p = P(); if (!p) return;
    if (!p.birthC) p.birthC = (p.imm && p.imm[0]) || p.country;
    /* old saves: you already emigrated (imm list moved on) but citizenship still showed the old country */
    if (p.imm && p.imm.length > 1 && p.imm[p.imm.length - 1] === p.country && p.country !== p.birthC) setCit(p, p.country);
    if (!p.cits || !p.cits.length) setCit(p, p.birthC);
    p.natC = p.cits[0];
  }
  function leaderCountryOfNpc(n) {
    if (!n) return null;
    if (n.leaderC && G.C[n.leaderC]) return n.leaderC;
    if (n.royalLine && G.C[n.royalLine]) return n.royalLine;
    if (n.crown && n.crown.c && G.C[n.crown.c]) return n.crown.c;
    var job = String(n.job || '');
    if (/最高领导人|Supreme Leader/.test(job)) return 'kp';
    if (/国家主席|State President/.test(job)) return 'cn';
    if ((n.king || n.queen || n.reign) && n.c && G.C[n.c]) return n.c;
    return null;
  }
  function isLeaderPlayer(p) {
    p = p || P(); if (!p) return false;
    try { return !!((G.isLeader && G.isLeader()) || (G.isRuler && G.isRuler()) || p.flags.monarch || p.usurper || (p.gov && G.gov && G.gov.isTop && G.gov.isTop())); } catch (e) { return !!(p.flags.monarch || p.usurper); }
  }
  /* repair parents whose citizenship was overwritten by a spouse (e.g. KP mother + JP father) */
  function repairParents() {
    var p = P(); if (!p) return;
    var dad = N.all(function (n) { return n.rel === 'father'; })[0], mom = N.all(function (n) { return n.rel === 'mother'; })[0];
    [dad, mom].forEach(function (par) {
      if (!par) return;
      var lc = leaderCountryOfNpc(par);
      if (lc) { par.leaderC = lc; setCit(par, lc); par.homeC = lc; if (G.C[lc]) par.cul = G.C[lc].names; }
    });
    /* mother is the KP leader / KP-born, father is Japanese: mother must not read as Japanese */
    if (mom && dad && citOf(dad) === 'jp' && citOf(mom) === 'jp') {
      var momKp = leaderCountryOfNpc(mom) === 'kp' || mom.cul === 'kr' || p.birthC === 'kp' || (p.flags && p.flags.parentLeaderC === 'kp') || (p.flags && p.flags.momC === 'kp');
      if (momKp) { setCit(mom, 'kp'); mom.homeC = 'kp'; mom.cul = G.C.kp.names; if (!mom.leaderC && (mom.queen || mom.reign || /女王|最高领导人|Queen|Supreme/.test(String(mom.job || '')))) mom.leaderC = 'kp'; }
    }
    if (dad) ensureNpc(dad); if (mom) ensureNpc(mom);
    if (mom || dad) {
      p.flags.momC = mom ? citOf(mom) : p.flags.momC;
      p.flags.dadC = dad ? citOf(dad) : p.flags.dadC;
      var lc2 = (mom && leaderCountryOfNpc(mom)) || (dad && leaderCountryOfNpc(dad));
      if (lc2) p.flags.parentLeaderC = lc2;
    }
  }
  function stampFamily() {
    var s = S(), p = P(); if (!s || !p) return;
    ensurePlayer(); repairParents();
    N.all().forEach(ensureNpc);
    /* stamp children with each parent's own nationality + the leader's country, for succession */
    var sp = N.partner(), myCit = playerCit(p), spCit = sp ? citOf(sp) : null;
    var momC = p.g === 'f' ? myCit : spCit, dadC = p.g === 'm' ? myCit : spCit;
    var leader = isLeaderPlayer(p), leaderC = leader ? (p.usurper || p.country) : null;
    N.rel('child', 'grandchild').forEach(function (k) {
      if (momC) k.momC = momC; if (dadC) k.dadC = dadC;
      if (leaderC) { k.parentLeaderC = leaderC; k.royalLine = k.royalLine || leaderC; }
      ensureNpc(k);
    });
    /* family-history entries keep nationality too */
    if (s.famHist) s.famHist.forEach(function (e) {
      var n = N.all(function (x) { return ident(x) === e.key; })[0];
      if (n) { e.c = citOf(n); e.cits = (n.cits || [citOf(n)]).slice(); e.cul = n.cul; e.resC = n.c; }
      else if (e.name === p.name && e.by === p.birthYear) { e.c = playerCit(p); e.cits = (p.cits || []).slice(); e.cul = p.cul; e.resC = p.country; }
    });
  }
  G.citizenship86 = { ensure: stampFamily, citOf: citOf, playerCit: playerCit };

  /* every NPC is born with a fixed citizenship; residence (n.c) may move, citizenship does not */
  wrap(N, 'make', function (o, a) {
    var n = o.apply(this, a), opt = a[0] || {};
    try {
      if (n) {
        if (opt.cul) n.cul = opt.cul;
        if (opt.cits && opt.cits.length) n.cits = opt.cits.slice();
        if (opt.homeC) n.homeC = opt.homeC;
        if (opt.leaderC) n.leaderC = opt.leaderC;
        ensureNpc(n);
      }
    } catch (e) { }
    return n;
  });

  /* marriage never changes either spouse's nationality */
  if (G.love && G.love.marry) wrap(G.love, 'marry', async function (o, a) {
    var n = a[0], p = P();
    var before = n ? { cits: (n.cits || [citOf(n)]).slice(), cul: n.cul, homeC: n.homeC || citOf(n) } : null;
    var myBefore = p ? (p.cits || [playerCit(p)]).slice() : null;
    var r = await o.apply(this, a);
    try {
      if (n && before) { n.cits = before.cits; n.natC = before.cits[0]; n.homeC = before.homeC; if (before.cul) n.cul = before.cul; }
      if (p && myBefore) { p.cits = myBefore; p.natC = myBefore[0]; }
      stampFamily();
    } catch (e) { }
    return r;
  });

  /* ================= 1. emigration changes citizenship ================= */
  var emiBypass = false;
  function emigrateWrap(o, a) {
    var p = P(), from = p && p.country, to = a[0];
    var famBefore = {};
    N.all(function (n) { return ['spouse', 'lover', 'child', 'father', 'mother'].indexOf(n.rel) >= 0; }).forEach(function (n) {
      ensureNpc(n); famBefore[n.id] = { cits: n.cits.slice(), cul: n.cul, homeC: n.homeC };
    });
    var r;
    if (!emiBypass && p && from === 'kp' && to && to !== 'kp' && (isLeaderPlayer(p) || p.flags.crownHeir) && G.money.emigrate0) {
      emiBypass = true;
      try { r = G.money.emigrate0.apply(G.money, a); } finally { emiBypass = false; }
    } else r = o.apply(this, a);
    try {
      if (p && to && p.country === to && from !== to) {
        setCit(p, to); p.flags.citFrom = from; p.flags.citY = S().year;
        G.log('移民成功，你的国籍已改为{c}，不再是{from}人。|Emigration complete: your citizenship is now {c}, no longer {from}.', { c: G.C[to].n, from: G.C[from] ? G.C[from].n : from });
      }
      /* family who move with you keep their own citizenship */
      Object.keys(famBefore).forEach(function (id) {
        var n = S().npcs[id]; if (!n) return;
        n.cits = famBefore[id].cits; n.natC = n.cits[0]; n.homeC = famBefore[id].homeC; if (famBefore[id].cul) n.cul = famBefore[id].cul;
      });
      stampFamily();
    } catch (e) { }
    return r;
  }
  if (G.money) { wrap(G.money, 'emigrate', emigrateWrap); if (G.money.emigrate0) wrap(G.money, 'emigrate0', emigrateWrap); }
  if (G.citsOf) { var cits0 = G.citsOf; G.citsOf = function (p) { ensurePlayer(); return cits0.apply(this, arguments); }; }
  if (G.natText) { var nat0 = G.natText; G.natText = function (p) { ensurePlayer(); return nat0.apply(this, arguments); }; }

  /* ================= 2. mother (or father) the leader passes the throne ================= */
  function grantSuccession(leaderC, fromRel) {
    var p = P(); if (!p || !leaderC || !G.C[leaderC]) return false;
    var who = fromRel === 'mother' ? '母亲|your mother' : fromRel === 'father' ? '父亲|your father' : '父辈|your parent';
    var title = G.leaderTitle ? G.leaderTitle(leaderC, p.g) : '最高领导人|Supreme Leader';
    if (p.age < 18) {
      p.flags.crownHeir = 1; p.flags.pendingSuccession = { c: leaderC, from: fromRel };
      G.major('被确立为{c}接班人|Named successor of {c}', { c: G.C[leaderC].n });
      G.log('{who}的位子将传给你：成年后你就是{c}的{t}。|{who}\'s throne will pass to you: at 18 you become {t} of {c}.', { who: who, c: G.C[leaderC].n, t: title });
      return true;
    }
    p.country = leaderC; setCit(p, leaderC); p.homeC = leaderC;
    p.imm = p.imm || []; if (p.imm.indexOf(leaderC) < 0) p.imm.push(leaderC);
    var ct = G.C[leaderC].cities || {}, cities = [].concat(ct[1] || [], ct[2] || [], ct[3] || [], ct[4] || [], ct[5] || []);
    if (cities.length && cities.indexOf(p.city) < 0) p.city = G.pick(ct[3] || ct[2] || ct[1] || cities);
    p.origin = (leaderC === 'cn' || leaderC === 'kp') ? 'red' : 'royal';
    p.flags.monarch = { y: S().year }; p.flags.crowned = 1; p.flags.crownHeir = 0; p.flags.pendingSuccession = null;
    p.flags.leaderKid = 1; p.flags.redfam = 1; p.flags.govfam = 1; p.flags.exRoyal = 0; p.flags.npcJob = null;
    p.usurper = leaderC; p.seats = [leaderC]; if (p.gave) delete p.gave[leaderC]; p.job = null; p.gov = null; p.pol = null;
    G.major('{who}传位：你成为{c}{t}|{who} passes the throne: you are {t} of {c}', { who: who, c: G.C[leaderC].n, t: title });
    G.log('{who}把{c}的位子传给了你。从今天起，你是{c}的{t}，国籍也是{c}。|{who} passed the throne of {c} to you. From today you are {t} of {c}, and a citizen of {c}.', { who: who, c: G.C[leaderC].n, t: title });
    return true;
  }
  G.grantSuccession86 = grantSuccession;

  function snapParent(n) {
    return n ? { name: n.name, by: n.by, g: n.g, rel: n.rel, c: n.c, cits: (n.cits || [citOf(n)]).slice(), cul: n.cul, homeC: n.homeC || citOf(n), job: n.job, leaderC: leaderCountryOfNpc(n) } : null;
  }
  function restoreParent(snap, rel) {
    if (!snap) return;
    var n = N.all(function (x) { return ident(x) === ident(snap); })[0] || N.all(function (x) { return x.rel === rel; })[0];
    if (!n) return;
    n.rel = rel; n.cits = snap.cits.slice(); n.natC = n.cits[0]; n.homeC = snap.homeC;
    if (snap.cul) n.cul = snap.cul;
    if (snap.leaderC) { n.leaderC = snap.leaderC; setCit(n, snap.leaderC); n.homeC = snap.leaderC; }
    ensureNpc(n);
  }
  function wrapContinue(key) {
    if (!G.life || !G.life[key]) return;
    wrap(G.life, key, function (o, a) {
      var kid = a[0], old = P(), sp = N.partner();
      stampFamily();
      var oldLeader = isLeaderPlayer(old), leaderC = old ? (old.usurper || old.country) : null;
      var designated = !!(kid && (kid.stateHeir || kid.companion || kid.crown || kid.heir || (old && (old.heirPick === kid.id || old.flags.stateHeirId === kid.id || old.flags.publicHeirId === kid.id))));
      var siblingDesignated = N.rel('child').some(function (x) { return x !== kid && x.alive && (x.stateHeir || x.companion || x.crown); });
      var oldSnap = old ? { name: old.name, by: old.birthYear, g: old.g, c: old.country, cits: (old.cits || [playerCit(old)]).slice(), cul: old.cul, homeC: old.homeC || playerCit(old), job: G.title ? G.title() : '', leaderC: oldLeader ? leaderC : null } : null;
      var spSnap = snapParent(sp);
      var kidCit = kid && citOf(kid), kidMomC = kid && kid.momC, kidDadC = kid && kid.dadC, kidLeaderC = kid && (kid.parentLeaderC || kid.royalLine);
      var r = o.apply(this, a);
      try {
        /* parents keep their own nationality: mother KP, father JP — never swapped by marriage */
        restoreParent(oldSnap, oldSnap && oldSnap.g === 'm' ? 'father' : 'mother');
        restoreParent(spSnap, spSnap && spSnap.g === 'm' ? 'father' : 'mother');
        var mom = N.all(function (n) { return n.rel === 'mother'; })[0], dad = N.all(function (n) { return n.rel === 'father'; })[0];
        if (mom && kidMomC) { setCit(mom, kidMomC); mom.homeC = kidMomC; if (G.C[kidMomC]) mom.cul = G.C[kidMomC].names; }
        if (dad && kidDadC) { setCit(dad, kidDadC); dad.homeC = kidDadC; if (G.C[kidDadC]) dad.cul = G.C[kidDadC].names; }
        if (mom && kidLeaderC && (!dad || leaderCountryOfNpc(dad) !== kidLeaderC) && oldSnap && oldSnap.g === 'f') mom.leaderC = kidLeaderC;
        repairParents();
        var p = P();
        if (p && kidCit) { setCit(p, kidCit); p.birthC = p.birthC || kidCit; }
        if (p && oldLeader && leaderC && (designated || !siblingDesignated) && (p.country !== leaderC || p.usurper !== leaderC)) {
          grantSuccession(leaderC, oldSnap && oldSnap.g === 'f' ? 'mother' : 'father');
        } else if (p && kidLeaderC && designated && (p.country !== kidLeaderC || p.usurper !== kidLeaderC)) {
          grantSuccession(kidLeaderC, oldSnap && oldSnap.g === 'f' ? 'mother' : 'father');
        }
        stampFamily();
      } catch (e) { }
      return r;
    });
  }
  wrapContinue('continueAs'); wrapContinue('continueAsGrand'); if (G.life && G.life.rebirthAs) wrapContinue('rebirthAs');

  /* yearly: repair old saves, stamp family, mother/father leader dies -> child succeeds */
  function yearly() {
    var s = S(), p = P(); if (!s || !p || s.dead) return;
    stampFamily();
    try {
      if (p.flags.pendingSuccession && p.age >= 18 && !isLeaderPlayer(p)) grantSuccession(p.flags.pendingSuccession.c, p.flags.pendingSuccession.from);
      if (!isLeaderPlayer(p) && !p.flags.succDone86) {
        var pars = N.all(function (n) { return n.rel === 'father' || n.rel === 'mother'; });
        for (var i = 0; i < pars.length; i++) {
          var par = pars[i], lc = leaderCountryOfNpc(par) || (p.flags.parentLeaderC && ((par.rel === 'mother' && p.flags.momC === p.flags.parentLeaderC) || (par.rel === 'father' && p.flags.dadC === p.flags.parentLeaderC)) ? p.flags.parentLeaderC : null);
          if (!lc || par.alive) continue;
          var sibHeir = N.rel('sibling').some(function (x) { return x.alive && (x.crown || x.stateHeir || x.companion); });
          if (p.flags.crownHeir || !sibHeir) { p.flags.succDone86 = 1; grantSuccession(lc, par.rel); break; }
        }
      }
    } catch (e) { }
  }
  if (G.money && G.money.tick) wrap(G.money, 'tick', function (o, a) { var r; try { r = o.apply(this, a); } finally { try { yearly(); } catch (e) { } } return r; });
  if (G.on) { G.on('yearend', yearly); G.on('change', function () { try { stampFamily(); } catch (e) { } }); }

  /* person page: nationality is citizenship, residence shown separately */
  if (G.npcInfo) wrap(G, 'npcInfo', function (o, a) {
    var rows = o.apply(this, a) || [], n = a[0];
    try {
      if (n && ['father', 'mother', 'spouse', 'child', 'grandchild', 'grand'].indexOf(n.rel) >= 0) {
        ensureNpc(n);
        var cit = citOf(n);
        if (cit && G.C[cit] && !rows.some(function (r) { return /国籍|Citizenship/.test(String(r[0])); })) {
          rows.unshift(['国籍|Citizenship', G.C[cit].flag + ' ' + G.T(G.C[cit].n)]);
          if (n.c && n.c !== cit && G.C[n.c]) rows.splice(1, 0, ['居住地|Residence', G.C[n.c].flag + ' ' + G.T(G.C[n.c].n)]);
        }
        var lc = leaderCountryOfNpc(n);
        if (lc && G.C[lc]) rows.splice(1, 0, ['身份|Status', G.T(G.C[lc].n) + ' · ' + G.T(G.leaderTitle ? G.leaderTitle(lc, n.g) : '最高领导人|Supreme Leader')]);
      }
    } catch (e) { }
    return rows;
  });
})();
