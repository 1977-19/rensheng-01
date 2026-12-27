/* v46 — 多阶段剧情链事件包（全部原创，共44个事件）
   链1 童年秘密基地与铁盒（5）：埋盒、藏宝图、成年挖盒、伙伴来信、拆迁寻址
   链2 同桌的纸条与暗恋（5）：传纸条、毕业留言、同学聚会重逢、甲方重逢、多年后回信
   链3 被没收的小说与游戏机（4）：没收、期末归还、老师退休、旧物展览
   链4 替人背锅与挡酒（5）：背锅、挡酒、对方升职、翻脸对峙、真相大白
   链5 副业小店（6）：摆摊、网店、职业打假、网红探店、扩张抉择、老顾客回访
   链6 相亲撞见前任（4）：尴尬相亲、父母误会、误会解开、各自安好
   链7 父母的老房子与老照片（5）：翻照片、没寄出的信、下岗往事、寻访故人、老屋处置
   链8 老友的约定（4）：年轻立约、中年提醒、老年旅行、广场舞之争
   链9 荒诞：我家的猫成了网红（3）：走红、带货翻车、猫的退休生活
   链10 荒诞：随口一句话成了表情包（3）：被做成表情包、多年后翻红、本尊下场
   起点为随机事件，回收/后续为 sys:1 且 id 用 v46c_ 前缀，靠 G.v45.plant 与 c.prm 串联；
   分支状态另存 c.S.flags。金额一律 c.$(usd基准)，文本只用第一个竖线分隔中英。 */
(function () {
  'use strict';
  var N = G.N;
  function cn(S, p) { return !!(p && p.country === 'cn'); }
  function spouse() { try { return !!N.spouse(); } catch (e) { return false; } }
  function partner() { try { return !!N.partner(); } catch (e) { return false; } }
  function kids() { try { return N.rel('child').filter(function (n) { return n.alive; }); } catch (e) { return []; } }
  function pars() { try { return N.rel('father', 'mother').filter(function (n) { return n.alive; }); } catch (e) { return []; } }
  function student() { try { return !!G.school.isStudent(); } catch (e) { return false; } }
  function fx(c, eff) {
    if (!eff) return;
    for (var k in eff) {
      var v = eff[k];
      if (k === 'money') c.money(c.$(v));
      else if (k === 'par') pars().forEach(function (n) { try { N.addAff(n, v); N.touch(n); } catch (e) {} });
      else if (k === 'kids') kids().forEach(function (n) { try { N.addAff(n, v); N.touch(n); } catch (e) {} });
      else if (k === 'love') { var pt = null; try { pt = N.partner(); } catch (e) {} if (pt) { try { N.addLove(pt, v); N.touch(pt); } catch (e) {} } }
      else c.add(k, v);
    }
  }
  function R(text, eff) { return function (c) { fx(c, eff); return text; }; }
  function RC(p, okT, okE, noT, noE) {
    return function (c) { if (c.ch(p)) { fx(c, okE); return okT; } fx(c, noE); return noT; };
  }
  function rich(c, usd) { return !!(c.p && c.p.money > c.$(usd)); }
  function prm(c) { return c.prm || {}; }

  G.evs([

    /* ============ 链1 童年秘密基地与铁盒（5） ============ */
    { id: 'v46_tiehe_mai', a: [7, 12], era: 1985, good: 1, w: 1.2,
      if: function (S, p) { return cn(S, p) && !S.flags.v46Tiehe; },
      title: '秘密基地的铁盒|The Tin Box at the Secret Base', icon: '🗝️',
      t: '你和最好的伙伴在老槐树后发现一块没人管的空地，宣布这里是秘密基地。伙伴提议：把最宝贝的东西装进饼干铁盒埋下去，等长大了再挖，看看谁先发财。|You and your best friend claim the empty lot behind the old locust tree as your secret base. Your friend suggests burying your treasures in a biscuit tin and digging it up as grown-ups to see who got rich first.',
      o: [
        { t: '塞进零花钱和弹珠，郑重埋下|Bury your pocket money and marbles',
          run: function (c) { var n = c.pick(['小石头', '阿亮', '豆豆', '小芬']); c.S.flags.v46Tiehe = 1; fx(c, { happy: 7, eq: 3 }); G.v45.plant('v46c_tiehe_tu', c.ri(3, 5), { name: n, mode: 'money' }); return '你把攒了半年的零花钱和最亮的弹珠放进去，' + n + '放了一封写给未来的信。你们拉钩：谁偷挖谁是小狗。|You put in half a year of pocket money and your shiniest marbles; ' + n + ' added a letter to the future. Pinky swear: whoever digs early is a puppy.'; } },
        { t: '只放一张藏宝图，宝贝自己留着|Bury only a treasure map, keep the goods',
          run: function (c) { var n = c.pick(['小石头', '阿亮', '豆豆', '小芬']); c.S.flags.v46Tiehe = 1; fx(c, { happy: 5, smarts: 3, karma: -2 }); G.v45.plant('v46c_tiehe_tu', c.ri(3, 5), { name: n, mode: 'map' }); return '你偷偷把零花钱揣回兜里，只埋了张画得歪歪扭扭的藏宝图。' + n + '还夸你想得周到，你有点心虚。|You quietly kept your money and buried only a crooked treasure map. ' + n + ' praised your planning; you felt a twinge of guilt.'; } },
        { t: '怕被大人发现，提议藏床底下|Hide it under the bed instead',
          run: function (c) { var n = c.pick(['小石头', '阿亮', '豆豆']); c.S.flags.v46Tiehe = 1; fx(c, { happy: 3, eq: 2 }); G.v45.plant('v46c_tiehe_tu', c.ri(3, 5), { name: n, mode: 'bed' }); return '铁盒最终藏进了你的床底。' + n + '有点失望，说这不叫秘密基地，这叫储物间。|The tin ended up under your bed. ' + n + ' was disappointed: that is not a secret base, that is storage.'; } }
      ] },
    { id: 'v46c_tiehe_tu', a: [0, 120], sys: 1,
      title: '藏宝图不见了|The Map Is Gone', icon: '🗺️',
      t: function (c) { var m = prm(c); var n = m.name || '小伙伴';
        if (m.mode === 'bed') return '大扫除那天，妈妈从你床底拖出那个铁盒，问里面装的什么宝贝。' + n + '正好来找你玩，站在门口直冲你使眼色。|During spring cleaning, Mom drags the tin from under your bed and asks what treasure is inside. ' + n + ' is at the door, winking frantically.';
        return '几年过去，秘密基地的围墙刷了新漆，藏宝图早不知道塞哪了。' + n + '却记得清清楚楚，放学路上神神秘秘地问你：铁盒还埋在那儿吧，没偷挖吧？|Years pass, the base wall got repainted, and the map is lost. But ' + n + ' remembers everything and asks on the way home: the tin is still buried there, right? You did not dig early?'; },
      o: [
        { t: '发誓没偷挖，约好成年那天一起挖|Swear you waited, promise to dig as adults',
          run: function (c) { var m = prm(c); fx(c, { happy: 6, eq: 4, karma: 4 }); G.v45.plant('v46c_tiehe_wa', c.ri(12, 18), { name: m.name, mode: m.mode }); return '你们在槐树下重新拉了钩，还在树干上刻了道印子。很多年后你才知道，那道印子比铁盒更难找。|You pinky-swore again under the tree and carved a mark in the trunk. Years later you would learn the mark was harder to find than the tin.'; } },
        { t: '心虚坦白，其实早就想挖了|Confess you have been tempted',
          run: function (c) { var m = prm(c); fx(c, { happy: 3, eq: 3, stress: -3 }); G.v45.plant('v46c_tiehe_wa', c.ri(12, 18), { name: m.name, mode: m.mode, confessed: 1 }); return '对方愣了两秒，忽然大笑：我也想挖，就是怕你骂。原来两个人都忍得很辛苦。|Your friend froze, then burst out laughing: me too, I was just afraid you would scold me. You had both been suffering in silence.'; } },
        { t: '提议现在就挖，夜长梦多|Dig it up now, no time like the present',
          run: function (c) { var m = prm(c); fx(c, { happy: 5, stress: 3 }); G.v45.plant('v46c_tiehe_wa', 1, { name: m.name, mode: m.mode, early: 1 }); return '你们约好周末带上小铲子。可周末下起大雨，计划一拖再拖，拖着拖着就长大了。|You planned a weekend dig with little shovels. Rain postponed it, then life did, and somehow you grew up.'; } }
      ] },
    { id: 'v46c_tiehe_wa', a: [0, 120], sys: 1, good: 1,
      title: '成年后去挖铁盒|Digging Up the Tin as an Adult', icon: '⛏️',
      t: function (c) { var m = prm(c); var n = m.name || '老伙伴';
        return '回老家办事，你路过那棵老槐树，忽然想起埋了多年的铁盒。空地边上新修了停车场，树还在，刻痕却找不着了。你给' + n + '发了消息，对方秒回：你终于想起来了，我等这条消息等了十几年。|Back in your hometown, you pass the old locust tree and remember the tin buried years ago. A parking lot borders the lot now; the tree stands, the carved mark is gone. You message ' + n + ', who replies instantly: finally, I waited over a decade for this text.'; },
      o: [
        { t: '请假也要挖，带上金属探测仪|Take leave and dig, metal detector in hand', sub: '花点小钱|Costs a little',
          run: function (c) { var m = prm(c); c.money(-c.$(400)); fx(c, { happy: 8, fit: 3, stress: 3 }); G.v45.plant('v46c_tiehe_xin', 1, { name: m.name, mode: m.mode, found: c.ch(.7) ? 1 : 0 }); return '你们在保安狐疑的目光里刨了一下午，邻居大爷搬着小板凳来围观，还热心指点：再往左半米，当年那块地我种过葱。|You dug all afternoon under the guard suspicious gaze while a neighbor watched from a stool, helpfully advising: half a meter left, I grew scallions there.'; } },
        { t: '先拍照发朋友圈，悬赏定位|Post photos and crowdsource the spot',
          run: function (c) { var m = prm(c); fx(c, { happy: 6, fame: 3, eq: 3 }); G.v45.plant('v46c_tiehe_xin', 1, { name: m.name, mode: m.mode, found: c.ch(.55) ? 1 : 0, viral: 1 }); return '帖子意外火了，评论区全是晒自家铁盒的网友，还有人认真画了地形分析图。童年这东西，果然人人都有一个。|The post went mildly viral. Comments filled with other peoples buried tins, plus one earnest terrain analysis. Everyone, it turns out, buried something.'; } },
        { t: '算了，留个念想也挺好|Leave it buried, keep the memory',
          run: function (c) { var m = prm(c); fx(c, { happy: 4, eq: 4 }); G.v45.plant('v46c_tiehe_chai', c.ri(4, 7), { name: m.name, mode: m.mode }); return '你们在树下吃了顿烧烤，聊起小时候的事笑到拍桌。铁盒继续睡在土里，像个没拆的盲盒。|You had barbecue under the tree, laughing over childhood stories. The tin keeps sleeping underground, an unopened mystery box.'; } }
      ] },
    { id: 'v46c_tiehe_xin', a: [0, 120], sys: 1, good: 1,
      title: '铁盒打开了|The Tin, Opened', icon: '💌',
      t: function (c) { var m = prm(c); var n = m.name || '老伙伴';
        if (!m.found) return '挖了两个周末，铁盒始终没露面，倒是挖出一堆酒瓶盖和一辆锈得只剩铃铛的玩具车。' + n + '蹲在坑边说：会不会当年埋得太深，或者被修路的挖走了？|Two weekends of digging, no tin, only bottle caps and a toy car rusted down to its bell. ' + n + ' crouches by the pit: too deep, maybe, or the road crew took it?';
        if (m.mode === 'map') return '铁盒挖出来了，锈得像块砖。撬开一看：只有你那张藏宝图，和' + n + '写给未来的信。信里说，要把零花钱分你一半，因为你家那年比较难。|The tin comes up rusted like a brick. Inside: only your map, and the letter ' + n + ' wrote to the future, promising to split the pocket money because your family had a hard year.';
        if (m.mode === 'bed') return '床底那只铁盒居然还在老房子的储物间里，妈妈一直没舍得扔。打开一看，弹珠蒙了灰，信纸脆得像薯片。|The under-bed tin survived in the old house storeroom; Mom never had the heart to toss it. Marbles dusty, letter crisp as a chip.';
        return '铁盒挖出来了！零花钱的纸币黏成了一坨，弹珠倒是颗颗发亮。' + n + '展开那封写给未来的信，读到一半就笑出了声，笑着笑着又安静下来。|The tin is out. The banknotes fused into a lump, but the marbles still shine. ' + n + ' unfolds the letter to the future, laughs halfway through, then goes quiet.'; },
      o: [
        { t: '把信裱起来，弹珠一人一半|Frame the letter, split the marbles',
          if: function (c) { return !!prm(c).found; },
          run: function (c) { fx(c, { happy: 11, karma: 5, eq: 4 }); c.major('挖出了童年的铁盒|Dug up the childhood tin box'); G.v45.plant('v46c_tiehe_chai', c.ri(5, 8), { name: prm(c).name, kept: 1 }); return '信里写着长大要一起开小卖部、买整箱冰棍。你们当晚真买了一箱，分给了楼下乘凉的老人小孩。|The letter dreamed of opening a corner shop and buying a whole crate of popsicles. That night you actually bought the crate and shared it with the neighbors downstairs.'; } },
        { t: '没挖到也认了，请对方吃顿好的|No tin, no sulking, dinner is on you',
          if: function (c) { return !prm(c).found; },
          run: function (c) { c.money(-c.$(600)); fx(c, { happy: 7, eq: 5 }); G.v45.plant('v46c_tiehe_chai', c.ri(5, 8), { name: prm(c).name, kept: 0 }); return '你们把坑填平，还种了棵小树苗。' + (prm(c).name || '老伙伴') + '说，盒子找不到了没关系，人还在就行。这话听着像段子，却很真。|You filled the pit and planted a sapling. The box is lost, your friend said, but the people are still here. It sounded like a joke and landed like truth.'; } },
        { t: '把当年的零花钱捐给社区图书角|Donate the old pocket money to the book corner',
          if: function (c) { return !!prm(c).found; },
          run: function (c) { c.money(-c.$(800)); fx(c, { happy: 9, karma: 8, fame: 2 }); G.v45.plant('v46c_tiehe_chai', c.ri(5, 8), { name: prm(c).name, kept: 1 }); return '银行说黏连的纸币只能按残损币兑换，你们干脆添了点钱，在社区图书角捐了个小书架，牌子上写着秘密基地。|The bank would only redeem the fused notes at a discount, so you topped it up and donated a bookshelf to the community book corner, labeled Secret Base.'; } }
      ] },
    { id: 'v46c_tiehe_chai', a: [0, 120], sys: 1,
      title: '老槐树要拆迁了|The Old Tree Faces Demolition', icon: '🏗️',
      t: function (c) { var n = prm(c).name || '老伙伴';
        return '老家片区改造，公告贴出来了：老槐树保留，但空地要改成口袋公园。' + n + '打来电话，说施工队下周进场，问你要不要回去看看，顺便在公园建成后认领一张长椅。|The old neighborhood is being renovated. The locust tree stays, but the lot becomes a pocket park. ' + n + ' calls: crews arrive next week, want to come back and maybe sponsor a bench when it opens?'; },
      o: [
        { t: '回去认领长椅，刻上秘密基地|Go back and sponsor the bench',
          if: function (c) { return rich(c, 1000); },
          run: function (c) { c.money(-c.$(2500)); fx(c, { happy: 10, karma: 6, fame: 2 }); c.major('为童年秘密基地认领了长椅|Sponsored a bench for the childhood secret base'); return '长椅的铭牌上刻着秘密基地四个字。开园那天，几个小孩在长椅边宣布这里归他们了，你和' + (prm(c).name || '老伙伴') + '对视一笑，正式交接。|The bench plaque reads Secret Base. On opening day some kids claimed the spot as theirs; you and your friend exchanged a smile and formally handed it over.'; } },
        { t: '远程视频云监工，寄一包花种|Supervise by video, mail flower seeds',
          run: function (c) { c.money(-c.$(300)); fx(c, { happy: 6, eq: 3 }); return '你寄去一包太阳花种子，' + (prm(c).name || '老伙伴') + '撒在树下。夏天开花时他发来照片，红红黄黄一片，像小时候的弹珠。|You mailed sunflower seeds; your friend scattered them under the tree. Summer photos showed red and gold blooms, like childhood marbles.'; } },
        { t: '不回去了，把照片存进相册|Skip the trip, save the photos',
          run: function (c) { fx(c, { happy: -3, eq: 3, stress: 2 }); return '你把老照片一张张存好，备注写上年份。有些地方回不去了，但记得它的人还在，这就够了。|You archived the old photos with dates. Some places cannot be revisited, but the people who remember them remain. That is enough.'; } }
      ] },

    /* ============ 链2 同桌的纸条与暗恋（5） ============ */
    { id: 'v46_zhitiao', a: [13, 18], era: 1990, w: 1.2,
      if: function (S, p) { return cn(S, p) && student() && !S.flags.v46Zhitiao; },
      title: '同桌的纸条|Notes from Your Desk Mate', icon: '📝',
      t: '数学课上，同桌把一张折成小方块的纸条推过来，上面画着老师的卡通头像，旁边写着：下课去小卖部吗，我请你吃辣条。你心跳得比下课铃还响。|In math class your desk mate slides over a folded note with a cartoon of the teacher and the words: snack shop after class? Spicy strips on me. Your heart beats louder than the bell.',
      o: [
        { t: '回一张纸条，画得比对方还认真|Reply with an even better drawing',
          run: function (c) { var n = c.pick(['林晓雨', '陈子航', '苏晴', '高翔']); c.S.flags.v46Zhitiao = 1; fx(c, { happy: 8, eq: 4, smarts: -2 }); G.v45.plant('v46c_zhitiao_biye', c.ri(2, 4), { name: n, mode: 'warm' }); return '从此你们的课本边角全是小人儿和暗号。' + n + '的字写得歪歪扭扭，你却觉得比印刷体好看。|From then on your textbook margins filled with doodles and codes. The handwriting was crooked, and you thought it beat print.'; } },
        { t: '假装专心听讲，纸条收进笔袋|Feign focus, stash the note in your pencil case',
          run: function (c) { var n = c.pick(['林晓雨', '陈子航', '苏晴', '高翔']); c.S.flags.v46Zhitiao = 1; fx(c, { happy: 4, smarts: 3, stress: 3 }); G.v45.plant('v46c_zhitiao_biye', c.ri(2, 4), { name: n, mode: 'shy' }); return '你一本正经记笔记，余光却瞟了纸条八百遍。放学时' + n + '还是把辣条塞给了你，说不去也得吃。|You took notes with great seriousness and glanced at the note eight hundred times. After school the spicy strips were thrust at you anyway.'; } },
        { t: '大方回应：好啊，AA制|Answer openly: sure, split the bill',
          run: function (c) { var n = c.pick(['林晓雨', '陈子航', '苏晴']); c.S.flags.v46Zhitiao = 1; fx(c, { happy: 6, eq: 5 }); G.v45.plant('v46c_zhitiao_biye', c.ri(2, 4), { name: n, mode: 'buddy' }); return '你们成了小卖部固定搭子，辣条、汽水、五毛的冰袋，青春的味道就是这么廉价又上头。|You became fixed snack-shop partners: spicy strips, soda, cheap ice pops. Youth tasted inexpensive and addictive.'; } }
      ] },
    { id: 'v46c_zhitiao_biye', a: [0, 120], sys: 1,
      title: '毕业留言册|The Graduation Yearbook', icon: '🎓',
      t: function (c) { var n = prm(c).name || '同桌';
        return '毕业前最后一周，留言册在教室里传来传去。' + n + '在你那页写了满满一面，最后一句是：以后别把我忘了啊。字迹难得工整，像练过很多遍。|In the last week before graduation, yearbooks circulate. ' + n + ' filled your page, ending with: do not forget me, okay? The handwriting is unusually neat, as if practiced.'; },
      o: [
        { t: '认真回写一整页，留了联系方式|Write a full page back, leave your contact',
          run: function (c) { var m = prm(c); fx(c, { happy: 8, eq: 4 }); G.v45.plant('v46c_zhitiao_juhui', c.ri(10, 16), { name: m.name, mode: m.mode, kept: 1 }); return '你写了又划，划了又写，最后只留下一句朴素的祝福。散伙饭那天大家哭成一片，汽水喝出了白酒的气势。|You wrote, crossed out, rewrote, and settled on a plain blessing. At the farewell dinner everyone cried and drank soda like baijiu.'; } },
        { t: '只写一句前程似锦，落荒而逃|Write one cliche line and flee',
          run: function (c) { var m = prm(c); fx(c, { happy: -3, eq: 2, stress: 4 }); G.v45.plant('v46c_zhitiao_juhui', c.ri(10, 16), { name: m.name, mode: m.mode, kept: 0 }); return '你憋了半天只写出四个字，塞回留言册就跑。多年后想起，脚趾还是能抠出三室一厅。|You managed four stiff characters and fled. Years later the memory still makes your toes curl.'; } },
        { t: '把当年的纸条夹进留言册还回去|Return the old note tucked in the yearbook',
          run: function (c) { var m = prm(c); fx(c, { happy: 9, eq: 5, karma: 3 }); G.v45.plant('v46c_zhitiao_juhui', c.ri(10, 16), { name: m.name, mode: m.mode, kept: 1, note: 1 }); return '对方翻到那张发黄的纸条，愣了好久，然后笑了：你居然还留着。教室窗外的蝉鸣忽然变得很响。|They found the yellowed note, froze, then smiled: you kept it. The cicadas outside suddenly sounded very loud.'; } }
      ] },
    { id: 'v46c_zhitiao_juhui', a: [0, 120], sys: 1,
      title: '同学聚会重逢|Reunion', icon: '🥂',
      t: function (c) { var n = prm(c).name || '老同桌';
        return '毕业十几年后，同学聚会订在学校对面的小馆子。' + n + '推门进来，发型换了，笑起来还是老样子。班长起哄：你俩当年可是同桌啊。满桌人都在看热闹。|Over a decade after graduation, the reunion is at the little restaurant across from school. ' + n + ' walks in, new hairstyle, same laugh. The class monitor teases: you two were desk mates, remember? The whole table watches.'; },
      o: [
        { t: '大方叙旧，聊聊这些年|Catch up openly about the years',
          run: function (c) { var m = prm(c); fx(c, { happy: 9, eq: 5 }); G.v45.plant('v46c_zhitiao_jiafang', c.ri(3, 6), { name: m.name, mode: m.mode, kept: m.kept }); return '你们聊工作、聊房贷、聊发际线，笑点还是当年那些。散场时互加了好友，备注改成了全名，成年人的体面。|You talked jobs, mortgages, hairlines, laughing at the old jokes. You re-added each other as contacts, full names in the remarks. Adult decorum.'; } },
        { t: '只敬一杯酒，保持距离|One toast, keep a polite distance',
          if: function (c) { return spouse() || partner(); },
          run: function (c) { var m = prm(c); fx(c, { happy: 5, eq: 6, love: 4 }); G.v45.plant('v46c_zhitiao_xin', c.ri(4, 7), { name: m.name, mode: 'settled' }); return '你举杯说了句好久不见，又把话题引回全桌。回家路上你给伴侣讲了这段往事，对方听完说：难怪你辣条吃得那么香。|You toasted, steered talk back to the table, and told your partner the story on the way home. No wonder you love spicy strips, they said.'; } },
        { t: '借酒劲问出当年没问的话|Liquid courage: ask the old question',
          run: function (c) { var m = prm(c); fx(c, { happy: 6, stress: 5, eq: 3 }); G.v45.plant('v46c_zhitiao_jiafang', c.ri(3, 6), { name: m.name, mode: m.mode, asked: 1 }); return '散场后在路边，你问：当年那张纸条，是不是不只是约辣条？对方笑而不答，只说下次聚会别迟到。悬念留得恰到好处。|Outside afterward you asked: that note back then, was it only about spicy strips? A smile, no answer, just: do not be late next reunion. Perfectly unresolved.'; } }
      ] },
    { id: 'v46c_zhitiao_jiafang', a: [0, 120], sys: 1,
      title: '同桌成了甲方|Your Desk Mate, Now the Client', icon: '💼',
      t: function (c) { var n = prm(c).name || '老同桌';
        return '世界真小：公司新项目招标，客户方负责人走进会议室，正是' + n + '。对方一本正经地递名片，嘴角却压不住笑。你的方案PPT还停在第一页。|Small world: the client lead for the new project walks in, and it is ' + n + ', handing over a business card with a barely suppressed grin. Your deck sits on slide one.'; },
      o: [
        { t: '公事公办，方案做到无可挑剔|All business, flawless proposal',
          if: function (c) { return !!c.p.job; },
          run: function (c) { var m = prm(c); c.money(c.$(6000)); fx(c, { happy: 8, eq: 6, stress: 4 }); G.v45.plant('v46c_zhitiao_xin', c.ri(4, 7), { name: m.name, mode: 'client' }); return '项目顺利拿下。庆功宴上' + (m.name || '对方') + '说：当年抄我作业的人，现在方案写得比我还细。满桌哄笑，你举杯认领。|You won the project. At the celebration they said: the kid who copied my homework now writes tighter proposals than me. You raised your glass and owned it.'; } },
        { t: '私下请吃辣条，叙旧不谈生意|Spicy strips, nostalgia, no business talk',
          run: function (c) { var m = prm(c); c.money(-c.$(400)); fx(c, { happy: 9, eq: 4 }); G.v45.plant('v46c_zhitiao_xin', c.ri(4, 7), { name: m.name, mode: 'client' }); return '你们在便利店门口蹲着吃辣条，像当年课间十分钟。生意归生意，交情归交情，分得清清楚楚。|You squatted outside a convenience store eating spicy strips, like a ten-minute class break. Business is business, friendship is friendship.'; } },
        { t: '主动申请回避这个项目|Recuse yourself from the project',
          if: function (c) { return !!c.p.job; },
          run: function (c) { var m = prm(c); fx(c, { eq: 7, karma: 5, happy: 3 }); G.v45.plant('v46c_zhitiao_xin', c.ri(4, 7), { name: m.name, mode: 'client' }); return '你向领导说明了情况，换了同事对接。' + (m.name || '对方') + '听说后发来消息：还是当年那个讲规矩的同桌。|You disclosed the connection and handed the account to a colleague. Word got back: still the rule-abiding desk mate from back then.'; } }
      ] },
    { id: 'v46c_zhitiao_xin', a: [0, 120], sys: 1, good: 1,
      title: '多年后的一封回信|A Reply, Many Years Later', icon: '✉️',
      t: function (c) { var n = prm(c).name || '老同桌';
        return '整理旧物时，你翻到毕业留言册，拍了张照发给' + n + '。对方回了一段长长的语音，说起当年纸条、辣条和没说出口的话，末了补一句：现在说这些，就是觉得青春没白过。|Sorting old things, you find the yearbook and send a photo to ' + n + '. Back comes a long voice message about notes, spicy strips and unsaid words, ending with: saying it now just means youth was not wasted.'; },
      o: [
        { t: '回一段同样长的语音|Reply with an equally long voice message',
          run: function (c) { fx(c, { happy: 10, eq: 5 }); c.major('和老同桌把青春聊透了|Finally talked youth through with an old desk mate'); return '你们你一句我一句聊到深夜，像把当年的纸条传完了最后一程。有些话迟到十几年，依然算数。|You traded messages past midnight, passing that old note its final stretch. Some words arrive a decade late and still count.'; } },
        { t: '约上老同学，再办一次小聚|Gather the old classmates once more',
          run: function (c) { c.money(-c.$(1200)); fx(c, { happy: 9, eq: 5, fame: 2 }); return '小聚订在学校对面的馆子，老板居然还记得你们这届。辣条管够，谁也不许提房贷。|The mini-reunion returns to the restaurant across from school; the owner remembers your class. Unlimited spicy strips, mortgage talk banned.'; } },
        { t: '把留言册捐给校史馆|Donate the yearbook to the school archive',
          run: function (c) { fx(c, { happy: 7, karma: 6, fame: 3 }); return '校史馆老师说，这类实物最受学生欢迎。你的青春被放进玻璃柜，旁边是新一届的留言册，字迹一样歪歪扭扭。|The archivist says such artifacts are student favorites. Your youth sits in a glass case beside the newest yearbook, handwriting just as crooked.'; } }
      ] },

    /* ============ 链3 被没收的小说与游戏机（4） ============ */
    { id: 'v46_moshou', a: [10, 17], era: 1985, bad: 1, w: 1.2,
      if: function (S, p) { return cn(S, p) && student() && !S.flags.v46Moshou; },
      title: '被没收的宝贝|Confiscated Treasure', icon: '🎮',
      t: '自习课上你正看到小说最精彩处，或者游戏机刚打到最后一关，班主任悄无声息地站在身后，伸出了手：拿来，期末再还你。全班鸦雀无声。|In study hall, right at the best chapter or the final boss, your homeroom teacher materializes behind you, hand out: hand it over, back at term end. The class holds its breath.',
      o: [
        { t: '乖乖上交，眼巴巴看着它进抽屉|Surrender it and watch it enter the drawer',
          run: function (c) { var item = c.pick(['武侠小说', '掌上游戏机', '漫画合订本']); c.S.flags.v46Moshou = 1; fx(c, { happy: -6, smarts: 3, stress: 4 }); G.v45.plant('v46c_moshou_huan', 1, { item: item, mode: 'good' }); return '你的' + item + '被锁进了讲台抽屉。从此你上课格外认真，一半是悔过，一半是惦记抽屉里的它。|Your treasure is locked in the podium drawer. You focus in class like never before, half remorse, half longing for the drawer.'; } },
        { t: '狡辩这是借的，求老师通融|Plead that it is borrowed, beg for mercy',
          run: function (c) { var item = c.pick(['武侠小说', '掌上游戏机', '漫画合订本']); c.S.flags.v46Moshou = 1; fx(c, { happy: -4, eq: 4, stress: 5 }); G.v45.plant('v46c_moshou_huan', 1, { item: item, mode: 'plead' }); return '老师面无表情：借的更要保管好，期末让你朋友亲自来领。你编的借口把自己都绕晕了。|Borrowed? Then guard it better, the teacher said. Your friend can collect it at term end. Your own excuse confused even you.'; } },
        { t: '趁老师转身，把备用的掏出来|Produce the backup copy when she turns',
          run: function (c) { var item = c.pick(['武侠小说', '掌上游戏机']); c.S.flags.v46Moshou = 1; fx(c, { happy: 5, eq: 3, karma: -3, smarts: -2 }); G.v45.plant('v46c_moshou_huan', 1, { item: item, mode: 'backup' }); return '道高一尺魔高一丈，你还有一本续集/一台旧机。同桌看你的眼神充满敬畏，也充满了想借的光。|Every confiscation has a sequel: you had a backup. Your desk mate gazed with awe, and a clear desire to borrow it.'; } }
      ] },
    { id: 'v46c_moshou_huan', a: [0, 120], sys: 1,
      title: '期末归还日|Return Day', icon: '🔓',
      t: function (c) { var m = prm(c); var item = m.item || '宝贝';
        if (m.mode === 'backup') return '期末，班主任拉开抽屉归还' + item + '，意味深长地看着你：听说你还有一本续集？消息传得比上课铃还快。|At term end the teacher returns your ' + item + ' with a meaningful look: I hear there is a sequel. News travels faster than the class bell.';
        return '期末最后一天，班主任拉开那个神秘抽屉，把' + item + '递还给你，封面还夹着一张纸条：看完这本，记得看点别的。|On the last day of term, the teacher opens the mystery drawer and returns your ' + item + ', a note tucked in the cover: when you finish this, read something else too.'; },
      o: [
        { t: '如获至宝，当晚通宵看完|Treasure regained, binge it all night',
          run: function (c) { var m = prm(c); fx(c, { happy: 9, health: -3, smarts: 2 }); G.v45.plant('v46c_moshou_tuixiu', c.ri(18, 28), { item: m.item, mode: m.mode }); return '失而复得的快乐翻倍。你顶着黑眼圈去领成绩单，老师看你一眼，什么都没说，嘴角却动了动。|Recovered joy counts double. You collected your report card with dark circles; the teacher glanced at you, said nothing, and almost smiled.'; } },
        { t: '把纸条收藏起来，认真道谢|Keep the note, say a proper thank-you',
          run: function (c) { var m = prm(c); fx(c, { happy: 7, eq: 6, karma: 4 }); G.v45.plant('v46c_moshou_tuixiu', c.ri(18, 28), { item: m.item, mode: m.mode, note: 1 }); return '你把纸条夹进课本，说了声谢谢老师。老师摆摆手：下学期别让我再没收了，抽屉都满了。|You tucked the note into your textbook and thanked her. She waved it off: next term, spare me, the drawer is full.'; } },
        { t: '转手借给同桌，收两包辣条租金|Lend it to your desk mate for two packs of spicy strips',
          run: function (c) { var m = prm(c); fx(c, { happy: 6, eq: 4 }); G.v45.plant('v46c_moshou_tuixiu', c.ri(18, 28), { item: m.item, mode: m.mode }); return '地下图书馆重新开张，你的' + (m.item || '宝贝') + '在班里传阅了一整个暑假，回来时多了好几处折角，都是大家的读后感。|The underground library reopened; your treasure circulated all summer and came back with dog-eared pages, a collective book review.'; } }
      ] },
    { id: 'v46c_moshou_tuixiu', a: [0, 120], sys: 1, good: 1,
      title: '老师退休了|Your Teacher Retires', icon: '👩‍🏫',
      t: function (c) { var item = prm(c).item || '那件宝贝';
        return '老同学群里发来消息：班主任今年退休，学校办欢送会，征集老物件办个小展览，点名想要当年没收过的' + item + '之类的东西。你看着书架上那件旧物，忽然有点舍不得，又有点想笑。|The class group chat announces your homeroom teacher is retiring. The school is collecting old items for a small exhibition, specifically confiscated treasures like your ' + item + '. You look at it on your shelf, torn between reluctance and laughter.'; },
      o: [
        { t: '亲自送去，再陪老师吃顿饭|Deliver it in person and stay for dinner',
          run: function (c) { var m = prm(c); c.money(-c.$(800)); fx(c, { happy: 11, eq: 5, karma: 5 }); G.v45.plant('v46c_moshou_zhanlan', 1, { item: m.item, mode: 'visit' }); return '老师头发白了大半，一见你就喊出你的学号。她说你们那届最皮，也最让人惦记。那顿饭吃得很慢，像把一学期的话都补上了。|Her hair is mostly white, yet she calls out your student number on sight. Your class was the naughtiest, she says, and the most missed. Dinner was slow, catching up a whole term of words.'; } },
        { t: '寄过去，附一封手写信|Mail it with a handwritten letter',
          run: function (c) { var m = prm(c); c.money(-c.$(300)); fx(c, { happy: 8, eq: 4, karma: 4 }); G.v45.plant('v46c_moshou_zhanlan', 1, { item: m.item, mode: 'mail' }); return '信里你写：当年觉得您严，现在才懂那是护着我们。快递寄出后你盯着物流看了好几天，比等网购还上心。|Your letter says: back then you seemed strict; now I know it was protection. You tracked the parcel for days, more anxiously than any online order.'; } },
        { t: '舍不得原件，送一本同款新的|Keep the original, send a fresh copy',
          run: function (c) { var m = prm(c); c.money(-c.$(500)); fx(c, { happy: 6, eq: 3 }); G.v45.plant('v46c_moshou_zhanlan', 1, { item: m.item, mode: 'copy' }); return '你在旧物和新品之间纠结半天，最后原件留家，新品送展，附言：原件已成传家宝，恕不外借。|You agonized, then kept the original at home and sent a new copy with a note: the original is now a family heirloom, not for loan.'; } }
      ] },
    { id: 'v46c_moshou_zhanlan', a: [0, 120], sys: 1, good: 1,
      title: '没收物品展览|The Confiscation Exhibition', icon: '🖼️',
      t: function (c) { var item = prm(c).item || '旧物';
        return '欢送会上，那个讲台抽屉被整个搬上了台，里面整整齐齐码着历届没收的宝贝，你的' + item + '摆在正中间，标签写着物归原主，念念不忘。台下笑成一片，老师也笑，眼角全是皱纹。|At the farewell, the podium drawer is carried onstage, filled with confiscated treasures from every class. Yours sits in the center, labeled: returned to owner, never forgotten. The hall roars; the teacher laughs, eyes crinkling.'; },
      o: [
        { t: '上台发言，替全班说声谢谢|Speak onstage for the whole class',
          run: function (c) { fx(c, { happy: 11, fame: 4, eq: 6 }); c.major('在老师退休会上发言|Spoke at your teacher retirement farewell'); return '你说当年被没收的是小说，收回来的是一辈子的惦记。老师在台下抹眼睛，同学们起哄说你当年作文可没这水平。|You said what was confiscated was a novel; what came back was a lifetime of being remembered. She dabbed her eyes while classmates teased that your essays were never this good.'; } },
        { t: '和老师合影，照片设成手机壁纸|Take a photo together, make it your wallpaper',
          run: function (c) { fx(c, { happy: 10, eq: 4 }); return '合影里你笑得像个学生。每次解锁手机，都像被老师点名：别走神，好好生活。|In the photo you grin like a student again. Every unlock feels like roll call: pay attention, live well.'; } },
        { t: '悄悄捐一笔钱给学校图书角|Quietly fund the school book corner',
          if: function (c) { return rich(c, 2000); },
          run: function (c) { c.money(-c.$(5000)); fx(c, { happy: 9, karma: 9, fame: 3 }); return '图书角挂牌那天，老师发来照片：新书架上第一排，就是你当年那类小说，正大光明地摆着。时代变了，快乐没变。|At the book corner opening she sends a photo: the first shelf holds exactly your kind of novels, displayed in broad daylight. Times changed; the joy did not.'; } }
      ] },

    /* ============ 链4 替人背锅与挡酒（5） ============ */
    { id: 'v46_beiguo', a: [23, 45], era: 2000, bad: 1, w: 1.2,
      if: function (S, p) { return cn(S, p) && !!p.job && !S.flags.v46Beiguo; },
      title: '替同事背锅|Taking the Blame', icon: '🍳',
      t: '项目出了纰漏，复盘会上领导目光扫过来。同事在桌下轻轻踢了你一脚，眼神里全是求救——出错的环节是他负责的，但他正在竞聘，档案上不能有这一笔。|A project slipped. In the review meeting the boss gaze sweeps the room. Your colleague nudges your foot under the table, eyes pleading: the faulty part was his, but he is up for promotion and cannot afford the mark.',
      o: [
        { t: '站起来认下，说是自己疏忽|Stand up and own it',
          run: function (c) { var n = c.pick(['老郑', '小吴', '阿凯', '丹丹']); c.S.flags.v46Beiguo = 1; fx(c, { stress: 8, eq: 5, karma: 6, happy: -4 }); G.v45.plant('v46c_beiguo_jiu', c.ri(1, 3), { name: n, mode: 'took' }); return '领导批评了你十分钟。散会后' + n + '追出来，红着眼说这份情记一辈子。你摆摆手，心里却有点沉。|The boss dressed you down for ten minutes. Afterward ' + n + ' chased you out, eyes red, swearing to remember this forever. You waved it off, heart heavy.'; } },
        { t: '只陈述事实，不点名也不揽责|State facts only, name no one, claim nothing',
          run: function (c) { var n = c.pick(['老郑', '小吴', '阿凯']); c.S.flags.v46Beiguo = 1; fx(c, { stress: 6, eq: 7, smarts: 3 }); G.v45.plant('v46c_beiguo_jiu', c.ri(1, 3), { name: n, mode: 'facts' }); return '你把流程漏洞讲得清清楚楚，谁的责任让数据说话。领导若有所思，同事躲过一劫，看你的眼神复杂。|You laid out the process flaw clearly and let data assign blame. The boss pondered; your colleague survived, looking at you with complicated eyes.'; } },
        { t: '当场说清是谁的环节|Say plainly whose part failed',
          run: function (c) { var n = c.pick(['老郑', '小吴', '阿凯']); c.S.flags.v46Beiguo = 1; fx(c, { stress: 5, eq: -3, karma: 2, happy: -2 }); G.v45.plant('v46c_beiguo_jiu', c.ri(1, 3), { name: n, mode: 'told' }); return '会议室安静了两秒。' + n + '低头认错，竞聘泡汤。之后你们见面只点头，茶水间都错开时间。|Silence for two seconds. ' + n + ' admitted fault; the promotion died. Afterward you only nodded in hallways and staggered pantry visits.'; } }
      ] },
    { id: 'v46c_beiguo_jiu', a: [0, 120], sys: 1,
      title: '酒桌上的挡酒|Shielding at the Banquet', icon: '🍶',
      t: function (c) { var n = prm(c).name || '同事';
        return '部门聚餐，领导兴致高涨，挨个敬酒。轮到' + n + '时他脸都白了——他刚体检出胃有问题，又不敢拂领导面子，悄悄拽了拽你的袖子。|At the team banquet the boss is in high spirits, toasting everyone. When the glass reaches ' + n + ', his face pales: a recent checkup flagged his stomach, but he dare not refuse. He tugs your sleeve.'; },
      o: [
        { t: '举杯替他挡下这一轮|Raise your glass and take the round for him',
          run: function (c) { var m = prm(c); fx(c, { health: -6, eq: 6, karma: 5, happy: 3 }); G.v45.plant('v46c_beiguo_shengzhi', c.ri(4, 8), { name: m.name, mode: m.mode, shield: 1 }); return '你连干三杯，话说得漂亮，领导哈哈大笑放过了他。回家路上你扶着路灯干呕，他在旁边递水，说这辈子欠你两回了。|Three glasses down with smooth words; the boss laughed and moved on. On the way home you retched by a lamppost while he handed you water, owing you twice now.'; } },
        { t: '机智换茶，以茶代酒圆场|Swap in tea and smooth it over',
          run: function (c) { var m = prm(c); fx(c, { eq: 8, smarts: 3, stress: 3 }); G.v45.plant('v46c_beiguo_shengzhi', c.ri(4, 8), { name: m.name, mode: m.mode, shield: 1 }); return '你端起茶壶说他刚吃了头孢，自己陪领导喝茶表心意。领导一听头孢二字立刻摆手，酒桌危机化解于无形。|You lifted the teapot: he just took antibiotics, tea will have to do. The boss waved it off at once. Crisis dissolved.'; } },
        { t: '装作没看见，低头夹菜|Pretend not to see, focus on the food',
          run: function (c) { var m = prm(c); fx(c, { stress: 4, karma: -4, happy: -3 }); G.v45.plant('v46c_beiguo_shengzhi', c.ri(4, 8), { name: m.name, mode: m.mode, shield: 0 }); return '他硬着头皮喝了，半夜去了急诊。第二天请假条贴在群里，你盯着那行字看了很久。|He forced it down and landed in the ER at midnight. The sick note in the group chat held your gaze a long time.'; } }
      ] },
    { id: 'v46c_beiguo_shengzhi', a: [0, 120], sys: 1,
      title: '他升职了|He Got Promoted', icon: '📈',
      t: function (c) { var m = prm(c); var n = m.name || '老同事';
        if (m.mode === 'told') return '几年后，' + n + '跳槽去了大公司，混得风生水起。行业峰会上你们狭路相逢，他端着咖啡，似笑非笑：当年那一指，我可记着呢。|Years later ' + n + ' jumped to a big company and thrives. At an industry summit you meet face to face; coffee in hand, half-smiling: I remember that finger you pointed.';
        return '几年后，' + n + '升了部门负责人，新官上任第一件事就是找你谈话：当年你替我扛的事，我都记着。现在有个好位置，你来不来？|Years later ' + n + ' runs the department. His first move is a talk with you: I remember what you shouldered for me. There is a good post open. Want it?'; },
      o: [
        { t: '接下机会，凭本事干出样子|Take the post and earn it properly',
          if: function (c) { return prm(c).mode !== 'told'; },
          run: function (c) { var m = prm(c); c.money(c.$(12000)); fx(c, { happy: 9, eq: 5, stress: 4 }); G.v45.plant('v46c_beiguo_zhenxiang', c.ri(3, 6), { name: m.name, mode: 'repaid' }); return '你干得漂亮，没人能说闲话。' + (m.name || '他') + '在年会上说，团队里最靠谱的人，当年就靠谱。|You performed so well no one could gossip. At the annual party he said the most reliable person on the team was reliable back then too.'; } },
        { t: '把话说透，不欠人情也不留疙瘩|Say it all plainly, owe nothing, keep no grudges',
          run: function (c) { var m = prm(c);
            if (m.mode === 'told') { fx(c, { happy: 5, eq: 6, stress: -3 }); G.v45.plant('v46c_beiguo_zhenxiang', c.ri(3, 6), { name: m.name, mode: 'cleared' }); return '你们在咖啡区聊了二十分钟。他承认当年确实想让你顶缸，你也承认话说得太直。握手时，两边都松了口气。|Twenty minutes over coffee. He admitted he had hoped you would take the fall; you admitted you were blunt. The handshake relieved you both.'; }
            fx(c, { happy: 6, eq: 7, karma: 4 }); G.v45.plant('v46c_beiguo_zhenxiang', c.ri(3, 6), { name: m.name, mode: 'declined' }); return '你婉拒了位置，只求以后别再让你背锅。他愣了半天，苦笑着点头。之后部门立了条规矩：复盘只对事不对人，写进了手册第一页。|You decline the post, asking only never to be the scapegoat again. He nods wryly, and the department adopts a rule: reviews target processes, not people.'; } },
        { t: '转身就走，老死不相往来|Walk away for good',
          if: function (c) { return prm(c).mode === 'told'; },
          run: function (c) { var m = prm(c); fx(c, { happy: -2, stress: 5, eq: 2 }); G.v45.plant('v46c_beiguo_fanlian', c.ri(2, 5), { name: m.name, mode: 'cold' }); return '你端着咖啡绕开了他。峰会茶歇的人群里，你们的背影各走一边，像两条再不相交的线。|You skirted around him with your coffee. In the summit crowd your backs diverged like lines that will never meet.'; } }
      ] },
    { id: 'v46c_beiguo_fanlian', a: [0, 120], sys: 1, bad: 1,
      title: '翻脸的后遗症|Fallout', icon: '🧊',
      t: function (c) { var n = prm(c).name || '老同事';
        return '行业圈子就这么大。你投递的几个机会都石沉大海，猎头私下透露：有人在背调时说了些微妙的话。不用猜也知道是谁——' + n + '。|The industry is small. Several applications vanish into silence; a headhunter hints someone said subtle things in reference checks. No guessing needed: ' + n + '.'; },
      o: [
        { t: '收集证据，正规渠道维权|Gather evidence and fight through proper channels',
          run: function (c) { var m = prm(c); fx(c, { stress: 7, eq: 6, karma: 5 }); G.v45.plant('v46c_beiguo_zhenxiang', c.ri(2, 4), { name: m.name, mode: 'fought' }); return '你把聊天记录和邮件整理成册，找了律师咨询。对方收到函件后消停了，圈子里反而传开你不好惹。|You compiled chats and emails and consulted a lawyer. After the letter arrived, the whispers stopped, and the circle learned you are not to be trifled with.'; } },
        { t: '绕开他的地盘，换个赛道发展|Avoid his turf, switch lanes',
          run: function (c) { var m = prm(c); c.money(c.$(5000)); fx(c, { happy: 5, smarts: 4, stress: 3 }); G.v45.plant('v46c_beiguo_zhenxiang', c.ri(2, 4), { name: m.name, mode: 'moved' }); return '你转去相邻领域，反而打开了新局面。回头看，那堵墙逼你拐的弯，风景居然不错。|You pivoted to an adjacent field and found fresh ground. The wall that forced your turn had decent scenery behind it.'; } }
      ] },
    { id: 'v46c_beiguo_zhenxiang', a: [0, 120], sys: 1, good: 1,
      title: '真相大白那天|The Day the Truth Came Out', icon: '🌤️',
      t: function (c) { var n = prm(c).name || '老同事';
        return '老领导退休欢送会上，他喝多了，拉着你的手说：当年那个项目，我后来查清楚了，责任不在你。你这孩子，扛事。' + n + '就站在旁边，表情精彩极了。|At the old boss retirement party, tipsy, he grips your hand: that project years ago, I checked later, the fault was never yours. You shoulder things, kid. ' + n + ' stands right there, expression priceless.'; },
      o: [
        { t: '笑着举杯，都过去了|Smile, raise a glass, let it pass',
          run: function (c) { fx(c, { happy: 10, eq: 8, karma: 6 }); c.major('当年的背锅真相大白|The old scapegoat story finally cleared'); return '满桌人看你的眼神都不一样了。你把酒喝完，心里那块石头落地，轻得像没存在过。|The whole table looks at you differently. You finish the drink; the old stone in your chest lands, light as if it never existed.'; } },
        { t: '请老领导把话在群里再说一遍|Ask him to repeat it in the group chat',
          run: function (c) { fx(c, { happy: 8, eq: 5, fame: 4 }); return '老领导真发了段语音，群里炸了锅，表情包刷屏。你把语音收藏起来，标题改成：清白。|He actually sends the voice message; the chat explodes with stickers. You save it, titled: Innocence.'; } },
        { t: '私下和对方把酒言欢|Settle it privately over drinks',
          run: function (c) { c.money(-c.$(600)); fx(c, { happy: 8, eq: 7, karma: 5 }); return '散场后你们去了大排档，把这些年的话都倒出来。成年人的和解，往往就是一顿烧烤的事。|Afterward, a street stall, skewers, and years of unsaid things poured out. Adult reconciliation is often just one barbecue.'; } }
      ] },

    /* ============ 链5 副业小店（6） ============ */
    { id: 'v46_fuye_baitan', a: [22, 45], era: 2010, w: 1.2,
      if: function (S, p) { return cn(S, p) && !!p.job && !S.flags.v46Fuye; },
      title: '下班摆个摊|The After-Work Stall', icon: '🛒',
      t: '工资刚够还房贷，你盯着夜市的人流动了心思：下班摆个小摊，卖点手作小吃或者小玩意儿，赚点外快。启动资金不多，面子倒是要先放下。|Your salary barely covers the mortgage. Watching the night-market crowds, you get ideas: an after-work stall selling handmade snacks or trinkets. Little startup cash, and pride to set aside first.',
      o: [
        { t: '卖手工小吃，靠味道攒口碑|Handmade snacks, win by flavor',
          if: function (c) { return rich(c, 500); },
          run: function (c) { c.S.flags.v46Fuye = 1; c.money(-c.$(1500)); fx(c, { happy: 6, fit: 3, stress: 5, health: -2 }); G.v45.plant('v46c_fuye_wangdian', c.ri(2, 4), { mode: 'food' }); return '第一天只卖出七份，你自己吃了三份。一个月后老顾客开始排队，还有人问能不能加盟，你受宠若惊。|Day one: seven sold, three eaten by you. A month later regulars queue, and someone asks about franchising. You are flattered and stunned.'; } },
        { t: '卖创意小玩意儿，靠眼光选品|Curated trinkets, win by taste',
          if: function (c) { return rich(c, 500); },
          run: function (c) { c.S.flags.v46Fuye = 1; c.money(-c.$(1200)); fx(c, { happy: 6, eq: 4, stress: 4 }); G.v45.plant('v46c_fuye_wangdian', c.ri(2, 4), { mode: 'goods' }); return '你的摊位成了夜市打卡点，拍照的人比买的人多。好在转化率不低，城管大哥都夸你摊位整齐。|Your stall becomes a photo spot; photographers outnumber buyers, but conversion is decent. Even the market warden praises your tidy setup.'; } },
        { t: '先帮朋友看摊练手，不投钱|Help a friend run theirs first, no investment',
          run: function (c) { c.S.flags.v46Fuye = 1; fx(c, { happy: 4, eq: 5, smarts: 3 }); G.v45.plant('v46c_fuye_wangdian', c.ri(2, 4), { mode: 'learn' }); return '你免费当了一个月学徒，摸清了进货、定价和躲雨的门道。朋友说你这叫卧底，你说这叫市场调研。|A month as an unpaid apprentice teaches you sourcing, pricing and rain dodging. Your friend calls it undercover work; you call it market research.'; } }
      ] },
    { id: 'v46c_fuye_wangdian', a: [0, 120], sys: 1, good: 1,
      title: '小摊搬上了网|The Stall Goes Online', icon: '📱',
      t: function (c) { var m = prm(c);
        return '摆摊' + (m.mode === 'learn' ? '练手' : '') + '几年，老顾客天天催你开网店：下雨天买不到，馋得慌。平台规则、快递、退货，一堆新学问摆在面前。|After years at the stall, regulars keep urging you online: rainy days leave them craving. Platform rules, shipping, returns, a whole new syllabus.'; },
      o: [
        { t: '认真开店，拍视频讲故事|Open properly, tell your story on video',
          run: function (c) { var m = prm(c); c.money(-c.$(3000)); fx(c, { happy: 7, fame: 5, stress: 6, health: -3 }); G.v45.plant('v46c_fuye_dajia', c.ri(1, 3), { mode: m.mode, online: 1 }); return '你下班拍打包视频，笨拙但真实，居然攒了几万粉丝。评论区管你叫摊主，催更比催发货还急。|Your clumsy but honest packing videos gain tens of thousands of followers who call you Boss and demand updates more than deliveries.'; } },
        { t: '只做社群团购，守住老顾客|Community group buys only, keep the regulars',
          run: function (c) { var m = prm(c); c.money(c.$(4000)); fx(c, { happy: 6, eq: 5, stress: 2 }); G.v45.plant('v46c_fuye_dajia', c.ri(1, 3), { mode: m.mode, online: 0 }); return '几个小区群就够你忙的。团长们跟你称兄道弟，过年还给你留年货。小生意做出了人情味。|A few neighborhood group chats keep you busy. The group leaders treat you like family and save you New Year goods. Small business, warm flavor.'; } },
        { t: '雇个兼职帮手，自己抓品控|Hire part-time help, focus on quality',
          if: function (c) { return rich(c, 2000); },
          run: function (c) { var m = prm(c); c.money(-c.$(5000)); fx(c, { happy: 5, eq: 6, stress: 3 }); G.v45.plant('v46c_fuye_dajia', c.ri(1, 3), { mode: m.mode, online: 1 }); return '帮手是附近大学生，干活利索还会修图。你第一次在周末睡了个整觉，醒来发现订单没耽误，感动得想哭。|Your helper, a nearby student, is quick and edits photos too. You sleep a full weekend for the first time; orders unharmed. You nearly cry.'; } }
      ] },
    { id: 'v46c_fuye_dajia', a: [0, 120], sys: 1, bad: 1,
      title: '职业打假人上门|The Professional Fault-Finder', icon: '🔍',
      t: function (c) {
        return '一个陌生买家下单后立刻投诉：包装标识不规范，要求十倍赔偿，话术熟练得像背过稿。群里同行提醒你，这多半是职业打假，专挑小店下手。|A stranger orders, then instantly complains: labeling irregularities, tenfold compensation, patter smooth as a script. Fellow sellers warn you: professional fault-finders target small shops.'; },
      o: [
        { t: '认栽赔钱，立刻整改标识|Pay up and fix the labels at once',
          run: function (c) { var m = prm(c); c.money(-c.$(6000)); fx(c, { stress: 8, happy: -5, smarts: 4, karma: 3 }); G.v45.plant('v46c_fuye_tandian', c.ri(1, 3), { mode: m.mode, online: m.online, fixed: 1 }); return '赔完钱你连夜重做包装，把法规翻了个遍。这笔学费贵是贵了点，但从此你的标识比大牌还规范。|After paying, you redo packaging overnight and study the regulations cover to cover. Expensive tuition, but your labels now out-comply big brands.'; } },
        { t: '据理力争，走平台申诉|Fight it through the platform appeal',
          run: function (c) { var m = prm(c);
            if (c.ch(.55)) { fx(c, { happy: 7, eq: 6, fame: 3, stress: 5 }); G.v45.plant('v46c_fuye_tandian', c.ri(1, 3), { mode: m.mode, online: m.online, fixed: 1 }); return '申诉成功，平台判定恶意投诉。你的应对帖子被同行转发，大家说小店主也要懂法。|Appeal won; the platform rules it malicious. Fellow sellers share your post: small shops must know the law.'; }
            c.money(-c.$(8000)); fx(c, { stress: 9, happy: -7, eq: 4 }); G.v45.plant('v46c_fuye_tandian', c.ri(1, 3), { mode: m.mode, online: m.online, fixed: 1 }); return '申诉失败，赔得更多，还耽误了一周生意。你把判决书贴在墙上，提醒自己：合规不是口号。|Appeal lost, bigger payout, a week of business gone. You pin the ruling on the wall: compliance is not a slogan.'; } },
        { t: '公开回应，把整改过程直播出来|Respond publicly and livestream the fixes',
          if: function (c) { return !!prm(c).online; },
          run: function (c) { var m = prm(c); c.money(-c.$(4000)); fx(c, { fame: 8, happy: 4, stress: 6, karma: 5 }); G.v45.plant('v46c_fuye_tandian', c.ri(1, 3), { mode: m.mode, online: m.online, fixed: 1, viral: 1 }); return '你坦坦荡荡直播整改，粉丝不降反涨，路人说就冲这态度也得下单。打假的没想到，踢到了口碑的铁板。|Your open livestream of the fixes gains followers; passersby order on attitude alone. The fault-finder kicked a reputation steel plate.'; } }
      ] },
    { id: 'v46c_fuye_tandian', a: [0, 120], sys: 1, good: 1,
      title: '网红来探店了|An Influencer Drops By', icon: '📸',
      t: function (c) {
        return '一个百万粉丝的博主悄悄来探店，吃完在门口竖起大拇指。视频一发，你的订单像雪片一样飞来，后厨/仓库瞬间告急，老顾客在群里哀嚎：以后要排队了。|A million-follower creator visits incognito and gives a thumbs-up at the door. The video drops and orders snow in; stock runs critical while regulars wail in the chat: queues from now on.'; },
      o: [
        { t: '限量供应，保住品质不贪多|Cap orders, protect quality over volume',
          run: function (c) { var m = prm(c); c.money(c.$(15000)); fx(c, { happy: 9, fame: 8, stress: 6, health: -4 }); G.v45.plant('v46c_fuye_kuozhang', c.ri(2, 4), { mode: m.mode, capped: 1 }); return '你挂出限量牌子，卖完就收摊。有人说你不会做生意，更多人说这才是做生意的样子。口碑稳稳接住了流量。|You hang a limited-quantity sign and close when sold out. Some call it bad business; more call it exactly right. Reputation catches the traffic.'; } },
        { t: '连夜扩产，能接多少接多少|Expand overnight, take every order',
          run: function (c) { var m = prm(c);
            if (c.ch(.5)) { c.money(c.$(30000)); fx(c, { happy: 10, fame: 10, stress: 9, health: -7 }); G.v45.plant('v46c_fuye_kuozhang', c.ri(2, 4), { mode: m.mode, capped: 0, boom: 1 }); return '你忙到脚不沾地，居然真接住了这波流量。月流水翻了十倍，你看着数字手都抖。|You sprint for weeks and somehow catch the wave. Monthly revenue up tenfold; your hands shake looking at the numbers.'; }
            c.money(c.$(8000)); fx(c, { happy: -4, fame: 4, stress: 10, health: -8 }); G.v45.plant('v46c_fuye_kuozhang', c.ri(2, 4), { mode: m.mode, capped: 0, boom: 0 }); return '订单爆仓、发货延迟、差评如潮，你累到在仓库睡着。流量是把双刃剑，刃口朝里。|Orders overflow, shipping slips, bad reviews flood in; you fall asleep in the stockroom. Traffic is a double-edged sword, edge inward.'; } },
        { t: '给老顾客开专属通道|Open a regulars-only channel',
          run: function (c) { var m = prm(c); c.money(c.$(10000)); fx(c, { happy: 9, eq: 7, karma: 6, fame: 5 }); G.v45.plant('v46c_fuye_kuozhang', c.ri(2, 4), { mode: m.mode, capped: 1 }); return '老顾客凭暗号优先下单，群里一片欢呼。博主转发了你的做法，配文：这家店先想着老客人，活该它火。|Regulars order first with a code word; the chat cheers. The creator reposts your move: a shop that thinks of old customers first deserves to blow up.'; } }
      ] },
    { id: 'v46c_fuye_kuozhang', a: [0, 120], sys: 1,
      title: '要不要辞职开店|Quit the Day Job?', icon: '🚪',
      t: function (c) { var m = prm(c);
        return '副业收入' + (m.boom ? '已经超过工资好几倍' : '渐渐赶上了工资') + '。商场递来橄榄枝：免租三个月，请你进驻。辞职全职干，还是守着铁饭碗？家里人意见不一，饭桌上天天辩论。|Side income ' + (m.boom ? 'now dwarfs your salary' : 'is catching your salary') + '. A mall offers three rent-free months to move in. Quit and go all in, or keep the iron rice bowl? Family debates it nightly at dinner.'; },
      o: [
        { t: '辞职！给自己打工|Quit and work for yourself',
          if: function (c) { return !!c.p.job; },
          run: function (c) { var m = prm(c);
            if (c.ch(.6)) { c.money(c.$(20000)); fx(c, { happy: 11, stress: 7, eq: 5 }); c.major('辞职把副业做成了主业|Quit to turn the side shop into the main act'); G.v45.plant('v46c_fuye_laoke', c.ri(5, 9), { mode: m.mode, full: 1 }); return '开业那天老顾客送来花篮，摆满了门口。你站在自己的店里，忽然想起夜市第一天只卖出七份的自己。|Opening day: regulars fill the doorway with flower baskets. Standing in your own shop, you remember day one at the night market, seven sales.'; }
            c.money(-c.$(10000)); fx(c, { happy: -6, stress: 10, eq: 5, health: -4 }); G.v45.plant('v46c_fuye_laoke', c.ri(5, 9), { mode: m.mode, full: 1 }); return '商场人流不如预期，租金却一分不少。你咬牙撑着，夜里算账算到失眠，创业的浪漫被账本磨得发亮。|Mall foot traffic disappoints; rent does not. You grit through sleepless ledger nights; the romance of founding gets polished by bookkeeping.'; } },
        { t: '不辞职，副业就当养老金|Keep the job; the shop is your pension fund',
          run: function (c) { var m = prm(c); c.money(c.$(8000)); fx(c, { happy: 7, stress: -3, eq: 5 }); G.v45.plant('v46c_fuye_laoke', c.ri(5, 9), { mode: m.mode, full: 0 }); return '你婉拒了商场，继续白天上班晚上看店。累是累，但两份收入两份底气，房贷提前还清那天你请全家吃了火锅。|You decline the mall and keep both lives. Tiring, but two incomes mean two kinds of confidence. The day the mortgage clears early, hotpot for the family.'; } },
        { t: '和老顾客合伙，找人分担|Partner with a regular and share the load',
          run: function (c) { var m = prm(c); c.money(c.$(12000)); fx(c, { happy: 8, eq: 7, stress: 4 }); G.v45.plant('v46c_fuye_laoke', c.ri(5, 9), { mode: m.mode, full: 1 }); return '合伙人是吃了你三年小吃的老顾客，管账一把好手。你们约法三章写在餐巾纸上，裱起来挂在店里。|Your partner is a three-year regular with a gift for accounts. Your three house rules, drafted on a napkin, hang framed in the shop.'; } }
      ] },
    { id: 'v46c_fuye_laoke', a: [0, 120], sys: 1, good: 1,
      title: '老顾客的孩子也来了|The Regulars Kid Shows Up', icon: '🌻',
      t: function (c) {
        return '多年后，一个年轻人走进店里说：我小时候我妈总带我来你这儿，现在我带我女儿来。小姑娘踮脚看柜台的样子，和当年一模一样。你忽然觉得这店开得值。|Years later a young parent walks in: Mom used to bring me here; now I bring my daughter. The little girl tiptoes at the counter exactly as her mother once did. The shop, you feel, was worth it.'; },
      o: [
        { t: '给小姑娘免单，拍照留念|On the house, and a photo for the wall',
          run: function (c) { fx(c, { happy: 11, karma: 6, fame: 3 }); c.major('小店开成了几代人的记忆|The little shop became a multi-generation memory'); return '照片墙上又添一张。墙上从夜市摊位到如今的店面，密密麻麻全是人间烟火。|Another photo joins the wall, from night-market stall to storefront, dense with everyday life.'; } },
        { t: '把招牌做法教给年轻人|Teach the young parent your signature recipe',
          run: function (c) { fx(c, { happy: 9, karma: 8, eq: 5 }); return '你手把手教了两个周末，还写了张配方卡。对方说要开在自家小区门口，你说好啊，记得别偷工减料。|Two weekends of hands-on teaching and a recipe card. They plan a stall by their own compound; you approve, with one rule: never skimp.'; } },
        { t: '考虑把店传下去或体面收尾|Plan a handover, or a graceful ending',
          run: function (c) { c.money(c.$(15000)); fx(c, { happy: 8, eq: 6, stress: -4 }); return '你给小店做了个长远打算：要么传给靠谱的人，要么风风光光办个告别周。无论哪样，都不辜负这些年排队的人。|You make a long-term plan: pass it to steady hands, or throw a glorious farewell week. Either way, honor everyone who ever queued.'; } }
      ] },

    /* ============ 链6 相亲撞见前任（4） ============ */
    { id: 'v46_xiangqin_qianren', a: [25, 40], era: 2000, w: 1.2,
      if: function (S, p) { return cn(S, p) && !spouse() && !partner() && pars().length > 0 && !S.flags.v46Xiangqin; },
      title: '相亲对象是前任|The Blind Date Is Your Ex', icon: '😳',
      t: '妈妈神神秘秘安排了相亲，说对方条件好、知根知底。你推开咖啡馆的门，靠窗坐着的正是多年前分手的前任。两个人同时愣住，服务员还热情地问：两位认识啊？|Mom arranged a blind date, great conditions, known family. You push open the cafe door: by the window sits your ex from years ago. You both freeze as the server chirps: oh, you two know each other?',
      o: [
        { t: '坐下喝完这杯咖啡，把话聊开|Sit down, finish the coffee, talk it out',
          run: function (c) { var n = c.pick(['周一帆', '吴桐', '郑爽', '何佳']); c.S.flags.v46Xiangqin = 1; fx(c, { happy: 5, eq: 7, stress: 4 }); G.v45.plant('v46c_xiangqin_wuhui', c.ri(1, 3), { name: n, mode: 'talk' }); return '你们从尴尬聊到大笑，原来当年分手的原因，现在看幼稚得可爱。' + n + '说，我妈也说知根知底，合着两边妈串通好了。|Awkwardness melts into laughter; the old breakup reason looks childish now. ' + n + ' says: my mom also said known family. The mothers conspired.'; } },
        { t: '礼貌打招呼，找借口开溜|Polite hello, then escape',
          run: function (c) { var n = c.pick(['周一帆', '吴桐', '郑爽']); c.S.flags.v46Xiangqin = 1; fx(c, { happy: -2, eq: 3, stress: 6 }); G.v45.plant('v46c_xiangqin_wuhui', c.ri(1, 3), { name: n, mode: 'fled' }); return '你借口公司有急事落荒而逃，回家被妈妈数落了一晚上。夜里你盯着天花板想：刚才是不是太怂了。|You fled on a work emergency and got scolded all evening. At night you stare at the ceiling: was that too cowardly?'; } },
        { t: '当场给妈妈打电话对质|Call Mom on the spot and confront her',
          run: function (c) { var n = c.pick(['周一帆', '吴桐', '何佳']); c.S.flags.v46Xiangqin = 1; fx(c, { happy: 3, eq: 4, stress: 5, par: -4 }); G.v45.plant('v46c_xiangqin_wuhui', c.ri(1, 3), { name: n, mode: 'call' }); return '妈妈在电话那头装傻：哎呀这么巧啊。前任在对面憋笑憋到肩膀抖，这场面比相亲本身还精彩。|Mom plays dumb on the phone: what a coincidence. Across the table your ex shakes with suppressed laughter. Better than the date itself.'; } }
      ] },
    { id: 'v46c_xiangqin_wuhui', a: [0, 120], sys: 1,
      title: '父母辈的误会|The Parents Misunderstanding', icon: '🧩',
      t: function (c) { var n = prm(c).name || '前任';
        return '后来才知道，当年你们分手背后有桩误会：两边父母曾因一点小事闹僵，互相放话不许孩子来往，消息传到你们耳朵里就变了味。如今' + n + '的妈妈住院，你妈妈炖了汤要去探望，拉你一起。|Later you learn the breakup had a hidden layer: your parents once feuded over a trifle and forbade contact; the message warped as it reached you. Now the other mother is hospitalized, and your mom is bringing soup, dragging you along.'; },
      o: [
        { t: '陪妈妈去探望，把误会说开|Go along and clear the misunderstanding',
          run: function (c) { var m = prm(c); fx(c, { happy: 8, eq: 7, karma: 6, par: 6 }); G.v45.plant('v46c_xiangqin_jiekai', c.ri(1, 3), { name: m.name, mode: 'cleared' }); return '病房里两位妈妈聊着聊着就红了眼眶，为当年的意气用事互相道歉。你和' + (m.name || '前任') + '站在门口，像两个迟到的信使。|In the ward the two mothers tear up and apologize for old stubbornness. You and your ex stand at the door like belated messengers.'; } },
        { t: '只送汤，人不进去|Deliver the soup, stay outside',
          run: function (c) { var m = prm(c); fx(c, { happy: 3, eq: 4, stress: 3 }); G.v45.plant('v46c_xiangqin_jiekai', c.ri(1, 3), { name: m.name, mode: 'half' }); return '你在走廊等了一个小时，听见里面传出笑声。有些和解不需要你出场，汤到心意到就行。|You wait in the corridor an hour, hearing laughter inside. Some reconciliations do not need you onstage; the soup carries the message.'; } },
        { t: '借机和前任把当年聊透|Use the chance to finally talk it through',
          run: function (c) { var m = prm(c); fx(c, { happy: 7, eq: 8, stress: -3 }); G.v45.plant('v46c_xiangqin_jiekai', c.ri(1, 3), { name: m.name, mode: 'talked' }); return '医院楼下的长椅上，你们把当年的误会一页页翻完。原来谁都没变心，只是都太年轻，太听话。|On a bench below the hospital you page through the old misunderstanding. Neither heart changed; you were just young and obedient.'; } }
      ] },
    { id: 'v46c_xiangqin_jiekai', a: [0, 120], sys: 1,
      title: '误会解开之后|After the Air Clears', icon: '🌈',
      t: function (c) { var n = prm(c).name || '前任';
        return '两家人恢复了走动，过年还互相送年货。妈妈试探着问：你和' + n + '，还有没有可能？你看着窗外，心里清楚，解开误会和重新开始，是两回事。|The families visit again and exchange New Year goods. Mom probes: you and ' + n + ', any chance? You look out the window, clear-eyed: clearing a misunderstanding and restarting are two different things.'; },
      o: [
        { t: '认真考虑，重新认识彼此|Consider it seriously, meet as new people',
          if: function (c) { return !spouse() && !partner(); },
          run: function (c) { var m = prm(c);
            if (c.ch(.55)) { fx(c, { happy: 10, eq: 6, love: 6 }); G.v45.plant('v46c_xiangqin_anha', c.ri(3, 6), { name: m.name, mode: 'again' }); return '你们像新朋友一样重新约会，聊现在的工作和脾气。兜兜转转，这次没有谁的妈妈在中间传话。|You date again like new acquaintances, talking present jobs and tempers. This time no mother relays messages between you.'; }
            fx(c, { happy: 4, eq: 7, stress: 3 }); G.v45.plant('v46c_xiangqin_anha', c.ri(3, 6), { name: m.name, mode: 'friends' }); return '几次见面后你们都笑了：做朋友挺好，做恋人还是差点意思。成年人的体面，是试过之后不勉强。|After a few meetings you both laugh: friends, yes; lovers, not quite. Adult grace is trying, then not forcing it.'; } },
        { t: '明确拒绝，做回普通朋友|Decline clearly, stay ordinary friends',
          run: function (c) { var m = prm(c); fx(c, { happy: 6, eq: 8, par: -3 }); G.v45.plant('v46c_xiangqin_anha', c.ri(3, 6), { name: m.name, mode: 'friends' }); return '你把话说得温和又坚定。妈妈叹了口气，转头去跳广场舞了。' + (m.name || '对方') + '发来消息：这样挺好，祝你幸福。|You say it gently and firmly. Mom sighs and goes square dancing. A message arrives: this is fine. Be happy.'; } },
        { t: '已有伴侣，大方介绍给对方认识|Introduce your partner openly',
          if: function (c) { return spouse() || partner(); },
          run: function (c) { var m = prm(c); fx(c, { happy: 8, eq: 8, love: 7 }); G.v45.plant('v46c_xiangqin_anha', c.ri(3, 6), { name: m.name, mode: 'settled' }); return '四个人一起吃了顿饭，气氛出乎意料地好。伴侣回家路上说：你的过去我都接受，你的前任人还不错。|A dinner for four goes surprisingly well. On the way home your partner says: I accept your past, and your ex seems decent.'; } }
      ] },
    { id: 'v46c_xiangqin_anha', a: [0, 120], sys: 1, good: 1,
      title: '各自安好|Each at Peace', icon: '🍵',
      t: function (c) { var n = prm(c).name || '前任';
        return '多年后你在朋友圈看到' + n + '晒的照片，生活安稳，笑容舒展。你点了个赞，心里没有波澜，只有一种尘埃落定的安宁。妈妈们倒是成了广场舞搭子，天天视频。|Years later a social post shows ' + n + ' settled and smiling. You tap like, heart calm, dust finally settled. The mothers, meanwhile, are square-dance partners video-calling daily.'; },
      o: [
        { t: '评论一句：挺好的|Comment: looks good, truly',
          run: function (c) { fx(c, { happy: 8, eq: 7, karma: 4 }); c.major('和前任达成了体面的和解|Reached a graceful peace with an ex'); return '对方回了个笑脸。有些故事不用续写，停在各自安好，就是最好的结局。|A smiley comes back. Some stories need no sequel; each at peace is the best ending.'; } },
        { t: '约两家人一起吃顿年夜饭|Host both families for a reunion dinner',
          if: function (c) { return rich(c, 800); },
          run: function (c) { c.money(-c.$(2000)); fx(c, { happy: 10, par: 8, eq: 6 }); return '饭桌上两位妈妈抢着给你夹菜，仿佛当年的误会从未发生。你举杯敬她们：下次有话，咱们当面说。|Both mothers compete to fill your bowl, as if the feud never happened. You toast them: next time, let us talk face to face.'; } },
        { t: '把这段经历写成小故事投稿|Write the story up and submit it',
          run: function (c) { c.money(c.$(1500)); fx(c, { happy: 7, fame: 4, smarts: 3 }); return '故事被情感号转载，评论区全是同款经历。原来相亲撞前任这种事，全国人民都经历过。|An emotion account reposts it; comments overflow with identical experiences. Apparently the whole country has blind-dated an ex.'; } }
      ] },

    /* ============ 链7 父母的老房子与老照片（5） ============ */
    { id: 'v46_laofang_zhaopian', a: [30, 55], era: 1990, w: 1.2,
      if: function (S, p) { return cn(S, p) && pars().length > 0 && !S.flags.v46Laofang; },
      title: '老房子里的老照片|Old Photos in the Old House', icon: '📷',
      t: '帮父母收拾老房子，在衣柜顶上翻出一只铁皮盒，里面是他们年轻时的照片：喇叭裤、蛤蟆镜，站在大桥上笑得没心没肺。你从没见过爸妈这个样子。|Helping your parents tidy the old house, you find a tin on top of the wardrobe: photos of them young, bell-bottoms and aviators, grinning on a bridge. You have never seen them like this.',
      o: [
        { t: '拿着照片去问爸妈当年的事|Ask them about those days',
          run: function (c) { c.S.flags.v46Laofang = 1; fx(c, { happy: 8, eq: 5, par: 7 }); G.v45.plant('v46c_laofang_xin', c.ri(1, 3), { mode: 'ask' }); return '妈妈抢过照片笑骂你翻东西，爸爸却搬来小板凳，讲起了当年追妈妈时骑二八大杠送她回家的事，讲得眉飞色舞。|Mom snatches the photo, scolding and laughing; Dad pulls up a stool and tells how he courted her on a heavy old bicycle, animated as a storyteller.'; } },
        { t: '偷偷把照片翻拍存档|Quietly digitize the photos',
          run: function (c) { c.S.flags.v46Laofang = 1; fx(c, { happy: 6, smarts: 3, par: 3 }); G.v45.plant('v46c_laofang_xin', c.ri(1, 3), { mode: 'scan' }); return '你一张张翻拍建档，还做了修复。盒子最底下压着一封没寄出的信，信封上写着一个你不认识的名字。|You scan and restore each photo. At the bottom of the tin lies an unsent letter, addressed to a name you do not know.'; } },
        { t: '提议全家按老照片姿势重拍一张|Recreate the old photo as a family',
          run: function (c) { c.S.flags.v46Laofang = 1; c.money(-c.$(500)); fx(c, { happy: 10, par: 8, eq: 4 }); G.v45.plant('v46c_laofang_xin', c.ri(1, 3), { mode: 'retake' }); return '你们去大桥上重拍，爸妈姿势生疏又认真。路人帮忙按快门时说：这一家子感情真好。照片洗出来，妈妈摆在了电视柜正中间。|You reshoot on the bridge, your parents stiff and earnest. A passerby taking the photo says: what a close family. Mom displays the print center-stage.'; } }
      ] },
    { id: 'v46c_laofang_xin', a: [0, 120], sys: 1,
      title: '没寄出的信|The Unsent Letter', icon: '💌',
      t: function (c) {
        return '那封没寄出的信终究被你发现了：是妈妈年轻时写给初恋的，写于和爸爸认识之前，字迹娟秀，末尾说有些话当面说不出口。妈妈发现你看了，难得地有点不好意思。|The unsent letter surfaces: written by young Mom to her first love, before Dad, in neat handwriting, ending with words she could not say aloud. Caught reading it, she is uncharacteristically shy.'; },
      o: [
        { t: '把信还给妈妈，装作没看懂|Return it and pretend you understood nothing',
          run: function (c) { fx(c, { happy: 5, eq: 8, par: 6 }); G.v45.plant('v46c_laofang_xiagang', c.ri(1, 3), { mode: 'kept' }); return '妈妈把信收回盒子，拍拍你的手：你爸知道这事，他说谁还没个年轻时候。原来这封信从来不是秘密，只是青春的存档。|Mom returns it to the tin and pats your hand: your dad knows; everyone was young once. The letter was never a secret, just youth archived.'; } },
        { t: '好奇追问那个人的下落|Ask what became of that person',
          run: function (c) { fx(c, { happy: 6, eq: 5, par: 4 }); G.v45.plant('v46c_laofang_xiagang', c.ri(1, 3), { mode: 'asked' }); return '妈妈说对方后来去了外地，听说过得不错。语气平平淡淡，像在说天气预报。你忽然明白，放下是什么样子。|Mom says he moved away and reportedly does well, tone flat as a weather report. You suddenly understand what letting go looks like.'; } },
        { t: '提议帮妈妈把信寄出去，了个心愿|Offer to finally mail it',
          run: function (c) { fx(c, { happy: 4, eq: 6, par: 5, stress: 3 }); G.v45.plant('v46c_laofang_xiagang', c.ri(1, 3), { mode: 'offered' }); return '妈妈摇头笑：寄什么寄，人家都有孙子了。信就留着吧，证明我年轻时也勇敢过一次。你被这句击中了。|Mom laughs it off: he has grandchildren now. Keep the letter; it proves I was brave once. The line hits you squarely.'; } }
      ] },
    { id: 'v46c_laofang_xiagang', a: [0, 120], sys: 1,
      title: '下岗那年的往事|The Layoff Year', icon: '🏭',
      t: function (c) {
        return '照片盒里还有爸爸厂里的合影和一张下岗通知书的复印件。那几年家里最难，你只记得爸妈总说不饿、把肉夹给你。如今爸爸喝了点酒，话匣子打开了。|The tin also holds Dad factory photo and a copy of his layoff notice. Those were the hardest years; you only remember your parents saying they were not hungry, putting meat in your bowl. Tonight, a little wine loosens his tongue.'; },
      o: [
        { t: '安安静静听他讲完那几年|Listen quietly to the whole story',
          run: function (c) { fx(c, { happy: 7, eq: 7, par: 9, karma: 4 }); G.v45.plant('v46c_laofang_guren', c.ri(2, 4), { mode: 'listened' }); return '他讲摆摊、蹬三轮、冬天手冻裂，讲着讲着笑起来：都熬过来了，你看现在多好。你给他添了酒，眼睛有点酸。|He tells of street stalls, pedaling a tricycle, cracked winter hands, then laughs: we made it through, look at us now. You refill his cup, eyes stinging.'; } },
        { t: '提出带爸妈去故地重游|Propose revisiting the old factory site',
          run: function (c) { c.money(-c.$(1000)); fx(c, { happy: 8, par: 8, eq: 5 }); G.v45.plant('v46c_laofang_guren', c.ri(2, 4), { mode: 'trip' }); return '老厂房改成了文创园，爸爸在当年的车间门口站了很久，最后掏出手机拍照发朋友圈，配文：老地方，新模样。|The old plant is now a creative park. Dad stands long at his workshop door, then posts a photo: old place, new look.'; } },
        { t: '默默给爸妈账户转一笔钱|Quietly transfer them some money',
          if: function (c) { return rich(c, 2000); },
          run: function (c) { c.money(-c.$(8000)); fx(c, { happy: 6, par: 7, karma: 6 }); G.v45.plant('v46c_laofang_guren', c.ri(2, 4), { mode: 'money' }); return '妈妈第二天打电话骂你乱花钱，骂着骂着声音软下来：我和你爸商量了，拿这钱去旅游。你们年轻人叫什么来着，诗和远方。|Mom calls to scold your spending, voice softening mid-scold: we decided to travel with it. Poetry and faraway places, as you young people say.'; } }
      ] },
    { id: 'v46c_laofang_guren', a: [0, 120], sys: 1,
      title: '寻访故人|Finding Old Friends', icon: '🧭',
      t: function (c) {
        return '爸妈念叨起当年的老工友和老邻居，好些年没联系了，只知道大概在哪个城市。你提议帮他们找找，网络时代，寻人比当年容易多了。|Your parents mention old coworkers and neighbors, lost to touch for years, known only by city. You offer to search; in the internet age, finding people is easier than it was.'; },
      o: [
        { t: '在网上发寻人帖，认真核对线索|Post a search notice and verify leads',
          run: function (c) { fx(c, { happy: 7, eq: 5, fame: 3, stress: 3 }); G.v45.plant('v46c_laofang_chuzhi', c.ri(2, 5), { mode: 'found' }); return '帖子被热心网友转发，居然真找到了两位。视频接通那天，爸妈凑在屏幕前喊对方小名，笑得像回到了二十岁。|The post spreads and finds two of them. On the video call your parents shout childhood nicknames at the screen, laughing like twenty-year-olds.'; } },
        { t: '陪爸妈回老厂区打听|Go back to the old district and ask around',
          run: function (c) { c.money(-c.$(800)); fx(c, { happy: 8, par: 7, fit: 3 }); G.v45.plant('v46c_laofang_chuzhi', c.ri(2, 5), { mode: 'found' }); return '门卫大爷记性惊人，一口气报出好几个人的去向。爸妈边走边聊，把一条街走成了半部青春史。|The gatekeeper has an astonishing memory and rattles off where everyone went. Your parents turn one street into half a history of their youth.'; } },
        { t: '找不到也别强求，陪他们聊聊往事|If not found, just reminisce together',
          run: function (c) { fx(c, { happy: 6, par: 6, eq: 5 }); G.v45.plant('v46c_laofang_chuzhi', c.ri(2, 5), { mode: 'missed' }); return '有些人终究没找到。妈妈说没关系，记得他们年轻的样子，也是一种团圆。|Some people stay unfound. Mom says it is fine; remembering them young is its own reunion.'; } }
      ] },
    { id: 'v46c_laofang_chuzhi', a: [0, 120], sys: 1,
      title: '老房子何去何从|What to Do with the Old House', icon: '🏠',
      t: function (c) {
        return '老房子片区要改造，补偿方案摆在桌上。爸妈舍不得那棵石榴树和几十年的邻里，你考虑的是他们爬楼梯越来越吃力。一家人围着桌子，茶凉了又续。|The old neighborhood faces renovation; compensation terms sit on the table. Your parents cannot part with the pomegranate tree and decades of neighbors; you worry about the stairs. The family sits around cooling, refilled tea.'; },
      o: [
        { t: '尊重爸妈，修缮后继续住|Respect their wish, renovate and stay',
          if: function (c) { return rich(c, 3000); },
          run: function (c) { c.money(-c.$(15000)); fx(c, { happy: 9, par: 10, karma: 5 }); c.major('为父母修缮了老房子|Renovated the old house for your parents'); return '你出钱加装了扶手、换了管线，石榴树下添了张摇椅。爸妈逢人就夸，邻居们羡慕得直咂嘴。|You fund handrails and new pipes, add a rocking chair under the pomegranate tree. Your parents brag to everyone; neighbors click their tongues in envy.'; } },
        { t: '劝爸妈搬去电梯房，旧物全带走|Persuade them to an elevator flat, keepsakes and all',
          run: function (c) { fx(c, { happy: 7, par: 6, eq: 7, stress: 4 }); return '搬家那天，铁皮盒放在最上面的箱子里，妈妈亲自抱着。新家阳台种了盆小石榴，说等它结果，日子就有盼头。|Moving day: the tin rides on top, carried by Mom herself. A small pomegranate grows on the new balcony; when it fruits, days have something to await.'; } },
        { t: '把老房子做成家庭影像档案|Turn the house into a family film archive',
          run: function (c) { c.money(-c.$(2000)); fx(c, { happy: 8, par: 7, fame: 3, smarts: 3 }); return '你请人拍了支短片，爸妈在老房子里讲了一辈子的故事。片子在家族群里刷屏，晚辈们说原来爷爷奶奶这么酷。|You commission a short film of your parents telling their life story in the old house. It floods the family chat; the young ones declare Grandma and Grandpa cool.'; } }
      ] },

    /* ============ 链8 老友的约定（4） ============ */
    { id: 'v46_laoyou_yueding', a: [20, 35], era: 1990, good: 1, w: 1.2,
      if: function (S, p) { return cn(S, p) && !S.flags.v46Laoyou; },
      title: '和老友的约定|A Pact with an Old Friend', icon: '🤙',
      t: '多年老友聚餐，酒过三巡，有人拍桌子：等咱们老了，一起去旅行，谁先走谁的宠物归剩下的人养，还要组个广场舞天团，C位轮流站。大家笑作一团，却都认真地点了头。|At a reunion dinner, drinks in, someone slaps the table: when we are old, we travel together, whoever goes first leaves their pet to the rest, and we form a square-dance crew with rotating center spot. Everyone laughs, then nods seriously.',
      o: [
        { t: '当场写下约定，拍照存证|Write the pact down and photograph it',
          run: function (c) { var n = c.pick(['老白', '胖子', '阿哲', '小敏']); c.S.flags.v46Laoyou = 1; fx(c, { happy: 8, eq: 5 }); G.v45.plant('v46c_laoyou_tixing', c.ri(12, 18), { name: n, mode: 'written' }); return '约定写在餐巾纸上，' + n + '拍照发群，还设置了多年后的日历提醒。谁也没想到，这个提醒真的会响。|The pact goes on a napkin; ' + n + ' photographs it and sets a calendar reminder years ahead. Nobody expects it to actually ring.'; } },
        { t: '口头答应，觉得老了还远着呢|Agree verbally; old age feels far away',
          run: function (c) { var n = c.pick(['老白', '胖子', '阿哲']); c.S.flags.v46Laoyou = 1; fx(c, { happy: 6, eq: 3 }); G.v45.plant('v46c_laoyou_tixing', c.ri(12, 18), { name: n, mode: 'verbal' }); return '你们碰杯为誓，转头就为谁买单争了起来。年轻时总觉得老是很远的事，像天气预报里的下个月。|You toast the oath, then argue over the bill. Youth thinks old age is distant, like next month in a forecast.'; } },
        { t: '提议现在就先去一趟，别等老了|Suggest going now instead of waiting',
          run: function (c) { var n = c.pick(['老白', '胖子', '小敏']); c.S.flags.v46Laoyou = 1; c.money(-c.$(2000)); fx(c, { happy: 10, fit: 4, eq: 4 }); G.v45.plant('v46c_laoyou_tixing', c.ri(12, 18), { name: n, mode: 'early' }); return '你们真来了场说走就走的短途旅行，照片拍了几百张。' + n + '说这叫预演，老了还要去更远的。|You actually take a spontaneous short trip, hundreds of photos. ' + n + ' calls it a rehearsal; the far one comes when you are old.'; } }
      ] },
    { id: 'v46c_laoyou_tixing', a: [0, 120], sys: 1,
      title: '中年的提醒|The Midlife Reminder', icon: '⏰',
      t: function (c) { var n = prm(c).name || '老友';
        return '手机忽然弹出一条多年前的日历提醒：老了的约定。' + n + '在群里发了张当年的照片，配文：各位，腰还行吗，旅行计划是不是该提上日程了。群里瞬间刷屏。|Your phone pops a calendar reminder from years ago: the old-age pact. ' + n + ' posts the old photo in the chat: everyone, how are your backs? Time to schedule that trip? The chat explodes.'; },
      o: [
        { t: '积极响应，开始做攻略|Jump in and start planning',
          run: function (c) { var m = prm(c); fx(c, { happy: 8, eq: 5, smarts: 3 }); G.v45.plant('v46c_laoyou_lvxing', c.ri(10, 18), { name: m.name, mode: m.mode }); return '你成了群里的旅行总策划，表格做得比上班还细。大家嘴上说随便，心里都把这事排进了人生清单。|You become chief planner, spreadsheets finer than work ones. Everyone says whatever, while quietly adding it to their life list.'; } },
        { t: '先约个饭，看看大家状态|Dinner first, check everyones condition',
          run: function (c) { var m = prm(c); c.money(-c.$(800)); fx(c, { happy: 8, eq: 5, health: 2 }); G.v45.plant('v46c_laoyou_lvxing', c.ri(10, 18), { name: m.name, mode: m.mode }); return '饭桌上大家互相汇报血压血糖，笑得像在开养生讲座。约定没变，只是行程里要加午休和药盒。|At dinner you report blood pressure and sugar like a wellness seminar. The pact stands; the itinerary just gains naps and pill boxes.'; } },
        { t: '推说再等等，工作太忙|Postpone; work is too busy',
          run: function (c) { var m = prm(c); fx(c, { happy: -3, stress: 5, eq: 2 }); G.v45.plant('v46c_laoyou_lvxing', c.ri(10, 18), { name: m.name, mode: m.mode, delayed: 1 }); return '群里安静了几秒，' + (m.name || '老友') + '发了个表情包：行，等你退休。话是玩笑，你心里却咯噔一下。|The chat pauses, then a sticker: fine, when you retire. A joke, but something in you thuds.'; } }
      ] },
    { id: 'v46c_laoyou_lvxing', a: [0, 120], sys: 1, good: 1,
      title: '老了的旅行|The Trip, At Last', icon: '🧳',
      t: function (c) { var n = prm(c).name || '老友';
        return '终于到了兑现约定的年纪。' + n + '拄着登山杖在车站等你，背包上挂着当年的合影挂件。行程放得很慢，一天一个景点，晚上还要视频报平安。|The age of honoring the pact arrives. ' + n + ' waits at the station with a hiking pole, the old group photo dangling from the backpack. One sight a day, nightly video check-ins.'; },
      o: [
        { t: '全程陪走，累了就歇|Walk it all, rest when tired',
          run: function (c) { var m = prm(c); c.money(-c.$(5000)); fx(c, { happy: 12, fit: 5, health: 3, eq: 5 }); c.major('兑现了和老友的老年旅行约定|Honored the old-age travel pact with old friends'); G.v45.plant('v46c_laoyou_wudao', c.ri(1, 3), { name: m.name }); return '你们在山顶拍了张合影，姿势和年轻时一模一样，只是多了登山杖。照片发到群里，儿孙辈齐刷刷点赞。|At the summit you recreate the youthful pose, hiking poles the only addition. Grandkids flood the chat with likes.'; } },
        { t: '包辆车，舒舒服服玩|Charter a car and travel in comfort',
          if: function (c) { return rich(c, 3000); },
          run: function (c) { var m = prm(c); c.money(-c.$(12000)); fx(c, { happy: 11, eq: 5, health: 2 }); G.v45.plant('v46c_laoyou_wudao', c.ri(1, 3), { name: m.name }); return '司机师傅被你们的笑声感染，主动当起导游。你们说这钱花得值，年轻时穷游，老了要富游，公平。|The driver catches your laughter and doubles as guide. Money well spent, you agree: budget travel young, comfort travel old. Fair.'; } },
        { t: '体力有限，只参加一半行程|Join half the itinerary, stamina permitting',
          run: function (c) { var m = prm(c); c.money(-c.$(2500)); fx(c, { happy: 9, health: 2, eq: 5 }); G.v45.plant('v46c_laoyou_wudao', c.ri(1, 3), { name: m.name }); return '你挑了最想去的几站，其余时间在民宿喝茶等他们回来讲见闻。旅行嘛，人在就是圆满。|You pick your favorite stops and sip tea at the inn hearing their stories after. Travel is complete if the people are there.'; } }
      ] },
    { id: 'v46c_laoyou_wudao', a: [0, 120], sys: 1, good: 1,
      title: '广场舞C位之争|Battle for the Center Spot', icon: '💃',
      t: function (c) { var n = prm(c).name || '老友';
        return '旅行回来，你们真组了广场舞天团。问题来了：C位只有一个，你和' + n + '都觉得自己舞姿最舒展。领队大姐抱着胳膊看热闹，说要不你们斗个舞。|Back from the trip, you really form the square-dance crew. One problem: a single center spot, and both you and ' + n + ' claim the most graceful moves. The team leader folds her arms: dance-off?'; },
      o: [
        { t: '斗舞！输了请全队喝豆浆|Dance-off, loser buys soy milk for all',
          run: function (c) {
            if (c.ch(.5)) { fx(c, { happy: 11, fit: 6, fame: 4 }); return '你一个转身稳稳收尾，围观群众鼓掌。' + (prm(c).name || '老友') + '服气地去买豆浆，还多买了油条，说C位实至名归。|Your spin lands perfectly to applause. Your friend buys soy milk and extra fried dough: the center spot is earned.'; }
            c.money(-c.$(400)); fx(c, { happy: 10, fit: 6, eq: 4 }); return '你输在了一个高难度动作上，笑得直不起腰。豆浆你请，C位轮流站的规矩就此定下，和年轻时约定的一模一样。|A high-difficulty move beats you; you laugh bent double. Soy milk on you, rotating center spot ratified, exactly as the youthful pact said.'; } },
        { t: '主动让出C位，自己当领队助理|Yield the center and assist the leader',
          run: function (c) { fx(c, { happy: 8, eq: 7, karma: 4, fit: 4 }); return '你负责音响和队形，成了天团的灵魂人物。领队大姐说，C位常有，靠谱的后勤不常有。|You run music and formations, becoming the crew soul. Center spots are common, the leader says; reliable logistics are not.'; } },
        { t: '提议双C位，队形重新编|Propose a double center and re-choreograph',
          run: function (c) { fx(c, { happy: 10, eq: 8, fit: 5, fame: 3 }); c.major('广场舞天团双C位出道|Debuted as double centers of the square-dance crew'); return '双C位队形意外出圈，视频被本地号转发。你们站在中间相视一笑：约定这种东西，兑现了就不算老。|The double-center formation goes locally viral. You grin at each other mid-dance: a pact honored means you are not old yet.'; } }
      ] },

    /* ============ 链9 荒诞：我家的猫成了网红（3） ============ */
    { id: 'v46_mao_wanghong', a: [20, 60], era: 2015, good: 1, w: .9,
      if: function (S, p) { return cn(S, p) && !S.flags.v46Mao; },
      title: '我家的猫火了|My Cat Went Viral', icon: '🐱',
      t: '你随手拍了段家里猫打哈欠打到翻白眼的视频，本想发给朋友乐呵，结果一夜之间播放量破百万。评论区齐刷刷喊它老板，问你是不是它的经纪人。|You casually film your cat yawning so hard its eyes roll back, meant for friends. Overnight it passes a million views. Comments call the cat Boss and ask if you are its agent.',
      o: [
        { t: '顺势开账号，当起猫经纪人|Open an account, become the cat agent',
          run: function (c) { var n = c.pick(['煤球', '大橘', '年糕', '警长']); c.S.flags.v46Mao = 1; fx(c, { happy: 9, fame: 9, stress: 4 }); G.v45.plant('v46c_mao_daihuo', c.ri(1, 3), { name: n, mode: 'agent' }); return '账号名就叫' + n + '和它的铲屎官。粉丝涨得比你的工资快，你剪视频剪到深夜，猫在旁边睡得四仰八叉。|The account is named after the cat and its servant. Followers grow faster than your salary; you edit past midnight while the star sleeps sprawled.'; } },
        { t: '低调处理，只发给朋友看|Keep it low-key, friends only',
          run: function (c) { var n = c.pick(['煤球', '大橘', '年糕']); c.S.flags.v46Mao = 1; fx(c, { happy: 6, fame: 3, eq: 4 }); G.v45.plant('v46c_mao_daihuo', c.ri(1, 3), { name: n, mode: 'lowkey' }); return '你把视频设成私密，热度慢慢退了。只是小区里的人见了你都问：你家老板最近营业吗？猫的江湖地位已经确立。|You set the video private and the heat fades. Neighbors still ask if the Boss is open for business. Feline status: established.'; } },
        { t: '趁热接个小广告，赚点猫粮钱|Take one small ad for cat-food money',
          run: function (c) { var n = c.pick(['煤球', '大橘', '警长']); c.S.flags.v46Mao = 1; c.money(c.$(3000)); fx(c, { happy: 7, fame: 7, karma: -2 }); G.v45.plant('v46c_mao_daihuo', c.ri(1, 3), { name: n, mode: 'ad' }); return '广告费够买半年猫粮。拍摄时' + n + '全程不配合，品牌方却说这叫真实感，效果出奇地好。|The fee covers half a year of cat food. The star refuses to cooperate on set; the brand calls it authenticity. It works beautifully.'; } }
      ] },
    { id: 'v46c_mao_daihuo', a: [0, 120], sys: 1, bad: 1,
      title: '猫带货翻车了|The Cat Endorsement Flops', icon: '🛍️',
      t: function (c) { var n = prm(c).name || '猫老板';
        return '品牌方寄来新款猫抓板请' + n + '试用。直播时它看都不看，径直钻进快递纸箱睡着了，弹幕笑疯，品牌方脸都绿了。你的手机开始疯狂震动。|A brand sends a new scratcher for ' + n + ' to try. On livestream the cat ignores it, climbs into the shipping box, and sleeps. Chat loses it; the brand turns green; your phone vibrates wildly.'; },
      o: [
        { t: '诚实说明：猫只爱纸箱，退款道歉|Honesty: the cat loves boxes, refund and apologize',
          run: function (c) { var m = prm(c); c.money(-c.$(3000)); fx(c, { happy: 5, fame: 6, karma: 7, eq: 6 }); G.v45.plant('v46c_mao_tuixiu', c.ri(4, 8), { name: m.name, mode: 'honest' }); return '你的道歉视频比广告还火，网友说这才是真实测评。纸箱品牌反而找上门，想请' + (m.name || '猫') + '当代言猫，你哭笑不得。|Your apology out-virals the ad; viewers call it the only honest review. A cardboard-box brand then seeks an endorsement. You laugh and cry.'; } },
        { t: '连夜补拍，罐头诱惑它营业|Reshoot overnight with canned-food bribery',
          run: function (c) { var m = prm(c);
            if (c.ch(.5)) { c.money(c.$(6000)); fx(c, { happy: 7, fame: 6, stress: 6 }); G.v45.plant('v46c_mao_tuixiu', c.ri(4, 8), { name: m.name, mode: 'reshoot' }); return '罐头一开，' + (m.name || '猫') + '立刻营业，抓板挠得虎虎生风。品牌方转怒为喜，追加了合作。你累瘫在沙发上，猫在你肚子上睡着了。|One opened can and the star performs, scratching with vigor. The brand extends the deal. You collapse on the sofa; the cat sleeps on your belly.'; }
            c.money(-c.$(4000)); fx(c, { happy: -4, fame: 3, stress: 8 }); G.v45.plant('v46c_mao_tuixiu', c.ri(4, 8), { name: m.name, mode: 'reshoot' }); return '补拍时它把抓板推下桌子，扬长而去。合作黄了，你对着镜头苦笑：各位，这就是养猫的真相。|On reshoot it pushes the scratcher off the table and struts away. Deal dead. You grin bitterly at the camera: folks, this is cat ownership.'; } },
        { t: '宣布猫退休，不再接广告|Announce the cat retirement from ads',
          run: function (c) { var m = prm(c); fx(c, { happy: 8, fame: 5, karma: 5, stress: -4 }); G.v45.plant('v46c_mao_tuixiu', c.ri(4, 8), { name: m.name, mode: 'retired' }); return '退休声明写得一本正经，粉丝含泪点赞。' + (m.name || '猫') + '在纸箱里睡得香甜，完全不知道自己刚结束了辉煌的职业生涯。|The retirement statement is solemn; fans like through tears. The star sleeps sweetly in its box, unaware its glorious career just ended.'; } }
      ] },
    { id: 'v46c_mao_tuixiu', a: [0, 120], sys: 1, good: 1,
      title: '网红猫的晚年|The Influencer Cat, in Old Age', icon: '🌙',
      t: function (c) { var n = prm(c).name || '猫老板';
        return '多年后，' + n + '成了老猫，胡须白了，跳不上窗台了。老粉丝还在账号下留言，问老板最近怎么样。你翻出当年那段打哈欠的视频，播放量已经是个天文数字。|Years later ' + n + ' is an old cat, whiskers white, windowsill out of reach. Old fans still ask after the Boss. That first yawn video now has astronomical views.'; },
      o: [
        { t: '发一段近况，谢谢大家惦记|Post an update and thank everyone',
          run: function (c) { fx(c, { happy: 10, fame: 6, karma: 6 }); c.major('陪网红猫安稳度过了晚年|Saw the influencer cat through a peaceful old age'); return '视频里老猫在阳光下打盹，评论区全是云吸猫的老人和新粉。有人说，陪它长大的我们，也都长大了。|The old cat naps in sunlight; comments fill with veteran and new fans. Someone writes: we who grew up with it have grown up too.'; } },
        { t: '把广告收入捐给流浪猫救助|Donate the ad earnings to stray-cat rescue',
          run: function (c) { c.money(-c.$(5000)); fx(c, { happy: 10, karma: 10, fame: 5 }); return '救助站发来照片，被救的小猫们睡在新窝里。你摸摸老猫的头：老板，你的遗产很有排面。|The shelter sends photos of rescued kittens in new beds. You stroke the old cat: Boss, your legacy has style.'; } },
        { t: '给它做个专属相册，慢慢陪它|Make it an album and simply keep it company',
          run: function (c) { fx(c, { happy: 9, eq: 5, stress: -4 }); return '相册从巴掌大的小猫到白胡子老猫，每一页都有故事。它趴在相册边打呼噜，像在给自己的传记盖章。|The album runs from palm-sized kitten to white-whiskered elder, a story per page. It purrs beside it, stamping approval on its own biography.'; } }
      ] },

    /* ============ 链10 荒诞：随口一句话成了表情包（3） ============ */
    { id: 'v46_biaoqingbao', a: [18, 50], era: 2012, w: .9,
      if: function (S, p) { return cn(S, p) && !S.flags.v46Biaoqing; },
      title: '你成了表情包|You Became a Meme', icon: '😂',
      t: '朋友聚会上你随口说了一句吐槽，配上当时夸张的表情，被人截成动图发到网上。几天后，全网都在用你的脸表达无语，连你妈都在家庭群里发。|At a gathering you toss off a quip with an exaggerated expression. Someone clips it into a GIF. Days later the whole internet uses your face for speechlessness, including your mom in the family chat.',
      o: [
        { t: '大方认领，还自制了续集|Own it and make sequels yourself',
          run: function (c) { c.S.flags.v46Biaoqing = 1; fx(c, { happy: 8, fame: 10, eq: 5 }); G.v45.plant('v46c_biaoqing_fanhong', c.ri(5, 10), { mode: 'own' }); return '你亲自下场拍了喜怒哀乐四件套，网友直呼本尊下场最为致命。你的脸成了群聊硬通货。|You film a full emotion set yourself; netizens declare the original unbeatable. Your face becomes group-chat currency.'; } },
        { t: '有点尴尬，请求朋友删原图|Embarrassed, ask friends to delete the source',
          run: function (c) { c.S.flags.v46Biaoqing = 1; fx(c, { happy: -3, fame: 6, stress: 5 }); G.v45.plant('v46c_biaoqing_fanhong', c.ri(5, 10), { mode: 'shy' }); return '原图删了，表情包却早已野蛮生长，删无可删。你走在街上都有人多看你两眼，小声说好像那个表情包。|The source is deleted; the meme has long gone feral. Strangers glance twice on the street, whispering: looks like that meme.'; } },
        { t: '注册商标，认真运营这个梗|Trademark it and run the meme properly',
          run: function (c) { c.S.flags.v46Biaoqing = 1; c.money(-c.$(2000)); fx(c, { happy: 6, fame: 8, smarts: 4, stress: 3 }); G.v45.plant('v46c_biaoqing_fanhong', c.ri(5, 10), { mode: 'brand' }); return '你把表情做成贴纸和周边，小赚了一笔。同事说你这是把社死做成了生意，你说这叫化尴尬为生产力。|Stickers and merch earn a tidy sum. Coworkers say you turned social death into business; you call it converting embarrassment into productivity.'; } }
      ] },
    { id: 'v46c_biaoqing_fanhong', a: [0, 120], sys: 1, good: 1,
      title: '表情包多年后翻红|The Meme Returns', icon: '🔥',
      t: function (c) {
        return '多年后，一档热门节目里嘉宾随手用了你的表情包，配文精准到出圈。年轻网友考古挖出原图，惊呼这居然是真人。你一觉醒来，手机通知多到卡死。|Years later a hit show uses your meme with a caption so apt it breaks out again. Young netizens dig up the original and marvel that it is a real person. You wake to a phone choked with notifications.'; },
      o: [
        { t: '本尊下场，和网友玩梗互动|Show up in person and meme along',
          run: function (c) { var m = prm(c); fx(c, { happy: 10, fame: 12, eq: 6 }); G.v45.plant('v46c_biaoqing_benzun', c.ri(2, 5), { mode: m.mode }); return '你发了张现在的照片，摆出同款表情，配文：岁月是把杀猪刀，但表情没变。评论区笑到打鸣，粉丝一夜暴涨。|You post a current photo in the same expression: time is a butcher knife, but the face endures. Comments crow with laughter; followers surge.'; } },
        { t: '低调吃瓜，不回应|Watch quietly, no response',
          run: function (c) { var m = prm(c); fx(c, { happy: 5, fame: 6, eq: 5, stress: 2 }); G.v45.plant('v46c_biaoqing_benzun', c.ri(2, 5), { mode: m.mode }); return '热度来得快去得也快。你在工位上看着自己的脸刷屏，淡定地喝了口茶，深藏功与名。|The heat comes and goes fast. At your desk, watching your own face flood the feed, you sip tea, fame hidden.'; } },
        { t: '借热度宣传自己的正事|Use the heat to promote your real work',
          run: function (c) { var m = prm(c); c.money(c.$(10000)); fx(c, { happy: 8, fame: 10, eq: 6 }); G.v45.plant('v46c_biaoqing_benzun', c.ri(2, 5), { mode: m.mode }); return '你把主页换成自己的作品/小店，流量转化得明明白白。网友说这波不亏，表情包本尊居然还有真本事。|You point your profile at your work or shop and convert the traffic cleanly. Netizens approve: the meme person has actual skills.'; } }
      ] },
    { id: 'v46c_biaoqing_benzun', a: [0, 120], sys: 1, good: 1,
      title: '本尊的体面收尾|A Graceful Finale for the Meme', icon: '🎭',
      t: function (c) {
        return '公司年会上，主持人把你的表情包打在大屏幕上，全场爆笑，领导带头鼓掌让你讲两句。你的孩子/晚辈在台下举着手机录像，眼睛亮晶晶的。|At the company gala your meme fills the big screen; the hall roars and the boss leads applause, inviting you to speak. Your kid or juniors film from below, eyes shining.'; },
      o: [
        { t: '大方上台，复刻经典表情|Take the stage and recreate the classic face',
          run: function (c) { fx(c, { happy: 11, fame: 8, eq: 7 }); c.major('表情包本尊体面出圈|The meme, owned gracefully in person'); return '全场笑到拍桌，视频又火了一轮。你说快乐能传染，就是这张脸最大的功劳。|The hall pounds tables laughing; the video trends again. If joy is contagious, you say, this face did its job.'; } },
        { t: '把表情包做成公益贴纸义卖|Turn the meme into charity stickers',
          run: function (c) { c.money(c.$(3000)); fx(c, { happy: 10, karma: 9, fame: 7 }); return '义卖收入捐给了社区食堂。食堂阿姨把你的表情贴在窗口，说看着就下饭，销量都涨了。|Proceeds go to the community canteen, where the cook sticks your face by the window: appetizing, she says. Sales rise.'; } },
        { t: '给晚辈讲讲当年的故事|Tell the young ones the story behind it',
          run: function (c) { fx(c, { happy: 9, eq: 7, kids: 5 }); return '你讲那天聚会、那句吐槽、那群朋友。晚辈听得入神，最后说：原来表情包背后，都是活生生的人啊。|You tell of that gathering, that quip, those friends. The young ones listen rapt, then say: so behind every meme is a living person.'; } }
      ] }

  ]);
})();
