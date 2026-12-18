/* 美人的孩子颜值高；犯罪后移民降低被抓概率；死亡/传承后立刻存档，重开不再回到传承前 */
(function () {
  'use strict';
  var N = G.N;
  function S() { return G.S; }
  function P() { return G.S && G.S.p; }

  /* ---- 孩子的颜值：随颜值高的另一半 ---- */
  var make0 = N.make;
  N.make = function (o) {
    var n = make0.apply(this, arguments), s = S(), p = P();
    try {
      if (n && s && !n.cy) n.cy = s.year;
      if (n && n.rel === 'child' && s && p && s.year - n.by <= 1) {
        var sp = p.partner && s.npcs[p.partner] ? s.npcs[p.partner] : N.rel('spouse')[0];
        if (sp && (sp.rank === 'beauty' || sp.looks >= 88)) {
          var mine = p.st.looks || 50, top = sp.rank === 'beauty';
          n.looks = G.clamp(Math.round(sp.looks * .6 + mine * .3 + G.ri(2, 12)), top ? 92 : 80, 100);
        }
      }
    } catch (e) { }
    return n;
  };

  /* ---- 犯罪后移民：热度骤降，旧案很难再追来 ---- */
  var emi = G.money.emigrate;
  G.money.emigrate = function (to) {
    var p = P(), from = p.country, heat = p.h.heat || 0, rec = (p.crime && p.crime.rec) || 0;
    var r = emi.apply(this, arguments), q = P();
    if (q.country !== from && (heat > 0 || rec > 0)) {
      q.h.heat = Math.round(heat * .25); q.flags.fledY = S().year;
      if (heat > 15 || rec > 0) G.log('你远走他乡，国内的案子几乎没人追了。|You left the country; the old cases are hardly pursued any more.');
    }
    return r;
  };
  if (G.crime && G.crime.arrest) {
    var ar0 = G.crime.arrest;
    G.crime.arrest = async function (c, why, base) {
      var p = c && c.p; if (p && p.flags.fledY && S().year - p.flags.fledY <= 8 && /前科|Multiple|东窗|Past/.test(String(why)) && G.ch(.8)) {
        G.addStat('stress', 4); return G.L('警方想抓你，但你人在国外，引渡太麻烦，案子不了了之。|The police wanted you, but you are abroad and extradition is too much trouble. The case fades away.');
      }
      return ar0.apply(this, arguments);
    };
  }

  /* ---- 存档：死亡画面与传承之后立刻存，重开不会回到前世 ---- */
  function wrap(obj, k, after) { var f = obj && obj[k]; if (typeof f !== 'function') return; obj[k] = function () { var r = f.apply(this, arguments); try { if (r && typeof r.then === 'function') return r.then(function (v) { after(); return v; }); after(); } catch (e) { } return r; }; }
  function sv() { if (S()) G.save('auto'); }
  ['continueAs', 'continueAsGrand', 'rebirthAs'].forEach(function (k) { wrap(G.life, k, sv); });
  var er0 = G.ending && G.ending.run;
  if (er0) G.ending.run = function () { if (S() && S().dead) { try { G.save('auto'); } catch (e) { } } return er0.apply(this, arguments); };

  /* ---- 关系太多：很久没联系的泛泛之交每年清理一批 ---- */
  var PERIPH = { lover: 1, contact: 1, kidteacher: 1, classmate: 1, colleague: 1, friend: 1, crush: 1, admirer: 1, affair: 1, third: 1 };
  function prune() {
    var s = S(), p = P(); if (!s || !p) return;
    var keep = {}; ['partner'].forEach(function (k) { if (p[k]) keep[p[k]] = 1; });
    var ROM = { lover: 1, affair: 1, crush: 1, admirer: 1 };
    var list = N.all(function (n) {
      if (!PERIPH[n.rel] || n.rank || n.fam || n.engaged || n.married || keep[n.id] || (n.kids && n.kids.length) || n.wed2 || n.wedY || n.inlaw) return false;
      if (ROM[n.rel]) return n.alive ? true : false;
      return !n.top;
    });
    list.forEach(function (n) { if (!n.cy) n.cy = s.year; });
    var old = list.filter(function (n) { return s.year - (n.lt || n.cy) >= 3 && ((ROM[n.rel] || n.rel === 'friend') ? (ROM[n.rel] || n.aff < 85) : true); });
    old.forEach(function (n) { delete s.npcs[n.id]; });
    var rest = list.filter(function (n) { return s.npcs[n.id]; }).sort(function (a, b) { return (b.lt || b.cy) - (a.lt || a.cy); });
    rest.slice(14).forEach(function (n) { delete s.npcs[n.id]; });
  }
  G.prunePeople = prune;
  var mt = G.money.tick;
  G.money.tick = function () { var r = mt.apply(this, arguments); try { prune(); } catch (e) { console.error(e); } return r; };
})();
