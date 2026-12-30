/* Conquest: world-map nation conquest engine for a reigning head of state.
   State lives in G.S.conq (persisted with the save). UI calls G.conq.* only.
   All player-facing text is '中文|English' with exactly one '|'. */
var G = (typeof window !== 'undefined' ? (window.G = window.G || {}) : (global.G = global.G || {}));
(function () {
  'use strict';

  /* ---------------- small helpers (never throw, never NaN) ---------------- */
  function clamp(v, a, b) { v = +v; if (!isFinite(v)) v = a; return v < a ? a : v > b ? b : v; }
  function num(v, d) { v = +v; return isFinite(v) ? v : (d || 0); }
  function ri(a, b) { try { return G.ri(a, b); } catch (e) { return a + Math.floor(Math.random() * (b - a + 1)); } }
  function ch(p) { try { return G.ch(p); } catch (e) { return Math.random() < p; } }
  function pick(a) { try { return G.pick(a); } catch (e) { return a && a.length ? a[Math.floor(Math.random() * a.length)] : undefined; } }
  /* amounts in this module are in billions of US dollars -> readable units (亿 / 万亿, $B / $T) */
  function fmtB(x) {
    x = Number(x) || 0; var a = Math.abs(x), sg = x < 0 ? '-' : '', t = (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '');
    return { zh: a >= 1000 ? sg + t + '万亿美元' : sg + Math.round(a * 10) + '亿美元', en: a >= 1000 ? sg + '$' + t + ' trillion' : sg + '$' + Math.round(a) + ' billion' };
  }
  /* war, aid, warheads and crisis spending come out of the ruler's own pocket, not the treasury (1 cost unit = $500k) */
  var PRIV = 0.0005;
  function privUsd(cost) { return Math.round(cost * 1e9 * PRIV); }
  function canPay(cost) { var p = G.S && G.S.p; return !!p && p.money >= G.$(privUsd(cost)); }
  function payPriv(cost) { var p = G.S.p; G.addMoney(-Math.min(G.$(privUsd(cost)), Math.max(0, p.money))); }
  function privTxt(cost) { return { zh: G.M(G.$(privUsd(cost))), en: G.M(G.$(privUsd(cost))) }; }
  function L(t, prm) {
    var two = false; for (var k0 in (prm || {})) if (prm[k0] && typeof prm[k0] === 'object' && prm[k0].zh) two = true;
    if (two) { // amounts carry a Chinese and an English form: fill each half of the bilingual text with its own
      var i = String(t).indexOf('|'), zh = String(t).slice(0, i), en = String(t).slice(i + 1), pz = {}, pe = {};
      for (var k1 in prm) { var v = prm[k1]; if (v && typeof v === 'object' && v.zh) { pz[k1] = v.zh; pe[k1] = v.en; } else { pz[k1] = v; pe[k1] = v; } }
      var sub = function (q, pr) { return q.replace(/\{(\w+)\}/g, function (m, k) { return pr[k] === undefined ? m : String(pr[k]); }); };
      return sub(zh, pz) + '|' + sub(en, pe);
    }
    try { if (G.L) return G.L(t, prm); } catch (e) { }
    var s = String(t == null ? '' : t);
    if (prm) s = s.replace(/\{(\w+)\}/g, function (m, k) { return prm[k] === undefined ? m : String(prm[k]); });
    return s;
  }
  function S() { return G.S || null; }
  function st() { var s = S(); return s && s.conq ? s.conq : null; }
  function ok(msg, extra) { var r = { ok: true, msg: msg }; if (extra) for (var k in extra) r[k] = extra[k]; return r; }
  function fail(msg) { return { ok: false, msg: msg }; }
  function pushLog(c, msg, diary) {
    if (!c) return;
    if (!Array.isArray(c.log)) c.log = [];
    c.log.push(msg);
    while (c.log.length > 60) c.log.shift();
    if (diary) { try { if (G.log) G.log(msg); } catch (e) { } }
  }
  function major(msg) { try { if (G.major) G.major(msg); } catch (e) { } }
  function emitChange() { try { if (G.emit) G.emit('change'); } catch (e) { } }

  /* ---------------- nation data (48) ----------------
     lon/lat = capital coords, r = map radius by land size (8-55),
     pop = millions, gdp = billions USD, mil/tech/stab = 0-100,
     terrain = 0-0.5 defensive bonus, nb = land + near-sea neighbours. */
  var NATIONS = [
    { id: 'cn', n: '中华民国|Republic of China', cap: '北京|Beijing', lon: 116.4, lat: 39.9, r: 42, pop: 1410, gdp: 17700, mil: 92, tech: 88, stab: 78, gov: '共和国|Republic', coastal: 1, terrain: 0.18, nuke: 1, ai: 'builder', nb: ['mn', 'ru', 'kp', 'vn', 'mm', 'pk', 'kz', 'in', 'kr', 'jp', 'ph'] },
    { id: 'us', n: '美国|United States', cap: '华盛顿|Washington', lon: -77.0, lat: 38.9, r: 40, pop: 335, gdp: 27360, mil: 100, tech: 97, stab: 72, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.10, nuke: 1, ai: 'opportunist', nb: ['ca', 'mx', 'cu', 'ru'] },
    { id: 'ru', n: '俄罗斯|Russia', cap: '莫斯科|Moscow', lon: 37.6, lat: 55.8, r: 55, pop: 144, gdp: 2020, mil: 88, tech: 76, stab: 62, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.30, nuke: 1, ai: 'warlike', nb: ['cn', 'mn', 'kz', 'ua', 'pl', 'no', 'kp', 'tr', 'us'] },
    { id: 'in', n: '印度|India', cap: '新德里|New Delhi', lon: 77.2, lat: 28.6, r: 32, pop: 1430, gdp: 3560, mil: 78, tech: 74, stab: 66, gov: '共和国|Republic', coastal: 1, terrain: 0.15, nuke: 1, ai: 'builder', nb: ['cn', 'pk', 'mm'] },
    { id: 'jp', n: '日本|Japan', cap: '东京|Tokyo', lon: 139.7, lat: 35.7, r: 16, pop: 124, gdp: 4210, mil: 72, tech: 95, stab: 88, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.25, nuke: 0, ai: 'trader', nb: ['kr', 'cn', 'ru'] },
    { id: 'kr', n: '韩国|South Korea', cap: '首尔|Seoul', lon: 127.0, lat: 37.5, r: 11, pop: 52, gdp: 1710, mil: 74, tech: 93, stab: 80, gov: '共和国|Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'trader', nb: ['kp', 'cn', 'jp'] },
    { id: 'kp', n: '朝鲜|North Korea', cap: '平壤|Pyongyang', lon: 125.8, lat: 39.0, r: 12, pop: 26, gdp: 30, mil: 68, tech: 45, stab: 55, gov: '独裁政权|Dictatorship', coastal: 1, terrain: 0.35, nuke: 1, ai: 'warlike', nb: ['kr', 'cn', 'ru'] },
    { id: 'mn', n: '蒙古|Mongolia', cap: '乌兰巴托|Ulaanbaatar', lon: 106.9, lat: 47.9, r: 24, pop: 3.4, gdp: 17, mil: 30, tech: 40, stab: 68, gov: '共和国|Republic', coastal: 0, terrain: 0.30, nuke: 0, ai: 'isolationist', nb: ['cn', 'ru'] },
    { id: 'vn', n: '越南|Vietnam', cap: '河内|Hanoi', lon: 105.8, lat: 21.0, r: 15, pop: 99, gdp: 430, mil: 58, tech: 58, stab: 74, gov: '一党制共和国|One-party Republic', coastal: 1, terrain: 0.30, nuke: 0, ai: 'builder', nb: ['cn', 'th', 'my'] },
    { id: 'th', n: '泰国|Thailand', cap: '曼谷|Bangkok', lon: 100.5, lat: 13.8, r: 16, pop: 72, gdp: 515, mil: 55, tech: 60, stab: 58, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.15, nuke: 0, ai: 'trader', nb: ['vn', 'mm', 'my'] },
    { id: 'mm', n: '缅甸|Myanmar', cap: '内比都|Naypyidaw', lon: 96.2, lat: 19.8, r: 17, pop: 55, gdp: 65, mil: 50, tech: 35, stab: 35, gov: '军政府|Military Junta', coastal: 1, terrain: 0.30, nuke: 0, ai: 'warlike', nb: ['cn', 'in', 'th'] },
    { id: 'id', n: '印度尼西亚|Indonesia', cap: '雅加达|Jakarta', lon: 106.8, lat: -6.2, r: 24, pop: 278, gdp: 1370, mil: 60, tech: 62, stab: 68, gov: '共和国|Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'builder', nb: ['my', 'sg', 'ph', 'au'] },
    { id: 'ph', n: '菲律宾|Philippines', cap: '马尼拉|Manila', lon: 121.0, lat: 14.6, r: 16, pop: 117, gdp: 437, mil: 48, tech: 55, stab: 55, gov: '共和国|Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'opportunist', nb: ['id', 'my', 'cn'] },
    { id: 'my', n: '马来西亚|Malaysia', cap: '吉隆坡|Kuala Lumpur', lon: 101.7, lat: 3.1, r: 15, pop: 34, gdp: 400, mil: 45, tech: 68, stab: 70, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.20, nuke: 0, ai: 'trader', nb: ['th', 'sg', 'id', 'ph', 'vn'] },
    { id: 'sg', n: '新加坡|Singapore', cap: '新加坡|Singapore', lon: 103.8, lat: 1.35, r: 8, pop: 5.9, gdp: 501, mil: 58, tech: 96, stab: 92, gov: '共和国|Republic', coastal: 1, terrain: 0.05, nuke: 0, ai: 'trader', nb: ['my', 'id'] },
    { id: 'au', n: '澳大利亚|Australia', cap: '堪培拉|Canberra', lon: 149.1, lat: -35.3, r: 36, pop: 26, gdp: 1690, mil: 66, tech: 90, stab: 90, gov: '联邦君主立宪|Federal Monarchy', coastal: 1, terrain: 0.15, nuke: 0, ai: 'trader', nb: ['id', 'nz'] },
    { id: 'nz', n: '新西兰|New Zealand', cap: '惠灵顿|Wellington', lon: 174.8, lat: -41.3, r: 14, pop: 5.2, gdp: 249, mil: 38, tech: 88, stab: 92, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.25, nuke: 0, ai: 'isolationist', nb: ['au'] },
    { id: 'kz', n: '哈萨克斯坦|Kazakhstan', cap: '阿斯塔纳|Astana', lon: 71.4, lat: 51.1, r: 34, pop: 20, gdp: 260, mil: 52, tech: 58, stab: 66, gov: '共和国|Republic', coastal: 0, terrain: 0.20, nuke: 0, ai: 'opportunist', nb: ['ru', 'cn', 'ir'] },
    { id: 'pk', n: '巴基斯坦|Pakistan', cap: '伊斯兰堡|Islamabad', lon: 73.1, lat: 33.7, r: 20, pop: 240, gdp: 374, mil: 70, tech: 52, stab: 45, gov: '共和国|Republic', coastal: 1, terrain: 0.30, nuke: 1, ai: 'warlike', nb: ['in', 'cn', 'ir'] },
    { id: 'ir', n: '伊朗|Iran', cap: '德黑兰|Tehran', lon: 51.4, lat: 35.7, r: 24, pop: 89, gdp: 368, mil: 72, tech: 66, stab: 52, gov: '神权共和国|Theocratic Republic', coastal: 1, terrain: 0.35, nuke: 0, ai: 'opportunist', nb: ['pk', 'iq', 'tr', 'sa', 'kz'] },
    { id: 'iq', n: '伊拉克|Iraq', cap: '巴格达|Baghdad', lon: 44.4, lat: 33.3, r: 16, pop: 46, gdp: 251, mil: 48, tech: 45, stab: 38, gov: '共和国|Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'warlike', nb: ['ir', 'sa', 'tr'] },
    { id: 'sa', n: '沙特阿拉伯|Saudi Arabia', cap: '利雅得|Riyadh', lon: 46.7, lat: 24.6, r: 24, pop: 37, gdp: 1068, mil: 68, tech: 70, stab: 70, gov: '君主制|Monarchy', coastal: 1, terrain: 0.20, nuke: 0, ai: 'opportunist', nb: ['iq', 'eg', 'ir', 'et'] },
    { id: 'tr', n: '土耳其|Turkey', cap: '安卡拉|Ankara', lon: 32.9, lat: 39.9, r: 20, pop: 85, gdp: 1108, mil: 76, tech: 74, stab: 60, gov: '共和国|Republic', coastal: 1, terrain: 0.30, nuke: 0, ai: 'opportunist', nb: ['ir', 'iq', 'ua', 'ru', 'gr', 'eg'] },
    { id: 'eg', n: '埃及|Egypt', cap: '开罗|Cairo', lon: 31.2, lat: 30.0, r: 20, pop: 113, gdp: 396, mil: 64, tech: 52, stab: 55, gov: '共和国|Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'builder', nb: ['sa', 'tr', 'gr', 'et', 'ma'] },
    { id: 'ng', n: '尼日利亚|Nigeria', cap: '阿布贾|Abuja', lon: 7.5, lat: 9.1, r: 20, pop: 224, gdp: 363, mil: 45, tech: 42, stab: 40, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'builder', nb: ['ma'] },
    { id: 'za', n: '南非|South Africa', cap: '比勒陀利亚|Pretoria', lon: 28.2, lat: -25.7, r: 20, pop: 60, gdp: 380, mil: 50, tech: 60, stab: 52, gov: '共和国|Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'trader', nb: ['ke'] },
    { id: 'ke', n: '肯尼亚|Kenya', cap: '内罗毕|Nairobi', lon: 36.8, lat: -1.3, r: 15, pop: 55, gdp: 113, mil: 42, tech: 50, stab: 55, gov: '共和国|Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'builder', nb: ['et', 'za'] },
    { id: 'et', n: '埃塞俄比亚|Ethiopia', cap: '亚的斯亚贝巴|Addis Ababa', lon: 38.7, lat: 9.0, r: 18, pop: 127, gdp: 156, mil: 44, tech: 38, stab: 42, gov: '联邦共和国|Federal Republic', coastal: 0, terrain: 0.35, nuke: 0, ai: 'builder', nb: ['ke', 'eg', 'sa'] },
    { id: 'ma', n: '摩洛哥|Morocco', cap: '拉巴特|Rabat', lon: -6.8, lat: 34.0, r: 15, pop: 38, gdp: 141, mil: 48, tech: 55, stab: 66, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.25, nuke: 0, ai: 'opportunist', nb: ['eg', 'es', 'pt', 'ng'] },
    { id: 'gb', n: '英国|United Kingdom', cap: '伦敦|London', lon: -0.13, lat: 51.5, r: 14, pop: 68, gdp: 3340, mil: 80, tech: 94, stab: 82, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.10, nuke: 1, ai: 'trader', nb: ['fr', 'nl', 'no'] },
    { id: 'fr', n: '法国|France', cap: '巴黎|Paris', lon: 2.35, lat: 48.9, r: 17, pop: 68, gdp: 3030, mil: 82, tech: 92, stab: 76, gov: '共和国|Republic', coastal: 1, terrain: 0.12, nuke: 1, ai: 'opportunist', nb: ['gb', 'de', 'it', 'es'] },
    { id: 'de', n: '德国|Germany', cap: '柏林|Berlin', lon: 13.4, lat: 52.5, r: 15, pop: 84, gdp: 4450, mil: 70, tech: 94, stab: 86, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.08, nuke: 0, ai: 'trader', nb: ['fr', 'nl', 'pl', 'se'] },
    { id: 'it', n: '意大利|Italy', cap: '罗马|Rome', lon: 12.5, lat: 41.9, r: 15, pop: 59, gdp: 2255, mil: 68, tech: 86, stab: 70, gov: '共和国|Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'trader', nb: ['fr', 'gr'] },
    { id: 'es', n: '西班牙|Spain', cap: '马德里|Madrid', lon: -3.7, lat: 40.4, r: 16, pop: 48, gdp: 1580, mil: 62, tech: 84, stab: 78, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.20, nuke: 0, ai: 'trader', nb: ['fr', 'pt', 'ma'] },
    { id: 'pt', n: '葡萄牙|Portugal', cap: '里斯本|Lisbon', lon: -9.1, lat: 38.7, r: 11, pop: 10, gdp: 289, mil: 45, tech: 80, stab: 84, gov: '共和国|Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'trader', nb: ['es', 'ma'] },
    { id: 'nl', n: '荷兰|Netherlands', cap: '阿姆斯特丹|Amsterdam', lon: 4.9, lat: 52.4, r: 10, pop: 18, gdp: 1090, mil: 58, tech: 93, stab: 90, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.05, nuke: 0, ai: 'trader', nb: ['de', 'gb'] },
    { id: 'se', n: '瑞典|Sweden', cap: '斯德哥尔摩|Stockholm', lon: 18.1, lat: 59.3, r: 17, pop: 10.5, gdp: 593, mil: 56, tech: 95, stab: 90, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.25, nuke: 0, ai: 'isolationist', nb: ['no', 'de', 'pl'] },
    { id: 'no', n: '挪威|Norway', cap: '奥斯陆|Oslo', lon: 10.7, lat: 59.9, r: 16, pop: 5.5, gdp: 485, mil: 54, tech: 94, stab: 93, gov: '君主立宪|Constitutional Monarchy', coastal: 1, terrain: 0.35, nuke: 0, ai: 'trader', nb: ['se', 'gb', 'ru'] },
    { id: 'pl', n: '波兰|Poland', cap: '华沙|Warsaw', lon: 21.0, lat: 52.2, r: 15, pop: 37, gdp: 811, mil: 72, tech: 78, stab: 74, gov: '共和国|Republic', coastal: 1, terrain: 0.10, nuke: 0, ai: 'opportunist', nb: ['de', 'ua', 'se', 'ru'] },
    { id: 'ua', n: '乌克兰|Ukraine', cap: '基辅|Kyiv', lon: 30.5, lat: 50.4, r: 19, pop: 38, gdp: 179, mil: 74, tech: 72, stab: 48, gov: '共和国|Republic', coastal: 1, terrain: 0.12, nuke: 0, ai: 'opportunist', nb: ['pl', 'ru', 'ro', 'tr'] },
    { id: 'gr', n: '希腊|Greece', cap: '雅典|Athens', lon: 23.7, lat: 38.0, r: 12, pop: 10.3, gdp: 239, mil: 52, tech: 76, stab: 72, gov: '共和国|Republic', coastal: 1, terrain: 0.30, nuke: 0, ai: 'trader', nb: ['tr', 'it', 'eg'] },
    { id: 'ro', n: '罗马尼亚|Romania', cap: '布加勒斯特|Bucharest', lon: 26.1, lat: 44.4, r: 14, pop: 19, gdp: 351, mil: 50, tech: 72, stab: 70, gov: '共和国|Republic', coastal: 1, terrain: 0.18, nuke: 0, ai: 'builder', nb: ['ua'] },
    { id: 'ca', n: '加拿大|Canada', cap: '渥太华|Ottawa', lon: -75.7, lat: 45.4, r: 44, pop: 40, gdp: 2140, mil: 68, tech: 92, stab: 88, gov: '联邦君主立宪|Federal Monarchy', coastal: 1, terrain: 0.20, nuke: 0, ai: 'trader', nb: ['us'] },
    { id: 'mx', n: '墨西哥|Mexico', cap: '墨西哥城|Mexico City', lon: -99.1, lat: 19.4, r: 24, pop: 129, gdp: 1790, mil: 52, tech: 66, stab: 55, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.25, nuke: 0, ai: 'trader', nb: ['us', 'cu', 'co'] },
    { id: 'br', n: '巴西|Brazil', cap: '巴西利亚|Brasilia', lon: -47.9, lat: -15.8, r: 38, pop: 216, gdp: 2170, mil: 62, tech: 70, stab: 62, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.20, nuke: 0, ai: 'builder', nb: ['ar', 'pe', 'co'] },
    { id: 'ar', n: '阿根廷|Argentina', cap: '布宜诺斯艾利斯|Buenos Aires', lon: -58.4, lat: -34.6, r: 26, pop: 46, gdp: 641, mil: 45, tech: 68, stab: 58, gov: '联邦共和国|Federal Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'isolationist', nb: ['br', 'cl'] },
    { id: 'cl', n: '智利|Chile', cap: '圣地亚哥|Santiago', lon: -70.7, lat: -33.4, r: 16, pop: 20, gdp: 335, mil: 50, tech: 74, stab: 74, gov: '共和国|Republic', coastal: 1, terrain: 0.35, nuke: 0, ai: 'trader', nb: ['ar', 'pe'] },
    { id: 'pe', n: '秘鲁|Peru', cap: '利马|Lima', lon: -77.0, lat: -12.0, r: 19, pop: 34, gdp: 268, mil: 42, tech: 55, stab: 52, gov: '共和国|Republic', coastal: 1, terrain: 0.30, nuke: 0, ai: 'builder', nb: ['br', 'cl', 'co'] },
    { id: 'co', n: '哥伦比亚|Colombia', cap: '波哥大|Bogota', lon: -74.1, lat: 4.7, r: 18, pop: 52, gdp: 363, mil: 48, tech: 58, stab: 50, gov: '共和国|Republic', coastal: 1, terrain: 0.30, nuke: 0, ai: 'opportunist', nb: ['br', 'pe', 'mx', 'cu'] },
    { id: 'cu', n: '古巴|Cuba', cap: '哈瓦那|Havana', lon: -82.4, lat: 23.1, r: 11, pop: 11, gdp: 107, mil: 40, tech: 50, stab: 60, gov: '一党制共和国|One-party Republic', coastal: 1, terrain: 0.15, nuke: 0, ai: 'isolationist', nb: ['us', 'mx', 'co'] }
  ];
  var BYID = {};
  NATIONS.forEach(function (n) { BYID[n.id] = n; });
  /* make adjacency symmetric, deduped, no self-links */
  NATIONS.forEach(function (n) {
    n.nb.forEach(function (id) { if (BYID[id] && BYID[id].nb.indexOf(n.id) < 0) BYID[id].nb.push(n.id); });
  });
  NATIONS.forEach(function (n) {
    var seen = {}, out = [];
    n.nb.forEach(function (id) { if (id !== n.id && BYID[id] && !seen[id]) { seen[id] = 1; out.push(id); } });
    n.nb = out;
  });

  function pos(n) {
    var t = typeof n === 'string' ? BYID[n] : n;
    if (!t) return [500, 250];
    return [Math.round((num(t.lon) + 180) / 360 * 1000 * 10) / 10, Math.round((90 - num(t.lat)) / 180 * 500 * 10) / 10];
  }

  /* player country codes outside the 48 map onto the nearest big power */
  var HOME_MAP = { ie: 'gb', ch: 'de', at: 'de', tw: 'cn', hk: 'cn', mo: 'cn', uk: 'gb', en: 'gb' };
  function homeId() {
    var s = S(), c = s && s.p ? s.p.country : null;
    if (c && BYID[c]) return c;
    if (c && HOME_MAP[c]) return HOME_MAP[c];
    return 'cn';
  }

  function isRuler() {
    try {
      var s = S(); if (!s || !s.p) return false;
      if (typeof G.isRuler === 'function') { try { return !!G.isRuler(); } catch (e) { } }
      var p = s.p;
      if (p.flags && p.flags.monarch) return true;
      var g = p.gov;
      if (g && g.track === 'poli' && typeof g.rank === 'number') {
        var top = null;
        try { if (G.poliLadder) top = G.poliLadder(p.country).r.length - 1; } catch (e) { top = null; }
        if (top == null || !isFinite(top)) top = p.country === 'cn' ? 9 : p.country === 'us' ? 5 : 4;
        return g.rank >= top;
      }
      return false;
    } catch (e) { return false; }
  }

  /* ---------------- state sanitize / init ---------------- */
  function freshEntry(n, home) {
    return {
      owner: n.id, troops: clamp(Math.round(40 + n.mil * 0.6), 30, 110), stab: n.stab,
      rel: n.id === home ? 100 : 0, occ: 0, war: 0, ally: 0, nap: 0, trade: 0,
      sanction: 0, vassal: 0, dead: 0, aiWar: null, agg: 0
    };
  }
  function fixState(c) {
    if (!c || typeof c !== 'object') return c;
    if (!BYID[c.home]) c.home = homeId();
    c.startedYear = Math.round(num(c.startedYear, (S() && S().year) || 2024));
    c.treasury = clamp(Math.round(num(c.treasury, 0)), -2000, 10000000);
    c.support = clamp(Math.round(num(c.support, 65)), 0, 100);
    c.fatigue = clamp(Math.round(num(c.fatigue, 0)), 0, 100);
    ['wars', 'annexed', 'nukes', 'peaceStreak'].forEach(function (k) { c[k] = Math.max(0, Math.round(num(c[k], 0))); });
    if (!Array.isArray(c.log)) c.log = [];
    c.log = c.log.filter(function (x) { return typeof x === 'string'; }).slice(-60);
    if (!c.flags || typeof c.flags !== 'object') c.flags = {};
    c.flags.occHome = clamp(Math.round(num(c.flags.occHome, 0)), 0, 100);
    if (c.flags.nukeStock == null) c.flags.nukeStock = BYID[c.home].nuke ? 2 : 0;
    c.flags.nukeStock = clamp(Math.round(num(c.flags.nukeStock, 0)), 0, 99);
    if (c.flags.surrenderOffer && !BYID[c.flags.surrenderOffer]) c.flags.surrenderOffer = null;
    if (!c.n || typeof c.n !== 'object') c.n = {};
    NATIONS.forEach(function (n) {
      var e = c.n[n.id];
      if (!e || typeof e !== 'object') { c.n[n.id] = freshEntry(n, c.home); return; }
      if (!BYID[e.owner]) e.owner = n.id;
      e.troops = clamp(Math.round(num(e.troops, 60)), 0, 200);
      e.stab = clamp(Math.round(num(e.stab, n.stab)), 0, 100);
      e.rel = clamp(Math.round(num(e.rel, 0)), -100, 100);
      e.occ = clamp(Math.round(num(e.occ, 0)), 0, 100);
      ['war', 'ally', 'nap', 'trade', 'sanction', 'vassal', 'agg'].forEach(function (k) { e[k] = e[k] ? 1 : 0; });
      if (e.aiWar && !BYID[e.aiWar]) e.aiWar = null;
      if (n.id === c.home) { e.owner = c.home; e.dead = 0; e.war = 0; e.agg = 0; e.occ = 0; }
      else if (e.owner !== n.id) { e.dead = 1; e.war = 0; e.agg = 0; e.ally = 0; e.nap = 0; e.trade = 0; e.vassal = 0; if (e.owner !== c.home) e.occ = 0; }
      else e.dead = 0;
      if (e.vassal) { e.war = 0; e.agg = 0; }
    });
    return c;
  }

  var BLOCS = [
    ['fr', 'de', 'it', 'es', 'pt', 'nl', 'se', 'gr', 'ro', 'pl'],
    ['us', 'gb', 'fr', 'de', 'it', 'es', 'pt', 'nl', 'no', 'pl', 'gr', 'ro', 'tr', 'ca'],
    ['vn', 'th', 'mm', 'id', 'ph', 'my', 'sg'],
    ['cn', 'ru', 'in', 'br', 'za', 'ir', 'eg', 'et']
  ];
  function ensure() {
    try {
      var s = S(); if (!s || !s.p) return null;
      if (s.conq) return fixState(s.conq);
      if (!isRuler()) return null;
      var home = homeId(), hn = BYID[home];
      var c = {
        home: home, startedYear: s.year || 2024,
        treasury: Math.round(hn.gdp * 0.08), support: 65, fatigue: 0,
        log: [], wars: 0, annexed: 0, nukes: 0, peaceStreak: 0,
        flags: { occHome: 0, nukeStock: hn.nuke ? 2 : 0, surrenderOffer: null }, n: {}
      };
      NATIONS.forEach(function (n) {
        var e = freshEntry(n, home);
        if (n.id !== home) {
          var rel = ri(-8, 18);
          BLOCS.forEach(function (b) { if (b.indexOf(home) >= 0 && b.indexOf(n.id) >= 0) rel += 14; });
          if (hn.nb.indexOf(n.id) >= 0) rel -= 6;
          e.rel = clamp(rel, -60, 70);
        }
        c.n[n.id] = e;
      });
      s.conq = c;
      pushLog(c, L('你执掌{a}，世界地图在你面前展开。|You take the helm of {a}; the world map unfolds before you.', { a: hn.n }), true);
      return c;
    } catch (e) { return st(); }
  }

  /* ---------------- derived values ---------------- */
  function shareOf(c) {
    if (!c) return 0;
    var tot = 0, mine = 0;
    NATIONS.forEach(function (n) {
      var w = n.r * n.r; tot += w;
      var e = c.n[n.id]; if (!e) return;
      if (e.owner === c.home) mine += w;
      else if (e.vassal && !e.dead) mine += w * 0.5;
    });
    return tot ? clamp(Math.round(mine / tot * 1000) / 10, 0, 100) : 0;
  }
  function share() { try { var c = st(); return c ? shareOf(fixState(c)) : 0; } catch (e) { return 0; } }

  function basePower(c, id) {
    var n = BYID[id]; if (!n) return 0;
    var e = c ? c.n[id] : null;
    var troops = e ? e.troops : 100, stab = e ? e.stab : n.stab;
    return n.mil * (0.7 + n.tech / 200) * (troops / 100) * (0.6 + stab / 250);
  }
  function powerOf(c, id) {
    var p = basePower(c, id);
    if (c && id === c.home) {
      NATIONS.forEach(function (n) {
        if (n.id === id) return;
        var e = c.n[n.id]; if (!e) return;
        if (e.owner === c.home) p += n.mil * 0.12 * (e.troops / 100);
        else if (e.vassal && !e.dead) p += basePower(c, n.id) * 0.25;
      });
    }
    if (c && id === c.home) p *= 1 + Math.min(8, num(c.flags && c.flags.arms)) * 0.03;
    return Math.max(0, p);
  }
  function power(id) { try { return Math.round(powerOf(st(), id) * 10) / 10; } catch (e) { return 0; } }

  function controlled(c) { return NATIONS.filter(function (n) { return c.n[n.id] && c.n[n.id].owner === c.home; }); }
  function activeWars(c) {
    return NATIONS.filter(function (n) { var e = c.n[n.id]; return e && e.war && e.owner === n.id && n.id !== c.home; }).map(function (n) { return n.id; });
  }
  function isAdjacent(c, id) {
    return BYID[id].nb.some(function (x) { return c.n[x] && c.n[x].owner === c.home; });
  }
  function navalOk(c, id) {
    var h = BYID[c.home], t = BYID[id];
    return h.mil >= 45 && h.coastal && t.coastal;
  }
  function relAll(c, delta, exceptId) {
    NATIONS.forEach(function (n) {
      if (n.id === c.home || n.id === exceptId) return;
      var e = c.n[n.id];
      if (!e || e.dead || e.owner !== n.id) return;
      var d = delta;
      if (d < 0 && e.ally) d = Math.round(d / 2);
      if (d < 0 && e.vassal) d = Math.round(d / 3);
      e.rel = clamp(e.rel + d, -100, 100);
    });
  }
  function counts(c) {
    var v = 0, a = 0;
    NATIONS.forEach(function (n) {
      var e = c.n[n.id]; if (!e || n.id === c.home || e.dead) return;
      if (e.vassal) v++;
      if (e.ally) a++;
    });
    return { vassals: v, allies: a };
  }
  function checkEnd(c) {
    try {
      var sh = shareOf(c), ct = counts(c), f = c.flags;
      if (!f.unifier && sh >= 90) { f.unifier = 1; major('世界统一者：你的旗帜插遍全球。|World Unifier: your flag flies across the globe.'); pushLog(c, '你的版图已覆盖九成世界。|Your realm now covers ninety percent of the world.', true); }
      if (f.unifier && !f.unifierReward) { f.unifierReward = 1; var rw = G.$(8.8e15); G.addMoney(rw); if (G.S && G.S.p) G.S.p.flags.unifierReward = rw; pushLog(c, L('统一世界奖励：全球国库与资产清算后，你个人获得{m}。|World-unification reward: after settling global treasuries and assets, you personally receive {m}.', { m: G.M(rw) }), true); major(L('统一世界，获得{m}|Unified the world and received {m}', { m: G.M(rw) })); }
      if (!f.hegemon && sh >= 40) { f.hegemon = 1; major('区域霸主诞生。|A regional hegemon has risen.'); pushLog(c, '你已成为无可争议的区域霸主。|You are now the undisputed regional hegemon.', true); }
      if (!f.diplomat && ct.allies >= 5 && c.annexed === 0) { f.diplomat = 1; major('和平外交家：五国同盟，不费一兵一卒。|Peaceful Diplomat: five allies, not a shot fired.'); }
      if (!f.vassalEmpire && ct.vassals >= 5) { f.vassalEmpire = 1; major('附庸帝国缔造者。|Founder of a Vassal Empire.'); }
      if (c.annexed >= 3 && (f.fallen || f.coup)) f.warmongerFall = 1;
      if (f.fallen && f.coalitionWar) f.coalitionDefeat = 1;
      if (sh >= 25) f.share25 = 1;
      if (sh >= 50) f.share50 = 1;
      if (sh >= 75) f.share75 = 1;
    } catch (e) { }
  }

  /* ---------------- war & diplomacy actions ---------------- */
  function guard(id) {
    var c = ensure();
    if (!c) return { err: fail('你还不是一国元首。|You are not a head of state yet.') };
    if (!BYID[id]) return { err: fail('未知国家。|Unknown nation.') };
    return { c: c, e: c.n[id], n: BYID[id] };
  }

  function canAttack(id) {
    try {
      var c = st() || ensure();
      if (!c) return { ok: false, why: '你还不是一国元首。|You are not a head of state yet.' };
      fixState(c);
      if (!BYID[id]) return { ok: false, why: '未知国家。|Unknown nation.' };
      var e = c.n[id];
      if (id === c.home) return { ok: false, why: '不能进攻自己的国家。|You cannot attack your own country.' };
      if (e.owner === c.home) return { ok: false, why: '该国已在你的控制之下。|That nation is already under your control.' };
      if (e.dead) return { ok: false, why: '该国已经灭亡。|That nation no longer exists.' };
      if (e.ally) return { ok: false, why: '盟友不可进攻，先宣战解除盟约。|Allies cannot be attacked; declare war to break the alliance first.' };
      if (e.vassal) return { ok: false, why: '附庸国不可进攻。|A vassal cannot be attacked.' };
      if (!e.war) return { ok: false, why: '尚未宣战，请先宣战。|War has not been declared yet.' };
      if (!isAdjacent(c, id) && !navalOk(c, id)) return { ok: false, why: '非邻国且海军投送能力不足（需本国军力45以上且双方临海）。|Not a neighbour, and naval reach is lacking (needs home military 45+ and both sides coastal).' };
      if (c.n[c.home].troops < 10) return { ok: false, why: '本国兵力不足。|Your forces are too depleted.' };
      return { ok: true, why: '可以进攻。|Ready to attack.' };
    } catch (e) { return { ok: false, why: '暂时无法进攻。|Attack unavailable right now.' }; }
  }

  var CASUS = {
    border: { support: -3, rel: -30, world: -3, fatigue: 0, zh: '边境冲突', en: 'a border clash' },
    protect: { support: -1, rel: -25, world: -1, fatigue: 0, zh: '保护侨民', en: 'protecting your nationals' },
    claim: { support: -5, rel: -35, world: -5, fatigue: 2, zh: '领土索求', en: 'a territorial claim' },
    none: { support: -10, rel: -45, world: -10, fatigue: 2, zh: '无故侵略', en: 'unprovoked aggression' }
  };
  function declareWar(id, casus) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e;
      if (id === c.home) return fail('不能对自己宣战。|You cannot declare war on yourself.');
      if (e.owner === c.home || e.dead) return fail('该国已不存在或已被你控制。|That nation is gone or already yours.');
      if (e.vassal) return fail('不能对附庸国宣战。|You cannot declare war on a vassal.');
      if (e.war) return fail('已经处于战争状态。|You are already at war.');
      var cs = CASUS[casus] || CASUS.none;
      var breach = (e.ally || e.nap) ? 2 : 1;
      e.ally = 0; e.nap = 0; e.trade = 0; e.war = 1; e.agg = 0;
      c.wars++; c.peaceStreak = 0;
      c.support = clamp(c.support + cs.support * breach, 0, 100);
      c.fatigue = clamp(c.fatigue + cs.fatigue, 0, 100);
      e.rel = clamp(e.rel + cs.rel, -100, 100);
      relAll(c, cs.world * breach, id);
      var msg = L('你以{x}为由向{a}宣战。|You declare war on {a}, citing {y}.', { a: g.n.n, x: cs.zh + '|' + cs.zh, y: cs.en + '|' + cs.en });
      if (breach > 1) msg = L('你撕毁盟约，向{a}宣战，举世哗然。|You tear up the treaty and declare war on {a}; the world is aghast.', { a: g.n.n });
      pushLog(c, msg, true);
      major(L('向{a}宣战|Declared war on {a}', { a: g.n.n }));
      fixState(c); emitChange();
      return ok(msg);
    } catch (e) { return fail('宣战失败。|Declaration failed.'); }
  }

  function annex(c, id, viaPeace) {
    var e = c.n[id], n = BYID[id];
    e.owner = c.home; e.dead = 1; e.war = 0; e.agg = 0; e.occ = 100;
    e.ally = 0; e.nap = 0; e.trade = 0; e.sanction = 0; e.vassal = 0; e.aiWar = null;
    e.stab = 25; e.troops = Math.max(e.troops, 30); e.rel = -60;
    c.annexed++;
    c.support = clamp(c.support + (viaPeace ? 2 : 4), 0, 100);
    c.fatigue = clamp(c.fatigue + 3, 0, 100);
    if (c.flags.surrenderOffer === id) { c.flags.surrenderOffer = null; c.flags.surrenderEventId = null; }
    relAll(c, -ri(4, 9), id);
    var msg = L('{a}已被吞并，版图再扩。|{a} has been annexed; your realm grows.', { a: n.n });
    pushLog(c, msg, true);
    major(L('吞并{a}|Annexed {a}', { a: n.n }));
    checkEnd(c);
    return msg;
  }

  function attack(id) {
    try {
      var can = canAttack(id);
      if (!can.ok) return fail(can.why);
      var c = st(), e = c.n[id], n = BYID[id], home = c.n[c.home];
      var adj = isAdjacent(c, id);
      var cost = Math.round(5 + n.gdp * 0.004 + (adj ? 0 : 10));
      if (!canPay(cost)) return fail(L('你的私人存款不足，本次战役需{x}。|Your personal funds are too low; this campaign needs {x}.', { x: privTxt(cost) }));
      payPriv(cost);
      var wars = Math.max(1, activeWars(c).length);
      var atk = powerOf(c, c.home) * (1 - c.fatigue / 250) / (1 + 0.18 * (wars - 1)) * (adj ? 1 : 0.75);
      var def = basePower(c, id) * (1 + n.terrain) * (e.occ >= 70 ? 1.2 : 1);
      var ratio = atk / Math.max(1, def);
      var roll = ratio * (0.75 + (function () { try { return G.R(); } catch (x) { return Math.random(); } })() * 0.5);
      var delta = clamp(Math.round((roll - 0.85) * 38), -12, 30);
      if (roll > 2.2) delta = Math.max(delta, 24);
      e.occ = clamp(e.occ + delta, 0, 100);
      var homeLoss = clamp(Math.round(16 - roll * 6), 3, 18);
      var foeLoss = clamp(Math.round(roll * 9), 2, 22);
      home.troops = clamp(home.troops - homeLoss, 0, 200);
      e.troops = clamp(e.troops - foeLoss, 0, 200);
      if (delta > 0) e.stab = clamp(e.stab - ri(2, 6), 0, 100);
      else e.stab = clamp(e.stab + 2, 0, 100);
      c.fatigue = clamp(c.fatigue + 4, 0, 100);
      c.support = clamp(c.support + (delta >= 12 ? 2 : delta < 0 ? -3 : 0), 0, 100);
      if (e.agg && delta > 0) c.flags.occHome = clamp(c.flags.occHome - Math.round(delta / 2), 0, 100);
      var annexedNow = false, surrender = false, msg;
      if (e.occ >= 100) {
        msg = annex(c, id, false);
        annexedNow = true;
      } else {
        msg = delta > 0
          ? L('进攻{a}得手，占领进度{x}%。|The offensive against {a} gains ground; occupation at {x}%.', { a: n.n, x: e.occ })
          : delta < 0
            ? L('进攻{a}受挫，占领进度退至{x}%。|The offensive against {a} is repelled; occupation falls to {x}%.', { a: n.n, x: e.occ })
            : L('与{a}僵持，占领进度{x}%。|Stalemate against {a}; occupation holds at {x}%.', { a: n.n, x: e.occ });
        pushLog(c, msg, true);
        if (e.occ >= 65 && e.stab < 35 && !c.flags.surrenderOffer && ch(0.5)) {
          c.flags.surrenderOffer = id;
          surrender = true;
          pushLog(c, L('{a}政府发出投降信号。|The government of {a} signals surrender.', { a: n.n }), true);
          msg = L('{a}有意投降，可在议和中处置。|{a} wishes to surrender; settle terms in peace talks.', { a: n.n });
        }
      }
      fixState(c); emitChange();
      return ok(msg, { occ: e.occ, delta: delta, annexed: annexedNow, surrender: surrender, cost: cost });
    } catch (e) { return fail('进攻失败。|Attack failed.'); }
  }

  function peace(id, terms) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e, n = g.n;
      if (id === c.home) return fail('无需与自己议和。|No peace talks with yourself.');
      if (e.dead || e.owner !== id) return fail('该国已不存在。|That nation no longer exists.');
      if (!e.war && c.flags.surrenderOffer !== id) return fail('并未交战，无需议和。|You are not at war.');
      var msg;
      if (terms === 'annex') {
        if (e.occ < 50) return fail('占领进度不足50%，无法吞并。|Occupation below 50%; annexation impossible.');
        msg = annex(c, id, true);
      } else if (terms === 'vassal') {
        if (e.occ < 35) return fail('占领进度不足35%，对方不会臣服。|Occupation below 35%; they will not submit.');
        e.vassal = 1; e.war = 0; e.agg = 0; e.occ = 0; e.ally = 0; e.trade = 0; e.sanction = 0;
        e.rel = -5; e.stab = Math.max(e.stab, 42); e.troops = Math.max(e.troops, 45);
        c.support = clamp(c.support + 2, 0, 100);
        relAll(c, -3, id);
        msg = L('{a}臣服为附庸国。|{a} submits as a vassal state.', { a: n.n });
        pushLog(c, msg, true);
        major(L('{a}成为附庸|{a} became a vassal', { a: n.n }));
        checkEnd(c);
      } else if (terms === 'reparations') {
        if (e.occ < 20) return fail('占领进度不足20%，索不到赔款。|Occupation below 20%; no reparations to be had.');
        var gain = Math.max(1, Math.round(n.gdp * 0.03 * (e.occ / 50)));
        c.treasury += gain;
        e.war = 0; e.agg = 0; e.occ = 0; e.nap = 1;
        e.rel = clamp(e.rel - 15, -100, 100);
        msg = L('{a}赔款{x}并签订停战协定。|{a} pays {x} in reparations and signs an armistice.', { a: n.n, x: fmtB(gain) });
        pushLog(c, msg, true);
      } else if (terms === 'white') {
        if (e.occ >= 35) c.support = clamp(c.support - 3, 0, 100);
        e.war = 0; e.agg = 0; e.occ = 0;
        e.rel = clamp(e.rel + 6, -100, 100);
        msg = L('与{a}无条件停战，各自收兵。|White peace with {a}; both sides stand down.', { a: n.n });
        pushLog(c, msg, true);
      } else {
        return fail('未知议和条件。|Unknown peace terms.');
      }
      if (c.flags.surrenderOffer === id) { c.flags.surrenderOffer = null; c.flags.surrenderEventId = null; }
      fixState(c); emitChange();
      return ok(msg);
    } catch (e) { return fail('议和失败。|Peace talks failed.'); }
  }

  function diplomacy(id, kind) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e, n = g.n, msg;
      if (id === c.home) return fail('不能对自己外交。|No diplomacy with yourself.');
      if (e.dead || e.owner !== id) return fail('该国已不存在。|That nation no longer exists.');
      if (kind === 'ally') {
        if (e.ally) return fail('已经是盟友了。|Already allies.');
        if (e.war) return fail('交战中无法结盟。|Cannot ally while at war.');
        if (e.vassal) return fail('附庸国无需结盟。|A vassal needs no alliance.');
        if (e.rel < 35) return fail('关系不足35，对方拒绝结盟。|Relations below 35; alliance refused.');
        e.ally = 1; e.nap = 1; e.sanction = 0;
        e.rel = clamp(e.rel + 10, -100, 100);
        msg = L('与{a}缔结同盟。|Alliance signed with {a}.', { a: n.n });
        major(L('与{a}结盟|Allied with {a}', { a: n.n }));
      } else if (kind === 'nap') {
        if (e.nap) return fail('已有互不侵犯条约。|A non-aggression pact already exists.');
        if (e.war) return fail('交战中无法签约，先议和。|Make peace before signing pacts.');
        if (e.rel < -30) return fail('关系太差，对方拒绝签约。|Relations too poor; pact refused.');
        e.nap = 1;
        e.rel = clamp(e.rel + 5, -100, 100);
        msg = L('与{a}签订互不侵犯条约。|Non-aggression pact signed with {a}.', { a: n.n });
      } else if (kind === 'trade') {
        if (e.trade) return fail('已有贸易协定。|A trade deal already exists.');
        if (e.war) return fail('交战中无法贸易。|No trade while at war.');
        if (e.sanction) return fail('制裁中无法贸易，先解除制裁。|Lift sanctions before trading.');
        if (e.rel < -10) return fail('关系不足，对方拒绝贸易。|Relations too poor; trade refused.');
        e.trade = 1;
        e.rel = clamp(e.rel + 6, -100, 100);
        msg = L('与{a}签订贸易协定。|Trade deal signed with {a}.', { a: n.n });
      } else if (kind === 'sanction') {
        if (e.sanction) return fail('已经在制裁中。|Already under sanctions.');
        if (e.ally) return fail('不能制裁盟友。|Cannot sanction an ally.');
        if (e.vassal) return fail('不能制裁附庸国。|Cannot sanction a vassal.');
        e.sanction = 1; e.trade = 0;
        e.rel = clamp(e.rel - 20, -100, 100);
        e.stab = clamp(e.stab - 3, 0, 100);
        msg = L('宣布制裁{a}。|Sanctions imposed on {a}.', { a: n.n });
      } else if (kind === 'aid') {
        var cost = clamp(Math.round(n.gdp * 0.01), 5, 80);
        if (!canPay(cost)) return fail(L('你的私人存款不足，援助需{x}。|Your personal funds are too low; aid needs {x}.', { x: privTxt(cost) }));
        payPriv(cost);
        e.rel = clamp(e.rel + (e.rel > 60 ? 6 : 12), -100, 100);
        e.stab = clamp(e.stab + 3, 0, 100);
        msg = L('你个人出资援助{a} {x}，关系回暖。|You personally fund aid of {x} to {a}; relations warm.', { a: n.n, x: privTxt(cost) });
      } else if (kind === 'break') {
        if (!e.ally && !e.trade && !e.nap) return fail('与该国并无条约可解除。|No treaties to break.');
        e.ally = 0; e.trade = 0; e.nap = 0;
        e.rel = clamp(e.rel - 15, -100, 100);
        msg = L('解除与{a}的盟约与贸易协定。|Treaties with {a} are torn up.', { a: n.n });
      } else {
        return fail('未知外交行动。|Unknown diplomatic action.');
      }
      pushLog(c, msg, kind === 'ally' || kind === 'break');
      checkEnd(c);
      fixState(c); emitChange();
      return ok(msg);
    } catch (e) { return fail('外交行动失败。|Diplomatic action failed.'); }
  }

  function nukeCost(c) { return clamp(Math.round(BYID[c.home].gdp * 0.0012), 3, 30); }
  /* technology below 80 no longer blocks the bomb: you buy warheads on the black market at a premium */
  function nukeMult(c) { var t = BYID[c.home].tech; return t >= 80 ? 1 : t >= 60 ? 2 : 4; }
  function buildNuke(count) {
    try {
      var c = ensure();
      if (!c) return fail('你还不是一国元首。|You are not a head of state yet.');
      var k = clamp(Math.round(num(count, 1)), 1, 5), mult = nukeMult(c);
      var cost = nukeCost(c) * mult * k;
      if (!canPay(cost)) return fail(L('你的私人存款不足，{k}枚核弹头需{x}。|Your personal funds are too low; {k} warhead(s) need {x}.', { k: k, x: privTxt(cost) }));
      payPriv(cost);
      c.flags.nukeStock = clamp((c.flags.nukeStock || 0) + k, 0, 99);
      var first = !c.flags.nukeBuilt;
      c.flags.nukeBuilt = 1;
      relAll(c, -5, null);
      var msg = L(mult > 1 ? '你出资从黑市购得{k}枚核弹头，库存{x}枚。|You buy {k} warhead(s) on the black market; stockpile now {x}.' : '{k}枚核弹头研制成功，库存{x}枚。|{k} warhead(s) completed; stockpile now {x}.', { k: k, x: c.flags.nukeStock });
      pushLog(c, msg, true);
      if (first) major('本国拥有核武器|Our nation now has nuclear weapons');
      fixState(c); emitChange();
      return ok(msg, { stock: c.flags.nukeStock, cost: cost });
    } catch (e) { return fail('研制失败。|Development failed.'); }
  }
  function nukePrice(count) {
    try { var c = ensure(); if (!c) return null; var k = clamp(Math.round(num(count, 1)), 1, 5); return privTxt(nukeCost(c) * nukeMult(c) * k); } catch (e) { return null; }
  }

  function loseRuler(c, flag) {
    c.flags[flag] = 1;
    try {
      var s = S();
      if (s && s.p) { s.p.gov = null; if (s.p.flags) s.p.flags.monarch = 0; }
    } catch (e) { }
    checkEnd(c);
  }

  function nuke(id) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e, n = g.n;
      if (id === c.home) return fail('不能核打击自己。|You cannot nuke yourself.');
      if (e.dead || e.owner !== id) return fail('该国已不存在。|That nation no longer exists.');
      if (!(c.flags.nukeStock > 0)) return fail('没有核弹头库存，先研制。|No warheads in stock; build one first.');
      if (!e.war) { /* a surprise strike: war is declared by the bomb itself */
        e.war = 1; e.agg = 0; e.trade = 0; e.nap = 0; e.ally = 0; e.vassal = 0; e.sanction = 1;
        c.wars++; c.support = clamp(c.support - 6, 0, 100);
        pushLog(c, L('你不宣而战，直接对{a}动用核武。|Without a declaration of war you nuke {a}.', { a: n.n }), true);
      }
      c.flags.nukeStock--;
      c.nukes++;
      c.flags.nuclear = 1;
      e.occ = clamp(e.occ + 55, 0, 100);
      e.stab = clamp(e.stab - 40, 0, 100);
      e.troops = clamp(Math.round(e.troops / 2), 0, 200);
      c.support = clamp(c.support - 12, 0, 100);
      c.fatigue = clamp(c.fatigue + 5, 0, 100);
      relAll(c, -25, id);
      e.rel = -100;
      var msg = L('核弹落在{a}上空，蘑菇云升起。|A nuclear strike hits {a}; a mushroom cloud rises.', { a: n.n });
      pushLog(c, msg, true);
      major(L('对{a}使用核武器|Nuclear strike on {a}', { a: n.n }));
      if (e.occ >= 100) { annex(c, id, false); c.n[id].stab = 10; }
      else if (!n.nuke && e.occ >= 50 && !c.flags.surrenderOffer) { c.flags.surrenderOffer = id; pushLog(c, L('{a}在核威慑下递出了投降书。|{a} sues for terms under the nuclear threat.', { a: n.n }), true); }
      var retaliated = false;
      if (n.nuke && ch(0.75)) {
        retaliated = true;
        c.support = clamp(c.support - 30, 0, 100);
        var home = c.n[c.home];
        home.stab = clamp(home.stab - 25, 0, 100);
        home.troops = clamp(home.troops - 30, 0, 200);
        pushLog(c, L('{a}发射核导弹报复，本国城市遭袭。|{a} retaliates with nuclear missiles; your cities burn.', { a: n.n }), true);
        major('核报复：本国遭核打击|Nuclear retaliation on the homeland');
        if (c.nukes >= 2 || ch(0.35)) {
          if (!c.flags.nuclearWinter) {
            c.flags.nuclearWinter = 1;
            pushLog(c, '尘埃遮天，核冬天降临。|Dust blots out the sun; nuclear winter falls.', true);
            major('核冬天降临|Nuclear winter has fallen');
          }
        }
        msg = L('核交换爆发，双方城市化为灰烬。|Nuclear exchange; cities on both sides turn to ash.');
      } else if (n.nuke) {
        pushLog(c, L('{a}克制住了，没有发射报复核弹。|{a} shows restraint and does not retaliate.', { a: n.n }), true);
      }
      checkEnd(c);
      fixState(c); emitChange();
      return ok(msg, { occ: e.occ, retaliated: retaliated, stock: c.flags.nukeStock });
    } catch (e) { return fail('核打击失败。|Nuclear strike failed.'); }
  }

  function summary() {
    try {
      var c = st();
      if (!c) return { share: 0, annexed: 0, vassals: 0, allies: 0, wars: 0, nukes: 0, title: null, flags: {} };
      fixState(c);
      var ct = counts(c), f = c.flags, title = null;
      if (f.unifier) title = '世界统一者|World Unifier';
      else if (f.nuclearWinter) title = '核战阴影下的统治者|Ruler in the Nuclear Shadow';
      else if (f.warmongerFall) title = '穷兵黩武者|Warmonger';
      else if (f.coalitionDefeat) title = '败于联军的霸主|Hegemon Broken by Coalition';
      else if (f.vassalEmpire) title = '附庸帝国缔造者|Founder of a Vassal Empire';
      else if (f.diplomat) title = '和平外交家|Peaceful Diplomat';
      else if (f.hegemon) title = shareOf(c) >= 65 ? '全球霸主|Global Hegemon' : '区域霸主|Regional Hegemon';
      else if (c.annexed >= 3) title = '征服者|Conqueror';
      else if (ct.vassals >= 2) title = '宗主国之君|Suzerain';
      else if (ct.allies >= 3) title = '纵横家|Master Diplomat';
      else if (c.nukes >= 1) title = '核武威慑者|Nuclear Deterrent';
      else if (c.peaceStreak >= 10) title = '太平之主|Ruler of a Peaceful Realm';
      return {
        share: shareOf(c), annexed: c.annexed, vassals: ct.vassals, allies: ct.allies,
        wars: c.wars, nukes: c.nukes, title: title, flags: f
      };
    } catch (e) {
      return { share: 0, annexed: 0, vassals: 0, allies: 0, wars: 0, nukes: 0, title: null, flags: {} };
    }
  }

  /* ---------------- annual tick ---------------- */
  function economy(c) {
    var home = BYID[c.home], income = 0, expense = 0;
    controlled(c).forEach(function (n) {
      var e = c.n[n.id];
      income += n.id === c.home ? n.gdp * 0.022 : n.gdp * 0.022 * (0.4 + e.stab / 200);
      if (n.id !== c.home) expense += n.gdp * 0.002;
    });
    var tradeIncome = 0;
    NATIONS.forEach(function (n) {
      var e = c.n[n.id]; if (!e || n.id === c.home || e.dead) return;
      if (e.vassal) income += n.gdp * 0.006;
      if (e.trade && !e.war) tradeIncome += Math.min(home.gdp, n.gdp) * 0.004;
    });
    income += Math.min(tradeIncome, home.gdp * 0.01);
    var hostile = NATIONS.filter(function (n) { var e = c.n[n.id]; return e && !e.dead && e.owner === n.id && e.rel < -50; }).length;
    income *= 1 - Math.min(0.3, hostile * 0.02);
    expense += home.gdp * 0.012;
    activeWars(c).forEach(function (id) { expense += 8 + BYID[id].gdp * 0.003; });
    var net = Math.round(income - expense);
    c.treasury = clamp(c.treasury + net, -2000, 10000000);
    if (c.treasury < 0) c.support = clamp(c.support - 3, 0, 100);
    pushLog(c, L('年度财政：收入{x}，支出{y}，国库{z}。|Annual budget: income {x}, spending {y}, treasury {z}.',
      { x: fmtB(income), y: fmtB(expense), z: fmtB(c.treasury) }), false);
  }

  function drift(c) {
    var sh = shareOf(c);
    NATIONS.forEach(function (n) {
      var e = c.n[n.id]; if (!e) return;
      var cap = 60 + n.mil * 0.7 + (n.id === c.home ? c.annexed * 5 : 0);
      var rate = e.war ? 0.08 : 0.25;
      if (e.sanction) rate *= 0.5;
      if (c.treasury < 0 && e.owner === c.home) rate *= 0.5;
      e.troops = clamp(Math.round(e.troops + clamp((cap - e.troops) * rate, -5, 12)), 0, 200);
      if (e.owner === c.home && n.id !== c.home) {
        e.stab = clamp(e.stab + (c.support > 50 ? 2 : 0) + ri(-1, 1), 0, 100);
        if (e.stab < 20 && ch(0.15)) {
          e.stab = clamp(e.stab - 5, 0, 100);
          c.support = clamp(c.support - 2, 0, 100);
          pushLog(c, L('{a}爆发叛乱，驻军疲于镇压。|Rebellion flares in {a}; the garrison struggles to contain it.', { a: n.n }), true);
          if (e.stab <= 5 && ch(0.3)) {
            e.owner = n.id; e.dead = 0; e.occ = 0; e.rel = -50; e.stab = 45;
            pushLog(c, L('{a}宣布独立，脱离你的版图。|{a} declares independence and leaves your realm.', { a: n.n }), true);
            major(L('{a}独立|{a} declared independence', { a: n.n }));
          }
        }
      } else if (!e.dead) {
        e.stab = clamp(Math.round(e.stab + (n.stab - e.stab) * 0.08 + ri(-2, 2) - (e.sanction ? 1 : 0) - (e.war ? 2 : 0)), 0, 100);
      }
      if (n.id !== c.home && !e.dead && e.owner === n.id) {
        var d = e.rel > 0 ? -2 : e.rel < 0 ? 2 : 0;
        if (e.ally) d += 2;
        if (e.trade) d += 1;
        if (e.sanction) d -= 2;
        if (e.war) d -= 3;
        if (e.vassal) d += 1;
        if (sh > 25 && !e.ally && !e.vassal) d -= 2;
        if (n.ai === 'isolationist') d += e.rel > 0 ? -1 : e.rel < 0 ? 1 : 0;
        e.rel = clamp(e.rel + d, -100, 100);
      }
    });
    var wars = activeWars(c).length;
    c.fatigue = clamp(c.fatigue + (wars ? 3 : -8), 0, 100);
    if (wars) c.peaceStreak = 0; else c.peaceStreak++;
    var target = 55 + Math.min(15, sh * 0.3) - c.fatigue * 0.15 - wars * 3 - (c.flags.nuclearWinter ? 10 : 0);
    c.support = clamp(Math.round(c.support + clamp((target - c.support) * 0.2, -6, 6) + ri(-2, 2)), 0, 100);
  }

  function aiAnnex(c, attId, defId) {
    var e = c.n[defId];
    e.owner = attId; e.dead = 1; e.war = 0; e.agg = 0; e.occ = 0;
    e.ally = 0; e.nap = 0; e.trade = 0; e.vassal = 0; e.aiWar = null;
    e.stab = 30;
    pushLog(c, L('{a}吞并了{b}。|{a} has annexed {b}.', { a: BYID[attId].n, b: BYID[defId].n }), true);
  }

  function aiActions(c) {
    /* resolve ongoing AI-vs-AI wars */
    NATIONS.forEach(function (n) {
      var e = c.n[n.id];
      if (!e || e.dead || e.owner !== n.id || n.id === c.home || !e.aiWar) return;
      var t = e.aiWar, te = c.n[t];
      if (!te || te.dead || te.owner !== t || t === c.home) { e.aiWar = null; return; }
      var ap = basePower(c, n.id), dp = basePower(c, t) * (1 + BYID[t].terrain);
      e.troops = clamp(e.troops - ri(4, 12), 0, 200);
      te.troops = clamp(te.troops - ri(6, 16), 0, 200);
      te.stab = clamp(te.stab - ri(2, 5), 0, 100);
      if (ap > dp * 1.35 && ch(0.45) && (BYID[t].r <= 22 || ap > dp * 2.2)) {
        var wasAlly = te.ally;
        aiAnnex(c, n.id, t);
        e.aiWar = null;
        if (wasAlly) { e.rel = clamp(e.rel - 20, -100, 100); pushLog(c, L('你的盟友{b}被{a}吞并。|Your ally {b} was annexed by {a}.', { a: n.n, b: BYID[t].n }), true); }
      } else if (ch(0.45)) {
        e.aiWar = null;
        pushLog(c, L('{a}与{b}停战。|{a} and {b} make peace.', { a: n.n, b: BYID[t].n }), false);
      }
    });
    /* personality-driven moves */
    NATIONS.forEach(function (n) {
      var e = c.n[n.id];
      if (!e || e.dead || e.owner !== n.id || n.id === c.home || e.vassal) return;
      if (n.ai === 'builder') { e.stab = clamp(e.stab + 2, 0, 100); e.troops = clamp(e.troops + 4, 0, 200); }
      if (n.ai === 'warlike') e.troops = clamp(e.troops + 5, 0, 200);
      /* diplomacy toward the player */
      if (!e.war && !e.ally) {
        if ((n.ai === 'trader' || n.ai === 'builder') && e.rel >= 20 && !e.trade && !e.sanction && ch(0.10)) {
          e.trade = 1; e.rel = clamp(e.rel + 4, -100, 100);
          pushLog(c, L('{a}主动与你签订贸易协定。|{a} signs a trade deal with you.', { a: n.n }), false);
        } else if (e.rel >= 50 && ch(0.08)) {
          e.ally = 1; e.nap = 1;
          pushLog(c, L('{a}主动与你结盟。|{a} seeks an alliance with you.', { a: n.n }), true);
          checkEnd(c);
        } else if (n.ai === 'isolationist' && !e.nap && e.rel >= -10 && isAdjacent(c, n.id) && ch(0.08)) {
          e.nap = 1;
          pushLog(c, L('{a}与你签订互不侵犯条约。|{a} signs a non-aggression pact with you.', { a: n.n }), false);
        }
      }
      if (n.ai === 'opportunist' && shareOf(c) > 25 && !e.ally && ch(0.2)) {
        e.rel = clamp(e.rel - 6, -100, 100);
        if (e.trade && ch(0.4)) { e.trade = 0; pushLog(c, L('{a}加入对你的贸易封锁。|{a} joins the trade blockade against you.', { a: n.n }), false); }
      }
      /* aggression against the player */
      if (!e.war && !e.ally && !e.nap && e.rel < -35 && isAdjacent(c, n.id) &&
          (n.ai === 'warlike' || n.ai === 'opportunist') &&
          basePower(c, n.id) > powerOf(c, c.home) * 0.75 && ch(0.07) && !(c.flags.shield > 0 && ch(0.9))) {
        e.war = 1; e.agg = 1; e.trade = 0;
        c.peaceStreak = 0;
        pushLog(c, L('{a}向你宣战，边境告急。|{a} declares war on you; the border is in peril.', { a: n.n }), true);
        major(L('{a}向你宣战|{a} declared war on you', { a: n.n }));
        return;
      }
      /* expansion against weak neighbours */
      var warChance = n.ai === 'warlike' ? 0.14 : n.ai === 'opportunist' ? 0.06 : 0;
      if (warChance && !e.aiWar && !e.war && ch(warChance)) {
        var cands = n.nb.filter(function (id) {
          var te = c.n[id];
          return id !== c.home && te && !te.dead && te.owner === id && !te.vassal &&
            basePower(c, n.id) > basePower(c, id) * 1.5 && !(te.ally && ch(0.8));
        });
        if (cands.length) {
          cands.sort(function (a, b) { return basePower(c, a) - basePower(c, b); });
          e.aiWar = cands[0];
          pushLog(c, L('{a}入侵{b}。|{a} invades {b}.', { a: n.n, b: BYID[cands[0]].n }), isAdjacent(c, n.id));
        }
      }
    });
  }

  function coalition(c) {
    var sh = shareOf(c), needEvent = false;
    if (sh > 25 && !c.flags.coalition) {
      c.flags.coalition = 1;
      NATIONS.forEach(function (n) {
        if (n.id === c.home) return;
        var e = c.n[n.id];
        if (!e || e.dead || e.owner !== n.id || e.vassal) return;
        e.rel = clamp(e.rel - (e.ally ? 6 : 15), -100, 100);
        if (e.ally && e.rel < 10) { e.ally = 0; pushLog(c, L('盟友{a}在压力下退出同盟。|Ally {a} leaves the alliance under pressure.', { a: n.n }), true); }
      });
      pushLog(c, '各国结成围攻联盟，矛头直指你的扩张。|Nations form a containment coalition against your expansion.', true);
      major('围攻联盟成立|Containment coalition formed');
      needEvent = true;
    }
    if (sh > 38 && !c.flags.coalitionWar && ch(0.4)) {
      var cands = NATIONS.filter(function (n) {
        var e = c.n[n.id];
        return n.id !== c.home && e && !e.dead && e.owner === n.id && !e.ally && !e.vassal && e.rel < 0;
      }).sort(function (a, b) { return basePower(c, b.id) - basePower(c, a.id); }).slice(0, 3);
      if (cands.length) {
        c.flags.coalitionWar = 1;
        cands.forEach(function (n) { var e = c.n[n.id]; e.war = 1; e.agg = 1; e.trade = 0; e.nap = 0; });
        c.peaceStreak = 0;
        pushLog(c, '联军向你宣战，多路大军压境。|The coalition declares war; armies march on your borders.', true);
        major('联军宣战|Coalition declares war');
      }
    }
    return needEvent;
  }

  function defense(c) {
    var attackers = NATIONS.filter(function (n) {
      var e = c.n[n.id];
      return e && e.war && e.agg && e.owner === n.id;
    });
    if (!attackers.length) {
      c.flags.occHome = clamp(c.flags.occHome - 10, 0, 100);
      if (c.flags.occHome < 40) c.flags.capitalThreat = 0;
      return;
    }
    var atkPow = 0;
    attackers.forEach(function (n) { atkPow += basePower(c, n.id); });
    var defPow = powerOf(c, c.home) * (1 + BYID[c.home].terrain);
    var delta = clamp(Math.round((atkPow / Math.max(1, defPow) - 0.9) * 22), -10, 18);
    c.flags.occHome = clamp(c.flags.occHome + delta, 0, 100);
    c.n[c.home].troops = clamp(c.n[c.home].troops - ri(3, 9), 0, 200);
    if (delta > 0) pushLog(c, L('敌军深入本土，沦陷进度{x}%。|Enemy forces push into the homeland; invasion progress {x}%.', { x: c.flags.occHome }), false);
    if (c.flags.occHome >= 60 && !c.flags.capitalThreat) {
      c.flags.capitalThreat = 1;
      pushLog(c, '首都危在旦夕，全国动员。|The capital is in grave danger; the nation mobilises.', true);
      major('首都告急|Capital in peril');
    }
    if (c.flags.occHome >= 100 && !c.flags.fallen) {
      pushLog(c, '首都沦陷，你流亡海外。|The capital falls; you flee into exile.', true);
      major('首都沦陷|The capital has fallen');
      loseRuler(c, 'fallen');
    }
  }

  function applyCoup(c) {
    pushLog(c, '政变爆发，你被赶下台。|A coup erupts and you are toppled from power.', true);
    major('政变下台|Toppled by a coup');
    loseRuler(c, 'coup');
  }

  var _ticking = 0;
  async function tick() {
    if (_ticking) return;
    _ticking = 1;
    try {
      var s = S();
      if (!s || !s.p || s.dead) return;
      var c = st();
      if (!c) { c = ensure(); if (!c) return; }
      fixState(c);
      if (!isRuler()) return;
      if (c.flags.shield > 0) c.flags.shield--;
      if (c.flags.loyal > 0) c.flags.loyal--;
      var sections = [economy, drift, aiActions];
      for (var i = 0; i < sections.length; i++) {
        try { sections[i](c); } catch (e) { try { console.error(e); } catch (x) { } }
        fixState(c);
      }
      var needCoalitionEvent = false;
      try { needCoalitionEvent = coalition(c); } catch (e) { }
      try { defense(c); } catch (e) { }
      fixState(c);
      checkEnd(c);
      /* scripted events (awaited; ageUp wrapper awaits this tick) */
      try {
        if (needCoalitionEvent && G.runEvent && G.EV && G.EV.conq_coalition) await G.runEvent('conq_coalition');
      } catch (e) { }
      try {
        var offer = c.flags.surrenderOffer;
        if (offer && c.n[offer] && c.n[offer].war && c.flags.surrenderEventId !== offer) {
          c.flags.surrenderEventId = offer;
          if (G.runEvent && G.EV && G.EV.conq_surrender) await G.runEvent('conq_surrender');
        }
      } catch (e) { }
      try {
        if (!c.flags.coup && !c.flags.fallen && c.support < 15 && ch(0.18 + (15 - c.support) * 0.03) && !(c.flags.loyal > 0 && ch(0.8))) {
          var yr = s.year || 0;
          if (c.flags.coupEventYear == null || yr - c.flags.coupEventYear >= 2) {
            c.flags.coupEventYear = yr;
            if (G.runEvent && G.EV && G.EV.conq_coup) await G.runEvent('conq_coup');
            else applyCoup(c);
          }
        }
      } catch (e) { }
      fixState(c);
      checkEnd(c);
      emitChange();
    } catch (e) {
      try { console.error(e); } catch (x) { }
    } finally { _ticking = 0; }
  }

  /* ---------------- scripted events ---------------- */
  function registerEvents() {
    if (!G.ev || !G.EV) return false;
    var defs = [
      {
        id: 'conq_coalition', sys: 1, icon: '🌐',
        title: '围攻联盟|The Containment Coalition',
        prep: function (c) { var s = st(); if (!s) return false; c.prm.s = Math.round(shareOf(s)); },
        t: '你的版图已占世界{s}%，各国结盟遏制你，制裁与军演接连不断。|Your realm covers {s}% of the world; nations ally to contain you with sanctions and war games.',
        o: [
          { t: '强硬回应，绝不退让|Stand firm, no concessions', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            s.support = clamp(s.support + 6, 0, 100);
            s.fatigue = clamp(s.fatigue + 5, 0, 100);
            relAll(s, -8, null);
            pushLog(s, '你强硬回击围攻联盟，国内支持高涨。|You defy the coalition; support surges at home.', true);
            return '你发表强硬讲话，民众群情激昂，国际关系却更紧张了。|Your defiant speech rallies the public, though tensions abroad deepen.';
          } },
          { t: '外交斡旋，花钱缓和|Diplomatic outreach, spend to ease tensions', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            var cost = clamp(Math.round(BYID[s.home].gdp * 0.01), 10, 150);
            payPriv(cost);
            s.support = clamp(s.support - 2, 0, 100);
            relAll(s, 8, null);
            pushLog(s, '你展开外交斡旋，联盟出现裂痕。|Your diplomacy cracks the coalition.', true);
            return '使节往来，贸易让步，围攻的声浪小了下去。|Envoys shuttle back and forth; the clamour subsides.';
          } },
          { t: '收缩扩张，停战示好|Halt expansion and make peace', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            var wars = activeWars(s).filter(function (id) { return !s.n[id].agg; });
            if (wars.length) peace(wars[0], 'white');
            s.support = clamp(s.support - 4, 0, 100);
            relAll(s, 5, null);
            pushLog(s, '你主动收缩扩张，国际压力缓解。|You pause expansion; international pressure eases.', true);
            return '你宣布暂停扩张，鹰派骂你软弱，邻国却松了口气。|You halt expansion; hawks call it weakness, neighbours breathe again.';
          } }
        ]
      },
      {
        id: 'conq_coup', sys: 1, icon: '⚔️',
        title: '政变阴云|Coup in the Making',
        prep: function (c) { var s = st(); if (!s || s.flags.coup || s.support >= 25) return false; c.prm.s = s.support; },
        t: '支持率只剩{s}%，军方与议会密谋逼宫，坦克已开进首都郊区。|Support is down to {s}%; generals and lawmakers plot against you as tanks reach the capital outskirts.',
        o: [
          { t: '出兵镇压|Crush it by force', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            var cost = clamp(Math.round(BYID[s.home].gdp * 0.005), 5, 80);
            payPriv(cost);
            if (ch(0.55)) {
              s.support = clamp(s.support + 20, 0, 100);
              s.n[s.home].stab = clamp(s.n[s.home].stab - 10, 0, 100);
              pushLog(s, '政变被镇压，你的统治暂时稳固。|The coup is crushed; your rule holds for now.', true);
              major('镇压政变|Coup crushed');
              return '忠诚部队控制了局面，密谋者被捕，你的威望反而上升。|Loyal troops seize control; the plotters are arrested and your prestige rises.';
            }
            applyCoup(s);
            return '镇压失败，叛军攻入总统府，你被迫流亡。|The crackdown fails; rebels storm the palace and you flee into exile.';
          } },
          { t: '改革让步，安抚民心|Reform and concede to calm the public', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            var cost = clamp(Math.round(BYID[s.home].gdp * 0.008), 8, 120);
            payPriv(cost);
            s.support = clamp(s.support + 25, 0, 100);
            s.fatigue = clamp(s.fatigue - 10, 0, 100);
            pushLog(s, '你推行改革让步，政变阴云散去。|Reforms and concessions disperse the coup threat.', true);
            return '减税、特赦、改组内阁，街头的人群慢慢散去。|Tax cuts, amnesty and a cabinet reshuffle; the crowds drift home.';
          } },
          { t: '体面退位|Abdicate with dignity', run: function () {
            var s = st(); if (!s) return '风波过去了。|The storm passes.';
            pushLog(s, '你宣布退位，避免了流血。|You abdicate and spare the country bloodshed.', true);
            major('退位|Abdicated');
            loseRuler(s, 'coup');
            return '你在电视讲话中宣布退位，举国沉默。|You announce your abdication on television; the nation falls silent.';
          } }
        ]
      },
      {
        id: 'conq_surrender', sys: 1, icon: '🏳️',
        title: '敌国投降|The Enemy Surrenders',
        prep: function (c) {
          var s = st(); if (!s) return false;
          var id = s.flags.surrenderOffer;
          if (!id || !s.n[id] || !s.n[id].war) return false;
          c.prm.n = BYID[id].n;
          c.prm.o = s.n[id].occ;
        },
        t: '{n}政府派来特使：占领进度已达{o}%，他们愿意投降，只求保留体面。|Envoys from {n} arrive: with occupation at {o}%, they will surrender and ask only to keep their dignity.',
        o: [
          { t: '吞并其国|Annex the nation',
            if: function () { var s = st(); return !!(s && s.flags.surrenderOffer && s.n[s.flags.surrenderOffer].occ >= 50); },
            run: function () {
              var s = st(); if (!s || !s.flags.surrenderOffer) return '特使离开了。|The envoys depart.';
              return peace(s.flags.surrenderOffer, 'annex').msg;
            } },
          { t: '纳为附庸|Accept them as a vassal', run: function () {
            var s = st(); if (!s || !s.flags.surrenderOffer) return '特使离开了。|The envoys depart.';
            return peace(s.flags.surrenderOffer, 'vassal').msg;
          } },
          { t: '拒绝投降，继续进攻|Refuse surrender and press on', run: function () {
            var s = st(); if (!s || !s.flags.surrenderOffer) return '特使离开了。|The envoys depart.';
            var id = s.flags.surrenderOffer;
            s.flags.surrenderOffer = null;
            s.flags.surrenderEventId = null;
            s.support = clamp(s.support + 2, 0, 100);
            s.n[id].stab = clamp(s.n[id].stab + 10, 0, 100);
            pushLog(s, L('你拒绝{a}投降，决意打到底。|You refuse the surrender of {a} and fight on.', { a: BYID[id].n }), true);
            return '你拒绝了投降，敌军背水一战，抵抗反而更顽强了。|You refuse; cornered, the enemy fights harder.';
          } }
        ]
      }
    ];
    defs.forEach(function (d) { if (!G.EV[d.id]) G.ev(d); });
    return true;
  }

  /* ---------------- install: wrap ageUp / migrate, register events ----------------
     Retried on 'change' so load order relative to year.js/base.js is safe. */
  var installed = { age: 0, mig: 0, ev: 0 };
  function install() {
    try { if (!installed.ev && registerEvents()) installed.ev = 1; } catch (e) { }
    try {
      if (!installed.age && typeof G.ageUp === 'function' && !G.ageUp._conq) {
        var origAge = G.ageUp;
        var wrappedAge = async function () {
          var r = await origAge.apply(this, arguments);
          try { await tick(); } catch (e) { }
          return r;
        };
        wrappedAge._conq = 1;
        G.ageUp = wrappedAge;
        installed.age = 1;
      }
    } catch (e) { }
    try {
      if (!installed.mig && typeof G.migrate === 'function' && !G.migrate._conq) {
        var origMig = G.migrate;
        var wrappedMig = function (s) {
          var r = origMig.apply(this, arguments);
          try { if (s && s.conq) fixState(s.conq); } catch (e) { }
          return r;
        };
        wrappedMig._conq = 1;
        G.migrate = wrappedMig;
        installed.mig = 1;
      }
    } catch (e) { }
  }
  install();
  try { if (G.on) G.on('change', install); } catch (e) { }


  /* ======================================================================
     有钱能使鬼推磨 — everything below is paid from the ruler's own pocket
     (amounts here are real US dollars, converted with G.$)
     ====================================================================== */
  function usdOk(usd) { var p = G.S && G.S.p; return !!p && p.money >= G.$(usd); }
  function usdPay(usd) { var p = G.S.p; G.addMoney(-Math.min(G.$(usd), Math.max(0, p.money))); }
  function usdTxt(usd) { var t = G.M(G.$(usd)); return { zh: t, en: t }; }
  function gdpUsd(c) { return BYID[c.home].gdp * 1e9; }

  var MONEY = [
    { id: 'levy', i: '🪖', g: 'army', n: '征召新兵|Raise levies', d: '花钱募兵，兵力+10，战争疲劳+2。|Pay recruits: troops +10, fatigue +2.', fr: 3e-7, fl: 3e5 },
    { id: 'muster', i: '🐎', g: 'army', n: '大规模扩军|Mass mobilisation', d: '招兵买马，兵力+30，但民怨 支持率-2、疲劳+5。|Raise a great host: troops +30, but support -2, fatigue +5.', fr: 1e-6, fl: 1e6 },
    { id: 'merc', i: '💂', g: 'army', n: '重金雇佣军|Hire mercenaries', d: '兵力+25，不伤民心也不增疲劳，但价格不菲。|Troops +25 with no domestic cost; expensive.', fr: 1.6e-6, fl: 1.6e6 },
    { id: 'arms', i: '🛩️', g: 'army', n: '军购尖端装备|Buy advanced arms', d: '兵力+15，稳定+3，综合战力永久+3%（至多+24%）。|Troops +15, stability +3, power +3% permanently (max +24%).', fr: 2.2e-6, fl: 2.2e6 },
    { id: 'gift', i: '🧧', g: 'people', n: '发钱安抚民心|Hand out cash', d: '给百姓发红包，支持率+5。|Cash to the people: support +5.', fr: 3e-7, fl: 3e5 },
    { id: 'feast', i: '🎆', g: 'people', n: '大办庆典与减税|Festivals and tax relief', d: '支持率+12，战争疲劳-8。|Support +12, war fatigue -8.', fr: 1.2e-6, fl: 1.2e6 },
    { id: 'media', i: '📺', g: 'people', n: '收买媒体与名嘴|Buy the media', d: '舆论一边倒：支持率+8，疲劳-4。|Public opinion tilts your way: support +8, fatigue -4.', fr: 8e-7, fl: 8e5 },
    { id: 'generals', i: '🎖️', g: 'people', n: '收买将领|Bribe the generals', d: '本国稳定+10，兵力+5，三年内政变几率大降。|Stability +10, troops +5, coups far less likely for 3 years.', fr: 1e-6, fl: 1e6 },
    { id: 'shield', i: '🕵️', g: 'people', n: '重金打点各国使馆|Embassy slush funds', d: '各国对你的好感+4，三年内更少被宣战。|Everyone likes you a little more (+4); fewer war declarations for 3 years.', fr: 1.4e-6, fl: 1.4e6 }
  ];
  function moneyCost(c, o) { return Math.round(Math.max(o.fl, gdpUsd(c) * o.fr)); }
  function moneyList() {
    try {
      var c = ensure(); if (!c) return [];
      return MONEY.map(function (o) { var u = moneyCost(c, o); return { id: o.id, i: o.i, g: o.g, n: o.n, d: o.d, usd: u, txt: usdTxt(u), can: usdOk(u) }; });
    } catch (e) { return []; }
  }
  function moneyBuy(id) {
    try {
      var c = ensure(); if (!c) return fail('你还不是一国元首。|You are not a head of state yet.');
      var o = null; MONEY.forEach(function (x) { if (x.id === id) o = x; });
      if (!o) return fail('没有这个选项。|No such option.');
      var u = moneyCost(c, o);
      if (!usdOk(u)) return fail(L('你的私人存款不足，需要{x}。|Your personal funds are too low; this needs {x}.', { x: usdTxt(u) }));
      var home = c.n[c.home], msg;
      if (id === 'arms' && num(c.flags.arms) >= 8) return fail('军备已经武装到牙齿，没法再升级了。|Your arsenal cannot be upgraded further.');
      usdPay(u);
      if (id === 'levy') { home.troops = clamp(home.troops + 10, 0, 200); c.fatigue = clamp(c.fatigue + 2, 0, 100); msg = L('你自掏腰包募兵，兵力+10。|You fund fresh levies; troops +10.'); }
      else if (id === 'muster') { home.troops = clamp(home.troops + 30, 0, 200); c.support = clamp(c.support - 2, 0, 100); c.fatigue = clamp(c.fatigue + 5, 0, 100); msg = L('征兵令下，铁蹄云集，兵力+30，民间怨声四起。|The muster horn sounds; troops +30, with grumbling at home.'); }
      else if (id === 'merc') { home.troops = clamp(home.troops + 25, 0, 200); msg = L('雇佣军团开进兵营，兵力+25。|Mercenary companies fill the barracks; troops +25.'); }
      else if (id === 'arms') { c.flags.arms = num(c.flags.arms) + 1; home.troops = clamp(home.troops + 15, 0, 200); home.stab = clamp(home.stab + 3, 0, 100); msg = L('新式装备列装，战力永久提升。|New equipment is fielded; your power rises for good.'); }
      else if (id === 'gift') { c.support = clamp(c.support + 5, 0, 100); msg = L('红包发到家家户户，支持率+5。|Cash reaches every household; support +5.'); }
      else if (id === 'feast') { c.support = clamp(c.support + 12, 0, 100); c.fatigue = clamp(c.fatigue - 8, 0, 100); msg = L('举国欢庆，税负减轻，民心大振。|Nationwide festivals and tax relief lift the mood.'); }
      else if (id === 'media') { c.support = clamp(c.support + 8, 0, 100); c.fatigue = clamp(c.fatigue - 4, 0, 100); msg = L('舆论一边倒地夸你。|The press sings your praises.'); }
      else if (id === 'generals') { home.stab = clamp(home.stab + 10, 0, 100); home.troops = clamp(home.troops + 5, 0, 200); c.flags.loyal = 3; msg = L('将领们收下重礼，誓死效忠。|The generals pocket your gifts and swear loyalty.'); }
      else if (id === 'shield') { relAll(c, 4, null); c.flags.shield = Math.max(num(c.flags.shield), 3); msg = L('各国使馆的宴席上都有你的红包，好感提升。|Embassy dinners everywhere carry your envelopes; goodwill rises.'); }
      pushLog(c, msg, false);
      fixState(c); emitChange();
      return ok(msg, { usd: u });
    } catch (e) { return fail('操作失败。|Action failed.'); }
  }

  /* ---- buying nations ---- */
  function natBase(c, id) {
    var n = BYID[id], e = c.n[id];
    var v = 2e6 + n.gdp * 1e9 * 1e-4 + n.mil * 3e5;
    v *= 0.7 + (e.stab / 100) * 0.6;
    v *= e.rel < 0 ? 1 + (-e.rel) / 150 : 1 - Math.min(e.rel, 60) / 200;
    if (n.nuke) v *= 1.4;
    if (e.war) v *= 1.2;
    return v;
  }
  function eligible(c, id, mode) {
    var e = c.n[id];
    if (!e || id === c.home || e.dead || e.owner !== id) return false;
    if (mode === 'vassal') return !e.vassal;
    return true;
  }
  function priceOf(c, id, mode) {
    var v = natBase(c, id);
    if (mode === 'vassal') v *= 0.35;
    else if (c.n[id].vassal) v *= 0.7;
    if (c.n[id].ally) v *= 0.8;
    return Math.max(1e6, Math.round(v));
  }
  function quote(ids, mode) {
    try {
      var c = ensure(); if (!c) return { total: 0, items: [], n: 0, txt: usdTxt(0) };
      var items = [], total = 0;
      (ids || []).forEach(function (id) {
        if (!eligible(c, id, mode)) return;
        var u = priceOf(c, id, mode); items.push({ id: id, usd: u }); total += u;
      });
      var money = G.S && G.S.p ? G.S.p.money : 0;
      var sorted = items.slice().sort(function (a, b) { return a.usd - b.usd; }), run = 0, aff = 0;
      sorted.forEach(function (x) { if (money >= G.$(run + x.usd)) { run += x.usd; aff++; } });
      return { total: total, items: items, n: items.length, txt: usdTxt(total), can: money >= G.$(total), affordable: aff, affordTxt: usdTxt(run) };
    } catch (e) { return { total: 0, items: [], n: 0, txt: usdTxt(0) }; }
  }
  function takeOver(c, id, mode) {
    var e = c.n[id];
    if (mode === 'vassal') {
      e.vassal = 1; e.war = 0; e.agg = 0; e.occ = 0; e.ally = 0; e.trade = 0; e.sanction = 0; e.aiWar = null;
      e.rel = Math.max(e.rel, 5); e.stab = Math.max(e.stab, 45); e.troops = Math.max(e.troops, 45);
    } else {
      e.owner = c.home; e.dead = 1; e.war = 0; e.agg = 0; e.occ = 100; e.vassal = 0;
      e.ally = 0; e.nap = 0; e.trade = 0; e.sanction = 0; e.aiWar = null;
      e.stab = 40; e.troops = Math.max(e.troops, 30); e.rel = -20;
      c.annexed++;
      NATIONS.forEach(function (m) { var x = c.n[m.id]; if (x && m.id !== id && x.owner === id) { x.owner = c.home; x.dead = 1; x.occ = 100; } });
      if (c.flags.surrenderOffer === id) { c.flags.surrenderOffer = null; c.flags.surrenderEventId = null; }
    }
    c.n[id].bought = 1;
  }
  function buyOut(ids, mode, opts) {
    try {
      var c = ensure(); if (!c) return fail('你还不是一国元首。|You are not a head of state yet.');
      mode = mode === 'vassal' ? 'vassal' : 'annex';
      var q = quote(ids, mode);
      if (!q.n) return fail('这些国家已经都在你手里了。|You already hold all of them.');
      var items = q.items.slice(), partial = opts && opts.affordable;
      if (partial) items.sort(function (a, b) { return a.usd - b.usd; });
      var total = 0, take = [];
      if (partial) {
        items.forEach(function (x) { if (usdOk(total + x.usd)) { total += x.usd; take.push(x); } });
        if (!take.length) return fail(L('你的钱连最便宜的一个也买不起，需要{x}。|You cannot afford even the cheapest one; it costs {x}.', { x: usdTxt(items[0].usd) }));
      } else {
        total = q.total; take = items;
        if (!usdOk(total)) return fail(L('你的私人存款不足，总价{x}。|Your personal funds are too low; the total is {x}.', { x: usdTxt(total) }));
      }
      usdPay(total);
      var names = [];
      take.forEach(function (x) { takeOver(c, x.id, mode); names.push(BYID[x.id].n); });
      var k = take.length;
      c.support = clamp(c.support + Math.min(12, 2 + Math.round(k * 0.6)), 0, 100);
      c.fatigue = clamp(c.fatigue + 2, 0, 100);
      var skip = take.map(function (x) { return x.id; });
      NATIONS.forEach(function (m) {
        var x = c.n[m.id]; if (!x || m.id === c.home || x.dead || x.owner !== m.id || skip.indexOf(m.id) >= 0) return;
        var d = mode === 'annex' ? -(1 + Math.min(10, k)) : -Math.min(4, 1 + Math.round(k / 3));
        if (x.ally) d = Math.round(d / 2);
        x.rel = clamp(x.rel + d, -100, 100);
      });
      var nm = names.slice(0, 4).map(function (z) { return String(z).split('|')[0]; });
      var nmEn = names.slice(0, 4).map(function (z) { return String(z).split('|')[1] || String(z).split('|')[0]; });
      var msg = L(mode === 'annex' ? '你撒下重金，{k}国政权易手并入版图：{m}{etc}。|Gold opens every gate: {k} nation(s) fall into your realm: {e}{etc2}.' : '你撒下重金，{k}国俯首称臣成为附庸：{m}{etc}。|Gold buys loyalty: {k} nation(s) become vassals: {e}{etc2}.',
        { k: k, m: nm.join('、'), e: nmEn.join(', '), etc: k > 4 ? '等' : '', etc2: k > 4 ? ' and more' : '' });
      pushLog(c, msg, true);
      major(L(mode === 'annex' ? '重金买下{k}个国家|Bought out {k} nations' : '重金收服{k}个附庸|Bought {k} vassals', { k: k }));
      checkEnd(c);
      fixState(c); emitChange();
      return ok(msg, { bought: k, usd: total });
    } catch (e) { return fail('买下失败。|Purchase failed.'); }
  }

  /* ---- per-nation money tools ---- */
  var NAT_ACT = { friend: 0.12, peace: 0.08, bribe: 0.05, oppose: 0.04 };
  function natActUsd(c, id, kind) { return Math.max(5e5, Math.round(natBase(c, id) * NAT_ACT[kind])); }
  function natQuote(id) {
    try {
      var c = ensure(); if (!c || !BYID[id] || id === c.home) return null;
      var e = c.n[id], r = {};
      if (eligible(c, id, 'annex') || e.owner === id) {
        r.annex = priceOf(c, id, 'annex'); r.vassal = priceOf(c, id, 'vassal');
        r.friend = natActUsd(c, id, 'friend'); r.peace = natActUsd(c, id, 'peace');
        r.bribe = natActUsd(c, id, 'bribe'); r.oppose = natActUsd(c, id, 'oppose');
      }
      r.eligible = !!(e && !e.dead && e.owner === id);
      return r;
    } catch (e) { return null; }
  }
  function natMoney(id, kind) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e, n = g.n, msg;
      if (id === c.home) return fail('不能对自己下手。|Not on yourself.');
      if (e.dead || e.owner !== id) return fail('该国已不存在。|That nation no longer exists.');
      if (kind === 'annex' || kind === 'vassal') {
        if (kind === 'vassal' && e.vassal) return fail('已经是附庸了。|Already your vassal.');
        return buyOut([id], kind);
      }
      if (!NAT_ACT[kind]) return fail('未知操作。|Unknown action.');
      var u = natActUsd(c, id, kind);
      if (kind === 'friend') {
        if (e.ally) return fail('已经是盟友了。|Already allies.');
        if (e.vassal) return fail('附庸无需结盟。|A vassal needs no alliance.');
        if (e.war) return fail('交战中无法收买结盟，先买和平。|At war; buy peace first.');
      }
      if (kind === 'peace' && !e.war && !e.sanction) return fail('既没开战也没被制裁，用不着买和平。|No war or sanctions to buy off.');
      if ((kind === 'bribe' || kind === 'oppose') && (e.ally || e.vassal)) return fail('盟友和附庸下不了手。|Not against allies or vassals.');
      if (!usdOk(u)) return fail(L('你的私人存款不足，需要{x}。|Your personal funds are too low; this needs {x}.', { x: usdTxt(u) }));
      usdPay(u);
      if (kind === 'friend') {
        e.ally = 1; e.nap = 1; e.sanction = 0; e.rel = Math.max(e.rel, 45) + 5; e.rel = clamp(e.rel, -100, 100);
        msg = L('重金之下，{a}与你缔结同盟。|For a price, {a} signs an alliance with you.', { a: n.n });
        major(L('花钱买来盟友{a}|Bought an alliance with {a}', { a: n.n }));
      } else if (kind === 'peace') {
        if (e.war) { e.war = 0; e.agg = 0; e.occ = 0; e.nap = 1; }
        e.sanction = 0; e.rel = clamp(e.rel + 18, -100, 100);
        if (c.flags.surrenderOffer === id) { c.flags.surrenderOffer = null; c.flags.surrenderEventId = null; }
        msg = L('一笔巨款送到{a}的权贵手里，战火平息、制裁解除。|A fortune lands in {a}\'s elite pockets; the guns fall silent and sanctions lift.', { a: n.n });
      } else if (kind === 'bribe') {
        e.troops = clamp(Math.round(e.troops * 0.6), 0, 200); e.stab = clamp(e.stab - 8, 0, 100);
        if (e.war) e.occ = clamp(e.occ + 12, 0, 100);
        e.rel = clamp(e.rel - 4, -100, 100);
        msg = L('{a}的军官们收了你的钱，部队士气大跌，兵力锐减。|{a}\'s officers take your money; morale collapses and troops melt away.', { a: n.n });
      } else {
        e.stab = clamp(e.stab - 18, 0, 100); e.rel = clamp(e.rel - 10, -100, 100);
        msg = L('你资助{a}的反对派，街头骚乱不断，政局动荡。|You fund {a}\'s opposition; unrest spreads and the regime wobbles.', { a: n.n });
      }
      pushLog(c, msg, kind === 'friend');
      checkEnd(c); fixState(c); emitChange();
      return ok(msg, { usd: u });
    } catch (e) { return fail('操作失败。|Action failed.'); }
  }

  /* ---- nuclear uses beyond the strike: deterrence & blackmail ---- */
  function nukeDeter() {
    try {
      var c = ensure(); if (!c) return fail('你还不是一国元首。|You are not a head of state yet.');
      if (!(c.flags.nukeStock > 0)) return fail('没有核弹头，威慑不起来。|No warheads, no deterrent.');
      if (c.flags.shield >= 5) return fail('核威慑还在有效期内。|Your deterrent is still in force.');
      c.flags.shield = 5; c.flags.nuclear = 1;
      relAll(c, -4, null);
      c.support = clamp(c.support + 3, 0, 100);
      var msg = L('你高调展示核力量，五年内几乎没有国家敢对你宣战。|You parade your arsenal; for five years few dare declare war on you.');
      pushLog(c, msg, true); fixState(c); emitChange();
      return ok(msg);
    } catch (e) { return fail('威慑失败。|Deterrence failed.'); }
  }
  function nukeBlackmail(id) {
    try {
      var g = guard(id); if (g.err) return g.err;
      var c = g.c, e = g.e, n = g.n;
      if (id === c.home) return fail('不能讹诈自己。|Not yourself.');
      if (e.dead || e.owner !== id) return fail('该国已不存在。|That nation no longer exists.');
      if (e.vassal) return fail('附庸早已臣服。|Already your vassal.');
      if (!(c.flags.nukeStock > 0)) return fail('没有核弹头，讹诈不了。|No warheads to threaten with.');
      var odds = clamp(0.45 + (powerOf(c, c.home) - basePower(c, id)) / 220 - (n.nuke ? 0.3 : 0) + (100 - e.stab) / 400, 0.1, 0.9), msg;
      c.flags.nuclear = 1;
      if (ch(odds)) {
        e.vassal = 1; e.war = 0; e.agg = 0; e.occ = 0; e.ally = 0; e.trade = 0; e.sanction = 0; e.rel = -10;
        e.stab = Math.max(e.stab, 40); e.troops = Math.max(e.troops, 40);
        var tribute = Math.round(Math.max(5e5, n.gdp * 1e9 * 2e-5));
        G.addMoney(G.$(tribute));
        c.support = clamp(c.support + 3, 0, 100);
        relAll(c, -6, id);
        msg = L('核讹诈奏效：{a}低头称臣，并进贡{x}。|Nuclear blackmail works: {a} bows and pays tribute of {x}.', { a: n.n, x: usdTxt(tribute) });
        major(L('核讹诈迫使{a}称臣|Nuclear blackmail forced {a} to submit', { a: n.n }));
        pushLog(c, msg, true); checkEnd(c);
      } else {
        e.war = 1; e.agg = 1; e.trade = 0; e.nap = 0; e.rel = clamp(e.rel - 30, -100, 100);
        c.support = clamp(c.support - 3, 0, 100); relAll(c, -8, id); c.wars++;
        msg = L('{a}不吃这一套，反而向你宣战。|{a} calls your bluff and declares war.', { a: n.n });
        pushLog(c, msg, true);
      }
      fixState(c); emitChange();
      return ok(msg);
    } catch (e) { return fail('核讹诈失败。|Blackmail failed.'); }
  }
  function nukeInfo() {
    try {
      var c = ensure(); if (!c) return null;
      return { stock: c.flags.nukeStock || 0, shield: c.flags.shield || 0, mult: nukeMult(c), cost1: privTxt(nukeCost(c) * nukeMult(c)), tech: BYID[c.home].tech, arms: c.flags.arms || 0, loyal: c.flags.loyal || 0 };
    } catch (e) { return null; }
  }

  /* ---------------- public API ---------------- */
  G.conq = {
    NATIONS: NATIONS,
    BYID: BYID,
    HOME_MAP: HOME_MAP,
    pos: pos,
    isRuler: isRuler,
    homeId: homeId,
    ensure: ensure,
    state: function () { return st(); },
    share: share,
    power: power,
    canAttack: canAttack,
    declareWar: declareWar,
    attack: attack,
    peace: peace,
    diplomacy: diplomacy,
    buildNuke: buildNuke,
    nukePrice: nukePrice,
    nukeInfo: nukeInfo,
    nukeDeter: nukeDeter,
    nukeBlackmail: nukeBlackmail,
    moneyList: moneyList,
    moneyBuy: moneyBuy,
    quote: quote,
    buyOut: buyOut,
    natQuote: natQuote,
    natMoney: natMoney,
    nuke: nuke,
    tick: tick,
    summary: summary,
    log: function (msg) {
      try {
        var c = st();
        if (c && msg) pushLog(c, String(msg), true);
      } catch (e) { }
    }
  };
})();
