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
      eyebrow: 'IP 集合 · 发现',
      title: '看看同方向的人，<em>做到哪一步了</em>',
      sub: '按运动 / 兴趣 / 技能 / 娱乐 / 生活分类；列表按点赞或粉丝排名，点账号看完整 IP 主页。'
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
        <div class="btn-row mt3">${ui.btn({ label: '← 返回 IP 集合', act: 'go', data: 'data-view="collection"', cls: 'primary' })}</div>
      </div></div></div>`;
    }
    const cat = C().catOf(a.cat);
    const dims = C().DIMS_NAME;
    const items = Object.keys(dims).map((k) => ({ label: dims[k], value: a.dims[k] || 0 }));
    const keys = Object.keys(dims);
    const basis = keys.map((k) => a.dims[k] || 0);
    const chartSeries = [
      { name: '有效性', color: '#2f81f7', values: basis },
      { name: '数量', color: '#3fb950', values: basis.map((v) => Math.max(0, Math.min(100, Math.round(v * 0.8 + (a.likes >= 60000 ? 14 : 7))))) },
      { name: '质量', color: '#f85149', values: basis.map((v) => Math.max(0, Math.min(100, Math.round(v * 0.9 + a.works.length * 2)))) }
    ];
    const avg = Math.round(items.reduce((s, x) => s + x.value, 0) / items.length);

    return `<div class="view pub-view">
      <div class="pub-top">
        <a class="btn ghost" href="#/collection">← 返回 IP 集合</a>
        <span class="tiny dim">公开主页 · 只读</span>
      </div>

      <section class="card pub-hero">
        <div class="card-bd">
          <div class="pub-hero-main">
            <span class="pub-avatar">${U.esc((a.name || 'I').slice(0, 1))}</span>
            <div class="pub-id">
              <h1>${U.esc(a.name)}</h1>
              <div class="tiny dim">${U.esc(a.handle)} · ${U.esc(a.city)} · <span class="col-badge">${U.esc(cat ? cat.name : '')}</span></div>
              <p>${U.esc(a.tagline)}</p>
            </div>
            <div class="pub-acts">
              ${ui.btn({ label: '去拆解这个账号', act: 'go', data: 'data-view="decompose-review"', cls: 'primary' })}
            </div>
          </div>
          <div class="pub-stats">
            <div class="pub-stat"><b>${C().fmt(a.fans)}</b><span>粉丝</span></div>
            <div class="pub-stat"><b>${C().fmt(a.likes)}</b><span>点赞</span></div>
            <div class="pub-stat"><b>${a.works.length}</b><span>代表作</span></div>
            <div class="pub-stat"><b>${avg}</b><span>六维均值</span></div>
          </div>
        </div>
      </section>

      <div class="pub-cols">
        <section class="card">
          <div class="card-hd"><h3>六维雷达</h3><span class="hint">账号公开数据 · 100 分制</span></div>
          <div class="card-bd">
            <div class="pub-radar">${ui.radar(items, 260, { series: chartSeries, label: '六维雷达：有效性 / 数量 / 质量' })}</div>
            <div class="pub-dims">${items.map((x) => `<div class="pub-dim">
              <span>${U.esc(x.label)}</span>
              <div class="bar"><i style="width:${x.value}%"></i></div><em>${x.value}</em>
            </div>`).join('')}</div>
          </div>
        </section>

        <section class="card">
          <div class="card-hd"><h3>代表作品</h3><span class="hint">${a.works.length} 件</span></div>
          <div class="card-bd">
            <div class="pub-works">
              ${a.works.map((w, i) => `<div class="pub-work t${(i % 3) + 1}">
                <span class="pub-work-ic">${['🎬', '📷', '📐'][i % 3]}</span>
                <b>${U.esc(w)}</b>
              </div>`).join('')}
            </div>
            ${ui.hint('只读', '这是演示数据里的 IP 账号；真实账号的主页由本人授权后展示。')}
          </div>
        </section>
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
