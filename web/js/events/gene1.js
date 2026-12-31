/* gene1 — fixed IQ caps ("智商上限"), slow growth, blending parents' caps for children, the successor at your side
   gains cap every year, IQ gates on careers, low-pay trades that lose money, realistic education costs and
   a wealth drag so a fortune cannot snowball forever. */
(function () {
  'use strict';
  var P = function () { return G.S && G.S.p; }, S = function () { return G.S; }, N = G.N;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pround(x) { var f = Math.floor(x); return f + (Math.random() < x - f ? 1 : 0); }

  /* the smarts stat (0-100) maps to IQ: 30+s up to IQ 100, then two IQ points per stat point (stat 100 = IQ 160) */
  function iqOf(s) { s = Math.max(0, s); return s <= 70 ? 30 + s : 100 + (s - 70) * 2; }
  function smOf(iq) { return iq <= 100 ? iq - 30 : 70 + (iq - 100) / 2; }
  function smMax(cap) { return clamp(Math.round(smOf(cap)), 10, 100); }
  G.iqOf = function (s) { return Math.round(iqOf(s)); };
  G.smMax = smMax;

  /* ---------- gene of the player ---------- */
  function gene(p) {
    p = p || P(); if (!p) return { iq: 100, eq: 75 };
    if (!p.gene) {
      var boost = (G.has && G.has('genius') ? 12 : 0) - (G.has && G.has('slow') ? 10 : 0);
      var iq = clamp(Math.round(G.nrm(100, 15) + boost), 62, 165);
      iq = Math.max(iq, Math.round(iqOf(p.st.smarts || 0)) + (p.age > 8 ? 4 : 0));          // old saves: never below what you already are
      if (p.flags && p.flags.chosenHeir) iq = Math.max(iq, 140 + G.ri(0, 14));
      var eq = clamp(Math.round(G.nrm(78, 12)), 45, 100); eq = Math.max(eq, Math.round(p.st.eq || 0) + (p.age > 8 ? 3 : 0));
      p.gene = { iq: clamp(iq, 62, 190), eq: clamp(eq, 40, 100), v: 2 };
    }
    if (p.gene.v !== 2) { /* 3.0.84 saves clamped smarts by the old formula (IQ = 50 + stat): lift them to the new scale */
      p.gene.v = 2; p.st.smarts = clamp(Math.round(smOf(50 + (p.st.smarts || 0))), 0, 100);
    }
    return p.gene;
  }
  G.gene = gene;
  G.iqNow = function (p) { p = p || P(); return Math.round(iqOf(p.st.smarts || 0)); };
  G.iqCap = function (p) { return gene(p).iq; };
  function enforce(p) {
    var g = gene(p), ms = smMax(g.iq);
    if (p.st.smarts > ms) p.st.smarts = ms;
    if (p.st.eq > g.eq) p.st.eq = g.eq;
  }
  G.enforceGene = enforce;

  wrap(G, 'addStat', function (o, a) {
    var k = a[0], n = a[1], p = P();
    if (p && (k === 'smarts' || k === 'eq') && n > 0) n *= (k === 'smarts' ? .4 : .55);
    var r = o.call(this, k, n, a[2]);
    if (p && (k === 'smarts' || k === 'eq')) { try { enforce(p); } catch (e) { } }
    return r;
  });
  G.on('yearend', function () { var p = P(); if (p) { try { enforce(p); } catch (e) { } } });

  /* new life: roll the gene and lower the starting smarts under it */
  wrap(G.life, 'create', function (o, a) {
    var r = o.apply(this, a), p = P();
    try { if (p) { p.gene = null; var g = gene(p); p.st.smarts = Math.min(p.st.smarts, Math.max(8, Math.round(smMax(g.iq) * rnd(.7, .92)))); p.st.eq = Math.min(p.st.eq, g.eq); } } catch (e) { }
    return r;
  });
  /* playing on as an heir: you are who your parents made you */
  wrap(G.life, 'continueAs', function (o, a) {
    var kid = a[0], kg = kid ? kidGene(kid) : null, r = o.apply(this, a), p = P();
    try { if (p && kg) { var gg = { iq: kg.iq, eq: kg.eq, v: 2 }; if (kg.looks != null) gg.looks = kg.looks; else if (p.gene && p.gene.looks != null) gg.looks = p.gene.looks; p.gene = gg; enforce(p); } } catch (e) { }
    return r;
  });

  /* ---------- genes of everyone else ---------- */
  function npcGene(n) {
    if (n.iqCap == null) { n.iqCap = clamp(Math.round(iqOf(n.smarts || 50) + G.ri(2, 16)), 62, 175); n.gv = 2; }
    else if (n.gv !== 2) { n.gv = 2; n.smarts = clamp(Math.round(smOf(50 + (n.smarts || 0))), 0, 100); }
    if (n.eqMax == null) n.eqMax = clamp(Math.round((n.eq || 50) + G.ri(4, 22)), 40, 100);
    return { iq: n.iqCap, eq: n.eqMax };
  }
  function kidGene(k) {
    var g = npcGene(k);
    if (k.chosen && g.iq < 145) { k.iqCap = g.iq = 145 + G.ri(0, 15); }
    return g;
  }
  G.kidGene = kidGene;
  wrap(G.love, 'baby', async function (o, a) {
    var other = a[0], adopted = a[1], k = await o.apply(this, a);
    try {
      if (k) {
        var mine = gene(), oc = other ? npcGene(other) : null;
        if (adopted || !oc) { k.iqCap = clamp(Math.round(G.nrm(100, 15)), 62, 160); k.eqMax = clamp(Math.round(G.nrm(78, 12)), 45, 100); }
        else { k.iqCap = clamp(Math.round((mine.iq + oc.iq) / 2 + G.ri(-7, 7)), 62, 185); k.eqMax = clamp(Math.round((mine.eq + oc.eq) / 2 + G.ri(-6, 6)), 40, 100); }
        k.gv = 2; k.smarts = Math.min(k.smarts, Math.max(5, Math.round(smMax(k.iqCap) * rnd(.5, .75)))); k.eq = Math.min(k.eq || 50, k.eqMax);
      }
    } catch (e) { }
    return k;
  });
  /* children grow slowly toward their cap; the successor at your side gains cap every year */
  wrap(G.family || (G.love && G.love.FA) || {}, 'growKid', function (o, a) {
    var k = a[0], s0 = k.smarts, e0 = k.eq || 0, r = o.apply(this, a);
    try {
      var g = kidGene(k);
      if (k.smarts > s0) k.smarts = s0 + pround((k.smarts - s0) * .6);
      if ((k.eq || 0) > e0) k.eq = e0 + pround((k.eq - e0) * .5);
      if ((k.stateHeir || k.companion) && k.alive && N.age(k) <= 45) {
        k.iqCap = clamp(g.iq + G.ri(1, 2), 62, 190); k.eqMax = clamp(g.eq + G.ri(1, 2), 40, 100);
        k.smarts = clamp((k.smarts || 0) + G.ri(0, 1), 1, 100); k.eq = clamp((k.eq || 0) + G.ri(0, 2), 1, 100);
        g = { iq: k.iqCap, eq: k.eqMax };
      }
      if (k.smarts > smMax(g.iq)) k.smarts = smMax(g.iq);
      if ((k.eq || 0) > g.eq) k.eq = g.eq;
    } catch (e) { }
    return r;
  });

  /* ---------- IQ gates on careers ---------- */
  var IQ = { waiter: 70, courier: 72, rider: 72, factory: 72, guard: 70, cleaner: 65, cashier: 75, driver: 78, chef: 82, builder: 70, farmer: 65, hair: 78, mechanic: 88, vendor: 72,
    sales: 90, agent: 90, trainer: 82, attendant: 90, fire: 85, coder: 112, ai: 132, game: 105, pm: 110, acct: 104, banker: 120, quant: 138, consult: 120, mkt: 98, hr: 98, pr: 98,
    doctor: 120, nurse: 98, pharm: 112, vet: 112, psych: 112, lawyer: 115, judge: 122, teacher: 100, prof: 128, sci: 128, engr: 110, archi: 112, design: 100, journo: 100, photo: 92, transl: 108,
    pilot: 115, diplomat: 120, lecturer: 115, rnd: 135, surgeon: 128, econ: 125, think: 118, bartender: 82, sommelier: 100, pastry: 85, diver: 82, funeral: 80, auction: 105, tattoo: 80,
    groomer: 76, drone: 90, racer: 108, magician: 98, archaeo: 115, astronomer: 130, captain: 100, antique: 100, cipher: 125, detective: 105, craft: 85, security: 120,
    j_esport: 108, j_esports: 112, j_pet: 76, j_drone: 90, j_bnb: 88, j_bar: 82, j_interp: 120, j_arch: 112, j_dive: 82, j_script: 92, j_sommelier: 100, j_astro: 130, j_florist: 85, j_luthier: 95,
    j_ranger: 80, j_fund: 125, j_think: 118, j_forex: 100, j_langtch: 105, j_museum: 110, j_pharmrd: 118, j_agrotech: 100, j_policy: 112, j_travelblog: 92, j_captain: 100, j_director: 112,
    j_chef: 92, j_guide: 85, j_diver: 82, j_attendant: 88, j_photog: 92, rec_tech: 138, rec_fin: 138, rec_med: 135, rec_edu: 135, rec_biz: 135, rec_dip: 130,
    pt_tutor: 105, pt_model: 85, pt_fast: 65, pt_shop: 65, pt_flyer: 60, pt_coffee: 70, pt_deliver: 65 };
  G.jobIq = function (j) {
    if (IQ[j.id] != null) return IQ[j.id];
    var top = (j.pay || [0])[(j.pay || [0]).length - 1] || 0;
    return top >= 1000000 ? 125 : top >= 400000 ? 115 : top >= 200000 ? 105 : top >= 100000 ? 95 : 80;
  };
  var CR = G.career;
  wrap(CR, 'qualify', function (o, a) {
    var j = a[0], r = o.apply(this, a), p = P();
    try {
      var need = G.jobIq(j), cap = G.iqCap(p), now = G.iqNow(p);
      if (cap < need) { r.miss.push(G.L('智商上限不足（需要{n}）|IQ ceiling too low (needs {n})', { n: need })); r.ok = false; r.ch = clamp(r.ch - .6, .01, .95); }
      else if (now < need) r.ch = clamp(r.ch - (need - now) / 60, .02, .95);
    } catch (e) { }
    return r;
  });

  /* ---------- trades that barely pay — and often lose money ---------- */
  var LOW = { farmer: 1, vendor: 1, tattoo: 1, magician: 1, craft: 1, j_florist: 1, j_luthier: 1, j_script: 1, j_travelblog: 1, j_photog: 1, j_esport: 1, j_esports: 1, j_bnb: 1, j_pet: 1, j_director: 1, photo: 1, j_guide: 1 };
  wrap(CR, 'salary', function (o, a) {
    var j = a[0], v = o.apply(this, a);
    if (LOW[j.id] && (a[1] || 0) < 2) v = Math.round(v * .6);
    return v;
  });
  wrap(G.money, 'tick', function (o, a) {
    var p = P(), before = p ? p.money : 0, r = o.apply(this, a);
    try {
      p = P(); if (!p || S().dead) return r;
      /* low-pay trades: costs routinely exceed takings */
      if (p.job && LOW[p.job.id] && p.job.rank < 2 && G.ch(.55)) {
        var loss = Math.round((p.job.sal || G.$w(20000)) * rnd(.4, 1.4));
        p.money -= loss; G.log(G.L('这一行本小利薄，今年又亏了{m}。|Thin margins: this year the trade lost you {m}.', { m: G.M(loss) }));
      }
      /* a fortune cannot snowball forever */
      var nw = G.netWorth ? G.netWorth() : p.money, big = G.$(3e6);
      if (nw > big) {
        var rate = clamp(.012 + Math.log10(nw / big) * .008, .012, .05);
        var drag = Math.round(Math.max(0, p.money) * rate * .5);
        if (drag > 0) { p.money -= drag; }
        if (G.ch(.09)) {
          var pct = rnd(.12, .42), hit = Math.round(Math.max(0, p.money) * pct);
          p.money -= hit;
          var A = S().assets; if (A && A.inv) for (var k in A.inv) A.inv[k] = Math.round(A.inv[k] * (1 - pct * .7));
          G.log(G.pick([
            G.L('一次错误的投资加上被骗，你损失了{m}。|A bad investment and a con artist together cost you {m}.', { m: G.M(hit) }),
            G.L('合伙人卷款跑路，官司打了三年，你亏掉{m}。|A partner ran off with the money; the lawsuit dragged on and you lost {m}.', { m: G.M(hit) }),
            G.L('行业寒冬，项目接连暴雷，账上蒸发了{m}。|A downturn; projects collapsed one by one and {m} evaporated.', { m: G.M(hit) }),
            G.L('一场税务稽查和家族纠纷，让你付出了{m}。|A tax audit and a family feud cost you {m}.', { m: G.M(hit) })]));
          G.addStat('stress', 6, true); G.addStat('happy', -4, true);
        }
        /* the rich also spend like the rich */
        if (G.ch(.5)) p.money -= Math.round(Math.max(0, p.money) * .008);
      }
    } catch (e) { }
    return r;
  });
  /* rich parents' fortunes drift down too */
  G.on('yearend', function () {
    try { var s = S(); if (!s || !s.npcs) return; Object.keys(s.npcs).forEach(function (id) { var n = s.npcs[id]; if (n && n.alive && n.wealth > G.$(2e6)) n.wealth = Math.round(n.wealth * (G.ch(.07) ? rnd(.6, .9) : .985)); }); } catch (e) { }
  });

  /* ---------- real prices for school and study abroad ---------- */
  try {
    var SCH = G.KSCHOOL; if (SCH) { SCH.intl.fee = 140000; SCH.priv.fee = 60000; SCH.board.fee = 50000; SCH.abroad.fee = 1500000; SCH.key.once = 80000; }
    var ABF = G.ABROAD_FEE; if (ABF) { var up = { us: 1.7e6, gb: 1.5e6, ch: 1.9e6, ca: 1.3e6, au: 1.3e6, nz: 1.1e6, ie: 1.1e6, sg: 1.3e6, jp: 1.1e6, kr: 1.05e6, de: 1.05e6, fr: 1.1e6, at: 1.05e6 }; for (var c in up) ABF[c] = up[c]; }
  } catch (e) { }
  if (G.school && G.school.tuition) {
    var tu0 = G.school.tuition;
    G.school.tuition = function (cid, abroad) { var v = tu0.apply(this, arguments); return abroad ? Math.max(v * 6, G.$(1.45e6, cid)) : v; };
  }
  /* the baseline: an ordinary adult in the city spends about 300k a year */
  wrap(G.money, 'living', function (o, a) {
    var v = o.apply(this, a), p = P();
    try {
      if (v > 0 && p && !G.dependent() && !p.jail) {
        var inc = G.money.income(), earn = (inc.work || 0) + (inc.black || 0) - (inc.tax || 0), norm = G.$(42000);
        if (earn >= norm * 1.2) v = Math.max(v, Math.round(norm + (earn - norm) * .35));
      }
    } catch (e) { }
    return v;
  });
})();
