/* Version notes. Every release: add a new entry at the TOP of G.CHANGELOG and bump G.VERSION (= release tag v3.0.N).
   The start screen pops this page once after each update, and the button on the home page always opens it. */
(function () {
  'use strict';
  var h = G.h, UI = G.UI, T = UI.T, tap = UI.tap;
  G.VERSION = '3.0.98';
  G.CHANGELOG = [
    { v: '3.0.98', d: '2027-01-02', items: [
      ['♾️', '资产不再有上限|No more wealth ceiling', '钱多少都不会被砍。（仍保留每年的小幅“财富损耗”，想完全去掉可以再告诉我。）|Your money is never capped. (A small yearly wealth drag still exists; tell me if you want it gone.)'],
      ['🛂', '移民选项不再消失|Emigration option no longer vanishes', '之前办理失败后，“移民”会被悄悄藏起来三年。现在一直显示；红二代、富人、国家领导人之子不受冷却限制。|After a failed attempt the option used to hide for 3 years. It now always shows; dynasty kids and the wealthy skip the cooldown.'],
      ['🎓', '红一代、红二代：凭成绩上大学|Dynasty kids: get in on merit', '填志愿时多了“凭成绩考（不靠家里）”一条路，不走关系、不出国，靠分数上，品德和声望加分。|A new application option, "Earn It on Merit", uses your own score instead of family pull or studying abroad, and earns karma and fame.'],
      ['📉', '家族失势改成“生意破产”|Family fall now comes from bankruptcy', '不再是随机失势。几个兄弟姐妹的经营会累积家族风险：倒卖数据、破产、丑闻、赌博……风险到100，家族倒台。新增“整顿家族生意”行动可以降低风险。|No more random falls. Your siblings\' business conduct builds a family risk meter (data selling, bankruptcy, scandal, gambling...). At 100 the family collapses. A new "Audit the Family Business" action lowers it.'],
      ['😠', '新增“仇人”|New relation: Enemies', '害你家族破产、踩着你家往上爬的人会出现在关系栏的“仇人”里，特别有钱。你可以忍下来、花钱整垮他、或者收集证据举报。|Whoever profits from your family\'s fall appears under Enemies, very rich. Ignore him, pay to wreck him, or report him with evidence.'],
      ['🕯️', '死后看后代|Watch what follows after death', '结局页新增“看看身后的世界”：一年一年地看子女、孙辈怎么生活，谁结婚、谁有了孩子、谁来你的墓前看你，你会“正好看见”。|The ending page now lets you watch your descendants year by year, including who visits your grave, as if you happened to see it.'],
      ['👻', '被你害死的人永远在|Those you killed stay forever', '他们永远留在关系栏的“冤魂”里。去祭扫或清扫墓碑时会触发全屏恐怖画面。|They stay forever under "Those You Killed". Paying respects or cleaning the headstone triggers a full-screen horror scene.'],
      ['🌫️', '新增恐怖与趣事剧情|New eerie and funny stories', '20个新剧情：深夜电梯、慢半拍的镜子、已故亲人的来电……也有学舌的鹦鹉、偷烤串的狗。|20 new stories: the extra elevator floor, the slow reflection, a call from the dead... and a tattling parrot, a barbecue-stealing dog.']
    ] },
    { v: '3.0.97', d: '2027-01-02', items: [
      ['👶', '孩子上限改成一生25个、每年5个|25 children per life, 5 per year', '以前是一生最多5个。现在一生最多25个，同一年最多出生5个。|The old cap was 5 per lifetime. Now it is 25 per lifetime and at most 5 born in one year.'],
      ['🔴', '红二代：只因家族失势入狱|Dynasty kids: jailed only when the family falls', '红二代不会因杀人、盗窃、贪污入狱（家里会出面摆平）。只有家族失势才会被追究，并且是无期徒刑，不能保释、不能上诉。|Political-dynasty kids are never jailed for murder, theft or corruption; the family steps in. Only a family fall sends them away, and then it is a life sentence with no bail or appeal.'],
      ['🏛️', '监狱大整改|Prison overhaul', '新增五类关押处：普通监狱、高墙重刑监区、特殊关押监狱（类似秦城）、美国联邦监狱营（俱乐部式）、开放式监狱。有身份或有钱的人关进舒适的监狱；可以申请转监、保外就医，还能运动、种菜、写回忆录，并有13条新的狱中剧情。|Five kinds of facility: general, maximum security, a Qincheng-style special prison, a US federal prison camp and an open prison. The well-connected or rich are held somewhere comfortable. You can request a transfer or medical parole, exercise, garden, write a memoir, with 13 new stories inside.'],
      ['🐞', '修好“因一入狱”|Fixed "serving time for —"', '家族失势时子女的刑期存错了格式，所以显示成“因‘—’服刑、0年出狱”而且永远放不出来。现在会显示罪名、无期徒刑或剩余年数。|Children jailed in a family fall were stored with a broken sentence, showing "for —, out in 0" and never released. They now show the charge, a life sentence or the years left.'],
      ['🛂', '红二代移民彻底放开|Dynasty kids can emigrate freely', '去掉了“手续被压下来”“家族不允许”的拦截、现役军人和原部队挽留的限制，移民选项对红二代一直可见。|Removed the shelved-paperwork blocks, the serving-officer ban and the old-unit plea for dynasty kids; the emigrate option is always available to them.'],
      ['🤝', '收购报价要二次确认|Buy-out offers need a confirm click', '有人要收购你的公司、茶山、老字号时，选“卖”或“不卖”都会先弹出确认，取消就当没答复。|When someone offers to buy your company, tea hills or heritage shop, choosing sell or refuse now asks for confirmation first; cancelling leaves the offer unanswered.'],
      ['💞', '27条感人有趣的新剧情|27 new touching and funny stories', '雨天的伞、地铁口的老艺人、孩子画的全家福、奶奶的电话、打错的电话、走错的婚礼、被迫唱歌……|A stranger\'s umbrella, the old busker, a child\'s family portrait, Grandma on the phone, the wrong number, the wrong wedding, forced karaoke and more.']
    ] },
    { v: '3.0.96', d: '2027-01-01', items: [
      ['🛡️', '国家主席和红二代不会被安置到朝鲜|Rulers and dynasty kids never placed in North Korea', '国家主席、君主、红二代不能再落到朝鲜国籍：主动移民去朝鲜会被拒绝，万一被改成朝鲜人，年末会自动纠回原国籍。红二代移民的限制此前已放开。|Heads of state and political-dynasty kids can no longer end up North Korean: emigrating there is refused, and if they are ever switched to it the game restores their citizenship at year end. Dynasty kids can already emigrate freely.'],
      ['🌴', '古巴等国家专属剧情（31条）|31 country-exclusive stories', '古巴14条（配给本、雪茄朗读员、医疗队、棒球、老爷车、飓风等），越南、阿根廷、埃及、土耳其、印尼、墨西哥各有几条，只会在当地生活时出现。|14 for Cuba (ration book, cigar-factory reader, medical mission, baseball, old cars, hurricanes and more), plus several each for Vietnam, Argentina, Egypt, Turkey, Indonesia and Mexico. They only appear when you live there.']
    ] },
    { v: '3.0.95', d: '2027-01-01', items: [
      ['💰', '大数值不再缩水|Big fortunes stay intact', '以前现金超过约30万亿美元会被压缩，挣了50京第二年只剩40万亿，这就是原因。现在上限放到10^30美元，50京、几百京都能原样保住，只有真正失控的天文数字才会被压住。|Cash above roughly 30 trillion dollars used to be squeezed, so 50 jing shrank to 40 trillion the next year. The ceiling now sits at 10^30 dollars: fortunes of 50 jing and beyond stay as they are, and only truly runaway numbers are tamed.']
    ] },
    { v: '3.0.94', d: '2026-12-31', items: [
      ['🏛️', '家族纪念馆/遗嘱/家族企业|Memorial hall, will, clan enterprise', '行动里新增三个：纪念馆看前代的你和深代后代，立遗嘱定继承人防争产，家族企业带后代历练拿分红。|Three new actions: memorial hall, writing a will, and clan-enterprise succession with dividends.'],
      ['🎉', '二十个新剧情|Twenty new story beats', '富豪送房、秘密遗嘱、失散亲人、企业上市、后代成富豪/高官、太太成朋友、豪门顾问、百年庆典、国际大奖、商业谈判、遗产争夺、一门三将、情商宗师、豪门和平使者、祖辈日记等。|Gifted house, secret will, lost kin, IPO, rich/official descendants, wives as friends, advisor, centenary, prize, negotiation, inheritance war, three generals, EQ grandmaster, peacemaker, ancestor diary.'],
      ['🏠', '买房钱不够，根源再挖一层|House bug, one layer deeper', '现金保护层以前会把文本现金当0，现在全链路自动换算，买房/买车/付款都不会再误判。|The cash guard no longer treats text cash as zero; every payment path converts automatically.']
    ] },
    { v: '3.0.93', d: '2026-12-31', items: [
      ['🏠', '买房钱不够真修了|House money bug truly fixed', '根源找到了：现金存成文本时，系统会把现金清零。现在全游戏金额自动换算，109亿买5418万的房不会再说钱不够。|Root cause found: text-saved cash was being zeroed. All money now converts automatically.'],
      ['📜', '家族声望+修族谱|Family prestige and clan book', '职位、名声、身家、深代后代、前代的你都会涨家族声望，行动里能修族谱看声望和情商等级。|Rank, fame, wealth, deep descendants and former yous raise prestige; check it in Actions.'],
      ['🥂', '一大批新剧情|Many new story beats', '豪门宴会、追求者修罗场、太太联盟、富豪破产、前代遗物、深代认祖归宗、一句话定乾坤、百年家族。|Banquets, suitor collisions, wives alliance, a rich fall, relics, a returning descendant, one-sentence mediation, century clan.']
    ] },
    { v: '3.0.92', d: '2026-12-31', items: [
      ['💎', '职位够高，富二代排队倒贴|High rank, rich kids queue up', '少将、总警司、省长级以上，富二代主动倒贴，家里不敢提条件：人品、房子、身家一样不查，挑一个就能处。|Major general, chief superintendent, governor-level and above: rich kids pursue you with no terms at all — no character, house or wealth checks.'],
      ['👨‍👩‍👧‍👦', '能看见曾孙辈往下的后代|See great-grandchildren and beyond', '孙辈生了孩子就是曾孙子/曾孙女，再往下玄孙辈也看得见，关系页里都有；继承孙女后，她的爷爷显示前代的你，不再是普通人。|Grandchildren\'s children appear as great-grandchildren, and further generations too. Inherit a granddaughter and her grandfather is the former you, not an ordinary stranger.'],
      ['🏠', '修复：现金109亿买房说钱不够|Fix: billions in cash but \'not enough\' for a house', '现金存成文本时买房/买车/奢侈品会误判钱不够，现在自动换算。|Cash saved as text no longer breaks house, car and luxury purchases.'],
      ['💰', '富豪榜更有钱，条件说清楚|Richest list richer, terms spelled out', '全国富豪榜富豪金钱再加80%。跟富豪在一起不要求你有房子，能看见他的二房、三房太太；他要的是颜值≥80、情商≥75，资料页直接显示差什么。|Richest-list wealth up another 80%. Rich partners never demand a house, their other wives are visible, and they demand looks 80+ and EQ 75+ — shown on their profile.'],
      ['💬', '情商能练了|EQ is trainable', '新增「练情商·人情世故」行动，做事、饭局、下午茶都能涨情商，顶栏一直显示。|A new Train EQ action, plus dinners and teas, raise EQ; it shows in the top bar.']
    ] },
    { v: '3.0.91', d: '2026-12-31', items: [
      ['🏛️', '当国家主席要一步一步来|Reaching the top takes every step', '取消了“治国测试答几道题就登基”的捷径。政治学专业毕业的人，在中国等非民主国家可以通过“干部选拔考试”进入政治阶梯，从基层做起，靠政绩和民意一级一级晋升，最终才可能成为国家元首。|The "test of rule" shortcut that crowned you after a few questions is gone. Political-science graduates in one-party and other non-democratic countries can sit the cadre selection exam, start at the grassroots, and climb rung by rung on results and approval.'],
      ['💰', '国家元首每年有巨额经费|Heads of state draw a huge yearly allowance', '掌权后每年有一大笔专项经费与各方馈赠进账（按国家经济体量计算），元首不再欠债；若有私人债务，国家会替你还清。|Once in power a large yearly allowance (scaled to the nation\'s economy) reaches your accounts, and any private debts are quietly settled.']
    ] },
    { v: '3.0.90', d: '2026-12-31', items: [
      ['🛂', '有钱人移民基本不受阻|The wealthy emigrate almost without obstacles', '身家超过约300万美元，工作签证和投资移民几乎必过；身家超过约2000万美元，多一条免审批、不花钱的“高净值人才通道”，几乎百分之百成功；身家十亿以上的红二代不再被家里卡出境审批。|Above about 3M USD net worth, work and investor visas nearly always pass; above about 20M there is also a no-fee fast track that almost never fails; red heirs worth a billion or more are no longer held up by the family exit review.']
    ] },
    { v: '3.0.89', d: '2026-12-31', items: [
      ['🧠', '修复：智商达标却开不了百亿项目|Fix: mega projects locked despite enough IQ', '之前智商上限把“智力”压得太低，百亿项目和许多门槛永远够不着。现在智商与智力重新对应（智商100≈智力70，智商160=智力100），老存档自动换算；百亿项目直接显示所需智商和你的上限。|The IQ ceiling squeezed the smarts stat so far that mega projects and other gates were unreachable. IQ and smarts now map properly (IQ 100 ≈ smarts 70, IQ 160 = smarts 100); old saves convert automatically and mega projects show the IQ needed and your ceiling.'],
      ['💰', '修复：卖公司的钱第二年消失|Fix: company sale money vanishing next year', '财富上限以前年底才生效，所以会先看到“40京”再被压回。现在现金一到手、公司估值每年都会按上限折算。|The wealth ceiling used to apply only at year end. Cash and company value are now squeezed the moment they arrive.'],
      ['💉', '医美成功率大幅提高|Cosmetic surgery is much safer', '失败率降到原来的三成；手术成功后颜值上限也会抬高。|Failure chance drops to 30% of before, and success also raises your looks ceiling.']
    ] },
    { v: '3.0.88', d: '2026-12-31', items: [
      ['🏆', '取消特长职业赛场|Talent-pro arena removed', '特长职业赛场/职业赛场赛道入口和触发都取消了，其他内容没动。|The talent-pro arena entry and its triggers are gone; nothing else was cut.'],
      ['💍', '富二代结婚不再自相矛盾|Rich-partner marriage is consistent now', '对方家里嫌人品/条件不够时，求婚直接不成功并说清差什么，不再一边说不行一边默认成功。求婚真成功就立刻变丈夫/妻子显示，富配偶每年补贴家用入账；旧存档结了婚却还显示男朋友/女朋友的会自动补登记。|If their family rejects your character/conditions, the proposal simply fails and says what is missing — no more “no” that still counts as yes. A real success immediately shows husband/wife, a rich spouse pays a yearly household subsidy, and old saves married-but-still-boyfriend repair themselves.'],
      ['🏢', '五星上将的公司不再年年亏|Five-star generals’ companies stop bleeding', '地位高（五星上将等）、智商上限高的人，公司每年有保底盈利和分红，不再年年负利润；普通老板坏年份亏损也封顶。|High status (five-star general and the like) and high IQ ceilings now floor the company at a modest yearly profit and dividend; ordinary owners’ bad years are capped too.']
    ] },
    { v: '3.0.87', d: '2026-12-31', items: [
      ['💗', '首富榜富二代好感不再冻住|Richest-list heirs can warm up again', '修复全国首富榜富二代好感一直不增加：之前高攀压制叠了两层，好感只剩原来的4.5%、爱意2.5%，再被取整吞掉，聊多少次都是0。现在高攀只是涨得慢（好感约四成速度），小数还会累积，几次互动就能看见涨；求婚和结婚的门槛不变，高攀照样难。|Fixed richest-list heirs\' affection never rising: two stacked marrying-up cuts left affection at 4.5% and love at 2.5%, then rounding ate the rest — always 0. Now marrying up is merely slow (about 40% speed) and fractions accumulate, so a few interactions visibly move it; proposal and marriage bars are unchanged.']
    ] },
    { v: '3.0.86', d: '2026-12-31', items: [
      ['✈️', '移民成功，国籍跟着变|Emigrate and your citizenship follows', '点了移民并成功后，国籍和身份显示立刻改成移民国家，不再顶着原来的朝鲜国籍；旧存档已移民的也会自动修复。|After a successful emigration your citizenship and identity switch to the new country at once — no longer stuck as North Korean. Old saves that already emigrated repair themselves.'],
      ['👑', '母亲的皇位能传给子女|A leader mother passes the throne to her child', '母亲是朝鲜最高领导人（或国家主席/君主）时，带在身边的接班人继承后真正接班当最高领导人；没指定别人时，继承的子女直接传位，未成年先确立接班人、成年正式接班。|When your mother is North Korea\'s Supreme Leader (or State President/monarch), the successor kept at her side truly takes power after inheriting; with no one else designated, the inheriting child succeeds directly. Minors are named successor first and take power at 18.'],
      ['🧬', '配偶国籍不覆盖本人|A spouse\'s nationality never overwrites yours', '母亲是朝鲜人、父亲是日本人，就各自固定：结婚、配偶移民、继承切换都不会把母亲改成日本人，家族史也不串。人物页分开显示国籍和居住地。|A North Korean mother and a Japanese father stay exactly that: marriage, a spouse emigrating, or inheriting a child never turns mother Japanese, and family history stays fixed. Person pages show citizenship and residence separately.']
    ] },
    { v: '3.0.85', d: '2026-12-31', items: [
      ['✨', '颜值也有上限，和智商一样|Looks has a ceiling, like IQ', '每个人出生带固定颜值上限，涨得慢、超不过；顶栏显示「颜值 现在/上限」，孩子由父母上限融合，带在身边的接班人每年上限再涨。|Everyone is born with a fixed looks ceiling; it grows slowly and never passes it. The top bar shows current/ceiling, children blend both parents, and a successor at your side gains ceiling yearly.'],
      ['🏢', '公司看智商上限|Companies run on your IQ ceiling', '智商上限越高，公司决策越好、估值和分红涨得越多；上限低，公司就有天花板。|The higher your IQ ceiling, the better your company decisions, valuation and dividends; a low ceiling caps the firm.'],
      ['👑', '接班人显示与专属剧情加量|Successor display and more stories', '带在身边的继承人在孩子页显示，继承这个孩子后主页头衔和人生记录也显示「接班人培养出身」；六类子女各新增三段专属剧情，继承后还有接班人记忆。|The successor shows on the child page and, after you inherit that child, in your title and life record. Each of the six child types gains three new story stages, plus successor memories after inheriting.'],
      ['🏛️', '主席剧情不再重复刷屏|Leader stories stop repeating', '当国家主席/最高领导人时，同一剧情一生最多一次，一年最多一个领导人剧情。|As State President/Supreme Leader, each leader story fires at most once per life and at most one per year.'],
      ['💌', '家里介绍门当户对的|Family matchmaking among equals', '红二代、富二代单身时，家里会介绍身价相配的对象（约自家身家的0.5到1.5倍），见不见你自己定。|Single red/rich kids get family introductions to matches worth about 0.5-1.5x the family fortune; meeting is your call.'],
      ['💰', '首富榜更有钱，结婚更难|Richest families richer, marriage harder', '全国首富榜每个家庭的钱提升80%；高攀求婚大概率被婉拒，结婚还要颜值、情商、名声都够。|Every richest-list family gains 80% wealth; marrying up is usually declined, and marriage also demands looks, EQ and fame.'],
      ['🎨', '取消黑色肤色|Darkest skin tones removed', '最深两档肤色不再生成，换形象里也不再可选，旧存档自动收敛。|The two darkest skin tones no longer generate or appear in Change Look; old saves converge automatically.'],
      ['📜', '家族史不变：爷爷还是爷爷|Family history fixed: grandfather stays grandfather', '继承儿子再继承孙女，孙女的爷爷还是原来那个人，不会变成陌生人；祖辈身份永久固定。|Inherit your son, then your granddaughter: her grandfather is still the same person, never a stranger. Ancestors are fixed forever.']
    ] },
    { v: '3.0.84', d: '2026-12-31', items: [
      ['🧬', '智商有了固定上限|Every mind has a fixed IQ ceiling', '每个人出生就带一个智商上限（情商也有），智商涨得很慢，永远到不了上限以上；顶栏显示「智商 现在/上限」。孩子的上限由你和伴侣的上限融合而来（例如 130 和 150 生出约 140 的孩子），天选继承人上限更高。带在身边的接班人，智商、情商上限每年都会再涨一点。|Everyone is born with an IQ ceiling (and an EQ ceiling); IQ grows slowly and never passes it. The top bar shows current/ceiling. A child\'s ceiling blends both parents\' (130 and 150 gives about 140); chosen heirs get a higher one. A successor kept at your side gains ceiling every year.'],
      ['💼', '职业严格卡智商|Careers gate on IQ', '几乎所有职业都有智商要求：上限不够就进不去，电竞、程序员、医生、量化……各有门槛，职位详情会显示所需智商。花艺、民宿、电竞、摆摊等少数行当入门月入只有一两千，还经常亏本。|Almost every career needs an IQ; a low ceiling shuts the door (esports, coder, doctor, quant...). Job details show the requirement. A few trades — florist, B&B, esports, stalls — pay only one or two thousand a month at first and often lose money.'],
      ['📉', '富人不再无限滚雪球|Fortunes no longer snowball forever', '大额财富每年有开销拖累，还可能遇到投资失败、被骗、合伙人跑路、官司，亏掉一成到四成，有钱人也会败光。富裕父母的资产同样会缩水。|Large fortunes carry yearly upkeep and can be hit by bad bets, cons, runaway partners or lawsuits for 12-42% of cash. Rich parents\' wealth shrinks too.'],
      ['🎓', '教育与生活开销按真实水平|Realistic living and schooling costs', '收入高的成年人正常开销约每年30万；国际学校约每年100万；出国留学每年一千多万（含孩子出国读书）。|A well-paid adult spends about 300k a year; an international school costs about 1M a year; studying abroad costs over 10M a year.'],
      ['👶', '一生最多5个孩子，取消金手指|Max 5 children; golden finger removed', '一个人一生最多5个孩子；兑换码里的“金手指”（自定义资产）已移除。|A lifetime limit of 5 children; the redeem-code golden finger (custom assets) is gone.']
    ] },
    { v: '3.0.83', d: '2026-12-30', items: [
      ['👑', '继承人带身边：自动弹出|Successor at your side: now automatic', '中国国家主席/朝鲜最高领导人满40岁自动弹出选子女带在身边定继承人，不再藏在治国理政菜单里；40岁后才当上、孩子满6岁那年也会弹，推迟明年再提醒。继承人接班后当主席/最高领导人满40，同样自动弹带下一代。|China\'s State President / North Korea\'s Supreme Leader now gets an automatic prompt at 40 to choose a child (6+) to groom as successor — no longer buried in a menu. It also fires if you take power after 40 or when a child turns 6; postponing reminds you next year. A successor who later rules gets the same prompt for the next generation.'],
      ['🎭', '不同子女，不同剧情|Different children, different stories', '天选继承人、聪慧、胆小怕生、叛逆不想接班、嘴甜讨喜、沉稳踏实——六类孩子跟在身边各有专属剧情链，再加上阅兵、会见外宾、外媒猜测、元老疑虑等原有事件。选谁，故事就不一样。|Born chosen, brilliant, shy, rebellious, sweet-talking or steady — six kinds of children each get their own story chain at your side, alongside parades, foreign guests, media speculation and doubting elders. Who you pick changes the story.'],
      ['👨‍👧', '子女页显示接班人培养|Successor training on the child page', '被选子女资料页常驻显示「跟在国家主席/最高领导人身边·接班人培养中」、开始年份、已跟随年数和培养类型，经历记入人生经历；换继承人后旧的显示已结束。|The chosen child\'s page now shows “at the President/Supreme Leader\'s side · successor in training”, start year, years followed and training type, with events in their life record; a replaced successor shows as ended.']
    ] },
    { v: '3.0.82', d: '2026-12-29', items: [
      ['🕶️', '暗卫·杀手行当回来了|Hidden Guard · Hitman Trade is back', '以前入行只在20-62岁且非元首时显示，当上主席就整类消失。现在改名「暗卫·杀手行当」，18-75岁都能入行，元首/红二代还能统领暗卫护卫清道。|Joining used to show only at ages 20-62 and never for heads of state, so the whole category vanished. Now renamed Hidden Guard · Hitman Trade, open at 18-75, and leaders/red heirs can command hidden guards.'],
      ['👑', '40岁定继承人|Name your successor at 40', '当上国家主席等元首后，40岁可挑一个子女带在身边培养，民众认准这位继承人；结局页两人牵手头像同框。之后换继承人要耗国力、支持率大跌、舆论哗然。|As head of state, at 40 pick one child to keep beside you and groom; the public recognizes them, and the ending shows you hand in hand. Changing successor later costs national strength, support and a public uproar.'],
      ['🧬', '天选继承人只看天生|Chosen heirs are born, not made', '修复继承人考试把普通女儿直接变成「天选继承人」的bug：考试胜出/被指定只是继承人，天选标记只在出生时决定，属性也不再被考试拉满。|Fixed the heir exam turning an ordinary daughter into a born “chosen heir”: winning/appointment makes an heir only; chosen status is set at birth, and stats are no longer maxed by the exam.'],
      ['🌍', '统一世界巨额奖励|World-unification fortune', '统一世界后清算全球国库资产，个人获得几千万亿量级奖励，金额正常显示为京/万亿。|Unify the world and personally receive a fortune in the tens of thousands of trillions, displayed cleanly.'],
      ['🎭', '出身专属大剧情包|Origin-exclusive story pack', '新增48个剧情：显赫出身张扬专属（红毯、私人飞机、拍卖举牌、游艇派对、国宴席位……），穷苦出身专属（第一双好鞋、学费、留守电话、路灯背书、回乡建设……），富二代/红二代可选接班、创业、仕途、艺术、公益等分化路线与结局，不再只花家里钱躺平。|48 new stories: flamboyant prestige exclusives (red carpet, private jet, auctions, yacht parties, state banquets), poor-origin exclusives (first good shoes, tuition, left-behind calls, streetlight studying, rebuilding hometown), and differentiated rich/red-heir paths and endings instead of just spending family money.'],
      ['🏛️', '主席后代介绍对象|Matchmaking for a chairman’s descendant', '祖上是国家主席的红二代不与外国王子公主联姻；介绍低频（至少隔3年），在中南海、青瓦台等国家机关见面，对象以贤惠的普通家世、合唱团/教师/医护为主，特殊家世会触发额外剧情。|A chairman’s descendant never marries foreign royalty. Introductions are rare (3+ years apart), held in state organs like Zhongnanhai or the Blue House, mostly virtuous ordinary-family candidates — choir members, teachers, medics — with special backgrounds triggering extra plot.'],
      ['💸', '经济数值再平衡|Economy rebalance', '一年事件变少；工资再降、生活与育儿成本再涨，普通工资家庭省吃俭用一年最多攒约5万；给子女零花钱每孩每年3000万亿封顶。|Fewer events per year; wages down again, living and childcare costs up, an ordinary wage family saves at most about 50k a year; child allowance capped at 3,000 trillion per child per year.']
    ] },
    { v: '3.0.81', d: '2026-12-28', items: [
      ['☢️', '核武真正能用了|Nukes are finally usable', '之前“核打击”按钮要先用过一次才出现，已修好；没宣战也能直接核打击，对方常会递降书。科技不足80不再不能造，走黑市加价。新增核讹诈（逼对方称臣进贡）和核威慑（五年少被宣战），一次可造1/3枚。|The strike button used to appear only after a first strike — fixed. You can nuke without declaring war, and the victim often sues for terms. Low tech no longer blocks warheads (black market, higher price). New: nuclear blackmail and deterrence; build 1 or 3 at a time.'],
      ['💰', '有钱能使鬼推磨|Money moves mountains', '全部花你自己的钱：招兵买马（征兵/大扩军/雇佣军/军购装备）、安抚民心（发红包/庆典减税/收买媒体）、收买将领、使馆打点；对单个国家还能买盟约、买和平、收买敌军、资助反对派、直接买下或收为附庸。|All paid from your pocket: levies, mass mobilisation, mercenaries, arms; cash handouts, festivals, buying the media; bribing generals and embassies. Per nation: buy an alliance, buy peace, bribe officers, fund the opposition, buy it outright or as a vassal.'],
      ['🌍', '一键统一|One-click unification', '统一亚洲、东亚、欧洲、非洲……直到统一世界，按钮上直接显示总价（区域内每个国家报价累加），可全部吞并、全部收为附庸，或有多少钱买多少。|Unify Asia, a region, or the whole world in one tap; the button shows the summed price of every nation you do not yet hold. Annex all, vassalize all, or buy what you can afford.'],
      ['🏅', '统一者称号常驻人生页|Unifier titles stay on your life page', '区域/世界统一者像职位一样一直显示在人生页和主页，子女显示为“统一者之后”。同时修复：吞并（而非附庸）的国家以前不计入区域称号。|Unifier titles now show like a post on the life page and home; heirs show as "Heir of the Unifier". Fixed: annexed nations never counted toward regional titles before.']
    ] },
    { v: '3.0.80', d: '2026-12-28', items: [
      ['💼', '战争、援助、核武和危机开支从你的私人账户出|War, aid, warheads and crises are paid from your own pocket', '发动战役、援助他国、研制核弹头，以及危机事件里的出兵镇压、安抚民心、外交花钱，都改成扣你自己的存款，不再动国库；存款不够就做不了。每单位约 50 万美元，一场战役大约几千万美元。|Campaigns, aid, warheads and the crisis choices (crush a coup, calm the public, diplomacy) now cost your personal money, not the treasury; if you cannot afford it you cannot do it.']
    ] },
    { v: '3.0.79', d: '2026-12-28', items: [
      ['🗺️', '台湾并入中华民国|Taiwan joins the Republic of China', '征服地图上台湾与大陆画成同一个国家，游戏内这个国家显示为“中华民国”。|On the conquest map Taiwan and the mainland are one nation, shown as the Republic of China.'],
      ['💰', '金额单位改成亿/万亿|Readable money units', '国库、经济、战费、援助、赔款都改成“亿美元/万亿美元”，不再出现“142十亿”。同一条提示不会再重复叠三条。|Treasury, economy, war costs, aid and reparations now read in 亿 / trillions, and duplicate toasts no longer stack.'],
      ['☢️', '核武器大幅降价|Cheaper warheads', '研制一枚核弹头的费用降到原来的约六分之一，从国库支出。|A warhead now costs about a sixth of before, paid from the treasury.'],
      ['🏛️', '治国开支走国库|State spending from the treasury', '元首的办峰会、救援、申奥、科技扶持等公共开支改从国库扣，不再动你的个人存款。|Summits, relief, Olympic bids and tech support are now paid from the treasury, not your own money.'],
      ['📉', '修复财富失控|Wealth runaway fixed', '家族传到十几代后财富会涨到 10^57 的问题已限制：超过约 30 万亿美元后增速被强力压制。|Generations of compounding no longer reach 10^57: growth is squeezed hard beyond about 30 trillion dollars.']
    ] },
    { v: '3.0.78', d: '2026-12-27', items: [
      ['🗺️', '真实世界地图|A real world map', '征服地图换成真实的国界轮廓（Natural Earth 数据），50 个国家各有自己的真实形状，其余陆地作为底图。|The conquest map now uses real country outlines (Natural Earth): each of the 50 nations has its true shape, other land is drawn as background.'],
      ['🏅', '统一称号|Unifier titles', '统一世界可得“世界统一者”；统一东亚、东南亚、南亚与中亚、中东、欧洲、非洲、北美、南美、大洋洲中的任一地区，各得对应称号（占领或让其成为附庸都算）。称号显示在主页，可累计。|Unify the world, or any of nine regions, to earn titles (annexing or making vassals both count). Titles are shown on the home screen and stack across lives.'],
      ['🧬', '称号遗传给子女|Titles pass to heirs', '继承人继承先辈全部称号，获得名声加成，家族称为“统一者之后”，并触发祠堂旗帜、旧敌后人、族谱、纪念碑揭幕等专属剧情；统一者本人也有史官来访、王冠的重量等剧情。|Heirs inherit every title, gain fame, are called Heir of the Unifier and meet special stories: the ancestral banner, the enemy\'s heir, the genealogy, the monument; unifiers themselves get the historian and the weight of the crown.'],
      ['🧭', '征服页显示统一进度|Unification progress', '征服地图下方新增各地区统一进度。|A progress card for every region sits under the map.']
    ] },
    { v: '3.0.77', d: '2026-12-27', items: [
      ['🌍', '国家征服：世界地图|World Conquest Map', '当上国家主席、总统或国王后，解锁世界地图：50个国家、宣战与进攻、结盟/制裁/贸易/附庸外交、围攻联盟、战争疲劳、政变风险，甚至核武器。统一世界、区域霸主、和平外交家、穷兵黩武亡国……你的统治会被写进结局与图鉴。地图为游戏化简化。|Become president, chairman or monarch to unlock the world map: 50 nations, declarations of war and invasions, alliances, sanctions, trade and vassals, coalition backlash, war fatigue, coup risk — even nuclear weapons. Unify the world, rule a region, or fall as a warmonger; your reign is written into your ending. The map is a game simplification.'],
      ['🎯', '人生挑战|Life Challenges', '首页新增12个挑战：白手起家、百岁人生、平凡但幸福、铁饭碗之路、绝地翻盘……选一个开局，人生中实时显示进度，达成奖励轮回点。|12 challenges on the home screen: Rags to Riches, Century Life, Ordinary but Happy, the Iron Rice Bowl, the Comeback and more. Progress is tracked live; completing one earns rebirth points.'],
      ['🔮', '轮回点与天赋继承|Rebirth points & talent inheritance', '每段人生结束按评级获得轮回点，可以买启动资金、天赋异禀、平安健康、好运连连等下一世加成；还能从本世天赋里挑一个，带到下一世成为第4个天赋。|Earn rebirth points by grade at each life\'s end and spend them on next-life boosts; also carry one of this life\'s talents into the next as a 4th talent.'],
      ['📖', '人生图鉴|Life Collection', '成就、挑战、结局称号、天赋、出身、评级分布全部收集进度一页看清，缺什么一目了然。|Achievements, challenges, ending titles, talents, backgrounds and grade history — all collection progress on one page.'],
      ['🧭', '因果链事件|Cause-and-effect stories', '早年的选择会在多年后找上门：资助过的学生、借出去的钱、上交的钱包、得罪过的人……种什么因，得什么果。|Early choices come back years later: the student you sponsored, money you lent, the wallet you handed in, the person you crossed.'],
      ['📸', '多维评级与名场面卡|Six-dimension rating & highlight card', '结局新增财富/名声/幸福/家庭/长寿/传奇度六维评级、专属人生标题和稀有度，还能生成一张名场面卡截图分享。|Endings now rate wealth, fame, happiness, family, longevity and legend, with a personal life title, rarity label and a shareable highlight card.'],
      ['💸', '难度上调：工资削减、开销增加|Harder economy: lower pay, higher costs', '全行业工资削减20%，军警政演艺收入削减15%，养老金削减10%；房租、育儿、配偶开销全面上涨，还新增赡养老人、医疗、人情往来等刚性开销，房贷利率也涨了。普通人生需要精打细算，但努力经营仍有出路。|Wages cut 20% across all jobs, 15% for military/police/government/fame careers, pensions 10%. Rent, childcare and household costs are up, with new elder-care, medical and social obligations, and higher mortgage rates. Ordinary lives must budget carefully — but hard work still pays off.'],
      ['🇨🇳', '100+原创新剧情|100+ new original stories', '中考分流、高考志愿、考公考研、大厂35岁、相亲彩礼、学区房、父母养老、二孩抉择、延迟退休、社保断缴……再加8条多阶段剧情链：童年埋的铁盒、同桌的纸条、被没收的游戏机、替同事背的锅、相亲撞上前任、父母没寄出的信、老友的约定、猫成了网红。每个选择都有代价，多年后还有回响。|School streaming, Gaokao choices, civil-service exams, the age-35 tech crunch, matchmaking, school-district housing, caring for parents, second children, delayed retirement — plus 8 multi-stage story arcs: the buried tin box, a deskmate\'s note, the confiscated game console, taking the blame at work, a blind date with an ex, a parent\'s unsent letter, an old friend\'s promise, and a cat that went viral.'],
      ['🏮', '首屏重做 + 全员新头像|New home screen & portraits for everyone', '刚进游戏的界面焕然一新：人生印章、标语、你的战绩一排看清。所有人物——主角、家人、朋友、100位居民——统一换上原创「国风手账」头像：同一个人长相稳定、不同人各有模样，还会随年龄长大变老，白发皱纹胡须眼镜都跟得上；职业和贫富也会体现在衣着配饰上。旧头像风格仍可在设置里切换。|A fresh home screen with a life seal, tagline and your record at a glance. Everyone — you, family, friends and all 100 residents — gets an original guofeng-journal portrait: stable identity, distinct faces, ageing with grey hair, wrinkles, beards and glasses, with outfits that reflect job and wealth. Old portrait styles remain in Settings.']
    ] },
    { v: '3.0.76', d: '2026-12-25', items: [
      ['🏛️', '国家主席不再显示“国王”|State President, not King', '当选/掌权的共和国元首显示为国家主席（朝鲜为最高领导人），子女的称呼也不再是王子公主。|Heads of republics now show their real title (State President, Supreme Leader), and their children are no longer called princes or princesses.'],
      ['🔴', '领导人的子女是红二代|Leader\'s children are red-second-generation', '社会主义国家的国家主席/最高领导人，其子女、孙辈自动成为红二代；长子女/指定者显示为“接班人”；红二代子女更容易找到红二代伴侣。|In socialist states the leader\'s descendants become red-second-generation, the heir shows as Designated Successor, and they tend to marry within that circle.'],
      ['🛂', '朝鲜、古巴只有最高领导人和接班人能移民|Only the leader and heir may emigrate from NK and Cuba', '其他人看不到移民选项。|Everyone else no longer sees the emigrate option.'],
      ['🚪', '退位后显示“前国王/前国家主席”|Former ruler title', '不再直接显示王储。|No longer shown as Crown Prince.'],
      ['🌍', '环球旅行是副业，显示“全球旅行家”|World travel is a side line', '放进“副业·演艺·创业”，旅行期间头衔显示“全球旅行家”。|Moved to the side-line menu; while travelling your title shows Global Traveller.']
    ] },
    { v: '3.0.75', d: '2026-12-20', items: [
      ['🧾', '孩子页面不再重复|No duplicate rows on the child page', '“被惯坏了”“越有钱越拼”合并成一行性格，同一个词只出现一次；每月零花钱和零花钱合成一行。|Temper traits are merged into one row with no repeats, and the two allowance rows are now one.'],
      ['👻', '被你杀死的人，坟前不太平|Graves of your victims', '给被暗杀的人扫墓时，会遇到阴森诡异的事：香灰、照片的眼睛、梦里的人影……会增加压力。|Visiting the grave of someone you had killed brings eerie events and stress.'],
      ['🕯️', '更多感人的离别故事|More tender stories of loss', '父母一方走后，另一方可能熬不过那个冬天随之而去；还有抽屉里的信、没删的语音、妈妈的菜谱、衣柜里的毛衣、孩子的提问、没等到的金婚、旧日记。|A surviving parent may follow a lost partner; plus new stories: a letter in the drawer, an undeleted voice message, Mum\'s recipe, the sweater, a child\'s question, the golden anniversary, an old diary.'],
      ['🏟️', '申办奥运不再频繁|Olympic bids are rare', '一生最多出现两次，而且间隔30年以上。|At most twice per life, 30+ years apart.']
    ] },
    { v: '3.0.74', d: '2026-12-20', items: [
      ['🔁', '自动执行修好了|Auto-repeat fixed', '以前设了自动执行，第二年会被悄悄清掉；现在会一直保留，而且设置的当下就会把今年剩下的体力做完。|Auto-repeat no longer gets silently cleared each year, and enabling it now spends this year\'s remaining energy right away.'],
      ['🎖️', '红二代从军高起点|Red-family officers start high', '红二代、祖上是红二代的人入伍直接上尉、军校毕业直接少校，晋升也更快。|Political-dynasty recruits start as captain, academy graduates as major, and rise faster.'],
      ['📚', '军校功绩只看泡图书馆|Cadet merit from the library only', '军校学员的功绩只来自「泡图书馆」，其他训练项目取消。|Cadet merit now comes only from library study.'],
      ['🏮', '祖籍=第一代的出生地|Ancestral home = founder\'s birthplace', '新家族的祖籍就是第一代人出生的城市，后代一直沿用。|A new family\'s ancestral home is where the first generation was born, kept by all descendants.'],
      ['🌍', '环球旅居·天涯旅人|World Wanderer', '每年花数百万到数千万美元周游世界，足迹累计解锁名誉头衔“旅行家/环球旅人/天涯旅人”。|Spend millions a year travelling the world; places visited unlock the titles Seasoned Traveller, Globetrotter and Wanderer of the World.'],
      ['👑', '继承人考核升级|Heir assessment 2.0', '可选限男/限女、开放报名或点名参加，并选择考核重点；选继承人时不再先问性别。|Choose gender limits, open sign-up or named candidates and a focus; the heir picker no longer asks gender first.']
    ] },
    { v: '3.0.71', d: '2026-12-20', items: [
      ['👪', '孙辈随家族姓|Grandchildren keep the family name', '孙辈、曾孙辈现在都随你的姓（旧存档里的也会自动改过来）。|Grandchildren and great-grandchildren now carry your surname (old saves are fixed automatically).'],
      ['📛', 'NPC名字更普通|Everyday NPC names', '不再满街都是霸总名字；只有富豪、权贵、名人才有机会取到好听的名字。|No more "boss-novel" names everywhere; only the wealthy and prominent get fancier ones.'],
      ['🔁', '学习和上班也能自动做|School and work can auto-repeat', '努力学习、拍老板马屁、努力工作、加班、拉关系、练习演出等都能设为每年自动执行。|Studying, sucking up, working hard, overtime, networking, performing and similar can now be set to run every year.'],
      ['📚', '每个故事最多出现两次|Each story appears at most twice', '远房亲戚的请求、被通缉等重复太多的剧情，现在一个人生里最多出现两次。|Repeated stories (the relative asking for money, mistaken for a fugitive...) now appear at most twice per life.'],
      ['🧧', '红二代：免考入学、可以出国|Dynasty kids: no exams, can emigrate', '红二代不用中考高考，直接选清华、北大、国防科技大学（免费）或麻省理工、哈佛、牛津等并真正入学，信息页会写明学校。祖上特别显赫的红二代可以移民，但要先过“出境审批”，之后还有专属剧情。|Dynasty kids skip entrance exams and pick Tsinghua, Peking, the Defence University (free) or MIT, Harvard, Oxford and really enrol; the school shows on the info page. Very prominent families may emigrate, but must pass an exit-approval plot first.'],
      ['⏩', '孩子真的会跳级|Children really skip grades', '让孩子跳级后，ta的学段会真的提前，不再还读初中。|Skipping a grade now truly moves the child ahead.'],
      ['💵', '孩子页面显示零花钱，性格合并|Allowance and temper on the child page', '孩子页面显示每月和每年的零花钱；“被惯坏了”“越有钱越拼”合并成一行。|The child page shows monthly and yearly allowance; the two temper lines are merged.'],
      ['🏛️', '家庭可以同时是好几种|Several family types at once', '“出身”会同时列出红二代、富商世家、世界首富之家、将门之后、官宦之家、书香门第等符合条件的家庭类型。|Your family can be several types at once: dynasty, merchant, world’s richest, military, official, scholarly.'],
      ['🏆', '更多荣誉头衔|More honorary titles', '新增“荣誉殿堂”：荣誉博士、荣誉市民、国家勋章、奥委会委员、联合国亲善大使等，最多8项；可以履行荣誉职责出席活动，结识人脉、赚演讲费。|A new Hall of Honours: up to 8 titles, plus duties that bring contacts and speaking fees.'],
      ['🧭', '环游天下与新职业|Globetrotting and new careers', '环球邮轮、极地探险、包机环游、私人海岛、超级游艇（每次几百万到几千万）；新增旅行博主、游艇船长、品酒师、电竞选手、导演、主厨、登山向导、潜水教练、空乘、旅行摄影师。|Luxury trips costing millions to tens of millions, and ten new careers.']
    ] },
    { v: '3.0.70', d: '2026-12-19', items: [
      ['🕵️', '每房太太的小三都看得到|Every wife\'s side lovers', '之前只能在秘密关系网里看到大房太太的小三小四，现在二房、三房……每一位太太的小三小四都能查到。|Side lovers of every wife (not just the first) can now be found.'],
      ['🚫', '不能杀伴侣和孩子|No harming partners or children', '无论太太、情人还是小三，都不能被刺杀或雇人暗杀；孩子、孙辈也不行。杀手的刺杀同样如此。|Wives, lovers, side lovers and descendants can never be targeted, including by hitmen.'],
      ['🔁', '重复执行只留给真正能重复的|Repeat only what can repeat', '“每年自动做”只出现在学习、锻炼、玩乐、经营国家这类能做很多次的活动上；王室舞会、长青计划、旅行、考证这类一年一次或有限制的不再出现，已设置的也会自动清掉。|The yearly auto-repeat option now only appears for things that can really be repeated; one-off or limited ones (royal ball, Evergreen, travel, certificates) are excluded and old settings are cleaned.'],
      ['🥚', '复仇只剩两种|Only two kinds of revenge', '一是扔鸡蛋（不犯法，小小报复）；二是雇保镖团队暗杀，最低3000万美元，可选街头打手、安保公司、退役特种兵、最高500亿美元的皇家保镖。现役杀手可以亲自动手，其他人只能雇人。|Eggs (not a crime), or hire a bodyguard team to assassinate: from $30M up to $50B for a royal-guard detail. Only active hitmen can do it themselves.'],
      ['📛', '世界各地都是中式姓名|Chinese-style names everywhere', '除朝鲜和韩国保留传统姓名外，所有国家的人物都是“姓在前、两个字名”。|Everyone outside Korea now has a surname-first, two-character name.'],
      ['🏭', '公司更容易增长|Companies grow more', '公司年年负增长的情况大大减少，亏损也更温和，用心经营会有额外加成。|Companies rarely shrink now; losses are milder and attentive management adds a bonus.'],
      ['🏡', '领养修复|Adoption fixes', '选男孩就是男孩、选女孩就是女孩；和二房、三房太太领养时，孩子不再显示成大房太太领养的。|The gender you pick is the gender you get, and the co-adopter shown is whoever you chose.'],
      ['🎖️', '红二代从军直接授衔|Dynasty kids start as officers', '选择从军后直接授少校或中校，家世特别显赫的直接是少将。几房争宠的剧情也减少了。|Choosing the army now gives an officer rank straight away (major general for the most prominent families); household-rivalry stories are rarer.']
    ] },
    { v: '3.0.69', d: '2026-12-19', items: [
      ['🛠️', '修复：之前几版的安装包没带上新内容|Fix: recent installers were missing new content', '仓库里有一个旧的 source.zip，打包时每次都会把它解压覆盖，结果3.0.65到3.0.68的安装包用的是旧的主页文件，新功能（招揽、杀手、更新说明等）没有真正加载。现在已经把里面有用的改动合并进来，并删除了这个压缩包。|An old source.zip in the repo was unpacked over the build every time, so builds 3.0.65–3.0.68 loaded an outdated index page and skipped the newer features. Its useful changes are now merged and the archive is removed.'],
      ['🧩', '并入的改动|Merged changes', '继承人可以先按性别筛选；父母离婚、家人去世会同步到关系页；红二代后代出生仍显示红二代；已故置顶的人也能打开。|Heir picker by gender; parents\' divorce and deaths sync to the relationship page; dynasty descendants keep the label; pinned deceased people can be opened.']
    ] },
    { v: '3.0.68', d: '2026-12-19', items: [
      ['📣', '每次更新都有说明|Update notes every release', '从这一版开始，每次更新后进入主页，会自动弹出“这次更新了什么”，按版本从新到旧列出；主页上的按钮也随时可以打开。|From this version on, an update page pops up after every release (newest first), and the home-page button always reopens it.'],
      ['🛬', '祖国来招揽人才|Homeland recruiters', '祖籍是不发达国家、你住在发达国家，又很有钱或是高科技人才时，祖国会派人来：每年发津贴、给高级职位、重新入籍，还会安排一位高地位、顾家的配偶（进关系列表），可以只当特聘专家，也可以还价。津贴每年真的会打到账上。|If your ancestral country is less developed and you live in a rich one, wealthy or high-tech talent gets recruited: yearly stipend, a senior post, citizenship and an arranged devoted spouse (shown in the list). Or take expert status only, or haggle. The stipend is paid every year.'],
      ['💼', '专业对口的邀约|Job offers in your field', '大学毕业和之后的几年里，会有和你专业对口的企业来请你（金融、外语、法学、医学、计算机、生物、历史……），新增基金经理、智库研究员、外贸经理、外语教师、博物馆研究员、药企研发、农技员、政策研究员等岗位。|After graduating, companies in your field come calling; eight new field-specific careers were added.'],
      ['🕶️', '新职业：杀手|New career: hitman', '“暗影行当”里入行、接单、训练、避风头。关系列表里有“雇主”和“暗杀目标”两个分组，对任何成年人都能下手（成功看技艺和难度）；报酬极高，也有被抓、灭口、警方收网的风险。|Join, take contracts, train, lie low. Employers and targets appear in your relationship list; any adult can be a target. Huge pay, real risks.'],
      ['🎲', '新玩法与新故事|New activities and stories', '街头卖艺、夜市摆摊、古玩市场捡漏、彩票；相亲角、传销同学、捡钱包、人脸识别误判、税务稽查、凶宅直播、AI换脸诈骗、杀猪盘等十几个故事。|Busking, night stalls, antique hunting, lottery; matchmaking corner, pyramid-scheme classmate, found wallet, face-recognition mix-up, tax audit, haunted livestream, deepfake and romance scams.'],
      ['💰', '赎金改为固定金额|Fixed bail price', '出狱赎金按剩余刑期收固定金额，不再随身价无限上涨。|Ransom is now a fixed amount per remaining year.'],
      ['🧧', '红二代的特殊待遇|Political dynasty rules', '社会主义国家的红二代不能轻易改国籍（移民按钮隐藏、其他途径大概率被压下），犯法不会被抓，偶尔有“不识相的警察”出现在关系列表，你可以把他调走或提拔他。当上国家领导人后，你的子女自动成为红二代。|In socialist states, dynasty children can\'t emigrate easily and are not arrested; an occasional overzealous cop shows in your list. Children of a national leader become dynasty children automatically.'],
      ['🕶️', '身价碾压就能教训任何人|Wealth beats everyone', '身价是对方100倍以上，可以找保镖教训任何人；200倍以上事后没人敢查。|At 100x their wealth you can send bodyguards after anyone; at 200x nobody dares investigate.']
    ] },
    { v: '3.0.67', d: '2026-12-18', items: [
      ['⚔️', '报复与刺杀|Revenge & assassination', '对好感低的人可以砸鸡蛋、找保镖教训；身价是对方30到40倍时可以刺杀；国王、权贵子弟、红二代免于坐牢，家族失势后法律照样适用。|Egg them, send bodyguards, or assassinate when 30–40x richer; kings, nobles and dynasty heirs are immune until their family falls.'],
      ['🏛️', '继承人考核|Heir exam', '三种方式：按要求筛选、孩子自己报名、你亲自指定；考核可限性别，遗嘱和结算页没有性别限制。|Three modes: by requirements, children apply, or you appoint; the exam may limit gender.'],
      ['👑', '领导人带孩子|Leader\'s child companion', '中国、朝鲜、古巴、俄罗斯的元首8岁起可挑一个孩子带在身边，有一系列接班人剧情。|Leaders can keep a child at their side from age 8, with succession stories.'],
      ['🏰', '后宫争宠|Palace intrigue', '多位配偶都有孩子时会有争斗，可请私家侦探取证、起诉，但证据可能不被采纳。|Rival wives with children can scheme; hire a detective or sue, though evidence may be rejected.'],
      ['🚗', '驾照与考试|Licences and exams', '身价高可以免驾照或贿赂考官；孩子也会中考、高考失利。|Wealthy players can skip or bribe the driving test; kids can fail entrance exams.']
    ] },
    { v: '3.0.64–66', d: '2026-12-17', items: [
      ['🏠', '安装与修复|Install and fixes', '加强了安装包内网页的查找，并去掉了可能导致安装失败的空文件夹。|Hardened how the app finds its web files and removed empty folders that may break sideloading.'],
      ['🌈', '同性与双性恋|Gay and bi players', '同性恋、双性恋玩家的对象与孩子的配偶判定更合理。|More sensible matching for partners and children\'s spouses.'],
      ['🧹', '关系列表精简|Leaner relationship list', '榜单人物和没联系的联系人不再塞满列表，去世的人可以取消置顶。|Rank-list people and idle contacts no longer clutter the list; the dead can be unpinned.'],
      ['👨‍👩‍👧', '子女与家业|Children and estate', '每人最多20个孩子（每位伴侣5个）、统一零花钱、全部孩子一键留学、继承人评估、曾孙辈。|Child limits, unified allowance, one-tap study abroad, heir assessment, great-grandchildren.'],
      ['🌍', '国家实力|Nation strength', '领导人可以经营国家，国力分档，并有国家级剧情。|Leaders can run the country; tiers of power and national stories.']
    ] }
  ];

  UI.whatsNew = function () {
    var body = h('div', { class: 'wnew' }, G.CHANGELOG.map(function (c, i) {
      var head = h('div', { style: { fontWeight: '700', fontSize: '15px', margin: (i ? '14px' : '0') + ' 0 4px', color: i ? 'var(--ink2)' : 'var(--ink)' } }, 'v' + c.v + ' · ' + c.d + (i === 0 ? '  🆕' : ''));
      return h('div', null, head, c.items.map(function (n) { return h('div', { class: 'wn' }, h('div', { class: 'wi' }, n[0]), h('div', null, h('b', null, T(n[1])), h('p', null, T(n[2])))); }));
    }));
    var md = UI.modal({ title: T('这次更新了什么 · v|What\'s new · v') + G.VERSION, icon: '🎉', kind: 'v3 wnm', body: body, foot: [h('button', { class: 'opt solid', onclick: tap(function () { md.close(); }) }, T('开始新的人生吧|Let\'s live'))], close: true });
    try { G.meta.seen3 = 1; G.meta.seenV = G.VERSION; G.saveMeta(); } catch (e) { }
  };
  var st0 = UI.start;
  UI.start = function () {
    var r = st0.apply(this, arguments);
    try {
      var b = document.querySelector('.start .v3badge'); if (b) b.textContent = 'v' + G.VERSION;
      var w = document.querySelector('.start .wnbtn'); if (w) w.textContent = '🎉 ' + T('这次更新了什么 · v|What\'s new · v') + G.VERSION;
    } catch (e) { }
    return r;
  };
})();
