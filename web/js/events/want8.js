/* 朝鲜独立大学、君主/退位者可移民、移民更难、卸任后的身份 */
(function () {
  'use strict';
  function S() { return G.S; }
  function P() { return G.S.p; }
  function U(str) { return str.split(';').map(function (x) { var i = x.indexOf(':'); return { t: +x.slice(0, i), n: x.slice(i + 1) }; }); }

  /* ---------- 朝鲜有自己的大学，不再用首尔大学 ---------- */
  if (G.C.kp && G.EDU && G.EDU.kr) {
    var e = JSON.parse(JSON.stringify(G.EDU.kr));
    e.ue = '大学推荐选拔|University Selection'; e.hs = null; e.retake = '复读|Repeat Senior Year';
    e.u = U('5:金日成综合大学|Kim Il Sung University;5:金策工业综合大学|Kim Chaek University of Technology;4:平壤医科大学|Pyongyang Medical University;4:平壤外国语大学|Pyongyang University of Foreign Studies;4:平壤科学技术大学|Pyongyang University of Science and Technology;3:人民经济大学|People\'s Economics University;3:咸兴化学工业大学|Hamhung University of Chemical Industry;3:平壤音乐舞蹈大学|Pyongyang Music and Dance University;2:清津矿山金属大学|Chongjin University of Mining and Metallurgy;2:元山农业大学|Wonsan Agricultural University;1:地方师范学院|Provincial Teachers College;1:工厂大学|Factory College');
    e.mil = '金日成军事综合大学|Kim Il Sung Military University'; e.pol = '人民保安干部学校|People\'s Security Cadre School';
    e.art = '平壤美术大学|Pyongyang University of Fine Arts'; e.mus = '平壤音乐舞蹈大学|Pyongyang Music and Dance University'; e.spo = '金日成体育大学|Kim Il Sung Sports University';
    G.EDU.kp = e; G.C.kp.edu = 'kp';
  }

  /* ---------- 君主/退位者：可以移民（移民即视为退位） ---------- */
  function wasLeader() { var p = P(); return !!(p.flags.wasKing || p.flags.abdicated || p.usurper || p.flags.monarch || (G.isRuler && G.isRuler())); }
  function mark() { if (!G.S) return; var p = P(); if (p && (p.flags.monarch || p.usurper || (G.isRuler && G.isRuler()))) p.flags.wasKing = 1; }
  G.on('yearend', mark); G.on('change', mark);
  G.kpMonarch = wasLeader;
  var emi = G.money.emigrate;
  G.money.emigrate = function (to) {
    var p = P(), from = p.country;
    if (!p.flags.monarch || to === from) return emi.apply(this, arguments);
    p.flags.wasKing = 1; p.flags.monarch = null; var u = p.usurper, cr = p.flags.crowned; p.usurper = null; p.flags.crowned = 0;
    var r = emi.apply(this, arguments);
    if (p.country === to) { p.flags.wasKing = 1; p.flags.abdicated = S().year; G.major('放弃王位，移居{c}|Gave up the throne and moved to {c}', { c: G.C[to].n }); }
    else { p.flags.monarch = 1; p.usurper = u; p.flags.crowned = cr; }
    return r;
  };

  /* ---------- 整体提高移民难度：手续费、概率减半、失败后冷却 ---------- */
  G.ACT_CATS.forEach(function (cat) {
    (cat.items || []).forEach(function (it) {
      if (it.id !== 'emigrate' || it.w8) return; it.w8 = 1;
      var run0 = it.run, if0 = it.if;
      it.if = function () { return !if0 || if0.apply(this, arguments); };
      it.run = async function (a) {
        var p = P(), fee = G.$(4000);
        var easy = p.origin === 'red' || p.flags.redfam || p.flags.govfam || p.flags.monarch || G.netWorth() >= G.$(3e6);
        if (!easy && p.flags.emiFailY && S().year - p.flags.emiFailY < 3) { G.UI.toast(G.L('上次办理失败，还要等{n}年才能再申请。|The last application failed; wait {n} more years before applying again.', { n: 3 - (S().year - p.flags.emiFailY) })); return 'cancel'; }
        if (p.money < fee) { G.UI.toast(G.L('办理移民要先交{m}的材料与律师费。|You need about {m} for papers and lawyers first.', { m: G.fmL(fee, p.country) })); return 'cancel'; }
        var ch0 = G.ch, from = p.country, y0 = S().year, started = false;
        G.ch = function (x) { return easy ? ch0(x) : ch0(x > .05 && x < .99 ? x * .5 : x); };
        var r; try { r = await run0.apply(this, arguments); } finally { G.ch = ch0; }
        if (r === 'cancel') return r;
        if (P().country === from) { G.pay(fee); if (!easy) P().flags.emiFailY = y0; G.addStat('stress', 6); G.log('移民没办成，材料和律师费打了水漂，三年内不能再申请。|The application failed and the fees are gone. You can\'t apply again for 3 years.'); }
        else G.pay(Math.min(fee, P().money));
        return r;
      };
    });
  });
})();
