/* ============================================================================
   IP-MEDIC v3 · views/profile.js — 个人 IP 主页（GitHub 式深色 · 三标签）
   概览：六维雷达（可点进维度）→ 五个指数（仅名称+数字，可点）→ 陷阱库
   作品：最近 5 个作品列表 + 上传材料（输入框 + 上传按钮）
   档案：档案摘要 + 去填写页 / 导出
   ========================================================================== */
(function (IPM) {
  'use strict';
  const U = IPM.util, ui = IPM.ui;
  const P = () => IPM.data.profile;

  const ICON = {
    book: '<path d="M2 3.5A1.5 1.5 0 0 1 3.5 2h5A1.5 1.5 0 0 1 10 3.5v9A1.5 1.5 0 0 0 8.5 11h-5A1.5 1.5 0 0 0 2 12.5V3.5Z"/><path d="M10 3.5A1.5 1.5 0 0 1 11.5 2h3A1.5 1.5 0 0 1 16 3.5v9a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 10 12.5v-9Z"/>',
    box: '<path d="M8 1.5 15 5v6l-7 3.5L1 11V5l7-3.5Z"/><path d="M1 5l7 3.5L15 5M8 8.5V15"/>',
    chat: '<path d="M2 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H8l-3.5 2.5V11H4a2 2 0 0 1-2-2V4Z"/>',
    place: '<path d="M8 15s5-4.2 5-8A5 5 0 0 0 3 7c0 3.8 5 8 5 8Z"/><circle cx="8" cy="7" r="1.8"/>',
    mail: '<rect x="1.5" y="3" width="13" height="10" rx="1.6"/><path d="M2 4.5 8 9l6-4.5"/>',
    link: '<path d="M6.5 9.5 9.5 6.5"/><path d="M7 4.5 8.6 3a3 3 0 0 1 4.4 4.4L11.5 9"/><path d="M9 11.5 7.4 13a3 3 0 0 1-4.4-4.4L4.5 7"/>',
    star: '<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6 4.2 13.6l.7-4.3-3.1-3 4.3-.6L8 1.8Z"/>',
    pin: '<path d="M9 1.5 14.5 7l-2 2-1-1-3 3 .5 2.5-1.5 1.5-2.5-2.5L2 15.5l1-3-2.5-2.5L2 8.5 4.5 9l3-3-1-1 2-2Z"/>',
    id: '<rect x="1.5" y="3" width="13" height="10" rx="2"/><circle cx="5.5" cy="8" r="1.6"/><path d="M3.2 12c.4-1.4 1.3-2 2.3-2s1.9.6 2.3 2"/>',
    check: '<path d="M3 8.5 6.2 12 13 4.5"/>',
    pen: '<path d="M9.6 2.6l3.8 3.8L5.2 14.6H1.4v-3.8L9.6 2.6z"/><path d="M8.4 3.8l3.8 3.8"/>',
    qr: '<rect x="3" y="3" width="6.5" height="6.5" rx="1"/><rect x="14.5" y="3" width="6.5" height="6.5" rx="1"/><rect x="3" y="14.5" width="6.5" height="6.5" rx="1"/><path d="M14.5 14.5h2.6v2.6h-2.6zM19.4 19.4h1.6v1.6h-1.6zM14.5 20h2v1h-2zM20 14.5h1v2h-1z"/>',
    share: '<path d="M8 1.8v8.4"/><path d="M4.8 5 8 1.8 11.2 5"/><path d="M2.6 9.2v3.4A1.4 1.4 0 0 0 4 14h8a1.4 1.4 0 0 0 1.4-1.4V9.2"/>',
    upload: '<path d="M8 11V2.5"/><path d="M4.5 6 8 2.5 11.5 6"/><path d="M1.5 10.5v2A1.5 1.5 0 0 0 3 14h10a1.5 1.5 0 0 0 1.5-1.5v-2"/>'
  };
  const ico = (n, size) => `<svg class="ipg-ico" width="${size || 16}" height="${size || 16}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;
  const toneClass = (t) => 't-' + (t || 'blue');

  /* ------------------------------------------------------------ 小部件 */
  function avatar(p) {
    return `<div class="ipg-avatar ${toneClass('blue')}"><span>${U.esc((p.name || 'IP').slice(0, 1))}</span>
      <svg class="ipg-avatar-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57"/></svg>
    </div>`;
  }

  function badge(b) {
    return `<button class="ipg-badge ${toneClass(b.tone)}" data-act="prof-badge" data-id="${U.esc(b.id)}" title="${U.esc(b.desc)}">
      <span class="ipg-badge-dot">${ico('check', 13)}</span><span>${U.esc(b.label)}</span>
    </button>`;
  }

  /* 社交账号：头像 + 平台标 + 用户名 + 粉丝数 */
  function socialBlock(p) {
    const list = (p.social || []);
    if (!list.length) return '';
    return `<div class="ipg-social">
      ${list.map((s) => `<div class="ipg-soc ${toneClass(s.tone)}" title="${U.esc(s.name)} · ${U.esc(s.handle)}">
        <span class="ipg-soc-av">${U.esc((s.handle || s.name || '?').slice(0, 1))}</span>
        <span class="ipg-soc-main">
          <span class="ipg-soc-top"><i class="ipg-soc-mark">${U.esc(s.mark || s.name.slice(0, 1))}</i>${U.esc(s.name)}</span>
          <span class="ipg-soc-name">${U.esc(s.handle)}</span>
          <span class="ipg-soc-fans">粉丝 ${U.esc(s.fans)}</span>
        </span>
      </div>`).join('')}
    </div>`;
  }

  /* 六维雷达（从体检页移过来；每个维度可点进 #/dim/<id>） */
  function radarCard(state, six, tone) {
    const rs = (IPM.engine.metrics && IPM.engine.metrics.radarScores)
      ? IPM.engine.metrics.radarScores(state) : { dims: [], overall: six.completeness };
    const rmap = {};
    rs.dims.forEach((m) => { rmap[m.id] = m; });
    const metricOf = (id) => rmap[id] || { composite: 0, validity: 0, quantity: 0, quality: 0 };
    const items = six.dims.map((x) => {
      const m = metricOf(x.dim.id);
      return {
        label: (x.dim.name || '').replace('IP 形象', 'IP形象'),
        value: m.composite,
        scores: [
          { value: m.validity, color: '#2f81f7' },
          { value: m.quantity, color: '#3fb950' },
          { value: m.quality, color: '#f85149' }
        ],
        link: '#/dim/' + x.dim.id
      };
    });
    const chartSeries = [
      { name: '有效性', color: '#2f81f7', values: six.dims.map((x) => metricOf(x.dim.id).validity) },
      { name: '数量', color: '#3fb950', values: six.dims.map((x) => metricOf(x.dim.id).quantity) },
      { name: '质量', color: '#f85149', values: six.dims.map((x) => metricOf(x.dim.id).quality) }
    ];
    return `<section class="ipg-card ipg-radar t-${tone || 'blue'}" id="ipgRadar">
      <div class="ipg-card-hd">六维雷达 · 作品融合分
        <span class="ipg-muted">有效性 40% · 数量 30% · 质量 30% · 点维度进入工作台</span></div>
      <div class="ipg-radar-top">
        ${ui.badge(six.status || '观察', tone || 'blue')}
        <b class="ipg-radar-num">${rs.overall}<small>%</small></b>
        <span class="ipg-radar-lb">六维融合分</span>
        <span class="ipg-radar-chip">标红 <b>${six.reds.length}</b></span>
        <span class="ipg-radar-chip">黄码 <b>${six.ambers.length}</b></span>
        <span class="ipg-radar-chip">已核 <b>${six.evidenceCount}</b></span>
      </div>
      <div class="dim-radar-flex">
        <div class="ipg-radar-svg">${ui.radar(items, 300, { series: chartSeries, label: '六维雷达：有效性 / 数量 / 质量（可点击）' })}</div>
        ${ui.radarRules()}
      </div>
    </section>`;
  }

  /* 五个指数：只显示名称 + 数字，可点进单指数页 */
  function idxMini(state) {
    const list = IPM.engine.indices.compute(state);
    return `<section class="ipg-card ipg-idx">
      <div class="ipg-card-hd">五个指数<span class="ipg-muted">依据见「拆解」报告</span></div>
      <div class="ipg-idx-grid">
        ${list.map((x) => `<div class="ipg-idx-a t-${x.id === 'risk' ? 'red' : x.id === 'growth' ? 'purple' : x.id === 'market' ? 'amber' : x.id === 'potential' ? 'green' : 'blue'}"
          title="${U.esc(x.name)} · ${U.esc(x.level)}">
          <span>${U.esc(x.name)}</span><b>${x.score}</b>
        </div>`).join('')}
      </div>
      <div class="mt2"><a class="ipg-btn block" href="#/decompose-review">去拆解页看完整报告 →</a></div>
    </section>`;
  }

  /* 拆解 · 陷阱库（列表形式：对象 + 陷阱类型） */
  function trapBlock(state) {
    const cases = ((state.decompose || {}).cases) || [];
    const tn = (id) => (IPM.views.decompose && typeof IPM.views.decompose.trapName === 'function')
      ? IPM.views.decompose.trapName(id) : '';
    let items = cases.slice(0, 8).map((c, i) => ({
      subject: c.title || c.subject || c.claim || ('IP 账号 ' + (i + 1)),
      trap: tn(c.trapId) || c.trapName || '未选陷阱'
    }));
    if (!items.length) {
      items = [
        { subject: 'IP 账号 1', trap: '幸存者偏差 / 以个体推群体' },
        { subject: '项目 2', trap: '跨域类比（表面相似）' },
        { subject: '账号 3', trap: '把结果当方法（后验归因）' }
      ];
    }
    return `<section class="ipg-card ipg-trap">
      <div class="ipg-card-hd">拆解 · 陷阱库
        <span class="ipg-muted">对象 + 命中的陷阱</span>
        <a class="ipg-link" href="#/decompose">去拆解页使用 →</a></div>
      <ul class="ipg-trap-list">
        ${items.map((x) => `<li>
          <b>${U.esc(String(x.subject).slice(0, 30))}</b>
          <span>陷阱：${U.esc(x.trap)}</span>
        </li>`).join('')}
      </ul>
    </section>`;
  }

  function heatmap(p) {
    const weeks = P().heatmap(p);
    const labels = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    const cols = weeks.map((col) => `<div class="ipg-hm-col">${col.map((lv) => `<i class="ipg-hm-c lv${lv}"></i>`).join('')}</div>`).join('');
    return `<div class="ipg-hm">
      <div class="ipg-hm-months">${labels.map((m) => `<span>${m}</span>`).join('')}</div>
      <div class="ipg-hm-body">
        <div class="ipg-hm-days"><span>一</span><span></span><span>三</span><span></span><span>五</span><span></span><span>日</span></div>
        <div class="ipg-hm-grid">${cols}</div>
      </div>
      <div class="ipg-hm-legend"><span>少</span><i class="ipg-hm-c lv0"></i><i class="ipg-hm-c lv1"></i><i class="ipg-hm-c lv2"></i><i class="ipg-hm-c lv3"></i><i class="ipg-hm-c lv4"></i><span>多</span></div>
    </div>`;
  }

  function fmtSize(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / 1024 / 1024).toFixed(1) + ' MB';
  }

  /* ------------------------------------------------------------ 概览 */
  function overview(state, p, comp, mat, checks, reach) {
    let six = { dims: [], reds: [], ambers: [], completeness: 0, evidenceCount: 0, totalReq: 0, satReq: 0, status: '观察' };
    try { six = IPM.engine.sixdim.analyzeAll(state); } catch (e) { /* 保底 */ }
    const tone = six.reds.length ? 'red' : (six.ambers.length ? 'amber' : 'green');
    return `
      ${radarCard(state, six, tone)}
      ${archiveSection(state, p)}

      <div class="ipg-foot">
        证据 ${(state.evidence || []).length} 条 · 材料 ${(state.assets || []).length} 件 · 台词 ${U.esc(p.testimony ? p.testimony.length : 0)} 句 ·
        <button class="ipg-link" data-act="prof-export">导出我的档案 JSON</button>
      </div>

      ${worksSection(state)}`;
  }

  /* ------------------------------------------------------------ 作品（证据柜） */
  const WORK_DIMS = { visual: 'IP 形象', interest: '兴趣', ability: '技能', persona: '人格', capital: '资源', potential: '目标' };

  function featuredOf(state) {
    return ((state.profile && state.profile.featured) || []).slice(0, 3);
  }

  function recMedia(state, rec) {
    return (state.assets || []).filter((a) => a && a.evidenceId === rec.id
      && (a.kind === 'image' || /^video\//i.test(a.mime || '')));
  }
  function workFeed(state) {
    const ev = (state.evidence || []).slice();
    ev.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    return ev.map((rec) => {
      const media = recMedia(state, rec);
      return { rec, media, isVid: media.length ? /^video\//i.test(media[0].mime || '') : false };
    });
  }
  function hydrateMedia(root) {
    if (!root) return;
    root.querySelectorAll('[data-ak]').forEach(async (el) => {
      try {
        const blob = await IPM.assetdb.get(el.getAttribute('data-ak'));
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        if (el.getAttribute('data-kind') === 'video') {
          const v = document.createElement('video');
          v.src = url; v.muted = true; v.playsInline = true; v.controls = true;
          el.appendChild(v);
        } else {
          const img = new Image();
          img.src = url; img.alt = el.getAttribute('data-title') || '';
          el.appendChild(img);
        }
      } catch (e) { /* 文件读不到时保留占位 */ }
    });
  }

  function worksTab(state, p) {
    const items = workFeed(state);
    const mediaItems = items.filter((x) => x.media.length);
    const textItems = items.filter((x) => !x.media.length);
    const cards = mediaItems.map(({ rec, media, isVid }) => {
      const seq = (rec.sealed && rec.sealed.seq) != null ? rec.sealed.seq : '?';
      return `<a class="xg-card" href="#/work/${U.esc(rec.id)}">
        <span class="xg-cover" data-ak="${U.esc(media[0].key)}" data-kind="${isVid ? 'video' : 'image'}"
          data-title="${U.attr(rec.name || '')}">
          <span class="xg-seq mono">#${U.esc(String(seq))}</span>
          <span class="xg-kind">${isVid ? '▶ 视频' : '图片'}</span>
        </span>
        <span class="xg-bd">
          <b>${U.esc(rec.name || '未命名作品')}</b>
          <i>${U.esc(String(rec.note || '').slice(0, 60) || '证据柜里的作品')}</i>
          <em>${U.esc(WORK_DIMS[rec.dim] || rec.dim || '—')} · ${U.esc(rec.status || '待核')}</em>
        </span>
      </a>`;
    }).join('');
    const rows = textItems.map(({ rec }) => `<a class="wk-text-row" href="#/work/${U.esc(rec.id)}">
        <span class="wk-when">${U.esc((rec.ts || '').slice(0, 10))}</span>
        <b>${U.esc(rec.name || '未命名证据')}</b>
        <em>${U.esc(WORK_DIMS[rec.dim] || rec.dim || '文字')}</em>
      </a>`).join('');

    return `
      <div class="ipg-sec">作品 · 来自证据柜<span class="ipg-sec-hint">图片 / 视频按小红书卡片排；文字按列表排；点任意一条看详情</span></div>
      ${mediaItems.length ? `<div class="xg-grid">${cards}</div>` : ''}
      ${textItems.length ? `<div class="ipg-sec">文字证据</div><div class="wk-text-list">${rows}</div>` : ''}
      ${(!mediaItems.length && !textItems.length) ? ui.empty('证据柜还是空的', '去「证据输入」录入代表作，或上传图片 / 视频 / 文字') : ''}

      <section class="ipg-card ipg-upload">
        <div class="ipg-card-hd">上传材料<span class="ipg-muted">图片 / PDF / 文档 / 视频都行</span></div>
        <div class="ipg-up-body">
          <label class="ipg-up-pick" for="pfFile">
            ${ico('upload', 18)}
            <span>选择文件（可多选）</span>
          </label>
          <input type="file" id="pfFile" multiple hidden
            accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.zip,.mp4,.mov">
          <input class="ipg-up-note" id="pfNote" placeholder="一句话说明这个材料（可选）">
          <div class="ipg-up-row">
            <span id="pfPicked" class="ipg-hint">未选择文件</span>
            <button class="ipg-btn primary" data-act="prof-upload">上传</button>
          </div>
          <div class="ipg-hint">上传后会自动入证据柜（待核），并出现在上面的作品里；同 Wi-Fi / 登录状态下还会同步到服务器。</div>
        </div>
      </section>`;
  }

  /* 档案板块：原「档案」标签页内容，放在作品上方 */
  function archiveSection(state, p) {
    const comp = P().completeness(p);
    const rows = [
      ['姓名', p.name], ['身份', p.role],
      ['学院 / 专业', [p.college, p.major].filter(Boolean).join(' · ')],
      ['所在地', p.location], ['邮箱', p.email], ['微信', p.wechat],
      ['你是谁', p.q1], ['做什么', p.q2], ['怎么做', p.q3],
      ['能提供什么', p.q4], ['当前台阶', p.stair]
    ].filter((x) => String(x[1] || '').trim());
    return `<section class="ipg-card ipg-archive" id="ipgArchive">
      <div class="ipg-card-hd">档案<span class="ipg-muted">完整度 ${comp.pct}% · 必填未完成 ${comp.missing.length} 项</span></div>
      <div class="ipg-arch-grid">
        ${rows.map(([k, v]) => `<div class="ipg-arch-item"><span>${U.esc(k)}</span><b>${U.esc(v)}</b></div>`).join('')}
      </div>
      <div class="btn-row mt2">
        <a class="ipg-btn primary" href="#/profile-edit">编辑档案 →</a>
        <button class="ipg-btn ghost" data-act="prof-archive-export">导出档案（图片 / PDF）</button>
      </div>
    </section>`;
  }

  /* 概览下方：作品（证据柜全部内容，小红书卡片） */
  function worksSection(state) {
    const items = workFeed(state).filter((x) => x.rec && x.rec.status !== '作废');
    const cards = items.map(({ rec, media, isVid }) => {
      const seq = (rec.sealed && rec.sealed.seq) != null ? rec.sealed.seq : '?';
      const hasMedia = media.length > 0;
      const dimName = WORK_DIMS[rec.dim] || rec.dim || '证据';
      const isFeat = featuredOf(state).indexOf(rec.id) >= 0;
      return `<div class="xg-wrap">
        ${isFeat ? '<span class="xg-feat">★ 代表作</span>' : ''}
        <a class="xg-card" href="#/work/${U.esc(rec.id)}">
          <span class="xg-cover${hasMedia ? '' : ' is-text'}"${hasMedia ? ` data-ak="${U.esc(media[0].key)}" data-kind="${isVid ? 'video' : 'image'}"` : ''} data-title="${U.attr(rec.name || '')}">
            <span class="xg-seq mono">#${U.esc(String(seq))}</span>
            ${hasMedia ? `<span class="xg-kind">${isVid ? '▶ 视频' : '图片'}</span>` : `<span class="xg-text-badge">${U.esc(dimName)}</span>`}
          </span>
          <span class="xg-bd">
            <b>${U.esc(rec.name || '未命名作品')}</b>
            <i>${U.esc(String(rec.note || '证据柜里的作品').slice(0, 70))}</i>
            <em>${U.esc((rec.ts || '').slice(0, 10))} · ${U.esc(dimName)} · ${U.esc(rec.status || '待核')}</em>
          </span>
        </a>
      </div>`;
    }).join('');
    return `<div class="ipg-sec" id="ipgWorks">作品<span class="ipg-sec-hint">${items.length} 件 · 来自证据柜 · 点卡片看详情</span></div>
      ${items.length ? `<div class="xg-grid">${cards}</div>` : ui.empty('还没有作品', '上传图片 / 视频，或在证据输入里录入文字证据')}
`;
  }

  /* 档案摘要 */
  function archiveTab(state, p) {
    const comp = P().completeness(p);
    const rows = [
      ['姓名', p.name], ['身份', p.role], ['学院 / 专业', [p.college, p.major].filter(Boolean).join(' · ')],
      ['你是谁', p.q1], ['做什么', p.q2], ['怎么做', p.q3], ['能提供什么', p.q4], ['如何联系', p.q5],
      ['代表作', p.workName], ['一句话', p.sentence], ['台阶', p.stair]
    ];
    return `
      <div class="ipg-sec">档案摘要<span class="ipg-sec-hint">完整度 ${comp.pct}% · 必填未完成 ${comp.missing.length} 项</span></div>
      <section class="ipg-card">
        <div class="ipg-card-hd">存档字段</div>
        <div class="ipg-kvs">
          ${rows.map(([k, v]) => `<div class="ipg-kv"><span>${U.esc(k)}</span><b>${U.esc(v || '—')}</b></div>`).join('')}
        </div>
      </section>
      <div class="btn-row">
        <a class="ipg-btn primary" href="#/profile-edit">去填写 / 修改档案 →</a>
        <button class="ipg-btn" data-act="prof-export">导出档案 JSON</button>
      </div>`;
  }

  /* 作品详情页（小红书式：大图在前，标题 / 正文 / 时间在后） */
  function workDetail(state, id) {
    const rec = (state.evidence || []).find((x) => x.id === id);
    if (!rec) {
      return `<div class="view"><section class="card"><div class="card-bd">
        <div class="h2">没有找到这件作品</div>
        <div class="btn-row mt3"><a class="btn primary" href="#/profile">← 返回 IP 主页</a></div>
      </div></section></div>`;
    }
    const p = state.profile || {};
    const media = recMedia(state, rec);
    const seq = (rec.sealed && rec.sealed.seq) != null ? rec.sealed.seq : '?';
    const hash = (rec.sealed && rec.sealed.hash) || '';
    const dimName = WORK_DIMS[rec.dim] || rec.dim || '证据';
    return `<div class="view wd-view">
      <div class="pub-top">
        <a class="btn ghost" href="#/profile">← 返回 IP 主页</a>
        <span class="tiny dim">作品详情 · 来自证据柜</span>
      </div>
      <article class="wd-note-card">
        <div class="wd-author">
          <span class="wd-avatar">${U.esc((p.name || '我').slice(0, 1))}</span>
          <div><b>${U.esc(p.name || '我的 IP 主页')}</b><i>${U.esc((rec.ts || '').slice(0, 16).replace('T', ' '))} · ${U.esc(dimName)}</i></div>
          <span class="ipg-tag">${U.esc(rec.status || '待核')}</span>
        </div>

        ${media.length ? `<div class="wd-media">${media.map((m) => {
          const isVid = /^video\//i.test(m.mime || '');
          return `<div class="wd-figure" data-ak="${U.esc(m.key)}" data-kind="${isVid ? 'video' : 'image'}" data-title="${U.attr(m.name || '')}">
            ${isVid ? '<span class="xg-kind">▶ 视频</span>' : ''}
          </div>`;
        }).join('')}</div>` : `<div class="wd-noimg">${U.esc(dimName)} · 文字证据</div>`}

        <h1 class="wd-title">${U.esc(rec.name || '未命名作品')}</h1>
        ${rec.note ? `<div class="wd-body">${U.esc(rec.note)}</div>` : ''}
        <div class="wd-meta tiny dim">
          <span>#${U.esc(String(seq))} · ${U.esc(WORK_DIMS[rec.dim] || rec.dim || '—')} · ${U.esc(rec.kind || '')}</span>
          <span>证据 ID：<code class="mono">${U.esc(rec.id)}</code></span>
          <span>哈希：<code class="mono">${U.esc(IPM.hash.short(hash, 18) || '—')}</code></span>
        </div>
        <div class="btn-row mt3">
          <button class="btn ${featuredOf(state).indexOf(rec.id) >= 0 ? 'primary' : ''}" data-act="prof-feat" data-id="${U.esc(rec.id)}">
            ${featuredOf(state).indexOf(rec.id) >= 0 ? '★ 已设为代表作（点击取消）' : '☆ 设为代表作'}
          </button>
          <a class="btn" href="#/evidence">查看证据柜 →</a>
          <a class="btn ghost" href="#/profile">返回 IP 主页</a>
        </div>
      </article>
    </div>`;
  }

  function render(state, param) {
    const p = state.profile || P().seed();
    const comp = P().completeness(p);
    const mat = P().materialStats(p);
    const checks = P().selfChecks(p);
    const reach = checks.filter((c) => c.ok).length;


    return `<div class="view ipg-wrap">
      <div class="ipg">
        <div class="ipg-top">
          <button class="ipg-icon-btn" data-act="prof-qr" title="扫码访问我的 IP 主页" aria-label="显示二维码">${ico('qr', 16)}</button>
          <button class="ipg-icon-btn" data-act="go" data-view="profile-edit" title="编辑档案" aria-label="编辑档案">${ico('pen', 16)}</button>
          <button class="ipg-icon-btn" data-act="prof-copy" title="分享 / 复制主页链接" aria-label="分享主页">${ico('share', 16)}</button>
        </div>

        <section class="ipg-hero">
          <div class="ipg-hero-l">
            ${avatar(p)}
            <h1 class="ipg-name">${U.esc(p.name)}</h1>
            <div class="ipg-handle">${U.esc(p.handle)}${p.ipId ? ` · ${U.esc(p.ipId)}` : ''}</div>
            <p class="ipg-bio">${U.esc(p.q1 || '（还差一句“你是谁”）')}</p>
          </div>
          <ul class="ipg-meta ipg-hero-meta">
            <li><span class="ipg-meta-k">学院</span><span>${ico('id', 15)}${U.esc(p.college || '未填学院')}${p.major ? ` · ${U.esc(p.major)}` : ''}</span></li>
            <li><span class="ipg-meta-k">所在地</span><span>${ico('place', 15)}${U.esc(p.location || '未填所在地')}</span></li>
            <li><span class="ipg-meta-k">邮箱</span><span>${ico('mail', 15)}${U.esc(p.email || '未填邮箱')}</span></li>
            <li><span class="ipg-meta-k">微信</span><span>${ico('chat', 15)}${U.esc(p.wechat || '未填')}</span></li>
          </ul>
        </section>

        <main class="ipg-main">
          ${overview(state, p, comp, mat, checks, reach)}
        </main>
      </div>
    </div>`;
  }

  IPM.registerView({
    id: 'profile', title: 'IP 主页', short: '主页', icon: '我',
    render: (state, param) => render(state, param),
    mount(el) {
      try {
        const st = IPM.store.state;
        const stt = IPM.onboardingStatus ? IPM.onboardingStatus(st) : null;
        if (stt) {
          const evCount = stt.evMiss.length + stt.checkMiss.length
            + stt.aiIssues.filter((x) => /^证据输入/.test(x)).length;
          const sixCount = stt.sixMiss.length
            + stt.aiIssues.filter((x) => /^六维/.test(x)).length;
          const profileCount = (stt.profileDone ? 0 : 1);
          const items = [];
          if (evCount > 0) items.push({
            view: 'evidence-input', label: '证据输入',
            desc: '五问 / 他证 / 一句话 / 三项自检', count: evCount
          });
          if (sixCount > 0) items.push({
            view: 'sixdim-form', label: '六维测量表',
            desc: 'IP 形象 / 兴趣 / 技能 / 人格 / 资源 / 目标', count: sixCount
          });
          if (profileCount > 0) items.push({
            view: 'profile-edit', label: '填写个人 IP 档案',
            desc: '基本信息 / 一句话 / 素材三栏 / 授权核验', count: 1
          });

          const old = document.querySelector ? document.querySelector('.ipg-modal-mask') : null;
          if (old) old.remove();

          const overviewOnly = !/^#\/profile\/.+/.test(String((typeof location !== 'undefined' && location.hash) || ''));
          if (items.length && overviewOnly) {
            const mask = document.createElement('div');
            mask.className = 'ipg-modal-mask';
            mask.innerHTML = `<div class="ipg-modal ipg-modal--list" role="dialog" aria-modal="true" aria-label="待填写的页面">
              <div class="ipg-modal-hd">
                <div><b>还有 ${items.length} 个页面没填完</b>
                  <div class="tiny dim">填完并保存后，这一项会自动消失；三个都完成就不再弹出。</div></div>
                <button class="ipg-modal-x" data-close title="关闭">✕</button>
              </div>
              <div class="ipg-modal-bd">
                <div class="ipg-modal-pages">
                  ${items.map((it) => `<button class="ipg-modal-page" data-act="go" data-view="${U.esc(it.view)}">
                    <span class="ipg-modal-page-ic">${it.view === 'sixdim-form' ? '测' : (it.view === 'profile-edit' ? '档' : '录')}</span>
                    <span class="ipg-modal-page-tx"><b>${U.esc(it.label)}</b><i>${U.esc(it.desc)}</i>
                      <em>还差 ${it.count} 项 · 去填写 →</em></span>
                  </button>`).join('')}
                </div>
              </div>
              <div class="ipg-modal-ft">
                <button class="ipg-btn ghost" data-close>稍后再说</button>
              </div>
            </div>`;
            document.body.appendChild(mask);
            mask.addEventListener('click', (ev) => {
              if (ev.target === mask) { mask.remove(); return; }
              if (ev.target.closest && ev.target.closest('[data-close]')) { mask.remove(); return; }
              if (ev.target.closest && ev.target.closest('[data-act="go"]')) setTimeout(() => mask.remove(), 0);
            });
          }
        }
      } catch (e) { /* 弹窗失败不影响主页渲染 */ }
      hydrateMedia(el);
      const input = document.getElementById('pfFile');
      const picked = document.getElementById('pfPicked');
      if (input && picked) {
        input.addEventListener('change', () => {
          const n = (input.files || []).length;
          picked.textContent = n ? ('已选择 ' + n + ' 个文件') : '未选择文件';
        });
      }
    },
    actions: {
      'prof-archive-export'(el, ctx) {
        const p = ctx.state.profile || {};
        const rows = [
          ['姓名', p.name], ['身份', p.role],
          ['学院 / 专业', [p.college, p.major].filter(Boolean).join(' · ')],
          ['所在地', p.location], ['邮箱', p.email], ['微信', p.wechat],
          ['你是谁', p.q1], ['做什么', p.q2], ['怎么做', p.q3],
          ['能提供什么', p.q4], ['当前台阶', p.stair]
        ].filter((x) => String(x[1] || '').trim());
        const title = '个人 IP 档案' + (p.name ? ' · ' + p.name : '');
        const rowHtml = rows.map(([k, v]) => `<div class="ipe-row"><span>${U.esc(k)}</span><b>${U.esc(v)}</b></div>`).join('');
        const oldMask = document.querySelector('.ipg-export-mask');
        if (oldMask) oldMask.remove();
        const mask = document.createElement('div');
        mask.className = 'ipg-export-mask';
        mask.innerHTML = `<div class="ipg-export" role="dialog" aria-modal="true" aria-label="导出档案">
          <div class="ipg-export-hd"><b>导出档案</b><button class="ipg-modal-x" data-close title="关闭">✕</button></div>
          <div class="ipg-export-body">
            <div class="ipe-preview"><h3>${U.esc(title)}</h3>${rowHtml}</div>
            <div class="btn-row">
              <button class="btn" data-mode="pdf">保存为 PDF</button>
              <button class="btn primary" data-mode="img">保存为图片</button>
              <button class="btn ghost" data-close>取消</button>
            </div>
          </div>
        </div>`;
        document.body.appendChild(mask);
        const close = () => mask.remove();
        mask.addEventListener('click', (ev) => {
          if (ev.target === mask) { close(); return; }
          if (ev.target.closest && ev.target.closest('[data-close]')) { close(); return; }
          const btn = ev.target.closest && ev.target.closest('[data-mode]');
          if (!btn) return;
          const mode = btn.getAttribute('data-mode');
          if (mode === 'pdf') {
            const w = window.open('', '_blank');
            if (!w) { ctx.toast('浏览器拦截了弹窗，请允许后重试', 'err'); return; }
            w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>' + title + '</title>'
              + '<style>body{font:14px/1.8 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:#111;padding:28px 32px}'
              + 'h3{font-size:20px;margin:0 0 16px}.ipe-row{display:flex;gap:14px;border-bottom:1px solid #eee;padding:8px 0}'
              + '.ipe-row span{width:110px;flex:none;color:#666}.ipe-row b{font-weight:500}</style></head><body>'
              + '<h3>' + U.esc(title) + '</h3>' + rowHtml
              + '<script>setTimeout(function(){window.print();},300);</script></body></html>');
            w.document.close();
          } else {
            const W = 760, PAD = 44, LH = 34;
            const canvas = document.createElement('canvas');
            const cctx = canvas.getContext('2d');
            cctx.font = '15px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
            const lines = [];
            rows.forEach(([k, v]) => {
              let line = '';
              const maxW = W - PAD * 2 - 120;
              for (const ch of String(v)) {
                if (cctx.measureText(line + ch).width > maxW) { lines.push([k, line, false]); line = ch; }
                else line += ch;
              }
              lines.push([k, line, true]);
            });
            canvas.width = W;
            canvas.height = 120 + lines.length * LH + 40;
            const g = canvas.getContext('2d');
            g.fillStyle = '#ffffff'; g.fillRect(0, 0, canvas.width, canvas.height);
            g.fillStyle = '#111827'; g.font = '600 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
            g.fillText(title, PAD, 64);
            g.font = '14px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
            lines.forEach(([k, txt, first], i) => {
              const y = 110 + i * LH;
              g.fillStyle = '#6b7280'; if (first) g.fillText(k, PAD, y);
              g.fillStyle = '#111827'; g.fillText(txt, PAD + 110, y);
              g.strokeStyle = '#e5e7eb'; g.beginPath(); g.moveTo(PAD, y + 12); g.lineTo(W - PAD, y + 12); g.stroke();
            });
            const a = document.createElement('a');
            a.download = 'IP档案-' + (p.name || 'me') + '-' + U.day() + '.png';
            a.href = canvas.toDataURL('image/png');
            a.click();
          }
          close();
        });
      },
      'prof-feat'(el, ctx) {
        const id = el.getAttribute('data-id');
        const st = ctx.state;
        st.profile = st.profile || {};
        const list = (st.profile.featured || []).slice(0, 3);
        const idx = list.indexOf(id);
        if (idx >= 0) {
          list.splice(idx, 1);
          ctx.toast('已取消代表作', 'ok');
        } else {
          if (list.length >= 3) { ctx.toast('最多设置 3 个代表作，先取消一个', 'warn'); return; }
          list.push(id);
          ctx.toast('已设为代表作（★）', 'ok');
        }
        st.profile.featured = list;
        IPM.store.save();
        IPM.app.render();
      },
      'prof-qr'(el, ctx) {
        const base = location.origin + location.pathname.replace(/index\.html$/, '');
        const url = base + '#/profile';
        const host = location.hostname;
        const local = /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
        const qrSrc = 'https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=' + encodeURIComponent(url);
        const old = document.querySelector('.ipg-qr-mask');
        if (old) old.remove();
        const mask = document.createElement('div');
        mask.className = 'ipg-qr-mask';
        mask.innerHTML = `<div class="ipg-qr" role="dialog" aria-modal="true" aria-label="我的 IP 主页二维码">
          <div class="ipg-qr-hd"><b>扫码访问我的 IP 主页</b><button class="ipg-modal-x" data-close title="关闭">✕</button></div>
          <div class="ipg-qr-body">
            <img class="ipg-qr-img" alt="IP 主页二维码" src="${qrSrc}">
            <div class="ipg-qr-fallback" hidden>二维码图片加载失败；可复制下方链接，用二维码工具生成。</div>
            <div class="ipg-qr-url mono">${U.esc(url)}</div>
            ${local ? '<div class="ipg-qr-warn">当前是本机/内网地址，只有同一网络的人能访问；要让别人扫码访问，请用 GitHub Pages 线上地址。</div>' : ''}
            <div class="btn-row ipg-qr-acts">
              <button class="btn" data-act="prof-qr-copy" data-url="${U.attr(url)}">复制主页链接</button>
              <button class="btn primary" data-close>关闭</button>
            </div>
          </div>
        </div>`;
        document.body.appendChild(mask);
        const img = mask.querySelector('.ipg-qr-img');
        if (img) img.addEventListener('error', () => { img.hidden = true; const fb = mask.querySelector('.ipg-qr-fallback'); if (fb) fb.hidden = false; });
        mask.addEventListener('click', (ev) => {
          if (ev.target === mask) { mask.remove(); return; }
          const close = ev.target.closest && ev.target.closest('[data-close]');
          if (close) mask.remove();
        });
      },
      'prof-qr-copy'(el, ctx) {
        const url = el.getAttribute('data-url') || '';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => ctx.toast('已复制主页链接', 'ok'), () => ctx.toast('复制失败', 'err'));
          } else throw new Error('no clipboard');
        } catch (e) { ctx.toast('复制失败：' + e.message, 'err'); }
      },
      'prof-copy'(el, ctx) {
        const p = ctx.state.profile || {};
        const text = [p.name, p.q1, p.sentence, p.email].filter(Boolean).join(' · ');
        const url = (typeof location !== 'undefined' ? location.href.split('#')[0] : '') + '#/profile';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text + '  ' + url)
              .then(() => ctx.toast('已复制主页信息（可粘贴到微信/邮件）', 'ok'),
                () => ctx.toast('复制失败：浏览器不允许剪贴板', 'err'));
          } else { throw new Error('no clipboard'); }
        } catch (e) { ctx.toast('复制失败：' + e.message, 'err'); }
      },
      'prof-badge'(el, ctx) {
        const id = ctx.data('id');
        const b = ((ctx.state.profile || {}).achievements || []).find((x) => x.id === id);
        if (!b) return;
        ui.sheet({ title: '成就 · ' + b.label, body: `<p class="mb2">${U.esc(b.desc)}</p><div class="hint-box"><span class="k">口径</span><span>成就来自附件一的核验项与引导卡的三项自检，不靠自评。</span></div>` });
      },
      'prof-upload'(el, ctx) {
        const input = document.getElementById('pfFile');
        const files = input ? Array.prototype.slice.call(input.files || []) : [];
        if (!files.length) { ctx.toast('先选择文件（可多选）', 'warn'); return { render: false }; }
        const noteEl = document.getElementById('pfNote');
        const note = (noteEl && noteEl.value || '').trim();
        ctx.toast('正在上传 ' + files.length + ' 个文件…');
        (async () => {
          let ok = 0;
          for (const f of files) {
            try {
              const rec = await IPM.assetdb.put(f, { name: f.name, mime: f.type });
              const isImg = /^image\//.test(f.type || '');
              IPM.store.patch((s) => {
                s.assets = s.assets || [];
                const ev = IPM.ledger.addEvidence(s, {
                  module: 'materials', name: f.name, kind: isImg ? '图片' : '文件',
                  note: note || 'IP 主页 · 作品上传', assets: [rec.key]
                });
                s.assets.push({
                  key: rec.key, name: f.name, size: rec.size, mime: rec.mime || f.type,
                  sha256: rec.sha256, digestMode: rec.digestMode, kind: isImg ? 'image' : 'file',
                  evidenceId: ev.id, createdAt: U.ts()
                });
              });
              ok++;
            } catch (e) {
              IPM.ui.toast('上传失败：' + (e && e.message || e), 'err');
            }
          }
          if (input) input.value = '';
          const picked = document.getElementById('pfPicked');
          if (picked) picked.textContent = '未选择文件';
          IPM.ui.toast('已上传 ' + ok + ' 个材料（已入证据柜待核）', 'ok');
        })();
        return { render: false };
      },
      'prof-export'(el, ctx) {
        const p = ctx.state.profile || {};
        const comp = P().completeness(p);
        const pkg = {
          system: 'IP-MEDIC · 个人 IP 档案（附件一结构）', generatedAt: U.ts(),
          profile: p, completeness: comp, materialStats: P().materialStats(p), selfChecks: P().selfChecks(p)
        };
        IPM.ui.download('IP-档案-' + (p.name || 'me') + '-' + U.day() + '.json', JSON.stringify(pkg, null, 2));
        ctx.toast('已导出个人档案（含完整度与三栏统计）', 'ok');
      }
    }
  });

  IPM.registerView({
    id: 'work',
    title: '作品详情',
    short: '作品',
    icon: '作',
    render: (state, id) => workDetail(state, id || ''),
    mount(el) { hydrateMedia(el); }
  });
})(typeof globalThis !== 'undefined' ? (globalThis.IPM = globalThis.IPM || {}) : (this.IPM = this.IPM || {}));
