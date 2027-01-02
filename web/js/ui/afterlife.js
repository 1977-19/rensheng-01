/* afterlife: after you die, watch year after year how the family you left behind turns out (own tiny simulation, never touches the save) */
(function () {
  'use strict';
  var UI = G.UI, N = G.N, h = G.h, T = UI.T;
  if (!UI || !UI.ending) return;

  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style');
    st.textContent = [
      '.afl{position:fixed;inset:0;z-index:9000;background:#0c0f14;color:#dfe3ea;display:flex;flex-direction:column;font-size:15px}',
      '.afl .ah{padding:14px 16px 8px;text-align:center;border-bottom:1px solid #222a36}',
      '.afl .ah b{font-size:19px;letter-spacing:3px;display:block}',
      '.afl .ah small{color:#8b95a5}',
      '.afl .as{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:8px 10px;font-size:12px;color:#aab3c2}',
      '.afl .as span{background:#161c26;border-radius:10px;padding:3px 9px}',
      '.afl .af{flex:1;overflow:auto;padding:6px 14px 14px;-webkit-overflow-scrolling:touch}',
      '.afl .ay{margin:14px 0 4px;color:#7d889a;font-size:12px;letter-spacing:2px}',
      '.afl .ae{display:flex;gap:10px;padding:8px 10px;margin:5px 0;background:#141a23;border-radius:10px;line-height:1.55}',
      '.afl .ae .i{font-size:22px;flex:none}',
      '.afl .ae.seen{background:#21190f;border:1px solid #7a5a28;box-shadow:0 0 14px rgba(255,190,90,.18)}',
      '.afl .ae.eerie{background:#1d1015;border:1px solid #6a1f2c}',
      '.afl .ae.end{background:#10151c;text-align:center;justify-content:center;color:#9aa5b8}',
      '.afl .ab{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #222a36;background:#0c0f14}',
      '.afl .ab button{flex:1;padding:11px 0;border-radius:10px;border:0;background:#243043;color:#e8ecf3;font-size:14px}',
      '.afl .ab button.pri{background:#b37a2c;color:#fff}',
      '.afl .ab button:disabled{opacity:.35}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ---------- the model ---------- */
  var JOBS = ['老师|teacher', '医生|doctor', '工程师|engineer', '厨师|chef', '律师|lawyer', '画家|painter', '程序员|programmer', '记者|journalist', '创业者|entrepreneur', '公务员|civil servant', '农场主|farmer', '乐手|musician'];
  function build() {
    var S = G.S, p = S.p, Y0 = S.year, pr = [], id = 0;
    var cc = G.C[p.country] || G.C.cn;
    function add(o) { o.id = ++id; o.alive = true; o.kids = o.kids || []; pr.push(o); return o; }
    var byId = {};
    N.all(function (n) { return n.alive && ['child', 'grandchild', 'greatgrand', 'spouse'].indexOf(n.rel) >= 0 || (n.alive && n.gen92); }).forEach(function (n) {
      var gen = n.rel === 'child' ? 2 : n.rel === 'grandchild' ? 3 : n.rel === 'spouse' ? 1 : (n.gen92 || 4);
      var o = add({ nid: n.id, name: n.name, g: n.g, by: n.by, gen: gen, job: n.job, wealth: n.wealth || 0, rel: n.rel, sp: !!n.spouseId || n.rel === 'child' && !!n.married });
      byId[n.id] = o;
    });
    /* link children to their parents where known; otherwise they hang from the protagonist */
    pr.forEach(function (o) { var n = S.npcs[o.nid]; if (n && n.parent92 && byId[n.parent92]) o.par = byId[n.parent92]; });
    var enemies = N.all(function (n) { return n.alive && n.rel === 'enemy'; });
    return { Y0: Y0, y: 0, pr: pr, id: id, nid: id, cc: cc, sur: p.sur || '', me: p.name, killer: (p.killed || []).length > 0, enemies: enemies, feed: [], ext: false, cap: 160, mourn: { n: 0 } };
  }
  function nm(o) { return o.name; }
  function relTo(o) { return o.gen === 1 ? '配偶|spouse' : o.gen === 2 ? (o.g === 'm' ? '儿子|son' : '女儿|daughter') : o.gen === 3 ? (o.g === 'm' ? '孙子|grandson' : '孙女|granddaughter') : (o.g === 'm' ? '后辈|descendant' : '后辈|descendant'); }
  function age(M, o) { return M.Y0 + M.y - o.by; }
  function log(M, icon, s, prm, kind) { M.feed.push({ y: M.y, icon: icon, s: s, prm: prm || {}, kind: kind || '' }); }
  function alive(M, f) { return M.pr.filter(function (o) { return o.alive && (!f || f(o)); }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function chance(x) { return Math.random() < x; }
  function dieP(a) { if (a < 45) return .0012; if (a < 65) return .004 + (a - 45) * .0012; if (a < 80) return .03 + (a - 65) * .012; return Math.min(.6, .2 + (a - 80) * .05); }

  var VISIT = [
    ['清明那天，{n}一个人来了。摆好花，坐在碑边安静了很久，才小声说：“我过得挺好的，你放心。”|On Qingming {n} came alone, set down flowers, sat by the stone in silence a long while, then said softly: "I am doing fine. Do not worry."'],
    ['{n}带着孩子来扫墓。孩子指着墓碑上你的名字，一个字一个字地念了出来。|{n} brought a child to the grave. The little one sounded out your name on the stone, one character at a time.'],
    ['{n}擦干净了碑上的灰，又把你生前爱吃的东西，放在碑前。“尝尝。”|{n} wiped the dust from the stone and left out something you used to love to eat. "Go on, have some."'],
    ['下雨了，{n}撑着伞站在你的墓前，伞倾向碑的那一边，自己的肩膀湿了一片。|It rained. {n} stood at your grave holding the umbrella tilted toward the stone, one shoulder soaked.'],
    ['{n}在墓前念了今年家里发生的事，念得很慢，像是怕你听不清。|{n} read out what had happened in the family this year, slowly, as if afraid you might not catch it.'],
    ['{n}在你墓前站了一会儿，说：“我今天升职了。”然后笑了一下，眼眶却红了。|{n} stood at your grave a while and said: "I got promoted today." Then smiled, eyes red.'],
    ['{n}在碑前放了一只你教他折的纸船，说：“还记得吗，你说它能漂到很远的地方。”|{n} left a paper boat you once taught them to fold. "Remember? You said it could drift somewhere far."'],
    ['天快黑了，{n}还不愿走。“再陪你一会儿。”|Dusk fell and {n} still would not leave. "Just a little longer with you."']
  ];
  var STARTS = ['{n}大学毕业了。|{n} graduated from university.', '{n}结婚了，婚礼上特意留了一把空椅子。|{n} married, leaving one empty chair at the wedding.', '{n}开了一家小店，门口挂着你的旧照片。|{n} opened a small shop with your old photo by the door.', '{n}搬到了另一座城市，带走了你留下的那只旧表。|{n} moved to another city, carrying the old watch you left.', '{n}出国读书了，行李箱里有一把你家乡的泥土。|{n} went abroad to study, with a handful of your hometown soil in the suitcase.', '{n}在一次比赛中得了奖，上台的第一句话是提到你。|{n} won a prize and thanked you in the first words on stage.', '{n}生了一场大病，好起来以后，第一件事就是来看你。|{n} fell seriously ill, and on recovering came first to visit you.', '{n}的生意遇到了难关，最后咬牙挺了过来。|{n}\'s business hit a rough patch, and pulled through at a cost.'];

  function step(M) {
    M.y++;
    var yr = M.Y0 + M.y, P = alive(M);
    var ppl = function (f) { return alive(M, f); };
    /* aging and death */
    P.forEach(function (o) {
      var a = age(M, o);
      if (chance(dieP(a))) {
        o.alive = false;
        if (o.gen <= 3) log(M, '🕯️', '{n}（{r}）走完了一生，享年{a}岁。墓碑被立在了你的旁边。|{n} ({r}) passed away at {a}. The stone was placed beside yours.', { n: nm(o), r: relTo(o), a: a }, a < 55 ? 'sad' : '');
      }
    });
    P = alive(M);
    /* marriage and births */
    P.forEach(function (o) {
      var a = age(M, o);
      if (o.gen >= 2 && !o.sp && a >= 22 && a <= 34 && chance(.14)) { o.sp = true; if (o.gen <= 3) log(M, '💍', '{n}结婚了。|{n} got married.', { n: nm(o) }); }
      if (o.gen >= 2 && o.sp && a >= 24 && a <= 38 && o.kids.length < 3 && chance(.13) && alive(M).length < M.cap && o.gen < 7) {
        var g = chance(.5) ? 'm' : 'f', nn = null;
        try { nn = G.genName(M.cc.names, g, yr, M.sur); } catch (e) { }
        var k = { id: ++M.id, name: (nn && nn.name) || (M.sur + (g === 'm' ? '小宝|Baby' : '小囡|Baby')), g: g, by: yr, gen: o.gen + 1, alive: true, kids: [], sp: false, par: o };
        o.kids.push(k); M.pr.push(k);
        if (o.gen <= 3) log(M, '👶', '{p}有了孩子{n}。你的血脉又延续了一代。|{p} had a child, {n}. Your line goes on another generation.', { p: nm(o), n: nm(k) });
      }
    });
    /* careers and life events for the nearest generations */
    alive(M, function (o) { return o.gen >= 2 && o.gen <= 3; }).forEach(function (o) {
      var a = age(M, o);
      if (a === 22 && chance(.7)) { o.job = pick(JOBS); }
      if (a >= 22 && chance(.05)) { log(M, '✨', pick(STARTS), { n: nm(o) }); }
    });
    /* visits to your grave */
    var kids = ppl(function (o) { return o.gen === 2 && age(M, o) >= 10; });
    var gk = ppl(function (o) { return o.gen === 3 && age(M, o) >= 8; });
    var sp = ppl(function (o) { return o.gen === 1; });
    var anniv = [1, 3, 5, 10, 20, 30, 40, 50].indexOf(M.y) >= 0;
    var vis = [];
    kids.concat(sp).forEach(function (o) { if (chance(M.y <= 5 ? .65 : M.y <= 20 ? .45 : .3)) vis.push(o); });
    gk.forEach(function (o) { if (chance(.22)) vis.push(o); });
    if (anniv && (kids.length || gk.length)) {
      var who = kids.concat(gk).concat(sp);
      var names = who.slice(0, 3).map(nm);
      var ys = M.y;
      if (names.length) {
        log(M, '🌸', M.y === 1 ? '一周年忌日，{a}都来了，墓前摆满了花。这一次你看见他们站在了一起。|On the first anniversary {a} all came, and the grave was covered with flowers. You saw them standing together.' : '你离开的第{y}年，{a}一起来看你。|{y} years since you left. {a} came to see you together.', { a: names.join('、'), y: ys }, 'seen');
      }
    } else if (vis.length) {
      var o = pick(vis), line = pick(VISIT)[0];
      log(M, '👀', '你看见了——' + line, { n: nm(o) }, 'seen');
    }
    if (M.y <= 3 && !vis.length && !anniv && M.y === 1 && kids.length) log(M, '🍂', '这一年的清明，没有人来。但碑前的杂草，好像被人拔过。|No one came this Qingming, yet the weeds at the stone seem to have been pulled.');
    /* if you had blood on your hands */
    if (M.killer && M.y % 7 === 3 && chance(.7)) log(M, '🥀', pick(['有人在你的墓前留下了一束白花，没有署名。花下压着一张纸：“我还记得。”|Someone left white flowers at your grave, unsigned. Under them a note: "I remember."', '深夜，守墓人说，你的墓前站着一个陌生的影子，天亮就不见了。|The caretaker says a strange figure stood at your grave at night and was gone by dawn.', '墓碑上你的名字，被人用红漆悄悄划了一道。第二天，它又变回了原样。|Someone scrawled a red line through your name on the stone. By next day it was clean again.']), {}, 'eerie');
    /* your enemies */
    M.enemies.forEach(function (e) {
      if (!chance(.06)) return;
      log(M, '🏢', pick(['你的仇人{n}的公司上市了，他在发布会上谈起了“白手起家”，没有人提起你的家族。|Your enemy {n} took the company public and spoke of "building from nothing". Nobody mentioned your family.', '你的仇人{n}在晚年被人翻出了旧账，一夜之间声名扫地。|Your enemy {n} had old accounts dug up late in life and was ruined overnight.', '{n}老了，他的家业在子孙手里一点点分崩离析。|{n} grew old and watched the estate crumble in his heirs\' hands.']), { n: nm(e) });
    });
    /* rare touching moments between the descendants */
    if (kids.length >= 2 && chance(.06)) log(M, '🤝', '{a}和{b}在你的墓前，为当年的一件小事，终于和解了。|{a} and {b} finally made peace over an old quarrel, standing at your grave.', { a: nm(kids[0]), b: nm(kids[1]) });
    if (gk.length && chance(.05)) log(M, '📖', '{n}翻出了你留下的旧日记，坐在地板上一页一页地读到天亮。|{n} found the diary you left behind and read it page by page on the floor until dawn.', { n: nm(pick(gk)) });
    /* the end of the line */
    var left = alive(M, function (o) { return o.gen >= 2; });
    if (!left.length && !M.ext) {
      M.ext = true;
      log(M, '🌫️', M.pr.length > 1 ? '最后一个记得你的人，也已离开。此后，墓前只剩风。|The last person who remembered you has gone. Only the wind comes to your grave now.' : '没有人留下来。你的故事，到这里就是全部了。|No one was left. This is the whole of your story.', {}, 'end');
    }
    if (M.y >= 150 && !M.done) { M.done = true; log(M, '⏳', '一百五十年过去了。你的名字，变成了族谱里的一行字。|A hundred and fifty years have passed. Your name is a single line in a family register.', {}, 'end'); }
  }

  /* ---------- the screen ---------- */
  UI.afterlife = function () {
    css();
    var M = build(), ov = h('div', { class: 'afl' }), feed = h('div', { class: 'af' }), stats = h('div', { class: 'as' });
    var btns = [];
    function render() {
      var a = alive(M, function (o) { return o.gen >= 2; }), gens = 0; a.forEach(function (o) { gens = Math.max(gens, o.gen); });
      stats.innerHTML = '';
      [T('你离世第{y}年|Year {y} after you', { y: M.y }), T('在世后代{n}人|{n} descendants alive', { n: a.length }), T('已传{g}代|{g} generations', { g: Math.max(1, gens) })].forEach(function (t) { stats.appendChild(h('span', null, t)); });
      feed.innerHTML = '';
      var last = -1;
      M.feed.forEach(function (e) {
        if (e.y !== last) { last = e.y; feed.appendChild(h('div', { class: 'ay' }, T('— 第{y}年 · {c}年 —|— Year {y} · {c} —', { y: e.y, c: M.Y0 + e.y }))); }
        feed.appendChild(h('div', { class: 'ae ' + e.kind }, h('div', { class: 'i' }, e.icon), h('div', null, T(e.s, e.prm))));
      });
      if (!M.feed.length) feed.appendChild(h('div', { class: 'ae end' }, T('你闭上了眼睛。世界还在继续……|You closed your eyes. The world goes on...')));
      var over = M.ext || M.done;
      btns.forEach(function (b) { if (b.dataset.n) b.disabled = over; });
      feed.scrollTop = feed.scrollHeight;
    }
    function go(n) { for (var i = 0; i < n && !(M.ext || M.done); i++) step(M); if (M.ext) { /* let the last entry show */ } render(); }
    function btn(label, n, cls) {
      var b = h('button', { class: cls || '', onclick: function () { go(n); } }, T(label)); b.dataset.n = n; btns.push(b); return b;
    }
    ov.appendChild(h('div', { class: 'ah' }, h('b', null, T('身后 · 时光流转|After You · Time Passes')), h('small', null, T('你已经走了，但他们的日子还在继续。|You are gone, yet their lives go on.'))));
    ov.appendChild(stats); ov.appendChild(feed);
    var bar = h('div', { class: 'ab' });
    bar.appendChild(btn('+1年|+1 yr', 1, 'pri')); bar.appendChild(btn('+5年|+5 yr', 5)); bar.appendChild(btn('+20年|+20 yr', 20));
    bar.appendChild(h('button', { onclick: function () { ov.remove(); } }, T('离开|Leave')));
    ov.appendChild(bar);
    document.body.appendChild(ov);
    go(1);
  };
  UI._afterModel = { build: build, step: step };

  var end0 = UI.ending;
  UI.ending = function (d) {
    var r = end0.apply(this, arguments);
    try {
      var rep = document.querySelector('.report');
      if (!rep || document.querySelector('.aflcard')) return r;
      var card = h('div', { class: 'card aflcard', style: { textAlign: 'center' } },
        h('h5', null, T('身后事|After Death')),
        h('div', { style: { fontSize: '13px', color: 'var(--ink2)', margin: '4px 0 8px' } }, T('看看你走之后，子女们一年一年是怎么过的，谁会来看你。|See how your family fares year after year, and who comes to visit you.')),
        h('button', { class: 'btn', onclick: function () { UI.afterlife(); } }, '🕯️ ' + T('看看身后的世界|Watch What Follows')));
      rep.parentNode.insertBefore(card, rep.nextSibling);
    } catch (e) { console.error(e); }
    return r;
  };
})();
