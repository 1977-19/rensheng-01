/* v45 — 中国式人生节点事件包（全部原创）
   内容：36 个中国式人生节点随机事件（中考分流、高考志愿、考研考公、大厂35岁、
   相亲彩礼、学区房、陪诊、二孩抉择、延迟退休、房贷、社保医保、副业直播、
   县城与大城市、鸡娃、催婚、份子钱、抢票、年终奖、跳槽考证等）；
   10 个因果链起点事件（资助学生、借钱、捡钱包、举报、得罪小人、种树、
   写日记、给父母买保险、学手艺、帮老人），选项里用 G.v45.plant 埋回收；
   10 个对应回收事件（sys:1，id 为 v45c_ 前缀，多年后回报或反噬）；
   6 个稀有隐藏事件（神秘老者、祖传木盒、预知梦、平行人生、深山古庙、流星雨）。
   金额一律用 c.$(usd) 换算本地货币；文本以第一个竖线分隔中英。 */
(function () {
  'use strict';
  var N = G.N;

  /* ---------- 本地小工具（全部做容错，避免字段缺失时报错） ---------- */
  function cn(S, p) { return !!(p && p.country === 'cn'); }
  function spouse() { try { return !!N.spouse(); } catch (e) { return false; } }
  function partner() { try { return !!N.partner(); } catch (e) { return false; } }
  function kids() { try { return N.rel('child').filter(function (n) { return n.alive; }); } catch (e) { return []; } }
  function pars() { try { return N.rel('father', 'mother').filter(function (n) { return n.alive; }); } catch (e) { return []; } }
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

  G.evs([

    /* ================= 一、中国式人生节点（36） ================= */

    { id: 'v45_zhongkao', a: [14, 16], era: 1990,
      if: function (S, p) { return cn(S, p); },
      title: '中考分流|The High School Fork', icon: '📚',
      t: '中考成绩贴在学校公告栏上，老师把你叫到办公室：以你现在的分数，普高有点悬，职高倒是稳进。爸妈在门外探头探脑。|Your exam scores are posted. The teacher says regular high school is a stretch, but vocational school is a sure thing. Your parents hover outside the door.',
      o: [
        { t: '拼一把冲普高|Push for regular high school', sub: '压力拉满|Maximum pressure',
          run: RC(.55, '你擦线进了普高，爸妈在楼道里抱头痛哭，说这下有盼头了。|You scraped into regular high school. Your parents wept with relief in the hallway.', { smarts: 5, stress: 6, par: 6 },
                     '差了三分。你坐在操场边发了很久的呆，最后还是去了职高。|Three points short. You sat by the field for a long time, then enrolled in vocational school after all.', { happy: -7, stress: 5, par: -3 }) },
        { t: '去职高学门手艺|Learn a trade instead', sub: '早点赚钱|Earn sooner',
          run: R('你选了汽修专业，三年后还没毕业就被修理厂预订了，手艺人到哪都饿不着。|You picked auto repair and got hired before graduating. A skilled trade never starves.', { fit: 4, eq: 3, happy: 3, par: -2 }) },
        { t: '复读一年再战|Repeat the year',
          run: R('你把游戏机锁进抽屉，刷了一整年题，头发都掉了不少，好在分数涨了一大截。|You locked away the game console and drilled problems for a year. Your score jumped.', { smarts: 6, stress: 8, health: -3 }) }
      ] },

    { id: 'v45_zhiyuan', a: [17, 19], era: 1990,
      if: function (S, p) { return cn(S, p); },
      title: '高考志愿填报|Filling the Application Form', icon: '🎓',
      t: '高考分数出来了，全家围着志愿填报指南吵成一团：爸妈要你报师范和临床，你心里惦记着那个听起来很酷的专业。|Scores are out and the family is arguing over the application guide. Your parents want teaching or medicine; you have your eye on something cooler.',
      o: [
        { t: '听爸妈的，报稳妥专业|Take the safe major they want',
          run: R('你报了爸妈选的专业。录取通知书到那天他们逢人就夸，你却总觉得心里空了一块。|You chose their major. They bragged to everyone when the letter arrived, but something in you felt hollow.', { par: 7, happy: -4, stress: -3 }) },
        { t: '坚持自己的热爱|Follow your own passion',
          run: RC(.6, '你被心仪的专业录取了，爸妈嘴上念叨，心里其实也替你高兴。|You got into the major you wanted. Your parents grumbled, but they were quietly proud.', { happy: 8, smarts: 4, par: -2 },
                     '滑档了。你被调剂到一个从没听说过的专业，开学那天差点在校门口掉头回家。|You slipped to a major you had never heard of and nearly turned back at the school gate.', { happy: -8, stress: 6, eq: 3 }) },
        { t: '冲一冲名校冷门专业|Gamble on a top school, odd major', sub: '学校牌子优先|Brand name first',
          run: R('你进了名校的冷门系，校友圈子是真香，找工作时专业对口这事就只能靠自己圆了。|You landed at a famous school in an obscure department. Great alumni network, tricky job hunt.', { fame: 4, eq: 4, stress: 4 }) }
      ] },

    { id: 'v45_kaoyan_kaogong', a: [21, 27], era: 1995,
      if: function (S, p) { return cn(S, p); },
      title: '考研还是考公|Grad School or Civil Service', icon: '🧭',
      t: '毕业季，宿舍里一半人在刷行测，一半人在背政治。家里打来电话：要么考研，要么考公，编制才是铁饭碗。|Graduation season. Half the dorm drills civil-service tests, half memorizes politics. Your family calls: grad school or a government post, those are the iron rice bowls.',
      o: [
        { t: '考研，二战也要上岸|Grad school, however long it takes',
          run: RC(.55, '复试名单上有你的名字！你在图书馆门口蹲下哭了十分钟，路人还以为你失恋了。|Your name made the interview list. You cried outside the library for ten minutes; passersby thought you had been dumped.', { smarts: 8, happy: 7, stress: 5 },
                     '差两分进复试。你把复习资料打包卖了五块钱一斤，决定先找工作。|Two points short of the interview. You sold your study materials by the kilo and went job hunting.', { happy: -7, stress: 6, eq: 3 }) },
        { t: '考公，求个稳定|Civil service for stability',
          run: RC(.45, '笔试面试一路过关，公示名单出来那天，妈妈把截图发遍了所有亲戚群。|You passed every round. Mom forwarded the announcement screenshot to every family group chat.', { happy: 6, par: 8, stress: -4 },
                     '申论写跑题了。你在考场外买了根烤肠，边吃边想下一步怎么办。|Your essay went off-topic. You ate a grilled sausage outside the exam hall and pondered the next move.', { happy: -5, stress: 5 }) },
        { t: '直接去闯社会|Skip both, go work',
          run: R('你拎着行李去了大城市，第一份工资到账时给爸妈转了一半，他们沉默了很久。|You headed to the big city. When your first paycheck landed, you sent half home. Your parents went quiet for a long while.', { money: 1500, eq: 4, par: 3, stress: 4 }) }
      ] },

    { id: 'v45_dachang35', a: [33, 39], era: 2010, bad: 1,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '35岁危机|The Age-35 Cliff', icon: '⏳',
      t: '部门新来了几个00后，叫你哥/姐叫得亲热，写代码/做方案却比你快一倍。HR最近总在会议室里进进出出，你心里直打鼓。|Fresh graduates joined the team, sweet-talking you while working twice as fast. HR keeps slipping in and out of meeting rooms, and your stomach knots.',
      o: [
        { t: '卷起来，学新技能保位置|Grind and learn new skills',
          run: RC(.6, '你啃下了新工具，还带起了小团队，老板在周会上点名表扬了你。|You mastered the new tools and started mentoring juniors. The boss praised you by name.', { smarts: 6, stress: 7, health: -4 },
                     '你熬夜补课补到颈椎报警，活儿还是被年轻人抢着干，班味越来越重。|Late-night studying wrecked your neck, and the juniors still grabbed the good work.', { health: -7, stress: 8, happy: -4 }) },
        { t: '转管理岗，靠经验吃饭|Move into management',
          run: R('你主动申请带项目，靠着多年踩过的坑给团队避雷，居然越干越顺。|You volunteered to lead projects, steering the team around pitfalls you had fallen into yourself. It worked.', { eq: 7, stress: 4, happy: 3 }) },
        { t: '提前布局副业和退路|Build a side income as a parachute',
          run: R('你下班后悄悄做起了咨询和课程，收入慢慢能覆盖房租，心里总算不慌了。|You quietly built consulting and course income after hours until it covered rent. The panic eased.', { money: 4000, stress: -4, happy: 3, health: -3 }) }
      ] },

    { id: 'v45_xiangqin', a: [24, 36], era: 1990,
      if: function (S, p) { return cn(S, p) && !spouse(); },
      title: '相亲与彩礼谈判|Matchmaking and the Bride Price', icon: '💍',
      t: '相亲对象条件不错，两家坐下来谈婚事，话题绕来绕去，最后落到了彩礼和嫁妆的数字上，空气突然安静。|The match looks promising. Both families sit down to talk wedding, and the conversation circles until it lands on the bride price and dowry. The room goes quiet.',
      o: [
        { t: '好好谈，把钱花在小家庭上|Negotiate toward the new household',
          run: RC(.65, '你提议两边各退一步，钱留作小两口的启动资金，居然谈成了，长辈们还夸你懂事。|You proposed both sides step back and keep the money for the young couple. It worked, and the elders praised your maturity.', { eq: 7, happy: 5, par: 4 },
                     '谈判桌上火药味十足，对方拂袖而去，这门亲事黄了。|The talks turned heated, the other family stormed out, and the match fell apart.', { happy: -6, stress: 5, par: -4 }) },
        { t: '咬牙凑齐，面子不能丢|Scrape it together for face', sub: '要花一大笔|Costs a lot',
          if: function (c) { return rich(c, 3000); },
          run: R('你掏空积蓄又借了一圈，总算把排场撑起来了。婚礼很风光，往后两年你连奶茶都舍不得点。|You emptied savings and borrowed around to keep up appearances. Grand wedding, two years of skipping bubble tea.', { money: -9000, happy: 3, stress: 8, par: 5 }) },
        { t: '掀桌走人，不结了|Walk away from the table',
          run: R('你站起来说婚姻不是买卖，转身就走。回家路上风很凉，你却觉得浑身轻松。|You stood up, said marriage is not a transaction, and left. The wind was cold, but you felt light.', { happy: 5, par: -7, karma: 3 }) }
      ] },

    { id: 'v45_xuequfang', a: [28, 46], era: 2005,
      if: function (S, p) { return cn(S, p) && kids().length >= 1; },
      title: '学区房|The School-District Flat', icon: '🏫',
      t: '孩子快上小学了，中介带你看了一套老破小：墙皮掉渣，厕所转不开身，唯独对口的是全区最好的小学，价格却像新房。|Your kid starts primary school soon. The agent shows a shabby old flat with peeling walls, zoned for the best school in the district and priced like a new build.',
      o: [
        { t: '买！再苦不能苦孩子|Buy it, for the child', sub: '掏空六个钱包|Empties six wallets',
          if: function (c) { return rich(c, 15000); },
          run: R('你和双方父母凑齐了首付，搬进老破小。孩子入学那天，你站在校门口觉得一切都值了，就是月供压得人喘不过气。|You and both sets of parents pooled the down payment. On enrollment day it felt worth it, even if the mortgage squeezed hard.', { money: -20000, kids: 6, stress: 9, happy: 3 }) },
        { t: '不买，读家门口的普通学校|Skip it, use the local school',
          run: R('你把钱留作教育基金，周末带孩子去图书馆和博物馆。孩子照样学得起劲，你也睡得着觉。|You kept the money as an education fund and spent weekends at libraries and museums. The kid thrived anyway.', { money: 2000, happy: 5, stress: -4, kids: 3 }) },
        { t: '租房占坑，先观望|Rent in the district and wait',
          run: R('你租下了学区里的小两居，房东每年涨一点，你每年搬一次家，孩子倒是在好学校站稳了。|You rented a small place in the district. Rent crept up yearly, but your kid kept the good school seat.', { money: -6000, stress: 5, kids: 4 }) }
      ] },

    { id: 'v45_peizhen', a: [34, 62], era: 2000, rep: 1, cd: 3,
      if: function (S, p) { return cn(S, p) && pars().length > 0; },
      title: '陪父母看病|Taking Parents to the Doctor', icon: '🏥',
      t: '妈妈在电话里轻描淡写说最近头晕，挂号、排队、做检查、等报告，医院的流程对老人来说像走迷宫。|Mom mentions dizzy spells like it is nothing. Registration, queues, scans, waiting for results — the hospital is a maze for the elderly.',
      o: [
        { t: '请假全程陪诊|Take leave and go with her',
          run: R('你陪着跑了一整天，医生说没大碍，调理就行。妈妈嘴上说浪费你时间，手却一直攥着你的袖子。|A full day of queues later, the doctor said it was minor. Mom scolded you for wasting time while gripping your sleeve.', { par: 9, stress: 4, money: -800, happy: 3 }) },
        { t: '花钱请专业陪诊师|Hire a professional escort',
          run: R('陪诊师熟门熟路，半天搞定全部检查，还把医嘱整理成大字版发给你。钱花得值。|The escort knew every shortcut, finished by noon, and sent you the doctor notes in large print. Money well spent.', { money: -600, par: 4, stress: -3 }) },
        { t: '太忙了，让他们自己去|Too busy, let them go alone',
          run: RC(.5, '爸妈自己摸索着看完了病，回来还得意地教你怎么用自助机。|Your parents figured it out themselves and proudly taught you the self-service kiosk.', { par: 2, eq: 2 },
                     '他们在医院转了半天没挂上号，回家路上还摔了一跤，你接到电话心都揪起来了。|They wandered the hospital half a day, failed to register, and Dad tripped on the way home. Your heart sank at the call.', { par: -6, stress: 8, happy: -6 }) }
      ] },

    { id: 'v45_erhai', a: [28, 43], era: 2016,
      if: function (S, p) { return cn(S, p) && spouse() && kids().length >= 1 && kids().length <= 2; },
      title: '要不要再要一个|One More Child?', icon: '👶',
      t: '饭桌上，老人又提起了二胎：一个孩子太孤单，两个正好作伴。你们对视一眼，脑子里同时闪过房贷、学费和熬夜哄睡的画面。|At dinner the elders raise it again: one child is lonely, two make company. You exchange a look, both picturing the mortgage, tuition, and sleepless nights.',
      o: [
        { t: '要！给老大添个伴|Yes, a sibling for the first',
          run: function (c) {
            fx(c, { happy: 7, stress: 8, money: -5000, kids: 3 });
            if (c.p.g === 'f') c.add('health', -6); else c.add('stress', 3);
            return '新成员加入了这个家。老大第一次抱着弟弟妹妹时眼睛亮晶晶的，家里从此热闹翻倍，觉也少睡一半。|A new member joined the family. The eldest held the baby with shining eyes. Double the noise, half the sleep.';
          } },
        { t: '不要了，专注养好这一个|No, focus on the one we have',
          run: R('你们认真算了账，决定把时间和钱都投给现有的孩子。老人嘟囔了几天，慢慢也接受了。|You did the math and chose to invest everything in the child you have. The elders grumbled, then came around.', { happy: 4, stress: -4, par: -4, money: 1500 }) },
        { t: '先冻卵/存钱，过两年再说|Buy time and save up first', sub: '女性可考虑冻卵|Egg freezing for women',
          if: function (c) { return c.p.g === 'f'; },
          run: R('你去做了生育力评估，把选择权握在自己手里。打针的日子不好受，但心里踏实多了。|You got a fertility assessment and kept the choice in your own hands. The injections were rough, but you felt steadier.', { money: -6000, health: -3, stress: -3, eq: 3 }) },
        { t: '先把身体和钱包养好|Get healthier and richer first',
          run: R('你们报了健身房，也开始认真记账。生不生再说，至少状态一天天好起来。|You joined a gym and started budgeting seriously. Baby or not, life felt more in control.', { fit: 5, health: 4, stress: -3 }) }
      ] },

    { id: 'v45_yanchi', a: [50, 63], era: 2024,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '延迟退休|Retirement, Postponed', icon: '🕰️',
      t: '单位传达了新政策：退休年龄要往后延几年。茶水间里大家算着自己的年份，有人叹气，有人反而松了口气。|The workplace announces the new policy: retirement age moves back a few years. In the pantry everyone calculates their own year; some sigh, some look relieved.',
      o: [
        { t: '多干几年，多攒点养老金|Work longer, save more',
          run: R('你算了算，多缴几年养老金每月能多领不少，心态反而稳了，开始认真保养身体。|You did the math: extra contribution years mean a fatter pension. You settled down and started taking health seriously.', { money: 3000, health: 3, stress: 3 }) },
        { t: '申请弹性提前退|Apply for flexible early exit',
          run: RC(.55, '申请批了。你提前开启了钓鱼、种菜、接孙子的生活，朋友圈全是田园风光。|Approved. You started fishing, gardening, and grandkid duty early. Your feed turned pastoral.', { happy: 8, health: 4, money: -2000 },
                     '名额有限没批下来。你在工位上坐了很久，默默把退休倒计时牌子收进了抽屉。|Quota full, denied. You sat at your desk a long while and quietly put away the retirement countdown sign.', { happy: -6, stress: 5 }) },
        { t: '退而不休，返聘发挥余热|Retire, then come back as a consultant',
          run: R('你办了退休又被返聘，工资加养老金双份收入，就是开会时年轻人总喊你老师。|You retired and got rehired as a consultant, drawing salary plus pension. The juniors keep calling you teacher.', { money: 5000, fame: 3, stress: 3 }) }
      ] },

    { id: 'v45_fangdai', a: [26, 52], era: 2000, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '房贷月供日|Mortgage Day', icon: '🏠',
      t: '每月这一天，银行扣款短信准时到达。工资刚到账就少了一大截，你盯着余额，开始盘算这个月还能不能下馆子。|On this day every month, the bank debit text arrives on time. Your salary shrinks the moment it lands, and you calculate whether eating out is still possible.',
      o: [
        { t: '提前还一笔本金|Prepay some principal', sub: '无债一身轻|Debt-free feels light',
          if: function (c) { return rich(c, 8000); },
          run: R('你提前还了一大笔，利息省下不少，未来几年的月供都变轻了，走路都带风。|You prepaid a chunk, saved serious interest, and future payments got lighter. You walked taller.', { money: -12000, stress: -7, happy: 5 }) },
        { t: '勒紧裤腰带硬扛|Tighten the belt and endure',
          run: R('你把外卖换成自己做饭，把打车换成地铁。日子紧巴，但房子一天天更属于你了。|Takeout became home cooking, taxis became the subway. Tight months, but the flat became more yours each day.', { money: 1000, stress: 5, health: 3, happy: -3 }) },
        { t: '把闲置房间租出去|Rent out the spare room',
          run: RC(.6, '租客是个安静的考研学生，租金正好抵掉三分之一月供，相处得像家人。|Your tenant is a quiet exam-prep student; rent covers a third of the mortgage and you get along like family.', { money: 3500, stress: -4, eq: 3 },
                     '租客半夜开派对还拖欠房租，你折腾了两个月才把人请走，血压都上来了。|The tenant threw midnight parties and skipped rent. Two months to evict them, and your blood pressure noticed.', { stress: 8, happy: -5, money: -1000 }) }
      ] },

    { id: 'v45_yibao', a: [25, 78], era: 1998, rep: 1, cd: 4,
      if: function (S, p) { return cn(S, p); },
      title: '医保报销|The Insurance Reimbursement', icon: '🧾',
      t: '住院结算单打出来了，总费用看得人心惊。窗口工作人员说医保能报一部分，剩下的要走大病保险和二次报销。|The hospital bill is printed and the total makes your heart skip. The clerk says basic insurance covers part; the rest needs serious-illness cover and a second claim.',
      o: [
        { t: '把材料备齐，一分不少地报|File every claim, to the last cent',
          run: R('你跑了三趟窗口，补齐了所有单据，最后自付的钱比预想少了一大半，长舒一口气。|Three trips to the counter later, every document was in and your share was less than half of what you feared.', { money: 4000, stress: -5, eq: 3 }) },
        { t: '嫌麻烦，报个大概就行|Skip the hassle, claim the basics',
          run: R('你只报了最基础的部分，剩下的懒得折腾。钱是多花了，觉倒是睡得香。|You claimed only the basics and skipped the rest. More money spent, better sleep had.', { money: -1500, stress: -2, happy: 2 }) },
        { t: '研究异地就医备案|Sort out cross-city filing',
          run: R('你把异地备案、转诊证明全弄明白了，还写了份攻略发到家族群，亲戚们纷纷点赞收藏。|You figured out cross-city filing and referral proofs, then posted a guide to the family chat. Relatives saved it instantly.', { eq: 5, fame: 2, money: 2500, stress: 3 }) }
      ] },

    { id: 'v45_shebao', a: [24, 52], era: 1995, rep: 1, cd: 4,
      if: function (S, p) { return cn(S, p); },
      title: '社保断缴了|The Social Insurance Gap', icon: '📋',
      t: '换工作空档期，你突然想起社保断了一个月。买房摇号、落户积分、医保待遇全都盯着连续缴纳记录，你赶紧打开手机查。|Between jobs, you realize your social insurance lapsed for a month. Home-buying eligibility, settlement points, and medical cover all watch that continuity record.',
      o: [
        { t: '以灵活就业身份自己补缴|Pay it yourself as a flexible worker',
          run: R('你跑去社保局办了灵活就业参保，把断的那段补上。每月多一笔开支，但资格保住了。|You registered as a flexible worker and filled the gap. Extra monthly cost, eligibility saved.', { money: -2500, stress: -4, eq: 3 }) },
        { t: '催新公司尽快入职缴纳|Push the new employer to start fast',
          run: RC(.6, '新公司提前帮你办了入职，社保无缝衔接，你请HR喝了杯奶茶。|The new company onboarded you early and coverage continued seamlessly. You bought HR a bubble tea.', { stress: -5, happy: 4, eq: 3 },
                     '流程拖了又拖，还是断了一个月，你看着记录叹气，只能以后慢慢补年限。|Paperwork dragged and the gap stayed. You sighed at the record and accepted making up years later.', { stress: 6, happy: -4 }) },
        { t: '断就断吧，车到山前必有路|Let it lapse, future me will cope',
          run: R('你把这事抛到脑后。直到后来想摇号买房时，才想起当年这个小小的断点。|You forgot about it, until the day you wanted to enter the housing lottery and remembered that little gap.', { stress: -2, happy: 2, karma: -2 }) }
      ] },

    { id: 'v45_baitan', a: [24, 52], era: 2000, rep: 1, cd: 3,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '下班摆摊|The After-Work Stall', icon: '🌃',
      t: '同事下班摆摊卖柠檬茶，月入居然赶上工资。你心动了：副业搞起来，万一哪天被优化了也不慌。|A coworker sells lemon tea after work and nearly matches her salary. You are tempted: a side hustle means layoffs hurt less.',
      o: [
        { t: '支个小摊卖手作/小吃|Set up a small stall',
          run: RC(.55, '你的摊子成了夜市小网红，排队的人能拐个弯，副业收入第一次超过了主业。|Your stall became a night-market mini sensation, with queues around the corner. Side income beat the day job.', { money: 6000, happy: 7, fame: 3, health: -3 },
                     '城管来了三次，雨下了五天，你的小摊在亏了本钱后默默收场。|Inspectors came three times, rain fell five days, and the stall folded at a loss.', { money: -2000, stress: 5, happy: -4 }) },
        { t: '线上接单做兼职|Freelance online instead',
          run: R('你晚上接设计/写作/翻译的单子，客户慢慢稳定下来，时薪比加班费高多了。|You took evening design, writing, or translation gigs. Clients stabilized, and the hourly rate beat overtime pay.', { money: 4500, smarts: 3, health: -3, stress: 3 }) },
        { t: '算了，下班就该躺平|Forget it, evenings are for resting',
          run: R('你决定把下班时间还给自己：做饭、散步、追剧。钱没多赚，人倒是活过来了。|You reclaimed your evenings for cooking, walks, and shows. No extra money, but you felt human again.', { happy: 6, health: 4, stress: -5 }) }
      ] },

    { id: 'v45_zhibo', a: [22, 46], era: 2016, rep: 1, cd: 3,
      if: function (S, p) { return cn(S, p); },
      title: '直播带货风口|The Livestream Gold Rush', icon: '📱',
      t: '老家的表弟直播卖脐橙火了，一晚上卖空了全村的果园。他打电话喊你一起干：你口才好，来当主播，佣金对半分。|Your cousin back home went viral selling oranges, clearing the whole village orchard in a night. He calls you to co-host and split the commission.',
      o: [
        { t: '下场当主播，拼一把|Get on camera and hustle',
          run: RC(.5, '你对着镜头喊家人们喊出了感情，直播间人数蹭蹭涨，家乡的土特产卖到了全国。|You shouted family at the camera with real feeling, viewers surged, and hometown goods shipped nationwide.', { money: 9000, fame: 8, stress: 6, health: -3 },
                     '你播了三个月，观看人数常年在个位数，还被熟人截图发到同学群。|Three months of streaming to single-digit viewers, and an acquaintance screenshotted it into the class chat.', { happy: -6, stress: 5, money: -1500 }) },
        { t: '只做幕后选品和运营|Stay behind the scenes',
          run: R('你负责选品、谈供应链、盯售后，表弟负责喊麦。分工明确，赚得踏实。|You handled sourcing, supply chains, and after-sales while he performed. Clear roles, steady money.', { money: 5000, eq: 5, stress: 3 }) },
        { t: '婉拒，风口不是谁都能站|Decline, not every wave is yours',
          run: R('你看着表弟起起落落，庆幸自己没把积蓄压进去。有些热闹，看看就好。|You watched your cousin ride the ups and downs, glad your savings stayed out of it. Some shows are for watching.', { stress: -3, eq: 3, happy: 2 }) }
      ] },

    { id: 'v45_xiancheng', a: [22, 33], era: 2000,
      if: function (S, p) { return cn(S, p); },
      title: '县城还是大城市|Small Town or Big City', icon: '🚄',
      t: '大城市的offer和老家县城的编制同时摆在面前：一个是星辰大海和合租单间，一个是爸妈的热饭和一眼望到头。|Two offers sit before you: the big city with its vast possibilities and shared rentals, or a secure post back home with hot meals and a predictable life.',
      o: [
        { t: '去大城市闯|Chase the big city',
          run: RC(.55, '你在大城市站稳了脚跟，工资翻了几番，过年回家成了亲戚口中的别人家孩子。|You found your footing, multiplied your salary, and became the relatives example of success.', { money: 7000, eq: 5, stress: 6, par: -3 },
                     '大城市的房租和内卷把你磨得没了脾气，三年后你拖着行李箱回了老家。|Rent and rat-race wore you down. Three years later you dragged your suitcase home.', { happy: -6, stress: 7, eq: 4 }) },
        { t: '回县城，陪爸妈|Go home, be near your parents',
          run: R('你在县城安顿下来，下班能回家吃饭，周末陪爸妈赶集。日子平淡，心里安稳。|You settled in the county town, home for dinner after work, market trips with parents on weekends. Plain, but peaceful.', { happy: 6, par: 8, stress: -5, money: -1000 }) },
        { t: '先去大城市攒几年再回来|Earn in the city, return later',
          run: R('你给自己定了五年之约：攒够首付和经验就回家。目标明确，苦也吃得有盼头。|You set a five-year plan: save a down payment and experience, then return. A clear goal made the grind bearable.', { money: 5000, stress: 4, eq: 4 }) }
      ] },

    { id: 'v45_huixiang', a: [28, 46], era: 2010,
      if: function (S, p) { return cn(S, p) && !!p.job && (p.tier === undefined || p.tier <= 3); },
      title: '回乡发展|Going Back to Build Something', icon: '🌾',
      t: '老家县里出台了人才引进政策，镇长亲自打电话：回来吧，家乡需要你，补贴、场地都给你安排。|Your home county rolled out a talent policy and the mayor called personally: come back, subsidies and workspace are ready.',
      o: [
        { t: '辞职回乡创业|Quit and start up back home',
          run: RC(.5, '你把大城市的经验带回家乡，项目做得风生水起，还带动了十几个老乡就业。|You brought big-city know-how home, the project thrived, and a dozen locals got jobs.', { money: 8000, fame: 6, happy: 7, par: 6 },
                     '理想很丰满，供应链和客流却跟不上，项目撑了一年多还是关了，你重新找工作。|The vision was grand, but supply chains and foot traffic lagged. The venture folded after a year.', { money: -7000, stress: 8, happy: -6 }) },
        { t: '先兼职顾问，探探路|Advise part-time first',
          run: R('你每月回乡几天做顾问，既不耽误主业，又摸清了家乡的底，退路多了一条。|You returned a few days a month as an advisor, keeping the day job while learning the terrain. One more parachute.', { money: 3000, eq: 4, par: 4, stress: 3 }) },
        { t: '婉拒，根已经扎在城市|Decline, your roots are urban now',
          run: R('你谢过镇长的好意。孩子在这边上学，朋友在这边，你的生活早已在这里展开。|You thanked the mayor. Your kid schools here, your friends are here, your life has unfolded here.', { stress: -2, par: -3, happy: 3 }) }
      ] },

    { id: 'v45_jiwa', a: [30, 49], era: 2000, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p) && kids().length >= 1; },
      title: '鸡娃与补习班|The Tutoring Arms Race', icon: '🐣',
      t: '家长群里又在晒娃的奖状，邻居家孩子报了五门课外班。你看看自家娃正对着动画片傻乐，心里开始发慌。|The parents chat is full of other kids awards; the neighbor child takes five extracurriculars. Yours is giggling at cartoons, and panic creeps in.',
      o: [
        { t: '报班！不能输在起跑线|Enroll, no falling behind', sub: '钱包在哭|Wallet weeps',
          if: function (c) { return rich(c, 2000); },
          run: RC(.55, '孩子在奥数班居然找到了乐趣，成绩稳步上升，你在家长会上腰杆都直了。|Your kid actually enjoyed math olympiad class and grades climbed. You sat straighter at parent meetings.', { money: -6000, kids: 2, stress: 4, happy: 4 },
                     '孩子在补习班门口哭着不肯进去，亲子关系降到冰点，你开始怀疑自己图什么。|Your kid cried at the tutoring center door and refused to enter. You wondered what this was all for.', { money: -6000, kids: -7, stress: 7, happy: -5 }) },
        { t: '只报一门孩子喜欢的|One class, the one they love',
          run: R('你让孩子自己选，他选了画画。画得不算好，但每周都盼着去，眼睛里有光。|You let your kid choose; painting won. Not brilliant, but eagerly awaited every week, eyes shining.', { money: -2000, kids: 6, happy: 5 }) },
        { t: '不鸡娃，鸡自己|Skip the race, improve yourself',
          run: R('你把报班的钱拿去考证和健身，孩子看着你自律的样子，写作业居然也主动了。|You spent the tutoring money on your own certification and fitness. Watching you, your kid started homework unprompted.', { smarts: 4, fit: 4, kids: 5, stress: -3 }) }
      ] },

    { id: 'v45_tijian', a: [30, 72], era: 1990, rep: 1, cd: 3,
      title: '年度体检报告|The Annual Checkup Report', icon: '🩺',
      t: '体检报告出来了，箭头比去年多了两个：脂肪肝、尿酸高、颈椎曲度变直。医生推了推眼镜：再不注意，下次就不是提醒了。|The checkup report has two more arrows than last year: fatty liver, high uric acid, a straightened neck curve. The doctor warns you to take it seriously.',
      o: [
        { t: '认真整改：运动加忌口|Reform: exercise and diet',
          run: R('你戒了夜宵和奶茶，每周跑三次步。半年后复查，箭头少了一半，裤腰也松了。|You quit late-night snacks and bubble tea, ran three times a week. Six months later half the arrows were gone.', { health: 8, fit: 6, happy: 3, stress: 2 }) },
        { t: '买一堆保健品压压惊|Buy supplements for peace of mind',
          run: R('你的桌上摆满了鱼油和维生素，饭照样吃，夜照样熬，主打一个心理安慰。|Your desk filled with fish oil and vitamins while habits stayed put. Purely psychological comfort.', { money: -1200, happy: 2, health: -2 }) },
        { t: '报告塞进抽屉，眼不见为净|Drawer it and forget it',
          run: RC(.5, '一年过去居然没什么事，你逢人就说体检都是吓唬人的。|A year passed without incident, and you told everyone checkups are just scare tactics.', { happy: 3, stress: -3 },
                     '年底你因为胆结石疼进了急诊，医生翻着你去年的报告直摇头。|By year end gallstones sent you to the ER, and the doctor shook his head at last years report.', { health: -10, money: -3000, stress: 6 }) }
      ] },

    { id: 'v45_cuihun', a: [26, 39], era: 1990, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p) && !spouse() && pars().length > 0; },
      title: '父母催婚|The Marriage Nagging', icon: '📞',
      t: '视频电话里，妈妈把镜头转向邻居家的婚纱照：人家比你小两岁，孩子都会打酱油了。你今年到底有没有情况？|On the video call, Mom pans to the neighbors wedding photo: two years younger than you, kid already running errands. So, any news this year?',
      o: [
        { t: '认真去相几次亲|Seriously go on a few dates',
          run: RC(.45, '第三个相亲对象居然聊得很投机，你们从火锅聊到人生，故事好像开始了。|The third date clicked, conversation flowing from hotpot to life itself. A story seemed to begin.', { happy: 7, par: 6, eq: 3 },
                     '相亲对象全程查户口，还问你工资卡上交吗。你回家路上买了杯奶茶压惊。|The date interrogated you like a census and asked if your salary card gets handed over. Bubble tea on the way home.', { happy: -4, stress: 4, par: 2 }) },
        { t: '和爸妈开诚布公谈一次|Have an honest talk with them',
          run: R('你把自己的规划和想法摊开讲，爸妈沉默了很久，最后说：行，你过得好就行。|You laid out your plans honestly. After a long silence they said: fine, as long as you are doing well.', { par: 6, eq: 5, stress: -4 }) },
        { t: '装忙，拖字诀|Pretend to be swamped and stall',
          run: R('你每次都说项目忙、要加班。拖得了一时，拖不过年夜饭，饭桌上七大姑八大姨轮番上阵。|Work is busy, always. It works until New Year dinner, when every aunt takes a turn.', { stress: 5, par: -4, happy: -2 }) }
      ] },

    { id: 'v45_fenzi', a: [24, 56], era: 1990, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p); },
      title: '份子钱|The Red-Envelope Season', icon: '🧧',
      t: '这个月收到了四张请柬：两个婚礼、一个满月酒、一个乔迁宴。工资还没捂热，份子钱先排上了队。|Four invitations this month: two weddings, a baby shower, a housewarming. Your salary barely landed before the red envelopes lined up.',
      o: [
        { t: '都去，礼到人到|Attend all, gift and presence',
          run: R('你连赶四场，笑得脸都僵了，但老朋友们聚在一起的热闹，千金不换。|Four events back to back, cheeks sore from smiling, but old friends together is priceless.', { money: -2500, happy: 6, eq: 4, health: -2 }) },
        { t: '挑最亲的去，其余发红包|Go to the closest, send money to the rest',
          run: R('你只去了发小的婚礼，其余的发了红包加祝福。钱包和交情都保住了大半。|You attended only your childhood friends wedding and sent envelopes to the rest. Wallet and friendships mostly intact.', { money: -1200, eq: 4, stress: -2 }) },
        { t: '装死，一个都不回|Play dead, answer none',
          run: R('你假装没看见消息。省是省了，就是后来同学群里聊起你，大家语气都有点微妙。|You pretended not to see. Money saved, but later mentions of you in the group chat carried a subtle tone.', { money: 500, karma: -4, happy: -3 }) }
      ] },

    { id: 'v45_juhui', a: [28, 56], era: 1995, rep: 1, cd: 3,
      if: function (S, p) { return cn(S, p); },
      title: '同学聚会|The Class Reunion', icon: '🍻',
      t: '毕业多年的同学聚会定在周末。群里已经有人晒车晒房，你看看自己的近况，犹豫要不要去。|The reunion is this weekend. The chat already has cars and houses on display; you look at your own situation and hesitate.',
      o: [
        { t: '去，见见老同学|Go, see old friends',
          run: RC(.6, '酒过三巡，当年的糗事被翻出来笑成一团，什么车房都比不上那段青春。|Three rounds in, old embarrassments had everyone howling. No car or house beats that youth.', { happy: 8, eq: 4, money: -600 },
                     '饭局变成了大型炫耀现场，你全程陪笑，回家路上越想越不是滋味。|Dinner turned into a bragging contest. You smiled through it and felt worse on the way home.', { happy: -6, stress: 4, money: -600 }) },
        { t: '不去，在家陪家人|Skip it, stay with family',
          run: R('你陪家人吃了顿火锅，看了场电影。朋友圈里的聚会照片，你点个赞就划过去了。|Hotpot and a movie with family. You liked the reunion photos and scrolled on.', { happy: 4, par: 3, stress: -3 }) },
        { t: '去，但主动组织小范围的|Go, but organize a small circle',
          run: R('你只约了当年最铁的几个，找了家小馆子。聊的都是真心话，散场时约好明年还聚。|You gathered only the closest few at a small eatery. Real talk only, and a promise to meet again next year.', { happy: 7, eq: 5, money: -800 }) }
      ] },

    { id: 'v45_xiufang', a: [32, 62], era: 1990,
      if: function (S, p) { return cn(S, p) && pars().length > 0; },
      title: '老家修房|Fixing the Old House', icon: '🧱',
      t: '老家的房子漏雨了，墙皮大片脱落。爸妈说凑合住，你看着发霉的墙角，心里不是滋味。|The old house back home leaks, plaster peeling in sheets. Your parents say it is fine; you stare at the moldy corner and feel otherwise.',
      o: [
        { t: '出钱大修，装上暖气和热水|Fund a full renovation',
          if: function (c) { return rich(c, 5000); },
          run: R('房子翻修一新，冬天有暖气，洗澡有热水。爸妈逢人就夸，村里人都来参观。|Renovated with heating and hot water. Your parents bragged to everyone; half the village came to tour it.', { money: -10000, par: 10, happy: 6, fame: 2 }) },
        { t: '小修小补，先把漏堵上|Patch the leaks for now',
          run: R('你请师傅补了屋顶刷了墙，花钱不多，爸妈住得舒坦多了。|You patched the roof and repainted. Modest cost, much comfier parents.', { money: -2500, par: 6, happy: 3 }) },
        { t: '接爸妈来城里住|Move them to the city with you',
          run: RC(.5, '爸妈在城里住下了，每天去公园下棋跳舞，比在老家还自在。|They settled into city life, chess and square dancing in the park daily, happier than back home.', { par: 8, happy: 5, money: -3000 },
                     '爸妈住不惯楼房，惦记老家的菜园和老邻居，住了两个月又回去了。|They missed the garden and old neighbors, and moved back after two months.', { par: 2, stress: 4, money: -2000 }) }
      ] },

    { id: 'v45_shiye', a: [24, 56], era: 1999, rep: 1, cd: 3,
      if: function (S, p) { return cn(S, p) && !p.job; },
      title: '失业金申领|Claiming Unemployment Benefits', icon: '📄',
      t: '离职证明到手了。朋友提醒你：交了这么多年失业保险，该领的失业金别忘了领，苍蝇腿也是肉。|Your separation papers are in hand. A friend reminds you: years of unemployment insurance paid, do not leave the benefits unclaimed.',
      o: [
        { t: '按流程申领，补贴家用|Claim it by the book',
          run: R('你在线上办完了申领，每月多一笔进账，找工作时心态都稳了不少。|You filed online and a monthly payment started arriving. Job hunting felt far less desperate.', { money: 3500, stress: -6, eq: 3 }) },
        { t: '嫌丢人，不领了|Too embarrassed to claim',
          run: R('你觉得领失业金没面子，硬撑着刷信用卡。月底看着账单，你开始后悔。|Pride kept you from claiming; the credit card did the heavy lifting. The month-end bill brought regret.', { money: -2000, stress: 6, happy: -4 }) },
        { t: '领着失业金去学新技能|Use the time to retrain',
          run: R('你报了个培训班，边领补贴边学新本事。结业那天，新offer也一起到了。|You enrolled in training while benefits covered basics. On graduation day, a new offer arrived too.', { money: 2000, smarts: 6, happy: 5 }) }
      ] },

    { id: 'v45_gongjijin', a: [26, 56], era: 1999, rep: 1, cd: 4,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '公积金提取|Tapping the Housing Fund', icon: '🏦',
      t: '公积金账户里攒了不少钱，租房、装修、还贷都能提取。同事们都在研究怎么把这笔沉睡的钱用活。|Your housing fund balance has grown; rent, renovation, and loan payments can all draw on it. Coworkers are studying how to wake that sleeping money.',
      o: [
        { t: '提取出来还房贷|Withdraw to pay the mortgage',
          run: R('你把公积金提出来冲抵月供，现金流一下子松快了，月底还能存下一点。|You drew the fund against the mortgage; cash flow loosened and month-end savings reappeared.', { money: 5000, stress: -5, happy: 3 }) },
        { t: '留着将来贷款买房用|Save it for a future home loan',
          run: R('你忍住没动这笔钱，就等将来用公积金贷款，利率比商贷低一大截。|You left it untouched, saving for a fund loan later at a far lower rate than commercial loans.', { eq: 3, stress: 2, happy: 2 }) },
        { t: '提取出来给家里装修|Withdraw for a home renovation',
          run: R('老房子翻新了厨房和卫生间，每天做饭洗澡都像住新家，幸福感拉满。|New kitchen and bathroom made daily life feel brand new. Happiness, maxed.', { money: -4000, happy: 7, love: 4 }) }
      ] },

    { id: 'v45_luohu', a: [24, 46], era: 2010,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '积分落户|Points-Based Settlement', icon: '🪪',
      t: '大城市的积分落户窗口开了：学历、社保年限、纳税、发明专利，一项项算分。你离分数线就差那么一点。|The points-based settlement window opened: education, insurance years, taxes, patents, all scored. You are just shy of the line.',
      o: [
        { t: '考证加分，拼一把|Earn points with a certificate',
          run: RC(.6, '证书到手，积分够了！落户公示名单上有你的名字，你在异乡终于有了根。|Certificate in hand, points enough. Your name made the settlement list; you finally had roots in this city.', { happy: 9, smarts: 4, stress: 4 },
                     '考试差了几分，积分还是不够。你看着分数线叹气，明年再战。|A few points short on the exam, still under the line. Sigh, and try again next year.', { happy: -5, stress: 5, smarts: 3 }) },
        { t: '慢慢熬年限|Grind out the years slowly',
          run: R('你决定靠社保年限慢慢攒分，不急不躁。日子照常过，分数一年年往上涨。|You chose to accumulate points through insurance years, unhurried. Life went on, score rising yearly.', { stress: -3, eq: 3, happy: 2 }) },
        { t: '不落户了，户口在老家也挺好|Skip it, hometown registration is fine',
          run: R('你算了算老家户口的宅基地和分红，觉得也不亏。城市是打拼的地方，老家是退路。|You counted the homestead and dividends tied to hometown registration. Not a bad deal; the city is for striving, home is the fallback.', { happy: 3, par: 4, stress: -3 }) }
      ] },

    { id: 'v45_ruxue', a: [28, 46], era: 2014,
      if: function (S, p) { return cn(S, p) && kids().length >= 1; },
      title: '子女积分入学|Points-Based School Enrollment', icon: '🎒',
      t: '孩子到了入学年龄，外来务工子女要靠积分排队：居住证、社保、租房备案，材料摞起来有半尺厚。|Your child reached school age; migrant kids queue by points: residence permit, insurance, rental filing, a stack of documents half a foot thick.',
      o: [
        { t: '把材料备到极致，冲公办|Perfect the paperwork, aim public',
          run: RC(.65, '积分够了，孩子进了家门口的公办小学。开学那天你比孩子还紧张。|Points enough; your kid entered the neighborhood public school. You were more nervous than the child.', { happy: 8, kids: 5, stress: 4 },
                     '差了零点几分被刷下来，你连夜跑了三所民办学校，总算有着落。|Missed by a fraction of a point. You sprinted between three private schools in a night to secure a seat.', { stress: 8, money: -4000, happy: -4 }) },
        { t: '直接报民办，省心|Go private, save the stress',
          if: function (c) { return rich(c, 4000); },
          run: R('民办学校设施好、老师负责，就是学费贵。你咬咬牙，图个安心。|The private school had great facilities and caring teachers, at a price. You paid for peace of mind.', { money: -8000, kids: 4, stress: -4 }) },
        { t: '送回老家读书，爷爷奶奶带|Send the kid home to grandparents',
          run: R('孩子回老家上学，你每月打钱、每周视频。每次挂电话，你都要缓好一会儿。|Your kid schooled back home with grandparents; you sent money monthly and video-called weekly, needing a moment after each call.', { money: 2000, kids: -6, happy: -5, par: 4 }) }
      ] },

    { id: 'v45_yanglaojin', a: [58, 76], era: 1995,
      if: function (S, p) { return cn(S, p); },
      title: '养老金到账|Pension Day', icon: '🌅',
      t: '退休手续办完了，第一笔养老金到账。你算了算每月能领多少，又看看物价，心里有了底，也有了新的盘算。|Retirement paperwork done, first pension payment landed. You calculated the monthly amount against prices and started planning anew.',
      o: [
        { t: '精打细算，安稳养老|Budget carefully, age in peace',
          run: R('你把开支安排得明明白白，每月还能存下一点。广场舞、太极拳，日子过得有滋有味。|You budgeted everything neatly and still saved a bit monthly. Square dancing and tai chi filled the days.', { happy: 7, health: 4, stress: -6 }) },
        { t: '拿出一部分支持儿女|Help the children out',
          run: R('你悄悄给儿女转了钱，帮他们还房贷。嘴上说不用还，心里盼着他们过得轻松点。|You quietly transferred money toward their mortgage, saying no repayment needed, hoping their life got lighter.', { money: -6000, kids: 8, happy: 5 }) },
        { t: '报个老年大学，圆年轻时的梦|Enroll in senior university',
          run: R('你报了书法和摄影课，年轻时没时间学的，现在一样样补回来，还交了一群新朋友。|Calligraphy and photography classes, dreams deferred from youth, now reclaimed with a new circle of friends.', { smarts: 5, happy: 8, eq: 4, money: -800 }) }
      ] },

    { id: 'v45_caiyuan', a: [28, 56], era: 2000, bad: 1,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '裁员补偿谈判|The Layoff Negotiation', icon: '⚖️',
      t: 'HR把你请进小会议室，桌上放着解除劳动合同的协议：补偿按N算，今天签还有额外奖励。你手心全是汗。|HR invites you into a small room; a termination agreement waits, compensation at the basic formula, bonus if you sign today. Your palms sweat.',
      o: [
        { t: '据理力争，争取N加1|Hold out for the better package',
          run: RC(.6, '你搬出劳动法和自己的绩效记录，谈判拉锯三天，最终拿到了满意的补偿。|You cited labor law and your performance record; three days of haggling won a fair package.', { money: 12000, eq: 6, stress: 6 },
                     '公司态度强硬，你耗不起时间和精力，最后按原方案签了，心里堵得慌。|The company would not budge and you could not afford the fight. You signed the original deal, chest tight.', { money: 6000, stress: 7, happy: -6 }) },
        { t: '爽快签字，拿钱走人|Sign fast, take the money',
          run: R('你二话不说签了字，抱着纸箱走出大楼，阳光刺眼。先休息一个月再说。|You signed without a word and carried your box into blinding sunlight. A month of rest first.', { money: 7000, stress: -3, happy: 2 }) },
        { t: '申请调岗，留下来|Ask for a transfer instead',
          run: RC(.45, '你转到了另一个部门，虽然边缘，但保住了工作和社保，慢慢再图发展。|You transferred to a peripheral department, keeping job and insurance, plotting a comeback slowly.', { stress: 4, eq: 4, happy: 2 },
                     '调岗申请被拒，你还是得走。好在多争取到了一点补偿，不算白谈。|Transfer denied; you still had to go, though the talks squeezed out a bit more compensation.', { money: 8000, stress: 6, happy: -4 }) }
      ] },

    { id: 'v45_zhangzu', a: [22, 46], era: 1990, rep: 1, cd: 3,
      title: '房东涨租|The Rent Hike', icon: '🔑',
      t: '房东发来消息：下个月房租涨两成，不接受就搬走。你看看满屋子的东西，搬家两个字想想就头疼。|The landlord texts: rent up twenty percent next month, or move out. You look at your stuff and dread the very word moving.',
      o: [
        { t: '和房东谈判，签长约锁价|Negotiate a long lease to lock the price',
          run: RC(.6, '你提出签两年长约、按时交租，房东想了想同意了，涨幅砍掉一半。|You offered a two-year lease with punctual rent; the landlord agreed and halved the hike.', { money: -1500, eq: 5, stress: -3 },
                     '房东油盐不进，还说爱租不租。你憋着一肚子气开始看房。|The landlord would not budge: take it or leave it. You started house-hunting, fuming.', { stress: 6, happy: -4 }) },
        { t: '搬！找个更便宜的|Move somewhere cheaper',
          run: R('你搬到了远一点的小区，房租省了一截，就是通勤多了四十分钟，闹钟提前了。|You moved farther out, rent dropped, commute grew by forty minutes, alarm moved earlier.', { money: 2500, stress: 4, health: -2 }) },
        { t: '咬牙接受，懒得折腾|Swallow it, moving is worse',
          run: R('你接受了涨价，把外卖预算砍了砍。安稳，有时候就是贵一点。|You accepted and trimmed the takeout budget. Stability sometimes costs extra.', { money: -3000, stress: 3, happy: -2 }) }
      ] },

    { id: 'v45_tongqin', a: [23, 51], era: 2005, rep: 1, cd: 3,
      if: function (S, p) { return !!p.job; },
      title: '通勤两小时|The Two-Hour Commute', icon: '🚇',
      t: '你的通勤单程两小时：公交、地铁、再步行。早高峰的地铁像沙丁鱼罐头，你的灵魂每天在路上先下班一次。|Your commute is two hours each way: bus, subway, then walking. Rush-hour trains are sardine cans; your soul clocks out on the road daily.',
      o: [
        { t: '搬到公司附近，贵也认了|Move near work, pay the premium',
          run: R('房租贵了一截，但每天多睡一小时，下班还能去健身房。生活质量肉眼可见地回来了。|Rent jumped, but an extra hour of sleep and evening gym time brought your quality of life back.', { money: -5000, health: 6, happy: 6, stress: -5 }) },
        { t: '把通勤变成学习时间|Turn commute into study time',
          run: R('你在地铁上听课、背单词、刷题，两年下来居然考下了两个证。|You listened to lectures and drilled vocabulary on the train, earning two certificates in two years.', { smarts: 7, stress: 2, happy: 3 }) },
        { t: '申请远程办公|Ask to work remotely',
          run: RC(.5, '老板批了每周两天居家，你的幸福感直接拉满，猫都胖了。|Approved for two remote days a week. Happiness maxed; even the cat gained weight.', { happy: 8, stress: -6, health: 3 },
                     '老板说团队协作需要面对面，申请被拒。你继续在地铁里当沙丁鱼。|The boss insisted on face-to-face teamwork. Denied; sardine life continues.', { stress: 5, happy: -4 }) }
      ] },

    { id: 'v45_shouji', a: [16, 46], era: 2012, rep: 1, cd: 3,
      title: '手机成瘾|Phone Addiction', icon: '📵',
      t: '屏幕使用时间报告弹出来：日均七小时。短视频一刷就到半夜，眼睛干、脖子酸，书买回来塑封都没拆。|The screen-time report pops up: seven hours a day. Short videos eat the night, eyes dry, neck sore, books still shrink-wrapped.',
      o: [
        { t: '给自己定规矩，睡前关机|Set rules, phone off before bed',
          run: R('你把充电器挪到客厅，睡前看半小时书。坚持一个月，睡眠和皮肤都变好了。|Charger moved to the living room, half an hour of reading before bed. A month later, sleep and skin both improved.', { health: 6, smarts: 4, stress: -4, happy: 3 }) },
        { t: '卸载短视频，只留工具软件|Delete the feeds, keep the tools',
          run: RC(.55, '前三天手痒得不行，一周后你发现时间多得用不完，开始学做饭和跑步。|Three itchy days, then time overflowed; you took up cooking and running.', { fit: 5, happy: 6, eq: 3 },
                     '你卸载了又装回来，还多下了两个新平台，刷得比以前更起劲。|You deleted, reinstalled, and added two new platforms. Scrolling harder than ever.', { happy: -3, health: -3, stress: 3 }) },
        { t: '刷就刷吧，快乐最重要|Scroll on, joy matters most',
          run: R('你说服自己这是解压。快乐是真快乐，就是第二天开会时眼皮直打架。|You call it stress relief. The joy is real; so is nodding off in meetings.', { happy: 4, health: -4, stress: 2 }) }
      ] },

    { id: 'v45_jiaoshouji', a: [25, 56], era: 2014,
      if: function (S, p) { return cn(S, p) && pars().length > 0; },
      title: '教父母用智能手机|Teaching Parents the Smartphone', icon: '👴',
      t: '爸爸拿着新手机来找你：这个扫码怎么弄？挂号怎么挂？他把每个图标都记在小本子上，字写得工工整整。|Dad brings his new phone: how does QR payment work, how do I book a doctor? He writes every icon in a little notebook, in neat handwriting.',
      o: [
        { t: '耐心教，还做了大字版说明书|Teach patiently, make a large-print guide',
          run: R('你把常用操作做成大字版图解贴在冰箱上。一个月后，妈妈已经会自己团购和视频了。|You made large-print step guides for the fridge. A month later Mom group-buys and video-calls on her own.', { par: 9, eq: 5, happy: 5 }) },
        { t: '给他们开通亲情付，你来把关|Set up family payment with your oversight',
          run: R('你绑定了亲情账户，设好限额，爸妈买东西方便，你也能防着诈骗。|You linked a family account with limits: convenient for them, scam-proofed by you.', { par: 6, stress: -3, money: -1000 }) },
        { t: '没耐心，吼了两句|Snap at them impatiently',
          run: R('你说了句这么简单都不会，爸爸默默收起手机和小本子。那天晚上你越想越难受。|You snapped that it was simple; Dad quietly put away the phone and notebook. It haunted you all night.', { par: -7, happy: -6, karma: -3 }) }
      ] },

    { id: 'v45_qiangpiao', a: [20, 61], era: 2012, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p); },
      title: '春节抢票|The Spring Festival Ticket War', icon: '🎫',
      t: '春运抢票大战打响：开售即候补，候补排到几百位。妈妈已经在电话里问你几号到家，腊肉都熏好了。|The Spring Festival ticket war begins: sold out instantly, waitlist in the hundreds. Mom already asks your arrival date; the cured pork is ready.',
      o: [
        { t: '多渠道蹲守，捡漏成功|Stalk every channel for returns',
          run: RC(.6, '凌晨三点候补兑现成功！你抱着手机在床上打滚，回家有票了。|At 3 a.m. the waitlist cleared. You rolled around in bed hugging the phone. Homeward bound.', { happy: 8, par: 5, stress: 3, health: -2 },
                     '蹲了半个月还是没票，你只能买了站票加中转，春运的苦一次吃个够。|Half a month of stalking failed; standing ticket plus transfers it was. The full Spring Festival experience.', { stress: 7, health: -4, happy: -3 }) },
        { t: '提前请假，错峰回家|Take leave early, beat the rush',
          run: R('你提前一周回家，车厢空荡荡，还能帮爸妈置办年货。年味，从错峰开始。|You went home a week early to an empty carriage and helped with New Year shopping. The festive mood started early.', { happy: 6, par: 7, money: -800 }) },
        { t: '今年不回了，云过年|Skip it, celebrate by video',
          run: R('你在出租屋里煮了速冻饺子，和爸妈视频拜年。屏幕那头热闹，这头安静得有点过分。|Frozen dumplings in the rental, video greetings to parents. Lively on their side, too quiet on yours.', { money: 1000, happy: -6, par: -5, stress: -2 }) }
      ] },

    { id: 'v45_nianzhong', a: [24, 56], era: 2000, rep: 1, cd: 2,
      if: function (S, p) { return cn(S, p) && !!p.job; },
      title: '年终奖|The Year-End Bonus', icon: '🧧',
      t: '年终奖到账了，数字比去年厚实。购物车里躺了半年的东西在向你招手，房贷和存款也在向你招手。|The year-end bonus landed, thicker than last year. The cart items from six months ago beckon; so do the mortgage and savings.',
      o: [
        { t: '存起来，雷打不动|Save it, no exceptions',
          run: R('你把奖金转进定期账户，看着存款数字涨了一截，心里比花掉还踏实。|You moved it into a term deposit. Watching savings grow felt better than spending.', { money: 6000, stress: -5, happy: 4 }) },
        { t: '奖励自己和家人|Treat yourself and family',
          run: R('你给爸妈换了新手机，给自己买了心仪已久的东西，还请全家吃了顿大餐。钱花在刀刃和笑容上。|New phones for parents, a long-wanted gift for yourself, a family feast. Money spent on smiles.', { money: -3500, happy: 9, par: 6 }) },
        { t: '拿去投资，搏一搏|Invest it and take a shot',
          run: RC(.5, '你买的基金涨势不错，奖金生了小奖金，你开始认真研究理财。|Your fund climbed nicely, bonus breeding baby bonus. You started studying investing seriously.', { money: 9000, smarts: 3, happy: 5 },
                     '市场回调，你的奖金缩水了两成。过年饭桌上你对这个话题保持沉默。|A market pullback shrank it by a fifth. At New Year dinner you stayed silent on the topic.', { money: -2500, stress: 5, happy: -4 }) }
      ] },

    { id: 'v45_tiaocao', a: [24, 46], era: 2000, rep: 1, cd: 3,
      if: function (S, p) { return !!p.job; },
      title: '跳槽涨薪谈判|The Job-Hop Negotiation', icon: '💼',
      t: '猎头带来一个offer，薪资涨幅可观。你拿着它去找老板谈，老板把茶杯放下：你先说说你的想法。|A headhunter brings an offer with a hefty raise. You take it to your boss, who sets down the teacup: tell me what you are thinking.',
      o: [
        { t: '跳！去新平台闯一闯|Jump to the new platform',
          run: RC(.65, '新公司平台更大，你的项目上了行业大会，薪资和眼界一起涨。|Bigger platform, your project hit an industry conference, salary and horizons rose together.', { money: 10000, fame: 4, stress: 5, eq: 3 },
                     '新公司水土不服，试用期就赶上组织调整，你又开始更新简历。|The new place was a bad fit and restructuring hit during probation. Resume updating again.', { stress: 8, happy: -6, money: -2000 }) },
        { t: '用offer谈加薪，留下来|Use the offer to negotiate a raise',
          run: RC(.55, '老板给你涨了薪还升了职级，你成了部门里谈判教科书式的人物。|The boss raised your pay and level; you became the department negotiation textbook case.', { money: 7000, eq: 6, happy: 5 },
                     '老板说公司有公司的难处，婉拒了。空气有点尴尬，你开始认真考虑去留。|The boss pleaded company hardship and declined. Awkward air; you seriously weighed leaving.', { stress: 6, happy: -4, eq: 3 }) },
        { t: '不折腾了，稳定压倒一切|Stay put, stability first',
          run: R('你婉拒了猎头。工资涨得慢，但团队熟、活儿顺，下班能准点走，也是一种幸福。|You declined the headhunter. Slower raises, but familiar team and on-time evenings are their own happiness.', { stress: -4, happy: 4, health: 3 }) }
      ] },

    { id: 'v45_kaozheng', a: [23, 51], era: 2000, rep: 1, cd: 3,
      title: '职业技能考证|The Certification Grind', icon: '📜',
      t: '行业里那个含金量最高的证书开始报名了。考下来升职加薪有底气，考不过报名费打水漂，还要搭上几个月周末。|Registration opened for the industrys most valuable certificate. Pass and promotion talks get easier; fail and the fee plus months of weekends are gone.',
      o: [
        { t: '报名！周末泡图书馆|Sign up, weekends in the library',
          run: RC(.55, '成绩公布：通过！你把证书照片发到朋友圈，猎头的消息当晚就来了。|Results: pass. You posted the certificate and headhunters messaged that night.', { smarts: 7, money: 5000, happy: 7, stress: 4 },
                     '差两分。你盯着成绩单看了很久，把教材收好，明年再战。|Two points short. You stared at the score sheet, shelved the books, and vowed a rematch.', { happy: -6, stress: 5, smarts: 4, money: -1000 }) },
        { t: '报个培训班，系统学|Take a prep course',
          run: R('培训班老师把考点讲得明明白白，你一次通过，还认识了一群同行朋友。|The instructor made every key point crystal clear; you passed first try and gained a circle of peers.', { money: -3000, smarts: 7, eq: 4, happy: 5 }) },
        { t: '不考了，经验比证书重要|Skip it, experience beats paper',
          run: R('你把时间投在实际项目上，靠作品说话。只是每次升职评审，证书栏空着总有点心虚。|You invested in real projects and let work speak, though the empty certificate box nagged at review time.', { eq: 3, stress: -2, happy: 2 }) }
      ] },

    /* ================= 二、因果链起点（10） ================= */

    { id: 'v45_s_zizhu', a: [24, 61], era: 1995, good: 1,
      title: '资助贫困学生|Sponsoring a Student', icon: '🌱',
      t: '公益组织发来一份名单：山里有个孩子成绩优异，却可能因为学费辍学。一年的资助，对你来说是少下几顿馆子。|A charity sends a list: a mountain kid with top grades may drop out over fees. A year of sponsorship costs you a few restaurant meals.',
      o: [
        { t: '资助他读完中学|Sponsor through high school', sub: '每年一笔小钱|A small yearly sum',
          if: function (c) { return rich(c, 1500); },
          run: function (c) {
            var name = c.pick(['林小禾', '阿山', '陈小满', '李石头']);
            c.money(-c.$(2000)); fx(c, { karma: 8, happy: 6 });
            G.v45.plant('v45c_zizhu', 10, { name: name, amt: 2000 });
            return '你签了资助协议，孩子寄来一封歪歪扭扭的感谢信，说长大想当医生。你把信收进了抽屉最里面。|You signed the sponsorship; the kid sent a crooked thank-you letter about becoming a doctor. You kept it deep in a drawer.';
          } },
        { t: '捐一批书和文具|Donate books and supplies',
          run: function (c) {
            var name = c.pick(['林小禾', '阿山', '陈小满']);
            c.money(-c.$(600)); fx(c, { karma: 5, happy: 4 });
            G.v45.plant('v45c_zizhu', 12, { name: name, amt: 600 });
            return '你寄去了一箱书和文具，附了张纸条：慢慢来，世界很大。|You shipped a box of books and supplies with a note: take your time, the world is big.';
          } },
        { t: '手头紧，先顾自己|Too tight right now, pass',
          run: R('你划掉了这条消息。夜里想起来，心里有点不是滋味。|You swiped the message away. It nagged at you that night.', { happy: -3, karma: -2 }) }
      ] },

    { id: 'v45_s_jieqian', a: [24, 56], era: 1995,
      title: '朋友开口借钱|A Friend Asks for a Loan', icon: '🤝',
      t: '多年好友深夜发来消息：生意周转不开，能不能借一笔钱，半年就还，还附了个抱拳的表情。|An old friend messages late at night: business cash flow is stuck, can you lend a sum, repaid in half a year, with a pleading emoji.',
      o: [
        { t: '借，朋友有难要帮|Lend it, friends help friends',
          if: function (c) { return rich(c, 4000); },
          run: function (c) {
            var name = c.pick(['大刘', '老周', '强子', '阿斌']);
            c.money(-c.$(8000)); fx(c, { karma: 5, stress: 4 });
            G.v45.plant('v45c_jieqian', 6, { name: name, amt: 8000, mode: 'lent' });
            return '你转了钱过去，只说了一句：先把难关过了再说。他回了长长一段语音，声音有点哽咽。|You transferred the money with one line: get through this first. His voice reply was choked up.';
          } },
        { t: '只借一半，留个余地|Lend half, keep a margin',
          run: function (c) {
            var name = c.pick(['大刘', '老周', '强子']);
            c.money(-c.$(3000)); fx(c, { karma: 3, eq: 3 });
            G.v45.plant('v45c_jieqian', 6, { name: name, amt: 3000, mode: 'lent' });
            return '你借了一半，说明这是自己能承受的上限。他愣了一下，说够了，谢谢。|You lent half, explaining it was your limit. He paused, then said it was enough, thank you.';
          } },
        { t: '婉拒，借钱伤感情|Decline, loans ruin friendships',
          run: function (c) {
            var name = c.pick(['大刘', '老周', '强子']);
            fx(c, { stress: 3, happy: -3 });
            G.v45.plant('v45c_jieqian', 6, { name: name, amt: 0, mode: 'refused' });
            return '你找了个理由推掉。他回了句没事，之后很久没再联系你。|You made an excuse. He said no worries, then went silent for a long time.';
          } }
      ] },

    { id: 'v45_s_qianbao', a: [16, 71], era: 1990,
      title: '捡到一个钱包|A Wallet on the Ground', icon: '👛',
      t: '公园长椅上落着一个钱包，里面有现金、银行卡，还有一张写着电话号码的纸条和全家福照片。四下无人。|A wallet sits on a park bench: cash, bank cards, a note with a phone number, and a family photo. Nobody around.',
      o: [
        { t: '打电话联系失主|Call the owner',
          run: function (c) {
            var name = c.pick(['王奶奶', '赵师傅', '刘阿姨']);
            fx(c, { karma: 9, happy: 5 });
            G.v45.plant('v45c_qianbao', 8, { name: name, mode: 'returned' });
            return '失主赶来时眼眶通红，说里面有给老伴看病的钱，握着你的手不肯松。|The owner arrived teary-eyed; the money was for a spouses treatment. She would not let go of your hand.';
          } },
        { t: '交给派出所|Hand it to the police',
          run: function (c) {
            var name = c.pick(['王奶奶', '赵师傅', '刘阿姨']);
            fx(c, { karma: 7, eq: 2 });
            G.v45.plant('v45c_qianbao', 8, { name: name, mode: 'returned' });
            return '民警登记了信息，说会联系失主。你走出派出所，脚步格外轻快。|The officer logged it and promised to find the owner. You walked out with a spring in your step.';
          } },
        { t: '私吞现金，钱包扔掉|Pocket the cash, ditch the wallet',
          run: function (c) {
            var name = c.pick(['王奶奶', '赵师傅', '刘阿姨']);
            c.money(c.$(1500)); fx(c, { karma: -10, happy: 3, stress: 4 });
            G.v45.plant('v45c_qianbao', 8, { name: name, mode: 'kept', amt: 1500 });
            return '你抽出现金，把钱包扔进了垃圾桶。那天晚上你睡得不太踏实，照片上那家人的笑脸总在眼前晃。|You took the cash and binned the wallet. That night you slept poorly, the family photo smiling in your mind.';
          } }
      ] },

    { id: 'v45_s_jubao', a: [22, 56], era: 1995,
      if: function (S, p) { return !!p.job; },
      title: '发现违规操作|You Spot a Violation', icon: '🚨',
      t: '你无意间发现，部门主管在报销和采购上动手脚，金额不小。证据就在你手边的电脑里，举报通道的链接你看了又看。|You stumble on proof your manager is skimming reimbursements and procurement, serious money. The evidence sits on your screen; the reporting link stares back.',
      o: [
        { t: '实名举报|Report it under your name',
          run: function (c) {
            fx(c, { karma: 8, stress: 8, eq: 3 });
            G.v45.plant('v45c_jubao', 7, { mode: 'reported' });
            return '你把材料提交了上去。接下来几周办公室气氛微妙，你每天上班都像走钢丝。|You submitted the evidence. For weeks the office air felt strange; every workday was a tightrope.';
          } },
        { t: '匿名举报|Report anonymously',
          run: function (c) {
            fx(c, { karma: 6, stress: 5 });
            G.v45.plant('v45c_jubao', 7, { mode: 'reported' });
            return '你用匿名通道发了材料，然后装作什么都没发生，只是夜里总忍不住刷公司群消息。|You used the anonymous channel and acted normal, though you checked the company chat obsessively at night.';
          } },
        { t: '装没看见，明哲保身|Look away and stay safe',
          run: function (c) {
            fx(c, { stress: 4, karma: -5, happy: -3 });
            G.v45.plant('v45c_jubao', 7, { mode: 'silent' });
            return '你关掉页面，告诉自己多一事不如少一事。可每次主管在会上讲廉洁，你都低下头。|You closed the page, telling yourself to stay out of it. But whenever the manager preached integrity, you looked down.';
          } }
      ] },

    { id: 'v45_s_xiaoren', a: [24, 56], era: 1995,
      if: function (S, p) { return !!p.job; },
      title: '得罪了小人|You Crossed a Petty Person', icon: '🐍',
      t: '会上你当众指出了同事方案里的漏洞，他笑着点头，眼神却冷了下来。之后你的项目总在关键节点出岔子。|In a meeting you pointed out flaws in a coworkers plan; he smiled and nodded, eyes gone cold. Since then your projects keep hitting snags at key moments.',
      o: [
        { t: '正面硬刚，撕破脸|Confront him head-on',
          run: function (c) {
            fx(c, { stress: 7, eq: 2, fame: 2 });
            G.v45.plant('v45c_xiaoren', 5, { mode: 'fought' });
            return '你在茶水间把话挑明了，吵得半个部门都听见。从此你们见面就绕道走。|You confronted him in the pantry, loud enough for half the department. Since then you avoid each other in hallways.';
          } },
        { t: '忍一时，暗中留证据|Endure, quietly gather proof',
          run: function (c) {
            fx(c, { stress: 5, eq: 6, smarts: 3 });
            G.v45.plant('v45c_xiaoren', 5, { mode: 'endured' });
            return '你表面客客气气，私下把每次使绊子的记录都存了档。君子报仇，十年不晚。|Polite on the surface, you archived every sabotage. Revenge is a dish best served documented.';
          } },
        { t: '主动请他吃饭，化解矛盾|Invite him to dinner, make peace',
          run: function (c) {
            c.money(-c.$(500)); fx(c, { eq: 7, stress: -3 });
            G.v45.plant('v45c_xiaoren', 5, { mode: 'peace' });
            return '一顿饭吃下来，他借着酒劲说了实话：那天当众下不来台，心里一直过不去。话说开了，气也消了大半。|Over dinner and drinks he admitted the public embarrassment had festered. Talking cleared most of the air.';
          } }
      ] },

    { id: 'v45_s_zhongshu', a: [18, 66], era: 1990, good: 1,
      title: '种下一棵树|Planting a Tree', icon: '🌳',
      t: '植树节，社区组织大家在空地上种树。你分到一棵小树苗，根须裹着湿土，叶子在风里轻轻抖。|Arbor Day: the community plants trees on an empty lot. Your sapling has damp roots and leaves trembling in the wind.',
      o: [
        { t: '认真种下，挂上名字牌|Plant it carefully with a name tag',
          run: function (c) {
            fx(c, { karma: 6, happy: 6, fit: 2 });
            G.v45.plant('v45c_zhongshu', 12, {});
            return '你挖坑、扶正、浇透水，还在牌子上写了日期。走的时候回头看了它好几眼。|You dug, straightened, watered deeply, and dated the tag, glancing back several times as you left.';
          } },
        { t: '种在老家院子里|Plant it in the hometown yard',
          run: function (c) {
            fx(c, { karma: 5, happy: 5, par: 4 });
            G.v45.plant('v45c_zhongshu', 12, { home: 1 });
            return '你把树苗带回老家种在院角，爸妈说等它长大，夏天就有阴凉了。|You planted it in the corner of the hometown yard; your parents said summer shade was coming.';
          } },
        { t: '嫌麻烦，没去|Skip it, too much hassle',
          run: R('你睡了个懒觉。朋友圈里全是种树的照片，你点了个赞，翻身继续睡。|You slept in, liked the tree-planting photos in your feed, and rolled over.', { happy: 2, karma: -2 }) }
      ] },

    { id: 'v45_s_riji', a: [16, 61], era: 1990,
      title: '坚持写日记|Keeping a Diary', icon: '📔',
      t: '你翻出一本空白笔记本，忽然想把日子记下来：开心的、难堪的、没说出口的。写给谁看不重要，先写起来。|You find a blank notebook and suddenly want to record your days: the joyful, the awkward, the unsaid. Audience aside, just start.',
      o: [
        { t: '每天写，雷打不动|Write daily, no exceptions',
          run: function (c) {
            fx(c, { smarts: 5, eq: 4, stress: -4 });
            G.v45.plant('v45c_riji', 15, { mode: 'daily' });
            return '你坚持了下来，字迹从潦草到工整，心事从翻江倒海到云淡风轻。笔记本一本接一本摞起来。|You kept at it; handwriting steadied, storms calmed on paper, notebooks stacked up one by one.';
          } },
        { t: '只记大事和灵感|Only big events and ideas',
          run: function (c) {
            fx(c, { smarts: 4, happy: 3 });
            G.v45.plant('v45c_riji', 15, { mode: 'sparse' });
            return '你断断续续地记，升职、失恋、搬家、某个深夜的想法，都留下了痕迹。|You wrote in bursts: promotion, breakup, moving, a midnight idea, all left traces.';
          } },
        { t: '写了三天就放弃|Quit after three days',
          run: R('第三天你写下今天没什么可写的，然后再没打开过。笔记本成了垫桌脚的。|Day three read nothing to write today, and the notebook became a table shim.', { happy: 1, stress: -1 }) }
      ] },

    { id: 'v45_s_baoxian', a: [28, 56], era: 2000,
      if: function (S, p) { return cn(S, p) && pars().length > 0; },
      title: '给父母买保险|Insurance for Your Parents', icon: '🛡️',
      t: '保险顾问算了一笔账：爸妈这个年纪，百万医疗险和意外险加起来一年没多少钱，真出事能顶大用。爸妈却说花那钱干啥。|An advisor does the math: at your parents age, medical and accident cover costs little yearly and saves fortunes in a crisis. Your parents call it a waste.',
      o: [
        { t: '瞒着他们先买上|Buy it without telling them',
          run: function (c) {
            c.money(-c.$(1500)); fx(c, { karma: 6, stress: -4, par: 2 });
            G.v45.plant('v45c_baoxian', 9, { mode: 'bought' });
            return '你悄悄办好了投保，把保单存进手机。每年续费时你都想：用不上最好。|You quietly bought the policies and saved them on your phone. Every renewal you hope they stay unused.';
          } },
        { t: '说服他们一起研究|Convince them to study it together',
          run: function (c) {
            c.money(-c.$(1500)); fx(c, { karma: 6, par: 6, eq: 4 });
            G.v45.plant('v45c_baoxian', 9, { mode: 'bought' });
            return '你拿着条款一条条讲，爸妈听懂了，还主动问能不能给老邻居也看看。|You walked through every clause; they understood and asked if the old neighbor should get one too.';
          } },
        { t: '算了，医保够用了|Skip it, basic cover is enough',
          run: function (c) {
            fx(c, { stress: 2, karma: -2 });
            G.v45.plant('v45c_baoxian', 9, { mode: 'skipped' });
            return '你把顾问的名片塞进抽屉。这事就这么搁下了，但愿永远用不上。|You tucked the advisors card in a drawer and let it rest, hoping it never matters.';
          } }
      ] },

    { id: 'v45_s_shouyi', a: [20, 51], era: 1990,
      title: '学一门手艺|Learning a Craft', icon: '🪵',
      t: '巷子口的老师傅要收徒了：木工、修表、做面点，任选一样。朋友笑你都什么年代了，你却觉得手上有活心里不慌。|The old master at the alley mouth takes apprentices: carpentry, watch repair, or pastry. Friends laugh at the old-fashionedness; you like the security of a skill in hand.',
      o: [
        { t: '拜师学木工|Apprentice in carpentry',
          run: function (c) {
            fx(c, { fit: 4, smarts: 3, happy: 5, stress: 3 });
            G.v45.plant('v45c_shouyi', 11, { craft: '木工' });
            return '你从刨木头学起，手上起了茧，第一把小凳子做出来时，师傅难得点了点头。|You started with planing wood, calluses forming; your first small stool earned a rare nod from the master.';
          } },
        { t: '学修表，练手上功夫|Learn watch repair',
          run: function (c) {
            fx(c, { smarts: 5, eq: 3, happy: 4 });
            G.v45.plant('v45c_shouyi', 11, { craft: '修表' });
            return '你在放大镜下拆装机芯，手抖了三个月，终于能让停摆的老表重新走起来。|Under the loupe you rebuilt movements, hands shaking for three months, until dead watches ticked again.';
          } },
        { t: '学做面点，民以食为天|Learn pastry, food is heaven',
          run: function (c) {
            fx(c, { happy: 6, eq: 3, health: 2 });
            G.v45.plant('v45c_shouyi', 11, { craft: '面点' });
            return '你揉面、调馅、练褶子，邻居们成了你的试吃员，夸你的包子有老味道。|You kneaded, seasoned, and pleated; neighbors became taste-testers praising the old-fashioned flavor.';
          } }
      ] },

    { id: 'v45_s_laoren', a: [18, 71], era: 1990, good: 1,
      title: '扶起摔倒的老人|Helping a Fallen Elder', icon: '🧓',
      t: '菜市场门口，一位老人摔倒在地，菜撒了一地，周围人犹豫着不敢上前。老人撑着地，想自己爬起来。|At the market gate an elder has fallen, vegetables scattered, bystanders hesitating. The elder braces against the ground, trying to rise alone.',
      o: [
        { t: '上前扶起，送去医院|Help up and escort to hospital',
          run: function (c) {
            var name = c.pick(['陈爷爷', '吴奶奶', '周伯伯']);
            c.money(-c.$(500)); fx(c, { karma: 10, happy: 5, stress: 3 });
            G.v45.plant('v45c_laoren', 13, { name: name, mode: 'helped' });
            return '你扶起老人，陪着去医院检查，垫了挂号费。老人拉着你的手说好人会有好报。|You helped the elder up, went to the hospital, and covered registration. Good people get good returns, the elder said.';
          } },
        { t: '先拍照留证，再扶人|Film for evidence, then help',
          run: function (c) {
            var name = c.pick(['陈爷爷', '吴奶奶', '周伯伯']);
            fx(c, { karma: 7, eq: 4 });
            G.v45.plant('v45c_laoren', 13, { name: name, mode: 'helped' });
            return '你请路人作证、拍了视频，然后稳稳扶起老人。谨慎和善良，你都做到了。|You asked witnesses, recorded video, then lifted the elder steadily. Caution and kindness both covered.';
          } },
        { t: '怕被讹，绕道走开|Fear a scam, walk around',
          run: function (c) {
            var name = c.pick(['陈爷爷', '吴奶奶', '周伯伯']);
            fx(c, { karma: -6, happy: -4, stress: 3 });
            G.v45.plant('v45c_laoren', 13, { name: name, mode: 'walked' });
            return '你低头绕了过去。走出很远还忍不住回头，那个身影一直在你心里晃。|You looked down and walked around, glancing back from far away. That figure stayed with you.';
          } }
      ] },

    /* ================= 三、因果回收（10，sys） ================= */

    { id: 'v45c_zizhu', a: [0, 120], sys: 1, good: 1,
      title: '当年的孩子回来了|The Kid You Helped Returns', icon: '🌻',
      t: function (c) { var m = c.prm || {}; var n = m.name || '那个孩子'; return '多年过去，你资助过的' + n + '找上门来：如今已是独当一面的医生/老师，手里拎着家乡的特产，眼圈发红。|Years later, ' + n + ', the student you sponsored, shows up at your door, now an accomplished doctor or teacher, carrying hometown gifts with reddened eyes.'; },
      o: [
        { t: '收下心意，好好叙旧|Accept and catch up properly',
          run: function (c) {
            fx(c, { happy: 10, karma: 6 });
            c.major('资助的学生成才归来|The student you sponsored made it');
            return '你们聊了整整一下午。他说当年那封回信他一直留着，现在轮到他去资助别的孩子了。善意就这样传了下去。|You talked all afternoon. Your old reply letter is still kept, and now it is their turn to sponsor another kid. Kindness, passed on.';
          } },
        { t: '请他把钱捐给母校|Ask them to donate to the old school',
          run: function (c) {
            fx(c, { karma: 10, fame: 4, happy: 7 });
            return '你婉拒了贵重礼物，建议设立一个小小奖学金。揭牌那天，山里的孩子们围着你喊老师。|You declined lavish gifts and suggested a small scholarship instead. At the unveiling, mountain kids crowded around calling you teacher.';
          } }
      ] },

    { id: 'v45c_jieqian', a: [0, 120], sys: 1,
      title: '当年的那笔钱|That Old Loan', icon: '💸',
      t: function (c) {
        var m = c.prm || {}; var n = m.name || '老朋友';
        if (m.mode === 'refused') return '多年后你再见到' + n + '，他生意做得风生水起。酒桌上他忽然说：当年你没借我钱，我反而戒了赌，靠自己爬了起来。|Years later you meet ' + n + ' again, business booming. Over drinks he says: when you refused that loan, I quit gambling and climbed out myself.';
        return '多年后，' + n + '约你吃饭，一见面就掏出一张卡：当年的钱，连本带利都在这里，还多了一份入股的心意。|Years later, ' + n + ' invites you to dinner and produces a card: the old loan, principal and interest, plus a share of the business.';
      },
      o: [
        { t: '收下，这是你应得的|Accept, you earned it',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'refused') { fx(c, { happy: 6, eq: 5 }); return '你们相视而笑，敬了彼此一杯。有些拒绝，原来也是一种成全。|You laughed and toasted each other. Some refusals turn out to be a kind of rescue.'; }
            c.money(c.$(Math.round((m.amt || 3000) * 1.8))); fx(c, { happy: 8, karma: 4 });
            return '你收下了钱。他说最难的时候你没躲，这份情他记了一辈子。|You accepted. When things were darkest you did not hide, he said; he remembered it for life.';
          } },
        { t: '只收本金，利息免了|Take principal only, skip interest',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'refused') { fx(c, { happy: 5, karma: 5 }); return '你说都过去了。他坚持要请你全家去他新开的店，友谊续上了新篇章。|You said it was all past. He insisted on hosting your family at his new place; the friendship got a new chapter.'; }
            c.money(c.$(m.amt || 3000)); fx(c, { karma: 7, happy: 7, eq: 4 });
            return '你只收了本金。他愣了半天，最后重重拍了拍你的肩膀，什么都没说。|You took only the principal. He stared, then clapped your shoulder hard, saying nothing at all.';
          } }
      ] },

    { id: 'v45c_qianbao', a: [0, 120], sys: 1,
      title: '钱包的回声|Echo of a Wallet', icon: '👛',
      t: function (c) {
        var m = c.prm || {}; var n = m.name || '失主';
        if (m.mode === 'kept') return '多年后你在社区活动上撞见' + n + '，她盯着你看了很久：当年公园长椅上那个钱包，是你拿的吧？监控我后来看到过。|Years later at a community event, ' + n + ' stares at you: that wallet on the park bench, you took it, right? I saw the footage later.';
        return '多年后，' + n + '的家人辗转找到你：老人临终前还念叨当年捡钱包的好心人，留下一封信和一面锦旗要交给你。|Years later, the family of ' + n + ' tracks you down: the elder spoke of the kind wallet-finder to the end, leaving a letter and a banner for you.';
      },
      o: [
        { t: '坦然面对|Face it squarely',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'kept') {
              c.money(-c.$((m.amt || 1500) * 2)); fx(c, { karma: 6, stress: 5, happy: -3 });
              return '你当场道歉，双倍赔了钱。老人叹了口气说：认了就好，人这一辈子，谁还没走过弯路。|You apologized on the spot and repaid double. The elder sighed: owning it is enough; everyone takes a wrong turn sometime.';
            }
            fx(c, { happy: 9, karma: 6, fame: 3 });
            c.major('拾金不昧被记了一辈子|Honesty remembered for a lifetime');
            return '你读完那封信，半天说不出话。原来一次举手之劳，能被人记这么多年。|You read the letter speechless. A small act, remembered for so many years.';
          } },
        { t: '装傻/婉拒|Play dumb or politely decline',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'kept') { fx(c, { karma: -8, stress: 8, happy: -6 }); return '你支支吾吾地否认，匆匆离开。那天夜里，全家福上那家人的笑脸又回来了。|You mumbled a denial and fled. That night the family photo smile returned.'; }
            fx(c, { happy: 6, karma: 5, eq: 3 });
            return '你婉拒了锦旗，只收下了信。做好事不留名，这次也一样。|You declined the banner and kept only the letter. Good deeds, unsigned, as always.';
          } }
      ] },

    { id: 'v45c_jubao', a: [0, 120], sys: 1,
      title: '举报的下文|After the Report', icon: '⚖️',
      t: function (c) {
        var m = c.prm || {};
        if (m.mode === 'silent') return '多年后，当年那个主管因更大的案子落马，新闻里说涉案多年、无人举报。你看着屏幕，想起自己关掉页面的那个下午。|Years later that manager fell in a bigger case; the news said it went on for years unreported. You remember the afternoon you closed the page.';
        return '多年后，纪检的回访电话打来：当年你举报的主管已被查处，公司还想请你回去担任合规顾问，待遇从优。|Years later, investigators call back: the manager you reported was punished, and the company wants you as a compliance consultant, generously paid.';
      },
      o: [
        { t: '接受这份认可|Accept the recognition',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'silent') { fx(c, { stress: 6, karma: -4, eq: 4 }); return '你给自己立了条规矩：以后再遇上这种事，至少不再装睡。|You made yourself a rule: next time, at least do not pretend to sleep.'; }
            c.money(c.$(8000)); fx(c, { fame: 5, karma: 6, happy: 7 });
            c.major('举报违规终得回响|Reporting wrongdoing finally echoed back');
            return '你接下了顾问的活儿，还把当年的经历讲给新人听：正直，有时候只是慢一点有回报。|You took the consultancy and told newcomers your story: integrity sometimes just pays out slowly.';
          } },
        { t: '婉拒，平静生活更重要|Decline, peace matters more',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'silent') { fx(c, { happy: -4, stress: 4 }); return '你关掉新闻去做饭。有些愧疚，只能靠往后的日子慢慢还。|You turned off the news and cooked dinner. Some guilt is repaid slowly, through later days.'; }
            fx(c, { happy: 6, stress: -5, karma: 5 });
            return '你谢过对方的好意。事情已经了结，你想把日子过得简单点。|You thanked them and declined. The matter was closed; you wanted a simpler life.';
          } }
      ] },

    { id: 'v45c_xiaoren', a: [0, 120], sys: 1,
      title: '小人的下场与回头|The Petty Person, Revisited', icon: '🎭',
      t: function (c) {
        var m = c.prm || {};
        if (m.mode === 'fought') return '多年后行业聚会上，当年和你撕破脸的那位成了甲方负责人，握手时意味深长：咱们这也算不打不相识？|Years later at an industry gathering, your old nemesis is now the client lead, handshake meaningful: we met through fighting, did we not?';
        if (m.mode === 'peace') return '多年后你陷入低谷，第一个伸手拉你的，竟是当年被你请过一顿饭的那位同事：那顿饭，我记到现在。|Years later, in your lowest stretch, the first hand reaching out belongs to the coworker you once treated to dinner: I never forgot that meal.';
        return '多年后，你当年存档的那些证据派上了用场：他在晋升审查时被查出多项违规，而你因为记录完整，被请去协助调查。|Years later your archived evidence mattered: his promotion review uncovered violations, and your complete records got you invited to assist.';
      },
      o: [
        { t: '大方合作/接受好意|Cooperate graciously, accept the goodwill',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'endured') { fx(c, { eq: 6, fame: 4, stress: -4 }); return '你把材料交了上去，不添油不加醋。事情了结那天，你删掉了存档文件夹。|You handed over the files without embellishment. When it closed, you deleted the archive folder.'; }
            c.money(c.$(6000)); fx(c, { happy: 7, eq: 6, stress: -4 });
            return '你们居然合作得很顺。成年人的世界里，恩怨放下之后，路反而宽了。|The collaboration went surprisingly well. In adult life, letting go of grudges widens the road.';
          } },
        { t: '保持距离，敬而远之|Keep a polite distance',
          run: function (c) {
            fx(c, { eq: 4, stress: -2, happy: 3 });
            return '你客气地保持着距离。有些人，翻篇不等于亲近，体面就够了。|You kept a courteous distance. Turning the page does not mean closeness; decency is enough.';
          } }
      ] },

    { id: 'v45c_zhongshu', a: [0, 120], sys: 1, good: 1,
      title: '那棵树长大了|The Tree Grew Up', icon: '🌳',
      t: function (c) {
        var m = c.prm || {};
        if (m.home) return '多年后你回老家，院角那棵树已经高过屋顶，枝叶盖满半个院子，爸妈在树下摆了茶桌，邻居都来乘凉。|Years later back home, the yard tree towers over the roof, shading half the courtyard; your parents set a tea table beneath, neighbors gathering for cool air.';
        return '多年后你路过当年种树的空地，那里已成小公园，你的那棵树粗得要两人合抱，树下有老人下棋、孩子追逐，名字牌还在。|Years later you pass the old lot, now a small park. Your tree takes two people to hug, elders playing chess and kids chasing beneath, name tag still there.';
      },
      o: [
        { t: '在树下坐一下午|Sit under it all afternoon',
          run: function (c) {
            fx(c, { happy: 10, health: 4, karma: 5, stress: -6 });
            c.major('亲手种的树成了地标|Your tree became a landmark');
            return '你靠着树干坐了一下午，风穿过叶子沙沙响。原来时间最好的礼物，是慢慢长大的东西。|You leaned against the trunk all afternoon, wind rustling leaves. Time best gift is things that grow slowly.';
          } },
        { t: '再种一棵，陪它作伴|Plant another beside it',
          run: function (c) {
            fx(c, { karma: 7, happy: 7, fit: 3 });
            return '你又种下一棵小树苗，挂上新的名字牌。这一次，你带上了自己的孩子一起挖坑。|You planted a new sapling with a fresh tag, this time digging alongside your own child.';
          } }
      ] },

    { id: 'v45c_riji', a: [0, 120], sys: 1, good: 1,
      title: '旧日记重见天日|The Old Diary Resurfaces', icon: '📖',
      t: function (c) {
        var m = c.prm || {};
        if (m.mode === 'daily') return '搬家时翻出那一摞日记，出版社的朋友随手翻了几页，眼睛发亮：这就是一代人的生活史啊，出版吧！|Moving house, you unearth the diary stack. A publisher friend flips a few pages, eyes lighting up: this is a generations life history, publish it!';
        return '整理旧物时翻到那本断断续续的日记，某一页写着多年前的愿望清单，你一条条对过去，居然大半都实现了。|Sorting old things, you find the sporadic diary; one page lists wishes from years ago, and checking them off, most came true.';
      },
      o: [
        { t: '整理出版/分享给家人|Publish it or share with family',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'daily') {
              c.money(c.$(10000)); fx(c, { fame: 8, happy: 9, smarts: 4 });
              c.major('日记出版成书|Your diary became a book');
              return '日记改名出版，卖得意外地好。签售会上有人说：你的日子，就是我们的日子。|Published under a new title, it sold surprisingly well. At the signing someone said: your days are our days.';
            }
            fx(c, { happy: 8, eq: 4, kids: 4 });
            return '你把愿望清单拍给家人看，大家笑成一团，又一起写了份新的。|You showed the wish list to family; everyone laughed, then wrote a new one together.';
          } },
        { t: '封存起来，只给自己看|Seal it away, for your eyes only',
          run: function (c) {
            fx(c, { happy: 6, stress: -4, eq: 4 });
            return '你把日记重新包好放回箱底。有些日子不必示人，自己记得就好。|You rewrapped the diaries at the bottom of the box. Some days need no audience.';
          } }
      ] },

    { id: 'v45c_baoxian', a: [0, 120], sys: 1,
      title: '保险派上用场的那天|The Day Insurance Mattered', icon: '🛡️',
      t: function (c) {
        var m = c.prm || {};
        if (m.mode === 'skipped') return '多年后，爸妈先后住院，医保报完自付仍是一大笔。你站在缴费窗口前，想起当年塞进抽屉的那张名片。|Years later both parents were hospitalized; after basic cover, the remaining bill was still large. At the payment window you remembered that card in the drawer.';
        return '多年后，爸妈住院做手术，费用不菲。理赔员核对完材料说：您买的医疗险正好全覆盖，自付很少。|Years later a parent needed surgery, costly stuff. The claims adjuster checked the files: your medical policy covers nearly all of it.';
      },
      o: [
        { t: '庆幸当年的决定|Be grateful for that decision',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'skipped') {
              c.money(-c.$(12000)); fx(c, { stress: 8, par: 5, eq: 4 });
              return '你掏空积蓄付了账，随后立刻给全家都配齐了保险。有些学费，交一次就够了。|You emptied savings to pay, then insured the whole family immediately. Some lessons only need paying once.';
            }
            fx(c, { happy: 7, stress: -7, par: 7 });
            return '你握着理赔单长舒一口气。爸妈康复出院那天，你请全家吃了顿好的。|You exhaled over the claim form. On discharge day, you treated the whole family.';
          } },
        { t: '把经验分享给亲戚朋友|Share the lesson with everyone',
          run: function (c) {
            fx(c, { eq: 6, karma: 6, fame: 2 });
            return '你在家族群里写了长长一篇避坑指南，亲戚们纷纷转发。你的教训，成了别人的护身符。|You wrote a long guide in the family chat; relatives forwarded it everywhere. Your lesson became their shield.';
          } }
      ] },

    { id: 'v45c_shouyi', a: [0, 120], sys: 1, good: 1,
      title: '手艺开花结果|The Craft Bears Fruit', icon: '🏮',
      t: function (c) {
        var m = c.prm || {}; var craft = m.craft || '手艺';
        return '多年后，你当年学的' + craft + '成了气候：短视频里你的作品火了，订单排到几个月后，还有人慕名来拜师。|Years later your ' + (craft === '木工' ? 'carpentry' : craft === '修表' ? 'watch repair' : 'pastry') + ' came into its own: your work went viral, orders queued for months, and apprentices came knocking.';
      },
      o: [
        { t: '开个小工作室，收徒传艺|Open a studio and teach',
          run: function (c) {
            c.money(c.$(12000)); fx(c, { fame: 7, happy: 9, karma: 5 });
            c.major('手艺成了安身立命的本事|Your craft became your livelihood');
            return '工作室开张那天，老师傅拄着拐杖来剪彩，说了句：这门手艺，算是传下去了。|On opening day the old master came with a cane to cut the ribbon: the craft lives on, he said.';
          } },
        { t: '守着小摊，细水长流|Keep the small stall, steady and slow',
          run: function (c) {
            c.money(c.$(6000)); fx(c, { happy: 8, stress: -5, health: 3 });
            return '你谢绝了扩张，每天只做定量的活儿。老顾客说，你这里的东西有时间的味道。|You declined expansion, doing a set amount daily. Regulars say your work tastes of time.';
          } }
      ] },

    { id: 'v45c_laoren', a: [0, 120], sys: 1,
      title: '善意的回音|An Echo of Kindness', icon: '💌',
      t: function (c) {
        var m = c.prm || {}; var n = m.name || '那位老人';
        if (m.mode === 'walked') return '多年后你在新闻里看到' + n + '的故事：当年摔倒后被好心人送医，如今老人把毕生积蓄捐给了社区食堂。你盯着屏幕，想起自己绕道走开的那天。|Years later you see ' + n + ' in the news: helped to hospital after that fall, the elder donated life savings to a community canteen. You remember walking around.';
        return '多年后，' + n + '的子女找到你：老人走之前留了话，当年扶她的人，要当自家人走动。他们带来一封信和一小笔心意。|Years later, the children of ' + n + ' find you: before passing, the elder said the one who helped her up should be treated as family. They bring a letter and a small gift.';
      },
      o: [
        { t: '收下这份情谊|Accept the bond',
          run: function (c) {
            var m = c.prm || {};
            if (m.mode === 'walked') { fx(c, { karma: 4, happy: -3, eq: 5 }); c.money(-c.$(1000)); return '你默默给社区食堂捐了款，备注写着：补上当年那一步。|You quietly donated to the community canteen, note attached: making up for that step I did not take.'; }
            fx(c, { happy: 9, karma: 7, eq: 4 });
            c.major('扶老人扶出了一门亲戚|Helping an elder gained you family');
            return '从此逢年过节，你家饭桌上多了一副碗筷。善意绕了一大圈，变成了亲情。|From then on, holiday tables had an extra place setting. Kindness traveled a long circle and became kinship.';
          } },
        { t: '把心意转捐给社区食堂|Redirect the gift to the canteen',
          run: function (c) {
            fx(c, { karma: 9, fame: 3, happy: 7 });
            return '你把那笔心意捐给了社区食堂，墙上贴了张小小的感谢状。老人的名字和你的名字挨在一起。|You donated the gift to the community canteen; the thank-you note on the wall placed the elders name beside yours.';
          } }
      ] },

    /* ================= 四、稀有隐藏（6） ================= */

    { id: 'v45_r_laozhe', a: [18, 81], era: 1990, w: 0.25, good: 1,
      title: '神秘老者|The Mysterious Elder', icon: '🧙',
      t: '深夜的便利店门口，一位老者叫住你，准确说出了你最近的烦恼，然后递来一枚旧铜钱：拿着，低谷时摸一摸。|Outside a late-night convenience store, an elder stops you, names your recent troubles precisely, and offers an old coin: keep it, touch it in hard times.',
      o: [
        { t: '收下铜钱，道谢|Accept the coin with thanks',
          run: function (c) {
            fx(c, { karma: 6, eq: 5, stress: -6, happy: 5 });
            c.major('得神秘老者赠铜钱|A mysterious elder gifted you a coin');
            return '你再抬头，老者已经不见了。铜钱温温的，之后每次难熬的时候，你摸摸它，心就定下来。|You looked up and the elder was gone. The coin stayed warm; in every hard stretch since, touching it steadied you.';
          } },
        { t: '请老者吃碗热面|Buy the elder a hot meal',
          run: function (c) {
            c.money(-c.$(500)); fx(c, { karma: 8, smarts: 5, happy: 6 });
            c.major('与神秘老者夜谈|You talked deep into the night with a mysterious elder');
            return '老者边吃边聊，几句话点醒了你纠结半年的事。结账时店员说，你刚才一直一个人在说话啊。|Over noodles the elder untangled what had knotted you for half a year. At checkout the clerk said you had been talking alone.';
          } },
        { t: '婉拒，匆匆离开|Decline and hurry off',
          run: R('你摆摆手快步离开。走出老远回头看，便利店门口空无一人，你后背有点发凉。|You waved it off and hurried away. Looking back from afar, the storefront was empty, and your spine tingled.', { stress: 4, eq: 2 }) }
      ] },

    { id: 'v45_r_muhe', a: [25, 71], era: 1990, w: 0.2, good: 1,
      title: '祖传木盒|The Ancestral Wooden Box', icon: '🗝️',
      t: '整理老宅时，你在房梁上发现一个落满灰的木盒，锁扣锈死了，晃一晃，里面有纸张和硬物的声音。|Clearing the old house, you find a dusty wooden box on a beam, lock rusted shut, paper and something hard rattling inside.',
      o: [
        { t: '小心撬开看看|Pry it open carefully',
          run: function (c) {
            if (c.ch(.5)) {
              c.money(c.$(15000)); fx(c, { happy: 9, fame: 3 });
              c.major('打开祖传木盒得传家宝|The ancestral box held a family treasure');
              return '盒里是祖辈留下的地契副本、几枚银元和一封家书。银元被博物馆看中，家书则成了全家的宝贝。|Inside: copies of old deeds, silver coins, and a family letter. A museum wanted the coins; the letter became the real treasure.';
            }
            fx(c, { happy: 7, eq: 5, karma: 4 });
            c.major('祖传木盒里只有一封家书|The ancestral box held only a letter');
            return '盒里没有金银，只有一封祖辈的家书，写着耕读传家、与人为善。你读完，把它裱了起来。|No gold, only an ancestors letter: farm and study, be kind to others. You framed it.';
          } },
        { t: '原样封存，留给后人|Seal it untouched for descendants',
          run: function (c) {
            fx(c, { karma: 5, eq: 4, happy: 4 });
            c.major('祖传木盒原样传给下一代|The ancestral box passed on unopened');
            return '你把木盒擦净放回原处，留了张纸条：等家里有人结婚那天再打开。悬念，也是一种传承。|You cleaned and replaced the box with a note: open on a family wedding day. Suspense, too, is an inheritance.';
          } }
      ] },

    { id: 'v45_r_yuzhimeng', a: [16, 71], era: 1990, w: 0.3, good: 1,
      title: '预知梦|A Prophetic Dream', icon: '🔮',
      t: '你做了一个异常清晰的梦：某个场景、某句对话、某个数字，醒来后记得分毫不差。更奇怪的是，梦里的时间是明天。|You dream with unnatural clarity: a scene, a line of dialogue, a number, all remembered perfectly on waking. Stranger still, the dream is set tomorrow.',
      o: [
        { t: '按梦里的提示行动|Act on the dream hint',
          run: function (c) {
            if (c.ch(.6)) {
              c.money(c.$(8000)); fx(c, { happy: 8, fame: 3, stress: 3 });
              c.major('预知梦应验|Your prophetic dream came true');
              return '第二天，梦里的场景原样上演。你提前避开了麻烦，还顺手抓住了一个机会，后背一阵发麻。|Next day the scene replayed exactly. You dodged trouble and seized an opportunity, spine tingling.';
            }
            fx(c, { stress: 5, happy: -3, smarts: 3 });
            return '你按梦行事，却发现现实拐了个弯，白忙一场。梦这东西，果然不能全信。|You followed the dream, but reality veered off; a wasted effort. Dreams, it turns out, are not contracts.';
          } },
        { t: '把梦记下来，不当回事|Write it down, shrug it off',
          run: function (c) {
            fx(c, { smarts: 4, eq: 3, happy: 3 });
            c.major('记下了一个预知梦|You recorded a prophetic dream');
            return '你把梦记在备忘录里。几天后翻看，其中一半居然对上了，你盯着屏幕看了很久。|You noted it in your phone. Days later, half of it had come true; you stared at the screen a long time.';
          } }
      ] },

    { id: 'v45_r_pingxing', a: [25, 66], era: 2000, w: 0.15, good: 1,
      title: '平行人生的自己|Your Parallel Self', icon: '🪞',
      t: '出差的火车上，对面坐着一个和你长得一模一样的人，连笑起来的酒窝都一样。他/她先开口：你也觉得眼熟吧？我选了另一条路。|On a work-trip train, the passenger opposite looks exactly like you, dimples and all. They speak first: familiar, right? I took the other road.',
      o: [
        { t: '聊聊彼此的人生|Compare your two lives',
          run: function (c) {
            fx(c, { eq: 8, happy: 7, stress: -6, smarts: 4 });
            c.major('遇见平行人生的自己|You met your parallel self');
            return '你们聊了一路：他/她得到了你放弃的，也失去了你拥有的。下车时你们相视一笑：原来哪条路，都有风景。|You talked the whole ride: they gained what you gave up and lost what you kept. Parting, you smiled: every road has its scenery.';
          } },
        { t: '交换联系方式|Exchange contacts',
          run: function (c) {
            fx(c, { eq: 6, happy: 6, fame: 2 });
            c.major('与平行自己互留联系方式|You swapped contacts with your parallel self');
            return '你们互加了好友，头像都一样，朋友圈却像两个世界。后来每逢纠结，你都会看看他/她的动态。|You added each other; identical avatars, two different worlds in your feeds. Whenever torn, you check their posts.';
          } },
        { t: '装作没看见，闭目养神|Pretend not to see, rest your eyes',
          run: R('你闭上眼睛假装睡觉，心跳却快得厉害。到站时对面已经空了，座位上留着一张你常吃的糖的糖纸。|You feigned sleep, heart hammering. At your stop the seat was empty, save for a wrapper of your favorite candy.', { stress: 5, eq: 3 }) }
      ] },

    { id: 'v45_r_gumiao', a: [20, 76], era: 1990, w: 0.2, good: 1,
      title: '深山古庙|The Mountain Temple', icon: '⛩️',
      t: '徒步时你迷了路，雾气里露出一座古庙的飞檐。庙里只有一位老僧，正在扫落叶，见你来，添了副碗筷。|Hiking, you lose the trail; temple eaves emerge from mist. One old monk sweeps leaves inside and, seeing you, sets an extra bowl.',
      o: [
        { t: '留下来吃斋饭，听经一夜|Stay for a vegetarian meal and a night of sutras',
          run: function (c) {
            fx(c, { stress: -10, health: 5, eq: 6, karma: 5, happy: 7 });
            c.major('深山古庙听经一夜|A night of sutras in a mountain temple');
            return '一夜经声和山风，你把憋了很久的心事都说给了老僧听。天亮下山时，雾散了，路也清楚了。|A night of chanting and mountain wind; you poured out long-held worries. At dawn the mist lifted and the path was clear.';
          } },
        { t: '求一支签，问前程|Draw a fortune stick',
          run: function (c) {
            if (c.ch(.6)) {
              fx(c, { happy: 8, eq: 4, stress: -5 });
              c.major('古庙求得上上签|A top fortune at the old temple');
              return '上上签！签文说守得云开见月明。你把签文夹进钱包，往后每次低谷都拿出来看看。|The best fortune: clouds part, moon appears. You kept it in your wallet for every low stretch since.';
            }
            fx(c, { eq: 5, stress: 3, happy: 2 });
            return '下下签。老僧笑道：签是提醒，不是判决。你下山后反而把日子过得更谨慎踏实了。|A poor fortune. The monk smiled: a stick is a reminder, not a verdict. You lived more carefully after.';
          } },
        { t: '道谢问路，匆匆下山|Ask directions and hurry down',
          run: R('老僧指了条近路，你赶在天黑前下了山。回头望，雾气里已经看不见庙了。|The monk pointed a shortcut and you descended before dark. Looking back, mist had swallowed the temple.', { fit: 3, stress: -2 }) }
      ] },

    { id: 'v45_r_liuxingyu', a: [12, 71], era: 1990, w: 0.3, good: 1,
      title: '流星雨之夜|The Meteor Shower', icon: '🌠',
      t: '百年一遇的流星雨今晚爆发，你爬上天台/山顶，夜空像被谁撒了一把碎钻，身边的人都在惊呼。|A once-in-a-century meteor shower bursts tonight. From the rooftop or hilltop, the sky looks scattered with crushed diamonds; everyone gasps.',
      o: [
        { t: '对着流星许个愿|Make a wish on the meteors',
          run: function (c) {
            if (c.ch(.5)) {
              fx(c, { happy: 10, karma: 4, fame: 2 });
              c.major('流星雨下许的愿实现了|Your meteor wish came true');
              return '你许的愿在不久后以意想不到的方式实现了。你望着夜空想：有些浪漫，是真的有用。|Your wish came true soon after, in an unexpected way. Some romance, it turns out, actually works.';
            }
            fx(c, { happy: 7, stress: -5, eq: 3 });
            return '愿望暂时没实现，但那个夜晚本身已经足够美好。你把照片设成了壁纸。|The wish has not landed yet, but the night itself was enough. The photo became your wallpaper.';
          } },
        { t: '什么都不想，纯粹看星星|Wish nothing, just watch',
          run: function (c) {
            fx(c, { stress: -8, happy: 8, health: 3, eq: 4 });
            c.major('看过百年一遇的流星雨|You saw a once-in-a-century meteor shower');
            return '你躺在地上看完整场流星雨，脑子放空。原来幸福可以这么简单，就是抬头看天。|You lay back and watched it all, mind empty. Happiness can be this simple: look up.';
          } },
        { t: '拍照发朋友圈，配文案|Photograph it for your feed',
          run: R('你的照片刷爆了朋友圈，点赞数创了纪录。就是低头修图时，错过了最亮的那一颗。|Your photos blew up the feed with record likes. Though while editing, you missed the brightest one.', { fame: 6, happy: 5, stress: 2 }) }
      ] }
  ]);
})();
