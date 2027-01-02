/* misc3: ask for a click before selling the company to a buyer; a batch of touching and funny everyday stories */
(function () {
  'use strict';
  var N = G.N;
  function P() { return G.S && G.S.p; }
  function zh(s) { return String(s || '').split('|')[0]; }
  function en(s) { var a = String(s || '').split('|'); return a[a.length - 1]; }

  /* ---------- 1. buy-out offers: confirm before anything happens ---------- */
  var BUY = ['sys_biz_crisis', 'o8_tea_buyer', 'or_ob_offer', 'oob_buyout', 't9_yacht'];
  BUY.forEach(function (id) {
    var d = G.EV && G.EV[id]; if (!d || !d.o) return;
    d.o.forEach(function (op) {
      if (typeof op.run !== 'function' || op.buyC) return;
      /* sys_biz_crisis holds four other decisions; only ask for the offer itself */
      if (id === 'sys_biz_crisis' && !/收购|Accept the offer|Refuse and keep/.test(String(op.t))) return;
      op.buyC = 1; var run = op.run, label = String(op.t);
      op.run = async function (c) {
        var ok = await G.UI.confirm(G.L('确认你的决定|Confirm your decision'),
          G.L('你选择了“' + zh(label) + '”。这个决定做出后不能反悔，确定吗？|You chose “' + en(label) + '”. It cannot be undone. Are you sure?'));
        if (!ok) return G.L('你想了想，没有立刻答复，这件事暂时搁下了。|You thought it over, gave no answer for now, and let the matter rest.');
        return run.apply(this, arguments);
      };
    });
  });

  /* ---------- 2. touching and funny stories ---------- */
  function fxall(c, f) { Object.keys(f || {}).forEach(function (k) { if (k === 'money') c.money(c.$(f[k])); else c.add(k, f[k]); }); }
  function mk(o) {
    return { t: o[0], run: function (c) {
      var ok = o[3] == null || G.ch(o[3]);
      fxall(c, ok ? o[2] : (o[5] || {}));
      return ok ? o[1] : (o[4] || o[1]);
    } };
  }
  function T(id, age, title, icon, text, opts, x) {
    x = x || {};
    return { id: 'mt3_' + id, title: title, icon: icon, a: age, rep: 1, cd: x.cd || 10, w: x.w || 1.6,
      if: function (S2, p) { return !x.if || x.if(S2, p); }, t: text, o: opts.map(mk) };
  }
  function parents() { return N.rel('father', 'mother').filter(function (n) { return n.alive; }).length > 0; }
  function kidAged(a, b) { return N.rel('child').some(function (k) { var g = N.age(k); return k.alive && g >= a && g <= b; }); }

  G.evs([
    T('umbrella', [12, 80], '雨天的一把伞|An Umbrella in the Rain', '☔',
      '突然下起大雨，你没带伞，站在屋檐下发愁。一个陌生人把伞递给你，说“我家就在前面”。|A sudden downpour and you have no umbrella. A stranger hands you theirs and says, "I live just ahead."',
      [['道谢收下，打算以后还|Thank them and plan to return it', '你后来在同一个路口等了好几天，想把伞还给他，终究没再见到。那把伞你一直留着。|You waited at that corner for days to return it but never saw them again. You kept the umbrella for years.', { happy: 4, karma: 2 }],
       ['婉拒，淋着雨跑回家|Decline and run home in the rain', '你淋成了落汤鸡，却笑了一路。|You got soaked but laughed all the way home.', { happy: 2, health: -1 }],
       ['提议一起撑回去|Offer to share it', '你们挤在一把伞下聊了一路，分别时互相挥了挥手。|You shared the umbrella and talked the whole way, then waved goodbye.', { happy: 3, eq: 1 }]]),
    T('busker', [15, 80], '地铁口的老艺人|The Old Busker', '🎻',
      '地铁口有位老人在拉二胡，琴盒里只有几枚硬币。他拉的曲子，你小时候听过。|An old man plays a fiddle at the subway entrance; his case holds a few coins. You heard that tune as a child.',
      [['停下来听完整首|Stop and listen to the whole piece', '曲子结束，你发现自己眼眶是湿的。你放下了一大笔钱，他朝你深深鞠了一躬。|When it ended your eyes were wet. You left a large note and he bowed deeply.', { happy: 4, karma: 3, money: -30 }],
       ['放几个硬币走开|Drop a coin and move on', '他点了点头，继续拉。琴声追了你很远。|He nodded and played on. The music followed you a long way.', { karma: 1, money: -2 }],
       ['拿出手机录下来|Record it on your phone', '视频传到网上，成千上万的人听了这首曲子，有人找到了他，给他捐了一把好琴。|The video spread online; strangers found him and donated a fine instrument.', { karma: 4, fame: 1, happy: 3 }, .5, '视频没有引起什么反响，但你自己常常回放。|Nobody much noticed the video, but you replayed it often.', { happy: 2 }]]),
    T('photo', [25, 90], '抽屉里的老照片|An Old Photo in the Drawer', '🖼️',
      '整理旧物时，你翻出了一张泛黄的合影。照片里的人，有些已经不在了。|Clearing out old things you find a yellowed group photo. Some people in it are no longer alive.',
      [['一个个辨认，给老朋友发过去|Identify everyone and send it to old friends', '你收到好几条回复，有人说他也存着一张。一群人聊到深夜。|Several replied; one had kept a copy too. You all talked into the night.', { happy: 5, eq: 2 }],
       ['镶进相框摆在桌上|Frame it and put it on the desk', '每天看见，心里就踏实一点。|Seeing it daily made you feel a little steadier.', { happy: 3 }],
       ['看了很久，又放回抽屉|Look a long while and put it back', '你把抽屉关上，觉得时间好像走得有点快。|You shut the drawer, feeling time had moved a little too fast.', { happy: -2, eq: 1 }]]),
    T('drawing', [20, 70], '孩子画的全家福|The Family Portrait', '🖍️',
      '孩子举着一张蜡笔画跑过来：“这是我们家！”画里，你比房子还高，头发是一团黄色的毛线。|Your child runs over with a crayon drawing: "This is our family!" In it you are taller than the house, with hair like a tangle of yellow yarn.',
      [['郑重地贴在冰箱上|Stick it proudly on the fridge', '从此来家里的客人都要被拉着欣赏一遍。|From then on every guest was made to admire it.', { happy: 5, eq: 1 }],
       ['笑着问孩子为什么把我画这么高|Laugh and ask why you are so tall', '孩子说：“因为你是我们家最厉害的人。”|The child said, "Because you are the strongest one in our family."', { happy: 7, eq: 2 }],
       ['夸画得好，再画一张|Praise it and ask for another', '后来你收藏了孩子的每一张画，装满了一个箱子。|You went on to keep every drawing; they filled a whole box.', { happy: 4 }]], { if: function () { return kidAged(3, 11); } }),
    T('firstpay', [16, 30], '第一份工资|The First Pay', '💌',
      '你拿到了人生第一份工资。你盘算着怎么花，最后总想着要不要给家里人买点什么。|You get your very first pay. You plan how to spend it, and keep thinking of buying something for your family.',
      [['给爸妈买一份礼物|Buy your parents a gift', '他们嘴上说“乱花钱”，转身却把礼物给所有来家里的人看。|They scolded you for wasting money, then showed the gift to every visitor.', { happy: 5, karma: 2, money: -20 }, null, null, null],
       ['请朋友大吃一顿|Treat your friends', '大家吃得很开心，你的钱包空了一半，心里很满。|Everyone ate happily; your wallet was half empty and your heart full.', { happy: 5, eq: 1, money: -25 }],
       ['存起来，一分都不动|Save every cent', '你看着存折上的数字，有种踏实的快乐。|Looking at the figure in your account brought a quiet joy.', { happy: 2, smarts: 1 }]], { if: function (S2, p) { return !!p.job; } }),
    T('wifi', [14, 60], '蹭网的烦恼|The Wi-Fi Mystery', '📶',
      '你发现邻居的 Wi-Fi 没设密码，名字叫“别蹭了，我知道是你”。|You notice a neighbour\'s Wi-Fi has no password, and its name reads "Stop leeching, I know it is you".',
      [['回一个新名字“那你报警吧”|Rename yours "Then call the police"', '几天后，邻居的网名改成了“算了，一起用吧”。你们成了朋友。|A few days later the neighbour\'s network was renamed "Fine, let\'s share". You became friends.', { happy: 3, eq: 1 }],
       ['悄悄给他们付一个月的网费|Quietly pay their bill for a month', '邻居在你家门口放了一盒饺子，没留名字。|A box of dumplings appeared at your door with no name on it.', { karma: 3, happy: 3, money: -15 }],
       ['老实不用了|Stop using it', '你买了个流量包，心里舒坦了。|You bought a data plan and felt at ease.', { money: -5 }]]),
    T('catmail', [20, 60], '猫踩键盘|The Cat on the Keyboard', '🐈',
      '你去倒杯水，回来发现猫踩着键盘，刚把一封写了一半的邮件发给了老板。内容是一串“；；；；；’’’’”。|You step out for water and come back to find your cat has sent a half-written email to your boss, consisting of "jjjjjjjjj;;;;;".',
      [['老实解释|Explain honestly', '老板回了个“哈哈”，还问猫叫什么名字。|Your boss replied "haha" and asked what the cat is called.', { happy: 3, fame: 1 }],
       ['回一封“已阅，好的”|Reply "Noted, thanks"', '老板愣了一下，然后所有人都以为这是某种暗号。|Your boss paused, then everyone assumed it was some kind of code.', { happy: 2, stress: -2 }],
       ['把猫关起来|Lock up the cat', '猫在门外叫了一晚上，你整夜没睡好。|The cat wailed outside all night and you slept badly.', { stress: 3, happy: -2 }]], { if: function (S2, p) { return !!p.job; } }),
    T('teacher', [25, 70], '回母校看老师|Visiting Your Old Teacher', '🏫',
      '你路过母校，想起当年那位总是骂你“不成器”的老师。你决定进去看看。|You pass your old school and remember the teacher who always called you a hopeless case. You decide to visit.',
      [['带着礼物去拜访|Visit with a gift', '老师头发全白了，却一下子叫出你的名字，说：“你那时候其实最让我放心不下。”|The teacher\'s hair had gone white, yet they knew your name at once: "You were the one I worried about most."', { happy: 6, eq: 2, karma: 2 }],
       ['在校门口看了一眼就走|Look from the gate and leave', '操场上的孩子们在跑，你站了一会儿，想起很多事。|Children ran across the field; you stood a while remembering.', { happy: 2 }],
       ['写一封感谢信寄去|Mail a thank-you letter', '几个月后你收到老师的回信，字迹颤颤巍巍，却写满了整整两页。|Months later you got a reply in wavering handwriting, two full pages long.', { happy: 5, karma: 2 }]]),
    T('wedding', [18, 60], '走错的婚礼|The Wrong Wedding', '💒',
      '你把宴会厅走错了，坐下才发现这是别人的婚礼。新娘正好看向你，笑着说“欢迎”。|You walk into the wrong banquet hall and realise it is a stranger\'s wedding. The bride looks at you and smiles: "Welcome."',
      [['尴尬地坐下吃完|Stay awkwardly and eat', '你被拉去拍了合影，还抢到了捧花。|You were pulled into a group photo and even caught the bouquet.', { happy: 5, fame: 1 }],
       ['红着脸道歉离开|Apologise, red-faced, and leave', '新郎追出来，塞给你一包喜糖。|The groom chased you out and pressed a bag of wedding sweets into your hands.', { happy: 3 }],
       ['索性入乡随俗，随了份子|Go along and give a red envelope', '主家被你的大方感动，最后你成了宾客里最受欢迎的“亲戚”。|The hosts were touched and you became the most popular "relative".', { happy: 4, money: -30 }]]),
    T('elevator', [18, 70], '困在电梯里|Stuck in the Elevator', '🛗',
      '电梯停在两层之间，灯闪了两下。里面还有一位陌生的老人和一个抱着蛋糕的年轻人。|The elevator stops between floors and the lights flicker. Inside are an elderly stranger and a young man carrying a cake.',
      [['提议大家聊聊天|Suggest they all chat', '二十分钟后维修工来了。你们已经交换了联系方式，还分了蛋糕。|When the repairman arrived twenty minutes later you had swapped numbers and shared the cake.', { happy: 5, eq: 2 }],
       ['默默按警报|Quietly press the alarm', '一切平安，只是等了一会儿。|All was well; you just had to wait a bit.', { stress: 1 }],
       ['拿出零食给大家|Offer around your snacks', '老人说你让他想起了自己的儿子。|The old man said you reminded him of his own son.', { karma: 3, happy: 3 }]]),
    T('grandcall', [12, 60], '奶奶的电话|Grandma on the Phone', '📞',
      '电话响了，是奶奶。她没什么事，只是“想听听你的声音”。|The phone rings. It is your grandmother. Nothing in particular, she just "wanted to hear your voice."',
      [['陪她聊了一个多小时|Talk for over an hour', '她把家里的鸡鸭、邻居的八卦都讲了一遍。挂电话时你发现自己在笑。|She covered the hens, ducks and every bit of gossip. You realised you were smiling when you hung up.', { happy: 6, eq: 1, karma: 1 }],
       ['说忙，五分钟就挂|Say you are busy and hang up in five minutes', '你看着屏幕，有点后悔。|You stared at the screen, a little sorry.', { happy: -3, karma: -1 }],
       ['周末回去看她|Promise to visit on the weekend', '你真的回去了。她做了一桌子菜，比平时多了三个。|You really went. She cooked three more dishes than usual.', { happy: 7, karma: 2, money: -10 }]], { if: function () { return N.rel('grand').some(function (n) { return n.alive; }); } }),
    T('blood', [18, 60], '献血那天|Donating Blood', '🩸',
      '献血车停在街角，护士问你要不要试一下。你有点怕针。|A blood donation van parks at the corner. The nurse asks if you want to try; you are a little afraid of needles.',
      [['咬咬牙去献|Grit your teeth and donate', '你偏过头不敢看，结束后护士夸你勇敢，还送了一盒牛奶和小贴纸。|You looked away; afterwards the nurse praised your courage and handed you milk and a sticker.', { karma: 5, happy: 3, health: -1 }],
       ['改天再说|Maybe another day', '你走过去，回头看了一眼长队，有点不好意思。|You walked on, glancing back at the long queue, a little ashamed.', { karma: -1 }]], { cd: 14 }),
    T('capsule', [20, 60], '小时候埋的时间胶囊|The Childhood Time Capsule', '📦',
      '你在老家院子的树下，挖出了小时候和伙伴埋下的铁盒子。里面有一张纸，写着“长大以后要一起去看海”。|Under a tree in the old yard you dig up the tin box you and your friends buried as kids. Inside, a note reads "When we grow up, let\'s go see the sea together."',
      [['联系当年的伙伴们约定去看海|Call your friends and plan the trip to the sea', '大家凑齐了时间，海边那天，所有人都像回到了十岁。|Everyone found the time, and at the seaside you all felt ten again.', { happy: 8, eq: 2, money: -40 }],
       ['拍张照发给群里|Post a photo to the group chat', '群里炸开了，有人哭，有人笑，聊了一整晚。|The chat exploded; some cried, some laughed, all night long.', { happy: 5 }],
       ['把盒子重新埋回去|Bury it again', '你想：再过二十年，再挖一次。|You thought: dig it up again in twenty years.', { happy: 3 }]]),
    T('wrongno', [18, 80], '打错的电话|The Wrong Number', '📱',
      '半夜，一个陌生号码打来，一个老人的声音说：“是小明吗？今天是你生日。”你不是小明。|In the middle of the night an unknown number rings. An old voice says, "Is that Xiaoming? It is your birthday today." You are not Xiaoming.',
      [['说“是我”，陪他聊聊|Say "Yes, it is me" and chat', '他讲了半个钟头，说给“小明”留了一碗长寿面。你听着，不知怎么觉得很温暖。|He talked half an hour about keeping a bowl of longevity noodles for "Xiaoming". Somehow you felt warm.', { happy: 5, karma: 3 }],
       ['说明打错了，祝他生日快乐|Explain and wish him a happy birthday', '他笑了，说“谢谢你，年轻人”。|He laughed: "Thank you, young man."', { karma: 2, happy: 2 }],
       ['直接挂断|Hang up', '你翻了个身继续睡，可第二天还是想起了这件事。|You turned over and slept, but thought of it again next day.', { happy: -1 }]]),
    T('snow', [8, 60], '雪天里的全民雪仗|A Street-Wide Snowball Fight', '❄️',
      '一夜大雪，早上楼下的空地已经聚满了人。不知道是谁先扔了第一个雪球。|A night of heavy snow, and by morning the lot downstairs is crowded. No one knows who threw the first snowball.',
      [['加入战斗|Join in', '你被砸了一脸雪，笑得喘不过气。那天你比平时晚了两个小时才上班。|You took a face full of snow and laughed until you could not breathe; you were two hours late to work.', { happy: 6, fit: 1, stress: -4 }],
       ['在旁边堆个雪人|Build a snowman nearby', '雪人戴着谁的围巾，第二天还站在那里。|The snowman wore someone\'s scarf and was still standing next day.', { happy: 4 }],
       ['拍视频|Film it', '你把视频发给远方的朋友，对方回了一串“我也想去”。|You sent the clip to a far-off friend, who replied with a string of "wish I were there".', { happy: 3 }]]),
    T('lottery', [18, 80], '彩票中了两块钱|The Two-Dollar Win', '🎟️',
      '你随手买的彩票，开奖后中了最小的奖：两块钱。兑奖的人说，要到他们店里去领。|A lottery ticket you bought on a whim wins the smallest prize: two dollars. You have to go to the shop to claim it.',
      [['特地去兑奖|Go claim it', '你花了半小时、坐了两站车，去领两块钱。店员笑着多送了你一张。|You spent half an hour and two bus stops to claim two dollars; the clerk smiled and gave you a free ticket.', { happy: 3 }],
       ['算了，不值当|Forget it', '你把票夹进了书里。十年后翻出来，过期了。|You tucked the ticket into a book; ten years on it had long expired.', { happy: 1 }],
       ['拿去再买一张|Spend it on another ticket', '这次什么都没中，但你买的是一份期待。|It won nothing, but you had bought a little hope.', { happy: 2 }]]),
    T('taxi', [18, 80], '出租车司机的故事|The Taxi Driver\'s Story', '🚕',
      '深夜的出租车里，司机跟你聊起他女儿。他说她刚考上大学，他已经三年没睡过整觉了，但“值”。|In a late-night taxi the driver tells you about his daughter, who just got into university. He says he has not slept a full night in three years, but "it is worth it".',
      [['多给点小费|Tip generously', '他愣了一下，说：“你这笔钱，正好够给孩子买一本书。”|He paused: "That is exactly enough for one of her textbooks."', { karma: 4, happy: 3, money: -10 }],
       ['认真听完，祝他女儿前程似锦|Listen and wish his daughter well', '下车时，他朝你挥手，按了一声很短的喇叭。|As you got out he waved and honked once, briefly.', { karma: 2, happy: 3 }],
       ['戴着耳机，没怎么搭话|Keep your earphones on', '你错过了一个故事，但也没人会知道。|You missed a story, and nobody would ever know.', { happy: 0 }]]),
    T('bakery', [20, 70], '面包店的赊账|Bread on Credit', '🥖',
      '街角的面包店，一位衣着朴素的老人在数硬币，差一点买不起最后一块面包。店员为难地看着他。|At the corner bakery a shabbily dressed old man counts coins, a little short of the last loaf. The clerk looks uncomfortable.',
      [['悄悄替他付了|Quietly pay for him', '老人不知道是谁，只是对着空气说了声谢谢。|The old man never knew who; he simply thanked the air.', { karma: 5, happy: 4, money: -3 }],
       ['大声说“我来”，再多买一份带走|Say "I will get it" and buy an extra loaf for him', '老人推辞了几下，最后红着眼睛收下了。|He refused a few times, then accepted with reddened eyes.', { karma: 5, happy: 4, money: -6 }],
       ['什么也没做|Do nothing', '你走出门，听见身后硬币落地的声音。|You walked out and heard coins drop behind you.', { happy: -2, karma: -1 }]]),
    T('bedtime', [22, 50], '睡前故事|The Bedtime Story', '📖',
      '你给孩子读睡前故事，读着读着自己先睡着了。醒来时，孩子正给你盖被子。|You read your child a bedtime story and fall asleep first. You wake to the child tucking a blanket around you.',
      [['假装没醒，让ta继续|Pretend to sleep a little longer', '你听见小小的脚步声走了出去，轻轻带上了门。|You heard small footsteps leave and the door click softly shut.', { happy: 8, eq: 2 }],
       ['笑着把孩子抱进怀里|Laugh and hug the child', '孩子说：“爸爸/妈妈，你今天没讲完。”你说：“明天讲。”|The child said, "You did not finish today." You said, "Tomorrow."', { happy: 7 }]], { if: function () { return kidAged(2, 9); } }),
    T('oldmate', [25, 80], '多年不见的老同学|A Classmate Calls', '☎️',
      '一个二十年没联系的老同学突然来电。他说：“我路过你的城市，想请你吃顿饭。”|A classmate you have not spoken to in twenty years suddenly calls: "I am passing through your city. Let me treat you to dinner."',
      [['欣然赴约|Gladly go', '你们对着一盘盘菜聊了一晚上，发现当年的自己都那么傻。|Over plate after plate you talked all night and marvelled at how foolish you both once were.', { happy: 6, eq: 1, money: -15 }],
       ['推说有事，留个电话|Say you are busy and leave a number', '你挂了电话，再也没有接到过他的电话。|You hung up and he never called again.', { happy: -2 }],
       ['邀请他来家里吃饭|Invite him home', '你做了几样拿手菜，家里多了一个老朋友的笑声。|You cooked your best dishes and the house rang with an old friend\'s laughter.', { happy: 7, karma: 1 }]]),
    T('karaoke', [18, 60], '被迫唱歌|Forced to Sing', '🎤',
      '聚会上，大家起哄让你唱一首。你五音不全，但话筒已经递到了你手上。|At a party everyone shouts for you to sing. You cannot hold a tune, but the microphone is already in your hand.',
      [['放开唱|Sing with abandon', '你唱得跑了调，却赢得全场最响的掌声，还有人录了像。|You were hopelessly off-key and won the loudest applause; someone even filmed it.', { happy: 5, fame: 1, eq: 1 }],
       ['假装清嗓，把话筒传给别人|Pretend to clear your throat and pass it on', '大家哄笑一阵，转头去灌别人了。|They laughed, then turned to bully someone else.', { happy: 1 }],
       ['和全桌一起合唱|Make everyone sing together', '一首老歌唱到最后，大家都在大声跑调。|By the end of the old song everyone was loudly off-key.', { happy: 6, eq: 2 }]]),
    T('letters', [30, 90], '整理旧信|Sorting Old Letters', '✉️',
      '你在箱底翻出一捆旧信，是年轻时朋友和爱人写给你的。字迹有些褪色。|At the bottom of a box you find a bundle of old letters from friends and a past love, the ink somewhat faded.',
      [['坐下来一封封重读|Sit down and reread them all', '读到后来，你哭了，又笑了。|By the end you were crying, then laughing.', { happy: 3, eq: 2, stress: -3 }],
       ['挑几封寄给当事人|Send a few back to their writers', '有几个人回了信，说：“我也还留着你的。”|A few replied: "I still have yours too."', { happy: 6, karma: 2 }],
       ['烧掉|Burn them', '火光映在墙上，你站了很久。|The firelight shook on the wall and you stood there a long time.', { happy: -3, stress: 2 }]]),
    T('stray', [8, 22], '校门口的流浪猫|The Stray Cat at the School Gate', '🐱',
      '放学路上，一只瘦瘦的猫一直跟着你。你把半个面包掰给了它，它就再也没离开。|On the way home a skinny cat follows you. You share half a bun, and it never leaves.',
      [['偷偷带回家|Sneak it home', '妈妈发现后嘴上骂，第二天却多煮了一份饭。|Your mother scolded you, yet next day cooked a little extra.', { happy: 7, karma: 2 }],
       ['每天放学喂它|Feed it every day after school', '它每天在门口等你，像另一个放学的小孩。|It waited by the gate every day like another schoolchild.', { happy: 5, karma: 2 }],
       ['被同学笑话“好心泛滥”，就没再去|Get teased and stop going', '后来你路过那里，再也没见到它。|Later you passed by and never saw it again.', { happy: -3, karma: -1 }]]),
    T('mothersday', [10, 60], '给妈妈的小礼物|A Small Gift for Mum', '💐',
      '母亲节快到了。你没有很多钱，只想给妈妈一个小小的惊喜。|Mother\'s Day is near. You do not have much money, but you want to give Mum a small surprise.',
      [['自己动手做一张卡片|Make a card by hand', '妈妈把卡片夹在钱包里，十年后还在。|Mum kept the card in her wallet, and it was still there ten years later.', { happy: 5, karma: 3 }],
       ['买一束花|Buy flowers', '妈妈嫌贵，却把花放在了最显眼的桌子上。|Mum complained it was too expensive, then put the flowers on the most prominent table.', { happy: 4, money: -10 }],
       ['陪她看一部老电影|Watch an old film with her', '她靠着你的肩睡着了。那一刻，你忽然觉得长大了一点。|She fell asleep on your shoulder. For that moment you felt slightly more grown up.', { happy: 6, eq: 1 }]], { if: function () { return N.rel('mother').some(function (n) { return n.alive; }); } }),
    T('bike', [10, 45], '爸爸修的旧自行车|Dad\'s Old Bike', '🚲',
      '你的自行车链条断了，爸爸蹲在地上修，手上全是油。他说：“这辆车比我年纪还大，修一修还能骑。”|Your bike chain snaps and Dad crouches to repair it, hands black with grease. "It is older than I am, but with a fix it will ride."',
      [['蹲下来帮他递工具|Crouch down and hand him tools', '修好后他试骑了一圈，像个大孩子。|When it was done he rode a lap like an overgrown child.', { happy: 5, eq: 1 }],
       ['在旁边看着，问这问那|Watch and ask questions', '他讲了一下午，你学会了怎么装链条。|He explained all afternoon and you learned how to fit a chain.', { smarts: 1, happy: 3 }],
       ['嫌太旧，吵着要新的|Complain and demand a new one', '他什么也没说。第二天，车被擦得亮亮的，摆在门口。|He said nothing. The next day the bike stood by the door, polished bright.', { happy: -1, karma: -1 }]], { if: function () { return N.rel('father').some(function (n) { return n.alive; }); } }),
    T('gradday', [35, 75], '孩子的毕业典礼|Your Child\'s Graduation', '🎓',
      '孩子戴着学位帽站在台上。你发现自己一直没怎么记得台上的致辞，只在找孩子的脸。|Your child stands on stage in a graduation cap. You realise you barely heard the speeches; you were only looking for their face.',
      [['鼓掌，直到手发麻|Clap until your hands tingle', '孩子在台上找到了你，冲你做了个鬼脸。|Your child found you in the crowd and pulled a face at you.', { happy: 8, karma: 1 }],
       ['悄悄擦眼泪|Quietly wipe your eyes', '旁边的陌生妈妈递给你一张纸巾，你们相视一笑。|A stranger mum beside you handed over a tissue and you both smiled.', { happy: 7, eq: 1 }],
       ['拍很多很多照片|Take far too many photos', '回到家一看，一半是模糊的，但你一张都舍不得删。|Back home half were blurred, yet you could not bear to delete one.', { happy: 6 }]], { if: function () { return kidAged(18, 26); } }),
    T('soup', [20, 80], '隔壁老人的汤|Soup from the Old Neighbour', '🍲',
      '你最近总加班，隔壁的老人每天晚上都在你门口放一碗热汤，什么话也没留。|You have been working late, and the old neighbour leaves a bowl of hot soup at your door every night without a word.',
      [['洗干净碗，放上自己做的点心还回去|Wash the bowl and return it with something you made', '从那以后，你们的碗总是在两家门口来回。|After that the bowls travelled between your two doors.', { happy: 5, karma: 3 }],
       ['敲门道谢，聊了会儿|Knock to thank him and chat', '他说他老伴走了以后，很久没人吃他煮的东西了。|He said nobody had eaten his cooking since his wife died.', { happy: 6, eq: 2, karma: 2 }],
       ['心里感谢，却始终没开口|Feel grateful but never say so', '后来老人搬走了，你在空荡荡的门口站了一会儿。|Later the old man moved away and you stood at the empty door for a while.', { happy: -2, eq: 1 }]])
  ]);
})();
