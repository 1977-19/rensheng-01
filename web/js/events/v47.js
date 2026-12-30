/* v47: origin-exclusive story packs (flamboyant prestige / poor origins),
   differentiated rich-kid & red-kid life paths, and chairman-descendant matchmaking.
   Prestigious origins live loudly; poor origins get their own dignified stories;
   rich/red second generations choose real paths instead of only spending family money. */
(function () {
  'use strict';
  var N = G.N, H = G.EH, E = H.E, O = H.O, R = H.R, RC = H.RC;
  function P() { return G.S.p; }
  function orgIn(list) { return function () { return list.indexOf(P().origin) >= 0 && !P().flags.trafficked; }; }
  var PRESTIGE = ['royal', 'noble', 'richest', 'tycoon', 'celebrity', 'merchant', 'red', 'mafia'];
  var POOR = ['rural', 'worker', 'leftbehind', 'orphan', 'debt', 'single'];
  var RICHKID = ['merchant', 'tycoon', 'richest', 'noble', 'celebrity'];
  var isPrestige = orgIn(PRESTIGE), isPoor = orgIn(POOR), isRichKid = orgIn(RICHKID);
  function isRedKid() { var p = P(); return p.origin === 'red' || p.flags.redfam || p.flags.govfam || p.flags.leaderKid || p.flags.redBig; }
  /* descendant of a head of state / chairman: red origin or leader-family flags */
  function chairmanDesc() { var p = P(); return !!(p.origin === 'red' || p.flags.ancestorLeader || p.flags.leaderKid || p.flags.redBig || (p.flags.redfam && p.flags.govfam)); }
  G.chairmanDesc = chairmanDesc;

  /* ================= prestigious origins: live flamboyantly ================= */
  G.evs([
    E('v47_p_redcarpet', [6, 17], '红毯上的小孩|Red-Carpet Kid', '📸', '慈善晚宴的红毯铺到台阶下，闪光灯一片。主持人把话筒递到你面前，全场都在看你。|The charity gala red carpet runs down the steps, cameras flashing. The host hands you the microphone; the whole hall is watching.', [
      O('大大方方讲两句|Speak with total confidence', R('你一开口，全场安静，讲完掌声雷动。照片第二天上了头版，标题是「天生的主角」。|You spoke, the hall went quiet, then erupted. Your photo made the front page: “A born protagonist.”', { fame: 6, eq: 3, happy: 6, par: 4 })),
      O('摆个最拽的姿势|Strike your cockiest pose', R('你单手插兜下巴微抬，摄影师们疯了一样按快门。这张照片后来成了你的标志。|One hand in your pocket, chin up — photographers went wild. The shot became your signature.', { fame: 8, looks: 2, happy: 5 })),
      O('躲到爸妈身后|Hide behind your parents', R('你躲了，镜头还是追着你拍。爸妈笑着把你推到最前面：「我们家的人，站哪儿都是C位。」|You hid, but the lenses followed. Your parents pushed you front and center: “In this family, wherever you stand is center stage.”', { fame: 3, happy: -2, par: 3 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_jet', [8, 25], '私人飞机去上学|Private Jet to School', '🛩️', '开学第一天，家里派私人飞机送你。落地时舷梯旁站着一排人，同学们的下巴都快掉地上了。|First day of term, the family sends the private jet. A line of staff waits by the stairs; your classmates’ jaws hit the floor.', [
      O('墨镜一戴，谁都不爱|Shades on, above it all', R('你戴着墨镜走下舷梯，步子迈得像走秀。这一幕被拍下来，在学校传了整整一年。|You descended in sunglasses like it was a runway. The photo circulated at school for a year.', { fame: 7, happy: 7, eq: -2 })),
      O('邀请同学一起坐|Invite classmates aboard', R('你把一帮同学请上飞机兜风，他们尖叫了一路。从此你走到哪儿都自带一群人。|You took a crowd of classmates up for a joyride; they screamed the whole way. After that, a crowd followed you everywhere.', { fame: 5, happy: 8, eq: 4, money: -20000 }))
    ], { if: orgIn(['richest', 'tycoon', 'royal', 'noble']), w: 2 }),
    E('v47_p_auction', [16, 60], '拍卖会举牌|Raising the Paddle', '🔨', '慈善拍卖会上，一件拍品被炒到天价。所有人的目光都落在你身上——你举不举牌，决定今晚的头条。|At the charity auction a lot is bid to the sky. Every eye is on you — your paddle decides tonight’s headline.', [
      O('直接翻倍，拿下|Double it and take it', R('你举牌翻倍，全场倒吸凉气，落槌后掌声和闪光灯一起炸开。张扬，但张扬得漂亮。|You doubled the bid. Gasps, then applause and flashes as the hammer fell. Flamboyant — but beautifully so.', { fame: 8, happy: 8, money: -500000, karma: 4 })),
      O('举到一半，笑着放下|Raise halfway, then smile and stop', R('你逗得全场心跳加速，最后优雅收手。媒体写道：真正的贵气是不需要证明的。|You toyed with the room’s heartbeat, then gracefully stopped. The press wrote: true class needs no proof.', { fame: 5, eq: 5, happy: 5 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_yacht', [18, 45], '游艇生日派对|Yacht Birthday Party', '🛥️', '你的生日派对包下了一整艘游艇，乐队、烟花、香槟塔一样不少。半个圈子的人都来了。|Your birthday takes over an entire yacht — band, fireworks, champagne tower. Half the scene showed up.', [
      O('站在船头开香槟|Pop champagne at the bow', R('香槟喷向夜空，烟花同时升起。你站在最亮的地方，所有人都在喊你的名字。|Champagne sprayed into the night as fireworks rose. You stood in the brightest spot while everyone chanted your name.', { fame: 9, happy: 10, money: -300000 })),
      O('低调地和老朋友待着|Keep it low-key with old friends', R('你把派对交给别人热闹，自己和老朋友在甲板角落聊天。热闹是排场，安静是底气。|You let others own the noise and talked with old friends in a quiet corner. The spectacle is the show; the calm is the confidence.', { eq: 5, happy: 7, fame: 3, money: -150000 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_banquet', [10, 40], '国宴席位|Seat at the State Banquet', '🍽️', '国宴名单上有你的名字，座位就在主桌不远处。各国使节轮流来和你寒暄，礼仪官小声提醒你每一道程序。|Your name is on the state banquet list, seated near the head table. Envoys take turns greeting you while protocol officers whisper each step.', [
      O('举止得体，谈吐大方|Impeccable manners, easy talk', R('你应对自如，老外交官们私下夸：这孩子天生是场面上的人。|You handled it flawlessly; veteran diplomats whispered that you were born for occasions like this.', { eq: 6, fame: 5, par: 5, happy: 5 })),
      O('偷偷把名牌换到更靠前|Sneak your name card closer to the front', R('你把名牌往前挪了两个位置，居然没人拆穿。照片里你离主位只差一步，家里人哭笑不得。|You slid your name card two seats forward and nobody called it out. In the photo you are one step from the head seat; your family laughed helplessly.', { fame: 6, happy: 7, karma: -2, eq: 2 }))
    ], { if: orgIn(['royal', 'red', 'noble']), w: 2 }),
    E('v47_p_crest', [12, 30], '家族徽章|The Family Crest', '🛡️', '家里把祖传的徽章/印章交到你手里，沉甸甸的。长辈说：戴上它，你代表的就不只是你自己。|The family places the ancestral crest/seal in your hand; it is heavy. An elder says: wear this, and you represent more than yourself.', [
      O('郑重接下，天天戴着|Accept solemnly and wear it daily', R('徽章在胸前闪着光，你走路都比以前挺。家族的荣耀压在肩上，也托着你往上走。|The crest glints on your chest and your stride straightens. Family glory weighs on you — and lifts you.', { fame: 4, eq: 4, happy: 4, par: 6, flag: 'v47Crest' })),
      O('收进抽屉，我是我|Drawer it goes — I am myself', R('你把徽章收了起来。长辈叹气，但你心里清楚：名字是借的，路要自己走。|You put the crest away. The elders sighed, but you knew: the name is borrowed; the road is your own.', { smarts: 3, eq: 3, happy: 3, par: -4, flag: 'v47OwnName' }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_media', [14, 35], '狗仔蹲守|Paparazzi Stakeout', '🎥', '你一出门就有狗仔跟着，连买杯咖啡都被拍成九宫格。经纪人/秘书问你要不要发声明。|Paparazzi follow you everywhere; even buying coffee becomes a nine-photo spread. Your agent/secretary asks if you want a statement.', [
      O('对着镜头比个耶|Flash a peace sign at the lens', R('你大大方方比耶，照片反而成了路人缘最好的图。张扬的人不怕看。|You flashed a peace sign, and the photo became your most-liked ever. The flamboyant fear no lens.', { fame: 7, happy: 6, eq: 2 })),
      O('保镖开道，冷脸走过|Bodyguards clear the way, stone-faced', R('保镖分开人群，你目不斜视走过去。气场拉满，评论区一半喊帅一半骂拽。|Bodyguards parted the crowd as you strode past, eyes forward. Aura maxed; comments split between “cool” and “cocky.”', { fame: 6, happy: 4, eq: -2, money: -30000 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_schoolname', [7, 18], '学校以你家命名|The School Bears Your Name', '🏫', '你读的学校图书馆/教学楼挂着你家的名字。开学典礼上校长当众感谢你家捐赠，全校都扭头看你。|The library/building at your school bears your family name. At the opening ceremony the principal thanks your family publicly and the whole school turns to look at you.', [
      O('站起来挥手致意|Stand and wave', R('你站起来挥手，掌声响成一片。虚荣心得到极大满足，这感觉……真不赖。|You stood and waved to thunderous applause. Vanity fully fed — and honestly, it felt great.', { fame: 5, happy: 8, par: 3 })),
      O('低头装作系鞋带|Pretend to tie your shoe', R('你低头躲了半天，还是被同桌戳穿。名字挂在楼上，躲是躲不掉的。|You ducked, but your deskmate ratted you out. With your name on the building, there is no hiding.', { eq: 3, happy: 2, fame: 3 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_horse', [9, 30], '名马与马场|The Thoroughbred', '🐎', '家里给你买了一匹血统纯正的赛马，专属马厩、专属骑师。你第一次骑着它在马场绕圈，所有人都在看。|The family bought you a purebred racehorse with its own stable and rider. Your first lap around the track draws every eye.', [
      O('策马狂奔，风头出尽|Gallop flat out, steal the show', R('你策马狂奔，鬃毛和你的头发一起飞。照片登上杂志，标题就一个词：贵气。|You galloped flat out, mane and hair flying. The magazine caption was one word: regal.', { fame: 6, happy: 9, health: 3, money: -100000 })),
      O('慢慢遛马，和它培养感情|Walk it slowly and bond', R('你每天亲自刷马喂胡萝卜，它只认你一个人。张扬之外，你也有柔软的一面。|You brush it and feed it carrots daily; it answers to you alone. Beneath the flamboyance, a soft side.', { eq: 4, happy: 7, karma: 3, money: -50000 }))
    ], { if: orgIn(['royal', 'noble', 'richest', 'tycoon']), w: 2 }),
    E('v47_p_island', [20, 55], '私人岛屿度假|Private Island Holiday', '🏝️', '假期你飞去家里的私人岛屿，水上飞机直接降落在别墅前的海面上。管家带着一排人列队迎接。|You fly to the family’s private island; the seaplane lands right before the villa where staff line up to greet you.', [
      O('开派对，叫上所有朋友|Throw a party, invite everyone', R('岛上三天三夜没停过音乐。你的朋友圈照片点赞破了纪录，评论全是「这才是人生」。|Music played three days straight. Your photos broke like records; every comment said “this is the life.”', { fame: 8, happy: 10, money: -400000 })),
      O('关掉手机，躺平一周|Phone off, do nothing for a week', R('你躺在沙滩上什么都不想。显赫的人生里，最奢侈的原来是没人找你。|You lay on the beach thinking of nothing. In a glittering life, the rarest luxury is nobody needing you.', { happy: 9, health: 5, stress: -15, money: -100000 }))
    ], { if: orgIn(['richest', 'tycoon', 'royal', 'noble', 'celebrity']), w: 2 }),
    E('v47_p_watch', [15, 40], '限量腕表|The Limited-Edition Watch', '⌚', '品牌方把全球限量十块的腕表送到你面前，说是「只配得上您」。周围人都在等你伸手。|The brand presents a watch limited to ten pieces worldwide, “worthy only of you.” Everyone waits for your hand.', [
      O('戴上，拍照发动态|Wear it and post it', R('腕表在镜头下闪得晃眼，动态瞬间爆了。张扬是你的保护色，也是你的武器。|The watch blazed on camera and the post exploded. Flamboyance is your camouflage and your weapon.', { fame: 7, happy: 7, money: -250000 })),
      O('婉拒，转手捐给慈善|Decline and donate it to charity', R('你把表捐了拍卖，善款翻了三倍。媒体标题：「真正的豪门」。|You donated it for auction and the proceeds tripled. Headline: “True class.”', { fame: 6, karma: 8, eq: 4, happy: 5 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_rivalheir', [16, 35], '另一家的继承人|The Rival Heir', '⚔️', '另一豪门的继承人处处跟你比：车、表、排场、成绩。圈子里都在等你们分个高下。|The heir of a rival house competes with you in everything: cars, watches, spectacle, grades. The whole circle waits for a winner.', [
      O('正面迎战，样样压他一头|Meet head-on and beat them at everything', R('你把排场拉到顶格，对方最后笑着认输：「行，你更张扬。」不打不相识，你们成了朋友。|You maxed out the spectacle until they laughed and conceded: “Fine, you’re more flamboyant.” Rivals became friends.', { fame: 7, happy: 7, eq: 3, money: -200000, flag: 'v47RivalFriend' })),
      O('不接招，做自己的事|Ignore it and do your own thing', R('你专心做自己的项目，年底成绩单甩出来，对方主动来敬酒。赢，要赢在正事上。|You focused on your own project; when results landed, they came to toast you. Win where it counts.', { smarts: 4, eq: 5, fame: 4, happy: 5 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_foundation', [22, 60], '家族基金会|The Family Foundation', '🏛️', '家里让你接手家族慈善基金会，账上躺着天文数字。理事会等你定今年的捐赠方向。|You are handed the family charitable foundation with an astronomical balance. The board awaits your direction for the year.', [
      O('大张旗鼓建学校医院|Build schools and hospitals, loudly', R('剪彩仪式一场接一场，你的名字刻在每一栋楼上。行善也要张扬，让更多人看见、跟上。|Ribbon-cuttings one after another, your name on every building. Do good loudly so others follow.', { fame: 8, karma: 10, happy: 7, money: -1000000, flag: 'v47Philanthropist' })),
      O('匿名捐助，不留名字|Give anonymously', R('你匿名把钱送到最需要的地方。没人知道是你，但你睡得格外香。|You sent money where it was needed, nameless. Nobody knows, but you sleep beautifully.', { karma: 12, happy: 8, eq: 3, money: -800000, flag: 'v47Philanthropist' }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_scandal', [16, 45], '热搜危机|Trending-Topic Crisis', '🔥', '你昨晚派对的照片被挂上热搜，标题极尽夸张。家里公关团队连夜开会，等你一句话。|Photos from last night’s party trend with a wildly exaggerated headline. The family PR team meets overnight, awaiting your word.', [
      O('亲自下场，幽默化解|Handle it yourself, with humor', R('你发了条自嘲动态，舆论瞬间反转，路人粉涨了一大波。张扬的人，危机也能变主场。|Your self-deprecating post flipped the narrative and won a wave of fans. For the flamboyant, crisis becomes home turf.', { fame: 6, eq: 5, happy: 5 })),
      O('让公关团队处理|Let PR handle it', R('声明滴水不漏，热度慢慢降下去。你学会了：排场之外，还得有灭火的本事。|The statement was watertight and the heat faded. You learned spectacle needs firefighting skills too.', { eq: 4, fame: 2, stress: 6, money: -100000 }))
    ], { if: isPrestige, w: 2 }),
    E('v47_p_oldmoney', [25, 65], '老钱的规矩|Old-Money Rules', '🎩', '家族聚会上长辈敲打你：真正的显赫不靠喊，靠的是几代人的体面。你最近的张扬，他们都看在眼里。|At the family gathering the elders warn you: true prestige is generations of dignity, not shouting. They have noticed your flamboyance.', [
      O('收敛锋芒，学老钱做派|Tone it down, learn old-money ways', R('你换上素色衣服，说话慢了下来。圈子里反而更敬你三分——贵气沉下来，才是真的贵。|You switched to muted clothes and slower speech. The circle respects you more — settled elegance is the real thing.', { eq: 6, fame: 3, par: 6, happy: 4, flag: 'v47OldMoney' })),
      O('笑着顶回去：时代变了|Smile back: times have changed', R('你当场把长辈逗笑，说张扬也是新时代的体面。聚会气氛反而热了起来。|You made the elders laugh, arguing flamboyance is the new dignity. The gathering warmed up.', { fame: 5, eq: 4, happy: 6, par: -2 }))
    ], { if: isPrestige, w: 2 }),

    /* ================= poor origins: their own stories ================= */
    E('v47_q_shoes', [6, 14], '第一双好鞋|First Good Shoes', '👟', '你攒了很久的钱，终于买得起一双像样的鞋。穿上那天，你走路都忍不住低头看。|After saving for ages you can finally afford decent shoes. The day you wear them, you keep looking down as you walk.', [
      O('穿去学校，昂首挺胸|Wear them to school, head high', R('同学问你鞋哪买的，你笑着说「自己攒的」。那份得意，比鞋本身还亮。|Classmates asked where they were from; you grinned: “Saved up myself.” The pride outshone the shoes.', { happy: 8, eq: 3, money: -60 })),
      O('只在重要场合穿|Save them for important days', R('你把鞋擦得锃亮收好，只在考试和节日穿。珍惜东西，是穷孩子先学会的本事。|You keep them polished for exams and holidays. Cherishing things is the first skill poor kids learn.', { happy: 6, smarts: 2, money: -60 }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_fees', [10, 18], '学费差一点|Short on Tuition', '🧾', '开学交费还差一截，家里翻遍了抽屉。老师说可以缓几天，你站在办公室门口，手心全是汗。|Tuition is still short and the family has emptied every drawer. The teacher says a few days’ grace is fine; you stand at the office door, palms sweating.', [
      O('主动跟老师说明情况|Tell the teacher honestly', R('老师悄悄帮你申请了补助，还叮嘱你别多想。你把这份好记了一辈子。|The teacher quietly arranged aid and told you not to dwell on it. You remember that kindness for life.', { eq: 4, karma: 3, happy: 3, perf: 3 })),
      O('周末去打工凑齐|Work weekends to cover it', R('你周末在小店帮忙，硬是把差额凑齐了。交钱那一刻，你觉得自己一下子长大了。|Weekend shifts at a small shop covered the gap. Handing over the money, you felt suddenly grown.', { health: -2, eq: 4, happy: 5, money: 120, flag: 'v47SelfReliant' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_migrant', [5, 16], '电话那头的爸妈|Parents on the Phone', '📞', '爸妈在外地打工，一周通一次电话。你有好多话想说，听筒里却只剩「吃饱了吗」「好好学习」。|Your parents work far away; one call a week. You have so much to say, but the line only carries “Eating well?” and “Study hard.”', [
      O('把学校的事一件件讲给他们听|Tell them everything about school', R('你讲了半小时，电话那头一直笑着。挂了电话，你把作业写得格外认真。|You talked for half an hour to their laughter. After hanging up, you did your homework with extra care.', { happy: 6, par: 6, perf: 3 })),
      O('报喜不报忧|Only report the good news', R('你没提被同学笑话的事，只说考了好成绩。懂事的孩子，总是先心疼爸妈。|You skipped the part about being mocked and only shared your good grade. Thoughtful kids protect their parents first.', { eq: 4, happy: -2, par: 5, perf: 2 }))
    ], { if: orgIn(['leftbehind', 'rural', 'worker']), w: 2 }),
    E('v47_q_debtcollector', [8, 20], '催债的人上门|Collectors at the Door', '🚪', '催债的人堵在门口，嗓门很大。邻居探出头看，你站在爸妈身后，拳头攥得紧紧的。|Collectors block the doorway, voices raised. Neighbors peek out; you stand behind your parents, fists clenched.', [
      O('记住这一幕，发誓出人头地|Memorize this; swear to rise', R('你把这一幕刻进心里。从那天起，你读书像拼命一样。|You carved the scene into memory. From that day, you studied like your life depended on it.', { smarts: 4, perf: 5, happy: -4, flag: 'v47Vow' })),
      O('给他们倒杯水，请他们坐下谈|Offer water and ask them to sit and talk', R('你的镇定让场面缓和下来，对方同意再宽限些日子。穷人家的孩子，早早学会了周旋。|Your calm eased the room; they agreed to more time. Poor kids learn diplomacy early.', { eq: 6, happy: 2, par: 4 }))
    ], { if: orgIn(['debt', 'rural', 'worker', 'single']), w: 2 }),
    E('v47_q_market', [9, 17], '菜市场摆摊|Market Stall', '🥬', '家里在菜市场支了个小摊，你放学就去帮忙吆喝、称菜、找零。熟客都夸你机灵。|The family runs a small market stall; after school you hawk, weigh and make change. Regulars praise your quick wits.', [
      O('把账算得飞快|Do the math lightning-fast', R('你心算比计算器还快，摊位前排起了队。数学老师都说你开窍了。|Your mental math beat the calculator and a queue formed. Even your math teacher noticed.', { smarts: 4, eq: 3, money: 80, happy: 5 })),
      O('给老奶奶多塞一把菜|Slip extra greens to the old lady', R('你偷偷多给了一把菜，老奶奶第二天带了自家腌的咸菜来谢你。穷人之间，互相照应。|You slipped in extra greens; she returned with homemade pickles. The poor look after each other.', { karma: 6, happy: 6, eq: 3 }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_scholarship', [12, 22], '奖学金名单|The Scholarship List', '🏅', '奖学金名单贴出来了，你的名字在最前面。金额不多，但够家里松一口气。|The scholarship list is posted and your name leads it. Not much money, but enough for the family to breathe.', [
      O('把钱全交给家里|Give it all to the family', R('妈妈数钱时手有点抖，说你出息了。你笑着说，这才刚开始。|Mum’s hands trembled counting it; she said you’d made it. You smiled: this is only the start.', { par: 8, happy: 8, perf: 3, flag: 'v47Scholar' })),
      O('留一半买书和资料|Keep half for books', R('你买了惦记很久的参考书，剩下的交给家里。投资自己，是穷孩子最划算的买卖。|You bought the reference books you’d wanted and gave the rest home. Investing in yourself is a poor kid’s best deal.', { smarts: 5, par: 4, happy: 6, perf: 4, flag: 'v47Scholar' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_lookeddown', [13, 25], '被看不起|Looked Down On', '😤', '聚会上有人阴阳怪气你的出身和衣服，桌上安静了一瞬。所有人都在看你怎么接。|At a gathering someone sneers at your background and clothes. The table goes quiet; everyone waits for your response.', [
      O('不卑不亢，笑着回敬|Calm, dignified, smiling riposte', R('你一句话把场面扳回来，还逗得满桌笑。出身决定不了体面，人才行。|One line turned the room and got a laugh. Birth doesn’t decide dignity — character does.', { eq: 6, happy: 6, fame: 3 })),
      O('沉默离席，回去加倍努力|Leave quietly and work twice as hard', R('你没吵，回家把计划表排满。有些账，要用以后的人生来算。|You didn’t argue; you went home and filled your planner. Some scores are settled by the life you build.', { smarts: 3, perf: 4, happy: -3, flag: 'v47Vow' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_illness', [15, 45], '看不起病|Can’t Afford the Doctor', '🏥', '家里人生病，医药费是个大数目。一家人围着桌子算账，算来算去都差一截。|A family member falls ill and treatment costs a fortune. Around the table, the math never quite adds up.', [
      O('借遍亲戚也要治|Borrow from everyone; treat them', R('你挨家挨户借钱，硬是把治疗撑了下来。欠的钱慢慢还，人不能没。|You borrowed door to door and kept treatment going. Debts can wait; people cannot.', { karma: 6, par: 6, happy: -3, money: -3000, stress: 10 })),
      O('申请救助和分期|Apply for aid and installments', R('你跑遍了窗口办手续，终于把费用降到能承受的范围。穷人办事，靠的就是不怕麻烦。|You ran every office and form until costs became bearable. Getting things done poor means never fearing hassle.', { eq: 5, smarts: 3, money: -1200, stress: 6 }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_firstjob', [16, 26], '第一份工资|First Paycheck', '💵', '第一份工资到账，不多，但你盯着数字看了很久。这是你自己挣的钱。|Your first paycheck lands — not much, but you stare at the number. This money is yours, earned.', [
      O('给家里买台新电器|Buy the family a new appliance', R('新冰箱/洗衣机搬进家门，爸妈围着看半天。你第一次觉得，肩膀能扛事了。|The new fridge/washer arrives and your parents circle it, amazed. For the first time, your shoulders feel strong.', { par: 8, happy: 9, money: -800, flag: 'v47Breadwinner' })),
      O('存起来，当启动资金|Save it as seed money', R('你把钱存进账户，备注写着「以后」。穷孩子的安全感，是自己一分分攒的。|You deposit it with the note “for later.” A poor kid’s security is saved cent by cent.', { happy: 6, smarts: 2, money: 0, flag: 'v47Saver' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_leave', [17, 30], '离开家乡|Leaving Home', '🚂', '你背着行李站在车站，家里人来送。车要开了，他们还在窗外挥手。|You stand at the station with your bags; family came to see you off, still waving outside the window as the train pulls out.', [
      O('发誓混出个样再回来|Swear to return somebody', R('你在心里立了誓。车窗外的身影越来越小，你的眼眶热了又忍住。|You swore silently. The figures shrank; your eyes burned and you held it in.', { happy: -2, eq: 3, perf: 3, flag: 'v47Vow' })),
      O('笑着说常回家看看|Promise to come home often', R('你笑着挥手，说挣了钱就接他们去城里住。话说出口，就得做到。|You waved, promising to bring them to the city once you earn. Words spoken must be kept.', { par: 6, happy: 4, karma: 3 }))
    ], { if: orgIn(['rural', 'leftbehind', 'orphan', 'worker']), w: 2 }),
    E('v47_q_return', [28, 60], '回乡建设|Building Up Hometown', '🏗️', '你有点成就了，家乡来人请你回去看看：路要修，学校要建，年轻人都往外跑。|You have made something of yourself; hometown folks ask you back: roads, a school, young people leaving.', [
      O('出钱出力，修路建校|Fund the road and the school', R('路通了，学校的新楼立起来，孩子们在操场上跑。你站在村口，心里满满的。|The road opened, the new school rose, kids ran on the field. Standing at the village entrance, your heart was full.', { karma: 12, fame: 6, happy: 10, money: -50000, flag: 'v47HometownHero' })),
      O('带年轻人做产业|Bring industry and mentor the young', R('你把项目和经验带回去，手把手教年轻人。授人以渔，比给钱长久。|You brought projects and know-how, mentoring the young hands-on. Teaching to fish outlasts giving fish.', { karma: 10, eq: 5, happy: 8, money: -20000, flag: 'v47HometownHero' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_neighbor', [6, 30], '邻里互助|Neighbors Helping Neighbors', '🤝', '家里最难的时候，邻居们你一把米我一把菜地帮衬。谁家有事，整条巷子都动起来。|In the hardest times neighbors share rice and greens. When one house has trouble, the whole alley moves.', [
      O('记下每一份人情|Remember every kindness', R('你把谁帮过忙都记在小本子上。长大后，你一家家还了回去，还多还了一份。|You wrote every kindness in a notebook. Grown up, you repaid each house — with extra.', { karma: 7, eq: 4, happy: 6, flag: 'v47Grateful' })),
      O('主动帮邻居干活|Help neighbors with their work', R('你帮王奶奶挑水、帮李叔修屋顶。巷子里的人都说，这孩子仁义。|You carried water for Grandma Wang and fixed Uncle Li’s roof. The alley calls you a good soul.', { karma: 6, health: 3, happy: 6 }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_examnight', [15, 19], '路灯下背书|Studying Under the Streetlight', '💡', '家里停电/太挤，你抱着书去路灯下背。蚊子咬了一腿包，你也没挪地方。|Power out / no space at home, you take your books under the streetlight. Mosquitoes feast; you don’t move.', [
      O('背到深夜|Memorize till late night', R('那一章你背得滚瓜烂熟，考试时下笔如有神。穷孩子的天赋，常常是熬出来的。|You knew that chapter cold and wrote like a god in the exam. Poor kids’ talent is often熬出来的 — ground out.', { smarts: 4, perf: 6, health: -2, happy: 4, flag: 'v47Scholar' })),
      O('和同学组队互考|Quiz each other with classmates', R('你们几个穷学生凑在路灯下互相提问，笑声传出老远。苦日子里也有光。|A few poor students quizzed each other under the light, laughter carrying far. Even hard days have light.', { smarts: 3, eq: 4, perf: 4, happy: 7 }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_parttime', [14, 24], '打工的夏天|Working Summer', '🧹', '暑假你去打工：发传单、端盘子、搬货。手上磨出泡，工资一分分攒。|Summer work: flyers, dishes, hauling. Blisters on your hands, wages saved cent by cent.', [
      O('咬牙干满整个暑假|Grind through the whole summer', R('开学时你交上了学费，还给家里留了生活费。累，但踏实。|By term start you paid tuition and left living money at home. Exhausted, but grounded.', { health: -3, money: 1500, par: 6, happy: 6, flag: 'v47SelfReliant' })),
      O('边打工边学门手艺|Learn a trade while working', R('你跟师傅学了门手艺，以后走到哪儿都饿不着。手艺是穷人的铁饭碗。|You learned a trade from the master; wherever you go, you won’t starve. A trade is a poor person’s iron rice bowl.', { smarts: 3, money: 900, happy: 6, flag: 'v47Trade' }))
    ], { if: isPoor, w: 2 }),
    E('v47_q_orphanfam', [6, 20], '福利院的家人|Orphanage Family', '🏠', '福利院的阿姨和伙伴就是你的家人。过年时大家一起包饺子，热闹得像个大家庭。|The aunties and kids at the orphanage are your family. New Year dumplings together feel like a big household.', [
      O('把阿姨当妈妈一样敬|Honor the auntie like a mother', R('你长大后常回去看她，带她爱吃的点心。没有血缘的亲情，一样算数。|Grown, you visit often with her favorite pastries. Kinship without blood still counts.', { karma: 7, happy: 7, eq: 4, flag: 'v47Grateful' })),
      O('和伙伴约好互相扶持|Pact with the other kids to support each other', R('你们拉钩：谁出息了都要拉其他人一把。多年后，这句玩笑话真的兑现了。|Pinky swear: whoever makes it pulls the others up. Years later, the joke came true.', { eq: 5, happy: 7, karma: 5 }))
    ], { if: orgIn(['orphan']), w: 2 }),
    E('v47_q_singleparent', [7, 22], '一个人扛起一个家|One Parent, Whole House', '🧺', '家里就靠一个人撑着，早出晚归。你放学做饭、洗衣、带弟妹，样样都学。|One parent carries the whole house, out early, back late. After school you cook, wash, mind siblings — learning everything.', [
      O('把家务全包了|Take over all the housework', R('你把家里收拾得井井有条。ta下班回家有热饭吃，眼眶一下子红了。|The home runs like clockwork; hot food waits after work and eyes redden.', { par: 8, eq: 5, happy: 6, flag: 'v47Breadwinner' })),
      O('拼命读书，给家里争气|Study fiercely to make the family proud', R('你的成绩单贴在墙上，是这个家最亮的装饰。|Your report card on the wall is the brightest decoration in the house.', { perf: 5, par: 6, happy: 6, flag: 'v47Scholar' }))
    ], { if: orgIn(['single', 'leftbehind']), w: 2 }),

    /* ================= rich / red second generation: real paths ================= */
    E('v47_r_path', [18, 30], '选一条路|Choose a Road', '🧭', '家里摊牌了：家业、创业、仕途、艺术、公益、海外……你不能一辈子只花家里的钱。选一条自己的路。|The family lays it out: the business, a startup, politics, art, charity, abroad… You cannot spend family money forever. Choose your own road.', [
      O('接班家业|Take over the family business', R('你进了家族企业从基层做起。老员工都盯着你，你咬牙把第一个项目做成了。|You joined the family firm at the bottom. Old staff watched; you ground out your first project successfully.', { smarts: 3, eq: 3, happy: 4, flag: 'v47PathSuccession' })),
      O('自己创业，不靠家里|Start your own thing, no family help', R('你拒绝了家里的资金，自己拉团队找投资。苦是真苦，但每一分都是自己的。|You refused family money and raised your own team and funds. Hard — but every cent is yours.', { smarts: 4, happy: 5, stress: 8, flag: 'v47PathStartup' })),
      O('走仕途/参军报国|Politics or the military', R('你选择了体制/军营这条路。家里的人脉是梯子，爬不爬得上去看你自己。|You chose public service / the barracks. Family connections are a ladder; climbing is on you.', { eq: 4, karma: 3, happy: 4, flag: 'v47PathService' })),
      O('搞艺术/做公益|Art or public welfare', R('你选了不赚钱的那条路，家里吵了三天，最后还是松了口。热爱也是一种家业。|You chose the unprofitable road; three days of arguments, then they relented. Passion is also an inheritance.', { happy: 8, karma: 5, fame: 3, flag: 'v47PathArt' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 3 }),
    E('v47_r_trust', [18, 35], '信托条件|Trust Conditions', '📜', '家族信托写明：拿到全额分配要满足条件——学历、事业、或做出成绩。律师把文件推到你面前。|The family trust spells it out: full distributions require conditions — a degree, a career, real results. The lawyer slides the file over.', [
      O('接受条件，靠本事拿钱|Accept and earn it', R('你签了字，开始一项项达标。钱还是家里的，但拿得理直气壮。|You signed and started ticking boxes. Still family money — but taken with a straight back.', { smarts: 3, eq: 3, happy: 5, flag: 'v47TrustEarned' })),
      O('跟家里谈判放宽|Negotiate looser terms', R('你据理力争，谈下来一半条件。谈判桌上，你第一次不像个孩子。|You argued your case and halved the conditions. At the table, for once, you weren’t a child.', { eq: 5, happy: 4, money: 100000 }))
    ], { if: isRichKid, w: 2 }),
    E('v47_r_sibling', [16, 40], '兄弟姐妹争产|Sibling Rivalry', '♟️', '继承份额还没定，兄弟姐妹之间暗流涌动。饭桌上笑语晏晏，桌下全是算计。|Inheritance shares are undecided and siblings maneuver quietly. Smiles above the table, calculations below.', [
      O('主动让一步，保全亲情|Concede a step to keep the peace', R('你让出了一部分份额，换来家里难得的和气。长辈看在眼里，反而更信任你。|You yielded part of your share for family peace. The elders noticed — and trusted you more.', { karma: 6, eq: 5, happy: 5, par: 5, flag: 'v47FamilyPeace' })),
      O('据理力争，寸步不让|Fight for every inch', R('你请了最好的律师，份额一分没少。只是年夜饭桌上，话比往年少了。|Top lawyers kept your share intact. But New Year’s dinner grew quieter than before.', { smarts: 3, money: 500000, happy: -4, flag: 'v47FamilyFight' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_fall', [20, 55], '家族危机|Family Crisis', '📉', '家里出事了：资金链紧绷/舆论风波/长辈倒下。以前围着你转的人，一夜之间散了大半。|Trouble hits the family: cash crunch / scandal / an elder falls. The crowd around you thins overnight.', [
      O('站出来扛事|Step up and carry it', R('你跑银行、见债主、安抚员工，硬是把局面稳住。患难见真章，你成了家里的主心骨。|Banks, creditors, staff — you stabilized it all. In crisis you became the family’s backbone.', { eq: 6, smarts: 4, happy: 3, stress: 12, flag: 'v47CrisisLeader' })),
      O('变卖资产，断臂求生|Sell assets to survive', R('你卖掉了最张扬的那些东西，保住核心。排场没了，根还在。|You sold the showiest assets and saved the core. The spectacle went; the roots stayed.', { smarts: 4, happy: -5, money: 300000, flag: 'v47Survivor' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_reform', [24, 50], '改革家业|Reforming the Family Business', '🔧', '家业老化，老臣们守旧。你提出改革方案，会议室里吵成一团。|The family business is aging and old guards resist. Your reform plan turns the boardroom into a battlefield.', [
      O('强推改革，换血管理层|Push reform through, new management', R('阵痛之后业绩翻红，年轻人把你当偶像，老臣们慢慢服了气。|After the pain, results turned; the young idolize you and old guards came around.', { smarts: 5, fame: 5, happy: 6, money: 800000, flag: 'v47Reformer' })),
      O('温和改良，慢慢来|Gentle, gradual change', R('你一步步来，没撕破脸，家业也慢慢活了过来。慢工出细活。|Step by step, no faces torn, the business revived. Slow work, fine results.', { eq: 5, happy: 5, money: 300000, flag: 'v47Reformer' }))
    ], { if: isRichKid, w: 2 }),
    E('v47_r_sidelined', [20, 45], '被边缘化|Pushed to the Sidelines', '🪑', '家族会议上你的位置越来越靠边，重要决定没人问你。闲职、冷板凳，日子一眼望到头。|Your seat at family meetings keeps sliding outward; big decisions skip you. A sinecure, a cold bench, a predictable life.', [
      O('在外面另起炉灶|Build something outside', R('你用闲暇时间做了个小项目，居然做成了。家里重新把你请回了主桌。|Your side project actually worked. The family invited you back to the main table.', { smarts: 4, happy: 7, money: 400000, flag: 'v47Comeback' })),
      O('乐得清闲，享受生活|Enjoy the leisure', R('你想通了：躺平也是一种人生。钓鱼、旅行、陪家人，日子过得有滋有味。|You made peace with it: lying flat is also a life. Fishing, travel, family — savored fully.', { happy: 9, health: 4, stress: -10, flag: 'v47Idle' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_prove', [18, 35], '不用家里的名字|Without the Family Name', '🎭', '你隐瞒出身去应聘/参赛，没人知道你是谁。面试官翻着你的简历，眉头皱起来。|You apply/compete hiding your background; nobody knows who you are. The interviewer frowns at your résumé.', [
      O('靠实力过关|Pass on merit alone', R('你凭本事拿下了位置。揭晓身份那天，全场哗然——原来你不是靠家里。|You won the spot on merit. When your identity came out, the room gasped — you never needed the family.', { smarts: 4, eq: 4, happy: 9, fame: 4, flag: 'v47SelfMade' })),
      O('落选了，但学到了真东西|Rejected, but learned something real', R('你落选了，第一次尝到普通人的滋味。回去后你把短板一项项补齐。|Rejected — your first taste of ordinary life. You went home and fixed every weakness.', { smarts: 4, eq: 3, happy: -3, flag: 'v47SelfMade' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_alliance', [22, 40], '联姻提议|Marriage Alliance', '💍', '家里提出和另一豪门/世家联姻，强强联合。对方条件无可挑剔，只是你们还没见过面。|The family proposes an alliance marriage with another great house. Impeccable match — except you have never met.', [
      O('先见面，谈得来再说|Meet first; only if it clicks', R('你们见了面，居然聊得很投机。联姻变成自由恋爱，家里乐见其成。|You met and actually clicked. The alliance became a love match; both families delighted.', { happy: 8, eq: 4, fame: 3, flag: 'v47AllianceLove' })),
      O('拒绝，婚姻自己做主|Refuse; marriage is mine to decide', R('你顶住了压力。家里冷战了几个月，最后还是尊重了你的选择。|You withstood the pressure. Months of cold war, then they respected your choice.', { happy: 5, eq: 4, par: -6, flag: 'v47OwnMarriage' }))
    ], { if: function () { return (isRichKid() || isRedKid()) && !chairmanDesc() && !N.partner(); }, w: 2 }),
    E('v47_r_spendthrift', [16, 35], '挥霍的诱惑|Temptation to Splurge', '🍾', '一帮朋友天天拉你去最贵的场子，账单永远记在你头上。再这样下去，家底也经不起造。|Friends drag you to the priciest venues nightly; the bill always lands on you. Even this fortune can be burned.', [
      O('及时收手，换个圈子|Stop in time, change circles', R('你退出了那个圈子，开始跟做事的人来往。朋友少了，日子实了。|You left that circle for people who build things. Fewer friends, solider days.', { eq: 5, happy: 5, karma: 3, flag: 'v47Reformed' })),
      O('继续造，青春无价|Keep burning; youth is priceless', R('你造了个痛快，账单寄到家里，长辈气得拍桌子。快乐是真快乐，后果也是真后果。|You burned gloriously; the bill reached home and elders slammed tables. Real fun, real consequences.', { happy: 8, fame: 4, money: -600000, par: -8, flag: 'v47Spendthrift' }))
    ], { if: isRichKid, w: 2 }),
    E('v47_r_overseas', [18, 40], '海外闯荡|Making It Abroad', '🌍', '你去海外读书/工作，没人认识你家的名字。房租、账单、孤独，一样样都要自己扛。|Abroad for study/work, nobody knows your family name. Rent, bills, loneliness — all yours to carry.', [
      O('咬牙站稳脚跟|Dig in and stand firm', R('你从打工做起，几年后有了自己的事业。回国时，家里人对你刮目相看。|From part-time jobs to your own career in a few years. Homecoming earned new respect.', { smarts: 4, eq: 4, happy: 7, money: 200000, flag: 'v47Overseas' })),
      O('想家了，回来发展|Homesick; come back and build', R('你回了国，把海外的见识用在家里。根在这里，枝叶向外长。|You returned and put overseas insight to work at home. Roots here, branches outward.', { eq: 4, happy: 6, par: 5, flag: 'v47Overseas' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_redserve', [18, 45], '红二代的担当|The Red Kid’s Duty', '🚩', '组织/单位把最难的任务交给你，说「你是老同志的孩子，信得过」。所有人都看着你。|The hardest assignment lands on you: “You’re an old comrade’s child; we trust you.” Everyone is watching.', [
      O('接下硬骨头，干出样子|Take the hard job and deliver', R('你啃下了硬骨头，成绩摆在那里。没人再说你靠家里，你靠的是自己。|You cracked the hard job; results spoke. Nobody says you ride the family anymore.', { eq: 5, karma: 5, fame: 4, happy: 6, flag: 'v47PathService' })),
      O('低调做人，默默耕耘|Keep low profile, work quietly', R('你不争不抢，把本职做到极致。多年后回头看，你走得最稳。|No争抢, just mastery of the job. Years on, your path proved the steadiest.', { eq: 5, happy: 6, stress: -5, flag: 'v47PathService' }))
    ], { if: isRedKid, w: 2 }),
    E('v47_r_redwatch', [16, 40], '被盯着长大|Growing Up Watched', '👀', '你的言行总被放大：穿什么、说什么、和谁来往，都有人议论「那是谁谁的孩子」。|Your every move is magnified: clothes, words, company — always “so-and-so’s child.”', [
      O('行得正，坐得端|Walk straight, sit straight', R('你把自己管得严严的，议论慢慢变成了夸奖。家风是约束，也是铠甲。|You held yourself strict until gossip turned to praise. Family discipline constrains — and armors.', { eq: 5, karma: 4, happy: 4, flag: 'v47Disciplined' })),
      O('私下做回普通人|Be ordinary in private', R('你学会了分场合：公开场合滴水不漏，私下和朋友撸串大笑。张弛有度。|You learned the split: flawless in public, skewers and laughter in private. Balance.', { eq: 5, happy: 7, flag: 'v47Disciplined' }))
    ], { if: isRedKid, w: 2 }),
    E('v47_r_charity', [20, 55], '公益之路|The Charity Road', '❤️', '你把一部分家产/时间投入公益：助学、扶贫、救灾。有人说你作秀，也有人被你改变了命运。|You put wealth/time into charity: scholarships, poverty relief, disaster aid. Some call it show; some lives changed.', [
      O('长期坚持，做成事业|Persist; make it a career', R('你把公益做成了毕生事业，受助的孩子长大后又回来帮别人。善意滚成了雪球。|Charity became your life’s work; aided kids grew up and helped others. Kindness snowballed.', { karma: 12, fame: 6, happy: 9, money: -400000, flag: 'v47Philanthropist' })),
      O('低调捐助，不求名|Give quietly, no fame sought', R('你年年捐，从不宣传。知道的人不多，但账本记得清清楚楚。|You give yearly, never publicize. Few know; the ledger remembers.', { karma: 10, happy: 8, money: -250000, flag: 'v47Philanthropist' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_artpath', [18, 45], '艺术之路|The Art Road', '🎨', '你痴迷艺术，家里却希望你接班/从政。画室/琴房的灯，常常亮到深夜。|You are obsessed with art; the family wants succession/politics. The studio light burns late.', [
      O('坚持到底，闯出名堂|Persist and make a name', R('你的作品/演出渐渐有了名气，家里人坐在第一排鼓掌，眼眶发红。|Your work gained renown; family applauded from the front row, eyes red.', { fame: 7, happy: 10, smarts: 3, flag: 'v47PathArt' })),
      O('把艺术当副业，正业也不落下|Art as side passion, career intact', R('你白天做事、晚上创作，两边都做得不错。人生不必二选一。|Work by day, art by night, both done well. Life need not be either/or.', { happy: 8, eq: 4, money: 150000, flag: 'v47PathArt' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 }),
    E('v47_r_military', [18, 35], '投笔从戎|Joining the Ranks', '🎖️', '你报名参军，家里炸了锅：好好的日子不过，去吃那个苦？新兵连的哨声已经响起。|You enlist; the family erupts: why trade comfort for hardship? The recruit bugle is already sounding.', [
      O('在部队干出样子|Excel in uniform', R('你训练刻苦、带兵有方，立功受奖。军装穿在身上，比任何名牌都挺。|Hard training, good leadership, citations earned. The uniform fits prouder than any brand.', { health: 5, eq: 4, fame: 4, happy: 7, flag: 'v47PathService' })),
      O('退伍后把作风带回家业|Bring military discipline home', R('退伍后你把部队的作风带进家业/单位，效率一下子提了上来。|After discharge you brought military discipline to the family business/unit; efficiency jumped.', { smarts: 3, eq: 4, happy: 6, money: 200000, flag: 'v47PathService' }))
    ], { if: function () { return isRichKid() || isRedKid(); }, w: 2 })
  ]);

  /* ================= chairman-descendant matchmaking =================
     No foreign prince/princess. Introductions are rare (cooldown >= 3 years),
     held in state organs, mostly virtuous ordinary-family candidates
     (teachers, medics, choir members...); special backgrounds are rarer
     and trigger an extra plot. */
  function sceneZh() {
    var M = { cn: '中南海紫光阁', kr: '青瓦台', kp: '锦绣山太阳宫旁的劳动党中央会客厅', ru: '克里姆林宫', cu: '革命宫', vn: '主席府', la: '主席府' };
    return M[P().country] || '总统府官邸';
  }
  function sceneEn() {
    var M = { cn: 'Ziguang Pavilion, Zhongnanhai', kr: 'the Blue House', kp: 'the Party Central reception hall by Kumsusan', ru: 'the Kremlin', cu: 'the Palace of the Revolution', vn: 'the Presidential Palace', la: 'the Presidential Palace' };
    return M[P().country] || 'the presidential residence';
  }
  var ORDINARY_JOBS = ['机关合唱团领唱|Agency Choir Lead Singer', '小学教师|Primary School Teacher', '医院护士|Hospital Nurse', '医生|Doctor', '科研院所研究员|Research Institute Fellow', '工程师|Engineer', '机关文员|Agency Clerk', '图书馆员|Librarian', '幼儿园教师|Kindergarten Teacher', '合唱团钢琴伴奏|Choir Pianist', '气象台预报员|Weather Forecaster', '档案馆管理员|Archives Keeper'];
  var SPECIAL_JOBS = ['部委干部子女·机关干部|Ministry Family · Agency Official', '军区参谋|Military District Staff Officer', '国企高管子女·投资经理|State-Enterprise Family · Investment Manager', '外交官子女·外事干部|Diplomat Family · Foreign-Affairs Official'];
  function isRoyalNpc(n) { return n && ((n.tags || []).indexOf('royal') >= 0 || /王子|公主|Prince|Princess/.test(n.job || '')); }

  /* block foreign royalty at generation, dating pool and marriage */
  if (N.mkRomantic) {
    var mk0 = N.mkRomantic;
    N.mkRomantic = function (o) {
      o = o || {};
      if (chairmanDesc() && o.tags) o.tags = o.tags.filter(function (t) { return t !== 'royal'; });
      var n = mk0.apply(this, arguments);
      if (chairmanDesc() && isRoyalNpc(n)) {
        n.tags = (n.tags || []).filter(function (t) { return t !== 'royal'; });
        n.c = P().country; n.job = G.pick(ORDINARY_JOBS); n.inc = G.$w(G.ri(25000, 60000), n.c);
        n.wealth = Math.min(n.wealth || 0, G.$(200000));
      }
      return n;
    };
  }
  if (G.love && G.love.eliteTags) {
    var et0 = G.love.eliteTags;
    G.love.eliteTags = function () { var t = et0.apply(this, arguments) || []; return chairmanDesc() ? t.filter(function (x) { return x !== 'royal'; }) : t; };
  }
  if (G.love && G.love.marry) {
    var marry0 = G.love.marry;
    G.love.marry = async function (n) {
      if (chairmanDesc() && isRoyalNpc(n)) {
        G.log('家里明确反对：祖上是国家主席的红二代，不与外国王子公主联姻。这桩婚事被拦了下来。|The family firmly objects: a chairman’s descendant does not marry foreign royalty. The match is stopped.');
        if (G.result) await G.result('婚事被拦下|Match Blocked', '长辈把你叫到书房，只说了一句：「我们家的人，不和外国王室联姻。介绍对象以贤惠的普通人家为主。」|The elders summon you to the study: “Our family does not marry foreign royalty. Introductions will be virtuous people from ordinary families.”', null, [], '🚫');
        if (n) { n.engaged = 0; N.addLove(n, -15); }
        return false;
      }
      return marry0.apply(this, arguments);
    };
  }

  G.evs([
    E('v47_intro', [22, 38], '机关介绍对象|An Introduction at the Organ', '🏛️',
      function () { return '长辈在' + sceneZh() + '安排了一次见面。对方是组织上仔细了解过的：家世清白、为人贤惠温厚，工作体面。介绍一年也就这么一次，家里说，慢慢看，不催。|The elders arrange a meeting at ' + sceneEn() + '. The other side has been carefully vetted: clean family background, virtuous and gentle, respectable work. Introductions come at most once in a long while; the family says take your time, no pressure.'; },
      [
        { t: '去见一见|Go and meet them', run: function (c) {
            var p = P(); p.flags.introY = G.S.year;
            var special = G.ch(.2);
            var n = N.mkRomantic({ tags: special ? ['red'] : [], love: G.ri(45, 65), aff: G.ri(25, 45) });
            n.job = G.pick(special ? SPECIAL_JOBS : ORDINARY_JOBS);
            n.c = p.country; n.tags = special ? ['red'] : [];
            n.inc = G.$w(special ? G.ri(70000, 140000) : G.ri(25000, 65000), n.c);
            if (!special) n.wealth = Math.min(n.wealth || 0, G.$(150000));
            n.introBy = 'organ'; if (special) { n.specialIntro = 1; p.flags.specialIntro = 1; }
            c.npc = n; c.prm.n = n.name; c.prm.j = n.job;
            return (special
              ? '在' + sceneZh() + '的会客厅，你见到了{n}——{j}。对方家世不一般，谈吐却很稳重。长辈私下说：这种特殊家世的，往后怕是还有一番故事。|In the reception hall at ' + sceneEn() + ' you meet {n}, {j}. An unusual family background, yet composed and steady. The elders murmur: with a background like that, there will be more to this story.'
              : '在' + sceneZh() + '的会客厅，你见到了{n}——{j}，普通人家出身，笑起来很干净，聊起工作眼睛发亮。没有排场，反而自在。|In the reception hall at ' + sceneEn() + ' you meet {n}, {j}, from an ordinary family, with a clean smile and bright eyes when talking about work. No spectacle — and that feels easy.');
          } },
        { t: '暂时不想见，推掉|Decline for now', run: function () { P().flags.introY = G.S.year; return '你推掉了这次介绍。长辈也不恼，只说下次再说——介绍这种事，一年到头也就一回，急不得。|You decline. The elders are not angry: another time. Introductions like this come rarely; no rushing.'; } }
      ],
      { if: function () { var p = P(); return chairmanDesc() && !N.partner() && !p.jail && (!p.flags.introY || G.S.year - p.flags.introY >= 3); }, w: 1 }),
    E('v47_intro_special', [22, 45], '特殊家世的余波|Ripples of a Special Background', '🌊', '你那位特殊家世的对象，家里关系盘根错节：一次家宴上，几位长辈话里有话，桌上的气氛微妙起来。|Your partner’s special family has deep, tangled connections: at a family banquet, elders speak in hints and the air turns delicate.', [
      O('稳住场面，不卑不亢|Steady the room, neither servile nor proud', R('你应对得体，既给了面子也不失分寸。散席后长辈点头：这门亲，结对了。|You handled it with grace, giving face without losing measure. Afterward the elders nodded: this match was right.', { eq: 6, fame: 3, happy: 5, flag: 'v47SpecialBond' })),
      O('把话挑明：过日子靠自己|Speak plainly: we live by our own work', R('你把话说开：两家关系归关系，小两口的日子自己过。桌上静了几秒，随后有人笑了，说你像你祖辈。|You said it plainly: family ties aside, the couple lives by its own work. Silence, then laughter — you resemble your ancestors.', { eq: 5, karma: 4, happy: 6, flag: 'v47SpecialBond' }))
    ], { if: function () { var pt = N.partner(); return !!(P().flags.specialIntro && pt && pt.specialIntro); }, w: 2 })
  ]);

  /* ================= differentiated endings for these paths ================= */
  if (G.ending && G.ending.title) {
    var title0 = G.ending.title;
    G.ending.title = function (nw, hap, kids) {
      var p = P(), f = p.flags || {}, c = G.S.cnt || {};
      if (!c.leader) {
        var R47 = [
          [f.v47PathStartup && nw > G.$(1e6), 'selfmade', '白手起家的二代|Self-Made Heir', '你没靠家里的钱，硬是闯出了自己的天地。|You built your own world without family money.'],
          [f.v47Reformer, 'reformer', '家业改革者|Family Reformer', '老家业在你手里焕然一新，几代人的基业续上了命。|The old family business was reborn in your hands.'],
          [f.v47CrisisLeader, 'backbone', '家族主心骨|Family Backbone', '家族最难的时候，是你站出来扛住了天。|When the family faced its darkest hour, you held up the sky.'],
          [f.v47Philanthropist && (p.h.karma || 0) >= 40, 'giver', '散财行善的二代|The Giving Heir', '你把家产化作善意，帮过的人比认识的人还多。|You turned inheritance into kindness; those you helped outnumber those you knew.'],
          [f.v47PathArt && p.st.fame >= 40, 'artistheir', '艺术世家的叛逆者|Artistic Rebel of a Great House', '你没接班，却用作品让家族名字以另一种方式流传。|You never took over, yet your art carried the family name another way.'],
          [f.v47PathService && isRedKid(), 'redserve', '红二代的担当|Duty of a Red Heir', '你没躺在祖辈功劳簿上，一辈子行得正、坐得端。|You never rested on ancestral merit; you walked straight all your life.'],
          [f.v47Idle && hap >= 55, 'idle', '逍遥二代|Carefree Heir', '你没争家产，却把日子过成了诗。躺平，也是一种赢。|You never fought for the fortune and made life a poem. Lying flat can also be winning.'],
          [f.v47Spendthrift && nw < G.$(1e5), 'spendthrift', '挥霍一空|Burned Through It All', '金山银山也被你花完了，只剩故事讲给孙辈听。|Mountains of gold, spent; only stories remain for the grandchildren.'],
          [f.v47HometownHero, 'hometown', '衣锦还乡|Returning in Glory', '你从穷乡僻壤走出来，又回去把家乡变成了好地方。|You came from a poor village and returned to make it a good place.'],
          [f.v47Scholar && (POOR.indexOf(p.origin) >= 0) && p.edu.deg >= 4, 'poorscholar', '寒门贵子|Scholar from a Humble Home', '路灯下的书没白读，你靠自己改了命。|The streetlight studying paid off; you changed your fate yourself.'],
          [f.v47Breadwinner && POOR.indexOf(p.origin) >= 0, 'pillar', '家里的顶梁柱|Pillar of the Family', '你一个人扛起了一个家，苦没白吃。|You carried a whole family on your shoulders; the hardship was not in vain.']
        ];
        for (var i = 0; i < R47.length; i++) if (R47[i][0]) return { k: R47[i][1], t: R47[i][2], d: R47[i][3] };
      }
      return title0.apply(this, arguments);
    };
  }
})();
