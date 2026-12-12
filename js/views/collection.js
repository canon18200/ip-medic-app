/* ============================================================================
   IP-MEDIC v3 · views/collection.js — IP 集合 + 他人公开主页
   #/collection            分类列表（运动 / 兴趣 / 技能 / 娱乐 / 生活），按点赞 / 粉丝排名
   #/public/<accountId>    某个 IP 账号的主页（只读）
   ========================================================================== */
(function (IPM) {
  'use strict';
  const U = IPM.util, ui = IPM.ui;
  const C = () => IPM.data.collection;

  function currentCat(state) {
    const c = (state.ui && state.ui.colCat) || 'sport';
    return C().catOf(c) ? c : 'sport';
  }
  function currentSort(state) {
    return (state.ui && state.ui.colSort) === 'fans' ? 'fans' : 'likes';
  }

  function tagBar(state) {
    const cur = currentCat(state);
    const counts = C().counts();
    return `<div class="col-tags">
      ${C().CATS.map((c) => `<button class="col-tag${c.id === cur ? ' on' : ''}" data-act="col-cat" data-id="${c.id}">
        <span class="col-tag-ic">${c.icon}</span><b>${U.esc(c.name)}</b><i>${counts[c.id] || 0}</i>
      </button>`).join('')}
    </div>`;
  }

  function sortBar(state) {
    const s = currentSort(state);
    return `<div class="col-sorts">
      <span class="tiny dim">排序</span>
      <button class="col-sort${s === 'likes' ? ' on' : ''}" data-act="col-sort" data-by="likes">按点赞</button>
      <button class="col-sort${s === 'fans' ? ' on' : ''}" data-act="col-sort" data-by="fans">按粉丝</button>
    </div>`;
  }

  function row(state, a, i) {
    const cat = C().catOf(a.cat);
    const s = currentSort(state);
    const main = s === 'fans' ? a.fans : a.likes;
    const rank = i + 1;
    return `<a class="col-row" href="#/public/${U.esc(a.id)}">
      <span class="col-rank${rank <= 3 ? ' top' : ''}">${rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}</span>
      <span class="col-avatar">${U.esc((a.name || 'I').slice(0, 1))}</span>
      <span class="col-main">
        <b>${U.esc(a.name)}</b>
        <i>${U.esc(a.tagline)}</i>
        <em><span class="col-badge">${U.esc(cat ? cat.name : '')}</span>${U.esc(a.handle)} · ${U.esc(a.city)}</em>
      </span>
      <span class="col-stats">
        <span class="col-stat"><b>${C().fmt(main)}</b><i>${s === 'fans' ? '粉丝' : '点赞'}</i></span>
        <span class="col-stat dim"><b>${C().fmt(s === 'fans' ? a.likes : a.fans)}</b><i>${s === 'fans' ? '点赞' : '粉丝'}</i></span>
        <span class="col-go">进主页 →</span>
      </span>
    </a>`;
  }

  function collectionView(state) {
    const cat = currentCat(state);
    const info = C().catOf(cat);
    const list = C().ranking(cat, currentSort(state));
    return `<div class="view col-view">
      ${ui.head({
      eyebrow: 'IP 社区 · 发现',
      title: '看看同方向的人，<em>做到哪一步了</em>',
      sub: '运动 / 兴趣 / 技能 / 娱乐 / 生活 / 美食 / 旅行 / 学习 / 穿搭 / 宠物；列表按点赞或粉丝排名，点账号看完整 IP 主页。'
    })}
      ${tagBar(state)}
      <div class="col-bar">
        <div class="tiny dim">${U.esc(info ? info.desc : '')} · 共 ${list.length} 个账号</div>
        ${sortBar(state)}
      </div>
      <div class="col-list">${list.map((a, i) => row(state, a, i)).join('')}</div>
      ${ui.hint('怎么用', '先找到和你同一分类、但排名靠前的账号：看他发什么、怎么举证、怎么承接；再回「拆解」页把自己的账号拆一遍。')}
    </div>`;
  }

  function publicView(state, id) {
    const a = C().byId(id);
    if (!a) {
      return `<div class="view"><div class="card"><div class="card-bd">
        <div class="h2">没有找到这个 IP 账号</div>
        <div class="btn-row mt3"><a class="btn primary" href="#/collection">← 返回 IP 集合</a></div>
      </div></div></div>`;
    }
    const cat = C().catOf(a.cat);
    const dimsMap = C().DIMS_NAME;
    const keys = Object.keys(dimsMap);
    const basis = keys.map((k) => a.dims[k] || 0);
    const items = keys.map((k, i) => ({
      label: dimsMap[k], value: basis[i],
      scores: [
        { value: basis[i], color: '#2f81f7' },
        { value: Math.max(0, Math.min(100, Math.round(basis[i] * 0.8 + (a.likes >= 60000 ? 14 : 7)))), color: '#3fb950' },
        { value: Math.max(0, Math.min(100, Math.round(basis[i] * 0.9 + a.works.length * 2))), color: '#f85149' }
      ]
    }));
    const chartSeries = [
      { name: '有效性', color: '#2f81f7', values: items.map((x) => x.scores[0].value) },
      { name: '数量', color: '#3fb950', values: items.map((x) => x.scores[1].value) },
      { name: '质量', color: '#f85149', values: items.map((x) => x.scores[2].value) }
    ];
    const avg = Math.round(basis.reduce((x, y) => x + y, 0) / basis.length);
    const archiveRows = [
      ['账号', a.name], ['账号 ID', a.handle], ['领域', cat ? cat.name : '—'],
      ['所在地', a.city], ['粉丝', C().fmt(a.fans)], ['点赞', C().fmt(a.likes)],
      ['代表作', a.works.length + ' 件'], ['一句话', a.tagline]
    ];
    const worksCards = a.works.map((w, i) => `<article class="xg-card">
      <span class="xg-cover${i % 2 ? ' is-text' : ''}">
        <span class="xg-text-badge">${['🎬', '📷', '📐'][i % 3]} 代表作</span>
      </span>
      <span class="xg-bd">
        <b>${U.esc(w)}</b>
        <i>${U.esc(a.tagline)}</i>
        <em>${U.esc(cat ? cat.name : '')} · 公开作品 · ${U.esc(a.city)}</em>
      </span>
    </article>`).join('');

    return `<div class="view ipg-wrap">
      <div class="ipg">
        <div class="ipg-top">
          <a class="ipg-icon-btn" href="#/collection" title="返回 IP 集合" aria-label="返回 IP 集合">←</a>
        </div>

        <section class="ipg-hero">
          <div class="ipg-hero-l">
            <div class="ipg-avatar"><span>${U.esc((a.name || 'I').slice(0, 1))}</span>
              <svg class="ipg-avatar-ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57"/></svg>
            </div>
            <h1 class="ipg-name">${U.esc(a.name)}</h1>
            <div class="ipg-handle">${U.esc(a.handle)} · ${U.esc(a.city)}</div>
            <p class="ipg-bio">${U.esc(a.tagline)}</p>
          </div>
          <ul class="ipg-meta ipg-hero-meta">
            <li><span class="ipg-meta-k">领域</span><span>${U.esc(cat ? cat.name : '—')}</span></li>
            <li><span class="ipg-meta-k">所在地</span><span>${U.esc(a.city)}</span></li>
            <li><span class="ipg-meta-k">粉丝</span><span>${C().fmt(a.fans)}</span></li>
            <li><span class="ipg-meta-k">点赞</span><span>${C().fmt(a.likes)}</span></li>
          </ul>
        </section>

        <main class="ipg-main">
          <section class="ipg-card ipg-radar" id="ipgRadar">
            <div class="ipg-card-hd">六维雷达 · 作品融合分
              <span class="ipg-muted">有效性 40% · 数量 30% · 质量 30%</span></div>
            <div class="ipg-radar-top">
              <b class="ipg-radar-num">${avg}<small>%</small></b>
              <span class="ipg-radar-lb">六维融合分</span>
              <span class="ipg-radar-chip">粉丝 <b>${C().fmt(a.fans)}</b></span>
              <span class="ipg-radar-chip">点赞 <b>${C().fmt(a.likes)}</b></span>
            </div>
            <div class="dim-radar-flex">
              <div class="ipg-radar-svg">${ui.radar(items, 300, { series: chartSeries, label: '账号六维雷达' })}</div>
              ${ui.radarRules()}
            </div>
          </section>

          <section class="ipg-card ipg-archive" id="ipgArchive">
            <div class="ipg-card-hd">档案<span class="ipg-muted">公开主页 · 只读</span></div>
            <div class="ipg-arch-grid">
              ${archiveRows.map(([k, v]) => `<div class="ipg-arch-item"><span>${U.esc(k)}</span><b>${U.esc(v)}</b></div>`).join('')}
            </div>
            <div class="btn-row mt2">
              <a class="ipg-btn" href="#/collection">← 返回 IP 集合</a>
            </div>
          </section>

          <div class="ipg-sec" id="ipgWorks">作品<span class="ipg-sec-hint">${a.works.length} 件 · 公开作品</span></div>
          <div class="xg-grid">${worksCards}</div>
        </main>
      </div>
    </div>`;
  }

  IPM.registerView({
    id: 'collection',
    title: 'IP 集合',
    short: 'IP 集合',
    icon: '集',
    render: (state) => collectionView(state),
    actions: {
      'col-cat'(el, ctx) {
        ctx.state.ui = ctx.state.ui || {};
        ctx.state.ui.colCat = el.getAttribute('data-id') || 'sport';
        IPM.store.save();
      },
      'col-sort'(el, ctx) {
        ctx.state.ui = ctx.state.ui || {};
        ctx.state.ui.colSort = el.getAttribute('data-by') === 'fans' ? 'fans' : 'likes';
        IPM.store.save();
      }
    }
  });

  IPM.registerView({
    id: 'public',
    title: 'IP 主页（公开）',
    short: '公开主页',
    icon: '人',
    render: (state, id) => publicView(state, id || ''),
    actions: {}
  });
})(typeof globalThis !== 'undefined' ? (globalThis.IPM = globalThis.IPM || {}) : (this.IPM = this.IPM || {}));
