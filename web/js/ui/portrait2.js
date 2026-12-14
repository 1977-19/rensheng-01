/* 头像：Lorelei（Lisa Wischofsky 原画，CC0），DiceBear（MIT）渲染；彩色瞳色、按性别年龄挑发型 */
(function () {
  'use strict';
  if (!window.LORELEI) return;
  var prev = G.avatar, prevStyle = G.avatarStyle, cache = {}, n = 0, uid = 0;
  function V(list) { return list.map(function (i) { return 'variant' + (i < 10 ? '0' : '') + i; }); }
  var HAIR = { girl: V([26, 46, 48, 19]), f: V([13, 15, 16, 18, 19, 21, 23, 29, 30, 32, 35, 37, 40, 41, 42, 45, 46, 48]), oldf: V([19, 23, 31, 38]),
    m: V([1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 22, 36, 47]), oldm: V([1, 2, 28, 47]), baby: V([34]) };
  var SKIN = ['fdeadc', 'fbe0ca', 'f4cfac', 'e2ae83', 'bd8660', '8c5c3f'];
  var HC = ['2b2024', '1f1b24', '4a2c22', '5a3423', '8a4b2a', '6a2f2a', 'a9713f', 'c8975a'];
  var EYE = ['3a6ea5', '4f8a5b', 'a86b2d', '6b4a8a', '2f7f86', '4a2e1f', '6b4226', '44607a'];
  var BG = ['fdeee6', 'eef3ee', 'eef0f8', 'fbf3df', 'f6ecf4'];

  G.avatarStyle = function () { var s = G.settings && G.settings.avStyle; return !s || s === 'lo' ? 'lo' : prevStyle(); };
  G.avatar = function (o) {
    o = o || {};
    if ((o.style || G.avatarStyle()) !== 'lo') return prev.apply(this, arguments);
    var age = o.age == null ? 30 : o.age, f = o.g === 'f', seed = String(o.seed || 7) + (f ? 'f' : 'm');
    var si = o.skin != null ? Math.max(0, Math.min(5, Math.round(o.skin))) : 1, old = age >= 62;
    var key = [seed, age < 3 ? 0 : age < 13 ? 1 : age < 45 ? 2 : old ? 4 : 3, si, o.dead ? 1 : 0].join(':');
    if (cache[key]) return cache[key];
    var h = 0; for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    function pick(a, k) { return a[(h >>> k) % a.length]; }
    var out;
    try {
      out = window.LORELEI({
        seed: seed, backgroundColor: [pick(BG, 3)],
        hairVariant: age < 3 ? HAIR.baby : age < 13 ? (f ? HAIR.girl : HAIR.m) : old ? (f ? HAIR.oldf : HAIR.oldm) : f ? HAIR.f : HAIR.m,
        headVariant: age < 13 ? V([1]) : f ? V([1, 2]) : V([3, 4]),
        eyesVariant: V(f ? [1, 3, 5, 9, 12, 14] : [1, 3, 5, 9]), mouthVariant: ['happy01', 'happy02', 'happy07', 'happy08'],
        skinColor: [SKIN[si]], hairColor: [old ? pick(['b9b3ad', 'd8d3cc', '8f8984'], 5) : pick(HC, 7)], eyesColor: [si >= 4 ? '4a2e1f' : pick(EYE, 11)],
        mouthColor: [f && age >= 16 ? 'c0453f' : '8a4a3a'], beardProbability: 0, frecklesProbability: 0, earringsProbability: f && age >= 16 ? 60 : 0,
        hairAccessoriesProbability: f && age < 30 ? 30 : 0, glassesProbability: old ? 45 : 8
      });
    } catch (e) { return prev.apply(this, arguments); }
    if (o.dead) out = out.replace('<svg ', '<svg style="filter:grayscale(1);opacity:.75" ');
    if (n++ > 400) { cache = {}; n = 0; }
    return (cache[key] = out);
  };
})();
