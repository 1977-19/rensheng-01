/* 古巴/朝鲜教育（无高考、权贵直送名校、天才特培不能出国）+ 间谍换国籍被原籍国盯上 */
(function () {
  'use strict';
  var SC = G.school; if (!SC || !SC.uniFlow) return;
  function P() { return G.S.p; }
  var STATE = ['kp', 'cu'];
  function elite(p) { return (G.famClass && G.famClass() >= 3) || p.flags.govfam || p.flags.cadre || p.origin === 'royal' || p.origin === 'noble' || p.origin === 'party'; }
  var ABROAD = { kp: ['cn', 'ru'], cu: ['ru', 'cn', 'es', 'mx', 'ca'] };

  var uf0 = SC.uniFlow;
  SC.uniFlow = async function (c, sc) {
    var p = c.p, cid = p.country, e = p.edu;
    if (STATE.indexOf(cid) < 0) return uf0.apply(this, arguments);
    var sys = G.eduSys(cid), top = sys.u.filter(function (u) { return u.t >= 5; });
    G.log('这里没有高考，大学由推荐和分配决定。|There is no entrance exam here: universities are assigned and recommended.');
    // 1) children of the powerful: straight into the top schools, maybe abroad
    if (elite(p)) {
      var u = G.pick(top), idx = await G.UI.pick({ title: G.L('权贵子弟的安排|Arranged for the Privileged'), text: G.L('凭家里的地位，你被直接安排进{n}。要不要改去国外读书？|Your family\'s standing places you straight into {n}. Study abroad instead?', { n: u.n }), items: [
        { t: G.L('留在国内，进{n}|Stay and enter {n}', { n: u.n }), icon: '🏛️', v: 0 }, { t: G.L('公派出国留学|State-sponsored study abroad'), icon: '✈️', v: 1 }], noCancel: 1 });
      if (idx === 1 && !p.flags.stateTrained) {
        var cs = ABROAD[cid], ci = await G.UI.pick({ title: G.L('去哪个国家？|Which country?'), items: cs.map(function (k) { return { t: G.C[k].n, icon: G.C[k].flag, v: k }; }), noCancel: 1 }), to = cs[ci] || cs[0];
        var pool = G.eduSys(to).u.filter(function (x) { return x.t >= 4; }), au = G.pick(pool.length ? pool : G.eduSys(to).u);
        SC.admit({ n: au.n, t: au.t, cid: to }, await SC.pickMajor(c)); p.flags.eliteAbroad = 1;
        return G.L('家里一句话，你被送到{n}留学。|One word from your family and you are sent to study at {n}.', { n: au.n });
      }
      SC.admit({ n: u.n, t: u.t }, await SC.pickMajor(c));
      return G.L('你被直接安排进{n}。|You are placed directly into {n}.', { n: u.n });
    }
    // 2) gifted kids: state special training, never allowed to leave
    if (p.st.smarts >= 82 && sc >= 75) {
      var tu = (sys.u.filter(function (x) { return /金策|信息科学|Kim Chaek|Informatics/.test(x.n); })[0]) || top[0];
      SC.admit({ n: tu.n, t: tu.t }, 'cs'); p.flags.stateTrained = 1; p.flags.noAbroad = 1;
      G.major('被国家选中，进入特殊人才培养计划|Chosen for the state\'s special talent programme');
      return G.L('你天资出众，被国家选入{n}的计算机与尖端技术特训班。从此，你不得离开国境。|You are picked for the elite computer and advanced-technology programme at {n}. From now on you may not leave the country.', { n: tu.n });
    }
    // 3) everyone else: the normal path, minus donation and study abroad
    var pk0 = G.UI.pick;
    G.UI.pick = function (o) {
      if (!o || !o.items) return pk0.apply(this, arguments);
      var keep = []; o.items.forEach(function (it, i) { if (!(it.v && (it.v.abroad || it.v.donate))) keep.push(i); });
      var o2 = Object.assign({}, o, { items: keep.map(function (i) { return o.items[i]; }) });
      return Promise.resolve(pk0.call(this, o2)).then(function (r) { return typeof r === 'number' && r >= 0 ? keep[r] : r; });
    };
    try { return await uf0.apply(this, arguments); } finally { G.UI.pick = pk0; }
  };

  /* ----- state-trained talents can't leave; spies who change nationality get watched ----- */
  function mark() { if (!G.S) return; var p = P(); if (p && p.spy && !p.spy.youth) p.flags.spyHist = { ag: p.spy.ag, rank: p.spy.rank || 0 }; }
  G.on('yearend', mark); G.on('change', mark);
  var emi = G.money.emigrate;
  G.money.emigrate = function (to) {
    var p = P(), from = p.country;
    if (to !== from && p.flags.noAbroad && STATE.indexOf(from) >= 0) { G.UI.toast && G.UI.toast(G.L('你是国家特培的人才，不被允许出国。|You are a state-trained talent. You are not allowed to leave.')); return false; }
    mark(); var ag = p.spy ? p.spy.ag : (p.flags.spyHist && p.flags.spyHist.ag);
    var r = emi.apply(this, arguments), q = P();
    if (r !== false && q.country === to && to !== from && ag && ag !== to && !q.flags.defector) {
      q.flags.defector = ag; q.flags.spyHist = null; if (q.spy) q.spy = null; q.flags.wanted = 1;
      G.major('换了国籍，{c}的情报部门把你列入了监视名单|You changed nationality; the intelligence service of {c} puts you on a watch list', { c: G.C[ag].n });
    }
    return r;
  };
  G.ACT_CATS.forEach(function (cat) { (cat.items || []).forEach(function (it) { if (it.id === 'emigrate' && !it.w10) { it.w10 = 1; var f = it.if; it.if = function () { var p = P(); return !(p.flags.noAbroad && STATE.indexOf(p.country) >= 0) && (!f || f.apply(this, arguments)); }; } }); });
})();
