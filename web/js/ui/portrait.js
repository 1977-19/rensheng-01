/* "国风混血" portraits, drawn here as plain SVG: many eye colours and eye shapes, different face shapes,
   brows, lips, hair and hair ornaments. The same seed always gives the same person, who only ages. */
(function () {
  'use strict';
  var prev = G.avatar, prevStyle = G.avatarStyle, uid = 0;

  function rng(seed) { var s = (seed >>> 0) || 1; var f = function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; f(); f(); f(); return f; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function blend(a, b, t) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join(''); }

  // six skin tones: [face, shade, blush, lip]
  var SKIN = [
    ['#fde6d6', '#eec3ac', '#f2918c', '#cf5a5c'], ['#f9dcc3', '#e6b597', '#ee8a80', '#c65352'], ['#f0c9a2', '#d8a27a', '#e07a68', '#b84a44'],
    ['#d69f74', '#ba7f56', '#c4604c', '#a0433c'], ['#a96f4b', '#8c5537', '#a4463a', '#86332f'], ['#74482f', '#5c3521', '#8a352c', '#6e2a28']];
  var EYE = ['#3a2115', '#5a3318', '#9a5f1c', '#b07c22', '#6f6a2c', '#2f7a58', '#4f8f86', '#4a6f98', '#2d78ac', '#6b7c8c', '#6a5490', '#8a4a2a'];
  var HAIR = ['#1b1514', '#1b1514', '#2b1d19', '#3d261b', '#5a3422', '#6d2f22', '#87562e', '#a67c48', '#bd9a5c', '#2b2233', '#1a2030', '#8f4a2c'];
  var ROBE = ['#b8332a', '#2f4a63', '#e7ecec', '#b79ac0', '#4f7d66', '#24232a', '#7a2f4d', '#35588a', '#d98c7a', '#e8d9b5', '#5f9ea0', '#8c6a43'];
  var BG = [['#f6ead3', '#c9b48c'], ['#e9f0ea', '#9fbcaa'], ['#f8e7e4', '#dca9a4'], ['#e8edf4', '#a3b5cd'], ['#f1eaf3', '#bfa9c9'], ['#fbf0dc', '#d9b87a']];

  var FACE_F = [
    'M29.5 41 C29.5 24 38 18 50 18 C62 18 70.5 24 70.5 41 C70.5 55 64.5 65 57.5 71 C54.5 73.6 52.3 74.6 50 74.6 C47.7 74.6 45.5 73.6 42.5 71 C35.5 65 29.5 55 29.5 41 Z',
    'M29.5 41 C29.5 24 38 18 50 18 C62 18 70.5 24 70.5 41 C70.5 58 63 73.6 50 74 C37 73.6 29.5 58 29.5 41 Z',
    'M28.8 42 C28.8 24 38 18 50 18 C62 18 71.2 24 71.2 42 C71.2 60 62 72.6 50 72.8 C38 72.6 28.8 60 28.8 42 Z'];
  var FACE_M = [
    'M29 41 C29 24 38 18 50 18 C62 18 71 24 71 41 C71 56 68 64 61.5 70.5 C57.5 74.6 54 76 50 76 C46 76 42.5 74.6 38.5 70.5 C32 64 29 56 29 41 Z',
    'M29 40 C29 24 38 18 50 18 C62 18 71 24 71 40 C71 55 66.5 66 59 72.5 C55.5 75.3 52.5 76 50 76 C47.5 76 44.5 75.3 41 72.5 C33.5 66 29 55 29 40 Z',
    'M28.5 41 C28.5 24 38 18 50 18 C62 18 71.5 24 71.5 41 C71.5 56 70 66 62 72 C58 75 54 75.6 50 75.6 C46 75.6 42 75 38 72 C30 66 28.5 56 28.5 41 Z'];
  // eyes are drawn for the left side (outer corner at -x) and mirrored: [opening, upper lid, iris radius]
  var EYES = {
    xing: ['M-5.8 .5 C-4.2 -3.6 3 -4 5.4 .6 C3 3.4 -2.8 3.6 -5.8 .5 Z', 'M-6 .7 C-4.2 -3.8 3 -4.3 5.6 .5', 3],
    tao: ['M-6 -.4 C-4 -3.6 3 -3.6 5.4 1 C3 3.2 -2.8 3.6 -6 -.4 Z', 'M-6.2 -.4 C-4 -3.9 3 -3.9 5.6 1', 2.95],
    feng: ['M-6.4 -1.6 C-3 -3.6 3 -3 5.4 1 C2 2.8 -3.2 2.2 -6.4 -1.6 Z', 'M-6.8 -2 C-3.2 -3.9 3 -3.3 5.6 .9', 2.55],
    yuan: ['M-5.3 .3 C-4.6 -4.4 3.8 -4.6 5.2 .4 C3.8 4.2 -3.8 4.2 -5.3 .3 Z', 'M-5.6 .2 C-4.6 -4.7 3.8 -4.9 5.4 .3', 3.25],
    shen: ['M-5.9 .4 C-4 -3 2.8 -3.6 5.5 .6 C3.2 3 -3 3.2 -5.9 .4 Z', 'M-6.1 .5 C-4 -3.3 2.8 -3.9 5.7 .5', 2.85]
  };
  var BROW_F = [['M-6.4 -6.6 C-3 -9.4 2 -9 5 -7.2', 1.05], ['M-6.8 -6.2 C-2 -8.8 2 -8 5.4 -6.6', .85], ['M-6.4 -7.8 C-2 -8.4 2 -8 5 -7.2', 1.1], ['M-6.8 -6.8 C-3.4 -10.2 0 -9.6 5 -7', .95]];
  var BROW_M = [['M-7.6 -8.8 C-3 -9.6 2 -8.2 5.6 -6.4', 1.9], ['M-7 -7.6 C-3 -8.8 2 -8.4 5.4 -7', 2.1], ['M-7.2 -7.4 L5.2 -7.2', 2], ['M-7.4 -7 C-3 -10.4 1 -9.4 5.6 -6.8', 1.7]];

  function path(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function line(d, col, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function circ(x, y, r, fill, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function ell(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function flower(x, y, r, col, core) { var s = ''; for (var i = 0; i < 5; i++) { var a = i * 1.2566 - 1.5708; s += circ((x + Math.cos(a) * r).toFixed(1), (y + Math.sin(a) * r).toFixed(1), (r * .72).toFixed(1), col); } return s + circ(x, y, (r * .55).toFixed(1), core || '#f6d365'); }

  /* ---------- hair: returns [behind the head, over the face] ---------- */
  function hairF(st, c, hi, orn) {
    var back = '', front = '', shine = line('M37 22 C42 18 49 17 55 18', hi, 1.6, ' opacity=".55"');
    var bangsSide = path('M28.6 47 C27 24 39 13.5 52 13.8 C65 14 73 24 71.6 47 C69.5 37 66 29 59.5 24.5 C53 33.5 41 38.5 31.5 37.5 C30 40.5 29 43.5 28.6 47 Z', c);
    var bangsPart = path('M50 14 C37 14.5 28 25 28.6 49 C31.5 36 40 31.5 50 20.5 C60 31.5 68.5 36 71.4 49 C72 25 63 14.5 50 14 Z', c);
    var bangsFull = path('M29 43 C27.5 22 39 13.5 50 13.5 C61 13.5 72.5 22 71 43 C69 36 66 33.5 63 33 C62 34.5 60 35 58 33.5 C56 35.5 52 35.5 50 33.8 C47.5 35.8 44 35.5 42 33.5 C40 35 37.5 34.8 36.5 33 C33 34 30.5 37 29 43 Z', c);
    var bangsAir = path('M29 45 C28 23 39 13.8 50 13.8 C61 13.8 72 23 71 45 C69 34 66 29 62 26.5 C62 31 60.5 34 58.5 36 C58.5 31 57 27.5 54.5 25.5 C53 31 50 34.5 46.5 36.5 C47.5 32 46.5 28 45 26 C41 31 37 33 33 33.5 C31 36.5 29.8 40 29 45 Z', c);
    var long = path('M27 42 C24.5 20 37 10.5 50 10.5 C63 10.5 75.5 20 73 42 C74 60 76 76 80 92 C72 97 63 95 60 86 L40 86 C37 95 28 97 20 92 C24 76 26 60 27 42 Z', c);
    if (st === 'long') { back = long; front = bangsSide + path('M29.2 40 C28 54 30 68 33.5 76 C28 72 26.5 60 27.5 44 Z', c) + path('M70.8 40 C72 54 70 68 66.5 76 C72 72 73.5 60 72.5 44 Z', c); }
    else if (st === 'wave') { back = path('M26.5 40 C23 19 37 10 50 10 C63 10 77 19 73.5 40 C80 48 72 54 78 62 C84 70 74 75 80 83 C85 91 72 96 65 90 C62 87 62 84 60 82 L40 82 C38 84 38 87 35 90 C28 96 15 91 20 83 C26 75 16 70 22 62 C28 54 20 48 26.5 40 Z', c); front = bangsPart + line('M30 42 C26 52 34 57 29.5 66', c, 3.2) + line('M70 42 C74 52 66 57 70.5 66', c, 3.2); }
    else if (st === 'pony') { back = path('M28 42 C25 20 38 11 50 11 C62 11 75 20 72 42 L70 56 L30 56 Z', c) + path('M60 15 C76 3 92 16 88 38 C85 54 82 66 91 80 C77 82 68 68 72 52 C75 38 72 26 62 22 Z', c) + line('M76 22 C86 34 76 56 82 72', hi, 1, ' opacity=".5"'); front = bangsAir + ell(65.5, 16.5, 4.6, 3.4, orn, ' transform="rotate(35 65.5 16.5)"'); }
    else if (st === 'huan') { back = line('M40 17 C24 22 20 2 35 3 C47 4 46 14 44 17', c, 5.4) + line('M60 17 C76 22 80 2 65 3 C53 4 54 14 56 17', c, 5.4) + path('M27.5 42 C25 20 38 11 50 11 C62 11 75 20 72.5 42 L74 80 C68 84 64 80 63 72 L37 72 C36 80 32 84 26 80 Z', c); front = bangsAir + circ(39, 16, 2.6, orn) + circ(61, 16, 2.6, orn) + line('M38 17 C33 24 31 30 27 33', orn, 1.3) + line('M62 17 C67 24 69 30 73 33', orn, 1.3); }
    else if (st === 'bun') { back = ell(50, 9.5, 13, 8.5, c) + ell(50, 8.5, 8, 4, hi, ' opacity=".25"') + path('M28 42 C25 20 38 11 50 11 C62 11 75 20 72 42 C72 56 70 62 66 66 L34 66 C30 62 28 56 28 42 Z', c); front = bangsPart + line('M31 8 L68 13', '#d7b45c', 1.3) + flower(30, 8.5, 2.6, orn) + line('M30 11 L29 22', '#d7b45c', .7) + circ(29, 23.5, 1.5, orn) + line('M33 11.5 L33.5 19', '#d7b45c', .7) + circ(33.6, 20.5, 1.2, '#d7b45c'); }
    else if (st === 'bob') { back = path('M26.5 44 C23.5 19 37 10.5 50 10.5 C63 10.5 76.5 19 73.5 44 C73 56 75 64 76 69 C69 74 63 71 62 64 L38 64 C37 71 31 74 24 69 C25 64 27 56 26.5 44 Z', c); front = bangsFull; }
    else if (st === 'braid') { back = long; var b = ''; for (var i = 0; i < 6; i++) b += ell(69 + i * .7, 62 + i * 6.2, 5.2 - i * .45, 4.4, c, ' transform="rotate(' + (i % 2 ? 28 : -28) + ' ' + (69 + i * .7) + ' ' + (62 + i * 6.2) + ')"') + line('M' + (66 + i * .9) + ' ' + (62 + i * 6.2) + ' Q' + (70 + i * .7) + ' ' + (64 + i * 6.2) + ' ' + (72 + i * .5) + ' ' + (60.5 + i * 6.2), hi, .7, ' opacity=".55"'); front = bangsSide + b + ell(73.4, 97, 3, 2.2, orn); }
    else if (st === 'kids') { back = circ(30, 17, 9, c) + circ(70, 17, 9, c) + path('M28 42 C25 20 38 12 50 12 C62 12 75 20 72 42 L71 58 L29 58 Z', c); front = bangsFull + circ(31, 24, 2.4, orn) + circ(69, 24, 2.4, orn); }
    else if (st === 'baby') { front = line('M47 19 C47 12 54 12 55 17', c, 2.2) + path('M32 34 C34 20 44 17.6 50 17.6 C58 17.6 66 21 68 34 C60 27 40 27 32 34 Z', c, ' opacity=".55"'); shine = ''; }
    else { back = long; front = bangsFull + path('M29.6 38 L28.6 63 L36 63 C33 54 32.5 45 33 36 Z', c) + path('M70.4 38 L71.4 63 L64 63 C67 54 67.5 45 67 36 Z', c); } // hime cut
    return [back, front + shine];
  }
  function hairM(st, c, hi, orn) {
    var back = '', front = '', shine = line('M39 20 C44 16.5 52 16 58 17.5', hi, 1.5, ' opacity=".5"');
    if (st === 'sui') front = path('M28.6 45 C25 24 37 12 52 12 C68 12 76 23 71.6 45 C70 36 68.5 32 66.5 29 L63.5 35 L59 27 L53.5 34 L48 26.5 L41.5 34 L37 29.5 C33 32 30 37 28.6 45 Z', c) + path('M33 22 C38 10 52 7 62 13 C55 12 50 14 47 17 Z', c);
    else if (st === 'slick') front = path('M29 42 C26.5 22 37 11.5 51 11.5 C66 11.5 73.5 23 71 42 C69.5 31 66 25.5 60 24 C52 22 40 23.5 34.5 28 C31.5 31 30 36 29 42 Z', c) + line('M36 25 C42 17 52 15 62 18', hi, .9, ' opacity=".55"');
    else if (st === 'part') front = path('M46 17 C35 15.5 27 25 28.5 48 C31 37 40 33 47 21 C54 31 67 34 71.5 48 C74 24 62 13.5 46 17 Z', c);
    else if (st === 'curl') { var s = ''; [[33, 31, 7], [36, 22, 8], [45, 17, 8.5], [56, 17, 8.5], [64, 22, 8], [68, 32, 6.5], [41, 26, 6], [52, 24, 6.5], [61, 28, 5.5]].forEach(function (q) { s += circ(q[0], q[1], q[2], c); }); front = s + line('M40 18 q4 -3 7 0 M54 17 q4 -3 7 1', hi, .9, ' opacity=".5"'); shine = ''; }
    else if (st === 'crew') front = path('M29.5 40 C28.5 23 38 16 50 16 C62 16 71.5 23 70.5 40 C68 29 62 26.5 50 26.5 C38 26.5 32 29 29.5 40 Z', c, ' opacity=".86"');
    else if (st === 'guan') { back = ell(50, 9, 7.5, 7, c) + path('M29 40 C27 22 38 14 50 14 C62 14 73 22 71 40 L71 52 L29 52 Z', c); front = path('M29 42 C27.5 23 38 15 50 15 C62 15 72.5 23 71 42 C68 30 60 24.5 50 24 C40 24.5 32 30 29 42 Z', c) + path('M43 13.5 L45 6.5 L48 10 L50 4.5 L52 10 L55 6.5 L57 13.5 Z', '#8fc0a4', ' stroke="#3f7460" stroke-width=".7"') + line('M39 11 L62 11', '#c9a24a', 1.4) + circ(50, 11.4, 1.3, orn) + line('M30 37 C27 48 29 56 30.5 62', c, 1.6) + line('M70 37 C73 48 71 56 69.5 62', c, 1.6); }
    else if (st === 'halfup') { back = ell(50, 10, 8.5, 6.5, c) + path('M27 42 C25 21 38 12 50 12 C62 12 75 21 73 42 C74 58 75 70 79 84 C70 90 63 86 62 76 L38 76 C37 86 30 90 21 84 C25 70 26 58 27 42 Z', c); front = path('M50 15 C37 15.5 28.5 26 28.8 48 C32 34 41 29 50 20 C59 29 68 34 71.2 48 C71.5 26 63 15.5 50 15 Z', c) + line('M41 13 L59 13', orn, 2.2); }
    else if (st === 'recede') { front = path('M29 44 C27 30 31 22 38 20 C35 26 34 30 34.5 36 C32 37 30 40 29 44 Z', c) + path('M71 44 C73 30 69 22 62 20 C65 26 66 30 65.5 36 C68 37 70 40 71 44 Z', c) + line('M41 18.6 C46 16.4 55 16.4 60 18.6', c, 2.4, ' opacity=".8"'); shine = ''; }
    else if (st === 'baby') { front = line('M47 19 C47 12 54 12 55 17', c, 2.2) + path('M32 33 C34 20 44 17.6 50 17.6 C58 17.6 66 21 68 33 C60 26 40 26 32 33 Z', c, ' opacity=".55"'); shine = ''; }
    else front = path('M28.6 44 C26 24 37 13 50 13 C64 13 74 23 71.4 44 C69 34 67 31 63 30 C55 34 43 33 36 29 C32 32 29.5 37 28.6 44 Z', c);
    return [back, front + shine];
  }

  /* ---------- clothes ---------- */
  function clothes(kind, c, trim, f, r) {
    var body = path('M14 100 C16 85 29 80.5 42 77.5 L50 80 L58 77.5 C71 80.5 84 85 86 100 Z', c), edge = blend(c, '#000000', .28), s = body;
    if (kind === 'hanfu') s += path('M42 77.5 L38.5 79 L53 100 L61 100 Z', trim) + path('M58 77.5 L61.5 79 L44 100 L37 100 L52 84 Z', trim) + line('M59 78.5 L40 100', blend(trim, '#000000', .25), .8) + line('M41.5 78 L47 86', blend(trim, '#000000', .25), .8);
    else if (kind === 'qipao') s += path('M42.6 74 C46 78.5 54 78.5 57.4 74 L58 80 C53 84 47 84 42 80 Z', c, ' stroke="' + trim + '" stroke-width="1.1"') + line('M50 82 C58 84 66 90 71 97', trim, 1.1) + circ(52, 83.6, 1.3, trim) + circ(60, 87.4, 1.3, trim) + circ(66.5, 92, 1.3, trim);
    else if (kind === 'suit') s += path('M42 77.5 L50 96 L58 77.5 L50 80 Z', '#f6f4ef') + path('M48.4 80.5 L51.6 80.5 L53 93 L50 96 L47 93 Z', trim) + line('M41 78.5 L48.5 100', edge, 1.4) + line('M59 78.5 L51.5 100', edge, 1.4);
    else if (kind === 'yuanling') s += line('M41 78.5 C44 85 56 85 59 78.5', trim, 2.6) + line('M56 83.5 L67 100', trim, 1.4) + circ(58, 85.6, 1.4, trim);
    else if (kind === 'vneck') s += path('M43 77.8 L50 89 L57 77.8 L50 80 Z', '#fbf7f0') + line('M42 78 L50 90 L58 78', trim, 1.6);
    else s += line('M42 78.4 C45 83 55 83 58 78.4', edge, 2.2);
    // a sprig of embroidery on the shoulder
    if ((kind === 'hanfu' || kind === 'qipao' || kind === 'yuanling') && r() < .7) { var x = r() < .5 ? 27 : 73; s += line('M' + (x - 4) + ' 99 Q' + x + ' 93 ' + (x + 3) + ' 89', blend(trim, c, .35), .8) + flower(x + 3, 89.5, 1.8, f ? '#f3b6c0' : blend(trim, '#ffffff', .3)) + flower(x - 1.5, 94.5, 1.4, f ? '#f7d0d6' : trim); }
    return s;
  }

  function background(r, bg) {
    var k = Math.floor(r() * 4), a = bg[0], b = bg[1], s = '<rect x="0" y="0" width="100" height="100" fill="' + a + '"/>';
    if (k === 0) s += circ(76, 24, 13, '#fffaf0', ' opacity=".9"') + path('M0 82 L18 66 L30 76 L46 62 L66 78 L80 68 L100 80 L100 100 L0 100 Z', b, ' opacity=".45"');
    else if (k === 1) { s += line('M2 34 C16 30 20 18 34 14 M16 28 L18 18 M24 22 L34 26', '#6b4a36', 1.3, ' opacity=".55"'); [[18, 17], [34, 14], [35, 27], [8, 33]].forEach(function (q) { s += flower(q[0], q[1], 2.3, '#e8808f'); }); }
    else if (k === 2) s += circ(50, 44, 40, 'none', ' stroke="' + b + '" stroke-width="2.2" opacity=".55"') + circ(50, 44, 35, '#fffaf0', ' opacity=".35"');
    else [[12, 22], [84, 30], [78, 70]].forEach(function (q) { s += line('M' + q[0] + ' ' + q[1] + ' c-2 -5 6 -7 7 -2 c5 -3 9 3 4 5 l-12 0 c-4 0 -3 -4 1 -3', b, 1.1, ' opacity=".7"'); });
    return s;
  }

  function draw(o) {
    var age = o.age == null ? 30 : o.age, f = (o.g || 'm') === 'f', seed = (o.seed || 7) * 2654435761 + (f ? 977 : 13);
    var r = rng(seed), pick = function (a) { return a[Math.floor(r() * a.length)]; };
    var si = o.skin != null ? Math.max(0, Math.min(5, Math.round(o.skin))) : 1, sk = SKIN[si], mood = o.happy == null ? 60 : o.happy;
    var baby = age < 3, kid = age < 13, young = age >= 16 && age < 45, old = age >= 62, mid = age >= 45;
    // the traits that stay with a person for life
    var faceI = Math.floor(r() * 3), eyeKey = pick(f ? ['xing', 'tao', 'feng', 'yuan', 'shen', 'xing', 'tao'] : ['feng', 'shen', 'shen', 'xing', 'tao']);
    var iris = pick(EYE), browI = Math.floor(r() * 4), lipW = .9 + r() * .22, noseT = Math.floor(r() * 3);
    var hairBase = HAIR[Math.floor(r() * HAIR.length)], robe = pick(ROBE), trim = pick(['#d7b45c', '#f4efe6', '#8a1f24', '#2b3a55', '#efd9a0']);
    var styleF = pick(['long', 'long', 'wave', 'wave', 'pony', 'huan', 'bun', 'bob', 'braid', 'hime']);
    var styleM = pick(['sui', 'sui', 'slick', 'part', 'curl', 'crew', 'guan', 'halfup', 'side']);
    var orn = pick(['#c0392b', '#d98ba0', '#7fb2a0', '#d7b45c', '#8a6ab0']);
    var mixFreckle = r() < .14, mole = r() < .12, glassR = r(), decoR = r(), earR = r(), beardR = r();
    if (robe === trim) trim = '#d7b45c';

    var hc = hairBase;
    if (age >= 75) hc = '#e6e3de'; else if (old) hc = '#b7b2ac'; else if (mid && age >= 52) hc = blend(hairBase, '#a8a29c', Math.min(.6, (age - 50) / 18));
    var hi = blend(hc, '#ffffff', .38);
    var style = baby ? 'baby' : kid ? (f ? 'kids' : pick(['sui', 'side', 'curl'])) : f ? (old ? 'bun' : styleF) : (old ? pick(['recede', 'slick', 'guan', 'side']) : styleM);
    var hr = f ? hairF(style, hc, hi, orn) : hairM(style, hc, hi, orn);

    var s = background(r, pick(BG));
    s += hr[0];
    // neck, then clothes, then ears and face
    s += path('M43 64 L43 79 C45 84 55 84 57 79 L57 64 Z', sk[0]) + path('M43 68 C46 75 54 75 57 68 L57 73 C54 78.5 46 78.5 43 73 Z', sk[1], ' opacity=".55"');
    var kind = baby ? 'round' : kid ? pick(['hanfu', 'round', 'yuanling']) : o.rich || (age >= 22 && r() < .25) ? (f ? 'qipao' : 'suit') : pick(f ? ['hanfu', 'hanfu', 'qipao', 'vneck', 'round'] : ['hanfu', 'yuanling', 'suit', 'vneck', 'round']);
    s += clothes(kind, robe, trim, f, r);
    s += ell(30, 50, 3.4, 5, sk[0]) + ell(70, 50, 3.4, 5, sk[0]) + line('M30.6 48 q-2 2 0 4.4 M69.4 48 q2 2 0 4.4', sk[1], .8);
    var face = (f || kid) ? FACE_F[kid ? 2 : faceI] : FACE_M[faceI];
    s += path(face, sk[0]);
    s += ell(30, 50, .1, .1, 'none');
    if (young || kid) s += ell(50, 29, 9, 4, '#ffffff', ' opacity=".18"');
    s += ell(36.5, 57.5, 5, 2.8, sk[2], ' opacity="' + (kid ? .34 : f ? .26 : .1) + '"') + ell(63.5, 57.5, 5, 2.8, sk[2], ' opacity="' + (kid ? .34 : f ? .26 : .1) + '"');

    // eyes and brows
    var ey = EYES[kid ? 'yuan' : eyeKey], sc = baby ? 1.02 : kid ? 1.08 : f ? 1.03 : .92, ex = 9.3;
    var lid = blend(hc === '#e6e3de' ? '#77716c' : hairBase, '#140c0a', .55), brow = old ? '#a39d96' : blend(hairBase, '#1c1210', .25);
    var br = f || kid ? BROW_F[browI] : BROW_M[browI];
    [-1, 1].forEach(function (side) {
      var id = 'pc' + (++uid), m = 'translate(' + (50 + side * ex) + ' 48) scale(' + (-side * sc) + ' ' + sc + ')';
      s += '<g transform="' + m + '">';
      if (f && !kid && !old) s += path('M-6.6 -.6 C-5 -6.4 2.6 -6.6 5.4 -1 C2 -3.6 -3 -3.4 -6.6 -.6 Z', sk[2], ' opacity=".3"');
      if (o.dead) s += line('M-5.6 0 C-2 3 2 3 5.2 0', lid, 1.3);
      else {
        s += '<clipPath id="' + id + '">' + path(ey[0], '#000') + '</clipPath>' + path(ey[0], '#fffdfb') +
          '<g clip-path="url(#' + id + ')">' + circ(.1, -.1, ey[2], blend(iris, '#120a08', .34)) + circ(.1, .25, ey[2] * .82, iris) +
          ell(.1, ey[2] * .52, ey[2] * .6, ey[2] * .3, blend(iris, '#ffffff', .42), ' opacity=".85"') + circ(.1, -.2, ey[2] * .42, '#120a08') +
          path(ey[0], 'none', ' stroke="#3a2018" stroke-width="1.6" opacity=".12"') + '</g>' +
          circ(-ey[2] * .34, -ey[2] * .42, ey[2] * .27, '#fff') + circ(ey[2] * .4, ey[2] * .34, ey[2] * .13, '#fff', ' opacity=".9"') +
          line(ey[1], lid, f ? 1.35 : 1.15) + line('M-3 3.1 C-.5 3.9 2 3.6 3.8 2.2', sk[1], .55);
        if (f && !kid) s += line('M-5.8 .1 L-7.6 -1.9 M-4.6 -1.6 L-5.9 -3.7 M-2.8 -2.8 L-3.4 -4.6', lid, .72);
      }
      if (!kid) s += line(eyeKey === 'shen' ? 'M-5.4 -4.6 C-2 -6.8 2.6 -6.4 5 -3.4' : 'M-4.6 -4.4 C-1.6 -6 2 -5.8 4.2 -3.8', blend(sk[1], '#7a4a36', .25), .65);
      s += line(br[0], brow, (br[1] * (kid ? .8 : 1)).toFixed(2), baby ? ' opacity=".45"' : '');
      s += '</g>';
    });

    // nose
    var nsh = blend(sk[1], '#8a4f3a', .28);
    if (kid) s += line('M48.6 57.4 Q50 58.6 51.4 57.4', nsh, .9);
    else {
      s += line(noseT === 0 ? 'M48.8 50 C48.6 53.5 48 55.5 47.6 57.2 Q49.6 59.2 52.2 57.8' : noseT === 1 ? 'M48 57 Q50 59.6 52.6 57.4' : 'M51.2 50.5 C51.4 54 52 55.6 52.6 57 Q50.6 59.4 48 57.8', nsh, f ? .75 : 1);
      s += line('M50.2 49 L50 55.2', '#ffffff', 1.1, ' opacity=".34"');
    }

    // mouth: the lips keep their shape, the mood decides the curve
    var lip = f ? sk[3] : blend(sk[3], sk[1], .45), lipU = blend(lip, '#4a1418', .18);
    s += '<g transform="translate(50 65.4) scale(' + (kid ? .82 : lipW.toFixed(2)) + ' 1)">';
    if (o.dead) s += line('M-4.6 0 C-2 .8 2 .8 4.6 0', lipU, 1.3);
    else if (mood >= 72) s += path('M-6.6 -1.4 C-3 .2 3 .2 6.6 -1.4 C5 4.8 -5 4.8 -6.6 -1.4 Z', blend(lipU, '#2a0a0c', .35)) + path('M-5.4 -.6 C-2 .6 2 .6 5.4 -.6 L4.6 1 C2 2 -2 2 -4.6 1 Z', '#fffaf6') + path('M-4 3 C-1.6 1.8 1.6 1.8 4 3 C1.6 4.2 -1.6 4.2 -4 3 Z', blend(lip, '#ffffff', .12)) + line('M-6.6 -1.4 C-3 .2 3 .2 6.6 -1.4', lip, 1.2) + line('M-6.6 -1.4 C-5 4.8 5 4.8 6.6 -1.4', lip, f ? 1.5 : 1);
    else {
      var up = mood >= 45 ? -1 : mood >= 30 ? 0 : 1.2;
      s += path('M-5.8 ' + up + ' C-3.6 -2.4 -1.6 -2.7 0 -1.4 C1.6 -2.7 3.6 -2.4 5.8 ' + up + ' C2.4 .5 -2.4 .5 -5.8 ' + up + ' Z', lipU) + path('M-5.8 ' + up + ' C-2.4 .5 2.4 .5 5.8 ' + up + ' C4 ' + (f ? 3.8 : 2.6) + ' -4 ' + (f ? 3.8 : 2.6) + ' -5.8 ' + up + ' Z', lip);
      if (f && !kid) s += ell(1.4, 1.6, 1.6, .6, '#ffffff', ' opacity=".55"');
    }
    s += '</g>';

    // little marks
    if (mixFreckle && !old && !baby) [[35, 55], [37.5, 56.6], [34, 57.5], [62.5, 56.6], [65, 55], [66, 57.5], [39.5, 55.4], [60.5, 55.4]].forEach(function (q) { s += circ(q[0], q[1], .55, '#a9673f', ' opacity=".55"'); });
    if (mole && !kid) s += circ(f ? 61 : 40, f ? 61.5 : 62, .75, '#4a2a20');
    if (age >= 45) { var op = Math.min(.8, .25 + (age - 45) / 45); s += line('M42.5 58.5 Q40.5 63 41.5 67 M57.5 58.5 Q59.5 63 58.5 67', nsh, .7, ' opacity="' + op.toFixed(2) + '"'); if (age >= 55) s += line('M41 30 Q50 28 59 30 M43 34 Q50 32.6 57 34 M31.5 50.5 l3 1 M68.5 50.5 l-3 1', nsh, .65, ' opacity="' + op.toFixed(2) + '"'); }
    if (!f && age >= 22) {
      if (old && beardR < .5) s += path('M40 62 C44 60.5 48 60.8 50 62.4 C52 60.8 56 60.5 60 62 C57 62.8 54 63.6 50 63.2 C46 63.6 43 62.8 40 62 Z', hc) + path('M44 70 C46 80 48 87 50 91 C52 87 54 80 56 70 C52 73 48 73 44 70 Z', hc);
      else if (beardR > .84) s += path('M38 67 C42 79 58 79 62 67 C58 71.5 54 70.4 50 70.6 C46 70.4 42 71.5 38 67 Z', hc, ' opacity=".55"');
    }
    s += hr[1];

    // ornaments
    if (f && age >= 14) {
      var ec = orn;
      if (earR < .34) s += circ(29.6, 56.4, 1.6, '#fbf7ee', ' stroke="#c9bfa8" stroke-width=".4"') + circ(70.4, 56.4, 1.6, '#fbf7ee', ' stroke="#c9bfa8" stroke-width=".4"');
      else if (earR < .68) [29.6, 70.4].forEach(function (x) { s += line('M' + x + ' 54.5 V58', '#c9a24a', .6) + circ(x, 59, 1.5, ec) + line('M' + (x - 1) + ' 60 l-.4 5.4 M' + x + ' 60.4 v5.8 M' + (x + 1) + ' 60 l.4 5.4', ec, .6); });
      else [29.6, 70.4].forEach(function (x) { s += line('M' + x + ' 54.5 V60', '#c9a24a', .6) + ell(x, 62, 1.4, 2.2, '#8fc0a4'); });
      if (decoR < .3 && age < 45) s += path('M50 35.4 C48.6 37.4 49 39 50 39.6 C51 39 51.4 37.4 50 35.4 Z', '#c0392b') + circ(47.9, 39, .7, '#c0392b') + circ(52.1, 39, .7, '#c0392b');
      if (decoR > .45 && style !== 'bun' && style !== 'huan') s += flower(67.5, 24, 2.9, orn) + line('M70 25 L76 20', '#c9a24a', .9) + line('M68.5 27.5 L70 34', '#c9a24a', .6) + circ(70.2, 35.2, 1.1, orn);
    } else if (f && kid && !baby && decoR < .5) s += flower(66, 22, 2.6, orn);
    if (o.glasses || (age >= 8 && glassR < .08) || (age >= 60 && glassR < .3)) s += '<g fill="#cfe6f5" fill-opacity=".16" stroke="#3a2e2a" stroke-width=".9"><circle cx="40.7" cy="48.4" r="7.6"/><circle cx="59.3" cy="48.4" r="7.6"/></g>' + line('M48.3 47.4 Q50 46 51.7 47.4 M33.1 47 L30 46 M66.9 47 L70 46', '#3a2e2a', .9);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 0 94 96"' + (o.dead ? ' style="filter:grayscale(1);opacity:.75"' : '') + '>' + s + '</svg>';
  }

  G.avatarStyle = function () { var s = G.settings && G.settings.avStyle; return !s || s === 'hx' ? 'hx' : prevStyle ? prevStyle() : s; };
  G.avatar = function (o) {
    o = o || {};
    var st = o.style || G.avatarStyle();
    if (st !== 'hx') return prev.apply(this, arguments);
    try { return draw(o); } catch (e) { console.error(e); return prev.apply(this, Object.assign([], [Object.assign({}, o, { style: 'classic' })])); }
  };
})();
