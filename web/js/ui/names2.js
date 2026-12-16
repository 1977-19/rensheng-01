/* 起名：小说风 / 继承人风的名字库（中外），推荐更多 */
(function () {
  'use strict';
  var PYS = ('辰chen 夜ye 景jing 煜yu 屹yi 川chuan 墨mo 寒han 沉chen 渊yuan 司si 珩heng 靳jin 言yan 凌ling 霄xiao 慕mu 宴yan 北bei 宸chen 南nan 洲zhou 逸yi 尘chen 承cheng 泽ze 修xiu 远yuan 廷ting 深shen 斯si 年nian 霆ting 琛chen 城cheng 君jun 砚yan 舟zhou 凛lin 翊yi 聿yu 怀huai 瑾jin 瑜yu 晏yan 清qing 云yun 风feng 行xing 亦yi 烬jin 骁xiao 烈lie 野ye 屿yu 湛zhan 渡du 衍yan 铮zheng 昭zhao 御yu 麟lin 卿qing 冥ming 玄xuan 战zhan 傲ao 天tian 龙long 轩xuan 宇yu 浩hao 然ran 阳yang 宁ning 星xing 河he 鸣ming 崇chong 岳yue 峥zheng 嵘rong 锋feng 刃ren 绝jue 尊zun 爵jue 帝di 澈che 默mo 恒heng 睿rui 朗lang 铭ming 彦yan 琰yan 骋cheng 戎rong 震zhen 霖lin 潇xiao 冽lie 蕴yun 知zhi 书shu 临lin 望wang 舒shu 子zi 衿jin 之zhi 西xi 长chang 时shi 司si 竹zhu 辞ci ' +
    '婉wan 婷ting 欢huan 意yi 栀zhi 晚wan 沐mu 颜yan 若ruo 曦xi 瑶yao 听ting 澜lan 月yue 初chu 念nian 珠zhu 锦jin 晓xiao 微wei 黎li 棠tang 仪yi 窈yao 华hua 倾qing 鸢yuan 影ying 语yu 笙sheng 歌ge 姝shu 妤yu 玥yue 映ying 雪xue 婳hua 祎yi 芷zhi 洛luo 璃li 九jiu 摇yao 浅qian 凤feng 红hong 鸾luan 薇wei 汐xi 兮xi 涵han 璇xuan 筱xiao 雅ya 冉ran 沁qin 萱xuan 蕊rui 莹ying 悦yue 熙xi 蔓man 萝luo 梦meng 烟yan 霓ni 裳shang 凰huang 灼zhuo 蓁zhen 乔qiao 苏su 暖nuan 柠ning 汀ting 漫man 迟chi 夏xia 暮mu 容rong 绮qi 罗luo 灵ling 琉liu 嫣yan 韵yun 蝶die 芙fu 蓉rong 簌su 婕jie 妍yan 蓓bei 黛dai 静jing 琪qi 琳lin 珂ke 瑛ying 菀wan 晴qing 恬tian 溪xi 诗shi 画hua 舒shu 绾wan 昭zhao 令ling 疏shu 扶fu 安an 玲ling 翎ling 凝ning 蘅heng 蔷qiang 薇wei 瑟se 弦xian 绫ling 筠yun 檀tan 昙tan 笑xiao 柔rou').split(' ');
  var PY = {}; PYS.forEach(function (x) { var m = /^([^a-z]+)([a-z]+)$/.exec(x); if (m) PY[m[1]] = m[2]; });
  function full(z) { var e = ''; for (var i = 0; i < z.length; i++) { if (!PY[z[i]]) return null; e += PY[z[i]]; } return z + '|' + e.charAt(0).toUpperCase() + e.slice(1); }
  function mk(str) { return str.split(' ').map(full).filter(Boolean); }
  var CN_M = mk('辰夜 景琛 墨寒 时宴 司珩 砚舟 凛川 宴清 靳言 承泽 廷深 斯年 北宸 沉渊 聿怀 凌霄 君屹 翊宸 修远 云深 寒川 慕白 清晏 长风 景行 亦寒 子衿 怀瑾 瑾瑜 霆琛 煜城 泽言 南洲 西爵 知珩 书珩 临渊 望舒 子渊 逸尘 ' +
    '景煜 屹川 墨辰 夜寒 沉墨 北辰 司夜 慕寒 凌夜 靳寒 君临 帝尊 傲天 玄夜 夜宸 墨渊 寒烬 烬野 屿川 湛然 渡舟 衍之 铮然 昭野 御风 麟渊 战霆 骁烈 烈风 野川 云霆 天宸 龙渊 宇宸 浩然 星河 鸣川 崇岳 峥嵘 锋寒 绝尘 尊爵 睿渊 朗月 铭泽 彦琛 琰之 霖川 潇然 冽寒 蕴之 夜墨寒 凌墨尘 慕君临 沉夜辰 靳北辰 司寒川 傲霆渊 玄冥君 景行之 墨衍辰 北冥渊 君临天 夜凌霄 寒煜宸 司宴辞 靳承烬 沉屹川');
  var CN_F = mk('婉婷 清欢 知意 南栀 晚宁 沐颜 若曦 书瑶 听澜 月初 星晚 念卿 锦书 初晓 微澜 黎初 晚棠 昭昭 令仪 舒窈 清婉 琼华 瑶光 绾绾 倾城 知鸢 疏影 语棠 时微 南笙 安歌 姝妤 玥然 映雪 婳祎 芷若 洛璃 九歌 扶摇 ' +
    '浅月 凤鸾 时笙 汐兮 涵璇 筱雅 冉冉 沁雪 萱蕊 莹玥 悦熙 蔓萝 梦烟 霓裳 凰歌 灼灼 蓁蓁 乔暖 苏暖 柠汀 漫漫 迟夏 暮容 绮罗 灵韵 琉璃 嫣然 芙蓉 簌簌 婕妤 蓓黛 静姝 珂瑛 菀晴 恬溪 诗画 云舒 绾月 倾月 清辞 若汐 晚晴 念安 初见 知夏 云浅月 凤红鸾 沐晚晴 苏浅浅 乔慕烟 洛倾城 顾念安 沈知意 时微澜 凝霜月 翎歌 瑟弦 筠笑 蔷薇 檀雪 昙花 柔嘉 令妤 疏影 楚怜 若璃 凌汐 慕凝 清梦');
  var FOREIGN = {
    en: { m: '亚历山大|Alexander,塞巴斯蒂安|Sebastian,多米尼克|Dominic,马克西米利安|Maximilian,卢西恩|Lucian,达米安|Damian,阿提克斯|Atticus,卡西安|Cassian,多里安|Dorian,兰斯洛特|Lancelot,特里斯坦|Tristan,利奥波德|Leopold,奥古斯都|Augustus,朱利安|Julian,以西结|Ezekiel,卡斯帕|Caspian,莱桑德|Lysander,马格努斯|Magnus,阿拉里克|Alaric,康斯坦丁|Constantine,瓦伦丁|Valentine,加百列|Gabriel,拉斐尔|Raphael,哈德良|Hadrian,西奥多|Theodore,埃德蒙|Edmund,奥斯卡|Oscar,莱昂内尔|Lionel,埃利奥特|Elliot,凯勒布|Caleb,雷蒙德|Raymond,奥利弗|Oliver', f: '瑟拉菲娜|Seraphina,伊索尔德|Isolde,阿拉贝拉|Arabella,科迪莉亚|Cordelia,伊万杰琳|Evangeline,珍妮薇|Genevieve,奥克塔维娅|Octavia,罗莎琳德|Rosalind,薇薇安|Vivienne,奥蕾莉亚|Aurelia,莱桑德拉|Lysandra,奥菲莉亚|Ophelia,格温薇儿|Guinevere,阿德莱德|Adelaide,卡桑德拉|Cassandra,维多利亚|Victoria,塞莱斯特|Celeste,蒂塔尼娅|Titania,阿梅莉亚|Amelia,伊莲娜|Elena,艾薇|Ivy,贝阿特丽丝|Beatrice,夏洛特|Charlotte,罗拉|Lora' },
    fr: { m: '路易|Louis,亚历山大|Alexandre,勒内|René,吉约姆|Guillaume,奥古斯特|Auguste,拉斐尔|Raphaël,塞巴斯蒂安|Sébastien,洛朗|Laurent,巴普蒂斯特|Baptiste,阿尔芒|Armand,朱利安|Julien,亨利|Henri,费利克斯|Félix,卢西安|Lucien', f: '伊莎贝尔|Isabelle,欧仁妮|Eugénie,奥罗尔|Aurore,塞莱斯汀|Célestine,阿黛尔|Adèle,玛蒂尔德|Mathilde,奥黛特|Odette,热纳维耶芙|Geneviève,夏洛特|Charlotte,洛朗斯|Laurence,卡米耶|Camille,瑟芬|Séraphine' },
    de: { m: '弗里德里希|Friedrich,马克西米利安|Maximilian,利奥波德|Leopold,康拉德|Konrad,西格蒙德|Sigmund,瓦尔特|Walther,亚历山大|Alexander,卡尔|Karl,迪特里希|Dietrich,路德维希|Ludwig,海因里希|Heinrich,约阿希姆|Joachim,弗朗茨|Franz,菲利克斯|Felix', f: '阿德尔海德|Adelheid,布伦希尔德|Brunhild,伊尔莎|Ilse,索菲|Sophie,夏洛特|Charlotte,弗蕾娅|Freya,玛蒂尔达|Mathilda,乌尔丽克|Ulrike,伊莲娜|Elena,克拉拉|Clara,艾尔莎|Elsa,安娜莉丝|Annalise' },
    ru: { m: '亚历山大|Aleksandr,弗拉基米尔|Vladimir,德米特里|Dmitri,尼古拉|Nikolai,阿列克谢|Aleksei,伊万|Ivan,米哈伊尔|Mikhail,谢尔盖|Sergei,罗曼|Roman,尤里|Yuri,康斯坦丁|Konstantin,安德烈|Andrei,基里尔|Kirill,拉扎尔|Lazar', f: '阿纳斯塔西娅|Anastasia,叶卡捷琳娜|Ekaterina,塔季扬娜|Tatiana,薇拉|Vera,斯韦特兰娜|Svetlana,娜塔莎|Natasha,柳德米拉|Lyudmila,索菲娅|Sofia,伊琳娜|Irina,奥莉加|Olga,卡捷琳娜|Katerina,米拉|Mila' },
    it: { m: '亚历山德罗|Alessandro,洛伦佐|Lorenzo,卢卡|Luca,达米亚诺|Damiano,朱利奥|Giulio,奥塔维奥|Ottavio,塞巴斯蒂亚诺|Sebastiano,莱昂纳多|Leonardo,马西莫|Massimo,瓦伦蒂诺|Valentino,托马索|Tommaso,卡西奥|Cassio', f: '贝阿特丽切|Beatrice,弗朗切斯卡|Francesca,卢克蕾齐娅|Lucrezia,伊莎贝拉|Isabella,朱莉娅|Giulia,奥塔维娅|Ottavia,维托利亚|Vittoria,阿里安娜|Arianna,卡泰丽娜|Caterina,菲奥雷拉|Fiorella,贝琳达|Belinda,奥罗拉|Aurora' },
    es: { m: '阿隆索|Alonso,费尔南多|Fernando,迭戈|Diego,拉斐尔|Rafael,塞巴斯蒂安|Sebastián,亚历杭德罗|Alejandro,马蒂亚斯|Matías,圣地亚哥|Santiago,伊格纳西奥|Ignacio,加布里埃尔|Gabriel,马克西米利亚诺|Maximiliano,卡洛斯|Carlos,拉米罗|Ramiro,安东尼奥|Antonio', f: '伊莎贝拉|Isabela,卡塔丽娜|Catalina,埃斯梅拉达|Esmeralda,瓦伦蒂娜|Valentina,阿德里亚娜|Adriana,卢西亚|Lucía,索莱达|Soledad,玛格丽塔|Margarita,卡米拉|Camila,维多利亚|Victoria,达丽娅|Dalia,伊内斯|Inés' },
    jp: { m: '蓮|Ren,朔|Saku,颯|Sou,煌|Kou,暁|Akira,陸|Riku,悠真|Yuma,凛太郎|Rintaro,大和|Yamato,迅|Jin,零|Rei,龍之介|Ryunosuke,湊|Minato,律|Ritsu', f: '澪|Mio,凛|Rin,詩織|Shiori,雫|Shizuku,桜|Sakura,灯|Akari,紬|Tsumugi,雪乃|Yukino,紗夜|Sayo,莉子|Riko,葵|Aoi,栞|Shiori' },
    kr: { m: '道允|Do-yoon,瑞俊|Seo-jun,智浩|Ji-ho,夏俊|Ha-jun,时雨|Si-woo,朱元|Ju-won,太阳|Tae-yang,智勋|Ji-hoon,贤宇|Hyeon-woo,健宇|Geon-woo,敏宰|Min-jae,宇振|Woo-jin', f: '瑞妍|Seo-yeon,夏恩|Ha-eun,智裕|Ji-yu,瑞允|Seo-yoon,雅琳|A-rin,彩媛|Chae-won,艺琳|Ye-rin,秀雅|Su-ah,多恩|Da-eun,夏允|Ha-yoon,裕娜|Yu-na,书娥|Seo-ah' },
    in: { m: '阿尔琼|Arjun,维克拉姆|Vikram,阿迪亚|Aditya,卡比尔|Kabir,拉维|Ravi,罗汉|Rohan,维尔|Veer,雅什|Yash,阿尔文|Arvind,德夫|Dev', f: '阿南雅|Ananya,伊莎|Isha,迪薇|Divya,梅拉|Meera,普里亚|Priya,卡维娅|Kavya,阿迪蒂|Aditi,娜伊娜|Naina,萨拉|Sara,里娅|Riya' }
  };
  var MAP = { us: 'en', gb: 'en', au: 'en', ca: 'en', nz: 'en', ie: 'en', sg: 'en', za: 'en', fr: 'fr', de: 'de', ch: 'de', at: 'de', ru: 'ru', it: 'it', es: 'es', mx: 'es', ar: 'es', cu: 'es', br: 'es', pt: 'es', jp: 'jp', kr: 'kr', kp: 'kr', in: 'in' };
  Object.keys(FOREIGN).forEach(function (k) { FOREIGN[k].m = FOREIGN[k].m.split(','); FOREIGN[k].f = FOREIGN[k].f.split(','); });
  function key(cul) { return MAP[cul] || null; }
  G.coolNames = function (cul, g, n) {
    var pool;
    if (cul === 'cn') pool = g === 'f' ? CN_F : CN_M;
    else { var k = key(cul); if (!k) return []; pool = FOREIGN[k][g === 'f' ? 'f' : 'm']; }
    return G.shuffle(pool.slice()).slice(0, n);
  };
  var ff0 = G.fancyGiven;
  G.fancyGiven = function (g, n) { return G.coolNames('cn', g, n); };
  var gg0 = G.genGiven;
  G.genGiven = function (cul, g, by) {
    if (cul === 'cn') { if ((!by || by >= 1985) && G.ch(.9)) return G.pick(g === 'f' ? CN_F : CN_M); return gg0.apply(this, arguments); }
    if (key(cul) && (!by || by >= 1990) && G.ch(.3)) return G.pick(FOREIGN[key(cul)][g === 'f' ? 'f' : 'm']);
    return gg0.apply(this, arguments);
  };
  var ns0 = G.nameSeries;
  G.nameSeries = function (cul, sur, g) {
    if (cul === 'cn') return G.coolNames('cn', g, 16).map(function (x) { return G.mkName(cul, sur, x, g); });
    var base = ns0.apply(this, arguments) || [], cool = G.coolNames(cul, g, 12).map(function (x) { return G.mkName(cul, sur, x, g); });
    return cool.concat(base);
  };
  function dedupe(arr) { var seen = {}; return arr.filter(function (x) { var k = x.label; if (seen[k]) return false; seen[k] = 1; return x.names && x.names.length; }); }
  var ng0 = G.nameGroups;
  var ngNew = function (cul, sur, g, by, sibs) {
    var out;
    if (cul === 'cn') {
      out = ng0.apply(this, arguments).filter(function (x) { return !/Elegant|霸总/.test(x.label); });
      var mk2 = function (arr) { return arr.map(function (x) { return G.mkName(cul, sur, x, g); }); };
      var all = G.coolNames('cn', g, 60);
      out.unshift({ label: G.L(g === 'f' ? '小说女主风|Novel heroine names' : '小说男主风 · 霸气|Novel hero names', {}), names: mk2(all.slice(0, 18)) },
        { label: G.L('古风 · 仙侠 · 豪门|Classical, xianxia & old-money', {}), names: mk2(all.slice(18, 34)) },
        { label: G.L('三字名 · 更有气势|Three-character names', {}), names: mk2(G.shuffle((g === 'f' ? CN_F : CN_M).filter(function (x) { return x.split('|')[0].length === 3; })).slice(0, 10)) });
      return dedupe(out);
    }
    out = ng0.apply(this, arguments).filter(function (x) { return !/Suggestions|推荐/.test(x.label); });
    var k = key(cul);
    if (k) {
      var cool = G.coolNames(cul, g, 24).map(function (x) { return G.mkName(cul, sur, x, g); }), half = Math.ceil(cool.length / 2);
      out.unshift({ label: G.L('继承人风 · 霸气|Heir-style · bold names', {}), names: cool.slice(0, half) });
      if (cool.length - half >= 3) out.splice(1, 0, { label: G.L('小说里的名字|Names from novels', {}), names: cool.slice(half) });
    }
    out.push({ label: G.L('常见名字|Common names', {}), names: (ns0 ? ns0.call(G, cul, sur, g, by, sibs) : []).slice(0, 9) });
    return dedupe(out);
  };
  Object.defineProperty(G, 'nameGroups', { value: ngNew, writable: true, configurable: true, enumerable: true });
})();
