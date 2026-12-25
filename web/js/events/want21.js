/* want21: elected / ruling heads of republics are "State President", not "King"; a socialist leader's children are red-second-generation
   and their heir is a "designated successor"; closed states only let the leader and the heir emigrate; a former ruler shows as "Former …";
   the world-travel programme is a side line that shows "Global Traveller". */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  var SOC5 = { cn: 1, kp: 1, cu: 1, vn: 1, la: 1 }, CLOSED = { kp: 1, cu: 1 };
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }
  function ctry(p) { return p.usurper || p.country; }

  /* ---------- who counts as a republic's head ---------- */
  G.repubLeader = function (p) {
    p = p || P(); if (!p || p.jail) return false;
    try { if (!(G.isLeader && G.isLeader())) return false; var c = ctry(p), C = G.C[c]; return !!C && !C.mon; } catch (e) { return false; }
  };
  function leaderTitle(c, g) { return G.leaderTitle ? G.leaderTitle(c, g) : '总统|President'; }
  function former(t) { var a = String(t).split('|'); return '前' + a[0] + '|Former ' + (a[1] || a[0]); }

  wrap(G, 'title', function (o, a) {
    var p = P(), s = S(), t;
    if (p && s && !s.dead && !p.jail) {
      if (G.repubLeader(p)) t = leaderTitle(ctry(p), p.g);
      else if ((p.flags.wasKing || p.flags.abdicated) && !p.flags.monarch && !p.usurper && !(G.isLeader && G.isLeader())) t = former(leaderTitle(p.country, p.g));
    }
    if (!t) t = o.apply(this, a);
    try { if (p && !s.dead && p.v43 && p.v43.tier >= 0 && String(t).indexOf('旅行家') < 0) t = G.join ? G.join([t, '全球旅行家|Global Traveller'], ' · ', ' · ') : t; } catch (e) { }
    return t;
  });

  /* ---------- a socialist head of state: children are red-second-generation, partners are too ---------- */
  var mt = G.money.tick;
  G.money.tick = function (Q) {
    var r = mt.apply(this, arguments), p = P(); if (!p || S().dead) return r;
    try {
      if (G.repubLeader(p) && SOC5[ctry(p)]) {
        p.flags.redfam = 1; p.flags.govfam = 1;
        N.all(function (n) { return ['child', 'grandchild', 'greatgrand'].indexOf(n.rel) >= 0; }).forEach(function (n) { n.tags = n.tags || []; if (n.tags.indexOf('red') < 0) n.tags.push('red'); });
      }
    } catch (e) { }
    return r;
  };
  var RJ = ['处长|Division Chief', '外交官|Diplomat', '国企高管|State Firm Executive', '军队干部|Army Officer', '部委司长|Ministry Department Head'];
  wrap(G, 'kidSpouse', function (o, a) {
    var sp = o.apply(this, a), p = P(), f = p && p.flags;
    try { if (sp && f && (f.redfam || f.govfam || p.origin === 'red') && (!f.monarch || G.repubLeader(p)) && !(p.origin === 'royal') && G.ch(.75)) { sp.tags = ['red']; sp.job = G.pick(RJ); sp.wealth = Math.max(sp.wealth || 0, G.$(G.ri(20, 300) * 1e5)); } } catch (e) { }
    return sp;
  });
  function isHeirKid(k) {
    var p = P(), w = p.will; if (w && w.mode === 'one' && w.main === k.id) return true;
    var kids = N.rel('child').filter(function (x) { return x.alive && !x.illegit; }).sort(function (a, b) { return a.by - b.by; });
    return kids[0] === k && !(w && w.mode === 'one');
  }
  wrap(N, 'relName', function (o, a) {
    var n = a[0], p = P();
    if (p && n && n.rel === 'child' && G.repubLeader(p) && (!n.illegit || n.ack) && isHeirKid(n)) return n.g === 'm' ? '接班人（儿子）|Designated Successor (son)' : '接班人（女儿）|Designated Successor (daughter)';
    return o.apply(this, a);
  });

  /* ---------- closed states: only the head and the successor may leave ---------- */
  function mayLeave(p) { return !!((G.isLeader && G.isLeader()) || p.flags.crownHeir || p.flags.successor || p.flags.monarch); }
  (G.ACT_CATS || []).forEach(function (cat) { (cat.items || []).forEach(function (it) {
    if (it.id !== 'emigrate' || it.w21) return; it.w21 = 1; var f0 = it.if;
    it.if = function () { var p = P(); if (p && CLOSED[p.country] && !mayLeave(p)) return false; return !f0 || f0.apply(this, arguments); };
  }); });

  /* ---------- world travel is a side line ---------- */
  (G.ACT_CATS || []).forEach(function (cat) {
    if (cat.id !== 'luxtravel') return;
    var i = (cat.items || []).map(function (x) { return x.id; }).indexOf('v43_globe'); if (i < 0) return;
    var it = cat.items.splice(i, 1)[0]; it.n = '环球旅行·全球旅行家（副业）|World Travel — Global Traveller (side line)';
    var hu = G.ACT_CATS.filter(function (c) { return c.id === 'hustle'; })[0]; if (hu) hu.items.push(it); else cat.items.push(it);
  });
})();
