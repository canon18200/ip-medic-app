/* ============================================================================
   IP-MEDIC v3 · data/collection.js — IP 集合（运动 / 兴趣 / 技能 / 娱乐 / 生活）
   演示数据：用于「IP 集合」列表与个人公开主页；排名按点赞 / 粉丝动态排序。
   ========================================================================== */
(function (IPM) {
  'use strict';

  const CATS = [
    { id: 'sport', name: '运动', icon: '🏀', desc: '球场、跑步、健身与户外' },
    { id: 'interest', name: '兴趣', icon: '🎨', desc: '非遗、手作、摄影、二次元' },
    { id: 'skill', name: '技能', icon: '🛠', desc: '设计、剪辑、代码、AI 工具' },
    { id: 'ent', name: '娱乐', icon: '🎮', desc: '游戏、音乐、影视、直播' },
    { id: 'life', name: '生活', icon: '🍜', desc: '校园、美食、旅行、日常' }
  ];

  const DIMS = ['visual', 'interest', 'ability', 'persona', 'capital', 'potential'];
  const DIMS_NAME = { visual: 'IP 形象', interest: '兴趣', ability: '技能', persona: '人格', capital: '资源', potential: '目标' };

  const RAW = [
    { id: 'u01', name: '绵城篮球社·阿哲', handle: 'azhe_hoops', cat: 'sport', fans: 12400, likes: 58600,
      tagline: '校队后卫，专拍「野球场高光 + 训练干货」', city: '绵阳', works: ['野球场 50 大好球', '后卫过人 7 个细节', '一周训练计划'],
      dims: [88, 72, 80, 76, 70, 74] },
    { id: 'u02', name: '夜跑小满', handle: 'xiaoman_run', cat: 'sport', fans: 8600, likes: 31200,
      tagline: '从 800 米跑不动到半马，记录普通人的跑步', city: '绵阳', works: ['第一次半马 vlog', '夜跑路线地图', '跑鞋实测 5 双'],
      dims: [74, 66, 70, 82, 64, 80] },
    { id: 'u03', name: '羽毛球阿柯', handle: 'ake_badminton', cat: 'sport', fans: 5200, likes: 18900,
      tagline: '校羽毛球社教练，发球与步伐教学', city: '绵阳', works: ['发球 3 种旋转', '业余步伐纠正', '双打站位图解'],
      dims: [70, 60, 84, 66, 58, 62] },
    { id: 'u04', name: '小满的纹样铺', handle: 'wenyan_xiaoman', cat: 'interest', fans: 12000, likes: 48700,
      tagline: '非遗纹样再设计，给老手艺做新表达', city: '绵阳', works: ['掐丝珐琅 12 套纹样', '纹样再设计过程稿', '非遗馆 3 条短片'],
      dims: [92, 90, 82, 68, 72, 78] },
    { id: 'u05', name: '胶片里的绵州', handle: 'film_mianzhou', cat: 'interest', fans: 7300, likes: 26400,
      tagline: '城市扫街摄影，用胶片记录小城', city: '绵阳', works: ['绵州老街 30 张', '胶片冲洗教程', '夜市光影集'],
      dims: [88, 84, 66, 74, 60, 64] },
    { id: 'u06', name: '手作阿棠', handle: 'atang_craft', cat: 'interest', fans: 4100, likes: 12300,
      tagline: '黏土与羊毛毡，做能捏出来的情绪', city: '成都', works: ['黏土小怪兽系列', '羊毛毡入门 3 步', '毕业设计手作装置'],
      dims: [78, 76, 62, 70, 50, 66] },
    { id: 'u07', name: '次元绘手', handle: 'ciyuan_draw', cat: 'interest', fans: 15600, likes: 64200,
      tagline: '二次元角色设计，接约稿与设定集', city: '重庆', works: ['原创角色设定集', '约稿过程录屏', '同人插画 20 张'],
      dims: [86, 88, 88, 58, 66, 60] },
    { id: 'u08', name: '剪辑师老周', handle: 'laozhou_cut', cat: 'skill', fans: 9800, likes: 37800,
      tagline: '30 秒讲清一个剪辑技巧，接商单', city: '绵阳', works: ['卡点剪辑 5 种', '调色预设分享', '宣传片 3 条'],
      dims: [76, 62, 90, 60, 74, 72] },
    { id: 'u09', name: 'AI 工作流小林', handle: 'lin_ai_flow', cat: 'skill', fans: 18200, likes: 71500,
      tagline: '把 AI 工具串成能交付的工作流', city: '杭州', works: ['出图工作流 v3', '自动写文案 SOP', 'AI 视频 1 分钟上手'],
      dims: [80, 70, 92, 56, 78, 82] },
    { id: 'u10', name: '前端阿泽', handle: 'aze_frontend', cat: 'skill', fans: 6400, likes: 20100,
      tagline: '独立开发小工具，做能用的作品', city: '绵阳', works: ['校园课表 App', '数据可视化大屏', '开源组件库'],
      dims: [66, 54, 86, 62, 70, 76] },
    { id: 'u11', name: '游戏策划师小K', handle: 'littlek_game', cat: 'ent', fans: 21000, likes: 83600,
      tagline: '拆解游戏设计，目标成为游戏策划师', city: '成都', works: ['关卡设计拆解 10 期', '独立游戏 demo', '玩法原型 3 个'],
      dims: [72, 90, 78, 64, 66, 86] },
    { id: 'u12', name: '民谣阿树', handle: 'ashu_folk', cat: 'ent', fans: 11300, likes: 45900,
      tagline: '校园民谣原创，琴行驻唱', city: '绵阳', works: ['原创单曲 3 首', '操场弹唱现场', '写歌过程 vlog'],
      dims: [80, 86, 74, 78, 62, 70] },
    { id: 'u13', name: '影迷小满', handle: 'movie_xiaoman', cat: 'ent', fans: 3900, likes: 11200,
      tagline: '每周一部冷门佳片，做观影笔记', city: '绵阳', works: ['冷门片单 12 期', '拉片笔记', '短片影评'],
      dims: [64, 82, 60, 72, 48, 58] },
    { id: 'u14', name: '校园食光', handle: 'campus_food', cat: 'life', fans: 14700, likes: 62300,
      tagline: '食堂与校门口小店的真实测评', city: '绵阳', works: ['食堂 20 家测评', '10 元吃饱系列', '小店老板访谈'],
      dims: [84, 78, 72, 74, 68, 66] },
    { id: 'u15', name: '川北旅行日记', handle: 'chuanbei_trip', cat: 'life', fans: 9200, likes: 34800,
      tagline: '周末两天，把川北小城逛明白', city: '绵阳', works: ['两日游路线 8 条', '民宿实测', '赶集记录'],
      dims: [82, 74, 70, 68, 72, 74] },
    { id: 'u16', name: '宿舍改造师', handle: 'dorm_makeover', cat: 'life', fans: 6800, likes: 24700,
      tagline: '300 元改造 6 平米宿舍，可抄作业', city: '绵阳', works: ['300 元改造清单', '收纳 10 招', '毕业清仓攻略'],
      dims: [78, 66, 74, 62, 60, 64] },
    { id: 'u17', name: '早八生存指南', handle: 'zaoba_life', cat: 'life', fans: 5400, likes: 17600,
      tagline: '记录普通大学生的早八日常', city: '绵阳', works: ['早八 5 分钟早餐', '教室占座观察', '一周课表实拍'],
      dims: [70, 60, 62, 76, 52, 54] },
    { id: 'u18', name: '校园主持人小鹿', handle: 'xiaolu_host', cat: 'life', fans: 7600, likes: 28900,
      tagline: '校园活动主持与表达训练', city: '绵阳', works: ['主持 10 场集锦', '普通话练习法', '临场救场 5 例'],
      dims: [74, 70, 78, 80, 66, 70] }
  ];

  const ACCOUNTS = RAW.map((a, i) => {
    const dims = {};
    DIMS.forEach((d, j) => { dims[d] = a.dims[j]; });
    return Object.assign({}, a, { rankSeed: i, dims });
  });

  function list(cat) {
    return ACCOUNTS.filter((a) => !cat || cat === 'all' || a.cat === cat);
  }
  function byId(id) { return ACCOUNTS.find((a) => a.id === id) || null; }
  function catOf(id) { return CATS.find((c) => c.id === id) || null; }
  function counts() {
    const out = {};
    CATS.forEach((c) => { out[c.id] = ACCOUNTS.filter((a) => a.cat === c.id).length; });
    return out;
  }
  function ranking(cat, sortBy) {
    const key = sortBy === 'fans' ? 'fans' : 'likes';
    return list(cat).slice().sort((a, b) => (b[key] - a[key]) || (b.likes - a.likes));
  }
  function fmt(n) {
    if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\\.0$/, '') + ' 万';
    return String(n);
  }

  IPM.data = IPM.data || {};
  IPM.data.collection = { CATS, ACCOUNTS, DIMS_NAME, list, byId, catOf, counts, ranking, fmt };
})(typeof globalThis !== 'undefined' ? (globalThis.IPM = globalThis.IPM || {}) : (this.IPM = this.IPM || {}));
