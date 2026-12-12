/* ============================================================================
   IP-MEDIC v3 · views/sixdim-form.js — IP 六维雷达测量表
   六个模块：IP 形象（上传社交账号首页） / 兴趣 / 技能 / 人格（4 道 MBTI） /
   资源（设备 / 企业 / 人脉） / 目标（职业 + 人生）
   注册页与「证据库 · 证据输入 · 六维测量表」共用本页（同一套数据）
   ========================================================================== */
(function (IPM) {
  'use strict';
  const U = IPM.util, ui = IPM.ui;

  const MBTI = [
    { id: 'q1', q: '人多聚会结束后，你更想：', a: '再聊一会儿，认识新朋友（E）', b: '独处回血，谁也别找我（I）', aKey: 'E', bKey: 'I' },
    { id: 'q2', q: '进入一个全是陌生人的场合：', a: '主动打招呼，很快聊开（E）', b: '先观察，等别人来找我（I）', aKey: 'E', bKey: 'I' },
    { id: 'q3', q: '需要想清楚一件事时：', a: '边和人聊边说，越说越明白（E）', b: '一个人先想明白再开口（I）', aKey: 'E', bKey: 'I' },
    { id: 'q4', q: '学一个新工具，你更舒服的方式：', a: '先看具体步骤，跟着做一遍（S）', b: '先弄懂整体原理，再自己摸索（N）', aKey: 'S', bKey: 'N' },
    { id: 'q5', q: '判断一件事，你更相信：', a: '事实、经验、能验证的东西（S）', b: '直觉、可能性、还没发生的事（N）', aKey: 'S', bKey: 'N' },
    { id: 'q6', q: '描述自己的作品时，你更习惯：', a: '讲清细节、做法和步骤（S）', b: '讲想法、感觉和背后的概念（N）', aKey: 'S', bKey: 'N' },
    { id: 'q7', q: '朋友找你倾诉，你的第一反应：', a: '帮他把问题拆开、想办法（T）', b: '先接住情绪，让他说完（F）', aKey: 'T', bKey: 'F' },
    { id: 'q8', q: '做决定时，你更看重：', a: '逻辑、规则、结果是否合理（T）', b: '人情、感受、大家是否舒服（F）', aKey: 'T', bKey: 'F' },
    { id: 'q9', q: '被批评时，你更先在意：', a: '对方说得有没有道理（T）', b: '对方说话的态度和情绪（F）', aKey: 'T', bKey: 'F' },
    { id: 'q10', q: '出门旅行，你更舒服的方式：', a: '行程排好，按计划走（J）', b: '走到哪算哪，临时改也行（P）', aKey: 'J', bKey: 'P' },
    { id: 'q11', q: '面对一个截止日期明确的任务：', a: '提前拆好步骤，尽早完成（J）', b: '先放着，临近截止再冲刺（P）', aKey: 'J', bKey: 'P' },
    { id: 'q12', q: '桌面、文件、素材的整理习惯：', a: '分类清楚，固定位置（J）', b: '顺手就行，能找到就好（P）', aKey: 'J', bKey: 'P' }
  ];

  function data(state) {
    state.sixdimForm = state.sixdimForm || {};
    const f = state.sixdimForm;
    f.interests = f.interests || '';
    f.skills = f.skills || '';
    f.resources = f.resources || '';
    f.goal = f.goal || '';
    f.career = f.career || '';
    f.mbti = f.mbti || {};
    return f;
  }

  function mbtiType(f) {
    const pairs = [['E', 'I'], ['S', 'N'], ['T', 'F'], ['J', 'P']];
    return pairs.map(([A, B], g) => {
      let na = 0, nb = 0;
      for (let i = g * 3; i < g * 3 + 3; i++) {
        const v = (f.mbti || {})[MBTI[i].id];
        if (v === A) na += 1;
        if (v === B) nb += 1;
      }
      return na >= nb ? A : B;
    }).join('');
  }

  function renderForm(state, opts) {
    opts = opts || {};
    const f = data(state);
    const type = mbtiType(f);
    const missing = [];
    if (!f.avatarName) missing.push('IP 形象（社交账号首页截图）');
    if (!f.interests.trim()) missing.push('兴趣');
    if (!f.skills.trim()) missing.push('技能');
    if (MBTI.some((m) => !f.mbti[m.id])) missing.push('人格 12 题');
    if (!f.resources.trim()) missing.push('资源');
    if (!f.career.trim()) missing.push('职业目标');
    if (!f.goal.trim()) missing.push('人生目标');

    return `<section class="card sdf">
      <div class="card-hd">
        <h3>IP 六维雷达测量表</h3>
        <span class="hint">6 个模块 · 已填 ${6 - missing.length}/6</span>
      </div>
      <div class="card-bd">
        <div class="sdf-lead">六个模块都填完，才会生成你的六维雷达；没填的模块不猜、不默认。</div>

        <!-- ① IP 形象 -->
        <div class="sdf-sec ${f.avatarName ? 'ok' : ''}" id="sdfAvatar">
          <div class="sdf-h"><b>① IP 形象</b><span class="tiny dim">上传你社交账号的个人首页截图（小红书 / 抖音 / B 站 / 视频号都行）</span></div>
          <div class="sdf-up">
            <label class="dv-pick" for="sdfFile">📎 选择图片 / 截图</label>
            <input type="file" id="sdfFile" accept="image/*" hidden>
            <span class="tiny ${f.avatarName ? '' : 'warn'}">${f.avatarName ? '已上传：' + U.esc(f.avatarName) : '还没上传（必填）'}</span>
          </div>
        </div>

        <!-- ② 兴趣 -->
        <div class="sdf-sec ${f.interests.trim() ? 'ok' : ''}">
          <div class="sdf-h"><b>② 兴趣</b><span class="tiny dim">写 2–3 个你真心会花时间的兴趣</span></div>
          ${ui.textarea({ act: 'sdf-interest', rows: 2, value: f.interests, placeholder: '例：非遗纹样、城市扫街摄影、篮球' })}
        </div>

        <!-- ③ 技能 -->
        <div class="sdf-sec ${f.skills.trim() ? 'ok' : ''}">
          <div class="sdf-h"><b>③ 技能</b><span class="tiny dim">写 2–3 个你最擅长的技能（能交付、能举证）</span></div>
          ${ui.textarea({ act: 'sdf-skill', rows: 2, value: f.skills, placeholder: '例：纹样再设计、短视频拍摄剪辑、AI 出图工作流' })}
          <div class="sdf-up">
            <button class="btn ghost" data-act="sdf-skill-upload">📎 上传技能作品 / 文件</button>
            <input type="file" id="sdfSkillFile" hidden multiple
              accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.zip,.mp4,.mov">
            <span class="tiny dim">${(() => { const n = (state.evidence || []).filter((e) => e.module === 'sixdim' && e.dim === 'ability' && e.kind === '作品材料').length; return n ? ('已上传 ' + n + ' 份，已同步到证据柜（待核）') : '上传作品/文件，同步存入证据柜（待核）'; })()}</span>
          </div>
        </div>

        <!-- ④ 人格 -->
        <div class="sdf-sec ${MBTI.every((m) => f.mbti[m.id]) ? 'ok' : ''}">
          <div class="sdf-h"><b>④ 人格（12 道 MBTI）</b>
            <span class="tiny dim">凭第一反应选，不用想太久 · <a href="https://zhuanlan.zhihu.com/p/1911961592146396791" target="_blank" rel="noopener">参考题源</a></span></div>
          <div class="sdf-mbti">
            ${MBTI.map((m) => `<div class="sdf-q" data-q="${m.id}">
              <div class="sdf-q-t">${U.esc(m.q)}</div>
              <div class="sdf-opts">
                <button class="sdf-opt ${f.mbti[m.id] === m.aKey ? 'on' : ''}" data-act="sdf-mbti" data-q="${m.id}" data-k="${m.aKey}">A · ${U.esc(m.a)}</button>
                <button class="sdf-opt ${f.mbti[m.id] === m.bKey ? 'on' : ''}" data-act="sdf-mbti" data-q="${m.id}" data-k="${m.bKey}">B · ${U.esc(m.b)}</button>
              </div>
            </div>`).join('')}
          </div>
          ${type.length === 4 ? `<div class="sdf-type">你的类型：<b>${U.esc(type)}</b></div>` : ''}
        </div>

        <!-- ⑤ 资源 -->
        <div class="sdf-sec ${f.resources.trim() ? 'ok' : ''}">
          <div class="sdf-h"><b>⑤ 资源</b><span class="tiny dim">你拥有的设备、企业 / 机构关系、人脉（写具体的，不写「很多」）</span></div>
          ${ui.textarea({ act: 'sdf-resource', rows: 2, value: f.resources, placeholder: '例：相机 1 台、剪映会员；能联系 2 家非遗工坊、1 个学院学生会；导师可介绍文旅局' })}
        </div>

        <!-- ⑥ 目标（拆成两个输入框） -->
        <div class="sdf-sec ${f.career.trim() && f.goal.trim() ? 'ok' : ''}">
          <div class="sdf-h"><b>⑥ 目标</b><span class="tiny dim">职业目标、人生目标各写一句</span></div>
          <div class="field"><span class="label">职业目标<small>毕业后 1–3 年想靠什么站稳</small></span>
            ${ui.textarea({ act: 'sdf-career', rows: 2, value: f.career, placeholder: '例：毕业前成为本地非遗商家的御用内容供应商，月接 3 单' })}
          </div>
          <div class="field mt2"><span class="label">人生目标<small>更长期想成为什么样的人 / 留下什么</small></span>
            ${ui.textarea({ act: 'sdf-goal', rows: 2, value: f.goal, placeholder: '例：让绵州的老手艺被更多年轻人看见，并带出 10 个学徒' })}
          </div>
        </div>

        <div class="sdf-foot">
          <span class="sdf-miss">${missing.length ? '还差：' + missing.join('、') : '六个模块已填完'}</span>
          <span class="grow"></span>
          ${ui.btn({ label: '保存六维测量表', act: 'sdf-save', cls: 'primary' })}
        </div>
        ${opts.gated ? '' : ui.hint('和注册页是同一份数据', '这里填的与注册时一致；改完保存即可，六维雷达会按新数据重算。')}
      </div>
    </section>`;
  }

  IPM.sixdimForm = { MBTI, data, mbtiType, renderForm };

  IPM.registerView({
    id: 'sixdim-form',
    title: 'IP 六维雷达测量表',
    short: '六维测量',
    icon: '测',
    render(state) {
      return `<div class="view">${ui.head({
        eyebrow: '证据库 · 六维测量表',
        title: 'IP 六维雷达测量表',
        sub: '六个模块：IP 形象（首页截图）/ 兴趣 / 技能 / 人格（4 题）/ 资源 / 目标；填完生成六维雷达。'
      })}${renderForm(state)}</div>`;
    },
    mount(el) {
      const input = document.getElementById('sdfFile');
      if (input) {
        input.addEventListener('change', async () => {
          const file = (input.files || [])[0];
          if (!file) return;
          try {
            const rec = await IPM.assetdb.put(file, { name: file.name, mime: file.type });
            IPM.store.patch((s) => {
              s.sixdimForm = s.sixdimForm || {};
              s.sixdimForm.avatarKey = rec.key;
              s.sixdimForm.avatarName = file.name;
              s.sixdimForm.avatarSha = rec.sha256;
            });
            IPM.ui.toast('首页截图已上传', 'ok');
          } catch (e) { IPM.ui.toast('上传失败：' + (e && e.message || e), 'err'); }
          input.value = '';
        });
      }
      const skill = document.getElementById('sdfSkillFile');
      if (!skill) return;
      skill.addEventListener('change', async () => {
        const files = Array.from(skill.files || []);
        if (!files.length) return;
        let ok = 0;
        for (const f of files) {
          try {
            const rec = await IPM.assetdb.put(f, { name: f.name, mime: f.type });
            const isImg = /^image\//.test(f.type || '');
            const isVid = /^video\//.test(f.type || '');
            IPM.store.patch((s) => {
              const entry = IPM.ledger.addEvidence(s, {
                module: 'sixdim', dim: 'ability', name: '技能材料：' + f.name,
                kind: '作品材料', note: '六维测量表 · 技能 上传' + (isVid ? ' · 视频' : isImg ? ' · 图片' : ''),
                assets: [rec.key]
              });
              s.assets = s.assets || [];
              s.assets.push({
                key: rec.key, name: f.name, size: rec.size, mime: f.type || rec.mime,
                sha256: rec.sha256, evidenceId: entry.id,
                kind: isImg ? 'image' : (isVid ? 'video' : 'file')
              });
            });
            ok += 1;
          } catch (e) { IPM.ui.toast('上传失败：' + (e && e.message || e), 'err'); }
        }
        if (ok) {
          IPM.ui.toast('已上传 ' + ok + ' 个技能文件，并同步到证据柜（待核）', 'ok');
          IPM.app.render();
        }
        skill.value = '';
      });
    },
    inputs: {
      'sdf-interest'(el, ctx) {
        el.classList.remove('is-invalid');
 IPM.sixdimForm.data(ctx.state).interests = el.value; IPM.store.save(); return { render: false }; },
      'sdf-skill'(el, ctx) {
        el.classList.remove('is-invalid');
 IPM.sixdimForm.data(ctx.state).skills = el.value; IPM.store.save(); return { render: false }; },
      'sdf-resource'(el, ctx) {
        el.classList.remove('is-invalid');
 IPM.sixdimForm.data(ctx.state).resources = el.value; IPM.store.save(); return { render: false }; },
      'sdf-career'(el, ctx) {
        el.classList.remove('is-invalid');
 IPM.sixdimForm.data(ctx.state).career = el.value; IPM.store.save(); return { render: false }; },
      'sdf-goal'(el, ctx) {
        el.classList.remove('is-invalid');
 IPM.sixdimForm.data(ctx.state).goal = el.value; IPM.store.save(); return { render: false }; }
    },
    actions: {
      'sdf-skill-upload'() {
        const input = document.getElementById('sdfSkillFile');
        if (input) input.click();
      },
      'sdf-mbti'(el, ctx) {
        const f = IPM.sixdimForm.data(ctx.state);
        f.mbti[el.getAttribute('data-q')] = el.getAttribute('data-k');
        const q = el.closest && el.closest('.sdf-q');
        if (q) q.classList.remove('is-invalid');
        IPM.store.save();
      },
      'sdf-save'(el, ctx) {
        const f = IPM.sixdimForm.data(ctx.state);
        const MBTI = IPM.sixdimForm.MBTI;
        const miss = [];
        const lack = [];
        if (!f.avatarName) { miss.push('① IP 形象：还没上传社交账号首页截图'); lack.push('#sdfAvatar'); }
        if (!String(f.interests || '').trim()) { miss.push('② 兴趣：还没填写'); lack.push('[data-act="sdf-interest"]'); }
        if (!String(f.skills || '').trim()) { miss.push('③ 技能：还没填写'); lack.push('[data-act="sdf-skill"]'); }
        MBTI.forEach((m, i) => {
          if (!(f.mbti || {})[m.id]) {
            miss.push('④ 人格：第 ' + (i + 1) + ' 题还没选');
            lack.push('.sdf-q[data-q="' + m.id + '"]');
          }
        });
        if (!String(f.resources || '').trim()) { miss.push('⑤ 资源：还没填写'); lack.push('[data-act="sdf-resource"]'); }
        if (!String(f.career || '').trim()) { miss.push('⑥ 目标：职业目标还没填写'); lack.push('[data-act="sdf-career"]'); }
        if (!String(f.goal || '').trim()) { miss.push('⑥ 目标：人生目标还没填写'); lack.push('[data-act="sdf-goal"]'); }
        if (miss.length) {
          document.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
          lack.forEach((sel) => {
            document.querySelectorAll(sel).forEach((el) => {
              el.classList.add('is-invalid');
              if (el.classList.contains('sdf-q')) el.classList.add('is-invalid');
            });
          });
          ctx.sheet({
            title: '还差 ' + miss.length + ' 项，先补完再保存',
            body: `<div class="tiny dim mb2">六维测量表要求六个模块全部填写；下面这些还没完成：</div>
              <ul class="dv-list bad">${miss.map((x) => '<li>' + U.esc(x) + '</li>').join('')}</ul>
              <div class="btn-row mt3">
                <button class="btn primary" data-act="close-sheet">知道了，继续填</button>
              </div>`
          });
          return { render: false };
        }
        const type = IPM.sixdimForm.mbtiType(f);
        ctx.state.sixdimForm.mbtiType = type;
        ctx.state.sixdimForm.savedAt = U.ts();
        IPM.store.save();
        const one = (ctx.state.profile && ctx.state.profile.one) || {};
        const text = '已提交的证据：' + String(one.proof || '').trim()
          + '\n已上传社交账号首页截图：' + (f.avatarName || '未上传')
          + '\n兴趣：' + f.interests + '\n技能：' + f.skills
          + '\n职业目标：' + f.career + '\n人生目标：' + f.goal
          + '\n资源：' + f.resources;
        ctx.toast('已保存，正在让 AI 分析（结果会写到「目标」维度详情页）…');
        Promise.resolve(IPM.ai.judge({ kind: 'sixdim', text })).then((r) => {
          IPM.store.patch((s) => {
            s.sixdimForm = s.sixdimForm || {};
            s.sixdimForm.ai = r;
            s.sixdimForm.aiAt = U.ts();
          });
          IPM.store.save();
          ctx.toast(r.ok ? 'AI 分析完成：已写入目标维度详情页' : '已保存；AI 认为还需补充，详见目标维度详情页', r.ok ? 'ok' : 'warn');
          ctx.go('dim', 'potential');
        }).catch(() => {
          ctx.toast('已保存；AI 暂时不可用，稍后可再点保存重试', 'warn');
          ctx.go('dim', 'potential');
        });
      },
      'sdf-ai'(el, ctx) {
        const f = IPM.sixdimForm.data(ctx.state);
        const out = document.getElementById('sdfAiOut');
        const one = (state.profile && state.profile.one) || {};
        const text = ['已提交的证据：' + String(one.proof || '').trim(), '已上传社交账号首页截图：' + (f.avatarName || '未上传'), '兴趣：' + f.interests, '技能：' + f.skills, '资源：' + f.resources, '职业目标：' + f.career, '人生目标：' + f.goal].join('\n');
        if (out) out.innerHTML = '<span class="tiny dim">正在让 DeepSeek 检查…</span>';
        Promise.resolve(IPM.ai.judge({ kind: 'sixdim', text })).then((r) => {
          const html = `<div class="sdf-ai ${r.ok ? 'ok' : 'bad'}">
            <b>${r.ok ? '✓ 方向与证据都说得通' : '✗ 还不能通过'}</b>
            <ul>${(r.reasons || []).map((x) => `<li>${U.esc(x)}</li>`).join('')}</ul>
            ${r.advice ? `<div class="tiny dim">建议：${U.esc(r.advice)}</div>` : ''}
            <div class="tiny dim">判定来源：${U.esc(r.source || 'AI')}</div>
          </div>`;
          if (out) out.innerHTML = html;
          IPM.store.patch((s) => { s.sixdimForm = s.sixdimForm || {}; s.sixdimForm.ai = r; });
          ctx.toast(r.ok ? '检查通过' : '按提示补一补再检查', r.ok ? 'ok' : 'warn');
        }).catch(() => {
          if (out) out.innerHTML = '<div class="sdf-ai bad"><b>检查失败</b><div class="tiny dim">网络不可用时可先保存，稍后再检查。</div></div>';
        });
        return { render: false };
      }
    }
  });
})(typeof globalThis !== 'undefined' ? (globalThis.IPM = globalThis.IPM || {}) : (this.IPM = this.IPM || {}));
