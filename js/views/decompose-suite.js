/* ============================================================================
   IP-MEDIC v3 · views/decompose-suite.js — 拆解页（只保留「已有 IP」）
   功能：输入 / 上传文件 → 开始拆解 → 生成拆解报告（优势 / 不足 / 建议）
   报告下方接「机会点」板块（四维评分，6 个领域）
   ========================================================================== */
(function (IPM) {
  'use strict';
  const U = IPM.util, ui = IPM.ui;

  /* ------------------------------------------------------------ 机会点数据 */
  const FIELDS = [
    { id: 'local', name: '本地生活（小店 / 文旅）', need: 86, comp: 58, deliv: 82, fit: 88,
      why: '你能直接进店拍、当天出片；需求真实、决策链短' },
    { id: 'heritage', name: '非遗 / 手作数字化', need: 72, comp: 34, deliv: 76, fit: 92,
      why: '供给稀缺、有机构预算；你的纹样再设计正好对口' },
    { id: 'edu', name: '校园培训 / 课程内容', need: 78, comp: 66, deliv: 70, fit: 64,
      why: '需求稳定、复购高；但同质化竞争大，要靠结果说话' },
    { id: 'brand', name: '品牌视觉外包', need: 70, comp: 78, deliv: 74, fit: 58,
      why: '单价高、要求也高；需要 2–3 个品牌案例才谈得下来' },
    { id: 'ai', name: 'AI 工具教学 / 工作流', need: 82, comp: 72, deliv: 66, fit: 50,
      why: '热度高但变化快；适合做副线，不适合做主线' },
    { id: 'gov', name: '政务 / 校园宣传片', need: 66, comp: 60, deliv: 70, fit: 62,
      why: '预算稳、周期长；需要一个可信主体背书' }
  ];

  const score = (f) => Math.round(f.need * 0.3 + (100 - f.comp) * 0.2 + f.deliv * 0.2 + f.fit * 0.3);

  function opportunityBlock(state) {
    const list = FIELDS.map((f) => ({ ...f, s: score(f) })).sort((x, y) => y.s - x.s);
    return `<section class="card dv-opp-wrap">
      <div class="card-hd">
        <h3>机会点</h3>
        <span class="hint">需求 30% · 竞争（越低越好）20% · 可交付 20% · 证据匹配 30%</span>
      </div>
      <div class="card-bd">
        <div class="grid2">
          ${list.map((f, i) => `<section class="card dv-opp">
            <div class="between">
              <b>${i === 0 ? '🥇 ' : i === 1 ? '🥈 ' : i === 2 ? '🥉 ' : ''}${U.esc(f.name)}</b>
              <span class="dv-opp-s">${f.s}</span>
            </div>
            <div class="dv-opp-bars">
              ${[['需求', f.need], ['竞争（越低越好）', 100 - f.comp], ['可交付', f.deliv], ['证据匹配', f.fit]].map(([k, v]) => `
                <div class="dv-bar"><span>${k}</span><div class="bar"><i style="width:${v}%"></i></div><em>${v}</em></div>`).join('')}
            </div>
            <div class="dv-opp-why">${U.esc(f.why)}</div>
          </section>`).join('')}
        </div>
        ${ui.hint('怎么用', '先做「证据匹配」最高的那个领域，用 1 次小交付换 1 条真实证据；再回头改「机会点」评分。')}
      </div>
    </section>`;
  }

  /* ------------------------------------------------------------ 拆解分析 */
  function reviewOf(state) {
    const r = (state.decompose && state.decompose.review) || null;
    if (!r) return null;
    const six = (() => { try { return IPM.engine.sixdim.analyzeAll(state); } catch (e) { return null; } })();
    const reds = six ? (six.reds || []).length : 0;
    const ev = (state.evidence || []).filter((e) => e.status === '已核').length;
    const text = String(r.text || '');
    const has = (k) => new RegExp(k, 'i').test(text);
    const pros = [];
    const cons = [];
    if (has('作品|案例|portfolio')) pros.push('有可展示的作品/案例，这是最强的一条'); else cons.push('没提到作品：先补 1 件能打开的代表作');
    if (has('粉丝|赞|播放|关注')) pros.push('有可见的传播数据，可以拿来对齐市场指数'); else cons.push('没有传播数据：市场认可度无法判断');
    if (has('链接|账号|主页|公众号|小红书|抖音|B站|小程序')) pros.push('有对外入口，能承接流量'); else cons.push('没有对外入口：别人看完不知道去哪找你');
    if (has('合作|客户|订单|付费|报价')) pros.push('有真实交易记录，说明被需要'); else cons.push('没有交易记录：先用 1 次小交付验证需求');
    if (reds) cons.push('六维当前有 ' + reds + ' 项标红，先清这些再谈包装');
    if (ev < 3) cons.push('已核证据只有 ' + ev + ' 条：先把做过的事入柜');
    const files = (r.files || []);
    if (files.length) pros.push('已上传 ' + files.length + ' 份材料作为拆解依据');
    return { r, pros, cons, files, text };
  }

  /* 拆解报告里的五个指数：把本次上传的材料按「待核证据」计入 */
  function indicesForReport(state, files) {
    const clone = Object.assign({}, state);
    clone.evidence = (state.evidence || []).slice();
    (files || []).forEach(() => clone.evidence.push({ status: '待核' }));
    try { return IPM.engine.indices.compute(clone); } catch (e) { return []; }
  }

  function indicesBlock(state, files) {
    const list = indicesForReport(state, files);
    if (!list.length) return '';
    return `<div class="dv-sec-t mt3">五个指数（含本次上传材料）</div>
      <div class="dv-idx">
        ${list.map((x) => `<div class="dv-idx-a t-${x.id === 'risk' ? 'red' : x.id === 'growth' ? 'purple' : x.id === 'market' ? 'amber' : x.id === 'potential' ? 'green' : 'blue'}">
          <span>${U.esc(x.name)}</span>
          <b>${x.score}</b>
          <em>${U.esc(x.level)}</em>
        </div>`).join('')}
      </div>
      <div class="tiny dim mt2">本次上传 ${(files || []).length} 份材料按「待核证据」计入；核验后成长与市场指数会再升。</div>`;
  }

  const SUGGEST = [
    '先补 1 件代表作并入库（照片 / 文件 / 链接都行），这是所有判断的地基',
    '把账号主页改成「我是谁 + 能提供什么 + 怎么找我」三行，二维码放上去',
    '用 1 次小交付换 1 条真实证据，再重算性价比与市场指数',
    '有交易后立刻补授权与报价口径，避免「可以但不敢收钱」'
  ];

  /* ------------------------------------------------------------ 页面 */
  function reviewView(state) {
    const v = reviewOf(state);
    const text = (state.decompose && state.decompose.review && state.decompose.review.text) || '';
    const files = (v && v.files) || [];

    return `<div class="view">
      ${ui.head({
      eyebrow: 'IP 总览 · 拆解',
      title: '已有 IP / 项目 / 账号：<em>上传材料，生成拆解报告</em>',
      sub: '把账号主页、项目链接或一段描述粘进来（也可以直接上传截图 / 文档）；点「开始拆解」生成优势、不足与建议，报告下方给出机会点。'
    })}

      <section class="card">
        <div class="card-bd">
          <div class="field"><span class="label">要拆的是什么<small>粘链接、账号名或一段描述都行</small></span>
            ${ui.textarea({ act: 'dv-text', rows: 4, value: text, placeholder: '例：小红书 @小满的纹样铺，粉丝 1.2k，发过 23 篇纹样笔记，接过 2 单定制，没有主页链接和报价' })}
          </div>

          <div class="dv-upload">
            <label class="dv-pick" for="dvFile"><span>📎 上传材料（截图 / 文档 / 数据导出）</span></label>
            <input type="file" id="dvFile" multiple hidden
              accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.zip">
            <span class="dv-up-hint">${files.length
        ? '已上传 ' + files.length + ' 份：' + files.map((f) => U.esc(f.name)).join('、')
        : '可多选；文本类文件会自动读入上面的输入框'}</span>
          </div>

          <div class="btn-row">
            ${ui.btn({ label: '开始拆解', act: 'dv-analyze', cls: 'primary' })}
            ${ui.btn({ label: '清空', act: 'dv-clear', cls: 'ghost' })}
          </div>
          <span class="help">只看你自己提供的公开信息，不抓取、不登录、不评价人；文件只存在本机 / 你自己的账号下。</span>
        </div>
      </section>

      ${v ? `<section class="card dv-report">
        <div class="card-hd"><h3>拆解报告</h3><span class="hint">依据：你提供的描述${v.files.length ? ' + ' + v.files.length + ' 份材料' : ''}</span></div>
        <div class="card-bd">
          <div class="grid2">
            <div>
              <div class="dv-sec-t">优势（${v.pros.length}）</div>
              <ul class="dv-list ok">${v.pros.map((p) => `<li>${U.esc(p)}</li>`).join('') || '<li>暂未识别到明显优势</li>'}</ul>
            </div>
            <div>
              <div class="dv-sec-t">不足（${v.cons.length}）</div>
              <ul class="dv-list bad">${v.cons.map((p) => `<li>${U.esc(p)}</li>`).join('') || '<li>没发现结构性缺口</li>'}</ul>
            </div>
          </div>
          <div class="dv-sec-t mt3">建议（按优先级）</div>
          <div class="stack tight">
            ${SUGGEST.map((s, i) => `<div class="kv"><span class="k">${i + 1}</span><span class="v">${U.esc(s)}</span></div>`).join('')}
          </div>
          ${v.files.length ? `<div class="dv-sec-t mt3">附件（${v.files.length}）</div>
            <div class="btn-row">${v.files.map((f) => `<span class="chip">${U.esc(f.name)}</span>`).join('')}</div>` : ''}
          ${indicesBlock(state, v.files)}
        </div>
      </section>

      ${opportunityBlock(state)}` : ''}
    </div>`;
  }

  IPM.registerView({
    id: 'decompose-review',
    title: '已有 IP 拆解', short: '拆解', icon: '拆',
    render: reviewView,
    mount(el) {
      const input = document.getElementById('dvFile');
      if (!input) return;
      input.addEventListener('change', async () => {
        const files = Array.prototype.slice.call(input.files || []);
        if (!files.length) return;
        IPM.ui.toast('正在上传 ' + files.length + ' 份材料…');
        for (const f of files) {
          try {
            const rec = await IPM.assetdb.put(f, { name: f.name, mime: f.type });
            let extra = '';
            if (/\.(txt|md)$/i.test(f.name) && f.size < 1024 * 1024) {
              extra = await new Promise((resolve) => {
                try {
                  const fr = new FileReader();
                  fr.onload = () => resolve(String(fr.result || '').slice(0, 4000));
                  fr.onerror = () => resolve('');
                  fr.readAsText(f);
                } catch (e) { resolve(''); }
              });
            }
            IPM.store.patch((s) => {
              s.decompose = s.decompose || {};
              s.decompose.review = s.decompose.review || { text: '', files: [] };
              s.decompose.review.files = s.decompose.review.files || [];
              s.decompose.review.files.push({ key: rec.key, name: f.name, size: rec.size, sha256: rec.sha256 });
              if (extra) s.decompose.review.text = (s.decompose.review.text ? s.decompose.review.text + '\n' : '') + extra;
            });
          } catch (e) { IPM.ui.toast('上传失败：' + (e && e.message || e), 'err'); }
        }
        if (input) input.value = '';
        IPM.ui.toast('材料已上传，可以点「开始拆解」', 'ok');
      });
    },
    inputs: {
      'dv-text'(el, ctx) {
        ctx.state.decompose = ctx.state.decompose || {};
        ctx.state.decompose.review = ctx.state.decompose.review || { text: '', files: [] };
        ctx.state.decompose.review.text = el.value;
        IPM.store.save();
        return { render: false };
      }
    },
    changes: { 'dv-text'() { return { render: false }; } },
    actions: {
      'dv-analyze'(el, ctx) {
        const r = (ctx.state.decompose && ctx.state.decompose.review) || null;
        const text = String((r && r.text) || '').trim();
        const files = (r && r.files) || [];
        if (!text && !files.length) { ctx.toast('先粘贴一个账号 / 链接 / 描述，或上传一份材料', 'warn'); return { render: false }; }
        ctx.state.decompose = ctx.state.decompose || {};
        ctx.state.decompose.review = { text: text || '（仅上传了材料）', files: files, at: U.ts() };
        IPM.store.save();
        ctx.toast('拆解报告已生成（下方接机会点）', 'ok');
      },
      'dv-clear'(el, ctx) {
        ctx.state.decompose = ctx.state.decompose || {};
        ctx.state.decompose.review = null;
        IPM.store.save();
      }
    }
  });
})(typeof globalThis !== 'undefined' ? (globalThis.IPM = globalThis.IPM || {}) : (this.IPM = this.IPM || {}));
