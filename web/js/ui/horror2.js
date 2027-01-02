/* horror2: a full-screen horror overlay for graves of people you killed, plus eerie and funny stories for the whole game */
(function () {
  'use strict';
  var UI = G.UI, N = G.N;
  if (!UI) return;
  function P() { return G.S && G.S.p; }

  /* ---------- 1. full-screen overlay ---------- */
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var st = document.createElement('style');
    st.textContent = [
      '.hz{position:fixed;inset:0;z-index:99999;background:#000;color:#d8d2d2;display:flex;align-items:center;justify-content:center;padding:28px;text-align:center;overflow:hidden;animation:hzfl 2.6s infinite}',
      '.hz:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 20%,rgba(0,0,0,.92) 88%);pointer-events:none}',
      '.hz:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(120,0,0,.22),transparent 60%);pointer-events:none;animation:hzpulse 3.2s infinite}',
      '.hz .hzc{position:relative;z-index:2;max-width:520px;animation:hzshake 5s infinite}',
      '.hz .hzl{font-size:22px;line-height:1.7;margin:14px 0;opacity:0;animation:hzin 1.4s forwards;letter-spacing:2px;text-shadow:0 0 12px rgba(160,0,0,.7)}',
      '.hz .hzl.red{color:#c21818;font-size:28px;font-weight:700;letter-spacing:6px}',
      '.hz .hzl.glitch{animation:hzin 1.4s forwards,hzgl 2.4s infinite 1.4s}',
      '.hz .hze{font-size:54px;margin:12px 0;opacity:0;animation:hzin 2s forwards,hzbl 4s infinite 2s;filter:drop-shadow(0 0 8px #900)}',
      '.hz .hzb{position:absolute;left:0;right:0;bottom:38px;z-index:3;font-size:14px;color:#777;opacity:0;animation:hzin 1s forwards}',
      '@keyframes hzin{to{opacity:1}}',
      '@keyframes hzfl{0%,100%{filter:brightness(1)}47%{filter:brightness(1)}50%{filter:brightness(.55)}53%{filter:brightness(1)}}',
      '@keyframes hzpulse{0%,100%{opacity:.35}50%{opacity:.9}}',
      '@keyframes hzshake{0%,92%,100%{transform:translate(0,0)}94%{transform:translate(-2px,1px)}96%{transform:translate(2px,-1px)}98%{transform:translate(-1px,0)}}',
      '@keyframes hzgl{0%,92%,100%{transform:none;text-shadow:0 0 12px rgba(160,0,0,.7)}94%{transform:translateX(-3px) skewX(-6deg);text-shadow:3px 0 #f00,-3px 0 #0ff}97%{transform:translateX(3px) skewX(5deg)}}',
      '@keyframes hzbl{0%,44%,50%,100%{transform:scaleY(1)}47%{transform:scaleY(.06)}}',
      '@media (prefers-reduced-motion:reduce){.hz,.hz:after,.hz .hzc,.hz .hzl.glitch,.hz .hze{animation:none!important}.hz .hzl,.hz .hze,.hz .hzb{opacity:1}}'
    ].join('\n');
    document.head.appendChild(st);
  }
  /* lines: strings; a line starting with "!" is shown large in red, "~" glitches, "@" is an emoji row */
  UI.horror = function (lines, o) {
    o = o || {}; css();
    return new Promise(function (resolve) {
      var ov = document.createElement('div'); ov.className = 'hz';
      var box = document.createElement('div'); box.className = 'hzc'; ov.appendChild(box);
      var t = 0.6;
      lines.forEach(function (ln) {
        var d = document.createElement('div'), s = String(ln), cls = 'hzl';
        if (s[0] === '@') { d.className = 'hze'; d.textContent = s.slice(1); }
        else { if (s[0] === '!') { cls += ' red'; s = s.slice(1); } else if (s[0] === '~') { cls += ' glitch'; s = s.slice(1); } d.className = cls; d.textContent = G.L(s); }
        d.style.animationDelay = t + 's'; t += 1.9; box.appendChild(d);
      });
      var hint = document.createElement('div'); hint.className = 'hzb'; hint.textContent = G.L('轻触离开|Tap to leave'); hint.style.animationDelay = (t + 1) + 's'; ov.appendChild(hint);
      var ready = false; setTimeout(function () { ready = true; }, (t + 1) * 1000);
      function close() { if (!ready) return; ov.remove(); resolve(); }
      ov.addEventListener('click', close);
      document.body.appendChild(ov);
      try { if (navigator.vibrate) navigator.vibrate([60, 120, 40, 300, 90]); } catch (e) { }
      if (o.fx) { G.dStart(); Object.keys(o.fx).forEach(function (k) { G.addStat(k, o.fx[k]); }); G.dEnd(); }
    });
  };

  /* ---------- 2. graves of the people you killed ---------- */
  function haunted(n) { return !!(n && (n.victim || /暗杀|Assassinat|雇凶/.test(n.cause || '') || (P().killed || []).some(function (k) { return k.name === n.name; }))); }
  var CLEAN = [
    ['你蹲下来，用袖子擦去碑上的青苔。|You crouch and wipe the moss off the stone with your sleeve.', '~字迹一笔一画露了出来。|The lettering comes up stroke by stroke.', '~不对。那不是{n}的名字。|Wrong. That is not {n}\'s name.', '!是你的名字。|It is yours.', '~名字下面，刻着今天的日期。|Under it is carved today\'s date.'],
    ['你用指甲抠掉碑面的泥。|You scrape the dirt from the stone with your nails.', '~泥土底下，刻着一行你没见过的小字。|Under it is a line of small letters you have never seen.', '~“我知道是你。”|"I know it was you."', '!字是湿的。|The letters are wet.', '@👁️', '~你身后的草，沙沙地响了一下。|The grass behind you rustles.'],
    ['你擦着碑上的照片，想看清{n}的脸。|You wipe the photograph on the stone to see {n}\'s face.', '~玻璃下面的人，慢慢转过了眼睛。|Under the glass, the face slowly turns its eyes.', '!它在看你。|It is looking at you.', '~你越擦，照片越清楚，越像你死的那天的样子。|The more you wipe, the clearer it gets, and the more it looks like you on the day you die.']
  ];
  var VISIT = [
    ['风忽然停了。|The wind suddenly stops.', '~所有的蜡烛，同时朝你倒了过去。|Every candle leans toward you at once.', '~身后传来湿漉漉的脚步声。|Behind you, wet footsteps.', '!一步，一步。|One step. Another.', '@🕯️'],
    ['你把花放在碑前。|You lay the flowers at the foot of the stone.', '~花在你的手里，开始一片片枯萎。|The flowers wither in your hand, petal by petal.', '~{n}的名字，正在被人从里面一点一点抠出来。|{n}\'s name is being gouged out of the stone, from inside.', '!别再来了。|Do not come again.'],
    ['天黑得比往常早。|It gets dark earlier than usual.', '~守墓人的灯在远处晃，却没有人提着它。|The caretaker\'s lantern sways in the distance with nobody holding it.', '~你听见有人在你耳边，轻轻叫了你的名字。|Someone says your name softly in your ear.', '!很近，很近。|So close. So close.', '@👻']
  ];
  var gv = UI.grave;
  UI.grave = function (n, done) {
    var r = gv.apply(this, arguments);
    try {
      var sheets = document.querySelectorAll('.sheet'), sh = sheets[sheets.length - 1];
      if (!sh || !haunted(n)) return r;
      sh.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button.gact'); if (!b) return;
        var tx = b.textContent || '', lines = null;
        if (/清扫|Clean/.test(tx)) lines = G.pick(CLEAN);
        else if (/祭扫|respects/i.test(tx)) lines = G.pick(VISIT);
        if (!lines) return;
        var nm = G.T(n.name);
        setTimeout(function () { UI.horror(lines.map(function (l) { return l.replace(/\{n\}/g, nm); }), { fx: { stress: 10, happy: -6, health: -1, karma: -1 } }); }, 250);
      }, true);
    } catch (e) { }
    return r;
  };

  /* ---------- 3. eerie and funny stories for the whole game ---------- */
  function fxall(c, f) { Object.keys(f || {}).forEach(function (k) { if (k === 'money') c.money(c.$(f[k])); else c.add(k, f[k]); }); }
  function mk(o) {
    return { t: o[0], run: async function (c) {
      var ok = o[3] == null || G.ch(o[3]);
      fxall(c, ok ? o[2] : (o[5] || {}));
      var hz = ok ? o[6] : null;
      if (hz) await UI.horror(hz);
      return ok ? o[1] : (o[4] || o[1]);
    } };
  }
  function T(id, age, title, icon, text, opts, x) {
    x = x || {};
    return { id: 'hz2_' + id, title: title, icon: icon, a: age, rep: 1, cd: x.cd || 12, w: x.w || 1.2,
      if: function (S2, p) { return !x.if || x.if(S2, p); }, t: text, o: opts.map(mk) };
  }
  var deadParent = function () { return N.rel('father', 'mother').some(function (n) { return !n.alive; }); };
  var killer = function (S2, p) { return (p.killed || []).length > 0; };
  G.evs([
    T('lift', [18, 70], '电梯多出来的一层|The Extra Floor', '🛗', '深夜加班，电梯面板上多出了一个你从没见过的楼层：“B7”。灯在闪。|Working late, you notice the elevator panel shows a floor you have never seen: "B7". The light flickers.',
      [['按下去看看|Press it', '电梯往下沉了很久。门开的那一刻，你看见一条长长的走廊，尽头坐着一个背对你的人。你疯了一样按关门键。|The elevator sank for a long time. When the doors opened you saw a long corridor with someone sitting at the far end, back turned. You hammered the close button.', { stress: 9, happy: -3 }, null, null, null, ['电梯往下沉了很久。|The elevator sinks for a long time.', '~门开了。|The doors open.', '~走廊尽头，坐着一个背对着你的人。|At the end of the corridor, someone sits with their back to you.', '!他慢慢地，转了过来。|Slowly, he turns.']],
       ['走楼梯|Take the stairs', '楼梯间的灯一层一层地在你身后熄灭。你跑到一楼才敢回头。|The stairwell lights went out behind you one floor at a time. You did not look back until you reached the ground.', { stress: 5 }],
       ['盯着面板，什么也不按|Stare and press nothing', '几秒钟后，“B7”灭了。电梯照常把你送到一楼。第二天你再也找不到它。|After a few seconds "B7" went dark. The elevator took you down as usual. The next day you could never find it again.', { stress: 2, eq: 1 }]]),
    T('mirror', [12, 70], '镜子里慢半拍的人|The Slow Reflection', '🪞', '你洗脸的时候发现，镜子里的你抬手，比你慢了半拍。|Washing your face, you notice your reflection lifts its hand half a beat after you.',
      [['再试一次|Try again', '这次，镜子里的你没有动。它只是看着你，嘴角一点点向上。|This time the reflection did not move. It only watched you, the corners of its mouth rising slowly.', { stress: 8, happy: -3 }, null, null, null, ['你抬起手。|You raise your hand.', '~镜子里的你，没有动。|Your reflection does not move.', '~它看着你，嘴角一点点向上。|It watches you, its mouth slowly curling.', '!那不是你的笑。|That is not your smile.']],
       ['用毛巾盖住镜子|Cover the mirror with a towel', '你一整晚都觉得，毛巾后面有人在看你。|All night you felt someone watching from behind the towel.', { stress: 4 }],
       ['告诉自己是太累了|Blame being tired', '第二天再看，镜子里的你一切正常。你不太确定，这算好事还是坏事。|The next day it was all normal. You were not sure whether that was good news.', { stress: 2 }]]),
    T('photo', [14, 70], '相册里多出的一张照片|A Photo You Never Took', '📷', '手机相册里多了一张你没拍过的照片：你睡着的样子，从床尾的角度。|Your phone gallery holds a photo you never took: you asleep, from the foot of the bed.',
      [['看拍摄时间|Check the timestamp', '时间是昨天凌晨三点十七分。你家里只有你一个人。|It was taken at 3:17 a.m. last night. You live alone.', { stress: 8, happy: -3 }],
       ['删掉，换一把锁|Delete it and change the lock', '你换了锁。但那一晚，你还是没有睡着。|You changed the lock, but you did not sleep that night either.', { stress: 5, money: -5 }],
       ['拿给朋友看，假装开玩笑|Show a friend as a joke', '朋友笑了，但笑得很勉强，放下手机时手有点抖。|Your friend laughed, not very convincingly, and put the phone down with a slight tremble.', { stress: 2, happy: -1 }]], { if: function (S2, p) { return !(p.spouse); } }),
    T('childfriend', [22, 55], '孩子的“朋友”|The Child\'s "Friend"', '🧒', '孩子总对着空荡荡的墙角说话，说是在和“小灰”玩。你问小灰是谁，孩子说：“它说，它以前就住在这里。”|Your child keeps talking to an empty corner, playing with "Grey". Asked who that is, the child says: "It says it lived here before us."',
      [['蹲下来，也对着墙角说话|Crouch down and talk to the corner too', '你说了句“你好”。孩子笑着说：“它说，你终于肯理它了。”|You said "hello". The child laughed: "It says you finally noticed."', { stress: 6, happy: -2 }, null, null, null, ['你蹲下来，对着墙角轻声说了句“你好”。|You crouch and say "hello" softly to the corner.', '~孩子笑了。|The child laughs.', '~“它说，它一直站在你身后。”|"It says it has been standing behind you all along."']],
       ['带孩子去看医生|Take the child to a doctor', '医生说孩子很健康，只是想象力丰富。但孩子描述的那个“小灰”，医生怎么也想不出是从哪部动画里来的。|The doctor said the child was healthy, just imaginative, yet could not think which cartoon "Grey" came from.', { stress: 3, money: -5 }],
       ['笑笑，不当回事|Laugh it off', '那天夜里，你听见孩子的房间里，有两个人的笑声。|That night you heard two people laughing in the child\'s room.', { stress: 4 }]], { if: function () { return N.rel('child').some(function (k) { var g = N.age(k); return k.alive && g >= 2 && g <= 8; }); } }),
    T('deadcall', [20, 80], '已故亲人的来电|A Call from the Dead', '📞', '凌晨，手机响了。屏幕上是你已经去世的亲人的号码。|At dawn your phone rings. The screen shows the number of a relative who has died.',
      [['接起来|Answer', '电话那头只有很轻的呼吸声，然后有人说：“别怕，我只是来看看你过得好不好。”你哭了很久。|There was only soft breathing, then a voice: "Do not be afraid. I only wanted to see how you are." You cried for a long time.', { stress: 4, happy: 2, eq: 2 }, null, null, null, ['你接起电话。|You answer.', '~电话那头，有很轻的呼吸声。|On the line, faint breathing.', '~“别怕，我只是来看看你过得好不好。”|"Do not be afraid. I only wanted to see if you are well."', '@🕯️']],
       ['不接|Do not answer', '铃声响到第七声，停了。第二天，你发现那个号码，早就已经注销了。|The ring stopped on the seventh. The next day you learned that number had been cancelled long ago.', { stress: 5 }],
       ['回拨过去|Call back', '“您拨打的号码是空号。”你握着手机，站了很久。|"The number you dialled does not exist." You stood holding the phone for a long time.', { stress: 3, happy: -2 }]], { if: deadParent }),
    T('footsteps', [18, 75], '楼上的脚步声|Footsteps Upstairs', '👣', '你住在顶楼，可每天夜里，天花板上都有人来回走动的脚步声。|You live on the top floor, yet every night someone paces across the ceiling.',
      [['爬上天台看看|Go up to the roof', '天台空无一人。只有一排湿漉漉的脚印，从栏杆边走到你的脚下。|The roof was empty, except for a line of wet footprints from the railing to your feet.', { stress: 7, happy: -2 }, null, null, null, ['你推开天台的门。|You push open the roof door.', '~空无一人。|Nobody there.', '~只有一排湿漉漉的脚印。|Only a line of wet footprints.', '!从栏杆边，一直走到你的脚下。|From the railing, all the way to your feet.']],
       ['戴耳机，假装没听见|Wear earphones', '你把音乐开到最大。音乐停的那一刻，脚步声也停在了你的床头。|You turned the music up. When it stopped, so did the footsteps, at your bedside.', { stress: 6 }],
       ['搬家|Move out', '新房东说，那间房之前也住过好几个人，都没住满半年。|The new landlord said several tenants had lived in that flat, none for half a year.', { stress: 2, money: -15 }]]),
    T('doll', [20, 70], '搬了位置的旧玩偶|The Doll Has Moved', '🪆', '你放在柜子顶上的旧玩偶，每天早上都比前一天离床更近一点。|The old doll on top of the wardrobe is a little closer to your bed every morning.',
      [['把它扔掉|Throw it away', '垃圾车把它收走了。第二天早上，它坐在你的枕头边，身上干干净净。|The garbage truck took it. The next morning it sat by your pillow, perfectly clean.', { stress: 8, happy: -3 }, null, null, null, ['你把玩偶扔进了垃圾桶。|You drop the doll in the bin.', '~垃圾车把它收走了。|The truck takes it away.', '~第二天早上。|Next morning.', '!它坐在你的枕头边。|It sits beside your pillow.', '~身上，干干净净。|Perfectly clean.']],
       ['拍下来，看它怎么动|Film it overnight', '视频里什么也没动。只是凌晨三点，你自己从床上坐了起来，对着它说了很久的话。|Nothing moved on the video. At three in the morning you sat up and talked to it for a long time.', { stress: 7 }],
       ['放进盒子，锁起来|Lock it in a box', '盒子里传来很轻的“咚”的一声，像有人，在里面翻了个身。|A soft thump came from the box, like someone turning over inside.', { stress: 4 }]]),
    T('stair', [12, 70], '多出来的一级台阶|One Step Too Many', '🪜', '你走了十年的楼梯，今天忽然多出了一级台阶。你一脚踩空。|You have climbed these stairs for ten years and today there is one step more. Your foot finds only air.',
      [['数一数|Count the steps', '十三级。你确定一直是十二级。回头再数，又变回了十二级。|Thirteen. You are sure it was always twelve. Counting back down, it was twelve again.', { stress: 3, eq: 1 }],
       ['加快脚步上楼|Hurry up', '你冲进家门，把门反锁。门外，有人在轻轻敲门，数着节拍。|You rushed in and locked the door. Outside, someone knocked softly, keeping time.', { stress: 6 }],
       ['笑自己太累|Laugh at being tired', '你真的是太累了。至少，第二天楼梯又一切正常。|You really were tired. At least next day the stairs were normal.', { stress: 1 }]]),
    T('dream', [10, 70], '反复做同一个梦|The Same Dream Again', '🌙', '这已经是第七次，你梦见自己站在一座没有灯的房子里，一间一间地找一个声音。|For the seventh time you dream of standing in a dark house, going room to room looking for a voice.',
      [['今晚试着走进最后一间|Try the last room tonight', '你推开门，屋里是你自己的卧室。床上躺着的人转过头，是你。他说：“你终于来了。”|You pushed the door open and it was your own bedroom. The person on the bed turned; it was you. "You finally came."', { stress: 7, smarts: 1 }, null, null, null, ['梦里，你推开了最后一间屋子的门。|In the dream you push open the last door.', '~是你自己的卧室。|It is your own bedroom.', '~床上躺着一个人，慢慢转过头。|Someone on the bed slowly turns their head.', '!是你。|It is you.']],
       ['去看睡眠门诊|See a sleep clinic', '医生说你压力大。你点点头，没有告诉他，你在梦里记下了那间屋子的门牌号。|The doctor said you were stressed. You nodded and did not tell him you had memorised the room number in the dream.', { stress: -2, money: -8 }],
       ['睡前不看手机|No phone before bed', '梦还在，但你没再走进那栋房子。|The dream remained, but you no longer entered the house.', { stress: -1 }]]),
    T('killerdream', [18, 90], '床前的人影|The Figure at the Bed', '🛏️', '你在半夜惊醒，发现有一个人影站在床前。它没有脸，但你知道它是谁。|You wake in the night to find a figure standing by your bed. It has no face, but you know who it is.',
      [['开灯|Turn on the light', '灯亮了。房间里什么也没有，只是地板上，有一串从门口走到床边的湿脚印，还没有干。|The light came on to an empty room, except for wet footprints from the door to the bed that had not yet dried.', { stress: 12, happy: -6, health: -2 }, null, null, null, ['你在半夜惊醒。|You wake in the night.', '~床前站着一个人影。没有脸。|A figure stands at the bed. It has no face.', '~但你知道，它是谁。|But you know who it is.', '!你伸手去摸灯。|You reach for the lamp.', '~它先开了口：“轮到你了。”|It speaks first: "Your turn."']],
       ['闭上眼睛，什么也不看|Shut your eyes', '你闭着眼，听着它在床边站到天亮。|You kept your eyes shut and listened to it stand there until dawn.', { stress: 8, happy: -4 }],
       ['对它说“对不起”|Whisper "I am sorry"', '房间里静了很久。然后，有一只冰冷的手，很轻很轻地，在你的额头上点了一下。|The room was silent for a long time. Then a cold hand touched your forehead, very lightly.', { stress: 6, karma: 2, happy: -2 }]], { if: killer, w: 3, cd: 6 }),
    T('pocket', [16, 70], '旧外套里的字条|The Note in the Old Coat', '🧥', '你翻出一件多年没穿的外套，口袋里有一张折成小方块的字条。字迹是你自己的。|You dig out a coat you have not worn in years. In the pocket is a folded note in your own handwriting.',
      [['打开看|Unfold it', '上面写着：“如果你读到这句话，说明它已经回来了。别回头。”你完全不记得自己写过。|It read: "If you are reading this, it has come back. Do not turn around." You did not remember writing it.', { stress: 7, happy: -2 }, null, null, null, ['你把字条一点点展开。|You unfold the note bit by bit.', '~是你自己的笔迹。|It is your own handwriting.', '~“如果你读到这句话，说明它已经回来了。”|"If you are reading this, it has come back."', '!“别回头。”|"Do not turn around."']],
       ['直接烧掉|Burn it unread', '火苗忽然窜得老高，屋里有一阵很轻的叹息。|The flame suddenly leapt up and the room let out a faint sigh.', { stress: 5 }],
       ['放回口袋，把外套送人|Put it back and give the coat away', '你把它捐了出去。三个月后，你在一个陌生人身上，看见了那件外套。|You donated it. Three months later you saw that coat on a stranger.', { stress: 3 }]]),
    T('hospital', [22, 80], '深夜医院的走廊|The Hospital Corridor at Night', '🏥', '你在医院陪护到深夜。走廊尽头，一把空轮椅自己慢慢滑了过来。|You keep watch at the hospital until late. At the end of the corridor an empty wheelchair rolls slowly toward you.',
      [['拦住它|Stop it', '轮椅停在你面前，坐垫还是温的。|The wheelchair stopped in front of you; the seat was still warm.', { stress: 6 }],
       ['退回病房，关上门|Retreat into the ward and close the door', '门外，轮子的声音停在了你的门口。|Outside, the sound of wheels stopped at your door.', { stress: 7, happy: -2 }],
       ['去找护士|Fetch a nurse', '护士说，那一层的轮椅，昨天就已经全部送去检修了。|The nurse said every wheelchair on that floor had gone for servicing yesterday.', { stress: 5 }]], { if: function (S2, p) { return p.st.health < 75 || N.rel('father', 'mother', 'spouse').some(function (n) { return n.alive && n.health < 60; }); } }),
    T('tunnel', [16, 60], '夜路上的同行者|The Fellow Traveller', '🌃', '深夜走在没有路灯的小路上，你发现身后的脚步声，和你的步子完全一致。|Walking a lightless road at night you notice footsteps behind you that match yours exactly.',
      [['猛地停下，回头|Stop dead and look back', '身后什么也没有。但你停下之后，那个脚步声，又多走了两步。|There was nothing behind you, but after you stopped the footsteps took two more steps.', { stress: 7 }, null, null, null, ['你猛地停下脚步。|You stop dead.', '~身后的脚步声，没有停。|The footsteps behind you do not stop.', '~一步。两步。|One step. Two.', '!停在了你背后。|They halt right behind you.']],
       ['加快脚步|Walk faster', '它也加快了。你一路跑到有灯光的地方，才发现自己哭了。|It sped up too. You ran all the way to the lights and only then found you were crying.', { stress: 6, fit: 1 }],
       ['大声唱歌壮胆|Sing loudly', '你跑调跑得全村都听见了，但身后的脚步声，再也没有出现。|You sang horribly off-key for the whole village to hear, and the footsteps never came back.', { stress: -1, happy: 2 }]]),
    T('photoface', [14, 70], '合影里多出的脸|An Extra Face in the Group Photo', '🖼️', '整理旧照片时，你发现多年前的一张合影里，后排多出了一张模糊的脸。|Sorting old photos, you notice an extra blurred face in the back row of a group picture from years ago.',
      [['放大看|Zoom in', '那张脸，在你每放大一次的时候，就更靠近镜头一点。|With every zoom, the face came a little closer to the camera.', { stress: 6 }],
       ['问当年的朋友们|Ask old friends', '没有人记得照片里有第二十个人。但所有人，都记得那天，曾多摆了一把椅子。|Nobody remembered a twentieth person, but everybody remembered setting out one chair too many that day.', { stress: 5, eq: 1 }],
       ['把照片收起来|Put the photo away', '你没有再看。但是有时候，你会觉得，书房里有一双眼睛。|You did not look again, yet sometimes you felt eyes in the study.', { stress: 3 }]]),

    /* fun ones */
    T('parrot', [20, 70], '学舌的鹦鹉|The Parrot Repeats You', '🦜', '家里来了客人，你养的鹦鹉忽然一字不差地学起了你昨晚打电话骂老板的话。|When guests arrive, your parrot suddenly repeats word for word what you said about your boss on the phone last night.',
      [['假装没听见|Pretend not to hear', '客人们憋着笑，喝茶喝得格外认真。|The guests held back laughter and drank their tea very attentively.', { happy: 2, stress: 3 }],
       ['对客人解释：“它会乱学”|Explain: "It just makes things up"', '鹦鹉立刻接了一句：“它撒谎。”|The parrot instantly added: "He is lying."', { happy: 4, fame: 1 }],
       ['拿毛巾盖住笼子|Cover the cage', '笼子里传出闷闷的声音：“我还没说完呢。”|A muffled voice came from the cage: "I was not finished."', { happy: 3 }]], { cd: 20 }),
    T('gps', [18, 70], '导航的“捷径”|The GPS Shortcut', '🧭', '导航说“前方一百米右转”，那条路尽头是一片河滩。|The GPS says "turn right in 100 metres", and the road ends at a riverbank.',
      [['相信导航，继续开|Trust it and keep going', '车轮陷进了泥里。一群钓鱼的大爷笑着过来帮你推车，还请你喝了杯茶。|The wheels sank in mud. Some old anglers laughed, helped push the car and even gave you tea.', { happy: 4, money: -5 }],
       ['掉头|Turn around', '导航沉默了两秒，然后说：“正在为您重新规划路线。”语气似乎有点不爽。|The GPS paused two seconds, then said "Recalculating." It sounded a little offended.', { happy: 2 }],
       ['下车问路|Get out and ask', '老乡指了一条你从来不知道的近路，你比原计划早到了半小时。|A local pointed out a shortcut you never knew and you arrived half an hour early.', { happy: 3, eq: 1 }]]),
    T('autocorrect', [16, 60], '输入法的玩笑|Autocorrect Strikes', '⌨️', '你给老板发消息，想写“好的，我马上处理”，输入法把“处理”改成了另一个词。发送之前你没检查。|You message your boss meaning "Okay, I will handle it at once", but autocorrect changes a word. You did not check before sending.',
      [['立刻撤回|Retract at once', '撤回晚了，老板已经回了一个“？？？”。|Too late; your boss had already replied "???".', { stress: 3, happy: -1 }],
       ['大方承认并自嘲|Own up and laugh at it', '老板回了三个笑哭的表情，还说“今晚请你吃饭，压压惊”。|Your boss sent three laughing emojis and offered dinner "to calm your nerves".', { happy: 4, fame: 1 }],
       ['装死|Act dead', '第二天，全公司都在传这句话，你成了新的段子主角。|Next day the whole company quoted it and you became the new punchline.', { happy: 1, stress: 2 }]], { if: function (S2, p) { return !!p.job; } }),
    T('sleeptalk', [16, 50], '梦话被录下来了|Sleep Talking on Record', '💤', '室友把你的梦话录了下来，在早饭时放给大家听。你在录音里，很严肃地在和一只企鹅谈判。|Your roommate recorded you sleep-talking and played it at breakfast. You were negotiating very seriously with a penguin.',
      [['死不承认|Deny everything', '室友把录音设成了你的来电铃声。|Your roommate set the recording as your ringtone.', { happy: 2, stress: 1 }],
       ['反过来问室友，企鹅答应了吗|Ask whether the penguin agreed', '全桌笑得直不起腰。那天以后，大家都叫你“企鹅大使”。|The whole table collapsed in laughter. From then on you were "the Penguin Ambassador".', { happy: 5, fame: 1 }]]),
    T('vending', [10, 70], '自动贩卖机的惊喜|The Vending Machine Bonus', '🥤', '自动贩卖机吐出了你买的饮料，然后一口气又吐出了九瓶。|The vending machine dispenses your drink and then nine more.',
      [['全部抱走|Take them all', '你像搬运工一样，把饮料分给了整栋楼。一下午，你收获了七个“谢谢”和一块蛋糕。|You carried them round the building like a delivery person and earned seven thanks and a slice of cake.', { happy: 5, karma: 1 }],
       ['只拿一瓶，剩下的放着|Take one and leave the rest', '你路过的时候，看见一个小孩正带着满脸的“不敢相信”，在抱着饮料。|Passing later, you saw a child hugging the drinks with a look of utter disbelief.', { happy: 3, karma: 2 }],
       ['打电话通知管理员|Call the operator', '管理员说：“你是今年第一个打电话报告的人。”然后你被奖励了一瓶饮料。|The operator said: "You are the first caller this year." You were rewarded with a drink.', { happy: 2, karma: 3 }]], { cd: 25 }),
    T('dogbbq', [10, 60], '狗偷了邻居的烤肉|The Dog and the Neighbour\'s Barbecue', '🐕', '你家的狗不知怎么溜进了邻居的院子，叼着一整串烤串，得意洋洋地跑了回来。|Your dog slips into the neighbour\'s yard and trots back, proud, carrying a whole skewer of barbecue.',
      [['赔礼道歉，重新买一份|Apologise and buy a replacement', '邻居笑着摆摆手，第二天硬是拉你一起吃烧烤。|The neighbour laughed it off and next day dragged you along to barbecue together.', { happy: 3, karma: 2, money: -5 }],
       ['训狗狗|Scold the dog', '狗狗委屈地看着你，嘴角还挂着一点孜然。|The dog gave you a wounded look, a bit of cumin still on its lips.', { happy: 1 }],
       ['偷偷和狗分享战利品|Share the loot with the dog', '一人一狗，躲在沙发后面吃得津津有味。|You and the dog hid behind the sofa eating happily.', { happy: 4, karma: -1 }]], { cd: 20 })
  ]);
})();
