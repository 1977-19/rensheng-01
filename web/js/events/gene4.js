/* gene4 (v3.0.88): remove the talent-pro arena, consistent rich-partner marriage
   (character gate blocks BEFORE proposal succeeds; success = spouse + yearly
   household subsidy), and companies stop bleeding every year for high-status /
   high-IQ-ceiling owners (five-star generals included). */
(function () {
  'use strict';
  var N = G.N, S = function () { return G.S; }, P = function () { return G.S && G.S.p; };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrap(obj, k, f) { var o = obj && obj[k]; if (typeof o !== 'function') return; obj[k] = function () { return f.call(this, o, arguments); }; }

  /* ================= 1. 取消特长职业赛场 / 职业赛场赛道 ================= */
  if (G.ACT_CATS) {
    for (var i = G.ACT_CATS.length - 1; i >= 0; i--) {
      if (G.ACT_CATS[i].id === 'pro') G.ACT_CATS.splice(i, 1);
    }
  }
  G.proArena88 = false;

  /* ================= 2. 半个富二代结婚一致性 ================= */
  function nw() { var p = P(); return G.netWorth ? G.netWorth() : (p ? p.money : 0); }
  function famW(n) { return Math.max(n.fw || 0, n.wealth || 0); }
  function richPartner(n) {
    if (!n) return false;
    if (n.rank === 'rich') return true;
    var fw = famW(n);
    return fw >= G.$(1e6) && fw > Math.max(nw(), G.$(2e5)) * 2;
  }
  /* character gate, same spirit as want11 but checked up front and for
     non-rank "half rich" partners too: looks, EQ/character, clean record */
  function charGate(n) {
    var p = P(); if (!p || !richPartner(n)) return null;
    if (nw() >= famW(n)) return null; // matched wealth: family has no say
    var bad = [];
    if ((p.st.looks || 0) < 60) bad.push('颜值≥60|looks 60+');
    if ((p.st.eq || 0) < 60 || (p.h && p.h.karma < -20)) bad.push('品行贤良（情商≥60、人品别太差）|good character (EQ 60+, decent karma)');
    if (p.crime && p.crime.rec) bad.push('没有案底|no criminal record');
    return bad.length ? bad : null;
  }
  G.marryGate88 = charGate;
  function gateText(n, bad) {
    return G.L('{n}的家里把话说清楚了：人品/条件还不够——需要{bad}。这次求婚不算成功，先把这些提上来再说。|{n}\'s family is clear: character/conditions fall short — need {bad}. This proposal does not count as a success; raise those first.',
      { n: n.name, bad: bad.map(function (b) { return G.L(b); }).join('、') });
  }
  wrap(G.love, 'propose', function (o, a) {
    var n = a[0], bad = charGate(n);
    if (bad) {
      n.engaged = 0; n._marryBlock88 = gateText(n, bad);
      N.addLove(n, -8); G.addStat('happy', -6);
      G.log(n._marryBlock88 + '|' + n._marryBlock88);
      return false;
    }
    if (n) n._marryBlock88 = null;
    return o.apply(this, a);
  });
  function subsidyAmt(n) {
    var fw = famW(n);
    return Math.round(clamp(Math.max(G.$(20000), fw * .015), 0, G.$(5e6)));
  }
  G.houseSubsidy88 = subsidyAmt;
  wrap(G.love, 'marry', async function (o, a) {
    var n = a[0], bad = charGate(n);
    if (bad) { // auto-proposals and old engaged saves hit the same gate
      n.engaged = 0; n._marryBlock88 = gateText(n, bad);
      await G.result('婚姻|Marriage', n._marryBlock88, null, [], '💍');
      N.addLove(n, -10);
      return false;
    }
    var ok = await o.apply(this, a);
    if (!ok && n && n.rel === 'lover' && !n.engaged && !n._marryBlock88) n._marryBlock88 = G.L('婚事被对方家里的门槛拦下了，这次不算求婚成功。|The family bar stopped the wedding; this does not count as a successful proposal.');
    if (ok && n) { // success means spouse, everywhere, from now on
      n.rel = 'spouse'; n.engaged = 0; n._marryBlock88 = null;
      if (!n.wedY) n.wedY = S().year;
      P().partner = n.id; n.pin = 1;
      if (richPartner(n)) {
        n.houseSub88 = subsidyAmt(n);
        G.log('{n}家里认了这门婚事：以后每年给你{m}补贴家用。|{n}\'s family accepts the marriage: {m} a year toward household expenses from now on.', { n: n.name, m: G.M(n.houseSub88) });
      }
    }
    return ok;
  });
  /* yearly: repair inconsistent saves + pay the household subsidy */
  wrap(G.money, 'tick', function (o, a) {
    var r = o.apply(this, a), s = S(), p = P();
    try {
      if (!s || s.dead || !p) return r;
      var pt = N.partner();
      if (pt && pt.alive && pt.rel === 'lover' && pt.wedY) { // married but still "boyfriend/girlfriend"
        pt.rel = 'spouse'; pt.engaged = 0;
        G.log('你和{n}的婚姻关系补登记好了：从今天起是正式夫妻。|Your marriage to {n} is properly registered: spouses from today.', { n: pt.name });
      }
      var sp = N.spouse();
      if (sp && sp.alive && richPartner(sp)) {
        if (!sp.houseSub88) sp.houseSub88 = subsidyAmt(sp);
        var amt = Math.min(sp.houseSub88, Math.max(G.$(5000), Math.round(famW(sp) * .03)));
        if (amt > 0 && sp.subY88 !== s.year) {
          sp.subY88 = s.year;
          sp.wealth = Math.max(0, (sp.wealth || 0) - Math.round(amt * .5));
          if (G.giftIn) G.giftIn(amt, G.L('{n}给的补贴家用|Household subsidy from {n}', { n: sp.name }));
          else p.money += amt;
          G.log('{n}给了你{m}补贴家用。|{n} gave you {m} toward household expenses.', { n: sp.name, m: G.M(amt) });
        }
      }
    } catch (e) { }
    return r;
  });

  /* ================= 3. 公司不再年年负利润 ================= */
  function statusBoost(p) {
    var b = 0;
    if (p.mil && p.mil.off) b = Math.max(b, p.mil.rank >= 10 ? .05 : p.mil.rank >= 9 ? .04 : p.mil.rank >= 6 ? .02 : 0); // 五星上将=10
    if (p.gov && p.gov.rank >= 5) b = Math.max(b, .03);
    if ((p.st.fame || 0) >= 85) b = Math.max(b, .02);
    var cap = G.iqCap ? G.iqCap(p) : 100;
    if (cap >= 150) b = Math.max(b, .04); else if (cap >= 135) b = Math.max(b, .025);
    if (p.usurper || (G.isLeader && G.isLeader())) b = Math.max(b, .04);
    return b;
  }
  G.coStatusBoost88 = statusBoost;
  if (G.biz && G.biz.tick) wrap(G.biz, 'tick', function (o, a) {
    var s = S(), co0 = s && s.assets && s.assets.company, val0 = co0 ? co0.val : 0, money0 = P() ? P().money : 0;
    var r = o.apply(this, a);
    try {
      var co = s.assets.company, p = P(); if (!co || !p || val0 <= 0 || p.jail) return r;
      var boost = statusBoost(p);
      co.statusBoost88 = Math.round(boost * 100);
      if (boost > 0) {
        /* high status / high IQ ceiling: connections and judgement floor the
           year at a modest profit instead of bleeding every single year */
        var floorVal = Math.round(val0 * (1 + boost * .8));
        if (co.val < floorVal) co.val = floorVal;
        var minDiv = Math.round(co.val * .015 * (co.own || 1));
        var paid = Math.max(0, p.money - money0);
        if (paid < minDiv) { var top = minDiv - paid; p.money += top; co.lastDiv = (co.lastDiv || 0) + top; if (s.cnt) s.cnt.earned = (s.cnt.earned || 0) + top; }
        co.last = Math.max(co.last || 0, boost * .8);
        co.lastProfit88 = Math.max(0, co.lastDiv || 0);
        if (G.ch(.3)) G.log('凭你的地位和眼光，公司今年稳稳盈利，分红{m}。|Your standing and judgement kept the company solidly profitable; dividend {m}.', { m: G.M(co.lastDiv || 0) });
      } else if (co.val < val0 * .92) {
        co.val = Math.round(val0 * .92); // ordinary owners: a bad year is capped, not a death spiral
        co.last = Math.max(co.last || 0, -.08);
      }
    } catch (e) { }
    return r;
  });
})();
