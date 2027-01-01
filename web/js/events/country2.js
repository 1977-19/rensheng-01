/* country2: rulers and political-dynasty kids are never placed in North Korea; more country-exclusive stories (Cuba first) */
(function () {
  'use strict';
  function P() { return G.S && G.S.p; }

  /* ---------- 1. head of state / red second generation never end up in North Korea ---------- */
  function special(p) {
    var f = p.flags || {};
    try { return !!(f.redfam || f.govfam || f.leaderKid || p.origin === 'red' || f.monarch || p.usurper || (G.isRuler && G.isRuler()) || (G.isLeader && G.isLeader())); } catch (e) { return !!(f.redfam || f.monarch); }
  }
  /* only someone truly born into it (or who rules it) may be a North Korean */
  function kpOwn(p) { return p.birthC === 'kp' || p.usurper === 'kp' || (p.flags && p.flags.parentLeaderC === 'kp') || (p.flags && p.flags.kpBorn); }
  function home(p) {
    var f = p.flags || {};
    if (f.citFrom && f.citFrom !== 'kp' && G.C[f.citFrom]) return f.citFrom;
    if (p.birthC && p.birthC !== 'kp' && G.C[p.birthC]) return p.birthC;
    if (p.homeC && p.homeC !== 'kp' && G.C[p.homeC]) return p.homeC;
    return 'cn';
  }
  function fixKp() {
    var p = P(); if (!p || p.country !== 'kp' || !special(p) || kpOwn(p)) return;
    var h = home(p), ct = G.C[h] && G.C[h].cities || {}, cities = [].concat(ct[1] || [], ct[2] || [], ct[3] || []);
    p.country = h; p.natC = h; p.cits = [h]; p.homeC = h;
    if (cities.length && cities.indexOf(p.city) < 0) p.city = G.pick(cities);
    G.log('你的身份特殊，不会被安置到朝鲜。你仍是{c}人。|With your standing you are never placed in North Korea. You remain a citizen of {c}.', { c: G.C[h].n });
  }
  var em = G.money.emigrate;
  G.money.emigrate = function (to) {
    var p = P(), a = arguments, self = this;
    if (p && to === 'kp' && p.country !== 'kp' && special(p) && !kpOwn(p)) { G.log('你的身份特殊，不会选择去朝鲜。|With your standing you would never settle in North Korea.'); return; }
    var r = em.apply(self, a);
    if (r && typeof r.then === 'function') return r.then(function (v) { fixKp(); return v; });
    fixKp(); return r;
  };
  G.on('yearend', fixKp);
  G.on('change', fixKp);

  /* ---------- 2. country-exclusive stories ---------- */
  /* S(id, country, title, icon, [minAge,maxAge], text, options, extra)
     option = [label, result, fx, chance, failResult, failFx]; fx keys: stat names, 'money' (in USD, era-adjusted) */
  function apply(c, fx) {
    if (!fx) return;
    Object.keys(fx).forEach(function (k) { if (k === 'money') c.money(c.$(fx[k])); else c.add(k, fx[k]); });
  }
  function mk(o) {
    return { t: o[0], run: function (c) {
      var ok = o[3] == null || G.ch(o[3]);
      apply(c, ok ? o[2] : (o[5] || {}));
      return ok ? o[1] : (o[4] || o[1]);
    } };
  }
  function S(id, cc, title, icon, age, text, opts, x) {
    x = x || {};
    return { id: id, title: title, icon: icon, a: age, rep: 1, cd: x.cd || 8, w: x.w || 2,
      if: function (S2, p) { return p.country === cc && (!x.y0 || S2.year >= x.y0) && (!x.y1 || S2.year <= x.y1) && (!x.tier || p.tier >= x.tier); },
      t: text, o: opts.map(mk) };
  }

  G.evs([
    /* ===== Cuba ===== */
    S('cu_ration', 'cu', '配给本上的日子|Ration Book Days', '📒', [10, 80],
      '月初的配给又见底了，米、豆子和食用油都得算着吃。|Halfway through the month the ration is running thin: rice, beans and oil all have to be counted out.',
      [['排长队，多领一点|Queue early for a little extra', '你在店门口站了三个钟头，总算多带回一点。|Three hours at the shop door bought you a little extra.', { stress: 3, happy: 1 }],
       ['去黑市碰运气|Try the black market', '黑市的东西贵得吓人，但你的确买到了。|Black-market prices were scary, but you found what you needed.', { money: -25, happy: 2 }, .65, '差点被查，东西没买成，人还吓了一跳。|A patrol nearly caught you. You bought nothing and got a fright.', { stress: 6 }],
       ['在院子里种菜|Grow greens in the courtyard', '几畦小菜让餐桌好看多了，邻居也来换着吃。|A few beds of greens brightened the table; the neighbours came to swap.', { happy: 3, fit: 1 }]]),
    S('cu_cigar', 'cu', '雪茄作坊的朗读员|The Reader at the Cigar Table', '🚬', [16, 60],
      '作坊里的师傅们手上卷着烟叶，总有人在高处给大家念小说和报纸。今天缺个朗读的人。|At the cigar factory the rollers work by hand while someone reads novels and newspapers aloud from a platform. Today the reader is missing.',
      [['我来念|Step up and read', '你念得抑扬顿挫，师傅们听得入了神，连手上的活都慢了。|You read with feeling and the rollers listened so closely their hands slowed.', { smarts: 1, eq: 2, fame: 1, happy: 3 }],
       ['卷烟，挣工钱|Just roll cigars', '手指磨出了茧，但月底的工钱很实在。|Your fingers grew calluses, but the pay at month-end was real.', { money: 90, stress: 2 }],
       ['夹带几支出去卖|Slip a few out to sell', '你赚了一点外快。|You made a little extra on the side.', { money: 60, karma: -2 }, .6, '被班组长抓了个正着，罚了工钱，还当众被训了一顿。|The foreman caught you, docked your pay and scolded you in front of everyone.', { money: -50, stress: 6, karma: -2 }]], { w: 2 }),
    S('cu_doctor', 'cu', '医疗队的名额|A Place on the Medical Mission', '🩺', [24, 58],
      '单位在选派出国医疗队，去外国工作两年，待遇比国内好得多，但要和家人分开。|Your workplace is choosing a medical mission abroad for two years: pay far better than at home, but you would be apart from family.',
      [['报名出国|Sign up to go', '你在异国的小诊所里救了不少人，也攒下了一笔钱。|In a small clinic abroad you saved many lives and put some money aside.', { money: 260, smarts: 1, fame: 2, stress: 4 }],
       ['留下陪家人|Stay with your family', '错过了机会，但孩子生病那晚你在家里。|You missed the chance, but you were home the night your child fell ill.', { happy: 4, money: -10 }],
       ['推荐同事去|Recommend a colleague', '同事很感激你，以后你有事他也会帮忙。|Your colleague was grateful and will owe you one.', { karma: 3, eq: 1 }]]),
    S('cu_baseball', 'cu', '海堤边的棒球|Baseball by the Seawall', '⚾', [8, 30],
      '傍晚的海堤旁，孩子们用木棍和瓶盖打棒球，你打得最准。|At dusk on the seawall kids play baseball with sticks and bottle caps, and you are the best hitter.',
      [['认真练，想进青年队|Train seriously for the youth team', '你被体校教练看中，进了青年队。|A sports-school coach noticed you and you made the youth squad.', { fit: 4, fame: 2, happy: 3 }, .5, '练了几个月，名额给了别人，但你身体壮实了不少。|After months of training the place went to someone else, but you were stronger for it.', { fit: 3 }],
       ['只当玩，图个开心|Just play for fun', '天黑了大家才回家，汗味里全是笑声。|Everyone went home after dark, laughing and sweaty.', { happy: 4 }],
       ['教小孩子打|Coach the little ones', '小家伙们叫你“教练”，你还有点不好意思。|The little ones called you “coach”, and you blushed a bit.', { eq: 2, karma: 2 }]]),
    S('cu_oldcar', 'cu', '修不完的老爷车|The Old American Car', '🚗', [18, 70],
      '你家那辆半世纪前的老爷车又趴窝了，零件早就没处买。|The half-century-old car in your family broke down again and nobody sells the parts any more.',
      [['自己动手改造|Improvise a fix yourself', '你用洗衣机的电机和旧管子凑出了一套，居然开动了。|You rigged a washing-machine motor and old pipes together and it actually ran.', { smarts: 1, happy: 3, stress: 2 }, .7, '折腾了一整个周末，车还是没动，手倒烫伤了。|A whole weekend later the car still would not move, and you had burnt your hand.', { stress: 5, health: -2 }],
       ['找街坊的老师傅|Ask the old mechanic down the street', '老师傅三下五除二搞定，只收了几根烟。|The old mechanic fixed it in no time for a few cigarettes.', { happy: 2, eq: 1 }],
       ['修好了拉客挣钱|Fix it and drive it as a taxi', '修好的老爷车成了你的“出租车”，游客特别爱拍照。|The restored classic became your taxi, and tourists loved photographing it.', { money: 140, stress: 2 }, .6, '没跑几天就被查没有营业许可，罚了一笔。|A few days in, an inspector found you had no licence and fined you.', { money: -60, stress: 4 }]]),
    S('cu_tourist', 'cu', '游客、小费和两种货币|Tourists, Tips and Two Currencies', '🏝️', [18, 55],
      '海边度假村的游客多起来，他们给的小费，比你一个月的工资还多。|Resorts by the sea fill with tourists, and their tips beat your monthly pay.',
      [['去度假村打工|Take a resort job', '你学会了几句外语，也赚到了不少硬通货。|You picked up some foreign phrases and a good pile of hard currency.', { money: 180, smarts: 1, stress: 3 }],
       ['开个街边小摊|Open a street stall', '生意忽好忽坏，但自己做主。|Business came and went, but you were your own boss.', { money: 70, happy: 2 }],
       ['照旧上班|Keep your state job', '工资稳定，但你偶尔也会羡慕那些口袋鼓鼓的人。|The pay was steady, though you sometimes envied those with full pockets.', { stress: 1, karma: 1 }]], { y0: 1993 }),
    S('cu_blackout', 'cu', '停电的夏夜|A Summer Blackout', '🕯️', [10, 80],
      '一连几天停电，电风扇不转了，屋里闷得像蒸笼。|Several days of blackouts. The fans are dead and the house is a steam box.',
      [['搬到屋外，和邻居聊天|Move outside and chat with the neighbours', '大家搬着椅子坐在街边，有人拿出吉他，有人端来冰水。|Everyone carried chairs to the street; someone brought a guitar, someone iced water.', { happy: 4, stress: -2 }],
       ['去海边吹风|Go to the seafront for a breeze', '海风总算带来一丝凉意，你躺了一夜。|The sea breeze finally brought some cool and you slept by the water.', { happy: 2, health: 1 }],
       ['一个人在屋里硬撑|Tough it out indoors', '你一夜没睡好，第二天没精神。|You hardly slept and dragged through the next day.', { stress: 5, health: -2 }]], { y0: 2005 }),
    S('cu_miami', 'cu', '迈阿密来的亲戚|Relatives from Miami', '✈️', [12, 80],
      '海峡对面的亲戚托人带来一个大箱子，还有一封信。|Relatives across the strait sent a big box and a letter.',
      [['收下，并回信|Accept it and write back', '箱子里有药、衣服，还有一部旧手机。你们的联系又近了一点。|Medicine, clothes and an old phone were inside. The two families grew closer.', { money: 80, happy: 4 }],
       ['请他们帮忙办事|Ask them for help with something', '亲戚答应帮你，但也提了一点要求。|They agreed to help, with a few conditions of their own.', { money: 200, stress: 3, karma: -1 }, .55, '他们自己也很紧张，这事没能办成。|They were stretched themselves and could not do it.', { stress: 2 }],
       ['很久没联系，礼貌谢过|Politely thank them and keep your distance', '你们的关系没有变得更近，也没有变得更远。|Things between you stayed just as they were.', { karma: 1 }]]),
    S('cu_carnival', 'cu', '狂欢节的彩车|The Carnival Float', '🎭', [10, 60],
      '圣地亚哥的狂欢节就要到了，街区要扎一辆彩车，大家都在找人帮忙。|Carnival is coming to Santiago and your block is building a float. They need hands.',
      [['帮着扎彩车|Help build the float', '几天几夜赶工，彩车终于亮相，全街区都在欢呼。|After days of frantic work the float rolled out and the block cheered.', { happy: 5, fame: 1, stress: 2 }],
       ['参加游行跳舞|Dance in the parade', '鼓点一响你就停不下来，跳到嗓子都哑了。|Once the drums began you could not stop, dancing until your voice was hoarse.', { fit: 2, happy: 5 }],
       ['在街边卖饮料|Sell drinks along the route', '一天下来，卖得一滴不剩。|You sold out by nightfall.', { money: 55, happy: 1 }]]),
    S('cu_cane', 'cu', '甘蔗收割季|The Cane Harvest', '🌾', [16, 55],
      '收割季到了，单位和学校都要组织人去甘蔗地帮忙，太阳晒得人发晕。|Harvest time. Workplaces and schools send people to the cane fields, and the sun is brutal.',
      [['拼命割，争个先进|Cut hard and try to top the tally', '你割得比别人都快，得了张奖状。|You cut faster than anyone and won a certificate.', { fit: 3, fame: 1, stress: 4, health: -1 }],
       ['不紧不慢，保存体力|Pace yourself', '你没有拔尖，也没有落后。|You neither led nor lagged.', { fit: 1, happy: 1 }],
       ['找借口去阴凉处|Find an excuse for shade', '组长睁一只眼闭一只眼，但同伴有点不高兴。|The team leader looked away, but your workmates were a bit sour.', { karma: -2, stress: -1 }]]),
    S('cu_literacy', 'cu', '识字运动的小先生|The Literacy Brigade', '📚', [12, 22],
      '学校号召青年下乡教农民识字，你领到了一盏煤油灯和一本课本。|Young people are called to teach farmers to read. You get a kerosene lamp and a primer.',
      [['去山村住下来教|Live in a mountain village and teach', '几个月后，老农民第一次写出了自己的名字，他拉着你的手不放。|Months later an old farmer wrote his own name for the first time and would not let go of your hand.', { karma: 5, eq: 3, smarts: 1, happy: 3 }],
       ['只在周末去教|Teach only on weekends', '进度慢，但总算也教会了几个人。|Progress was slow, but you did teach a few to read.', { karma: 2, eq: 1 }],
       ['推掉，专心念书|Decline and focus on studies', '你没有去，但心里总有点过意不去。|You stayed in school, but felt a little guilty.', { smarts: 1, karma: -1 }]], { y0: 1960, y1: 1962 }),
    S('cu_paladar', 'cu', '开一家家庭餐馆|A Home Restaurant', '🍽️', [22, 65],
      '政策放宽了，家里可以开小餐馆。你想把客厅改成几张餐桌。|Rules have relaxed and families may open small restaurants. You could turn the front room into a few tables.',
      [['认真经营，做家常菜|Run it seriously with home cooking', '口碑传开，周末要提前订位。|Word spread and weekends needed reservations.', { money: 220, fame: 2, stress: 3 }, .65, '客人寥寥，食材却买了不少，这个月亏了。|Few guests came while the ingredients piled up; you lost money that month.', { money: -90, stress: 5 }],
       ['只做游客生意|Cater only to tourists', '收入高，但总觉得少了点人情味。|The income was higher, but something felt missing.', { money: 300, happy: -1 }],
       ['算了，风险太大|Skip it — too risky', '你没有冒险，继续过着熟悉的日子。|You played it safe and kept to your routine.', { stress: -1 }]], { y0: 2011 }),
    S('cu_storm', 'cu', '飓风过后|After the Hurricane', '🌀', [12, 80],
      '飓风刮倒了你家对面的屋顶，街区里有人失去了家。|A hurricane tore off the roof across the street and some neighbours lost their homes.',
      [['带上工具去帮忙|Bring tools and help', '大家一起抢修，几天后屋顶又盖上了。|The whole block worked together and the roof was back in days.', { karma: 4, eq: 2, fit: 1, stress: 2 }],
       ['把家里多的物资分出去|Share your spare supplies', '你少了几天存粮，却多了一圈感激你的邻居。|You lost a few days of stock and gained a circle of grateful neighbours.', { karma: 5, money: -20, happy: 2 }],
       ['先顾好自己家|Look after your own first', '你把自家的窗户钉牢，平安度过。|You boarded your windows and came through safely.', { stress: 2 }]]),

    /* ===== Vietnam ===== */
    S('vn_moto', 'vn', '摩托车的洪流|The River of Motorbikes', '🛵', [16, 60],
      '下班时的河内，街上全是摩托车，你要从一头骑到另一头。|At rush hour in Hanoi the streets are rivers of motorbikes and you must ride from one end to the other.',
      [['见缝插针，稳稳骑|Weave through steadily', '你已经习惯了这种节奏，十分钟就过去了。|You were used to the flow and crossed in ten minutes.', { happy: 1, fit: 1 }],
       ['绕小巷躲开主路|Take the back alleys', '小巷里有卖粉的摊子，你顺便吃了碗热的。|There was a noodle stall in the alley and you had a hot bowl.', { happy: 3, money: -2 }],
       ['今天坐公交吧|Take the bus today', '公交慢得像爬，但你在车上补了个觉。|The bus crawled along, but you caught up on sleep.', { stress: -2 }]]),
    S('vn_coffee', 'vn', '咖啡园的收成|The Coffee Harvest', '☕', [16, 60],
      '高原上的咖啡红果熟了，家里人手不够，商贩正在收购。|The red coffee cherries on the highlands are ripe, the family is short of hands and buyers are coming round.',
      [['全家一起摘|Pick together as a family', '一个星期的辛苦，换来一年的收入。|A week of hard work brought in a year of income.', { money: 120, fit: 2, stress: 2 }],
       ['雇几个工人帮忙|Hire a few workers', '省了力气，但分到手的少了一些。|It saved effort, but left you with less.', { money: 70, stress: -1 }],
       ['直接卖给收购商|Sell the crop to the trader as is', '价格被压得不高，但省心。|The price was low, but it was easy.', { money: 50 }]]),
    S('vn_tet', 'vn', '回乡过春节|Tết Homecoming', '🧧', [16, 80],
      '春节前一周，车站人山人海，你想赶回老家。|The week before Tết the stations are packed and you want to get home.',
      [['摩托车一路骑回去|Ride all the way home by motorbike', '一路风尘，但你赶上了年夜饭。|Dusty and tired, you made it in time for the feast.', { happy: 5, fit: 1, stress: 2 }, .8, '半路下起大雨，人累得够呛。|Heavy rain hit halfway and you arrived exhausted.', { stress: 5, health: -2 }],
       ['抢到了火车票|Snag a train ticket', '你靠窗坐着，一整晚都睡不着，心里很安稳。|You sat by the window awake all night, content.', { happy: 4 }],
       ['今年不回去了|Stay put this year', '你给家里包了红包，打了很久电话。|You sent a red envelope and talked on the phone a long time.', { happy: -2, karma: 1 }]]),
    S('vn_doimoi', 'vn', '革新开放后的生意|Business after Đổi Mới', '🏭', [20, 55],
      '政策放宽，私人做生意不再遭人白眼，你手上有点积蓄。|Policy has loosened and private trade is no longer frowned on. You have some savings.',
      [['开家缝纫小厂|Open a small garment workshop', '订单一单接一单，你半夜还在数布料。|Orders kept coming and you were counting fabric at midnight.', { money: 260, stress: 4 }, .65, '订单被压价，资金周转不灵。|Buyers squeezed prices and cash flow dried up.', { money: -110, stress: 6 }],
       ['开一家小饭馆|Start a small eatery', '饭馆不大，但总有熟客。|It was small, but regulars kept coming.', { money: 120, happy: 2 }],
       ['继续打工|Stay employed', '你放弃了这个机会，日子平稳。|You let the chance go and lived steadily.', { stress: -1 }]], { y0: 1988, y1: 2005 }),

    /* ===== Argentina ===== */
    S('ar_inflation', 'ar', '通胀下的发薪日|Payday Under Inflation', '💸', [18, 65],
      '工资一到账，物价又涨了。你要立刻决定怎么花。|Payday arrives, and prices have risen again. You must decide at once how to spend it.',
      [['立刻换成美元|Swap it for dollars at once', '你保住了大部分价值，但要排队，还得东躲西藏。|You kept most of the value, though it meant queues and careful dealing.', { money: 30, stress: 3 }, .7, '遇上被骗的黑市，少了一截。|You met a shady dealer and lost a chunk.', { money: -60, stress: 5 }],
       ['马上囤货|Stock up on goods', '囤的米面油让全家安心了几个月。|Rice, flour and oil reassured the family for months.', { happy: 2, money: -15 }],
       ['存银行|Put it in the bank', '一年后你一看，钱缩水了不少。|A year on, you found it had lost plenty of value.', { money: -40, stress: 2 }]]),
    S('ar_asado', 'ar', '周日烤肉|The Sunday Asado', '🥩', [12, 80],
      '周日的院子里烟火腾腾，亲戚们都来了，大家争论着谁的手艺好。|Smoke rises in the yard on Sunday, relatives have gathered and everyone argues about whose grilling is best.',
      [['自己掌火|Take charge of the grill', '你烤得恰到好处，被围着夸了一晚上。|You grilled it just right and were praised all evening.', { happy: 5, eq: 1 }, .75, '烤过头了，大家笑了你一个星期。|You overcooked it and were teased for a week.', { happy: -1 }],
       ['只管陪长辈聊天|Just sit and talk with the elders', '你听了不少老故事。|You heard plenty of old stories.', { eq: 2, happy: 3 }],
       ['带瓶好酒来|Bring a good bottle of wine', '酒一开，气氛更好了。|The bottle came out and the mood rose.', { happy: 3, money: -10 }]]),
    S('ar_tango', 'ar', '广场上的探戈|Tango in the Plaza', '💃', [16, 70],
      '周末的广场上，有人放起了老探戈，几对舞伴转了起来。|On weekends someone plays old tangos in the plaza and a few couples begin to dance.',
      [['走过去学一学|Join in and learn', '老舞者耐心地教你，脚步笨，心里却很暖。|An old dancer taught you patiently; your feet were clumsy but your heart was warm.', { happy: 4, fit: 1, eq: 1 }],
       ['在旁边拍照|Take photos from the side', '你拍到了一张很动人的照片。|You captured one very moving photo.', { happy: 2, fame: 1 }],
       ['路过，不停留|Just pass by', '音乐声远远跟了你一路。|The music followed you down the street.', { happy: 1 }]]),

    /* ===== Egypt ===== */
    S('eg_nile', 'eg', '尼罗河上的三桅帆船|A Felucca on the Nile', '⛵', [14, 70],
      '傍晚，船夫邀你坐上帆船，在尼罗河上随风漂流。|At dusk a boatman invites you aboard his felucca to drift on the Nile.',
      [['坐上去，听他讲故事|Climb aboard and hear his stories', '河面上的夕阳像熔化的金子，你很久没这么放松了。|The sunset on the river looked like molten gold and you had not relaxed like this in ages.', { happy: 5, stress: -3, money: -8 }],
       ['讨价还价|Haggle hard', '船夫笑着降了价，你们聊得很开心。|The boatman laughed and dropped the price; you chatted happily.', { happy: 2, eq: 1 }],
       ['今天不去|Not today', '你望着船帆远去。|You watched the sails drift away.', { happy: 0 }]]),
    S('eg_guide', 'eg', '金字塔下的导游|Guide at the Pyramids', '🔺', [18, 55],
      '金字塔前游客如织，有人邀你做导游，赚的是小费和佣金。|Tourists throng the pyramids and someone offers you guide work paid in tips and commission.',
      [['认真学历史，做正规导游|Study the history and guide properly', '你把法老的故事讲得很生动，游客给的小费很大方。|Your tales of the pharaohs were vivid and tips were generous.', { money: 130, smarts: 1, fame: 1 }],
       ['拉客送去商店拿佣金|Steer tourists to shops for commission', '你挣了不少，但回头客很少。|You earned a fair amount, but few tourists came back.', { money: 160, karma: -3 }],
       ['算了，太热了|Skip it — too hot', '你在树荫下喝了杯薄荷茶。|You drank mint tea in the shade.', { happy: 1 }]]),
    S('eg_bread', 'eg', '面包房前的队伍|The Bakery Queue', '🍞', [10, 80],
      '一大早面包房前排满了人，想吃平价的馕，得耐心等着。|Early in the morning the queue at the bakery is long; cheap flatbread takes patience.',
      [['老老实实排队|Wait your turn', '你在队伍里认识了新邻居，还听说了好几个八卦。|You met a new neighbour in the line and heard several bits of gossip.', { happy: 1, eq: 1, stress: 1 }],
       ['让孩子去排|Send a child to queue', '孩子带回了热乎乎的面包，还有一身面粉。|The child came back with warm bread and flour all over.', { happy: 2 }],
       ['买贵一点的私人面包|Buy pricier bread elsewhere', '更松软，但钱包薄了一点。|Softer, but lighter in the wallet.', { money: -6, happy: 1 }]]),

    /* ===== Turkey ===== */
    S('tr_bazaar', 'tr', '大巴扎里的讨价还价|Bargaining in the Grand Bazaar', '🧿', [14, 75],
      '你在大巴扎里转悠，商人递上一杯苹果茶，开始讲价。|You wander the Grand Bazaar. A merchant hands you apple tea and begins to bargain.',
      [['慢慢磨价格|Grind the price down slowly', '最后你以一半的价格拿下，商人拍着你的肩膀。|You got it for half the price and the merchant clapped your shoulder.', { money: -20, happy: 3, eq: 1 }, .7, '商人比你更会讲，你买贵了。|The merchant outplayed you and you overpaid.', { money: -60, happy: -1 }],
       ['直接付钱|Pay the asking price', '你很痛快，商人很高兴，你也有点亏。|You paid promptly, the merchant beamed, and you lost a little.', { money: -55, happy: 1 }],
       ['只喝茶不买|Drink the tea and buy nothing', '商人摇头笑了，以后见你总要打招呼。|The merchant shook his head, smiling, and always greeted you after.', { happy: 2 }]]),
    S('tr_tea', 'tr', '茶馆里的下午|An Afternoon at the Tea House', '🍵', [14, 80],
      '下午，街角茶馆里挤满了人，大家一边喝茶一边争论足球。|Afternoon in the corner tea house: crowds sip tea and argue about football.',
      [['加入争论|Join the argument', '你越说越起劲，最后和对手握手言和。|You got more heated, then shook hands with your opponent.', { happy: 3, eq: 1 }],
       ['安静喝茶|Sip quietly', '茶一杯接一杯，时间慢慢过去。|Glass after glass and the hours passed slowly.', { stress: -3, happy: 2 }],
       ['请全桌喝一轮|Buy a round for the table', '大家都夸你大方。|Everyone praised your generosity.', { money: -12, karma: 2, fame: 1 }]]),
    S('tr_quake', 'tr', '地震之后的街区|The Neighbourhood After the Quake', '🏚️', [14, 80],
      '一场地震刚过，街区里有人被困在废墟里，救援队还没到。|A quake has just struck; people are trapped in the ruins and the rescue teams have not arrived.',
      [['和邻居一起徒手救人|Join neighbours digging by hand', '你们救出了几个人，手上全是血，但心里踏实。|You pulled several people out; your hands were raw, but you felt at peace.', { karma: 6, fit: 1, stress: 5, health: -2 }],
       ['去搬物资、做饭|Carry supplies and cook', '热汤让很多人熬过了那个冷夜。|Hot soup got many people through the cold night.', { karma: 4, eq: 2 }],
       ['先把家人安顿好|Secure your family first', '你把家人带到空地，直到天亮。|You took your family to open ground until dawn.', { stress: 3 }]], { w: 1 }),

    /* ===== Indonesia ===== */
    S('id_mudik', 'id', '回乡潮|The Mudik Homecoming', '🚌', [16, 80],
      '斋月结束前，全城的人都在往老家赶，你也要回去。|As Ramadan ends the whole city heads home, and so must you.',
      [['挤上长途巴士|Squeeze onto a long-distance bus', '车开了二十多个小时，但一进村口，全是笑脸。|Twenty hours on the road, but the village entrance was all smiles.', { happy: 5, stress: 3 }],
       ['开摩托回家|Ride home by motorbike', '一路尘土，手臂晒得通红。|Dusty all the way, your arms burnt red.', { happy: 4, fit: 1, health: -1 }],
       ['今年留在城里|Stay in the city', '你打了视频电话，母亲在镜头里哭了。|You video-called, and your mother cried on screen.', { happy: -2 }]]),
    S('id_kretek', 'id', '丁香烟的工坊|The Clove Cigarette Workshop', '🌿', [16, 55],
      '爪哇的工坊里，工人们手工卷丁香烟，工头说还缺人。|In a Javanese workshop workers hand-roll clove cigarettes, and the foreman says he needs more.',
      [['去工坊做工|Take the job', '手指慢慢被烟草染黄，但月底工资稳稳的。|Your fingers slowly stained yellow, but pay at month-end was steady.', { money: 45, stress: 2, health: -1 }],
       ['在门口摆个小摊|Set up a stall outside', '工人们下班都来买吃的。|The workers bought snacks from you after each shift.', { money: 60, happy: 2 }],
       ['不去，继续读书|Decline and keep studying', '你多读了一年书。|You studied another year.', { smarts: 1 }]]),
    S('id_volcano', 'id', '山脚下的灰|Ash at the Foot of the Volcano', '🌋', [10, 80],
      '火山又冒烟了，屋顶和田里都落了一层灰，村里人商量要不要撤离。|The volcano smokes again; ash lies on roofs and fields and the village debates whether to evacuate.',
      [['带家人先撤|Evacuate with your family', '你们在收容所住了几天，平安回来了。|You spent a few days in a shelter and came home safely.', { stress: 3, money: -15 }],
       ['留下帮忙守村|Stay to help guard the village', '你帮邻居转移了牲畜。|You helped neighbours move their livestock.', { karma: 4, stress: 4 }],
       ['观望一下再说|Wait and watch', '火山又安静了，大家松了一口气。|The volcano quieted and everyone sighed with relief.', { stress: 2 }]], { w: 1 }),

    /* ===== Mexico ===== */
    S('mx_dead', 'mx', '亡灵节的祭坛|The Day of the Dead Altar', '💀', [8, 90],
      '十一月初，家里要摆一座祭坛，放上万寿菊、面包和逝去亲人爱吃的东西。|In early November the family builds an altar with marigolds, bread and the favourite foods of those who have passed.',
      [['认真布置，写下回忆|Decorate it carefully and write memories', '你想起了许多老人的笑话，眼眶有点红，心里却暖。|You remembered the old ones’ jokes; your eyes stung, but your heart was warm.', { happy: 3, eq: 2, karma: 1 }],
       ['去墓地守一夜|Keep vigil at the cemetery overnight', '墓园里到处是烛光和歌声，像另一个节日。|The cemetery glowed with candles and song like another festival.', { happy: 2, stress: -3 }],
       ['只是帮忙摆东西|Just help set things out', '你也参与了，虽然没想太多。|You joined in, though without thinking much.', { happy: 1 }]]),
    S('mx_mariachi', 'mx', '街头的马里亚奇|Mariachi on the Plaza', '🎺', [14, 60],
      '广场上，一队马里亚奇乐手问你要不要点一首歌。|On the plaza a mariachi band asks whether you want to request a song.',
      [['点一首送给家人|Request one for your family', '琴声响起，全家都笑了，有人眼睛湿了。|The music began, everyone laughed and some eyes grew wet.', { happy: 5, money: -12 }],
       ['加入他们唱几句|Join in and sing a few lines', '你唱得荒腔走板，大家却鼓掌。|You sang off-key, but everyone clapped.', { happy: 4, fame: 1 }],
       ['在一旁听着就好|Just listen from the side', '你站了一会儿，才慢慢走开。|You stood a while before walking away.', { happy: 2 }]])
  ]);
})();
