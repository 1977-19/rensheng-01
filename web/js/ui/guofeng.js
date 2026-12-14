/* 国风 theme (the default): every station in life keeps its own colours, but all of them are painted
   in the Chinese manner — brocade mounting, fret corners, cloud patterns and an ink-wash scene. */
(function () {
  'use strict';
  var UI = G.UI, h = G.h;
  function sv(w, ht, body) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + ht + '" viewBox="0 0 ' + w + ' ' + ht + '">' + body + '</svg>'; }
  function uri(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  function scene(body) { return '<svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + body + '</svg>'; }
  function rep(n, f) { var s = ''; for (var i = 0; i < n; i++) s += f(i); return s; }

  /* ---------- palettes by station ---------- */
  // desk, desk2, brocade (mount), accent, link, green, gold, seal character, name
  var P = {
    gong: ['#6d211a', '#47130f', '#7d2a1f', '#a8271c', '#24486b', '#3f6b4f', '#c49a3a', '宫', '朱墙金瓦'],
    shang: ['#1f4038', '#12281f', '#2b5247', '#a5472c', '#1f5a5e', '#3f6b45', '#c6a052', '商', '青玉商行'],
    li: ['#46234a', '#2c1430', '#5a2d5e', '#b23a5a', '#4a3a7a', '#3f6b5a', '#d3a84a', '梨', '梨园春色'],
    xia: ['#262329', '#141216', '#35313a', '#9e1f24', '#3a4650', '#3f5a4a', '#a98d55', '侠', '夜雨江湖'],
    zhu: ['#7a1e16', '#53100b', '#8f2a1d', '#b02a1c', '#2c4a6b', '#3a6b3f', '#d6a744', '朱', '朱门祥云'],
    tian: ['#8a6630', '#634518', '#7d5a2a', '#a4472a', '#40687c', '#5c7a2f', '#d2a84e', '田', '田园归耕'],
    shi: ['#31566a', '#1d3848', '#3c6a7c', '#b0432f', '#2b5d74', '#4c7a56', '#bd9a4c', '市', '烟雨江南'],
    shu: ['#2c3f52', '#1a2836', '#38506a', '#a93a2c', '#2f5774', '#4a7355', '#bb9448', '书', '书香门第']
  };
  var GROUP = { 'royal-gb': 'gong', 'royal-jp': 'gong', 'royal-es': 'gong', 'royal-th': 'gong', noble: 'gong', state: 'gong', tycoon: 'shang', star: 'li', mafia: 'xia', red: 'zhu', rural: 'tian', city: 'shi', humble: 'shi', cover: 'shu' };
  function group(id) { return GROUP[id] || 'shi'; }

  /* ---------- patterns ---------- */
  function cloud(x, y, k) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')" d="M0 12 C0 6 8 5 10 9 C10 1 23 0 25 8 C29 3 39 6 36 13 M10 9 C13 9 15 11 14 14 M25 8 C22 9 21 12 23 14 M36 13 C33 17 8 17 0 12 M36 13 C40 15 44 14 46 12"/>'; }
  function g(body, op, col) { return '<g fill="none" stroke="' + (col || '#f0d490') + '" stroke-width="1" opacity="' + (op || .16) + '" stroke-linecap="round" stroke-linejoin="round">' + body + '</g>'; }
  var PAT = {
    gong: sv(64, 40, g([0, 32, 64].map(function (x) { return '<path d="M' + (x - 16) + ' 40 A16 16 0 0 1 ' + (x + 16) + ' 40 M' + (x - 11) + ' 40 A11 11 0 0 1 ' + (x + 11) + ' 40 M' + (x - 6) + ' 40 A6 6 0 0 1 ' + (x + 6) + ' 40"/>'; }).join('') + [16, 48].map(function (x) { return '<path d="M' + (x - 16) + ' 20 A16 16 0 0 1 ' + (x + 16) + ' 20 M' + (x - 11) + ' 20 A11 11 0 0 1 ' + (x + 11) + ' 20 M' + (x - 6) + ' 20 A6 6 0 0 1 ' + (x + 6) + ' 20"/>'; }).join(''), .2)),
    shang: sv(48, 48, g('<circle cx="24" cy="24" r="12"/><circle cx="0" cy="0" r="12"/><circle cx="48" cy="0" r="12"/><circle cx="0" cy="48" r="12"/><circle cx="48" cy="48" r="12"/><path d="M20 20h8v8h-8z M24 12v8 M24 28v8 M12 24h8 M28 24h8"/>')),
    li: sv(56, 56, g(rep(5, function (i) { return '<circle cx="14" cy="9" r="4.4" transform="rotate(' + i * 72 + ' 14 14)"/><circle cx="42" cy="37" r="4.4" transform="rotate(' + i * 72 + ' 42 42)"/>'; }))),
    xia: sv(60, 60, g('<path d="M12 60 V0 M12 20 l-3 1 h6 z M12 44 l-3 1 h6 z M12 20 C20 14 28 14 32 16 C26 20 18 22 12 20 M12 44 C20 38 30 40 34 44 C26 46 18 46 12 44 M12 20 C6 10 2 8 -2 9 C2 15 7 18 12 20 M46 60 V30 M46 38 C52 32 58 32 62 34 C56 38 50 40 46 38"/>', .13)),
    zhu: sv(92, 52, g(cloud(4, 4) + cloud(48, 30, .9), .2)),
    tian: sv(56, 32, g('<path d="M0 10 C10 2 20 2 28 10 C36 18 46 18 56 10 M0 18 C10 10 20 10 28 18 C36 26 46 26 56 18 M0 26 C10 18 20 18 28 26 C36 34 46 34 56 26"/>')),
    shi: sv(40, 40, g('<path d="M0 0 L14 9 L9 24 L0 26 M14 9 L31 6 L40 14 M31 6 L34 0 M9 24 L22 29 L31 20 L40 26 M31 20 L31 6 M22 29 L20 40"/>', .15)),
    shu: sv(40, 40, g('<path d="M4 4h32v32H10V10h20v20H16V16h8v8"/>', .13))
  };

  /* ---------- ink-wash scenes ---------- */
  function sky(id, a, b) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="360" height="120" fill="url(#' + id + ')"/>'; }
  function hills(c1, c2) { return '<path d="M0 82 C20 70 34 40 52 46 C64 50 70 70 92 62 C112 54 120 30 138 34 C152 38 160 66 186 70 C212 74 228 44 250 48 C268 52 276 74 300 66 C320 58 338 50 360 60 V120 H0 Z" fill="' + c1 + '" opacity=".5"/><path d="M0 96 C30 78 52 94 80 86 C108 78 130 62 156 78 C186 96 214 82 240 80 C272 76 300 96 360 82 V120 H0 Z" fill="' + c2 + '" opacity=".72"/>'; }
  function mist(y) { return '<path d="M-10 ' + y + ' C60 ' + (y - 8) + ' 110 ' + (y + 8) + ' 190 ' + y + ' C260 ' + (y - 8) + ' 310 ' + (y + 6) + ' 370 ' + (y - 2) + ' V' + (y + 9) + ' C290 ' + (y + 16) + ' 220 ' + (y + 4) + ' 150 ' + (y + 12) + ' C90 ' + (y + 18) + ' 40 ' + (y + 6) + ' -10 ' + (y + 12) + ' Z" fill="#fffaf0" opacity=".55"/>'; }
  function crane(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 0 C6 -2 10 -1 14 2 C18 -8 28 -12 34 -11 C28 -7 24 -1 22 4 C28 2 34 4 40 8 C32 8 26 9 20 8 C16 12 8 10 0 0 Z" fill="#fffdf6" stroke="#4a4540" stroke-width=".8"/><path d="M34 -11 l-6 3 M40 8 l-7 0" stroke="#2b2420" stroke-width="1.6"/><circle cx="1" cy="0" r="1.4" fill="#b23a2b"/></g>'; }
  function pine(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M0 0 C2 -12 -4 -20 2 -32 M1 -18 l12 -6 M0 -26 l-10 -4" stroke="#4a342a" stroke-width="2.6" fill="none" stroke-linecap="round"/><g fill="#2f5446"><ellipse cx="4" cy="-34" rx="15" ry="5.5"/><ellipse cx="14" cy="-25" rx="11" ry="4.2"/><ellipse cx="-11" cy="-31" rx="10" ry="4"/></g></g>'; }
  function roof(x, y, w) { var m = x + w / 2; return '<path d="M' + (x - 9) + ' ' + (y + 2) + ' C' + x + ' ' + y + ' ' + (x + 6) + ' ' + (y - 7) + ' ' + (x + 12) + ' ' + (y - 11) + ' H' + (x + w - 12) + ' C' + (x + w - 6) + ' ' + (y - 7) + ' ' + (x + w) + ' ' + y + ' ' + (x + w + 9) + ' ' + (y + 2) + ' C' + (m + 12) + ' ' + (y - 2) + ' ' + (m - 12) + ' ' + (y - 2) + ' ' + (x - 9) + ' ' + (y + 2) + ' Z" fill="#d9a440" stroke="#8a611c" stroke-width="1"/><path d="M' + (x + 12) + ' ' + (y - 11) + ' H' + (x + w - 12) + '" stroke="#8a611c" stroke-width="2.4"/>'; }
  function lantern(x, y) { return '<path d="M' + x + ' 0 V' + (y - 9) + '" stroke="#7a4a20" stroke-width=".8"/><ellipse cx="' + x + '" cy="' + y + '" rx="8" ry="9.5" fill="#c8372d"/><path d="M' + (x - 4) + ' ' + (y - 8) + ' Q' + (x - 7) + ' ' + y + ' ' + (x - 4) + ' ' + (y + 8) + ' M' + (x + 4) + ' ' + (y - 8) + ' Q' + (x + 7) + ' ' + y + ' ' + (x + 4) + ' ' + (y + 8) + '" stroke="#f2c76b" stroke-width=".7" fill="none"/><path d="M' + (x - 4) + ' ' + (y - 10) + ' h8 M' + (x - 4) + ' ' + (y + 10) + ' h8 M' + x + ' ' + (y + 11) + ' v8" stroke="#d8a93c" stroke-width="1.6"/>'; }
  function willow(x) { return '<path d="M' + x + ' 104 C' + (x - 3) + ' 88 ' + (x + 4) + ' 76 ' + x + ' 62" stroke="#5a4232" stroke-width="3" fill="none"/>' + rep(9, function (i) { var dx = -22 + i * 5.5; return '<path d="M' + x + ' 62 Q' + (x + dx * .8) + ' 52 ' + (x + dx) + ' ' + (76 + (i % 3) * 7) + '" stroke="#6f9355" stroke-width="1.4" fill="none" opacity=".85"/>'; }); }
  function water(y, c) { return '<rect y="' + y + '" width="360" height="' + (120 - y) + '" fill="' + c + '"/><path d="M14 ' + (y + 7) + 'h36 M120 ' + (y + 12) + 'h58 M250 ' + (y + 6) + 'h44 M306 ' + (y + 13) + 'h30 M62 ' + (y + 15) + 'h30" stroke="#fffaf0" stroke-width="1" opacity=".7"/>'; }
  var SC = {
    gong: scene(sky('gfg', '#f7dfb4', '#f3c9a0') + '<circle cx="300" cy="30" r="16" fill="#c8372d" opacity=".9"/>' + hills('#b98d7a', '#9a6a5c') + mist(78) +
      '<rect x="0" y="96" width="360" height="24" fill="#8c2a1e"/><path d="M0 96h360" stroke="#d9a440" stroke-width="4"/>' +
      '<rect x="128" y="72" width="104" height="26" fill="#a53426"/>' + rep(6, function (i) { return '<rect x="' + (134 + i * 17) + '" y="78" width="8" height="20" fill="#5c1710"/>'; }) + roof(128, 72, 104) + '<rect x="152" y="50" width="56" height="12" fill="#a53426"/>' + roof(150, 50, 60) +
      '<rect x="30" y="80" width="50" height="18" fill="#a53426"/>' + roof(30, 80, 50) + '<rect x="282" y="80" width="50" height="18" fill="#a53426"/>' + roof(282, 80, 50) + crane(56, 34, .8) + crane(96, 22, .55)),
    shang: scene(sky('gfs', '#e4ecd8', '#cfdcc4') + '<circle cx="62" cy="28" r="12" fill="#fff6dc"/>' + hills('#8fb0a0', '#5f8a78') + mist(76) + water(96, '#8fb5ae') +
      '<rect x="232" y="68" width="68" height="28" fill="#f2e6c9"/>' + rep(4, function (i) { return '<rect x="' + (239 + i * 15) + '" y="74" width="7" height="22" fill="#7a3c24"/>'; }) + roof(232, 68, 68) + lantern(226, 66) +
      '<path d="M70 100 C86 110 130 110 150 98 H70 Z" fill="#6a3f24"/><path d="M100 98 V54" stroke="#4a2c18" stroke-width="2"/><path d="M102 56 C128 64 130 84 102 94 Z" fill="#f4e3bd" stroke="#a5472c" stroke-width="1"/><path d="M102 66h19 M102 76h22 M102 86h14" stroke="#c9a96a" stroke-width=".8"/>' + willow(330)),
    li: scene(sky('gfl', '#3d1f45', '#7a3a55') + '<circle cx="180" cy="34" r="22" fill="#f8e6b8" opacity=".85"/>' + hills('#59305a', '#40204a') +
      '<rect y="96" width="360" height="24" fill="#5a2430"/><path d="M0 96h360" stroke="#d3a84a" stroke-width="3"/>' +
      '<path d="M0 0 H52 C46 38 30 70 0 92 Z" fill="#a82a32"/><path d="M360 0 H308 C314 38 330 70 360 92 Z" fill="#a82a32"/><path d="M14 0 C16 34 10 62 0 76 M34 0 C32 30 24 54 8 74 M346 0 C344 34 350 62 360 76 M326 0 C328 30 336 54 352 74" stroke="#7c1a24" stroke-width="2" fill="none"/>' +
      lantern(84, 30) + lantern(128, 22) + lantern(232, 22) + lantern(276, 30) +
      '<path d="M166 96 C162 80 172 74 180 74 C188 74 198 80 194 96 Z" fill="#f2b8c0"/><circle cx="180" cy="66" r="8" fill="#fbe0cf"/><path d="M172 62 C172 52 188 52 188 62 C184 58 176 58 172 62 Z" fill="#241218"/><path d="M170 82 C150 84 142 74 134 76 C142 88 156 92 168 92 Z M190 82 C210 84 218 74 226 76 C218 88 204 92 192 92 Z" fill="#fdeef0"/>'),
    xia: scene(sky('gfx', '#1d2230', '#4a4f62') + '<circle cx="270" cy="34" r="20" fill="#f4ecd4"/>' + hills('#2b3040', '#1a1d28') + mist(84) +
      rep(9, function (i) { var x = 14 + i * 13 + (i % 2) * 4, t = 14 + (i % 3) * 12; return '<path d="M' + x + ' 120 L' + (x + 3) + ' ' + t + '" stroke="#2f5040" stroke-width="3"/><path d="M' + (x + 2) + ' ' + (t + 12) + ' q14 -6 22 2 q-12 4 -22 -2 M' + (x + 2) + ' ' + (t + 30) + ' q-14 -6 -20 3 q12 3 20 -3" fill="#3d6550"/>'; }) +
      '<path d="M262 96 C262 76 268 66 272 66 C280 68 286 82 292 96 Z" fill="#0d0f16"/><circle cx="271" cy="61" r="6" fill="#0d0f16"/><path d="M258 60 L271 50 L286 60 Z" fill="#0d0f16"/><path d="M280 74 L306 52" stroke="#c9ced8" stroke-width="1.6"/><path d="M0 100 C90 92 260 108 360 96 V120 H0 Z" fill="#0b0d14"/>'),
    zhu: scene(sky('gfz', '#f9e4bc', '#f4cf9c') + hills('#d59a78', '#b06a52') + mist(80) +
      '<rect x="0" y="98" width="360" height="22" fill="#7a2a1c"/><rect x="142" y="52" width="76" height="46" fill="#9c2a1e"/><path d="M180 58 V98" stroke="#5c130c" stroke-width="2"/>' + rep(5, function (i) { return '<circle cx="' + (172) + '" cy="' + (64 + i * 7) + '" r="1.5" fill="#f2c76b"/><circle cx="188" cy="' + (64 + i * 7) + '" r="1.5" fill="#f2c76b"/>'; }) + roof(142, 52, 76) +
      '<path d="M132 98h96 M136 104h88" stroke="#d8c3a0" stroke-width="4"/>' + lantern(122, 44) + lantern(238, 44) + lantern(56, 30) + lantern(306, 30) + pine(36, 100, 1) + pine(324, 100, .9) + '<g fill="none" stroke="#c49a3a" stroke-width="1.3" opacity=".8">' + cloud(70, 56) + cloud(248, 66, .8) + '</g>'),
    tian: scene(sky('gft', '#f6e8bf', '#efd9a2') + '<circle cx="292" cy="30" r="15" fill="#e8934a"/>' + hills('#a9b57a', '#849a55') + mist(70) +
      '<path d="M0 88 C80 76 150 94 220 84 C280 76 330 84 360 80 V120 H0 Z" fill="#c9a94e"/><path d="M0 98 C80 88 160 104 240 94 C300 88 340 94 360 90 M0 108 C90 100 170 114 250 104 C300 100 340 104 360 102" stroke="#8a6a2a" stroke-width="1.4" fill="none"/>' +
      '<rect x="52" y="72" width="40" height="22" fill="#f4e9cf"/><path d="M44 74 L72 56 L100 74 Z" fill="#8a6a3a"/><rect x="66" y="80" width="10" height="14" fill="#6a4020"/>' +
      '<path d="M226 92 c2 -12 26 -12 30 -2 c6 -2 10 2 8 7 c-4 4 -8 2 -10 1 v8 h-3 v-7 h-16 v7 h-3 v-8 c-4 -1 -6 -3 -6 -6 z" fill="#5a3c2a"/><path d="M264 92 q6 -6 3 -10 M260 90 q-1 -7 4 -9" stroke="#3a2618" stroke-width="1.6" fill="none"/><circle cx="240" cy="80" r="4" fill="#2b4a63"/><path d="M232 77 h16 l-8 -6 z" fill="#c9a94e" stroke="#6a4a1a" stroke-width=".8"/>' + willow(326)),
    shi: scene(sky('gfc', '#dfe9ea', '#f1ead8') + hills('#9ab4bc', '#6f919c') + mist(70) +
      [[12, 74, 52], [58, 68, 42], [270, 70, 48], [316, 78, 40]].map(function (b) { return '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + (100 - b[1]) + '" fill="#f7f3e8" stroke="#a9a293" stroke-width=".6"/><path d="M' + (b[0] - 5) + ' ' + (b[1] + 2) + ' L' + (b[0] + 8) + ' ' + (b[1] - 10) + ' H' + (b[0] + b[2] - 8) + ' L' + (b[0] + b[2] + 5) + ' ' + (b[1] + 2) + ' Z" fill="#33383d"/><rect x="' + (b[0] + 8) + '" y="' + (b[1] + 8) + '" width="7" height="8" fill="#4a3a30"/><rect x="' + (b[0] + b[2] - 16) + '" y="' + (b[1] + 8) + '" width="7" height="8" fill="#4a3a30"/>'; }).join('') +
      water(100, '#a9c4c6') + '<path d="M118 102 C140 66 220 66 242 102 H222 C210 80 150 80 138 102 Z" fill="#cfc8b8" stroke="#8a8375" stroke-width="1"/><path d="M122 92 C150 62 210 62 238 92" stroke="#8a8375" stroke-width="2" fill="none"/>' +
      '<path d="M156 108 C170 114 200 114 214 106 H156 Z" fill="#5a3c28"/><path d="M172 106 C176 94 196 94 200 106 Z" fill="#8a6a3a"/>' + willow(106) + willow(256)),
    shu: scene(sky('gfu', '#e7e6da', '#f3ead2') + '<circle cx="66" cy="30" r="13" fill="#c8553a" opacity=".85"/>' + hills('#8fa6ae', '#557080') + mist(68) + mist(94) +
      '<path d="M236 92 C252 60 268 46 286 44 C304 48 318 72 338 100 H220 Z" fill="#3f5a62"/><rect x="274" y="32" width="24" height="12" fill="#f3e6c8"/><path d="M278 34v10 M286 34v10 M294 34v10" stroke="#8a3a24" stroke-width="1.6"/>' + roof(272, 32, 28) +
      pine(30, 112, 1.5) + pine(250, 96, .7) + crane(128, 36, .9) + crane(172, 22, .6) + '<path d="M0 108 C90 98 200 116 360 104 V120 H0 Z" fill="#33495a" opacity=".8"/>')
  };

  /* ---------- ornaments shared by the style sheet ---------- */
  function corner(rot) { return sv(34, 34, '<g transform="rotate(' + rot + ' 17 17)" fill="none" stroke="#b8903f" stroke-width="1.6"><path d="M2 32 V2 H32 M7 26 V7 H26 M7 17 H17 V7 M12 12 H22 V16 M12 12 V22 H16"/></g>'); }
  var FRIEZE = sv(24, 8, '<path d="M0 7 H4 V1 H18 V7 H10 V4 H14 M18 7 H24" fill="none" stroke="#e3c06b" stroke-width="1" opacity=".55"/>');
  var MOUNT = sv(390, 120, '<path d="M0 84 C30 70 48 36 72 44 C90 50 96 74 122 66 C150 56 162 28 184 38 C204 48 210 76 244 74 C272 72 288 40 312 48 C334 56 344 72 390 62 V120 H0 Z" fill="#7d8f8a" opacity=".13"/><path d="M0 104 C40 84 76 104 112 92 C150 80 180 76 220 94 C264 112 300 80 390 92 V120 H0 Z" fill="#4f6a68" opacity=".14"/>');

  function seal(ch) { return sv(32, 32, '<rect x="3" y="3" width="26" height="26" rx="5" fill="#b23a2b"/><rect x="6" y="6" width="20" height="20" rx="2.5" fill="none" stroke="#fdeed2" stroke-width="1.2"/><text x="16" y="22" text-anchor="middle" font-family="KaiTi, STKaiti, serif" font-size="16" fill="#fdeed2">' + ch + '</text>'); }

  var on = function () { return document.documentElement.getAttribute('data-theme') === 'guofeng'; };
  G.guofengOn = on;
  var scene0 = G.skinScene, stk0 = G.skinSticker;
  G.skinScene = function (id) { return on() ? SC[group(id)] : scene0(id); };
  G.skinSticker = function (id) { return on() ? seal(P[group(id)][7]) : stk0(id); };

  var VARS = ['--desk', '--desk2', '--desk3', '--paper', '--paper2', '--line', '--grid', '--grid2', '--ink', '--ink2', '--ink3', '--brown', '--red', '--blue', '--green', '--blue-soft', '--yellow', '--yellow-soft', '--gold', '--track', '--shadow', '--veil', '--deskink', '--deskink2', '--pillbg', '--deskshadow'];
  var EXTRA = ['--brocade', '--corner', '--corner-r', '--corner-b', '--corner-br', '--frieze', '--mount'];
  var apply0 = UI.applySkin, was = false;
  UI.applySkin = function (id, force) {
    var st = document.documentElement.style;
    if (!on()) {
      if (was) { was = false; VARS.concat(EXTRA).forEach(function (k) { st.removeProperty(k); }); return apply0.call(this, id, true); }
      return apply0.apply(this, arguments);
    }
    apply0.call(this, id, force); was = true;
    var k = group(id), p = P[k];
    var v = { '--desk': p[0], '--desk2': p[1], '--desk3': p[2], '--paper': '#f6eedb', '--paper2': '#fbf6e8', '--line': '#e6d7b8', '--grid': '#ece0c4', '--grid2': '#cdb78c',
      '--ink': '#2b221c', '--ink2': '#5f4f40', '--ink3': '#998770', '--brown': '#5c3620', '--red': p[3], '--blue': p[4], '--green': p[5], '--gold': p[6],
      '--blue-soft': '#efe4c8', '--yellow': '#d9ad48', '--yellow-soft': '#f2e1b0', '--track': '#d9c9a6', '--shadow': '0 2px 0 rgba(90,55,20,.14), 0 10px 24px rgba(60,35,10,.22)', '--veil': 'rgba(24,14,8,.62)',
      '--deskink': '#fbf0cf', '--deskink2': 'rgba(251,240,207,.76)', '--pillbg': 'rgba(0,0,0,.28)', '--deskshadow': 'rgba(0,0,0,.35)',
      '--pat': uri(PAT[k]), '--brocade': p[2], '--corner': uri(corner(0)), '--corner-r': uri(corner(90)), '--corner-br': uri(corner(180)), '--corner-b': uri(corner(270)), '--frieze': uri(FRIEZE), '--mount': uri(MOUNT), '--sk-gold': p[6], '--sk-stamp': p[3] };
    for (var key in v) st.setProperty(key, v[key]);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', p[1]);
  };

  /* ---------- make 国风 the default once, and keep it selectable ---------- */
  UI.THEMES.unshift(['guofeng', '国风（推荐）|Chinese Ink (default)', ['#6d211a', '#f6eedb'], ['#31566a', '#fbf6e8']]);
  UI.THEMES.forEach(function (t) { if (t[0] === 'identity') t[1] = '身份手账|Identity Journal'; });
  var theme0 = UI.applyTheme;
  UI.applyTheme = function () {
    if ((G.settings.themeV || 0) < 4) {
      // run the older migration first so it can't overwrite this one later
      G.settings.themeV = 4; G.settings.theme = 'guofeng';
      try { G.saveSettings(); } catch (e) { }
    }
    if (G.settings.avStyle === 'lo' || G.settings.avStyle === 'hx') { G.settings.avStyle = 'anime'; try { G.saveSettings(); } catch (e) { } }
    var r = theme0.apply(this, arguments);
    if (G.S && G.S.p) {
      var sk = G.skin(), sc = document.querySelector('.desk .scene');
      UI.applySkin(sk, true); if (sc) sc.innerHTML = G.skinScene(sk);
    } else UI.applySkin('cover', true);
    return r;
  };

  /* ---------- title page: three faces under the moon, and falling plum petals ---------- */
  var start0 = UI.start;
  UI.start = function () {
    var r = start0.apply(this, arguments);
    if (!on()) return r;
    UI.applySkin('cover', true);
    var title = document.querySelector('.start .title'), hero = document.querySelector('.start .hero');
    if (title && !title.querySelector('.gfseal')) title.appendChild(h('div', { class: 'gfseal' }, G.T('浮生|生')));
    if (hero) {
      var base = 1 + Math.floor(Math.random() * 9000);
      hero.innerHTML = SC.shu.replace('xMidYMax slice', 'xMidYMid slice');
      hero.appendChild(h('div', { class: 'gfmoon' }, [['f', 22], ['m', 27], ['f', 25]].map(function (q, i) { return h('i', { html: G.avatar({ seed: base + i * 71, age: q[1], g: q[0], skin: i === 2 ? 0 : 1, happy: 85, cul: 'cn' }) }); })));
    }
    petals(7);
    return r;
  };
  function petals(n) {
    for (var i = 0; i < n; i++) {
      var e = document.createElement('i'); e.className = 'gfpetal';
      e.style.left = Math.round(Math.random() * 90) + 'vw'; e.style.animationDuration = (5 + Math.random() * 5) + 's'; e.style.animationDelay = (Math.random() * 2.5) + 's';
      document.body.appendChild(e); setTimeout(function (el) { el.remove(); }, 13000, e);
    }
  }
  G.on('yearend', function () { if (on()) petals(3); });
})();
