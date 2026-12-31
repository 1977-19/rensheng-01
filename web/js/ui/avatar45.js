/* v3.0.77 全新原创头像：「国风手账」程序化 SVG 头像（代码绘制，不使用任何外部图片；
   借鉴小红书流行插画头像的风格语言——奶油底色、腮红妆感、发簪/蝴蝶结/星星发夹、圆窗远山构图——全部原创绘制，不复制具体图片或真人长相）
   同一人种子固定、长相稳定；随年龄变老（白发/皱纹/胡须/眼镜）；按性别、肤色、文化、职业、性格、贫富生成
   不同发型、服饰、配饰与背景场景。旧风格（动漫/写实/经典）仍可在设置里切换。 */
(function () {
  'use strict';
  var prevAvatar = G.avatar, prevOf = G.avatarOf, prevStyle = G.avatarStyle;
  var INK = '#43302a';
  var SKIN = ['#ffe7d2', '#fad8ba', '#efc096', '#d69e6e', '#ab7648', '#7a4e2e'];
  var SKIN_SH = ['#f3cdaa', '#eebc94', '#dda276', '#bc8554', '#8f5f33', '#5f3c20'];
  var SCENES = [
    { bg1: '#f7ead2', bg2: '#eed9b8', hill: '#c9d6b8', hill2: '#a8bf94', sun: '#e8a13c' },   // 春山
    { bg1: '#e8f0e4', bg2: '#d3e4cf', hill: '#9db98f', hill2: '#7ba06e', sun: '#f0c75e' },   // 夏荷
    { bg1: '#f9e8d8', bg2: '#f2d3b3', hill: '#d9a06b', hill2: '#bc7f4e', sun: '#d96f32' },   // 秋枫
    { bg1: '#e9edf2', bg2: '#d5dde8', hill: '#aebfd2', hill2: '#8ba3bc', sun: '#e8e2d2' },   // 冬雪
    { bg1: '#f6e3e0', bg2: '#eecfc9', hill: '#cfa3a0', hill2: '#b07f7d', sun: '#e07856' },   // 桃花
    { bg1: '#e6e2f0', bg2: '#d2cbe4', hill: '#a79bc4', hill2: '#8578ab', sun: '#f2d492' }    // 紫藤
  ];
  var CLOTH = ['#b3402f', '#2f5d50', '#31597f', '#7a4a7e', '#c07a2c', '#4a6b8a', '#8a3b4a', '#3e6b35', '#5b4a8a', '#946b2d', '#2e6e6a', '#a0522d'];
  var CLOTH2 = ['#e8dcc0', '#d9e2d0', '#d5dee8', '#e4d5e4', '#f0dfc2', '#d8e4e0'];
  var HAIR_D = ['#2b1d16', '#38251b', '#1f1512', '#46301f', '#33241e'];
  var HAIR_L = ['#8a5a33', '#b58143', '#d6b370', '#6e4026', '#a55728', '#4a312c'];
  function rng(seed) { var s = ((seed >>> 0) * 2654435761) >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function f1(n) { return Math.round(n * 10) / 10; }
  function P(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="' + (sw == null ? 1.9 : sw) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>'; }
  function C(x, y, r, fill, sw, extra) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (sw ? ' stroke="' + INK + '" stroke-width="' + sw + '"' : '') + (extra || '') + '/>'; }
  function E(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + fill + '"' + (extra || '') + '/>'; }

  function hairColor(r, si, age, cul, mix) {
    var east = ['cn', 'jp', 'kr', 'sg', 'th', 'in'].indexOf(cul) >= 0;
    var c = mix ? pick(r, ['#8a5a33', '#a8743e', '#9c4a26', '#c19a5b']) : (east || si >= 3) ? pick(r, HAIR_D) : pick(r, HAIR_D.concat(HAIR_L, HAIR_L));
    if (age >= 76) return '#efede8';
    if (age >= 63) return '#c4beb4';
    if (age >= 52 && r() < .5) return '#8d8478';
    return c;
  }

  /* 发型：同一人终身同款（种子决定），只随年龄变色/变稀 */
  var M_HAIR = ['side', 'crop', 'spiky', 'curly', 'slick', 'fringe'];
  var F_HAIR = ['long', 'bob', 'pony', 'bun', 'braid', 'wavy', 'twin', 'hime'];
  function hairBack(style, cx, cy, w, h, hc) {
    if (style === 'long' || style === 'hime') return P('M' + (cx - w - 2.5) + ' ' + (cy + h * 1.7) + ' C' + (cx - w - 8) + ' ' + (cy - h * 1.45) + ' ' + (cx + w + 8) + ' ' + (cy - h * 1.45) + ' ' + (cx + w + 2.5) + ' ' + (cy + h * 1.7) + ' Q' + cx + ' ' + (cy + h * 1.5) + ' ' + (cx - w - 2.5) + ' ' + (cy + h * 1.7) + 'Z', hc);
    if (style === 'wavy') return P('M' + (cx - w - 6) + ' ' + (cy + h * 1.5) + ' C' + (cx - w - 13) + ' ' + (cy - h * 1.45) + ' ' + (cx + w + 13) + ' ' + (cy - h * 1.45) + ' ' + (cx + w + 6) + ' ' + (cy + h * 1.5) + ' q-5 6 -10 0 q-5 6 -10 0 q-5 6 -10 0 q-5 6 -10 0 q-5 6 -10 0 Z', hc);
    if (style === 'bob') return P('M' + (cx - w - 6) + ' ' + (cy + h * .75) + ' C' + (cx - w - 10) + ' ' + (cy - h * 1.4) + ' ' + (cx + w + 10) + ' ' + (cy - h * 1.4) + ' ' + (cx + w + 6) + ' ' + (cy + h * .75) + ' Q' + cx + ' ' + (cy + h * .55) + ' ' + (cx - w - 6) + ' ' + (cy + h * .75) + 'Z', hc);
    if (style === 'pony') return P('M' + (cx + w - 3) + ' ' + (cy - h * .85) + ' C' + (cx + w + 17) + ' ' + (cy - h * .8) + ' ' + (cx + w + 13) + ' ' + (cy + h * 1.1) + ' ' + (cx + w + 4) + ' ' + (cy + h * 1.3) + ' C' + (cx + w + 8) + ' ' + (cy + h * .3) + ' ' + (cx + w + 2) + ' ' + (cy - h * .3) + ' ' + (cx + w - 3) + ' ' + (cy - h * .4) + 'Z', hc);
    if (style === 'braid') {
      var s = '', bx = cx + w + 3, by = cy - h * .1;
      for (var i = 0; i < 5; i++) s += E(bx + (i % 2 ? 2.4 : -1), by + i * 7.2, 5.4 - i * .45, 4.6 - i * .3, hc, ' stroke="' + INK + '" stroke-width="1.7"');
      s += P('M' + (bx - 2) + ' ' + (by + 36) + ' l3 7 l3 -7Z', '#b3402f', 1.4);
      return s;
    }
    if (style === 'twin') return P('M' + (cx - w - 2) + ' ' + (cy - h * .5) + ' c-13 2 -15 26 -7 34 c2 -10 5 -17 9 -20Z', hc) + P('M' + (cx + w + 2) + ' ' + (cy - h * .5) + ' c13 2 15 26 7 34 c-2 -10 -5 -17 -9 -20Z', hc);
    return '';
  }
  function hairFront(style, cx, cy, w, h, hc, age) {
    var top = cy - h * 1.28;
    if (style === 'bun') return C(cx, top + 2, 8, hc, 1.9) + P('M' + (cx - w - 1) + ' ' + (cy - h * .12) + ' C' + (cx - w - 2) + ' ' + top + ' ' + (cx + w + 2) + ' ' + top + ' ' + (cx + w + 1) + ' ' + (cy - h * .12) + ' C' + (cx + w * .55) + ' ' + (cy - h * .72) + ' ' + (cx - w * .55) + ' ' + (cy - h * .72) + ' ' + (cx - w - 1) + ' ' + (cy - h * .12) + 'Z', hc);
    if (style === 'crop') return P('M' + (cx - w - .5) + ' ' + (cy - h * .22) + ' C' + (cx - w - 1) + ' ' + (cy - h * 1.2) + ' ' + (cx + w + 1) + ' ' + (cy - h * 1.2) + ' ' + (cx + w + .5) + ' ' + (cy - h * .22) + ' C' + (cx + w * .55) + ' ' + (cy - h * .74) + ' ' + (cx - w * .55) + ' ' + (cy - h * .74) + ' ' + (cx - w - .5) + ' ' + (cy - h * .22) + 'Z', hc);
    if (style === 'spiky') {
      var s = 'M' + (cx - w - 1) + ' ' + (cy - h * .12), n = 7;
      for (var i = 0; i <= n; i++) { var x = cx - w + 2 * w * i / n; s += ' L' + f1(x - w / n * .5) + ' ' + f1(cy - h * 1.12 - (i % 2 ? 6.5 : 1) + Math.abs(i - n / 2) * 1.7); }
      return P(s + ' L' + (cx + w + 1) + ' ' + (cy - h * .12) + ' C' + (cx + w * .5) + ' ' + (cy - h * .58) + ' ' + (cx - w * .5) + ' ' + (cy - h * .58) + ' ' + (cx - w - 1) + ' ' + (cy - h * .12) + 'Z', hc);
    }
    if (style === 'curly') {
      var s2 = '';
      for (var j = 0; j < 9; j++) { var a = Math.PI * (1.04 + j * .92 / 8); s2 += C(cx + Math.cos(a) * (w - .5), cy - h * .28 + Math.sin(a) * (h - .5), 6.4, hc, 1.8); }
      return s2 + E(cx, cy - h * .86, w * .84, h * .34, hc);
    }
    if (style === 'slick') return P('M' + (cx - w - 1) + ' ' + (cy - h * .12) + ' C' + (cx - w - 2) + ' ' + (cy - h * 1.45) + ' ' + (cx + w + 2) + ' ' + (cy - h * 1.47) + ' ' + (cx + w + 1) + ' ' + (cy - h * .12) + ' C' + (cx + w * .7) + ' ' + (cy - h * .78) + ' ' + (cx - w * .7) + ' ' + (cy - h * .84) + ' ' + (cx - w - 1) + ' ' + (cy - h * .12) + 'Z', hc);
    if (style === 'fringe' || style === 'twin' || style === 'hime') return P('M' + (cx - w - 2) + ' ' + (cy - h * .02) + ' C' + (cx - w - 3) + ' ' + top + ' ' + (cx + w + 3) + ' ' + top + ' ' + (cx + w + 2) + ' ' + (cy - h * .02) + ' L' + (cx + w * .78) + ' ' + (cy - h * .34) + ' L' + (cx - w * .78) + ' ' + (cy - h * .34) + 'Z', hc);
    if (style === 'side') return P('M' + (cx - w - 1.5) + ' ' + (cy - h * .06) + ' C' + (cx - w - 3) + ' ' + top + ' ' + (cx + w + 3) + ' ' + (top - 1) + ' ' + (cx + w + 1.5) + ' ' + (cy - h * .06) + ' C' + (cx + w * .88) + ' ' + (cy - h * .58) + ' ' + (cx + w * .3) + ' ' + (cy - h * .66) + ' ' + (cx - w * .18) + ' ' + (cy - h * .52) + ' C' + (cx - w * .48) + ' ' + (cy - h * .7) + ' ' + (cx - w * .86) + ' ' + (cy - h * .56) + ' ' + (cx - w - 1.5) + ' ' + (cy - h * .06) + 'Z', hc);
    /* long / bob / pony / braid / wavy：中分或侧分刘海 */
    return P('M' + (cx - w - 1.5) + ' ' + (cy + h * .16) + ' C' + (cx - w - 3) + ' ' + top + ' ' + (cx + w + 3) + ' ' + top + ' ' + (cx + w + 1.5) + ' ' + (cy + h * .16) + ' C' + (cx + w * .72) + ' ' + (cy - h * .42) + ' ' + (cx + w * .22) + ' ' + (cy - h * .64) + ' ' + cx + ' ' + (cy - h * .8) + ' C' + (cx - w * .22) + ' ' + (cy - h * .64) + ' ' + (cx - w * .72) + ' ' + (cy - h * .42) + ' ' + (cx - w - 1.5) + ' ' + (cy + h * .16) + 'Z', hc);
  }

  function guofeng(o) {
    o = o || {};
    var seed = o.seed || 7, age = o.age || 0, g = o.g || 'm';
    var si = o.skin != null ? Math.max(0, Math.min(3, Math.round(o.skin))) : 1;
    var looks = o.looks == null ? 50 : o.looks, mood = o.happy == null ? 60 : o.happy;
    /* 身份随机流：只由种子决定，保证同一个人长相稳定 */
    var r = rng(seed * 13 + (g === 'f' ? 5 : 2));
    var scene = pick(r, SCENES), cloth = pick(r, CLOTH), cloth2 = pick(r, CLOTH2);
    var faceW = 20 + r() * 3.4, eyeGap = 8 + r() * 1.6, eyeSize = .9 + r() * .35;
    var browT = 1.5 + r() * .9, mole = r() < .3, moleSide = r() < .5 ? -1 : 1;
    var hairStyle = g === 'f' ? pick(r, age < 12 ? ['twin', 'pony', 'bob', 'braid'] : F_HAIR) : pick(r, age < 12 ? ['fringe', 'crop', 'spiky', 'side'] : M_HAIR);
    if (g === 'f' && age >= 62 && (hairStyle === 'twin' || hairStyle === 'pony')) hairStyle = 'bun';
    var hc = hairColor(r, si, age, o.cul, o.mix);
    var glassesSeed = r(), beardSeed = r(), earSeed = r(), hatSeed = r(), pinSeed = r();
    var skin = SKIN[si], shade = SKIN_SH[si];
    if (o.mix && (si === 0 || si >= 4)) { skin = SKIN[2]; shade = SKIN_SH[2]; }
    var baby = age < 3, kid = age < 12, old = age >= 60;
    var cx = 50, cy = baby ? 54 : kid ? 52 : 50, w = baby ? 25 : kid ? 23 : faceW, h = baby ? 24 : kid ? 24 : 25;
    var job = String(o.job || ''), rich = !!o.rich;
    var uniform = /警察|军|警官|士兵|消防|Police|Soldier|Officer/.test(job) ? '#33523f'
      : /医生|护士|Doctor|Nurse/.test(job) ? '#eef2ee'
      : /学生|Student/.test(job) || (age >= 6 && age < 18) ? '#31597f' : null;
    if (uniform) cloth = uniform;
    var uid = 'gf' + Math.abs(seed % 100000) + '_' + age + g;
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + scene.bg1 + '"/><stop offset="1" stop-color="' + scene.bg2 + '"/></linearGradient></defs>';
    s += '<rect width="100" height="100" fill="url(#' + uid + ')"/>';
    /* 背景：圆窗月亮 + 远山 + 梅枝 */
    s += C(76, 20, 11, scene.sun, 0, ' opacity=".85"');
    s += C(14, 62, 9, '#ffffff', 0, ' opacity=".28"') + C(90, 52, 6, '#ffffff', 0, ' opacity=".24"') + C(84, 84, 12, '#ffffff', 0, ' opacity=".18"');
    s += P('M-5 78 Q18 52 38 72 T82 68 T112 76 L112 104 L-5 104Z', scene.hill, 0, ' opacity=".75"');
    s += P('M-5 90 Q24 68 48 84 T112 86 L112 104 L-5 104Z', scene.hill2, 0, ' opacity=".8"');
    s += P('M2 4 C14 10 20 16 24 26', 'none', 2.2).replace(INK, '#6b4a35');
    [[8, 8], [15, 13], [21, 20], [12, 17], [25, 27]].forEach(function (q) {
      s += C(q[0], q[1], 2.6, '#e8909f', 0, ' opacity=".9"') + C(q[0], q[1], 1, '#f7d774', 0);
    });
    /* 身体与服饰 */
    var by = cy + h + (baby ? 1 : 4);
    s += P('M' + (cx - 36) + ' 104 C' + (cx - 34) + ' ' + (by + 7) + ' ' + (cx - 20) + ' ' + by + ' ' + cx + ' ' + by + ' C' + (cx + 20) + ' ' + by + ' ' + (cx + 34) + ' ' + (by + 7) + ' ' + (cx + 36) + ' 104Z', cloth);
    if (!baby) {
      /* 中式立领 + 盘扣 / 西装领 / 圆领，按种子与职业 */
      var collarKind = uniform === '#eef2ee' ? 2 : Math.floor(hatSeed * 3);
      if (collarKind === 0) { /* 立领盘扣 */
        s += P('M' + (cx - 8) + ' ' + (by + 1) + ' L' + (cx - 8) + ' ' + (by + 8) + ' Q' + cx + ' ' + (by + 11) + ' ' + (cx + 8) + ' ' + (by + 8) + ' L' + (cx + 8) + ' ' + (by + 1) + ' Q' + cx + ' ' + (by + 5) + ' ' + (cx - 8) + ' ' + (by + 1) + 'Z', cloth2, 1.6);
        s += P('M' + cx + ' ' + (by + 9) + ' L' + cx + ' 104', 'none', 1.6);
        [16, 26, 36].forEach(function (dy) { s += C(cx, by + dy, 1.7, '#e8c877', 1); });
      } else if (collarKind === 1) { /* 交领 */
        s += P('M' + (cx - 11) + ' ' + (by + 1) + ' L' + (cx + 4) + ' ' + (by + 15) + ' L' + (cx + 9) + ' ' + (by + 11) + ' L' + (cx - 4) + ' ' + (by + 1) + 'Z', cloth2, 1.6);
        s += P('M' + (cx + 11) + ' ' + (by + 1) + ' L' + (cx - 2) + ' ' + (by + 13) + ' L' + (cx - 7) + ' ' + (by + 9) + ' L' + (cx + 4) + ' ' + (by + 1) + 'Z', cloth, 1.6);
      } else {
        s += P('M' + (cx - 9) + ' ' + (by + 1) + ' L' + cx + ' ' + (by + 11) + ' L' + (cx + 9) + ' ' + (by + 1), '#ffffff', 1.7);
        if (rich || /总裁|董事长|经理|律师|CEO|Director|Lawyer/.test(job)) s += P('M' + (cx - 2.4) + ' ' + (by + 9) + ' L' + (cx + 2.4) + ' ' + (by + 9) + ' L' + (cx + 1.4) + ' ' + (by + 24) + ' L' + cx + ' ' + (by + 28) + ' L' + (cx - 1.4) + ' ' + (by + 24) + 'Z', '#8a2f2b', 1.3);
      }
      if (age >= 6 && age < 18) s += P('M' + (cx - 14) + ' ' + (by + 12) + ' q14 5 28 0', 'none', 2).replace(INK, '#e8c877'); /* 校服条纹 */
    }
    /* 脖子 */
    if (!baby) s += P('M' + (cx - 6) + ' ' + (cy + h - 5) + ' L' + (cx - 6) + ' ' + (by + 2) + ' Q' + cx + ' ' + (by + 6) + ' ' + (cx + 6) + ' ' + (by + 2) + ' L' + (cx + 6) + ' ' + (cy + h - 5), shade, 1.8);
    /* 后发 */
    if (!baby && g === 'f') s += hairBack(hairStyle, cx, cy, w, h, hc);
    /* 耳朵 + 耳饰 */
    s += E(cx - w + .5, cy + 1, 4.2, 5.6, skin, ' stroke="' + INK + '" stroke-width="1.8"') + E(cx + w - .5, cy + 1, 4.2, 5.6, skin, ' stroke="' + INK + '" stroke-width="1.8"');
    if (g === 'f' && age >= 15 && earSeed < .55) {
      var ec = rich ? '#7fb069' : '#e8c877';
      s += C(cx - w + .5, cy + 8.5, rich ? 2.2 : 1.7, ec, 1) + C(cx + w - .5, cy + 8.5, rich ? 2.2 : 1.7, ec, 1);
    }
    /* 脸 */
    s += P('M' + (cx - w) + ' ' + (cy - h * .15) + ' C' + (cx - w) + ' ' + (cy - h * 1.08) + ' ' + (cx + w) + ' ' + (cy - h * 1.08) + ' ' + (cx + w) + ' ' + (cy - h * .15) +
      ' C' + (cx + w) + ' ' + (cy + h * .62) + ' ' + (cx + w * .42) + ' ' + (cy + h) + ' ' + cx + ' ' + (cy + h) +
      ' C' + (cx - w * .42) + ' ' + (cy + h) + ' ' + (cx - w) + ' ' + (cy + h * .62) + ' ' + (cx - w) + ' ' + (cy - h * .15) + 'Z', skin);
    /* 前发 / 秃顶 / 发簪 */
    var bald = g === 'm' && age > 52 && beardSeed < .3;
    if (baby) s += P('M' + (cx - 2) + ' ' + (cy - h + 1) + ' c-1 -7 8 -9 8 -3 c0 3.4 -4.5 3.4 -4.5 0', 'none', 2).replace(INK, hc);
    else if (bald) s += P('M' + (cx - w - 1) + ' ' + (cy - h * .05) + ' C' + (cx - w - 2) + ' ' + (cy - h * .62) + ' ' + (cx - w * .6) + ' ' + (cy - h * .78) + ' ' + (cx - w * .48) + ' ' + (cy - h * .5) + 'Z', hc, 1.6) +
      P('M' + (cx + w + 1) + ' ' + (cy - h * .05) + ' C' + (cx + w + 2) + ' ' + (cy - h * .62) + ' ' + (cx + w * .6) + ' ' + (cy - h * .78) + ' ' + (cx + w * .48) + ' ' + (cy - h * .5) + 'Z', hc, 1.6);
    else s += hairFront(hairStyle, cx, cy, w, h, hc, age);
    if (g === 'f' && age >= 16 && (hairStyle === 'bun' || hairStyle === 'long') && pinSeed < .6) {
      s += P('M' + (cx + 6) + ' ' + (cy - h * 1.22) + ' L' + (cx + 19) + ' ' + (cy - h * 1.38), 'none', 2).replace(INK, '#b8913f') +
        C(cx + 19.5, cy - h * 1.39, 2.6, '#c9443a', 1.2) + C(cx + 17, cy - h * 1.28, 1.5, '#7fb069', 1);
    }
    if (g === 'f' && age >= 5 && age < 35 && pinSeed >= .7 && pinSeed < .9) s += P('M' + (cx - w * .52) + ' ' + (cy - h * .86) + ' l1.8 3.8 l4.2 .6 l-3 3 l.7 4.2 l-3.7 -2 l-3.7 2 l.7 -4.2 l-3 -3 l4.2 -.6Z', '#f2c94c', 1.2);
    if (kid && g === 'f' && !baby && pinSeed < .7) s += P('M' + (cx + w * .42) + ' ' + (cy - h * .8) + ' l6 -3.5 l1.2 7 l-7 -1.2Z', '#e86a7a', 1.4);
    /* 眉眼 */
    var ey = cy + (baby ? 4 : kid ? 3 : 2), ex = baby ? 9.5 : eyeGap;
    var sad = mood < 30, joy = mood >= 78, browC = age > 62 ? '#9e968e' : INK;
    if (!baby) {
      var bt = sad ? 2 : 0;
      s += P('M' + (cx - ex - 4.2) + ' ' + (ey - 7.4 + bt) + ' q4.2 ' + (sad ? -1 : -2.6) + ' 7.4 ' + (sad ? -2.6 : 0), 'none', browT).replace(INK, browC);
      s += P('M' + (cx + ex - 3.2) + ' ' + (ey - 7.4 - (sad ? 2.6 : 0) + bt) + ' q3.2 ' + (sad ? 1 : -2.6) + ' 7.4 ' + (sad ? 2.6 : 0), 'none', browT).replace(INK, browC);
    }
    if (joy && !baby) s += P('M' + (cx - ex - 3.2) + ' ' + (ey + 1) + ' q3.2 -4.2 6.4 0', 'none', 2.2) + P('M' + (cx + ex - 3.2) + ' ' + (ey + 1) + ' q3.2 -4.2 6.4 0', 'none', 2.2);
    else if (old && glassesSeed < .45) s += P('M' + (cx - ex - 2.8) + ' ' + ey + ' q2.8 2.2 5.6 0', 'none', 2.2) + P('M' + (cx + ex - 2.8) + ' ' + ey + ' q2.8 2.2 5.6 0', 'none', 2.2);
    else {
      var rx = (baby || kid ? 3.2 : 2.6) * eyeSize, ry = (baby || kid ? 3.9 : 3.2) * eyeSize;
      if (looks > 72) { rx += .3; ry += .45; }
      s += E(cx - ex, ey, rx, ry, '#fff', ' stroke="' + INK + '" stroke-width="1.1"') + E(cx + ex, ey, rx, ry, '#fff', ' stroke="' + INK + '" stroke-width="1.1"');
      var iris = o.mix ? pick(rng(seed * 31), ['#5d7f4a', '#4a7096', '#8a6a3a']) : '#3a2a20';
      s += E(cx - ex, ey + .3, rx * .62, ry * .68, iris) + E(cx + ex, ey + .3, rx * .62, ry * .68, iris);
      s += C(cx - ex + .9, ey - 1.1, rx * .34, '#fff') + C(cx + ex + .9, ey - 1.1, rx * .34, '#fff');
      if (g === 'f' && !kid) s += P('M' + (cx - ex - rx - .6) + ' ' + (ey - 2.2) + ' l-1.7 -1.3 M' + (cx + ex + rx + .6) + ' ' + (ey - 2.2) + ' l1.7 -1.3', 'none', 1.4);
      if (looks > 80 && g === 'f' && age >= 16 && age < 70) s += E(cx - ex, ey - ry - 1.6, rx + 1.2, 1.7, '#e8a0a8', ' opacity=".55"') + E(cx + ex, ey - ry - 1.6, rx + 1.2, 1.7, '#e8a0a8', ' opacity=".55"');
    }
    /* 眼镜 */
    if ((o.glasses || glassesSeed < .13 || (old && glassesSeed < .5)) && age >= 6) {
      var gf = rich ? '#b8913f' : INK;
      s += '<g fill="rgba(255,255,255,.16)" stroke="' + gf + '" stroke-width="1.8"><rect x="' + (cx - ex - 6.4) + '" y="' + (ey - 5.4) + '" width="12.8" height="10.8" rx="4.6"/><rect x="' + (cx + ex - 6.4) + '" y="' + (ey - 5.4) + '" width="12.8" height="10.8" rx="4.6"/></g>' +
        P('M' + (cx - ex + 6.4) + ' ' + ey + ' L' + (cx + ex - 6.4) + ' ' + ey, 'none', 1.6).replace(INK, gf);
    }
    /* 腮红 / 痣 / 雀斑 */
    if (kid || baby || joy || (g === 'f' && age < 70)) s += E(cx - ex - 4.4, ey + 7.2, 4.4, 2.5, '#ef8f87', ' opacity=".42"') + E(cx + ex + 4.4, ey + 7.2, 4.4, 2.5, '#ef8f87', ' opacity=".42"');
    if (mole && !baby) s += C(cx + moleSide * (ex + 3.4), ey + 9.6, .95, '#5a4030', 0);
    if (o.mix && age >= 4 && age < 55) for (var fk = 0; fk < 6; fk++) s += C(cx + (fk < 3 ? -1 : 1) * (ex + .8 + (fk % 3) * 2.5), ey + 7 + (fk % 2) * 1.7, .75, '#b9784f', 0);
    /* 鼻子 */
    s += P('M' + (cx - .5) + ' ' + (ey + 5) + ' q1.7 1.9 -.2 3.2', 'none', 1.5).replace(INK, '#a0684a');
    /* 嘴 */
    var my = ey + (baby ? 11.4 : 13);
    if (joy) s += P('M' + (cx - 5.2) + ' ' + my + ' Q' + cx + ' ' + (my + 7.4) + ' ' + (cx + 5.2) + ' ' + my + ' Z', '#b9433f', 1.7) + E(cx, my + 3.6, 2.7, 1.5, '#f08a8a');
    else if (sad) s += P('M' + (cx - 4.2) + ' ' + (my + 2.6) + ' Q' + cx + ' ' + (my - 1.6) + ' ' + (cx + 4.2) + ' ' + (my + 2.6), 'none', 2);
    else if (g === 'f' && age >= 15 && age < 78) s += P('M' + (cx - 3.9) + ' ' + my + ' Q' + cx + ' ' + (my + 3.9) + ' ' + (cx + 3.9) + ' ' + my + ' Q' + cx + ' ' + (my - .9) + ' ' + (cx - 3.9) + ' ' + my + 'Z', looks > 65 ? '#c93a44' : '#d2544c', 1.3);
    else s += P('M' + (cx - 3.9) + ' ' + my + ' Q' + cx + ' ' + (my + 3.4) + ' ' + (cx + 3.9) + ' ' + my, 'none', 2);
    if (baby && pinSeed < .45) s += C(cx, my + 2.2, 3.4, '#8fc7e8', 1.5) + C(cx, my + 2.2, 1.3, '#fff');
    /* 年龄痕迹与胡须 */
    if (age > 54) s += P('M' + (cx - ex - 7.4) + ' ' + (ey + 1) + ' l-2.6 1.6 M' + (cx + ex + 7.4) + ' ' + (ey + 1) + ' l2.6 1.6 M' + (cx - 7.4) + ' ' + (cy - h * .54) + ' q7.4 -1.6 14.8 0', 'none', 1.15).replace(INK, '#b0806a');
    if (age > 67) s += P('M' + (cx - 9.4) + ' ' + (my - 3.4) + ' q-1.2 3.4 1 5.6 M' + (cx + 9.4) + ' ' + (my - 3.4) + ' q1.2 3.4 -1 5.6', 'none', 1.15).replace(INK, '#b0806a');
    if (g === 'm' && age >= 26 && beardSeed >= .3 && beardSeed < .52) {
      s += P('M' + (cx - w + 4.4) + ' ' + (cy + h * .34) + ' Q' + (cx - w + 6.4) + ' ' + (cy + h + (old ? 9 : 4.4)) + ' ' + cx + ' ' + (cy + h + (old ? 10 : 3.4)) + ' Q' + (cx + w - 6.4) + ' ' + (cy + h + (old ? 9 : 4.4)) + ' ' + (cx + w - 4.4) + ' ' + (cy + h * .34) + ' Q' + cx + ' ' + (my + 9.5) + ' ' + (cx - w + 4.4) + ' ' + (cy + h * .34) + 'Z', hc, 1.7);
      s += P('M' + (cx - 3.9) + ' ' + my + ' Q' + cx + ' ' + (my + 3.4) + ' ' + (cx + 3.9) + ' ' + my, 'none', 2);
    }
    if (o.dead) s += '<rect width="100" height="100" fill="#8a8580" opacity=".48"/>';
    s += '</svg>';
    return s;
  }

  /* v3.0.77 起全员默认换国风手账头像（只迁移一次，之后尊重用户在设置里的选择） */
  var ls45 = G.loadSettings;
  if (ls45) G.loadSettings = function () {
    var r = ls45.apply(this, arguments), st = G.settings;
    if (st && !st.av45) { st.av45 = 1; st.avStyle = 'guofeng'; try { G.saveSettings(); } catch (e) { } }
    return r;
  };
  G.avatarStyle = function () {
    var s = G.settings && G.settings.avStyle;
    return (s === 'anime' || s === 'real' || s === 'classic') ? s : 'guofeng';
  };
  G.avatar = function (o) {
    o = o || {};
    var st = o.style || G.avatarStyle();
    if (st !== 'guofeng') return prevAvatar.apply(this, arguments);
    try { return guofeng(o); } catch (e) { return prevAvatar.apply(this, arguments); }
  };
  /* avatarOf 补传职业/贫富/性格，让所有人物（主角/家人/NPC/居民）都有贴合身份的头像 */
  G.avatarOf = function (x) {
    var S = G.S;
    if (G.avatarStyle() !== 'guofeng') return prevOf.apply(this, arguments);
    if (!x || (S && x === S.p)) {
      var p = S.p;
      return guofeng({ seed: G.hash(p.name + p.birthYear), age: p.age, g: p.g, looks: p.st.looks,
        skin: p.skin != null ? p.skin : (p.skin = G.N.skinFor(p.country)), happy: p.st.happy,
        cul: p.cul || p.country, glasses: p.ill.some(function (i) { return i.id === 'myopia'; }),
        dead: S.dead, mix: !!(p.flags && p.flags.mixed),
        job: G.title ? G.title() : '', rich: G.netWorth && G.netWorth() > G.$(1000000) });
    }
    return guofeng({ seed: x.av, age: G.N.age(x), g: x.g, looks: x.looks, skin: x.skin,
      happy: 50 + (x.aff || 0) / 2, cul: x.c, dead: !x.alive, mix: !!x.mixed,
      job: x.job || '', rich: (x.wealth || 0) > G.$(1000000) });
  };
})();
